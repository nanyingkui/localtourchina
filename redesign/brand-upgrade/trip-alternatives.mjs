import {classicPackage,furongOption} from './classic-package.mjs';

const wording = {
  ko: {
    hotel: '원하는 호텔로 여행 총액 문의',
    compare: '클래식 노선별 요금 비교',
    routes: ['장가계 산수 4박 5일', '장가계·부용진 야경 4박 5일', '장가계 산수 5박 6일'],
  },
  zh: {
    hotel: '指定酒店，咨询整团总价',
    compare: '比较 Classic 三条路线与价格',
    routes: ['4晚5天 · 张家界山水', '4晚5天 · 张家界＋芙蓉夜景', '5晚6天 · 只游张家界山水'],
  },
  en: {
    hotel: 'Ask for a package quote with your preferred hotel',
    compare: 'Compare three Classic routes and prices',
    routes: ['4 nights in Zhangjiajie', '4 nights with an evening in Furong', '5 nights in Zhangjiajie only'],
  },
};

export function tripAlternatives(lang) {
  const copy = wording[lang];
  const base = lang === 'ko' ? '/' : '/' + lang + '/';
  const routes = [
    ['trips.html?duration=4&amp;tier=classic&amp;partySize=4#selected-plan', 4],
    ['consultation.html?trip=custom&amp;planNights=4&amp;planTier=classic&amp;route=furong&amp;partySize=4', 4],
    ['consultation.html?trip=custom&amp;planNights=5&amp;planTier=classic&amp;route=scenery&amp;partySize=4', 5],
  ];
  const links = routes.map(([url,nights],i) => {
    const pack=classicPackage(lang,nights,i===1?'furong':undefined);
    return `<li><a data-classic-route ${i===2 ? 'data-scenery-inquiry ' : ''}href="${base}${url}">${copy.routes[i]} →<br><small data-classic-route-price="${nights}">${pack.priceLabel}</small></a></li>`;
  }).join('');
  const terms={ko:'일반 시즌 · 2인 1실 · 항공권 별도',zh:'常规日期 · 两人一间 · 机票另购',en:'Regular dates · twin sharing · flights extra'}[lang];
  const option=furongOption(lang,4);
  const included=furongOption(lang,5);
  const ask={ko:'부용진 포함 견적 문의',zh:'咨询含芙蓉镇的报价',en:'Ask about adding Furong'}[lang];
  return `<div class="trip-alternatives" data-furong-fee="${option.fee}">
    <details data-furong-option><summary data-added="${option.label}" data-included="${included.label}">${option.label}</summary>
      <p>${option.coverage}</p>
      <a data-furong-inquiry href="${base}consultation.html?trip=custom&amp;planNights=4&amp;planTier=select&amp;route=furong&amp;partySize=4">${ask} →<br><small data-furong-total></small></a>
    </details><a data-hotel-inquiry href="${base}consultation.html?trip=custom&amp;planNights=4&amp;planTier=select&amp;hotel=preferred">${copy.hotel} →</a><details><summary>${copy.compare}</summary><p>${terms}</p><ul>${links}</ul></details></div>`;
}
