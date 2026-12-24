const pick=(l,...v)=>v[l==='zh'?1:l==='en'?2:0];
export const transportFields={route:['픽업·장가계 지역','上车／张家界区域','Pickup / Zhangjiajie area'],endZone:['종료 지역','结束区域','Drop-off area'],vehicleType:['차량','车型','Vehicle'],direction:['방향','方向','Direction'],changshaPoint:['창사 장소','长沙地点','Changsha stop'],tourRoute:['하루 동선','一日路线','Day route'],startTime:['승차 시간','上车时间','Pickup time'],pickup:['출발지','上车点','Pickup point'],dropoff:['도착지','下车点','Drop-off point'],luggage:['큰 짐','大件行李','Large bags'],flight:['항공편','航班','Flight'],train:['열차','车次','Train'],returnDate:['복귀 날짜','回程日期','Return date'],returnTime:['현지 출발 시간','从目的地返程出发时间','Departure from destination'],returnRoute:['복귀 종료 지역','回程结束区域','Return drop-off area']};
const values={city:['장가계 시내','张家界市区','Zhangjiajie city'],wulingyuan:['무릉원','武陵源','Wulingyuan'],auto:['인원에 맞춰 배차','按人数安排车型','Vehicle(s) for party size'],car9:['9인승','9座','9-seat'],car14:['14인승','14座','14-seat'],mini:['14인승','14座','14-seat'],outbound:['장가계 출발','从张家界出发','From Zhangjiajie'],inbound:['장가계 도착','抵达张家界','To Zhangjiajie'],round:['왕복','往返','Return trip'],station_pickup:['서역 → 숙소','西站 → 酒店','West Station → hotel'],station_dropoff:['숙소 → 서역','酒店 → 西站','Hotel → West Station'],station:['창사역','长沙站','Changsha Station'],south_station:['창사남역','长沙南站','Changsha South Station'],airport:['황화공항','黄花机场','Huanghua Airport'],forest:['국가삼림공원·매력상서','森林公园＋魅力湘西','Forest Park + Charming Xiangxi'],tianmen:['천문산·시내 체험','天门山＋市区体验','Tianmen + city stops'],canyon:['황룡동·대협곡','黄龙洞＋大峡谷','Huanglong Cave + Grand Canyon'],other:['별도 문의','单独询价','Request a quote']};
const guidedTours=['forest','tianmen','canyon'];
// Revision 9 changed the fare basis for two guests, including the private
// comparison in a shared estimate. Other group sizes keep their existing rules.
export function retiredPairQuote(id,conditions,q){
 return guidedTours.includes(id)&&[conditions?.party,q?.party,q?.conditions?.party].some(n=>Number(n)===2)
  &&(!Number.isSafeInteger(q?.pricingRevision)||q.pricingRevision<9);
}
export function transportLines(c,l,record){
 const guided=record?.pricing?.service_type==='day_tour';
 const lines=Object.entries(transportFields)
  .filter(([k])=>!(guided&&k==='vehicleType')&&c[k]!==''&&c[k]!=null)
  .map(([k,v])=>pick(l,...v)+': '+(values[c[k]]?pick(l,...values[c[k]]):c[k]));
 if(guided){
  lines.push(pick(l,'일정 내 이동비 포함 · 인원과 동선에 따라 이동 방법 확인','行程内交通费已含，出行方式按人数和路线确认','Itinerary transport costs included. Arrangements depend on group size and route.'));
  if(record.id==='canyon')lines.push(pick(l,'대협곡은 가이드가 운전을 겸할 수 있어요.','大峡谷可安排司机兼导游。','Your guide may also drive on the Grand Canyon route.'));
  else if(['forest','tianmen'].includes(record.id)&&c.mode==='private'&&Number(c.party)===2)lines.push(pick(l,'두 분의 짧은 이동은 차량을 호출해 드릴 수 있어요.','两人短途可安排叫车。','We may book rides for short trips for two.'));
 }
 return lines;
}
export function transportMissing(record,c,l){const type=record.pricing.service_type;let keys=type==='day_tour'?['route']:['route','vehicleType'];if(type==='day_tour'||type==='day_charter')keys.push('endZone');if(type==='day_charter')keys.push('tourRoute');if(type.endsWith('_transfer'))keys.push('direction');if(type==='changsha_transfer')keys.push('changshaPoint');if(c.direction==='round')keys.push('startTime','returnDate','returnTime','returnRoute');if(type==='furong_transfer'&&c.mode==='shared')keys=keys.filter(k=>k!=='vehicleType');return keys.filter(k=>!c[k]).map(k=>pick(l,...transportFields[k]));}
export function transportDisplay(input,l){
 if(retiredPairQuote(input.productId,input.conditions,input))return null;
 const guided=guidedTours.includes(input.productId);
 if(!guided&&Number(input.pricingRevision||0)<7)return null;
 if(!input.expiresOn||new Date().toISOString().slice(0,10)>input.expiresOn)return null;
 const q={...input},w=(...v)=>pick(l,...v),currency=l==='zh'?'CNY':l==='en'?'USD':'KRW',p=q.prices?.[currency];if(!p)return null;
 const fmt=x=>new Intl.NumberFormat(l==='zh'?'zh-CN':l==='en'?'en-US':'ko-KR',{style:'currency',currency,maximumFractionDigits:0}).format(x);
 q.displayLanguage=l;q.priceLabel=q.sharedExample?w(`${q.exampleParty}명 합류 시 1인 ${fmt(p.joinedUnit)}`,`${q.exampleParty}人成团时每人 ${fmt(p.joinedUnit)}`,`${fmt(p.joinedUnit)} each if ${q.exampleParty} guests join`):fmt(p.total);
 if(q.sharedExample)q.displayText=q.priceLabel+' · '+w(`우리 ${q.party}명 단독보다 1인 ${fmt(p.saving)} 절약 가능. 같은 날짜·동선의 합류가 확정된 경우에만 적용합니다. 미성립 시 단독 요금 또는 날짜 변경을 협의합니다.`,`比我方${q.party}人独立出发每人可省 ${fmt(p.saving)}。仅为同日同线成团后的优惠示例；未成团时协商独立出发价或改期。`,`Potential saving of ${fmt(p.saving)} each versus a private departure for ${q.party}. Applies only if the same-date, same-route group is confirmed. Otherwise agree a private price or a new date.`);
 else q.displayText=(q.unit==='person'?w('1인 ','每人 ','Per guest ')+fmt(p.unit)+' · ':'')+w('이번 일정 합계 ','本次服务合计 ','Total for this service ')+fmt(p.total);
 const fleet=guided?'':Object.entries(q.fleet||{}).map(([k,v])=>w(`${k==='car9'?9:14}인승 ${v}대`,`${k==='car9'?9:14}座 × ${v}辆`,`${v} × ${k==='car9'?9:14}-seat vehicle`)).join(' + ');
 if(guided)q.displayText+=' · '+w('일정 내 이동비 포함','行程内交通费已含','Itinerary transport costs included');
 else if(fleet)q.displayText+=' · '+fleet;
 if(q.overnight)q.displayText+=' · '+w('다음 날 09:00까지 봉황 출발 · 기사 숙박 포함','次日09:00前从凤凰出发 · 已含司机住宿','Leave Fenghuang by 09:00 next day · driver accommodation included');
 q.displayText+=' · '+w('환율 기준일 ','汇率日期 ','FX dated ')+q.quoteFx.date+' · '+w('최종 가능 여부는 상담 후 확정','可用情况及最终价格经客服确认','Final price and availability require staff confirmation');
 return q;
}
