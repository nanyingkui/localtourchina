import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {filmFiles} from '../brand-upgrade/cloud-film.mjs';

const read=name=>readFileSync(new URL('../../'+name,import.meta.url));
const manifest=new Set(JSON.parse(read('public-release-manifest.json')));
test('the two web cuts stream from the start and have matching responsive covers',()=>{
 assert.equal(filmFiles.length,4);
 for(const url of filmFiles){
  assert.ok(manifest.has(url.slice(1)));
  const data=read(url.slice(1));
  assert.ok(data.equals(read('redesign/public'+url)));
  if(url.endsWith('.mp4')){
   assert.ok(data.indexOf('moov')>0 && data.indexOf('moov')<data.indexOf('mdat'));
   assert.ok(data.length<(url.includes('tall')?4:7)*1024*1024);
   assert.ok(data.includes('avc1'));
  }else{
   assert.ok(data.includes('WEBP'));
   assert.ok(data.length<380*1024);
  }
 }
});
for(const prefix of ['','zh/','en/']){
 test((prefix||'ko')+' opening keeps a single title, an accessible player and direct travel choices',()=>{
  const html=read(prefix+'index.html').toString();
  const stage=html.match(/<section class="lt-opening"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(stage);
  assert.equal(html.match(/<h1\b/g).length,1);
  assert.ok(html.indexOf(stage)<html.indexOf('id="package-options"'));
  assert.match(stage,/<video muted loop playsinline preload="none"[^>]*>/);
  assert.match(stage,/data-film-toggle aria-label="[^"]+"/);
  assert.match(stage,/fetchpriority="high"/);
  for(const url of filmFiles)assert.ok(stage.includes(url),url);
  for(const url of ['#package-options','/'+prefix+'free-travel.html','/'+prefix+'scenes.html']){
   assert.ok(stage.includes('href="'+url+'"'),url);
  }
  assert.equal(html.match(/data-opening-script/g).length,1);
  assert.equal(html.match(/data-opening-style/g).length,1);
  assert.ok(!read(prefix+'free-travel.html').toString().includes('summits-wide.mp4'));
 });
}
