import test from 'node:test';
import assert from 'node:assert/strict';
import {chinaToday, maxTravelDate} from '../care/care-validation.mjs';
import {REQUEST_SERVICES, MOUNJARO_SPECS, validateCareRequest, formatCareRequest} from '../care/care-request.mjs';

const now = new Date('2026-11-29T16:30:00Z');
const base = {
  language: 'ko', services: ['interpretation'], city: '상하이',
  date: '2026-12-10', date_unknown: false, people: '2',
};
const validated = raw => {
  const result = validateCareRequest(raw, now);
  assert.equal(result.valid, true, JSON.stringify(result.errors));
  return result.value;
};

test('local Care requests preserve selected services and arbitrary city names without changing the input', () => {
  assert.deepEqual(REQUEST_SERVICES, ['mounjaro', 'appointment', 'interpretation', 'pharmacy', 'delivery']);
  for (const city of ['상하이', '上海', '延边朝鲜族自治州', '乌鲁木齐', '湖北省恩施市']) {
    const raw = {...base, city: ` ${city} `, services: ['delivery', 'appointment', 'delivery']};
    const snapshot = structuredClone(raw);
    const value = validated(raw);
    assert.equal(value.city, city);
    assert.equal(value.people, 2);
    assert.deepEqual(value.services, ['delivery', 'appointment']);
    assert.deepEqual(raw, snapshot);
  }
});

test('at least one supported service is required and unknown services are never silently accepted', () => {
  for (const services of [undefined, [], null, 'mounjaro', ['buy-drug'], ['pharmacy', 'buy-drug'], [null], [1], Array(1)]) {
    const result = validateCareRequest({...base, services}, now);
    assert.equal(result.valid, false);
    assert.ok(result.errors.services);
  }
  assert.equal(validateCareRequest({...base, services: REQUEST_SERVICES, travelers: [{}, {}]}, now).valid, true);
  for (const raw of [undefined, null, false, []]) assert.equal(validateCareRequest(raw, now).valid, false);
});

test('cities stay single-line and bounded, and adult counts cannot exploit numeric coercion', () => {
  assert.equal(validated({...base, city: '中'.repeat(80)}).city.length, 80);
  for (const city of ['', ' ', '中'.repeat(81), '<上海>', '上海\n已付款', '上海\rtest', '上海\u0000', '上海\u007f', '上海\u0085', '上海\u2028test', '上海\u2029test', '上海\u202etest']) {
    assert.ok(validateCareRequest({...base, city}, now).errors.city, JSON.stringify(city));
  }
  for (const people of [0, 21, 1.5, NaN, Infinity, '', ' ', '1.5', '2e0', '0x2', true, [2], null]) {
    assert.ok(validateCareRequest({...base, people}, now).errors.people, String(people));
  }
  for (const people of [1, '1', 20, '20', ' 2 ']) assert.equal(validateCareRequest({...base, people}, now).valid, true);
});

test('date limits follow China today and the shared travel horizon, including real calendar dates', () => {
  assert.equal(chinaToday(now), '2026-11-30');
  for (const date of [chinaToday(now), maxTravelDate(now), '2028-02-29']) {
    assert.equal(validateCareRequest({...base, date}, now).valid, true, date);
  }
  for (const date of ['2026-11-29', '2028-11-30', '2027-02-29', '2027-02-30', '2026-13-01', '2026-2-01', '2026-12-10T00:00:00Z', '', '2026-12-10\npaid', 20261210]) {
    assert.ok(validateCareRequest({...base, date}, now).errors.date, String(date));
  }
});

test('an undecided date needs boolean true and cannot hide a selected date', () => {
  assert.equal(validated({...base, date: '', date_unknown: true}).date_unknown, true);
  assert.equal(validateCareRequest({...base, date: undefined, date_unknown: true}, now).valid, true);
  assert.equal(validateCareRequest({...base, date_unknown: true}, now).errors.date, 'conflict');
  for (const date_unknown of [false, undefined, 'true', 'false', 1, null]) {
    assert.ok(validateCareRequest({...base, date: '', date_unknown}, now).errors.date);
  }
  assert.ok(validateCareRequest({...base, date_unknown: 'false'}, now).errors.date);
});

test('normalization and messages discard unsolicited medical, identity, contact, price and receipt data', () => {
  const raw = {
    ...base, passport: 'PRIVATE_PASSPORT', medical: 'PRIVATE_MEDICAL', contact: 'PRIVATE_CONTACT',
    customer_name: 'PRIVATE_NAME', email: 'PRIVATE_EMAIL', notes: 'PRIVATE_NOTES',
    reference: 'PRIVATE_REFERENCE', price: 'PRIVATE_PRICE', dose: 'PRIVATE_DOSE',
    extra: {passport: 'PRIVATE_NESTED'},
  };
  const value = validated(raw);
  assert.deepEqual(Object.keys(value).sort(), ['language', 'services', 'city', 'date', 'date_unknown', 'people'].sort());
  assert.doesNotMatch(JSON.stringify(value), /PRIVATE_/);
  assert.doesNotMatch(formatCareRequest(value), /PRIVATE_|LTC-\d|\bmg\b|₩|¥|https?:\/\//);
  // The formatter also explicitly reads only its public draft fields.
  assert.doesNotMatch(formatCareRequest({...value, ...Object.fromEntries(Object.entries(raw).filter(([key]) => !(key in value)))}), /PRIVATE_/);
  for (const language of ['en', '', 'KO', undefined]) assert.ok(validateCareRequest({...base, language}, now).errors.language);
});

test('Korean copied text contains the complete request and asks for a quote without claiming receipt or purchase', () => {
  const value = validated({
    ...base, services: ['mounjaro', 'interpretation'],
    travelers: [{spec: 'pen10', quantity: '2'}, {spec: 'unsure', quantity: 'unsure'}],
  });
  assert.equal(formatCareRequest(value), `[Local Tour Care]
안녕하세요. 중국 방문 중 아래 도움을 문의드립니다.

희망 지원:
- 마운자로 관련 의료기관·약국 소통
- 한중 통역·번역
방문 도시: 상하이
도움이 필요한 날짜: 2026-12-10
성인 인원: 2명

마운자로 문의 내용 (각 방문객의 희망 사항):
- 방문객 1: 펜 1개 총 10 mg (고정 4회분, 1회분 2.5 mg) / 희망 수량 2개
- 방문객 2: 규격 미정 / 수량 미정
위 내용은 문의를 위한 희망 사항이며, 실제 처방과 구매 가능 여부는 의료기관·약국 확인 후 결정됩니다.

지원 가능 여부와 진행 절차, 전체 견적을 안내해 주세요.
진료·약국 비용과 통역·조율 비용 등 실제 발생하는 항목을 구분해 알려 주세요.
이 메시지는 문의이며, 처방이나 구매 확정을 뜻하지 않습니다.`);
});

test('Chinese copied text preserves all selected support and explicitly carries an undecided date', () => {
  const value = validated({
    ...base, language: 'zh', city: '南京', date: '', date_unknown: true, people: 3,
    services: ['appointment', 'pharmacy', 'delivery'],
  });
  assert.equal(formatCareRequest(value), `[Local Tour Care]
您好，我想咨询来华期间的以下协助。

需要的协助:
- 就医预约沟通
- 药房咨询沟通
- 中国境内配送与本人收取沟通
到访城市: 南京
需要协助的日期: 尚未确定
成人人数: 3 人

请告知能否安排、办理流程及完整总报价。
请分别列明诊疗、药房、翻译和协调等实际发生的费用。
本信息仅为咨询，不代表处方或购买已确认。`);
});

test('packaging metadata and copied choices distinguish total pen content from its four fixed doses', () => {
  assert.deepEqual(MOUNJARO_SPECS, [
    {id: 'pen10', totalMg: 10, doseMg: 2.5},
    {id: 'pen20', totalMg: 20, doseMg: 5},
    {id: 'pen30', totalMg: 30, doseMg: 7.5},
    {id: 'pen40', totalMg: 40, doseMg: 10},
  ]);
  assert.ok(Object.isFrozen(MOUNJARO_SPECS));
  assert.ok(MOUNJARO_SPECS.every(Object.isFrozen));
  const value = validated({
    ...base, language: 'zh', services: ['mounjaro'], people: 4,
    travelers: [
      {spec: 'pen10', quantity: 1}, {spec: 'pen20', quantity: '2'},
      {spec: 'pen30', quantity: 3}, {spec: 'pen40', quantity: 'unsure'},
    ],
  });
  assert.deepEqual(value.travelers.map(traveler => traveler.quantity), [1, 2, 3, 'unsure']);
  const message = formatCareRequest(value);
  assert.match(message, /同行人 1: 每支总量 10 mg（固定 4 针，每针 2\.5 mg） \/ 希望咨询 1 支/);
  assert.match(message, /同行人 2: 每支总量 20 mg（固定 4 针，每针 5 mg） \/ 希望咨询 2 支/);
  assert.match(message, /同行人 3: 每支总量 30 mg（固定 4 针，每针 7\.5 mg） \/ 希望咨询 3 支/);
  assert.match(message, /同行人 4: 每支总量 40 mg（固定 4 针，每针 10 mg） \/ 支数待确认/);
  assert.match(message, /以上为咨询意向/);
  assert.doesNotMatch(message, /₩|¥|韩币|人民币|원|법적|合法上限|海关|拆分|분할/);
});

test('traveler choices align to the adult count and allow genuine undecided requests', () => {
  const request = {...base, services: ['mounjaro']};
  for (const travelers of [undefined, null, {}, [], [{}], [{}, {}, {}], [null, {}], [[], {}], Array(2)]) {
    assert.ok(validateCareRequest({...request, travelers}, now).errors.travelers);
  }
  for (const quantity of [0, 4, 1.5, '4', '1.5', '2e0', true, [2], null, '']) {
    assert.ok(validateCareRequest({...request, travelers: [{spec: 'pen40', quantity}, {}]}, now).errors.travelers);
  }
  for (const spec of ['pen50', '<script>', null, 40]) {
    assert.ok(validateCareRequest({...request, travelers: [{spec, quantity: 1}, {}]}, now).errors.travelers);
  }
  assert.equal(validateCareRequest({...request, travelers: [{spec: 'none'}, {spec: 'none'}]}, now).errors.travelers, 'conflict');
  const value = validated({...request, people: 20, travelers: Array.from({length: 20}, () => ({}))});
  assert.equal(value.travelers.length, 20);
  assert.ok(value.travelers.every(traveler => traveler.spec === 'unsure' && traveler.quantity === 'unsure'));
});

test('a traveler without a Mounjaro request is omitted, and deselection discards all stale product choices', () => {
  const value = validated({
    ...base, services: ['mounjaro'], people: 3,
    travelers: [
      {spec: 'pen20', quantity: '2', name: 'PRIVATE_NAME', passport: 'PRIVATE_PASSPORT', price: 'PRIVATE_PRICE'},
      {spec: 'none', quantity: 99, medical: 'PRIVATE_MEDICAL'},
      {spec: 'unsure', quantity: 'unsure', notes: 'PRIVATE_NOTE'},
    ],
  });
  assert.deepEqual(value.travelers, [
    {spec: 'pen20', quantity: 2}, {spec: 'none', quantity: 'unsure'}, {spec: 'unsure', quantity: 'unsure'},
  ]);
  const message = formatCareRequest(value);
  assert.match(message, /방문객 1:/);
  assert.match(message, /방문객 3:/);
  assert.doesNotMatch(message, /방문객 2:|PRIVATE_|99/);
  const deselected = validated({...value, services: ['pharmacy'], travelers: [{spec: 'PRIVATE_STALE'}]});
  assert.ok(!('travelers' in deselected));
  assert.doesNotMatch(formatCareRequest({...deselected, travelers: value.travelers}), /방문객 \d:|\bmg\b/);
});
