import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read=name=>fs.readFileSync(new URL('../../'+name,import.meta.url),'utf8');
const script=read('redesign/brand-upgrade/touch-rails.js');

function strip({coarse=true,scale=1}={}){
 const listeners={};
 const document={
  documentElement:{setAttribute(name){assert.equal(name,'data-touch-rails');}},
  addEventListener(type,fn,options){
   assert.equal(options.passive,true,'Native scrolling must stay available');
   listeners[type]=fn;
  }
 };
 vm.runInNewContext(script,{document,window:{visualViewport:{scale}},
  matchMedia:query=>({matches:query.includes('coarse')?coarse:true})});
 const rail={
  scrollWidth:990,clientWidth:350,scrollLeft:0,
  children:[18,354,690].map(offsetLeft=>({offsetLeft})),
  scrollTo({left,behavior}){assert.equal(behavior,'instant');this.scrollLeft=left;}
 };
 const target={closest:selector=>selector.includes('.pr-home-duration-grid')?rail:null};
 function touch(type,x,y){
  const point={clientX:x,clientY:y,identifier:5};
  listeners['touch'+type]({target,touches:type==='end'?[]:[point],changedTouches:[point]});
 }
 function drag(dx,dy){
  touch('start',200,320);
  touch('move',200+dx,320+dy);
  touch('end',200+dx,320+dy);
 }
 return {rail,touch,drag,listeners};
}

test('Vertical gestures including a sideways start leave the card in place',()=>{
 const {touch,drag,rail,listeners}=strip();
 drag(-64,-105);
 drag(68,104);
 drag(-22,1);
 drag(0,0);
 assert.equal(rail.scrollLeft,0);
 touch('start',235,460);
 touch('move',222,452);
 touch('move',212,445);
 touch('move',191,275);
 touch('end',191,275);
 assert.equal(rail.scrollLeft,0);
 assert.equal(listeners.click,undefined);
});

test('Intentional horizontal movement advances one card and respects both ends',()=>{
 const {drag,rail}=strip();
 for(const [dx,expected] of [[-90,336],[-88,640],[-110,640],[95,336],[76,0],[110,0]]){
  drag(dx,-5);
  assert.equal(rail.scrollLeft,expected);
 }
});

test('Cancelled gestures, pinching, zoomed pages and desktop keep their position',()=>{
 const {touch,rail,listeners}=strip();
 for(const kind of ['touchcancel','touchstart']){
  touch('start',215,330);
  touch('move',120,326);
  listeners[kind]({touches:[{},{}]});
  assert.equal(rail.scrollLeft,0);
 }
 for(const options of [{coarse:false},{scale:2}]){
  const preview=strip(options);
  preview.drag(-120,4);
  assert.equal(preview.rail.scrollLeft,0);
 }
});

test('Each storefront ships the gesture handler once and keeps the fare inside its card',()=>{
 const manifest=new Set(JSON.parse(read('public-release-manifest.json')));
 for(const prefix of ['','zh/','en/']){
  for(const page of ['index.html','free-travel.html','zhangjiajie.html']){
   const html=read(prefix+page);
   for(const ext of ['css','js']){
    const matches=[...html.matchAll(new RegExp('"/(assets/touch-rails/[a-f0-9]{12}/touch-rails\\.'+ext+')"','g'))];
    assert.equal(matches.length,1,prefix+page);
    const file=matches[0][1];
    assert.ok(manifest.has(file));
    assert.equal(read(file),read('redesign/brand-upgrade/touch-rails.'+ext));
   }
   if(page==='index.html'){
    const style=html.match(/data-story-style[^>]+href="\/([^"]+)"/)[1];
    assert.match(read(style),/\.pr-home-duration a\{[^}]*min-height:auto/);
   }
  }
 }
});
