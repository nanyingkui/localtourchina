// Only an actual Forest Park ticket request needs entry details.
export function parkWindow(first){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(first)||!Number.isFinite(Date.parse(first))||
    new Date(first).toISOString().slice(0,10)!==first)return null;
  const offset=days=>new Date(Date.parse(first)+days*86400000).toISOString().slice(0,10);
  return {min:offset(1),max:offset(3)};
}
export function parkTicket(first,repeat){
  if(!repeat||!first)return first;
  return first==='own'?'own':'reuse';
}
export function parkIssue({date,route,entrance='east',slot,first,independent}){
  if(!parkWindow(date))return 'entryDay';
  if(first!==undefined){
    const window=parkWindow(first);
    if(!window||date<window.min||date>window.max)return 'parkRange';
  }
  if(entrance!=='east'&&entrance!=='south')return 'needGate';
  if(entrance==='south'&&!slot)return 'entrySlot';
  if(entrance==='east'&&!['A','B'].includes(route))return 'needPath';
  if(!independent)return '';
  const {day,time,gate,path}=independent;
  if(!parkWindow(day))return 'entryDay';
  const window=parkWindow(date);
  if(!window||day<window.min||day>window.max)return 'parkRange';
  if(!time)return 'entrySlot';
  if(gate!=='east'&&gate!=='south')return 'needGate';
  if(gate==='east'&&!['A','B'].includes(path))return 'needPath';
  return '';
}
export function southRide(key,tx){
  if(key==='all')return tx.southIncluded;
  if(key==='basic'||key==='two')return tx.southExtra;
  return tx.southCheck;
}
export function requiredSteps(items,agreed){
  const party=items.find(item=>!item.q);
  const tickets=items.filter(item=>!item.key||item.bookingIssue);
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
export function matches(feed,line,first,entrance='east') {
  // Legacy Forest Park departures refer to the East Gate meeting point.
  return feed.filter(x=>x?.route===line.id&&(line.id!=='forest'||(x.gate??'east')===entrance)&&x.listed===true&&Number.isSafeInteger(x.pax)&&x.pax>=2&&/^2027-\d\d-\d\d$/.test(x.day)&&x.day>=first).slice(0,3);
}
const cnDay=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10);
const money=n=>'₩'+n.toLocaleString('en-US');
export const ages=['adult','discount','senior','child'];
const options={forest:['all','two','basic','own','reuse'],tianmen:['escalator','tBasic','own'],canyon:['seven','own'],furong:['site']};
export function ticketQuote(prices,id,key,counts){
  if(!options[id]?.includes(key))return null;
  const rows=[];
  let n=0,sum=0;
  for(const age of ages){
    const count=counts[age]??0;
    if(!Number.isInteger(count)||count<0||count>99)return null;
    if(!count)continue;
    n+=count;
    if(key==='own'||key==='site'||key==='reuse')continue;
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
  // A second guided visit consumes the same ticket even if a saved request
  // still contains the old, separately priced pass for that date.
  const first=items.find(x=>x.id==='forest');
  const sorted=items.map(item=>{
    if(item===first||item.id!=='forest'||!item.q?.admission)return item;
    const sum=item.q.sum-item.q.admission;
    return {...item,key:parkTicket(first.key,true),q:{...item.q,sum,admission:0,rows:[],solo:item.q.extra?sum+item.q.extra:null}};
  }).sort((a,b)=>(a.date||'z').localeCompare(b.date||'z'));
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
      }else if(gap>=4&&item.id==='forest'&&prior.id==='forest'&&prior.key!=='own'&&item.key!=='own'){
        if(!issues.has(item))issues.set(item,'parkRange');
      }
    }
  }
  return {sorted,issues,sum:valid?sum:null,extra:valid?extra:0};
}
export function attach(doc,win){
  const el=id=>doc.getElementById('ltj-'+id);
  const {lines,tx,lang,prices}=JSON.parse(el('data').textContent);
  // Keep one date field per guided day when moving it between the schedule and its pass.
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
  const guideGate=node=>node.querySelector(':scope > .fp-gates [data-gate]:checked')?.value;
  const returnGate=node=>find(node,'return-only').querySelector('[data-gate]:checked')?.value;
  function clearReturn(node){
    find(node,'solo-entry').setAttribute('aria-expanded','false');
    for(const field of find(node,'return-only').querySelectorAll('input,select')){
      if(field.type==='radio')field.checked=false;
      else field.value='';
    }
  }
  function parkBooking(node,key,repeat,firstNode,counts,firstCounts){
    const f=k=>find(node,k),first=f('start'),primary=find(firstNode,'start').value;
    const here=f('guided-entry'),active=!!key&&key!=='own',only=f('return-only');
    const ownDay=f('return-date'),ownTime=f('park-time'),ownGate=returnGate(node),ownPath=f('park-route');
    const entrance=guideGate(node),south=entrance==='south',time=f('south-slot'),path=f('guided-path');
    const twoGuides=days().filter(d=>d.dataset.route==='forest').length===2;
    if(!active&&f('solo-entry').getAttribute('aria-expanded')==='true')clearReturn(node);
    const extra=active&&!repeat&&!twoGuides&&f('solo-entry').getAttribute('aria-expanded')==='true';
    const ticketPanel=node.querySelector('.lu-tickets');
    ticketPanel.hidden=repeat;
    for(const input of ticketPanel.querySelectorAll('input'))input.disabled=repeat;
    f('repeat').hidden=repeat||twoGuides;
    f('solo-entry').hidden=!active;
    const toggle=f('solo-entry');
    if(toggle.dataset.open!==String(extra)){
      toggle.dataset.open=String(extra);toggle.textContent=extra?tx.undoEntry:tx.selfEntry;
      if(!extra)part('b','+₩0',toggle);
    }
    f('guide-price').textContent='+'+money(lines.find(x=>x.id==='forest').base)+' / '+tx.perGuest;
    only.hidden=!extra;
    f('guide-switch').hidden=!extra||ownGate!=='east';
    if(active)f('clear').hidden=true;
    ownPath.parentElement.hidden=ownPath.disabled=ownGate!=='east';
    if(ownPath.disabled)ownPath.value='';
    f('reuse-info').hidden=!repeat;
    if(repeat){
      const changed=ages.some(a=>counts[a]!==firstCounts[a]);
      f('reuse-info').textContent=[active?tx.reuse:key?tx.ownReturn:tx.needTicket,
        active&&changed?tx.changedParty:'',tx.repeatNote].filter(Boolean).join(' ');
    }
    here.hidden=!active;
    f('reschedule').hidden=active;
    node.querySelector('.lu-flex').hidden=active;
    first.required=active;
    path.required=active&&!south;
    path.parentElement.hidden=path.disabled=south;
    if(south)path.value='';
    f('east-slot').hidden=south;
    time.required=active&&south;
    time.parentElement.hidden=time.disabled=!south;
    if(!south)time.value='';
    const range=parkWindow(primary);
    const bound=(input,on)=>{
      if(on&&range){input.min=range.min;input.max=range.max;}
      else{input.removeAttribute('min');input.removeAttribute('max');}
    };
    bound(first,repeat&&active);bound(ownDay,extra);
    if(!active)return {};
    f('entry-title').textContent=repeat?tx.secondEntry:tx.firstEntry;
    const slot=slots.get(node);
    if(slot.parentNode!==f('date-here'))f('date-here').append(slot);
    slot.querySelector('b').textContent=tx.entryDay;
    f('window').textContent=range?tx.windowLabel+' · '+primary+' – '+range.max:tx.parkLimit;
    const route=path.value;
    const independent=extra?{day:ownDay.value,time:ownTime.value,gate:ownGate,path:ownPath.value}:null;
    const request={date:first.value,route,entrance,slot:time.value,first:repeat?primary:undefined};
    const primaryIssue=parkIssue(request);
    const bookingIssue=primaryIssue||parkIssue({...request,independent});
    const bookingTarget=extra&&!primaryIssue?only:here;
    const hint=bookingIssue?(bookingIssue==='parkRange'?tx.parkRange:tx.required+' · '+tx[bookingIssue]):'';
    for(const box of [here,only]){
      box.querySelector('[data-park-error]').textContent=box===bookingTarget?hint:'';
      box.classList.toggle('fp-missing',box===bookingTarget&&!!bookingIssue);
    }
    const reservations=[[repeat?tx.secondEntry:tx.firstEntry,first.value,south?tx.southGate:tx.parkSlot,south?time.value:route&&tx.pathLabel+' '+route].filter(Boolean).join(' · ')];
    if(extra)reservations.push([tx.secondEntry,ownDay.value,ownTime.value,ownGate==='east'?tx.eastGate:ownGate==='south'?tx.southGate:'',ownGate==='east'&&ownPath.value,tx.passOnly,tx.reuse].filter(Boolean).join(' · '));
    if(repeat&&ages.some(a=>counts[a]!==firstCounts[a]))reservations.push(tx.changedParty);
    return {bookingIssue,bookingTarget,reservations,returnSouth:independent?.gate==='south'};
  }
  function readDay(node,common,firstPark){
    const id=node.dataset.route,line=lines.find(t=>t.id===id);
    const south=id==='forest'&&guideGate(node)==='south';
    if(id==='forest'){
      node.querySelector('.lu-meet span').textContent=south?tx.southMeet:line.meet;
      node.querySelector('.lu-details p').textContent=south?tx.southRoute:line.route;
    }
    const field=k=>find(node,k),start=field('start'),end=field('last'),date=start.value,last=end.value;
    field('clear').hidden=!date&&!last;
    const own=field('own-pax').checked;
    field('override').hidden=!own;
    const counts=own?countsFor(field('override')):common;
    const leg=k=>Number(node.querySelector('[name$="-'+k+'"]:checked')?.value||0);
    const meal=field('meal').checked?15000:0,pick=leg('pick'),back=leg('back');
    const repeat=id==='forest'&&!!firstPark;
    const key=repeat?parkTicket(firstPark.key,true):node.querySelector('.ltj-pass input:checked')?.value||'';
    const ride=id==='forest'?southRide(repeat?firstPark.key:key,tx):'';
    if(id==='forest'){
      node.querySelector('.lu-out').textContent=south?ride:tx.forestOut;
      field('south-ride').textContent=ride;
    }
    const entry=id==='forest'?parkBooking(node,key,repeat,firstPark?.node||node,counts,firstPark?.counts||counts):{};
    // An undecided ticket contributes nothing to the provisional price.
    const q=fullQuote(prices,line,key||'own',counts,meal,pick,back);
    const flexible=entry.reservations?'':last;
    const invalid=flexible&&date&&flexible<date?'dateError':'';
    for(const option of node.querySelectorAll('[data-key]')){
      const k=option.dataset.key,price=ticketQuote(prices,id,k,counts);
      option.classList.toggle('ltj-on',k===key);
      find(option,'price').textContent=['own','site'].includes(k)?'':price?money(price.sum):'—';
      if(k==='all'){
        const two=ticketQuote(prices,id,'two',counts);
        find(option,'diff').textContent=two&&price&&price.sum>two.sum?tx.diff+' +'+money(price.sum-two.sum):'';
      }
    }
    field('reschedule').querySelector('span').textContent=preferredDate({date,last:flexible},tx);
    field('adjust').textContent=[own&&q?tx.myPaxHelp+' · '+size(q.n):'',flexible?tx.end+' '+flexible:''].filter(Boolean).join(' / ')||(entry.reservations?tx.myPax:tx.changes);
    field('day-rate').textContent=q?size(q.n)+' · '+money(q.sum)+(q.extra?' · '+tx.alone+' +'+money(q.extra):''):tx.invalidCount;
    field('options').textContent=q&&(meal+pick+back)?'+'+money(q.n*(meal+pick+back)):tx.optional;
    field('chosen').textContent=key?label(key):tx.required;
    node.classList.toggle('lu-pending',!key);
    field('pass-warning').textContent=south?'':id==='forest'&&key==='basic'?tx.forestWarn:id==='canyon'?tx.canyonWarn:id==='forest'&&key==='two'?tx.ridesUsed:'';
    return {node,id,line,q,key,counts,meal,pick,back,date,last:flexible,invalid,own,south,ride,...entry};
  }
  function details(item){
    const {id,line,q,key,counts,meal,pick,back}=item;
    if(!q)return [tx.invalidCount];
    const {n}=q;
    const entries=[tx.pax+' · '+ages.filter(k=>counts[k]).map(k=>tx[k]+' × '+counts[k]).join(' / '),
      tx.incl+' · '+tx.guide+' · '+(item.south?tx.southIn:tx[id+'In']),
      tx.base+' · '+money(line.base)+' × '+n+' = '+money(line.base*n),
      key==='reuse'?tx.reuse:tx.ticket+' · '+(key?label(key):tx.ticketTodo)+(q.rows.length?' · '+money(q.admission):''),
      ...q.rows.map(x=>tx[x.age]+' · '+money(x.price)+' × '+x.count),...(item.reservations||[])];
    if(id==='forest'&&key==='two')entries.push(tx.twoNote);
    if(item.south||item.returnSouth)entries.push(item.ride);
    if(id!=='forest')entries.push(tx.singleEntry);
    if(meal)entries.push(tx.meal+' · '+money(meal)+' × '+n+' = '+money(meal*n));
    for(const [direction,amount] of [[tx.pick,pick],[tx.back,back]]){
      if(amount)entries.push(direction+' · '+(amount===5000?tx.local:tx.cross)+' · '+money(amount)+' × '+n+' = '+money(amount*n));
    }
    const excluded=[key==='own'?tx.ownShort:'',!meal?tx.mealOut:'',id!=='furong'&&!pick?tx.pick:'',id!=='furong'&&!back?tx.back:'',item.south?'':tx[id+'Out'],!item.south&&id==='forest'&&key==='basic'?tx.forestWarn:''].filter(Boolean);
    if(excluded.length)entries.push(tx.exclude+' · '+excluded.join(' / '));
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
    rows.forEach(node=>{
      const slot=slots.get(node);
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
    const trips=[];
    for(const row of rows)trips.push(readDay(row,common,trips.find(t=>t.id==='forest')));
    const optional=trips.filter(t=>!t.reservations);
    optional.forEach(({node},i)=>{
      const slot=slots.get(node);
      if(agenda.children[i]!==slot)agenda.insertBefore(slot,agenda.children[i]||null);
    });
    el('schedule').querySelector('.ltj-row').hidden=!optional.length;
    const bill=itinerary(trips);
    const opened=Array.from(el('lines').querySelectorAll('details[open]')).map(x=>x.dataset.ref);
    el('lines').replaceChildren();
    // Resolve the first reservation before a return, even when the first date is blank.
    const steps=requiredSteps(trips,el('agree').checked);
    const state=(id,ok,text)=>{
      const button=el(id);
      button.dataset.done=String(ok);
      button.setAttribute('aria-label',text+' · '+(ok?tx.readyLabel:tx.required));
      button.querySelector('b').textContent=text;
    };
    const ticketTarget=steps.ticket?.bookingTarget||(steps.ticket?.id==='forest'?trips.find(t=>t.id==='forest'):steps.ticket)?.node.querySelector('.lu-tickets');
    const partyTarget=steps.party?.own?find(steps.party.node,'override'):el('party');
    next=steps.party?partyTarget:ticketTarget;
    message=steps.party?tx.invalidCount:steps.ticket?steps.ticket.line.name+' · '+(steps.ticket.bookingIssue?tx[steps.ticket.bookingIssue]:tx.needTicket):tx.needConsent;
    state('check-pax',!steps.party,tx.pax);
    const stepTitle=trips.some(t=>t.reservations)?tx.admissions:tx.ticket;
    state('check-pass',!steps.ticket,stepTitle+' '+steps.done+'/'+rows.length);
    state('check-confirm',el('agree').checked,tx.confirm);
    el('check-pax').onclick=()=>focusOn(partyTarget);
    el('check-pass').onclick=()=>focusOn(ticketTarget||rows[0].querySelector('.lu-tickets'));
    el('check-confirm').onclick=()=>focusOn(el('agree'));
    el('unpriced').hidden=!trips.some(t=>!t.key);
    const draft=['[로투차 2027] '+(rows.length>1?tx.allDays:tx.ask)];
    for(const item of bill.sorted){
      const {node,line,date,last,q,key}=item;
      const issue=item.invalid||bill.issues.get(item);
      const warning=find(node,'warning');
      warning.textContent=issue?tx[issue]:'';
      const when=preferredDate(item,tx);
      const entrance=item.id==='forest'?' · '+(item.south?tx.southGate:tx.eastGate):'';
      const head=when+' · '+node.querySelector('h3').textContent+entrance,parts=details(item);
      const section=part('div','',el('lines'),'lu-item');
      const go=part('button',head,section);
      go.type='button';go.dataset.jump=node.id;
      const cost=q?money(q.sum):'—';
      const row=part('div','',section,'ltj-row');
      part('span',q?size(q.n)+' · '+(key?label(key):tx.ticketTodo):tx.invalidCount,row);
      part('b',cost,row);
      if(item.bookingIssue)part('small',tx.required+' · '+tx[item.bookingIssue],section,'lu-extra');
      if(item.reservations?.length>1&&key!=='reuse')part('small',item.reservations[1],section);
      const extra=q?.extra?tx.under+' · '+tx.extra+' +'+money(q.extra):'';
      if(extra)part('small',extra,section,'lu-extra');
      const info=part('details','',section);info.dataset.ref=node.id;info.open=opened.includes(node.id);
      part('summary',tx.price,info);
      for(const line of parts)part('small',line,info);
      draft.push('',head,item.south?tx.southMeet:line.meet,...parts,tx.itemCost+' '+cost);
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
    el('next').textContent=steps.party?tx.pax:steps.ticket?(steps.ticket.bookingIssue?tx[steps.ticket.bookingIssue==='parkRange'?'entryDay':steps.ticket.bookingIssue]:tx.pass)+' '+steps.done+'/'+rows.length:tx.summaryBtn;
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
      const list=find(node,'feed'),start=find(node,'start'),offers=matches(feed||[],line,today,guideGate(node));
      if(offers.length)available=true;
      const visible=offers.filter(x=>(!start.min||x.day>=start.min)&&(!start.max||x.day<=start.max));
      const token=JSON.stringify(visible);
      if(list.dataset.token!==token){
        list.dataset.token=token;list.replaceChildren();
        for(const offer of visible){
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
      if(!n||repeat&&id==='forest'&&n<2)latest=append(id);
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
      focusOn(trip.querySelector('[data-guided-entry]:not([hidden])')||trip.querySelector('.lu-tickets:not([hidden])')||trip);
    }
    else if('soloEntry' in d||'cancelReturn' in d){
      const trigger=find(node,'solo-entry'),open=trigger.getAttribute('aria-expanded')!=='true';
      if(open)trigger.setAttribute('aria-expanded','true');
      else clearReturn(node);
      edit();
      focusOn(open?find(node,'return-only'):trigger);
    }
    else if('reschedule' in d)focusOn(slots.get(node));
    else if('clear' in d){find(node,'start').value='';find(node,'last').value='';edit();focusOn(slots.get(node));}
    else if('addPark' in d){
      const park=add(['forest'],true);
      if(park){
        if(find(node,'solo-entry').getAttribute('aria-expanded')==='true'){
          find(park,'start').value=find(node,'return-date').value;
          if(returnGate(node)==='south'){
            park.querySelector(':scope > .fp-gates [data-gate="south"]').checked=true;
            find(park,'south-slot').value=find(node,'park-time').value;
          }else if(returnGate(node)==='east')find(park,'guided-path').value=find(node,'park-route').value;
          clearReturn(node);edit();
        }
        focusOn(park);
      }
    }
  });
  el('form').addEventListener('input',e=>edit(e.target));
  el('form').addEventListener('change',e=>{if(e.target.type==='date'||e.target.tagName==='SELECT')edit(e.target);});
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
