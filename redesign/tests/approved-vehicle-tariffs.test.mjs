import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {transportMatrix} from '../../supabase/functions/ltc-runtime/pricing.mjs';
import {transportDisplay} from '../src/selections/transport-quote.mjs';

const rules=()=>({routes:{'forest-city-city':{product_id:'forest',rates:{car9:100,car14:160}}},fees:.03,reserve:.08,target_margin:.3,margin_floor:.25,profit_floor:0,growth_floor:100,fx:{rates:{CNY:.005}},guide_small:100,guide_large:120,guide_meal:0,tour_costs:{forest:{tickets:10}},listed_tariffs:{'forest-city-city|day|car9':{krw:40000,minimum_profit:50,margin_floor:.15},'forest-city-city|day|car14':{krw:60000,minimum_profit:80,margin_floor:.15}}});
test('two guests use one combined driver-guide or local rides, without changing charters or larger parties',()=>{
 // Use a non-binding growth floor for this small synthetic cost fixture.
 const r={...rules(),growth_floor:1};
 r.tour_costs.forest['午餐']=12;
 r.guide_meal=4;
 r.routes['canyon-city-city']={product_id:'canyon',rates:{car9:150,car14:185}};
 r.tour_costs.canyon={tickets:14,'午餐':12};
 const changed={...r,pair_day:{lunch:9,local_transport:56,canyon_bundle:176}};
 for(const vehicle of ['auto','car9','car14'])for(const route of Object.keys(r.routes)){
  const c={vehicle,route,guided:true,maxParty:7};
  const old=transportMatrix(r,c),rows=transportMatrix(changed,c);
  assert.deepEqual(rows.slice(1),old.slice(1));
  if(vehicle==='car14')assert.deepEqual(rows,old);
  else if(route.startsWith('canyon'))assert.equal(rows[0].direct,176+2*(14+9));
  else assert.equal(rows[0].direct,56+100+4+2*(10+9));
  if(route.startsWith('forest'))assert.deepEqual(transportMatrix(changed,{...c,guided:false}),transportMatrix(r,{...c,guided:false}));
 }
});
test('approved whole-vehicle tariff scales with vehicle count and retains fixed KRW under FX movement',()=>{
 const r=rules();for(const fx of [.005,.0051]){r.fx.rates.CNY=fx;for(const [vehicle,seats,rate]of [['car9',8,40000],['car14',13,60000]])for(const party of [1,8,9,13,14,30,99]){const row=transportMatrix(r,{route:'forest-city-city',vehicle,maxParty:party}).at(-1);assert.equal(row.totalKRW,Math.ceil(party/seats)*rate);assert.equal(row.safe,true);}}
});
test('approved standalone tariffs do not change guided tours, and unsafe costs suppress quotes',()=>{
 const r=rules(),plain=structuredClone(r);delete plain.listed_tariffs;const context={route:'forest-city-city',guided:true,maxParty:30};assert.deepEqual(transportMatrix(r,context),transportMatrix(plain,context));r.routes['forest-city-city'].rates.car9=300;assert.equal(transportMatrix(r,{route:'forest-city-city',vehicle:'car9'})[0].safe,false);
});
test('old standalone vehicle quotes cannot appear in any language',()=>{for(const lang of ['ko','zh','en'])for(const pricingRevision of [undefined,6])assert.equal(transportDisplay({productId:'airport-pickup',pricingRevision,expiresOn:'2099-01-01'},lang),null);});
test('notebook inquiry refresh removes old price before fetching and preserves customer notes',async()=>{
 const store=new Map();let resolve;const pending=new Promise(r=>resolve=r);const box={window:{Notebook:{money:String,api:()=>pending}},sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},Date,Intl,AbortSignal};vm.createContext(box);vm.runInContext(fs.readFileSync(new URL('../notebook/ko/service-data.js',import.meta.url),'utf8'),box);const S=box.window.Services,s=S.read('airport');s.fields.date='2026-12-01';s.notes.wishes='Keep luggage request';s.quote={key:S.key(s),pricingRevision:6,totalKRW:17000,expiresOn:'2099-01-01'};assert.equal(S.valid(s),false);const refreshed=S.refresh(s);assert.equal(s.quote,null);resolve(new Response(JSON.stringify({status:'ok',quote:{pricingRevision:7,totalKRW:30000,expiresOn:'2099-01-01'}})));await refreshed;assert.equal(s.quote.totalKRW,30000);assert.equal(s.notes.wishes,'Keep luggage request');assert.equal(S.valid(s),true);
});
