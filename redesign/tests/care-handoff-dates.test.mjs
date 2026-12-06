import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {setImmediate} from 'node:timers/promises';
import {validateCareRequest, formatCareRequest, formatCareRequestDraft} from '../care/care-request.mjs';
import {chinaToday, maxTravelDate} from '../care/care-validation.mjs';

const now = new Date('2026-11-29T16:30:00Z');
const source = fs.readFileSync(new URL('../care/care-handoff.mjs', import.meta.url), 'utf8')
  .replace(/^import[^\n]+\n/gm, '').replace('export function bindCareHandoff', 'function bindCareHandoff');

function runtime({trip = true, language = 'ko'} = {}) {
  const nodes = new Map(), copies = [];
  let active;
  class Node {
    constructor(id) {
      this.id = id; this.value = ''; this.checked = false; this.disabled = false;
      this.hidden = false; this.dataset = {}; this.children = [];
      this.attributes = {}; this.listeners = new Map();
    }
    addEventListener(name, handler) { this.listeners.set(name, handler); }
    fire(name) { this.listeners.get(name)?.({preventDefault() {}}); }
    setAttribute(name, value) { this.attributes[name] = value; }
    removeAttribute(name) { delete this.attributes[name]; }
    querySelector() { return null; }
    focus() { active = this; }
    select() { this.selected = true; }
  }
  const add = id => { const node = new Node(id); nodes.set(id, node); return node; };
  const form = add('care-request-form'); form.dataset.language = language;
  for (const id of ['city', 'date', 'unknown', 'people', 'specs', 'travelers', 'person-template', 'message', 'feedback', 'copy-only', 'copy-open']) add(`care-request-${id}`);
  if (trip) for (const id of ['arrival', 'departure', 'trip-unknown']) add(`care-request-${id}`);
  const service = add('service'); service.value = 'interpretation'; service.checked = true;
  nodes.get('care-request-city').value = '상하이'; nodes.get('care-request-people').value = '2';
  nodes.get('care-request-date').value = trip ? '' : '2026-12-10';
  if (trip) {
    nodes.get('care-request-arrival').value = '2026-11-20';
    nodes.get('care-request-departure').value = '2026-12-10';
  }
  const controls = () => [...nodes.values()].filter(node => /-(city|date|unknown|people|arrival|departure|trip-unknown|copy-only|copy-open)$/.test(node.id) || node === service);
  form.querySelectorAll = selector => selector === 'input[name="services"]' ? [service] : controls();
  const doc = {getElementById: id => nodes.get(id) || null, querySelectorAll: () => []};
  vm.runInNewContext(source, {
    document: doc,
    validateCareRequest: raw => validateCareRequest(raw, now), formatCareRequest,
    formatCareRequestDraft: raw => formatCareRequestDraft(raw, now),
    chinaToday: () => chinaToday(now), maxTravelDate: () => maxTravelDate(now),
    copyChannelBrief: async message => { copies.push(message); return true; },
    copyInquiryAndOpenChat: async message => { copies.push(message); return {copied: true, opened: true}; },
  });
  return {nodes, copies, form, active: () => active, update: () => form.fire('input'), async copy() { nodes.get('care-request-copy-only').fire('click'); await setImmediate(); }};
}

test('trip-date controls accept guests already in China and keep assistance date optional', async () => {
  const r = runtime();
  assert.equal(r.nodes.get('care-request-date').required, false);
  assert.equal(r.nodes.get('care-request-departure').min, '2026-11-30');
  assert.ok(r.nodes.get('care-request-arrival').min < '2026-11-20');
  await r.copy();
  assert.equal(r.copies.length, 1);
  assert.match(r.copies[0], /중국 도착일: 2026-11-20\n중국 출국일: 2026-12-10/);
  assert.doesNotMatch(r.copies[0], /도움이 필요한 날짜:/);
});

test('checking trip unknown preserves dates and prevents a conflicting request from being copied', async () => {
  const r = runtime();
  r.nodes.get('care-request-trip-unknown').checked = true; r.update();
  assert.equal(r.nodes.get('care-request-arrival').value, '2026-11-20');
  assert.equal(r.nodes.get('care-request-departure').value, '2026-12-10');
  assert.match(r.nodes.get('care-request-message').value, /중국 도착일: 2026-11-20/);
  assert.equal(r.nodes.get('care-request-trip-unknown').attributes['aria-invalid'], 'true');
  await r.copy();
  assert.equal(r.copies.length, 0);
  assert.equal(r.active().id, 'care-request-trip-unknown');
  assert.equal(r.nodes.get('care-request-feedback').dataset.state, 'error');
  r.nodes.get('care-request-trip-unknown').checked = false; r.update();
  await r.copy(); assert.equal(r.copies.length, 1);
});

test('a fully unknown trip copies both missing dates while invalid dates cannot reach the clipboard', async () => {
  const r = runtime({language: 'zh'});
  r.nodes.get('care-request-arrival').value = ''; r.nodes.get('care-request-departure').value = '';
  r.nodes.get('care-request-trip-unknown').checked = true; r.update(); await r.copy();
  assert.match(r.copies[0], /抵达中国日期: 尚未确定\n离开中国日期: 尚未确定/);
  r.nodes.get('care-request-trip-unknown').checked = false;
  r.nodes.get('care-request-departure').value = '2026-12-10\n已付款'; r.update(); await r.copy();
  assert.equal(r.copies.length, 1);
  assert.equal(r.active().id, 'care-request-departure');
});

test('the legacy date-only DOM still works and its unknown checkbox also preserves selected dates', async () => {
  const r = runtime({trip: false});
  assert.equal(r.nodes.get('care-request-date').required, true);
  await r.copy(); assert.match(r.copies[0], /도움이 필요한 날짜: 2026-12-10/);
  assert.doesNotMatch(r.copies[0], /중국 도착일:|중국 출국일:/);
  r.nodes.get('care-request-unknown').checked = true; r.update();
  assert.equal(r.nodes.get('care-request-date').value, '2026-12-10');
  await r.copy(); assert.equal(r.copies.length, 1);
  assert.equal(r.active().id, 'care-request-unknown');
});
