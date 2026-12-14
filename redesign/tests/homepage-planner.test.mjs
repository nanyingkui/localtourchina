import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {renderHomepagePlanner} from '../brand-upgrade/homepage-planner.mjs';
import {DURATION_IDS, TIER_IDS, getPlan} from '../brand-upgrade/product-range-data.mjs';
import {inquiryHref} from '../brand-upgrade/product-range.mjs';

const runtime = fs.readFileSync(new URL('../brand-upgrade/homepage-planner.js', import.meta.url), 'utf8');
const decode = value => value.replace(/&(?:amp|lt|gt|quot|#39);/g, entity => ({
  '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'",
})[entity]);
const payload = html => JSON.parse(html.match(/<script type="application\/json" data-home-planner-data>([\s\S]*?)<\/script>/)[1]);

// Model DOM primitives and native radio grouping only. The real SSR markup is
// parsed below; all plan selection, rendering and links come from shipped code.
class Node {
  constructor(tagName = '') {
    this.tagName = tagName.toLowerCase();
    this.attributes = {};
    this.dataset = {};
    this.children = [];
    this.listeners = {};
    this.checked = false;
    this.disabled = false;
    this.parent = null;
    this.text = '';
    const classes = new Set();
    this.classList = {
      add: (...values) => values.forEach(value => classes.add(value)),
      remove: (...values) => values.forEach(value => classes.delete(value)),
      contains: value => classes.has(value),
      values: () => [...classes],
    };
  }
  setAttribute(name, value) {
    this.attributes[name] = String(value);
    if (name.startsWith('data-')) this.dataset[name.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] = String(value);
    if (name === 'class') this.className = value;
    if (name === 'checked') this.checked = true;
    if (name === 'disabled') this.disabled = true;
  }
  getAttribute(name) { return this.attributes[name] ?? null; }
  set className(value) {
    this.classList.remove(...this.classList.values());
    this.classList.add(...String(value).split(/\s+/).filter(Boolean));
    this.attributes.class = String(value);
  }
  get className() { return this.classList.values().join(' '); }
  get value() { return this.attributes.value ?? ''; }
  set value(value) { this.attributes.value = String(value); }
  get textContent() { return this.text + this.children.map(child => child.textContent).join(''); }
  set textContent(value) { this.text = String(value); this.children = []; }
  set innerHTML(_value) { throw Error('Planner must use text nodes, not innerHTML'); }
  append(...children) {
    children.forEach(child => { child.parent = this; this.children.push(child); });
  }
  replaceChildren(...children) { this.children = []; this.text = ''; this.append(...children); }
  addEventListener(type, handler) { (this.listeners[type] ??= []).push(handler); }
  dispatchEvent(event) {
    event.target ??= this;
    for (const handler of this.listeners[event.type] || []) handler(event);
    if (event.bubbles && this.parent) this.parent.dispatchEvent(event);
  }
  matches(selectors) {
    return selectors.split(',').some(raw => {
      const selector = raw.trim();
      const checked = selector.endsWith(':checked');
      const match = selector.replace(/:checked$/, '').match(/^([a-z]+)?(?:\[([\w-]+)(?:="([^"]*)")?\])?$/);
      if (!match) throw Error('Unsupported test selector: ' + selector);
      return (!match[1] || this.tagName === match[1])
        && (!match[2] || Object.hasOwn(this.attributes, match[2]))
        && (match[3] === undefined || this.attributes[match[2]] === match[3])
        && (!checked || this.checked);
    });
  }
  querySelectorAll(selector) {
    return this.children.flatMap(child => [...(child.matches(selector) ? [child] : []), ...child.querySelectorAll(selector)]);
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
}

function parse(html) {
  const document = new Node('document');
  const stack = [document];
  const voidTags = new Set(['input', 'br', 'hr', 'img', 'meta', 'link']);
  for (const token of html.match(/<!--[\s\S]*?-->|<\/?[A-Za-z][^>]*>|[^<]+/g) || []) {
    if (token.startsWith('<!--')) continue;
    if (token.startsWith('</')) { stack.pop(); continue; }
    if (token.startsWith('<')) {
      const [, tag, rawAttributes] = token.match(/^<([a-z][\w-]*)([\s\S]*?)>$/i);
      const node = new Node(tag);
      for (const [, name, double, single, bare] of rawAttributes.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
        node.setAttribute(name, decode(double ?? single ?? bare ?? ''));
      }
      stack.at(-1).append(node);
      if (!voidTags.has(tag)) stack.push(node);
    } else {
      const node = new Node();
      node.textContent = stack.at(-1).tagName === 'script' ? token : decode(token);
      stack.at(-1).append(node);
    }
  }
  return document;
}

function controller({lang = 'ko', reducedMotion = false, readyState = 'complete'} = {}) {
  const html = renderHomepagePlanner(lang) + '<a data-private-service-link href="/trips.html#private-tour-service">Service details</a>';
  const document = parse(html);
  const root = document.querySelector('[data-home-planner]');
  const timers = new Map();
  const effects = [];
  let nextTimer = 1;
  const prohibited = name => (..._args) => { effects.push(name); throw Error('Unexpected side effect: ' + name); };
  const storage = {getItem: prohibited('storage.getItem'), setItem: prohibited('storage.setItem'), removeItem: prohibited('storage.removeItem')};
  document.readyState = readyState;
  document.createElement = tag => new Node(tag);
  const sandbox = {
    document,
    window: {matchMedia(query) { assert.equal(query, '(prefers-reduced-motion: reduce)'); return {matches: reducedMotion}; }},
    localStorage: storage, sessionStorage: storage,
    fetch: prohibited('fetch'), XMLHttpRequest: prohibited('XMLHttpRequest'),
    history: {pushState: prohibited('history.pushState'), replaceState: prohibited('history.replaceState')},
    navigator: {sendBeacon: prohibited('sendBeacon')},
    setTimeout(callback) { const id = nextTimer++; timers.set(id, callback); return id; },
    clearTimeout(id) { timers.delete(id); },
  };
  Object.defineProperty(sandbox, 'location', {get: prohibited('location.read'), set: prohibited('location.write')});
  Object.defineProperties(sandbox.window, {
    localStorage: {get: () => storage}, sessionStorage: {get: () => storage},
    location: {get: prohibited('window.location.read'), set: prohibited('window.location.write')},
  });
  sandbox.window.fetch = sandbox.fetch;
  const context = vm.createContext(sandbox);
  vm.runInContext(runtime, context);
  const field = name => root.querySelector(`[data-home-planner-${name}]`);
  const select = (kind, value) => {
    const choices = root.querySelectorAll(`[data-home-planner-${kind}]`);
    const radio = choices.find(node => node.value === String(value));
    assert.ok(radio, `SSR has ${kind} option ${value}`);
    for (const choice of choices) choice.checked = choice === radio;
    radio.dispatchEvent({type: 'change', bubbles: true});
  };
  return {html, root, document, context, effects, timers, field, select,
    ready: () => document.dispatchEvent({type: 'DOMContentLoaded'}),
    flushTimers() { for (const callback of timers.values()) callback(); timers.clear(); },
  };
}

for (const lang of ['ko', 'zh', 'en']) {
  test(`${lang} homepage payload preserves all nine source plans and language-specific handoff links`, () => {
    const html = renderHomepagePlanner(lang);
    const data = payload(html);
    assert.equal(data.lang, lang);
    assert.equal(Object.keys(data.plans).length, 9);
    for (const nights of DURATION_IDS) for (const tier of TIER_IDS) {
      const source = getPlan(lang, nights, tier);
      const plan = data.plans[`${nights}-${tier}`];
      assert.equal(plan.name, `${source.durationLabel} · ${source.tierLabel}`);
      assert.equal(plan.summary, source.summary);
      assert.equal(plan.flightBasis, source.flightBasis);
      assert.deepEqual(plan.itinerary.map(({day, title, description}) => ({day, title, description})), source.itinerary);
      assert.deepEqual(plan.upgrades, source.upgrades.filter(item => ['vehicle', 'meals'].includes(item.key)).map(({key, label, title}) => ({key, label, title})));
      assert.equal(plan.inquiryHref, inquiryHref(lang, nights, tier));
      const detail = new URL(plan.detailHref, 'https://localtourchina.com');
      assert.equal(detail.pathname, `${lang === 'ko' ? '/' : `/${lang}/`}trips.html`);
      assert.equal(detail.searchParams.get('duration'), String(nights));
      assert.equal(detail.searchParams.get('tier'), tier);
      assert.equal(detail.hash, '#selected-plan');
      for (const privateKey of ['price', 'cost', 'profit', 'customer', 'email', 'phone', 'passport', 'payment']) assert.equal(Object.hasOwn(plan, privateKey), false);
    }
  });

  test(`${lang} server-rendered default is accessible without script and keeps actions before the timeline`, () => {
    const document = parse(renderHomepagePlanner(lang));
    const root = document.querySelector('[data-home-planner]');
    assert.equal(root.querySelectorAll('fieldset').length, 2);
    assert.equal(root.querySelectorAll('legend').length, 2);
    assert.equal(root.querySelectorAll('input').length, 6);
    assert.equal(root.querySelector('[data-home-planner-nights]:checked').value, '4');
    assert.equal(root.querySelector('[data-home-planner-tier]:checked').value, 'select');
    assert.equal(root.querySelector('[data-home-planner-days]').querySelectorAll('li').length, 5);
    assert.equal(root.querySelector('[data-home-planner-days]').querySelectorAll('details').length, 5);
    assert.ok(root.querySelector('[data-hotel-inquiry]').getAttribute('href').includes('hotel=preferred'));
    assert.ok(root.querySelector('[data-scenery-inquiry]').getAttribute('href').includes('planNights=5'));
    assert.equal(root.querySelectorAll('[open]').length, 0);
    for (const input of root.querySelectorAll('input')) assert.equal(input.parent.tagName, 'label');
    assert.equal(root.querySelector('[data-home-planner-inquiry]').getAttribute('href'), inquiryHref(lang, 4, 'select'));
    assert.equal(root.querySelector('[data-home-planner-status]').getAttribute('aria-live'), 'polite');
    assert.equal(root.querySelectorAll('[role="tab"]').length, 0);
    assert.ok(root.querySelector('noscript').textContent.trim());
    const html = renderHomepagePlanner(lang);
    assert.ok(html.indexOf('data-home-planner-detail') < html.indexOf('data-home-planner-days'));
  });

  test(`${lang} native radio changes update daily titles, both actions and the live status for all nine choices`, () => {
    const c = controller({lang});
    assert.equal(c.root.dataset.homePlannerReady, 'true');
    assert.ok(c.root.querySelectorAll('fieldset').every(fieldset => !fieldset.disabled));
    assert.equal(c.field('status').textContent, '', 'initial rendering is not announced as a user change');
    for (const nights of DURATION_IDS) for (const tier of TIER_IDS) {
      c.select('nights', nights);
      c.select('tier', tier);
      const plan = getPlan(lang, nights, tier);
      const timeline = c.field('days');
      const rows = timeline.querySelectorAll('li');
      assert.equal(rows.length, nights + 1);
      assert.deepEqual(rows.map(row => row.querySelectorAll('span')[1].textContent), plan.itinerary.map(day => day.title));
      for (const option of TIER_IDS) {
        const cardPrice = c.root.querySelector(`[data-tier-price="${option}"]`).textContent;
        assert.equal(cardPrice, getPlan(lang, nights, option).display.short);
      }
      assert.equal(c.field('description').textContent, plan.summary);
      assert.equal(c.field('flight').textContent, plan.flightBasis);
      assert.equal(c.field('name').textContent, `${plan.durationLabel} · ${plan.tierLabel}`);
      assert.ok(c.field('status').textContent.endsWith(`${plan.durationLabel} · ${plan.tierLabel}`));
      assert.equal(c.field('inquiry').getAttribute('href'), inquiryHref(lang, nights, tier));
      const detail = new URL(c.field('detail').getAttribute('href'), 'https://localtourchina.com');
      assert.equal(detail.pathname, `${lang === 'ko' ? '/' : `/${lang}/`}trips.html`);
      assert.equal(detail.searchParams.get('duration'), String(nights));
      assert.equal(detail.searchParams.get('tier'), tier);
      assert.equal(detail.hash, '#selected-plan');
      assert.equal(timeline.querySelectorAll('details').length, plan.itinerary.filter(day => day.description).length, 'only real descriptions create an expandable day');
      const service = new URL(c.document.querySelector('[data-private-service-link]').getAttribute('href'), 'https://localtourchina.com');
      assert.equal(service.pathname, detail.pathname);
      assert.equal(service.search, detail.search);
      assert.equal(service.hash, '#private-tour-service');
      assert.equal(timeline.querySelectorAll('[open]').length, 0);
      assert.equal(c.root.dataset.selectedNights, String(nights));
      assert.equal(c.root.dataset.selectedTier, tier);
    }
    assert.deepEqual(c.effects, [], 'selection has no storage, network or URL side effects');
  });
}

test('invalid radio values and unrelated changes cannot alter the current plan or links', () => {
  const c = controller();
  c.select('nights', 5);
  c.select('tier', 'premium');
  const snapshot = () => JSON.stringify({
    days: c.field('days').textContent, summary: c.field('description').textContent,
    detail: c.field('detail').getAttribute('href'), inquiry: c.field('inquiry').getAttribute('href'),
    status: c.field('status').textContent, nights: c.root.dataset.selectedNights, tier: c.root.dataset.selectedTier,
  });
  const before = snapshot();
  for (const [kind, invalid] of [['nights', '99'], ['tier', '<script>']]) {
    const radio = c.root.querySelector(`[data-home-planner-${kind}]:checked`);
    const previous = radio.value;
    radio.value = invalid;
    radio.dispatchEvent({type: 'change', bubbles: true});
    assert.equal(snapshot(), before);
    radio.value = previous;
  }
  const unrelated = new Node('input');
  c.root.append(unrelated);
  unrelated.dispatchEvent({type: 'change', bubbles: true});
  assert.equal(snapshot(), before);
  assert.deepEqual(c.effects, []);
});

test('reduced motion updates content without the animation hook or timer', () => {
  const reduced = controller({reducedMotion: true});
  reduced.select('nights', 3);
  assert.equal(reduced.field('days').querySelectorAll('li').length, 4);
  assert.equal(reduced.root.classList.contains('wl-planner-updated'), false);
  assert.equal(reduced.timers.size, 0);
  const animated = controller();
  animated.select('nights', 5);
  assert.equal(animated.root.classList.contains('wl-planner-updated'), true);
  assert.equal(animated.timers.size, 1);
  animated.flushTimers();
  assert.equal(animated.root.classList.contains('wl-planner-updated'), false);
  assert.equal(animated.field('days').querySelectorAll('li').length, 6, 'animation completion does not hide content');
});

test('loading documents keep usable defaults, enable on DOM ready, and do not register duplicate handlers', () => {
  const c = controller({readyState: 'loading'});
  assert.ok(c.root.querySelectorAll('fieldset').every(fieldset => fieldset.disabled));
  assert.equal(c.field('days').querySelectorAll('li').length, 5);
  assert.equal(c.field('inquiry').getAttribute('href'), inquiryHref('ko', 4, 'select'));
  c.ready();
  assert.ok(c.root.querySelectorAll('fieldset').every(fieldset => !fieldset.disabled));
  c.document.readyState = 'complete';
  vm.runInContext(runtime, c.context);
  assert.equal(c.root.listeners.change.length, 1);
  c.select('tier', 'classic');
  assert.equal(c.root.dataset.selectedTier, 'classic');
  assert.deepEqual(c.effects, []);
});

test('unknown language normalizes before rendering labels and links', () => {
  assert.equal(renderHomepagePlanner('unknown'), renderHomepagePlanner('ko'));
  assert.equal(renderHomepagePlanner('<script>'), renderHomepagePlanner('ko'));
});
