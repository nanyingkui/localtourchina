import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {CARE_QUOTE_DATE, CARE_QUOTE_KAKAO_URL, evaluateCareQuote, buildCareQuote, bindAdminCareQuote} from '../public/assets/admin-care-quote.mjs';

test('approved twelve per-person totals match the handoff without combining different people into a discount tier', () => {
  const expected = {10: [149000, 269000, 349000], 20: [249000, 459000, 639000], 30: [289000, 549000, 779000], 40: [339000, 639000, 909000]};
  for (const [totalMg, prices] of Object.entries(expected)) {
    for (let quantity = 1; quantity <= 3; quantity++) {
      const quote = evaluateCareQuote([{totalMg, quantity}]);
      assert.equal(quote.totalKRW, prices[quantity - 1]);
      assert.equal(quote.rows[0].perDoseMg, Number(totalMg) / 4);
    }
  }
  assert.equal(evaluateCareQuote(Array.from({length: 3}, () => ({totalMg: 40, quantity: 1}))).totalKRW, 1017000);
  assert.equal(evaluateCareQuote([{totalMg: 40, quantity: 3}]).totalKRW, 909000);
  assert.equal(evaluateCareQuote([{totalMg: 10, quantity: 2}, {totalMg: 30, quantity: 3}]).totalKRW, 1048000);
});

test('unknown or unsupported specifications and quantities never produce a complete or invented total', () => {
  for (const pending of [{totalMg: '', quantity: ''}, {totalMg: 20, quantity: ''}, {totalMg: '', quantity: 2}, {totalMg: 15, quantity: 1}, {totalMg: 40, quantity: 4}, {totalMg: 40, quantity: 1.5}]) {
    const quote = evaluateCareQuote([{totalMg: 40, quantity: 1}, pending]);
    assert.equal(quote.totalKRW, null);assert.equal(quote.subtotalKRW, 339000);
    assert.equal(quote.pendingCount, 1);assert.equal(quote.pricedCount, 1);assert.equal(quote.rows[1].amountKRW, null);
    const ko = buildCareQuote([{totalMg: 40, quantity: 1}, pending], 'ko');
    const zh = buildCareQuote([{totalMg: 40, quantity: 1}, pending], 'zh');
    assert.match(ko, /참고 소계：339,000원/);assert.doesNotMatch(ko, /^참고 합계：/m);
    assert.match(zh, /参考小计：339,000 韩元/);assert.doesNotMatch(zh, /^参考合计：/m);
  }
  const empty = buildCareQuote([{totalMg: '', quantity: ''}], 'zh');
  assert.doesNotMatch(empty, /0 韩元/);assert.match(empty, /暂不提供完整合计/);
  assert.throws(() => evaluateCareQuote([]), RangeError);
  assert.throws(() => evaluateCareQuote(Array.from({length: 21}, () => ({}))), RangeError);
});

test('both customer drafts identify the packaging basis, combined fee scope and pending final conditions', () => {
  const people = [{totalMg: 10, quantity: 1}, {totalMg: 40, quantity: 3}];
  const ko = buildCareQuote(people, 'ko'), zh = buildCareQuote(people, 'zh');
  assert.match(ko, /2026-12-20/);assert.equal(CARE_QUOTE_DATE, '2026-12-20');
  assert.match(ko, /총함량 10 mg \(표시 용량 1회 2\.5 mg × 4회\)/);
  assert.match(zh, /每支总量 40 mg（标示每次 10 mg × 4 次）/);
  assert.match(ko, /참고 합계：1,058,000원/);assert.match(zh, /参考合计：1,058,000 韩元/);
  assert.match(zh, /药费＋服务居间费＋翻译费/);assert.match(ko, /약품 비용 \+ 조율·중개 서비스 비용 \+ 통번역 비용/);
  assert.match(zh, /诊疗、检查及配送、包装/);assert.match(zh, /收款主体、交付条件、有效期/);
  assert.match(ko, /주문 확인서 또는 입금 확인서가 아닙니다/);
  assert.doesNotMatch(ko + zh, /60000|60,000|205 KRW|利润|进货|原价|供货价|https:|LTC-\d/);
});

test('the shared staff quote preserves the approved six-pen total and distinguishes manual prices from missing choices', () => {
  for (const quantity of [6, '6']) {
    const quote = evaluateCareQuote([{totalMg: 40, quantity}]);
    assert.equal(quote.totalKRW, 1818000);
    assert.equal(quote.rows[0].quantity, 6);
    assert.equal(quote.rows[0].perDoseMg, 10);
    assert.equal(quote.rows[0].amountKRW, 1818000);
    assert.equal(quote.pendingCount, 0);
    assert.equal(quote.pricedCount, 1);
  }
  for (const language of ['ko', 'zh']) {
    const priced = buildCareQuote([{totalMg: 40, quantity: 6}], language);
    assert.match(priced, /1,818,000/);
    assert.match(priced, language === 'ko' ? /6개/ : /6 支/);
    const unpriced = buildCareQuote([{totalMg: 20, quantity: 6}], language);
    assert.match(unpriced, language === 'ko' ? /별도 견적/ : /需单独报价/);
    assert.match(unpriced, language === 'ko' ? /6개/ : /6 支/);
    assert.doesNotMatch(unpriced, /규격 또는 수량 확인|规格或支数待确认|1,818,000/);
  }
});

function fixture({writeClipboard = async () => {}, timeoutMs = 5000} = {}) {
  const doc = {activeElement: null};
  class Node {
    constructor(tag) {this.tagName = tag;this.children = [];this.listeners = new Map();this.attributes = {};this.ownerDocument = doc;this.hidden = false;this.disabled = false;this.value = '';this._text = '';}
    set textContent(value) {this._text = value;this.children = [];}
    get textContent() {return this._text + this.children.map(child => child.textContent).join('');}
    append(...nodes) {for (const node of nodes) {node.parentNode = this;this.children.push(node);}}
    prepend(node) {node.parentNode = this;this.children.unshift(node);}
    replaceChildren(...nodes) {for (const child of this.children) child.parentNode = null;this.children = [];this._text = '';this.append(...nodes);}
    remove() {if (this.parentNode) {this.parentNode.children = this.parentNode.children.filter(child => child !== this);this.parentNode = null;}}
    setAttribute(key, value) {this.attributes[key] = value;}
    addEventListener(type, listener) {const listeners = this.listeners.get(type) || [];listeners.push(listener);this.listeners.set(type, listeners);}
    async fire(type) {for (const listener of this.listeners.get(type) || []) await listener({target: this});}
    focus() {doc.activeElement = this;}
    select() {this.selected = true;}
  }
  doc.createElement = tag => new Node(tag);
  const host = new Node('section'), copied = [];
  const api = bindAdminCareQuote({host, writeClipboard: async text => {copied.push(text);await writeClipboard(text);}, timeoutMs});
  const find = (node, predicate) => predicate(node) ? node : node.children.map(child => find(child, predicate)).find(Boolean);
  const node = id => find(host, item => item.id === id);
  const change = async (id, value) => {const control = node(id);assert.ok(control, id);control.value = String(value);await control.fire('change');};
  return {host, doc, api, copied, node, find, change};
}

test('the stand-alone owner tool prices each person, copies the complete chosen-language draft only on click, and keeps channel navigation separate', async () => {
  const f = fixture();
  try {
    assert.equal(f.copied.length, 0);assert.equal(f.node('admin-care-quote').open, undefined);
    await f.change('admin-care-quote-count', 3);
    for (let i = 0; i < 3; i++) {await f.change(`admin-care-quote-spec-${i}`, 40);await f.change(`admin-care-quote-quantity-${i}`, 1);}
    assert.match(f.node('admin-care-quote-total').textContent, /1,017,000 韩元/);
    const preview = f.node('admin-care-quote-preview');assert.match(preview.value, /3번 방문자/);
    await f.node('admin-care-quote-copy').fire('click');assert.equal(f.copied[0], preview.value);
    assert.match(f.node('admin-care-quote-feedback').textContent, /尚未发送消息/);
    await f.change('admin-care-quote-language', 'zh');assert.equal(f.node('admin-care-quote-feedback').hidden, true);
    assert.match(preview.value, /第 3 位/);assert.match(preview.value, /参考合计：1,017,000 韩元/);
    const channel = f.find(f.host, item => item.tagName === 'a');
    assert.equal(channel.href, CARE_QUOTE_KAKAO_URL);assert.equal(channel.target, '_blank');assert.equal(channel.rel, 'noopener noreferrer');assert.equal(channel.referrerPolicy, 'no-referrer');
    assert.equal(new URL(channel.href).search, '');assert.equal(new URL(channel.href).hash, '');assert.equal(channel.listeners.size, 0);
    assert.equal(f.copied.length, 1, 'editing and opening the ordinary link do not copy or send anything');
  } finally {f.api.destroy();}
});

test('the existing staff selector offers six pens and removes the known price when its specification changes', async () => {
  const f = fixture();
  try {
    const quantity = f.node('admin-care-quote-quantity-0');
    assert.ok(quantity.children.some(option => String(option.value) === '6'));
    await f.change('admin-care-quote-spec-0', 40);
    await f.change('admin-care-quote-quantity-0', 6);
    assert.match(f.node('admin-care-quote-total').textContent, /1,818,000/);
    await f.node('admin-care-quote-copy').fire('click');
    assert.match(f.copied[0], /1,818,000/);
    await f.change('admin-care-quote-spec-0', 20);
    assert.match(f.node('admin-care-quote-total').textContent, /单独报价/);
    assert.match(f.node('admin-care-quote-preview').value, /별도 견적/);
    assert.doesNotMatch(f.node('admin-care-quote-preview').value, /1,818,000|규격 또는 수량 확인/);
    assert.equal(f.copied.length, 1, 'A changed selection is not copied automatically');
  } finally {f.api.destroy();}
});

test('denied or stalled clipboard access leaves a selectable complete manual-copy draft', async () => {
  for (const writeClipboard of [async () => {throw Error('denied');}, () => new Promise(() => {})]) {
    const f = fixture({writeClipboard, timeoutMs: 5});
    try {
      await f.change('admin-care-quote-spec-0', 20);await f.change('admin-care-quote-quantity-0', 2);
      await f.node('admin-care-quote-copy').fire('click');
      assert.match(f.node('admin-care-quote-feedback').textContent, /未能自动复制/);
      assert.equal(f.doc.activeElement, f.node('admin-care-quote-preview'));assert.equal(f.doc.activeElement.selected, true);
      assert.match(f.doc.activeElement.value, /459,000원/);assert.equal(f.node('admin-care-quote-copy').disabled, false);
    } finally {f.api.destroy();}
  }
});

test('changing a quote during pending clipboard permission never reports the edited draft as copied', async () => {
  let finish;const f = fixture({writeClipboard: () => new Promise(resolve => {finish = resolve;})});
  try {
    await f.change('admin-care-quote-spec-0', 10);await f.change('admin-care-quote-quantity-0', 1);
    const pending = f.node('admin-care-quote-copy').fire('click');await Promise.resolve();
    await f.change('admin-care-quote-quantity-0', 3);finish();await pending;
    assert.match(f.node('admin-care-quote-feedback').textContent, /配置已变更，请重新复制/);
    assert.match(f.copied[0], /149,000원/);assert.match(f.node('admin-care-quote-preview').value, /349,000원/);
  } finally {f.api.destroy();}
});

test('clear resets every person and language; logout destruction removes the draft and ignores late copy feedback', async () => {
  let finish;const f = fixture({writeClipboard: () => new Promise(resolve => {finish = resolve;})});
  await f.change('admin-care-quote-count', 2);await f.change('admin-care-quote-spec-1', 30);await f.change('admin-care-quote-quantity-1', 3);
  await f.change('admin-care-quote-language', 'zh');await f.node('admin-care-quote-clear').fire('click');
  assert.equal(f.node('admin-care-quote-count').value, '1');assert.equal(f.node('admin-care-quote-language').value, 'ko');
  await f.change('admin-care-quote-count', 2);assert.equal(f.node('admin-care-quote-spec-1').value, '');assert.equal(f.node('admin-care-quote-quantity-1').value, '');
  const preview = f.node('admin-care-quote-preview'), feedback = f.node('admin-care-quote-feedback');
  const pending = f.node('admin-care-quote-copy').fire('click');await Promise.resolve();
  f.api.destroy();assert.equal(f.host.children.length, 0);assert.equal(preview.value, '');assert.equal(feedback.textContent, '');
  finish();await pending;assert.equal(feedback.textContent, '');assert.equal(f.host.children.length, 0);
});

const adminSource = fs.readFileSync(new URL('../public/assets/admin.js', import.meta.url), 'utf8');
test('existing admin permission verification precedes mounting and rejects unauthorized initialization', async () => {
  const source = adminSource.slice(adminSource.indexOf('  async function start()'), adminSource.indexOf('  async function loadOrders()'));
  for (const allowed of [true, false]) {
    const calls = [], fields = {};
    const ctx = vm.createContext({clearMediaReview() {}, api: async () => {calls.push('permission');return allowed;}, careQuoteTool: null,
      bindAdminCareQuote: () => {calls.push('mount');return {destroy() {calls.push('destroy');}};}, q: id => fields[id] ??= {},
      signOut() {}, loginCard: {}, workspace: {}, loginStatus: {}, session: {}, loadOrders: async () => true,
      unifiedHub: {setView() {}}, mailPanel: {load() {}}, URLSearchParams, location: {search: ''}});
    vm.runInContext(source, ctx);assert.equal(await ctx.start(), allowed);
    assert.equal(calls[0], 'permission');assert.equal(calls.includes('mount'), allowed);
  }
});

test('the original logout path destroys the quote tool together with the authenticated workspace', () => {
  const source = adminSource.slice(adminSource.indexOf('  function signOut('), adminSource.indexOf("  q('emailLinkForm')"));
  let destroyed = 0, cleared = 0;const fields = {};
  const ctx = vm.createContext({clearMediaReview() {}, drafts: new Map(), departures: {clear() {cleared++;}}, careUpdates: {stop() {}}, careQuoteTool: {destroy() {destroyed++;}}, session: {}, orders: [{}], selected: {},
    localStorage: {removeItem() {}}, workspace: {}, loginCard: {}, q: id => fields[id] ??= {}, unifiedHub: {reset() {}}});
  vm.runInContext(source, ctx);ctx.signOut(true);assert.equal(cleared, 1);assert.equal(destroyed, 1);assert.equal(ctx.careQuoteTool, null);assert.equal(ctx.workspace.hidden, true);
});
