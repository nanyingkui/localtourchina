import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {referenceQuote, resolveReferenceQuote, formatReferenceQuote, canonicalItem} from '../src/selections/catalog-config.mjs';
import {classicPackage} from '../brand-upgrade/classic-package.mjs';

const catalog = JSON.parse(fs.readFileSync(new URL('../../catalog-site/catalog.json', import.meta.url)));
const regular = catalog['45'], furong = catalog['45furong'];
const standard = {party:'4', mode:'private', date:'2027-02-24', arrival:'late', departure:'night', season:'regular', room:'standard'};
const fx = {date:'2026-12-29', rates:{CNY:.005, USD:.00075}};

test('four-night Furong adds KRW 100,000 to each Classic guest once, including groups of 7 and 9', async ()=>{
  const base = classicPackage('ko',4).perPerson;
  for(let n=2; n<=10; n++){
    const conditions = {...standard,party:String(n)};
    const {quote} = await resolveReferenceQuote(furong,conditions,regular);
    assert.equal(quote.perPersonKRW, base[n]+100000);
    assert.equal(quote.totalKRW,(base[n]+100000)*n);
    assert.deepEqual(referenceQuote(furong,conditions),quote);
    for(const lang of ['ko','zh','en']){
      const display = formatReferenceQuote(quote,lang,fx);
      const item = canonicalItem(furong,lang,conditions,display);
      assert.equal(item.amountKRW,quote.totalKRW);
      assert.match(item.details,/100,000/);
      assert.match(item.details,/왕복 차량비|往返长途车费|round-trip transport/);
    }
  }
  assert.equal(referenceQuote(furong,standard,regular).totalKRW,3960000);
});
test('other flights, holiday dates and larger groups use the matching regular route and never a stale Furong rate', ()=>{
  for(const [season,scenarios] of Object.entries(regular.pricing.scenario_rates)){
    for(const [scenario,rates] of Object.entries(scenarios)){
      const [arrival,departure] = scenario.split('_');
      for(const [party,amount] of Object.entries(rates)){
        if(season==='regular' && scenario==='late_night' && +party<=10)continue;
        const c={...standard,party,season,arrival,departure};
        assert.equal(referenceQuote(furong,c,regular).perPersonKRW,amount+100000);
        assert.equal(referenceQuote(furong,c),null);
      }
    }
  }
  assert.equal(referenceQuote(furong,{...standard,room:'extra'},regular),null);
  assert.equal(referenceQuote(furong,standard,{...regular,archived:true}),null);
  for(const id of ['45','56','furong']){
    assert.deepEqual(referenceQuote(catalog[id],standard,regular),referenceQuote(catalog[id],standard));
  }
});
