import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {tours} from '../join-2027/content.mjs';
import {ticketQuote,fullQuote} from '../join-2027/tours.mjs';

const root=new URL('../../',import.meta.url);
const source=f=>fs.readFileSync(new URL(f,root),'utf8');
const prices=JSON.parse(source('catalog-site/catalog.json')).tickets.pricing.direct_prices;
const [forest,sky,canyon,rail]=tours;
const one={adult:1};
test('both retail price tables used for the deployment match the approved catalogue',()=>{
  for(const file of ['tickets.html','zh/tickets.html']){
    const match=source(file).match(/const directPrices\s*=\s*(\{[^;]+?\});/);
    assert.deepEqual(JSON.parse(match[1]),prices);
  }
});
test('guide-only stays available and the supplement is only levied once',()=>{
  for(const line of tours){
    const own=line===rail?'site':'own';
    for(const n of [1,2,3,6,99]){
      const x=fullQuote(prices,line,own,{adult:n},0,0,0);
      assert.equal(x.sum,line.base*n);
      assert.equal(x.admission,0);
      assert.equal(x.solo,n===1?line.base+line.extra:null);
    }
  }
});
test('all forest options use the correct ages; compare cost and charge per booking',()=>{
  for(const pass of ['all','two','basic']){
    const x=fullQuote(prices,forest,pass,{adult:2,discount:1,senior:2,child:1},15000,15000,5000);
    const price=age=>prices['forest.'+pass+'.'+age];
    const tickets=price('adult')*2+price('discount')+2*price('senior')+price('child');
    assert.equal(x.sum,(forest.base+35000)*6+tickets);
    assert.equal(x.admission,tickets);
    assert.equal(x.extra,0);
    assert.equal(x.n,6);
  }
  const a=fullQuote(prices,forest,'all',one,0,0,0);
  const b=fullQuote(prices,forest,'two',one,0,0,0);
  assert.equal(a.solo-b.solo,prices['forest.all.adult']-prices['forest.two.adult']);
});
test('C route uses the special fare for children and seniors; cave and ground fares are never inferred',()=>{
  for(const [option,part] of [['tBasic','basic'],['escalator','escalator']]){
    const x=ticketQuote(prices,sky.id,option,{child:2,senior:1});
    assert.equal(x.sum,prices['tianmen.'+part+'.special']*3);
  }
  assert.equal(fullQuote(prices,canyon,'seven',one,0,0,0).sum,canyon.base+prices['canyon.seven.adult']);
  assert.equal(fullQuote(prices,rail,'site',one,15000,15000,5000).solo,rail.base+15000+rail.extra);
});
test('invalid guests, missing rates, incompatible tickets cannot produce a price',()=>{
  for(const counts of [{},{adult:1.5},{child:-1,adult:2},{adult:99,senior:1},{adult:NaN}]){
    assert.equal(ticketQuote(prices,'forest','two',counts),null);
  }
  for(const [id,key] of [['tianmen','seven'],['forest','site'],['furong','all'],['canyon','all']]){
    assert.equal(ticketQuote(prices,id,key,one),null);
  }
  assert.equal(ticketQuote({},'forest','all',one),null);
  assert.equal(fullQuote(prices,sky,'tBasic',one,0,20000,0),null);
});