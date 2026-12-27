// The view follows the current page only. No guest details or choices are persisted here.
for(const button of document.querySelectorAll('.lai-view')){
  const cards=button.closest('.lu-entry,#ltj-app')?.querySelector('.lu-cards');
  if(!cards)continue;
  button.hidden=false;
  button.addEventListener('click',()=>{
    const grid=cards.classList.toggle('lai-compact');
    button.setAttribute('aria-pressed',String(grid));
    button.setAttribute('aria-label',grid?button.dataset.listLabel:button.dataset.gridLabel);
  });
}
const search=document.querySelector('.lai-search');
if(search){
  const services=document.querySelector('#services');
  const tours=document.querySelector('.lu-entry');
  const items=Array.from(document.querySelectorAll('#services .calm-service-option,.lu-entry .lu-card,.lu-entry .lai-suggestion'));
  const normalize=text=>text.toLowerCase().normalize('NFKC').replace(/\s+/g,'');
  const filter=()=>{
    const needle=normalize(search.querySelector('input').value);
    for(const item of items)item.hidden=!normalize(item.textContent+' '+(item.dataset.searchTerms||'')).includes(needle);
    services.hidden=!services.querySelector('.calm-service-option:not([hidden])');
    if(tours)tours.hidden=!tours.querySelector('.lu-card:not([hidden]),.lai-suggestion:not([hidden])');
    search.querySelector('[role=status]').hidden=items.some(x=>!x.hidden);
  };
  if(services&&items.length){
    search.hidden=false;
    search.querySelector('input').addEventListener('input',filter);
    filter();
  }
}
// Give each existing quotation or booking action the whole safe area when visible.
const dock=document.querySelector('.lai-dock');
if(dock){
  const join=document.querySelector('#ltj-app'),form=document.querySelector('#ltj-form');
  const actions=Array.from(document.querySelectorAll('[data-home-handoff],.sticky-action,.service-bottom,.service-footer,.ms-drawer'));
  const sync=()=>{
    dock.hidden=!!(join&&form&&!join.hidden&&!form.hidden)||actions.some(el=>{
      if(el.hidden)return false;
      const css=getComputedStyle(el);
      return ['sticky','fixed'].includes(css.position)&&css.visibility!=='hidden'&&el.getClientRects().length>0;
    });
  };
  const observer=new MutationObserver(sync);
  for(const el of [join,form,...actions].filter(Boolean))observer.observe(el,{attributes:true,attributeFilter:['hidden','class','style']});
  window.addEventListener('resize',sync,{passive:true});
  window.addEventListener('pageshow',sync);
  sync();
}
