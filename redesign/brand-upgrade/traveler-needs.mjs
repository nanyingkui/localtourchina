const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const locale=lang=>String(lang).startsWith('zh')?'zh':String(lang).startsWith('en')?'en':'ko';

const copy={
 ko:{
  title:'이번 여행에서 무엇이 가장 중요한가요?',
  intro:'쉬고 싶은 여행도, 새로운 경험도. 필요한 도움부터 골라보세요.',
  needs:[
   ['ease','준비부터 편하게 맡기기','일정·이동·예약을 함께','여행 준비의 부담을 줄이고 싶어요. 일정과 이동, 필요한 예약을 함께 상담하고 싶습니다.'],
   ['experience','현지의 일상 만나기','시장·동네·여행 중의 여유','대표 관광지와 함께 시장과 동네 등 현지의 일상을 경험하고 싶어요. 가능한 동선과 여유 시간을 상담하고 싶습니다.'],
   ['food','입맛에 맞는 현지 음식','메뉴·매운맛·식사 취향','현지 음식을 즐기고 싶어요. 좋아하는 음식과 매운맛, 식사 취향에 맞는 구성을 상담하고 싶습니다.'],
   ['culture','이야기가 있는 여행','역사·문화·현지 이야기','풍경과 함께 지역의 역사와 문화를 알고 싶어요. 설명을 들으며 둘러볼 수 있는 코스와 가이드 동행을 상담하고 싶습니다.'],
   ['challenge','걷고, 새롭게 도전하기','트레킹·활동에 맞는 코스','트레킹이나 새로운 경험을 해보고 싶어요. 평소 활동량과 걷는 정도에 맞는 코스, 소요 시간과 준비사항을 상담하고 싶습니다.'],
   ['pace','내 속도에 맞춰 여행하기','걷기·계단·휴식부터','걷는 거리와 계단, 쉬는 시간을 먼저 확인하고 싶어요. 우리 일행에게 무리가 덜한 동선과 가능한 대안을 상담하고 싶습니다.'],
   ['independent','자유여행을 조금 더 편하게','필요한 가이드·차량·예약만','자유여행은 직접 준비하고 필요한 부분만 도움받고 싶어요. 필요한 날짜의 가이드·차량·예약 지원을 상담하고 싶습니다.'],
   ['question','궁금한 것 하나부터','일정이 아직 없어도 괜찮아요','아직 여행을 결정하지 않았어요. 궁금한 점부터 확인하고 우리에게 필요한 도움을 상담하고 싶습니다.'],
  ],
  visitTitle:'중국 의료 통역·약국 문의',visitDetail:'약국 문의·본인 수령 도움 확인하기',
  note:'도시와 날짜에 따라 가능한 지원을 확인합니다. 진료·처방은 의사가, 처방 검토·조제는 약사가 담당합니다.',
 },
 zh:{
  title:'这次旅行，对你来说什么最重要？',
  intro:'想放松，也想有新的体验。先从需要的帮助开始。',
  needs:[
   ['ease','把旅行准备交给我们','行程、交通和预约一起安排','希望减少旅行准备的负担，想咨询行程、交通和需要预订的项目。'],
   ['experience','体验当地人的日常','市场、街区和留白时间','除了代表性景点，也想体验市场、街区等当地人的日常，咨询可行的路线和自由活动时间。'],
   ['food','吃到合口味的当地美食','菜单、辣度和饮食偏好','想品尝当地美食，希望按喜欢的食物、辣度和饮食偏好，咨询适合的安排。'],
   ['culture','了解风景背后的故事','历史、文化与当地故事','想在看风景的同时了解当地历史文化，咨询适合听讲解的路线和导游陪同。'],
   ['challenge','徒步或尝试新的挑战','按活动量选择路线','想尝试徒步或新的体验，希望按平时活动量和步行能力，咨询合适的路线、耗时及准备事项。'],
   ['pace','按适合自己的节奏旅行','先确认步行、台阶和休息','希望先了解步行距离、台阶和休息安排，咨询适合同行人的路线和可行的替代方案。'],
   ['independent','让自由行轻松一些','只补上需要的导游、车辆和预约','自由行由我们自行准备，只想在需要的日期获得导游、车辆或预约方面的帮助。'],
   ['question','先问一个具体问题','还没有确定行程也没关系','还没有决定旅行安排，想先确认疑问，再了解适合我们的帮助。'],
  ],
  visitTitle:'在中国的医疗翻译与药房沟通',visitDetail:'按城市、日期确认本人取药协助',
  note:'按城市和日期确认可安排的协助。诊疗和开具处方由医师负责，处方审核和调配由药师负责。',
 },
 en:{
  title:'What matters most on this trip?',
  intro:'Time to unwind or something new to try. Start with the help you need.',
  needs:[
   ['ease','Let us arrange the details','Itinerary, transport and reservations','I would like less preparation to manage. Please help me plan the itinerary, transport and necessary reservations.'],
   ['experience','Experience everyday local life','Markets, neighbourhoods and time to pause','Alongside the main sights, I would like to experience local markets and neighbourhoods. Please advise on practical routes and free time.'],
   ['food','Find local food I will enjoy','Dishes, spice levels and preferences','I would like to try local food. Please help plan around the dishes, spice levels and food preferences that suit our group.'],
   ['culture','Discover the stories behind the sights','History, culture and local knowledge','I would like to understand the area’s history and culture as well as see the scenery. Please advise on suitable routes and guided visits.'],
   ['challenge','Walk further or try something new','Activities suited to your experience','I am interested in trekking or a new experience. Please advise on routes, time needed and preparation suited to our usual activity level and walking ability.'],
   ['pace','Travel at a comfortable pace','Walking, stairs and rest breaks','Please help us understand walking distances, stairs and rest breaks, and discuss routes and practical alternatives that suit our group.'],
   ['independent','Make an independent trip easier','Only the guide, transport or booking help needed','We are planning our own trip and would like help only with guides, transport or reservations on the dates we need them.'],
   ['question','Start with a specific question','It is fine if your plans are undecided','I have not decided on the trip yet. I would like to ask a few questions first and understand what help suits us.'],
  ],
  visitTitle:'Medical interpreting and pharmacy enquiries in China',visitDetail:'Ask about help collecting medicines in person',
  note:'We check support for your city and dates. Doctors handle diagnosis and prescribing; pharmacists review prescriptions and dispense medicines.',
 },
};

/** Existing inquiry pages and the existing session draft are the only handoff. */
export function renderTravelerNeeds(lang='ko',{packageOnly=false}={}){
 const l=locale(lang),t=copy[l],base=l==='ko'?'/':`/${l}/`;
 // No topic is carried in a URL. Omitting trip=custom also keeps an existing
 // selected itinerary when a traveller merely adds a preference.
 const href=base+'consultation.html';
 const cards=t.needs.filter(([id])=>!packageOnly||id!=='independent').map(([id,title,detail,message])=>`<a class="ed-need" data-traveler-need="${id}" data-need-message="${esc(message)}" href="${href}" aria-label="${esc(`${title} · ${detail}`)}"><span class="ed-need-title">${esc(title)}</span></a>`).join('');
 // Care is a real consultation intake; no condition or chosen medicine is
 // carried in its URL, local travel draft, or delegated click analytics.
 const careHref=l==='zh'?'/care/zh/':'/care/';
 const visit=`<a class="ed-need ed-need-sensitive" data-traveler-need="visit-support" data-sensitive-inquiry href="${careHref}"><img class="ed-care-entry-icon" src="/assets/home-20261013/icons/heart.svg" alt="" aria-hidden="true" width="32" height="32" loading="lazy"><span class="ed-care-entry-copy"><span class="ed-care-entry-brand">Local Tour Care</span><span class="ed-need-title">${esc(t.visitTitle)}</span><span class="ed-need-detail">${esc(t.visitDetail)}</span></span><img class="ed-care-entry-arrow" src="/assets/home-20261013/icons/chevron-right.svg" alt="" aria-hidden="true" width="20" height="20" loading="lazy"></a>`;
 return `<section class="ed-shell ed-section ed-needs" id="traveler-needs" data-traveler-needs aria-labelledby="ed-needs-title"><div class="ed-section-head"><h2 id="ed-needs-title">${esc(t.title)}</h2><p class="ed-section-intro">${esc(t.intro)}</p></div><div class="ed-needs-grid">${cards}</div>${visit}<p class="ed-needs-note">${esc(t.note)}</p></section>`;
}
