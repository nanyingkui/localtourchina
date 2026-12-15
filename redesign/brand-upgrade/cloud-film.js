(() => {
 const stage=document.querySelector('[data-opening]');
 if(!stage)return;
 const video=stage.querySelector('video');
 const toggle=stage.querySelector('[data-film-toggle]');
 const text=stage.querySelector('[data-shot-titles]');
 const labels=text.dataset.shotTitles.split('|');
 const ring=stage.querySelector('[data-film-time]');
 const header=document.querySelector('.ltc-journey-header');
 const measure=()=>stage.style.setProperty('--nav-size',(header?.offsetHeight||76)+'px');
 measure();
 if(header && window.ResizeObserver)new ResizeObserver(measure).observe(header);
 if(!video.canPlayType('video/mp4'))return;
 const portrait=matchMedia('(max-aspect-ratio: 4/5)');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const dataSaver=()=>navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType||'');
 let enabled=!reduce.matches&&!dataSaver();
 let onScreen=stage.getBoundingClientRect().bottom>0;
 let pending=false;
 const ui=playing=>{
  toggle.setAttribute('aria-label',playing?toggle.dataset.pause:toggle.dataset.play);
  toggle.toggleAttribute('data-playing',playing);
 };
 const time=()=>{
  const t=video.currentTime;
  const label=labels[t>=18.3?0:[2.4,7.2,10.32,12.56,15.6].filter(at=>t>=at).length];
  if(text.textContent!==label)text.textContent=label;
  ring.setAttribute('stroke-dashoffset',String(1-(t/(video.duration||18.6))));
 };
 video.muted=true;
 video.defaultMuted=true;
 toggle.hidden=false;
 video.addEventListener('timeupdate',time);
 video.addEventListener('playing',()=>{stage.setAttribute('data-started','');ui(true)});
 video.addEventListener('pause',()=>ui(false));
 video.addEventListener('error',()=>{
  stage.removeAttribute('data-started');
  text.textContent=labels[0];
  toggle.hidden=true;
  enabled=false;
 });
 function sync(){
  if(!enabled||document.hidden||!onScreen||document.querySelector(".lt-film-room[open]")){
   video.pause();
   return;
  }
  const src=portrait.matches?video.dataset.tall:video.dataset.wide;
  if(video.getAttribute('src')!==src){
   stage.removeAttribute('data-started');
   video.src=src;
  }
  if(!video.paused||pending)return;
  pending=true;
  video.play().catch(error=>{
   if(error.name==='NotAllowedError')enabled=false;
   ui(false);
  }).finally(()=>{pending=false});
 }
 toggle.addEventListener('click',()=>{
  enabled=video.paused;
  onScreen=true;
  sync();
 });
 document.addEventListener('visibilitychange',sync);
 document.querySelector('.lt-film-room')?.addEventListener('close',sync);
 window.addEventListener('pagehide',()=>video.pause());
 window.addEventListener('pageshow',sync);
 portrait.addEventListener('change',sync);
 reduce.addEventListener('change',()=>{enabled=!reduce.matches&&!dataSaver();sync()});
 if(window.IntersectionObserver){
  new IntersectionObserver(([entry])=>{
   onScreen=entry.isIntersecting&&entry.intersectionRatio>=.05;
   sync();
  },{threshold:.05}).observe(stage);
 }
 sync();
})();
