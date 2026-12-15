import {regionPhoto} from './xiangxi.mjs';
import {routeScenery,galleryMarkup} from './landscapes.mjs';
import {cloudFilm} from './cloud-film.mjs';
import {getPlan} from './product-range-data.mjs';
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
 const quoteUrl=u('consultation.html?trip=custom');
 const quickKakao=(placement,label='카카오톡으로 먼저 물어보기')=>`<a class="primary ed-primary ed-kakao" href="https://pf.kakao.com/_hvrmn/chat" data-contact data-contact-mode="inquiry" data-contact-placement="${placement}">${label}</a>`;
 const quotePrimary=`<a class="primary ed-primary" href="${quoteUrl}" data-ed-action="start_inquiry">${t('여행 상담하기','咨询行程','Discuss your trip')}</a>`;
 const heroContact=lang==='ko'
  ? `<a class="hm-secondary" href="https://pf.kakao.com/_hvrmn/chat" data-contact data-contact-mode="inquiry" data-contact-placement="home_hero">카카오톡 상담하기</a>`
  : `<a class="hm-secondary" href="${quoteUrl}" data-ed-action="start_inquiry">${t('여행 상담하기','咨询行程','Enquire')}</a>`;
 const durations=[
  {nights:3,photo:'steps',title:t('천문동에서 두 팔을 활짝','在天门洞，张开双臂','Arms wide at Tianmen Cave'),duration:t('3박 4일','四天三晚','4 days · 3 nights'),description:t('천문동 계단에 앉아 잠시 쉬어 가세요. 원가계의 봉우리는 다른 날 여유롭게 둘러봐요.','留一天登天门山，再用一天到袁家界，从高处望进峰林深处。','Spend a day on Tianmen Mountain and another looking down between the pillars of Yuanjiajie.')},
  {nights:4,photo:'brook',title:t('금편계 물길을 따라','沿金鞭溪慢慢走','Along Golden Whip Stream'),duration:t('4박 5일','五天四晚','5 days · 4 nights'),description:t('황석채에서 내려와 시냇가를 걸어요. 산 위에서 내려다본 바위가 이제 머리 위에 있어요.','从黄石寨下来，沿着溪边的树荫走。刚才脚下的石峰，现在得抬头看了。','Come down from Huangshizhai for a shady riverside walk. The same cliffs now tower above you.')},
  {nights:5,photo:'glow',title:t('부용진에 불이 켜지면','等芙蓉镇亮灯','Furong at lantern time'),duration:t('5박 6일','六天五晚','6 days · 5 nights'),description:t('폭포 위 목조 가옥에 하나둘 불이 들어와요. 야경을 보고 그날 밤 장가계로 돌아가요.','傍晚在瀑布边等木楼一栋栋亮起灯。看过芙蓉镇的夜景，当晚回张家界。','Watch the timber houses light up above the falls, then return to Zhangjiajie that evening.')},
 ];
 const routePhotos=durations.map(route=>{
  const scene=routeScenery(route.nights,lang,'(max-width: 760px) calc(100vw - 40px), (max-width: 1264px) 42vw, 544px');
  return `<figure class="lt-route-photo" data-stay="${route.nights}">${scene}<figcaption>${route.title}</figcaption></figure>`;
 }).join('');
 const rangeCards=durations.map(r=>`<article class="pr-home-duration">
   <a class="pr-home-duration-link"${r.nights===3?' id="recommended-title"':''} href="${u('trips.html?duration='+r.nights+'&amp;tier=select#selected-plan')}" data-ed-intent="private">
    <div class="pr-home-duration-photo">${regionPhoto(r.photo,lang,'(max-width:760px) 88vw, (max-width:1240px) 31vw, 380px')}<span>${r.duration}</span></div>
    <div class="pr-home-duration-copy"><h3>${r.title}</h3><p>${r.description}</p><span class="pr-home-duration-action">${t('일정 자세히 보기','看这条线路','Explore the route')} <span aria-hidden="true">→</span></span></div></a>
   <a class="lt-fare-link" href="${u('trips.html?duration='+r.nights+'&amp;tier=select#range')}"><strong data-duration-rate="${r.nights}">Select · ${t('4명 기준 1인','4人团每人','per person for 4')} ${getPlan(lang,r.nights,'select').display.short}</strong><span>${t('요금 비교','比较价格','Compare prices')}</span></a></article>`).join('');
 const rangeSection=`<section class="pr-home-range" id="duration-guides" data-ed-section="journeys" aria-labelledby="pr-home-range-title">
  <div class="ed-shell"><div class="pr-home-range-heading">
   <span lang="en">PRIVATE JOURNEYS</span>
   <h2 id="pr-home-range-title">${t('어떤 하루를 보내고 싶으세요?','想把哪一天留在记忆里？','Which day will you remember?')}</h2>
   <p>${t('혼자라도, 가족과 함께라도 다른 팀과 섞이지 않는 단독 패키지예요.','一个人也能选，全程独立成团，不和其他客人拼团。','Each package is private, whether you travel solo or with family.')}</p>
  </div><div class="pr-home-duration-grid">${rangeCards}</div>
  <div class="pr-home-range-note"><a href="#package-options">${t('우리 일행 요금 계산하기','按我们的人数算价格','Price my trip')} ↓</a><a href="${u('zhangjiajie-other-trips.html')}">${t('다른 단독 코스 보기','更多独立小团线路','More private itineraries')} →</a></div></div></section>`;
 const selectFeature=`<section class="ed-shell pr-home-select" id="travel-details" aria-labelledby="pr-home-select-title"><figure class="pr-home-select-image">${media('vehicle-nine-interior',{sizes:'(max-width: 700px) calc(100vw - 40px), (max-width: 1264px) calc((100vw - 112px) / 2), 556px'})}<figcaption>${t('기존 9인승 차량 내부 참고 사진. 실제 차량은 인원·짐·날짜로 확인합니다.','既有9座车辆内饰参考，实际派车按人数、行李与日期确认。','Reference interior of an existing nine-seat vehicle. Your vehicle depends on the group, luggage and dates.')}</figcaption></figure><div class="pr-home-select-copy"><h2 id="pr-home-select-title">${t('4박 5일 셀렉트,<br>무엇이 달라질까요?','四晚五天精选，<br>具体升级在哪里？','4 nights, 5 days.<br>What makes it Select?')}</h2><p>${t('산수는 충분히 즐기고, 식사와 이동, 쉬는 시간도 살펴보는 구성입니다.','看山水，也把用餐、乘车和休息安排好。','Enjoy the scenery, with attention to your meals, transport and time to rest.')}</p><ul><li>${t('포함 식사 중 3회 메뉴 업그레이드','三顿已含正餐升级，不额外增加餐次','Upgrade three included meals')}</li><li>${t('매력상서 공연 좌석 한 단계 업그레이드','魅力湘西演出座席升一档','One ticket tier up for Charming Xiangxi')}</li><li>${t('마사지와 커피·차·간식 중 한 가지 현지 체험','按摩，以及咖啡、茶或小吃中的一项当地体验','Massage and one coffee, tea or local-snack experience')}</li></ul><a class="primary ed-primary" href="${u('zhangjiajie-select-4n5d.html')}">${t('셀렉트 5일 자세히 보기','查看精选五天行程','Explore five days with Select')}</a><p class="pr-home-select-note">${t('일정 제안입니다. 호텔·차량·메뉴와 이용 가능 여부, 전체 금액은 견적에서 확인합니다.','当前为行程方案，实际酒店、车辆、菜单、可安排情况与整团费用在报价中确认。','An itinerary proposal. Confirm the hotel, vehicle, menus, availability and whole-group price in your quote.')}</p></div></section>`;
 // Keep only preferences relevant to a package enquiry.
 const needs=renderTravelerNeeds(lang,{packageOnly:true}).replace(/<a\b[^>]*class="ed-need ed-need-sensitive"[\s\S]*?<\/a>\s*<p class="ed-needs-note">[\s\S]*?<\/p>/,'');
 const standards=renderStandards(lang,{compact:true}).replace(/<img\b[^>]*>/g,'');
 const careUrl=lang==='zh'?'/care/zh/':'/care/';
 const teamSection=renderTeam(lang,{assetBase,packageOnly:true})
  .replace('class="ed-team-photo"','class="ed-team-photo hm-photo-frame" data-home-photo-frame="team"')
  .replace(/<img src="([^"]+)"/,(_,src)=>`<img src="${src}" srcset="${src} 1672w" sizes="(max-width:760px) calc(100vw - 40px), (max-width:1264px) calc((100vw - 96px) / 2), 584px"`);
 const videoPhotoSources={'huangshi.webp':['huangshi',1280,647],'vehicle-fourteen-interior.jpg':['vehicle-fourteen-interior',1706,1279],'food-market-ingredients.webp':['food-market-ingredients',999,1280]};
 const careSection=`<section class="ed-shell hm-care-section" id="local-tour-care" aria-labelledby="hm-care-title"><div class="hm-care-panel"><div class="hm-care-heading"><span class="hm-care-mark" aria-hidden="true"></span><div><p class="hm-care-brand">Local Tour Care</p><h2 id="hm-care-title">${t('중국 의료 통역·현지 기관 문의','在中国的医疗翻译与当地协助','Medical interpreting and local assistance in China')}</h2></div></div><p class="hm-care-intro">${t('의료 통역과 현지 기관 문의를 돕는, 여행과 별도의 지원 서비스입니다.','协助语言沟通与正规机构对接，独立于旅行服务安排。','Separate support for interpreting and enquiries with local medical providers.')}</p><ul class="hm-care-tags"><li>${t('상담 문의','需求咨询','Consultation enquiries')}</li><li>${t('한국어 통역','语言翻译','Interpreting')}</li><li>${t('정식 기관 문의','正规机构对接','Licensed-provider enquiries')}</li></ul><a class="hm-care-button" data-sensitive-inquiry href="${careUrl}">${t('Local Tour Care 알아보기','了解 Local Tour Care','Explore Local Tour Care')}</a></div></section>`;
 const shortVideoDescriptions=[t('삼림공원 동선을 미리 살펴보세요.','先了解森林公园的游览动线。','Preview the Forest Park route.'),t('공항에서 만나는 과정을 확인해요.','看看抵达机场后如何会合。','See how an airport pickup works.'),t('시장과 식당, 현지의 일상 속으로.','走进市场、餐厅和当地生活。','Explore markets, restaurants and local life.')];
 let videoIndex=0;
 const videoSection=renderVideoEvidence(lang,{assetBase,videos,reviews:videoReviews,packageOnly:true})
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
  ${cloudFilm(lang)}
  ${rangeSection}
  <section class="ed-shell wl-home-top" id="journeys" aria-labelledby="wl-home-title">
   <div class="lt-mode-intro" id="package-options">
    <div><h2 id="wl-home-title">${t('인원별 일정과 요금','按人数查看行程与价格','Plans and prices for your group')}</h2>
    <p>${t('다른 팀과 합류하지 않아요. 혼자 떠나도 일정과 숙소, 차량을 상담할 수 있어요.','无需拼团。选好行程，我们安排住宿和用车。单人也可询价。','Choose your itinerary. We arrange hotels and transport without combining groups. Solo quotes are welcome.')}</p></div>
    <div class="lt-panorama lt-compact-media">${galleryMarkup(lang)}${heroContact}</div>
   </div>
   ${renderHomepagePlanner(lang,routePhotos)}
   <ul class="wl-trust-line"><li>${t('인성을 먼저 보는 가이드 선정','导游人品优先','Guides chosen for how they treat people')}</li><li>${t('쇼핑·추가 관광 강요 없음','不强制购物或加点','No forced shopping or extra tours')}</li><li>${t('출발 전 비용 확인','出发前确认费用','Costs agreed before departure')}</li></ul>
  </section>
  <div class="ed-shell lt-home-more">
   <details class="lt-fold"><summary>${t('단독 패키지에 포함된 서비스','Package 包含哪些服务','What’s included in a private package')}</summary>${renderPrivateTourService(lang,{compact:true})}</details>
   <details class="lt-fold"><summary>${t('4박 5일 셀렉트의 식사와 차량','4晚5天精选的用餐与车辆','Dining and transport on the 4-night Select trip')}</summary><div class="pr-home-select-band">${selectFeature}</div></details>
  </div>
  <div class="ed-shell hm-choice-extras"><details class="hm-needs-disclosure"><summary>${t('여행 취향부터 이야기하고 싶다면','也可以先聊聊旅行偏好','Start with what matters to your group')}</summary>${needs}</details></div>
  ${careSection}
  <div class="hm-trust-area"><div class="ed-shell hm-trust-disclosures"><details class="lt-fold"><summary>${t('영상으로 둘러보는 장가계','跟着视频看张家界','Watch our Zhangjiajie films')}</summary>${videoSection}</details><div class="ed-section-head hm-trust-heading"><h2>${t('편안한 여행은, 미리 나눈 약속에서.','安心，从提前说清楚开始。','Confidence begins with clear expectations.')}</h2><p>${t('팀의 운영 방식과 실제 후기, 예약 전 확인할 내용을 살펴보세요.','服务方式、真实反馈和预订前要确认的事。','Explore our approach, traveller stories and booking details.')}</p></div><details class="hm-trust-details"><summary>${t('작은 현지 팀이 여행을 준비하는 방식','当地小团队，怎样照顾每一组客人','How a small local team prepares your trip')}</summary>${teamSection}${standards}</details><details class="hm-trust-details"><summary>${t('여행자가 남긴 실제 이야기','看看旅行者留下的真实经历','Read real traveller experiences')}</summary>${renderEvidence(lang,{assetBase})}</details><details class="hm-trust-details"><summary>${t('예약 전에 함께 확인하는 것','预订前，我们一起确认什么','What we confirm before you book')}</summary>${renderBooking(lang)}</details></div>
   <div class="ed-shell hm-closing" id="community"><h2>${t('아직 정해지지 않아도 괜찮아요.','还没想好，也没关系。','Your plans can still be undecided.')}</h2><p>${t('함께 가는 분들과 원하는 여행부터 들려주세요.','先告诉我们，和谁一起、想怎样旅行。','Tell us who is travelling and what you would enjoy.')}</p><div class="ed-actions">${lang==='ko'?quickKakao('home_closing'):quotePrimary}</div><div class="hm-community-links" role="navigation" aria-label="${t('영상과 여행 커뮤니티','视频与旅行社区','Videos and travel community')}"><a href="https://www.youtube.com/@Lctch/videos" target="_blank" rel="noopener">YouTube</a><a href="https://cafe.naver.com/lotocha" target="_blank" rel="noopener">Naver Cafe</a><a href="${u('reviews.html')}">${t('여행 후기','真实反馈','Traveller stories')}</a></div></div>
  </div>
  <aside class="ed-mobile-action" data-home-handoff hidden>
   <p>${t('날짜가 미정이어도 괜찮아요','日期未定也可咨询','Dates still undecided?')}</p>
   ${lang==='ko'?quickKakao('home_sticky'):quotePrimary}
  </aside>
 </main>`;
}
