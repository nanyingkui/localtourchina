import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {aliasMetadata} from '../../scripts/travel-metadata.mjs';
import {renderFreeTravelRedirect} from '../brand-upgrade/travel-modes.mjs';

const root=path.resolve(import.meta.dirname,'../..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const aliases=JSON.parse(execFileSync('python3',['-c',
 'import sys,json;sys.path.insert(0,"catalog-site");from compatibility_redirect import CATALOG_ALIASES,render_catalog_redirect;print(json.dumps({p:render_catalog_redirect(p) for p in CATALOG_ALIASES}))'
],{cwd:root,encoding:'utf8'}));
const validateSource=read('scripts/check-design-system.mjs').split('function isSafeCompatibilityRedirect(name,html){')[1].split('\nfor(const prefix')[0];
const validate=vm.runInNewContext('(function isSafeCompatibilityRedirect(name,html){'+validateSource+')',{assert});

test('exactly seven retired catalogue duplicates use one fixed local target with all URL context retained',()=>{
 assert.equal(Object.keys(aliases).length,7);
 for(const [name,html]of Object.entries(aliases)){
  const target=name.replace(/(?:multi-booking|booking|sanya-catalog)\.html$/,'products.html');
  const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  for(const [search,hash]of [['',''],['?category=hotel&party=4','#all-catalog'],['?return=https%3A%2F%2Fevil.example&notes=%ED%95%9C%EA%B8%80','#sanya'],['?reference=LTC-test&view=consult','#review']]){
   let result;
   vm.runInNewContext(script,{location:{search,hash,replace(url){result=url;}}});
   assert.equal(result,target+search+(hash||(name==='/sanya-catalog.html'?'#sanya':'')));
  }
  assert.equal(validate(name.slice(1),html),true);
  assert.equal(aliasMetadata(name.slice(1),html),html,'metadata stage leaves the lightweight shell intact');
  assert.ok(html.length<1600,'no old directory UI or product payload retained');
 }
});

test('compatibility validation rejects arbitrary destinations, extra scripts and non-retired pages',()=>{
 const html=aliases['/booking.html'];
 assert.throws(()=>validate('private-tour.html',html));
 assert.throws(()=>validate('zh/sanya-catalog.html',html));
 assert.throws(()=>validate('booking.html',html.replace('location.replace("/products.html"','location.replace("//evil.example"')));
 assert.throws(()=>validate('booking.html',html.replace('</body>','<script>window.extra=true</script></body>')));
 assert.throws(()=>validate('booking.html',html.replace('https://localtourchina.com/products.html','https://evil.example/products.html')));
});

test('release packaging leaves compatibility redirects tracker-free and still measures real landing pages',()=>{
 const fixture=fs.mkdtempSync(path.join(os.tmpdir(),'ltc-redirect-package-'));
 try{
  fs.mkdirSync(path.join(fixture,'scripts'),{recursive:true});
  fs.copyFileSync(path.join(root,'scripts/package-public-release.py'),path.join(fixture,'scripts/package-public-release.py'));
  // The fixture has no operator, ticket or tour pages. Verify the packaging step
  // invokes the downstream product overlay without requiring those unrelated inputs.
  fs.writeFileSync(path.join(fixture,'scripts/publish-join-2027.mjs'),
    "import fs from 'node:fs'; fs.writeFileSync('overlay-ran','yes')");
  // Photo metadata processing is outside this HTML-boundary test.
  fs.writeFileSync(path.join(fixture,'scripts/package-photo-metadata.mjs'),'');
  const documents={...aliases,'/free-travel.html':renderFreeTravelRedirect('ko'),'/index.html':'<html><head><title>Real landing</title></head><body><main>Choose your trip</main></body></html>'};
  for(const [name,html]of Object.entries(documents)){
   fs.mkdirSync(path.dirname(path.join(fixture,name)),{recursive:true});
   fs.writeFileSync(path.join(fixture,name),html);
  }
  for(const lang of ['ko','en']){
   fs.mkdirSync(path.join(fixture,'lotucha'),{recursive:true});
   fs.writeFileSync(path.join(fixture,'lotucha/support-'+lang+'.html'),'<html><head></head><body>Support</body></html>');
  }
  const voicePage=read('voice/index.html');
  fs.mkdirSync(path.join(fixture,'voice'));
  fs.writeFileSync(path.join(fixture,'voice/index.html'),voicePage);
  fs.writeFileSync(path.join(fixture,'public-release-manifest.json'),JSON.stringify(Object.keys(documents).map(name=>name.slice(1))));
  execFileSync('python3',[path.join(fixture,'scripts/package-public-release.py')],{cwd:fixture});
  assert.equal(fs.readFileSync(path.join(fixture,'overlay-ran'),'utf8'),'yes');
  assert.equal(fs.readFileSync(path.join(fixture,'_site/voice/index.html'),'utf8'),voicePage,'voice demo is copied unchanged');
  for(const [name,html]of Object.entries(documents)){
   const output=fs.readFileSync(path.join(fixture,'_site',name),'utf8');
   if(name==='/index.html')assert.match(output,/googletagmanager\.com\/gtag\/js/);
   else assert.equal(output,html,name+' acquires no intermediate page-view or app scripts');
  }
 }finally{fs.rmSync(fixture,{recursive:true,force:true});}
});


test('later presentation stages skip compatibility shells and legacy catalogue links go straight to their destination',()=>{
 for(const file of ['scripts/build-notebook.mjs','scripts/build-brand-upgrade.mjs','scripts/build-calm-experience.mjs','scripts/build-journey-design.mjs','scripts/public-build.mjs']){
  assert.ok(read(file).includes("data-compatibility-redirect"),file+' keeps redirects outside application enhancement');
 }
 for(const file of ['redesign/src/Storefront.jsx','redesign/src/HomeGallery.jsx']){
  assert.doesNotMatch(read(file),/multi-booking\.html|sanya-catalog\.html/);
 }
});
