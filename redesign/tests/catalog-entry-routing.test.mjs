import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const entry = new vm.Script(readFileSync(new URL('../public/catalog-entry.js', import.meta.url), 'utf8'));
const origin = 'https://localtourchina.com';

async function visit(path, lang, catalog) {
  const location = new URL(path, origin);
  const redirects = [];
  location.replace = url => redirects.push(new URL(url, location).href);
  await entry.runInNewContext({
    URL, URLSearchParams, location, document: {documentElement: {lang}},
    fetch: async url => {
      assert.equal(url, '/customer-catalog.json');
      assert.ok(catalog, 'Only a recommendation should request the catalogue');
      return {json: async () => catalog};
    },
  });
  return redirects;
}

for (const [lang, prefix] of [['ko',''], ['zh-CN','/zh'], ['en','/en']]) {
  for (const [view, page] of [['furong','services/furong-transfer.html'], ['consult','private-tour.html'], ['request','private-tour.html']]) {
    test(`${lang} ${view} keeps the language, query and fragment and stops at its destination`, async () => {
      const suffix = `?view=${view}&partySize=6&note=a%2Bb&tag=one&tag=two#quote`;
      const target = prefix + '/' + page + suffix;
      assert.deepEqual(await visit(prefix + '/products.html' + suffix, lang), [origin + target]);
      assert.deepEqual(await visit(target, lang), []);
    });
  }
}

test('an explicit locale on a shared link takes precedence over the document language', async () => {
  const url = '?view=furong&lang=zh-CN#service-config';
  assert.deepEqual(await visit('/' + url, 'ko'), [origin + '/zh/services/furong-transfer.html' + url]);
  assert.deepEqual(await visit('/zh/services/furong-transfer.html' + url, 'zh'), []);
});

test('receipt routing keeps the original query-only handoff and ordinary catalogue filters stay in place', async () => {
  const query = '?reference=example%2B1&lang=zh&view=consult';
  assert.deepEqual(await visit('/zh/products.html' + query + '#services', 'zh-CN'), [origin + '/legacy-flow.html' + query]);
  assert.deepEqual(await visit('/legacy-flow.html' + query, 'ko'), []);
  assert.deepEqual(await visit('/products.html?q=airport&partySize=2#services', 'ko'), []);
});

test('recommendations use the localized product path and cannot reload the same product', async () => {
  const query = '?view=recommendation&route=regular34&partySize=3#selected-plan';
  const catalog = {'34': {paths: {ko: '/zhangjiajie-4days.html', zh: '/zh/zhangjiajie-4days.html'}}};
  const target = catalog['34'].paths.zh + query;
  assert.deepEqual(await visit('/zh/products.html' + query, 'zh-CN', catalog), [origin + target]);
  assert.deepEqual(await visit(target, 'zh-CN', catalog), []);
});
