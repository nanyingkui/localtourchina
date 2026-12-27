// Dates describe preferences only. Required choices stay independent of the calendar.
export function requiredSteps(items,agreed){
  const party=items.find(item=>!item.q);
  const tickets=items.filter(item=>!item.key);
  return {party,ticket:tickets[0],done:items.length-tickets.length,
    ready:!!items.length&&!party&&!tickets.length&&!!agreed};
}
export function preferredDate({date,last},tx){
  if(!date)return last?tx.lastOnly+' '+last:tx.clearDate;
  return last&&last!==date?date+' ~ '+last:date;
}
export function total(line,n,meal,pick,back) {
  if(!Number.isInteger(n)||n<1||n>99)return null;
  const ground=line.id==='furong'?0:pick+back;
  return {sum:(line.base+meal+ground)*n,extra:n===1?line.extra:0};
}
export function matches(feed,line,first) {
  return feed.filter(x=>x?.route===line.id&&x.listed===true&&Number.isSafeInteger(x.pax)&&x.pax>=2&&/^2027-\d\d-\d\d$/.test(x.day)&&x.day>=first).slice(0,3);
}
const cnDay=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10);
const money=n=>'₩'+n.toLocaleString('en-US');
export const ages=['adult','discount','senior','child'];
const options={forest:['all','two','basic','own'],tianmen:['escalator','tBasic','own'],canyon:['seven','own'],furong:['site']};
export function ticketQuote(prices,id,key,counts){
  if(!options[id]?.includes(key))return null;
  const rows=[];
  let n=0,sum=0;
  for(const age of ages){
    const count=counts[age]??0;
    if(!Number.isInteger(count)||count<0||count>99)return null;
    if(!count)continue;
    n+=count;
    if(key==='own'||key==='site')continue;
    const tariff=id==='tianmen'&&['senior','child'].includes(age)?'special':age;
    const price=prices[[id,key==='tBasic'?'basic':key,tariff].join('.')];
    if(!Number.isSafeInteger(price)||price<0)return null;
    rows.push({age,count,price});sum+=count*price;
  }
  return n>0&&n<=99?{n,sum,rows}:null;
}
export function fullQuote(prices,line,key,counts,meal,pick,back){
  const tickets=ticketQuote(prices,line.id,key,counts);
  if(!tickets||![0,15000].includes(meal)||![pick,back].every(n=>[0,5000,15000].includes(n)))return null;
  const base=total(line,tickets.n,meal,pick,back);
  const sum=base.sum+tickets.sum;
  return {...tickets,sum,admission:tickets.sum,extra:base.extra,solo:base.extra?sum+base.extra:null};
}
// Count guests and single-guest supplements independently on every departure.
export function itinerary(items){
  const sorted=items.slice().sort((a,b)=>(a.date||'z').localeCompare(b.date||'z'));
  const issues=new Map();
  let sum=0,extra=0,valid=items.length>0;
  for(const [index,item] of sorted.entries()){
    if(!item.q)valid=false;
    else { sum+=item.q.sum;extra+=item.q.extra; }
    if(!item.date)continue;
    for(const prior of sorted.slice(0,index)){
      const gap=(Date.parse(item.date)-Date.parse(prior.date))/86400000;
      if(gap===0){
        const transfer=[item.id,prior.id].sort().join('/')==='furong/tianmen';
        if(transfer){
          if(!issues.has(item))issues.set(item,'tight');
        }else issues.set(item,'clash');
      }else if(gap<4&&item.id==='forest'&&prior.id==='forest'&&prior.key!=='own'&&item.key!=='own'){
        if(!issues.has(item))issues.set(item,'duplicate');
      }
    }
  }
  return {sorted,issues,sum:valid?sum:null,extra:valid?extra:0};
}
export function attach(doc,win){
  const el=id=>doc.getElementById('ltj-'+id);
  const {lines,tx,lang,prices}=JSON.parse(el('data').textContent);
  // One date input per trip. Keep it mounted in the schedule while options change.
  const slots=new WeakMap();
  const find=(node,key)=>(['start','feed','warning','clear'].includes(key)?slots.get(node):node).querySelector('[data-'+key+']');
  const owner=target=>target.closest('article')||doc.getElementById(target.closest('.lu-slot')?.dataset.forDay||'');
  const size=n=>n===1&&lang==='en'?'1 guest':n+tx.guests;
  const label=key=>key==='site'?tx.tk2:tx[key];
  const search=new URLSearchParams(win.location.search);
  const cards=Array.from(doc.querySelectorAll('[data-j-route]'));
  const days=()=>Array.from(el('days').children);
  const reduced=()=>win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const party=Number(search.get('partySize'));
  if(Number.isInteger(party)&&party>0&&party<=99)el('adult').value=String(party);
  let uid=0,feed=null,failed=false,today=cnDay(),lastChecked='',pending=false,version=0;
  let next=null,message='',undo=[],timer,ready=false;
  const countsFor=node=>{
    const counts=Object.fromEntries(ages.map(k=>[k,node.querySelector('[id$="-'+k+'"]').valueAsNumber]));
    const n=Object.values(counts).reduce((s,v)=>s+v,0);
    for(const b of node.querySelectorAll('[data-delta]')){
      b.disabled=+b.dataset.delta<0?counts[b.dataset.age]<=0:n>=99;
    }
    node.querySelector('summary').textContent=n>counts.adult?tx.age+' · '+size(n-counts.adult):tx.other;
    return counts;
  };
  function readDay(node,common){
    const id=node.dataset.route,line=lines.find(t=>t.id===id);
    const field=k=>find(node,k),start=field('start'),end=field('last'),date=start.value,last=end.value;
    field('clear').hidden=!date&&!last;
    const own=field('own-pax').checked;
    field('override').hidden=!own;
    const counts=own?countsFor(field('override')):common;
    const leg=k=>Number(node.querySelector('[name$="-'+k+'"]:checked')?.value||0);
    const meal=field('meal').checked?15000:0,pick=leg('pick'),back=leg('back');
    const key=node.querySelector('.ltj-pass input:checked')?.value||'';
    // An undecided ticket contributes nothing to the provisional price.
    const q=fullQuote(prices,line,key||'own',counts,meal,pick,back);
    const invalid=last&&date&&last<date?'dateError':'';
    const repeat=id==='forest'&&days().find(d=>d.dataset.route===id)!==node;
    for(const option of node.querySelectorAll('[data-key]')){
      const k=option.dataset.key,price=ticketQuote(prices,id,k,counts);
      option.classList.toggle('ltj-on',k===key);
      find(option,'price').textContent=['own','site'].includes(k)?'':price?money(price.sum):'—';
      if(k==='all'){
        const two=ticketQuote(prices,id,'two',counts);
        find(option,'diff').textContent=two&&price&&price.sum>two.sum?tx.diff+' +'+money(price.sum-two.sum):'';
      }
    }
    if(id==='forest'){
      const parks=days().filter(d=>d.dataset.route===id);
      field('repeat').hidden=parks[parks.length-1]!==node||parks.length>=4;
      node.querySelector('[data-key="own"] .ltj-desc').textContent=repeat?tx.reuse:tx.ownNote;
    }
    field('reschedule').querySelector('span').textContent=preferredDate({date,last},tx);
    field('adjust').textContent=[own&&q?tx.myPaxHelp+' · '+size(q.n):'',last?tx.end+' '+last:''].filter(Boolean).join(' / ')||tx.changes;
    field('day-rate').textContent=q?size(q.n)+' · '+money(q.sum)+(q.extra?' · '+tx.alone+' +'+money(q.extra):''):tx.invalidCount;
    field('options').textContent=q&&(meal+pick+back)?'+'+money(q.n*(meal+pick+back)):tx.optional;
    field('chosen').textContent=key?label(key):tx.required;
    node.classList.toggle('lu-pending',!key);
    field('pass-warning').textContent=id==='forest'&&key==='basic'?tx.forestWarn:id==='canyon'?tx.canyonWarn:'';
    return {node,id,line,q,key,counts,meal,pick,back,date,last,invalid,own};
  }
  function details(item){
    const {id,line,q,key,counts,meal,pick,back}=item;
    if(!q)return [tx.invalidCount];
    const {n}=q;
    const entries=[tx.pax+' · '+ages.filter(k=>counts[k]).map(k=>tx[k]+' × '+counts[k]).join(' / '),
      tx.incl+' · '+tx.guide+' · '+tx[id+'In'],
      tx.base+' · '+money(line.base)+' × '+n+' = '+money(line.base*n),
      tx.ticket+' · '+(key?label(key):tx.ticketTodo)+(q.rows.length?' · '+money(q.admission):''),
      ...q.rows.map(x=>tx[x.age]+' · '+money(x.price)+' × '+x.count)];
    if(meal)entries.push(tx.meal+' · '+money(meal)+' × '+n+' = '+money(meal*n));
    for(const [direction,amount] of [[tx.pick,pick],[tx.back,back]]){
      if(amount)entries.push(direction+' · '+(amount===5000?tx.local:tx.cross)+' · '+money(amount)+' × '+n+' = '+money(amount*n));
    }
    const excluded=[key==='own'?tx.ownShort:'',!meal?tx.mealOut:'',id!=='furong'&&!pick?tx.pick:'',id!=='furong'&&!back?tx.back:'',tx[id+'Out'],id==='forest'&&key==='basic'?tx.forestWarn:''];
    entries.push(tx.exclude+' · '+excluded.filter(Boolean).join(' / '));
    return entries;
  }
  function part(tag,content,parent,cls=''){
    const child=doc.createElement(tag);
    if(cls)child.className=cls;
    if(content)child.textContent=content;
    parent.append(child);return child;
  }
  function render(){
    const rows=days(),has=id=>rows.some(d=>d.dataset.route===id);
    const agenda=el('calendar');
    rows.forEach((node,i)=>{
      const slot=slots.get(node);
      if(agenda.children[i]!==slot)agenda.insertBefore(slot,agenda.children[i]||null);
      const route=node.dataset.route;
      const name=lines.find(t=>t.id===route).name;
      const siblings=rows.filter(n=>n.dataset.route===route);
      const title=siblings.length>1?name+' · '+(siblings.indexOf(node)+1):name;
      slot.querySelector('b').textContent=title;
      node.querySelector('h3').textContent=title;
      find(node,'start').setAttribute('aria-label',title+' · '+tx.start);
    });
    for(const c of cards)c.setAttribute('aria-pressed',String(has(c.dataset.jRoute)));
    el('pair').closest('.lu-pair').hidden=has('forest')&&has('tianmen');
    el('form').hidden=!rows.length;
    el('text').value='';ready=false;next=null;
    el('error').textContent='';el('feedback').textContent=tx.explainer;
    if(!rows.length)return;
    const common=countsFor(el('party'));
    const bill=itinerary(rows.map(row=>readDay(row,common)));
    const opened=Array.from(el('lines').querySelectorAll('details[open]')).map(x=>x.dataset.ref);
    el('lines').replaceChildren();
    const steps=requiredSteps(bill.sorted,el('agree').checked);
    const state=(id,ok,text)=>{
      const button=el(id);
      button.dataset.done=String(ok);
      button.setAttribute('aria-label',text+' · '+(ok?tx.readyLabel:tx.required));
      button.querySelector('b').textContent=text;
    };
    const ticketTarget=steps.ticket?.node.querySelector('.lu-tickets');
    const partyTarget=steps.party?.own?find(steps.party.node,'override'):el('party');
    next=steps.party?partyTarget:ticketTarget;
    message=steps.party?tx.invalidCount:steps.ticket?steps.ticket.line.name+' · '+tx.needTicket:tx.needConsent;
    state('check-pax',!steps.party,tx.pax);
    state('check-pass',!steps.ticket,tx.ticket+' '+steps.done+'/'+rows.length);
    state('check-confirm',el('agree').checked,tx.confirm);
    el('check-pax').onclick=()=>focusOn(partyTarget);
    el('check-pass').onclick=()=>focusOn(ticketTarget||rows[0].querySelector('.lu-tickets'));
    el('check-confirm').onclick=()=>focusOn(el('agree'));
    el('unpriced').hidden=!steps.ticket;
    const draft=['[로투차 2027] '+(rows.length>1?tx.allDays:tx.ask)];
    for(const item of bill.sorted){
      const {node,line,date,last,q,key}=item;
      const issue=item.invalid||bill.issues.get(item);
      const warning=find(node,'warning');
      warning.textContent=issue?tx[issue]:'';
      if(issue==='duplicate'){
        find(node,'pass-warning').textContent=tx.duplicate;
        const reuse=part('button',tx.reuse,warning);
        reuse.type='button';reuse.dataset.reuse='';
      }
      const when=preferredDate(item,tx);
      const head=when+' · '+line.name,parts=details(item);
      const section=part('div','',el('lines'),'lu-item');
      const go=part('button',head,section);
      go.type='button';go.dataset.jump=node.id;
      const cost=q?money(q.sum):'—';
      const row=part('div','',section,'ltj-row');
      part('span',q?size(q.n)+' · '+(key?label(key):tx.ticketTodo):tx.invalidCount,row);
      part('b',cost,row);
      const extra=q?.extra?tx.under+' · '+tx.extra+' +'+money(q.extra):'';
      if(extra)part('small',extra,section,'lu-extra');
      const info=part('details','',section);info.dataset.ref=node.id;info.open=opened.includes(node.id);
      part('summary',tx.price,info);
      for(const line of parts)part('small',line,info);
      draft.push('',head,line.meet,...parts,tx.itemCost+' '+cost);
      if(extra)draft.push(extra+' · '+money(q.solo));
      if(issue)draft.push(tx[issue]);
    }
    const sum=bill.sum===null?'—':money(bill.sum);
    const count=rows.length+' '+tx.picked;
    el('count').textContent=count;el('mini').textContent=steps.ticket?tx.incomplete:count;
    el('sum').textContent=sum;
    el('extra').hidden=!bill.extra;
    el('max').textContent=money(bill.sum+bill.extra);
    const running=el('running');
    if(running.textContent!==sum){
      running.textContent=sum;
      if(!reduced())running.animate?.([{opacity:.55,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:180});
    }
    el('next').textContent=steps.party?tx.pax:steps.ticket?tx.pass+' '+steps.done+'/'+rows.length:tx.summaryBtn;
    draft.push('',tx.joinedCost+' '+sum);
    if(bill.extra)draft.push(tx.plusAll+' '+money(bill.sum+bill.extra),tx.split);
    draft.push(tx.later,tx.taxes,tx.condition);
    ready=steps.ready;
    el('text').placeholder=message;
    if(ready)el('text').value=draft.join('\n');
    el('chat').setAttribute('aria-disabled',String(!ready));
  }
  function showFeed(){
    let available=false;
    for(const node of days()){
      const line=lines.find(t=>t.id===node.dataset.route);
      const list=find(node,'feed'),start=find(node,'start'),offers=matches(feed||[],line,today);
      if(offers.length)available=true;
      const token=JSON.stringify(offers);
      if(list.dataset.token!==token){
        list.dataset.token=token;list.replaceChildren();
        for(const offer of offers){
          const button=part('button',offer.day.slice(5).replace('-','/')+' · '+tx.selected+' '+size(offer.pax),list);
          button.type='button';button.dataset.date=offer.day;
        }
      }
      for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.date===start.value));
    }
    const status=failed?tx.fail:feed===null?tx.updating:(available?tx.note+' ':tx.empty+' ')+tx.time+' '+lastChecked;
    if(el('status').textContent!==status)el('status').textContent=status;
  }
  async function refresh(){
    if(doc.hidden||pending)return;
    pending=true;el('refresh').disabled=true;
    const controller=new AbortController(),id=win.setTimeout(()=>controller.abort(),10000);
    try{
      const cfg=win.LOCALTOUR_SUPABASE;
      const r=await win.fetch(cfg.url+'/rest/v1/rpc/ltc_join_2027',{method:'POST',headers:{apikey:cfg.key,'Content-Type':'application/json'},body:'{}',cache:'no-store',credentials:'omit',signal:controller.signal});
      if(!r.ok)throw Error();
      const result=await r.json();
      if(!Array.isArray(result?.tours)||!/^\d{4}-\d\d-\d\d$/.test(result.today))throw Error();
      feed=result.tours;today=result.today;failed=false;
      lastChecked=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Shanghai',hour12:false})+' · '+tx.when;
    }catch{feed=null;failed=true;today=cnDay();}
    finally{win.clearTimeout(id);pending=false;el('refresh').disabled=false;}
    showFeed();
  }
  const focusOn=node=>{
    if(!node)return;
    for(let p=node.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
    if(node.matches('details'))node.open=true;
    const target=node.matches('details')?node.querySelector('summary'):node;
    const field=target.matches('input,button,summary,[tabindex]')?target:target.querySelector('summary,button:not(:disabled)');
    field?.focus({preventScroll:true});
    target.scrollIntoView({block:node.offsetHeight>win.innerHeight*.65?'start':'center',behavior:reduced()?'auto':'smooth'});
  };
  function edit(target){
    version++;
    if(target!==el('agree'))el('agree').checked=false;
    if(target?.matches('[data-own-pax]')&&target.checked){
      const node=target.closest('article');
      for(const k of ages)node.querySelector('[id$="-'+k+'"]').value=el(k).value;
    }
    render();showFeed();
  }
  function syncURL(){
    const url=new URL(win.location.href),slugs=days().map(d=>d.dataset.route);
    if(slugs.length)url.searchParams.set('join',slugs.join(','));
    else url.searchParams.delete('join');
    try{win.history.replaceState(win.history.state,'',url);}catch{}
  }
  function append(id){
    const tmpl=el('template-'+id);
    if(!tmpl)return;
    const copy=doc.createElement('template');
    copy.innerHTML=tmpl.innerHTML.replace(/UID/g,String(++uid));
    const node=copy.content.firstElementChild;
    node.id='ltj-day-'+uid;
    const slot=node.querySelector('.lu-slot');
    slot.dataset.forDay=node.id;
    slots.set(node,slot);
    el('days').append(node);
    return node;
  }
  function remove(nodes){
    undo=nodes.map(node=>({node,index:days().indexOf(node)}));
    for(const n of nodes){slots.get(n).remove();n.remove();}
    el('undo').hidden=false;win.clearTimeout(timer);
    timer=win.setTimeout(()=>{el('undo').hidden=true;undo=[];},6500);
    edit();syncURL();
  }
  el('undo').querySelector('button').onclick=()=>{
    for(const {node,index} of undo)el('days').insertBefore(node,days()[index]||null);
    undo=[];el('undo').hidden=true;edit();syncURL();
  };
  function add(ids,repeat=false){
    undo=[];el('undo').hidden=true;
    let latest;
    for(const id of ids){
      if(!lines.some(l=>l.id===id))continue;
      const n=days().filter(d=>d.dataset.route===id).length;
      if(!n||repeat&&id==='forest'&&n<4)latest=append(id);
    }
    edit();syncURL();return latest;
  }
  for(const card of cards)card.onclick=()=>{
    const id=card.dataset.jRoute,selected=days().filter(d=>d.dataset.route===id);
    if(selected.length>1)focusOn(selected[0]);
    else if(selected.length)remove(selected);
    else add([id]);
  };
  el('pair').onclick=()=>{add(['forest','tianmen']);focusOn(el('party'));};
  el('next').onclick=()=>focusOn(next||el('bill'));
  el('form').addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset,node=owner(b);
    if('delta' in d){
      const input=b.parentNode.querySelector('input');
      input.value=String(Math.max(0,Math.min(99,(input.valueAsNumber||0)+Number(d.delta))));edit(input);
    }else if('remove' in d){
      const card=cards.find(c=>c.dataset.jRoute===node.dataset.route);
      remove([node]);if(!days().length)card.focus();
    }else if('date' in d){
      const input=find(node,'start');input.value=d.date;edit(input);
    }else if('jump' in d){
      const trip=doc.getElementById(d.jump);
      focusOn(trip.querySelector('.lu-tickets'));
    }
    else if('reuse' in d)node.querySelector('[value="own"]').click();
    else if('reschedule' in d)focusOn(slots.get(node));
    else if('clear' in d){find(node,'start').value='';find(node,'last').value='';edit();focusOn(slots.get(node));}
    else if('addPark' in d){
      const park=add(['forest'],true);
      if(park)focusOn(park.querySelector('.lu-tickets'));
    }
  });
  el('form').addEventListener('input',e=>edit(e.target));
  el('form').addEventListener('change',e=>{if(e.target.type==='date')edit(e.target);});
  function canProceed(){
    render();
    if(ready)return true;
    el('error').textContent=message;focusOn(next||el('agree'));return false;
  }
  el('chat').addEventListener('click',e=>{
    if(!canProceed()){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  el('form').onsubmit=async e=>{
    e.preventDefault();
    if(!canProceed())return;
    const v=version;
    try{await win.navigator.clipboard.writeText(el('text').value);if(v===version)el('feedback').textContent=tx.copied;}
    catch{if(v===version){el('feedback').textContent=tx.blocked;el('review').open=true;el('text').select();}}
  };
  function mode(privateTour){
    el('app').hidden=privateTour;
    el('private-panel').hidden=!privateTour;
    el('join').setAttribute('aria-pressed',String(!privateTour));
    el('private').setAttribute('aria-pressed',String(privateTour));
    el('undo').hidden=true;
    doc.getElementById('home-services-title').textContent=privateTour?tx.exclusive:tx.title;
    doc.body.classList.toggle('lu-joining',!privateTour);
  }
  function switchTo(exclusive){
    const url=new URL(win.location.href);url.hash=exclusive?'two-days':'join-2027';
    if(win.location.hash!==url.hash)win.history.pushState(win.history.state,'',url);
    mode(exclusive);
  }
  el('private').onclick=()=>switchTo(true);
  el('join').onclick=()=>switchTo(false);
  const loadMode=()=>mode(win.location.hash==='#two-days'||(!win.location.hash&&search.has('days')));
  win.addEventListener('hashchange',loadMode);
  loadMode();
  const requested=(search.get('join')||'').split(',').slice(0,7);
  if(requested[0])add(requested,true);
  else render();
  el('refresh').onclick=refresh;refresh();
  win.setInterval(refresh,30000);
  doc.addEventListener('visibilitychange',refresh);
  win.addEventListener('pageshow',refresh);
  if(win.IntersectionObserver){
    const view=new win.IntersectionObserver(([entry])=>{el('dock').hidden=entry.isIntersecting;});
    view.observe(el('copy'));
  }
}
if(typeof document!=='undefined')attach(document,window);
