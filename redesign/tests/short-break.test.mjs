import test from 'node:test';
import assert from 'node:assert/strict';
import {quoteDays,quotePair,nextDay,transportNote} from '../brand-upgrade/two-days.mjs';
import {shortBreak} from '../brand-upgrade/short-break.mjs';

const day='2027-12-30';
const base={date:'2027-12-31',party:2,zone:'wulingyuan'};
function response({productId,conditions},overrides={}){
  const {party}=conditions;
  const unitKRW={forest:287000,tianmen:293000,canyon:263000}[productId];
  return {status:'ok',quote:{basis:'transport-server',productId,pricingRevision:9,party,
    quoteFx:{date:'2027-12-29'},expiresOn:productId==='tianmen'?day:'2027-12-31',
    unit:'person',unitKRW,perPersonKRW:unitKRW,totalKRW:party*unitKRW,sharedExample:false,
    guideCount:1,fleet:{car9:1},overnight:false,prices:{KRW:{unit:unitKRW,total:party*unitKRW}},...overrides}};
}

for(const days of [1,2,3])test(days+' daily quotes use consecutive dates, validated scopes and group totals',async()=>{
  const requests=[];
  const result=await quoteDays({...base,days},data=>{requests.push(data);return response(data)},day);
  assert.deepEqual(requests.map(r=>r.productId),['forest','tianmen','canyon'].slice(0,days));
  for(const [i,{conditions}] of requests.entries())assert.deepEqual(conditions,{
    party:2,date:nextDay(base.date,i),mode:'private',route:'wulingyuan',endZone:'wulingyuan',vehicleType:'car9'
  });
  assert.equal(result.expires,days===1?'2027-12-31':day);
  assert.equal(result.unit,[287000,580000,843000][days-1]);
  assert.equal(result.total,result.unit*2);
  if(days===2)assert.deepEqual(result,await quotePair(base,response,day));
});

test('only the day waiting for FX is retried, once, with the original conditions',async()=>{
 const calls=[];
 const r=await quoteDays(base,data=>{
  calls.push(data);
  if(data.productId==='tianmen'&&calls.length===2)return {status:'fx_pending'};
  return response(data);
 },day);
 assert.equal(r.total,1160000);
 assert.equal(calls.length,3);
 assert.deepEqual(calls[1],calls[2]);
 let retries=0;
 await assert.rejects(quoteDays({...base,days:1},()=>{retries++;return {status:'fx_pending'}},day),/fx_pending/);
 assert.equal(retries,2);
});
test('chosen route order, leap year, both zones and maximum occupancy',async()=>{
 const requests=[];
 const q=await quoteDays({...base,date:'2028-02-28',party:7,zone:'city',routes:['canyon','forest','tianmen']},
  data=>{requests.push(data);return response(data)},day);
 assert.deepEqual(q.rows.map(r=>r.date),['2028-02-28','2028-02-29','2028-03-01']);
 assert.deepEqual(q.rows.map(r=>r.price),[263000,287000,293000]);
 assert.ok(requests.every(r=>r.conditions.route==='city'&&r.conditions.endZone==='city'));
 assert.equal(q.total,843000*7);
});

test('invalid routes, unsupported dates or parties do not request or display prices',async()=>{
 let calls=0;
 for(const invalid of [{days:0},{days:4},{days:1.5},{days:'2'},{routes:[]},{routes:['forest','forest']},
  {routes:['furong']},{routes:['canyon','tianmen'],days:1},{routes:Array(2)},{date:'2027-02-29'},
  {date:'2028-13-31'},{date:nextDay(day,729),days:3},{date:nextDay(day,731),days:1},{party:8},{party:1},{zone:'other'}])
    await assert.rejects(quoteDays({...base,...invalid},data=>{calls++;return response(data)},day),/conditions/);
 assert.equal(calls,0);
 const result=await quoteDays({...base,date:nextDay(day,728),days:3},response,day);
 assert.equal(result.rows.at(-1).date,nextDay(day,730));
});

test('do not show partial quotes, mixed revisions or contradictory line items',async()=>{
 for(const patch of [{guideCount:0},{overnight:true},{fleet:{car9:1,car14:1}},{prices:{KRW:{unit:263000,total:0}}},
  {perPersonKRW:123},{conditions:{endZone:'city'}},{pricingRevision:10},{quoteFx:{date:'2027-12-28'}},
  {quoteFx:{date:'2027-11-25'}},{expiresOn:'2028-02-31'},{expiresOn:'2027-12-29'},{sharedExample:true},
  {productId:'forest'},{party:3},{unit:'fleet'},{totalKRW:0}]){
   await assert.rejects(quoteDays({...base,days:3},x=>response(x,x.productId==='canyon'?patch:{}),day));
 }
 await assert.rejects(quoteDays({...base,days:3},x=>x.productId==='canyon'?{status:'pending'}:response(x),day));
});

for(const lang of ['ko','zh','en'])test(lang+' has a direct guide option, route choices, date and manual enquiry',()=>{
 const prefix=lang==='ko'?'/':'/'+lang+'/';
 const html=shortBreak(lang,prefix,'/contact');
 assert.ok(html.includes('data-pair-guide href="'+prefix+(lang==='ko'?'korean-guide.html#service-config':'local-guide.html#quote')+'"'));
 assert.equal(html.match(/data-pair-days/g).length,3);
 assert.equal(html.match(/data-pair-route>/g).length,3);
 assert.match(html,/value="2" data-pair-days checked/);
 assert.match(html,/data-pair-party required>.*value="2" selected/);
 assert.match(html,/data-pair-date/);
 assert.match(html,/data-pair-copy>/);
 assert.doesNotMatch(html,/<form|type="submit"/);
});

for(const lang of ['ko','zh','en'])test(lang+' states transport costs and actual options without promising a vehicle',()=>{
 const html=shortBreak(lang,'/','/contact');
 const short=transportNote(lang,2,['tianmen','forest']);
 const canyon=transportNote(lang,2,['canyon']);
 const larger=transportNote(lang,3,['forest','tianmen','canyon']);
 const fees={ko:/이동비/,zh:/行程内交通费/,en:/transport costs/i}[lang];
 const ride={ko:/차량을 호출/,zh:/叫车/,en:/book rides/}[lang];
 const driverGuide={ko:/운전을 겸/,zh:/司机兼导游/,en:/driver-guide/}[lang];
 for(const copy of [html,short,canyon,larger]){
   assert.match(copy,fees);
   assert.doesNotMatch(copy,/9인승|전용차|전용 차량|9\s*座|专车|9-seater|private (?:car|vehicle)/i);
 }
 assert.match(short,ride);
 assert.doesNotMatch(short,driverGuide);
 assert.match(canyon,driverGuide);
 assert.doesNotMatch(canyon,ride);
 assert.match(larger,driverGuide);
 assert.doesNotMatch(larger,ride);
});

test('retired two-person rates are blocked even if every day has the same old revision',async()=>{
 const old=x=>response(x,{pricingRevision:8});
 for(const days of [1,2,3])await assert.rejects(quoteDays({...base,days},old,day),/pending/);
 assert.equal((await quoteDays({...base,party:3},old,day)).unit,580000);
});
