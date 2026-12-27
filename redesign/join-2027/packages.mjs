// Localized public routes. The quote engine owns amounts, plan details and inquiry URLs.
import {symbol} from './identity.mjs';

export function packageStore(source,path,i,assets){
 const t=(...values)=>values[i];
 const root=t('/','/zh/','/en/');
 const key=path.slice(root.length-1);
 const href=root+'trips.html';
 const tours=root+'day-tours.html';
 const name=t('숙박 패키지','含住宿套餐','Packages');
 const heading=t('장가계 단독 패키지','张家界独立团 · 含住宿','Private Zhangjiajie packages');
 const cover=t('호텔 · 한국어 가이드 · 차량 · 일정표에 적힌 입장권과 식사','酒店、韩语导游、行程用车及所列门票和餐食','Hotels, Korean-speaking guide, transfers, listed tickets and meals');
 const extra=t('항공권 · 비자 · 여행자보험 · 개인 경비 · 추가 선택은 별도','机票、签证、旅行保险、个人消费和另选项目另付','Flights, visas, travel insurance, personal expenses and extras are separate');
 const label=t('일행 단독','独立成团','Private group');
 const trip=t('코스 고르기','选择行程','Choose a trip');
 const title=t('프리미엄 단독 패키지','尊享独立团','Premium private trips');
 const duration=n=>t(`${n}박 ${n+1}일`,`${n}晚${n+1}天`,`${n+1} days · ${n} nights`);
 const range=t('3박 4일 ~ 5박 6일','3晚4天至5晚6天','4–6 days');
 const scenes=['forest','brook','falls'];
 const shot=(n,lazy=false)=>`<img alt="" width="720" height="405" src="/assets/landscapes/${scenes[n-3]}-720.webp" decoding="async"${lazy?' loading="lazy"':''}>`;
 const short=t('1~3일 단독','1–3 天独立团','Private 1–3d');
 const join=t('조인투어','自由拼团','Shared');
 const premium=n=>href+'?duration='+n+'&amp;tier=premium';
 const details=key==='trips.html',home=key==='index.html';
 let page=source.replace(/(<a class="ltc-nav-primary" href=")(?:\/(?:zh\/|en\/)?trips\.html|#package-options|#range)("[^>]*>)[^<]*(<\/a>)/g,
  (_,open,end,close)=>open+(details?'#range':href)+end+name+close);
 const before=page;
 // Link the same categories directly in both directions. Do not mix a hotel package into the day basket.
 if(key==='day-tours.html'){
  page=page.replace(/(<button [^>]*id="ltj-join"[^>]*>)[^<]+/,`$1${join}`)
   .replace(/(<button [^>]*id="ltj-private"[^>]*>)[^<]+<\/button>/,
    `$1${short}</button><a class="lp-switch" href="${href}">${name}${symbol('right')}</a>`);
 }
 if(details){
  page=page.replace(/<header class="pr-intro">[\s\S]*?<\/header>/,`<header class="pr-intro lp-intro">
   <nav class="lp-modes" aria-label="${trip}"><a href="${tours}#join-2027">${join}</a><a href="${tours}#two-days">${short}</a><a href="#range" aria-current="page">${name}</a></nav>
   <h1>${heading}</h1><div class="lp-includes">${symbol('check')}<span>${cover}</span></div></header>`);
 }
 if(home){
  page=page.replace(/(<p class="lt-decision-help">)[^<]+/, `$1${t('인원과 숙박 일수를 고른 뒤 등급별로 비교해 보세요.','选择人数和天数，再比较三个档次。','Choose your group size and stay, then compare packages.')}`)
   .replace(/(<h2 id="wl-home-title">)[^<]+<\/h2>\s*<p>[^<]*<\/p>/,`$1${heading}</h2><p>${cover}</p>`);
 }
 if(home||details){
  const hooks=[t('천문산과 삼림공원에 하루씩','天门山、森林公园各玩一天','A day each at Tianmen and Forest Park'),
   t('황석채에 오르고 금편계 따라 걷기','登黄石寨，沿金鞭溪慢走','Huangshizhai and Golden Whip Brook'),
   t('폭포에 불이 켜지는 부용진의 밤','多一晚看芙蓉镇瀑布亮灯','An evening by the falls in Furong')];
  const routes=[3,4,5].map(n=>`<button class="lp-route" data-lp-night="${n}" type="button">
   <span class="lp-frame">${shot(n,home)}</span><span class="lp-copy"><b>${duration(n)}</b><span>${hooks[n-3]}</span><strong></strong></span>
   <span class="lp-tick">${symbol('check')}</span></button>`).join('');
  const tiers=['classic','select','premium'].map(level=>`<button class="lp-tier" data-lp-level="${level}" type="button">
   <b>${level==='premium'?symbol('gem'):''}<span></span></b><strong></strong><span class="lp-benefit"></span></button>`).join('');
  const ui=`<section class="lp-picker" hidden aria-label="${heading}">
   <div class="lp-context"><label>${t('여행 인원','出行人数','Guests')} <small>${t('만 15세 이상','满15岁','Age 15+')}</small></label>
   <span>${label} · ${t('항공권 별도','机票另购','Flights extra')}</span></div>
   <div class="lp-caption"><b>${trip}</b><span><em data-lp-current></em> · ${t('1인 요금','每人价格','Per person')}</span></div>
   <div class="lp-routes" role="group" aria-label="${trip}">${routes}</div>
   <div class="lp-caption"><b>${t('여행 등급','选择档次','Package level')}</b><a class="lp-preview" href="${home?href+'#pr-days-title':'#pr-days-title'}"><span data-lp-duration></span> ${t('일정 보기','看行程','Itinerary')} ${symbol('right')}</a></div>
   <div class="lp-levels" role="group" aria-label="${t('여행 등급','套餐档次','Package level')}">${tiers}</div>
   <div class="lp-highlight" hidden><img loading="lazy" src="/assets/product-scenes/show-8e19a131-480.webp" alt="" width="104" height="74">
    <span><b>${t('공연은 가장 높은 좌석 등급으로','演出享最高票档','Top ticket tier for the show')}</b>
    <span>${t('포함 식사 전부 업그레이드 · 80분 마사지 2회','所含正餐全部升级 · 80 分钟按摩 2 次','All included main meals upgraded · Two 80-minute massages')}</span></span></div>
   <p class="lp-basis">${t('일반 시즌 · 2인 1실 · 저녁 도착 및 출발 기준','常规日期 · 双人入住 · 晚到晚返','Regular dates · Twin sharing · Evening arrival and departure')}</p>
   <details class="lp-compare"><summary>${t('모든 요금 비교','查看全部价格','Compare all prices')}</summary></details>
   <p class="lp-extra">${extra}</p>
  </section>`;
  page=page.replace(/(<div class="lt-fares" data-fare-picker[^>]*>)/,`$1${ui}`)
   .replace('</body>',`<script type="module" src="${assets.js}"></script></body>`);
  if(!page.includes('class="lp-picker"'))throw Error('Package selector missing in '+key);
 }
 // A photographed entry in Services and the full product index explicitly opens Premium.
 if(key==='services.html'||key==='products.html'){
  const hub=key==='services.html';
  const terms=t('고급 올인원 호텔 숙소 가족여행','高端 一价全包 独立成团 住宿','all inclusive hotels');
  const show=`<a data-search-terms="${terms} ${name} Premium ${cover}" class="${hub?'calm-service-option ':''}lp-promo" href="${premium(4)}">
    <span class="lp-poster">${shot(3)}</span><span class="lp-pitch"><span class="lp-badge">${symbol('gem')}${range}</span>
    <b>${title}</b><span>${t('호텔 포함 · 항공권 별도','含酒店 · 机票另购','Hotel included · Flights extra')}</span>
    </span><span class="lp-next">${symbol('arrow')}</span></a>`;
  page=hub?page.replace(/(<section class="calm-service-grid"[^>]*>)/,`$1${show}`)
    .replace(/(<a class="calm-service-option[^"]*" href="[^"]+day-tours\.html#(join-2027|two-days)">)<h2>([^<]+)<\/h2><p>[^<]*<\/p>/g,
     (_,open,mode,heading)=>{
      const shared=mode==='join-2027';
      const photo=shared?'f01-2c81a1ed52':'t03-dbac54c77e';
      const note=shared?t('원하는 날에만 합류해요','自选日期，和其他游客同行','Pick dates and join a group')
       :t('하루 한 코스, 우리끼리','每天一条线，只接待你们一组','One route a day, just your group');
      return open.replace('calm-service-option','calm-service-option lp-short')+`<img src="/assets/travel-scenes/${photo}-840.webp" width="90" height="90" alt=""><h2>${heading}</h2><p>${note}</p>`;
     })
    .replace(/(<header class="calm-hub-intro">[\s\S]*?<h1[^>]*>)[^<]+/,`$1${t('장가계 여행 서비스','张家界旅行服务','Zhangjiajie travel services')}`)
    :page.replace('<section class="series-catalog"',show+'<section class="series-catalog"');
 }
 const nights={'package-regular34.html':3,'zhangjiajie-4days.html':3,'zhangjiajie-4n5d.html':4,
  'zhangjiajie-select-4n5d.html':4,'package-regular56.html':5,'zhangjiajie-6days.html':5}[key];
 if(nights||page.includes('class="lu-alt"')){
  const link=`<a class="lp-related" href="${nights?premium(nights):href}">${symbol('stay')}<span>${nights?duration(nights)+' · '+title:name+' · '+range}</span>${symbol('right')}</a>`;
  if(nights&&page.includes('<aside class="series-route">')){
   page=page.replace(/(<aside class="series-route">)([\s\S]*?)(<\/aside>)/,(_,open,compare,end)=>
    open.replace('series-route','series-route lp-pair')+compare+link+end);
  }else page=page.replace(/(<(?:section|header|div) class="(?:jd-detail-intro|pr-route-opening)")/,link+'$1');
 }
 return before===page?page:page.replace('</head>',`<link rel="stylesheet" href="${assets.css}"></head>`);
}
