import {scenicRoute} from './landscapes.mjs';
import {guideRate} from './service-rate-labels.mjs';
import {DURATION_IDS,TIER_IDS,getPlan} from './product-range-data.mjs';

const text = {
 ko:{price:'인원별 여행 요금',people:'여행 인원',age:'만 15세 이상',unit:'명',rate:'1인 요금',days:['3박','4박','5박'],route:['핵심 명소','금편계','부용진'],intro:'호텔 포함 · 2인 1실 · 일반 시즌 · 저녁 도착·저녁 출발 · 항공권 별도',extra:'만 14세 이하 어린이, 1인실은 일행 전체 요금으로 문의해 주세요.',choose:'요금을 눌러 일정을 골라보세요.'},
 zh:{price:'按人数看团费',people:'出行人数',age:'15岁及以上',unit:'人',rate:'每人价格',days:['3晚','4晚','5晚'],route:['核心景区','金鞭溪','芙蓉镇'],intro:'含酒店 · 两人一间 · 常规日期晚到晚返 · 机票另购',extra:'有14岁及以下儿童或需要单人房，请咨询整团总价。',choose:'点价格选行程。'},
 en:{price:'Trip prices',people:'Guests',age:'Ages 15+',unit:' guests',rate:'KRW each',days:['3 nights','4 nights','5 nights'],route:['Highlights','Golden Whip','Furong'],intro:'Hotel included · Twin sharing · Regular dates · Evening arrival and departure · Flights extra',extra:'Ask for a group quote for children aged 14 or under or single rooms.',choose:'Select a price to see the trip.'},
};

function flexibleDays(lang,base){
 const t=(ko,zh,en)=>({ko,zh,en})[lang];
 const choices=[
  [t('하루','一天','1 day'),t('한 곳만','任选一条','Pick a tour')],
  [t('이틀','两天','2 days'),t('삼림공원과 천문산','森林公园和天门山','Forest Park & Tianmen')],
  [t('사흘','三天','3 days'),t('대협곡까지','再加大峡谷','Add the canyon')],
 ];
 const guide=lang==='ko'?'korean-guide.html?partySize=2#service-config':'local-guide.html?partySize=2#quote';
 return `<div class="lt-duo" data-duo hidden>
   <strong>${t('두 분이라면, 필요한 날만 함께해요','两个人出游，只选需要的几天','Just the two of you? Choose your days')}</strong>
   <small>${t('숙소는 직접 예약하세요. 일일투어에는 한국어 가이드와 일정 내 이동비가 포함돼요.','住宿自订，日游含韩语导游和行程内交通费。','Book your own stay. Day tours include a Korean-speaking guide and transport costs on the itinerary.')}</small>
   <div class="lt-duo-days">${choices.map(([title,sub],i)=>`<a data-duo-days="${i+1}" href="${base}day-tours.html?partySize=2&amp;days=${i+1}#two-days"><b>${title}</b><span>${sub}</span></a>`).join('')}</div>
   <a class="lt-duo-guide" href="${base}${guide}"><b>${t('가이드만','只请导游','Guide only')} →</b><span>${guideRate(lang)}</span></a>
   <strong>${t('숙박까지 맡기려면','想把住宿也一起安排？','Trips with hotels included')}</strong>
  </div>`;
}

export function farePicker(lang){
 const c=text[lang];
 const sizes=Array.from({length:11},(_,i)=>{
  const size=i+1, label=size===11?'11+':String(size);
  return `<button type="button" data-group-count="${size}" aria-pressed="${size===4}" aria-label="${label}${lang==='en'&&size===1?' guest':c.unit}">${label}</button>`;
 }).join('');
 const highlights={
  ko:['VIP 공연','특식 2~4회','전 일정 특식'],
  zh:['VIP 演出','升级2–4餐','正餐全升级'],
  en:['VIP show','2–4 meals ↑','All meals ↑']
 }[lang];
 const headings=TIER_IDS.map((tier,i)=>`<th scope="col"><span class="lt-tier-name" data-series="${tier}">${getPlan(lang,4,tier).tierLabel}</span><small>${highlights[i]}</small></th>`).join('');
 const rows=DURATION_IDS.map((n,i)=>{
  const cells=TIER_IDS.map(tier=>{
   const p=getPlan(lang,n,tier);
   return `<td><button type="button" data-scene="${scenicRoute[n]}" data-fare-nights="${n}" data-fare-tier="${tier}" aria-pressed="${n===4&&tier==='select'}" data-fare-label="${p.title}">${p.display.short}</button></td>`;
  }).join('');
  return `<tr><th scope="row"><span class="lt-day-scene"><img alt="" loading="lazy" width="52" height="46" src="/assets/landscapes/${scenicRoute[n]}-192.webp"><span>${c.days[i]}<small>${c.route[i]}</small></span></span></th>${cells}</tr>`;
 }).join('');
 const scopes=Object.fromEntries(DURATION_IDS.flatMap(n=>TIER_IDS.map(t=>[n+'-'+t,getPlan(lang,n,t).scope])));
 const base=lang==='ko'?'/':'/'+lang+'/';
 return `<div class="lt-fares" data-fare-picker hidden>
  <div class="lt-size-heading"><strong>${c.people}</strong> <small>${c.age}</small></div>
  <div class="lt-group" role="group" aria-label="${c.people} · ${c.age}">${sizes}</div>
  ${flexibleDays(lang,base)}
  <p class="lt-quote-help" role="status" hidden></p>
  <table aria-label="${c.price}"><thead><tr><th scope="col" data-standard="${c.rate}" data-custom="${{ko:'일정 선택',zh:'选择行程',en:'Choose'}[lang]}">${c.rate}</th>${headings}</tr></thead><tbody>${rows}</tbody></table>
  <p class="lt-fare-guidance">${c.choose} <span>${c.intro}</span></p>
  <div class="lt-result"><img class="lt-chosen-photo" alt="" width="76" height="76" decoding="async"><strong class="lt-fare-total" data-fare-total aria-live="polite"></strong>
   <button type="button" data-copy-plan><span>${{ko:'요금·일정 복사',zh:'复制价格和行程',en:'Copy trip & price'}[lang]}</span></button>
  </div>
  <small class="lt-fare-value" data-fare-value></small>
  <script type="application/json" data-fare-scopes>${JSON.stringify(scopes).replace(/</g,'\\u003c')}</script>
  <div class="lt-price-scope">
   <div data-fare-route></div><strong data-fare-check hidden></strong>
   <details><summary>${scopes['4-select'].heading}</summary><dl data-fare-terms></dl></details>
  </div>
  <span class="lt-fare-note" data-copy-status role="status"></span>
  <textarea data-copy-fallback hidden readonly aria-label="${c.price}"></textarea>
  <small class="lt-fare-note">${c.extra}</small>
  <details class="lt-split-choice"><summary>${{ko:'숙소를 이미 예약하셨나요?',zh:'已经订好酒店？',en:'Already booked a hotel?'}[lang]}</summary>
   <a data-pair-link href="${base}day-tours.html#two-days">${{ko:'1~3일 투어 요금 보기',zh:'算一至三天的费用',en:'Price 1–3 days'}[lang]} →</a>
   <a href="${base}tickets.html#${lang==='en'?'inquiry':'reservation'}">${{ko:'입장권만 보기',zh:'只订门票',en:'Tickets only'}[lang]} →</a>
  </details>
 </div>`;
}
