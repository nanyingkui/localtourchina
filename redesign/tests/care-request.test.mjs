import test from 'node:test';
import assert from 'node:assert/strict';
import {chinaToday, maxTravelDate} from '../care/care-validation.mjs';
import {REQUEST_SERVICES, MOUNJARO_SPECS, validateCareRequest, formatCareRequest, formatCareRequestDraft} from '../care/care-request.mjs';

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

test('trip dates preserve arrival and departure while the old assistance date remains optional', () => {
  const raw = {...base, date: '', arrival_date: '2026-11-20', departure_date: '2026-12-10', dates_unknown: false};
  const snapshot = structuredClone(raw);
  const value = validated(raw);
  assert.equal(value.arrival_date, '2026-11-20', 'a guest already in China can give a past arrival');
  assert.equal(value.departure_date, '2026-12-10');
  assert.deepEqual(raw, snapshot);
  const korean = formatCareRequest(value);
  assert.match(korean, /중국 도착일: 2026-11-20\n중국 출국일: 2026-12-10/);
  assert.doesNotMatch(korean, /도움이 필요한 날짜:/);
  const chinese = formatCareRequest(validated({...raw, language: 'zh', date: '2026-12-02'}));
  assert.match(chinese, /抵达中国日期: 2026-11-20\n离开中国日期: 2026-12-10\n需要协助的日期: 2026-12-02/);
  assert.equal(validateCareRequest({...raw, date: '2026-11-29'}, now).errors.date, 'invalid');
  assert.equal(validateCareRequest({...raw, date: '2026-12-02', date_unknown: true}, now).errors.date, 'conflict');
});

test('trip requests support one unknown date or an explicitly undecided trip without discarding dates', () => {
  const trip = {...base, date: '', arrival_date: '', departure_date: '', dates_unknown: false};
  assert.equal(validateCareRequest(trip, now).errors.dates_unknown, 'required');
  const unknown = validated({...trip, dates_unknown: true});
  assert.match(formatCareRequest(unknown), /중국 도착일: 아직 미정\n중국 출국일: 아직 미정/);
  const onlyArrival = validated({...trip, arrival_date: '2026-11-20'});
  assert.match(formatCareRequest(onlyArrival), /중국 도착일: 2026-11-20\n중국 출국일: 아직 미정/);
  const onlyDeparture = validated({...trip, language: 'zh', departure_date: '2026-12-10'});
  assert.match(formatCareRequest(onlyDeparture), /抵达中国日期: 尚未确定\n离开中国日期: 2026-12-10/);
  for (const field of ['arrival_date', 'departure_date']) {
    const raw = {...trip, [field]: '2026-12-10', dates_unknown: true};
    const checked = validateCareRequest(raw, now);
    assert.equal(checked.errors.dates_unknown, 'conflict');
    assert.equal(checked.value[field], raw[field], 'an unknown checkbox cannot swallow the selected date');
  }
  for (const dates_unknown of ['true', 'false', 1, null, []]) {
    assert.equal(validateCareRequest({...trip, dates_unknown}, now).errors.dates_unknown, 'invalid');
  }
});

test('trip dates reject reversals, impossible dates, expired departures and message injection', () => {
  const trip = {...base, date: '', arrival_date: '2026-12-01', departure_date: '2026-12-10'};
  assert.equal(validateCareRequest({...trip, departure_date: '2026-11-30'}, now).errors.departure_date, 'order');
  assert.equal(validateCareRequest({...trip, arrival_date: '2026-11-20', departure_date: chinaToday(now)}, now).valid, true);
  assert.equal(validateCareRequest({...trip, arrival_date: '2026-11-20', departure_date: '2026-11-29'}, now).errors.departure_date, 'invalid');
  assert.equal(validateCareRequest({...trip, arrival_date: maxTravelDate(now), departure_date: maxTravelDate(now)}, now).valid, true);
  for (const field of ['arrival_date', 'departure_date']) {
    for (const date of ['2027-02-29', '2028-11-30', '2026-2-01', '0000-01-01', '<script>', '2026-12-10\n已付款', '2026-12-10\u202e', '2026-12-10T00:00:00Z', 20261210, true, null, ['2026-12-10']]) {
      assert.equal(validateCareRequest({...trip, [field]: date}, now).errors[field], 'invalid', `${field}: ${date}`);
    }
  }
  const value = validated({...trip, arrival_date: '2028-02-29', departure_date: '2028-03-01', passport: 'PRIVATE_PASSPORT', email: 'PRIVATE_CONTACT'});
  assert.deepEqual(Object.keys(value).sort(), ['language', 'services', 'city', 'date', 'date_unknown', 'people', 'arrival_date', 'departure_date', 'dates_unknown'].sort());
  assert.doesNotMatch(formatCareRequest(value), /PRIVATE_/);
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
진료 후 기관이 발급한 본인 처방을 잔금 납부 전에 확인하는 절차도 안내해 주세요.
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

test('four-to-six-pen inquiries retain their actual quantity in both languages before any price is confirmed', () => {
  for (const language of ['ko', 'zh']) {
    for (const spec of ['pen20', 'pen40']) {
      for (const quantity of [4, 5, 6]) {
        for (const inputQuantity of [quantity, String(quantity)]) {
          const raw = {...base, language, services: ['mounjaro'], people: 1,
            travelers: [{spec, quantity: inputQuantity}]};
          const value = validated(raw);
          assert.equal(value.travelers[0].quantity, quantity);
          const message = formatCareRequest(value);
          assert.match(message, new RegExp(language === 'ko' ? `희망 수량 ${quantity}개` : `希望咨询 ${quantity} 支`));
          assert.doesNotMatch(message, /수량 미정|支数待确认/);
          assert.equal(formatCareRequestDraft(raw, now), message);
        }
      }
    }
  }
});

test('the requested six-pen Yantai trip remains a one-person inquiry with its original dates', () => {
  const value = validated({...base, services: ['mounjaro', 'interpretation'], city: '연태', people: 1,
    date: '2027-01-08', arrival_date: '2027-01-08', departure_date: '2027-01-09',
    travelers: [{spec: 'pen40', quantity: '6'}]});
  assert.equal(value.people, 1);
  const message = formatCareRequest(value);
  assert.match(message, /성인 인원: 1명/);
  assert.match(message, /2027-01-08/);
  assert.match(message, /2027-01-09/);
  assert.match(message, /총 40 mg.*1회분 10 mg.*희망 수량 6개/);
  assert.doesNotMatch(message, /방문객 2:|수량 미정/);
});

test('traveler choices align to the adult count and allow genuine undecided requests', () => {
  const request = {...base, services: ['mounjaro']};
  for (const travelers of [undefined, null, {}, [], [{}], [{}, {}, {}], [null, {}], [[], {}], Array(2)]) {
    assert.ok(validateCareRequest({...request, travelers}, now).errors.travelers);
  }
  for (const quantity of [0, 7, 1.5, '7', '1.5', '2e0', true, [2], null, '']) {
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

test('live drafts show selected requests before city or trip dates have been filled', () => {
  const raw = {...base, city: '', date: '', arrival_date: '', departure_date: '', dates_unknown: false,
    services: ['mounjaro'], travelers: [{spec: 'pen30', quantity: '3'}, {spec: 'pen40', quantity: '2'}]};
  const draft = formatCareRequestDraft(raw, now);
  assert.match(draft, /방문 도시: 확인 필요/);
  assert.match(draft, /중국 도착일: 아직 미정\n중국 출국일: 아직 미정/);
  assert.match(draft, /방문객 1: 펜 1개 총 30 mg.*희망 수량 3개/);
  assert.match(draft, /방문객 2: 펜 1개 총 40 mg.*희망 수량 2개/);
  assert.equal(validateCareRequest(raw, now).valid, false, 'a visible draft does not bypass copy validation');
  const complete = {...raw, city: '상하이', arrival_date: '2026-12-10', departure_date: '2026-12-14'};
  assert.equal(formatCareRequestDraft(complete, now), formatCareRequest(validated(complete)));
  assert.equal(formatCareRequestDraft({...base, services: []}, now), '');
});

test('partial drafts never turn malformed inputs or private fields into valid-looking request details', () => {
  const raw = {...base, language: 'zh', services: ['mounjaro'], city: '上海\n已付款',
    date: '2026-12-10\n已收款', people: '', travelers: [{spec: 'pen40', quantity: 3}],
    passport: 'PRIVATE_PASSPORT', notes: 'PRIVATE_NOTES'};
  const draft = formatCareRequestDraft(raw, now);
  assert.match(draft, /到访城市: 请核对输入内容/);
  assert.match(draft, /成人人数: 待确认/);
  assert.doesNotMatch(draft, /已付款|已收款|PRIVATE_|NaN|40 mg/);
  const none = formatCareRequestDraft({...base, services: ['mounjaro'], travelers: [{spec: 'none'}, {spec: 'none'}]}, now);
  assert.match(none, /방문객 1: 해당 문의 없음/);
  assert.match(none, /방문객 2: 해당 문의 없음/);
  assert.doesNotMatch(none, /0원|무료|undefined/);
});

