// Only forward email verification links to the configured first-party Auth endpoint.
export function currentBrowserLoginUrl(raw,authBase,pageOrigin){
 const auth=new URL(authBase),page=new URL(pageOrigin),link=new URL(String(raw).trim());
 if(auth.protocol!=='https:'||page.protocol!=='https:'||link.origin!==auth.origin||link.username||link.password||link.pathname!=='/auth/v1/verify'||link.hash)throw Error('invalid-login-link');
 const type=link.searchParams.get('type'),token=link.searchParams.get('token');
 if(!['magiclink','email','signup','recovery'].includes(type)||!token||!/^[A-Za-z0-9_-]{16,512}$/.test(token))throw Error('invalid-login-link');
 const target=new URL('/auth/v1/verify',auth.origin);
 target.searchParams.set('token',token);target.searchParams.set('type',type);
 target.searchParams.set('redirect_to',page.origin+'/admin.html');
 return target.href;
}

export function loginEmailFailure(status,body={},retryAfter=''){
 const known={over_email_send_rate_limit:'登录邮件发送已达服务限额。请保留已登录的 Chrome 会话，稍后再试；无需更换邮箱。',over_request_rate_limit:'登录请求过于频繁，请稍后再试，不要连续重发。',email_address_not_authorized:'发信服务不允许向此邮箱投递，需要检查邮件服务配置及允许收件地址。',email_address_invalid:'邮件服务不接受此邮箱地址，请核对地址。',user_not_found:'登录账号不存在，需要核对已登记的管理员账号。',signup_disabled:'此邮箱尚不能使用登录服务，需要核对账号登记；不会自动创建新账号。',otp_disabled:'邮件链接登录尚未启用，需要检查登录服务配置。',email_provider_disabled:'邮件登录服务未启用，需要检查登录服务配置。',validation_failed:'登录请求未通过校验，请核对邮箱格式和服务配置。'};
 const code=Object.hasOwn(known,body?.code||body?.error_code)?(body.code||body.error_code):'unknown';
 const message=known[code]||(status===429?'邮件发送受到频率限制，请稍后再试，不要连续重发。':status>=500?'邮件发送服务异常，请检查邮件服务配置。':'登录邮件发送失败，需要核对服务响应；不能据此认定邮箱填错。');
 const seconds=/^\d+$/.test(String(retryAfter))?Math.min(86400,Math.max(1,Number(retryAfter))):status===429||code.startsWith('over_')?60:0;
 return {code,status,message:message+`（HTTP ${status} / ${code}）`,cooldownSeconds:seconds};
}
export async function requestAdminEmail(config,fetcher=fetch){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
 try{
  const response=await fetcher(`${config.url}/auth/v1/otp?redirect_to=${encodeURIComponent(config.redirect)}`,{method:'POST',headers:{apikey:config.key,'Content-Type':'application/json'},body:JSON.stringify({email:config.email,create_user:false}),signal:controller.signal});
  if(response.ok)return {ok:true,cooldownSeconds:60};
  let body={};try{body=await response.json();}catch{}
  return {ok:false,...loginEmailFailure(response.status,body,response.headers?.get?.('Retry-After')||'')};
 }catch{return {ok:false,code:'network',message:'未能确认邮件发送结果，请先检查收件箱；不要连续重发。网络恢复后再试。',cooldownSeconds:60};}
 finally{clearTimeout(timeout);}
}

export function passwordAuthFailure(status,body={}){
 const known={invalid_credentials:'邮箱或密码不正确。不记得密码时，请使用“找回／首次设置密码”。',email_not_confirmed:'此账号的邮箱尚未完成验证，请检查账号状态。',user_banned:'此账号目前不能登录，请联系账号管理员。',weak_password:'密码未满足账号服务要求，请使用至少8个字符的新密码。',reauthentication_needed:'设置密码需要重新验证身份，请保留当前后台，完成身份验证后再设置。',reauthentication_not_valid:'身份验证未通过，请重新验证后设置。',same_password:'新密码与当前密码相同，无需重复修改。',session_not_found:'登录会话已失效，请重新登录后再设置密码。',session_expired:'登录会话已过期，请重新登录后再设置密码。',over_request_rate_limit:'登录尝试过于频繁，请稍后再试。'};
 const code=Object.hasOwn(known,body?.code||body?.error_code)?(body.code||body.error_code):'unknown';
 return {ok:false,code,message:known[code]||(status===400?'邮箱或密码未通过验证，请核对账号；未设置密码时需要先设置。':status===401?'当前验证信息已失效，请重新登录。':status===429?'登录尝试受到频率限制，请稍后再试。':status>=500?'账号服务暂时异常，请稍后再试。':'未能完成身份验证，请核对账号状态。')};
}
export async function requestAdminPassword(config,fetcher=fetch){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
 try{
  const response=await fetcher(config.url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:config.key,'Content-Type':'application/json'},body:JSON.stringify({email:config.email,password:config.password}),signal:controller.signal});
  let body={};try{body=await response.json();}catch{}
  if(!response.ok)return passwordAuthFailure(response.status,body);
  if(!body.access_token||!body.refresh_token||!body.user?.id)return {ok:false,code:'response',message:'登录响应不完整，请稍后重试。'};
  return {ok:true,session:body};
 }catch{return {ok:false,code:'network',message:'无法连接账号服务，请检查网络后重试。'};}finally{clearTimeout(timeout);}
}
export async function changeAdminPassword(config,fetcher=fetch){
 if(config.password!==config.confirm)return {ok:false,code:'mismatch',message:'两次输入的密码不一致。'};
 if(typeof config.password!=='string'||config.password.length<8)return {ok:false,code:'weak_password',message:'请使用至少8个字符的新密码。'};
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
 try{
  const response=await fetcher(config.url+'/auth/v1/user',{method:'PUT',headers:{apikey:config.key,Authorization:'Bearer '+config.accessToken,'Content-Type':'application/json'},body:JSON.stringify({password:config.password}),signal:controller.signal});
  if(!response.ok){let body={};try{body=await response.json();}catch{}return passwordAuthFailure(response.status,body);}
  return {ok:true};
 }catch{return {ok:false,code:'network',message:'未能确认密码是否已更新，请保留当前登录，并通过另一个浏览器验证新密码。不要连续修改。'};}finally{clearTimeout(timeout);}
}

// Recovery uses the same verified mailbox; never creates accounts or bypasses Auth.
export async function requestAdminRecovery(config,fetcher=fetch){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
 try{
  const response=await fetcher(`${config.url}/auth/v1/recover?redirect_to=${encodeURIComponent(config.redirect)}`,{method:'POST',headers:{apikey:config.key,'Content-Type':'application/json'},body:JSON.stringify({email:config.email}),signal:controller.signal});
  if(response.ok)return {ok:true,cooldownSeconds:60};
  let body={};try{body=await response.json();}catch{}
  return {ok:false,...loginEmailFailure(response.status,body,response.headers?.get?.('Retry-After')||'')};
 }catch{return {ok:false,code:'network',message:'无法确认找回邮件发送结果，请先查看收件箱，不要重复发送。',cooldownSeconds:60};}
 finally{clearTimeout(timeout);}
}

// One refresh per concurrent batch. Network failures retain the session for retry.
export function createAdminRequester({url,key,getSession,setSession,onExpired},fetcher=fetch){
 let refreshing=null;
 async function renew(previous){
  if(getSession()?.access_token!==previous.access_token)return;
  if(!refreshing){
   refreshing=(async()=>{
    if(!previous.refresh_token){onExpired();throw Error('登录已过期，请重新登录。');}
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
    try{
     const res=await fetcher(url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:previous.refresh_token}),signal:controller.signal});
     if(!res.ok){if([400,401,403].includes(res.status)){if(getSession()?.access_token===previous.access_token)onExpired();throw Error('登录已过期，请重新登录。');}throw Error('暂时无法续期登录，请检查网络后重试。');}
     const next=await res.json();if(!next.access_token||!next.refresh_token||!next.user?.id)throw Error('登录续期响应不完整，请重试。');
     if(getSession()?.access_token===previous.access_token)setSession({...next,expires_at:next.expires_at||Math.floor(Date.now()/1000)+(next.expires_in||3600)});
    }finally{clearTimeout(timer);}
   })();
  }
  try{await refreshing;}finally{refreshing=null;}
 }
 return async function request(path,options={}){
  let current=getSession();if(!current?.access_token)throw Error('请先登录管理员账号。');
  if(current.expires_at&&current.expires_at*1000<Date.now()+30000){await renew(current);current=getSession();}
  if(!getSession()?.access_token)throw Error('请先登录管理员账号。');
  const send=()=>fetcher(url+path,{...options,headers:{...options.headers,apikey:key,Authorization:'Bearer '+getSession()?.access_token,'Content-Type':'application/json'}});
  let res=await send();if(res.status===401){await renew(current);if(!getSession())throw Error('登录已过期，请重新登录。');res=await send();}
  if(res.status===401){onExpired();throw Error('登录已过期，请重新登录。');}
   if((res.status===403||res.status===400) && path==='/rest/v1/rpc/traveler_club_media_review'){
     const detail=await res.json().catch(()=>null);
     if(getSession()?.user?.id!==current.user?.id)throw Error('管理员会话已改变');
     if(res.status===403&&detail?.code==='42501'&&['SESSION_EXPIRED','TRAVELER_LOGIN_REQUIRED'].includes(detail.message))
       throw Object.assign(Error('审核登录已过期。'),{status:403,reviewExpired:true});
     if(res.status===403&&detail?.code==='42501'&&detail.message==='CLUB_ADMIN_REQUIRED')
       throw Object.assign(Error('无广场审核权限。'),{status:403,reviewAdminDenied:true});
     if(res.status===400&&detail?.code==='P0001'&&detail.message==='CLUB_RULES')
       throw Object.assign(Error('无法登记广场规则。'),{status:400,reviewRestricted:true});
   }
  if(!res.ok)throw Error(res.status===403?'此账号没有操作权限。':`后台请求失败（HTTP ${res.status}），请稍后重试。`);
  return res.status===204?null:res.json();
 };
}
export function inquiryMatchesSearch(row,term){
 const normalize=value=>String(value??'').toLowerCase().replace(/\s+/g,'');
 return normalize([row.reference,row.customer_name,row.contact,row.service,row.previous_reference,row.travel_date,row.inquiry_text].join(' ')).includes(normalize(term));
}

export function compareAdminInquiries(a,b,now=Date.now()){
 const priority=x=>x.travel_date&&new Date(x.travel_date)-now<3*86400000?0:x.payment_received?1:x.follow_up_at&&new Date(x.follow_up_at)<=now?2:3;
 const difference=priority(a)-priority(b);if(difference)return difference;
 if(a.follow_up_at&&b.follow_up_at)return new Date(a.follow_up_at)-new Date(b.follow_up_at)||new Date(b.created_at)-new Date(a.created_at);
 return new Date(b.created_at)-new Date(a.created_at);
}
export function findInquiryByReference(rows,reference){
 const term=String(reference||'').trim().toUpperCase();
 if(!/^LTC-\d{8}-[A-F0-9]{6}$/.test(term))return null;
 return rows.find(row=>row.reference===term)||null;
}
