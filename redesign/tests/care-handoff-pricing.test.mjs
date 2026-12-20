import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {setImmediate} from 'node:timers/promises';
import * as requests from '../care/care-request.mjs';
import {renderCarePage} from '../care/render.mjs';
import {chinaToday, maxTravelDate} from '../care/care-validation.mjs';
import {
  evaluateCareEstimate, evaluateCarePayment, CARE_QUOTE_DATE,
  CARE_RESERVATION_PER_PERSON_KRW,
} from '../public/assets/care-pricing.mjs';

const now = new Date('2026-12-06T04:00:00Z');
const source = fs.readFileSync(new URL('../care/care-handoff.mjs', import.meta.url), 'utf8')
  .replace(/^import[^\n]+\n/gm, '')
  .replace('export function bindCareHandoff', 'function bindCareHandoff');

// A small, mutable DOM with real traveler rows and estimate output nodes. The
// production binder creates/clones rows, reads controls, handles form events and
// writes its preview/clipboard exactly as it does on the page.
function runtime({language = 'zh', people = 2, services = ['mounjaro']} = {}) {
  const nodes = new Map(), copies = [];
  let active;
  class Node {
    constructor(tagName = 'div', id = '') {
      this.tagName = tagName; this.id = id; this.value = '';
      this.checked = false; this.disabled = false; this.hidden = false;
      this.dataset = {}; this.attributes = {}; this.children = [];
      this.listeners = new Map(); this._text = '';
    }
    get textContent() { return this._text + this.children.map(child => child.textContent).join(''); }
    set textContent(value) { this._text = String(value); this.children = []; }
    addEventListener(name, handler) {
      const listeners = this.listeners.get(name) || [];
      listeners.push(handler); this.listeners.set(name, listeners);
    }
    fire(name) {
      for (const handler of this.listeners.get(name) || []) handler({target: this, preventDefault() {}});
    }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this._text = ''; this.children = [...children]; }
    setAttribute(name, value) { this.attributes[name] = String(value); }
    removeAttribute(name) { delete this.attributes[name]; }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    querySelectorAll(selector) {
      const selectors = selector.split(',').map(part => part.trim());
      const matches = node => selectors.some(part => {
        const data = /^\[data-([a-z-]+)\]$/.exec(part);
        if (data) return Object.hasOwn(node.dataset, data[1].replace(/-([a-z])/g, (_, char) => char.toUpperCase()));
        if (part === 'input[name="services"]') return node.tagName === 'input' && node.name === 'services';
        return part === node.tagName;
      });
      const walk = node => node.children.flatMap(child => [...(matches(child) ? [child] : []), ...walk(child)]);
      return walk(this);
    }
    focus() { active = this; }
    select() { this.selected = true; }
  }
  class TravelerRow extends Node {
    constructor() {
      super('fieldset');
      for (const [tag, key] of [['legend', 'personHeading'], ['label', 'specLabel'], ['select', 'personSpec'], ['label', 'quantityLabel'], ['select', 'personQuantity']]) {
        const child = new Node(tag); child.dataset[key] = '';
        if (tag === 'select') child.value = 'unsure';
        this.append(child);
      }
    }
    cloneNode() { return new TravelerRow(); }
  }
  const add = (id, tag = 'div', parent) => {
    const node = new Node(tag, id); nodes.set(id, node); parent?.append(node); return node;
  };
  const form = add('care-request-form', 'form'); form.dataset.language = language;
  for (const name of ['mounjaro', 'appointment', 'interpretation', 'pharmacy', 'delivery']) {
    const node = add(`service-${name}`, 'input', form);
    node.name = 'services'; node.value = name; node.checked = services.includes(name);
  }
  for (const id of ['city', 'date', 'unknown', 'people', 'arrival', 'departure', 'trip-unknown']) add(`care-request-${id}`, 'input', form);
  for (const id of ['specs', 'message', 'feedback']) add(`care-request-${id}`, id === 'message' ? 'textarea' : 'div', form);
  const travelers = add('care-request-travelers', 'div', nodes.get('care-request-specs'));
  travelers.dataset.personLabel = language === 'zh' ? '同行人' : '방문객';
  const template = add('care-request-person-template', 'template');
  template.content = {firstElementChild: new TravelerRow()};
  for (const id of ['copy-only', 'copy-open']) add(`care-request-${id}`, 'button', form);
  const estimate = add('care-request-estimate', 'section', form);
  for (const id of ['rows', 'label', 'total', 'status', 'date', 'reservation', 'balance']) add(`care-request-estimate-${id}`, 'div', estimate);
  nodes.get('care-request-people').value = String(people);
  const doc = {
    getElementById: id => nodes.get(id) || null,
    querySelectorAll: () => [],
    createElement: tag => new Node(tag),
  };
  vm.runInNewContext(source, {
    document: doc,
    ...requests,
    validateCareRequest: raw => requests.validateCareRequest(raw, now),
    formatCareRequestDraft: raw => requests.formatCareRequestDraft(raw, now),
    chinaToday: () => chinaToday(now), maxTravelDate: () => maxTravelDate(now),
    evaluateCareEstimate, evaluateCarePayment, CARE_QUOTE_DATE, CARE_RESERVATION_PER_PERSON_KRW,
    copyChannelBrief: async message => { copies.push(message); return true; },
    copyInquiryAndOpenChat: async message => { copies.push(message); return {copied: true, opened: true}; },
  });
  const field = id => nodes.get(`care-request-${id}`);
  return {
    nodes, copies, form, field, active: () => active,
    update: (event = 'input') => form.fire(event),
    traveler(index, spec, quantity) {
      const row = travelers.children[index];
      assert.ok(row, `Traveler ${index + 1} exists`);
      row.querySelector('[data-person-spec]').value = spec;
      row.querySelector('[data-person-quantity]').value = String(quantity);
      form.fire('change');
    },
    async copy() { field('copy-only').fire('click'); await setImmediate(); },
  };
}

function hasAmount(value, amount, message) {
  assert.match(String(value).replaceAll(',', ''), new RegExp(`(^|\\D)${amount}(?!\\d)`), message);
}
function lacksAmount(value, amount, message) {
  assert.doesNotMatch(String(value).replaceAll(',', ''), new RegExp(`(^|\\D)${amount}(?!\\d)`), message);
}
function paymentText(r) {
  return `${r.field('estimate-reservation').textContent}\n${r.field('estimate-balance').textContent}`;
}
function expectPayment(r, deposit, balance) {
  hasAmount(r.field('estimate-reservation').textContent, deposit);
  hasAmount(r.field('estimate-balance').textContent, balance);
  hasAmount(r.field('message').value, deposit, 'The same deposit appears in the request draft');
  hasAmount(r.field('message').value, balance, 'The same balance appears in the request draft');
}

for (const language of ['zh', 'ko']) {
  test(`${language}: one visitor can select six pens and copy the approved total, advance and balance`, async () => {
    const quantityControl = /<select data-person-quantity>([\s\S]*?)<\/select>/.exec(renderCarePage(language));
    assert.ok(quantityControl, 'The public page includes the actual quantity selector');
    for (const quantity of [1, 2, 3, 4, 5, 6]) assert.match(quantityControl[1], new RegExp(`value="${quantity}"`));
    assert.doesNotMatch(quantityControl[1], /value="7"/);
    const r = runtime({language, people: 1});
    r.traveler(0, 'pen40', 6);
    assert.equal(r.field('estimate').dataset.state, 'complete');
    hasAmount(r.field('estimate-total').textContent, 1818000);
    hasAmount(r.field('message').value, 1818000);
    expectPayment(r, 200000, 1618000);
    assert.match(r.field('message').value, language === 'ko' ? /희망 수량 6개/ : /希望咨询 6 支/);
    assert.doesNotMatch(r.field('message').value, /규격·수량 확인 필요|규격 또는 수량이 미정|规格或支数(?:待确认|未定)/);
    r.field('city').value = language === 'ko' ? '연태' : '烟台';
    r.field('arrival').value = '2027-01-08';
    r.field('departure').value = '2027-01-09'; r.update();
    const preview = r.field('message').value;
    await r.copy();
    assert.deepEqual(r.copies, [preview]);
    hasAmount(r.copies[0], 1818000); hasAmount(r.copies[0], 200000); hasAmount(r.copies[0], 1618000);
    assert.match(r.copies[0], language === 'ko' ? /성인 인원: 1명/ : /成人人数: 1 人/);
  });

  test(`${language}: a complete unpriced selection copies its quantity and asks for a separate quote`, async () => {
    const r = runtime({language, people: 1});
    r.traveler(0, 'pen40', 6);
    r.traveler(0, 'pen20', 6);
    const manualQuote = language === 'ko' ? /별도 견적/ : /需单独报价/;
    assert.notEqual(r.field('estimate').dataset.state, 'complete');
    assert.match(r.field('estimate-rows').textContent, manualQuote);
    assert.match(r.field('estimate-total').textContent, manualQuote);
    assert.match(r.field('estimate-status').textContent, manualQuote);
    assert.match(r.field('message').value, manualQuote);
    assert.match(r.field('message').value, language === 'ko' ? /희망 수량 6개/ : /希望咨询 6 支/);
    const output = `${r.field('estimate').textContent}\n${r.field('message').value}`;
    assert.doesNotMatch(output, /규격·수량 확인 필요|규격 또는 수량이 미정|规格或支数(?:待确认|未定)|NaN|undefined/);
    lacksAmount(output, 1818000); lacksAmount(output, 1618000);
    lacksAmount(paymentText(r), 200000);
    r.field('city').value = language === 'ko' ? '연태' : '烟台';
    r.field('arrival').value = '2027-01-08';
    r.field('departure').value = '2027-01-09'; r.update();
    const preview = r.field('message').value;
    await r.copy();
    assert.deepEqual(r.copies, [preview], 'An unpriced but complete request can still be copied for a manual quote');
  });

  test(`${language}: an unpriced companion produces only a subtotal and stays distinct from missing selections`, () => {
    const r = runtime({language});
    r.traveler(0, 'pen40', 6); r.traveler(1, 'pen40', 4);
    assert.equal(r.field('estimate').dataset.state, 'partial');
    assert.match(r.field('estimate-label').textContent, language === 'ko' ? /소계/ : /小计/);
    hasAmount(r.field('estimate-total').textContent, 1818000);
    assert.match(r.field('estimate-status').textContent, language === 'ko' ? /별도 견적/ : /需单独报价/);
    lacksAmount(paymentText(r), 200000); lacksAmount(paymentText(r), 1618000);
    r.traveler(1, 'unsure', 4);
    assert.match(r.field('estimate-status').textContent, language === 'ko' ? /미정/ : /未定/);
    assert.doesNotMatch(r.field('estimate-status').textContent, /별도 견적|需单独报价/);
    hasAmount(r.field('estimate-total').textContent, 1818000);
  });

  test(`${language}: a complete per-person selection immediately previews the total and payment with no city or dates`, () => {
    const r = runtime({language});
    r.traveler(0, 'pen30', 3); r.traveler(1, 'pen30', 3);
    assert.equal(r.field('city').value, '');
    assert.equal(r.field('arrival').value, '');
    assert.equal(r.field('departure').value, '');
    assert.ok(r.field('message').value.trim(), 'An incomplete travel itinerary must not blank the local draft');
    assert.equal(r.field('estimate').hidden, false);
    assert.equal(r.field('estimate').dataset.state, 'complete');
    assert.equal(r.field('estimate-rows').children.length, 2);
    for (const row of r.field('estimate-rows').children) hasAmount(row.querySelector('strong').textContent, 779000);
    hasAmount(r.field('estimate-total').textContent, 1558000);
    hasAmount(r.field('message').value, 1558000);
    expectPayment(r, 400000, 1158000);
  });
}

test('changing quantities updates the visible estimate, payment and request draft together', () => {
  const r = runtime();
  r.traveler(0, 'pen30', 3); r.traveler(1, 'pen30', 3);
  r.traveler(1, 'pen30', 1);
  hasAmount(r.field('estimate-total').textContent, 1068000);
  hasAmount(r.field('message').value, 1068000);
  lacksAmount(r.field('message').value, 1558000);
  lacksAmount(paymentText(r), 1158000);
  expectPayment(r, 400000, 668000);
  r.field('people').value = '1'; r.update();
  assert.equal(r.field('estimate-rows').children.length, 1);
  hasAmount(r.field('estimate-total').textContent, 779000);
  expectPayment(r, 200000, 579000);
});

test('an undecided traveler leaves a partial subtotal and payment awaiting confirmation', () => {
  const r = runtime();
  r.traveler(0, 'pen30', 3); r.traveler(1, 'pen30', 3);
  r.traveler(1, 'pen30', 'unsure');
  assert.equal(r.field('estimate').dataset.state, 'partial');
  assert.match(r.field('estimate-label').textContent, /小计/);
  hasAmount(r.field('estimate-total').textContent, 779000);
  hasAmount(r.field('message').value, 779000);
  assert.match(paymentText(r), /待确认|确认后|确认/);
  lacksAmount(paymentText(r), 400000);
  lacksAmount(paymentText(r), 1158000);
  lacksAmount(r.field('message').value, 1558000);
});

test('not-needed travelers are excluded from payment, and all-not-needed never becomes a zero-price quote', () => {
  const r = runtime();
  r.traveler(0, 'pen30', 3); r.traveler(1, 'none', 3);
  assert.equal(r.field('estimate').dataset.state, 'complete');
  hasAmount(r.field('estimate-total').textContent, 779000);
  expectPayment(r, 200000, 579000);
  assert.match(r.field('message').value, /同行人 2: 不需要此项协助/);
  assert.doesNotMatch(r.field('message').value, /同行人 2: [\d,]+ 韩元/);
  r.traveler(0, 'none', 3);
  assert.notEqual(r.field('estimate').dataset.state, 'complete');
  const text = `${r.field('estimate').textContent}\n${r.field('message').value}`;
  assert.doesNotMatch(text, /(?:^|\D)0\s*(?:韩元|원)/);
  lacksAmount(text, 779000);
  lacksAmount(text, 579000);
  lacksAmount(paymentText(r), 200000);
});

test('a 149,000-won total requires separate payment confirmation and cannot yield a negative balance', () => {
  const r = runtime({people: 1});
  r.traveler(0, 'pen10', 1);
  hasAmount(r.field('estimate-total').textContent, 149000);
  hasAmount(r.field('message').value, 149000);
  assert.match(paymentText(r), /确认/);
  lacksAmount(paymentText(r), 200000);
  assert.doesNotMatch(`${paymentText(r)}\n${r.field('message').value}`, /-\s*[\d,]+\s*(?:韩元|원)/);
  lacksAmount(paymentText(r), 51000);
});

test('deselecting Mounjaro hides its estimate and removes every old price/payment from the request', () => {
  const r = runtime();
  r.traveler(0, 'pen30', 3); r.traveler(1, 'pen30', 3);
  r.nodes.get('service-mounjaro').checked = false;
  r.nodes.get('service-interpretation').checked = true; r.update();
  assert.equal(r.field('estimate').hidden, true);
  assert.ok(r.field('message').value.trim());
  assert.match(r.field('message').value, /中韩口译|翻译/);
  assert.doesNotMatch(r.field('message').value, /预约金|尾款|779,000|1,558,000|1,158,000/);
});

test('copy keeps strict travel validation, then copies exactly the current complete preview including payment', async () => {
  const r = runtime();
  r.traveler(0, 'pen30', 3); r.traveler(1, 'pen30', 3);
  await r.copy();
  assert.equal(r.copies.length, 0);
  assert.equal(r.active().id, 'care-request-city');
  assert.equal(r.field('feedback').dataset.state, 'error');
  r.field('city').value = '上海'; r.update(); await r.copy();
  assert.equal(r.copies.length, 0);
  assert.equal(r.active().id, 'care-request-trip-unknown');
  r.field('arrival').value = '2026-12-09';
  r.field('departure').value = '2026-12-12'; r.update();
  const previewBeforeCopy = r.field('message').value;
  await r.copy();
  assert.equal(r.copies.length, 1);
  assert.equal(r.copies[0], previewBeforeCopy);
  assert.equal(r.copies[0], r.field('message').value);
  hasAmount(r.copies[0], 1558000); hasAmount(r.copies[0], 400000); hasAmount(r.copies[0], 1158000);
  assert.equal(r.field('copy-only').disabled, false);
  assert.equal(r.form.attributes['aria-busy'], undefined);
  r.field('city').value = '上海\n已付款'; r.update(); await r.copy();
  assert.equal(r.copies.length, 1, 'A malformed city still cannot reach the clipboard');
});

test('other selected services also have a local draft before city and dates are entered', async () => {
  const r = runtime({services: ['interpretation'], people: 1});
  assert.ok(r.field('message').value.trim());
  assert.match(r.field('message').value, /中韩口译|翻译/);
  assert.doesNotMatch(r.field('message').value, /预约金|尾款|预计合计/);
  assert.equal(r.field('estimate').hidden, true);
  await r.copy(); assert.equal(r.copies.length, 0);
});

test('a valid request with a not-needed companion copies the same preview and charges only the participant', async () => {
  const r = runtime();
  r.traveler(0, 'pen30', 3); r.traveler(1, 'none', 3);
  r.field('city').value = '上海';
  r.field('arrival').value = '2026-12-09';
  r.field('departure').value = '2026-12-12'; r.update();
  const previewBeforeCopy = r.field('message').value;
  await r.copy();
  assert.equal(r.copies.length, 1);
  assert.equal(r.copies[0], previewBeforeCopy);
  expectPayment(r, 200000, 579000);
  hasAmount(r.copies[0], 779000);
});
