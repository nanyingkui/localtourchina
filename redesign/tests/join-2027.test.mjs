import test from 'node:test';
import assert from 'node:assert/strict';
import {tours,copy,locales} from '../join-2027/content.mjs';
import {earliest,total,matches} from '../join-2027/tours.mjs';
import {joinFields,saveJoinFields} from '../public/assets/admin-join-2027.mjs';

test('same solo fee, standard rate and cutoff for each storefront language',()=>{
  assert.deepEqual(tours.map(t=>[t.id,t.base,t.extra,t.lead]),[
    ['forest',90000,40000,2],['tianmen',80000,40000,2],
    ['canyon',100000,40000,2],['furong',140000,80000,7]]);
  for(const labels of [...Object.values(copy),...tours.flatMap(t=>[t.name,t.route,t.meet,t.fees])]){
    assert.equal(labels.length,locales.length);
    assert.ok(labels.every(s=>s.trim().length));
  }
  assert.equal(earliest('2026-12-28',2),'2027-01-01');
  assert.equal(earliest('2026-12-28',7),'2027-01-04');
  assert.equal(earliest('2027-02-27',2),'2027-03-01');
  assert.equal(earliest('2027-12-25',7),'2028-01-01');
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
