import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {enhanceJourneyNavigation} from '../brand-upgrade/journey-navigation.mjs';
import {renderServicesHub, renderPreparationLinks} from '../brand-upgrade/services-hub.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const localized = (lang, file) => `/${lang === 'ko' ? '' : lang + '/'}${file}`;
const hrefs = html => [...html.matchAll(/\bhref="([^"]*)"/g)].map(match => match[1].replaceAll('&amp;', '&'));
const scripts = html => html.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi) ?? [];
const forms = html => html.match(/<form\b[^>]*>[\s\S]*?<\/form>/gi) ?? [];
const breadcrumb = html => html.match(/<nav\b[^>]*data-journey-breadcrumb[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';

// Track real ancestor visibility, including nested compatibility wrappers. This
// deliberately does not model navigation handlers or calculator behaviour.
function elements(html) {
  const clean = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, '');
  const stack = [], result = [];
  const voids = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
  for (const match of clean.matchAll(/<\/?([a-z][\w:-]*)\b[^>]*>/gi)) {
    const tag = match[1].toLowerCase(), raw = match[0];
    if (raw.startsWith('</')) {
      const at = stack.findLastIndex(node => node.tag === tag);
      if (at >= 0) stack.length = at;
      continue;
    }
    const attrs = {};
    for (const item of raw.replace(/^<[\w:-]+/, '').matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[item[1]] = item[2] ?? item[3] ?? item[4] ?? '';
    const node = {tag, attrs, ancestors: [...stack]};
    node.hidden = Object.hasOwn(attrs, 'hidden') || stack.some(parent => parent.hidden);
    result.push(node);
    if (!voids.has(tag) && !raw.endsWith('/>')) stack.push(node);
  }
  return result;
}

const business = `<header class="module-head"><h1>Detailed attraction tickets</h1></header>
<section id="service-ticket"><form id="quote-form" data-catalog-form data-product-id="tickets"><input name="date" type="date" required><input name="children" type="number" min="0"><select name="route"><option value="A">A</option><option value="B" selected>B</option></select><textarea name="requests">Keep this draft</textarea><button type="submit" data-inquire>Review these conditions</button></form><div id="price-output">₩220,000 · 6 hours</div></section>`;
const code = `<script type="application/json" id="catalog-current">{"id":"tickets","prices":{"adult":335,"child":0}}</script><script>window.existingCalculator = function(q) { return q.adult * 335; }; document.querySelector('#quote-form').addEventListener('submit', function(e) { e.preventDefault(); });</script>`;
const fixture = (header, inMain = false) => `<!doctype html><html lang="ko"><head><title>Detailed travel | LocalTourChina</title></head><body class="existing-page">${inMain ? '' : header}<main id="main">${inMain ? header : ''}${business}</main>${code}</body></html>`;
const headers = {
  home: '<header class="home-header wrap"><a class="logo" href="index.html">Brand</a><nav><a href="products.html">Old catalogue</a><a href="#services">Old services</a></nav></header>',
  catalog: '<header class="store-header" data-store-header><a class="store-brand" href="/">Brand</a><nav class="store-main-nav"><button data-menu="tour-menu">Tours</button></nav><form role="search"><input id="site-search" name="q"></form><div data-selection-slot></div><div id="tour-menu" hidden><a href="products.html">Old menu</a></div></header>',
  notebook: '<header><a class="brand" href="index.html">Brand</a><a href="index.html#services">Services</a></header>',
  legacy: '<nav class="topbar"><a href="index.html">Brand</a><button class="mobile-nav-toggle" aria-controls="main-navigation">Menu</button><div id="main-navigation"><a href="booking.html">Book</a></div></nav>',
};

for (const [kind, header] of Object.entries(headers)) {
  test(`${kind} navigation becomes one visible shell without losing booking controls`, () => {
    const before = fixture(header, kind === 'notebook');
    const after = enhanceJourneyNavigation(before, 'tickets.html', 'ko');
    const nodes = elements(after);
    const shells = nodes.filter(node => Object.hasOwn(node.attrs, 'data-journey-navigation'));
    assert.equal(shells.length, 1);
    assert.equal(shells[0].hidden, false);
    assert.equal(shells[0].attrs.role, 'banner');
    assert.ok(Object.hasOwn(shells[0].attrs, 'data-store-header'), 'the existing storefront controller must still find its header');
    const slots = nodes.filter(node => Object.hasOwn(node.attrs, 'data-selection-slot'));
    assert.equal(slots.length, 1, 'saved selections mount only once');
    assert.equal(slots[0].hidden, false, 'saved selections cannot mount into an invisible legacy header');
    assert.deepEqual(forms(after).filter(form => form.includes('quote-form')), forms(before).filter(form => form.includes('quote-form')));
    assert.deepEqual(scripts(after), scripts(before), 'navigation cannot replace calculator or handoff code');
    assert.ok(after.includes(business), 'business headings, prices and quote fields are retained verbatim');
    assert.equal(enhanceJourneyNavigation(after, 'tickets.html', 'ko'), after);
    if (kind === 'legacy') {
      const retained = nodes.find(node => Object.hasOwn(node.attrs, 'data-legacy-navigation'));
      assert.ok(retained && retained.hidden && Object.hasOwn(retained.attrs, 'inert'));
      assert.match(after, /class="mobile-nav-toggle"/);
      assert.match(after, /id="main-navigation"/);
    }
  });
}

for (const lang of ['ko', 'zh', 'en']) {
  test(`${lang} navigation has four distinct destinations and local detail breadcrumbs`, () => {
    const prefix = lang === 'ko' ? '' : lang + '/';
    const cases = [
      ['zhangjiajie-4days.html', 'trips.html'],
      ...['forest','tianmen','canyon','furong','fenghuang'].map(id => [lang === 'ko' ? `day-${id}.html` : `tours/${id}.html`, 'day-tours.html']),
      ['services/station-transfer.html', 'services.html'],
      ['independent-city.html', 'independent-travel.html'],
    ];
    for (const [file, parent] of cases) {
      const result = enhanceJourneyNavigation(fixture(headers.catalog), prefix + file, lang);
      const nav = result.match(/<nav\b[^>]*class="ltc-nav-desktop"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
      assert.ok(nav, file);
      const tripCategories = elements(nav).filter(node => node.tag === 'a' && !(node.attrs.class ?? '').split(/\s+/).includes('ltc-nav-care'));
      assert.deepEqual(tripCategories.map(node => node.attrs.href), ['trips.html','services.html','independent-travel.html','reviews.html'].map(target => localized(lang, target)));
      assert.equal((nav.match(/aria-current="page"/g) ?? []).length, 1, file);
      assert.ok(hrefs(breadcrumb(result)).includes(localized(lang, parent)), `${file} returns to ${parent}`);
      assert.ok(hrefs(breadcrumb(result)).includes(localized(lang, 'index.html')));
      assert.equal((breadcrumb(result).match(/aria-current="page"/g) ?? []).length, 1);
    }
  });

  test(`${lang} service hub opens full existing service pages and keeps Care separate`, () => {
    const hub = renderServicesHub(lang);
    const primary = hub.match(/<section class="calm-service-grid"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(primary);
    assert.deepEqual(hrefs(primary), [
      'day-tours.html', lang === 'ko' ? 'korean-guide.html' : 'local-guide.html',
      'airport-transfer.html', 'day-charter.html', 'tickets.html', 'online-guide.html',
    ].map(file => localized(lang, file)));
    assert.doesNotMatch(hub, /service-consultation\.html\?service=(?:ticket|daytour|online)/);
    assert.ok(hrefs(hub).includes(lang === 'zh' ? '/care/zh/' : '/care/'));
    for (const service of ['station-transfer','furong-transfer','fenghuang-transfer','changsha-transfer']) {
      assert.ok(hrefs(hub).includes(localized(lang, `services/${service}.html`)));
    }
  });

  test(`${lang} short tours link directly to all five canonical details`, () => {
    const hub = renderServicesHub(lang, {dayToursOnly: true});
    const actual = [...new Set(hrefs(hub).filter(href => /(?:day-(?:forest|tianmen|canyon|furong|fenghuang)|tours\/(?:forest|tianmen|canyon|furong|fenghuang))\.html$/.test(href)))].sort();
    const expected = ['forest','tianmen','canyon','furong','fenghuang'].map(id => lang === 'ko' ? `/day-${id}.html` : `/${lang}/tours/${id}.html`).sort();
    assert.deepEqual(actual, expected);
    for (const href of expected) assert.ok(fs.existsSync(path.join(root, href.slice(1))), href);
    assert.doesNotMatch(hub, /location\.(?:replace|assign)/);
    assert.match(hub, {ko: /1박 2일/, zh: /两天一晚/, en: /2 days \/ 1 night/}[lang], 'Fenghuang retains its overnight scope');
  });
}

test('language switching preserves the real translated product aliases', () => {
  const alternates = `<link rel="alternate" hreflang="ko" href="https://localtourchina.com/day-forest.html"><link rel="alternate" hreflang="zh" href="https://localtourchina.com/zh/tours/forest.html"><link rel="alternate" hreflang="en" href="https://localtourchina.com/en/tours/forest.html">`;
  const source = fixture(headers.catalog).replace('</head>', alternates + '</head>');
  const result = enhanceJourneyNavigation(source, 'day-forest.html', 'ko');
  for (const href of ['/day-forest.html','/zh/tours/forest.html','/en/tours/forest.html']) assert.ok(hrefs(result).includes(href), href);
});

test('private records, account pages, the app and Care remain byte-for-byte untouched', () => {
  const sample = fixture(headers.catalog);
  for (const name of ['admin.html','app/index.html','care/index.html','care/zh/index.html','account.html','login.html','status.html','inquiry-status.html','configure.html','legacy-flow.html','zh/inquiry-status.html']) {
    assert.equal(enhanceJourneyNavigation(sample, name, 'ko'), sample, name);
  }
});

test('real detailed forms and business scripts survive navigation enhancement', () => {
  for (const file of ['tickets.html','local-guide.html','korean-guide.html','airport-transfer.html','day-charter.html','day-forest.html','consultation.html','service-consultation.html']) {
    const source = read(file);
    const result = enhanceJourneyNavigation(source, file, 'ko');
    const businessForms = html => forms(html).filter(form => !/id="site-search"/.test(form));
    assert.deepEqual(businessForms(result), businessForms(source), file);
    assert.deepEqual(scripts(result), scripts(source), file);
    assert.equal(enhanceJourneyNavigation(result, file, 'ko'), result, file);
  }
});

test('the final navigation stage runs after Care and before public release finalization', () => {
  const source = read('scripts/build-redesign.mjs');
  const care = source.indexOf("run('scripts/build-care.mjs'");
  const navigation = source.indexOf("run('scripts/build-calm-experience.mjs'");
  const finalize = source.lastIndexOf('finalizePublicRelease(');
  assert.ok(care >= 0 && navigation > care && finalize > navigation, 'all generated public pages receive the same final navigation layer');
});

test('translated preparation hubs keep the existing shared itinerary planner reachable', () => {
  for (const lang of ['ko','zh','en']) {
    const links = hrefs(renderPreparationLinks(lang));
    const planner = links.find(href => href.includes('travel-planner/'));
    assert.ok(planner, lang);
    assert.ok(planner.startsWith('/travel-planner/'), 'the planner has one shared route, not nonexistent translated folders');
  }
});

test('new service and short-tour cards reference available local photographs', () => {
  for (const lang of ['ko','zh','en']) for (const dayToursOnly of [false, true]) {
    const html = renderServicesHub(lang, {dayToursOnly});
    for (const match of html.matchAll(/<img\b[^>]*\bsrc="(\/[^"]+)"/g)) {
      assert.ok(fs.existsSync(path.join(root, match[1].slice(1))), match[1]);
    }
  }
});

function navigationController() {
  const events = new Map(), clicks = new Map(), selectors = [];
  const location = {search: '?service=guide&lang=ko', hash: '#review'};
  const formDraft = Object.freeze({service: 'guide', notes: 'Keep the current form draft'});
  const links = ['ko','zh','en'].map(lang => ({
    lang: lang === 'zh' ? 'zh-CN' : lang,
    dataset: {journeyLanguagePath: localized(lang, 'service-consultation.html')},
    href: '',
  }));
  const menu = {open: true};
  const mobileLink = {
    addEventListener(type, handler) { clicks.set(type, handler); },
    closest(selector) { assert.equal(selector, 'details'); return menu; },
  };
  const storage = new Proxy({}, {
    get() { assert.fail('navigation must not read or write saved drafts'); },
    set() { assert.fail('navigation must not replace saved drafts'); },
  });
  const document = {
    querySelectorAll(selector) {
      selectors.push(selector);
      if (selector === 'a[data-journey-language]') return links;
      if (selector === '.ltc-nav-mobile nav a') return [mobileLink];
      assert.fail('navigation must not inspect booking controls: ' + selector);
    },
  };
  vm.runInNewContext(read('redesign/brand-upgrade/calm-navigation.js'), {
    document, location, URLSearchParams, localStorage: storage, sessionStorage: storage,
    addEventListener(type, handler) { events.set(type, handler); },
  });
  return {events, clicks, selectors, location, formDraft, links, menu};
}

test('language changes retain the selected guide service and review section without touching drafts', () => {
  const state = navigationController();
  const zh = state.links.find(link => link.lang === 'zh-CN');
  const destination = new URL(zh.href, 'https://localtourchina.com');
  assert.equal(destination.pathname, '/zh/service-consultation.html');
  assert.equal(destination.searchParams.get('service'), 'guide');
  assert.equal(destination.searchParams.get('lang'), 'zh');
  assert.equal(destination.hash, '#review');
  assert.deepEqual(state.formDraft, {service: 'guide', notes: 'Keep the current form draft'});
  state.location.hash = '#final-review';
  state.events.get('hashchange')();
  assert.equal(new URL(zh.href, 'https://localtourchina.com').hash, '#final-review');
  assert.equal(new URL(zh.href, 'https://localtourchina.com').searchParams.get('service'), 'guide');
});

test('the real mobile-menu selector closes its details menu after choosing a destination', () => {
  const state = navigationController();
  assert.ok(state.selectors.includes('.ltc-nav-mobile nav a'));
  state.clicks.get('click')();
  assert.equal(state.menu.open, false);
});
