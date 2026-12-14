import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {enhanceJourneyNavigation, journeyFamily} from '../brand-upgrade/journey-navigation.mjs';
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
  const prefix = lang === 'ko' ? '' : lang + '/';
  const url = file => localized(lang, file);
  const render = file => enhanceJourneyNavigation(fixture(headers.catalog), prefix + file, lang);

  test(`${lang} both menus have the same two landing pages, supporting links and separate Care`, () => {
    const names = {ko:['단독 패키지','자유여행'],zh:['独立小团 Package','自由行'],en:['Private packages','Independent travel']}[lang];
    for (const [file, family] of [['index.html','packages'],['free-travel.html','free']]) {
      const html = render(file);
      assert.equal(journeyFamily(url(file)), family);
      assert.equal(breadcrumb(html), '', 'neither landing page repeats its own breadcrumb');
      const nodes = elements(html);
      for (const mode of ['desktop','mobile']) {
        const menu = nodes.find(node => node.attrs.class === 'ltc-nav-' + mode);
        const menuLinks = nodes.filter(node => node.tag === 'a' && node.ancestors.includes(menu));
        const primary = menuLinks.filter(node => node.attrs.class === 'ltc-nav-primary');
        assert.deepEqual(primary.map(node => node.attrs.href), [url('index.html'),url('free-travel.html')]);
        for (const label of names) assert.equal(html.split('>'+label+'</a>').length - 1, 2);
        const current = menuLinks.filter(node => node.attrs['aria-current']);
        assert.equal(current.length, 1);
        assert.equal(current[0].attrs.href, url(file));
        assert.equal(current[0].attrs['aria-current'], 'page');
        const branch = node => node.ancestors.find(parent => parent.attrs['data-journey-branch']);
        assert.equal(branch(current[0]).attrs['data-journey-branch'], family);
        assert.ok('data-active-branch' in branch(current[0]).attrs);
        for (const [key, children] of [['packages',['trips.html']],['free',['independent-travel.html','services.html']]]) {
          const subs = menuLinks.filter(node => branch(node)?.attrs['data-journey-branch'] === key && node.ancestors.some(parent => parent.attrs.class === 'ltc-nav-sub'));
          assert.deepEqual(subs.map(node => node.attrs.href), children.map(url));
        }
        const quick = menuLinks.filter(node => node.ancestors.some(parent => parent.attrs.class === 'lt-nav-quick'));
        assert.equal(quick.length,mode === 'mobile' ? 5 : 0);
        assert.ok(quick.every(node => branch(node)?.attrs['data-journey-branch'] === 'free'));
        const aux = menuLinks.filter(node => !branch(node) && node.attrs.class !== 'ltc-nav-contact');
        assert.deepEqual(aux.map(node => node.attrs.href),[url('reviews.html'),lang === 'zh' ? '/care/zh/' : '/care/']);
      }
      assert.equal(nodes.filter(node => node.attrs.class === 'ltc-nav-contact').length, 2);
      assert.equal(nodes.filter(node => node.attrs['data-journey-language']).length, 3);
    }
  });

  test(`${lang} breadcrumbs and current branches follow the service or package hierarchy`, () => {
    const cases = [
      ['trips.html','packages',['index.html']],
      ['zhangjiajie-4days.html','packages',['index.html','trips.html']],
      ['consultation.html','packages',['index.html','trips.html']],
      [lang === 'ko' ? 'package-furong45.html' : 'tours/furong45.html','packages',['index.html','trips.html']],
      ['services.html','free',['free-travel.html']],
      ['independent-travel.html','free',['free-travel.html']],
      ['independent-city.html','free',['free-travel.html','independent-travel.html']],
      ['travel-info.html','free',['free-travel.html','independent-travel.html']],
      ...['services/station-transfer.html','tickets.html','airport-transfer.html','day-tours.html','day-charter.html','service-consultation.html'].map(file => [file,'free',['free-travel.html','services.html']]),
      ...['forest','tianmen','canyon','furong','fenghuang'].map(id => [lang === 'ko' ? `day-${id}.html` : `tours/${id}.html`,'free',['free-travel.html','services.html','day-tours.html']]),
    ];
    for (const [file,family,parents] of cases) {
      const result = render(file);
      assert.equal(journeyFamily(url(file)+'?partySize=5#details'), family, file);
      assert.deepEqual(hrefs(breadcrumb(result)), parents.map(url), file);
      assert.equal((breadcrumb(result).match(/aria-current="page"/g) ?? []).length, 1);
      const nodes = elements(result);
      const active = nodes.filter(node => 'data-active-branch' in node.attrs);
      assert.deepEqual(active.map(node => node.attrs['data-journey-branch']), [family,family],file);
      const current = nodes.filter(node => node.attrs['aria-current'] && node.ancestors.some(ancestor => active.includes(ancestor)));
      assert.equal(current.length,2,file);
      for (const node of current) assert.equal(node.attrs['aria-current'], node.attrs.href === url(file) ? 'page' : 'location', file);
    }
  });

  test(`${lang} shared pages have no false travel branch, and previous navigation is replaced once`, () => {
    for (const file of ['reviews.html','company.html','products.html','privacy.html']) {
      const html = render(file);
      assert.doesNotMatch(html, /data-active-branch/);
      assert.deepEqual(hrefs(breadcrumb(html)),[url('index.html')]);
    }
    const previous = render('services.html').replace(/<!-- journey-navigation:start -->[\s\S]*?<!-- journey-navigation:end -->/,
      '<!-- journey-navigation:start --><div data-journey-navigation>Old shell</div><!-- journey-navigation:end -->');
    const upgraded = enhanceJourneyNavigation(previous,prefix+'services.html',lang);
    assert.equal(upgraded,render('services.html'));
    assert.equal(enhanceJourneyNavigation(upgraded,prefix+'services.html',lang),upgraded);
  });

  test(`${lang} independent service links reach the correct local forms and keep Care separate`, () => {
    const hub = renderServicesHub(lang);
    const primary = hub.match(/<section class="calm-service-grid"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(primary);
    assert.deepEqual(hrefs(primary), [
      'day-tours.html', lang === 'ko' ? 'korean-guide.html#service-config' : 'local-guide.html#quote',
      'airport-transfer.html#service-config', 'day-charter.html#service-config',
      lang === 'en' ? 'tickets.html#inquiry' : 'tickets.html#reservation', 'online-guide.html#quote',
    ].map(file => localized(lang, file)));
    for (const link of hrefs(primary)) {
      const [file, anchor] = link.slice(1).split('#');
      const target = read(file);
      if (anchor) assert.ok(target.includes('id="' + anchor + '"'), link);
    }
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

test('the first body element skips the full navigation in all three languages', () => {
  for (const [lang, label] of Object.entries({ko:'본문으로 바로가기', zh:'跳至正文', en:'Skip to content'})) {
    const source = fixture(headers.legacy).replace('<main id="main">','<main class="wrap">');
    const file = localized(lang, 'company.html');
    const result = enhanceJourneyNavigation(source, file, lang);
    assert.ok(result.includes('<body class="existing-page ltc-journey-page"><a class="ltc-journey-skip" href="#ltc-main-content">' + label + '</a>'));
    assert.ok(result.includes('<main class="wrap" id="ltc-main-content" tabindex="-1" data-journey-skip-target>'));
    assert.equal(enhanceJourneyNavigation(result, file, lang), result);
  }
});

test('existing shortcuts keep the specific destination and wording without duplicate links or tab stops', () => {
  for (const [cls, id, tag] of [['skip','consult-form','form'], ['pr-skip','range','span'], ['store-skip','main','main'], ['skip-link','help-main','main']]) {
    const shortcut = `<a href="#${id}" class="${cls}">Go to ${id}</a>`;
    const content = `<${tag} id="${id}"${tag === 'main' ? ' tabindex="-1"' : ''}></${tag}>`;
    const source = `<html><body>${headers.home}${shortcut}${shortcut}${content}</body></html>`;
    const result = enhanceJourneyNavigation(source, 'en/trips.html', 'en');
    const nodes = elements(result);
    const links = nodes.filter(node => node.tag === 'a' && node.attrs.href === '#' + id);
    assert.equal(links.length, 1);
    assert.equal(nodes.find(node => node.tag === 'a'), links[0]);
    assert.ok(result.includes(`<a class="ltc-journey-skip" href="#${id}">Go to ${id}</a>`));
    assert.equal(result.match(/tabindex="-1"/g)?.length, 1);
    assert.equal(nodes.find(node => 'data-journey-skip-target' in node.attrs).attrs.id, id);
  }
});

test('previously rendered navigation can acquire a valid skip target without duplicating the header', () => {
  const source = '<html><body class="ltc-journey-page"><div data-journey-navigation><a href="/">Home</a></div><a class="skip" href="#missing">Old shortcut</a><main id="content"></main></body></html>';
  const result = enhanceJourneyNavigation(source, 'en/travel-info.html', 'en');
  assert.ok(result.includes('<a class="ltc-journey-skip" href="#content">Skip to content</a><div data-journey-navigation>'));
  assert.equal(result.match(/data-journey-navigation/g)?.length, 1);
  assert.doesNotMatch(result, /#missing/);
  assert.equal(enhanceJourneyNavigation(result, 'en/travel-info.html', 'en'), result);
});

test('skip links remain focusable when clipped and the empty range marker has a visible focus target', () => {
  const css = read('redesign/brand-upgrade/journey-navigation.css');
  assert.match(css, /\.ltc-journey-skip:not\(:focus\)\s*\{[^}]*clip-path:inset\(50%\)/);
  assert.match(css, /\.ltc-journey-skip:focus\s*\{[^}]*outline:3px solid/);
  assert.match(css, /\[data-journey-skip-target\]:focus-visible\s*\{[^}]*outline:3px solid/);
  assert.match(css, /span\[data-journey-skip-target\]:empty:focus\s*\{[^}]*min-height:4px/);
});

test('repeated navigation refresh keeps verified language paths when a legacy page has no alternate metadata', () => {
  for (const [page, paths] of [
    ['travel-help.html', {ko:'/travel-help.html'}],
    ['sanya-catalog.html', {ko:'/sanya-catalog.html',zh:'/zh/products.html',en:'/en/products.html'}],
  ]) {
    const links = Object.entries(paths).map(([lang,path]) => `<a href="${path}" data-journey-language="${lang}" data-journey-language-path="${path}">${lang}</a>`).join('');
    const source = `<html><body><!-- journey-navigation:start --><div data-journey-navigation>${links}</div><!-- journey-navigation:end --><main></main></body></html>`;
    const output = enhanceJourneyNavigation(source, page);
    const switches = elements(output).filter(node => 'data-journey-language' in node.attrs);
    assert.deepEqual(Object.fromEntries(switches.map(node => [node.attrs['data-journey-language'],node.attrs.href])), paths);
  }
});
