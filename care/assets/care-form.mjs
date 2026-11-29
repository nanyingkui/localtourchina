import {validateCareInput,validReceipt,chinaToday,maxTravelDate} from './care-validation.mjs?v=d22e7cc8ea5a';

const form=document.getElementById('care-inquiry-form');
const language=document.documentElement.lang.startsWith('zh')?'zh':'ko';
const copy=language==='zh'?{
 ready:'提交咨询',sending:'正在提交…',invalid:'请检查标记的字段，确认城市、日期和邮箱填写正确。',
 field:'请检查此项。',date:'请选择今天起两年内的日期，或勾选日期尚未确定。',
 failure:'暂时没有确认收到，请稍后重试。你填写的内容仍保留在本页；重试同一份咨询不会重复登记。',
 rate:'短时间内已提交多次咨询，请稍后再试。',config:'咨询入口暂时不可用，请稍后刷新此页。',
 received:'咨询已收到。请保存咨询编号，工作人员会通过你填写的邮箱联系你。',
 change:'内容发生变化，请检查后重新提交。',
}: {
 ready:'문의 보내기',sending:'보내는 중…',invalid:'표시된 항목을 확인해 주세요. 도시·날짜·이메일을 정확히 입력해 주세요.',
 field:'이 항목을 확인해 주세요.',date:'오늘부터 2년 이내 날짜를 선택하거나 날짜 미정에 체크해 주세요.',
 failure:'아직 접수를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요. 입력한 내용은 이 페이지에 남아 있으며, 같은 문의를 다시 보내도 중복 접수되지 않습니다.',
 rate:'짧은 시간에 여러 문의를 보내셨습니다. 잠시 후 다시 시도해 주세요.',config:'문의 접수가 잠시 어렵습니다. 잠시 후 페이지를 새로고침해 주세요.',
 received:'문의가 접수되었습니다. 문의 번호를 보관해 주세요. 담당자가 입력하신 이메일로 연락드립니다.',
 change:'내용이 변경되었습니다. 확인 후 다시 보내 주세요.',
};

if(form){
 const feedback=document.getElementById('care-feedback');
 const success=document.getElementById('care-success');
 const button=form.querySelector('[data-care-submit]');
 const date=form.elements.namedItem('date'),unknown=form.elements.namedItem('date_unknown');
 const cfg=window.LOCALTOUR_SUPABASE;
 let busy=false,finished=false,lastRequest=null;
 const storageKey='ltc-care-pending-v1';
 function message(text,error=false){feedback.textContent=text;feedback.hidden=!text;feedback.dataset.state=error?'error':'info';}
 function dates(){
  if(unknown.checked)date.value='';
  date.disabled=unknown.checked;date.required=!unknown.checked;
  date.min=chinaToday();date.max=maxTravelDate();date.setCustomValidity('');
 }
 unknown.addEventListener('change',dates);dates();
 form.addEventListener('input',event=>{
  event.target.setCustomValidity?.('');event.target.removeAttribute?.('aria-invalid');
  if(!busy)message('');
 });
 // Only a random request ID and a digest are kept for retry deduplication.
 // Contact details, itinerary, documents and medical data are never stored here.
 async function requestFor(value){
  const bytes=new TextEncoder().encode(JSON.stringify(value));
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  try{const raw=JSON.parse(sessionStorage.getItem(storageKey)||'null');if(raw&&raw.digest===digest&&/^[0-9a-f-]{36}$/i.test(raw.id))lastRequest=raw;}catch{}
  if(!lastRequest||lastRequest.digest!==digest)lastRequest={digest,id:crypto.randomUUID()};
  try{sessionStorage.setItem(storageKey,JSON.stringify(lastRequest));}catch{}
  return lastRequest.id;
 }
 const configured=cfg?.url==='https://znfcmancrhymrdnlowuh.supabase.co'&&typeof cfg.key==='string'&&cfg.key.startsWith('sb_publishable_')&&crypto?.subtle&&crypto?.randomUUID;
 button.disabled=!configured;
 if(!configured)message(copy.config,true);
 else message('');
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(!configured||busy||finished)return;
  const raw=Object.fromEntries(new FormData(form));
  if(raw.website)return;
  const checked=validateCareInput({...raw,language,date:date.value,date_unknown:unknown.checked,privacy_consent:form.elements.namedItem('privacy_consent').checked,crossborder_consent:form.elements.namedItem('crossborder_consent').checked});
  for(const element of form.elements){element.setCustomValidity?.('');element.removeAttribute?.('aria-invalid');}
  if(!checked.valid){
   for(const name of Object.keys(checked.errors)){
    const field=form.elements.namedItem(name);field?.setCustomValidity?.(name==='date'?copy.date:copy.field);field?.setAttribute?.('aria-invalid','true');
   }
   message(copy.invalid,true);form.reportValidity();return;
  }
  busy=true;button.disabled=true;button.textContent=copy.sending;message('');
  // Lock the submitted fields while waiting, so the receipt cannot describe
  // later edits that have not actually reached the server.
  const controls=Array.from(form.elements);const disabledBefore=controls.map(c=>c.disabled);
  controls.forEach(c=>c.disabled=true);
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),20000);
  try{
   const id=await requestFor(checked.value);
   const response=await fetch(cfg.url+'/rest/v1/rpc/submit_care_inquiry',{
    method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
    headers:{apikey:cfg.key,'Content-Type':'application/json'},
    body:JSON.stringify({p_request_id:id,p_details:checked.value}),signal:controller.signal,
   });
   let data;try{data=await response.json();}catch{throw Error('response');}
   if(!response.ok)throw Error(response.status===429||['CARE_RATE_LIMIT','CARE_RATE_LIMITED'].includes(data?.message)?'rate':'server');
   if(!validReceipt(data))throw Error('response');
   finished=true;document.getElementById('care-reference').textContent=data.reference;
   form.hidden=true;success.hidden=false;success.tabIndex=-1;success.focus();
   message(copy.received);try{sessionStorage.removeItem(storageKey);}catch{}
  }catch(error){
   message(error.message==='rate'?copy.rate:copy.failure,true);
  }finally{
   clearTimeout(timeout);busy=false;
   if(!finished){controls.forEach((c,i)=>c.disabled=disabledBefore[i]);button.disabled=false;button.textContent=copy.ready;dates();}
  }
 });
}
