// Keep the native control and its booking logic. Preserve restored reservations.
const picker=document.getElementById('ltj-stand');
const select=document.getElementById('forestPackage');
const items=Array.from(picker.querySelectorAll('[data-pass]'));
const notes=select?null:document.getElementById('notes');
let last='';
function sync(){
  const value=select?select.value:last;
  for(const b of items)b.setAttribute('aria-pressed',String(b.dataset.pass===value));
}
if(select||notes){
  if(select){
    select.parentElement.hidden=true;
    select.parentElement.style.display='none';
    select.addEventListener('change',sync);
    select.addEventListener('input',sync);
    window.addEventListener('pageshow',sync);
    document.addEventListener('reset',()=>setTimeout(sync,0));
  }
  for(const b of items)b.addEventListener('click',()=>{
    if(select){
      select.value=b.dataset.pass;
      for(const type of ['input','change'])select.dispatchEvent(new Event(type,{bubbles:true}));
    }else{
      const lines=notes.value.split('\n').filter(s=>!items.some(btn=>btn.dataset.note===s));
      last=last===b.dataset.pass?'':b.dataset.pass;
      if(last)lines.push(b.dataset.note);
      notes.value=lines.join('\n').replace(/^\n/,'');
      notes.dispatchEvent(new Event('input',{bubbles:true}));
    }
    sync();
  });
  sync();
}