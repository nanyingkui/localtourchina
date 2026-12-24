import {xiangxiFiles} from '../redesign/brand-upgrade/xiangxi.mjs';
import {experienceFiles,localFilms} from '../redesign/brand-upgrade/local-films.mjs';
import {filmFiles} from '../redesign/brand-upgrade/cloud-film.mjs';
import {withFieldStrip,fieldFiles} from '../redesign/brand-upgrade/field-guide.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=path.join(root,'redesign/brand-upgrade');
const dist=path.join(root,'redesign/dist/client');
const tokens=JSON.parse(fs.readFileSync(path.join(root,'redesign/design-system/tokens.json'),'utf8'));
const groups={colors:'color',spacing:'space',radius:'radius',motion:'motion',layout:'layout',type:'type',shadow:'shadow'};
const declarations=Object.entries(groups).flatMap(([group,prefix])=>Object.entries(tokens[group]).map(([key,value])=>'  --lt-'+prefix+'-'+key+':'+value+';'));
const generated='/* Generated from redesign/design-system/tokens.json. Do not edit. */\n:root{\n'+declarations.join('\n')+'\n}\n';
const css=fs.readFileSync(path.join(source,'journey-design.css'),'utf8');
const js=fs.readFileSync(path.join(source,'homepage-planner.js'),'utf8');
const digest=crypto.createHash('sha256').update(generated).update(css).update(js).digest('hex').slice(0,12);
const base='/assets/journey-design/'+digest+'/';
const manifest=new Set(JSON.parse(fs.readFileSync(path.join(root,'public-release-manifest.json'),'utf8')));
function write(name,content){for(const parent of [root,dist]){const target=path.join(parent,name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,content);}manifest.add(name);}
write(base.slice(1)+'tokens.css',generated);
write(base.slice(1)+'journey-design.css',css);
write(base.slice(1)+'homepage-planner.js',js);
const flow=fs.readFileSync(path.join(source,'visitor-flow.js'),'utf8');
const flowFile='visitor-flow-'+crypto.createHash('sha256').update(flow).digest('hex').slice(0,12)+'.js';
write(base.slice(1)+flowFile,flow);
const guideAssets=['field-guide.js','field-guide.css'].map(name=>[name,fs.readFileSync(path.join(source,name),'utf8')]);
const guideHash=crypto.createHash('sha256').update(guideAssets[0][1]).update(guideAssets[1][1]).digest('hex').slice(0,12);
const photoBase='/assets/field-guide/'+guideHash+'/';
for(const [asset,body] of guideAssets)write(photoBase.slice(1)+asset,body);
const filmAssets=['cloud-film.js','cloud-film.css'].map(name=>[name,fs.readFileSync(path.join(source,name),'utf8')]);
const openingHash=crypto.createHash('sha256').update(filmAssets[0][1]).update(filmAssets[1][1]).digest('hex').slice(0,12);
const openingBase='/assets/cloud-film/'+openingHash+'/';
for(const [asset,body] of filmAssets)write(openingBase.slice(1)+asset,body);
const experienceAssets=['local-films.js','local-films.css'].map(name=>[name,fs.readFileSync(path.join(source,name),'utf8')]);
const experienceHash=crypto.createHash('sha256').update(experienceAssets[0][1]).update(experienceAssets[1][1]).digest('hex').slice(0,12);
const experienceBase='/assets/local-films/'+experienceHash+'/';
for(const [asset,body] of experienceAssets)write(experienceBase.slice(1)+asset,body);
const railAssets=['touch-rails.css','touch-rails.js'].map(name=>[name,fs.readFileSync(path.join(source,name),'utf8')]);
const railHash=crypto.createHash('sha256').update(railAssets[0][1]).update(railAssets[1][1]).digest('hex').slice(0,12);
const railBase='/assets/touch-rails/'+railHash+'/';
for(const [asset,body] of railAssets)write(railBase.slice(1)+asset,body);
const journal=fs.readFileSync(path.join(source,'journey-stories.css'),'utf8');
const storyFile=base+'stories-'+crypto.createHash('sha256').update(journal).digest('hex').slice(0,12)+'.css';
write(storyFile.slice(1),journal);
for(const url of [...fieldFiles,...filmFiles,...experienceFiles,...xiangxiFiles])write(url.slice(1),fs.readFileSync(path.join(root,'redesign/public',url.slice(1))));
const pages=[];
for(const name of [...manifest]){
 if(!name.endsWith('.html') || /^(?:assets|app\/preview)\//.test(name) || name==='admin.html')continue;
 // Care is a standalone consultation form with its own stylesheet and controls.
 if(name.startsWith('care/'))continue;
 const page=name.replace(/^(?:en|zh)\//,'');
 let html=fs.readFileSync(path.join(root,name),'utf8').replace(/<link\b[^>]*data-journey-design[^>]*>/g,'').replace(/<script\b[^>]*data-home-planner-runtime[^>]*><\/script>/g,'');
 if(/http-equiv=["']refresh|data-compatibility-redirect/i.test(html))continue;
 pages.push(name);
 html=html.replace(/<script\b[^>]*data-visitor-flow[^>]*><\/script>/g,'');
 const travel=html.includes('ltc-calm');
 const theme=travel?'ltc-wanderlog':'lt-support';
 if(!html.includes('</head>'))html=html.replace(/<(main|header|div|section|h1)\b/i,'</head><body><$1');
 // Keep the forecast outside the hidden legacy product sections.
 if(page==='travel-info.html'&&!html.includes('id="weather-information"')){
  const lead=name.startsWith('en/')?/(<main\b[^>]*>\s*<section class="hero"[^>]*>[\s\S]*?<\/section>)/:/(<header class="prep-hero">[\s\S]*?<\/header>)/;
  html=html.replace(lead,'$1<div data-forecast-slot id="weather-information"></div>');
 }
 if(page==='consultation.html'){
  html=html.replace(/<script\b[^>]*src="[^"]*\/brand-personality\.js"[^>]*><\/script>/g,'');
  // Remove decorative duplicate headings; keep the real form labels and headings.
  html=html.replace(/<div\b[^>]*class="hand-note\b[^"]*"[^>]*>[\s\S]*?<\/div>/g,'');
  // Keep booking conditions available without delaying the first form field.
  html=html.replace(/<aside class="ed-inquiry-expect"[^>]*>[\s\S]*?<h2 id="ed-inquiry-expect-title">([\s\S]*?)<\/h2>([\s\S]*?)<\/aside>/,
   '<details class="ed-inquiry-expect"><summary id="ed-inquiry-expect-title">$1</summary>$2</details>');
  let conditions='';
  html=html.replace(/<details class="ed-inquiry-expect">[\s\S]*?<\/details>/,block=>{conditions=block;return '';});
  if(conditions){
   html=html.replace(/<!-- ed-inquiry:intro:start -->[\s\S]*?<!-- ed-inquiry:intro:end -->/g,'');
   html=html.replace(/(<form\b[^>]*id="consult-form"[^>]*>[\s\S]*?<\/form>)/,'$1<!-- ed-inquiry:intro:start -->'+conditions+'<!-- ed-inquiry:intro:end -->');
  }
 }
 html=html.replace(/<body\b([^>]*)>/i,(tag,attrs)=>{
  if(attrs.split(/["\s]/).includes(theme))return tag;
  return /class="/.test(attrs)?tag.replace(/class="([^"]*)"/,(_,c)=>'class="'+c+' '+theme+'"'):tag.replace('<body','<body class="'+theme+'"');
 });
 if(travel)html=html.replace('</head>','<script data-visitor-flow defer src="'+base+flowFile+'"></script></head>');
 html=html.replace('</head>','<link data-journey-design rel="stylesheet" href="'+base+'tokens.css"><link data-journey-design rel="stylesheet" href="'+base+'journey-design.css"></head>');
 html=html.replace(/<link data-field-style[^>]*>|<script data-field-script[^>]*><\/script>/g,'');
 html=html.replace(/<link data-moments-style[^>]*>|<script data-moments-script[^>]*><\/script>/g,'');
 if(travel){
  const lang=name.startsWith('en/')?'en':name.startsWith('zh/')?'zh':'ko';
  html=withFieldStrip(html,page,lang);
  html=localFilms(html,lang,page);
  if(html.includes('class="lt-local-films"')){
   html=html.replace('</head>',`<link data-moments-style rel="stylesheet" href="${experienceBase}local-films.css"><script data-moments-script defer src="${experienceBase}local-films.js"></script></head>`);
  }
  if(html.includes(' data-field>')||html.includes(' data-field ')){
   html=html.replace('</head>',`<link data-field-style rel="stylesheet" href="${photoBase}field-guide.css"><script data-field-script defer src="${photoBase}field-guide.js"></script></head>`);
  }
 }
 html=html.replace(/<link data-opening-style[^>]*>|<script data-opening-script[^>]*><\/script>/g,'');
 if(html.includes(' data-opening '))html=html.replace('</head>',`<link data-opening-style rel="stylesheet" href="${openingBase}cloud-film.css"><script data-opening-script defer src="${openingBase}cloud-film.js"></script></head>`);
 html=html.replace(/<link data-story-style[^>]*>/g,'');
 if(['index.html','free-travel.html','trips.html','zhangjiajie-select-4n5d.html','scenes.html','services.html','day-tours.html'].includes(page)){
  html=html.replace('</head>',`<link data-story-style rel="stylesheet" href="${storyFile}"></head>`);
 }
 html=html.replace(/<link data-rail-style[^>]*>|<script data-rail-script[^>]*><\/script>/g,'');
 if(/class="(?:lt-rail|pr-home-duration-grid|media-rail|gallery-track|ltc-tour-track)"| data-gallery=/.test(html)){
  html=html.replace('</head>',`<link data-rail-style rel="stylesheet" href="${railBase}touch-rails.css"><script data-rail-script defer src="${railBase}touch-rails.js"></script></head>`);
 }
 if(page==='index.html')html=html.replace('</body>','<script data-home-planner-runtime defer src="'+base+'homepage-planner.js"></script></body>');
 write(name,page==='trips.html'||page==='zhangjiajie-select-4n5d.html'?html.replace(/^[ \t]+$/gm,''):html);
}
fs.writeFileSync(path.join(root,'public-release-manifest.json'),JSON.stringify([...manifest].sort(),null,2)+'\n');
console.log(JSON.stringify({journeyDesign:tokens.version,assets:base,pages:pages.length,sourceReference:'396 supplied static screenshots',customerWrites:false}));
