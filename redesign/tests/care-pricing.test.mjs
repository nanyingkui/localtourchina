import test from 'node:test';
import assert from 'node:assert/strict';
import {CARE_QUOTE_DATE, CARE_QUOTE_PRICES, CARE_RESERVATION_PER_PERSON_KRW, evaluateCareQuote, evaluateCareEstimate, evaluateCarePayment} from '../public/assets/care-pricing.mjs';
import * as adminPricing from '../public/assets/admin-care-quote.mjs';

const approvedPrices = {
  10: [149000, 269000, 349000],
  20: [249000, 459000, 639000],
  30: [289000, 549000, 779000],
  40: [339000, 639000, 909000],
};

test('public and admin estimates use the same twelve approved per-person totals and date', () => {
  assert.equal(CARE_QUOTE_DATE, '2026-12-20');
  assert.deepEqual(CARE_QUOTE_PRICES, approvedPrices);
  assert.equal(adminPricing.CARE_QUOTE_DATE, CARE_QUOTE_DATE);
  assert.equal(adminPricing.CARE_QUOTE_PRICES, CARE_QUOTE_PRICES);
  assert.equal(adminPricing.evaluateCareQuote, evaluateCareQuote);
  for (const [totalMg, prices] of Object.entries(approvedPrices)) {
    for (const quantity of [1, 2, 3]) {
      for (const inputQuantity of [quantity, String(quantity)]) {
        const estimate = evaluateCareEstimate([{spec: `pen${totalMg}`, quantity: inputQuantity}]);
        assert.equal(estimate.totalKRW, prices[quantity - 1]);
        assert.equal(estimate.subtotalKRW, prices[quantity - 1]);
        assert.equal(estimate.pendingCount, 0);
        assert.equal(estimate.pricedCount, 1);
        assert.equal(estimate.excludedCount, 0);
        assert.deepEqual(estimate.rows[0], {
          person: 1, spec: `pen${totalMg}`, totalMg: Number(totalMg), quantity,
          perDoseMg: Number(totalMg) / 4, status: 'priced', amountKRW: prices[quantity - 1],
        });
        assert.equal(estimate.totalKRW, evaluateCareQuote([{totalMg, quantity: inputQuantity}]).totalKRW);
      }
    }
  }
  assert.ok(Object.isFrozen(CARE_QUOTE_PRICES));
  assert.ok(Object.values(CARE_QUOTE_PRICES).every(Object.isFrozen));
});

test('the approved 40 mg six-pen quote keeps one participant advance and its remaining balance', () => {
  for (const quantity of [6, '6']) {
    const estimate = evaluateCareEstimate([{spec: 'pen40', quantity}]);
    assert.equal(estimate.totalKRW, 1818000);
    assert.equal(estimate.subtotalKRW, 1818000);
    assert.equal(estimate.pendingCount, 0);
    assert.equal(estimate.unpricedCount, 0);
    assert.equal(estimate.pricedCount, 1);
    assert.equal(estimate.excludedCount, 0);
    assert.deepEqual(estimate.rows[0], {
      person: 1, spec: 'pen40', totalMg: 40, quantity: 6,
      perDoseMg: 10, status: 'priced', amountKRW: 1818000,
    });
    assert.equal(evaluateCareQuote([{totalMg: 40, quantity}]).totalKRW, 1818000);
    assert.deepEqual(evaluateCarePayment(estimate), {
      status: 'ready', participantCount: 1, lowTotalCount: 0, depositKRW: 200000, balanceKRW: 1618000,
    });
  }
  const twoParticipants = evaluateCareEstimate([{spec: 'pen40', quantity: 3}, {spec: 'pen40', quantity: 3}]);
  assert.equal(twoParticipants.totalKRW, 1818000);
  assert.equal(evaluateCarePayment(twoParticipants).depositKRW, 400000, 'Equal totals do not merge two participants into one advance');
});

test('other complete four-to-six-pen selections retain their quantity and require an individual quote', () => {
  for (const totalMg of [10, 20, 30, 40]) {
    for (const quantity of [4, 5, 6]) {
      if (totalMg === 40 && quantity === 6) continue;
      for (const inputQuantity of [quantity, String(quantity)]) {
        const estimate = evaluateCareEstimate([{spec: `pen${totalMg}`, quantity: inputQuantity}]);
        assert.equal(estimate.rows[0].status, 'unpriced');
        assert.equal(estimate.rows[0].totalMg, totalMg);
        assert.equal(estimate.rows[0].quantity, quantity);
        assert.equal(estimate.rows[0].amountKRW, null);
        assert.equal(estimate.totalKRW, null);
        assert.equal(estimate.subtotalKRW, 0);
        assert.equal(estimate.pendingCount, 1);
        assert.equal(estimate.unpricedCount, 1);
        assert.equal(estimate.pricedCount, 0);
        assert.equal(estimate.excludedCount, 0);
        const quote = evaluateCareQuote([{totalMg, quantity: inputQuantity}]);
        assert.equal(quote.rows[0].quantity, quantity);
        assert.equal(quote.totalKRW, null);
        assert.equal(quote.rows[0].amountKRW, null);
        const payment = evaluateCarePayment(estimate);
        assert.equal(payment.status, 'pending');
        assert.equal(payment.depositKRW, null);
        assert.equal(payment.balanceKRW, null);
      }
    }
  }
});

test('unpriced, missing and excluded participants remain distinct when combined with an approved quote', () => {
  const estimate = evaluateCareEstimate([
    {spec: 'pen40', quantity: 6}, {spec: 'pen20', quantity: 6},
    {spec: 'unsure', quantity: 6}, {spec: 'none', quantity: 6},
  ]);
  assert.deepEqual(estimate.rows.map(row => row.status), ['priced', 'unpriced', 'pending', 'excluded']);
  assert.equal(estimate.rows[2].quantity, 6);
  assert.equal(estimate.pendingCount, 2);
  assert.equal(estimate.unpricedCount, 1);
  assert.equal(estimate.pricedCount, 1);
  assert.equal(estimate.excludedCount, 1);
  assert.equal(estimate.subtotalKRW, 1818000);
  assert.equal(estimate.totalKRW, null);
  const payment = evaluateCarePayment(estimate);
  assert.equal(payment.participantCount, 3);
  assert.equal(payment.status, 'pending');
  assert.equal(payment.depositKRW, null);
  assert.equal(payment.balanceKRW, null);
});

test('each person keeps their own tier instead of pooling pen counts across travelers', () => {
  assert.equal(evaluateCareEstimate(Array.from({length: 3}, () => ({spec: 'pen40', quantity: 1}))).totalKRW, 1017000);
  assert.equal(evaluateCareEstimate([{spec: 'pen40', quantity: 3}]).totalKRW, 909000);
  const mixed = evaluateCareEstimate([{spec: 'pen10', quantity: 2}, {spec: 'pen30', quantity: 3}]);
  assert.equal(mixed.totalKRW, 1048000);
  assert.deepEqual(mixed.rows.map(row => row.person), [1, 2]);
  assert.deepEqual(mixed.rows.map(row => row.amountKRW), [269000, 779000]);
});

test('unknown selections leave only the known subtotal and never invent a complete total', () => {
  for (const pending of [{spec: 'unsure', quantity: 1}, {spec: 'pen20', quantity: 'unsure'}, {spec: 'unsure', quantity: 'unsure'}, {}]) {
    const estimate = evaluateCareEstimate([{spec: 'pen40', quantity: 1}, pending]);
    assert.equal(estimate.totalKRW, null);
    assert.equal(estimate.subtotalKRW, 339000);
    assert.equal(estimate.pendingCount, 1);
    assert.equal(estimate.unpricedCount, 0);
    assert.equal(estimate.pricedCount, 1);
    assert.equal(estimate.rows[1].status, 'pending');
    assert.equal(estimate.rows[1].amountKRW, null);
  }
  const allUnknown = evaluateCareEstimate([{spec: 'unsure', quantity: 'unsure'}]);
  assert.equal(allUnknown.totalKRW, null);
  assert.equal(allUnknown.pricedCount, 0);
  assert.equal(allUnknown.pendingCount, 1);
});

test('deselecting a traveler removes their price without marking them pending or showing a free total', () => {
  const mixed = evaluateCareEstimate([{spec: 'pen20', quantity: 2}, {spec: 'none', quantity: 3}]);
  assert.equal(mixed.totalKRW, 459000);
  assert.equal(mixed.subtotalKRW, 459000);
  assert.equal(mixed.pendingCount, 0);
  assert.equal(mixed.excludedCount, 1);
  assert.equal(mixed.rows[1].status, 'excluded');
  assert.equal(mixed.rows[1].amountKRW, null);
  assert.equal(mixed.rows[1].quantity, null);
  const none = evaluateCareEstimate([{spec: 'none', quantity: 99}, {spec: 'none', quantity: 'unsure'}]);
  assert.equal(none.totalKRW, null, 'no product request must not become a zero-price offer');
  assert.equal(none.pricedCount, 0);
  assert.equal(none.pendingCount, 0);
  assert.equal(none.excludedCount, 2);
  const withUnknown = evaluateCareEstimate([{spec: 'none'}, {spec: 'unsure'}]);
  assert.equal(withUnknown.pendingCount, 1);
  assert.equal(withUnknown.totalKRW, null);
});

test('unsupported public specifications and coercive quantities remain pending with no amount', () => {
  for (const spec of ['pen15', '40', 40, '<script>', 'constructor', '__proto__', '', true, null, ['pen40'], {toString() {throw Error('must not coerce');}}]) {
    const estimate = evaluateCareEstimate([{spec, quantity: 1}]);
    assert.equal(estimate.rows[0].status, 'pending');
    assert.equal(estimate.rows[0].amountKRW, null);
    assert.equal(estimate.totalKRW, null);
  }
  for (const quantity of [0, 7, '7', -1, 1.5, NaN, Infinity, '', ' ', '01', '2e0', '0x2', '1\npaid', 'unsure', true, null, [2], {toString() {throw Error('must not coerce');}}]) {
    const estimate = evaluateCareEstimate([{spec: 'pen40', quantity}]);
    assert.equal(estimate.rows[0].status, 'pending');
    assert.equal(estimate.rows[0].amountKRW, null);
    assert.equal(estimate.totalKRW, null);
  }
  for (const traveler of [null, false, 'pen40', [], undefined]) {
    assert.equal(evaluateCareEstimate([traveler]).rows[0].status, 'pending');
  }
  assert.equal(evaluateCareEstimate(Array(2)).pendingCount, 2, 'sparse input must not skip pending travelers');
});

test('estimates are pure, ignore unrelated fields and recompute after changes or removal', () => {
  const travelers = [
    {spec: 'pen40', quantity: 3, city: 'PRIVATE_CITY', passport: 'PRIVATE_PASSPORT', price: 1},
    {spec: 'pen10', quantity: 1, arrival_date: 'bad date', contact: 'PRIVATE_CONTACT'},
  ];
  const snapshot = structuredClone(travelers);
  const before = evaluateCareEstimate(travelers);
  assert.equal(before.totalKRW, 1058000);
  assert.deepEqual(travelers, snapshot);
  assert.doesNotMatch(JSON.stringify(before), /PRIVATE_|bad date/);
  travelers[1].spec = 'none';
  assert.equal(evaluateCareEstimate(travelers).totalKRW, 909000);
  travelers[0].quantity = 1;
  assert.equal(evaluateCareEstimate(travelers).totalKRW, 339000);
  assert.equal(before.totalKRW, 1058000, 'an existing result is a snapshot of its inputs');
  assert.equal(evaluateCareEstimate(travelers.slice(0, 1)).rows.length, 1);
});

test('estimate arrays stay within the same 1–20 traveler bounds as the quotation tool', () => {
  for (const travelers of [undefined, null, {}, [], Array(21)]) assert.throws(() => evaluateCareEstimate(travelers), RangeError);
  const estimate = evaluateCareEstimate(Array.from({length: 20}, () => ({spec: 'pen10', quantity: 1})));
  assert.equal(estimate.totalKRW, 2980000);
  assert.equal(estimate.rows[19].person, 20);
});

test('standard payment estimates deduct each participant advance from the existing total', () => {
  assert.equal(CARE_RESERVATION_PER_PERSON_KRW, 200000);
  const estimate = evaluateCareEstimate([{spec: 'pen30', quantity: 3}, {spec: 'pen30', quantity: 3}]);
  const snapshot = structuredClone(estimate);
  assert.equal(estimate.totalKRW, 1558000);
  assert.deepEqual(evaluateCarePayment(estimate), {
    status: 'ready', participantCount: 2, lowTotalCount: 0, depositKRW: 400000, balanceKRW: 1158000,
  });
  assert.deepEqual(estimate, snapshot, 'payment calculation must not change the price estimate');
  const withExcluded = evaluateCareEstimate([{spec: 'pen40', quantity: 3}, {spec: 'none', quantity: 3}]);
  assert.deepEqual(evaluateCarePayment(withExcluded), {
    status: 'ready', participantCount: 1, lowTotalCount: 0, depositKRW: 200000, balanceKRW: 709000,
  });
});

test('a total below the standard advance always requires a separate advance confirmation', () => {
  const single = evaluateCareEstimate([{spec: 'pen10', quantity: 1}]);
  assert.deepEqual(evaluateCarePayment(single), {
    status: 'confirm', participantCount: 1, lowTotalCount: 1, depositKRW: null, balanceKRW: null,
  });
  const mixed = evaluateCareEstimate([{spec: 'pen10', quantity: 1}, {spec: 'pen40', quantity: 1}]);
  assert.deepEqual(evaluateCarePayment(mixed), {
    status: 'confirm', participantCount: 2, lowTotalCount: 1, depositKRW: null, balanceKRW: null,
  });
  assert.equal(evaluateCarePayment(mixed, {lowTotalPolicy: 'full'}).status, 'confirm', 'unapproved policy flags cannot enable full payment');
});

test('incomplete prices keep both payment amounts unknown even if some participants are priced', () => {
  for (const known of [{spec: 'pen40', quantity: 3}, {spec: 'pen10', quantity: 1}]) {
    const estimate = evaluateCareEstimate([known, {spec: 'unsure', quantity: 'unsure'}, {spec: 'none'}]);
    const payment = evaluateCarePayment(estimate);
    assert.equal(payment.status, 'pending');
    assert.equal(payment.participantCount, 2);
    assert.equal(payment.depositKRW, null);
    assert.equal(payment.balanceKRW, null);
  }
});

test('excluded travelers create neither an advance nor a zero-price payment plan', () => {
  const estimate = evaluateCareEstimate([{spec: 'none'}, {spec: 'none'}]);
  assert.deepEqual(evaluateCarePayment(estimate), {
    status: 'excluded', participantCount: 0, lowTotalCount: 0, depositKRW: null, balanceKRW: null,
  });
});
