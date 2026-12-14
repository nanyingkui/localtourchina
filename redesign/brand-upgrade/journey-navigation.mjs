/* A build-time presentation layer: two travel paths plus a separate Care
   shortcut. Care is not a travel-order type. Product forms, runtime code and
   saved selections remain owned by their existing modules. */
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const unescape = value => String(value ?? '').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g,' ');
const words = {
 ko:{home:'홈',packages:'단독 패키지',free:'자유여행',trips:'일정·요금 비교',services:'부분 자유여행',days:'하루·1박 투어',prepare:'완전 자유여행',stories:'여행 후기',contact:'카카오톡 상담',menu:'메뉴',close:'닫기',language:'언어 선택',nav:'주 메뉴',breadcrumb:'현재 위치',all:'전체 여행·서비스',inquiry:'여행 상담',serviceInquiry:'서비스 문의',brand:'로투차 홈',logo:'로투차 주황 모자 로고',search:'전체 상품 찾기'},
 zh:{home:'首页',packages:'独立小团 Package',free:'自由行',trips:'比较行程与价格',services:'部分自由行',days:'一日与短线',prepare:'全自由行攻略',stories:'游客评价',contact:'微信咨询',menu:'菜单',close:'关闭',language:'切换语言',nav:'主导航',breadcrumb:'当前位置',all:'全部产品与服务',inquiry:'旅行咨询',serviceInquiry:'服务咨询',brand:'罗途查首页',logo:'罗途查橙帽品牌标志',search:'查找全部产品'},
 en:{home:'Home',packages:'Private packages',free:'Independent travel',trips:'Compare packages',services:'Local services',days:'Day & overnight tours',prepare:'Travel guide',stories:'Reviews',contact:'WhatsApp',menu:'Menu',close:'Close',language:'Choose language',nav:'Main navigation',breadcrumb:'You are here',all:'All trips & services',inquiry:'Trip enquiry',serviceInquiry:'Service enquiry',brand:'LocalTour China home',logo:'LocalTour China orange-hat logo',search:'Find all products'}
};
const links = {packages:'index.html',free:'free-travel.html',days:'day-tours.html',trips:'trips.html',services:'services.html',prepare:'independent-travel.html',stories:'reviews.html'};
const rootPath = (name,lang) => `${lang==='ko'?'':'/'+lang}/${name}`;
const attr = (tag,key) => {const m=tag.match(new RegExp(`\\b${key}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,'i'));return m?unescape(m[1]??m[2]??m[3]):'';};
const hasClass = (tag,cls) => attr(tag,'class').split(/\s+/).includes(cls);
const pagePath = name => String(name ?? '').replace(/^https?:\/\/[^/]+/,'').replace(/^\/+|[?#].*$/g,'');
const localPage = name => pagePath(name).replace(/^(?:ko|zh|en)\//,'');
const excluded = name => /^(?:care|app|admin|api|auth|account|login|logout|status|order-status|inquiry-status|payment|quote|supplier|traveler|traveller|legacy-flow)(?:[/.\-_]|$)/i.test(localPage(name)) || /(?:^|\/)(?:admin|auth|account|status|payment|quote)(?:[/.\-_]|$)/i.test(pagePath(name));

// Each trail starts with its landing page. Shared company and catalogue
// pages are outside both travel paths. The same trail drives both menus
// and the breadcrumb, independent of a product's booking parameters.
function journeyTrail(name) {
 const p=localPage(name);
 if(excluded(name))return [];
 if(!p||p==='index.html')return ['packages'];
 if(p==='free-travel.html')return ['free'];
 if(p==='scenes.html')return ['scenes'];
 if(p==='reviews.html')return ['stories'];
 if(/^(?:products|booking|multi-booking|sanya-catalog)\.html$/.test(p))return ['catalog'];
 if(/^(?:company|privacy)\.html$/.test(p))return ['about'];
 if(/^(?:trips|consultation|private-tour|zhangjiajie(?:-[^.]+)?|package-[^.]+|tours\/(?:regular\d+|trek\d+|experience45|furong45|fenghuang56))\.html$/.test(p))return ['packages','trips'];
 if(/^(?:day-tours|(?:day-|tours\/)(?:forest|tianmen|canyon|furong|fenghuang))\.html$/.test(p))return ['free','services','days'];
 if(/^(?:services(?:\/[^/]+)?|service-consultation|tickets|vehicles|airport-transfer|day-charter|korean-guide|local-guide|online-guide|day-[^.]+|sanya(?:-[^.]+|\d[^.]*)?|tours\/sanya-[^.]+)\.html$/.test(p))return ['free','services'];
 if(/^(?:independent-(?:travel|city)|travel-(?:info|care|help|library|safety)|flights|food-map)\.html$/.test(p))return ['free','prepare'];
 return [];
}
export function journeyFamily(name) {
 return journeyTrail(name)[0] || null;
}

function elementEnd(html,start,tag) {
 const re=new RegExp(`<\\/?${tag}\\b[^>]*>`,'gi');re.lastIndex=start;let depth=0,m;
 while((m=re.exec(html))){if(/^<\//.test(m[0])){if(--depth===0)return re.lastIndex;}else depth++;}
 return -1;
}
function replaceElements(html,tag,predicate,render) {
 const re=new RegExp(`<${tag}\\b[^>]*>`,'gi');let cursor=0,out='',m;
 while((m=re.exec(html))){const end=elementEnd(html,m.index,tag);if(end<0)break;const block=html.slice(m.index,end);if(predicate(m[0],block)){out+=html.slice(cursor,m.index)+render(block,m[0]);cursor=end;re.lastIndex=end;}}
 return out+html.slice(cursor);
}
function sourceLanguages(html,name,lang) {
 const current=localPage(name)||'index.html',result={};
 // Canonical alternate links preserve translated product aliases, e.g. the
 // Korean day-forest page versus the Chinese tours/forest page.
 for(const tag of html.match(/<link\b[^>]*>/gi)||[]){if(attr(tag,'rel')!=='alternate')continue;const key=attr(tag,'hreflang').split('-')[0];if(!['ko','zh','en'].includes(key))continue;const href=attr(tag,'href');if(!href)continue;try{const u=new URL(href,'https://localtourchina.com');if(u.hostname==='localtourchina.com')result[key]=u.pathname;}catch{}}
 const languageNav=(html.match(/<nav\b[^>]*class="[^"]*store-languages[^"]*"[^>]*>[\s\S]*?<\/nav>/i)||[])[0];
 // A bilingual document must not invent a third destination. Only infer
 // names for older pages with no declared translation paths at all.
 if(!Object.keys(result).length && languageNav)for(const tag of languageNav.match(/<a\b[^>]*>/gi)||[]){const key=(attr(tag,'hreflang')||attr(tag,'lang')).split('-')[0];if(['ko','zh','en'].includes(key)&&attr(tag,'href'))result[key]=attr(tag,'href');}
 // A repeat build may have only the previously verified language menu,
 // for example a Korean-only help page or a regional catalogue alias.
 if(!Object.keys(result).length)for(const tag of html.match(/<a\b[^>]*\sdata-journey-language=[^>]*>/gi)||[]){
  const key=attr(tag,'data-journey-language'),path=attr(tag,'data-journey-language-path');
  if(['ko','zh','en'].includes(key) && /^\/(?!\/)/.test(path))result[key]=path;
 }
 if(!Object.keys(result).length)for(const key of ['ko','zh','en'])result[key]=rootPath(current,key);
 result[lang]='/'+pagePath(name).replace(/^ko\//,'');
 if(result[lang]==='/')result[lang]='/index.html';
 return result;
}
function titleFor(html,lang,name) {
 const p=localPage(name),w=words[lang];
 if(p==='consultation.html'||p==='multi-booking.html')return w.inquiry;
 if(p==='service-consultation.html')return w.serviceInquiry;
 if(p==='day-tours.html')return w.days;
 if(p==='products.html'||p==='booking.html')return w.all;
 const raw=(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||'';
 return unescape(raw.replace(/<[^>]*>/g,'').replace(/\s*(?:\||—|–|·)\s*(?:로투차|罗途查|Local\s*Tour\s*China|LocalTourChina).*$/i,'').trim())||w[ journeyFamily(name) ]||w.home;
}
const headerLogo='/assets/brand/header-orange-hat-96.webp';
const headerLogoSrcset='/assets/brand/header-orange-hat-96.webp 96w, /assets/brand/header-orange-hat-192.webp 192w';
export function serviceShortcuts(lang){
 const t=(ko,zh,en)=>({ko,zh,en})[lang];
 const u=file=>rootPath(file,lang);
 return `    <a href="${u('day-tours.html')}">${t('하루투어','一日游','Day tours')}</a>
    <a href="${u('airport-transfer.html#service-config')}">${t('공항 픽업','接送机','Airport')}</a>
    <a href="${u('day-charter.html#service-config')}">${t('차량','包车','Cars')}</a>
    <a href="${u(lang==='en'?'tickets.html#inquiry':'tickets.html#reservation')}">${t('입장권','门票','Tickets')}</a>
    <a href="${u(t('korean-guide.html#service-config','local-guide.html#quote','local-guide.html#quote'))}">${t('가이드','导游','Guide')}</a>
`;
}
function navLinks(lang,name,trail,mobile=false) {
 const w=words[lang],p=localPage(name)||'index.html';
 const careLabel={ko:'병원·약국 도움',zh:'医疗翻译协助',en:'Local Tour Care (Korean)'}[lang];
 const careLink=`<a class="ltc-nav-care" href="${lang==='zh'?'/care/zh/':'/care/'}" data-sensitive-inquiry>${careLabel}<span aria-hidden="true">↗</span></a>`;
 const link=(key,primary=false)=>{
  const current=links[key]===p?' aria-current="page"':key===trail[1]?' aria-current="location"':'';
  return `<a${primary?' class="ltc-nav-primary"':''} href="${rootPath(links[key],lang)}"${current}${key==='prepare'?' data-independent-nav':''}>${w[key]}</a>`;
 };
 const branch=(key,children)=>{
  const quick=mobile && key==='free'?`<div class="lt-nav-quick" role="group" aria-label="${w.services}">${serviceShortcuts(lang)}</div>`:'';
  return `<div class="ltc-nav-branch" data-journey-branch="${key}"${trail[0]===key?' data-active-branch':''}>${link(key,true)}<div class="ltc-nav-sub" role="group" aria-label="${w[key]}">${children.map(child=>link(child)).join('')}</div>${quick}</div>`;
 };
 return branch('packages',['trips'])+branch('free',['prepare','services'])+link('stories')+careLink;
}
function contact(lang) {
 return lang==='ko'?'https://pf.kakao.com/_hvrmn/chat':lang==='zh'?'/zh/travel-safety.html?channel=wechat':'https://wa.me/821055722601';
}
function renderHeader(html,name,lang,trail) {
 const w=words[lang],languages=sourceLanguages(html,name,lang),external=lang!=='zh'?' target="_blank" rel="noopener noreferrer"':'',contactLink=`<a class="ltc-nav-contact" href="${contact(lang)}"${external} data-contact-mode="inquiry" data-contact-placement="global_navigation">${w.contact}</a>`;
 const languagesHTML=Object.entries({ko:'한국어',zh:'中文',en:'EN'}).filter(([key])=>languages[key]).map(([key,label])=>`<a href="${escape(languages[key])}" data-journey-language="${key}" data-journey-language-path="${escape(languages[key])}" lang="${key==='zh'?'zh-CN':key}" hreflang="${key}"${key===lang?' aria-current="page"':''}>${label}</a>`).join('');
 return `<!-- journey-navigation:start --><div role="banner" class="ltc-journey-header" data-journey-navigation data-store-header><div class="ltc-nav-inner"><a class="ltc-nav-brand" href="${rootPath('index.html',lang)}" aria-label="${w.brand}"><img src="${headerLogo}" srcset="${headerLogoSrcset}" sizes="42px" alt="${w.logo}" width="42" height="42"><span><b>로투차</b><small>LOCALTOUR CHINA</small></span></a><nav class="ltc-nav-desktop" aria-label="${w.nav}">${navLinks(lang,name,trail)}</nav><div class="ltc-nav-tools"><span class="ltc-nav-selections" data-selection-slot></span>${contactLink}<details class="ltc-nav-language"><summary aria-label="${w.language}">${{ko:'한국어',zh:'中文',en:'EN'}[lang]}<span aria-hidden="true">⌄</span></summary><nav aria-label="${w.language}">${languagesHTML}</nav></details><details class="ltc-nav-mobile"><summary>${w.menu}<span aria-hidden="true">☰</span></summary><nav aria-label="${w.nav}">${navLinks(lang,name,trail,true)}${contactLink}</nav></details></div></div></div><!-- journey-navigation:end -->`;
}
function renderBreadcrumb(html,name,lang,trail) {
 const p=localPage(name)||'index.html';
 if(p===links.packages||p===links.free)return '';
 const w=words[lang],current=trail.at(-1),isHub=links[current]===p;
 const parents=trail.filter(key=>links[key] && links[key]!==p);
 const items=parents.map(key=>`<li><a href="${rootPath(links[key],lang)}">${w[key]}</a></li>`);
 if(!items.length)items.push(`<li><a href="${rootPath('index.html',lang)}">${w.home}</a></li>`);
 items.push(`<li><span aria-current="page">${escape(isHub?w[current]:titleFor(html,lang,name))}</span></li>`);
 return `<nav class="ltc-journey-breadcrumb" aria-label="${w.breadcrumb}" data-journey-breadcrumb><ol>${items.join('')}</ol></nav>`;
}

function skipToContent(html,lang) {
 if(/<body\b[^>]*>\s*<a class="ltc-journey-skip"/i.test(html))return html;
 // Keep the original shortcut and label, including links to specific
 // itinerary selectors and enquiry forms. Drop duplicate legacy shortcuts.
 let shortcut;
 const cleaned=html.replace(/<a\b[^>]*\sclass=(?:"[^"]*\bskip\b[^"]*"|'[^']*\bskip\b[^']*')[^>]*>[\s\S]*?<\/a>/gi,anchor=>{
  const tag=anchor.slice(0,anchor.indexOf('>')+1);
  if(!attr(tag,'class').split(/\s+/).some(c=>['skip','store-skip','pr-skip','skip-link'].includes(c)))return anchor;
  const href=attr(tag,'href');
  if(!/^#[\w-]+$/.test(href))return anchor;
  const target=html.match(new RegExp(`<[a-z][^>]*\\sid=["']${href.slice(1)}["'][^>]*>`,'i'))?.[0];
  if(!shortcut && target)shortcut={target,label:anchor.slice(tag.length,-4)};
  return '';
 });
 const target=shortcut?.target || cleaned.match(/<main\b[^>]*>/i)?.[0];
 if(!target)return html;
 const id=attr(target,'id') || 'ltc-main-content';
 const label=shortcut?.label || {ko:'본문으로 바로가기',zh:'跳至正文',en:'Skip to content'}[lang];
 const link=`<a class="ltc-journey-skip" href="#${escape(id)}">${label}</a>`;
 const extra=(attr(target,'id')?'':` id="${id}"`)+(attr(target,'tabindex')?'':' tabindex="-1"');
 // Native fragment navigation moves focus without adding a Tab stop.
 return cleaned.replace(target,()=>target.slice(0,-1)+extra+' data-journey-skip-target>')
  .replace(/<body\b[^>]*>/i,tag=>tag+link);
}

export function enhanceJourneyNavigation(input,name,language='ko') {
 const lang=language==='zh'||language==='en'?language:'ko',trail=journeyTrail(name);
 if(!trail.length||!/<body\b/i.test(input))return input;
 const header=renderHeader(input,name,lang,trail),breadcrumb=renderBreadcrumb(input,name,lang,trail);
 // Some static pages come through a repeat build with their previous
 // header still in place. Refresh that shell only, never the form below.
 if(/\bdata-journey-navigation(?:\s|>|=)/.test(input)){
  const shell=/<!-- journey-navigation:start -->[\s\S]*?<!-- journey-navigation:end -->(?:<nav\b[^>]*data-journey-breadcrumb[^>]*>[\s\S]*?<\/nav>)?/;
  return skipToContent(input.replace(shell,()=>header+breadcrumb),lang);
 }
 let html=replaceElements(input,'header',(tag,block)=>['home-header','store-header','site-header','rounded-page-header'].some(c=>hasClass(tag,c)) || (/<a\b[^>]*class="(?:brand|logo)(?:\s[^"]*)?"/.test(block)&&!hasClass(tag,'module-head')),()=> '');
 // Legacy preparation scripts still bind the original toggle without a null
 // guard. Retain that compatibility surface out of the visible/focusable UI.
 html=replaceElements(html,'nav',tag=>hasClass(tag,'topbar'),block=>`<div data-legacy-navigation hidden inert aria-hidden="true">${block}</div>`);
 html=replaceElements(html,'nav',tag=>hasClass(tag,'store-breadcrumb')||hasClass(tag,'nb-directory-nav'),()=> '');
 html=replaceElements(html,'nav',tag=>hasClass(tag,'notebook-tools')||hasClass(tag,'notebook-languages'),()=> '');
 html=replaceElements(html,'div',tag=>hasClass(tag,'notebook-tools'),()=> '');
 // Move the site-wide shell outside narrow calculator/form <main> containers.
 html=html.replace(/<body\b[^>]*>/i,tag=>`${tag}${header}${breadcrumb}`);
 html=html.replace(/<body\b([^>]*)>/i,(tag,attrs)=>/\bclass=/.test(attrs)?tag.replace(/class=("|')([^"']*)\1/,(_,q,c)=>`class=${q}${c} ltc-journey-page${q}`):`<body${attrs} class="ltc-journey-page">`);
 return skipToContent(html,lang);
}
