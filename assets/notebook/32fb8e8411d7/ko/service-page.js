(()=>{
const S=window.Services,id=document.body.dataset.service;let state=S.read(id),pending=0,controller;
if(id==='guide'){
 const query=new URLSearchParams(location.search);
 const party=query.get('partySize'),days=query.get('days');
 if(/^[2-7]$/.test(party)){
  state.fields.party=party;
  state.fields.days=/^[1-3]$/.test(days)?days:'1';
  if(!S.valid(state))state.quote=null;
 }
}
if(new URLSearchParams(location.search).get('view')==='full')document.body.classList.add('full-view');
const direction=new URLSearchParams(location.search).get('direction');if(id==='airport'&&['pickup','dropoff'].includes(direction)&&state.fields.direction!==direction){state.fields.direction=direction;state.quote=null;S.save(state);}
const select=(name,label,options)=>`<label>${label}<select name="${name}">${Object.entries(options).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>`;
const input=(name,label,type='text',extra='')=>`<label>${label}<input name="${name}" type="${type}" ${extra}></label>`;
let fields='<div class="config-grid">'+input('date','이용 날짜','date','required')+input('party','함께 가는 인원','number','min="1" max="100" step="1" required')+'</div>';
if(id==='airport')fields+=select('direction','이동 방향',{pickup:'공항에서 호텔로 · 픽업',dropoff:'호텔에서 공항으로 · 샌딩'})+select('route','호텔이 있는 구역',S.zones)+select('vehicleType','희망 차량',S.vehicles);
if(id==='charter')fields+=select('tourRoute','이 날의 이동 동선',S.routes)+'<div class="config-grid">'+select('route','출발 숙소 구역',S.zones)+select('endZone','마지막 숙소 구역',S.zones)+'</div>'+select('vehicleType','희망 차량',S.vehicles);
if(id==='guide')fields+='<div class="config-grid">'+input('days','연속 이용 일수','number','min="1" max="31" step="1" required')+input('hours','매일 이용 시간','number','min="1" max="12" step="1" required')+'</div>'+input('startTime','매일 시작 희망 시각','time','required')+select('preference','가이드 희망',{any:'일반 한국어 관광 가이드',owner:'로투차 운영자 지정 희망 · 일정 확인'});
document.querySelector('#service-quote').innerHTML=`<form id="service-config-form">${fields}<button type="submit" class="primary config-submit">${id==='guide'?'가이드 비용 계산하기':'선택한 조건으로 차량 요금 확인'}</button></form><div id="service-price-box" aria-live="polite"></div><a class="primary" data-service-consult href="service-consultation.html?service=${id}">선택한 조건으로 문의</a><p class="small">날짜가 미정이라면 요금 조회 없이 문의할 수 있어요. 조건을 바꾸면 이전 금액은 지우고 다시 확인합니다.</p>`;
const form=document.querySelector('#service-config-form'),box=document.querySelector('#service-price-box');for(const el of form.elements)if(el.name)el.value=state.fields[el.name]||'';
if(!form.elements.party.validity.valid && location.hash==='#service-config'){
 form.elements.party.focus();
 form.elements.party.reportValidity();
}
const paint=()=>{box.innerHTML=S.priceHTML(state);document.querySelector('#service-bottom-price').textContent=S.valid(state)?(id==='guide'?'가이드 기본금액 ':'차량 전체 ')+(id==='guide'?S.won(state.quote.totalKRW):window.Notebook.transportMoney(state.quote)):'날짜·조건으로 요금 확인';};
function saveFields(clear=true){for(const el of form.elements)if(el.name)state.fields[el.name]=el.name==='party'?(S.partySize(el.value)??el.value):el.value;if(clear){pending++;controller?.abort();state.quote=null;}S.save(state);paint();}
form.addEventListener('input',()=>saveFields());form.addEventListener('change',()=>saveFields());
form.addEventListener('submit',async e=>{e.preventDefault();saveFields();const requestKey=S.key(state),epoch=++pending;
 if(id==='guide'){const n=Number(state.fields.party),days=Number(state.fields.days),hours=Number(state.fields.hours);if(n>12||!Number.isInteger(days)||!Number.isInteger(hours)){box.innerHTML='<div class="service-price"><b>이 조건은 별도 견적이에요.</b><p>13명 이상 또는 일정·시간 조정은 실제 요청을 확인한 뒤 계산합니다.</p></div>';return;}state.quote={key:requestKey,totalKRW:window.Notebook.data.catalog['local-guide'].pricing.standard_daily_krw*days,extraKRW:Math.max(0,hours-window.Notebook.data.catalog['local-guide'].pricing.included_hours)*window.Notebook.data.catalog['local-guide'].pricing.overtime_direct_krw*days};S.save(state);paint();return;}
 box.innerHTML='<div class="service-price"><b>선택한 날짜의 요금을 확인하고 있어요.</b><p>차량 전체 금액으로 안내합니다.</p></div>';controller=new AbortController();
 try{const response=await window.Notebook.api('/api/transport/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(S.conditions(state)),signal:controller.signal});const result=await response.json();if(epoch!==pending||requestKey!==S.key(state))return;if(!response.ok||result.status!=='ok'||!Number.isFinite(result.quote?.totalKRW))throw new Error('unavailable');state.quote={...result.quote,key:requestKey};S.save(state);if(!S.valid(state))throw new Error('expired');paint();}catch(error){if(error.name==='AbortError'||epoch!==pending)return;state.quote=null;S.save(state);box.innerHTML='<div class="service-price"><b>지금은 금액을 확인하지 못했어요.</b><p>다시 조회하거나, 선택한 조건 그대로 문의해 주세요. 이전 금액을 그대로 적용하지 않습니다.</p></div>';}
});
document.querySelectorAll('[data-service-consult]').forEach(a=>a.addEventListener('click',event=>{
 const party=form.elements.party;
 if(!party.reportValidity()){
  event.preventDefault();party.focus();return;
 }
 saveFields(false);
}));const restoring=S.refresh(state);paint();restoring.then(paint);
})();
