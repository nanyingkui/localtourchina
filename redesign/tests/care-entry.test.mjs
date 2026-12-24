import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {renderHome} from '../brand-upgrade/home.mjs';
import {renderServicesHub} from '../brand-upgrade/services-hub.mjs';
import {enhanceJourneyNavigation} from '../brand-upgrade/journey-navigation.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const carePath = lang => lang === 'zh' ? '/care/zh/' : '/care/';
const classes = node => (node.attrs.class ?? '').split(/\s+/);
const owns = (attrs, name) => Object.hasOwn(attrs, name);
const home = lang => renderHome(lang, {
  assetBase: '/assets/notebook/405f1da552c8/',
  directory: '<section id="all-trips"><h2>All itineraries</h2></section>',
});

function nodes(html) {
  const source = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, '');
  const stack = [], result = [];
  const voids = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
  for (const match of source.matchAll(/<\/?([a-z][\w:-]*)\b[^>]*>/gi)) {
    const tag = match[1].toLowerCase(), raw = match[0];
    if (raw.startsWith('</')) {
      const at = stack.findLastIndex(node => node.tag === tag);
      if (at >= 0) stack.length = at;
      continue;
    }
    const attrs = {};
    for (const item of raw.replace(/^<[\w:-]+/, '').matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[item[1]] = item[2] ?? item[3] ?? item[4] ?? '';
    const unavailable = owns(attrs, 'hidden') || owns(attrs, 'inert') || attrs['aria-hidden'] === 'true' || /display\s*:\s*none|visibility\s*:\s*hidden/i.test(attrs.style ?? '') || stack.some(parent => parent.unavailable);
    const node = {tag, attrs, ancestors: [...stack], unavailable};
    result.push(node);
    if (!voids.has(tag) && !raw.endsWith('/>')) stack.push(node);
  }
  return result;
}

function checkCareLink(link, lang) {
  assert.ok(link, 'a real Care link is present');
  const url = new URL(link.attrs.href, 'https://localtourchina.com');
  assert.equal(url.origin, 'https://localtourchina.com');
  assert.equal(url.pathname, carePath(lang));
  assert.equal(url.search, '', 'medical interests and request details are not added to the URL');
  assert.equal(url.hash, '');
  assert.ok(fs.existsSync(path.join(root, url.pathname.slice(1), 'index.html')), 'the Care landing page exists');
  assert.ok(owns(link.attrs, 'data-sensitive-inquiry'));
  for (const name of ['data-need-message','data-traveler-need','data-ed-action','data-ed-intent','data-ed-service','data-contact']) assert.ok(!owns(link.attrs, name), 'Care does not inherit tourism handoff metadata: ' + name);
}

function checkStandaloneModule(html, id, lang) {
  const all = nodes(html);
  const sections = all.filter(node => node.tag === 'section' && node.attrs.id === id);
  assert.equal(sections.length, 1, id + ' is a distinct section');
  const section = sections[0];
  assert.equal(section.unavailable, false, 'the entry is present without JavaScript or an expanded disclosure');
  assert.ok(section.ancestors.some(node => node.tag === 'main'));
  assert.ok(!section.ancestors.some(node => node.tag === 'details'), 'Care is not hidden among travel preferences');
  const within = all.filter(node => node.ancestors.includes(section));
  const heading = within.find(node => node.tag === 'h2');
  assert.ok(heading, 'the independent service has a heading');
  assert.ok(heading.attrs.id && section.attrs['aria-labelledby'] === heading.attrs.id);
  const links = within.filter(node => node.tag === 'a' && node.attrs.href?.startsWith('/care/'));
  assert.equal(links.length, 1, 'the module offers one clear Care destination');
  assert.equal(links[0].unavailable, false);
  checkCareLink(links[0], lang);
  assert.ok(!within.some(node => ['form','input','select','textarea'].includes(node.tag)), 'medical details are collected only inside the separate Care flow');
  return links[0];
}

for (const lang of ['ko','zh','en']) {
  test(`${lang} homepage presents Care as a separate labelled service outside travel disclosures`, () => {
    checkStandaloneModule(home(lang), 'local-tour-care', lang);
  });

  test(`${lang} services hub has a separate Care destination without a medical intake form`, () => {
    checkStandaloneModule(renderServicesHub(lang), 'service-care', lang);
  });

  test(`${lang} travel navigation stays focused while the footer retains a separate Care entry`, () => {
    const source = '<!doctype html><html><head><title>Services</title></head><body><main><h1>Services</h1></main></body></html>';
    const rendered = enhanceJourneyNavigation(source, lang === 'ko' ? 'services.html' : `${lang}/services.html`, lang);
    const all = nodes(rendered);
    assert.equal(all.filter(node => node.tag === 'a' && node.attrs.href?.startsWith('/care/')).length, 0);
    for (const mode of ['desktop','mobile']) {
      const menu = all.find(node => (mode === 'desktop' ? node.tag === 'nav' : node.tag === 'details') && classes(node).includes('ltc-nav-' + mode));
      assert.ok(menu, mode);
      const travel = all.filter(node => node.tag === 'a' && node.ancestors.includes(menu) && classes(node).includes('ltc-nav-primary') && (/\/(?:trips|services|independent-travel|reviews)\.html$/.test(node.attrs.href ?? '') || ['#package-options','#range'].includes(node.attrs.href)));
      assert.equal(travel.length, 4, 'the four travel tasks stay directly reachable');
    }
    const page = nodes(read((lang==='ko'?'':lang+'/')+'index.html'));
    const footer = page.find(node => node.tag==='footer' && classes(node).includes('calm-global-footer'));
    assert.ok(footer,'the real public footer is available');
    const care = page.filter(node=>node.tag==='a' && node.ancestors.includes(footer) && node.attrs.href?.startsWith('/care/'));
    assert.equal(care.length,1,'the footer has one independent Care entry');
    checkCareLink(care[0],lang);
  });
}

function clickRuntime(careAttrs) {
  const documentEvents = new Map(), analytics = [], reads = [], writes = [];
  const session = new Map([['ltc-zjj-selection-preview-v1', JSON.stringify({route:'experience45',fields:{party:'4',wishes:'Keep our existing request'}})]]);
  const local = new Map([['existing-selections', JSON.stringify({items:[{id:'private-trip',party:4}]})]]);
  const storage = (map, label) => ({
    getItem(key) { reads.push([label,key]); return map.get(key) ?? null; },
    setItem(key, value) { writes.push([label,key,value]); map.set(key, value); },
    removeItem(key) { writes.push([label,key]); map.delete(key); },
  });
  const link = attrs => ({
    attrs, dataset: {}, handlers: new Map(),
    addEventListener(type, fn) { this.handlers.set(type, fn); },
    hasAttribute(name) { return owns(this.attrs, name); },
    getAttribute(name) { return this.attrs[name] ?? null; },
    closest(selector) {
      if (selector === '[data-sensitive-inquiry]') return this.hasAttribute('data-sensitive-inquiry') ? this : null;
      return selector === 'a' ? this : null;
    },
  });
  const care = link(careAttrs);
  const ordinary = link({href:'/consultation.html','data-traveler-need':'pace','data-need-message':'Please allow rest breaks.'});
  const section = {querySelectorAll: () => [ordinary]};
  const document = {
    documentElement: {lang:'ko'},
    querySelector(selector) { return selector === '[data-traveler-needs]' ? section : null; },
    querySelectorAll() { return []; },
    getElementById() { return null; },
    addEventListener(type, fn) { const list = documentEvents.get(type) ?? []; list.push(fn); documentEvents.set(type, list); },
  };
  const context = {
    document, location:{search:'?trip=experience45',hash:''}, URLSearchParams, JSON,
    sessionStorage:storage(session,'session'), localStorage:storage(local,'local'),
    window:{gtag(...args) { analytics.push(args); }, addEventListener() {}},
  };
  vm.createContext(context);
  for (const source of ['redesign/brand-upgrade/client.js','redesign/brand-upgrade/traveler-needs.js']) vm.runInContext(read(source), context);
  function click(target) {
    const event = {button:0,defaultPrevented:false,stopped:false,target:{closest:selector => target.closest(selector)},preventDefault(){this.defaultPrevented=true;},stopPropagation(){this.stopped=true;}};
    target.handlers.get('click')?.(event);
    if (!event.stopped) for (const listener of documentEvents.get('click') ?? []) listener(event);
    return event;
  }
  return {care,ordinary,click,analytics,reads,writes,session,local};
}

test('real shared click handlers leave every Care entry untracked and travel drafts unchanged', () => {
  const publicPage = nodes(read('index.html'));
  const publicFooter = publicPage.find(node=>node.tag==='footer' && classes(node).includes('calm-global-footer'));
  const entries = [
    checkStandaloneModule(home('ko'), 'local-tour-care', 'ko'),
    checkStandaloneModule(renderServicesHub('ko'), 'service-care', 'ko'),
    ...publicPage.filter(node=>node.tag==='a' && node.ancestors.includes(publicFooter) && node.attrs.href?.startsWith('/care/')),
  ];
  for (const entry of entries) {
    const runtime = clickRuntime(entry.attrs), sessionBefore = JSON.stringify([...runtime.session]), localBefore = JSON.stringify([...runtime.local]);
    const event = runtime.click(runtime.care);
    assert.equal(event.defaultPrevented, false, 'the normal Care URL navigation remains available');
    assert.equal(runtime.analytics.length, 0, 'no tourism analytics event is emitted');
    assert.equal(runtime.reads.length, 0);
    assert.equal(runtime.writes.length, 0);
    assert.equal(JSON.stringify([...runtime.session]), sessionBefore);
    assert.equal(JSON.stringify([...runtime.local]), localBefore);
    // A positive control confirms that both real controllers are active.
    runtime.click(runtime.ordinary);
    assert.equal(runtime.writes.length, 1, 'ordinary travel preferences still update the existing travel draft');
    assert.ok(runtime.analytics.length > 0, 'ordinary travel inquiries still reach the existing analytics observer');
  }
});

test('Care pages keep their own flow and remain outside the travel presentation layer', () => {
  for (const name of ['care/index.html','care/zh/index.html']) {
    const source = read(name);
    assert.equal(enhanceJourneyNavigation(source, name, name.includes('/zh/') ? 'zh' : 'ko'), source);
    assert.doesNotMatch(source, /data-journey-navigation|data-selection-slot|data-ltc-selections/);
  }
});
