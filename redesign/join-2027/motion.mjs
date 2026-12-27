// The document owns the scroll. SVGs alone move in their own coordinate systems.
export function depth(top,height,viewport){
  return Math.max(-1,Math.min(1,1-2*(top+height)/(viewport+height)));
}
export function animateScenes(doc,win){
  const scenes=new Map();
  for(const svg of doc.querySelectorAll('svg[data-lai-scene]')){
    const layers=Array.from(svg.querySelectorAll('[data-parallax]'),node=>{
      const [x,y]=node.dataset.parallax.split(' ').map(Number);
      return {node,x,y};
    });
    if(layers.length)scenes.set(svg,layers);
  }
  if(!scenes.size)return;
  const reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
  const visible=new Set();
  let frame=0,observer;
  function render(){
    frame=0;
    const bounds=Array.from(visible,svg=>[svg,svg.getBoundingClientRect()]);
    for(const [svg,{top,height}] of bounds){
      if(!height)continue;
      const t=depth(top,height,win.innerHeight);
      for(const {node,x,y} of scenes.get(svg)){
        node.setAttribute('transform',`translate(${(t*x).toFixed(2)} ${(t*y).toFixed(2)})`);
      }
    }
  }
  function queue(){
    if(!frame&&visible.size&&!reduced.matches)frame=win.requestAnimationFrame(render);
  }
  function update(){
    observer?.disconnect();
    visible.clear();
    win.removeEventListener('scroll',queue);
    win.removeEventListener('resize',queue);
    win.removeEventListener('pageshow',queue);
    if(frame)win.cancelAnimationFrame(frame);
    frame=0;
    if(reduced.matches){
      for(const layers of scenes.values())for(const {node} of layers)node.removeAttribute('transform');
      return;
    }
    if(win.IntersectionObserver){
      observer=new win.IntersectionObserver(entries=>{
        for(const {target,isIntersecting} of entries){
          if(isIntersecting)visible.add(target);else visible.delete(target);
        }
        queue();
      },{rootMargin:'72px 0px'});
      for(const svg of scenes.keys())observer.observe(svg);
    }else for(const svg of scenes.keys())visible.add(svg);
    win.addEventListener('scroll',queue,{passive:true});
    win.addEventListener('resize',queue);
    win.addEventListener('pageshow',queue);
    queue();
  }
  reduced.addEventListener?.('change',update);
  update();
}
if(typeof document!=='undefined')animateScenes(document,window);
