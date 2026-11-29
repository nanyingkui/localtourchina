// In-page polling only. The caller supplies the existing authenticated admin API.
// No notification permissions, external messages, customer payloads or storage.
export function createCareInquiryMonitor({api,onChange=()=>{},isVisible=()=>true,setTimer=setTimeout,clearTimer=clearTimeout,interval=30000}){
  let running=false,timer=null,request=null,generation=0,since=null,seen=new Set(),pending=new Set(),error=false,limited=false;
  const state=()=>({running,paused:!isVisible(),pendingCount:pending.size,error,limited});
  const emit=()=>onChange(state());
  function cancel(){generation++;if(timer!==null)clearTimer(timer);timer=null;request?.abort();request=null;}
  function schedule(){if(running&&isVisible()&&timer===null&&!request)timer=setTimer(()=>{timer=null;return check();},interval);}
  function sync(rows){
    if(!Array.isArray(rows))throw Error('Invalid baseline');
    cancel();running=true;seen=new Set(rows.filter(row=>row.service==='care').map(row=>row.id));pending=new Set();error=false;limited=false;
    since=rows.reduce((latest,row)=>typeof row.created_at==='string'&&Number.isFinite(Date.parse(row.created_at))&&(!latest||Date.parse(row.created_at)>Date.parse(latest))?row.created_at:latest,null);
    emit();schedule();
  }
  async function check(){
    if(!running||!isVisible()||request)return;
    if(timer!==null)clearTimer(timer);timer=null;
    const current=generation,controller=new AbortController();request=controller;
    const timeout=setTimer(()=>controller.abort(),15000);
    try{
      const path='/rest/v1/inquiries?select=id,service,created_at&service=eq.care'+(since?'&created_at=gte.'+encodeURIComponent(since):'')+'&order=created_at.desc,id.asc&limit=100';
      const rows=await api(path,{method:'GET',signal:controller.signal});
      if(current!==generation||!running||!isVisible())return;
      if(!Array.isArray(rows)||rows.length>100||rows.some(row=>!row||row.service!=='care'||typeof row.id!=='string'||!row.id||typeof row.created_at!=='string'||!Number.isFinite(Date.parse(row.created_at))))throw Error('Invalid metadata');
      for(const row of rows){if(since&&Date.parse(row.created_at)<Date.parse(since))continue;if(!seen.has(row.id)){seen.add(row.id);pending.add(row.id);}}
      limited=limited||rows.length===100;error=false;emit();
    }catch{
      if(current===generation&&running&&isVisible()){error=true;emit();}
    }finally{
      clearTimer(timeout);
      if(current===generation){request=null;schedule();}
    }
  }
  function visibilityChanged(){if(!running)return;if(!isVisible()){cancel();emit();}else{emit();return check();}}
  function stop(){cancel();running=false;seen.clear();pending.clear();since=null;error=false;limited=false;emit();}
  return {sync,check,visibilityChanged,stop,state};
}

export function bindCareInquiryAlerts({api,host,onRefresh,documentRef=document}){
  const panel=documentRef.createElement('section');panel.id='careInquiryAlerts';panel.hidden=true;
  panel.style.cssText='border:2px solid #235c46;border-radius:16px;background:#eef8f2;padding:16px 20px;margin:0 0 18px;display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap';
  const copy=documentRef.createElement('div');copy.style.cssText='flex:1 1 240px;min-width:0';
  const title=documentRef.createElement('strong');title.textContent='Local Tour Care 咨询提醒';
  const message=documentRef.createElement('p');message.setAttribute('role','status');message.setAttribute('aria-live','polite');message.setAttribute('aria-atomic','true');message.style.cssText='margin:6px 0;overflow-wrap:anywhere';
  const waiting=documentRef.createElement('p');waiting.style.cssText='margin:6px 0;font-size:14px';
  const feedback=documentRef.createElement('p');feedback.setAttribute('role','status');feedback.style.cssText='margin:6px 0;color:#8b3d16';
  const button=documentRef.createElement('button');button.type='button';button.textContent='刷新查看 Care 咨询';button.style.cssText='min-height:46px;max-width:100%;white-space:normal';
  copy.append(title,message,waiting,feedback);panel.append(copy,button);host.prepend(panel);
  let waitingCount=0,busy=false,uiGeneration=0;
  const monitor=createCareInquiryMonitor({api,isVisible:()=>documentRef.visibilityState!=='hidden',onChange:s=>{
    panel.hidden=!s.running;
    // Keep the hidden attribute effective despite the inline flex layout.
    panel.style.display=s.running?'flex':'none';
    const newText=s.pendingCount?`收到${s.limited?'至少 ':''}${s.pendingCount} 条新的 Care 咨询。点击右侧按钮刷新查看，当前编辑不会被自动覆盖。`:'';
    const status=s.error?'新咨询检查暂时失败，当前无法确认是否还有新咨询；可刷新查看，或等待自动重试。':s.paused?'页面隐藏时暂停检查，返回后继续。':'后台页面打开且可见时，每 30 秒检查一次。';
    message.textContent=[newText,status].filter(Boolean).join(' ');
    waiting.textContent=`已加载台账中待回复的 Care 咨询：${waitingCount} 条。`;
    panel.style.borderColor=s.error?'#b85b11':'#235c46';panel.style.background=s.pendingCount||s.error?'#fff4d9':'#eef8f2';
  }});
  panel.style.display='none';
  const visibility=()=>{void monitor.visibilityChanged();};documentRef.addEventListener('visibilitychange',visibility);
  button.addEventListener('click',async()=>{
    if(busy)return;busy=true;button.disabled=true;feedback.textContent='';const current=uiGeneration;
    try{const result=await onRefresh();if(current!==uiGeneration)return;if(result?.ok===false)feedback.textContent=result.message||'暂时无法刷新，请稍后重试。';}
    catch{if(current===uiGeneration)feedback.textContent='刷新失败，请检查连接后重试；当前编辑未由提醒自动替换。';}
    finally{if(current===uiGeneration){busy=false;button.disabled=false;}}
  });
  return {
    sync(rows,{waitingCount:count=0}={}){waitingCount=Number.isInteger(count)&&count>=0?count:0;feedback.textContent='';monitor.sync(rows);},
    reportLoadFailure(){if(!monitor.state().running){panel.hidden=false;panel.style.display='flex';message.textContent='台账尚未成功加载，新咨询提醒还未启动。请点击刷新重试。';waiting.textContent='';panel.style.background='#fff4d9';panel.style.borderColor='#b85b11';}},
    stop(){uiGeneration++;busy=false;button.disabled=false;waitingCount=0;feedback.textContent='';monitor.stop();},
    destroy(){this.stop();documentRef.removeEventListener('visibilitychange',visibility);panel.remove();}
  };
}
