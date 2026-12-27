import {finishTickets} from './ticket-store.mjs';
import {sceneFor} from './scenery.mjs';

// Attach styles at build time, never re-parent controls or defer layout until hydration.
export function finishPage(page,name,{sheet,motion,preview}){
  if(name==='admin.html'||/http-equiv=["']refresh|data-compatibility-redirect|data-lai-site=/i.test(page))return page;
  if(/^(?:(?:zh|en)\/)?(?:tickets|day-tours)\.html$/.test(name)&&page.includes('data-ltc-join-release')){
    page=finishTickets(page,name);
  }
  const shell=name.startsWith('app/');
  const demo=name==='app/preview/handbook/index.html';
  const sensitive=shell||/privacy|inquiry-status|care\/quote|legacy-flow|consultation/.test(name);
  // The offline handbook intentionally disallows external styles and scripts.
  const link=demo?`<style>${preview}</style>`:`<link rel="stylesheet" href="${sheet}">`;
  const type=shell?'app':name.startsWith('care/')?'care':page.includes('data-lotu-app=')?'travel':'utility';
  let html=page.replace(/<html\b/i,`<html data-lai-site="${type}"`)
    .replace(/(<meta name="theme-color" content=")#[a-f0-9]+/i,'$1#f6f7f8');
  let art=html.includes('data-lai-scene=');
  if(!art&&!sensitive){
    // Keep booking choices and their total together. Use natural section breaks.
    const slots=[
      '<section class="jd-detail-end"', '<section id="service-care"', '<section class="pr-tier-section"',
      '<section class="care-shell care-simple-process"', '<section class="home-band-destinations"',
      '<section class="lt-field-strip"', '<section class="ltc-license" id="business-info"',
      '<footer class="calm-global-footer"', '<footer class="store-footer-new"', '<footer class="ltc-footer"',
      '<footer class="care-shell care-footer"', '</main>'
    ];
    const anchor=slots.find(text=>html.includes(text));
    if(anchor){
      html=html.replace(anchor,()=>sceneFor(name)+anchor);
      art=true;
    }
  }
  if(!html.includes('</head>'))throw Error('Missing document head in '+name);
  return html.replace('</head>',()=>link+(art?`<script type="module" src="${motion}"></script>`:'')+'</head>');
}
