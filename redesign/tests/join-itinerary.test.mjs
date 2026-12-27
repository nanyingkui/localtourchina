import test from 'node:test';
import assert from 'node:assert/strict';
import {itinerary,total} from '../join-2027/tours.mjs';
import {tours} from '../join-2027/content.mjs';
import {joinFields,saveJoinFields} from '../public/assets/admin-join-2027.mjs';

function trip(id,day,n=2,key='own'){
  const line=tours.find(t=>t.id===id);
  return {id,date:'2027-02-'+day,key,q:total(line,n,0,0,0)};
}
test('split dates keep separate headcounts, in chronological order',()=>{
  const first=trip('forest','10'),second=trip('tianmen','12',1),last=trip('furong','15',1);
  const items=[last,second,first];
  const bill=itinerary(items);
  assert.deepEqual(bill.sorted,[first,second,last]);
  assert.equal(bill.sum,400000);
  assert.equal(bill.extra,120000);
  assert.equal(bill.issues.size,0);
  assert.equal(items[0],last);
  assert.equal(itinerary([first,{...second,q:null}]).sum,null);
});
test('same-day conflicts, transfers and inclusive four-day admission window',()=>{
  const a=trip('forest','10',2,'all'),b=trip('forest','13',2,'two');
  const issues=(...items)=>Array.from(itinerary(items).issues.values());
  assert.deepEqual(issues(a,b),['duplicate']);
  assert.deepEqual(issues(a,{...b,key:'own'}),[]);
  assert.deepEqual(issues(a,{...b,date:'2027-02-14'}),[]);
  assert.deepEqual(issues(a,trip('canyon','10')),['clash']);
  assert.deepEqual(issues(trip('furong','10'),trip('tianmen','10')),['tight']);
  assert.deepEqual(issues(a,trip('furong','10')),['clash']);
});
test('operator can save another park day under the same order without doubling a day',()=>{
  const data={},fields={},q=id=>fields[id]??={};
  for(const id of ['forest','forest2']){
    const key='join27'+id;
    q(key).checked=true;q(key+'Date').value='2027-02-14';
    q(key+'Pax').value='2';q(key+'Open').value='1';
  }
  assert.throws(()=>saveJoinFields(q,data),/同一游览日/);
  q('join27forest2Date').value='2027-02-16';
  saveJoinFields(q,data);
  assert.deepEqual(data.join_2027.forest2,{date:'2027-02-16',pax:2,open:true});
  assert.match(joinFields({service:'daytour',admin_data:data},String),/join27forest2Date[^>]*2027-02-16/);
});
