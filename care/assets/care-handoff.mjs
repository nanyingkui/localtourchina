import {validateCareRequest, formatCareRequest, formatCareRequestDraft} from './care-request.mjs?v=75b7491914d0';
import {chinaToday, maxTravelDate} from './care-validation.mjs?v=75b7491914d0';
import {copyChannelBrief, copyInquiryAndOpenChat} from './care-chat-handoff.mjs?v=75b7491914d0';
import {evaluateCareEstimate, evaluateCarePayment, CARE_QUOTE_DATE, CARE_RESERVATION_PER_PERSON_KRW} from './care-pricing.mjs?v=75b7491914d0';

const messages = {
 ko: {
  invalid: '필요한 도움, 방문 도시, 날짜와 인원을 확인해 주세요.',
  services: '필요한 도움을 한 가지 이상 선택해 주세요.',
  city: '방문할 도시를 입력해 주세요.',
  date: '오늘부터 2년 이내 날짜를 선택하거나 날짜 미정에 체크해 주세요.',
  arrival_date: '중국 도착일을 실제 날짜로 입력해 주세요. 이미 중국에 계시면 지난 도착일도 입력할 수 있어요.',
  departure_date: '중국 출국일은 오늘부터 2년 이내이며, 도착일과 같거나 이후여야 합니다.',
  dates_unknown: '도착일 또는 출국일을 입력하거나 여행 날짜 미정에 체크해 주세요. 입력한 날짜가 있으면 미정 체크를 해제해 주세요.',
  people: '실제로 도움이 필요한 성인 인원을 1~20명으로 입력해 주세요.',
  travelers: '각 방문객의 규격·수량을 확인해 주세요. 해당 문의가 아무도 없으면 마운자로 선택을 해제해 주세요.',
  copied: '복사했습니다. 카카오톡에 붙여 넣고 직접 보내 주세요.',
  opening: '복사했습니다. 카카오톡을 여는 중입니다. 채팅창에 붙여 넣고 직접 보내 주세요.',
  openFailed: '내용은 복사했습니다. 아래 카카오톡 링크를 눌러 붙여 넣고 보내 주세요.',
  copyFailed: '자동 복사를 완료하지 못했습니다. 선택된 문의 내용을 직접 복사한 뒤 카카오톡을 열어 주세요.',
  preparing: '문의 내용을 복사하는 중…',
  estimateTitle: '서비스 포함 예상 비용',
  estimateTotal: '예상 합계', estimateSubtotal: '선택 완료 항목 소계',
  estimateEmpty: '규격·수량 확인 필요', estimateExcluded: '해당 문의 없음',
  estimateUnpriced: '별도 견적 필요',
  estimateUnpricedCount: count => `${count}명의 규격·수량이 입력되었습니다. 해당 조합은 별도 견적이 필요합니다.`,
  estimatePeople: '인원을 확인해 주세요',
  estimatePerson: index => `방문객 ${index}`,
  estimateAmount: value => `${new Intl.NumberFormat('ko-KR').format(value)}원`,
  estimatePending: count => `${count}명의 규격 또는 수량이 미정입니다. 전체 합계는 모두 확인한 뒤 표시됩니다.`,
  estimateReady: count => `${count}명의 선택 내용을 각각 계산했습니다. 통화: 대한민국 원(KRW).`,
  estimateScope: '약품 비용 + 통번역·조율 비용의 참고 합계입니다.',
  estimateDeposit: '예약금은 위 총액에 포함되며, 별도로 더하는 비용이 아닙니다.',
  reservation: '예약금 합계', balance: '예약금 납부 후 예상 잔금',
  reservationStandard: amount => `기본 예약금은 1인 ${amount}이며, 1인 예상 총액이 이보다 적으면 별도 확인합니다.`,
  paymentConfirm: '별도 확인', balanceConfirm: '예약금 확인 후 산정',
  paymentPending: '규격·수량 확인 후 안내',
  paymentUnpriced: '견적 확인 후 안내',
  estimateFinal: '진료·검사·배송 등의 포함 범위와 최종 비용은 기관 확인 후 안내드립니다.',
  estimateDate: date => `가격 기준일 ${date}`,
 },
 zh: {
  invalid: '请检查需要的帮助、到访城市、日期和人数。',
  services: '请至少选择一项需要的帮助。',
  city: '请填写要到访的城市。',
  date: '请选择今天起两年内的日期，或勾选日期暂未确定。',
  arrival_date: '请填写真实的抵达中国日期；已经在中国的客人可以填写过去的抵达日期。',
  departure_date: '离开中国日期须为今天起两年内，且不能早于抵达日期。',
  dates_unknown: '请填写抵达或离开日期，或勾选行程日期未定；已填写日期时请取消未定选项。',
  people: '请填写实际需要协助的成人人数，范围为 1–20 人。',
  travelers: '请核对每位的规格与支数；如果所有人都不需要此项，请取消 Mounjaro 协助。',
  copied: '需求已复制，请在 Kakao 聊天中粘贴并自行发送。',
  opening: '需求已复制，正在打开 Kakao。请在聊天中粘贴并自行发送。',
  openFailed: '需求已复制，请点击下方 Kakao 链接，进入聊天后粘贴并发送。',
  copyFailed: '未能自动复制。请手动复制已选中的完整需求，再打开 Kakao。',
  preparing: '正在复制需求…',
  estimateTitle: '含服务的预计费用',
  estimateTotal: '预计合计', estimateSubtotal: '已选完整项目的小计',
  estimateEmpty: '规格或支数待确认', estimateExcluded: '不需要此项协助',
  estimateUnpriced: '需单独报价',
  estimateUnpricedCount: count => `${count} 位已完成规格与支数选择，该组合需单独报价。`,
  estimatePeople: '请先确认人数',
  estimatePerson: index => `同行人 ${index}`,
  estimateAmount: value => `${new Intl.NumberFormat('zh-CN').format(value)} 韩元`,
  estimatePending: count => `还有 ${count} 位的规格或支数未定，确认后才显示完整合计。`,
  estimateReady: count => `已按 ${count} 位分别计算。币种：韩元（KRW）。`,
  estimateScope: '参考金额包含药费＋翻译与协调服务费。',
  estimateDeposit: '预约金已包含在上述总额内，不会再额外相加。',
  reservation: '预约金合计', balance: '支付预约金后的预计尾款',
  reservationStandard: amount => `标准预约金每位 ${amount}；个人预计总额低于此金额时，预约金单独确认。`,
  paymentConfirm: '单独确认', balanceConfirm: '预约金确认后计算',
  paymentPending: '规格与支数确认后说明',
  paymentUnpriced: '报价确认后说明',
  estimateFinal: '诊疗、检查、配送等包含范围及最终费用，待机构确认后说明。',
  estimateDate: date => `价格基准日 ${date}`,
 },
};

/** Browser-only draft. It never submits a request, creates a receipt or saves data. */
export function bindCareHandoff(doc = document, {
 copyOnly = copyChannelBrief,
 copyAndOpen = copyInquiryAndOpenChat,
} = {}) {
 const form = doc.getElementById('care-request-form');
 if (!form) return;
 const language = form.dataset.language === 'zh' ? 'zh' : 'ko';
 const t = messages[language];
 const q = id => doc.getElementById(id);
 const services = [...form.querySelectorAll('input[name="services"]')];
 const city = q('care-request-city'), date = q('care-request-date');
 const unknown = q('care-request-unknown'), people = q('care-request-people');
 const arrival = q('care-request-arrival'), departure = q('care-request-departure');
 const tripUnknown = q('care-request-trip-unknown');
 const tripFeedback = q('care-request-trip-feedback');
 const hasTripDates = Boolean(arrival && departure && tripUnknown);
 const specs = q('care-request-specs'), travelers = q('care-request-travelers');
 const template = q('care-request-person-template');
 const preview = q('care-request-message'), feedback = q('care-request-feedback');
 const copyButton = q('care-request-copy-only'), openButton = q('care-request-copy-open');
 const estimate = q('care-request-estimate'), estimateRows = q('care-request-estimate-rows');
 const estimateLabel = q('care-request-estimate-label'), estimateTotal = q('care-request-estimate-total');
 const estimateStatus = q('care-request-estimate-status'), estimateDate = q('care-request-estimate-date');
 const reservation = q('care-request-estimate-reservation'), balance = q('care-request-estimate-balance');
 let busy = false;
 const drafts = [];

 function message(text = '', error = false) {
  feedback.textContent = text; feedback.hidden = !text;
  feedback.dataset.state = error ? 'error' : 'info';
 }
 function rememberPeople() {
  for (const [index, row] of [...travelers.children].entries()) {
   drafts[index] = {spec: row.querySelector('[data-person-spec]').value, quantity: row.querySelector('[data-person-quantity]').value};
  }
 }
 function syncPeople() {
  rememberPeople();
  const hasMedicine = services.some(input => input.value === 'mounjaro' && input.checked);
  specs.hidden = !hasMedicine;
  const count = /^\d+$/.test(people.value) ? Number(people.value) : 0;
  if (!hasMedicine || !Number.isInteger(count) || count < 1 || count > 20) return;
  if (travelers.children.length !== count) {
   travelers.replaceChildren();
   for (let index = 0; index < count; index++) {
    const row = template.content.firstElementChild.cloneNode(true);
    row.querySelector('[data-person-heading]').textContent = `${travelers.dataset.personLabel} ${index + 1}`;
    const spec = row.querySelector('[data-person-spec]'), quantity = row.querySelector('[data-person-quantity]');
    spec.id = `care-request-spec-${index + 1}`; quantity.id = `care-request-quantity-${index + 1}`;
    spec.name = `traveler_spec_${index + 1}`; quantity.name = `traveler_quantity_${index + 1}`;
    row.querySelector('[data-spec-label]').htmlFor = spec.id;
    row.querySelector('[data-quantity-label]').htmlFor = quantity.id;
    spec.value = drafts[index]?.spec || 'unsure'; quantity.value = drafts[index]?.quantity || 'unsure';
    travelers.append(row);
   }
  }
  for (const row of travelers.children) {
   const spec = row.querySelector('[data-person-spec]'), quantity = row.querySelector('[data-person-quantity]');
   quantity.disabled = spec.value === 'none';
   if (quantity.disabled) quantity.value = 'unsure';
  }
 }
 function read() {
  return {
   language, services: services.filter(input => input.checked).map(input => input.value),
   city: city.value, date: date?.value || '', date_unknown: unknown?.checked || false, people: people.value,
   ...(hasTripDates ? {arrival_date: arrival.value, departure_date: departure.value, dates_unknown: tripUnknown.checked} : {}),
   travelers: [...travelers.children].map(row => ({spec: row.querySelector('[data-person-spec]').value, quantity: row.querySelector('[data-person-quantity]').value})),
  };
 }
 function quoteFor(value) {
  if (!value.services.includes('mounjaro')) return null;
  const count = typeof value.people === 'number' ? value.people : typeof value.people === 'string' && /^\d+$/.test(value.people) ? Number(value.people) : 0;
  if (!Number.isInteger(count) || count < 1 || count > 20 || value.travelers.length !== count) return null;
  return evaluateCareEstimate(value.travelers);
 }
 function rowAmount(row) {
  return row.status === 'excluded' ? t.estimateExcluded : row.status === 'unpriced' ? t.estimateUnpriced
   : row.amountKRW === null ? t.estimateEmpty : t.estimateAmount(row.amountKRW);
 }
 function pendingNotes(quote) {
  const missingCount = quote.pendingCount - quote.unpricedCount;
  return [missingCount ? t.estimatePending(missingCount) : '',
   quote.unpricedCount ? t.estimateUnpricedCount(quote.unpricedCount) : ''].filter(Boolean).join(' ');
 }
 function pendingAmount(quote) {
  return quote.unpricedCount ? t.estimateUnpriced : t.estimateEmpty;
 }
 function updateEstimate(value) {
  if (!estimate || !estimateRows || !estimateLabel || !estimateTotal || !estimateStatus) return;
  estimate.hidden = !value.services.includes('mounjaro');
  estimateRows.replaceChildren();
  estimateLabel.textContent = t.estimateTotal;
  estimateStatus.textContent = '';
  if (estimateDate) estimateDate.textContent = t.estimateDate(CARE_QUOTE_DATE);
  const quote = quoteFor(value);
  const payment = quote ? paymentText(quote) : {reservation: t.estimatePeople, balance: t.estimatePeople};
  if (reservation) reservation.textContent = payment.reservation;
  if (balance) balance.textContent = payment.balance;
  if (!quote) { estimateTotal.textContent = t.estimatePeople; estimate.dataset.state = 'pending'; return; }
  for (const row of quote.rows) {
   const line = doc.createElement('div'), person = doc.createElement('span'), amount = doc.createElement('strong');
   line.className = 'care-estimate-row';
   person.textContent = t.estimatePerson(row.person);
   amount.textContent = rowAmount(row);
   line.append(person, amount); estimateRows.append(line);
  }
  if (quote.totalKRW !== null) {
   estimateTotal.textContent = t.estimateAmount(quote.totalKRW);
   estimateStatus.textContent = t.estimateReady(quote.pricedCount);
   estimate.dataset.state = 'complete';
  } else if (quote.pricedCount) {
   estimateLabel.textContent = t.estimateSubtotal;
   estimateTotal.textContent = t.estimateAmount(quote.subtotalKRW);
   estimateStatus.textContent = pendingNotes(quote);
   estimate.dataset.state = 'partial';
  } else {
   estimateTotal.textContent = quote.pendingCount ? pendingAmount(quote) : t.estimateExcluded;
   estimateStatus.textContent = pendingNotes(quote);
   estimate.dataset.state = quote.unpricedCount ? 'unpriced' : 'pending';
  }
 }
 function paymentText(quote) {
  const payment = evaluateCarePayment(quote);
  if (payment.status === 'ready') return {
   reservation: t.estimateAmount(payment.depositKRW), balance: t.estimateAmount(payment.balanceKRW),
  };
  if (payment.status === 'confirm') return {reservation: t.paymentConfirm, balance: t.balanceConfirm};
  const pending = payment.status === 'excluded' ? t.estimateExcluded : quote.unpricedCount ? t.paymentUnpriced : t.paymentPending;
  return {reservation: pending, balance: pending};
 }
 function requestText(value, {draft = false} = {}) {
  const text = draft ? formatCareRequestDraft(value) : formatCareRequest(value), quote = quoteFor(value);
  if (!text || !quote || quote.excludedCount === quote.rows.length) return text;
  const lines = ['', `[${t.estimateTitle}]`, ...quote.rows.filter(row => row.status !== 'excluded').map(row => `${t.estimatePerson(row.person)}: ${rowAmount(row)}`)];
  lines.push(`${quote.totalKRW === null && quote.pricedCount ? t.estimateSubtotal : t.estimateTotal}: ${quote.pricedCount ? t.estimateAmount(quote.totalKRW ?? quote.subtotalKRW) : pendingAmount(quote)}`);
  if (quote.pendingCount) lines.push(pendingNotes(quote));
  const payment = paymentText(quote);
  lines.push(`${t.reservation}: ${payment.reservation}`, `${t.balance}: ${payment.balance}`,
   t.reservationStandard(t.estimateAmount(CARE_RESERVATION_PER_PERSON_KRW)));
  lines.push(t.estimateScope, t.estimateDeposit, t.estimateFinal, t.estimateDate(CARE_QUOTE_DATE));
  return [text, ...lines].join('\n');
 }
 function update() {
  if (busy) return;
  // Checking "unknown" must never erase a date. Contradicting selections are
  // reported by validation so guests can decide which information to retain.
  if (date) {
   date.disabled = Boolean(unknown?.checked); date.required = !hasTripDates && !unknown?.checked;
   date.min = chinaToday(); date.max = maxTravelDate();
  }
  if (hasTripDates) {
   arrival.min = '1900-01-01'; arrival.max = maxTravelDate();
   departure.min = chinaToday(); departure.max = maxTravelDate();
   arrival.required = false; departure.required = false;
   arrival.disabled = tripUnknown.checked; departure.disabled = tripUnknown.checked;
  }
  for (const input of form.querySelectorAll('input, select')) input.removeAttribute('aria-invalid');
  syncPeople();
  const value = read();
  updateEstimate(value);
  const checked = validateCareRequest(value);
  preview.value = checked.valid ? requestText(checked.value) : requestText(value, {draft: true});
  const dateConflict = checked.errors.dates_unknown === 'conflict' ? tripUnknown
   : checked.errors.date === 'conflict' ? unknown : null;
  if (tripFeedback) {
   tripFeedback.hidden = dateConflict !== tripUnknown || !dateConflict;
   tripFeedback.textContent = dateConflict === tripUnknown && dateConflict ? t.dates_unknown : '';
   tripFeedback.dataset.state = 'error';
  }
  if (dateConflict) {
   dateConflict.setAttribute('aria-invalid', 'true');
   if (dateConflict === tripUnknown && tripFeedback) message();
   else message(t[dateConflict === tripUnknown ? 'dates_unknown' : 'date'], true);
  } else message();
 }
 function invalid(checked) {
  const key = ['services', 'city', 'arrival_date', 'departure_date', 'dates_unknown', 'date', 'people', 'travelers'].find(name => checked.errors[name]);
  const field = key === 'services' ? services[0] : key === 'city' ? city : key === 'date' ? (unknown?.checked ? unknown : date)
   : key === 'arrival_date' ? (tripUnknown?.checked ? tripUnknown : arrival)
   : key === 'departure_date' ? (tripUnknown?.checked ? tripUnknown : departure)
   : key === 'dates_unknown' ? tripUnknown : key === 'people' ? people : travelers.querySelector('select');
  message(t[key] || t.invalid, true);
  // Optional packaging must reveal its invalid control before focusing it.
  for (let disclosure = field?.closest?.('details'); disclosure; disclosure = disclosure.parentElement?.closest?.('details')) disclosure.open = true;
  field?.setAttribute('aria-invalid', 'true'); field?.focus();
 }
 async function copy(openChat) {
  if (busy) return;
  update();
  const checked = validateCareRequest(read());
  if (!checked.valid) { invalid(checked); return; }
  const snapshot = requestText(checked.value);
  preview.value = snapshot;
  busy = true;
  const controls = [...form.querySelectorAll('input, select, button')];
  const disabled = controls.map(input => input.disabled);
  controls.forEach(input => { input.disabled = true; });
  form.setAttribute('aria-busy', 'true'); message(t.preparing);
  try {
   const result = openChat ? await copyAndOpen(snapshot) : {copied: await copyOnly(snapshot), opened: false};
   if (!result.copied) {
    message(t.copyFailed, true); { const disclosure = preview.closest?.('details'); if (disclosure) disclosure.open = true; preview.focus(); preview.select(); }
   } else message(openChat ? (result.opened ? t.opening : t.openFailed) : t.copied);
  } catch {
   message(t.copyFailed, true); { const disclosure = preview.closest?.('details'); if (disclosure) disclosure.open = true; preview.focus(); preview.select(); }
  } finally {
   controls.forEach((input, index) => { input.disabled = disabled[index]; });
   busy = false; form.removeAttribute('aria-busy');
  }
 }
 form.addEventListener('input', update);
 form.addEventListener('change', update);
 form.addEventListener('submit', event => { event.preventDefault(); void copy(true); });
 copyButton.addEventListener('click', () => { void copy(false); });
 for (const link of doc.querySelectorAll('[data-care-choose]')) {
  link.addEventListener('click', () => {
   if (busy) return;
   const field = services.find(input => input.value === link.dataset.careChoose);
   if (field) { field.checked = true; update(); }
  });
 }
 copyButton.disabled = false; openButton.disabled = false; update();
 return {update};
}

if (typeof document !== 'undefined') {
 bindCareHandoff();
 for (const link of document.querySelectorAll('a[href="#medicine-info"]')) {
  link.addEventListener('click', () => {
   const detail = document.getElementById('medicine-info');
   if (detail) detail.open = true;
  });
 }
 for (const link of document.querySelectorAll('[data-care-open-email]')) {
  link.addEventListener('click', () => {
   const section = document.querySelector('.care-email-fallback');
   if (section) section.open = true;
  });
 }
}

