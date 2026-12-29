import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { travelSnippets } from '../../scripts/travel-snippets.mjs';

const read = name => readFileSync(new URL('../../' + name, import.meta.url), 'utf8');
const sitemap = read('sitemap.xml');
const description = head => head.match(/<meta\b(?=[^>]*\bname="description")[^>]*\bcontent="([^"]+)"/)?.[1];
const title = head => head.match(/<title>([^<]*)<\/title>/)?.[1];

test('published service, product, library and story pages have distinct search snippets', () => {
  const titles = new Map(), descriptions = new Map();
  for (const [, route] of sitemap.matchAll(/<loc>https:\/\/localtourchina\.com\/((?:[^<]*\.html)?)<\/loc>/g)) {
    const name = route || 'index.html';
    const head = read(name).split('</head>')[0];
    for (const [text, seen] of [[title(head), titles], [description(head), descriptions]]) {
      assert.ok(text, name);
      assert.ok(!seen.has(text), name + ' repeats ' + seen.get(text));
      seen.set(text, name);
    }
  }
  assert.ok(titles.size > 100);
  for (const [prefix, language] of [['zh/', /张家界/], ['en/', /Zhangjiajie/]]) {
    assert.match(description(read(prefix + 'travel-library.html')), language);
  }
});

test('trip and service contact forms stay out of the sitemap with separate localized summaries', () => {
  const values = new Set();
  for (const [prefix, channel] of [['', /카카오톡/], ['zh/', /微信/], ['en/', /WhatsApp/]]) {
    for (const file of ['consultation.html', 'service-consultation.html']) {
      const name = prefix + file;
      const html = read(name);
      assert.ok(!sitemap.includes('/' + name + '</loc>'));
      const head = html.split('</head>')[0];
      assert.equal(head.match(/<meta name="description"/g)?.length, 1);
      assert.match(description(head), channel);
      for (const [key, value] of [['title', title(head)], ['description', description(head)]]) {
        assert.equal(head.split('property="og:' + key + '"').length, 2);
        assert.ok(head.includes('property="og:' + key + '" content="' + value + '"'));
      }
      values.add(description(head));
      assert.equal(travelSnippets(name, html), html);
    }
  }
  assert.equal(values.size, 6);
});

test('only head text changes and Open Graph remains consistent', () => {
  const body = '<body><form><input name="description"></form></body>';
  const head = '<head><title>Trip</title><meta property="og:title" content="Trip"></head>';
  const page = travelSnippets('zhangjiajie-4n5d.html', head + body);
  assert.ok(page.endsWith(body));
  assert.match(title(page), /4박 5일 일정·요금/);
  assert.ok(page.includes('property="og:title" content="' + title(page) + '"'));
  assert.equal(travelSnippets('zhangjiajie.html', head + body), head + body);
  const snippet = travelSnippets('products.html', '<head><meta property="og:description" content="Old"></head>' + body);
  assert.ok(snippet.endsWith(body));
  assert.ok(snippet.includes('property="og:description" content="' + description(snippet) + '"'));
});
