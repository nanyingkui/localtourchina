import test from 'node:test';
import assert from 'node:assert/strict';
import {packageStore} from '../join-2027/packages.mjs';
import {identity} from '../join-2027/identity.mjs';

const frame='<html><head></head><body class="ltc-wanderlog"><a class="ltc-nav-brand" href="/">Local Tour China</a><main id="main"></main></body></html>';
for (const [i,prefix] of ['/','/zh/','/en/'].entries()){
  test('Travel navigation retains the active locale and booking targets for '+prefix,()=>{
    const app=identity(i);
    const tours=prefix+'day-tours.html#join-2027';
    const tickets=prefix+'tickets.html'+(i===2?'#ltj-stand':'#reservation');
    for(const link of [tours,tickets,prefix+'services.html','#package-options']){
      assert.ok(app.hero.includes('href="'+link+'"'),link);
    }
    const routes=[prefix+'index.html',tours,prefix+'trips.html',tickets,prefix+'services.html'];
    for(const route of routes){
      const key=route.split('#')[0].slice(1);
      const page=app.wrap(frame,key,'/ui.mjs','/mark.svg');
      assert.ok(page.includes('href="'+route+'" aria-current="page"'));
      assert.equal(page.match(/aria-current=/g).length,1);
      assert.ok(page.includes('src="/ui.mjs"'));
      assert.ok(page.includes('src="/mark.svg"'));
      assert.doesNotMatch(page,/undefined/);
      for(const dest of routes)assert.ok(page.includes('href="'+dest+'"'));
    }
    const detail=app.wrap(frame,prefix.slice(1)+'day-forest.html','/ui.mjs','/mark.svg');
    assert.doesNotMatch(detail,/lai-dock|ui\.mjs/);
    assert.ok(detail.includes('<main id="main"></main>'));
  });
}

for(const [i,locale] of ['','zh/','en/'].entries()){
  test('Hotel packages share localized routes and preserve the public quote controls for '+locale,()=>{
    const make=(page,html)=>packageStore('<head></head><body>'+html+'</body>',locale+page+'.html',i,
      {js:'/picker.mjs',css:'/packages.css'});
    const trips='/'+locale+'trips.html';
    const homepage=make('index','<a class="ltc-nav-primary" href="#package-options">Trips</a><div class="lt-fares" data-fare-picker hidden></div>');
    assert.ok(homepage.includes('href="'+trips+'"'));
    const short=make('day-tours','<button type="button" id="ltj-private" aria-pressed="false">Private</button>');
    assert.ok(short.includes('class="lp-switch" href="'+trips+'"'));
    const hub=make('services','<section class="calm-service-grid" id="services"></section>');
    assert.ok(hub.includes('href="'+trips+'?duration=4&amp;tier=premium"'));
    const fares='<table><button data-fare-tier="premium">original quote</button></table>';
    const screen=make('trips','<header class="pr-intro"></header><div class="lt-fares" data-fare-picker hidden>'+fares+'</div>');
    assert.ok(screen.includes(fares));
    assert.ok(screen.includes('/'+locale+'day-tours.html#two-days'));
    assert.ok(screen.includes('/'+locale+'day-tours.html#join-2027'));
    for(const page of [screen,homepage]){
      assert.equal(page.match(/data-lp-level=/g).length,3);
      assert.equal(page.match(/data-lp-night=/g).length,3);
      assert.ok(page.includes('class="lp-picker" hidden'));
      assert.ok(page.includes('src="/picker.mjs"'));
      assert.doesNotMatch(page,/undefined/);
    }
  });
}
