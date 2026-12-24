import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {quotePair,nextDay,chinaDate} from '../brand-upgrade/two-days.mjs';
import {getPlan} from '../brand-upgrade/product-range-data.mjs';
import {farePicker} from '../brand-upgrade/fare-picker.mjs';
import {renderServicesHub} from '../brand-upgrade/services-hub.mjs';

const catalog=JSON.parse(readFileSync(new URL('../../catalog-site/catalog.json',import.meta.url)));
const input={party:4,date:'2026-12-31',zone:'city'};
const reply=({productId,conditions:{party}})=>{
 const unitKRW=productId==='forest'?246000:182000;
 return {status:'ok',quote:{productId,party,basis:'transport-server',unit:'person',unitKRW,totalKRW:unitKRW*party,
   fleet:{car9:1},sharedExample:false,pricingRevision:8,expiresOn:'2026-12-25',quoteFx:{date:'2026-12-23'}}};
};
const mockDay='2026-12-24';
test('two consecutive, independent day trips with consistent transport scope', async()=>{
 assert.equal(nextDay('2028-02-28'),'2028-02-29');
 assert.equal(chinaDate(Date.parse('2026-12-31T16:00:01Z')),'2027-01-01');
 const requests=[];
 const pair=await quotePair(input,data=>{requests.push(data);return reply(data)},mockDay);
 assert.deepEqual(requests.map(r=>r.productId),['forest','tianmen']);
 assert.deepEqual(requests.map(r=>r.conditions.date),['2026-12-31','2027-01-01']);
 for(const {conditions} of requests)assert.deepEqual(conditions,{party:4,date:conditions.date,mode:'private',route:'city',endZone:'city',vehicleType:'car9'});
 assert.equal(pair.unit,428000);assert.equal(pair.total,1712000);
});
test('no incomplete totals, mixed rates, stale responses or unsupported groups',async()=>{
 for(const fields of [{party:1},{party:8},{party:2.5},{zone:'bad'},{date:'2027-02-29'},{date:'2026-12-01'}]){
   await assert.rejects(quotePair({...input,...fields},reply,mockDay),/conditions/);
 }
 for(const patch of [{unitKRW:null},{party:5},{totalKRW:1},{sharedExample:true},{fleet:{car9:2}},{pricingRevision:12},{expiresOn:'2026-12-23'},{quoteFx:{date:'2026-12-19'}}]){
   await assert.rejects(quotePair(input,data=>{const r=reply(data);if(data.productId==='tianmen')Object.assign(r.quote,patch);return r},mockDay));
 }
 await assert.rejects(quotePair(input,x=>x.productId==='forest'?reply(x):{status:'pending',quote:null},mockDay));
});
for(const lang of ['ko','zh','en']){
 test(lang+' shows 9 separate scopes at the rate and links to narrower services',()=>{
  const picker=farePicker(lang);
  const scopes=JSON.parse(picker.match(/data-fare-scopes>(.*?)<\/script>/)[1]);
  assert.equal(Object.keys(scopes).length,9);
  for(const [id,scope] of Object.entries(scopes)){
   const [n,tier]=id.split('-');
   const plan=getPlan(lang,Number(n),tier);
   assert.equal(scope.rows.length,4);assert.ok(scope.route);
   for(const key of ['show','massage','meals'])assert.ok(scope.rows[0][1].includes(plan.upgrades.find(r=>r.key===key).title));
   if(tier==='classic')assert.equal(scope.rows.at(-1)[1],plan.classic.senior);
  }
  assert.notEqual(scopes['4-classic'].route,scopes['4-select'].route);
  assert.notEqual(scopes['5-classic'].route,scopes['5-premium'].route);
  assert.match(picker,/day-tours.html#two-days/);assert.match(picker,/tickets.html#/);
  assert.match(renderServicesHub(lang,{dayToursOnly:true}),/data-two-days/);
  assert.doesNotMatch(renderServicesHub(lang),/data-two-days/);
 });
 test(lang+' aligns legacy overnight and guide wording with the booked itinerary',()=>{
  const item=catalog['56fh'].locales[lang];
  const split={ko:'장가계 시내 동급 부티크 호텔 4박과 봉황 동급 호텔 1박',zh:'张家界市区同级精品酒店4晚、凤凰同级酒店1晚',en:'4 nights at a city boutique hotel in Zhangjiajie and 1 night'}[lang];
  assert.ok(item.sections.includes(split)&&JSON.stringify(item.terms).includes(split));
  for(const id of ['canyon','tianmen'])assert.doesNotMatch(catalog[id].locales[lang].sections,/부용진 야경|芙蓉镇夜返|late Furong return/);
 });
}

import {referenceQuote,formatReferenceQuote} from '../src/selections/catalog-config.mjs';
test('the generated quote keeps the Fenghuang overnight and does not guess meal counts',()=>{
 const choice={mode:'private',party:4,season:'regular',arrival:'late',departure:'afternoon',date:'2027-01-15',room:'twin'};
 const fx={date:'2026-12-23',rates:{CNY:0.00501,USD:0.00075}};
 const fh=referenceQuote(catalog['56fh'],choice);
 assert.ok(fh.totalKRW);
 for(const lang of ['en','ko','zh']){
  const result=formatReferenceQuote(fh,lang,fx);
  assert.match(result.displayText,/봉황 1박|凤凰1晚|1 in Fenghuang/);
  assert.doesNotMatch(result.displayText,/正餐9次|중·석식 9회|9 lunches/);
 }
 const hike=referenceQuote(catalog.trek34,choice);
 assert.equal(hike.checkPartyRate,true);
 assert.match(formatReferenceQuote(hike,'zh',fx).displayText,/核对房数/);
});
