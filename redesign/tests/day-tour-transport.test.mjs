import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {canonicalItem,formatReferenceQuote,resolveReferenceQuote} from '../src/selections/catalog-config.mjs';
import {transportMissing} from '../src/selections/transport-quote.mjs';
import {readState,transition} from '../src/selections/model.mjs';
import {channelBrief} from '../src/selections/channel-brief.mjs';

const catalog=JSON.parse(readFileSync(new URL('../../catalog-site/catalog.json',import.meta.url)));
const fixtures=JSON.parse(readFileSync(new URL('transport-public-fixtures.json',import.meta.url)));
const guided=['forest','tianmen','canyon'];
const languages=['ko','zh','en'];
const noVehicle=/차량 선택|전용\s*차|\d+인승|车型|专车|\d+\s*座|private (?:car|vehicle)|\d+-seat|vehicleType/i;
const includes={ko:/이동비/,zh:/行程内交通费/,en:/transport costs/i};
const ride={ko:/차량을 호출/,zh:/叫车/,en:/book rides/};
const driver={ko:/운전을 겸/,zh:/司机兼导游/,en:/guide may also drive/};
const conditions={date:'2027-01-20',party:'2',mode:'private',route:'city',endZone:'wulingyuan',startTime:'08:30'};
const exampleQuote=id=>({...fixtures[id].response.quote,pricingRevision:9,expiresOn:'2099-01-01'});

test('guided single-day forms in all three languages omit vehicle choice, unlike transfers and charters',()=>{
 const forms=JSON.parse(execFileSync('python3',['-B','-c',`
import json
from transport_quote_view import quote_form
with open('catalog.json', encoding='utf-8') as f:
    products=json.load(f)
print(json.dumps({key:{lang:quote_form(products[key],lang,lambda *args:'') for lang in ('ko','zh','en')}
    for key in ('forest','tianmen','canyon','airport-pickup','day-charter')}))
`],{cwd:new URL('../../catalog-site/',import.meta.url),encoding:'utf8'}));
 for(const l of languages){
  for(const id of guided){
   const html=forms[id][l];
   assert.doesNotMatch(html,noVehicle);
   assert.match(html,includes[l]);
   assert.match(html,id==='canyon'?driver[l]:ride[l]);
   assert.doesNotMatch(html,id==='canyon'?ride[l]:driver[l]);
   for(const k of ['date','party','mode','route','endZone'])assert.ok(html.includes('name="'+k+'"'));
   for(const option of ['shared','private'])assert.ok(html.includes('value="'+option+'"'));
  }
  for(const id of ['airport-pickup','day-charter']){
   assert.match(forms[id][l],/name="vehicleType"/);
   for(const key of ['auto','car9','car14'])assert.ok(forms[id][l].includes('value="'+key+'"'));
  }
 }
});

test('an omitted vehicle uses the automatic tariff only on guided tours and stays out of saved guest selections',async t=>{
 const sent=[];
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  assert.equal(url,'/api/transport/quote');
  const body=JSON.parse(options.body);sent.push(body);
  return Response.json({status:'ok',quote:exampleQuote(body.productId)});
 });
 for(const id of guided)for(const mode of ['private','shared']){
  const input=Object.freeze({...conditions,mode});
  assert.equal((await resolveReferenceQuote(catalog[id],{...input,endZone:''})).status,'missing');
  const result=await resolveReferenceQuote(catalog[id],input);
  assert.deepEqual(sent.at(-1),{productId:id,conditions:{...input,vehicleType:'auto'}});
  assert.deepEqual(result.quote.conditions,input);
  assert.ok(!('vehicleType' in result.quote.conditions));
 }
 for(const id of ['day-charter','airport-pickup']){
  const input={...conditions,tourRoute:'forest'};
  assert.equal((await resolveReferenceQuote(catalog[id],input)).status,'missing');
  assert.deepEqual(transportMissing(catalog[id],input,'en'),['Vehicle']);
 }
 assert.equal(sent.length,guided.length*2);
});

for(const lang of languages)test(lang+' saved selections and channel copy keep included transfers distinct from a charter',()=>{
 for(const id of [...guided,'forest-shared']){
  const q=exampleQuote(id),record=catalog[q.productId];
  const quote=formatReferenceQuote({...q,displayText:'Old 9-seat vehicle'},lang);
  assert.deepEqual(quote.fleet,q.fleet);
  assert.equal(quote.totalKRW,q.totalKRW);
  assert.match(quote.displayText,includes[lang]);
  assert.doesNotMatch(quote.displayText,noVehicle);
  for(const party of ['2','4'])for(const vehicleType of ['','car9','car14','auto']){
   const c={...conditions,party,mode:q.sharedExample?'shared':'private',vehicleType};
   const item=canonicalItem(record,lang,c,quote);
   assert.deepEqual(item.missing,[]);
   assert.equal(item.summary.split('08:30').length,2);
   for(const text of [item.summary,item.details,channelBrief([{...item,included:true}],lang)]){
    assert.match(text,includes[lang]);
    assert.doesNotMatch(text,noVehicle);
    assert.equal(ride[lang].test(text),party==='2'&&!q.sharedExample&&id!=='canyon');
    assert.equal(driver[lang].test(text),id==='canyon');
   }
  }
 }
 for(const id of ['day-charter','airport-pickup']){
  const quote=formatReferenceQuote(exampleQuote(id),lang);
  assert.match(quote.displayText,/9인승|9座|9-seat/);
  const item=canonicalItem(catalog[id],lang,{...conditions,vehicleType:'car14'},quote);
  assert.match(item.summary,/14인승|14座|14-seat/);
 }
});

test('unexpired revision 8 or earlier pair quotes never enter drafts, cached prices, undo or channel text',()=>{
 const blank={version:1,revision:0,items:[],undo:null};
 for(const lang of languages)for(const id of [...guided,'forest-shared']){
  const raw=fixtures[id].response.quote, record=catalog[raw.productId];
  const c={...conditions,mode:raw.sharedExample?'shared':'private',notes:'Keep guest requests',vehicleType:'car9'};
  for(const pricingRevision of [undefined,7,8]){
   const old={...raw,party:2,pricingRevision,expiresOn:'2099-01-01',displayText:'STALE_RATE',priceLabel:'STALE_RATE'};
   assert.equal(formatReferenceQuote(old,lang),null);
   const current=canonicalItem(record,lang,c,old);
   assert.equal(current.quote,null);
   assert.equal(current.amountKRW,null);
   const item={...current,amountKRW:9876543,quote:old,displayAmountText:'STALE_RATE',revision:1,included:true,
      summary:'STALE_RATE',details:'STALE_RATE',missing:['차량','车型','Vehicle']};
   const cache={...blank,items:[item],undo:{index:0,item}};
   const state=readState({getItem:()=>JSON.stringify(cache)});
   for(const copy of [state.items[0],state.undo.item,transition(blank,{type:'save',item}).item]){
    assert.equal(copy.quote,null);
    assert.equal(copy.amountKRW,null);
    assert.deepEqual(copy.conditions,c);
    assert.match(copy.details,/Keep guest requests/);
    assert.doesNotMatch(copy.summary+' '+copy.details,noVehicle);
    assert.doesNotMatch(JSON.stringify(copy),/STALE_RATE|9876543/);
   }
   const draft=channelBrief([item],lang);
   assert.doesNotMatch(draft,/STALE_RATE|9,876,543|9876543/);
   assert.match(draft,/Keep guest requests/);
  }
  const valid={...exampleQuote(id),party:2};
  assert.ok(formatReferenceQuote(valid,lang));
  assert.ok(canonicalItem(record,lang,c,valid).quote);
  if(!raw.sharedExample)assert.ok(formatReferenceQuote({...valid,party:3,pricingRevision:8},lang));
 }
 for(const id of ['day-charter','airport-pickup'])assert.ok(formatReferenceQuote({...exampleQuote(id),party:2,pricingRevision:8},'ko'));
});

test('a direct response with an old two-guest rate is pending, including a shared example',async t=>{
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  const {productId,conditions:c}=JSON.parse(options.body);
  const quote={...exampleQuote(c.mode==='shared'?'forest-shared':productId),pricingRevision:8,party:Number(c.party)};
  return Response.json({status:'ok',quote});
 });
 for(const id of guided){
  assert.deepEqual(await resolveReferenceQuote(catalog[id],conditions),{status:'pending',quote:null});
  assert.equal((await resolveReferenceQuote(catalog[id],{...conditions,party:'3'})).status,'ok');
 }
 assert.deepEqual(await resolveReferenceQuote(catalog.forest,{...conditions,mode:'shared'}),{status:'pending',quote:null});
});
