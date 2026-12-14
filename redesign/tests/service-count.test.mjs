import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const code=readFileSync(new URL('../notebook/ko/service-data.js',import.meta.url),'utf8');
function service(){
 const store=new Map();
 const context={window:{},sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}};
 vm.runInNewContext(code,context);
 return context.window.Services;
}
test('invalid and partial counts do not become valid on handoff',()=>{
 const data=service();
 for(const value of [null,undefined,false,[],1.5,'','0','-2','01.5','101','NaN','0x10','four']){
  assert.equal(data.partySize(value),null,String(value));
 }
});
for(const name of ['airport','charter','guide']){
 test(name+' accepts equivalent valid counts, retaining notes and rejecting fractional parties',()=>{
  const data=service();
  const selection=data.read(name);
  for(const [input,output] of [['04','4'],['4.0','4'],['10','10'],['0100','100']]){
   selection.fields.party=input;
   selection.notes={luggage:'two cases'};
   data.save(selection);
   const restored=data.read(name);
   assert.equal(restored.fields.party,output);
   assert.equal(restored.notes.luggage,'two cases');
   selection.fields.party=output;
   assert.equal(data.key(restored),data.key(selection));
  }
  selection.fields.party='4.5';
  data.save(selection);
  assert.equal(data.partySize(data.read(name).fields.party),null);
 });
}
