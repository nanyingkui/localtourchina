import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {referenceQuote,formatReferenceQuote,canonicalItem,mergeSelection} from '../src/selections/catalog-config.mjs';
import {contactChannel} from '../src/selections/contact-channels.mjs';
const catalogue=JSON.parse(fs.readFileSync(new URL('../../catalog-site/catalog.json',import.meta.url)));
const fx={date:'2026-11-13',rates:{CNY:.0049897,USD:.00074787}};
test('all canonical records produce matching public detail records in all three languages',()=>{
 const manifest=JSON.parse(fs.readFileSync(new URL('../../catalog-site/export-manifest.json',import.meta.url)));
 assert.equal(Object.keys(catalogue).length,manifest.productCount);
 assert.equal(new Set(Object.values(catalogue).flatMap(r=>Object.values(r.paths))).size,manifest.productCount*3);
 for(const record of Object.values(catalogue))for(const lang of ['ko','zh','en']){
  const html=fs.readFileSync(new URL('../../'+record.paths[lang].slice(1),import.meta.url),'utf8');
  const matches=[...html.matchAll(/<script[^>]*id="catalog-current"[^>]*>([\s\S]*?)<\/script>/g)];
  assert.equal(matches.length,1,record.id+'/'+lang);
  assert.deepEqual(JSON.parse(matches[0][1]),record,record.id+'/'+lang);
  assert.equal(canonicalItem(record,lang).id,'product:'+record.id);
  assert.doesNotMatch(html,/采购成本|整团利润|planning_cost|direct_cost/);
 }
});
test('all multi-day plans have the correct number of days and end with airport transfer',()=>{
 for(const record of Object.values(catalogue).filter(r=>r.discovery.group==='packages')){
  if(record.id==='experience45'){assert.equal(record.pricing.policy,'quote_required');assert.equal(record.pricing.requires_manual_review,true);assert.deepEqual(record.plans.map(p=>p.key),['late_night']);}else assert.equal(record.plans.length,3);
  for(const plan of record.plans){assert.equal(plan.days.length,record.pricing.nights+1);assert.match(plan.days.at(-1).code,/airport$/);for(const day of plan.days)for(const lang of ['ko','zh','en'])assert.ok(day.title[lang]&&day.text[lang].length>25)}
 }
});
test('unknown conditions and weaker conversion cannot masquerade as verified package prices',()=>{
 // Fixed rate isolates conversion rules from legitimate live catalogue price changes.
 const record=structuredClone(catalogue['45furong']);
 record.pricing.scenario_rates.regular.late_night['4']=1010000;
 const c={party:'4',mode:'private',date:'2026-12-08',arrival:'late',departure:'night',season:'regular',room:'standard'};
 assert.equal(referenceQuote(record,{...c,room:'extra'}),null);assert.equal(referenceQuote(record,{...c,departure:''}),null);
 const q=referenceQuote(record,c);assert.equal(q.totalKRW,4040000);
 assert.equal(formatReferenceQuote(q,'ko',{...fx,rates:{...fx.rates,CNY:.004}}),null);
 assert.match(formatReferenceQuote(q,'zh',fx).displayText,/¥20,158\.39/);assert.match(formatReferenceQuote(q,'en',fx).displayText,/\$3,021\.39/);
});
test('shared savings remain conditional, with no payable group total or client-entered combined size',()=>{
 for(const id of ['furong','fenghuang']){
  const q=referenceQuote(catalogue[id],{date:'2027-05-01',party:'2',mode:'shared',season:'regular',room:'standard'});
  assert.equal(q.exampleParty,4);assert.equal(q.totalKRW,null);
  assert.equal(q.savingPerPersonKRW,undefined);assert.equal(q.privatePerPersonKRW,undefined);
  const three=referenceQuote(catalogue[id],{...q.conditions,party:'3'});
  assert.ok(three.savingPerPersonKRW>0);
  for(const lang of ['ko','zh','en'])assert.ok(formatReferenceQuote(q,lang,fx).displayText);
 }
});
test('revised long treks have no fixed price while the walking day is customized',()=>{
 for(const id of ['trek45','trek56']){
  const record=catalogue[id];
  assert.equal(record.pricing.requires_manual_review,true);
  assert.equal(record.pricing.policy,'quote_required');
  assert.equal(record.pricing.scenario_rates,undefined);
  for(const plan of record.plans)assert.equal(plan.days.filter(d=>d.code==='custom_walk').length,1);
  for(const party of ['2','4'])assert.equal(referenceQuote(record,{date:'2027-04-12',party,mode:'private',arrival:'late',departure:'night',season:'regular',room:'standard'}),null);
 }
});
test('guide base excludes direct overtime and uncosted extras',()=>{
 const c={mode:'private',party:'2',date:'2026-12-08',language:'ko',guideRole:'tour',startTime:'09:00',endTime:'17:00',guideMeals:'provided'};
 const guide=referenceQuote(catalogue['local-guide'],c);assert.equal(guide.totalKRW,220000);assert.equal(guide.overtimeHoursPerDay,2);assert.equal(guide.directGuideOvertimeKRW,20000);
 assert.equal(referenceQuote(catalogue['local-guide'],{...c,guideMeals:'quote'}),null);
 assert.equal(contactChannel('zh').id,'nanyingkui');assert.match(contactChannel('en').url,/wa.me/);assert.match(contactChannel('ko').url,/kakao/);
});

test('all four Sanya tours require a manual quote without benchmark fields',()=>{
 for(const id of ['sanya-44','sanya-45','sanya-48','sanya-49']){
  const record=catalogue[id];
  assert.equal(record.pricing.policy,'quote_required',id);
  assert.equal(record.pricing.requires_manual_review,true,id);
  for(const key of ['markup_rate','source_unit_price','source_currency','source_url','source_checked_at','internal_pre_dec24']){
   assert.ok(!Object.hasOwn(record.pricing,key),id+' leaked '+key);
  }
  for(const mode of ['private','shared']){
   const c={date:'2027-05-01',mode,party:'4'};
   assert.equal(referenceQuote(record,c),null,id);
   for(const lang of ['ko','zh','en'])assert.equal(canonicalItem(record,lang,c).amountKRW,null);
  }
 }
});

test('retired Sanya records and saved benchmark quotes cannot reappear in selections or inquiry text',()=>{
 const stale={...catalogue['sanya-44'],pricing:{policy:'competitor_usd_from',source_unit_price:100,markup_rate:.05,requires_manual_review:false}};
 const current={...stale,pricing:{policy:'quote_required',requires_manual_review:true}};
 const c={date:'2027-05-01',mode:'private',party:'4',notes:'Keep this request'};
 const cached={basis:'benchmark-from',sourceUnitUSD:100,markupRate:.05,displayText:'Retired price USD 105',perPersonKRW:141000,totalKRW:null};
 assert.equal(referenceQuote(stale,c),null);
 for(const lang of ['ko','zh','en']){
  assert.equal(formatReferenceQuote(cached,lang,fx),null);
  const clean=canonicalItem(current,lang,c,cached);
  const saved={...clean,quote:cached,amountKRW:141000,details:cached.displayText};
  const restored=mergeSelection(current,lang,canonicalItem(current,lang),saved,false);
  for(const item of [clean,restored]){
   assert.equal(item.amountKRW,null);
   assert.equal(item.quote,null);
   assert.doesNotMatch(item.details,/Retired price/);
   assert.match(item.details,/Keep this request/);
  }
 }
});

test('catalogue export rejects private pricing fields, including nested snapshots',()=>{
 execFileSync('python3',['-B','-c',`
import runpy
validate = runpy.run_path('scripts/export-catalog.py')['validate_catalog']
record = dict(id='34', locales=dict.fromkeys(('ko','zh','en'),{}),
              paths={lang:'/'+lang+'.html' for lang in ('ko','zh','en')},
              discovery={'group':'packages'}, pricing={'pricingRevision':1,'hotelOptions':['a']})
validate({'34':record})
for key in ('markup_rate','source_unit_price','internal_pre_dec24'):
    for item in ({key:0}, {'options':[{key:{}}]}):
        try:
            validate({'34':dict(record,pricing={**record['pricing'],**item})})
        except ValueError as err:
            assert 'Private' in str(err)
        else:
            raise AssertionError('Private pricing field accepted: '+key)
`],{cwd:new URL('../../',import.meta.url)});
});

test('standalone Furong transfer does not replace airport hire and is unique across languages',async()=>{
 const {selectionIdentity,transition}=await import('../src/selections/model.mjs');
 let state={version:1,revision:0,items:[],undo:null};
 const hire={...canonicalItem(catalogue.vehicles,'ko'),amountKRW:50000};
 state=transition(state,{type:'save',item:hire}).state;
 const transfer={...hire,id:selectionIdentity('vehicles','furong'),kind:'furong',title:'Furong transfer',amountKRW:48000};
 state=transition(state,{type:'save',item:transfer}).state;
 assert.equal(state.items.length,2);assert.equal(state.items[0].amountKRW,50000);
 state=transition(state,{type:'save',item:{...transfer,title:'芙蓉镇接送'},expectedItemRevision:1}).state;
 assert.equal(state.items.length,2);assert.equal(state.items[1].amountKRW,48000);
});

test('guide display separates direct overtime from the base and includes it once in a party budget',()=>{
 const record=catalogue['local-guide'];
 const conditions={mode:'private',party:'4',date:'2027-03-16',language:'ko',guideRole:'tour',startTime:'09:00',guideMeals:'provided'};
 for(const [endTime,endDate,spend] of [['15:00',undefined,220000],['17:00',undefined,260000],['17:00','2027-03-17',520000],['16:30',undefined,null]]){
  const c={...conditions,endTime,...(endDate?{endDate}:{})};
  const raw=referenceQuote(record,c);
  for(const lang of ['ko','zh','en']){
   const quote=formatReferenceQuote(raw,lang,fx);
   assert.equal(quote.estimatedSpendKRW,spend);
   assert.equal(quote.totalKRW,220000*(endDate?2:1));
   assert.equal(canonicalItem(record,lang,c,quote).amountKRW,spend);
   if(lang==='ko'&&spend===260000)for(const figure of ['220,000','40,000','260,000'])assert.ok(quote.displayText.includes(figure));
  }
 }
 assert.equal(referenceQuote(record,{...conditions,party:'13',endTime:'17:00'}),null);
});

test('two-person rail and Fenghuang overnight trips keep the request but retire unconfirmed private totals',async()=>{
 const {resolveReferenceQuote,mergeSelection}=await import('../src/selections/catalog-config.mjs');
 for(const id of ['furong','fenghuang','56fh']){
  const record=catalogue[id],conditions={date:'2027-01-15',party:'2',mode:'private',arrival:'late',departure:'night',season:'regular',room:'standard'};
  assert.equal(referenceQuote(record,conditions),null);
  assert.deepEqual(await resolveReferenceQuote(record,conditions),{status:'pair_review',quote:null});
  assert.ok(referenceQuote(record,{...conditions,party:'3'}).totalKRW>0);
  const stale={totalKRW:555555,displayText:'555555'};
  const item=canonicalItem(record,'ko',conditions,stale);
  const merged=mergeSelection(record,'ko',item,{...item,amountKRW:555555,quote:stale,details:'555555'},false);
  for(const x of [item,merged]){
   assert.equal(x.amountKRW,null);assert.equal(x.quote,null);assert.doesNotMatch(x.details,/555555/);
   assert.deepEqual(x.conditions,conditions);
  }
 }
});
