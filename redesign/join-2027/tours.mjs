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
export function attach(doc,win){
  const el=id=>doc.getElementById('ltj-'+id);
  const {lines,tx,lang,prices}=JSON.parse(el('data').textContent);
  const search=new URLSearchParams(win.location.search);
  const cards=Array.from(doc.querySelectorAll('[data-j-route]'));
  const boxes=Array.from(el('passes').querySelectorAll('[data-passes]'));
  const selected=name=>el('form').querySelector('input[name="ltj-'+name+'"]:checked')?.value;
  const size=n=>n===1&&lang==='en'?'1 guest':n+tx.guests;
  let line=lines.find(t=>t.id===search.get('join'))||lines[0];
  let feed=null,failed=false,today=cnDay(),lastChecked='',pending=false,draftVersion=0;
  const rail=()=>line.id==='furong';
  const party=Number(search.get('partySize'));
  if(Number.isInteger(party)&&party>0&&party<=99)el('adult').value=String(party);
  function updateDates(){
    const first=earliest(today,line.lead);
    el('date').min=first;
    el('last').min=el('date').value>=first?el('date').value:first;
    el('copy').disabled=first>'2027-12-31';
    el('limit').textContent=el('copy').disabled?tx.closed:tx.deadline+line.lead+tx.lead;
  }
  function row(label,value){
    const div=doc.createElement('div');
    div.className='ltj-row';
    const title=doc.createElement('span'),amount=doc.createElement('b');
    title.textContent=label;amount.textContent=value;div.append(title,amount);
    el('lines').append(div);
  }
  function updateQuote(){
    draftVersion++;
    updateDates();
    el('feedback').textContent=tx.explainer;
    el('text').value='';
    const id=line.id,key=selected('pass-'+id);
    const counts=Object.fromEntries(ages.map(k=>[k,el(k).valueAsNumber]));
    const n=Object.values(counts).reduce((s,x)=>s+x,0);
    const meal=el('meal').checked?15000:0,pick=rail()?0:Number(selected('pick')),back=rail()?0:Number(selected('back'));
    const q=fullQuote(prices,line,key,counts,meal,pick,back);
    const box=boxes.find(b=>!b.hidden);
    const validGuests=Number.isInteger(n)&&n>0&&n<=99&&Object.values(counts).every(x=>Number.isInteger(x)&&x>=0);
    el('error').hidden=validGuests;
    el('pax').textContent=validGuests?size(n):'—';
    el('ages').querySelector('summary').textContent=validGuests&&n>counts.adult?tx.age+' · '+size(n-counts.adult):tx.other;
    for(const b of doc.querySelectorAll('[data-delta]')){
      const value=counts[b.dataset.age];
      b.disabled=+b.dataset.delta<0?value<=0:n>=99;
    }
    el('price-label').textContent=rail()?'':validGuests?tx.partyRates+' · '+size(n):'';
    for(const button of box.querySelectorAll('[data-key]')){
      const k=button.dataset.key,price=ticketQuote(prices,id,k,counts);
      const input=button.querySelector('input');
      input.disabled=!price&&validGuests;
      button.classList.toggle('ltj-on',k===key);
      button.querySelector('[data-price]').textContent=['own','site'].includes(k)?'':!validGuests?'—':price?money(price.sum):tx.pending;
      if(k==='all'){
        const two=ticketQuote(prices,id,'two',counts);
        button.querySelector('[data-diff]').textContent=two&&price&&price.sum>two.sum?tx.diff+' +'+money(price.sum-two.sum):'';
      }
    }
    el('warn').textContent=id==='forest'&&['own','basic'].includes(key)?tx.forestWarn:id==='canyon'?tx.canyonWarn:'';
    el('opt-sum').textContent=validGuests&&(meal+pick+back)?'+'+money(n*(meal+pick+back)):tx.optional;
    const label=key==='site'?tx.tk2:tx[key];
    const extra=[key==='own'?tx.ownShort:'',tx[id+'Out'],id==='forest'&&key==='basic'?tx.forestWarn:'',id==='canyon'?tx.taxes:''].filter(Boolean);
    const omitted=[];
    if(!meal)omitted.push(tx.mealOut);
    if(!rail()&&(!pick||!back))omitted.push(pick?tx.back:back?tx.pick:tx.groundOut);
    if(omitted.length)extra.push(tx.exclude+' · '+omitted.join(' / '));
    el('exclusions').replaceChildren(...extra.map(t=>{const s=doc.createElement('small');s.textContent=t;return s;}));
    el('caption').textContent=n===1?tx.normal:tx.sum+(validGuests?' · '+size(n):'');
    el('sum').textContent=q?money(q.sum):validGuests?tx.pending:'—';
    el('running').textContent=q?.extra?tx.compact+' '+money(q.sum)+'  ·  '+tx.alone+' '+money(q.solo):el('caption').textContent+' '+el('sum').textContent;
    el('each').textContent=q&&n>1&&q.rows.length<=1?tx.each+' '+money(q.sum/n):'';
    el('extra').hidden=!q?.extra;
    el('lines').replaceChildren();
    if(!q){el('copy').disabled=true;return;}
    el('one').textContent=tx.solo+' ('+tx.extra+' +'+money(q.extra)+')';
    el('max').textContent=q.extra?money(q.solo):'';
    const parts=[];
    function item(t,v){row(t,v);parts.push(t+'  '+v);}
    item(tx.base+' · '+money(line.base)+' × '+n,money(line.base*n));
    item(label,q.rows.length?money(q.admission):'—');
    if(q.rows.length){
      const linesByAge=q.rows.map(x=>tx[x.age]+' '+money(x.price)+' × '+x.count).join(' · ');
      if(n>1||q.rows[0].age!=='adult'){
        const detail=doc.createElement('small');detail.textContent=linesByAge;el('lines').append(detail);
      }
      parts.push(linesByAge);
    }
    if(meal)item(tx.meal+' · '+money(meal)+' × '+n,money(meal*n));
    for(const [direction,amount] of [[tx.pick,pick],[tx.back,back]]){
      if(amount)item(direction+' · '+(amount===5000?tx.local:tx.cross)+' · '+money(amount)+' × '+n,money(amount*n));
    }
    const date=el('date').value,last=el('last').value;
    const valid=date&&date>=el('date').min&&date<='2027-12-31'&&(!last||(last>=date&&last<='2027-12-31'));
    if(valid&&el('agree').checked){
      el('text').value=[
        '[로투차 2027 · '+id+'] '+tx.ask,line.name+' · '+line.meet,tx.start+' '+date+(last&&last!==date?' ~ '+last:''),
        tx.pax+' '+size(n)+' · '+ages.filter(k=>counts[k]).map(k=>tx[k]+' × '+counts[k]).join(' / '),
        tx.incl+' · '+tx.guide+' · '+tx[id+'In'],...parts,
        el('caption').textContent+' '+money(q.sum),q.extra?el('one').textContent+' '+money(q.solo):'',
        ...extra,tx.agree,tx.when
      ].filter(Boolean).join('\n');
    }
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
        b.textContent=row.day+' · '+size(row.pax)+' '+tx.selected;
        b.onclick=()=>{
          el('date').value=row.day;el('last').value='';el('agree').checked=false;
          updateQuote();showFeed();el('date').focus();
        };
        host.append(b);
      }
    }
    for(const b of host.children)b.setAttribute('aria-pressed',String(b.dataset.day===el('date').value&&!el('last').value));
    const status=failed?tx.fail:feed===null?tx.updating:(options.length?tx.note+' ':tx.empty+' ')+tx.time+' '+lastChecked;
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
    line=next;
    for(const card of cards)card.setAttribute('aria-pressed',String(card.dataset.jRoute===line.id));
    for(const k of ['name','meet','route','fees'])el(k).textContent=line[k];
    const hours={forest:'6–7',tianmen:'4–5',canyon:'7–8',furong:'7'}[line.id];
    el('in').textContent=hours+' '+tx.timeUnit+' · '+tx[line.id+'In'];
    el('hotels').hidden=rail();
    el('opt-title').textContent=rail()?tx.meal:tx.options;
    el('common').textContent=line.id==='forest'?tx.forestCommon:'';
    for(const box of boxes){
      box.hidden=box.dataset.passes!==line.id;
      for(const input of box.querySelectorAll('input'))input.disabled=box.hidden;
    }
    el('agree').checked=false;
    if(el('date').value&&el('date').value<earliest(today,line.lead)){
      el('date').value='';el('last').value='';
    }
    updateQuote();showFeed();
  }
  for(const b of doc.querySelectorAll('[data-delta]'))b.onclick=()=>{
    const guest=el(b.dataset.age);
    guest.value=String(Math.max(0,Math.min(99,(guest.valueAsNumber||0)+Number(b.dataset.delta))));
    edit({target:guest});
  };
  el('flex').addEventListener('toggle',()=>{
    if(!el('flex').open&&el('last').value){el('last').value='';edit({target:el('last')});}
  });
  el('date').addEventListener('input',()=>{if(el('last').value<el('date').value)el('last').value='';});
  el('ages').addEventListener('invalid',()=>{el('ages').open=true;},true);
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
