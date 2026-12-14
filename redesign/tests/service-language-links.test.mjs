import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {aliasMetadata, serviceAlternates} from '../../scripts/travel-metadata.mjs';
import {enhanceJourneyNavigation} from '../brand-upgrade/journey-navigation.mjs';
import {renderRange} from '../brand-upgrade/product-range.mjs';

const read = file => readFileSync(new URL('../../' + file, import.meta.url), 'utf8');
const locales = ['ko', 'zh', 'en'];
const localized = (file, lang) => (lang === 'ko' ? '' : lang + '/') + file;
const alternatePaths = html => Object.fromEntries(
  [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)]
    .map(([, lang, href]) => [lang.split('-')[0], new URL(href).pathname]));
const switchPaths = html => Object.fromEntries(
  [...html.matchAll(/<a href="([^"]+)" data-journey-language="([^"]+)" data-journey-language-path="([^"]+)"/g)]
    .map(([, href, lang, path]) => {
      assert.equal(href, path);
      return [lang, href];
    }));

for (const [file, languages] of [
  ['food-map.html', ['ko', 'zh']],
  ['flights.html', ['ko', 'zh']],
  ['travel-library.html', locales],
  ['company.html', locales],
  ['travel-info.html', locales],
]) {
  test(file + ' has the same real destinations in head and language switcher', () => {
    const expected = Object.fromEntries(languages.map(lang => [lang, '/' + localized(file, lang)]));
    const head = serviceAlternates(file);
    assert.deepEqual(alternatePaths(head), expected);
    const published = JSON.parse(read('public-release-manifest.json'));
    for (const path of Object.values(expected)) assert.ok(published.includes(path.slice(1)), path);
    for (const lang of languages) {
      // A legacy switcher must not override the authoritative translations.
      const stale = '<nav class="store-languages"><a lang="en" href="/en/">EN</a></nav>';
      const input = '<html><head>' + head + '</head><body>' + stale + '<main></main></body></html>';
      const output = enhanceJourneyNavigation(input, localized(file, lang), lang);
      assert.deepEqual(switchPaths(output), expected);
      assert.ok(output.includes('hreflang="' + lang + '" aria-current="page"'));
    }
  });
}

test('legacy templates use the common alternate list for each language', () => {
  const source = read('scripts/build-pages.mjs');
  assert.equal(source.match(/serviceAlternates\(page\.file\)/g)?.length, 3);
  const template = read('src/english-template.html');
  assert.ok(template.includes('{{SERVICE_ALTERNATES}}'));
  assert.doesNotMatch(template, /<link rel="alternate" hreflang=/);
});

test('compatibility URLs keep their scripts and forms without borrowed hreflang', () => {
  const body = '<body><form id="quote"></form><a hreflang="ko" href="/">KO</a></body>';
  const fixture = (canonical, script) => '<html><head><link rel="canonical" href="https://localtourchina.com/' +
    canonical + '">' + serviceAlternates('index.html') + '<link rel="alternate" type="application/rss+xml" href="/feed">' +
    script + '</head>' + body + '</html>';
  for (const lang of locales) {
    for (const file of ['booking.html', 'multi-booking.html', 'sanya-catalog.html', 'configure.html', 'legacy-flow.html']) {
      if (lang !== 'ko' && ['sanya-catalog.html', 'legacy-flow.html'].includes(file)) continue;
      const name = localized(file, lang);
      const copy = ['configure.html', 'legacy-flow.html'].includes(file);
      const script = copy ? '<script>window.receipt=true</script>' :
        '<script>location.replace("/' + localized('products.html', lang) + '"+location.search+location.hash)</script>';
      const html = fixture(copy ? localized('index.html', lang) : name, script);
      const result = aliasMetadata(name, html);
      assert.deepEqual(alternatePaths(result), {});
      assert.ok(result.includes(script));
      assert.ok(result.includes(body));
      assert.ok(result.includes('application/rss+xml'));
      assert.ok(result.includes('href="https://localtourchina.com/' + localized(copy ? 'index.html' : 'products.html', lang) + '"'));
      assert.equal(aliasMetadata(name, result), result);
      assert.equal(aliasMetadata(localized('products.html', lang), html), html);
      if (!copy) assert.equal(aliasMetadata(name, fixture(name, '')), fixture(name, ''));
    }
  }
});

test('all notebook comparison actions land at the duration section in every language', () => {
  for (const file of ['zhangjiajie.html', 'zhangjiajie-4days.html', 'zhangjiajie-6days.html']) {
    const source = read('redesign/notebook/ko/' + file);
    assert.ok(source.includes('href="trips.html#all-trips"'), file);
    assert.ok(!source.includes('trips.html#choose'), file);
  }
  for (const lang of locales) assert.equal(renderRange(lang).match(/id="all-trips"/g)?.length, 1);
});
