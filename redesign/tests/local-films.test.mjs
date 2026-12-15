import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {experienceFiles,localFilms} from '../brand-upgrade/local-films.mjs';

const read=name=>readFileSync(new URL('../../'+name,import.meta.url));
const manifest=new Set(JSON.parse(read('public-release-manifest.json')));
const keys=['walk','together','tea','boat','town','table'];
const dir='/assets/local-films/';
const pages=['index.html','free-travel.html','scenes.html'];
const routes=['','zh/','en/'].flatMap(prefix=>pages.map(page=>prefix+page));

test('each experience has a distinct streaming film and matching cover in the release',()=>{
 const expected=keys.flatMap(key=>[dir+key+'.mp4',dir+key+'.webp']);
 assert.deepEqual([...experienceFiles].sort(),expected.sort());
 const digests=new Set();
 for(const url of expected){
  const file=url.slice(1);
  assert.ok(manifest.has(file),file);
  const data=read(file);
  assert.ok(data.equals(read('redesign/public'+url)),file);
  digests.add(createHash('sha256').update(data).digest('hex'));
  if(url.endsWith('.mp4')){
   assert.ok(data.indexOf('moov')>0 && data.indexOf('moov')<data.indexOf('mdat'),file);
   assert.ok(data.includes('avc1'),file);
  }else assert.equal(data.toString('ascii',8,12),'WEBP',file);
 }
 assert.equal(digests.size,expected.length);
});

test('film styles and controls are delivered once on the nine relevant pages only',()=>{
 for(const file of manifest){
  if(!file.endsWith('.html')||file.startsWith('assets/'))continue;
  const html=read(file).toString();
  const resources=[...html.matchAll(/(?:href|src)="(\/assets\/local-films\/[^"]+\.(css|js))"/g)];
  assert.deepEqual(resources.map(m=>m[2]).sort(),routes.includes(file)?['css','js']:[],file);
  for(const [,url] of resources)assert.ok(manifest.has(url.slice(1)),url);
  assert.equal(html.split('id="local-films"').length-1,Number(routes.includes(file)),file);
 }
});

for(const lang of ['ko','zh','en']){
 const prefix=lang==='ko'?'':lang+'/';
 test(lang+' films are linked from the opening and play on demand with a fallback link',()=>{
  for(const page of pages){
   const path=prefix+page;
   assert.ok(manifest.has(path),path);
   const html=read(path).toString();
   assert.ok(localFilms(html,lang,page)===html,path+' must be stable on a second build');
   if(page==='index.html'){
    const foot=html.match(/<div class="lt-opening-foot">[\s\S]*?<\/div>/)?.[0];
    assert.ok(foot?.includes('href="#local-films"'),path);
   }
   const section=html.match(/<!-- local-films:start -->([\s\S]*?)<!-- local-films:end -->/)?.[1];
   assert.ok(section,path);
   assert.ok(section.includes('<dialog ')&&section.includes('data-reel-close'),path);
   const players=section.match(/<video\b[^>]*>/g)??[];
   assert.equal(players.length,1,path);
   assert.match(players[0],/preload="none"/);
   assert.match(players[0],/\bcontrols\b/);
   assert.match(players[0],/\bplaysinline\b/);
   assert.doesNotMatch(players[0],/\bsrc=|\bautoplay\b/);
   assert.doesNotMatch(section,/<source\b/);
   const cards=[...section.matchAll(/<a [^>]*data-reel="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)];
   assert.deepEqual(cards.map(m=>m[1]).sort(),[...keys].sort(),path);
   const picker=[...section.matchAll(/data-reel-select="([^"]+)"[^>]*>([^<]+)<\/button>/g)];
   assert.deepEqual(picker.map(m=>m[1]),cards.map(m=>m[1]),path);
   for(const [card,key] of cards){
    assert.ok(card.includes('href="'+dir+key+'.mp4"'),key);
    assert.ok(card.includes('src="'+dir+key+'.webp"'),key);
    assert.ok(card.includes('loading="lazy"'),key);
    const caption=picker.find(m=>m[1]===key)[2].trim();
    assert.ok(caption && card.includes(caption),path+' '+key);
   }
  }
 });
}
