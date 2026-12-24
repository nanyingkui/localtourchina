import {regionPhoto} from './xiangxi.mjs';
import {farePicker} from './fare-picker.mjs';
import {rateBands,fiveGuestTotal} from './classic-package.mjs';
import {sceneImage,tierImage} from './product-scenes.mjs';
import {tripAlternatives} from './trip-alternatives.mjs';
import {renderPrivateTourService,servicePreferences} from './private-tour-service.mjs';
import {DURATION_IDS,TIER_IDS,getPlan,hotelPolicy} from './product-range-data.mjs';
import {partyPicker} from './party-quote.mjs';
import {mediaImage} from './media-assets.mjs';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const local=(lang,file)=>(lang==='ko'?'/':'/'+lang+'/')+file;
export const words=(lang,ko,zh,en)=>({ko,zh,en})[lang]||ko;
const photo=(id,lang,sizes='(max-width: 760px) calc(100vw - 40px), 520px')=>mediaImage(id,lang,{sizes});
export function inquiryHref(lang,nights,tier){return local(lang,`consultation.html?trip=custom&planNights=${nights}&planTier=${tier}`);}
export function rangePayload(lang){return Object.fromEntries(DURATION_IDS.flatMap(n=>TIER_IDS.map(t=>[`${n}-${t}`,{...getPlan(lang,n,t),servicePreferences:servicePreferences(lang)}])));}
function routeOpening(p,detail=false){
 const {lang,nights,tier}=p, t=(ko,zh,en)=>words(lang,ko,zh,en);
 const lead=regionPhoto(({3:'cliffs',4:'path',5:'lights'})[nights],lang,'(max-width:1200px) 100vw,1180px',detail);
 const headline={
  3:t('천문동 아래에서, 원가계 봉우리 위에서','站在天门洞下，再到袁家界看群峰','Below Tianmen Cave, above the pillars of Yuanjiajie'),
  4:t('황석채에서 내려오면 금편계가 흘러요','在黄石寨看过峰顶，下山听金鞭溪','From the peaks of Huangshizhai to Golden Whip Stream'),
  5:t('장가계의 산을 보고, 부용진에 불이 켜질 때까지','看过张家界的山，等芙蓉镇的灯亮起来','From the mountains of Zhangjiajie to an evening in Furong'),
 }[nights];
 const reason={
  3:t('천문산과 원가계는 다른 날에 가요. 짧은 휴가에도 하루는 천문동을 가까이서, 또 하루는 골짜기에 솟은 바위 봉우리를 볼 수 있어요.','天门山和袁家界分两天走。假期短，也能有一天站到天门洞下，另一天从高处看峰林。','Tianmen and Yuanjiajie have a day each. Even on a short break, you get to stand beneath the cave and look down between the pillars.'),
  4:t('나흘 밤을 머물면 황석채와 금편계에 하루를 쓸 수 있어요. 산 위에서 내려다본 바위를 이번에는 물가에서 올려다봅니다.','多住的这一晚，留出一整天给黄石寨和金鞭溪。先站在高处看峰林，下山再沿水边走，刚才脚下的山，这会儿得抬头看。','Four nights leave a day for Huangshizhai and Golden Whip Stream. Look down from the peaks, then follow the water and look back up at the rocks.'),
  5:t('부용진은 저녁까지 머물러야 폭포 위 집들의 불빛을 볼 수 있어요. 그날 밤은 장가계 숙소로 돌아와서 쉬어요.','芙蓉镇安排在傍晚，值得等的是瀑布上方那些渐渐亮起来的木楼。看完夜景，当晚回张家界休息。','Stay in Furong until the houses above the waterfall light up. After the evening by the water, return to Zhangjiajie for the night.'),
 }[nights];
 const heading=detail?'h1':'h2';
 return `<header class="pr-route-opening"><div class="pr-lead">${lead}
   <div><p class="pr-route-name">${esc(p.title)}</p><${heading}>${esc(headline)}</${heading}></div>
  </div>
  <div class="pr-route-intro"><div><p class="pr-route-reason">${esc(reason)}</p>${detail?'':`<nav class="pr-story-links" aria-label="${t('일정 바로가기','此线路导航','Explore this trip')}"><a href="#range">${t('인원·구성 변경','调整人数与档次','Change group or tier')}</a><a href="#pr-days-title">${t('날짜별 일정','每日行程','Day by day')}</a><a href="#pr-route-cost">${t('요금과 포함 내역','价格与包含项','Prices and inclusions')}</a></nav>`}</div>
  <div class="pr-route-offer">${detail?partyPicker(lang):''}<strong data-party-tier="${tier}">${esc(p.display.short)}</strong><small data-party-basis>${esc(p.display.basis)}</small><small data-five-guest-note hidden>${esc(p.display.fiveGuestNote)}</small><strong class="lt-route-total" data-party-total></strong><small>${esc(hotelPolicy[lang])}</small>
  <a class="pr-button" data-plan-inquiry href="${inquiryHref(lang,nights,tier)}">${t('이 일정으로 상담하기','咨询这份行程','Enquire about this trip')}</a></div></div></header>`;
}
function itinerarySection(p, onSelectDetail) {
 const {lang,nights,tier}=p, t=(ko,zh,en)=>words(lang,ko,zh,en);
 const scenes=nights===3 ? ['tianmen','forest'] : ['forest', nights===4?'stream':'trek34','tianmen'];
 if(nights===5) scenes.push('furong');
 const sizes='(max-width:700px) 92vw, (max-width:1000px) 44vw, 400px';
 const dayLabel=day=>t(day+'일차','第'+day+'天','Day '+day);
 const stops=p.itinerary.map(({day,title,description})=>{
  const scene=scenes[day-2];
  if(!scene) return `<li class="pr-travel-leg"><span class="pr-day-label">${dayLabel(day)}</span><div><h3>${esc(title)}</h3><p>${esc(description)}</p></div></li>`;
  const extra={tianmen:'ridge',furong:'river',stream:'brook'}[scene];
  const image=extra ? regionPhoto(extra,lang,sizes) : sceneImage(scene,lang,sizes);
  return `<li class="pr-scenic-day"><div class="pr-day-image">${image}</div><div class="pr-day-copy"><span class="pr-day-label">${dayLabel(day)}</span><h3>${esc(title)}</h3>${description?`<p>${esc(description)}</p>`:''}</div></li>`;
 }).join('');
 const showDetail=nights===4 && tier==='select' && !onSelectDetail;
 return `<section class="pr-selected pr-journal" aria-labelledby="pr-days-title">
   <header class="pr-journal-heading"><h2 id="pr-days-title">${t('하루하루의 일정','每天怎么走','Day by day')}</h2><p>${esc(p.durationLabel)} · ${esc(p.tierLabel)}</p></header>
   <ol class="pr-day-sequence" data-nights="${nights}">${stops}</ol>
   ${nights===5?`<p class="pr-route-footnote">${t('부용진은 야경을 본 뒤 장가계로 돌아오는 일정이에요. 이 코스에는 금편계 산책이 포함되지 않아요.','芙蓉镇看完夜景当晚回张家界。这条路线不含金鞭溪步行。','Return to Zhangjiajie after the lights come on in Furong. This route does not include the Golden Whip Stream walk.')}</p>`:''}
   <div class="pr-journal-actions">${showDetail?`<a class="pr-text-link pr-select-details" href="${local(lang,'zhangjiajie-select-4n5d.html')}">${t('셀렉트 식사·교통 보기','查看精选的餐食与交通','Select meals and transport')} →</a>`:''}<a class="pr-button" data-plan-inquiry href="${inquiryHref(lang,nights,tier)}">${t('이 일정으로 상담하기','咨询这份行程','Enquire about this itinerary')}</a></div>
 </section>`;
}
function classicDetails(pack) {
 if (!pack) return '';
 return `<section class="pr-conditions" data-classic-package><h2>${esc(pack.heading)}</h2><ul>${pack.rateLines.map(line => `<li>${esc(line)}</li>`).join('')}</ul><p>${esc(pack.basis)}</p><p>${esc(pack.senior)}</p><ul>${pack.inclusions.map(line => `<li>${esc(line)}</li>`).join('')}</ul><p>${esc(pack.change)}</p></section>`;
}
function groupRateList(p) {
 const label=words(p.lang,'인원별 1인 요금 · 만 15세 이상','按人数查看每人标价 · 15岁及以上','Per-person rates by group size · ages 15+');
 const rows=rateBands(p.price).map(([count,unit])=>{
  const amount=unit.toLocaleString('en-US');
  const total=count==='5' ? ' · '+fiveGuestTotal(p.lang,unit) : '';
  return `<li>${words(p.lang,count+'명',count+'人',count+' guests')} · KRW ${amount}${total}</li>`;
 }).join('');
 return `<details><summary>${label}</summary><ul>${rows}</ul><p>${esc(p.display.fiveGuestNote)}</p></details>`;
}
export function renderSelectedPlan(lang,nights=4,tier='select',onSelectDetail=false){
 const t=(ko,zh,en)=>words(lang,ko,zh,en),p=getPlan(lang,nights,tier);
 return `${onSelectDetail?'':routeOpening(p)}${itinerarySection(p,onSelectDetail)}<div id="pr-route-cost">${p.classic ? classicDetails(p.classic) : `<section class="pr-conditions"><h2>${esc(p.title)}</h2><strong data-party-tier="${tier}">${esc(p.display.short)}</strong><p data-party-total>${esc(p.display.basis)}</p><p>${esc(p.display.note)}</p>${groupRateList(p)}<p>${esc(p.scope.route)}</p><dl class="lt-plan-terms">${p.scope.rows.map(([key,value])=>`<dt>${esc(key)}</dt><dd>${esc(value)}</dd>`).join('')}</dl><details><summary>${t('가이드부터 마사지까지 자세히 보기','查看导游、交通和各项升级细节','Guide, transport and upgrade details')}</summary><ul>${p.upgrades.map(item => `<li><strong>${esc(item.title)}</strong> · ${esc(item.description)}</li>`).join('')}</ul></details></section>`}</div><section class="pr-conditions" aria-labelledby="pr-confirm-title"><h2 id="pr-confirm-title">${t('예약 전에 함께 확인할 내용','预订前，一起确认这些细节','What we confirm before booking')}</h2><ul>${p.conditions.map(s=>`<li>${esc(s)}</li>`).join('')}</ul><details><summary>${t('견적서에 적을 항목 보기','查看正式报价会列明的项目','What your quote will specify')}</summary><ul>${p.quoteChecklist.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></details></section>`;
}
function tierCards(lang,nights=4,active='select'){
 const t=(ko,zh,en)=>words(lang,ko,zh,en);
 const choose = t('이 구성 선택', '选择这档配置', 'Choose this plan');
 const selected = t('선택한 구성', '当前已选', 'Selected plan');
 return TIER_IDS.map(tier => {
  const plan = getPlan(lang, nights, tier);
  const keys = tier === 'premium' ? ['meals', 'vehicle', 'show', 'massage'] : ['vehicle', 'meals', 'show', 'massage'];
  const features = keys.map(key => {
   const item = plan.upgrades.find(row => row.key === key);
   return `<span><small>${esc(item.label)}</small><b>${esc(item.title)}</b></span>`;
  }).join('');
  return `<button type="button" class="pr-tier" data-plan-tier="${tier}" aria-pressed="${tier === active}">
   <span class="pr-tier-photo">${tierImage(tier,nights,lang,'(max-width: 700px) 90vw, 360px')}</span>
   <span class="pr-tier-heading"><strong>${esc(plan.tierLabel)}</strong><span class="pr-choice-mark" aria-hidden="true"></span></span>
   <span class="pr-tier-intro">${esc(plan.summary)}</span>
   <strong data-party-tier="${tier}">${esc(plan.classic ? plan.priceLabel : plan.display.short)}</strong>
   <span class="pr-tier-points">${features}</span>
   <span class="pr-tier-action"><span class="pr-choose">${choose}</span><span class="pr-chosen">${selected}</span></span>
  </button>`;
 }).join('');
}
function comparison(lang,nights){
 const t=(ko,zh,en)=>words(lang,ko,zh,en),plans=TIER_IDS.map(tier=>getPlan(lang,nights,tier));
 return `<details class="pr-full-comparison"><summary>${t('가이드·교통·식사·공연·마사지 전체 비교','展开比较导游、交通、餐食、演出与按摩','Compare guides, transport, meals, shows and massage')}</summary><div class="pr-compare-columns">${plans.map(p=>`<section data-tier-identity="${p.tier}"><h3>${esc(p.tierLabel)}</h3><p>${esc(p.scope.route)}</p><dl>${p.upgrades.map(r=>`<div><dt>${esc(r.title)}</dt><dd>${esc(r.description)}</dd></div>`).join('')}</dl></section>`).join('')}</div></details>`;
}
export function renderRange(lang){
 const t=(ko,zh,en)=>words(lang,ko,zh,en),p=getPlan(lang,4,'select');
 return `<main class="pr-page" data-product-range data-language="${lang}"><header class="pr-intro"><h1>${t('장가계 단독 패키지','张家界独立成团 Package','Private Zhangjiajie packages')}</h1><p>${t('인원에 맞는 요금을 보고 여행을 골라보세요.','选出行人数，看每一种行程的价格。','Compare trip prices for your group.')}</p><p class="pr-group-note">${t('우리 일행 단독 · 한국어 가이드 · 항공권 별도','独立成团 · 韩语导游 · 机票另购','Private groups · Korean-speaking guide · Flights separate')}</p></header><span id="range"></span>${farePicker(lang)}<section class="pr-duration-section" id="all-trips" aria-labelledby="pr-duration-title"><h2 id="pr-duration-title">${t('얼마나 머물까요?','准备住几晚？','How long would you like to stay?')}</h2><div class="pr-durations" role="group" aria-labelledby="pr-duration-title">${DURATION_IDS.map(n=>{const plan=getPlan(lang,n,'classic');const hints={3:t('대표 풍경 중심','核心景点','Landmark views'),4:t('황석채·금편계까지','展开山水行程','Peaks and forest paths'),5:t('부용진의 밤까지','加上芙蓉夜景','Furong after dark')};return `<button type="button" data-plan-duration="${n}" aria-pressed="${n===4}"><strong>${esc(plan.durationLabel)}</strong><span>${hints[n]}</span></button>`;}).join('')}</div></section><section class="pr-tier-section" id="configurations" aria-labelledby="pr-tier-title"><div class="pr-section-heading"><h2 id="pr-tier-title">${t('여행 구성 비교','三档行程对比','Compare trips')}</h2><p>${t('클래식도 완성된 여행입니다. 셀렉트는 식사와 이동 등 주요 경험을, 프리미엄은 전체 구성을 높입니다.','经典已是一套完整旅行。精选升级重点体验，尊享进一步提升整体配置。','Classic is a complete trip. Select upgrades key experiences; Premium enhances the overall configuration.')}</p></div><p class="pr-shared" data-plan-shared>${esc(p.shared.join(" · "))}</p>${partyPicker(lang)}<div class="pr-tiers" role="group" aria-labelledby="pr-tier-title" data-plan-tiers>${tierCards(lang)}</div><p class="pr-price-note"><span data-party-basis>${esc(p.display.basis)}</span> ${t('날짜·인원·실제 이용 조건을 확인해 전체 견적을 안내합니다. 식사 업그레이드는 이미 포함된 식사를 바꾸는 구성입니다.','按日期、人数与实际资源提供整团报价。升级餐替换原已含餐次，不额外增加餐数。','We quote for your dates, group and confirmed arrangements. Meal upgrades replace included meals; they do not add extra meals.')}</p><div class="pr-bottom" data-plan-bar><div><strong data-plan-name>${esc(p.durationLabel)} · ${esc(p.tierLabel)}</strong><span>${t('날짜와 인원을 알려주시면 견적을 안내해요.','按日期与人数确认报价','Your quote depends on dates and group size.')}</span></div><a class="pr-jump" href="#pr-days-title">${t('날짜별 일정 보기','查看每日行程','View daily itinerary')}</a><a class="pr-button" data-plan-inquiry href="${inquiryHref(lang,4,'select')}">${t('이 구성으로 상담','按此方案咨询','Enquire about this plan')}</a></div>${tripAlternatives(lang)}<div data-plan-comparison>${comparison(lang,4)}</div></section><div id="selected-plan" data-plan-details>${renderSelectedPlan(lang,4,'select')}</div>${renderPrivateTourService(lang)}<aside class="pr-other"><h2>${t('다른 단독 코스도 살펴보세요','更多独立小团线路','More private itineraries')}</h2><a href="${local(lang,'zhangjiajie-other-trips.html')}">${t('일정과 요금 보기','查看行程与价格','Explore itineraries and rates')} →</a></aside><span class="pr-sr" role="status" aria-live="polite" data-plan-status></span><noscript><p>${t('일정 선택에는 JavaScript가 필요합니다. 아래 기본 4박 5일 셀렉트 일정은 그대로 읽거나 상담할 수 있습니다.','切换方案需要 JavaScript；仍可阅读下方默认4晚5天精选方案并咨询。','JavaScript enables plan switching. You can still read and enquire about the default 4-night Select plan below.')}</p></noscript></main>`;
}
export function renderSelectDetail(lang){
 const t=(ko,zh,en)=>words(lang,ko,zh,en),p=getPlan(lang,4,'select');
 return `<main class="pr-page pr-detail">${routeOpening(p,true)}${tripAlternatives(lang)}<nav class="pr-local-nav" aria-label="${t('이 일정 살펴보기','行程内容','Explore this itinerary')}"><a href="#select-upgrades">${t('달라지는 구성','精选升级','What changes')}</a><a href="#select-meals">${t('세 번의 식사','三顿升级餐','Three upgraded meals')}</a><a href="#range">${t('인원·구성 변경','调整人数与档次','Change group or tier')}</a><a href="#pr-days-title">${t('날짜별 일정','每日行程','Daily itinerary')}</a><a href="#pr-confirm-title">${t('견적 확인','报价说明','Quote details')}</a><a href="${local(lang,'trips.html?duration=4&tier=select#configurations')}">${t('다른 구성 비교','比较其他配置','Compare plans')}</a></nav><section id="select-upgrades" class="pr-detail-section"><h2>${t('셀렉트는 무엇이 달라질까요?','精选具体升级在哪里？','What does Select change?')}</h2><div class="pr-upgrade-list">${p.upgrades.map(r=>`<article><h3>${esc(r.title)}</h3><p>${esc(r.description)}</p></article>`).join('')}</div><div class="pr-detail-media"><figure>${photo('vehicle-nine-interior',lang)}<figcaption>${esc(p.vehicleCaption)}</figcaption></figure><div><h3>${t('가이드가 미리 살피는 것들','导游把这些细节提前理清','What your guide helps arrange')}</h3><p>${t('전달해 주신 요청을 이어받아 당일 동선, 주요 도보 구간, 쉬는 곳과 만나는 장소를 한국어로 안내합니다. 입장·식사 취향·이동을 조율하고 다음 날 준비 사항을 전합니다. 실제 담당 가이드와 서비스 범위는 견적서에서 확인합니다.','接收已提供的需求，用韩语说明当日路线、主要步行段、休息与集合位置；协调票务、用餐偏好和接送，并说明次日准备事项。实际人选与服务范围在报价中确认。','Your guide receives your requests and explains each day’s route, walking sections, rest stops and meeting points in Korean. Admission, food preferences and transport are coordinated, with preparation for the next day. The quote confirms the guide and service scope.')}</p></div></div></section><section class="pr-detail-section" id="select-meals"><div class="pr-section-heading"><h2>${t('세 번의 식사, 서로 다른 즐거움','三顿升级餐，吃出不同感觉','Three meals, three different experiences')}</h2><p>${t('포함된 식사 3회를 업그레이드합니다. 아래는 메뉴 제안이며 식당과 실제 메뉴는 견적서에 적습니다.','升级原已含的3顿正餐。以下为菜单方向，餐厅与实际菜品确认后写入报价。','Three included meals are upgraded. These are menu directions; the restaurants and actual dishes are confirmed in your quote.')}</p></div><div class="pr-meals">${p.meals.map((m,i)=>`<article>${photo(['food-local-dinner','food-vegetable-dish','food-stirfry'][i],lang,'(max-width: 760px) calc(100vw - 40px), 370px')}<h3>${esc(m.title)}</h3><p>${esc(m.description)}</p></article>`).join('')}</div><p class="pr-note">${t('사진은 기존 식사 기록이며 확정 메뉴가 아닙니다. 2~4일차 저녁을 우선 검토하고, 공연·마사지와 겹치면 다른 포함 식사로 옮겨 미리 안내합니다.','照片为既有餐食记录，并非确认菜单。优先检查D2—D4晚餐；与演出或按摩冲突时，调整至其他已含正餐并提前确认。','Photos show previous meals, not confirmed menus. Dinners on days 2–4 are considered first; if a show or massage overlaps, an upgrade moves to another included meal after discussion.')}</p></section><section class="pr-local-life"><h2>${t('현지의 일상도 잠깐','留一段当地生活','A little time for local life')}</h2><p>${t('시장, 자연 속 카페, 차 체험, 보광선사, 계곡 산책이나 현지 간식 중 관심 있는 것을 알려주세요. 커피·차·간식 중 한 가지 체험을 구성하는 방향이며, 장소와 포함 내용·참여 인원을 견적서에서 확인합니다.','可表达市场、山野咖啡、品茶、普光禅寺、溪边散步或本地小吃的兴趣。拟落实咖啡、茶或小吃中的一项；店家、包含内容与参加人数确认后写入报价。','Share an interest in markets, a nature-side café, tea, Puguang Temple, stream walks or local snacks. Select proposes one coffee, tea or snack experience; the place, inclusions and participating guests are confirmed in your quote.')}</p><p>${t('약속한 음료 한 잔 또는 설명과 차 우리기가 포함된 체험처럼 구체적으로 확인합니다. 동선과 시간을 살펴 하루에 몰아넣지 않습니다.','例如一杯约定饮品，或有讲解与冲泡内容的品茶体验。先检查路线和时间，不把所有选项挤在同一天。','This may mean one agreed drink or a tea experience with explanation and brewing. It is fitted to the route and available time, not squeezed into an already full day.')}</p></section>${renderPrivateTourService(lang)}${renderSelectedPlan(lang,4,'select',true)}<div class="pr-bottom"><div><strong>${esc(p.durationLabel)} · ${esc(p.tierLabel)}</strong><span>${t('항공편·인원 확인 후 전체 견적','按航班与人数提供整团报价','Full quote after flight and group checks')}</span></div><a class="pr-button" data-plan-inquiry href="${inquiryHref(lang,4,'select')}">${t('이 일정으로 상담','咨询这份行程','Enquire about this itinerary')}</a></div></main>`;
}
export function renderRangeData(lang){
 const data={lang,plans:rangePayload(lang),tiers:Object.fromEntries(DURATION_IDS.map(n=>[n,tierCards(lang,n)])),comparison:Object.fromEntries(DURATION_IDS.map(n=>[n,comparison(lang,n)])),details:Object.fromEntries(DURATION_IDS.flatMap(n=>TIER_IDS.map(tier=>[`${n}-${tier}`,renderSelectedPlan(lang,n,tier)])))};
 return `<script type="application/json" data-product-range-data>${JSON.stringify(data).replace(/</g,'\\u003c')}</script>`;
}
