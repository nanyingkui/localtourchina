// Customer-facing reference totals approved on this date. No supplier costs,
// margins, exchange assumptions, customer records or payment instructions here.
export const CARE_QUOTE_DATE = '2026-11-29';
export const CARE_QUOTE_KAKAO_URL = 'https://pf.kakao.com/_hvrmn/chat';
export const CARE_QUOTE_PRICES = Object.freeze({
  10: Object.freeze([149000, 269000, 349000]),
  20: Object.freeze([249000, 459000, 639000]),
  30: Object.freeze([289000, 549000, 779000]),
  40: Object.freeze([339000, 639000, 909000]),
});
const specs = Object.freeze([10, 20, 30, 40]);
const amount = value => new Intl.NumberFormat('en-US').format(value);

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

export function buildCareQuote(people, language = 'ko') {
  const quote = evaluateCareQuote(people), zh = language === 'zh';
  const lines = zh ? [
    'Local Tour Care · 参考报价',
    `价格基准日：${CARE_QUOTE_DATE} · 币种：韩元 KRW`,
    `人数：${quote.rows.length} 位成人；每位、每次办理分别计价。`,
    '以下为药费＋服务居间费＋翻译费的合计参考金额。',
    '',
  ] : [
    'Local Tour Care · 참고 견적',
    `가격 기준일: ${CARE_QUOTE_DATE} · 통화: 대한민국 원 KRW`,
    `인원: 성인 ${quote.rows.length}명 · 1인별·1회 진행 기준으로 계산합니다.`,
    '아래 금액은 약품 비용 + 조율·중개 서비스 비용 + 통번역 비용의 참고 합계입니다.',
    '',
  ];
  for (const row of quote.rows) {
    const specification = row.totalMg === null ? (zh ? '规格待确认' : '규격 확인 필요') : zh
      ? `每支总量 ${row.totalMg} mg（标示每次 ${row.perDoseMg} mg × 4 次）`
      : `펜 1개 총함량 ${row.totalMg} mg (표시 용량 1회 ${row.perDoseMg} mg × 4회)`;
    const quantity = row.quantity === null ? (zh ? '支数待确认' : '수량 확인 필요') : zh ? `${row.quantity} 支` : `${row.quantity}개`;
    const price = row.amountKRW === null ? (zh ? '金额待确认' : '금액 확인 필요') : `${amount(row.amountKRW)}${zh ? ' 韩元' : '원'}`;
    lines.push(`${zh ? '第 ' + row.person + ' 位' : row.person + '번 방문자'}：${specification} · ${quantity} — ${price}`);
  }
  lines.push('');
  if (quote.totalKRW !== null) lines.push(`${zh ? '参考合计' : '참고 합계'}：${amount(quote.totalKRW)}${zh ? ' 韩元' : '원'}`);
  else {
    if (quote.pricedCount) lines.push(`${zh ? '可计算项目参考小计' : '계산 가능한 항목의 참고 소계'}：${amount(quote.subtotalKRW)}${zh ? ' 韩元' : '원'}`);
    lines.push(zh ? `仍有 ${quote.pendingCount} 位的规格或支数待确认，暂不提供完整合计。`
      : `${quote.pendingCount}명의 규격 또는 수량 확인이 필요하여 전체 합계는 아직 안내하지 않습니다.`);
  }
  lines.push('', ...(zh ? [
    '规格说明仅用于核对包装，不构成用药或调量建议。实际规格、数量与能否办理，须经医师诊疗和药房确认。',
    '诊疗、检查及配送、包装等项目的发生情况和包含范围，将在最终明细中列明；新增费用经你同意后办理。',
    '最终报价会列明实际机构、收费项目与收款主体、交付条件、有效期，以及付款、取消和退款条件。',
    '本参考报价不是处方、订单或收款确认。',
  ] : [
    '규격 표시는 포장 확인용이며 투약이나 용량 조절 안내가 아닙니다. 실제 규격·수량과 진행 가능 여부는 의사 진료와 약국 확인 후 안내합니다.',
    '진료·검사 및 배송·포장 등의 발생 여부와 포함 범위는 최종 내역에 표시합니다. 추가 비용은 동의 후 진행합니다.',
    '최종 견적에는 실제 기관, 비용 항목과 수납 주체, 수령 조건, 유효기간, 결제·취소·환불 조건을 안내합니다.',
    '이 참고 견적은 처방전, 주문 확인서 또는 입금 확인서가 아닙니다.',
  ]));
  return lines.join('\n');
}

// Call only from the existing authenticated administrator workspace. This tool
// deliberately accepts no API, session, inquiry or customer-record dependency.
export function bindAdminCareQuote({host, writeClipboard = text => {
  if (typeof globalThis.navigator?.clipboard?.writeText !== 'function') throw new Error('clipboard-unavailable');
  return globalThis.navigator.clipboard.writeText(text);
}, timeoutMs = 5000} = {}) {
  if (!host) throw new TypeError('Care 报价工具缺少已登录的工作台容器。');
  const doc = host.ownerDocument, element = (tag, className = '', text = '') => {
    const node = doc.createElement(tag);if (className) node.className = className;if (text) node.textContent = text;return node;
  };
  const option = (value, text) => {const node = element('option', '', text);node.value = String(value);return node;};
  const field = (text, input) => {const label = element('label', '', text);label.append(input);return label;};
  const button = (text, className = '') => {const node = element('button', className, text);node.type = 'button';return node;};
  let people = Array.from({length: 20}, () => ({totalMg: '', quantity: ''}));
  let revision = 0, disposed = false, copying = false;
  const section = element('details', 'admin-care-quote');section.id = 'admin-care-quote';
  section.append(element('summary', '', 'Care 参考报价 · 复制到 Kakao'));
  const body = element('div', 'admin-care-quote-body');section.append(body);
  body.append(element('p', 'admin-section-help', `价格基准日 ${CARE_QUOTE_DATE}。每位分别计价；多人不能套用单人的多支档位。先核对客人需求，再复制给对应客人。本工具不读取或修改订单。`));
  const toolbar = element('div', 'admin-care-quote-controls');
  const count = element('select');count.id = 'admin-care-quote-count';
  for (let value = 1; value <= 20; value++) count.append(option(value, `${value} 位`));count.value = '1';
  const language = element('select');language.id = 'admin-care-quote-language';
  language.append(option('ko', '한국어 · 韩语'), option('zh', '中文'));language.value = 'ko';
  toolbar.append(field('需要报价的成人人数', count), field('发给客人的语言', language));body.append(toolbar);
  body.append(element('p', 'admin-section-help', '10–40 mg 指每支包装总含量；下方每次标示剂量仅用于规格核对。不同规格混用、超出当前档位或其他未确定项目请人工核价，本工具不推荐用量。'));
  const rows = element('div', 'admin-care-quote-people');body.append(rows);
  const total = element('p', 'admin-care-quote-total');total.id = 'admin-care-quote-total';total.setAttribute('aria-live', 'polite');body.append(total);
  const preview = element('textarea', 'admin-care-quote-preview');preview.id = 'admin-care-quote-preview';preview.readOnly = true;preview.rows = 12;preview.spellcheck = false;
  body.append(field('发给客人的完整报价草稿', preview));
  const actions = element('div', 'actions');
  const copy = button('复制报价全文');copy.id = 'admin-care-quote-copy';
  const channel = element('a', 'admin-care-quote-channel', '打开现有 Kakao Channel（新窗口）');
  channel.href = CARE_QUOTE_KAKAO_URL;channel.target = '_blank';channel.rel = 'noopener noreferrer';channel.referrerPolicy = 'no-referrer';
  const clear = button('清空本页报价', 'secondary');clear.id = 'admin-care-quote-clear';
  actions.append(copy, channel, clear);body.append(actions);
  const feedback = element('p', 'admin-care-quote-feedback');feedback.id = 'admin-care-quote-feedback';feedback.setAttribute('role', 'status');feedback.setAttribute('aria-live', 'polite');feedback.hidden = true;body.append(feedback);
  body.append(element('p', 'admin-section-help', '复制不会发消息。请在 Kakao 管理端打开对应客人的对话，粘贴并自行发送。上方频道链接是公开咨询入口，不会自动定位客户。报价草稿不自动保存，刷新或退出登录后清空。'));
  host.prepend(section);
  const current = () => people.slice(0, Number(count.value));
  function update() {
    revision++;feedback.textContent = '';feedback.hidden = true;
    const quote = evaluateCareQuote(current());
    total.textContent = quote.totalKRW !== null ? `参考合计：${amount(quote.totalKRW)} 韩元 · ${quote.rows.length} 位分别计价` : quote.pricedCount
      ? `可计算项目参考小计：${amount(quote.subtotalKRW)} 韩元；另有 ${quote.pendingCount} 位待确认，尚无完整合计。`
      : `参考金额待确认：请为 ${quote.pendingCount} 位选择规格和支数。`;
    preview.value = buildCareQuote(current(), language.value);preview.lang = language.value;
  }
  function renderPeople() {
    rows.replaceChildren();
    current().forEach((person, index) => {
      const row = element('fieldset', 'admin-care-quote-person');row.append(element('legend', '', `第 ${index + 1} 位`));
      const grid = element('div', 'admin-care-quote-person-fields');
      const specification = element('select');specification.id = `admin-care-quote-spec-${index}`;specification.append(option('', '规格待确认'));
      for (const spec of specs) specification.append(option(spec, `每支总量 ${spec} mg · 标示每次 ${spec / 4} mg × 4 次`));specification.value = person.totalMg;
      const quantity = element('select');quantity.id = `admin-care-quote-quantity-${index}`;quantity.append(option('', '支数待确认'));
      for (let value = 1; value <= 3; value++) quantity.append(option(value, `${value} 支`));quantity.value = person.quantity;
      const price = element('p', 'admin-care-quote-person-price');
      const showPrice = () => {const result = evaluateCareQuote([person]).rows[0];price.textContent = result.amountKRW === null ? '本位金额待确认' : `本位参考合计：${amount(result.amountKRW)} 韩元`;};
      for (const [control, key] of [[specification, 'totalMg'], [quantity, 'quantity']]) control.addEventListener('change', () => {person[key] = control.value;showPrice();update();});
      grid.append(field('每支包装总含量', specification), field('本位需要的支数', quantity));row.append(grid, price);showPrice();rows.append(row);
    });
  }
  count.addEventListener('change', () => {renderPeople();update();});language.addEventListener('change', update);
  clear.addEventListener('click', () => {people = Array.from({length: 20}, () => ({totalMg: '', quantity: ''}));count.value = '1';language.value = 'ko';renderPeople();update();count.focus();});
  copy.addEventListener('click', async () => {
    if (disposed || copying) return;
    copying = true;copy.disabled = true;feedback.hidden = true;
    const snapshot = preview.value, version = revision;let timer, copied = false;
    try {
      await Promise.race([Promise.resolve().then(() => writeClipboard(snapshot)), new Promise((_, reject) => {timer = setTimeout(() => reject(new Error('clipboard-timeout')), timeoutMs);})]);copied = true;
    } catch { /* Keep the visible draft available for manual copy. */ }
    finally {clearTimeout(timer);copying = false;if (!disposed) copy.disabled = false;}
    if (disposed) return;
    if (version !== revision) feedback.textContent = '配置已变更，请重新复制最新报价；之前的报价可能已进入剪贴板。';
    else if (copied) feedback.textContent = '报价全文已复制。请核对对应客人的对话，粘贴并自行发送；尚未发送消息。';
    else {feedback.textContent = '未能自动复制。请长按或手动复制上方报价全文，再到对应客人的对话粘贴发送。';preview.focus();preview.select();}
    feedback.hidden = false;
  });
  renderPeople();update();
  return {destroy() {disposed = true;revision++;people = [];preview.value = '';feedback.textContent = '';rows.replaceChildren();section.replaceChildren();section.remove();}};
}
