import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createCareInquiryMonitor} from '../public/assets/admin-care-alerts.mjs';

const old={id:'synthetic-old',service:'care',created_at:'2026-11-29T01:00:00.000Z'};
const newer={id:'synthetic-new',service:'care',created_at:'2026-11-29T01:01:00.000Z'};
function setup(api){
  let visible=true,next=0;const timers=new Map(),events=[],calls=[];
  const monitor=createCareInquiryMonitor({api:async(path,opts)=>{calls.push({path,opts});return api(path,opts);},isVisible:()=>visible,onChange:s=>events.push(s),setTimer:(fn,delay)=>{const id=++next;timers.set(id,{fn,delay});return id;},clearTimer:id=>timers.delete(id)});
  return {monitor,timers,events,calls,setVisible:v=>{visible=v;return monitor.visibilityChanged();},tick:async()=>{const found=[...timers].find(([,t])=>t.delay===30000);assert.ok(found,'30 second poll scheduled');timers.delete(found[0]);await found[1].fn();}};
}

test('first authenticated list is a silent baseline; polls only Care metadata',async()=>{
  const h=setup(async()=>[old]);await h.monitor.check();assert.equal(h.calls.length,0);
  h.monitor.sync([old]);assert.equal(h.calls.length,0);assert.equal(h.monitor.state().pendingCount,0);
  await h.tick();assert.equal(h.monitor.state().pendingCount,0);
  const u=new URL(h.calls[0].path,'https://test.invalid');
  assert.equal(u.searchParams.get('select'),'id,service,created_at');
  assert.equal(u.searchParams.get('service'),'eq.care');assert.equal(u.searchParams.get('limit'),'100');
  assert.equal(u.searchParams.get('created_at'),'gte.'+old.created_at);
  assert.equal(h.calls[0].opts.method,'GET');assert.ok(h.calls[0].opts.signal instanceof AbortSignal);
  h.monitor.stop();
});

test('new IDs at the timestamp boundary are detected once; old unknown metadata is not new',async()=>{
  const sameTime={...old,id:'synthetic-same-time-new'},older={...old,id:'synthetic-older',created_at:'2026-11-28T01:00:00Z'};
  const h=setup(async()=>[old,sameTime,newer,older]);h.monitor.sync([old]);await h.tick();
  assert.equal(h.monitor.state().pendingCount,2);await h.tick();assert.equal(h.monitor.state().pendingCount,2);
  h.monitor.sync([old,sameTime,newer]);assert.equal(h.monitor.state().pendingCount,0);h.monitor.stop();
});

test('visible errors preserve unviewed arrivals and retry without exposing response details',async()=>{
  let mode='ok';const h=setup(async()=>{if(mode==='offline')throw Error('private@example.invalid');if(mode==='invalid')return {private:'sensitive'};return [newer];});
  h.monitor.sync([old]);await h.tick();assert.equal(h.monitor.state().pendingCount,1);
  mode='offline';await h.tick();assert.equal(h.monitor.state().error,true);assert.equal(h.monitor.state().pendingCount,1);
  assert.ok(!JSON.stringify(h.events).includes('private@'));
  mode='invalid';await h.tick();assert.equal(h.monitor.state().error,true);
  mode='ok';await h.tick();assert.equal(h.monitor.state().error,false);assert.equal(h.monitor.state().pendingCount,1);h.monitor.stop();
});

test('hidden pages stop polling and returning checks once immediately',async()=>{
  const h=setup(async()=>[newer]);h.monitor.sync([old]);await h.setVisible(false);
  assert.equal(h.timers.size,0);await h.monitor.check();assert.equal(h.calls.length,0);
  await h.setVisible(true);assert.equal(h.calls.length,1);assert.equal(h.monitor.state().pendingCount,1);
  assert.equal([...h.timers.values()].filter(t=>t.delay===30000).length,1);h.monitor.stop();
});

test('logout aborts and discards late responses; overlapping polls cannot run',async()=>{
  let finish;const h=setup(async()=>new Promise(r=>finish=r));h.monitor.sync([old]);const pending=h.monitor.check();
  await h.monitor.check();assert.equal(h.calls.length,1);h.monitor.stop();assert.equal(h.calls[0].opts.signal.aborted,true);
  finish([newer]);await pending;assert.equal(h.monitor.state().running,false);assert.equal(h.monitor.state().pendingCount,0);assert.equal(h.timers.size,0);
});

test('manual list refresh supersedes a pending check instead of re-alerting viewed records',async()=>{
  let finish;const h=setup(async()=>new Promise(r=>finish=r));h.monitor.sync([old]);const pending=h.monitor.check();
  h.monitor.sync([old,newer]);finish([newer]);await pending;assert.equal(h.monitor.state().pendingCount,0);
  assert.equal(h.monitor.state().error,false);h.monitor.stop();
});

test('bounded polling indicates a lower-bound count when the result limit is reached',async()=>{
  const arrivals=Array.from({length:100},(_,i)=>({...newer,id:'synthetic-'+i}));const h=setup(async()=>arrivals);h.monitor.sync([old]);await h.tick();
  assert.equal(h.monitor.state().pendingCount,100);assert.equal(h.monitor.state().limited,true);h.monitor.stop();
});

const source=fs.readFileSync(new URL('../public/assets/admin.js',import.meta.url),'utf8');
test('explicit Care refresh snapshots the current draft before loading and does not interrupt saving or lead entry',async()=>{
  const steps=[],fields={leadForm:null};for(const id of ['scopeFilter','serviceFilter','sortFilter','search','statusFilter','queueFilter','ownerFilter','dateFrom','dateTo'])fields[id]={value:'old'};
  fields.orderList={scrollIntoView(){steps.push('scroll');}};
  const ctx=vm.createContext({q:id=>fields[id],savingOrder:false,area:'active',rememberDraft:()=>steps.push('rememberDraft'),loadOrders:async()=>{steps.push('loadOrders');return true;},unifiedHub:{setView:()=>steps.push('orders')},renderMetrics(){},renderList(){}});
  vm.runInContext(source.slice(source.indexOf('  async function refreshCareInquiries()'),source.indexOf('  function populateFilters()')),ctx);
  assert.equal((await ctx.refreshCareInquiries()).ok,true);assert.deepEqual(steps.slice(0,2),['rememberDraft','loadOrders']);assert.equal(fields.serviceFilter.value,'care');assert.equal(fields.sortFilter.value,'newest');
  steps.length=0;ctx.savingOrder=true;assert.equal((await ctx.refreshCareInquiries()).ok,false);assert.equal(steps.length,0);
  ctx.savingOrder=false;fields.leadForm={};assert.equal((await ctx.refreshCareInquiries()).ok,false);assert.equal(steps.length,0);
  fields.leadForm=null;fields.hubContentForm={};assert.equal((await ctx.refreshCareInquiries()).ok,false);assert.equal(steps.length,0);
});

test('guest progress links use real locale paths and preserve the original capability scope',()=>{
  const start=source.indexOf('const customerUrl=()=>'),end=source.indexOf(";q('copyGuestContact')",start);
  assert.ok(start>=0&&end>start);const fn=source.slice(start,end)+';customerUrl();';
  for(const [language,path]of[['zh','/zh/inquiry-status.html'],['ko','/inquiry-status.html'],['en','/en/inquiry-status.html']]){
    const result=vm.runInNewContext(fn,{x:{language,access_token:'synthetic&a?b'},location:{origin:'https://localtourchina.com'}});
    const u=new URL(result);assert.equal(u.pathname,path);assert.equal(u.searchParams.get('token'),'synthetic&a?b');assert.equal(u.searchParams.has('lang'),false);
  }
  assert.equal(vm.runInNewContext(fn,{x:{traveler_user_id:'synthetic'},location:{origin:'https://localtourchina.com'}}),'https://localtourchina.com/app/');
});
