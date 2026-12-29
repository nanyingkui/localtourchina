// Each day is an independent private tour. The browser never calculates rates,
// books inventory, sends an enquiry or stores a visitor's selections.
const dayTours=['forest','tianmen','canyon'];
export function nextDay(date,steps=1){
  return new Date(Date.parse(date+'T00:00:00Z')+steps*86400000).toISOString().slice(0,10);
}
export function chinaDate(now=Date.now()){
  return new Date(now+8*3600000).toISOString().slice(0,10);
}
function calendarDay(value){
  return typeof value==='string'&&/^\d{4}-\d\d-\d\d$/.test(value)
    &&Number.isFinite(Date.parse(value))&&nextDay(value,0)===value;
}
function latestStart(today,count){return nextDay(today,730-(count-1));}
export async function quoteDays({date,party,zone,routes,days=routes?.length??2},request,today=chinaDate()){
  routes=routes===undefined?dayTours.slice(0,days):routes;
  if(!Number.isInteger(days)||days<1||days>dayTours.length||!Array.isArray(routes)||routes.length!==days||
    new Set(routes).size!==days||!Array.from(routes).every(id=>dayTours.includes(id))||
    !Number.isInteger(party)||party<2||party>7||!['city','wulingyuan'].includes(zone)||
    !calendarDay(date)||!calendarDay(today)||date<today||date>latestStart(today,days))throw Error('conditions');
  const rows=await Promise.all(routes.map(async(productId,i)=>{
    const conditions={date:nextDay(date,i),party,mode:'private',vehicleType:'car9',route:zone,endZone:zone};
    const data={productId,conditions};
    let response=await request(data);
    // One retry for a transient rate refresh, never for invalid conditions,
    // expiry, capacity or a manual review. Still validate the entire set.
    if(response?.status==='fx_pending')response=await request(data);
    if(response?.status==='fx_pending')throw Error('fx_pending');
    const {status,quote:q}=response;
    if(status!=='ok'||q?.basis!=='transport-server'||q.productId!==productId||q.party!==party||q.unit!=='person'||
       !Number.isSafeInteger(q.unitKRW)||q.unitKRW<=0||!Number.isSafeInteger(q.totalKRW)||q.unitKRW*party!==q.totalKRW||
       q.sharedExample!==false||q.fleet?.car9!==1||Object.keys(q.fleet).length!==1||
       !Number.isSafeInteger(q.pricingRevision)||q.pricingRevision<(party===2?9:1)||
       !calendarDay(q.quoteFx?.date)||q.quoteFx.date>today||q.quoteFx.date<nextDay(today,-7)||
       !calendarDay(q.expiresOn)||q.expiresOn<today||
       ('perPersonKRW' in q&&q.perPersonKRW!==q.unitKRW)||('guideCount' in q&&q.guideCount!==1)||
       ('overnight' in q&&q.overnight!==false)||
       (q.prices?.KRW&&(q.prices.KRW.unit!==q.unitKRW||q.prices.KRW.total!==q.totalKRW))||
       Object.entries(conditions).some(([k,v])=>(k in q&&q[k]!==v)||(q.conditions&&k in q.conditions&&q.conditions[k]!==v)))
      throw Error('pending');
    return {date:conditions.date,price:q.unitKRW,expires:q.expiresOn,revision:q.pricingRevision,fx:q.quoteFx.date};
  }));
  if(rows.some(row=>row.revision!==rows[0].revision||row.fx!==rows[0].fx))throw Error('changed');
  const unit=rows.reduce((sum,row)=>sum+row.price,0);
  if(!Number.isSafeInteger(unit*party))throw Error('pending');
  return {rows,unit,total:unit*party,expires:rows.map(row=>row.expires).sort()[0]};
}
// Preserve the original two-day quote contract and row shape.
export function quotePair({date,party,zone},request,today=chinaDate()){
  return quoteDays({date,party,zone,days:2},request,today);
}

// A rate request carries the pricing system's vehicle parameter only.
// Use the actual itinerary and party size for the public transport scope.
export function transportNote(lang,party,routes){
  const t=(ko,zh,en)=>({ko,zh,en})[lang];
  const notes=[t('일정 내 이동비는 포함돼요.','行程内交通费已含。','Transport costs for the listed itinerary are included.')];
  if(party===2){
    const stops=routes.filter(id=>id==='forest'||id==='tianmen')
      .map(id=>id==='forest'?t('삼림공원','森林公园','Forest Park'):t('천문산','天门山','Tianmen Mountain'))
      .join(t('·','、',' and '));
    if(stops)notes.push(t('두 분이 '+stops+' 코스를 이용하실 때는 가까운 구간에 차량을 호출해 드릴 수 있어요.',
      '两人游览'+stops+'时，短途可安排叫车。','For two guests, we may book rides for short transfers on the '+stops+' '+(routes.includes('forest')&&routes.includes('tianmen')?'routes.':'route.')));
  }
  if(routes.includes('canyon'))notes.push(t('대협곡 코스는 가이드가 운전을 겸할 수 있어요.',
    '大峡谷路线可安排司机兼导游。','The Grand Canyon route may use a driver-guide.'));
  notes.push(t('이동 방법은 인원과 동선에 맞춰 확인해요.','具体交通安排按人数和路线确认。','We confirm transport based on group size and route.'));
  return notes.join(lang==='zh'?'':' ');
}

function setup(panel){
  const lang=document.documentElement.lang.split('-')[0];
  const t=(ko,zh,en)=>({ko,zh,en})[lang];
  const el=name=>panel.querySelector('[data-pair-'+name+']');
  const dateField=el('date'),partyField=el('party'),zoneField=el('zone'),check=el('check');
  const status=el('status'),result=el('result'),copy=el('copy'),fallback=el('fallback');
  const durations=Array.from(panel.querySelectorAll('[data-pair-days]'));
  const fields=Array.from(panel.querySelectorAll('[data-pair-route]'));
  const params=new URLSearchParams(location.search);
  const count=()=>Number(durations.find(r=>r.checked).value);
  const chosen=()=>fields.slice(0,count());
  const selectedDays=params.get('days')??'2',selectedParty=params.get('partySize')??'2';
  const initial=durations.find(r=>r.value===selectedDays);
  if(initial)initial.checked=true;
  partyField.value=/^[2-7]$/.test(selectedParty)?selectedParty:'';
  const money=value=>'₩'+value.toLocaleString('en-US');
  let pending,recalculate,draft='',previous=fields.map(f=>f.value);
  function reset(){
    clearTimeout(recalculate);
    pending?.abort();
    pending=null;draft='';
    check.disabled=false;
    status.textContent='';result.hidden=true;fallback.hidden=true;fallback.value='';
    for(const key of ['total','lines','expiry','copy-status'])el(key).textContent='';
  }
  function refresh(changed){
    reset();
    // Selecting a route already on another day swaps the two, keeping every
    // combination valid and letting travellers rearrange a three-day trip.
    if(fields.includes(changed)){
      const other=fields.find(f=>f!==changed&&f.value===changed.value);
      if(other)other.value=previous[fields.indexOf(changed)];
      previous=fields.map(f=>f.value);
    }
    dateField.min=chinaDate();
    dateField.max=latestStart(dateField.min,count());
    const routes=chosen().map(f=>f.value);
    el('transport').textContent=transportNote(lang,Number(partyField.value),routes);
    const guide=el('guide');
    const url=new URL(guide.href,location.href);
    if(partyField.value)url.searchParams.set('partySize',partyField.value);
    else url.searchParams.delete('partySize');
    url.searchParams.set('days',count());
    guide.href=url.pathname+url.search+url.hash;
    fields.forEach((f,i)=>{f.parentElement.hidden=i>=count();f.disabled=i>=count()});
    const inclusions=el('inclusions');
    for(const item of Array.from(inclusions.children))item.hidden=!routes.includes(item.dataset.pairInclusion);
    for(const route of routes)inclusions.append(inclusions.querySelector('[data-pair-inclusion="'+route+'"]'));
    inclusions.hidden=false;
    if(!partyField.value)status.textContent=t('성인 2~7명을 선택하거나 다른 인원은 문의해 주세요.','请选择 2–7 位成人，其他人数请另询。','Select 2–7 adults or enquire for another group size.');
  }
  function changed(e){
    refresh(e.target);
    if(partyField.value&&dateField.validity.valid)recalculate=setTimeout(calculate,450);
  }
  panel.addEventListener('input',changed);
  panel.addEventListener('change',changed);
  async function calculate(){
    reset();
    const today=chinaDate(),days=count();
    dateField.min=today;
    dateField.max=latestStart(today,days);
    if(!partyField.reportValidity()||!dateField.reportValidity())return;
    const party=Number(partyField.value),zone=zoneField.value;
    const example=!dateField.value,date=dateField.value||nextDay(today,14);
    const routes=chosen().map(f=>f.value);
    const names=chosen().map(f=>f.selectedOptions[0].dataset.tourName);
    const controller=new AbortController();
    pending=controller;check.disabled=true;
    status.textContent=t('날짜별 요금을 확인하고 있어요.','正在查询每日费用。','Checking daily prices…');
    const timer=setTimeout(()=>controller.abort(),15000);
    try{
      const {runtimeFetch}=await import('/assets/runtime-api.mjs');
      const quote=await quoteDays({date,party,zone,routes,days},async data=>{
        const res=await runtimeFetch('/api/transport/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:controller.signal});
        if(!res.ok)throw Error('unavailable');
        return res.json();
      },today);
      if(pending!==controller)return;
      if(controller.signal.aborted||today!==chinaDate())throw Error('changed');
      const lines=quote.rows.map((r,i)=>[r.date,names[i],money(r.price)].join(' · '));
      const each=t('1인 '+days+'일 요금 ',days+'天每人 ',days===1?'Per person ':'Per person for '+days+' days ')+money(quote.unit);
      const total=t(party+'명 합계 ',party+'人合计 ','Total for '+party+' guests ')+money(quote.total);
      const basis=t('날짜별 1인 요금 · ','每日每人 · ','Daily price per person · ')+zoneField.selectedOptions[0].textContent;
      const title=example?t('날짜 미정 · 예시 요금','日期未定 · 示例价格','Dates undecided · Example prices'):t('선택한 날짜의 예상 요금','所选日期参考价','Estimate for selected dates');
      status.textContent=title;
      el('lines').textContent=[basis,...lines].join('\n');
      el('total').textContent=total+'\n'+each;
      el('expiry').textContent=t('견적 유효일 ','参考价有效至 ','Estimate valid through ')+quote.expires;
      const itinerary=Array.from(el('inclusions').children).filter(li=>!li.hidden).map(li=>li.textContent);
      draft=[t('장가계 단독 투어 '+days+'일 문의드려요.','想咨询张家界 '+days+' 天独立游。','I’m interested in '+days+(days===1?' private day tour':' private day tours')+' in Zhangjiajie.'),title,total,each,basis,...lines,el('expiry').textContent,
        el('scope').textContent,el('transport').textContent,...itinerary,el('terms').textContent,t('예약 가능 여부와 현장에서 따로 낼 비용, 취소 조건도 확인해 주세요.','请确认可订情况、现场另付费用和退改条件。','Please check availability, on-site extras and cancellation terms.')].join('\n');
      result.hidden=false;
    }catch(error){
      controller.abort();
      if(pending===controller)status.textContent=error.message==='fx_pending'
       ?t('환율을 확인하고 있어요. 잠시 후 요금을 다시 확인해 주세요.','正在更新汇率，请稍后重新查询。','Exchange rates are being updated. Please try again shortly.')
       :t('전체 요금을 확인하지 못했어요. 다시 계산하거나 날짜별로 문의해 주세요.','未能核实全部费用。请重新查询或按日期咨询。','We could not confirm every price. Retry or ask about your dates.');
    }finally{
      clearTimeout(timer);
      if(pending===controller){check.disabled=false;pending=null;}
    }
  }
  check.addEventListener('click',calculate);
  copy.addEventListener('click',async()=>{
    if(!draft)return;
    const message=draft;
    try{
      await navigator.clipboard.writeText(message);
      if(draft===message)el('copy-status').textContent=t('복사했어요. 채팅창에 붙여 넣어 보내 주세요.','已复制，请粘贴到聊天窗口发送。','Copied. Paste into the chat to send.');
    }catch{
      if(draft!==message)return;
      fallback.hidden=false;fallback.value=message;fallback.select();
      el('copy-status').textContent=t('아래 글을 직접 복사해 주세요.','请手动复制下方文字。','Copy the message below.');
    }
  });
  refresh();
  el('form').hidden=false;
  if(location.hash==='#two-days')panel.scrollIntoView({block:'start'});
  if(initial&&partyField.value)calculate();
}
if(typeof document!=='undefined'){
  const panel=document.querySelector('[data-two-days]');
  if(panel)setup(panel);
}
