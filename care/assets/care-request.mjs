import {chinaToday, maxTravelDate} from './care-validation.mjs?v=75b7491914d0';
import {CARE_REQUEST_QUANTITIES} from './care-pricing.mjs?v=75b7491914d0';

export const REQUEST_SERVICES = Object.freeze([
  'mounjaro', 'appointment', 'interpretation', 'pharmacy', 'delivery',
]);

// Packaging facts, not a dose recommendation or a legal purchase limit.
export const MOUNJARO_SPECS = Object.freeze([
  {id: 'pen10', totalMg: 10, doseMg: 2.5},
  {id: 'pen20', totalMg: 20, doseMg: 5},
  {id: 'pen30', totalMg: 30, doseMg: 7.5},
  {id: 'pen40', totalMg: 40, doseMg: 10},
].map(spec => Object.freeze(spec)));

const travelerSpecs = ['unsure', 'none', ...MOUNJARO_SPECS.map(spec => spec.id)];

const requestCopy = {
  ko: {
    greeting: '안녕하세요. 중국 방문 중 아래 도움을 문의드립니다.',
    services: '희망 지원',
    serviceLabels: {
      mounjaro: '마운자로 관련 의료기관·약국 소통',
      appointment: '진료 예약 문의',
      interpretation: '한중 통역·번역',
      pharmacy: '약국 문의',
      delivery: '중국 내 배송·본인 수령 문의',
    },
    city: '방문 도시',
    date: '도움이 필요한 날짜',
    arrivalDate: '중국 도착일',
    departureDate: '중국 출국일',
    unknownDate: '아직 미정',
    pending: '확인 필요',
    reviewInput: '입력 내용 확인 필요',
    noMedicine: '해당 문의 없음',
    peopleFirst: '인원을 확인하면 각 방문객의 규격·수량이 반영됩니다.',
    people: '성인 인원',
    peopleValue: count => `${count}명`,
    travelers: '마운자로 문의 내용 (각 방문객의 희망 사항)',
    traveler: index => `방문객 ${index}`,
    unknownSpec: '규격 미정',
    spec: spec => `펜 1개 총 ${spec.totalMg} mg (고정 4회분, 1회분 ${spec.doseMg} mg)`,
    unknownQuantity: '수량 미정',
    quantity: count => `희망 수량 ${count}개`,
    travelerNote: '위 내용은 문의를 위한 희망 사항이며, 실제 처방과 구매 가능 여부는 의료기관·약국 확인 후 결정됩니다.',
    request: '지원 가능 여부와 진행 절차, 전체 견적을 안내해 주세요.',
    breakdown: '진료·약국 비용과 통역·조율 비용 등 실제 발생하는 항목을 구분해 알려 주세요.',
    prescriptionCheck: '진료 후 기관이 발급한 본인 처방을 잔금 납부 전에 확인하는 절차도 안내해 주세요.',
    status: '이 메시지는 문의이며, 처방이나 구매 확정을 뜻하지 않습니다.',
  },
  zh: {
    greeting: '您好，我想咨询来华期间的以下协助。',
    services: '需要的协助',
    serviceLabels: {
      mounjaro: 'Mounjaro（穆峰达）相关医疗机构与药房沟通',
      appointment: '就医预约沟通',
      interpretation: '中韩口译与翻译',
      pharmacy: '药房咨询沟通',
      delivery: '中国境内配送与本人收取沟通',
    },
    city: '到访城市',
    date: '需要协助的日期',
    arrivalDate: '抵达中国日期',
    departureDate: '离开中国日期',
    unknownDate: '尚未确定',
    pending: '待确认',
    reviewInput: '请核对输入内容',
    noMedicine: '不需要此项协助',
    peopleFirst: '确认人数后，将逐位整理规格与支数。',
    people: '成人人数',
    peopleValue: count => `${count} 人`,
    travelers: 'Mounjaro 希望咨询的规格与支数（按人填写）',
    traveler: index => `同行人 ${index}`,
    unknownSpec: '规格待确认',
    spec: spec => `每支总量 ${spec.totalMg} mg（固定 4 针，每针 ${spec.doseMg} mg）`,
    unknownQuantity: '支数待确认',
    quantity: count => `希望咨询 ${count} 支`,
    travelerNote: '以上为咨询意向，具体处方与可购买情况由医疗机构、药房确认。',
    request: '请告知能否安排、办理流程及完整总报价。',
    breakdown: '请分别列明诊疗、药房、翻译和协调等实际发生的费用。',
    prescriptionCheck: '请同时说明：本人问诊后，如何在支付尾款前核对机构开具的真实处方。',
    status: '本信息仅为咨询，不代表处方或购买已确认。',
  },
};

const text = value => typeof value === 'string' ? value.trim() : '';
const tripFields = ['arrival_date', 'departure_date', 'dates_unknown'];
const hasTripDates = value => tripFields.some(key => Object.hasOwn(value, key));
const isCalendarDate = value => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '1900-01-01') return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

/** Validate a local draft. Only the returned allowlisted fields may enter its message. */
export function validateCareRequest(raw, now = new Date()) {
  const input = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const submittedServices = Array.isArray(input.services) ? Array.from(input.services) : [];
  const peopleText = text(input.people);
  const people = typeof input.people === 'number' ? input.people
    : /^\d+$/.test(peopleText) ? Number(peopleText) : NaN;
  const value = {
    language: input.language,
    services: [...new Set(submittedServices.filter(service => REQUEST_SERVICES.includes(service)))],
    city: text(input.city),
    date: text(input.date),
    date_unknown: input.date_unknown === true,
    people,
  };
  const errors = {};
  // Existing single-day callers keep the same normalized shape. The optional
  // trip dates are local draft fields only; they never imply a reservation.
  const usesTripDates = hasTripDates(input);
  if (usesTripDates) {
    value.arrival_date = text(input.arrival_date);
    value.departure_date = text(input.departure_date);
    value.dates_unknown = input.dates_unknown === true;
    for (const field of ['arrival_date', 'departure_date']) {
      if (input[field] !== undefined && typeof input[field] !== 'string') errors[field] = 'invalid';
      else if (value[field] && (!isCalendarDate(value[field]) || value[field] > maxTravelDate(now)
        || (field === 'departure_date' && value[field] < chinaToday(now)))) errors[field] = 'invalid';
    }
    if (input.dates_unknown !== undefined && typeof input.dates_unknown !== 'boolean') {
      errors.dates_unknown = 'invalid';
    } else if (value.dates_unknown && (value.arrival_date || value.departure_date)) {
      errors.dates_unknown = 'conflict';
    } else if (!value.dates_unknown && !value.arrival_date && !value.departure_date) {
      errors.dates_unknown = 'required';
    }
    if (!errors.arrival_date && !errors.departure_date && value.arrival_date && value.departure_date
      && value.departure_date < value.arrival_date) errors.departure_date = 'order';
  }

  if (!['ko', 'zh'].includes(value.language)) errors.language = 'invalid';
  if (input.services === undefined || (Array.isArray(input.services) && !submittedServices.length)) {
    errors.services = 'required';
  } else if (!Array.isArray(input.services) || submittedServices.some(service => !REQUEST_SERVICES.includes(service))) {
    errors.services = 'invalid';
  }
  if (!value.services.length && !errors.services) errors.services = 'required';

  // No fixed city catalogue: support actual city names in either language.
  // Reject line breaks/invisible controls so a city cannot inject message fields.
  if (!value.city || [...value.city].length > 80 || /[\p{Cc}\p{Cf}\u2028\u2029<>]/u.test(value.city)) {
    errors.city = 'invalid';
  }
  if (!Number.isInteger(people) || people < 1 || people > 20) errors.people = 'invalid';

  // Remove stale product choices entirely when the related service is unselected.
  if (value.services.includes('mounjaro')) {
    const submittedTravelers = Array.isArray(input.travelers) ? input.travelers : [];
    if (!Array.isArray(input.travelers) || submittedTravelers.length !== people
      || submittedTravelers.length < 1 || submittedTravelers.length > 20) {
      errors.travelers = 'invalid';
    }
    value.travelers = Array.from(submittedTravelers.slice(0, 20), traveler => {
      if (!traveler || typeof traveler !== 'object' || Array.isArray(traveler)) {
        errors.travelers = 'invalid';
        return {spec: 'unsure', quantity: 'unsure'};
      }
      const requestedSpec = traveler.spec === undefined ? 'unsure' : traveler.spec;
      if (!travelerSpecs.includes(requestedSpec)) errors.travelers = 'invalid';
      const spec = travelerSpecs.includes(requestedSpec) ? requestedSpec : 'unsure';
      if (spec === 'none') return {spec, quantity: 'unsure'};

      const requestedQuantity = traveler.quantity === undefined ? 'unsure' : traveler.quantity;
      const quantityText = text(requestedQuantity);
      const count = typeof requestedQuantity === 'number' ? requestedQuantity
        : /^\d+$/.test(quantityText) ? Number(quantityText) : NaN;
      const knownCount = CARE_REQUEST_QUANTITIES.includes(count);
      if (requestedQuantity !== 'unsure' && !knownCount) errors.travelers = 'invalid';
      return {spec, quantity: knownCount ? count : 'unsure'};
    });
    if (!errors.travelers && value.travelers.every(traveler => traveler.spec === 'none')) {
      errors.travelers = 'conflict';
    }
  }

  const invalidDateType = input.date !== undefined && typeof input.date !== 'string';
  const invalidUnknownType = input.date_unknown !== undefined && typeof input.date_unknown !== 'boolean';
  if (invalidDateType || invalidUnknownType) {
    errors.date = 'invalid';
  } else if (value.date_unknown) {
    if (value.date) errors.date = 'conflict';
  } else if (value.date || !usesTripDates) {
    if (!isCalendarDate(value.date)
      || value.date < chinaToday(now)
      || value.date > maxTravelDate(now)) {
      errors.date = 'invalid';
    }
  }

  return {valid: Object.keys(errors).length === 0, errors, value};
}

/** Format the value from a successful validation; this neither sends nor saves it. */
export function formatCareRequest(value) {
  return renderCareRequest(value);
}

/** Show an allowlisted local draft before all required inputs are complete. */
export function formatCareRequestDraft(raw, now = new Date()) {
  const {value, errors} = validateCareRequest(raw, now);
  if (!value.services.length || !requestCopy[value.language]) return '';
  return renderCareRequest(value, {draft: true, errors});
}

function renderCareRequest(value, {draft = false, errors = {}} = {}) {
  const t = requestCopy[value.language];
  if (!t || !Array.isArray(value.services) || !value.services.length
    || value.services.some(service => !REQUEST_SERVICES.includes(service))) {
    throw new TypeError('A validated Care request is required.');
  }
  let travelerLines = [];
  if (value.services.includes('mounjaro')) {
    if (!draft && (!Array.isArray(value.travelers) || value.travelers.length !== value.people
      || value.travelers.some(traveler => !traveler || !travelerSpecs.includes(traveler.spec))
      || value.travelers.every(traveler => traveler.spec === 'none'))) {
      throw new TypeError('Validated traveler requests are required.');
    }
    const travelers = draft && (errors.people || value.travelers?.length !== value.people) ? [] : value.travelers;
    travelerLines = [
      '',
      `${t.travelers}:`,
      ...travelers.flatMap((traveler, index) => {
        if (traveler.spec === 'none') return draft ? [`- ${t.traveler(index + 1)}: ${t.noMedicine}`] : [];
        if (traveler.quantity !== 'unsure'
          && !CARE_REQUEST_QUANTITIES.includes(traveler.quantity)) {
          throw new TypeError('A validated traveler quantity is required.');
        }
        const spec = MOUNJARO_SPECS.find(item => item.id === traveler.spec);
        const specText = spec ? t.spec(spec) : t.unknownSpec;
        const quantityText = traveler.quantity === 'unsure' ? t.unknownQuantity : t.quantity(traveler.quantity);
        return [`- ${t.traveler(index + 1)}: ${specText} / ${quantityText}`];
      }),
      ...(!travelers.length ? [t.peopleFirst] : []),
      t.travelerNote,
    ];
  }
  const dateValue = (field, unknown) => draft && errors[field] && value[field] ? t.reviewInput : value[field] || unknown;
  const dateLines = hasTripDates(value) ? [
    `${t.arrivalDate}: ${dateValue('arrival_date', t.unknownDate)}`,
    `${t.departureDate}: ${dateValue('departure_date', t.unknownDate)}`,
    ...(value.date || value.date_unknown ? [`${t.date}: ${dateValue('date', t.unknownDate)}`] : []),
  ] : [`${t.date}: ${dateValue('date', t.unknownDate)}`];
  return [
    '[Local Tour Care]',
    t.greeting,
    '',
    `${t.services}:`,
    ...value.services.map(service => `- ${t.serviceLabels[service]}`),
    `${t.city}: ${draft && errors.city ? (value.city ? t.reviewInput : t.pending) : value.city}`,
    ...dateLines,
    `${t.people}: ${draft && errors.people ? t.pending : t.peopleValue(value.people)}`,
    ...travelerLines,
    '',
    t.request,
    t.breakdown,
    ...(value.services.includes('mounjaro') ? [t.prescriptionCheck] : []),
    t.status,
  ].join('\n');
}

