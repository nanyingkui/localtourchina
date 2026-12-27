// Progressive presentation of the existing price matrix. No second price or itinerary state.
function mount(){
 const fares=document.querySelector('[data-fare-picker]');
 const ui=fares?.querySelector('.lp-picker');
 const table=fares?.querySelector('table');
 const size=document.querySelector('[data-party-size]');
 const range=document.querySelector('[data-product-range]');
 const home=document.querySelector('[data-home-planner]');
 if(!ui||!ui.hidden||!table||!size||fares.hidden||(!range&&!home)||!table.querySelector('[data-fare-tier][aria-pressed=true]'))return;
 const lang=document.documentElement.lang.split('-')[0];
 const pick=size.cloneNode(true);
 pick.removeAttribute('data-party-size');
 pick.removeAttribute('id');
 ui.querySelector('label').append(pick);
 pick.addEventListener('change',()=>{
  size.value=pick.value;
  size.dispatchEvent(new Event('change',{bubbles:true}));
 });
 const levels=[...ui.querySelectorAll('[data-lp-level]')];
 const routes=[...ui.querySelectorAll('[data-lp-night]')];
 const levelName=tier=>table.querySelector(`[data-series="${tier}"]`).textContent.trim();
 for(const level of levels){
  const header=table.querySelector(`[data-series="${level.dataset.lpLevel}"]`);
  level.querySelector('b span').textContent=header.textContent;
  level.querySelector('.lp-benefit').textContent=header.parentElement.querySelector('small')?.textContent||'';
 }
 const price=(n,tier)=>{
  const button=table.querySelector(`[data-fare-nights="${n}"][data-fare-tier="${tier}"]`);
  if(!button||button.textContent===levelName(tier))return {ko:'별도 견적',zh:'单独询价',en:'Get quote'}[lang];
  return (lang==='en'?'₩':'')+button.textContent;
 };
 function render(){
  const chosen=table.querySelector('[data-fare-tier][aria-pressed=true]');
  if(!chosen)return;
  const {fareNights:nights,fareTier:tier}=chosen.dataset;
  pick.value=size.value;
  // Keep links out of the home planner in sync with its current selection.
  if(home){
   const link=new URL(home.querySelector('[data-home-planner-detail]').href);
   link.hash='pr-days-title';
   ui.querySelector('.lp-preview').href=link.pathname+link.search+link.hash;
   for(const anchor of document.querySelectorAll('.ltc-nav-primary,.lai-dock a')){
    const url=new URL(anchor.href);
    if(!url.pathname.endsWith('/trips.html'))continue;
    url.searchParams.set('duration',nights);
    url.searchParams.set('tier',tier);
    url.searchParams.set('partySize',size.value);
    anchor.href=url.pathname+url.search;
   }
  }
  ui.querySelector('[data-lp-current]').textContent=levelName(tier);
  ui.querySelector('.lp-highlight').hidden=tier!=='premium';
  for(const route of routes){
   const n=route.dataset.lpNight;
   route.setAttribute('aria-pressed',String(n===nights));
   route.querySelector('strong').textContent=price(n,tier);
   if(n===nights)ui.querySelector('[data-lp-duration]').textContent=route.querySelector('b').textContent;
  }
  for(const level of levels){
   const kind=level.dataset.lpLevel;
   level.setAttribute('aria-pressed',String(kind===tier));
   level.querySelector('strong').textContent=price(nights,kind);
  }
 }
 ui.addEventListener('click',event=>{
  const button=event.target.closest('[data-lp-night],[data-lp-level]');
  if(!button||button.getAttribute('aria-pressed')==='true')return;
  const {lpNight:n,lpLevel:tier}=button.dataset;
  // Use the original controls so back/forward, shared URLs and enquiries all follow the same choice.
  const control=range
   ?range.querySelector(n?`[data-plan-duration="${n}"]`:`[data-plan-tier="${tier}"]`)
   :home.querySelector(`[data-home-planner-${n?'nights':'tier'}][value="${n||tier}"]`);
  control?.click();
 });
 render();
 new MutationObserver(render).observe(table,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']});
 const comparison=ui.querySelector('.lp-compare');
 // Keep the group price and the itinerary action together before secondary options.
 const total=fares.querySelector('.lt-result');
 if(total)comparison.before(total);
 comparison.append(table,fares.querySelector('.lt-fare-guidance'));
 // Keep single-day alternatives available without displacing the selected package for two guests.
 const duo=fares.querySelector('[data-duo]');
 if(duo){
  const alternatives=document.createElement('details');
  const summary=document.createElement('summary');
  summary.textContent={ko:'두 분만 가는 1~3일 투어도 보기',zh:'也看看两人短线独立团',en:'Compare private day tours for two'}[lang];
  alternatives.className='lp-compare';
  alternatives.append(summary,duo);
  fares.append(alternatives);
  const toggle=()=>{alternatives.hidden=duo.hidden;};
  new MutationObserver(toggle).observe(duo,{attributes:true,attributeFilter:['hidden']});
  toggle();
 }
 const scope=fares.querySelector('.lt-price-scope');
 if(scope)scope.before(ui.querySelector('.lp-extra'));
 if(range){
  const jump=range.querySelector('.pr-jump');
  if(jump){
   const days=jump.cloneNode(true);
   days.className='lp-days';
   days.href='#pr-days-title';
   days.textContent={ko:'하루씩 일정 보기',zh:'查看每日行程',en:'See daily itinerary'}[lang]+' →';
   comparison.before(days);
  }
 }
 ui.hidden=false;
 fares.classList.add('lp-ready');
}
if(document.readyState==='complete')mount();
else{
 // The quote engine activates on DOMContentLoaded. Do not wait for the photo galleries.
 document.addEventListener('DOMContentLoaded',mount,{once:true});
 window.addEventListener('load',mount,{once:true});
}
