import {IMAGE_RESOLUTION_FAMILIES} from './image-resolution-data.mjs';
import {RESPONSIVE_MEDIA} from './media-responsive.mjs';

const families=[...IMAGE_RESOLUTION_FAMILIES,...Object.entries(RESPONSIVE_MEDIA).map(([id,image])=>({...image,aliases:['/assets/visual-stories/20261130-rich/'+id+'.jpg',image.src,...image.variants.map(v=>v.src)]}))];
const byPath=new Map();
for(const image of families)for(const url of [...(image.aliases||[]),image.src,...image.variants.map(v=>v.src)])byPath.set(url,image);
export const imageResolutionAssetPaths=[...new Set(families.flatMap(image=>[image.src,...image.variants.map(v=>v.src)]))];
const escape=value=>String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;');
const attr=(tag,name)=>tag.match(new RegExp('\\s'+name+'=["\']([^"\']*)["\']','i'))?.[1];
function setAttr(tag,name,value){const pattern=new RegExp('\\s'+name+'=["\'][^"\']*["\']','i');const replacement=' '+name+'="'+escape(value)+'"';return pattern.test(tag)?tag.replace(pattern,replacement):tag.replace(/\s*\/?>(?=$)/,replacement+'>');}
function lookup(src,page){if(!src||/^(?:data:|https?:|\/\/)/i.test(src))return null;try{return byPath.get(new URL(src,'https://localtourchina.com/'+page).pathname);}catch{return null;}}
function sizesFor(tag,before){
 // Large standalone covers are wider than the inherited legacy 50vw hint.
 if(/ltc-cover-frame[^<>]*>[\s\S]{0,260}$/.test(before)||/class=["'][^"']*\bind-cover\b/.test(tag))return '(max-width: 760px) calc(100vw - 32px), (max-width: 1248px) calc(100vw - 64px), 1184px';
 return attr(tag,'sizes')||'(max-width: 760px) calc(100vw - 40px), 50vw';
}

/** Use existing larger versions of the same reviewed photo, with true pixel descriptors. */
export function enhanceImageResolution(html,pageName='index.html'){
 const source=String(html);
 let result=source.replace(/<img\b[^>]*>/gi,(tag,offset)=>{
  const image=lookup(attr(tag,'src'),pageName);if(!image)return tag;
  let revised=setAttr(tag,'src',image.src);
  revised=setAttr(revised,'srcset',image.variants.map(v=>v.src+' '+v.width+'w').join(', '));
  revised=setAttr(revised,'sizes',sizesFor(tag,source.slice(Math.max(0,offset-300),offset)));
  revised=setAttr(revised,'width',image.width);revised=setAttr(revised,'height',image.height);
  return revised;
 });
 result=result.replace(/<source\b[^>]*>/gi,tag=>{
  const first=attr(tag,'srcset')?.split(',')[0]?.trim().split(/\s+/)[0];const image=lookup(first,pageName);if(!image)return tag;
  let revised=setAttr(tag,'srcset',image.variants.map(v=>v.src+' '+v.width+'w').join(', '));
  revised=setAttr(revised,'sizes',attr(tag,'sizes')||'(max-width: 760px) calc(100vw - 40px), 50vw');
  if(attr(tag,'type'))revised=setAttr(revised,'type',image.src.endsWith('.webp')?'image/webp':'image/jpeg');return revised;
 });
 return result;
}
