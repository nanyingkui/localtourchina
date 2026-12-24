// Combine two independently confirmed public quotes. No local price table,
// session identifiers, form storage or reservation requests.
export function nextDay(date,steps=1){
  return new Date(Date.parse(date+'T00:00:00Z')+steps*86400000).toISOString().slice(0,10);
}
export function chinaDate(now=Date.now()){
  return new Date(now+8*3600000).toISOString().slice(0,10);
}
export async function quotePair({date,party,zone},request,today=chinaDate()){
  if(!Number.isInteger(party)||party<2||party>7||!['city','wulingyuan'].includes(zone)
    ||!/^\d{4}-\d\d-\d\d$/.test(date)||date<today||date>nextDay(today,729)||nextDay(date,0)!==date) throw Error('conditions');
  const rows=await Promise.all(['forest','tianmen'].map(async(productId,i)=>{
    const conditions={date:nextDay(date,i),party,mode:'private',vehicleType:'car9',route:zone,endZone:zone};
    const {status,quote:q}=await request({productId,conditions});
    if(status!=='ok'||q?.basis!=='transport-server'||q.productId!==productId||q.party!==party||q.unit!=='person'||
       !Number.isSafeInteger(q.unitKRW)||q.unitKRW<=0||q.unitKRW*party!==q.totalKRW||
       q.sharedExample!==false||q.fleet?.car9!==1||!q.pricingRevision||!q.quoteFx?.date||
       !/^\d{4}-\d\d-\d\d$/.test(q.expiresOn)||q.expiresOn<today)throw Error('pending');
    return {date:conditions.date,price:q.unitKRW,expires:q.expiresOn,revision:q.pricingRevision,fx:q.quoteFx.date};
  }));
  const [a,b]=rows;
  if(a.revision!==b.revision||a.fx!==b.fx)throw Error('changed');
  const unit=a.price+b.price;
  return {rows,unit,total:unit*party,expires:a.expires<b.expires?a.expires:b.expires};
}
function setup(panel){
  const lang=document.documentElement.lang.split('-')[0];
  const t=(ko,zh,en)=>({ko,zh,en})[lang];
  const el=name=>panel.querySelector('[data-pair-'+name+']');
  const dateField=el('date'),partyField=el('party'),zoneField=el('zone'),check=el('check');
  const status=el('status'),result=el('result'),copy=el('copy'),fallback=el('fallback');
  const n=Number(new URLSearchParams(location.search).get('partySize'));
  const valid=n>=2&&n<=7&&Number.isInteger(n);
  if(valid)partyField.value=String(n);
  if(n&&!valid)partyField.value='';
  dateField.min=chinaDate();
  dateField.max=nextDay(dateField.min,729);
  const money=value=>'₩'+value.toLocaleString('en-US');
  let pending,draft='';
  function reset(){
    pending?.abort();
    pending=null;draft='';
    check.disabled=false;
    status.textContent='';result.hidden=true;fallback.hidden=true;fallback.value='';
    el('copy-status').textContent='';
  }
  panel.addEventListener('input',reset);
  panel.addEventListener('change',reset);
  check.addEventListener('click',async()=>{
    reset();
    if(!partyField.reportValidity()||!dateField.reportValidity())return;
    const party=Number(partyField.value),zone=zoneField.value;
    const date=dateField.value||nextDay(chinaDate(),14);
    const controller=new AbortController();
    pending=controller;check.disabled=true;
    status.textContent=t('이틀 요금을 확인하고 있어요.','正在查询两天的费用。','Checking both days…');
    const timer=setTimeout(()=>controller.abort(),15000);
    try{
      const {runtimeFetch}=await import('/assets/runtime-api.mjs');
      const pair=await quotePair({date,party,zone},async data=>{
        const res=await runtimeFetch('/api/transport/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:controller.signal});
        if(!res.ok)throw Error('unavailable');
        return res.json();
      });
      if(pending!==controller)return;
      const itinerary=[t('삼림공원과 저녁 공연','森林公园和晚场演出','Forest Park and evening show'),t('천문산','天门山','Tianmen Mountain')];
      const days=pair.rows.map((r,i)=>[r.date,itinerary[i],money(r.price)].join(' · '));
      const each=t('1인 이틀 합계 ','两天每人 ','Both days per person ')+money(pair.unit);
      const total=t(party+'명 합계 ',party+'人合计 ','Total for '+party+' guests ')+money(pair.total);
      const basis=t('1인 기준 · ','以下为每人费用 · ','Per person · ')+zoneField.selectedOptions[0].textContent;
      const title=dateField.value?t('선택한 날짜의 예상 요금','所选日期参考价','Estimate for selected dates'):t('날짜 미정 · 예시 요금','日期未定 · 示例价格','Dates undecided · Example prices');
      status.textContent=title;
      el('lines').textContent=[basis,...days].join('\n');
      el('total').textContent=each+'\n'+total;
      el('expiry').textContent=t('견적 유효일 ','参考价有效至 ','Estimate valid through ')+pair.expires;
      draft=[t('장가계 단독 투어 이틀 문의드려요.','想咨询张家界两天独立游。','I’m interested in two private day tours in Zhangjiajie.'),title,basis,...days,each,total,el('expiry').textContent,
        el('scope').textContent,t('예약 가능 여부와 현장에서 따로 낼 비용, 취소 조건도 확인해 주세요.','请确认可订情况、现场另付费用和退改条件。','Please check availability, on-site extras and cancellation terms.')].join('\n');
      result.hidden=false;
    }catch{
      if(pending===controller)status.textContent=t('두 날짜의 요금을 함께 확인하지 못했어요. 아래에서 하루씩 확인하거나 문의해 주세요.','未能同时确认两天的价格。请在下方单查每一天或咨询。','Both prices are needed. Check the individual tours below or contact us.');
    }finally{
      clearTimeout(timer);
      if(pending===controller){check.disabled=false;pending=null;}
    }
  });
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
  panel.hidden=false;
  if(location.hash==='#two-days')panel.scrollIntoView({block:'start'});
}
if(typeof document!=='undefined'){
  const panel=document.querySelector('[data-two-days]');
  if(panel)setup(panel);
}
