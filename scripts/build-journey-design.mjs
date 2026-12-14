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
const pages=[];
for(const name of [...manifest]){
 if(!name.endsWith('.html') || /^(?:assets|app\/preview)\//.test(name) || name==='admin.html')continue;
 const page=name.replace(/^(?:en|zh)\//,'');
 let html=fs.readFileSync(path.join(root,name),'utf8').replace(/<link\b[^>]*data-journey-design[^>]*>/g,'').replace(/<script\b[^>]*data-home-planner-runtime[^>]*><\/script>/g,'');
 if(/http-equiv=["']refresh/i.test(html))continue;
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
 if(page==='index.html')html=html.replace('</body>','<script data-home-planner-runtime defer src="'+base+'homepage-planner.js"></script></body>');
 write(name,page==='trips.html'||page==='zhangjiajie-select-4n5d.html'?html.replace(/^[ \t]+$/gm,''):html);
}
fs.writeFileSync(path.join(root,'public-release-manifest.json'),JSON.stringify([...manifest].sort(),null,2)+'\n');
console.log(JSON.stringify({journeyDesign:tokens.version,assets:base,pages:pages.length,sourceReference:'396 supplied static screenshots',customerWrites:false}));
