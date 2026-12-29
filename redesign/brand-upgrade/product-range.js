(() => {
 'use strict';
 const dataNode=document.querySelector('[data-product-range-data]');
 if(!dataNode)return;
 let data;try{data=JSON.parse(dataNode.textContent);}catch{return;}
 const lang=data.lang,prefix=lang==='ko'?'/':'/'+lang+'/';
 const validN=n=>['3','4','5'].includes(String(n))?Number(n):4;
 const validT=t=>['classic','select','premium'].includes(t)?t:'select';
 const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const t=(ko,zh,en)=>({ko,zh,en})[lang]||ko;
 const range=document.querySelector('[data-product-range]');
 const inquiry=(n,tier)=>prefix+`consultation.html?trip=custom&planNights=${n}&planTier=${tier}`;
 function updateLanguageLinks(n,tier,consult=false){
  for(const a of document.querySelectorAll('[data-journey-language]')){
   const u=new URL(a.dataset.journeyLanguagePath||a.href,location.href);
   if(consult && n<5 && new URLSearchParams(location.search).get('route')==='furong')u.searchParams.set('route','furong');
   if(consult && n===5 && new URLSearchParams(location.search).get('route')==='scenery')u.searchParams.set('route','scenery');
   if(consult && new URLSearchParams(location.search).get('hotel')==='preferred')u.searchParams.set('hotel','preferred');
   if(consult){u.searchParams.set('trip','custom');u.searchParams.set('planNights',n);u.searchParams.set('planTier',tier);}
   else{u.searchParams.set('duration',n);u.searchParams.set('tier',tier);}
   const partySize=new URLSearchParams(location.search).get('partySize');
   if(/^(?:[1-9]|10|11)$/.test(partySize))u.searchParams.set('partySize',partySize);
   a.href=u.pathname+u.search;
  }
 }
 if(range){
  let n=4,tier='select';
  function update(push=false,rebuildTiers=false){
   const p=data.plans[`${n}-${tier}`];if(!p)return;
   range.querySelectorAll('[data-plan-duration]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.planDuration)===n)));
   if(rebuildTiers)range.querySelector('[data-plan-tiers]').innerHTML=data.tiers[n];
   range.querySelectorAll('[data-plan-tier]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.planTier===tier)));
   range.querySelector('[data-plan-shared]').textContent=p.shared.join(" · ");
   range.querySelector('[data-plan-comparison]').innerHTML=data.comparison[n];
   range.querySelector('[data-plan-details]').innerHTML=data.details[`${n}-${tier}`];
   range.querySelector('[data-plan-name]').textContent=p.durationLabel+' · '+p.tierLabel;
   range.querySelectorAll('[data-plan-inquiry]').forEach(a=>a.href=inquiry(n,tier));
   range.querySelector('[data-plan-status]').textContent=t('선택한 구성: ','已选配置：','Selected plan: ')+p.durationLabel+' · '+p.tierLabel;
   if(push){const u=new URL(location.href);u.searchParams.set('duration',n);u.searchParams.set('tier',tier);history.pushState({},'',u.pathname+u.search+u.hash);}
   updateLanguageLinks(n,tier);
  }
  function fromURL(){const q=new URLSearchParams(location.search);n=validN(q.get('duration'));tier=validT(q.get('tier'));update(false,true);}
  range.addEventListener('trip:choose',event=>{
   const nextNights=validN(event.detail.nights);
   const nextTier=validT(event.detail.tier);
   if(n===nextNights && tier===nextTier)return;
   n=nextNights;
   tier=nextTier;
   update(true,true);
  });
  range.addEventListener('click',e=>{
   const d=e.target.closest('[data-plan-duration]'),b=e.target.closest('[data-plan-tier]');
   if(d&&Number(d.dataset.planDuration)!==n){n=Number(d.dataset.planDuration);update(true,true);}
   else if(b&&b.dataset.planTier!==tier){tier=b.dataset.planTier;update(true);}
  });
  addEventListener('popstate',fromURL);fromURL();
 }
 const form=document.querySelector('#consult-form'),q=new URLSearchParams(location.search);
 if(!form)return;
 const field=form.elements.namedItem('wishes');
 if(!field)return;
 const key='ltc-product-range-context-v1';
 let previous='';try{previous=sessionStorage.getItem(key)||'';}catch{}
 const validContext=q.get('trip')==='custom'&&['3','4','5'].includes(q.get('planNights'))&&['classic','select','premium'].includes(q.get('planTier'));
 const n=validN(q.get('planNights')),tier=validT(q.get('planTier'));
 const p=validContext?data.plans[`${n}-${tier}`]:null;
 const preferredHotel=Boolean(p)&&q.get('hotel')==='preferred';
 const sceneryOnly=Boolean(p)&&n===5&&q.get('route')==='scenery';
 const furongSwap=Boolean(p)&&n<5&&q.get('route')==='furong';
 const customScope=preferredHotel||sceneryOnly||furongSwap;
 let groundTitle=t('지정 호텔 포함 여행 견적','指定酒店 · 整团报价','Package quote with a preferred hotel');
 let groundRequest=t('아래 호텔의 객실 가능 여부와 해당 호텔 숙박을 포함한 일행 전체 여행 요금을 알려 주세요. 희망 호텔명: ','请确认以下酒店的房态，并提供包含该酒店住宿的整团行程总价。希望入住的酒店名称：','Please check availability and quote the full trip for our group including this hotel. Preferred hotel name: ');
 if(!preferredHotel && sceneryOnly){
  groundTitle=t('장가계 산수 5박 6일','5晚6天 · 张家界山水','5 nights in Zhangjiajie');
  groundRequest=t('부용진 방문 없이 장가계에서 5박하고 싶습니다. 산책과 휴식 시간을 포함한 일정을 확인해 주세요.','希望5晚都留在张家界，不去芙蓉镇。请确认山水路线、步行与休息安排。','Please confirm the walking and rest schedule for five nights in Zhangjiajie without a Furong excursion.');
 }else if(!preferredHotel && furongSwap){
  groundTitle=p.durationLabel+' · '+p.tierLabel+t(' · 부용진 야경',' · 芙蓉镇夜游',' · Furong evening');
  groundRequest=n===4
   ? t('황석채·금편계 대신 부용진 야경을 보고 싶습니다. 당일 돌아오는 시간을 확인해 주세요.','希望用芙蓉镇夜游替换黄石寨和金鞭溪，请确认当晚返回时间。','Please replace Huangshizhai and Golden Whip Stream with an evening in Furong and confirm the return time.')
   : t('항공편에 맞춰 부용진 방문이 가능한지 확인해 주세요.','请结合航班确认能否加游芙蓉镇。','Please check whether Furong fits my flight times.');
 }
 const requestedParty=q.get('partySize');
 const partyField=form.elements.namedItem('party');
 const requestedValid=/^(?:[1-9]|10|11)$/.test(requestedParty);
 // An explicit price selection takes precedence over an older trip's party
 // size. A reload of the current form keeps the actual typed number (11+).
 if(p&&requestedValid&&partyField){
  const keepExact=requestedParty==='11' && Number(partyField.value)>=11;
  const next=keepExact?partyField.value:requestedParty==='11'?'':requestedParty;
  if(partyField.value!==next){
   partyField.value=next;
   partyField.dispatchEvent(new Event('input',{bubbles:true}));
  }
 }
 const children=form.elements.namedItem('childrenCount');
 const departure=form.elements.namedItem('departure');
 if(p && departure){
  const hint=document.createElement('small');
  hint.id='pr-flight-hint';
  hint.textContent=p.flightBasis;
  departure.insertAdjacentElement('afterend',hint);
  departure.setAttribute('aria-describedby',[departure.getAttribute('aria-describedby'),hint.id].filter(Boolean).join(' '));
 }
 const room=form.elements.namedItem('room');
 if(preferredHotel && room){
  const extra=document.querySelector('#extra-info');
  if(extra)extra.open=true;
  const label=room.closest('label');
  const title=t('희망 호텔과 객실','希望入住的酒店及房型','Preferred hotel and room');
  if(label?.firstChild?.nodeType===3)label.firstChild.textContent=title;
  room.placeholder=t('호텔명, 트윈룸 2개 등','酒店名称、两间双床房等','Hotel name, two twin rooms, etc.');
  groundRequest=t('원하는 호텔의 객실을 확인하고 숙박을 포함한 여행 총액을 알려 주세요.','请确认指定酒店的房态，并报含住宿的整团总价。','Please check the preferred hotel and quote the full trip including accommodation.');
 }
 if(furongSwap){
  groundRequest=[p.furongOption.label,p.furongOption.coverage,groundRequest].join(' ');
 }
 const formatRate=value=>t(value/10000+'만 원',value/10000+'万韩元','KRW '+value.toLocaleString('en-US'));
 let reviewQuote='';
 function updateContext(partySize){
  if(partySize && Number.isInteger(Number(partySize)))partySize=String(Number(partySize));
  const hasParty=Boolean(partySize);
  const partyLabel=partySize==='11+'?t('만 15세 이상 11명 이상','15岁及以上，11人及以上','11 or more guests aged 15+'):hasParty?t('만 15세 이상 '+partySize+'명','15岁及以上 '+partySize+'人',partySize+(partySize==='1'?' guest':' guests')+' aged 15+'):'';
  const base=preferredHotel||sceneryOnly?null:p.price[partySize];
  const unit=base && furongSwap ? base+p.furongOption.fee : base;
  const family=Number(children?.value)>0;
  const totalLabel=family?t('만 15세 이상 소계 ','15岁及以上小计 ','Subtotal for ages 15+ '):t('일행 합계 ','整团合计 ','Group total ');
  const amount=unit?[t('1인 ','每人 ','Per person ')+formatRate(unit),totalLabel+formatRate(unit*Number(partySize))].join(' · '):t('일행 전체 견적 문의','咨询整团报价','Request a group quote');
  const childNote=family?t('어린이 요금은 별도 확인 후 더해요.','儿童费用另核后计入总价。','Children’s costs will be quoted separately.'):'';
  const roomNote=unit && partySize==='5' ? p.display.fiveGuestNote : '';
  const priceText=furongSwap&&unit ? t('부용진 추가 요금 포함','已含芙蓉镇加价','Includes Furong supplement')+' · '+amount : amount;
  const quoteSummary=[partyLabel,priceText,childNote,roomNote].filter(Boolean).join(' · ');
  reviewQuote=[unit?t('홈페이지 참고 요금','官网参考价','Website estimate')+' · '+priceText:'',childNote,roomNote,customScope?groundRequest:p.scope.route,
   t('일행 전체 요금과 포함 내역, 현장 추가 비용, 결제·취소 조건을 알려 주세요.','请确认整团总价、包含项目、现场另付费用和付款退改条件。','Please confirm the group total, inclusions, on-site extras, payment and cancellation terms.')].filter(Boolean).join('\n');
  const chosen=document.querySelector('#chosen-route');
  if(chosen){
   const title=customScope?groundTitle:p.durationLabel+' · '+p.tierLabel;
   const description=furongSwap&&!preferredHotel?groundRequest:customScope?[p.durationLabel+' · '+p.tierLabel,groundRequest].join(' · '):p.summary;
   const notice=t('호텔 포함 · 항공권 별도. 날짜와 객실에 따라 최종 금액이 달라질 수 있어요.','含酒店，机票另购。最终金额按日期和房型确认。','Hotels included. Flights extra. Dates and room choices may affect the final price.');
   const back=customScope?'':`<a href="${prefix}trips.html?duration=${n}&amp;tier=${tier}${hasParty?'&amp;partySize='+(partySize==='11+'||Number(partySize)>10?'11':Number(partySize)):''}#selected-plan">${escape(t('일정·구성 다시 보기','返回行程与配置','Review itinerary and configuration'))} →</a>`;
   const pack=p.classic&&!customScope?p.classic:null;
   const scope=customScope?'':`<details><summary>${escape(p.scope.heading)}</summary><p>${escape(p.scope.route)}</p>${p.scope.rows.map(([label,value])=>`<p><b>${escape(label)}</b> · ${escape(value)}</p>`).join('')}</details>`;
   const terms=pack?`<details><summary>${escape(pack.heading)}</summary><ul>${pack.rateLines.map(line=>`<li>${escape(line)}</li>`).join('')}</ul><p>${escape(pack.basis)}</p><p>${escape(pack.senior)}</p><ul>${pack.inclusions.map(line=>`<li>${escape(line)}</li>`).join('')}</ul></details>`:scope;
   chosen.innerHTML=`<div class="pr-plan-context" data-tier-identity="${tier}"><h2>${escape(title)}</h2><p>${escape(description)}</p><p><strong>${escape(quoteSummary)}</strong></p><p>${escape(notice)}</p>${terms}${back}</div>`;
  }
  updateLanguageLinks(n,tier,true);
 }
 // Migrate only the exact text inserted by the previous version. Never store
 // generated rates in the traveller's personal notes.
 if(previous && field.value.includes(previous))field.value=field.value.replace(previous,'').trim();
 try{sessionStorage.removeItem(key);}catch{}
 let preferenceLine='';
 const preferenceKey='ltc-private-tour-preferences-v1';
 function removePreferenceLine(value,line){
  if(!line)return value;
  const lines=value.split('\n'),index=lines.lastIndexOf(line);
  if(index<0)return value;
  lines.splice(index,1);return lines.join('\n').trim();
 }
 let preferenceState={ids:[],line:''};
 try{const saved=JSON.parse(sessionStorage.getItem(preferenceKey)||'null');if(saved&&Array.isArray(saved.ids)&&typeof saved.line==='string')preferenceState={ids:saved.ids,line:saved.line};}catch{}
 // Only our exact generated preference line may be replaced. Handwritten wishes stay intact.
 field.value=removePreferenceLine(field.value,preferenceState.line);
 if(p){
  const currentParty=()=>partyField?.value||(requestedParty==='11'?'11+':!partyField&&requestedValid?requestedParty:'');
  updateContext(currentParty());
  children?.addEventListener('input',()=>updateContext(currentParty()));
  partyField?.addEventListener('input',()=>{
   const count=partyField.value;
   const url=new URL(location.href);
   if(count)url.searchParams.set('partySize',Math.min(11,Number(count)));
   else url.searchParams.delete('partySize');
   history.replaceState(history.state,'',url.pathname+url.search+url.hash);
   updateContext(count);
  });
 }
 // General custom enquiries may express preferences without choosing a duration or tier.
 const acceptsPreferences=q.get('trip')==='custom'&&(validContext||(!q.has('planNights')&&!q.has('planTier')));
 const preferencePlan=p||(acceptsPreferences?data.plans['4-select']:null);
 const preferences=Array.isArray(preferencePlan?.servicePreferences)?preferencePlan.servicePreferences.filter(item=>/^[a-z-]+$/.test(item.id)&&typeof item.label==='string'):[];
 const preferenceHost=preferences.length&&typeof field.closest==='function'?field.closest('label.field'):null;
 if(preferenceHost&&typeof document.createElement==='function'){
  const box=document.createElement('fieldset');
  box.className='pr-preferences';box.setAttribute('data-plan-preferences','');
  box.innerHTML=`<legend>${escape(t('이번 여행에서 챙기고 싶은 것','这次旅行，希望照顾到的事','What matters for this trip'))} <span>${escape(t('선택','选填','Optional'))}</span></legend><p>${escape(t('우리 일행에게 맞는 항목만 골라주세요. 구체적인 준비와 포함 여부는 상담 때 확인합니다.','只选适合你们的内容，具体安排与是否包含在咨询时确认。','Choose what suits your group. Arrangements and inclusions are confirmed during consultation.'))}</p><div>${preferences.map(item=>`<label><input type="checkbox" value="${escape(item.id)}" data-plan-preference><span>${escape(item.label)}</span></label>`).join('')}</div>`;
  preferenceHost.insertAdjacentElement('beforebegin',box);
  const inputs=Array.from(box.querySelectorAll('[data-plan-preference]'));
  const selected=new Set(preferenceState.ids);
  inputs.forEach(input=>{input.checked=selected.has(input.value);});
  function syncPreferences(){
   const ids=inputs.filter(input=>input.checked).map(input=>input.value);
   const labels=preferences.filter(item=>ids.includes(item.id)).map(item=>item.label);
   preferenceLine=labels.length?t('여행 준비 요청: ','旅行准备偏好：','Trip preparation preferences: ')+labels.join(' / '):'';
   // Save IDs only. Typing or clearing a note must never erase a checked request.
   try{if(preferenceLine)sessionStorage.setItem(preferenceKey,JSON.stringify({ids,line:''}));else sessionStorage.removeItem(preferenceKey);}catch{}
  }
  box.addEventListener('change',syncPreferences);
  syncPreferences();
 }else if(!acceptsPreferences){try{sessionStorage.removeItem(preferenceKey);}catch{}}
 field.dispatchEvent(new Event('input',{bubbles:true}));

 function syncReviewTitle(){
  const review=document.querySelector('#review-step'),message=document.querySelector('#inquiry-message');
  if((!p&&!preferenceLine)||!message||review?.hidden)return;
  const lines=message.value.split('\n');
  if(p){
   const title=preferredHotel?groundTitle+' · '+p.durationLabel+' · '+p.tierLabel:sceneryOnly?groundTitle+' · '+p.tierLabel:furongSwap?groundTitle:p.title;
   lines[0]=[title+t(' 문의드려요.','方案咨询。',' enquiry.'),reviewQuote].filter(Boolean).join('\n');
  }
  if(preferenceLine)lines.push('',preferenceLine);
  message.value=lines.join('\n');
  message.style.height='auto';message.style.height=(message.scrollHeight+8)+'px';
 }
 form.addEventListener('submit',syncReviewTitle);
 addEventListener('popstate',syncReviewTitle);
 // Build the review after restoring the form and applying its package context.
 if(p && !customScope){
  // Enter review only after the plan, party and price have been applied.
  // A slow script load must never expose a generic, unpriced message.
  if(location.hash==='#quote-review' && requestedValid && Number(requestedParty)>=2 &&
     Number(requestedParty)<=10 && reviewQuote && form.checkValidity()){
   history.replaceState(history.state,'',location.pathname+location.search+'#review');
  }
  const edit=document.querySelector('#edit-top');
  if(edit)edit.textContent=t('날짜·인원·요청 수정','修改日期、人数和需求','Edit dates, guests & requests');
 }
 if(location.hash==='#review')dispatchEvent(new PopStateEvent('popstate'));
})();
