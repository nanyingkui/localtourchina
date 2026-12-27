import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {itinerary,total,parkIssue,parkTicket,parkWindow,requiredSteps,fullQuote,southRide} from '../join-2027/tours.mjs';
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
  assert.deepEqual(issues(a,b),[]);
  assert.deepEqual(issues(a,{...b,key:'own'}),[]);
  assert.deepEqual(issues(a,{...b,date:'2027-02-14'}),['parkRange']);
  assert.deepEqual(issues(a,trip('canyon','10')),['clash']);
  assert.deepEqual(issues(trip('furong','10'),trip('tianmen','10')),['tight']);
  assert.deepEqual(issues(a,trip('furong','10')),['clash']);
});
test('day one counts toward four calendar days, including leap days and year boundaries',()=>{
  assert.equal(parkWindow(''),null);
  assert.equal(parkWindow('2027-02-29'),null);
  assert.deepEqual(parkWindow('2027-01-30'),{min:'2027-01-31',max:'2027-02-02'});
  assert.deepEqual(parkWindow('2028-02-28'),{min:'2028-02-29',max:'2028-03-02'});
  assert.deepEqual(parkWindow('2027-12-31'),{min:'2028-01-01',max:'2028-01-03'});
  const first='2027-01-30';
  for(const date of ['2027-01-31','2027-02-01','2027-02-02']){
    assert.equal(parkIssue({first,date,route:'A'}),'');
  }
  for(const date of ['2027-01-29',first,'2027-02-03']){
    assert.equal(parkIssue({first,date,route:'A'}),'parkRange');
  }
});
test('a South Gate visit needs an entry slot, never an East Gate route',()=>{
  const south={date:'2027-01-30',entrance:'south',slot:'10:00–11:00'};
  assert.equal(parkIssue(south),'');
  assert.equal(parkIssue({...south,slot:'',route:'A'}),'entrySlot');
  assert.equal(parkIssue({...south,entrance:'east'}),'needPath');
  assert.equal(parkIssue({...south,entrance:'east',route:'B'}),'');
  assert.equal(parkIssue({...south,entrance:''}),'needGate');
  assert.equal(parkIssue({...south,first:'2027-01-27'}),'');
  assert.equal(parkIssue({...south,first:'2027-01-26'}),'parkRange');
  const independent={day:'2027-02-02',gate:'east',time:'10:00–11:00'};
  assert.equal(parkIssue({...south,independent}),'needPath');
  assert.equal(parkIssue({...south,independent:{...independent,path:'A'}}),'');
  assert.equal(parkIssue({...south,independent:{...independent,gate:'south'}}),'');
});
test('Huangshizhai cable car coverage follows the purchased pass',()=>{
  const tx={southIncluded:'covered',southExtra:'extra',southCheck:'check'};
  assert.equal(southRide('all',tx),'covered');
  for(const key of ['two','basic'])assert.equal(southRide(key,tx),'extra');
  assert.equal(southRide('own',tx),'check');
});
test('a second reservation is optional, with its own required fields when selected',()=>{
  const primary={date:'2027-01-30',route:'A'};
  assert.equal(parkIssue(primary),'');
  assert.equal(parkIssue({...primary,date:''}),'entryDay');
  assert.equal(parkIssue({...primary,route:''}),'needPath');
  const check=changes=>parkIssue({...primary,independent:{day:'2027-02-02',time:'11:00–12:00',gate:'south',...changes}});
  assert.equal(check({}),'');
  assert.equal(check({day:''}),'entryDay');
  assert.equal(check({day:'2027-02-03'}),'parkRange');
  assert.equal(check({time:''}),'entrySlot');
  assert.equal(check({gate:''}),'needGate');
  assert.equal(check({gate:'east'}),'needPath');
  assert.equal(check({gate:'east',path:'B'}),'');
  const managed={...trip('forest','10',2,'all'),bookingIssue:check({time:''})};
  assert.equal(requiredSteps([managed],true).ready,false);
  assert.equal(requiredSteps([{...managed,bookingIssue:''}],true).ready,true);
  assert.equal(requiredSteps([{...trip('forest','10'),date:''}],true).ready,true);
});
test('one pass per original guest, two separate guide days and independent extras',()=>{
  const prices=JSON.parse(fs.readFileSync(new URL('../../catalog-site/catalog.json',import.meta.url),'utf8')).tickets.pricing.direct_prices;
  const quote=(day,key,n=2,meal=0)=>({...trip('forest',day,n,key),q:fullQuote(prices,tours.find(t=>t.id==='forest'),key,{adult:n},meal,0,0)});
  assert.equal(parkTicket('',true),'');
  assert.equal(parkTicket('own',true),'own');
  for(const key of ['all','two','basic']){
    const a=quote('10',key),b=quote('13',parkTicket(key,true));
    assert.equal(b.key,'reuse');
    assert.equal(b.q.admission,0);
    assert.equal(itinerary([a,b]).sum,a.q.sum+180000);
    assert.equal(itinerary([a,quote('13',key)]).sum,a.q.sum+180000);
    assert.equal(itinerary([a,quote('13',b.key,2,15000)]).sum,a.q.sum+210000);
  }
  const solo=itinerary([quote('10','all',1),quote('12','reuse',1)]);
  assert.equal(solo.extra,80000);
  assert.equal(solo.sum,180000+prices['forest.all.adult']);
  assert.equal(itinerary([quote('10','own'),quote('13','own')]).sum,360000);
  assert.equal(fullQuote(prices,tours.find(t=>t.id==='tianmen'),'reuse',{adult:2},0,0,0),null);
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
