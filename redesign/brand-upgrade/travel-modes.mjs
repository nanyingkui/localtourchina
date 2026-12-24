import {fieldImage} from './field-guide.mjs';

const prefix=lang=>lang==='ko'?'/':'/'+lang+'/';
export function travelModes(lang,active){
 const t=(ko,zh,en)=>({ko,zh,en})[lang];
 const packageActive=active==='package';
 const sizes=primary=>'(max-width:760px) 340px, '+(primary?'(min-width:1244px) 700px, 58vw':'(min-width:1244px) 470px, 42vw');
 const heroImage=fieldImage('F01',lang,sizes(packageActive),true);
 const modes=[
  ['package','index.html','PACKAGE',t('단독 패키지','独立成团','Private packages'),t('일정부터 숙소까지 한 번에','选一套完整行程','A trip just for you'),heroImage],
  ['free','services.html','INDEPENDENT',t('자유여행','自由行','Independent travel'),t('직접 짜고 필요한 것만 예약','自己规划，按需委托','Plan it your way'),fieldImage('W03',lang,sizes(!packageActive),true)]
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

// Keep old bookmarks usable without keeping a second service-selection page.
// Queries and fragments are carried verbatim; the destination remains local.
export function renderFreeTravelRedirect(lang){
 const t=(ko,zh,en)=>({ko,zh,en})[lang];
 const target=prefix(lang)+'services.html';
 const title=t('필요한 여행 서비스','按需选择旅行服务','Choose a local travel service');
 return `<!doctype html><html lang="${lang==='zh'?'zh-CN':lang}" data-compatibility-redirect><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>${title} | 로투차 LocalTour China</title><link rel="canonical" href="https://localtourchina.com${target}"><script>location.replace(${JSON.stringify(target)}+location.search+location.hash);</script></head><body><main><h1>${title}</h1><p>${t('가이드·차량·입장권을 한 곳에서 바로 고르세요.','导游、用车和门票，在同一个页面直接选择。','Choose guides, transport and tickets in one place.')}</p><p><a href="${target}">${t('서비스와 요금 보기','查看服务与费用','See services and prices')}</a></p><noscript><p>${t('자동 이동이 꺼져 있어요. 위 링크를 눌러 계속하세요.','自动跳转已关闭，请点击上方链接继续。','Automatic navigation is unavailable. Follow the link above to continue.')}</p></noscript></main></body></html>`;
}
