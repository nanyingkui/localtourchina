import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {setImmediate} from 'node:timers/promises';
import {validateCareInput,validReceipt,chinaToday,maxTravelDate} from '../care/care-validation.mjs';

const source=fs.readFileSync(new URL('../care/care-form.mjs',import.meta.url),'utf8').replace(/^import[^\n]+\n/,'');
const received={status:'received',reference:'LTC-20261129-ABCDEF123456'};
const response=(body=received)=>({ok:true,status:200,json:async()=>body});

function runtime({lang='ko',dialog='supported',clipboard='supported',responses=[response()]}={}){
 const nodes=new Map(),calls=[],writes=[],copied=[],timers=new Set();let active=null;
 class Node{
  constructor(id){this.id=id;this.hidden=false;this.disabled=false;this.textContent='';this.value='';this.checked=false;this.dataset={};this.attributes={};this.listeners=new Map();}
  addEventListener(name,callback){this.listeners.set(name,callback);}
  async fire(name,event={}){return this.listeners.get(name)?.({target:this,preventDefault(){},...event});}
  setAttribute(name,value){this.attributes[name]=value;}
  removeAttribute(name){delete this.attributes[name];}
  setCustomValidity(value){this.validityMessage=value;}
  focus(){active=this;}
  scrollIntoView(){this.scrolled=true;}
 }
 for(const id of ['care-inquiry-form','care-feedback','care-success','care-reference','care-copy-reference','care-copy-feedback','care-success-dialog','care-success-close','care-dialog-title','care-dialog-reference','care-dialog-copy-reference','care-dialog-copy-feedback','care-dialog-email','care-success-email','submit'])nodes.set(id,new Node(id));
 const form=nodes.get('care-inquiry-form'),button=nodes.get('submit'),success=nodes.get('care-success'),modal=nodes.get('care-success-dialog');
 success.hidden=true;button.disabled=true;form.querySelector=()=>button;form.reportValidity=()=>false;
 const values={city:'상하이',date:'',date_unknown:true,service:'interpretation',people:'1',customer_name:'Feedback test',email:'FEEDBACK@EXAMPLE.INVALID',privacy_consent:true,crossborder_consent:true,website:''};
 const controls=Object.entries(values).map(([name,value])=>{const n=new Node(name);n.name=name;if(typeof value==='boolean'){n.type='checkbox';n.checked=value;n.value='on';}else n.value=value;return n;});
 controls.push(button);controls.namedItem=name=>controls.find(x=>x.name===name);form.elements=controls;
 modal.open=false;modal.opens=0;
 if(dialog!=='unsupported')modal.showModal=()=>{if(dialog==='throws')throw Error('dialog unavailable');modal.open=true;modal.opens++;};
 modal.close=()=>{modal.open=false;modal.listeners.get('close')?.();};
 const storage=new Map();
 const context={
  document:{documentElement:{lang:lang==='zh'?'zh-CN':'ko'},getElementById:id=>nodes.get(id)||null},
  window:{LOCALTOUR_SUPABASE:{url:'https://znfcmancrhymrdnlowuh.supabase.co',key:'sb_publishable_test_fixture'}},
  navigator:{clipboard:{writeText:async text=>{if(clipboard==='blocked')throw Error('not allowed');copied.push(text);}}},
  sessionStorage:{getItem:key=>storage.get(key)||null,setItem(key,value){writes.push([key,value]);storage.set(key,value);},removeItem:key=>storage.delete(key)},
  FormData:class{constructor(form){this.form=form;}*[Symbol.iterator](){for(const n of this.form.elements)if(n.name&&!n.disabled&&(n.type!=='checkbox'||n.checked))yield[n.name,n.value];}},
  fetch:async(url,options)=>{calls.push({url,...options,body:JSON.parse(options.body)});const next=responses.shift();if(next instanceof Error)throw next;return await next;},
  crypto:webcrypto,TextEncoder,AbortController,
  setTimeout(fn,delay){const timer=setTimeout(fn,delay);timers.add(timer);return timer;},clearTimeout(timer){timers.delete(timer);clearTimeout(timer);},
  validateCareInput,validReceipt,chinaToday,maxTravelDate,
 };
 vm.runInNewContext(source,context);
 return {nodes,form,button,success,modal,calls,writes,copied,storage,active:()=>active,submit:()=>form.fire('submit'),cleanup:()=>timers.forEach(clearTimeout)};
}

test('Care shows no acknowledgement until a valid server receipt, and locks the submitted snapshot',async()=>{
 let resolve;const pending=new Promise(r=>resolve=r),r=runtime({responses:[pending]});
 try{
  const sending=r.submit();while(!r.calls.length)await setImmediate();
  assert.equal(r.success.hidden,true);assert.equal(r.modal.opens,0);assert.equal(r.button.disabled,true);
  assert.equal(r.form.elements.namedItem('email').disabled,true);
  await r.submit();assert.equal(r.calls.length,1,'a second click cannot submit while pending');
  r.form.elements.namedItem('email').value='later-edit@example.invalid';
  resolve(response());await sending;
  assert.equal(r.form.hidden,true);assert.equal(r.success.hidden,false);assert.equal(r.modal.opens,1);
  assert.equal(r.nodes.get('care-success-email').textContent,'feedback@example.invalid','receipt describes the submitted value');
  assert.equal(r.nodes.get('care-dialog-reference').textContent,received.reference);
  assert.equal(r.active().id,'care-dialog-title');
  await r.nodes.get('care-success-close').fire('click');
  assert.equal(r.modal.open,false);assert.equal(r.active().id,'care-success');assert.equal(r.success.scrolled,true);
  await r.submit();assert.equal(r.calls.length,1,'confirmed receipt cannot be resubmitted');
  assert.equal(r.storage.size,0);
  assert.ok(r.writes.every(([,value])=>!value.includes('@')&&!value.includes('상하이')),'only the request digest and ID are retained');
 }finally{r.cleanup();}
});

test('an ambiguous failure keeps the form, and retry reuses the same request ID',async()=>{
 const r=runtime({lang:'zh',responses:[new Error('network timeout'),response()]});
 try{
  await r.submit();assert.equal(r.form.hidden,false);assert.equal(r.success.hidden,true);assert.equal(r.modal.opens,0);
  assert.equal(r.button.disabled,false);assert.match(r.button.textContent,/重试/);assert.match(r.nodes.get('care-feedback').textContent,/没有确认收到/);
  assert.equal(r.form.elements.namedItem('email').value,'FEEDBACK@EXAMPLE.INVALID');
  await r.submit();assert.equal(r.calls.length,2);assert.equal(r.calls[0].body.p_request_id,r.calls[1].body.p_request_id);
  assert.equal(r.modal.opens,1);assert.equal(r.success.hidden,false);
 }finally{r.cleanup();}
});

test('HTTP success without a received reference never shows a completed receipt',async()=>{
 for(const body of [{ok:true},{status:'paid',reference:received.reference},{status:'received',reference:'invalid'}]){
  const r=runtime({responses:[response(body)]});
  try{await r.submit();assert.equal(r.success.hidden,true);assert.equal(r.form.hidden,false);assert.equal(r.modal.opens,0);assert.equal(r.button.disabled,false);assert.equal(r.nodes.get('care-feedback').dataset.state,'error');}finally{r.cleanup();}
 }
});

test('a missing or failed native dialog cannot turn confirmed success into a failure',async()=>{
 for(const dialog of ['unsupported','throws']){
  const r=runtime({dialog});
  try{await r.submit();assert.equal(r.form.hidden,true);assert.equal(r.success.hidden,false);assert.equal(r.active().id,'care-success');assert.equal(r.nodes.get('care-feedback').textContent,'');assert.equal(r.nodes.get('care-reference').textContent,received.reference);await r.submit();assert.equal(r.calls.length,1);}finally{r.cleanup();}
 }
});

test('native invalid feedback sends nothing and never changes a consent choice',async()=>{
 const r=runtime({lang:'zh'});r.form.elements.namedItem('privacy_consent').checked=false;
 try{await r.form.fire('invalid');assert.equal(r.calls.length,0);assert.equal(r.success.hidden,true);assert.equal(r.nodes.get('care-feedback').hidden,false);assert.match(r.nodes.get('care-feedback').textContent,/检查/);assert.equal(r.form.elements.namedItem('privacy_consent').checked,false);}finally{r.cleanup();}
});

test('both receipt copies require a confirmed reference and keep fallback focus in their own surface',async()=>{
 for(const clipboard of ['supported','blocked'])for(const prefix of ['care','care-dialog']){
  const r=runtime({lang:'zh',clipboard});
  try{
   const button=r.nodes.get(`${prefix}-copy-reference`);
   await button.fire('click');assert.deepEqual(r.copied,[],'nothing can be copied before a confirmed receipt');
   await r.submit();assert.deepEqual(r.copied,[],'submission never copies or sends the reference automatically');
   if(prefix==='care')await r.nodes.get('care-success-close').fire('click');
   await button.fire('click');
   const status=r.nodes.get(`${prefix}-copy-feedback`);assert.equal(status.hidden,false);
   if(clipboard==='supported'){assert.deepEqual(r.copied,[received.reference]);assert.match(status.textContent,/已复制/);}
   else{assert.deepEqual(r.copied,[]);assert.match(status.textContent,/未能自动复制/);assert.equal(r.active().id,`${prefix}-reference`);}
   assert.equal(r.calls.length,1,'copying never contacts another service');
  }finally{r.cleanup();}
 }
});
