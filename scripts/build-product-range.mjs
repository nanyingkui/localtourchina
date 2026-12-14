import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {renderRange,renderSelectDetail,renderRangeData,rangePayload,words} from '../redesign/brand-upgrade/product-range.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dist=path.join(root,'redesign/dist/client'),source=path.join(root,'redesign/brand-upgrade');
const manifest=new Set(JSON.parse(fs.readFileSync(path.join(root,'public-release-manifest.json'),'utf8')));
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const files=['product-range.css','product-range.js','homepage-refresh.css'];
const hash=crypto.createHash('sha256');for(const name of [...files,'product-range.mjs','product-range-data.mjs','classic-package.mjs','private-tour-service.mjs'])hash.update(fs.readFileSync(path.join(source,name)));
const asset='/assets/product-range/'+hash.digest('hex').slice(0,12)+'/';
function write(name,data){for(const parent of [root,dist]){const file=path.join(parent,name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,data);}manifest.add(name);}
for(const name of files)write(asset.slice(1)+name,fs.readFileSync(path.join(source,name)));
const local=(lang,file)=>(lang==='ko'?'/':'/'+lang+'/')+file;
for(const lang of ['ko','zh','en']){
 const t=(ko,zh,en)=>words(lang,ko,zh,en),prefix=lang==='ko'?'':lang+'/';
 let home=read(prefix+'index.html');
 const notebook=home.match(/\/assets\/notebook\/[a-f0-9]+\//)?.[0];
 if(!notebook)throw Error('Cannot locate published font and brand assets.');
 const selectionStyles=(home.match(/<link\b[^>]*href="[^\"]*\/my-selections\/[^\"]+"[^>]*>/g)||[]).join('');
 const selections=(home.match(/<script\b[^>]*data-ltc-selections[^>]*><\/script>/g)||[]).join('');
 const license=home.match(/<section\b[^>]*class="ltc-license"[^>]*>[\s\S]*?<\/section>/)?.[0]||'';
 const make=(file,title,description,body,data='')=>`<!doctype html><html lang="${lang==='zh'?'zh-CN':lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#285b43"><title>${title} | 로투차 LocalTour China</title><meta name="description" content="${description}"><link rel="canonical" href="https://localtourchina.com${local(lang,file)}">${['ko','zh','en'].map(l=>`<link rel="alternate" hreflang="${l}" href="https://localtourchina.com${local(l,file)}">`).join('')}<meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="https://localtourchina.com/assets/hero-jpg-1440.webp"><meta property="og:type" content="website"><link rel="icon" href="/assets/brand/header-orange-hat-96.webp"><link rel="preload" as="font" href="${notebook}fonts/Pretendard-Regular.woff2" type="font/woff2" crossorigin><style>@font-face{font-family:Pretendard;src:url('${notebook}fonts/Pretendard-Regular.woff2') format('woff2');font-weight:400;font-display:swap}@font-face{font-family:Pretendard;src:url('${notebook}fonts/Pretendard-SemiBold.woff2') format('woff2');font-weight:500 650;font-display:swap}@font-face{font-family:Pretendard;src:url('${notebook}fonts/Pretendard-Bold.woff2') format('woff2');font-weight:700 900;font-display:swap}body{margin:0;font-family:Pretendard,sans-serif}.pr-skip{position:absolute;top:-80px;left:20px;z-index:80;padding:12px;background:white;color:#285b43}.pr-skip:focus{top:12px}</style>${selectionStyles}<link rel="stylesheet" data-product-range-style href="${asset}product-range.css"></head><body><a class="pr-skip" href="${file==='trips.html'?'#range':'#select-upgrades'}">${t('본문으로 바로가기','跳至正文','Skip to content')}</a>${body}${license}${selections}${data}<script data-product-range-runtime defer src="${asset}product-range.js"></script></body></html>`;
 const oldPath=prefix+'zhangjiajie-other-trips.html';
 let old=read(prefix+'trips.html');
 if(old.includes('data-product-range '))old=read(oldPath);
 old=old.replace(/https:\/\/localtourchina.com\/(zh\/|en\/)?trips\.html/g,(_,p='')=>'https://localtourchina.com/'+p+'zhangjiajie-other-trips.html');
 write(oldPath,old);
 write(prefix+'trips.html',make('trips.html',t('장가계 단독 패키지 · 일정과 요금 비교','张家界独立小团 Package · 行程与报价','Zhangjiajie private packages · Compare itineraries and prices'),t('3박 4일, 4박 5일, 5박 6일과 클래식·셀렉트·프리미엄 구성을 비교하고 우리 일행의 견적을 문의하세요.','比较3晚4天、4晚5天、5晚6天与经典、精选、尊享配置，按日期与人数咨询整团报价。','Compare three durations and Classic, Select and Premium configurations, then enquire for your group.'),renderRange(lang),renderRangeData(lang)));
 write(prefix+'zhangjiajie-select-4n5d.html',make('zhangjiajie-select-4n5d.html',t('장가계 4박 5일 셀렉트','张家界4晚5天精选','Zhangjiajie 4-night Select'),t('식사 3회 업그레이드, 편안한 차량, 매력상서 좌석과 90분 마사지. 날짜별 일정과 실제 확인 조건을 살펴보세요.','三顿已含正餐升级、舒适车辆、演出座席与90分钟按摩；查看每日行程与报价确认条件。','Three upgraded meals, comfortable transport, show seating and a 90-minute massage. Review the itinerary and confirmation details.'),renderSelectDetail(lang)));
 home=home.replace(/<link\b[^>]*data-homepage-refresh[^>]*>/g,'').replace(/<link\b[^>]*data-private-tour-service-style[^>]*>/g,'').replace('</head>',`<link data-private-tour-service-style rel="stylesheet" href="${asset}product-range.css"><link data-homepage-refresh rel="stylesheet" href="${asset}homepage-refresh.css"></head>`);
 write(prefix+'index.html',home);
 let consult=read(prefix+'consultation.html').replace(/<script\b[^>]*data-product-range-data[^>]*>[\s\S]*?<\/script>/g,'').replace(/<script\b[^>]*data-product-range-runtime[^>]*><\/script>/g,'').replace(/<link\b[^>]*data-product-range-style[^>]*>/g,'');
 const data=JSON.stringify({lang,plans:rangePayload(lang)}).replace(/</g,'\\u003c');
 consult=consult.replace('</head>',`<link data-product-range-style rel="stylesheet" href="${asset}product-range.css"></head>`).replace('</body>',`<script type="application/json" data-product-range-data>${data}</script><script data-product-range-runtime defer src="${asset}product-range.js"></script></body>`);
 write(prefix+'consultation.html',consult);
 // Existing catalogue prices stay with the original products; this link introduces the new configuration range.
 let catalogue=read(prefix+'products.html');
 catalogue=catalogue.replace('9가지 숙박여행 비교하기','기간·구성별 단독여행 보기').replace('比较全部9条多日游','比较旅行时长与配置').replace('Compare all 9 multi-day tours','Compare trip durations and configurations');
 write(prefix+'products.html',catalogue);
}
for(const parent of [root,dist]){
 const file=path.join(parent,'sitemap.xml');let xml=fs.readFileSync(file,'utf8');
 for(const lang of ['ko','zh','en'])for(const page of ['zhangjiajie-select-4n5d.html','zhangjiajie-other-trips.html']){const url='https://localtourchina.com'+local(lang,page);if(!xml.includes('<loc>'+url+'</loc>'))xml=xml.replace('</urlset>',`<url><loc>${url}</loc></url></urlset>`);}
 fs.writeFileSync(file,xml);
}
fs.writeFileSync(path.join(root,'public-release-manifest.json'),JSON.stringify([...manifest].sort(),null,2)+'\n');
console.log(JSON.stringify({productRangeAssets:asset,configurations:9,languages:3,legacyPricesChanged:false}));
