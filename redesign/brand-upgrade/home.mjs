import {renderStandards,renderTeam,renderEvidence,renderBooking} from './evidence.mjs';
import {renderVideoEvidence} from './video-evidence.mjs';
import {renderTravelerNeeds} from './traveler-needs.mjs';

export const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderHome(lang,{assetBase,directory,archivePhotos={},videos=[],videoReviews=[]}){
 const t=(ko,zh,en)=>({ko,zh,en})[lang];
 const u=file=>(lang==='ko'?'/':'/'+lang+'/')+file;
 const photo=(name,alt,extra='')=>`<img src="${assetBase}photos/${name}" alt="${esc(alt)}" ${extra}>`;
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
 const quickKakao=placement=>`<a class="primary ed-primary ed-kakao" href="https://pf.kakao.com/_hvrmn/chat" data-contact data-contact-mode="inquiry" data-contact-placement="${placement}">카카오톡으로 먼저 물어보기</a>`;
 const quotePrimary=`<a class="primary ed-primary" href="${quoteUrl}" data-ed-action="start_inquiry">${t('여행 상담하기','咨询行程','Discuss your trip')}</a>`;
 const viewPhotos=t('사진 보기','看照片','View photos');
 const cards=featured.map(r=>{
  const cover=archivePhotos[r.scene]?.[0];
  const image=cover
   ? `<img src="${esc(cover.src)}" alt="${esc(cover.alt[lang])}" width="${cover.width}" height="${cover.height}" loading="lazy" decoding="async">`
   : photo(r.image,r.title,'loading="lazy" width="900" height="680"');
  return `<article class="trip-card ed-feature-card">
  <button class="trip-cover ed-feature-cover" type="button" data-route-story="${r.id}" aria-haspopup="dialog" aria-label="${esc(`${viewPhotos} · ${r.title}`)}">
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
  ['products.html#nearby',t('하루투어','一日游','Day tours'),t('천문산·삼림공원·부용진 등','天门山、森林公园、芙蓉镇等','Tianmen, the Forest Park, Furong and more')],
  [t('korean-guide.html','local-guide.html','local-guide.html'),t('현지 가이드','当地导游','Local guides'),t('우리 일정에 맞춰 동행','按日期确认语言与档期','Confirm language and availability')],
  ['airport-transfer.html',t('공항 픽업·샌딩','机场接送','Airport transfers'),t('공항에서 숙소까지','机场与酒店之间','Between the airport and your hotel')],
  ['day-charter.html',t('전용 차량','包车','Private vehicles'),t('하루 이용 또는 구간 이동','全天用车或单程接送','Whole-day hire or a point-to-point ride')],
  ['tickets.html',t('입장권','景区门票','Attraction tickets'),t('날짜·연령·입장 시간 확인','核对日期、年龄与入场时段','Check dates, ages and entry times')],
  ['online-guide.html',t('온라인 여행 도움','线上旅行协助','Online travel support'),t('자유여행 중 이용','自由行途中使用','Help during an independent trip')],
 ].map(([href,title,desc],index)=>`<a class="ed-service" data-ed-service="${['daytour','guide','airport','vehicle','ticket','support'][index]}" href="${u(href)}"><h3>${title}</h3><p>${desc}</p></a>`).join('');
 return `<main class="ed-home">
  <section class="ed-shell ed-hero">
   <div class="ed-hero-copy">
    <p class="ed-kicker">${t('장가계 단독여행 · 자유여행 지원','张家界私人旅行 · 自由行服务','Zhangjiajie private tours · Independent travel')}</p>
    <h1>${t('장가계,<br>우리만의 속도로.','张家界，<br>按我们的节奏。','Zhangjiajie.<br>At your own pace.')}</h1>
    <p class="ed-hero-intro">${t('작은 팀이 한 팀 한 팀의 체력과 취향을 듣습니다. 숙소·차량·가이드를 함께 준비하는 단독여행도, 필요한 도움만 더하는 자유여행도 한국어로 상의해요.','我们是一支小团队，先了解每组游客的体力、兴趣和顾虑。整套安排的私人旅行，或只补充必要帮助的自由行，都一组一组认真沟通。','We’re a small team that starts with your group’s interests, energy and concerns. Plan a complete private trip or add only the help you need to your independent trip.')}</p>
    <ul class="ed-hero-promises"><li>${t('인성을 먼저 보는 가이드 선정','导游人品优先','Guides chosen for how they treat people')}</li><li>${t('쇼핑·추가 관광 강요 없음','不强制购物或加点','No forced shopping or extra tours')}</li><li>${t('출발 전 비용 확정','出发前确认费用','Agreed costs before departure')}</li></ul>
    <div class="ed-actions">
     ${lang==='ko'?quickKakao('home_hero'):quotePrimary}
     ${lang==='ko'
       ? `<a class="ed-text-link" href="${quoteUrl}" data-ed-action="start_inquiry">일정·견적 요청서 작성하기</a>`
       : `<a class="ed-text-link" href="${u('trips.html#all-trips')}">${t('숙박여행 9개 비교','比较9条多日游','Compare 9 multi-day tours')}</a>`}
    </div>
    <p class="ed-hero-foot">${t('날짜 미정이어도 상담 가능 · 항공권 별도','日期未定也可咨询 · 机票另购','You can ask before choosing dates · Flights are separate')}</p>
    <a class="ed-youtube-proof" href="https://www.youtube.com/watch?v=Bwirejhyn1o" data-evidence-video="Bwirejhyn1o" data-evidence-placement="hero" data-ed-intent="video" target="_blank" rel="noopener noreferrer"><span class="ed-youtube-word">YouTube</span><span>${t('현지에서 전하는 로투차, 영상으로 먼저 만나보세요.','先看罗途查的现场视频，了解我们怎样介绍当地。','Meet LocalTour China through our local travel videos.')}</span></a>
   </div>
   <figure class="ed-hero-picture">
    ${photo('mist.webp',t('안개 사이로 겹겹이 솟은 장가계 봉우리','云雾中层层耸立的张家界峰林','Zhangjiajie’s stone pillars rising through mist'),'width="1280" height="1400" fetchpriority="high" loading="eager"')}
    <img class="ed-hero-mascot" src="${assetBase}brand/rotucha-orange-hat-master.png" alt="" aria-hidden="true" width="130" height="150">
    <figcaption class="ed-boutique-note">${t('한 팀 한 팀, 세심하게.','一组一组，用心照顾。','Thoughtful care for your group.')}</figcaption>
   </figure>
  </section>
  <section class="ed-shell ed-intent-section" id="travel-choices" aria-labelledby="ed-intent-title">
   <h2 id="ed-intent-title">${t('어떤 여행을 준비하고 계세요?','你正在准备哪一种旅行？','What kind of trip are you planning?')}</h2>
   <div class="ed-intent-grid">
    <a class="ed-intent-card" href="#journeys" data-ed-intent="private"><span>${t('여행 전체를 함께 준비','整趟私人旅行','A complete private trip')}</span><strong>${t('우리끼리 단독여행','同行人独立成团','Travel with your own group')}</strong><p>${t('숙소·차량·가이드·관광을 한 일정으로. 포함 내역을 확인하고 일행에게 맞춰요.','把住宿、用车、导游和游览作为整套行程确认，按同行人的需求沟通安排。','Hotels, transport, a guide and sightseeing in one itinerary. Review the inclusions, then discuss your group’s needs.')}</p><b>${t('추천 일정 살펴보기','查看推荐行程','Explore itineraries')}</b></a>
    <a class="ed-intent-card" href="#services" data-ed-intent="independent"><span>${t('내가 짜는 자유여행','自己安排自由行','Plan your own trip')}</span><strong>${t('필요한 서비스만','按需购买单项服务','Choose individual services')}</strong><p>${t('하루투어, 가이드, 차량, 입장권. 이미 정한 여행에 필요한 도움만 더하세요.','一日游、导游、车辆、门票，为已安排的旅行补上需要的帮助。','Day tours, guides, transport and tickets. Add the help you need to the plans you already have.')}</p><b>${t('서비스 바로 고르기','直接选择服务','Choose a service')}</b></a>
   </div>
  </section>
  ${renderTravelerNeeds(lang)}
  <section class="ed-section ed-services-band ed-services-compact" id="services" data-ed-section="services">
   <div class="ed-shell">
    <div class="ed-section-head"><h2>${t('필요한 서비스만 예약하기','按需预订单项服务','Book individual services')}</h2><p>${t('원하는 서비스를 누르면 상세 내용과 예약 정보 입력으로 바로 이어져요.','选择需要的服务，直接查看详情并填写完整预订信息。','Choose a service to see its details and complete booking information.')}</p></div>
    <div class="ed-services-grid">${services}</div>
   </div>
  </section>
  ${renderVideoEvidence(lang,{assetBase,videos,reviews:videoReviews})}
  <section class="ed-shell ed-section" id="journeys" data-ed-section="journeys">
   <div class="ed-section-head"><h2>${t('장가계 추천 일정','张家界推荐行程','Featured Zhangjiajie itineraries')}</h2><p>${t('머무는 날과 보고 싶은 풍경으로 먼저 골라보세요. 부모님과 함께라면 걷는 양·계단·쉬는 시간부터 상의해요.','先按旅行天数和想看的风景选择。带父母出行，可以先沟通步行、台阶和休息安排。','Start with the length of your stay and the scenery you want to see. Travelling with parents? Discuss walking, steps and rest breaks first.')}</p></div>
   <div class="nb-party ed-party">
    <span>${t('요금을 볼 인원 · 만 15세 이상','查看报价人数（15岁及以上）','Group size for pricing (ages 15+)')}</span>
    <div class="party-pills">${[2,3,4,5,6].map(n=>`<button type="button" data-home-party="${n}" aria-pressed="${n===4}">${n}</button>`).join('')}</div>
    <small>${t('만 14세 이하 별도 견적','14岁及以下儿童另行报价','Separate quote for children aged 14 and under')}</small>
   </div>
   <div class="ed-feature-grid">${cards}</div>
   ${directory}
  </section>
  ${renderTeam(lang,{assetBase})}${renderStandards(lang)}${renderEvidence(lang,{assetBase})}${renderBooking(lang)}
  <div class="ed-shell ed-closing" id="community">
   <div class="ed-actions" role="navigation" aria-label="${t('영상과 여행 커뮤니티','视频与旅行社区','Videos and travel community')}">
    <a class="ed-text-link" href="https://www.youtube.com/@Lctch/videos" target="_blank" rel="noopener">${t('여행 영상 · YouTube','旅行视频 · YouTube','Travel videos · YouTube')}</a>
    <a class="ed-text-link" href="https://cafe.naver.com/lotocha" target="_blank" rel="noopener">${t('여행 커뮤니티 · Naver Cafe','旅行社区 · Naver Cafe','Travel community · Naver Cafe')}</a>
   </div>
  </div>
  <aside class="ed-mobile-action" data-home-handoff hidden>
   <p>${t('날짜가 미정이어도 괜찮아요','日期未定也可咨询','Dates still undecided?')}</p>
   ${lang==='ko'?quickKakao('home_sticky'):quotePrimary}
  </aside>
 </main>`;
}
