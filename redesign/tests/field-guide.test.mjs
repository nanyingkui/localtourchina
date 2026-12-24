import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import records from '../brand-upgrade/field-photos.json' with {type:'json'};
import {fieldBase, fieldFiles, fieldSource, withFieldStrip} from '../brand-upgrade/field-guide.mjs';

const root = new URL('../../',import.meta.url);
const read = file=>readFileSync(new URL(file,root));
const manifest = new Set(JSON.parse(read('public-release-manifest.json')));
const ids = new Set(records.map(p=>p.id));
const pages = [...manifest].filter(name=>name.endsWith('.html') && !name.startsWith('assets/'));
const shots = html=>[...html.matchAll(/data-shot="([A-Z]\d\d)"/g)].map(match=>match[1]);

test('every photo has three different public, reproducible WebP sizes and localized alt text',()=>{
 assert.equal(ids.size,38);
 assert.equal(records.filter(p=>p.width<p.height).length,13);
 assert.equal(fieldFiles.length,3*records.length);
 const digests = new Set();
 for(const p of records){
  assert.deepEqual(p.sizes,[480,840,p.width]);
  for(const lang of ['ko','zh','en'])assert.ok(p.caption[lang]?.trim());
  for(const w of p.sizes){
   const file = fieldBase.slice(1)+p.key+'-'+w+'.webp';
   assert.ok(manifest.has(file),file);
   const bytes = read(file);
   assert.ok(bytes.equals(read('redesign/public/'+file)),file);
   assert.equal(bytes.toString('ascii',8,16),'WEBPVP8 ',file);
   assert.equal(bytes.readUInt16LE(26)&0x3fff,w,file);
   assert.equal(bytes.readUInt16LE(28)&0x3fff,Math.round(w*p.height/p.width),file);
   digests.add(createHash('sha256').update(bytes).digest('hex'));
  }
 }
 assert.equal(digests.size,fieldFiles.length);
});

for(const lang of ['ko','zh','en']){
 const base=lang==='ko'?'':lang+'/';
 test(lang+' gallery includes all photos once, with full-size links and seven groups',()=>{
  const path=base+'scenes.html';
  assert.ok(manifest.has(path));
  const html=read(path).toString();
  assert.equal(shots(html).length,ids.size);
  assert.deepEqual(new Set(shots(html)),ids);
  assert.equal(html.match(/data-chapter=/g).length,7);
  assert.equal(html.match(/data-topic=/g).length,8);
  for(const id of ids){
   const p=fieldSource(id);
   assert.ok(html.includes('href="'+p.full+'" data-shot="'+id+'"'),id);
   assert.ok(html.includes('alt="'+p.caption[lang]+'"'),id);
   assert.ok(html.includes('srcset="'+p.srcset+'"'),id);
  }
 });
 test(lang+' visual sections preserve the remaining scene coverage outside the gallery',()=>{
  const seen=new Set();
  let count=0;
  for(const path of pages.filter(name=>base?name.startsWith(base):!/^(en|zh)\//.test(name))){
   const html=read(path).toString();
   if(!html.includes('field-strip:start'))continue;
   const page=path.slice(base.length);
   assert.equal(html.split('field-strip:start').length,2,path);
   assert.ok(html.includes('href="/'+base+'scenes.html'),path);
   assert.equal(html.split('data-field-script').length,2,path);
   assert.ok(withFieldStrip(html,page,lang)===html,path);
   const list=shots(html);
   assert.ok(list.length>=3 && new Set(list).size===list.length,path);
   list.forEach(key=>seen.add(key));
   count++;
  }
  assert.equal(count,17);
  // H05 appeared only on the retired free-travel landing. It remains in the
  // complete gallery above; do not add unrelated Sanya imagery to service tasks.
  assert.deepEqual(seen,new Set([...ids].filter(id=>id!=='H05')));
 });
}
