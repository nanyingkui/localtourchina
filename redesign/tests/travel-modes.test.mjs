import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {serviceOptions} from '../brand-upgrade/services-hub.mjs';
const read=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8');
const main=name=>read(name).match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
const manifest=new Set(JSON.parse(read('public-release-manifest.json')));
for(const [lang,prefix] of [['ko',''],['zh','zh/'],['en','en/']]){
 test(lang+' keeps packaged itineraries and independent services separate',()=>{
  const home=main(prefix+'index.html');
  const free=main(prefix+'free-travel.html');
  assert.match(home,/data-travel-mode="package"/);
  assert.match(free,/data-travel-mode="free"/);
  assert.ok(home.includes('href="/'+prefix+'free-travel.html"'));
  assert.ok(free.includes('href="/'+prefix+'index.html"'));
  for(const file of ['index','trips']){
   const section=main(prefix+file+'.html');
   assert.doesNotMatch(section,/href="[^"]*\/(?:products|services|day-tours|day-charter|airport-transfer|korean-guide|online-guide|local-guide|tickets|independent-travel)\.html/);
   assert.equal((section.match(/data-fare-tier="/g)||[]).length,9);
  }
  for(const file of ['free-travel','independent-travel','services','day-tours']){
   assert.doesNotMatch(main(prefix+file+'.html'),/data-fare-tier|data-party-size|\/trips\.html|data-home-planner/);
  }
  assert.equal((free.match(/class="lt-free-choice"/g)||[]).length,2);
  for(const file of ['independent-travel.html','services.html'])assert.ok(free.includes('href="/'+prefix+file+'"'));
  const options=serviceOptions(lang);
  assert.equal(new Set(options.map(item=>item.href)).size,6);
  for(const {href} of options){
   assert.ok(free.includes('href="'+href+'"'),href);
   const [file,id]=href.slice(1).split('#');
   assert.ok(manifest.has(file));
   if(id)assert.ok(read(file).includes('id="'+id+'"'),href);
  }
  const path=prefix+'free-travel.html';
  assert.ok(manifest.has(path));
  assert.ok(read('sitemap.xml').includes('<loc>https://localtourchina.com/'+path+'</loc>'));
  assert.ok(read(path).includes('rel="canonical" href="https://localtourchina.com/'+path+'"'));
  assert.equal((read(path).match(/data-journey-language="/g)||[]).length,3);
 });
}
test('withdrawn market footage, restaurant previews and photo are excluded from the public archive',()=>{
 for(const name of manifest) assert.doesNotMatch(name,/local-market-preview\.mp4|hosted-tours\/guest-02\.jpg|\/kakasu\/(?:contact-sheet|kakasu-(?:02|05|06|08|09|10|12|14))[-.]|\/zhangjiajie-liulongzi-main-2[-.]/);
});
