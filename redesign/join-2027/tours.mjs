export function earliest(today,days) {
  const d=new Date(today+'T00:00:00Z');
  d.setUTCDate(d.getUTCDate()+days);
  const result=d.toISOString().slice(0,10);
  return result<'2027-01-01'?'2027-01-01':result;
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
export function attach(doc,win){
  const el=id=>doc.getElementById('ltj-'+id);
  const {lines,tx,lang}=JSON.parse(el('data').textContent);
  const search=new URLSearchParams(win.location.search);
  const cards=[...doc.querySelectorAll('[data-j-route]')];
  let line=lines.find(t=>t.id===search.get('join'))||lines[0];
  let feed=null, failed=false, today=cnDay(),lastChecked='',pending=false,draftVersion=0;
  const label=(id)=>el(id).selectedOptions[0].textContent;
  const rail=()=>line.id==='furong';
  const party=Number(search.get('partySize'));
  if(Number.isInteger(party)&&party>0&&party<=99)el('count').value=String(party);
  function updateDates(){
    const first=earliest(today,line.lead);
    el('date').min=first;
    el('last').min=el('date').value>=first?el('date').value:first;
    const closed=first>'2027-12-31';
    el('copy').disabled=closed;
    el('limit').textContent=closed?tx.closed:tx.deadline+line.lead+tx.lead+' · '+tx.when;
  }
  function updateQuote(){
    draftVersion++;
    updateDates();
    el('feedback').textContent='';
    const n=el('count').valueAsNumber,quote=total(line,n,+el('meal').value,+el('pick').value,+el('back').value);
    el('sum').textContent=quote?money(quote.sum):'—';
    el('extra').hidden=!quote?.extra;
    el('extra').textContent=quote?.extra?tx.one+' +'+money(quote.extra)+' · '+tx.oneTotal+' '+money(quote.sum+quote.extra):'';
    const date=el('date').value,last=el('last').value;
    const valid=quote&&date&&date>=el('date').min&&date<='2027-12-31'&&(!last||(last>=date&&last<='2027-12-31'));
    el('text').value=valid&&el('agree').checked?[
      '[로투차 2027 · '+line.id+'] '+tx.ask,line.name+' · '+line.meet,tx.start+' '+date+(last&&last!==date?' ~ '+last:''),
      tx.pax+' '+n+' × '+money(line.base),tx.ticket+' · '+label('ticket'),tx.meal+' · '+label('meal'),
      ...rail()?[]:[tx.pick+' · '+label('pick'),tx.back+' · '+label('back')],
      tx.sum+' '+money(quote.sum),el('extra').textContent,tx.excluded,tx.agree
    ].filter(Boolean).join('\n'):'';
  }
  function showFeed(){
    const host=el('list');
    const options=matches(feed||[],line,el('date').min);
    const signature=JSON.stringify([line.id,options]);
    if(signature!==host.dataset.signature){
      host.dataset.signature=signature;
      host.replaceChildren();
      for(const row of options){
        const b=doc.createElement('button');
        b.type='button'; b.dataset.day=row.day;
        b.textContent=row.day+' · '+row.pax+['명 ',' ',' '][['ko','zh','en'].indexOf(lang)]+tx.selected;
        b.onclick=()=>{
          el('date').value=row.day;el('last').value='';el('agree').checked=false;
          updateQuote();showFeed();el('count').focus();
        };
        host.append(b);
      }
    }
    for(const b of host.children)b.setAttribute('aria-pressed',String(b.dataset.day===el('date').value&&!el('last').value));
    const status=failed?tx.fail:feed===null?tx.updating:(options.length?'':tx.empty+' ')+tx.time+' '+lastChecked;
    if(el('status').textContent!==status)el('status').textContent=status;
  }
  async function refresh(){
    if(doc.hidden||pending)return;
    pending=true;el('refresh').disabled=true;
    const controller=new AbortController(),id=win.setTimeout(()=>controller.abort(),10000);
    const oldDay=today;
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
    if(today!==oldDay)updateQuote();
    showFeed();
  }
  function choose(next){
    const priorRail=rail();
    line=next;
    for(const card of cards)card.setAttribute('aria-pressed',String(card.dataset.jRoute===line.id));
    for(const key of ['name','meet','route','fees'])el(key).textContent=line[key];
    el('solo').textContent=tx.solo+' '+money(line.base+line.extra)+' (+'+money(line.extra)+')';
    el('hotels').hidden=rail();el('prices').hidden=rail();
    el('ticket').options[2].disabled=!rail();el('ticket').options[2].hidden=!rail();
    if(rail()||priorRail)el('ticket').value=rail()?'2':'0';
    el('ticket').disabled=rail();
    el('agree').checked=false;
    updateQuote();showFeed();
  }
  for(const card of cards)card.onclick=()=>{
    const next=lines.find(t=>t.id===card.dataset.jRoute);
    if(!next||line===next)return;
    choose(next);
    const url=new URL(win.location.href);url.searchParams.set('join',line.id);
    try{win.history.replaceState(win.history.state,'',url);}catch{}
  };
  function edit(e){
    if(e.target!==el('agree')&&e.target!==el('text'))el('agree').checked=false;
    updateQuote();showFeed();
  }
  el('form').addEventListener('input',edit);
  el('form').addEventListener('change',edit);
  el('form').onsubmit=async e=>{
    e.preventDefault();updateQuote();
    if(!el('form').reportValidity()||!el('agree').checked||!el('text').value||el('copy').disabled){el('feedback').textContent=tx.invalid;return;}
    const v=draftVersion;
    try{await win.navigator.clipboard.writeText(el('text').value);if(v===draftVersion)el('feedback').textContent=tx.copied;}
    catch{if(v===draftVersion){el('feedback').textContent=tx.blocked;el('review').open=true;el('text').select();}}
  };
  el('refresh').onclick=refresh;
  choose(line);el('app').hidden=false;refresh();
  win.setInterval(refresh,30000);
  doc.addEventListener('visibilitychange',refresh);
  win.addEventListener('pageshow',refresh);
}
if(typeof document!=='undefined')attach(document,window);
