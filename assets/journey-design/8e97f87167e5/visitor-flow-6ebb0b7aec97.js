// Enhance public pages only. Forms, contact gates and original links remain in the DOM.
(()=>{
 const lang=document.documentElement.lang.split('-')[0];
 const t=(ko,zh,en)=>({ko,zh,en})[lang]||ko;
 const one=(selector,parent=document)=>parent.querySelector(selector);
 const all=(selector,parent=document)=>[...parent.querySelectorAll(selector)];
 const main=one('main');
 if(!main)return;
 // Old bookmarks should still land on individual services in their own language.
 if(main.matches('.ed-home') && ['#services','#home-services-title'].includes(location.hash)){
   location.replace('services.html'+location.search+location.hash);
   return;
 }
 one('#review-step #review-heading br')?.replaceWith(lang==='zh'?'':' ');
 function fold(element,title){
   if(!element)return;
   const details=document.createElement('details'),summary=document.createElement('summary');
   details.className='lt-fold';
   summary.textContent=title;
   element.before(details);
   details.append(summary,element);
   return details;
 }
 // The trip configurator and its calls to action take priority over reusable instructions.
 for(const guide of all('.ltc-buy',main)){
   fold(guide,one('h2,h3',guide)?.textContent || t('자세히 보기','了解更多','Learn more'));
 }
 for(const license of all('.jd-quote-rail > .ltc-license,.jd-quote-rail > #quote > .ltc-license,main > .ltc-license,.service-panel > .ltc-license')){
   if(license.parentElement.matches('.service-panel'))license.parentElement.append(license);
   else main.append(license);
 }
 // Keep the business information before generic promotional material.
 const registration=one('.full-business-details');
 const next=one('.redesign-continue');
 if(registration && next)registration.after(next);
 const ticket=one('#service-ticket');
 if(ticket){
   const form=one('#reservation',ticket);
   const media=all(':scope > .service-media-strip,:scope > .mr-scenes',ticket);
   if(form && media.length)form.after(...media);
 }
 const series=one('.jd-catalog .series-catalog');
 if(series){
   fold(series,t('숙박 단독여행 요금 비교','多日包团价格对比','Compare private trip prices'));
 }
 // Older shared links point into the folded three-night itinerary.
 const recommended=one('#recommended-title',main);
 if(recommended?.closest('.wl-duration-guide')){
  const reveal=()=>{
   if(location.hash!=='#recommended-title')return;
   recommended.closest('.wl-duration-guide').open=true;
   recommended.scrollIntoView({block:'start'});
  };
  window.addEventListener('hashchange',reveal);
  reveal();
 }
 const stage=one('.prep-stage-picker');
 const prep=one('.prep-hero');
 if(stage && prep){
   const heading=one('h1',prep);
   if(heading)heading.after(stage);
 }
 for(const day of all('main > :is(section.day,section.day-chapter)[id]')){
   // Keep the day heading, opening scene and meal / hotel line in reading order.
   const parts=[...day.children];
   if(!parts[0]?.matches('.day-head,.chapter-top') || !parts.at(-1)?.matches('.day-foot') || parts.length<5)continue;
   const story=document.createElement('div');
   parts[2].before(story);
   story.append(...parts.slice(2,-1));
   fold(story,t('사진으로 보는 하루 일정','展开当天的图文行程','See this day in photos'));
 }
 const hotels=one('main > .hotel-choices');
 if(hotels){
   const options=all(':scope > .hotel-option',hotels);
   if(options.length){
     const gallery=document.createElement('div');
     options[0].before(gallery);
     gallery.append(...options);
     fold(gallery,t('호텔별 객실과 욕실 사진','查看各酒店的客房和浴室','See rooms and bathrooms by hotel'));
   }
 }
 const lists=[];
 // Do not use the filters' hidden state for paging. Searches and direct links
 // must include all entries, even those beyond the initial group.
 function previewList(cards,selector,limit,filtering){
   const more=document.createElement('button');
   more.type='button';
   more.className='lt-more';
   cards.after(more);
   let expanded=false;
   function show(){
     const entries=all(selector,cards);
     const filtered=filtering() || entries.some(entry=>entry.hidden);
     const count=entries.length-limit;
     entries.forEach((entry,i)=>entry.toggleAttribute('data-lt-rest',!filtered && !expanded && i>=limit));
     more.hidden=filtered || count<=0;
     more.setAttribute('aria-expanded',String(expanded));
     more.textContent=expanded?t('접기','收起','Show less'):t(count+'개 더 보기','再看 '+count+' 项','Show '+count+' more');
   }
   more.addEventListener('click',()=>{
     expanded=!expanded;
     show();
     if(!expanded)more.scrollIntoView({block:'center'});
   });
   lists.push({cards,open(){expanded=true;show();}});
   // Only the local directories replace their cards. Other lists own their filters.
   if(cards.matches('.ind-grid,#food-grid')){
     new MutationObserver(show).observe(cards,{childList:true});
     for(const control of all('.ind-controls,.food-kind-nav,.food-toolbar')){
       for(const event of ['change','click','input'])control.addEventListener(event,()=>requestAnimationFrame(show));
     }
   }
   show();
   return show;
 }
 const reviews=one('#review-search');
 if(reviews){
   document.body.classList.add('lt-reviews');
   fold(one('main > .notes'),t('후기 출처와 집계 방법','来源和统计说明','Sources and counting method'));
   for(const cards of all('main .cards')){
     const show=previewList(cards,':scope > .review-entry',3,()=>Boolean(reviews.value.trim()));
     reviews.addEventListener('input',()=>requestAnimationFrame(show));
   }
 }
 const catalog=one('#catalog-search');
 if(catalog){
   for(const cards of all('#all-catalog :is(.store-grid,.jd-service-list)')){
     if(cards.closest('[data-route-group]'))continue;
     const show=previewList(cards,':scope > [data-product-card]',3,()=>Boolean(catalog.value.trim() || one('[data-category][aria-pressed=true]:not([data-category=all])')));
     catalog.addEventListener('input',()=>requestAnimationFrame(show));
     for(const filter of all('[data-category],.catalog-find button'))filter.addEventListener('click',()=>requestAnimationFrame(show));
     window.addEventListener('hashchange',show);
   }
 }
 for(const grid of all('.ind-grid,#food-grid',main)){
   const show=previewList(grid,':scope > article',6,()=>Boolean(one('#food-search')?.value.trim()));
   one('#food-search')?.addEventListener('input',show);
 }
 function reveal(){
   if(!location.hash)return;
   let id;
   try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
   const target=document.getElementById(id);
   if(!target)return;
   for(const list of lists)if(list.cards!==target && list.cards.contains(target))list.open();
   if(target.matches('.day,.day-chapter,.hotel-choices')){
     const detail=one(':scope > .lt-fold',target);
     if(detail)detail.open=true;
   }
   for(let el=target.parentElement;el;el=el.parentElement)if(el.matches('details.lt-fold,details.lt-route-inspiration'))el.open=true;
 }
 // Video recommendations are injected by the older service scripts.
 function groupVideos(){
   for(const video of all('.ltc-video-help',main)){
     if(!video.closest('.lt-fold'))fold(video,one('h2,h3',video)?.textContent || t('여행 영상','旅行视频','Travel videos'));
   }
   reveal();
 }
 if(document.readyState==='complete')groupVideos();
 else window.addEventListener('load',groupVideos,{once:true});
 window.addEventListener('hashchange',reveal);
 reveal();
})();

// Only the active slide receives image URLs. No timer and no link to quote state.
(()=>{
 const gallery=document.querySelector('dialog.lt-album');
 const open=document.querySelector('[data-open-scenes]');
 if(!gallery?.showModal || !open)return;
 const slides=JSON.parse(gallery.querySelector('[data-scenes]').textContent);
 const tall=item=>item.portrait??(item.width<1000);
 if(matchMedia('(orientation: portrait)').matches)slides.sort((a,b)=>Number(tall(b))-Number(tall(a)));
 const frame=gallery.querySelector('img'), error=gallery.querySelector('.lt-album-stage span');
 let current=0, touch=null;
 function move(delta){
  current=(current+delta+slides.length)%slides.length;
  const {name,width,caption}=slides[current];
  const path='/assets/landscapes/'+name;
  error.hidden=true;
  frame.hidden=false;
  frame.alt=caption;
  frame.sizes=tall(slides[current])?'min(100vw, 62vh)':'min(100vw, 1400px)';
  frame.srcset=slides[current].srcset || path+'-720.webp 720w, '+path+'-'+width+'.webp '+width+'w';
  frame.src=slides[current].src || path+'-720.webp';
  gallery.querySelector('strong').textContent=caption;
  gallery.querySelector('small').textContent=(current+1)+' / '+slides.length;
 }
 frame.addEventListener('error',()=>{frame.hidden=true;error.hidden=false;});
 open.hidden=false;
 open.addEventListener('click',()=>{move(0);gallery.showModal();});
 gallery.querySelector('[data-scenes-next]').addEventListener('click',()=>move(1));
 gallery.querySelector('[data-scenes-prev]').addEventListener('click',()=>move(-1));
 gallery.querySelector('[data-scenes-close]').addEventListener('click',()=>gallery.close());
 gallery.addEventListener('click',e=>{if(e.target===gallery)gallery.close();});
 gallery.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();
   move(e.key==='ArrowRight'?1:-1);
  }
 });
 frame.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null;},{passive:true});
 frame.addEventListener('touchcancel',()=>{touch=null;});
 frame.addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY;
  touch=null;
  if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.4)move(dx<0?1:-1);
 },{passive:true});
})();

(()=>{
 const cinema=document.querySelector('dialog.lt-cinema');
 const open=document.querySelector('[data-open-film]');
 if(!cinema?.showModal || !open)return;
 const film=cinema.querySelector('video');
 open.hidden=false;
 open.addEventListener('click',()=>{
  cinema.showModal();
  const requested=matchMedia('(orientation: portrait)').matches ? film.dataset.portrait : film.dataset.source;
  if(film.getAttribute('src')!==requested||film.error){
   cinema.querySelector('p').hidden=true;
   film.src=requested;
  }
  film.play().catch(()=>{}); // Native controls remain available in low-power mode.
 });
 film.addEventListener('error',()=>{cinema.querySelector('p').hidden=false;});
 cinema.querySelector('[data-scenes-close]').addEventListener('click',()=>cinema.close());
 cinema.addEventListener('click',e=>{if(e.target===cinema)cinema.close();});
 cinema.addEventListener('close',()=>film.pause());
})();
