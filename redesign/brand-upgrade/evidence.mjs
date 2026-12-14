import fs from 'node:fs';

// Editorial summaries are grounded in the maintained, permission-cleared public
// review archive. They are not presented as quotations or verified-booking stats.
const reviews = new Map(JSON.parse(fs.readFileSync(new URL('../../src/reviews.json', import.meta.url), 'utf8')).map(review => [review.id, review]));
const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));
const locale = lang => String(lang).startsWith('zh') ? 'zh' : String(lang).startsWith('en') ? 'en' : 'ko';
const localPath = (lang, page) => `/${locale(lang) === 'ko' ? '' : locale(lang) + '/'}${page}`;
const asset = (base, file) => `${String(base || '/assets/notebook/bfeacd45dd7d/').replace(/\/$/, '')}/photos/${file}`;

const copy = {
  ko: {
    standards: {
      eyebrow: '로투차가 여행을 대하는 방식',
      title: '좋은 여행은, 사람을 대하는 태도에서.',
      intro: '함께하는 사람을 존중하고, 정한 약속을 지키는 것을 먼저 봅니다.',
      items: [
        ['가이드는 인성과 태도부터 살펴요', '안내 능력과 함께 손님을 존중하는 태도, 약속을 지키는 자세를 중요하게 봅니다. 여행 중 불편한 점도 로투차 상담 채널에서 확인합니다.'],
        ['쇼핑·추가 관광을 강요하지 않아요', '원하지 않는 쇼핑이나 추가 관광을 권유하며 압박하지 않습니다. 구매나 추가 항목을 거절해도 약속한 서비스는 그대로 이어갑니다.'],
        ['여행비는 출발 전에 함께 정해요', '일정과 포함·별도 항목, 일행 전체 비용을 미리 확인합니다. 이후 원하는 변경이 생기면 가능 여부와 추가 비용을 설명하고 동의한 뒤 진행해요.'],
        ['같은 코스도, 일행에 맞춰 안내해요', '걷는 속도와 쉬는 시간, 식사 취향과 궁금한 이야기를 먼저 듣습니다. 가이드는 정한 일정 안에서 각 일행의 상황에 맞는 동선과 대안을 상의합니다.'],
      ],
      note: '날씨·관광지 운영과 예약 변경은 현장 상황 및 실제 제공업체의 조건을 확인합니다.',
    },
    evidence: {
      eyebrow: '여행자가 남긴 실제 이야기',
      title: '좋았다는 말 뒤에, 이런 시간이 있었어요.',
      intro: '어떤 여행이었고, 무엇을 함께 조율했는지 원문과 함께 읽어보세요.',
      source: '원문 읽기',
      all: '여행 이야기 더 보기',
      note: '작성자의 당시 경험을 편집 요약했습니다. 각 사례는 별도의 여행이며, 같은 일정·가이드 배정이나 무료 변경을 보장하지 않습니다. 원문은 한국어이며 Cafe 로그인·가입이 필요할 수 있어요.',
      cases: [
        {id:'265', kind:'가족 6명 · 단독 여행', title:'영상으로 알아보고, 우리 속도로.', body:'낯선 현지 여행사라 망설였지만 YouTube·Cafe 활동과 상담 응대를 보고 선택한 가족입니다. 단독 차량으로 여유롭게 움직이고 현지 식사를 즐긴 경험을 전합니다.', detail:'날씨로 인한 시야 제한, 운전 방식, 담배 냄새에 대한 불편과 주의점도 함께 담았습니다.'},
        {id:'263', kind:'어르신 동반 5명 · 이틀 단독투어', title:'쉬어 갈 자리까지 살핀 이틀.', body:'여행 중 필요한 이틀만 단독투어를 예약했습니다. 가이드가 앉아 기다릴 곳과 엘리베이터 이용을 도와, 고령 가족의 체력 부담을 덜어준 경험입니다.', detail:'당시 현장에서 받은 배려에 관한 후기입니다. 대기·이동 방식은 현장 운영에 따르며, 대기 없는 입장을 보장하지 않습니다.'},
        {id:'292', kind:'3인 자유여행 · 필요한 예약만', title:'우리끼리 여행하고, 필요한 예약만.', body:'천문산·삼림공원 입장권, 공연과 공항 차량 예약을 맡긴 세 사람의 이야기입니다. 반복되는 질문과 일정 변경에 차분히 답해준 점을 고마워했습니다.', detail:'숙소와 일정은 여행자가 직접 준비했고, 로투차에는 필요한 예약과 관련 안내를 맡겼습니다.'},
      ],
    },
    booking: {
      eyebrow: '마음이 정해지기 전, 확인할 것',
      title: '출발 전에 정하고, 여행에 집중하세요.',
      intro: '일행에게 필요한 도움부터 듣고, 일정·서비스 범위·총액과 연락 방법을 문서로 확인합니다.',
      steps: [
        ['원하는 여행부터 이야기해요', '인원과 필요한 도움을 알려주세요. 날짜가 미정이어도 괜찮아요.'],
        ['일정·포함 내역·총액을 확인해요', '동선·휴식·식사, 호텔과 가이드 날짜를 맞추고 1인 금액과 일행 총액을 확인해요.'],
        ['조건을 확인한 뒤 예약해요', '제공·수금 주체와 변경·취소 조건을 확인하고, 출발 전 일정·비용·연락처를 문서로 정리해요.'],
      ],
      sampleLabel: '확인 내용 예시 · 실제 예약 문서가 아닙니다',
      sampleTitle: '예약 전 확인 목록',
      fields: [
        ['여행·일행', '날짜·항공편, 성인·어린이 인원과 이동 조건'],
        ['호텔·현장 안내', '호텔 지점·객실·침대 조건, 배정 가이드와 연락 방법'],
        ['총액·서비스 범위', '1인 금액·일행 총액, 포함·별도 항목과 추가 요금 발생 조건'],
        ['제공·결제', '계약·현지 접대·수금 주체, 예약금·잔금과 결제 방법'],
        ['변경·취소', '변경 가능 여부, 취소 기준·이미 발생한 비용과 환불 처리'],
      ],
      note: '위 항목은 무엇을 확인하는지 보여주는 예시입니다. 실제 예약은 해당 여행의 최종 안내·확인 문서를 기준으로 진행합니다.',
      action: '우리 일정으로 상담하기',
    },
    team: {
      title: '여행의 중심은, 함께 가는 분들입니다.',
      body: '보고 싶은 풍경, 쉬는 시간, 식사 취향을 먼저 듣습니다. 여행 전체를 맡기거나 필요한 부분만 도움받을 수 있어요.',
      guideBody: '가이드는 날짜·언어·동선·요청에 맞춰 배정합니다. 상담 내용을 현장 담당자에게 전달해 일행의 속도에 맞춰 안내해요.',
      imageAlt: '장가계 금편계 숲길과 계곡',
      action: '가이드 서비스와 배정 안내',
    },
  },
  zh: {
    standards: {
      eyebrow: '罗途查看待旅行的方式',
      title: '好的旅行，从怎样对待人开始。',
      intro: '我们首先看重尊重客人的态度，以及把约定做到的责任心。',
      items: [
        ['选择导游，先看人品和态度', '除了带领和讲解能力，我们重视对客人的尊重、耐心和守约。旅行中遇到不舒服的情况，也可以通过罗途查的咨询渠道反馈。'],
        ['不强迫购物或增加游览项目', '不通过施压引导不想要的购物或加点。拒绝购买、拒绝增加项目后，约定的服务照常继续。'],
        ['旅行费用，出发前说清楚', '提前确认行程、包含与另付项目，以及同行人的总费用。之后如有主动提出的变更，先说明可行性和额外费用，经同意再安排。'],
        ['同样的路线，也按每组客人的情况带领', '先了解步行节奏、休息、口味和感兴趣的内容。导游在约定行程内，结合每组客人的情况商量路线和可行的调整。'],
      ],
      note: '天气、景区运营及预订变更，需要按现场情况和实际服务提供方的条件确认。',
    },
    evidence: {
      eyebrow: '旅行者留下的真实经历',
      title: '一句满意背后，是这些被照顾的时刻。',
      intro: '当时是怎样的旅行，又一起调整了什么？可以结合原文了解。',
      source: '阅读原文',
      all: '查看更多旅行故事',
      note: '以下为作者当时经历的编辑摘要，各自属于不同旅行，不代表同样的行程、指定导游或免费变更承诺。原文为韩语，Cafe 可能需要登录或加入。',
      cases: [
        {id:'265', kind:'六人家庭 · 独立成团', title:'先从视频了解，再按自己的节奏走。', body:'一家人起初对陌生的当地旅行社有顾虑，后来因 YouTube、Cafe 内容和咨询回复而选择罗途查。作者认可单独用车带来的从容节奏，也喜欢当地餐食。', detail:'后记也保留了天气影响视野、驾驶方式和吸烟环境带来的不便与提醒。'},
        {id:'263', kind:'年长家人同行 · 五人 · 两天私人游览', title:'连等候时在哪里休息，也有人留意。', body:'这家人只在旅行中的两天预订了私人游览服务。作者特别提到导游协助长辈坐着等候、使用电梯，减少了体力负担。', detail:'这是当时现场照顾的经历；等待和通行安排仍取决于现场情况，不代表免排队承诺。'},
        {id:'292', kind:'三人自由行 · 按需预订协助', title:'自己旅行，需要的预订有人协助。', body:'三人委托预订天门山、森林公园门票、演出及机场车辆。作者感谢多次提问和调整计划时，仍得到耐心说明。', detail:'住宿和日常路线由旅行者自行安排，罗途查提供的是所列预订及相关说明。'},
      ],
    },
    booking: {
      eyebrow: '做决定前，把重要的事说清楚',
      title: '出发前确定，把心思留给旅行。',
      intro: '先听取同行人需要的帮助，再书面确认行程、服务范围、总费用和联系方法。',
      steps: [
        ['先说想怎样旅行', '告诉我们人数和需要的帮助，日期未定也可咨询。'],
        ['确认行程、包含项目与总额', '核对路线、休息、餐食、酒店及导游日期，确认每人金额和同行人总额。'],
        ['看清条件后再预订', '确认服务、收款主体及变更取消条件，出发前书面整理行程、费用和联系方式。'],
      ],
      sampleLabel: '确认内容示意 · 并非实际订单文件',
      sampleTitle: '付款前确认清单',
      fields: [
        ['行程与同行人', '日期与航班、成人与儿童人数、交通需求'],
        ['酒店与现场接待', '酒店具体分店、房型与床铺条件、导游安排及联系方法'],
        ['总额与服务范围', '每人金额、团队总额、包含与不包含、额外收费的触发条件'],
        ['服务与付款', '签约、当地接待和收款主体，定金、尾款及付款方式'],
        ['变更与取消', '能否变更、取消标准、已经发生的费用与退款处理'],
      ],
      note: '以上仅示意需要核对哪些内容。实际预订以该次旅行的最终说明及确认文件为准。',
      action: '咨询我们的行程',
    },
    team: {
      title: '旅行的中心，是每一位同行的人。',
      body: '先听取想看的风景、休息和餐食偏好。整趟旅行交给我们，或只补上需要的帮助，都可以。',
      guideBody: '导游按日期、语言、路线和需求安排。咨询内容会交接给现场人员，按每组客人的节奏带领。',
      imageAlt: '张家界金鞭溪的林间步道与溪流',
      action: '了解导游服务与安排',
    },
  },
  en: {
    standards: {
      eyebrow: 'How we approach travel',
      title: 'Good travel starts with how people are treated.',
      intro: 'Respect for our guests and keeping our word come first.',
      items: [
        ['Character and attitude matter in guide selection', 'Alongside guiding ability, we look for respect, patience and reliability. If anything feels wrong during your trip, raise it through the LocalTourChina enquiry channel.'],
        ['No pressure to shop or add activities', 'We do not pressure you into shopping or extra visits. Declining a purchase or an extra does not change the service we have agreed to provide.'],
        ['Agree the travel costs before departure', 'Confirm the itinerary, inclusions, separate costs and group total in advance. If you later request a change, we explain availability and any extra cost and obtain your agreement first.'],
        ['Guide each group at its own pace', 'We ask about walking, rest breaks, food preferences and interests. Your guide discusses practical routes and adjustments for your group within the agreed itinerary.'],
      ],
      note: 'Weather, attraction operations and booking changes remain subject to actual conditions and the service provider’s terms.',
    },
    evidence: {
      eyebrow: 'Real travellers, real experiences',
      title: 'The moments behind a good trip.',
      intro: 'See what the trip involved, what was adjusted, and what the travellers actually wrote.',
      source: 'Read the original',
      all: 'More traveller stories',
      note: 'These are edited summaries of separate trips, not promises of the same itinerary, a particular guide or free changes. Originals are in Korean; Cafe login or membership may be required.',
      cases: [
        {id:'265', kind:'Family of six · private group', title:'From watching the videos to travelling at their own pace.', body:'Initially unsure about an unfamiliar local agency, this family chose LocalTourChina after seeing its YouTube and Cafe activity and receiving replies. They valued their own vehicle, an unhurried pace and local meals.', detail:'The account also raises concerns about weather limiting the views, driving practices and discomfort from tobacco smoke.'},
        {id:'263', kind:'Five with an elderly relative · two private tour days', title:'Two days with room to rest.', body:'The family booked a private tour for only two days of their trip. The writer valued help finding seated waiting places and using lifts, which eased an elderly relative’s physical strain.', detail:'This describes assistance on that visit. Queues and access arrangements depend on conditions; priority entry is not guaranteed.'},
        {id:'292', kind:'Three independent travellers · booking assistance', title:'Their own trip, with help booking the essentials.', body:'Three travellers used help booking Tianmen Mountain and Forest Park tickets, a show and airport transfers. The writer appreciated patient answers through repeated questions and itinerary changes.', detail:'They planned the trip and booked their own hotels, using LocalTourChina for these reservations and related advice.'},
      ],
    },
    booking: {
      eyebrow: 'Before you make your decision',
      title: 'Agree the details before departure. Enjoy the trip.',
      intro: 'We listen to the help your group needs, then confirm the itinerary, service scope, total cost and contact details in writing.',
      steps: [
        ['Tell us how you want to travel', 'Start with your group and the help you need. Your dates can still be undecided.'],
        ['Review the itinerary, inclusions and total', 'Agree routes, breaks, meals, hotels and guide dates. Check the per-person price and group total.'],
        ['Check the terms, then book', 'Confirm providers, payment recipients and change or cancellation terms. Get the itinerary, costs and contacts in writing before departure.'],
      ],
      sampleLabel: 'Illustrative checklist · not an actual booking document',
      sampleTitle: 'Before-payment checklist',
      fields: [
        ['Trip and travellers', 'Dates and flights, adult and child numbers, and transport requirements'],
        ['Hotel and local support', 'The exact hotel, room and bed arrangements, guide assignment and contact method'],
        ['Total and service scope', 'Per-person price and group total, inclusions, exclusions and what triggers an extra charge'],
        ['Providers and payment', 'Contracting, local reception and payment recipients; deposit, balance and payment method'],
        ['Changes and cancellation', 'What can be changed, cancellation terms, costs already incurred and refund handling'],
      ],
      note: 'This shows the information to check. An actual reservation follows the final information and confirmation documents for that trip.',
      action: 'Discuss our trip',
    },
    team: {
      title: 'The people on the trip come first.',
      body: 'We start with your interests, rest breaks and food preferences. Ask us to arrange the trip or help with just the parts you need.',
      guideBody: 'Guides are assigned by dates, language, route and requests. Your consultation details go to the local team so they can work with your group’s pace.',
      imageAlt: 'A forest path beside Golden Whip Stream in Zhangjiajie',
      action: 'Guide services and assignment',
    },
  },
};

// Short homepage labels keep the complete standards and case context available
// in native disclosures, with no script required to read them.
const scanCopy = {
  ko: {
    standards:['존중하는 가이드','쇼핑·추가 관광 강요 없음','출발 전 비용 확인','일행에 맞춘 속도'],
    standardsMore:'서비스 기준 자세히 보기',
    storyMore:'여행 배경·참고할 점 보기',
    stories:{'265':'단독 차량의 여유와 현지 식사를 이야기합니다.','263':'앉아서 기다릴 자리와 엘리베이터 이용이 도움이 됐습니다.','292':'입장권·공연·공항 차량만 맡긴 자유여행입니다.'},
  },
  zh: {
    standards:['尊重客人的导游','不强制购物或加点','出发前确认费用','照顾同行人的节奏'],
    standardsMore:'展开查看服务标准',
    storyMore:'查看旅行背景与注意事项',
    stories:{'265':'分享独立用车的从容与当地餐食体验。','263':'坐着等候和乘坐电梯的安排，帮助长辈节省体力。','292':'自由行只委托门票、演出和机场用车预订。'},
  },
  en: {
    standards:['Respectful guides','No forced shopping or extras','Costs agreed in advance','Your group’s pace'],
    standardsMore:'Read our service standards',
    storyMore:'Trip context and points to note',
    stories:{'265':'An unhurried private vehicle and local meals.','263':'Seated waiting places and lifts helped an elderly relative.','292':'Booking tickets, a show and airport transport for an independent trip.'},
  },
};

function heading(eyebrow, title, intro = '') {
  return `<div class="ed-section-head"><p class="ed-eyebrow">${esc(eyebrow)}</p><h2>${esc(title)}</h2>${intro ? `<p class="ed-section-intro">${esc(intro)}</p>` : ''}</div>`;
}

export function renderStandards(lang = 'ko', {compact = false} = {}) {
  const text = copy[locale(lang)].standards;
  if (!compact) return `<section class="ed-standards ed-section" id="service-standards" aria-labelledby="ed-standards-title">${heading(text.eyebrow, text.title, text.intro).replace('<h2>', '<h2 id="ed-standards-title">')}<ol class="ed-standard-list">${text.items.map(([title, body]) => `<li><h3>${esc(title)}</h3><p>${esc(body)}</p></li>`).join('')}</ol><p class="ed-section-note">${esc(text.note)}</p></section>`;
  const scan = scanCopy[locale(lang)];
  return `<section class="ed-standards ed-section" id="service-standards" aria-labelledby="ed-standards-title">${heading(text.eyebrow, text.title, text.intro).replace('<h2>', '<h2 id="ed-standards-title">')}<ol class="ed-standard-list ed-standard-highlights">${scan.standards.map((title,index) => `<li><img src="/assets/home-20261013/icons/${['heart','check','edit','clock'][index]}.svg" alt="" aria-hidden="true" width="32" height="32" loading="lazy"><h3>${esc(title)}</h3></li>`).join('')}</ol><details class="ed-copy-details ed-standards-details"><summary>${esc(scan.standardsMore)}</summary><div class="ed-standard-explanations">${text.items.map(([title,body])=>`<div><h3>${esc(title)}</h3><p>${esc(body)}</p></div>`).join('')}</div></details><p class="ed-section-note">${esc(text.note)}</p></section>`;
}

export function renderEvidence(lang = 'ko', {assetBase} = {}) {
  const text = copy[locale(lang)].evidence;
  const scan = scanCopy[locale(lang)];
  // assetBase is intentionally accepted for the shared renderer contract. Case
  // summaries do not reuse unrelated guest photographs as if they were evidence.
  void assetBase;
  const cases = text.cases.map(item => {
    const review = reviews.get(item.id);
    if (!review || review.kind !== 'review' || !['guest_travel_story', 'ticket_and_pickup_experience'].includes(review.classification)) throw new Error(`Missing public traveller story: ${item.id}`);
    return `<article class="ed-case" data-review-id="${esc(item.id)}"><p class="ed-case-kind">${esc(item.kind)}</p><h3>${esc(item.title)}</h3><p class="ed-case-body">${esc(scan.stories[item.id])}</p><details class="ed-copy-details ed-case-details"><summary>${esc(scan.storyMore)}</summary><p class="ed-case-body">${esc(item.body)}</p><p class="ed-case-context">${esc(item.detail)}</p></details><div class="ed-case-source"><span class="ed-case-byline"><span class="ed-case-author">${esc(review.author)}</span><br><time datetime="${esc(review.publishedAt)}">${esc(review.publishedAt.replaceAll('-', '.'))}</time></span><a href="${esc(review.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(text.source)}</a></div></article>`;
  }).join('');
  return `<section class="ed-evidence ed-section" id="real-stories" aria-labelledby="ed-evidence-title">${heading(text.eyebrow, text.title, text.intro).replace('<h2>', '<h2 id="ed-evidence-title">')}<div class="ed-case-grid">${cases}</div><div class="ed-evidence-foot"><p class="ed-section-note">${esc(text.note)}</p><a class="ed-text-link" href="${localPath(lang, 'reviews.html')}">${esc(text.all)}</a></div></section>`;
}

export function renderBooking(lang = 'ko') {
  const text = copy[locale(lang)].booking;
  return `<section class="ed-booking ed-section" id="before-booking" aria-labelledby="ed-booking-title">${heading(text.eyebrow, text.title, text.intro).replace('<h2>', '<h2 id="ed-booking-title">')}<div class="ed-booking-layout"><div class="ed-booking-process"><ol class="ed-booking-steps">${text.steps.map(([title, body]) => `<li><h3>${esc(title)}</h3><p>${esc(body)}</p></li>`).join('')}</ol><a class="ed-button" href="${localPath(lang, 'consultation.html')}?trip=custom">${esc(text.action)}</a></div><div class="ed-confirmation-sample"><p class="ed-sample-label">${esc(text.sampleLabel)}</p><details class="ed-confirmation-details"><summary>${esc(text.sampleTitle)}</summary><dl>${text.fields.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl><p class="ed-section-note">${esc(text.note)}</p></details></div></div></section>`;
}

export function renderTeam(lang = 'ko', {assetBase,packageOnly=false} = {}) {
  const text = copy[locale(lang)].team;
  const guide = localPath(lang, lang === 'ko' ? 'korean-guide.html' : 'local-guide.html');
  return `<section class="ed-team ed-section" id="people" aria-labelledby="ed-team-title">
    <div class="ed-section-head"><h2 id="ed-team-title">${esc(text.title)}</h2></div>
    <div class="ed-team-layout">
      <div class="ed-team-copy"><p>${esc(text.body)}</p><p>${esc(text.guideBody)}</p>${packageOnly?'':`<a class="ed-text-link" href="${guide}">${esc(text.action)}</a>`}</div>
      <figure class="ed-team-photo"><img src="${esc(asset(assetBase, 'golden-whip-owner-real.webp'))}" alt="${esc(text.imageAlt)}" width="1672" height="1115" loading="lazy" decoding="async"></figure>
    </div>
  </section>`;
}
