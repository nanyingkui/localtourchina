(()=>{
 const lang=document.documentElement.lang.startsWith('zh')?'zh':document.documentElement.lang.startsWith('en')?'en':'ko';
 const pick=(ko,zh,en)=>({ko,zh,en})[lang];
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const label=pick('만 15세 이상 인원','15 岁及以上人数','Travellers aged 15+');
 const note=pick('만 14세 이하 어린이는 기본요금 인원에 포함하지 않습니다. 어린이 비용은 나이·키·침대·식사·이동 조건을 확인한 뒤 별도로 더합니다. 차량 좌석은 어린이까지 포함해 확인해요.','14 岁及以下不计入基础报价人数；儿童费用根据年龄、身高、床位、餐食和交通需求另补。车辆座位按含儿童的实际人数确认。','Children aged 14 and under are excluded from the base-price party count. Their costs are added after checking ages, heights, beds, meals and transport. Vehicle seats include every child.');
 // Keep option IDs in the draft and accept all three legacy display labels.
 const beds=[
  ['confirm','상담하며 정하기','咨询后确认','Confirm during consultation'],
  ['share','기존 침대 함께 쓰기 희망','希望共用现有床位','Prefer sharing an existing bed'],
  ['extra','추가 침대·객실 희망','希望加床或增加房间','Prefer an extra bed or room']
 ];
 const bedFor=value=>beds.find(bed=>bed.includes(value))||beds[0];
 const bedLabel=([,ko,zh,en])=>pick(ko,zh,en);
 function bedOptions(value){
  const selected=bedFor(value);
  return beds.map(bed=>'<option value="'+bed[0]+'"'+(bed===selected?' selected':'')+'>'+bedLabel(bed)+'</option>').join('');
 }
 const integerIn=(v,min,max)=>(typeof v==='number'||typeof v==='string')&&String(v).trim()!==''&&Number.isInteger(+v)&&+v>=min&&+v<=max;
 // Accept old adult-count labels, but never truncate a decimal or "11+" to
 // an apparently confirmed headcount when the traveller returns to the form.
 function partyInput(value){
  const raw=String(value??'').trim();
  if(raw&&Number.isFinite(Number(raw)))return String(Number(raw));
  return raw.match(/^(?:(?:성인|成人|adults?|people|guests?)\s*)?(\d+)\s*(?:명|人|位|adults?|people|guests?)?$/i)?.[1]||'';
 }
 const valid=f=>integerIn(f.party,1,30)&&integerIn(f.childrenCount,0,30)&&
  Array.from({length:+f.childrenCount},(_,i)=>f['childAge'+i]).every(age=>integerIn(age,0,14));
 function message(f){const n=+f.party,c=+f.childrenCount;if(!valid(f))return pick('인원 구성을 먼저 확인해 주세요.','请先确认人数构成。','Confirm your party details first.');return `${label}: ${n}\n${pick('만 14세 이하','14 岁及以下','Aged 14 and under')}: ${c}\n${pick('실제 여행 인원 (차량 좌석 기준)','实际出行人数（车辆座位依据）','Actual travellers (vehicle seats)')}: ${n+c}`+Array.from({length:c},(_,i)=>`\n${pick('어린이','儿童','Child')} ${i+1}: ${Number(f['childAge'+i])} ${pick('세','岁','years')}, ${f['childHeight'+i]||pick('키 미정','身高待确认','height pending')}${f['childHeight'+i]?' cm':''}, ${bedLabel(bedFor(f['childBed'+i]))}`).join('')+(c?'\n'+note:'');}
 function priceNote(f){if(!+f.childrenCount)return '';return `<p class="nb-family-note">${pick('표시된 금액은 만 15세 이상 기본금액이며, 가족 전체 확정 총액이 아닙니다. 어린이 추가비용과 차량·객실 변경분을 더해 최종 견적을 안내합니다.','显示金额仅为 15 岁及以上的基础费用，并非家庭最终总额；儿童及车辆、房型调整费用将在确认后补充。','The displayed amount is the base cost for ages 15+, not the final family total. Children’s costs and any vehicle or room changes will be added to the final quote.')}</p>`;}
 function mount(form,fields={}){
  const party=form.elements.party;if(!party)return;
  const restoredParty=Object.hasOwn(fields,'party')?fields.party:party.value;
  const restoredChildren=Object.hasOwn(fields,'childrenCount')?fields.childrenCount:'0';
  const parent=party.closest('label');parent.childNodes.forEach(n=>{if(n.nodeType===3)n.textContent=label;});party.type='number';party.min='1';party.max='30';party.step='1';party.required=true;party.placeholder='';party.value=partyInput(restoredParty);
  const box=document.createElement('fieldset');box.className='nb-family';box.innerHTML=`<legend>${pick('어린이와 함께 오나요?','有儿童同行吗？','Travelling with children?')}</legend><label>${pick('만 14세 이하 인원 · 없으면 0','14 岁及以下人数 · 无儿童请填 0','Number aged 14 and under · enter 0 if none')}<input name="childrenCount" type="number" min="0" max="30" step="1" required value="${esc(restoredChildren)}"></label><p>${note}</p><div data-child-fields></div><p class="nb-family-total" aria-live="polite"></p>`;parent.after(box);
  const count=form.elements.childrenCount,rows=box.querySelector('[data-child-fields]'),total=box.querySelector('.nb-family-total');
  const snapshot=()=>{for(const el of rows.querySelectorAll('[name]'))fields[el.name]=el.value;};
  function paint(){snapshot();const c=Math.min(30,Math.max(0,Math.trunc(+count.value)||0));rows.innerHTML=Array.from({length:c},(_,i)=>`<div class="nb-child-row"><label>${pick('어린이','儿童','Child')} ${i+1} · ${pick('만 나이','周岁','age')}<input type="number" name="childAge${i}" min="0" max="14" step="1" required value="${esc(fields['childAge'+i]??'')}"></label><label>${pick('키 (cm) · 선택','身高（cm）· 可选','Height (cm) · optional')}<input type="number" name="childHeight${i}" min="20" max="220" value="${esc(fields['childHeight'+i]??'')}"></label><label>${pick('침대 이용','床位需求','Bed arrangement')}<select name="childBed${i}">${bedOptions(fields['childBed'+i])}</select></label></div>`).join('');update();}
  function update(){total.textContent=count.value!==''&&party.value?pick('실제 여행 인원 ','实际出行人数 ','Actual travellers: ')+(+party.value+(+count.value||0))+pick('명 · 어린이 포함',' 人 · 含儿童',' · including children'):'';}
  count.addEventListener('input',paint);party.addEventListener('input',update);paint();
 }
 function mountService(form,state){
  const f=state.notes,total=+state.fields.party,box=document.createElement('fieldset');box.className='nb-family';box.innerHTML=`<legend>${pick('동행 인원 확인','确认同行人数','Check your party')}</legend><p>${pick('차량·서비스 인원은 어린이를 포함해','车辆与服务人数含儿童','Vehicle and service party, including children')}: ${total}</p><label>${pick('그중 만 14세 이하 · 없으면 0','其中 14 岁及以下 · 无儿童填 0','Of these, aged 14 and under · enter 0 if none')}<input type="number" name="childrenCount" min="0" max="${total}" step="1" required value="${esc(Object.hasOwn(f,'childrenCount')?f.childrenCount:'0')}"></label><div data-service-children></div>`;form.prepend(box);const input=form.elements.childrenCount,rows=box.querySelector('[data-service-children]');
  function paint(){for(const el of rows.querySelectorAll('[name]'))f[el.name]=el.value;const c=Math.max(0,Math.min(total,Math.trunc(+input.value)||0));rows.innerHTML=Array.from({length:c},(_,i)=>`<label>${pick('어린이','儿童','Child')} ${i+1} · ${pick('만 나이','周岁','age')}<input name="childAge${i}" type="number" min="0" max="14" step="1" required value="${esc(f['childAge'+i]??'')}"></label>`).join('');}
  input.addEventListener('input',paint);paint();
 }
 function serviceMessage(state){const n=+state.fields.party,c=+state.notes.childrenCount;return `${pick('실제 여행 인원 (어린이 포함)','实际出行人数（含儿童）','Actual travellers (including children)')}: ${n}\n${pick('그중 만 14세 이하','其中 14 岁及以下','Of these, aged 14 and under')}: ${c}`+Array.from({length:c},(_,i)=>`\n${pick('어린이','儿童','Child')} ${i+1}: ${state.notes['childAge'+i]} ${pick('세','岁','years')}`).join('');}
 window.NotebookFamily={label,note,mount,message,valid,partyInput,priceNote,mountService,serviceMessage};
})();
