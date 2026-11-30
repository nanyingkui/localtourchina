import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {enhanceImageResolution,imageResolutionAssetPaths} from '../redesign/brand-upgrade/enhance-image-resolution.mjs';
import {enhanceJourneyNavigation} from '../redesign/brand-upgrade/journey-navigation.mjs';
import {renderServicesHub,renderPreparationLinks} from '../redesign/brand-upgrade/services-hub.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=path.join(root,'redesign/brand-upgrade');
const dist=path.join(root,'redesign/dist/client');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const manifest=new Set(JSON.parse(read('public-release-manifest.json')));
const baseStyles=['journey-navigation.css','calm-system.css'];
const travelFrames='travel-photo-frames.css';
const infoPolish='info-page-polish.css';
const assets=[...baseStyles,travelFrames,infoPolish,'calm-navigation.js'];
const infoPages=new Set([
 'independent-travel','independent-city','travel-info','travel-library','travel-help',
 'travel-care','food-map','flights','company','privacy','travel-safety',
]);
const stylesheet=name=>`<link data-calm-style rel="stylesheet" href="${base+name}">`;
function labelInfoPage(html,page){
 return html.replace(/<body\b[^>]*>/i,tag=>{
  const clean=tag.replace(/\sdata-info-page="[^"]*"/,'');
  const withClass=/\bclass="/.test(clean)
   ?clean.replace(/class="([^"]*)"/,(_,value)=>'class="'+[...new Set([...value.split(/\s+/),'ltc-info-page'])].filter(Boolean).join(' ')+'"')
   :clean.replace('<body','<body class="ltc-info-page"');
  return withClass.slice(0,-1)+` data-info-page="${page}">`;
 });
}
const hash=crypto.createHash('sha256');
for(const name of assets)hash.update(name).update(fs.readFileSync(path.join(source,name)));
hash.update(fs.readFileSync(path.join(source,'journey-navigation.mjs')));
hash.update(fs.readFileSync(path.join(source,'services-hub.mjs')));
const base='/assets/calm/'+hash.digest('hex').slice(0,12)+'/';
function write(name,content){for(const parent of [root,dist]){const target=path.join(parent,name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,content);}manifest.add(name);}
for(const name of assets)write(base.slice(1)+name,fs.readFileSync(path.join(source,name)));
function publishAsset(name){
 write(name,fs.readFileSync(path.join(root,'redesign/public',name)));
}
for(const url of imageResolutionAssetPaths){
 const name=url.slice(1);
 // Existing site assets already come through the public release pipeline.
 if(!manifest.has(name))publishAsset(name);
}
for(const width of [96,192])publishAsset('assets/brand/header-orange-hat-'+width+'.webp');

const recordPhotos=JSON.parse(read('redesign/brand-upgrade/record-photo-options.json'));
const recordSets=new Map();
for(const [name,{digest,widths}] of Object.entries(recordPhotos)){
 const prefix='assets/route-photos/'+name.replace(/\.png$/,'')+'-'+digest.slice(0,10)+'-';
 const candidates=widths.map(width=>{
  const asset=prefix+width+'.webp';
  publishAsset(asset);
  return '/'+asset+' '+width+'w';
 });
 recordSets.set(name,candidates.join(', '));
}
const verifiedRecords=new Map();
function addRecordPhotoSizes(html){
 return html.replace(/<img\b[^>]*>/gi,tag=>{
  const src=tag.match(/\bsrc="(\/assets\/notebook\/[a-f0-9]+\/photos\/([a-z-]+\.png))"/);
  if(!src||!recordSets.has(src[2]))return tag;
  if(!verifiedRecords.has(src[1])){
   const digest=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,src[1].slice(1)))).digest('hex');
   verifiedRecords.set(src[1],digest===recordPhotos[src[2]].digest);
  }
  if(!verifiedRecords.get(src[1]))return tag;
  const size=src[2].startsWith('guest-')?'(max-width: 480px) 100vw, 440px':'(max-width: 700px) 100vw, 900px';
  const auto=/\bloading="lazy"/.test(tag)?'auto, ':'';
  return tag.replace(/\s(?:srcset|sizes)="[^"]*"/g,'').replace(' src=',` srcset="${recordSets.get(src[2])}" sizes="${auto+size}" src=`);
 });
}
const langOf=name=>name.startsWith('zh/')?'zh':name.startsWith('en/')?'en':'ko';
const t=(lang,ko,zh,en)=>({ko,zh,en})[lang];
const local=(lang,file)=>(lang==='ko'?'/':'/'+lang+'/')+file;
const protectedPage=name=>/^(?:admin(?:[.-]|\/)|app\/|care\/|shop\/|travel-planner\/|server\/|assets\/)/.test(name)||/(?:^|\/)(?:account|login|auth|status|inquiry-status|configure|legacy-flow|order-status|receipt|quote)(?:[.-]|\/)/.test(name)||/(?:^|\/)care(?:\/|\.html)/.test(name);
function footer(lang){return `<!-- calm-footer:start --><footer class="calm-global-footer"><div><a class="calm-footer-brand" href="${local(lang,'index.html')}">로투차 <span>LOCALTOUR CHINA</span></a><p>${t(lang,'한 팀 한 팀의 여행을, 세심하게.','每一组旅行，都认真照顾。','Thoughtful care for every group.')}</p></div><nav aria-label="${t(lang,'사이트 안내','网站信息','Site information')}">${[
 ['company.html',t(lang,'로투차 소개','关于我们','About')],['reviews.html',t(lang,'여행 이야기','旅行反馈','Travel stories')],['products.html',t(lang,'전체 상품·검색','全部产品与搜索','All products and search')],['travel-care.html',t(lang,'여행 도움','旅行协助','Travel help')],['travel-safety.html',t(lang,'안전·예약 안내','安全与预订说明','Safety and booking')],['privacy.html',t(lang,'개인정보 안내','隐私说明','Privacy')],
 ].map(([file,label])=>`<a href="${local(lang,file)}">${label}</a>`).join('')}<a data-sensitive-inquiry href="${lang==='zh'?'/care/zh/':'/care/'}">Local Tour Care</a><a href="https://www.youtube.com/@Lctch/videos" target="_blank" rel="noopener">YouTube ↗</a><a href="https://cafe.naver.com/lotocha" target="_blank" rel="noopener">Naver Cafe ↗</a></nav></footer><!-- calm-footer:end -->`;}
function hubDocument(lang,dayToursOnly){
 const home=read((lang==='ko'?'':lang+'/')+'index.html');
 const selectionStyle=home.match(/<link[^>]+href="([^\"]+\/my-selections\/[^\"]+\/style\.css)"[^>]*>/)?.[1];
 const selectionScript=home.match(/<script[^>]+data-ltc-selections[^>]*><\/script>/)?.[0]||'';
 const logo=home.match(/\/assets\/notebook\/[a-f0-9]+\/brand\/rotucha-orange-hat-master\.png/)?.[0]||'/assets/brand/localtourchina-header.webp';
 const license=home.match(/<section\b[^>]*class="ltc-license"[^>]*>[\s\S]*?<\/section>/)?.[0]||'';
 const file=dayToursOnly?'day-tours.html':'services.html';
 const title=t(lang,dayToursOnly?'하루·1박 투어':'필요한 서비스',dayToursOnly?'一日与短线旅行':'按需选择服务',dayToursOnly?'Day and overnight tours':'Travel services');
 const alternates=['ko','zh','en'].map(l=>`<link rel="alternate" hreflang="${l}" href="https://localtourchina.com${local(l,file)}">`).join('');
 return `<!doctype html><html lang="${lang==='zh'?'zh-CN':lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | 로투차 LocalTour China</title><meta name="description" content="${t(lang,'필요한 투어·가이드·차량·입장권을 고르고 상세 일정과 이용 조건을 확인하세요.','按需选择短线旅行、导游、用车和门票，查看具体行程与使用条件。','Choose tours, guides, transport and tickets, and review itineraries and conditions.')}"><link rel="canonical" href="https://localtourchina.com${local(lang,file)}">${alternates}<link rel="icon" type="image/png" href="${logo}">${selectionStyle?`<link rel="stylesheet" href="${selectionStyle}">`:''}<link rel="stylesheet" href="/assets/contact-modal.css"></head><body><header class="home-header"><a href="${local(lang,'index.html')}"><img src="${logo}" alt="로투차 LOCALTOUR CHINA" width="48" height="48"></a></header>${renderServicesHub(lang,{dayToursOnly})}${license}${selectionScript}<script src="/assets/contact-gate.js"></script></body></html>`;
}
for(const lang of ['ko','zh','en'])for(const day of [false,true])write((lang==='ko'?'':lang+'/')+(day?'day-tours.html':'services.html'),hubDocument(lang,day));
const homeShell=read('index.html');
const sharedSelectionScript=homeShell.match(/<script[^>]+data-ltc-selections[^>]*><\/script>/)?.[0]||'';
const sharedSelectionStyle=homeShell.match(/<link[^>]+href="[^\"]+\/my-selections\/[^\"]+\/style\.css"[^>]*>/)?.[0]||'';
let count=0;
for(const name of [...manifest]){
 if(!name.endsWith('.html')||protectedPage(name))continue;
 let html=read(name);
 if(/http-equiv=["']refresh/i.test(html)||!html.includes('<main'))continue;
 const lang=langOf(name);
 const page=name.replace(/^(?:en|zh)\//,'').replace(/\.html$/,'');
 // The consent screen's return link and contact action belong to its own flow.
 // Its original document omits the optional head and body tags.
 if(page==='travel-safety'){
  html=html.replace(/<link\b[^>]*data-calm-style[^>]*>/g,'');
  if(!/<body\b/i.test(html)){
   html=html.replace(/<html\b[^>]*>/i,tag=>tag+'<head>')
    .replace(/<main\b/i,'</head><body><main').replace('</html>','</body></html>');
  }
  write(name,labelInfoPage(html,page).replace('</head>',stylesheet(infoPolish)+'</head>'));
  continue;
 }
 // Older return links now lead to the matching hub, rather than sending a
 // visitor back through the homepage or the mixed product catalogue.
 html=html.replace(/href="(?:\/(?:zh\/|en\/)?)?(?:index\.html#services|products\.html#services)"/g,`href="${local(lang,'services.html')}"`)
  .replace(/href="(?:\/(?:zh\/|en\/)?)?products\.html#nearby"/g,`href="${local(lang,'day-tours.html')}"`)
  .replace(/href="(?:\/(?:zh\/|en\/)?)?(?:index\.html#journeys|products\.html#packages)"/g,`href="${local(lang,'trips.html')}"`);
 html=html.replace(/<link\b[^>]*data-calm-style[^>]*>/g,'').replace(/<script\b[^>]*data-calm-runtime[^>]*><\/script>/g,'');
 html=html.replace(/<!-- calm-footer:start -->[\s\S]*?<!-- calm-footer:end -->/g,'');
 html=html.replace(/<!-- calm-transfers:start -->[\s\S]*?<!-- calm-transfers:end -->/g,'');
 html=html.replace(/<footer\b[^>]*class="[^"]*(?:home-footer|store-footer|site-footer)[^"]*"[^>]*>[\s\S]*?<\/footer>/g,'');
 html=html.replace(/<body\b([^>]*)>/,(all,attrs)=>/class="/.test(attrs)?'<body'+attrs.replace(/class="([^"]*)"/,(_,classes)=>'class="'+[...new Set((classes+' ltc-calm').split(/\s+/))].join(' ')+'"')+'>':'<body class="ltc-calm"'+attrs+'>');
 if(/^(?:zh\/|en\/)?independent-travel\.html$/.test(name)){
  html=html.replace(/<!-- calm-preparation:start -->[\s\S]*?<!-- calm-preparation:end -->/g,'').replace(/<span id="independent-places"><\/span>/g,'');
  html=html.replace(/(<main\b[^>]*>)/,'$1'+renderPreparationLinks(lang));
  html=html.replace(/<section\b[^>]*class="[^"]*ind-list[^"]*"/,tag=>'<span id="independent-places"></span>'+tag);
 }
 if(/^(?:zh\/|en\/)?(?:vehicles|airport-transfer|day-charter)\.html$/.test(name)){
  const related=`<!-- calm-transfers:start --><section class="calm-related-transfers"><h2>${t(lang,'다른 구간의 이동을 찾고 계세요?','需要其他路线的接送？','Looking for another transfer?')}</h2><nav aria-label="${t(lang,'구간별 이동','按路线选择接送','Transfers by route')}">${[['station-transfer',t(lang,'기차역','高铁站','Railway station')],['furong-transfer',t(lang,'부용진','芙蓉镇','Furong')],['fenghuang-transfer',t(lang,'봉황고성','凤凰古城','Fenghuang')],['changsha-transfer',t(lang,'창사','长沙','Changsha')]].map(([id,label])=>`<a class="calm-inline-link"${id==='furong-transfer'?' data-furong-transfer-link':''} href="${local(lang,'services/'+id+'.html')}">${label} ↗</a>`).join('')}</nav></section><!-- calm-transfers:end -->`;
  html=html.replace('</main>',related+'</main>');
 }
 html=enhanceJourneyNavigation(html,name,lang);
 if(html.includes('data-journey-navigation')&&!/\/my-selections\/[a-f0-9]+\/(?:start\.js|ui\.mjs)/.test(html)){
  html=html.replace('</head>',sharedSelectionStyle+'</head>').replace('</body>',sharedSelectionScript+'</body>');
 }
 // Some older information pages exist in only one or two languages. Never
 // manufacture a third-language URL that would lead to a missing page.
 html=html.replace(/<a\b[^>]*data-journey-language[^>]*>[\s\S]*?<\/a>/g,anchor=>{
  const href=anchor.match(/\bhref="([^"]+)"/)?.[1];
  if(!href||!href.startsWith('/'))return anchor;
  const pathname=href.split(/[?#]/)[0];
  return fs.existsSync(path.join(root,pathname.replace(/^\//,'')))?anchor:'';
 });
 const styles=[...baseStyles];
 if(infoPages.has(page)){
  html=labelInfoPage(html,page);
  styles.push(infoPolish);
 }else if(page!=='index'){
  styles.push(travelFrames);
 }
 html=addRecordPhotoSizes(enhanceImageResolution(html,name));
 html=html.replace('</head>',styles.map(stylesheet).join('')+'</head>');
 html=html.replace('</body>',footer(lang)+`<script data-calm-runtime defer src="${base}calm-navigation.js"></script></body>`);
 write(name,html);count++;
}
for(const parent of [root,dist]){
 const file=path.join(parent,'sitemap.xml');if(!fs.existsSync(file))continue;
 let html=fs.readFileSync(file,'utf8');
 for(const lang of ['ko','zh','en'])for(const page of ['services.html','day-tours.html']){const url='https://localtourchina.com'+local(lang,page);if(!html.includes('<loc>'+url+'</loc>'))html=html.replace('</urlset>','<url><loc>'+url+'</loc></url></urlset>');}
 fs.writeFileSync(file,html);
}
fs.writeFileSync(path.join(root,'public-release-manifest.json'),JSON.stringify([...manifest].sort(),null,2)+'\n');
console.log(JSON.stringify({calmAssets:base,publicPages:count,serviceHubs:6,pricingChanged:false,customerWrites:false}));
