// Approved customer reference totals only. No supplier costs, margins,
// exchange assumptions, customer records or payment instructions belong here.
export const CARE_QUOTE_DATE = '2026-11-29';
export const CARE_RESERVATION_PER_PERSON_KRW = 200000;
export const CARE_QUOTE_PRICES = Object.freeze({
  10: Object.freeze([149000, 269000, 349000]),
  20: Object.freeze([249000, 459000, 639000]),
  30: Object.freeze([289000, 549000, 779000]),
  40: Object.freeze([339000, 639000, 909000]),
});
const specs = Object.freeze([10, 20, 30, 40]);
const publicSpecs = Object.freeze({pen10: 10, pen20: 20, pen30: 30, pen40: 40});

// Keep the existing administrator input and result contract unchanged.
export function evaluateCareQuote(people) {
  if (!Array.isArray(people) || people.length < 1 || people.length > 20) throw new RangeError('报价人数须为 1–20 位。');
  const rows = people.map((person, index) => {
    const totalMg = specs.find(value => String(value) === String(person?.totalMg ?? '')) ?? null;
    const quantity = [1, 2, 3].find(value => String(value) === String(person?.quantity ?? '')) ?? null;
    return {person: index + 1, totalMg, quantity, perDoseMg: totalMg === null ? null : totalMg / 4,
      amountKRW: totalMg !== null && quantity !== null ? CARE_QUOTE_PRICES[totalMg][quantity - 1] : null};
  });
  const pendingCount = rows.filter(row => row.amountKRW === null).length;
  const subtotalKRW = rows.reduce((sum, row) => sum + (row.amountKRW ?? 0), 0);
  return {rows, pendingCount, pricedCount: rows.length - pendingCount, subtotalKRW,
    totalKRW: pendingCount === 0 ? subtotalKRW : null};
}

/** Pure estimate for public per-traveler selections, not an order or a quote confirmation. */
export function evaluateCareEstimate(travelers) {
  if (!Array.isArray(travelers) || travelers.length < 1 || travelers.length > 20) throw new RangeError('预计价格人数须为 1–20 位。');
  const rows = Array.from(travelers, (traveler, index) => {
    const input = traveler && typeof traveler === 'object' && !Array.isArray(traveler) ? traveler : {};
    const spec = typeof input.spec === 'string' && (Object.hasOwn(publicSpecs, input.spec) || ['none', 'unsure'].includes(input.spec))
      ? input.spec : 'unsure';
    const totalMg = publicSpecs[spec] ?? null;
    const quantity = typeof input.quantity === 'number' && Number.isInteger(input.quantity) && input.quantity >= 1 && input.quantity <= 3
      ? input.quantity : typeof input.quantity === 'string' && /^[123]$/.test(input.quantity) ? Number(input.quantity) : null;
    const status = spec === 'none' ? 'excluded' : totalMg !== null && quantity !== null ? 'priced' : 'pending';
    return {person: index + 1, spec, totalMg, quantity: status === 'excluded' ? null : quantity,
      perDoseMg: totalMg === null ? null : totalMg / 4, status,
      amountKRW: status === 'priced' ? CARE_QUOTE_PRICES[totalMg][quantity - 1] : null};
  });
  const pendingCount = rows.filter(row => row.status === 'pending').length;
  const pricedCount = rows.filter(row => row.status === 'priced').length;
  const excludedCount = rows.length - pendingCount - pricedCount;
  const subtotalKRW = rows.reduce((sum, row) => sum + (row.amountKRW ?? 0), 0);
  return {rows, pendingCount, pricedCount, excludedCount, subtotalKRW,
    totalKRW: pendingCount === 0 && pricedCount > 0 ? subtotalKRW : null};
}

/** Split an estimate into an advance and remaining amount without assuming a low-total payment policy. */
export function evaluateCarePayment(estimate) {
  if (!estimate || !Array.isArray(estimate.rows)) throw new TypeError('A Care estimate is required.');
  const participants = estimate.rows.filter(row => row.status !== 'excluded');
  const priced = participants.filter(row => row.status === 'priced');
  const lowTotalCount = priced.filter(row => row.amountKRW < CARE_RESERVATION_PER_PERSON_KRW).length;
  const result = {status: 'pending', participantCount: participants.length, lowTotalCount, depositKRW: null, balanceKRW: null};
  if (participants.length === 0) return {...result, status: 'excluded'};
  if (estimate.totalKRW === null || priced.length === 0 || priced.length !== participants.length) return result;
  if (lowTotalCount > 0) return {...result, status: 'confirm'};
  const depositKRW = priced.reduce((sum, row) => sum + Math.min(row.amountKRW, CARE_RESERVATION_PER_PERSON_KRW), 0);
  return {...result, status: 'ready', depositKRW, balanceKRW: estimate.totalKRW - depositKRW};
}
