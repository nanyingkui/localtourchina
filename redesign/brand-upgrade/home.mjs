import {renderStandards,renderTeam,renderEvidence,renderBooking} from './evidence.mjs';
import {renderVideoEvidence} from './video-evidence.mjs';
import {renderTravelerNeeds} from './traveler-needs.mjs';
import {mediaImage} from './media-assets.mjs';

export const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderHome(lang,{assetBase,directory,archivePhotos={},videos=[],videoReviews=[]}){
 const t=(ko,zh,en)=>({ko,zh,en})[lang];
 const u=file=>(lang==='ko'?'/':'/'+lang+'/')+file;
 const photo=(name,alt,extra='')=>`<img src="${assetBase}photos/${name}" alt="${esc(alt)}" ${extra}>`;
 const nativePhotoSizes={'mist.webp':[1080,1440],'cliff-privacy.png':[1086,1448],'golden-whip-owner-real.webp':[1672,1115],'furong-riverside-evening.jpg':[1800,1350]};
 const intentSizes='(max-width:760px) calc(100vw - 40px), (max-width:1264px) calc((100vw - 88px) / 2), 588px';
 const routeSizes='(max-width:420px) calc(100vw - 76px), (max-width:760px) calc(100vw - 82px), (max-width:1000px) calc((100vw - 158px) / 3), (max-width:1264px) calc((100vw - 182px) / 3), 361px';
 const proofSizes='(max-width:760px) calc(100vw - 40px), (max-width:1000px) calc((100vw - 108px) / 3), (max-width:1264px) calc((100vw - 120px) / 3), 382px';
 const videoSizes='(max-width:760px) calc(100vw - 40px), (max-width:1000px) calc((100vw - 104px) / 3), (max-width:1264px) calc((100vw - 112px) / 3), 384px';
 // Use the shared manifest's measured variants, including native-size originals.
 const media=(id,extra={})=>mediaImage(id,lang,extra);
 const heroAlt=t('구름 사이로 보이는 장가계 산','云雾中的张家界山景','Zhangjiajie mountains in the mist');
 const heroImage=`<picture><source media="(max-width:600px)" srcset="${assetBase}photos/mist.webp 1080w" sizes="calc(100vw - 40px)" width="1080" height="1440"><source media="(max-width:760px)" srcset="/assets/hero-jpg-1920.webp 1920w, /assets/hero-jpg-2478.webp 2478w" sizes="calc(100vw - 40px)" width="2478" height="1268"><img src="/assets/hero-jpg-2478.webp" srcset="/assets/hero-jpg-1440.webp 1440w, /assets/hero-jpg-1920.webp 1920w, /assets/hero-jpg-2478.webp 2478w" sizes="(min-width:1264px) 696px, (min-width:1000px) calc(60vw - 62.4px), calc(100vw - 64px)" alt="${esc(heroAlt)}" width="2478" height="1268" fetchpriority="high" loading="eager" decoding="async"></picture>`;
 const choicePhoto=(scene,index,fallback,alt)=>{
  const image=archivePhotos[scene]?.[index];
  const [width,height]=nativePhotoSizes[fallback];
  return image
   ? `<img src="${esc(image.src)}" srcset="${esc(image.src)} ${image.width}w" sizes="${esc(intentSizes)}" alt="${esc(image.alt[lang])}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async">`
   : photo(fallback,alt,`srcset="${assetBase}photos/${fallback} ${width}w" sizes="${intentSizes}" width="${width}" height="${height}" loading="lazy" decoding="async"`);
 };
 const featured=[
  {
   id:'regular34',scene:'tianmen',image:'cliff-privacy.png',file:'zhangjiajie-4days.html',
   title:t('천문산·원가계 핵심 코스','天门山与袁家界','Tianmen and Yuanjiajie'),
   duration:t('3박 4일','3晚4天','3 nights / 4 days'),
   note:t('늦은 도착·늦은 귀국 기준 · 도보와 계단 있음','按晚到晚返安排，含步行和台阶','For late flights in and out. Includes walking and steps.'),
  },
  {
   id:'experience45',scene:'huangshi',image:'golden-whip-owner-real.webp',file:'zhangjiajie.html',
   title:t('황석채·금편계 숲길','黄石寨与金鞭溪','Huangshizhai and Golden Whip Stream'),
   duration:t('4박 5일','4晚5天','4 nights / 5 days'),
   note:t('삼림공원 이틀 · 같은 시내 호텔 4박 · 부용진·공연 미포함','森林公园玩两天，同一家市区酒店住4晚，不含芙蓉镇及演出','Two days in the Forest Park, four nights in one city hotel. No Furong or show.'),
  },
  {
   id:'regular56',scene:'furong',image:'furong-riverside-evening.jpg',file:'zhangjiajie-6days.html',
   title:t('장가계·부용진 야경','张家界与芙蓉镇夜景','Zhangjiajie and Furong after dark'),
   duration:t('5박 6일','5晚6天','5 nights / 6 days'),
   note:t('황석채 뒤 호텔 휴식 · 부용진 야경 후 장가계 복귀','黄石寨游览后回酒店休息，游览芙蓉镇夜景后返回张家界','Hotel break after Huangshizhai. Return to Zhangjiajie after Furong’s night views.'),
  },
 ];
 const quoteUrl=u('consultation.html?trip=custom');
 const quickKakao=(placement,label='카카오톡으로 먼저 물어보기')=>`<a class="primary ed-primary ed-kakao" href="https://pf.kakao.com/_hvrmn/chat" data-contact data-contact-mode="inquiry" data-contact-placement="${placement}">${label}</a>`;
 const quotePrimary=`<a class="primary ed-primary" href="${quoteUrl}" data-ed-action="start_inquiry">${t('여행 상담하기','咨询行程','Discuss your trip')}</a>`;
 const viewPhotos=t('사진 크게 보기','放大查看照片','Enlarge photos');
 const cards=featured.map(r=>{
  const cover=archivePhotos[r.scene]?.[0];
  const [width,height]=nativePhotoSizes[r.image];
  const image=cover
   ? `<img src="${esc(cover.src)}" srcset="${esc(cover.src)} ${cover.width}w" sizes="${esc(routeSizes)}" alt="${esc(cover.alt[lang])}" width="${cover.width}" height="${cover.height}" loading="lazy" decoding="async">`
   : photo(r.image,r.title,`srcset="${assetBase}photos/${r.image} ${width}w" sizes="${routeSizes}" loading="lazy" decoding="async" width="${width}" height="${height}"`);
  return `<article class="trip-card ed-feature-card">
  <button class="trip-cover ed-feature-cover hm-photo-frame" type="button" data-home-photo-frame="route" data-route-story="${r.id}" aria-haspopup="dialog" aria-label="${esc(`${viewPhotos} · ${r.title}`)}">
   ${image}
   <span class="ed-photo-tag">${viewPhotos}</span>
  </button>

  <div class="ed-feature-body">
   <p class="ed-duration">${r.duration}</p>
   <h3>${r.title}</h3>
   <p>${r.note}</p>
   <div data-product-glance="${r.id}"></div>
   <a class="ed-detail" data-ed-product="${r.id}" href="${u(r.file)}">${t('일정·포함 내역·요금 보기','查看行程、包含项目与价格','View itinerary, inclusions and price')}</a>
  </div>
 </article>`;
 }).join('');
 const services=[
  ['day-tours.html',t('하루투어','一日游','Day tours'),t('천문산·삼림공원·부용진 등','天门山、森林公园、芙蓉镇等','Tianmen, the Forest Park, Furong and more')],
  [t('korean-guide.html','local-guide.html','local-guide.html'),t('현지 가이드','当地导游','Local guides'),t('우리 일정에 맞춰 동행','按日期确认语言与档期','Confirm language and availability')],
  ['airport-transfer.html',t('공항 픽업·샌딩','机场接送','Airport transfers'),t('공항에서 숙소까지','机场与酒店之间','Between the airport and your hotel')],
  ['day-charter.html',t('전용 차량','包车','Private vehicles'),t('하루 이용 또는 구간 이동','全天用车或单程接送','Whole-day hire or a point-to-point ride')],
  ['tickets.html',t('입장권','景区门票','Attraction tickets'),t('날짜·연령·입장 시간 확인','核对日期、年龄与入场时段','Check dates, ages and entry times')],
  ['online-guide.html',t('온라인 여행 도움','线上旅行协助','Online travel support'),t('자유여행 중 이용','自由行途中使用','Help during an independent trip')],
 ].map(([href,title,desc],index)=>`<a class="ed-service hm-service-link" data-ed-service="${['daytour','guide','airport','vehicle','ticket','support'][index]}" href="${u(href)}"><span class="ed-service-copy"><h3>${title}</h3><span>${desc}</span></span><span class="hm-service-open"><span class="hm-service-open-text">${t('자세히 보기','查看详情','View details')}</span><span class="hm-service-arrow" aria-hidden="true"></span></span></a>`).join('');
 const proofCards=[
  {id:'hotel-homeinn-twin',detail:'hotel-homeinn-breakfast',title:t('편히 쉬는 방.','睡个好觉的房间。','A comfortable place to rest.'),note:t('객실·침대·조식 조건을 함께 확인해요.','一起确认房间、床型和早餐。','Confirm the room, beds and breakfast together.'),href:'zhangjiajie-4days.html#stay',label:t('숙소와 식사 살펴보기','了解住宿与餐食','Explore stays and meals')},
  {id:'vehicle-nine-interior',detail:'vehicle-fourteen-interior',title:t('여유로운 이동.','从容一些的路途。','Comfort along the way.'),note:t('인원과 짐에 맞는 차를 함께 고릅니다.','根据人数和行李，一起选择合适车辆。','Choose a vehicle around your group and luggage.'),href:'day-charter.html',label:t('전용 차량 살펴보기','了解用车服务','Explore private vehicles')},
  {id:'food-sanxiaguo',detail:'food-vegetable-dish',title:t('입맛에 맞는 한 끼.','合口味的一餐。','A meal you will enjoy.'),note:t('먹고 싶은 맛과 식사 취향부터 상의해요.','先聊想吃什么，以及大家的口味。','Start with what your group enjoys eating.'),href:'consultation.html?trip=custom',label:t('우리 여행에 대해 이야기하기','聊聊我们的旅行','Tell us about your trip')},
 ];
 const serviceEvidence=`<section class="ed-shell ed-section hm-everyday" id="travel-details" aria-labelledby="hm-everyday-title"><div class="ed-section-head"><p class="ed-eyebrow">${t('여행의 디테일','旅行细节','Travel details')}</p><h2 id="hm-everyday-title">${t('먹고, 이동하고, 쉬는 시간까지.','吃饭、出行、休息，都认真安排。','Eat well. Travel comfortably. Rest properly.')}</h2><p>${t('숙소·차량·식사 취향을 예약 전에 함께 맞춰요.','住宿、车辆与餐食偏好，预订前一起确认。','Discuss your stay, transport and meals before booking.')}</p></div><div class="hm-proof-grid">${proofCards.map(p=>`<article class="hm-proof-card"><a class="hm-proof-image hm-photo-frame" data-home-photo-frame="service" href="${u(p.href)}">${media(p.id,{sizes:proofSizes})}</a><h3>${p.title}</h3><p>${p.note}</p><a class="ed-text-link" href="${u(p.href)}">${p.label}</a></article>`).join('')}</div><p class="hm-media-note">${t('사진은 호텔 제공 자료와 여행 기록입니다. 실제 조건은 예약 전에 확인합니다.','图片来自酒店资料与旅行记录，实际安排在预订前确认。','Photos include hotel materials and travel records. Confirm the actual arrangements before booking.')}</p></section>`;
 // Keep the existing eight preference links and their draft handoff in a compact disclosure.
 const needs=renderTravelerNeeds(lang).replace(/<a\b[^>]*class="ed-need ed-need-sensitive"[\s\S]*?<\/a>\s*<p class="ed-needs-note">[\s\S]*?<\/p>/,'');
 const standards=renderStandards(lang,{compact:true}).replace(/<img\b[^>]*>/g,'');
 const careUrl=lang==='zh'?'/care/zh/':'/care/';
 const teamSection=renderTeam(lang,{assetBase})
  .replace('class="ed-team-photo"','class="ed-team-photo hm-photo-frame" data-home-photo-frame="team"')
  .replace(/<img src="([^"]+)"/,(_,src)=>`<img src="${src}" srcset="${src} 1672w" sizes="(max-width:760px) calc(100vw - 40px), (max-width:1264px) calc((100vw - 96px) / 2), 584px"`);
 const videoPhotoSources={'huangshi.webp':['huangshi',1280,647],'vehicle-fourteen-interior.jpg':['vehicle-fourteen-interior',1706,1279],'food-market-ingredients.webp':['food-market-ingredients',999,1280]};
 const careSection=`<section class="ed-shell hm-care-section" id="local-tour-care" aria-labelledby="hm-care-title"><div class="hm-care-panel"><div class="hm-care-heading"><span class="hm-care-mark" aria-hidden="true"></span><div><p class="hm-care-brand">Local Tour Care</p><h2 id="hm-care-title">${t('중국 의료 통역·현지 기관 문의','在中国的医疗翻译与当地协助','Medical interpreting and local assistance in China')}</h2></div></div><p class="hm-care-intro">${t('의료 통역과 현지 기관 문의를 돕는, 여행과 별도의 지원 서비스입니다.','协助语言沟通与正规机构对接，独立于旅行服务安排。','Separate support for interpreting and enquiries with local medical providers.')}</p><ul class="hm-care-tags"><li>${t('상담 문의','需求咨询','Consultation enquiries')}</li><li>${t('한국어 통역','语言翻译','Interpreting')}</li><li>${t('정식 기관 문의','正规机构对接','Licensed-provider enquiries')}</li></ul><a class="hm-care-button" data-sensitive-inquiry href="${careUrl}">${t('Local Tour Care 알아보기','了解 Local Tour Care','Explore Local Tour Care')}</a></div></section>`;
 const shortVideoDescriptions=[t('삼림공원 동선을 미리 살펴보세요.','先了解森林公园的游览动线。','Preview the Forest Park route.'),t('공항에서 만나는 과정을 확인해요.','看看抵达机场后如何会合。','See how an airport pickup works.'),t('시장과 식당, 현지의 일상 속으로.','走进市场、餐厅和当地生活。','Explore markets, restaurants and local life.')];
 let videoIndex=0;
 const videoSection=renderVideoEvidence(lang,{assetBase,videos,reviews:videoReviews})
  .replace(/class="ve-photo"/g,'class="ve-photo hm-photo-frame" data-home-photo-frame="video"')
  .replace(/<img src="([^"]+\/photos\/([^"/]+))"[^>]*>/g,(tag,src,name)=>{
   const item=videoPhotoSources[name];if(!item)return tag;
   const [id,width,height]=item;
   const srcset=media(id,{sizes:videoSizes}).match(/\bsrcset="[^"]+"/)[0];
   return tag.replace('<img ',`<img ${srcset} sizes="${esc(videoSizes)}" `).replace(/\bwidth="\d+" height="\d+"/,`width="${width}" height="${height}"`);
  })
  .replace(/<span class="ve-description">[\s\S]*?<\/span>/g,()=>`<span class="ve-description">${shortVideoDescriptions[videoIndex++]}</span>`)
  .replace(/<p class="ve-intro">[\s\S]*?<\/p>/,`<p class="ve-intro">${t('동선·공항·현지 생활, 현장에서 기록한 영상입니다.','景区路线、机场会合和当地生活，来自现场记录。','Routes, arrivals and local life, recorded on location.')}</p>`)
  .replace(/(<aside class="ve-review"[\s\S]*?<\/aside>)/,`<details class="hm-video-note"><summary>${t('영상으로 로투차를 알게 된 여행자의 이야기','从视频认识我们的旅行者，怎么说','A traveller who found us through our videos')}</summary>$1</details>`);
 return `<main class="ed-home">
  <section class="ed-shell ed-hero hm-hero">
   <div class="ed-hero-copy">
    <p class="ed-kicker">${t('장가계 단독여행 · 자유여행 지원','张家界私人旅行 · 自由行服务','Zhangjiajie private tours · Independent travel')}</p>
    <h1>${t('장가계,<br> 우리만의 속도로.','张家界，<br> 按我们的节奏。','Zhangjiajie.<br> At your own pace.')}</h1>
    <p class="ed-hero-intro">${t('단독여행부터 현지 서비스까지, 한국어로 편하게 준비하세요.','整套私人旅行，或只选所需服务，与当地团队轻松安排。','Private trips or local support, planned with our small team.')}</p>
    <div class="ed-actions">${lang==='ko'?quickKakao('home_hero','카카오톡 상담하기'):quotePrimary}${lang==='ko'?`<a class="ed-text-link hm-secondary" href="${quoteUrl}" data-ed-action="start_inquiry">일정·견적 요청</a>`:`<a class="ed-text-link hm-secondary" href="${u('trips.html#all-trips')}">${t('일정 살펴보기','查看行程','View itineraries')}</a>`}</div>
   </div>
   <figure class="ed-hero-picture hm-hero-picture hm-photo-frame" data-home-photo-frame="hero">${heroImage}</figure>
   <div class="hm-hero-meta"><ul class="ed-hero-promises"><li>${t('인성을 먼저 보는 가이드 선정','导游人品优先','Guides chosen for how they treat people')}</li><li>${t('쇼핑·추가 관광 강요 없음','不强制购物或加点','No forced shopping or extra tours')}</li><li>${t('출발 전 비용 확인','出发前确认费用','Costs agreed before departure')}</li></ul><a class="ed-youtube-proof" href="https://www.youtube.com/watch?v=Bwirejhyn1o" data-evidence-video="Bwirejhyn1o" data-evidence-placement="hero" data-ed-intent="video" target="_blank" rel="noopener noreferrer"><span class="ed-youtube-word">YouTube</span><span>${t('현지 영상으로 먼저 만나기','先从当地视频了解我们','Meet us through our local videos')}</span></a><p class="ed-hero-foot">${t('날짜 미정이어도 상담 가능 · 항공권 별도','日期未定也可咨询 · 机票另购','You can ask before choosing dates · Flights are separate')}</p></div>
  </section>
  <section class="ed-shell ed-intent-section" id="travel-choices" aria-labelledby="ed-intent-title">
   <div class="ed-section-head"><h2 id="ed-intent-title">${t('어떤 여행을 준비하고 계세요?','你正在准备哪一种旅行？','What kind of trip are you planning?')}</h2><p>${t('여행 전체를 맡기거나, 필요한 서비스만 골라보세요.','选择整套旅行，或只补上需要的服务。','Choose a complete trip or just the services you need.')}</p></div>
   <div class="ed-intent-grid">
    <a class="ed-intent-card" href="${u('trips.html')}" data-ed-intent="private"><div class="ed-intent-image hm-photo-frame" data-home-photo-frame="intent">${choicePhoto('tianmen',2,'mist.webp',t('장가계의 산봉우리','张家界峰林','Zhangjiajie’s mountain peaks'))}<span>${t('우리 일행만의 여행','同行人独立成团','Just your own group')}</span></div><div class="ed-intent-copy"><strong>${t('우리끼리 단독여행','整套私人旅行','A complete private trip')}</strong><p>${t('숙소 · 차량 · 가이드 · 관광','住宿 · 用车 · 导游 · 游览','Hotels · Transport · Guide · Sightseeing')}</p><b>${t('일정·포함 내역 보기','查看行程与包含项目','Explore itineraries and inclusions')}</b></div></a>
    <a class="ed-intent-card" href="${u('services.html')}" data-ed-intent="independent"><div class="ed-intent-image hm-photo-frame" data-home-photo-frame="intent">${media('furong-riverside-evening',{sizes:intentSizes})}<span>${t('내가 짜는 자유여행','自己安排自由行','Plan your own trip')}</span></div><div class="ed-intent-copy"><strong>${t('필요한 서비스만','按需选择单项服务','Just the services you need')}</strong><p>${t('하루투어 · 가이드 · 차량 · 입장권','一日游 · 导游 · 车辆 · 门票','Day tours · Guides · Transport · Tickets')}</p><b>${t('서비스 바로 고르기','直接选择服务','Choose a service')}</b></div></a>
   </div>
  </section>
  <div class="ed-shell hm-choice-extras"><details class="hm-needs-disclosure"><summary>${t('여행 취향부터 이야기하고 싶다면','也可以先聊聊旅行偏好','Start with what matters to your group')}</summary>${needs}</details></div>
  ${careSection}
  <section class="ed-section ed-services-band ed-services-compact hm-services" id="services" data-ed-section="services">
   <div class="ed-shell">
    <div class="ed-section-head"><div><h2>${t('필요한 도움을, 필요한 만큼.','需要多少帮助，就选多少。','The help you need. Nothing more.')}</h2><p class="hm-section-intro">${t('날짜와 일정에 맞는 서비스를 골라 자세히 확인하세요.','选一项服务，查看内容、费用与安排。','Choose a service to check its scope, price and arrangements.')}</p></div><a class="ed-text-link" href="${u('services.html')}">${t('서비스 전체 보기','查看全部服务','Explore all services')}</a></div>
    <div class="ed-services-grid">${services}</div>
   </div>
  </section>
  <section class="ed-shell ed-section hm-journeys" id="journeys" data-ed-section="journeys">
   <div class="ed-section-head"><h2>${t('장가계 추천 일정','张家界推荐行程','Featured Zhangjiajie itineraries')}</h2><p>${t('머무는 날과 보고 싶은 풍경으로 골라보세요.','按停留天数，选择想看的风景。','Choose by the time you have and the views you want to see.')}</p></div>
   <div class="nb-party ed-party">
    <span>${t('요금을 볼 인원 · 만 15세 이상','查看报价人数（15岁及以上）','Group size for pricing (ages 15+)')}</span>
    <div class="party-pills">${[2,3,4,5,6].map(n=>`<button type="button" data-home-party="${n}" aria-pressed="${n===4}">${n}</button>`).join('')}</div>
    <small>${t('만 14세 이하 별도 견적','14岁及以下儿童另行报价','Separate quote for children aged 14 and under')}</small>
   </div>
   <div class="ed-feature-grid">${cards}</div>
   <div class="hm-all-routes"><a class="ed-text-link" href="${u('trips.html#all-trips')}">${t('숙박여행 전체 비교하기','比较全部多日旅行','Compare all multi-day trips')}</a><details class="hm-route-directory"><summary>${t('모든 코스 이름 보기','查看全部路线名称','See all route names')}</summary>${directory}</details></div>
  </section>
  <div class="hm-everyday-band">${serviceEvidence}</div>
  <div class="hm-trust-area">${videoSection}<div class="ed-shell hm-trust-disclosures"><div class="ed-section-head hm-trust-heading"><h2>${t('편안한 여행은, 미리 나눈 약속에서.','安心，从提前说清楚开始。','Confidence begins with clear expectations.')}</h2><p>${t('팀의 운영 방식과 실제 후기, 예약 전 확인할 내용을 살펴보세요.','服务方式、真实反馈和预订前要确认的事。','Explore our approach, traveller stories and booking details.')}</p></div><details class="hm-trust-details"><summary>${t('작은 현지 팀이 여행을 준비하는 방식','当地小团队，怎样照顾每一组客人','How a small local team prepares your trip')}</summary>${teamSection}${standards}</details><details class="hm-trust-details"><summary>${t('여행자가 남긴 실제 이야기','看看旅行者留下的真实经历','Read real traveller experiences')}</summary>${renderEvidence(lang,{assetBase})}</details><details class="hm-trust-details"><summary>${t('예약 전에 함께 확인하는 것','预订前，我们一起确认什么','What we confirm before you book')}</summary>${renderBooking(lang)}</details></div>
   <div class="ed-shell hm-closing" id="community"><h2>${t('아직 정해지지 않아도 괜찮아요.','还没想好，也没关系。','Your plans can still be undecided.')}</h2><p>${t('함께 가는 분들과 원하는 여행부터 들려주세요.','先告诉我们，和谁一起、想怎样旅行。','Tell us who is travelling and what you would enjoy.')}</p><div class="ed-actions">${lang==='ko'?quickKakao('home_closing'):quotePrimary}</div><div class="hm-community-links" role="navigation" aria-label="${t('영상과 여행 커뮤니티','视频与旅行社区','Videos and travel community')}"><a href="https://www.youtube.com/@Lctch/videos" target="_blank" rel="noopener">YouTube</a><a href="https://cafe.naver.com/lotocha" target="_blank" rel="noopener">Naver Cafe</a><a href="${u('independent-travel.html')}">${t('여행 준비 정보','旅行准备','Travel preparation')}</a><a href="${u('reviews.html')}">${t('여행 후기','真实反馈','Traveller stories')}</a></div></div>
  </div>
  <aside class="ed-mobile-action" data-home-handoff hidden>
   <p>${t('날짜가 미정이어도 괜찮아요','日期未定也可咨询','Dates still undecided?')}</p>
   ${lang==='ko'?quickKakao('home_sticky'):quotePrimary}
  </aside>
 </main>`;
}
