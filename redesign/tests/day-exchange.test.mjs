import test from 'node:test';
import assert from 'node:assert/strict';
import {createExchange} from '../../supabase/functions/ltc-runtime/exchange.mjs';

const now=Date.parse('2026-12-24T06:00Z');
const rates={CNY:.005,USD:.00075};
const stale={date:'2026-11-15',rates};
const ok={date:'2026-12-23',rates};
const result=value=>Response.json({base:'KRW',...value});
test('forest, Tianmen and canyon wait for the same first exchange response',async()=>{
 let release,calls=0;
 const fetchRates=createExchange(()=>{calls++;return new Promise(resolve=>{release=resolve})},()=>now);
 const work=Promise.all([fetchRates(stale),fetchRates(stale),fetchRates(stale)]);
 release(result(ok));
 assert.deepEqual(await work,[ok,ok,ok]);
 assert.deepEqual(await fetchRates(stale),ok);
 assert.equal(calls,1);
});
test('failed or malformed refresh does not poison the cache and cannot override a valid fallback',async()=>{
 let calls=0;
 const reply=[new Response(null,{status:503}),result({...ok,rates:{...rates,USD:-1}}),result(stale),result(ok)];
 const read=createExchange(()=>reply[calls++],()=>now);
 for(let i=0;i<3;i++)assert.equal(await read(ok),ok);
 assert.deepEqual(await read(stale),ok);
 assert.equal(calls,4);
});
test('an expired value cannot become current by waiting or retrying',async()=>{
 let time=now;
 const read=createExchange(()=>result(ok),()=>time);
 assert.deepEqual(await read(stale),ok);
 time+=10*86400000;
 const returned=await read(stale);
 assert.ok(time-Date.parse(returned.date)>7*86400000);
});
