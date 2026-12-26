import {loadCatalog} from './runtime-api.mjs';
try{const records=await loadCatalog(),lang=document.documentElement.lang.startsWith('zh')?'zh':document.documentElement.lang==='en'?'en':'ko';
for(const card of document.querySelectorAll('[data-product-card]')){const r=records[card.dataset.productCard];if(!r){card.remove();continue;}const title=card.querySelector('h3 a');if(title)title.textContent=r.locales[lang].title;}
for(const a of document.querySelectorAll('a[href]')){
 // Language links point to product URLs too. Keep their self-names visible
 // when the catalogue finishes loading in the current page's language.
 if(a.closest('.store-languages, [data-journey-language], [hreflang]'))continue;
 if(!a.closest('[data-store-header]')||a.querySelector('img,svg'))continue;
 const url=new URL(a.href,location.href);
 if(url.origin!==location.origin)continue;
 const r=Object.values(records).find(r=>Object.values(r.paths).includes(url.pathname));
 if(r)a.textContent=r.locales[lang].title;
}
const source=document.getElementById('catalog-current');if(source){const previous=JSON.parse(source.textContent),r=records[previous.id];if(!r){document.querySelectorAll('[data-choice]').forEach(b=>{if(b.dataset.productId===previous.id)b.disabled=true;});const main=document.querySelector('main');main?.replaceChildren(Object.assign(document.createElement('p'),{textContent:lang==='zh'?'此产品暂不开放预订，请返回产品列表选择其他服务。':lang==='ko'?'현재 예약할 수 없는 상품입니다. 다른 상품을 선택해 주세요.':'This product is currently unavailable. Please choose another product.'}));}else if(r.revision!==previous.revision){source.textContent=JSON.stringify(r);const title=document.querySelector('h1');if(title)title.textContent=r.locales[lang].title;if(r.locales[lang].sections!==previous.locales[lang].sections){const content=document.querySelector('[data-record-id]');if(content){content.innerHTML=r.locales[lang].sections;const sections=[...content.querySelectorAll(':scope > section')];sections.forEach((s,i)=>{s.classList.add('jd-information');s.id=i===0?'itinerary':i===1?'included':'conditions';});}}}}
}catch{ /* Public quote requests fail closed if the service is unavailable. */ }
