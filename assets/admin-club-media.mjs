// Adapter for the existing, authenticated admin workspace. No independent
// login, raw credential, third-party requests, persistence or public image URLs.
export function bindClubMediaReview({root,api,getOwner,touchOnOpen=false}) {
  const owner=getOwner();
  if (!owner || !root || typeof api!=='function') throw Error('管理员会话不可用');
  const active=()=>owner===getOwner()&&root.isConnected;
  const make=(tag,label='')=>{
    const el=document.createElement(tag);
    el.textContent=label;
    return el;
  };
  const button=(text,click)=>{
    const b=make('button',text);
    b.type='button'; b.addEventListener('click',click);
    return b;
  };
  const section=root.closest('details'), body=root;
  if(!section?.open)throw Error('请先打开审核面板');
  let run=0, request, offset=0,queue='reports';
  const time=value=>new Date(value).toLocaleString('zh-CN',{hour12:false});
  const switchQueue=value=>{
    if(value!==queue){queue=value;offset=0;load();}
  };
  const reset=()=>{run++;request?.abort();body.removeAttribute('aria-busy');body.replaceChildren();};
  const safe=()=>{if (active()&&section.open) return true; reset();return false;};
  async function load(action=queue,id=null) {
    if(!safe())return;
    reset();
    const reports=queue==='reports';
    const ticket=run;
    request=new AbortController();
    const current=()=>ticket===run&&safe();
    body.setAttribute('aria-busy','true');
    body.replaceChildren(make('p',action==='accept_rules_v1'?'正在登记，请稍候…':'正在读取…'));
    try {
      const result=await api('/rest/v1/rpc/traveler_club_media_review',{
        method:'POST',cache:'no-store',redirect:'error',signal:request.signal,
        body:JSON.stringify({p_action:action,p_id:id,p_offset:offset})
      });
      if(!current())return;
      body.replaceChildren();body.setAttribute('aria-busy','false');
      if(action===queue){
        const nav=make('div');
        nav.className='review-nav';
        for(const [value,text] of [['reports','会员举报'],['list','图片预审']]){
          const tab=button(text,()=>{if(current())switchQueue(value);});
          tab.setAttribute('aria-pressed',String(value===queue));
          nav.append(tab);
        }
        body.append(nav);
      }
      if(action==='reports'){
        // Only an initial, successful review check after an explicit opening.
        // The existing session RPC checks expiry before recording activity.
        if(ticket===1&&touchOnOpen&&!document.hidden&&typeof result?.accepted==='boolean'){
          void api('/rest/v1/rpc/traveler_account_session',{
            method:'POST',cache:'no-store',redirect:'error',signal:request.signal,
            body:JSON.stringify({p_touch:true})
          }).catch(()=>{});
        }
        if(result.accepted===false){
          body.append(make('h3','请本人确认广场规则'),
            make('p','禁止辱骂、仇恨、广告、违法内容和个人隐私信息。只发布有权分享的照片、文字和行程。违规内容可被删除，账号可被限制。'),
            make('p','同意后将使用当前管理员账号登记广场会员资格。管理员不能投稿，也不能审核自己的内容。若此前已同意，请先检查账号是否受限。'),
            button('我已阅读并同意广场规则',()=>{
              if(!current())return;
              // An embedded browser can suppress window.confirm. Keep the second
              // choice visible and user-triggered. Only the final click writes.
              body.replaceChildren(make('h3','确认接受广场规则？'),
                make('p','将用当前管理员账号登记。登记不会恢复接收图片。'),
                button('取消',()=>{if(current())load('reports');}),
                button('确认同意并登记',()=>{if(current())load('accept_rules_v1');}));
              body.querySelector('button')?.focus();
            }),
            button('刷新',()=>{if(current())load();}));
          return;
        }
        if(!Array.isArray(result.items)||result.accepted!==true)throw Error();
        body.append(make('p','当前账号已同意广场规则。'));
        if(result.deletion?.open>0){
          const d=result.deletion;
          const notice=make('p','待办注销 '+d.open+' 件，其中 '+d.ready+' 件已过撤回期。最早办结期限为 '+time(d.due)+'。请到受控后台核对办理。');
          if(Date.parse(d.due)<=Date.now()+86400000)notice.className='review-overdue';
          body.append(notice);
        }
        body.append(make('p','按最早举报排序。请在收到举报后 24 小时内处理，时间按本机时区显示。'),
          button('刷新',()=>{if(current()){offset=0;load();}}));
        if(!result.items.length)body.append(make('p','本页没有待处理举报。'));
        for(const item of result.items){
          const row=make('section'),deadline=make('time');
          row.className='review-report';
          const expired=Date.parse(item.deadline)<=Date.now();
          deadline.dateTime=item.deadline;
          deadline.textContent=(expired?'已逾期 · ':'处理期限 · ')+time(item.deadline);
          if(expired)deadline.className='review-overdue';
          const label=(item.kind==='reply'?'评论':'游记')+' · '+item.amount+' 条举报';
          row.append(make('strong',label),deadline);
          if(item.own){
            row.append(make('p','涉及你本人发布的内容，不能自行审核。可主动撤下，或交由其他有权限的管理员处理。'),
              make('p',item.own_excerpt),
              button('撤下我发布的内容',()=>{
                if(current()&&window.confirm('确认删除这条自己发布的内容及其照片？此操作不可撤销。'))load('withdraw_own',item.id);
              }));
          }else row.append(button('查看举报',()=>{if(current())load('inspect_report',item.id);}));
          body.append(row);
        }
        if(offset)body.append(button('上一页',()=>{if(current()){offset-=20;load();}}));
        if(result.items.length===20)body.append(button('下一页',()=>{if(current()){offset+=20;load();}}));
        return;
      }
      if(action==='list'){
        if(!Array.isArray(result.items)||typeof result.receiving!=='boolean')throw Error();
        const paused=!result.receiving;
        const label=paused?'恢复接收图片':'暂停接收图片';
        body.append(make('p',paused?'当前暂停新图片送审，已收申请可以继续处理。':'新头像和含照片的游记需要人工审核。'),
          button(label,()=>{if(current()&&window.confirm('确认'+label+'？现有待审内容会保留。'))load(paused?'resume':'pause');}),
          button('刷新',()=>{if(current()){offset=0;load();}}));
        if(!result.items.length)body.append(make('p','本页没有待审内容。'));
        for(const item of result.items) {
          const row=make('p');
          row.append(button((item.kind==='avatar'?'广场头像':'图文游记')+' · '+new Date(item.created).toLocaleString('zh-CN'),()=>{
            if(current())load('inspect',item.id);
          }));
          body.append(row);
        }
        if(offset)body.append(button('上一页',()=>{if(current()){offset-=20;load();}}));
        if(result.items.length===20)body.append(button('下一页',()=>{if(current()){offset+=20;load();}}));
        return;
      }
      if(action!=='inspect'&&action!=='inspect_report'){
        if(action==='accept_rules_v1'&&result.accepted!==true)throw Error();
        if(['approve','reject','keep','remove','suspend','withdraw_own'].includes(action)&&result.decision!==action)throw Error();
        offset=0;return load();
      }
      body.append(button('返回队列',()=>{if(current())load();}));
      if(reports){
        if(!Array.isArray(result.reasons)||!result.reasons.length)throw Error();
        const reasons=make('ol');reasons.className='review-reasons';
        for(const reason of result.reasons)reasons.append(make('li',reason));
        body.append(make('h3','举报理由'),reasons);
      }
      body.append(make('h3',result.kind==='avatar'?'广场头像':result.kind==='reply'?'被举报的评论':result.title));
      for(const text of [result.body,result.url,result.route&&JSON.stringify(result.route)]) {
        if(text){const p=make('p',text);p.style.overflowWrap='anywhere';body.append(p);}
      }
      if(!Array.isArray(result.photos)||(!reports&&!result.photos.length)||result.photos.length>6)throw Error();
      const pending=[];
      for(const [index,jpeg] of result.photos.entries()) {
        if(typeof jpeg!=='string'||jpeg.length>327680||!/^[A-Za-z0-9+/]+={0,2}$/.test(jpeg))throw Error();
        const img=make('img');
        img.alt='待审照片 '+(index+1);
        img.style.cssText='display:block;max-width:100%;max-height:70vh;object-fit:contain;margin:1em 0';
        img.src='data:image/jpeg;base64,'+jpeg;
        body.append(img);pending.push(img.decode());
      }
      const choose=(mode,text)=>button(text,()=>{
        if(!current()||!window.confirm('确认'+text+'？'))return;
        load(mode,id);
      });
      const approve=reports?choose('keep','保留内容'):choose('approve','通过并向会员公开');
      approve.disabled=true;
      const label=make('label'),ack=make('input');
      ack.type='checkbox';ack.disabled=true;
      ack.onchange=()=>{approve.disabled=ack.disabled||!ack.checked;};
      if(reports){
        label.append(ack,' 已查看全部举报理由及相关内容，确认保留。');
        const remove=choose('remove','移除内容'),ban=choose('suspend','移除内容并暂停作者的广场权限');
        ban.className='review-remove';
        body.append(label,approve,remove,ban);
      }else{
        label.append(ack,' 已逐张查看照片及相关内容，确认符合社区规则。');
        body.append(label,approve,choose('reject','拒绝并清除待审内容'));
      }
      const checked=await Promise.allSettled(pending);
      if(!current())return;
      if(checked.some(x=>x.status!=='fulfilled'))body.append(make('p',reports?'图片未能全部显示，无法保留。':'图片未能全部显示，无法通过。'));
      else ack.disabled=false;
    } catch (error) {
      if(!current())return;
      body.setAttribute('aria-busy','false');
      const message=error?.status===404 ? '举报与图片审核尚未启用。请先核对后台审核接口。'
        : error?.reviewExpired===true ? '审核登录已过期。请先保存工作台中的修改，退出后重新登录，再打开「广场举报与图片审核」。'
        : action==='accept_rules_v1'&&error?.reviewRestricted===true ? '无法登记，请核对当前账号是否受到广场限制。'
        : error?.reviewAdminDenied===true ? '当前账号没有广场审核权限。请核对管理员身份。'
        : error?.status===403 ? '当前账号无图片审核权限或举报处置权限。请核对管理员身份和登录状态。'
        : action==='accept_rules_v1' ? '暂时无法确认是否已登记。请先重新查询，未登记时再确认。'
        : '未能确认结果。可能有新举报、审核已过期或连接中断，请重新查询并打开详情。';
      body.replaceChildren(make('p',message),button('重新查询',()=>{if(current()){offset=0;load();}}),
        button(reports?'图片预审':'会员举报',()=>{if(current())switchQueue(reports?'list':'reports');}));
    }
  }
  load();
  return {destroy:reset};
}
