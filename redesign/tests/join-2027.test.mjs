import test from 'node:test';
import fs from 'node:fs';
import {ticketValidation,ticketStore} from '../join-2027/ticket-store.mjs';
import assert from 'node:assert/strict';
import {tours,copy,locales} from '../join-2027/content.mjs';
import {requiredSteps,preferredDate,total,matches} from '../join-2027/tours.mjs';
import {joinFields,saveJoinFields} from '../public/assets/admin-join-2027.mjs';

test('same solo fee, standard rate and lead-time guidance for each storefront language',()=>{
  assert.deepEqual(tours.map(t=>[t.id,t.base,t.extra,t.lead]),[
    ['forest',90000,40000,2],['tianmen',80000,40000,2],
    ['canyon',100000,40000,2],['furong',140000,80000,7]]);
  for(const labels of [...Object.values(copy),...tours.flatMap(t=>[t.name,t.route,t.meet,t.fees])]){
    assert.equal(labels.length,locales.length);
    assert.ok(labels.every(s=>s.trim().length));
  }
});

test('the calendar never gates enquiries, even on overlapping or out-of-season dates',()=>{
  const tx={clearDate:'TBD',lastOnly:'By'};
  assert.equal(preferredDate({},tx),'TBD');
  assert.equal(preferredDate({last:'2027-05-04'},tx),'By 2027-05-04');
  for(const date of ['','2026-12-25','2027-01-01','2028-01-01']){
    const a={date,q:{n:2},key:'all'},b={date,q:{n:2},key:'own'};
    assert.equal(requiredSteps([a,b],true).ready,true);
    assert.equal(requiredSteps([a,b],false).ready,false);
    assert.equal(requiredSteps([{...a,q:null},b],true).ready,false);
    const incomplete={...b,key:''};
    assert.equal(requiredSteps([a,incomplete],true).ticket,incomplete);
    assert.equal(requiredSteps([a,incomplete],true).done,1);
  }
  assert.equal(requiredSteps([],true).ready,false);
});
test('each leg and meal scale per person; rail trips never charge hotel transfer',()=>{
  const [forest,tianmen,canyon,furong]=tours;
  assert.deepEqual(total(forest,1,15000,5000,15000),{sum:125000,extra:40000});
  assert.deepEqual(total(tianmen,2,15000,5000,15000),{sum:230000,extra:0});
  assert.deepEqual(total(canyon,3,0,0,0),{sum:300000,extra:0});
  assert.deepEqual(total(furong,1,0,15000,15000),{sum:140000,extra:80000});
  for(const n of [NaN,0,-1,1.9,100])assert.equal(total(forest,n,0,0,0),null);
});
test('guests only see up to three eligible groups, even on a mixed feed',()=>{
  const row=(n,x={})=>({route:'forest',day:'2027-01-0'+n,listed:true,pax:2,...x});
  const feed=[row(1),row(2,{pax:1}),row(3,{listed:false}),row(4,{route:'canyon'}),...[5,6,7,8].map(n=>row(n))];
  assert.deepEqual(matches(feed,tours[0],'2027-01-02'),[row(5),row(6),row(7)]);
  assert.deepEqual(matches(feed,tours[3],'2027-01-02'),[]);
  const south=row(6,{gate:'south'});
  assert.deepEqual(matches(feed,tours[0],'2027-01-02','south'),[]);
  assert.deepEqual(matches([...feed,south],tours[0],'2027-01-02','south'),[south]);
  assert.deepEqual(matches([south],tours[0],'2027-01-02','east'),[]);
});
test('operator can enrol multiple lines, remove one or remove all without touching payments',()=>{
  assert.equal(joinFields({service:'care'},String),'');
  assert.match(joinFields({service:'combo'},String),/join27furongPax/);
  const fields={join27Editor:{}},q=id=>fields[id]??={};
  const data={payments:[{id:'entry'}]};
  for(const id of ['forest','furong']){
    const key='join27'+id;
    q(key).checked=true;
    q(key+'Date').value='2027-02-14';
    q(key+'Pax').value='3';q(key+'Open').value=id==='forest'?'1':'0';
  }
  saveJoinFields(q,data);
  assert.equal(data.join_2027.forest.open,true);
  assert.equal(data.join_2027.furong.open,false);
  q('join27forest').checked=false;
  saveJoinFields(q,data);
  assert.deepEqual(data.join_2027,{furong:{date:'2027-02-14',pax:3,open:false}});
  q('join27furongDate').value='2027-02-29';
  assert.throws(()=>saveJoinFields(q,data));
  q('join27furongDate').value='2027-03-01';q('join27furongPax').value='1.25';
  assert.throws(()=>saveJoinFields(q,data));
  q('join27furong').checked=false;
  saveJoinFields(q,data);
  assert.deepEqual(data,{payments:[{id:'entry'}]});
});

test('only managed forest entries require a date and time slot in ticket enquiries',()=>{
  const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
  const validation=ticketValidation(read('assets/service-validation.js'));
  assert.ok(validation.includes("if(!el.closest('#reservation, #ltc-common-panel'))el.min=today;"));
  assert.ok(validation.includes("required(d);required(t)"));
  assert.ok(validation.includes("flag(d2,'forest')"));
  assert.ok(validation.includes("radio('forest-gate-'+n)"));
  assert.ok(validation.includes("radio('forest-route-'+n)"));
  assert.ok(validation.includes("radio('tianmen-route')"));
  assert.ok(validation.includes("date($('#vehicleDate'))"));
  assert.ok(validation.includes("date($('#privateStart'))"));
  assert.ok(!validation.includes("required($('#dates'))"));
  assert.ok(!validation.includes("date($('#canyonDate'))"));
  for(const [i,lang] of locales.entries()){
    const tx=Object.fromEntries(Object.entries(copy).map(([k,v])=>[k,v[i]]));
    const prices=JSON.parse(read('catalog-site/catalog.json')).tickets.pricing.direct_prices;
    const {decorate,offer}=ticketStore({tx,lang,prices,money:n=>'₩'+n,html:s=>s,ticketRules:'/ticket-rules.js'});
    const page=decorate(read((lang==='ko'?'':lang+'/')+'tickets.html'));
    assert.ok(page.includes('class="tc-hero"'));
    assert.ok(page.includes('src="/ticket-rules.js"'));
    assert.ok(!offer('own','forest').includes('checked'));
    assert.ok(offer('site','furong').includes('checked'));
    assert.ok(page.includes('id="tc-return"'));
    assert.ok(page.includes(tx.parkLimit));
    assert.equal((page.match(/data-gate="south"/g)||[]).length,2);
    assert.equal((page.match(/data-gate="east"/g)||[]).length,2);
    assert.ok(page.includes(tx.southChoice)&&page.includes(tx.southTip));
    assert.ok(page.includes(tx.southIncluded)&&page.includes(tx.southExtra));
    assert.ok(page.includes(tx.individual));
    if(lang==='en'){
      assert.ok(page.includes('id="tc-en-first"')&&page.includes('id="tc-en-second"'));
      assert.ok(page.includes("get('tc-en-entries').dataset.booking"));
      continue;
    }
    assert.ok(page.includes('id="tc-next"'));
    assert.ok(page.includes('id="ltj-mountain"'));
    assert.equal((page.match(/class="tc-land"/g)||[]).length,3);
    assert.ok(!page.includes("need($('#tianmenDate')"));
    for(const cls of ['date1','time1','date2','time2'])assert.ok(page.includes("need($('."+cls+"',root)"));
    assert.ok(page.includes("const secondStarted=$('#tc-return').checked"));
    assert.doesNotMatch(page,/3회차|4회차|第3次|第4次/);
    assert.ok(!page.includes('date2.min='));
    assert.ok(page.includes("needRadio('forest-route-1'"));
    assert.ok(page.includes("needRadio('tianmen-route'"));
    assert.ok(page.includes("needRadio('canyon-package'"));
  }
});
