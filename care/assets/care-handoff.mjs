import {validateCareRequest, formatCareRequest} from './care-request.mjs?v=49beb2d84966';
import {chinaToday, maxTravelDate} from './care-validation.mjs?v=49beb2d84966';
import {copyChannelBrief, copyInquiryAndOpenChat} from './care-chat-handoff.mjs?v=49beb2d84966';

const messages = {
 ko: {
  invalid: '필요한 도움, 방문 도시, 날짜와 인원을 확인해 주세요.',
  services: '필요한 도움을 한 가지 이상 선택해 주세요.',
  city: '방문할 도시를 입력해 주세요.',
  date: '오늘부터 2년 이내 날짜를 선택하거나 날짜 미정에 체크해 주세요.',
  people: '실제로 도움이 필요한 성인 인원을 1~20명으로 입력해 주세요.',
  travelers: '각 방문객의 규격·수량을 확인해 주세요. 해당 문의가 아무도 없으면 마운자로 선택을 해제해 주세요.',
  copied: '복사했습니다. 카카오톡에 붙여 넣고 직접 보내 주세요.',
  opening: '복사했습니다. 카카오톡을 여는 중입니다. 채팅창에 붙여 넣고 직접 보내 주세요.',
  openFailed: '내용은 복사했습니다. 아래 카카오톡 링크를 눌러 붙여 넣고 보내 주세요.',
  copyFailed: '자동 복사를 완료하지 못했습니다. 선택된 문의 내용을 직접 복사한 뒤 카카오톡을 열어 주세요.',
  preparing: '문의 내용을 복사하는 중…',
 },
 zh: {
  invalid: '请检查需要的帮助、到访城市、日期和人数。',
  services: '请至少选择一项需要的帮助。',
  city: '请填写要到访的城市。',
  date: '请选择今天起两年内的日期，或勾选日期暂未确定。',
  people: '请填写实际需要协助的成人人数，范围为 1–20 人。',
  travelers: '请核对每位的规格与支数；如果所有人都不需要此项，请取消 Mounjaro 协助。',
  copied: '需求已复制，请在 Kakao 聊天中粘贴并自行发送。',
  opening: '需求已复制，正在打开 Kakao。请在聊天中粘贴并自行发送。',
  openFailed: '需求已复制，请点击下方 Kakao 链接，进入聊天后粘贴并发送。',
  copyFailed: '未能自动复制。请手动复制已选中的完整需求，再打开 Kakao。',
  preparing: '正在复制需求…',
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
 const specs = q('care-request-specs'), travelers = q('care-request-travelers');
 const template = q('care-request-person-template');
 const preview = q('care-request-message'), feedback = q('care-request-feedback');
 const copyButton = q('care-request-copy-only'), openButton = q('care-request-copy-open');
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
   city: city.value, date: date.value, date_unknown: unknown.checked, people: people.value,
   travelers: [...travelers.children].map(row => ({spec: row.querySelector('[data-person-spec]').value, quantity: row.querySelector('[data-person-quantity]').value})),
  };
 }
 function update() {
  if (busy) return;
  if (unknown.checked) date.value = '';
  date.disabled = unknown.checked; date.required = !unknown.checked;
  date.min = chinaToday(); date.max = maxTravelDate();
  for (const input of form.querySelectorAll('input, select')) input.removeAttribute('aria-invalid');
  syncPeople();
  const checked = validateCareRequest(read());
  preview.value = checked.valid ? formatCareRequest(checked.value) : '';
  message();
 }
 function invalid(checked) {
  const key = ['services', 'city', 'date', 'people', 'travelers'].find(name => checked.errors[name]);
  const field = key === 'services' ? services[0] : key === 'city' ? city : key === 'date' ? (unknown.checked ? unknown : date) : key === 'people' ? people : travelers.querySelector('select');
  message(t[key] || t.invalid, true);
  field?.setAttribute('aria-invalid', 'true'); field?.focus();
 }
 async function copy(openChat) {
  if (busy) return;
  update();
  const checked = validateCareRequest(read());
  if (!checked.valid) { invalid(checked); return; }
  const snapshot = formatCareRequest(checked.value);
  preview.value = snapshot;
  busy = true;
  const controls = [...form.querySelectorAll('input, select, button')];
  const disabled = controls.map(input => input.disabled);
  controls.forEach(input => { input.disabled = true; });
  form.setAttribute('aria-busy', 'true'); message(t.preparing);
  try {
   const result = openChat ? await copyAndOpen(snapshot) : {copied: await copyOnly(snapshot), opened: false};
   if (!result.copied) {
    message(t.copyFailed, true); preview.focus(); preview.select();
   } else message(openChat ? (result.opened ? t.opening : t.openFailed) : t.copied);
  } catch {
   message(t.copyFailed, true); preview.focus(); preview.select();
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

if (typeof document !== 'undefined') bindCareHandoff();
