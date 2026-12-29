import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {DURATION_IDS,TIER_IDS,getPlan} from '../brand-upgrade/product-range-data.mjs';
import {guideRate} from '../brand-upgrade/service-rate-labels.mjs';
import {rangePayload,inquiryHref,renderRange,renderSelectDetail,renderSelectedPlan} from '../brand-upgrade/product-range.mjs';
const root=path.resolve(import.meta.dirname,'../..');
const runtime=fs.readFileSync(path.join(root,'redesign/brand-upgrade/product-range.js'),'utf8');
const standardRates={
 classic: {3:[95,89,79,81,76,74,72],4:[119,111,89,93,89,86,83],5:[146,134,105,111,106,103,99]},
 select: {3:[101,97,84,85,81,79,76],4:[126,116,96,99,94,91,89],5:[156,141,114,118,111,108,105]},
 premium: {3:[115,112,97,97,94,90,88],4:[145,132,112,114,109,106,103],5:[181,162,134,136,130,126,122]},
};
const contextKey='ltc-product-range-context-v1';
const preferenceKey='ltc-private-tour-preferences-v1';

for(const lang of ['ko','zh','en']){
 test(`${lang} all nine plans preserve the supplied duration, meal and appointment semantics and approved Classic prices`,()=>{
  const ids=new Set();
  for(const n of DURATION_IDS)for(const tier of TIER_IDS){
   const p=getPlan(lang,n,tier);ids.add(p.id);
   assert.equal(p.itinerary.length,n+1);
   assert.deepEqual(p.itinerary.map(d=>d.day),Array.from({length:n+1},(_,i)=>i+1));
   assert.equal(p.hotelNights,n);assert.equal(p.showCount,1);
   assert.deepEqual(Object.keys(p.price), ['2','3','4','5','6','7','8','9','10']);
   assert.deepEqual([2,3,4,5,6,8,10].map(count => p.price[count]/10000), standardRates[tier][n]);
   for(let a=3;a<=10;a++){
    if(a!==5)assert.ok(p.price[a]<=p.price[a-1]);
    assert.ok(p.price[a]*a>p.price[a-1]*(a-1));
    if(a>5 && a%2)assert.equal(p.price[a],p.price[a-1]);
   }
   const detail=renderSelectedPlan(lang,n,tier);
   assert.ok(detail.includes(p.display.fiveGuestNote));
   assert.ok(detail.includes((p.price[5]*5).toLocaleString('en-US')));
   assert.doesNotMatch(detail,/4–5명|4–5人|4–5 guests/);
   if (tier === 'classic') {
    assert.doesNotMatch(p.classic.rateLines.join(' '),/2–3/);
    assert.equal(p.classic.rateLines.length,7);
    assert.doesNotMatch(p.classic.rateLines.join(' '),/4–5/);
    assert.ok(p.classic.rateLines[3].includes((p.price[5]*5).toLocaleString('en-US')));
    for (const odd of [7,9]) assert.ok(p.inquiryText.includes(`${odd-1}–${odd}`));
    assert.match(p.classic.inclusions.join(' '), /VIP/);
    assert.ok(p.inquiryText.includes(p.classic.rateLines[4]));
    assert.ok(p.inquiryText.includes(p.classic.senior));
    assert.match(p.classic.senior, /60/);
    assert.match(p.classic.senior, /귀국 전 마지막|回国前行程安排的最后一餐|last included meal/);
    assert.doesNotMatch(p.classic.senior, /할인|减[58]万|save KRW/);
   }
   assert.equal(p.status,'quote-required');
   assert.equal(p.mealUpgrades,tier==='classic'?0:tier==='select'?n-1:'all');
   assert.equal(p.massage.count,tier==='premium'?2:1);
   assert.equal(p.massage.minutesEach,tier==='select'?90:80);
   assert.equal(p.massage.oilWithinMinutes,null,'oil timing is not silently inferred');
   assert.equal(p.meals.length,n===4&&tier==='select'?3:0,'only the supplied Select menu is expanded');
   assert.ok(p.inquiryText.includes(p.upgrades.find(u=>u.key==='meals').title));
   const url=new URL(inquiryHref(lang,n,tier),'https://localtourchina.com');
   assert.equal(url.searchParams.get('trip'),'custom','never inherit legacy package pricing');
   assert.equal(url.searchParams.get('planNights'),String(n));
   assert.equal(url.searchParams.get('planTier'),tier);
   assert.match(p.conditions.join(' '),/23/,'last-day feasibility remains conditional');
  }
  assert.equal(ids.size,9);
 });
 test(`${lang} five-night route returns from Furong and does not inherit the four-night stream day`,()=>{
  const stream={ko:'금편계',zh:'金鞭溪',en:'Golden Whip Stream'}[lang];
  const furong={ko:'부용진',zh:'芙蓉',en:'Furong'}[lang];
  for(const tier of TIER_IDS){
   const four=getPlan(lang,4,tier),five=getPlan(lang,5,tier);
   assert.ok(four.itinerary.some(d=>d.title.includes(stream)));
   assert.ok(!five.itinerary.some(d=>d.title.includes(stream)));
   assert.ok(five.itinerary[4].title.includes(furong));
   assert.match(five.itinerary[4].title,/복귀|回张家界|returning to Zhangjiajie/);
  }
 });
 test(`${lang} public pages separate configuration selection from retained legacy product prices`,()=>{
  const range=renderRange(lang),detail=renderSelectDetail(lang);
  assert.equal((range.match(/data-plan-duration=/g)||[]).length,3);
  assert.equal((range.match(/data-plan-tier=/g)||[]).length,3);
  assert.match(range,/zhangjiajie-other-trips\.html/);
  assert.ok(range.includes(guideRate(lang)));
  assert.doesNotMatch(range.replace(guideRate(lang),''),/data-product-price|data-product-glance|experience45|₩[\d,]+/);
  assert.match(detail,/planNights=4&planTier=select/);
  assert.match(detail,/id="select-meals"/);
  assert.match(detail,/vehicle-nine-interior/);
 });
}

// Exercise the shipped enhancement against native event/storage operations and
// the original form's observable contract: input saves; submit/popstate builds
// a review from the live fields. No browser booking/network APIs are provided.
function consultation({lang='ko',query='?trip=custom&planNights=4&planTier=select',hash='',value='',previous='',preferencePrevious='',storageFailure=false}={}){
 class Events{
  constructor(){this.listeners={};}
  addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
  dispatchEvent(event){for(const fn of this.listeners[event.type]||[])fn(event);return true;}
 }
 class Event{constructor(type,options={}){this.type=type;Object.assign(this,options);}}
 const events=new Events(),form=new Events();
 let preferenceBox=null;
 class Element extends Events{
  constructor(){super();this.inputs=[];}
  setAttribute(){}
  set innerHTML(html){this.html=html;this.inputs=[...html.matchAll(/value="([^"]+)" data-plan-preference/g)].map(match=>({value:match[1],checked:false}));}
  get innerHTML(){return this.html;}
  querySelectorAll(){return this.inputs;}
 }
 const preferenceHost={insertAdjacentElement(position,box){assert.equal(position,'beforebegin');preferenceBox=box;}};
 const field={value,closest:()=>preferenceHost,dispatchEvent(e){form.dispatchEvent(e);}};
 const children=new Events();
 children.value='0';
 form.elements={namedItem:name=>name==='wishes'?field:name==='childrenCount'?children:null};
 const review={hidden:hash!=='#review'},message={value:'STALE REVIEW\nold configuration',style:{},scrollHeight:180},chosen={innerHTML:'legacy chosen itinerary'};
 let saved='';form.addEventListener('input',()=>{saved=field.value;});
 const renderLegacyReview=()=>{review.hidden=false;message.value='Recommend a trip for us\nDate undecided\nAdditional requests: '+field.value;};
 form.addEventListener('submit',renderLegacyReview);events.addEventListener('popstate',()=>{if(hash==='#review')renderLegacyReview();});
 const store=new Map(previous?[[contextKey,previous]]:[]);if(preferencePrevious)store.set(preferenceKey,preferencePrevious);
 const sessionStorage={getItem(k){if(storageFailure)throw Error('storage disabled');return store.get(k)??null;},setItem(k,v){if(storageFailure)throw Error('storage disabled');store.set(k,v);},removeItem(k){if(storageFailure)throw Error('storage disabled');store.delete(k);}};
 const languages=['ko','zh','en'].map(l=>({dataset:{journeyLanguagePath:(l==='ko'?'/':'/'+l+'/')+'consultation.html'},href:'',lang:l}));
 const nodes={'[data-product-range-data]':{textContent:JSON.stringify({lang,plans:rangePayload(lang)})},'#consult-form':form,'#chosen-route':chosen,'#review-step':review,'#inquiry-message':message};
 const sandbox={document:{createElement:()=>new Element(),querySelector:s=>nodes[s]??null,querySelectorAll:s=>s==='[data-journey-language]'?languages:[]},location:{search:query,hash,href:'https://localtourchina.com/consultation.html'+query+hash},URL,URLSearchParams,sessionStorage,Event,PopStateEvent:Event,addEventListener:events.addEventListener.bind(events),dispatchEvent:events.dispatchEvent.bind(events)};
 vm.runInNewContext(runtime,sandbox);
 return {field,form,review,message,chosen,store,languages,children,preferences:preferenceBox,changePreferences(ids){for(const input of preferenceBox.inputs)input.checked=ids.includes(input.value);preferenceBox.dispatchEvent(new Event('change'));},saved:()=>saved,submit:()=>form.dispatchEvent(new Event('submit'))};
}

test('new inquiry keeps personal notes and changes only the generated product context',()=>{
 const old=getPlan('ko',4,'select').inquiryText,newPlan=getPlan('ko',5,'premium');
 const c=consultation({query:'?trip=custom&planNights=5&planTier=premium',value:'Please arrange twin beds.\n\n'+old,previous:old});
 assert.ok(c.field.value.startsWith('Please arrange twin beds.'));
 assert.equal(c.field.value,'Please arrange twin beds.');
 assert.ok(!c.field.value.includes(old));
 assert.equal(c.saved(),c.field.value);
 c.submit();
 assert.ok(c.message.value.startsWith(newPlan.title));
 assert.ok(c.message.value.includes('Please arrange twin beds.'));
 assert.ok(!c.message.value.includes('STALE REVIEW'));
});

test('opening a legacy inquiry removes only the previous generated range proposal',()=>{
 const old=getPlan('ko',4,'select').inquiryText;
 const c=consultation({query:'?trip=regular56',value:'Keep my existing note.\n\n'+old,previous:old});
 assert.equal(c.field.value,'Keep my existing note.');
 assert.equal(c.saved(),'Keep my existing note.');
 assert.equal(c.store.has(contextKey),false);
 assert.equal(c.chosen.innerHTML,'legacy chosen itinerary');
});

test('reloading the review refreshes the chosen plan and preserves notes before copy is possible',()=>{
 const old=getPlan('ko',4,'select').inquiryText,newPlan=getPlan('en',3,'classic');
 const c=consultation({lang:'en',query:'?trip=custom&planNights=3&planTier=classic',hash:'#review',value:'No spicy food.\n\n'+old,previous:old});
 assert.equal(c.review.hidden,false);
 assert.ok(c.message.value.startsWith(newPlan.title));
 assert.ok(!c.message.value.includes(newPlan.inquiryText));
 assert.ok(!c.message.value.includes(newPlan.classic.rateLines[4]));
 assert.ok(c.message.value.includes('No spicy food.'));
 assert.ok(!c.message.value.includes(old));
 for(const a of c.languages){const u=new URL(a.href,'https://localtourchina.com');assert.equal(u.searchParams.get('planNights'),'3');assert.equal(u.searchParams.get('planTier'),'classic');}
});

test('same-plan reload is idempotent and disabled storage never prevents consultation',()=>{
 const p=getPlan('zh',4,'select');
 const c=consultation({lang:'zh',value:'Need a quiet room.\n\n'+p.inquiryText,previous:p.inquiryText});
 assert.equal(c.field.value,'Need a quiet room.');
 const disabled=consultation({lang:'zh',value:'Need a quiet room.',storageFailure:true});
 assert.equal(disabled.field.value,'Need a quiet room.');
 assert.ok(disabled.field.value.startsWith('Need a quiet room.'));
 disabled.submit();assert.ok(disabled.message.value.startsWith(p.title));
});

test('invalid product URL cannot inject text or silently select a new tier',()=>{
 const c=consultation({query:'?trip=custom&planNights=4&planTier=%3Cscript%3E',value:'Personal note'});
 assert.equal(c.field.value,'Personal note');
 assert.equal(c.chosen.innerHTML,'legacy chosen itinerary');
 assert.equal(c.store.has(contextKey),false);
});


test('private-tour preferences are optional, reach the real inquiry text and can be cleared without touching notes',()=>{
 const notes='Please arrange twin beds.\nFamily note: keep the afternoon flexible.';
 const c=consultation({value:notes});
 assert.equal(c.preferences.inputs.length,5);
 assert.ok(c.preferences.inputs.every(input=>!input.checked));
 c.changePreferences(['first-china','gentle-pace']);
 assert.equal(c.field.value,notes);
 c.field.value=notes+'\nNo stairs after lunch.';
 c.submit();
 assert.match(c.message.value,/부모님과 여유롭게 걷고 싶어요/);
 assert.match(c.message.value,/No stairs after lunch/);
 c.submit();assert.ok(c.message.value.includes('중국 여행이 처음이에요'));
 c.changePreferences([]);c.submit();
 assert.ok(c.message.value.includes(notes));
 assert.doesNotMatch(c.message.value,/여행 준비 요청:/);
 assert.equal(c.store.has(preferenceKey),false);
});

test('preference reload and language/plan changes keep one translated block and unchanged traveller notes',()=>{
 const original=consultation({value:'Keep this personal note.'});
 original.changePreferences(['local-life','group-photos']);
 const same=consultation({value:original.field.value,previous:original.store.get(contextKey),preferencePrevious:original.store.get(preferenceKey)});
 same.submit();assert.equal(same.message.value.split('여행 준비 요청:').length-1,1);
 assert.equal(same.preferences.inputs.filter(input=>input.checked).length,2);
 const changed=consultation({lang:'zh',query:'?trip=custom&planNights=5&planTier=premium',value:same.field.value,previous:same.store.get(contextKey),preferencePrevious:same.store.get(preferenceKey)});
 assert.ok(!changed.field.value.includes(getPlan('zh',5,'premium').inquiryText));
 changed.submit();assert.ok(changed.message.value.startsWith(getPlan('zh',5,'premium').title));
 assert.ok(changed.field.value.startsWith('Keep this personal note.'));
 assert.match(changed.message.value,/希望留下一起出镜的合照/);
 assert.doesNotMatch(changed.field.value,/여행 준비 요청:/);
 changed.submit();assert.ok(changed.message.value.includes('旅行准备偏好：'));
});

test('preferences work with storage disabled, and legacy inquiries shed only their generated preference line',()=>{
 const c=consultation({value:'My note',storageFailure:true});
 c.changePreferences(['child-rest']);c.changePreferences(['group-photos']);
 c.submit();assert.equal(c.message.value.split('여행 준비 요청:').length-1,1);
 assert.doesNotMatch(c.message.value,/아이 쉬는 시간을/);
 c.changePreferences([]);assert.ok(c.field.value.startsWith('My note'));
 const source=consultation({value:'A note I wrote myself.'});source.changePreferences(['first-china']);
 const line='여행 준비 요청: 중국 여행이 처음이에요';
 const legacy=consultation({query:'?trip=regular56',value:source.field.value+'\n\n'+line,previous:source.store.get(contextKey),preferencePrevious:JSON.stringify({ids:['first-china'],line})});
 assert.equal(legacy.field.value,'A note I wrote myself.');
 assert.equal(legacy.preferences,null);
});

for(const lang of ['ko','zh','en'])test(`${lang} services are shared, bounded, and have a clearly illustrative Forest Park briefing`,()=>{
 const html=renderRange(lang),detail=renderSelectDetail(lang);
 assert.equal((html.match(/id="private-tour-service"/g)||[]).length,1);
 assert.equal((detail.match(/id="private-tour-service"/g)||[]).length,1);
 assert.match(html,/pr-service-example/);
 assert.match(html,/예시이며|服务说明示例|Illustrative service example/);
 assert.match(html,/금지합니다|禁止导游个人|prohibited from accepting/);
 assert.doesNotMatch(html,/24시간|24小时|24\/7|무제한|无限点餐/);
 for(const plan of Object.values(rangePayload(lang))){assert.ok(plan.price[2]&&plan.price[10]);assert.equal(plan.servicePreferences.length,5);}
});

test('a general custom enquiry accepts preferences without assigning a duration, tier or product price',()=>{
 const c=consultation({query:'?trip=custom',value:'Please suggest a suitable length.'});
 assert.equal(c.preferences.inputs.length,5);
 c.changePreferences(['gentle-pace']);
 assert.ok(c.field.value.startsWith('Please suggest a suitable length.'));
 c.submit();assert.match(c.message.value,/부모님과 여유롭게 걷고 싶어요/);
 assert.equal(c.chosen.innerHTML,'legacy chosen itinerary');
 assert.equal(c.store.has(contextKey),false);
 assert.ok(!c.field.value.includes(getPlan('ko',4,'select').inquiryText));
 c.submit();assert.ok(c.message.value.startsWith('Recommend a trip for us'));
});


test('a child changes the displayed price and outgoing quote to an adult subtotal, without changing personal notes',()=>{
 const c=consultation({query:'?trip=custom&planNights=4&planTier=select&partySize=4',value:'Quiet room'});
 assert.match(c.chosen.innerHTML,/일행 합계 384만 원/);
 c.children.value='1';c.children.dispatchEvent({type:'input'});c.submit();
 for(const text of [c.chosen.innerHTML,c.message.value]){
  assert.match(text,/만 15세 이상 소계 384만 원/);
  assert.doesNotMatch(text,/일행 합계/);
 }
 assert.equal(c.field.value,'Quiet room');
 c.children.value='0';c.children.dispatchEvent({type:'input'});c.submit();
 assert.match(c.message.value,/일행 합계 384만 원/);
 assert.doesNotMatch(c.message.value,/어린이 요금/);
});

test('only the selected Classic price reaches the review, never another party’s rate',()=>{
 const c=consultation({query:'?trip=custom&planNights=3&planTier=classic&partySize=2'});
 c.submit();
 assert.match(c.message.value,/1인 95만 원 · 일행 합계 190만 원/);
 assert.doesNotMatch(c.message.value,/4–5명|79만 원/);
 assert.equal(c.field.value,'');
});

test('alternate route requests never carry a price for the standard route',()=>{
 for (const [nights,route] of [[5,'scenery']]) {
  const c=consultation({query:'?trip=custom&planNights='+nights+'&planTier=classic&partySize=2&route='+route});
  c.submit();
  assert.doesNotMatch(c.chosen.innerHTML+c.message.value,/만 원|₩/);
  assert.match(c.message.value,/부용진/);
 }
});

test('Furong swaps and additions include the fee once in each enquiry and language',()=>{
 for(const lang of ['ko','zh','en'])for(const tier of TIER_IDS)for(const nights of [3,4,5]){
  const query='?trip=custom&planNights='+nights+'&planTier='+tier+'&partySize=4&route=furong';
  const c=consultation({lang,query});
  c.submit();
  const base=getPlan(lang,nights,tier).price[4];
  const unit=base+(nights===5?0:100000);
  const money=x=>lang==='ko'?x/10000+'만 원':lang==='zh'?x/10000+'万韩元':'KRW '+x.toLocaleString('en-US');
  for(const output of [c.chosen.innerHTML,c.message.value]){
   assert.ok(output.includes(money(unit)),output);
   assert.ok(output.includes(money(unit*4)),output);
   if(nights<5)assert.match(output,/왕복 장거리 차량비|往返芙蓉镇的长途车费|round-trip transport/);
  }
  for(const link of c.languages)assert.equal(new URL(link.href,'https://localtourchina.com').searchParams.get('route'),nights===5?null:'furong');
 }
});
test('Furong changes no solo or large group into a fixed quote and retains requested hotel',()=>{
 for(const ending of ['partySize=1','partySize=11','partySize=4&hotel=preferred']){
  const c=consultation({query:'?trip=custom&planNights=4&planTier=select&route=furong&'+ending});
  c.submit();
  assert.match(c.message.value,/1인 \+10만 원/);
  assert.doesNotMatch(c.message.value,/일행 합계|NaN/);
 }
});
