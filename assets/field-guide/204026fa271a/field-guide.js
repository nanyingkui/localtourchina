// Link destinations still work as ordinary image links when JavaScript is unavailable.
(() => {
 const root = document.querySelector('[data-field]');
 if(!root) return;
 const one = sel=>root.querySelector(sel);
 const all = sel=>[...root.querySelectorAll(sel)];
 const shots=all('[data-shot]');
 const filters=all('[data-topic]');
 const chapters=all('[data-chapter]');
 let visible=shots;
 if(filters.length){
  const count=one('[data-field-count]');
  const unit=count.textContent.replace(/^\d+/,'');
  function filter(){
   const key=filters.find(a=>a.hash===location.hash)?.dataset.topic || 'all';
   for(const a of filters){
    if(a.dataset.topic===key)a.setAttribute('aria-current','true');
    else a.removeAttribute('aria-current');
   }
   for(const c of chapters)c.hidden=key!=='all' && c.dataset.chapter!==key;
   visible=shots.filter(a=>!a.closest('[hidden]'));
   count.textContent=visible.length+unit;
   for(const a of document.querySelectorAll('[data-journey-language]')){
    const url=new URL(a.href);
    url.hash=key==='all'?'':key;
    a.href=url.pathname+url.search+url.hash;
   }
  }
  for(const a of filters)a.addEventListener('click',e=>{
   if(e.button || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)return;
   e.preventDefault();
   if(a.hash!==location.hash)history.pushState(null,'',a.hash);
   filter();
   if(root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start'});
  });
  filter();
  window.addEventListener('hashchange',filter);
  window.addEventListener('pageshow',filter);
 }
 const rail=one('.lt-rail');
 if(rail){
  const prev=one('[data-rail-prev]'),next=one('[data-rail-next]');
  const refresh=()=>{
   const max=rail.scrollWidth-rail.clientWidth;
   prev.hidden=next.hidden=max<2;
   prev.disabled=rail.scrollLeft<2;
   next.disabled=rail.scrollLeft>=max-2;
  };
  const advance=n=>rail.scrollBy({left:n*(shots[1].offsetLeft-shots[0].offsetLeft),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  prev.addEventListener('click',()=>advance(-1));
  next.addEventListener('click',()=>advance(1));
  rail.addEventListener('scroll',refresh,{passive:true});
  if(window.ResizeObserver)new ResizeObserver(refresh).observe(rail);
  else window.addEventListener('resize',refresh);
  refresh();
 }
 const dialog=one('.lt-shot-viewer');
 if(!dialog?.showModal)return;
 const image=one('.lt-shot-stage img'),error=one('.lt-shot-stage p');
 const label=one('.lt-shot-controls strong'),counter=one('.lt-shot-controls small');
 let index=0,touch=null;
 function show(i){
  index=(i+visible.length)%visible.length;
  const shot=visible[index],preview=shot.querySelector('img');
  const portrait=Number(preview.getAttribute('height'))>Number(preview.getAttribute('width'));
  error.hidden=true;
  image.hidden=false;
  image.alt=label.textContent=preview.alt;
  counter.textContent=(index+1)+' / '+visible.length;
  image.sizes=portrait?'min(100vw, 65vh)':'min(100vw, 1536px)';
  image.srcset=preview.srcset;
  image.src=shot.href;
 }
 image.addEventListener('error',()=>{image.hidden=true;error.hidden=false});
 for(const shot of shots)shot.addEventListener('click',e=>{
  if(e.button || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)return;
  e.preventDefault();
  show(visible.indexOf(shot));
  dialog.showModal();
 });
 one('[data-shot-close]').addEventListener('click',()=>dialog.close());
 one('[data-shot-prev]').addEventListener('click',()=>show(index-1));
 one('[data-shot-next]').addEventListener('click',()=>show(index+1));
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('keydown',e=>{
  if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
  e.preventDefault();
  show(index+(e.key==='ArrowRight'?1:-1));
 });
 dialog.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
 dialog.addEventListener('touchcancel',()=>{touch=null});
 dialog.addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  touch=null;
  if(Math.abs(dx)>46 && Math.abs(dx)>Math.abs(dy)*1.4)show(index+(dx<0?1:-1));
 },{passive:true});
})();
