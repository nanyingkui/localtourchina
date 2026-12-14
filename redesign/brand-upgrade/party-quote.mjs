import {getPlan} from './product-range-data.mjs';

const labels = {
  ko: ['여행 인원', '만 15세 이상', '명', '11명 이상', '호텔 숙박 포함 · 항공권 별도. 어린이(만 14세 이하)나 1인실이 필요하면 여행 총액을 문의해 주세요.'],
  zh: ['出行人数', '15岁及以上', '人', '11人及以上', '含酒店住宿，机票另购。14岁及以下儿童或单人入住，请咨询整团总价。'],
  en: ['Group size', 'age 15+', '', '11 or more', 'Hotel stay included. Flights extra. Ask for a group package quote for children aged 14 or under or single occupancy.'],
};

export function partyPicker(lang) {
  const [title, age, unit, large, conditions] = labels[lang];
  const options = Array.from({length: 11}, (_, i) => {
    const n = i + 1;
    return `<option value="${n}"${n === 4 ? ' selected' : ''}>${n === 11 ? large : n + unit}</option>`;
  }).join('');
  return `<div class="party-quote"><label>${title} <small>(${age})</small> <select data-party-size>${options}</select></label><small>${conditions}</small></div>`;
}

export function partyRates(lang) {
  return Object.fromEntries([3,4,5].map(nights => [
    nights, Object.fromEntries(['classic','select','premium'].map(tier => [tier,getPlan(lang,nights,tier).price])),
  ]));
}
