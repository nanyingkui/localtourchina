import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {rangePayload} from '../brand-upgrade/product-range.mjs';

const read = path => fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const key = 'ltc-zjj-selection-preview-v1';
const plan = size => '?trip=custom&planNights=4&planTier=select&partySize=' + size;
const old = {party:'2', dates:'June', childrenCount:'1', childAge0:'8', childHeight0:'126',
  childBed0:'추가 침대·객실 희망', room:'Twin and extra bed', wishes:'Old request'};
const session = fields => new Map([[key, JSON.stringify({fields,concerns:['Old question']})]]);

// Run the real form, family, session and quote handlers in page order. No network
// or browser. Only number inputs and the dynamically rendered bed options need parsing.
function load(store, search, lang='ko', hash='#quote-review') {
  const location = new URL('https://example.invalid/consultation.html' + search + hash);
  const history = {replaceState(state, _, path){this.state=state;location.href=new URL(path,location).href;}};
  history.pushState=history.replaceState;
  const sessionStorage = {getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
  const elements=[];
  elements.namedItem=name=>elements[name]||null;
  function node(){
    const listeners={};
    return {
      addEventListener(type,fn){(listeners[type]??=[]).push(fn);},
      dispatchEvent(event){
        for(const fn of listeners[event.type]||[])fn(event);
        if(this.name && event.bubbles)form.dispatchEvent(event);
      },
      setAttribute(){},getAttribute(){return null;},insertAdjacentElement(){},
      closest(){return {childNodes:[],after(){},insertAdjacentElement(){}};},scrollIntoView(){},focus(){},style:{},
      querySelectorAll(selector){return selector==='[data-plan-preference]'?this.preferences:[];},querySelector:()=>node(),
      set innerHTML(html){
        this.html=html;
        this.preferences=[...html.matchAll(/value="([^"]+)" data-plan-preference/g)].map(m=>({value:m[1]}));
        for(const tag of html.matchAll(/<input\b[^>]*name="(child\w+)"[^>]*>/g)){
          input(tag[1],tag[0].match(/\bvalue="([^"]*)"/)?.[1]??'');
        }
        for(const tag of html.matchAll(/<select name="(childBed\d+)">([\s\S]*?)<\/select>/g)){
          const opts=[...tag[2].matchAll(/<option([^>]*)>([^<]+)<\/option>/g)];
          const [,attrs,label]=opts.find(o=>o[1].includes('selected'))||opts[0];
          input(tag[1],attrs.match(/value="([^"]+)"/)?.[1]||label);
        }
      },
      get innerHTML(){return this.html;}
    };
  }
  function input(name,value=''){
    const control=Object.assign(node(),{name,value});
    elements.push(control);elements[name]=control;
  }
  for(const name of ['party','dates','room','wishes'])input(name);
  const integer=(v,min,max)=>v!==''&&Number.isInteger(+v)&&+v>=min&&+v<=max;
  const checks=()=>integer(elements.party.value,1,30)&&integer(elements.childrenCount.value,0,30)&&
    Array.from({length:+elements.childrenCount.value},(_,i)=>elements['childAge'+i].value).every(v=>integer(v,0,14));
  const form=Object.assign(node(),{elements,reportValidity:checks,checkValidity:checks});
  const nodes={'#consult-form':form,'#review-step':Object.assign(node(),{hidden:true}),'[data-product-range-data]':{textContent:JSON.stringify({lang,plans:rangePayload(lang)})}};
  const document={documentElement:{lang},body:{dataset:{page:'consultation'}},fonts:{ready:Promise.resolve()},
    createElement:node,querySelectorAll:()=>[],querySelector:s=>s.startsWith('#')?(nodes[s]??=node()):nodes[s]||null};
  const env=Object.assign(node(),{sessionStorage,document,location,history,URL,URLSearchParams,Event,PopStateEvent:Event,
    Notebook:{translate:v=>v,reviewClipboard:()=>({reset(){}})},ProductCatalog:{get:()=>null,partyFromText:()=>null}});
  env.window=env;
  env.addEventListener=env.addEventListener.bind(env);
  env.dispatchEvent=env.dispatchEvent.bind(env);
  const context=vm.createContext(env);
  for(const file of ['notebook/assets/family-rule.js','notebook/ko/journey-data.js','notebook/ko/journeys.js','brand-upgrade/product-range.js']){
    if(file==='brand-upgrade/product-range.js' && hash==='#review' && search.startsWith('?trip=custom&planNights=4&planTier=select')){
      assert.ok(nodes['#review-step'].hidden,'package review must wait for the deferred price script');
    }
    vm.runInContext(read(file),context,{filename:file});
  }
  return {elements,nodes,location,family:env.NotebookFamily,review:()=>nodes['#inquiry-message'].value,
    type(name,value){elements[name].value=value;elements[name].dispatchEvent(new Event('input',{bubbles:true}));},
    submit(){form.dispatchEvent(new Event('submit',{cancelable:true}));}};
}

test('a new price group never borrows the previous family, and returning restores both drafts',()=>{
  const store=session(old);
  const four=load(store,plan(4));
  assert.equal(four.elements.party.value,'4');
  assert.equal(four.elements.childrenCount.value,'0');
  assert.match(four.review(),/일행 합계 384만 원/);
  assert.doesNotMatch(four.review(),/June|Twin|Old|어린이 1/);
  four.type('wishes','New request');
  const two=load(store,plan(2));
  assert.match(two.review(),/만 15세 이상 소계 252만 원/);
  assert.match(two.review(),/어린이 1: 8 세, 126 cm, 추가 침대·객실 희망/);
  assert.match(two.review(),/Old request/);
  assert.match(two.review(),/Old question/);
  assert.equal(two.elements.room.value,old.room);
  assert.equal(load(store,plan(4)).elements.wishes.value,'New request');
});

test('a child-rest preference and old generated price text stay with the right form until migration',()=>{
  const store=session({...old,party:'성인 2명',wishes:old.wishes+'\nOld rate'});
  store.set('ltc-private-tour-preferences-v1',JSON.stringify({ids:['child-rest'],line:''}));
  store.set('ltc-product-range-context-v1','Old rate');
  const four=load(store,plan(4),'ko','#review');
  assert.match(four.review(),/일행 합계 384만 원/);
  assert.doesNotMatch(four.review(),/Old rate|아이 쉬는/);
  const two=load(store,plan(2),'en','#review');
  assert.match(two.review(),/Time for children to rest/);
  assert.match(two.review(),/Old request/);
  assert.doesNotMatch(two.review(),/Old rate/);
  assert.match(load(store,plan(2),'ko','#review').review(),/아이 쉬는/);
});

test('legacy bed labels survive language changes and serialize as stable option IDs',()=>{
  for(const [id,ko,zh,en] of [
    ['confirm','상담하며 정하기','咨询后确认','Confirm during consultation'],
    ['share','기존 침대 함께 쓰기 희망','希望共用现有床位','Prefer sharing an existing bed'],
    ['extra','추가 침대·객실 희망','希望加床或增加房间','Prefer an extra bed or room']
  ]){
    for(const legacy of [ko,zh,en,id]){
      const store=session({...old,childBed0:legacy});
      for(const [lang,label] of [['zh',zh],['en',en],['ko',ko]]){
        const page=load(store,plan(2),lang);
        assert.equal(page.elements.childBed0.value,id);
        assert.equal(JSON.parse(store.get(key)).fields.childBed0,id);
        assert.ok(page.review().includes(label));
      }
    }
  }
});

test('editing the active form keeps its family and prices numerically valid leading zeros',()=>{
  const store=session({...old,childAge0:'08'});
  const page=load(store,plan(2),'ko','');
  page.type('party','04');
  page.submit();
  assert.match(page.review(),/만 15세 이상 소계 384만 원/);
  assert.match(page.review(),/어린이 1: 8 세, 126 cm/);
  assert.match(page.review(),/차량 좌석 기준\): 5/);
  assert.equal(page.location.searchParams.get('partySize'),'4');
  assert.equal(load(store,plan(4)).elements.childHeight0.value,'126');
  for(const invalid of ['',null,undefined,'15','-1','2.5'])assert.equal(page.family.valid({...old,childAge0:invalid}),false);
});

test('11+ requires an exact number and preserves it across reload and group switches',()=>{
  const store=session(old);
  const page=load(store,plan(11));
  assert.equal(page.elements.party.value,'');
  assert.equal(page.elements.childrenCount.value,'0');
  assert.equal(page.nodes['#review-step'].hidden,true);
  page.type('party','15');
  page.type('wishes','Large group');
  assert.equal(load(store,plan(11)).elements.party.value,'15');
  assert.equal(load(store,plan(1)).elements.childrenCount.value,'0');
  const again=load(store,plan(11));
  assert.equal(again.elements.party.value,'15');
  assert.equal(again.elements.wishes.value,'Large group');
  again.submit();
  assert.doesNotMatch(again.review(),/홈페이지 참고 요금/);
  for(const party of ['11+','11.5']){
    assert.equal(load(session({party}),plan(11)).elements.party.value,'');
  }
});

test('age 0 and 14 are included in seats but excluded from the adult subtotal',()=>{
  const store=session({...old,party:'4 adults',childrenCount:'2',childAge0:'0',childAge1:'14',childBed1:'share'});
  const page=load(store,plan(4),'zh');
  assert.match(page.review(),/15岁及以上小计 384万韩元/);
  assert.match(page.review(),/车辆座位依据）: 6/);
  assert.match(page.review(),/儿童 1: 0 岁, 126 cm, 希望加床或增加房间/);
  assert.match(page.review(),/儿童 2: 14 岁, 身高待确认, 希望共用现有床位/);
  const invalid=load(session({...old,childAge0:'15'}),plan(2));
  assert.equal(invalid.nodes['#review-step'].hidden,true);
  assert.equal(load(session({party:'2.5'}),'?trip=custom','ko','#review').nodes['#review-step'].hidden,true);
});

test('only an explicit valid package and party change may switch drafts',()=>{
  for(const query of ['?trip=custom&partySize=4',plan(31),plan(''),plan(4).replace('select','invalid'),plan(4).replace('custom','invalid')]){
    const page=load(session(old),query,'ko','');
    assert.equal(page.elements.party.value,'2');
    assert.equal(page.elements.childAge0.value,'8');
  }
  const page=load(session({wishes:'First note'}),plan(4));
  assert.equal(page.elements.wishes.value,'First note');
  const pending=load(session({...old,childAge0:''}),plan(2));
  assert.equal(pending.nodes['#review-step'].hidden,true);
});

test('five full fares use the dedicated quote and explain the extra room and seats in all languages',()=>{
  const store=session({wishes:'Family trip'});
  for(const [lang,total,room,seat] of [
    ['ko',/일행 합계 495만 원/,/세 번째 객실/,/차량 좌석/],
    ['zh',/整团合计 495万韩元/,/第3间房/,/车辆座位/],
    ['en',/Group total KRW 4,950,000/,/third room/,/vehicle seating/],
  ]){
    const page=load(store,plan(5),lang);
    for(const text of [page.review(),page.nodes['#chosen-route'].innerHTML]){
      assert.match(text,total);
      assert.match(text,room);
      assert.match(text,seat);
    }
  }
  const four=load(store,plan(4),'ko');
  assert.match(four.review(),/일행 합계 384만 원/);
  assert.doesNotMatch(four.review(),/495만 원|세 번째 객실/);
});
