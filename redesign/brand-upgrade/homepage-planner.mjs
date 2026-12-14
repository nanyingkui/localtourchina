import {farePicker} from './fare-picker.mjs';
import {tripAlternatives} from './trip-alternatives.mjs';
import {DURATION_IDS, TIER_IDS, getPlan} from './product-range-data.mjs';
import {partyPicker} from './party-quote.mjs';
import {inquiryHref} from './product-range.mjs';

const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

const COPY = {
  ko: {
    duration: '며칠 머물까요?', tier: '어떤 구성이 좋을까요?',
    preview: '하루씩 살펴보면', day: number => `${number}일차`,
    detail: '일정과 포함 내역', consult: '이 구성으로 상담',
    party: '2~10명 일행 단독 · 한국어 가이드 · 항공권 별도',
    quote: '날짜·인원·실제 이용 조건을 확인한 뒤 전체 견적을 안내해요.',
    proposal: '일정 제안 · 실제 차량과 식사 구성은 견적에서 확인',
    status: '선택한 구성: ',
    fallback: '기본 4박 5일 셀렉트 일정입니다. 선택 기능 없이도 전체 일정과 상담 링크를 이용할 수 있어요.',
  },
  zh: {
    duration: '准备住几晚？', tier: '哪种配置适合你们？',
    preview: '每天怎么走', day: number => `第${number}天`,
    detail: '查看行程及包含项目', consult: '按这个方案咨询',
    party: '2—10人独立成团 · 韩语导游 · 机票另购',
    quote: '按日期、人数与实际可安排情况，确认整团报价。',
    proposal: '行程方案 · 实际车辆与餐食在报价中确认',
    status: '已选配置：',
    fallback: '这里显示默认四晚五天精选方案。无需使用切换功能，也可查看完整行程或继续咨询。',
  },
  en: {
    duration: 'How long will you stay?', tier: 'Choose your trip',
    preview: 'Your trip, day by day', day: number => `Day ${number}`,
    detail: 'View itinerary and inclusions', consult: 'Enquire about this plan',
    party: 'Private groups of 2–10 · Korean-speaking guide · Flights separate',
    quote: 'Your group quote follows checks of dates, party size and availability.',
    proposal: 'Itinerary proposal · Actual vehicle and meals confirmed in your quote',
    status: 'Selected plan: ',
    fallback: 'This is the default 4-night Select plan. You can still follow the itinerary and enquiry links without switching plans.',
  },
};

// Keep only public presentation fields. Booking data and customer preferences
// never enter this payload; the product range remains the content authority.
function publicPlan(lang, nights, tier) {
  const plan = getPlan(lang, nights, tier);
  const copy = COPY[lang];
  const prefix = lang === 'ko' ? '/' : `/${lang}/`;
  return {
    nights: plan.nights,
    tier: plan.tier,
    name: `${plan.durationLabel} · ${plan.tierLabel}`,
    duration: plan.durationLabel,
    summary: plan.summary,
    rateNote: plan.display.note || copy.quote,
    cardPrice: plan.display.short,
    cardFeature: {
      ko: {classic: 'VIP 공연 · 80분 마사지', select: `식사 ${nights - 1}회 업그레이드 · 90분 마사지`, premium: '전 일정 식사 업그레이드 · 마사지 2회'},
      zh: {classic: 'VIP 演出 · 80 分钟按摩', select: `${nights - 1} 顿升级餐 · 90 分钟按摩`, premium: '全程正餐升级 · 两次按摩'},
      en: {classic: 'VIP show · 80-min massage', select: `${nights - 1} upgraded meals · 90-min massage`, premium: 'All main meals upgraded · two massages'},
    }[lang][tier],
    partyNote: plan.classic ? [plan.partyLabel, ...copy.party.split(' · ').slice(1)].join(' · ') : copy.party,
    flightBasis: plan.flightBasis,
    upgrades: plan.upgrades.filter(item => ['vehicle', 'meals'].includes(item.key))
      .map(({key, label, title}) => ({key, label, title})),
    itinerary: plan.itinerary.map(({day, title, description}) => ({
      day, label: copy.day(day), title, description,
    })),
    detailHref: `${prefix}trips.html?duration=${plan.nights}&tier=${plan.tier}#selected-plan`,
    inquiryHref: inquiryHref(lang, plan.nights, plan.tier),
  };
}

function dayMarkup(day) {
  const heading = `<span class="wl-planner-day-number">${escape(day.label)}</span><span class="wl-planner-day-title">${escape(day.title)}</span>`;
  return `<li class="wl-planner-day">${day.description
    ? `<details><summary>${heading}<span class="wl-planner-day-toggle" aria-hidden="true"></span></summary><p class="wl-planner-day-description">${escape(day.description)}</p></details>`
    : `<div class="wl-planner-day-heading">${heading}</div>`}</li>`;
}

/** A complete 4-night Select preview is rendered even without JavaScript. */
export function renderHomepagePlanner(language = 'ko', routePhotos = '') {
  const lang = getPlan(language).lang;
  const copy = COPY[lang];
  const plans = Object.fromEntries(DURATION_IDS.flatMap(nights => TIER_IDS.map(tier => [
    `${nights}-${tier}`, publicPlan(lang, nights, tier),
  ])));
  const selected = plans['4-select'];
  const id = `wl-planner-${lang}`;
  const durationOptions = DURATION_IDS.map(nights => {
    const plan = getPlan(lang, nights, 'select');
    return `<label class="wl-planner-option"><input type="radio" name="${id}-nights" value="${nights}" data-home-planner-nights${nights === 4 ? ' checked' : ''}><span class="wl-planner-option-label">${escape(plan.durationLabel)}</span></label>`;
  }).join('');
  const tierOptions = TIER_IDS.map(tier => {
    const plan = plans[`4-${tier}`];
    return `<label class="wl-planner-option" data-tier-identity="${tier}"><input type="radio" name="${id}-tier" value="${tier}" data-home-planner-tier${tier === 'select' ? ' checked' : ''}><span class="wl-planner-option-label">${escape(getPlan(lang, 4, tier).tierLabel)}</span><strong class="wl-tier-price" data-tier-price="${tier}">${escape(plan.cardPrice)}</strong><small data-tier-feature="${tier}">${escape(plan.cardFeature)}</small></label>`;
  }).join('');
  const payload = JSON.stringify({lang, statusPrefix: copy.status, plans})
    .replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

  return `<div class="wl-planner" data-home-planner data-language="${lang}" data-selected-nights="4" data-selected-tier="select">
  <div class="wl-planner-layout">
    <div class="wl-planner-controls">
      ${farePicker(lang)}
      <fieldset class="wl-planner-fieldset" data-home-planner-fieldset disabled>
        <legend>${escape(copy.duration)}</legend>
        <div class="wl-planner-options wl-planner-durations">${durationOptions}</div>
      </fieldset>
      <fieldset class="wl-planner-fieldset" data-home-planner-fieldset disabled>
        <legend>${escape(copy.tier)}</legend>
        ${partyPicker(lang)}<p class="wl-rate-basis" data-party-basis>${escape(getPlan(lang, 4, 'select').display.basis)}</p>
        <div class="wl-planner-options wl-planner-tiers">${tierOptions}</div>
      </fieldset>
      <div class="wl-planner-actions">
        <a class="wl-planner-secondary" data-home-planner-detail href="${escape(selected.detailHref)}">${escape(copy.detail)}<span aria-hidden="true"> →</span></a>
        <a class="wl-planner-primary" data-home-planner-inquiry href="${escape(selected.inquiryHref)}">${escape(copy.consult)}</a>
      </div>
      <div class="wl-planner-summary" data-home-planner-summary>
        <h2 id="${id}-selection" data-home-planner-name>${escape(selected.name)}</h2>
        <p class="wl-planner-summary-copy" data-home-planner-description>${escape(selected.summary)}</p>
        <ul class="wl-planner-upgrades" data-home-planner-upgrades>${selected.upgrades.map(item => `<li data-upgrade-key="${item.key}"><span class="wl-planner-upgrade-label">${escape(item.label)}</span><strong>${escape(item.title)}</strong></li>`).join('')}</ul>
      </div>
      ${tripAlternatives(lang)}
      <div class="wl-planner-conditions"><p class="wl-planner-party" data-home-planner-party>${escape(selected.partyNote)}</p><p data-home-planner-rate>${escape(selected.rateNote)}</p></div>
    </div>
    <section class="wl-planner-preview" aria-labelledby="${id}-preview">
      ${routePhotos}
      <div class="wl-planner-preview-heading"><h3 id="${id}-preview">${escape(copy.preview)}</h3><span data-home-planner-duration>${escape(selected.duration)}</span></div>
      <ol class="wl-planner-timeline" data-home-planner-days>${selected.itinerary.map(dayMarkup).join('')}</ol>
      <p class="wl-planner-flight-note" data-home-planner-flight>${escape(selected.flightBasis)}</p>
    </section>
  </div>
  <span class="wl-planner-status" role="status" aria-live="polite" aria-atomic="true" data-home-planner-status></span>
  <noscript><p class="wl-planner-fallback">${escape(copy.fallback)}</p></noscript>
  <script type="application/json" data-home-planner-data>${payload}</script>
</div>`;
}
