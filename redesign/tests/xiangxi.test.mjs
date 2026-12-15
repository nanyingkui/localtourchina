import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {xiangxiFiles} from '../brand-upgrade/xiangxi.mjs';
const root=path.resolve(import.meta.dirname,'../..');
const read=f=>fs.readFileSync(path.join(root,f));
const manifest=new Set(JSON.parse(read('public-release-manifest.json')));
test('ten local photographs ship at three measured widths without camera metadata',()=>{
 const unique=new Set();
 assert.equal(xiangxiFiles.length,30);
 for(const url of xiangxiFiles){
  assert.ok(manifest.has(url.slice(1)),url);
  const bytes=read(url);
  assert.ok(bytes.equals(read('redesign/public'+url)));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(!bytes.includes('EXIF')&&!bytes.includes('XMP '),url);
  unique.add(createHash('sha256').update(bytes).digest('hex'));
 }
 assert.equal(unique.size,30);
});
for(const prefix of ['','zh/','en/'])test((prefix||'ko')+' routes offer both story and pricing while free travel remains independent',()=>{
 const home=String(read(prefix+'index.html'));
 const free=String(read(prefix+'free-travel.html'));
 const trips=String(read(prefix+'trips.html'));
 for(const html of [home,free,trips]){
  const css=[...html.matchAll(/<link data-story-style rel="stylesheet" href="([^"]+)"/g)];
  assert.equal(css.length,1);
  assert.ok(manifest.has(css[0][1].slice(1)));
 }
 const labels=home.match(/data-shot-titles="([^"]+)"/)[1].split('|');
 assert.equal(new Set(labels).size,6);
 assert.match(home,/href="#duration-guides"/);
 assert.ok(home.indexOf('id="duration-guides"')<home.indexOf('id="package-options"'));
 assert.ok(home.indexOf('id="package-options"')<home.indexOf('id="local-films"'));
 assert.doesNotMatch(home,/class="wl-duration-guide"/);
 const cards=[...home.matchAll(/<article class="pr-home-duration">([\s\S]*?)<\/article>/g)];
 assert.equal(cards.length,3);
 for(const [i,[,card]] of cards.entries()){
  const url='/'+prefix+'trips.html?duration='+(3+i)+'&amp;tier=select#';
  for(const hash of ['selected-plan','range']){
   assert.ok(card.includes('href="'+url+hash+'"'));
   assert.ok(trips.includes('id="'+hash+'"'));
  }
  assert.match(card,/\/assets\/xiangxi\//);
 }
 assert.equal((free.match(/class="lt-free-choice"/g)||[]).length,2);
 for(const key of ['valley','dusk'])assert.ok(free.includes('/assets/xiangxi/'+key+'-'));
 assert.ok(trips.includes('class="pr-lead"'));
 assert.ok(trips.includes('href="#pr-days-title"'));
});
