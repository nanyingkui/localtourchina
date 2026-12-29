import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';
const root=path.resolve(import.meta.dirname,'../..'),src=path.join(root,'redesign/notebook');
const document={documentElement:{lang:'en'},body:{classList:{add(){}}},querySelectorAll(){return []},querySelector(){return null},createElement(){return {setAttribute(){},addEventListener(){}}},addEventListener(){}};
const setup=()=>{const session=new Map(),sandbox={window:{},document,location:{hostname:'localhost',pathname:'/en/index.html',search:'',hash:''},sessionStorage:{getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v)},Intl,URLSearchParams,Date,Number,String,JSON,AbortController,MutationObserver:class{observe(){}}};sandbox.window.NotebookData={fx:{date:'2026-11-16',rates:{USD:0.00074913,CNY:0.0049941}},catalog:JSON.parse(fs.readFileSync(path.join(root,'catalog-site/catalog.json')))};vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(src,'notebook-runtime.js'),'utf8'),sandbox);vm.runInContext(fs.readFileSync(path.join(src,'dated34.js'),'utf8'),sandbox);return {sandbox,session,N:sandbox.window.Notebook,D:sandbox.window.Dated34};};
test('vehicle quote uses the server currency total, not its containing object',()=>{const {N}=setup();assert.equal(N.transportMoney({totalKRW:17000,prices:{USD:{unit:13,total:13}}}),'$13');});
test('dated package never substitutes the former fixed table for hotel_pending',()=>{const {D}=setup();const s=D.read();s.status='hotel_pending';s.pendingDates=['2026-12-01'];assert.match(D.result(s),/need confirmation/);assert.doesNotMatch(D.result(s),/870,000|850,000|NaN/);assert.equal(D.valid(s),false);});
test('dated package rejects stale or mismatched quote conditions',()=>{const {D}=setup();let s=D.read();s.quote={key:JSON.stringify(s.fields),pricingRevision:23,checkedAt:Date.now(),totalKRW:1};assert.equal(D.valid(s),true);s.fields.party='5';assert.equal(D.valid(s),false);s.quote.key=JSON.stringify(s.fields);s.quote.checkedAt=Date.now()-16*60*1000;assert.equal(D.valid(s),false);});
test('new route identity and channel consent remain distinct',()=>{const product=fs.readFileSync(path.join(src,'ko/product-45.js'),'utf8');assert.match(product,/"id": "experience45"/);for(const f of ['journeys.js','service-inquiry.js']){const s=fs.readFileSync(path.join(src,'ko',f),'utf8');assert.doesNotMatch(s,/about:blank|location\.replace\(CHAT/);assert.match(s,/Notebook\.openContact/);}});
test('translations cover all customer strings including final deltas',()=>{const missing=JSON.parse(fs.readFileSync(path.join(src,'missing-translations.json')));assert.deepEqual(missing,[]);});

test('manual-only five-day experience never quotes a fixed adult price in any language',()=>{const {sandbox}=setup();vm.runInContext(fs.readFileSync(path.join(src,'ko/product-45.js'),'utf8'),sandbox);for(const party of ['성인 2명','成人2人','2 adults','성인 4명','成人4人','4 adults']){const q=sandbox.window.Product45.quoteFor({party,arrival:'night'});assert.equal(q.status,'custom',party);assert.equal(q.total,undefined);}});

test('foreign-language age and room changes cannot retain an adult base quote',()=>{const {sandbox}=setup();vm.runInContext(fs.readFileSync(path.join(src,'ko/product-45.js'),'utf8'),sandbox);for(const fields of [{companions:'70岁老人'},{companions:'70 years old'},{room:'single rooms'},{room:'武陵源酒店'}])assert.equal(sandbox.window.Product45.quoteFor({party:'4 adults',...fields}).status,'custom');});

test('localized direct contact remains a complete anchor with an absolute canonical',()=>{
 for(const [prefix,target]of [['','https://pf.kakao.com/_hvrmn/chat'],['zh/','/zh/travel-safety.html?channel=wechat'],['en/','https://wa.me/821055722601']]){
  const html=fs.readFileSync(path.join(root,prefix+'index.html'),'utf8');
  const anchor=html.match(/<a\b[^>]*class="[^"]*\bltc-nav-contact\b[^"]*"[^>]*>[\s\S]*?<\/a>/)?.[0];
  assert.ok(anchor,prefix+' intact navigation contact anchor');
  const opening=anchor.match(/^<a\b[^>]*>/)[0];
  assert.match(opening,/\bdata-contact-mode="inquiry"/,prefix+' contact handoff mode remains explicit');
  assert.ok(opening.includes('href="'+target+'"'),prefix+' correct channel before JavaScript');
  assert.doesNotMatch(anchor.slice(opening.length),/<a\b/,prefix+' contact anchor is not truncated into another link');
  assert.ok(anchor.endsWith('</a>'),prefix+' complete contact anchor');
  const canonical = 'https://localtourchina.com/' + (prefix ? prefix+'index.html' : '');
  assert.ok(html.includes('rel="canonical" href="'+canonical+'"'));
 }
});

test('editing invalidates old clipboard results and hides the previous chat shortcut',async()=>{
 const {N,sandbox}=setup();
 Object.assign(sandbox,{setTimeout,clearTimeout});
 const field={value:'5 guests'},status={},fallback={};
 const review=N.reviewClipboard(field,status,fallback);
 let finish;
 sandbox.navigator={clipboard:{writeText:()=>new Promise(resolve=>{finish=resolve;})}};
 const pending=review.copy('copied','manual');
 review.reset();field.value='6 guests';finish();
 assert.equal(await pending,false);
 assert.equal(status.textContent,'');assert.equal(fallback.hidden,true);
 sandbox.navigator.clipboard.writeText=async text=>{assert.equal(text,'6 guests');};
 assert.equal(await review.copy('copied','manual'),true);
 assert.equal(status.textContent,'copied');assert.equal(fallback.hidden,false);
 review.reset();
 assert.equal(status.textContent,'');assert.equal(fallback.hidden,true);
});

test('clipboard refusal selects the current inquiry for manual copying and never opens chat',async()=>{
 const {N,sandbox}=setup();
 Object.assign(sandbox,{setTimeout,clearTimeout,navigator:{clipboard:{writeText:async()=>{throw Error('denied');}}}});
 const field={value:'6 guests',focus(){},select(){this.selected=this.value;}},status={},fallback={};
 const review=N.reviewClipboard(field,status,fallback);
 assert.equal(await review.copy('copied','manual'),false);
 assert.equal(field.selected,field.value);assert.equal(status.textContent,'manual');assert.equal(fallback.hidden,false);
});
