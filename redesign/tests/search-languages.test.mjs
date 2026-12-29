import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {searchLanguages} from '../../scripts/travel-metadata.mjs';

const read = name => readFileSync(new URL('../../' + name, import.meta.url), 'utf8');
const origin = 'https://localtourchina.com';
const alt = (lang, path) => '<link rel="alternate" hreflang="' + lang + '" href="' + origin + path + '">';
const links = html => [...html.split('</head>')[0].matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
  .map(([,lang,url]) => [lang,url]);
const sitemap = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);

test('only search alternates change and the fallback follows the Korean product slug', () => {
  const body = '<body><a href="/zh/tours/forest.html" hreflang="zh">中文</a></body>';
  for (const code of ['zh','zh-CN','zh-Hans']) {
    const pages = alt('ko','/day-forest.html') + alt(code,'/zh/tours/forest.html');
    const output = searchLanguages('<head>' + pages + '</head>' + body);
    assert.ok(output.endsWith(body));
    assert.deepEqual(Object.fromEntries(links(output)), {
      ko: origin + '/day-forest.html', 'zh-Hans': origin + '/zh/tours/forest.html', 'x-default':origin + '/day-forest.html'
    });
    assert.equal(searchLanguages(output), output);
  }
  for (const solo of [alt('ko','/travel-help.html'), alt('zh','/zh/tickets.html'), '']) {
    const data = '<head>' + solo + '</head>' + body;
    assert.equal(searchLanguages(data),data);
  }
});

test('the Korean homepage uses the indexed root in the sitemap and every translated head', () => {
  const home = origin+'/';
  const group = {ko:home, 'zh-Hans':home+'zh/index.html', en:home+'en/index.html', 'x-default':home};
  assert.equal(sitemap.filter(url=>url===home).length,1);
  assert.ok(!sitemap.includes(home+'index.html'));
  for(const [lang,file] of [['ko','index.html'], ['zh-Hans','zh/index.html'], ['en','en/index.html']]) {
    const head=read(file).split('</head>')[0];
    assert.deepEqual([...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[group[lang]]);
    assert.ok(head.includes('property="og:url" content="'+group[lang]+'"'),file);
    assert.deepEqual(Object.fromEntries(links(head)),group);
  }
});

test('published translations keep their own canonical and reciprocal Korean fallback', () => {
  const heads = new Map(sitemap.map(url => {
    const path = url.slice(origin.length + 1);
    return [url,read(!path || path.endsWith('/') ? path + 'index.html' : path).split('</head>')[0]];
  }));
  for (const [url,head] of heads) {
    const list=links(head);
    if (!list.length) continue;
    const group=Object.fromEntries(list);
    assert.equal(list.length, Object.keys(group).length,url);
    assert.ok(group.ko && group['zh-Hans'], url);
    assert.equal(group['x-default'],group.ko,url);
    assert.ok(group['zh-Hans'].startsWith(origin+'/zh/'),url);
    assert.ok(!/\/(?:zh|en)\//.test(group.ko),url);
    const lang = url.startsWith(origin+'/zh/') ? 'zh-Hans' : url.startsWith(origin+'/en/') ? 'en' : 'ko';
    assert.equal(group[lang],url);
    assert.ok(head.includes('rel="canonical" href="'+url+'"'),url);
    assert.doesNotMatch(head,/<meta[^>]*noindex/i);
    for (const other of Object.values(group)) {
      assert.ok(heads.has(other),other);
      assert.deepEqual(Object.fromEntries(links(heads.get(other))),group,url);
    }
  }
  for (const name of ['tickets.html','company.html']) for (const prefix of ['', 'zh/', 'en/']) {
    const url=origin+'/'+prefix+name;
    assert.ok(heads.has(url));
    assert.equal(Object.fromEntries(links(heads.get(url)))['x-default'],origin+'/'+name);
  }
});

test('Korean home and service recommendations stay in Korean with direct quote links', () => {
  const home=read('index.html'), hub=read('services.html');
  assert.match(home, /href="\/services\.html"><span>자유여행 서비스/);
  assert.match(hub, /<title>장가계 자유여행 가이드·차량·입장권/);
  for(const path of ['/tickets.html#reservation','/korean-guide.html#service-config','/airport-transfer.html#service-config']) {
    assert.ok(hub.includes('href="'+path+'"'));
  }
});

test('contact consent variants share the clean safety URL within each language only', () => {
  const path = 'travel-safety.html';
  const alternates = {ko:origin+'/'+path, 'zh-Hans':origin+'/zh/'+path, en:origin+'/en/'+path, 'x-default':origin+'/'+path};
  for (const lang of ['ko','zh','en']) {
    const file = (lang==='ko' ? '' : lang+'/')+path;
    const head = read(file).split('</head>')[0];
    // The contact script selects its consent text with an exact language match.
    assert.ok(head.includes('<html lang="'+lang+'"'),file);
    const descriptions=[...head.matchAll(/<meta name="description" content="([^"]+)"/g)];
    assert.equal(descriptions.length,1,file);
    assert.match(descriptions[0][1],{ko:/예약/,zh:/预订/,en:/booking/i}[lang]);
    assert.deepEqual([...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[origin+'/'+file]);
    assert.deepEqual(links(head),Object.entries(alternates));
    assert.doesNotMatch(head, /noindex|http-equiv="refresh"/i);
    assert.ok(!sitemap.includes(origin+'/'+file),file);
  }
});
