import test from 'node:test';
import assert from 'node:assert/strict';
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
    const routes=[prefix+'index.html',tours,tickets,prefix+'services.html'];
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
