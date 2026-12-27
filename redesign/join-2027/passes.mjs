// The original selects remain the source of truth for quotes, edits and saved items.
const $=(q,root=document)=>root.querySelector(q);
const all=(q,root=document)=>Array.from(root.querySelectorAll(q));
const notify=el=>{
  for(const type of ['input','change'])el.dispatchEvent(new Event(type,{bubbles:true}));
};
function bind(picker,select){
  if(!picker)return;
  const items=all('[data-pass]',picker),notes=select?null:$('#notes');
  if(!select&&!notes)return;
  const sync=()=>{
    for(const b of items){
      const chosen=select?b.dataset.pass===select.value:notes.value.split('\n').includes(b.dataset.note);
      b.setAttribute('aria-pressed',String(chosen));
    }
  };
  if(select){
    select.parentElement.hidden=true;
    select.parentElement.style.display='none';
  }
  for(const b of items)b.addEventListener('click',()=>{
    if(select){
      select.value=b.dataset.pass;
      notify(select);
    }else{
      const lines=notes.value.split('\n').filter(s=>!items.some(btn=>btn.dataset.note===s));
      if(b.getAttribute('aria-pressed')!=='true')lines.push(b.dataset.note);
      notes.value=lines.join('\n').replace(/^\n/,'');
      notify(notes);
    }
    sync();
  });
  for(const type of ['change','input'])(select||notes).addEventListener(type,sync);
  window.addEventListener('pageshow',sync);
  document.addEventListener('reset',()=>setTimeout(sync,0));
  sync();
}
bind($('#ltj-stand'),$('#forestPackage'));
bind($('#ltj-mountain'),$('#tianmenPackage'));

// Both endpoints include day one. Date-only values use UTC to avoid timezone shifts.
function windowFor(start,second,caption,label){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(start.value)){
    second.removeAttribute('min');second.removeAttribute('max');caption.textContent='';return;
  }
  const offset=n=>new Date(Date.parse(start.value)+n*86400000).toISOString().slice(0,10);
  second.min=offset(1);second.max=offset(3);
  caption.textContent=label+' · '+start.value+' – '+second.max;
}
function showSouthRide(key){
  for(const hint of all('[data-south-ride]')){
    hint.textContent=key==='all'?hint.dataset.included:key?hint.dataset.extra:'';
  }
}
const again=$('#tc-return');
const english=$('#tc-en-entries');
if(english){
  const first=$('#tc-en-first'),second=$('#tc-en-second');
  const updateEntry=()=>{
    const active=$('#ltj-stand [aria-pressed=true]');
    english.hidden=!active;
    showSouthRide(active?.dataset.pass);
    $('[data-entry=second]',english).hidden=!again.checked;
    windowFor(first,second,$('[data-window]',english),'Pass validity');
    const bad=again.checked&&first.value&&second.value&&!second.validity.valid;
    $('[data-park-error]',english).textContent=bad?'Select one of the three days after the first visit.':'';
    const records=[];
    for(const box of all('[data-entry]',english)){
      const gate=$('[data-gate]:checked',box),route=$('[data-park-route]',box);
      route.disabled=route.parentElement.hidden=gate?.value!=='east';
      if(route.disabled)route.value='';
      if(box.hidden)continue;
      const values=[$('input[type=date]',box).value||'—',$('[data-park-time]',box).value||'—',gate?.closest('label').querySelector('b').textContent||'—'];
      if(!route.disabled)values.push(route.value||'—');
      records.push(box.dataset.entry==='first'?'First visit · '+values.join(' · '):'Second visit · '+values.join(' · ')+' · same pass');
    }
    english.dataset.booking=active?records.join('\n'):'';
  };
  again.addEventListener('input',()=>{
    if(!again.checked)for(const field of all('[data-entry=second] input,[data-entry=second] select',english)){
      if(field.type==='radio')field.checked=false;
      else field.value='';
    }
  });
  const refresh=()=>{
    updateEntry();
    $('#notes').dispatchEvent(new Event('input',{bubbles:true}));
  };
  $('#ltj-stand').addEventListener('click',refresh);
  english.addEventListener('input',refresh);
  english.addEventListener('change',refresh);
  $('#notes').addEventListener('input',updateEntry);
  window.addEventListener('pageshow',refresh);
  refresh();
}
const next=$('#tc-next');
if(next){
  const ui=JSON.parse(next.dataset.ui);
  const configs=all('#reservation .config[id^="config-"]');
  const jump=field=>{
    if(!field)return;
    const target=field.closest('.age-grid,.field,.choice,.fp-fields')||field;
    if(!field.matches('input[type=date],input[type=number],textarea'))field.focus({preventScroll:true});
    target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'center'});
  };
  const action=el=>{
    if(el.closest('#attractions'))return ui.pickPlace;
    if(el.classList.contains('age-count'))return ui.agesNeeded;
    if(el.matches('.date,.time')){
      const title=el.closest('[data-visit]').dataset.visit==='2'?ui.secondEntry:ui.firstEntry;
      return title+' · '+(el.type==='date'?ui.entryDay:ui.entrySlot);
    }
    const task=el.name.includes('gate')?ui.needGate:el.name.includes('route')?ui.needPath:ui.ticket;
    return el.name.endsWith('-2')?ui.revisit+' · '+task:task;
  };
  const controls=configs.map(root=>{
    const status=document.createElement('button');
    status.type='button';status.className='tc-task';status.hidden=true;
    const shortcuts=document.createElement('div');
    shortcuts.className='tc-shortcuts';
    const jumpButton=(label,selector)=>{
      const button=document.createElement('button');
      button.type='button';
      button.onclick=()=>{
        const target=$(selector,root);
        target?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'center'});
        target?.focus({preventScroll:true});
      };
      const caption=document.createElement('span');
      caption.textContent=label;
      const value=document.createElement('b');
      button.append(caption,value);shortcuts.append(button);return value;
    };
    const tier=jumpButton(ui.ticket,'[data-pass][aria-pressed=true],.package-card input:checked');
    const guests=jumpButton(ui.age,'.age-count:not(:disabled)');
    $('.config-title',root).after(shortcuts,status);
    const choice=$('#attractions input[value="'+root.id.slice(7)+'"]').closest('.choice');
    const price=$('.tc-from strong',choice);
    const basePrice=price.textContent;
    return {root,status,tier,guests,price,basePrice};
  });
  const repeat=$('[data-visit="2"]');
  const firstDate=$('#config-forest .date1'),returnDate=$('.date2',repeat);
  const syncRepeat=()=>{
    showSouthRide($('#forestPackage').value);
    if(returnDate.value||$('.time2',repeat).value||$('input:checked',repeat))again.checked=true;
    repeat.hidden=!again.checked;
    windowFor(firstDate,returnDate,$('[data-window]'),ui.windowLabel);
    for(const field of all('.forest-visit :is(.date,.time)')){
      field.required=!!$('#attractions input[value="forest"]:checked')&&!field.closest('[data-visit]').hidden;
    }
  };
  again.addEventListener('input',()=>{
    if(!again.checked){
      for(const el of all('input,select',repeat)){
        if(el.type==='radio')el.checked=false;else el.value='';
      }
    }
    syncRepeat();
  });
  function update(){
    syncRepeat();
    if(!window.LTCValidation)return;
    const missing=window.LTCValidation.collect('ticket').map(x=>x.el);
    const chosen=all('#attractions input:checked');
    const first=missing[0];
    const name=first?.closest('.config')?.querySelector('h3')?.textContent;
    let finished=0;
    for(const {root,status,tier,guests,price,basePrice} of controls){
      const selected=chosen.some(x=>root.id==='config-'+x.value);
      const fields=missing.filter(el=>root.contains(el));
      const current=$('[aria-pressed=true] [data-price],.package-card:has(input:checked) .tc-from strong',root);
      price.textContent=selected&&current?current.textContent:basePrice;
      if(selected){
        const pass=$('[data-pass][aria-pressed=true] .tc-title',root)||$('.package-card:has(input:checked) strong',root);
        const total=all('.age-count:not(:disabled)',root).reduce((n,x)=>n+(Number(x.value)||0),0);
        tier.textContent=(pass?.textContent.trim()||ui.pass)+' ›';
        guests.textContent=(total?total+ui.guests:ui.agesNeeded)+' ›';
      }
      const pending=fields[0];
      if(selected&&!pending)finished++;
      status.hidden=!selected;
      status.dataset.done=String(!pending);
      status.textContent=pending?ui.required+' · '+action(pending)+'  ↓':'✓ '+ui.readyLabel+' · '+ui.reviewTicket;
      status.onclick=()=>jump(pending||$('#inquiry'));
      for(const el of all('.tc-pending',root))el.classList.remove('tc-pending');
      for(const el of fields)el.closest('.age-grid,.field')?.classList.add('tc-pending');
    }
    next.hidden=false;
    next.dataset.done=String(!first);
    next.textContent=[chosen.length?ui.progress+' '+finished+'/'+chosen.length:'',name,first?action(first):ui.reviewTicket].filter(Boolean).join(' · ')+'  ↓';
    next.onclick=()=>jump(first||$('#inquiry'));
  }
  const afterChange=()=>queueMicrotask(update);
  for(const type of ['change','input'])$('#reservation').addEventListener(type,afterChange);
  window.addEventListener('pageshow',update);
  document.addEventListener('reset',()=>setTimeout(update,0));
  update();
}
