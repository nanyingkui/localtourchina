import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const read=p=>fs.readFile(new URL(p,import.meta.url),'utf8');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const newCafeIds=['292','282','265','264','263'];
test('review sources preserve original text, attribution and context without inflated counts',async()=>{
 const cafe=JSON.parse(await read('../../src/reviews.json')),yt=JSON.parse(await read('../../src/youtube-reviews.json')),sync=JSON.parse(await read('../../src/reviews-sync.json'));
 assert.equal(cafe.length,sync.publishedIds.length);assert.equal(new Set(cafe.map(x=>x.id)).size,cafe.length);
 assert.equal(yt.length,23);assert.equal(yt.filter(x=>x.kind==='review').length,14);
 assert.equal(cafe.find(x=>x.id==='54').kind,'guide');
 const family=['146','148','150','153','154','155'].map(id=>cafe.find(x=>x.id===id));assert.equal(new Set(family.map(x=>x.groupId)).size,1);assert.ok(family.every(x=>x.groupId));
 for(const r of cafe){assert.ok((r.text||r.publicationMode==='summary_only')&&r.author&&r.publishedAt&&r.sourceUrl&&r.contextNote);assert.ok(!r.sourceUrl.includes('youtube'));for(const p of r.photos||[])assert.ok(p.src.endsWith('.webp'));}
 for(const r of yt){assert.ok((r.text||r.publicationMode==='summary_only')&&r.author&&r.displayDate);assert.match(r.sourceUrl,/&lc=/);assert.ok(!r.id.includes('.'),'no replies presented as top-level reviews');}
});
test('Cafe sync inventory accounts for every observed article without publishing the question',async()=>{
 const cafe=JSON.parse(await read('../../src/reviews.json')),sync=JSON.parse(await read('../../src/reviews-sync.json'));
 const observed=['292','286','282','265','264','263','256','245','221','212','210','209','205','155','154','153','150','148','146','128','120','112','109','91','81','76','70','67','54','44'];
 assert.equal(sync.checkedAt,'2026-11-26');
 assert.equal(sync.menuUrl,'https://cafe.naver.com/f-e/cafes/31682774/menus/2');
 assert.deepEqual(sync.observedIds,observed);
 assert.equal(sync.total,observed.length);
 assert.deepEqual(sync.excluded,[{id:'286',reason:'question'}]);
 assert.equal(new Set(sync.publishedIds).size,sync.publishedIds.length);
 assert.deepEqual(new Set(sync.publishedIds),new Set(cafe.map(x=>x.id)));
 assert.deepEqual(new Set([...sync.publishedIds,...sync.excluded.map(x=>x.id)]),new Set(observed));
 assert.ok(!sync.publishedIds.includes('286'));
 assert.ok(!cafe.some(x=>x.id==='286'));
 assert.doesNotMatch(JSON.stringify(sync),/memberKey|contentHtml|cookie|authorization|health|마운자로/i);
});
test('new Cafe sources keep four travel stories and the staff post in their actual contexts',async()=>{
 const cafe=JSON.parse(await read('../../src/reviews.json'));
 const added=newCafeIds.map(id=>cafe.find(x=>x.id===id));
 assert.ok(added.every(Boolean));
 assert.deepEqual(added.filter(x=>x.kind==='review').map(x=>x.id),['292','282','265','263']);
 assert.deepEqual(added.filter(x=>x.kind!=='review').map(x=>x.id),['264']);
 const expected={
  '292':{author:'회장님1',publishedAt:'2026-11-16',displayDate:'2026.11.16. 13:35',classification:'ticket_and_pickup_experience'},
  '282':{author:'이디케',publishedAt:'2026-11-08',displayDate:'2026.11.08. 01:31',classification:'independent_travel_information'},
  '265':{author:'에너지가필요해',publishedAt:'2026-10-27',displayDate:'2026.10.27. 21:12',classification:'guest_travel_story'},
  '264':{author:'팅팅0922',publishedAt:'2026-10-27',displayDate:'2026.10.27. 13:43',classification:'staff_travel_story'},
  '263':{author:'고덕레옹',publishedAt:'2026-10-26',displayDate:'2026.10.26. 15:37',classification:'guest_travel_story'}
 };
 for(const item of added){
  for(const [key,value] of Object.entries(expected[item.id]))assert.equal(item[key],value,`${item.id} ${key}`);
  assert.equal(item.publicationMode,'summary_only',item.id);
  assert.equal(item.text,'',item.id);
  assert.deepEqual(item.photos,[],item.id);
  assert.equal(item.groupId,null,item.id);
  assert.equal(item.sourceUrl,`https://cafe.naver.com/f-e/cafes/31682774/articles/${item.id}`);
  assert.ok(item.summary&&item.contextNote,item.id);
 }
 const independent=cafe.find(x=>x.id==='282'),staff=cafe.find(x=>x.id==='264');
 assert.match(independent.category,/로투차 이용 후기 아님/);
 assert.match(independent.contextNote,/이용했다는 내용은 본문에서 확인되지 않습니다/);
 assert.equal(staff.kind,'guide');assert.match(staff.category,/스탭/);
 assert.match(staff.contextNote,/일반 회원.*구분/);
 assert.match(cafe.find(x=>x.id==='292').contextNote,/가이드가 동행한 투어 후기는 아니/);
});
test('all localized review pages distinguish summaries from republished text and link to exact sources',async()=>{
 const cafe=JSON.parse(await read('../../src/reviews.json')),yt=JSON.parse(await read('../../src/youtube-reviews.json')),sync=JSON.parse(await read('../../src/reviews-sync.json'));
 const dated=sync.checkedAt.replaceAll('-','.');
 const datedEn=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(`${sync.checkedAt}T00:00:00Z`));
 const summaryLabels={'':'편집 요약','zh/':'编辑摘要','en/':'Editorial summary'};
 const fullTextLabels={'':'원문 전재','zh/':'全文转载','en/':'Original text republished'};
 for(const lang of ['','zh/','en/']){const page=await read('../dist/client/'+lang+'reviews.html');
 assert.equal((page.match(/class="review-entry"/g)||[]).length,cafe.length+yt.length);
 for(const r of [...cafe,...yt]){
  if(r.id==='221'&&cafe.includes(r)){
   const entry=page.match(/<article class="review-entry" id="cafe-221"[\s\S]*?<\/article>/)?.[0];
   assert.ok(entry?.includes(summaryLabels[lang])&&entry.includes(esc(r.sourceUrl)));
   assert.match(entry,/자유여행 기록/);
   assert.match(entry,/불편과 식당에 대한 아쉬움/);
   assert.doesNotMatch(entry,/<details|칠성산|七星山|qixing/i);
  }else assert.ok(page.includes(esc(r.text||r.summary)),`${lang} content ${r.id}`);
  assert.ok(page.includes(esc(r.sourceUrl)),`${lang} source ${r.id}`);
 }
 for(const id of newCafeIds){
  const entry=page.match(new RegExp(`<article class="review-entry" id="cafe-${id}"[\\s\\S]*?</article>`))?.[0];
  assert.ok(entry,`${lang} new entry ${id}`);
  assert.ok(entry.includes(summaryLabels[lang]),`${lang} summary label ${id}`);
  assert.doesNotMatch(entry,/<details|<img|class="original"/);
  assert.ok(!entry.includes(fullTextLabels[lang]),`${lang} no full-text permission claim ${id}`);
 }
 assert.ok(page.includes(fullTextLabels[lang]),`${lang} identifies existing republished text`);
 assert.ok(page.includes(lang==='en/'?`Cafe checked on ${datedEn}`:`Cafe ${lang==='zh/'?'核对日期：':''}${dated}`));
 assert.ok(page.includes(lang==='en/'?'YouTube collected on 9 October 2026':'YouTube '+(lang==='zh/'?'收集日期：':'')+'2026.10.09'));
 const cafeSection=page.slice(page.indexOf('<section id="cafe"'),page.indexOf('<section id="youtube"'));
 assert.ok(!cafeSection.includes('id="cafe-264"'));
 assert.ok(page.indexOf('id="cafe-264"')>page.indexOf('<section id="context"'));
 assert.ok(page.includes('독립 자유여행 정보 · 로투차 이용 후기 아님'));
 assert.doesNotMatch(page,/VERIFIED COMMENTS|publication_permission|private backup|workspace\/|libfile_/);
 assert.match(page,/id="review-search"/);assert.match(page,/loading="lazy"/);
 }
});
test('homepages link directly to complete existing reviews without republishing personal excerpts',async()=>{
 for(const lang of ['','zh/','en/']){const home=await read('../dist/client/'+lang+'index.html');assert.ok(home.includes('href="/'+lang+'reviews.html"'),lang+' direct complete reviews link');assert.equal((home.match(/class="story-source-link"/g)||[]).length,0);}
});
