// A native horizontal scroller can latch onto the first few sideways pixels
// of an upward swipe. On touch screens, give the page the entire vertical
// gesture and move only the strip when the direction is clearly horizontal.
(() => {
 const selector='.pr-home-duration-grid,.lt-rail,.media-rail,.gallery-track,.ltc-tour-track';
 const coarse=matchMedia('(pointer:coarse)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const passive={passive:true};
 let swipe=null;
 const point=(list,id)=>Array.from(list).find(t=>t.identifier===id);
 function settle(s,left){
  s.rail.scrollTo({left,behavior:reduced.matches?'instant':'smooth'});
 }
 function cancel(){
  if(swipe?.dragging)settle(swipe,swipe.start);
  swipe=null;
 }
 function start(event){
  cancel();
  if(!coarse.matches || event.touches.length!==1 || window.visualViewport?.scale>1)return;
  const rail=event.target.closest(selector);
  if(!rail || rail.children.length<2 || rail.scrollWidth<=rail.clientWidth+1)return;
  const {identifier,clientX,clientY}=event.touches[0];
  swipe={rail,id:identifier,x:clientX,y:clientY,start:rail.scrollLeft,dragging:false};
 }
 function move(event){
  if(!swipe)return;
  const t=point(event.touches,swipe.id);
  if(!t || event.touches.length!==1)return cancel();
  const dx=t.clientX-swipe.x,dy=t.clientY-swipe.y;
  if(!swipe.dragging && Math.max(Math.abs(dx),Math.abs(dy))<10)return;
  if(Math.abs(dx)<=Math.abs(dy)*1.5)return cancel();
  swipe.dragging=true;
  swipe.rail.scrollLeft=swipe.start-dx;
 }
 function end(event){
  const s=swipe;
  if(!s)return;
  const t=point(event.changedTouches,s.id);
  if(!t || event.touches.length)return cancel();
  const dx=t.clientX-s.x,dy=t.clientY-s.y;
  if(Math.abs(dx)<36 || Math.abs(dx)<=Math.abs(dy)*1.5)return cancel();
  swipe=null;
  const {rail}=s;
  const max=rail.scrollWidth-rail.clientWidth;
  const first=rail.children[0].offsetLeft;
  const stops=[...rail.children].map(el=>Math.min(max,el.offsetLeft-first));
  const target=dx<0 ? stops.find(left=>left>s.start+2) : stops.reverse().find(left=>left<s.start-2);
  settle(s,target??s.start);
 }
 // The notebook adds some galleries after this script runs. Delegate to
 // their common document, leaving taps, scroll, zoom and dialogs untouched.
 document.addEventListener('touchstart',start,passive);
 document.addEventListener('touchmove',move,passive);
 document.addEventListener('touchend',end,passive);
 document.addEventListener('touchcancel',cancel,passive);
 document.documentElement.setAttribute('data-touch-rails','');
})();
