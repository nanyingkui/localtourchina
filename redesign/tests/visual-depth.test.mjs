import test from 'node:test';
import assert from 'node:assert/strict';
import {finishPage} from '../join-2027/finish.mjs';
import {animateScenes,depth} from '../join-2027/motion.mjs';

const assets={sheet:'/finish.css',motion:'/motion.mjs',preview:'body{color:#17181b}'};
const form='<form action="/quote"><input type="date"><button>Continue</button></form>';
const page='<html><head></head><body><main>'+form+'</main><footer class="calm-global-footer"></footer></body></html>';

test('The public style pass leaves redirects, operators and native booking fields intact',()=>{
  assert.equal(finishPage(page,'admin.html',assets),page);
  const redirect=page.replace('<head>','<head><meta http-equiv="refresh" content="0;url=/">');
  assert.equal(finishPage(redirect,'old.html',assets),redirect);
  for(const [file,motif] of [['en/tickets.html','summit'],['zh/services/furong-transfer.html','rail'],['sanya.html','coast']]){
    const output=finishPage(page,file,assets);
    assert.ok(output.includes(form));
    assert.ok(output.includes('data-lai-scene="'+motif+'"'));
    assert.equal(output.match(/data-lai-scene/g).length,1);
    assert.equal(output.match(/motion\.mjs/g).length,1);
    assert.equal(finishPage(output,file,assets),output);
  }
});
test('Private links and separate app shells have no scroll script',()=>{
  for(const file of ['en/privacy.html','care/quote/index.html','consultation.html','app/index.html','zh/inquiry-status.html']){
    const result=finishPage(page,file,assets);
    assert.ok(result.includes(assets.sheet));
    assert.doesNotMatch(result,/motion\.mjs|data-lai-scene/);
  }
  const demo=finishPage(page,'app/preview/handbook/index.html',assets);
  assert.ok(demo.includes(assets.preview));
  assert.doesNotMatch(demo,/href=|src=/);
});
test('Scene travels smoothly in both directions and never beyond its bleed',()=>{
  assert.equal(depth(1000,200,800),-1);
  assert.equal(depth(300,200,800),0);
  assert.equal(depth(-600,200,800),1);
  assert.ok(depth(400,200,800)<depth(399,200,800));
});
test('Only visible layers update. Changing motion settings clears transforms and stops scrolling work',()=>{
  let top=300,transform=null,change,observe,run;
  const layer={dataset:{parallax:'24 -8'},setAttribute(k,v){assert.equal(k,'transform');transform=v},removeAttribute(){transform=null}};
  const scene={querySelectorAll:()=>[layer],getBoundingClientRect:()=>({top,height:200})};
  const media={matches:true,addEventListener:(event,fn)=>change=fn};
  const listeners=new Map();
  const win={innerHeight:800,matchMedia:()=>media,
    addEventListener:(event,fn)=>listeners.set(event,fn),removeEventListener:event=>listeners.delete(event),
    IntersectionObserver:class{constructor(fn){observe=fn}observe(){}disconnect(){}},
    requestAnimationFrame(fn){run=fn;return 1},cancelAnimationFrame(){run=null}};
  animateScenes({querySelectorAll:()=>[scene]},win);
  assert.equal(listeners.size,0);
  media.matches=false;change();
  listeners.get('scroll')();
  assert.equal(run,undefined);
  observe([{target:scene,isIntersecting:true}]);run();
  const before=transform;
  top=180;listeners.get('scroll')();run();
  assert.notEqual(before,transform);
  listeners.get('scroll')();
  media.matches=true;change();
  assert.equal(transform,null);
  assert.equal(run,null);
  assert.equal(listeners.size,0);
});
