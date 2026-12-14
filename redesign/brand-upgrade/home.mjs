import {serviceShortcuts} from './journey-navigation.mjs';
import {getPlan} from './product-range-data.mjs';
import {guideRate,supportRate} from './service-rate-labels.mjs';
import {renderStandards,renderTeam,renderEvidence,renderBooking} from './evidence.mjs';
import {renderVideoEvidence} from './video-evidence.mjs';
import {renderTravelerNeeds} from './traveler-needs.mjs';
import {mediaImage} from './media-assets.mjs';
import {renderHomepagePlanner} from './homepage-planner.mjs';
import {renderPrivateTourService} from './private-tour-service.mjs';

export const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderHome(lang,{assetBase,directory,archivePhotos={},videos=[],videoReviews=[]}){
 const t=(ko,zh,en)=>({ko,zh,en})[lang];
 const u=file=>(lang==='ko'?'/':'/'+lang+'/')+file;
 const videoSizes='(max-width:760px) calc(100vw - 40px), (max-width:1000px) calc((100vw - 104px) / 3), (max-width:1264px) calc((100vw - 112px) / 3), 384px';
 // Use the shared manifest's measured variants, including native-size originals.
 const media=(id,extra={})=>mediaImage(id,lang,extra);
 const heroAlt=t('구름 사이로 보이는 장가계 산','云雾中的张家界山景','Zhangjiajie mountains in the mist');
 const heroImage=`<picture><source media="(max-width:600px)" srcset="${assetBase}photos/mist.webp 1080w" sizes="calc(100vw - 40px)" width="1080" height="1440"><source media="(max-width:760px)" srcset="/assets/hero-jpg-1920.webp 1920w, /assets/hero-jpg-2478.webp 2478w" sizes="calc(100vw - 40px)" width="2478" height="1268"><img src="/assets/hero-jpg-2478.webp" srcset="/assets/hero-jpg-1440.webp 1440w, /assets/hero-jpg-1920.webp 1920w, /assets/hero-jpg-2478.webp 2478w" sizes="(min-width:1264px) 696px, (min-width:1000px) calc(60vw - 62.4px), calc(100vw - 64px)" alt="${esc(heroAlt)}" width="2478" height="1268" fetchpriority="high" loading="eager" decoding="async"></picture>`;
 const quoteUrl=u('consultation.html?trip=custom');
 const quickKakao=(placement,label='카카오톡으로 먼저 물어보기')=>`<a class="primary ed-primary ed-kakao" href="https://pf.kakao.com/_hvrmn/chat" data-contact data-contact-mode="inquiry" data-contact-placement="${placement}">${label}</a>`;
 const quotePrimary=`<a class="primary ed-primary" href="${quoteUrl}" data-ed-action="start_inquiry">${t('여행 상담하기','咨询行程','Discuss your trip')}</a>`;
 const heroContact=lang==='ko'
  ? `<a class="hm-secondary" href="https://pf.kakao.com/_hvrmn/chat" data-contact data-contact-mode="inquiry" data-contact-placement="home_hero">카카오톡 상담하기</a>`
  : `<a class="hm-secondary" href="${quoteUrl}" data-ed-action="start_inquiry">${t('여행 상담하기','咨询行程','Discuss your trip')}</a>`;
 const durations=[
  {nights:3,photo:'tianmen-cave',title:t('대표 풍경부터','先看核心景点','Start with the highlights'),duration:t('3박 4일','三晚四天','3 nights · 4 days'),description:t('천문산과 삼림공원, 장가계의 대표 풍경을 만나는 일정.','天门山与森林公园，先走进张家界的代表风景。','Tianmen Mountain and the Forest Park, with Zhangjiajie’s signature views.')},
  {nights:4,photo:'route-stream-stones',title:t('산 위에서 숲길까지','从山顶走到溪边','From the peaks to the stream'),duration:t('4박 5일','四晚五天','4 nights · 5 days'),description:t('황석채와 금편계까지, 산과 숲을 나누어 둘러보는 일정.','加入黄石寨和金鞭溪，把山景与溪谷分开细看。','Add Huangshizhai and Golden Whip Stream, with time for different sides of the park.')},
  {nights:5,photo:'furong-evening',title:t('부용진의 밤까지','再看一晚芙蓉夜景','Stay for Furong after dark'),duration:t('5박 6일','五晚六天','5 nights · 6 days'),description:t('장가계의 산수에 부용진 폭포마을의 야경을 더한 일정.','在张家界山水之外，加上芙蓉镇瀑布与古镇夜景。','Combine Zhangjiajie’s scenery with the illuminated waterfall town of Furong.')},
 ];
 const routePhotos=durations.map(route=>`<figure class="lt-route-photo" data-stay="${route.nights}">${media(route.photo,{sizes:'(max-width: 760px) calc(100vw - 80px), (max-width: 1264px) 42vw, 495px'})}<figcaption>${route.title}</figcaption></figure>`).join('');
 const rangeCards=durations.map(r=>`<article class="pr-home-duration"><a class="pr-home-duration-link" href="${u('trips.html?duration='+r.nights+'&amp;tier=select#range')}" data-ed-intent="private"><div class="pr-home-duration-photo">${media(r.photo,{sizes:'(max-width: 700px) calc(100vw - 40px), (max-width: 1264px) calc((100vw - 104px) / 3), 384px'})}</div><div class="pr-home-duration-copy"><h3>${r.duration}<span>${r.title}</span></h3><p>${r.description}</p><strong data-duration-rate="${r.nights}">Select · ${t('4명 기준 1인','4人团每人','per person for 4')} ${getPlan(lang,r.nights,'select').display.short}</strong><br><span class="pr-home-duration-action">${t('일정·세 가지 구성 보기','查看行程与三档配置','View itinerary and three tiers')}<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div></a></article>`).join('');
 const rangeSection=`<section class="ed-shell ed-section pr-home-range" id="duration-guides" data-ed-section="journeys" aria-labelledby="pr-home-range-title"><div class="pr-home-range-heading"><div><h2 id="pr-home-range-title">${t('며칠 동안, 어떤 장가계를 만날까요?','想用几天，认识怎样的张家界？','How much time do you have for Zhangjiajie?')}</h2><p>${t('기간을 고른 뒤, 클래식·셀렉트·프리미엄의 차이를 살펴보세요.','先选时长，再比较经典、精选与尊享的区别。','Choose your duration, then compare Classic, Select and Premium.')}</p></div><a class="ed-text-link" href="${u('trips.html')}">${t('전체 구성 비교','比较完整配置','Compare all tiers')}</a></div><div class="pr-home-duration-grid">${rangeCards}</div><div class="pr-home-range-note"><p>${t('일행 전용 여행 · 항공편에 맞춰 첫날과 마지막 날을 조정합니다.','独立成团，首尾行程随实际航班调整。','Private groups. First and last days depend on your flights.')}</p><a href="${u('products.html')}">${t('기존 코스·전체 상품 보기','查看原有路线与全部产品','Existing routes and all products')}</a></div></section>`;
 const services=[
  ['day-tours.html',t('하루투어','一日游','Day tours'),t('천문산·삼림공원·부용진 등','天门山、森林公园、芙蓉镇等','Tianmen, the Forest Park, Furong and more')],
  [t('korean-guide.html','local-guide.html','local-guide.html'),t('현지 가이드','当地导游','Local guides'),guideRate(lang)],
  ['airport-transfer.html',t('공항 픽업·샌딩','机场接送','Airport transfers'),t('공항에서 숙소까지','机场与酒店之间','Between the airport and your hotel')],
  ['day-charter.html',t('전용 차량','包车','Private vehicles'),t('하루 이용 또는 구간 이동','全天用车或单程接送','Whole-day hire or a point-to-point ride')],
  ['tickets.html',t('입장권','景区门票','Attraction tickets'),t('날짜·연령·입장 시간 확인','核对日期、年龄与入场时段','Check dates, ages and entry times')],
  ['online-guide.html',t('온라인 여행 도움','线上旅行协助','Online travel support'),supportRate(lang)],
 ].map(([href,title,desc],index)=>`<a class="ed-service hm-service-link" data-ed-service="${['daytour','guide','airport','vehicle','ticket','support'][index]}" href="${u(href)}"><span class="ed-service-copy"><h3>${title}</h3><span>${desc}</span></span><span class="hm-service-open"><span class="hm-service-open-text">${t('자세히 보기','查看详情','View details')}</span><span class="hm-service-arrow" aria-hidden="true"></span></span></a>`).join('');
 const selectFeature=`<section class="ed-shell pr-home-select" id="travel-details" aria-labelledby="pr-home-select-title"><figure class="pr-home-select-image">${media('vehicle-nine-interior',{sizes:'(max-width: 700px) calc(100vw - 40px), (max-width: 1264px) calc((100vw - 112px) / 2), 556px'})}<figcaption>${t('기존 9인승 차량 내부 참고 사진. 실제 차량은 인원·짐·날짜로 확인합니다.','既有9座车辆内饰参考，实际派车按人数、行李与日期确认。','Reference interior of an existing nine-seat vehicle. Your vehicle depends on the group, luggage and dates.')}</figcaption></figure><div class="pr-home-select-copy"><h2 id="pr-home-select-title">${t('4박 5일 셀렉트,<br>무엇이 달라질까요?','四晚五天精选，<br>具体升级在哪里？','4 nights, 5 days.<br>What makes it Select?')}</h2><p>${t('산수는 충분히 즐기고, 식사와 이동, 쉬는 시간도 살펴보는 구성입니다.','看山水，也把用餐、乘车和休息安排好。','Enjoy the scenery, with attention to your meals, transport and time to rest.')}</p><ul><li>${t('포함 식사 중 3회 메뉴 업그레이드','三顿已含正餐升级，不额外增加餐次','Upgrade three included meals')}</li><li>${t('매력상서 공연 좌석 한 단계 업그레이드','魅力湘西演出座席升一档','One ticket tier up for Charming Xiangxi')}</li><li>${t('마사지와 커피·차·간식 중 한 가지 현지 체험','按摩，以及咖啡、茶或小吃中的一项当地体验','Massage and one coffee, tea or local-snack experience')}</li></ul><a class="primary ed-primary" href="${u('zhangjiajie-select-4n5d.html')}">${t('셀렉트 5일 자세히 보기','查看精选五天行程','Explore five days with Select')}</a><p class="pr-home-select-note">${t('일정 제안입니다. 호텔·차량·메뉴와 이용 가능 여부, 전체 금액은 견적에서 확인합니다.','当前为行程方案，实际酒店、车辆、菜单、可安排情况与整团费用在报价中确认。','An itinerary proposal. Confirm the hotel, vehicle, menus, availability and whole-group price in your quote.')}</p></div></section>`;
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
 return `<main class="ed-home pr-home">
  <section class="ed-shell wl-home-top" id="journeys" aria-labelledby="wl-home-title">
   <nav class="lt-fast" aria-label="${t('바로 찾기','快捷入口','Find a service')}">
    ${serviceShortcuts(lang)}
   </nav>
   <figure class="wl-cover" data-home-photo-frame="hero">${heroImage}</figure>
   <div class="wl-home-intro"><div><h1 id="wl-home-title">${t('장가계, 우리만의 속도로.','张家界，按我们的节奏。','Zhangjiajie, at your own pace.')}</h1><p>${t('금편계 숲길을 걸을까요, 부용진의 밤을 볼까요?','走走金鞭溪的林间小路，还是去芙蓉镇看夜景？','A walk by Golden Whip Stream or an evening in Furong?')}</p></div><div class="wl-home-shortcuts">${heroContact}<a href="#services" data-ed-intent="independent">${t('차량·가이드만 필요하세요?','只需要用车或导游？','Need only a guide or transport?')}</a></div></div>
   ${renderHomepagePlanner(lang,routePhotos)}
   <ul class="wl-trust-line"><li>${t('인성을 먼저 보는 가이드 선정','导游人品优先','Guides chosen for how they treat people')}</li><li>${t('쇼핑·추가 관광 강요 없음','不强制购物或加点','No forced shopping or extra tours')}</li><li>${t('출발 전 비용 확인','出发前确认费用','Costs agreed before departure')}</li><li><span data-independent-home-link></span></li></ul>
   <details class="wl-duration-guide"><summary>${t('기간별로 만나는 풍경 더 보기','看看不同时长，可以遇见哪些风景','Explore the scenery by trip duration')}</summary>${rangeSection}</details>
  </section>
  <div class="ed-shell lt-home-more">
   <details class="lt-fold"><summary>${t('단독여행에 포함된 서비스','包团包含哪些服务','What’s included in a private trip')}</summary>${renderPrivateTourService(lang,{compact:true})}</details>
   <details class="lt-fold"><summary>${t('4박 5일 셀렉트의 식사와 차량','4晚5天精选的用餐与车辆','Dining and transport on the 4-night Select trip')}</summary><div class="pr-home-select-band">${selectFeature}</div></details>
  </div>
  <div class="ed-shell hm-choice-extras"><details class="hm-needs-disclosure"><summary>${t('여행 취향부터 이야기하고 싶다면','也可以先聊聊旅行偏好','Start with what matters to your group')}</summary>${needs}</details></div>
  <section class="ed-section ed-services-band ed-services-compact hm-services" id="services" data-ed-section="services">
   <div class="ed-shell">
    <div class="ed-section-head"><div><h2>${t('필요한 도움을, 필요한 만큼.','需要多少帮助，就选多少。','The help you need. Nothing more.')}</h2><p class="hm-section-intro">${t('날짜와 일정에 맞는 서비스를 골라 자세히 확인하세요.','选一项服务，查看内容、费用与安排。','Choose a service to check its scope, price and arrangements.')}</p></div><a class="ed-text-link" href="${u('services.html')}">${t('서비스 전체 보기','查看全部服务','Explore all services')}</a></div>
    <div class="ed-services-grid">${services}</div>
   </div>
  </section>
  ${careSection}
  <div class="hm-trust-area"><div class="ed-shell hm-trust-disclosures"><details class="lt-fold"><summary>${t('영상으로 둘러보는 장가계','跟着视频看张家界','Watch our Zhangjiajie films')}</summary>${videoSection}</details><div class="ed-section-head hm-trust-heading"><h2>${t('편안한 여행은, 미리 나눈 약속에서.','安心，从提前说清楚开始。','Confidence begins with clear expectations.')}</h2><p>${t('팀의 운영 방식과 실제 후기, 예약 전 확인할 내용을 살펴보세요.','服务方式、真实反馈和预订前要确认的事。','Explore our approach, traveller stories and booking details.')}</p></div><details class="hm-trust-details"><summary>${t('작은 현지 팀이 여행을 준비하는 방식','当地小团队，怎样照顾每一组客人','How a small local team prepares your trip')}</summary>${teamSection}${standards}</details><details class="hm-trust-details"><summary>${t('여행자가 남긴 실제 이야기','看看旅行者留下的真实经历','Read real traveller experiences')}</summary>${renderEvidence(lang,{assetBase})}</details><details class="hm-trust-details"><summary>${t('예약 전에 함께 확인하는 것','预订前，我们一起确认什么','What we confirm before you book')}</summary>${renderBooking(lang)}</details></div>
   <div class="ed-shell hm-closing" id="community"><h2>${t('아직 정해지지 않아도 괜찮아요.','还没想好，也没关系。','Your plans can still be undecided.')}</h2><p>${t('함께 가는 분들과 원하는 여행부터 들려주세요.','先告诉我们，和谁一起、想怎样旅行。','Tell us who is travelling and what you would enjoy.')}</p><div class="ed-actions">${lang==='ko'?quickKakao('home_closing'):quotePrimary}</div><div class="hm-community-links" role="navigation" aria-label="${t('영상과 여행 커뮤니티','视频与旅行社区','Videos and travel community')}"><a href="https://www.youtube.com/@Lctch/videos" target="_blank" rel="noopener">YouTube</a><a href="https://cafe.naver.com/lotocha" target="_blank" rel="noopener">Naver Cafe</a><a href="${u('independent-travel.html')}">${t('여행 준비 정보','旅行准备','Travel preparation')}</a><a href="${u('reviews.html')}">${t('여행 후기','真实反馈','Traveller stories')}</a></div></div>
  </div>
  <aside class="ed-mobile-action" data-home-handoff hidden>
   <p>${t('날짜가 미정이어도 괜찮아요','日期未定也可咨询','Dates still undecided?')}</p>
   ${lang==='ko'?quickKakao('home_sticky'):quotePrimary}
  </aside>
 </main>`;
}
