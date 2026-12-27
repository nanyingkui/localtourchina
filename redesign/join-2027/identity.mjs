// Travel controls for the public storefront, based on LOTUCHA AI's iPhone layout.
import {readFileSync} from 'node:fs';
const art=readFileSync(new URL('./flight.svg',import.meta.url),'utf8')
  .replace('<svg ','<svg class="lai-art" aria-hidden="true" ')
  .replaceAll('id="','id="lai-flight-').replaceAll('url(#','url(#lai-flight-');
const paths={
 stay:'M3 19V5m18 14v-7q0-3-3-3h-5v7M3 16h18M10 11a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM17 2v4m-2-2h4',
 gem:'M2 9l5-6h10l5 6-10 12L2 9ZM2 9h20M12 3 8 9l4 12 4-12-4-6',
 check:'m5 12 4 4L19 6',
 globe:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM16 12a4 9.5 0 1 1-8 0 4 9.5 0 0 1 8 0ZM3.5 8.5h17M3.5 15.5h17',
 sparkle:'M13 7Q14 13 21 14Q14 15 13 22Q12 15 5 14Q12 13 13 7ZM5 2q0 4 4 4-4 0-4 4 0-4-4-4 4 0 4-4ZM19 2v4m-2-2h4',
 arrow:'M4 12h16m-6-6 6 6-6 6',right:'m9 5 7 7-7 7',
 edit:'M11 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-6M9 15l.6-3.8 9.1-9 3 3-9 9z',
 ticket:'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM15 5v3m0 3v2m0 3v3',
 bag:'M8 7V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M7 20v1M17 20v1M6 7h12q2 0 2 2v8q0 2-2 2H6q-2 0-2-2V9q0-2 2-2Z',
 route:'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2ZM9 3v16M15 5v16',
 grid:'M3 3h6.5v6.5H3zm11.5 0H21v6.5h-6.5zM3 14.5h6.5V21H3zm11.5 0H21V21h-6.5z',
 list:'M9 5h12M9 12h12M9 19h12M3 5h.6M3 12h.6M3 19h.6',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
 menu:'M4 6h16M4 12h16M4 18h16'
};
export const symbol=name=>`<svg class="lai-icon" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${paths[name]}"/></svg>`;
const copy={
 home:['홈','首页','Home'], tours:['투어','短线游','Tours'], stay:['패키지','含宿团','Packages'], tickets:['입장권','门票','Tickets'], services:['서비스','服务','Services'],
 tools:['여행 서비스','旅行服务','Services'], private:['숙박 패키지','含住宿套餐','Packages'],
 option:['여행 메뉴','旅行菜单','Travel menu'], hero:['장가계 자유 조인투어','张家界自由拼团','Zhangjiajie tours'],
 sub:['원하는 날만 한국어 가이드와 함께','按天选线路，全程韩语导游','Pick your days with a Korean guide'],
 start:['코스 고르기','选择行程','Pick tours'], overview:['장가계 여행','张家界行程','Explore Zhangjiajie'],
 filter:['서비스 검색','搜索服务','Search services'], empty:['일치하는 서비스가 없어요.','没有匹配的服务','No matching services.'],
 compact:['간단히 보기','紧凑排列','Compact view'], all:['크게 보기','大图排列','Large photos']
};
export function identity(i){
 const tx=Object.fromEntries(Object.entries(copy).map(([k,label])=>[k,label[i]]));
 const root=['/','/zh/','/en/'][i],tours=root+'day-tours.html#join-2027',tickets=root+'tickets.html'+(i===2?'#ltj-stand':'#reservation');
 const link=(href,icon,name)=>`<a href="${href}">${symbol(icon)}<span>${name}</span></a>`;
 return {
  labels:tx,art,
  hero:`<div class="lai-head">
    <a class="lai-hero" href="${tours}">${art}
     <div><h1>${symbol('sparkle')}${tx.hero}</h1><p>${tx.sub}</p><span class="lai-start">${tx.start}${symbol('arrow')}</span></div></a>
    <nav class="lai-actions" aria-label="${tx.option}">${link('#package-options','stay',tx.private)}${link(tickets,'ticket',tx.tickets)}${link(root+'services.html','grid',tx.tools)}</nav>
   </div>`,
  view:`<button class="lai-view" type="button" aria-pressed="false" hidden aria-label="${tx.compact}" data-list-label="${tx.all}" data-grid-label="${tx.compact}">${symbol('grid')}${symbol('list')}</button>`,
  filter:`<div class="lai-search" hidden><label>${symbol('search')}<input type="search" autocomplete="off" aria-label="${tx.filter}" placeholder="${tx.filter}" aria-controls="services lu-title"></label><span role="status" hidden>${tx.empty}</span></div>`,
  wrap(page,path,js,mark){
   const key=path.slice(root.length-1);
   const nav=[['index.html','bag',tx.home],['day-tours.html','route',tx.tours],['trips.html','stay',tx.stay],['tickets.html','ticket',tx.tickets],['services.html','grid',tx.services]];
   const fixed=nav.some(([p])=>p===key);
   const direct={'day-tours.html':tours,'tickets.html':tickets};
   const dock=`<nav class="lai-dock" aria-label="${tx.option}">${nav.map(([p,icon,label])=>`<a href="${direct[p]||root+p}"${key===p?' aria-current="page"':''}>${symbol(icon)}<span>${label}</span></a>`).join('')}</nav>`;
   const branded=page.replace(/(<a class="ltc-nav-brand"[^>]*>)[\s\S]*?<\/a>/g,`$1<img class="lai-logo" width="40" height="40" src="${mark}" alt=""><span class="lai-word">Local Tour China</span></a>`)
    .replace(/(<details class="ltc-nav-language"><summary[^>]*>)([^<]+)(?:<span[^>]*>[^<]*<\/span>)?<\/summary>/g,`$1${symbol('globe')}<span class="lai-lang">$2</span></summary>`)
    .replace(/(<details class="ltc-nav-mobile"><summary[^>]*>)([^<]*)(?:<span[^>]*>[^<]*<\/span>)?<\/summary>/g,`$1<span class="lai-hidden">$2</span>${symbol('menu')}</summary>`)
    .replace('<body class="',`<body class="lai-public${fixed?' lai-nav':''} `)
    .replace('</head>',`<link rel="icon" type="image/svg+xml" href="${mark}"></head>`);
   return fixed?branded.replace('</body>',`${dock}<script type="module" src="${js}"></script></body>`):branded;
  }
 };
}
