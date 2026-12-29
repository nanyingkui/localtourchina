// Only index real public landing pages. Retain curated text when present.
import fs from 'node:fs';
import path from 'node:path';
import {normalizeTravelHeadings} from './travel-headings.mjs';
import {travelSnippets} from './travel-snippets.mjs';

const origin='https://localtourchina.com';
// Google indexes the Korean home at the site root. Translated landing pages
// retain their published file URLs, including zh/index.html and en/index.html.
export const publicPageUrl = name => origin + '/' + (name === 'index.html' ? '' : name);
const escape=s=>s.replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

// The legacy service and reference templates share filenames. Products supply
// their own translated paths (day-forest.html vs tours/forest.html, etc.).
export function serviceAlternates(file) {
 const page=file==='index.html'?'':file;
 const locales=['food-map.html','flights.html'].includes(file)?['ko','zh-CN']:['ko','zh-CN','en'];
 return locales.map(lang=>{
  const prefix=lang==='ko'?'':lang.split('-')[0]+'/';
  return `<link rel="alternate" hreflang="${lang}" href="${origin}/${prefix}${page}">`;
 }).join('\n');
}

// Compatibility copies inherit the original document head. Keep their
// redirect scripts and form handlers, without claiming a translated page.
export function aliasMetadata(name,html) {
 if(html.includes('data-compatibility-redirect'))return html;
 const page=name.replace(/^(zh|en)\//,'');
 const redirect=/^(?:booking|multi-booking|sanya-catalog)\.html$/.test(page)
   && /location\.replace\(["'][^"']*products\.html/i.test(html);
 if(!redirect && !/^(?:legacy-flow|configure)\.html$/.test(page))return html;
 return html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i,head=>{
  head=head.replace(/<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang=)[^>]*>/gi,'');
  if(!redirect)return head;
  const target=origin+'/'+name.replace(/[^/]+$/,'products.html');
  return head.replace(/<link rel="canonical" href="[^"]+">/,`<link rel="canonical" href="${target}">`);
 });
}

// Only adjust search alternates on indexable pages. The Korean URL comes
// from the translated route map, since product slugs differ by language.
// Keep the visible switcher, canonical and all localized destinations intact.
export function searchLanguages(html) {
 return html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => {
  const ko=head.match(/<link rel="alternate" hreflang="ko" href="([^"]+)"/)?.[1];
  if(!ko?.startsWith(origin+'/') || !head.includes('hreflang="zh'))return head;
  const localized=head.replace(/(<link rel="alternate" hreflang=")zh(?:-CN)?"/g, '$1zh-Hans"');
  if(localized.includes('hreflang="x-default"'))return localized;
  return localized.replace('</head>', '<link rel="alternate" hreflang="x-default" href="'+ko+'"></head>');
 });
}

export function travelMetadata(root,dist){
 const files=JSON.parse(fs.readFileSync(path.join(root,'public-release-manifest.json'),'utf8'));
 const original=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
 const previous=new Map([...original.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g)].map(m=>[m[1],m[0]]));
 const urls=new Set();
 for(const name of files){
  if(!name.endsWith('.html')||/^(?:app|admin|care|assets|travel-planner)\//.test(name))continue;
  const page=name.replace(/^(zh|en)\//,'');
  if(/^(?:404|admin|privacy|inquiry-status)\.html$/.test(page))continue;
  const file=path.join(root,name);
  const source=fs.readFileSync(file,'utf8');
  // Contact links add a channel or open the same document in a dialog.
  // Keep the consent flow intact and out of the landing-page sitemap, even
  // when a later build reads back a previously generated safety document.
  if(page==='travel-safety.html'){
   const clean=travelSnippets(name,source).replace(/<head\b[^>]*>[\s\S]*?<\/head>/i,head=>head
    .replace(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/gi,'')
    .replace(/<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang=)[^>]*>\n?/gi,'')
    .replace('</head>',`<link rel="canonical" href="${origin}/${name}">${serviceAlternates(page)}</head>`));
   const localized=searchLanguages(clean);
   for(const parent of [root,dist])fs.writeFileSync(path.join(parent,name),localized);
   continue;
  }
  let html=travelSnippets(name,normalizeTravelHeadings(name,aliasMetadata(name,source)));
  if(html!==source)for(const parent of [root,dist])fs.writeFileSync(path.join(parent,name),html);
  if(/^(?:legacy-flow|configure|consultation|service-consultation)\.html$/.test(page))continue;
  const url=publicPageUrl(name);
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
  if(['travel-library.html','flights.html'].includes(page) && !/<link\b[^>]*\bhreflang=/i.test(html)){
   tags.push(serviceAlternates(page));
  }
  if(desc&&!html.includes('name="description"'))tags.push('<meta name="description" content="'+escape(desc)+'">');
  for(const [key,value] of Object.entries({title,description:desc,url,image:origin+'/assets/hero-jpg-1440.webp'})){
   if(value && !html.includes('property="og:'+key+'"'))tags.push('<meta property="og:'+key+'" content="'+escape(value)+'">');
  }
  html=searchLanguages(html.replace('</head>',tags.join('')+'</head>'));
  for(const parent of [root,dist])fs.writeFileSync(path.join(parent,name),html);
 }
 const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...urls].sort().map(url=>previous.get(url)||'<url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n';
 for(const parent of [root,dist])fs.writeFileSync(path.join(parent,'sitemap.xml'),xml);
}
