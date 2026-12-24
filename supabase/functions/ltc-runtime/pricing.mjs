// Server-only pricing. Supplier figures are loaded from the private data store.
export const TOURS=['forest','tianmen','canyon'];
export const SERVICES=['airport-pickup','airport-dropoff','station-transfer','day-charter','vehicles','vehicles:furong-transfer','vehicles:fenghuang-transfer','vehicles:changsha-transfer'];
const up=(n,s=1)=>Math.ceil((n-1e-8)/s)*s,round=n=>Math.round((n+Number.EPSILON)*100)/100;
const today=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10);
const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const num=(x,min=0,max=1e8)=>{if(typeof x!=='number'||!Number.isFinite(x)||x<min||x>max)throw Error('Invalid number');};
export function validateTransport(r,old=r){
 if(r.product_id!=='day_transfer'||r.margin_floor!==.25||r.profit_floor!==0||r.driver_meal!==0)throw Error('Keep confirmed floors');
 for(const k of ['fees','reserve'])num(r[k],0,.3);num(r.target_margin,.25,.6);num(r.growth_floor,0,1000);
 for(const k of ['guide_small','guide_large','guide_meal','driver_wulingyuan','driver_other','fenghuang_next_day'])num(r[k]);
 if(Object.keys(r.routes).sort().join()!==Object.keys(old.routes).sort().join())throw Error('Keep routes');
 for(const [key,v] of Object.entries(r.routes)){if(v.id!==key)throw Error('Invalid route');for(const k of ['car9','car14'])num(v.rates[k],.01);if(JSON.stringify({...v,rates:undefined})!==JSON.stringify({...old.routes[key],rates:undefined}))throw Error('Keep route scope');}
 for(const id of TOURS){if(!r.tour_costs[id])throw Error('Missing costs');for(const v of Object.values(r.tour_costs[id]))num(v);}
 // An older admin form must not silently discard the separate small-party basis.
 if(old.pair_day&&!r.pair_day)throw Error('Missing pair rules');
 if(r.pair_day){
  for(const key of ['lunch','local_transport','canyon_bundle'])num(r.pair_day[key],.01);
  for(const id of TOURS)num(r.tour_costs[id]['午餐']);
 }
 for(const v of Object.values(r.overrides||{}))num(v,1);for(const k of ['city','wulingyuan'])num(r.shared_furong[k],.01);
 if(old.listed_tariffs&&!r.listed_tariffs)throw Error('Keep approved tariffs');
 for(const [key,t] of Object.entries(r.listed_tariffs||{})){const [route,period,car]=key.split('|');if(!r.routes[route]||!['day','overnight'].includes(period)||!['car9','car14','shared'].includes(car))throw Error('Invalid tariff');num(t.krw,1000);if(t.krw%1000)throw Error('Invalid tariff increment');num(t.minimum_profit,0);num(t.margin_floor,0,.6);}
 if(!date(r.fx.date))throw Error('Invalid FX date');for(const cur of ['CNY','USD'])num(r.fx.rates[cur],.000001,1);
}
function fleet(r,route,n,g,vehicle){const rates=r.routes[route].rates,seats=n+g;if(['car9','car14'].includes(vehicle)){const count=Math.ceil(seats/(vehicle==='car9'?8:13));return [{[vehicle]:count},count*rates[vehicle]];}if(vehicle!=='auto')throw Error('Invalid vehicle');const all=[];for(let a=0;a<=Math.ceil(seats/8);a++){const b=Math.max(0,Math.ceil((seats-a*8)/13));all.push([a*rates.car9+b*rates.car14,a+b,a,b]);}all.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);const [cost,,a,b]=all[0];return [Object.fromEntries([['car9',a],['car14',b]].filter(x=>x[1])),cost];}
export function transportMatrix(r,c){
 if(!Number.isInteger(c.maxParty??30)||(c.maxParty??30)<1||(c.maxParty??30)>99)throw Error('Invalid party');
 const route=c.route,guided=!!c.guided,shared=!!c.shared,overnight=!!c.overnight,vehicle=c.vehicle||'auto';if(!r.routes[route]||guided&&!TOURS.includes(r.routes[route].product_id))throw Error('Invalid route');
 let previous=null;const rows=[];
 for(let n=guided?2:1;n<=(shared?8:(c.maxParty||30));n++){
  const guides=guided?Math.ceil(n/12):0;let [vehicles,car]=fleet(r,route,n,guides,vehicle),count=Object.values(vehicles).reduce((a,b)=>a+b,0),parts={'车辆':car};
  if(shared){if(!route.startsWith('furong-'))throw Error('Not a shared-seat route');parts={'拼车座位':route.split('-').filter(x=>['city','wulingyuan'].includes(x)).reduce((a,z)=>a+r.shared_furong[z],0)*n};vehicles={};count=0;}
  if(guided){
   const tour=r.routes[route].product_id;
   const pair=n===2&&vehicle!=='car14'&&r.pair_day;
   // The canyon driver-guide is one all-in service. Do not add a second
   // guide, car or allowance. A separately requested larger van is distinct.
   if(pair&&tour==='canyon')parts={'司兼导含车':pair.canyon_bundle};
   else {
    if(pair){
     const local=route==='tianmen-city-city'||route==='forest-city-city'||route==='forest-wulingyuan-wulingyuan';
     parts={'行程交通':local?pair.local_transport:Math.max(car,pair.local_transport)};
    }
    parts['导游人工']=(n<=6?r.guide_small:r.guide_large)*guides;
    parts['导游餐补']=r.guide_meal*guides;
   }
   for(const [k,v] of Object.entries(r.tour_costs[tour]))parts[k]=(pair&&k==='午餐'?pair.lunch:v)*n;
  }
  if(overnight){parts['隔日回程补费']=count*r.fenghuang_next_day;parts['司机住宿']=count*r.driver_other;}
  const direct=Object.values(parts).reduce((a,b)=>a+b,0),reserve=direct*r.reserve,unitN=guided||shared?n:1,floor=(direct+reserve)/(1-r.fees-r.margin_floor);
  let target=(direct+reserve)/(1-r.fees-r.target_margin);if(guided&&previous!==null)target=Math.max(target,(direct+reserve+previous+r.growth_floor)/(1-r.fees));
  const tariffKey=car=>[route,overnight?'overnight':'day',car].join('|');
  const listed=!guided&&r.listed_tariffs;
  const selected=listed?(shared?[[listed[tariffKey('shared')],n]]:Object.entries(vehicles).map(([car,count])=>[listed[tariffKey(car)],count])):null;
  if(selected?.some(([t])=>!t))throw Error('Missing approved tariff');
  const marginFloor=selected?Math.max(...selected.map(([t])=>t.margin_floor)):r.margin_floor;
  const profitFloor=selected?selected.reduce((sum,[t,count])=>sum+t.minimum_profit*count,0):r.profit_floor;
  const fx=r.fx.rates.CNY,minimum=up(Math.max((direct+reserve)/(1-r.fees-marginFloor),(direct+reserve+profitFloor)/(1-r.fees))/fx/unitN,1000),suggested=selected?selected.reduce((sum,[t,count])=>sum+t.krw*count,0)/unitN:up(target/fx/unitN,1000),key=[route,vehicle,n,guided?'tour':shared?'shared':'transfer',overnight?'overnight':'day'].join('|'),sale=r.overrides?.[key]??suggested,revenue=sale*unitN*fx,fees=revenue*r.fees,profit=revenue-direct-reserve-fees,margin=profit/revenue;
  rows.push({key,route,party:n,vehicle,fleet:vehicles,guides,overnight,unit:guided||shared?'person':'fleet',parts,direct:round(direct),reserve:round(reserve),fees:round(fees),revenue:round(revenue),profit:round(profit),margin,marginFloor,profitFloor,listed:!!selected,safe:margin>=marginFloor-1e-9&&profit>=profitFloor-1e-7,growthSafe:!guided||previous===null||profit>=previous+r.growth_floor-1e-7,minimumKRW:minimum,suggestedKRW:suggested,unitKRW:sale,totalKRW:sale*unitN,overridden:key in (r.overrides||{})});previous=round(profit);
 }return rows;
}
function routeFor(pid,c){const z=c.route,end=c.endZone||c.returnRoute,d=c.direction;if(!['city','wulingyuan'].includes(z))return null;
 if([...TOURS,'day-charter','vehicles'].includes(pid)){const tour=TOURS.includes(pid)?pid:c.tourRoute;return TOURS.includes(tour)&&['city','wulingyuan'].includes(end)?`${tour}-${z}-${end}`:null;}
 if(['airport-pickup','airport-dropoff'].includes(pid))return 'airport-'+z;
 if(pid==='station-transfer')return ['station_pickup','station_dropoff'].includes(d)?'station-'+z:null;
 if(pid==='vehicles:changsha-transfer')return ['station','south_station','airport'].includes(c.changshaPoint)&&['outbound','inbound'].includes(d)?`changsha-${z}-${d==='outbound'?'out':'in'}`:null;
 if(['vehicles:furong-transfer','vehicles:fenghuang-transfer'].includes(pid)){const town=pid.includes('furong')?'furong':'fenghuang';if(['outbound','inbound'].includes(d))return `${town}-oneway-${z}`;if(d==='round'&&['city','wulingyuan'].includes(end))return `${town}-return-${z}-${end}`;}return null;
}
export function transportQuote(r,data,catalog){const pid=data.productId,c=data.conditions||{},pending=status=>({status,quote:null});if(![...TOURS,...SERVICES].includes(pid))throw Error('Invalid product');if(!catalog[pid]||catalog[pid].archived)return pending('unavailable');
 const sharedSeat=pid==='vehicles:furong-transfer'&&c.mode==='shared',guided=TOURS.includes(pid);if(!['date','party','mode','route',...(sharedSeat?[]:['vehicleType'])].every(k=>c[k]))return pending('missing');
 const n=Number(c.party);if(!date(c.date)||!Number.isInteger(n)||n<(guided?2:1)||n>99)return pending('invalid');if(c.date<today()||Date.parse(c.date)-Date.parse(today())>730*86400000)return pending('date');if(Date.parse(today())-Date.parse(r.fx.date)>7*86400000)return pending('fx_pending');
 if(!['private','shared'].includes(c.mode)||c.mode==='shared'&&!guided&&!sharedSeat)return pending('pending');let vehicle=({mini:'car14','9seat':'car9','14seat':'car14'})[c.vehicleType]||c.vehicleType;if(sharedSeat)vehicle='auto';if(!['car9','car14','auto'].includes(vehicle))return pending('missing');const route=routeFor(pid,c);if(!route||!r.routes[route])return pending('pending');let overnight=false;
 if(c.direction==='round'){if(!date(c.returnDate)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(c.startTime||'')||!/^([01]\d|2[0-3]):[0-5]\d$/.test(c.returnTime||''))return pending('missing');const nights=(Date.parse(c.returnDate)-Date.parse(c.date))/86400000;if(nights<0||nights===0&&c.returnTime<=c.startTime)return pending('invalid');if(pid.includes('furong')&&(nights!==0||c.startTime<'12:00'))return pending('pending');if(pid.includes('fenghuang')){if(![0,1].includes(nights)||nights===1&&c.returnTime>'09:00')return pending('pending');overnight=nights===1;}}
 if(sharedSeat&&n>8)return pending('pending');const rows=transportMatrix(r,{route,vehicle,guided,shared:sharedSeat,overnight,maxParty:Math.max(n,4)}),own=rows[n-(guided?2:1)],joined=guided&&c.mode==='shared'?rows[Math.max(4,n)-2]:null;if(!own.safe||!own.growthSafe||joined&&(!joined.safe||!joined.growthSafe))return pending('pending');
 const q={basis:'transport-server',productId:pid,pricingRevision:r.revision,quoteFx:r.fx,expiresOn:new Date(Math.min(Date.parse(r.fx.date)+7*86400000,Date.parse(today())+86400000)).toISOString().slice(0,10),unit:own.unit,unitKRW:own.unitKRW,perPersonKRW:own.unit==='person'?own.unitKRW:null,totalKRW:joined?null:own.totalKRW,party:n,fleet:(joined||own).fleet,guideCount:own.guides,overnight,sharedExample:!!joined,prices:{}};
 for(const [currency,fx] of Object.entries({KRW:1,CNY:r.fx.rates.CNY,USD:r.fx.rates.USD})){const unit=up(own.unitKRW*fx,currency==='KRW'?1000:1);q.prices[currency]={unit,total:unit*(own.unit==='person'?n:1)};if(joined){const joinedUnit=up(joined.unitKRW*fx,currency==='KRW'?1000:1);Object.assign(q.prices[currency],{joinedUnit,saving:Math.max(0,unit-joinedUnit)});}}
 if(joined)q.exampleParty=Math.max(4,n);return {status:'ok',quote:q};
}
export function publicPricing34(r){return {policy:'dated_package',rates:r.tiers,minimum_party:2,maximum_reference_party:30,nights:3,dailyHotelPricing:true,quoteEndpoint:'/api/package34/quote',hotelOptions:Object.entries(r.hotels).map(([id,h])=>({id,names:h.names,area:h.area})),pricingRevision:r.revision,reference_cases:['early_afternoon','late_night','late_afternoon']};}
export function validate34(r,old){if(r.product_id!=='34'||r.margin_floor!==.25||r.profit_floor!==2500)throw Error('Keep approved floors');if(Object.keys(r.costs).sort().join()!==Object.keys(old.costs).sort().join()||Object.keys(r.scenarios).sort().join()!==Object.keys(old.scenarios).sort().join()||Object.keys(r.tiers).sort().join()!==Object.keys(old.tiers).sort().join())throw Error('Keep approved fields');for(const v of Object.values(r.costs))num(v);for(const k of ['fees','reserve'])num(r[k],0,.3);num(r.growth_floor,.01);if(Object.keys(r.hotels).sort().join()!==Object.keys(old.hotels).sort().join())throw Error('Keep hotel records');for(const [id,h] of Object.entries(r.hotels)){if(h.id!==id||!['city','wulingyuan'].includes(h.area)||['zh','ko','en'].some(l=>typeof h.names[l]!=='string'||h.names[l].length>200))throw Error('Invalid hotel');for(const field of ['rates','overrides'])for(const [day,v] of Object.entries(h[field]||{})){if(!date(day)||typeof v.confirmed!=='boolean')throw Error('Invalid hotel night');if(v.rate!=null)num(v.rate,.01);else if(v.confirmed)throw Error('Missing hotel rate');}}for(const v of Object.values(r.tiers))num(v,1);for(const map of [r.overrides,r.quote_overrides])for(const v of Object.values(map||{}))num(v,1);for(const x of Object.values(r.scenarios)){num(x.days,0,4);num(x.meals,0,12);}if(!date(r.fx.date))throw Error('Invalid FX date');for(const k of ['CNY','USD'])num(r.fx.rates[k],.000001,1);}
export function matrix34(r,start,scenario='late_night',hotel='mercure'){
 if(!date(start)||!r.hotels[hotel]||!r.scenarios[scenario])throw Error('Invalid package conditions');const h=r.hotels[hotel],c=r.costs,s=r.scenarios[scenario],fx=r.fx.rates.CNY,rows=[];let previous=0;
 for(let n=2;n<=30;n++){const rooms=Math.ceil(n/2),guides=Math.ceil(n/12),cars=n<=7?1:Math.ceil((n+guides)/13),carRate=n<=4?c.car7:n<=7?c.car9:c.car14,vehicle=n<=4?'7座车 × 1':n<=7?'9座车 × 1':`14座车 × ${cars}`,nights=[0,1,2].map(i=>{const day=new Date(Date.parse(start)+i*86400000).toISOString().slice(0,10),x=h.overrides?.[day]??h.rates?.[day];return x?{...x,date:day,source:h.overrides?.[day]?'manual':x.source||'trip'}:{date:day,rate:null,confirmed:false,source:'missing'};});
 const parts={'门票及演出':c.tickets*n,'含早酒店':nights.every(x=>x.confirmed&&x.rate!=null)?nights.reduce((a,b)=>a+b.rate,0)*rooms:null,'游客正餐':c.meal*n*s.meals,'导游人工':(n<=6?c.guide_small:c.guide_large)*guides*s.days,'导游餐补':c.guide_meal*guides*s.days,'车辆含司机':carRate*cars*s.days,'按摩一次':c.massage*n},extra={rooms,guides,cars,vehicle,days:s.days,meals:s.meals,nights,hotel,hotelNames:h.names};
 if(parts['含早酒店']===null){rows.push({party:n,parts,...Object.fromEntries(['direct','reserve','fees','sales','profit','margin','minimumKRW','suggestedKRW','perPersonKRW','totalKRW'].map(k=>[k,null])),warnings:['部分住宿采购价待确认'],safe:false,pending:true,overridden:false,...extra});continue;}
 const direct=Object.values(parts).reduce((a,b)=>a+b,0),reserve=direct*r.reserve,budget=direct+reserve,floor=Math.max(budget/(1-r.fees-r.margin_floor),(budget+r.profit_floor)/(1-r.fees)),baseline=r.reference_costs[n]*1.08,anchor=r.tiers[n]*n*fx,adjusted=anchor+(budget-baseline)/(1-r.fees-r.margin_floor),monotonic=n>2?(budget+previous+r.growth_floor)/(1-r.fees):0,suggested=up(Math.max(floor,adjusted,monotonic)/(n*fx),10000),override=r.quote_overrides?.[`${hotel}|${start}|${scenario}|${n}`]??r.overrides?.[n],price=override??suggested,sales=price*n*fx,fees=sales*r.fees,profit=sales-fees-budget,margin=profit/sales,warnings=[];
 if(margin<r.margin_floor-1e-10)warnings.push('利润率低于25%');if(profit<r.profit_floor-1e-8)warnings.push('整团利润低于2500元');if(n>2&&profit<previous+r.growth_floor-1e-8)warnings.push('整团利润未达到人数递增要求');
 rows.push({party:n,parts,direct,reserve:round(reserve),fees:round(fees),sales:round(sales),profit:round(profit),margin,minimumKRW:up(floor/(n*fx),10000),suggestedKRW:suggested,perPersonKRW:price,totalKRW:price*n,warnings,safe:!warnings.length,pending:false,overridden:override!=null,...extra});previous=Math.max(previous,profit);
 }return rows;
}
export function quote34(r,c){const pending=status=>({status,quote:null});if(!c.date||!c.party||!c.hotel)return pending('missing');if(!date(c.date))throw Error('Invalid date');if(c.date<today()||Date.parse(c.date)-Date.parse(today())>730*86400000)return pending('date');const n=Number(c.party);if(!Number.isInteger(n)||n<2||n>30)return pending('party');if(c.mode!=='private'||c.room!=='standard')return pending('manual');const scenario=c.arrival+'_'+c.departure;if(!r.scenarios[scenario])return pending('manual');if(!r.hotels[c.hotel])return pending('hotel');const x=matrix34(r,c.date,scenario,c.hotel)[n-2];if(x.pending)return {...pending('hotel_pending'),pendingDates:x.nights.filter(n=>!n.confirmed||n.rate==null).map(n=>n.date)};if(!x.safe)return pending('review');return {status:'ok',quote:{basis:'dated-package',currency:'KRW',perPersonKRW:x.perPersonKRW,totalKRW:x.totalKRW,nights:3,mealCount:x.meals,scenario,rooms:x.rooms,hotelState:'confirmed',hotel:c.hotel,hotelNames:x.hotelNames,hotelDates:x.nights.map(x=>x.date),pricingRevision:r.revision,fxCnyFloor:r.fx.rates.CNY,quoteFx:r.fx,conditions:Object.fromEntries(['date','party','arrival','departure','mode','room','hotel','notes'].map(k=>[k,String(c[k]||'')]))}};}

