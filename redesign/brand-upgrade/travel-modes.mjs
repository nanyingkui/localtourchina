import {wideLandscape} from './landscapes.mjs';

const prefix=lang=>lang==='ko'?'/':'/'+lang+'/';
export function travelModes(lang,active){
 const t=(ko,zh,en)=>({ko,zh,en})[lang];
 const heroAlt=t('구름 사이로 보이는 장가계 산','云雾中的张家界山景','Zhangjiajie mountains in the mist');
 const heroImage=`<picture><source media="(max-width:760px)" srcset="/assets/hero-jpg-320.webp 320w, /assets/hero-jpg-640.webp 640w, /assets/hero-jpg-960.webp 960w, /assets/hero-jpg-1440.webp 1440w, /assets/hero-jpg-1920.webp 1920w" sizes="(max-width:480px) 370px, 470px" width="1920" height="982"><img src="/assets/hero-jpg-2478.webp" srcset="/assets/hero-jpg-960.webp 960w, /assets/hero-jpg-1440.webp 1440w, /assets/hero-jpg-1920.webp 1920w, /assets/hero-jpg-2478.webp 2478w" sizes="(min-width:1244px) 690px, 58vw" alt="${heroAlt}" width="2478" height="1268" fetchpriority="high" loading="eager" decoding="async"></picture>`;
 const packageActive=active==='package';
 const modes=[
  ['package','index.html','PACKAGE',t('단독 패키지','独立成团','Private packages'),t('일정부터 숙소까지 한 번에','选一套完整行程','A trip just for you'),heroImage],
  ['free','free-travel.html','INDEPENDENT',t('자유여행','自由行','Independent travel'),t('직접 짜고 필요한 것만 예약','自己规划，按需委托','Plan it your way'),wideLandscape('falls',lang,packageActive?'(min-width:1244px) 470px, 48vw':'(min-width:1244px) 690px, 58vw',true)]
 ];
 return `<nav class="lt-modes" data-travel-mode="${active}" aria-label="${t('여행 방식','旅行方式','Travel style')}">
 ${modes.map(([id,file,tag,name,detail,photo])=>{
   const current=id===active;
   const href=current?'#'+id+'-options':prefix(lang)+file;
   return `<a class="lt-mode lt-mode-${id}" href="${href}"${current?' aria-current="page"':''} aria-label="${name} · ${detail}">
    <span class="lt-mode-photo" aria-hidden="true"${id==='package'?' data-home-photo-frame="hero"':''}>${photo}</span>
    <span class="lt-mode-sign"><span>${lang==='en'?(id==='package'?'PACKAGE':'SELF-GUIDED'):tag}</span><i aria-hidden="true"></i></span>
    <span class="lt-mode-caption"><strong>${name}</strong><span>${detail}</span></span>
   </a>`;
 }).join('')}
 </nav>`;
}

export function freeTravelMain(lang,services){
 const t=(ko,zh,en)=>({ko,zh,en})[lang];
 const links=[
  ['independent-travel.html','brook',t('완전 자유여행','全自由行','Plan it all yourself'),t('가볼 곳을 찾고 동선과 이동 방법을 직접 정해요.','查景点、排路线，交通和游玩全由自己安排。','Find sights, plan your route and make your own arrangements.'),t('여행 준비하기','查看攻略与规划工具','Start planning')],
  ['services.html','summits',t('부분 자유여행','部分自由行','Book local help'),t('하루 투어나 공항 픽업처럼 필요한 부분만 맡겨요.','选一天跟团，或只订导游和接送。其余时间自己走。','Book a day tour, a guide or just an airport transfer. The rest is yours.'),t('서비스와 요금 보기','查看服务与费用','See prices')]
 ];
 const choices=links.map(([file,photo,title,detail,action])=>`<a href="${prefix(lang)+file}" class="lt-free-choice">
   ${wideLandscape(photo,lang,'(max-width:760px) 100px, (max-width:1244px) 16vw, 200px')}
   <span><strong>${title}</strong><span>${detail}</span><b>${action}</b></span></a>`).join('');
 const tools=services.map(({href,shortLabel,label})=>`<a href="${href}" class="lt-help-item" aria-label="${shortLabel&&!label.toLowerCase().includes(shortLabel.toLowerCase())?shortLabel+' · ':''}${label}">${shortLabel||label}</a>`).join('');
 const guides=[['travel-info.html',t('날씨와 여행 준비','天气与行前准备','Weather and essentials')],['travel-library.html',t('여행 자료실','旅行资料','Travel resources')]];
 if(lang!=='en')guides.push(['food-map.html',t('맛집 지도','美食地图')],['flights.html',t('항공편','航班')]);
 return `<main class="lt-free-home" id="main" tabindex="-1">
  ${travelModes(lang,'free')}
  <div class="lt-mode-intro" id="free-options"><h1>${t('장가계 자유여행, 어떻게 떠나세요?','张家界自由行，想怎样安排？','Explore Zhangjiajie your way')}</h1></div>
  <div class="lt-free-choices">${choices}</div>
  <section class="lt-free-tools" id="services" aria-labelledby="home-services-title">
   <h2 id="home-services-title">${t('필요한 서비스 바로 찾기','直接选择单项服务','Choose a service')}</h2>
   <div>${tools}</div>
  </section>
  <section class="lt-free-guides"><h2>${t('여행 준비 자료','自己做攻略','Plan your trip')}</h2>
   <div>${guides.map(([url,name])=>`<a href="${prefix(lang)+url}">${name}</a>`).join('')}</div>
  </section>
 </main>`;
}
