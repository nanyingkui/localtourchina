import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {serviceOptions,renderServicesHub} from '../brand-upgrade/services-hub.mjs';
import {renderFreeTravelRedirect} from '../brand-upgrade/travel-modes.mjs';
const read=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8');
const main=name=>read(name).match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
const manifest=new Set(JSON.parse(read('public-release-manifest.json')));
for(const [lang,prefix] of [['ko',''],['zh','zh/'],['en','en/']]){
 test(lang+' keeps packaged itineraries and independent services separate',()=>{
  const home=main(prefix+'index.html');
  const free=main(prefix+'services.html');
  assert.match(home,/data-travel-mode="package"/);
  assert.match(free,/id="services"/);
  assert.ok(home.includes('href="/'+prefix+'services.html"'));

  for(const file of ['index','trips']){
   const section=main(prefix+file+'.html');
   // Couples get direct day-tour and guide links. Other guests keep the
   // collapsed exit. Service calculators still live on their own pages.
   const duo=section.match(/<div class="lt-duo" data-duo hidden>[\s\S]*?(?=<p class="lt-quote-help")/)?.[0];
   assert.ok(duo);
   assert.deepEqual([...duo.matchAll(/href="([^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&')),[
    ...[1,2,3].map(days=>'/'+prefix+'day-tours.html?partySize=2&days='+days+'#two-days'),
    '/'+prefix+(lang==='ko'?'korean-guide.html?partySize=2#service-config':'local-guide.html?partySize=2#quote'),
   ]);
   const exit=section.match(/<details class="lt-split-choice">[\s\S]*?<\/details>/)?.[0];
   assert.ok(exit);
   assert.deepEqual([...exit.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),[
    '/'+prefix+'day-tours.html#two-days','/'+prefix+'tickets.html#'+(lang==='en'?'inquiry':'reservation')
   ]);
   assert.doesNotMatch(section.replace(exit,'').replace(duo,''),/href="[^"]*\/(?:products|day-tours|day-charter|airport-transfer|korean-guide|online-guide|local-guide|tickets|independent-travel)\.html/);
   assert.equal((section.match(/data-fare-tier="/g)||[]).length,9);
  }
  for(const file of ['free-travel','independent-travel','services','day-tours']){
   assert.doesNotMatch(main(prefix+file+'.html'),/data-fare-tier|data-party-size|\/trips\.html|data-home-planner/);
  }
  assert.doesNotMatch(free,/class="lt-free-choice"|flights\.html/);
  assert.ok(free.includes('href="/'+prefix+'independent-travel.html"'));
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
  assert.ok(!read('sitemap.xml').includes('<loc>https://localtourchina.com/'+path+'</loc>'));
  assert.ok(read(path).includes('rel="canonical" href="https://localtourchina.com/'+prefix+'services.html"'));
  assert.match(read(path),/data-compatibility-redirect/);
  assert.doesNotMatch(read(path),/data-journey-language|data-moments-script|data-journey-design/);
 });
}
test('withdrawn market footage, restaurant previews and photo are excluded from the public archive',()=>{
 for(const name of manifest) assert.doesNotMatch(name,/local-market-preview\.mp4|hosted-tours\/guest-02\.jpg|\/kakasu\/(?:contact-sheet|kakasu-(?:02|05|06|08|09|10|12|14))[-.]|\/zhangjiajie-liulongzi-main-2[-.]/);
});

for(const lang of ['ko','zh','en'])test(lang+' old free-travel bookmarks preserve the complete query and fragment',()=>{
 const prefix=lang==='ko'?'/':'/'+lang+'/';
 const html=renderFreeTravelRedirect(lang);
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 for(const [search,hash] of [['',''],['?date=2027-04-03&people=2','#services'],['?area=city&notes=%ED%95%9C%EA%B8%80','#service-care'],['?return=%2Fapp%2F%3Fa%3D1%26b%3D2','#free-options']]){
  let destination;
  vm.runInNewContext(script,{location:{search,hash,replace(url){destination=url;}}});
  assert.equal(destination,prefix+'services.html'+search+hash);
 }
 assert.match(html,/name="robots" content="noindex,follow"/);
 assert.ok(html.includes('href="'+prefix+'services.html"'));
 assert.match(html,/<noscript>/);
 assert.doesNotMatch(html,/http-equiv="refresh"|\/assets\//);
 const hub=renderServicesHub(lang);
 for(const id of ['services','service-care','free-options','home-services-title'])assert.ok(hub.includes('id="'+id+'"'),id);
 for(const {href} of serviceOptions(lang))assert.ok(hub.includes('href="'+href+'"'),href);
});
