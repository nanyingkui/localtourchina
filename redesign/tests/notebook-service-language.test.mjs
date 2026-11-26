import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const source = path.resolve(import.meta.dirname, '../notebook');
const dictionaries = Object.fromEntries(['zh', 'en'].map(lang => [
  lang, JSON.parse(fs.readFileSync(path.join(source, `${lang}.json`), 'utf8'))
]));
const read = file => fs.readFileSync(path.join(source, 'ko', file), 'utf8');
const context = {
  window: { Notebook: { data: { catalog: {} }, money: String } },
  document: { addEventListener() {} }
};
vm.createContext(context);
for (const file of ['journey-data.js', 'service-data.js', 'product-45.js']) {
  vm.runInContext(read(file), context, { filename: file });
}
const localize = (text, lang) => {
  if (lang === 'ko') return text;
  assert.ok(Object.hasOwn(dictionaries[lang], text), `${lang}: missing product translation`);
  return dictionaries[lang][text];
};
const koreanLanguage = { ko: /한국어/, zh: /韩语/, en: /Korean-speaking/i };

test('changing page language preserves the Korean-speaking guide in the purchased service', () => {
  const products = [
    ['standalone guide', context.window.Services.records.guide.title],
    ...Object.values(context.window.Journey.routes).map(route => [route.id, route.included])
  ];
  for (const lang of ['ko', 'zh', 'en']) {
    for (const [name, text] of products) {
      assert.match(localize(text, lang), koreanLanguage[lang], `${lang}: ${name}`);
    }
  }
});

test('the five-day translation retains included guide and driver costs', () => {
  const scope = context.window.Product45.included.find(([, text]) => /한국어 안내/.test(text))?.[1];
  assert.ok(scope, 'the representative product must identify its guide service');
  const includedCosts = {
    ko: /가이드·기사 비용을 포함합니다/,
    zh: /包含基础行程的导游、司机费用/,
    en: /Basic itinerary guide and driver costs are included/i
  };
  for (const lang of ['ko', 'zh', 'en']) {
    const text = localize(scope, lang);
    assert.match(text, koreanLanguage[lang], `${lang}: guide language`);
    assert.match(text, includedCosts[lang], `${lang}: included service costs`);
  }
});

test('vehicle-only transfers do not acquire a Korean-speaking driver guarantee in translation', () => {
  const key = Object.keys(dictionaries.zh).find(text => text.includes('기사님의 한국어 구사를 약속하는 상품은 아닙니다.'));
  assert.ok(key && read('airport-transfer.html').includes(key), 'use the actual transfer service boundary');
  assert.match(localize(key, 'zh'), /不保证司机会说韩语/);
  assert.match(localize(key, 'en'), /does not guarantee a Korean-speaking driver/i);
});
