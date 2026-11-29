export const CONSENT_VERSION='care-20261129';
export const SERVICES=Object.freeze(['appointment','interpretation','collection']);
export function chinaToday(now=new Date()){
 return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
}
export function maxTravelDate(now=new Date()){
 const date=new Date(chinaToday(now)+'T00:00:00Z');date.setUTCDate(date.getUTCDate()+730);
 return date.toISOString().slice(0,10);
}
export function validateCareInput(input,now=new Date()){
 const text=value=>typeof value==='string'?value.trim():'';
 const normalized={
  language:input.language,city:text(input.city),date:text(input.date),date_unknown:input.date_unknown===true,
  service:input.service,people:Number(input.people),customer_name:text(input.customer_name),
  email:text(input.email).toLowerCase(),privacy_consent:input.privacy_consent===true,crossborder_consent:input.crossborder_consent===true,consent_version:CONSENT_VERSION,
 };
 const errors={};
 if(!['ko','zh'].includes(normalized.language))errors.language='invalid';
 for(const name of ['city','customer_name']){
  const value=normalized[name];
  if(!value||[...value].length>80||/[\r\n\u0000-\u001f<>]/u.test(value))errors[name]='invalid';
 }
 if(!/^[a-z0-9][a-z0-9._%+!\-]*@[a-z0-9]([a-z0-9\-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9\-]*[a-z0-9])?)+$/.test(normalized.email)||normalized.email.length>200)errors.email='invalid';
 if(!SERVICES.includes(normalized.service))errors.service='invalid';
 if(!Number.isInteger(normalized.people)||normalized.people<1||normalized.people>20)errors.people='invalid';
 if(normalized.date_unknown){if(normalized.date)errors.date='conflict';}
 else{
  const parsed=new Date(normalized.date+'T00:00:00Z');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(normalized.date)||Number.isNaN(parsed.getTime())||parsed.toISOString().slice(0,10)!==normalized.date||normalized.date<chinaToday(now)||normalized.date>maxTravelDate(now))errors.date='invalid';
 }
 if(!normalized.privacy_consent)errors.privacy_consent='required';
 if(!normalized.crossborder_consent)errors.crossborder_consent='required';
 return {value:normalized,errors,valid:Object.keys(errors).length===0};
}
export function validReceipt(value){
 return value&&value.status==='received'&&typeof value.reference==='string'&&/^LTC-\d{8}-[A-Z0-9]{6,32}$/.test(value.reference);
}
