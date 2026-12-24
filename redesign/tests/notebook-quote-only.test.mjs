import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function notebook(){
  const fields = {party:'성인 2명',arrival:'night'};
  const state = {fields, pricing45Party:2, pricingParties:{experience45:2,regular56:2}};
  const catalog = JSON.parse(readFileSync(new URL('../../catalog-site/catalog.json',import.meta.url)));
  const els = new Map();
  const document = {
    querySelectorAll(selector){
      if(!els.has(selector))els.set(selector,{dataset:{
        productPrice:'experience45', productScope:'experience45',
        productGlance:'experience45', productInline:'experience45'
      }});
      return [els.get(selector)];
    },
    addEventListener(){}
  };
  const window = {
    Notebook:{data:{catalog},money:String,partyFromText:()=>2},
    Journey:{read:()=>state},
    Dated34:{panel:()=>'dated-panel',glance:()=>'dated-glance',inquiryHTML:()=>'dated-summary',lines:()=>'dated-lines',bind(){}}
  };
  for(const file of ['product-45.js','products.js']){
    const source = readFileSync(new URL('../notebook/ko/'+file, import.meta.url),'utf8');
    vm.runInNewContext(source,{window,document},{filename:file});
  }
  return {window,els,fields,catalog};
}

test('forest-trail detail, comparison, sticky bar and inquiry ignore archived pricing and saved party',()=>{
  const {window,els,fields}=notebook();
  const {Product45:trip,ProductCatalog:products}=window;
  trip.mount();
  products.mount();
  const id='experience45';
  const quote=products.quoteFor(id,fields);
  assert.equal(quote.status,'custom');
  assert.equal(quote.total,undefined);
  assert.equal(products.get(id).rates,undefined);
  assert.equal(els.get('[data-price45-panel]').innerHTML,els.get('[data-product-price]').innerHTML);
  assert.equal(els.get('[data-price45-inline]').textContent,els.get('[data-product-inline]').textContent);
  assert.match(products.priceHTML(id),/맞춤 견적/);
  assert.match(products.glanceHTML(id),/맞춤 견적/);
  assert.match(products.inquiryHTML(id,fields),/맞춤 견적/);
  assert.match(products.inquiryLines(id,fields),/총액을 안내해 주세요/);
  assert.match(products.scopeHTML(id),/호텔 4박/);
  const rendered=[...els.values()].flatMap(el=>[el.innerHTML,el.outerHTML,el.textContent]);
  for(const text of [...rendered,products.inquiryHTML(id,fields),products.inquiryLines(id,fields)]){
    assert.doesNotMatch(text??'',/1,?220,?000|2,?440,?000|일반기간 기본요금|data-(?:price|product)-party|current-price45|class="price-glance"|inquiry-rate45|NaN|undefined/);
  }
});

test('dated three-night quotes stay server-owned and five nights retain the correct flight scenario',()=>{
  const {window:{ProductCatalog:products},fields,catalog}=notebook();
  assert.equal(products.priceHTML('regular34'),'dated-panel');
  assert.equal(products.glanceHTML('regular34'),'dated-glance');
  assert.equal(products.inquiryHTML('regular34',fields),'dated-summary');
  assert.equal(products.inquiryLines('regular34',fields),'dated-lines');
  assert.equal(products.quoteFor('regular34',fields).total,undefined);
  const per=catalog['56'].pricing.scenario_rates.regular.late_night['2'];
  assert.equal(products.quoteFor('regular56',fields).total,2*per);
  assert.ok(products.priceHTML('regular56').includes(String(2*per)));
});
