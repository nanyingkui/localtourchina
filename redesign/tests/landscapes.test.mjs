import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {galleryMarkup,routeScenery,scenicRoute} from '../brand-upgrade/landscapes.mjs';
import {renderServicesHub} from '../brand-upgrade/services-hub.mjs';
import {farePicker} from '../brand-upgrade/fare-picker.mjs';

const root=path.resolve(import.meta.dirname,'../..');
const published=new Set(JSON.parse(fs.readFileSync(path.join(root,'public-release-manifest.json'),'utf8')));
function asset(url){
 const file=url.slice(1);
 assert.ok(published.has(file),'Absent from release manifest: '+url);
 const built=fs.readFileSync(path.join(root,file));
 assert.ok(built.length>0,file);
 if(file.startsWith('assets/landscapes/'))assert.ok(built.equals(fs.readFileSync(path.join(root,'redesign/public',file))),file);
 return built;
}
for(const lang of ['ko','zh','en']){
 test(lang+' gallery is opt-in and all portrait and landscape resolutions are packaged',()=>{
  const dialog=galleryMarkup(lang);
  assert.doesNotMatch(dialog,/\sautoplay\b|<(?:video|img)\b[^>]*\ssrc(?:set)?=/);
  assert.match(dialog,/preload="none"/);
  const slides=JSON.parse(dialog.match(/data-scenes>([^<]+)</)[1]);
  assert.equal(new Set(slides.map(s=>s.name)).size,12);
  assert.ok(slides.some(s=>s.width<1000)&&slides.some(s=>s.width>1000));
  for(const s of slides){
   assert.ok(s.caption.length>4);
   for(const w of [720,s.width])asset('/assets/landscapes/'+s.name+'-'+w+'.webp');
  }
 });
 test(lang+' all durations have a thumbnail, a responsive lead photo and day tours have different covers',()=>{
  const fares=farePicker(lang);
  for(const n of [3,4,5]){
   const hero=routeScenery(n,lang,'66vw');
   assert.ok(fares.includes('data-scene="'+scenicRoute[n]+'"'));
   asset('/assets/landscapes/'+scenicRoute[n]+'-192.webp');
   assert.match(hero,/alt="[^"]+"/);
   for(const [url] of hero.matchAll(/\/assets\/[\w./-]+\.webp/g))asset(url);
  }
  const cards=renderServicesHub(lang,{dayToursOnly:true});
  const covers=[...cards.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(covers).size,5);
  for(const src of covers)asset(src);
 });
}
test('each orientation has its own media file with metadata before the video payload',()=>{
 for(const name of ['film','film-tall']){
  const file=asset('/assets/landscapes/'+name+'.mp4');
  assert.ok(file.indexOf('moov')>0 && file.indexOf('moov')<file.indexOf('mdat'));
  assert.ok(galleryMarkup('ko').includes('/assets/landscapes/'+name+'.mp4'));
 }
});
test('all referenced interface icons and their license are present',()=>{
 const css=fs.readFileSync(path.join(root,'redesign/brand-upgrade/journey-design.css'),'utf8');
 const icons=new Set([...css.matchAll(/\/assets\/landscapes\/icons\/[\w-]+\.svg/g)].map(m=>m[0]));
 assert.ok(icons.size>=10);
 for(const file of icons)asset(file);
 asset('/assets/landscapes/icons/LICENSE');
});
