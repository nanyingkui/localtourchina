import records from './field-photos.json' with {type:'json'};

const byId = new Map(records.map(item => [item.id,item]));
const words = (lang, ko, zh, en) => ({ko, zh, en})[lang];
const link = (lang, file) => (lang === 'ko' ? '/' : '/'+lang+'/')+file;
const escape = str => str.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
export const fieldBase = '/assets/travel-scenes/';
export const fieldFiles = records.flatMap(p=>p.sizes.map(w=>fieldBase+p.key+'-'+w+'.webp'));
const ids = text => text.split(' ').filter(Boolean);
const chapters = {
 forest:['장가계 삼림공원','张家界森林公园','Forest Park','F01 F05 F02 F03 F06 F04'],
 tianmen:['천문산','天门山','Tianmen Mountain','T02 T03 T01 T04'],
 canyon:['동굴과 협곡','溶洞与峡谷','Caves and canyons','C03 C02 C01 C04'],
 towns:['부용진과 봉황고성','芙蓉镇与凤凰','Old towns','W03 W02 W01 W05 W04 W06'],
 food:['현지의 맛','湘西风味','Local flavours','D01 D05 D03 D06 D04 D02'],
 journey:['여행 준비와 이동','出发与途中','On the road','J04 J02 J05 J01 J03 J06'],
 sanya:['싼야','三亚','Sanya','H03 H05 H01 H06 H04 H02'],
};
const chapterName = (lang,key) => words(lang,...chapters[key]);
const allScenes = Object.values(chapters).flatMap(c=>ids(c[3]));
if(new Set(allScenes).size!==records.length || records.length!==allScenes.length || allScenes.some(id=>!byId.has(id)))throw Error('Travel photography index is incomplete or has duplicate scenes');

export function fieldSource(id) {
 const p=byId.get(id);
 if(!p)throw Error('Missing travel scene '+id);
 const src=width=>fieldBase+p.key+'-'+width+'.webp';
 return {src:src(p.sizes[0]),full:src(p.width),srcset:p.sizes.map(w=>src(w)+' '+w+'w').join(', '),...p};
}
export function fieldSlides(lang){
 return allScenes.map(id=>{
  const p=fieldSource(id);
  return {name:p.key, width:p.width, portrait:p.width<p.height, caption:p.caption[lang], src:p.src, srcset:p.srcset};
 });
}
export function fieldImage(id,lang,sizes,priority=false){
 const p=fieldSource(id);
 return `<img width="${p.width}" height="${p.height}" src="${p.src}" srcset="${p.srcset}" sizes="${sizes}" alt="${escape(p.caption[lang])}" loading="${priority?'eager':'lazy'}" decoding="async"${priority?' fetchpriority="high"':''}>`;
}
function tile(lang,id,full=false,wide=false,priority=false){
 const p=fieldSource(id);
 const caption=escape(p.caption[lang]);
 const size=!full?'(max-width:760px) 76vw, (max-width:980px) 44vw, (max-width:1244px) 33vw, 395px':
  wide?'(max-width:760px) 96vw, (max-width:1244px) 49vw, 595px':'(max-width:760px) 48vw, (max-width:1244px) 25vw, 295px';
 return `<a class="lt-shot" href="${p.full}" data-shot="${id}" aria-label="${caption}" aria-haspopup="dialog">
   <span class="lt-shot-frame">${fieldImage(id,lang,size,priority)}</span>
   <span class="lt-shot-name" aria-hidden="true">${caption}</span>
 </a>`;
}
function viewer(lang){
 const t=(...s)=>words(lang,...s);
 return `<dialog class="lt-shot-viewer" aria-label="${t('여행 사진 크게 보기','查看大图','Travel photo viewer')}">
  <button type="button" data-shot-close aria-label="${t('닫기','关闭','Close')}" autofocus></button>
  <div class="lt-shot-stage"><img decoding="async" alt=""><p hidden>${t('사진을 불러오지 못했어요. 다른 사진을 선택해 주세요.','图片暂时无法加载，请换一张。','Photo unavailable. Try the next photo.')}</p></div>
  <div class="lt-shot-controls">
    <button type="button" data-shot-prev aria-label="${t('이전 사진','上一张','Previous photo')}"></button>
    <div aria-live="polite" aria-atomic="true"><strong></strong><small></small></div>
    <button type="button" data-shot-next aria-label="${t('다음 사진','下一张','Next photo')}"></button>
  </div>
 </dialog>`;
}
export function fieldGallery(lang){
 const t=(...s)=>words(lang,...s);
 const buttons=[['all',t('전체','全部','All')],...Object.keys(chapters).map(key=>[key,chapterName(lang,key)])];
 const sections=Object.entries(chapters).map(([key,c])=>`<section class="lt-field-chapter" data-chapter="${key}" id="${key}">
  <h2>${chapterName(lang,key)}</h2>
  <div class="lt-sheet">${ids(c[3]).map((id,n)=>tile(lang,id,true,n===0&&ids(c[3]).length===6,key==='forest'&&n<2)).join('')}</div>
 </section>`).join('');
 return `<main class="lt-field-page" id="main" tabindex="-1" data-field>
  <div class="lt-field-heading" id="all"><h1>${t('사진으로 떠나는 중국 여행','从湘西山间到三亚海岸','From mountain trails to the Sanya coast')}</h1>
  <span data-field-count role="status">${records.length} ${t('장','张','photos')}</span></div>
  <nav class="lt-field-filters" aria-label="${t('사진 주제','图片主题','Photo topics')}">
   ${buttons.map(([key,name])=>`<a href="#${key}" data-topic="${key}"${key==='all'?' aria-current="true"':''}>${name}</a>`).join('')}
  </nav>
  ${sections}
  <div class="lt-field-exits"><a href="${link(lang,'index.html')}">${t('단독 패키지 보기','查看独立小团','Private packages')}</a><a href="${link(lang,'independent-travel.html')}">${t('자유여행 준비하기','规划自由行','Plan independent travel')}</a></div>
  ${viewer(lang)}
 </main>`;
}

const places = {
 forest:['forest','F02 F05 F03 F01 F04 F06'],
 tianmen:['tianmen','T01 T03 T02 T04'],
 canyon:['canyon','C02 C03 C01 C04'],
 furong:['towns','W01 W03 W02',['부용진의 골목과 폭포','芙蓉镇的街巷与瀑布','Furong lanes and waterfalls']],
 fenghuang:['towns','W04 W05 W06',['봉황고성의 강변과 골목','凤凰古城的江岸与街巷','Along the river in Fenghuang']],
};
function placement(page){
 const tour=page.match(/^(?:day-|tours\/)(forest|tianmen|canyon|furong|fenghuang)\.html$/);
 if(tour)return ['<section class="jd-itinerary"',...places[tour[1]]];
 if(/^(?:sanya-10289p|tours\/sanya-(?:10289p)?)(44|45|48|49)\.html$/.test(page)){
  const photos={'44':'H06 H03 H02','45':'H02 H01 H06','48':'H04 H06 H03','49':'H04 H03 H06'};
  return ['<section class="jd-itinerary"','sanya',photos[page.slice(-7,-5)],['싼야의 자연 풍경','三亚风光','Landscapes of Sanya']];
 }
 switch(page){
  case 'index.html':return ['<div class="ed-shell lt-home-more">','all','T03 F03 C02 W02 D04 F02',['장가계에서 만나는 풍경','张家界与周边风光','Scenes from Zhangjiajie and beyond']];
  case 'trips.html':
  case 'zhangjiajie-select-4n5d.html':return ['<section class="pr-service"','forest','F03 F06 T02 C03 F02 D05',['길 위에서 만나는 풍경','沿途风景','Along the way']];
  case 'free-travel.html':return ['<section class="lt-free-guides"','all','W04 J05 D01 F04 J06 H01 H05',['자유여행의 한 장면','自由行灵感','Ideas for your own trip']];
  case 'day-tours.html':return ['</main>','all','F02 T02 C01 W02 W05',['산에서 고성까지','从峰林到古城','From the peaks to the old towns']];
  case 'independent-city.html':return ['<section class="ind-planner"','food','D02 D06 D03 D01 D05 D04'];
  case 'independent-travel.html':return ['<section class="ind-planner"','journey','J02 J05 J04 J01 J06 J03'];
  case 'services.html':return ['</main>','journey','J03 J04 J02 J05 J06 J01'];
  case 'airport-transfer.html':return ['<figure class="story-photo inset">','journey','J01 J03 J04',['여행의 시작','启程','Setting off']];
  default:return null;
 }
}

// Scoped, build-time additions after legacy page generation. A rebuild can
// safely process HTML that already carries a previous copy of this section.
export function withFieldStrip(input,page,lang){
 const html=input.replace(/<!-- field-strip:start -->[\s\S]*?<!-- field-strip:end -->/g,'');
 const spec=placement(page);
 if(!spec)return html;
 const [anchor,topic,keys,heading]=spec;
 const t=(...s)=>words(lang,...s);
 const headingText=heading?t(...heading):chapterName(lang,topic);
 const href=link(lang,'scenes.html')+(topic==='all'?'':'#'+topic);
 const entries=ids(keys);
 const block=`<!-- field-strip:start --><section class="lt-field-strip" data-field aria-labelledby="lt-strip-title">
 <div class="lt-field-heading"><h2 id="lt-strip-title">${headingText}</h2>
 <a href="${href}">${topic==='all'?t('사진 전체 보기','查看全部图片','All photos'):t('사진 더 보기','浏览图集','Explore photos')}<span aria-hidden="true"> →</span></a></div>
 <div class="lt-rail-shell">
  <div class="lt-rail">${entries.map(id=>tile(lang,id)).join('')}</div>
  <button type="button" data-rail-prev hidden aria-label="${t('앞쪽 사진','向前浏览','Scroll back')}"></button>
  <button type="button" data-rail-next hidden aria-label="${t('뒤쪽 사진','向后浏览','Scroll forward')}"></button>
 </div>${viewer(lang)}</section><!-- field-strip:end -->`;
 if(!html.includes(anchor))throw Error('Missing travel photo anchor for '+lang+'/'+page+' '+anchor);
 return html.replace(anchor,()=>block+anchor);
}
