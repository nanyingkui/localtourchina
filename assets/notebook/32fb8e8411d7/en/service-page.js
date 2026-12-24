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
let fields='<div class="config-grid">'+input('date',"Service date",'date','required')+input('party',"How many are travelling?",'number','min="1" max="100" step="1" required')+'</div>';
if(id==='airport')fields+=select('direction',"Transfer direction",{pickup:"Airport to hotel · pickup",dropoff:"Hotel to airport · drop-off"})+select('route',"Hotel area",S.zones)+select('vehicleType',"Preferred vehicle",S.vehicles);
if(id==='charter')fields+=select('tourRoute',"The day’s driving route",S.routes)+'<div class="config-grid">'+select('route',"Starting hotel area",S.zones)+select('endZone',"Final hotel area",S.zones)+'</div>'+select('vehicleType',"Preferred vehicle",S.vehicles);
if(id==='guide')fields+='<div class="config-grid">'+input('days',"Consecutive days",'number','min="1" max="31" step="1" required')+input('hours',"Hours each day",'number','min="1" max="12" step="1" required')+'</div>'+input('startTime',"Preferred daily start time",'time','required')+select('preference',"Guide preference",{any:"General Korean-speaking sightseeing guide",owner:"Request the LocalTourChina operator · check availability"});
document.querySelector('#service-quote').innerHTML=`<form id="service-config-form">${fields}<button type="submit" class="primary config-submit">${id==='guide'?"Calculate guide cost":"Check vehicle fare for these choices"}</button></form><div id="service-price-box" aria-live="polite"></div><a class="primary" data-service-consult href="service-consultation.html?service=${id}">Ask with these details</a><p class="small">If the date is undecided, you can inquire without checking a fare. Changing your choices clears the old price so it can be checked again.</p>`;
const form=document.querySelector('#service-config-form'),box=document.querySelector('#service-price-box');for(const el of form.elements)if(el.name)el.value=state.fields[el.name]||'';
if(!form.elements.party.validity.valid && location.hash==='#service-config'){
 form.elements.party.focus();
 form.elements.party.reportValidity();
}
const paint=()=>{box.innerHTML=S.priceHTML(state);document.querySelector('#service-bottom-price').textContent=S.valid(state)?(id==='guide'?"Guide base fee ":"All vehicles ")+(id==='guide'?S.won(state.quote.totalKRW):window.Notebook.transportMoney(state.quote)):"Check price by date and options";};
function saveFields(clear=true){for(const el of form.elements)if(el.name)state.fields[el.name]=el.name==='party'?(S.partySize(el.value)??el.value):el.value;if(clear){pending++;controller?.abort();state.quote=null;}S.save(state);paint();}
form.addEventListener('input',()=>saveFields());form.addEventListener('change',()=>saveFields());
form.addEventListener('submit',async e=>{e.preventDefault();saveFields();const requestKey=S.key(state),epoch=++pending;
 if(id==='guide'){const n=Number(state.fields.party),days=Number(state.fields.days),hours=Number(state.fields.hours);if(n>12||!Number.isInteger(days)||!Number.isInteger(hours)){box.innerHTML="<div class=\"service-price\"><b>These conditions need a separate quote.</b><p>Groups of 13+ or changes to days and hours are calculated after reviewing the actual request.</p></div>";return;}state.quote={key:requestKey,totalKRW:window.Notebook.data.catalog['local-guide'].pricing.standard_daily_krw*days,extraKRW:Math.max(0,hours-window.Notebook.data.catalog['local-guide'].pricing.included_hours)*window.Notebook.data.catalog['local-guide'].pricing.overtime_direct_krw*days};S.save(state);paint();return;}
 box.innerHTML="<div class=\"service-price\"><b>Checking the fare for your date.</b><p>We’ll show the total for the vehicles.</p></div>";controller=new AbortController();
 try{const response=await window.Notebook.api('/api/transport/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(S.conditions(state)),signal:controller.signal});const result=await response.json();if(epoch!==pending||requestKey!==S.key(state))return;if(!response.ok||result.status!=='ok'||!Number.isFinite(result.quote?.totalKRW))throw new Error('unavailable');state.quote={...result.quote,key:requestKey};S.save(state);if(!S.valid(state))throw new Error('expired');paint();}catch(error){if(error.name==='AbortError'||epoch!==pending)return;state.quote=null;S.save(state);box.innerHTML="<div class=\"service-price\"><b>We couldn’t check the price just now.</b><p>Try again, or inquire with your current choices. We won’t apply an old price to the new conditions.</p></div>";}
});
document.querySelectorAll('[data-service-consult]').forEach(a=>a.addEventListener('click',event=>{
 const party=form.elements.party;
 if(!party.reportValidity()){
  event.preventDefault();party.focus();return;
 }
 saveFields(false);
}));const restoring=S.refresh(state);paint();restoring.then(paint);
})();
