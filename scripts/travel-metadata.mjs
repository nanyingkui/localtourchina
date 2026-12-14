// Only index real public landing pages. Retain curated text when present.
import fs from 'node:fs';
import path from 'node:path';

const origin='https://localtourchina.com';
const escape=s=>s.replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export function travelMetadata(root,dist){
 const files=JSON.parse(fs.readFileSync(path.join(root,'public-release-manifest.json'),'utf8'));
 const original=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
 const previous=new Map([...original.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g)].map(m=>[m[1],m[0]]));
 const urls=new Set();
 for(const name of files){
  if(!name.endsWith('.html')||/^(?:app|admin|care|assets|travel-planner)\//.test(name))continue;
  const page=name.replace(/^(zh|en)\//,'');
  if(/^(?:404|admin|legacy-flow|configure|privacy|inquiry-status|consultation|service-consultation)\.html$/.test(page))continue;
  const file=path.join(root,name);
  let html=fs.readFileSync(file,'utf8');
  const url=origin+'/'+name;
  if(/http-equiv=["']refresh|<meta[^>]+noindex|location\.replace\(["'][^"']*products\.html/i.test(html))continue;
  const declared=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if(declared && declared!==url)continue;
  if(!previous.has(url)&&!declared&&!/^(?:services|airport-transfer|day-charter|korean-guide|trips)\.html$/.test(page))continue;
  urls.add(url);
  const main=html.split(/<main\b/)[1]||'';
  const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
  const desc=html.match(/<meta name="description" content="([^"]+)"/)?.[1]
   ||main.match(/<p class="trip-story-intro">([^<]+)<\/p>/)?.[1]
   ||main.match(/<p(?: [^>]*)?>([^<>]{22,200})<\/p>/)?.[1];
  const tags=[];
  if(!declared) tags.push('<link rel="canonical" href="'+url+'">');
  if(desc&&!html.includes('name="description"'))tags.push('<meta name="description" content="'+escape(desc)+'">');
  for(const [key,value] of Object.entries({title,description:desc,url,image:origin+'/assets/hero-jpg-1440.webp'})){
   if(value && !html.includes('property="og:'+key+'"'))tags.push('<meta property="og:'+key+'" content="'+escape(value)+'">');
  }
  html=html.replace('</head>',tags.join('')+'</head>');
  for(const parent of [root,dist])fs.writeFileSync(path.join(parent,name),html);
 }
 const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...urls].sort().map(url=>previous.get(url)||'<url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n';
 for(const parent of [root,dist])fs.writeFileSync(path.join(parent,'sitemap.xml'),xml);
}
