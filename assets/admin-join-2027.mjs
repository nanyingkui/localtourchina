const routes={forest:'森林公园',tianmen:'天门山',canyon:'黄龙洞＋大峡谷',furong:'芙蓉镇'};
const slots={...routes,forest2:'森林公园 · 第 2 天',forest3:'森林公园 · 第 3 天',forest4:'森林公园 · 第 4 天'};
const own=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
export function joinFields(order,esc) {
  if(!['guide','combo','daytour'].includes(order.service)) return '';
  const saved=order.admin_data?.join_2027||{};
  const fields=Object.entries(slots).map(([id,title])=>{
    const line=saved[id],key='join27'+id;
    return `<div class="form-grid"><label class="wide"><input type="checkbox" id="${key}" ${line?'checked':''}> ${title}</label>
    <label>游览日<input id="${key}Date" type="date" min="2027-01-01" max="2027-12-31" value="${esc(line?.date||'')}"></label>
    <label>本单人数<input type="number" min="1" max="99" step="1" inputmode="numeric" id="${key}Pax" value="${esc(String(line?.pax||''))}"></label>
    <label class="wide">合团安排<select id="${key}Open"><option value="0">仅内部统计</option><option value="1" ${line?.open===true?'selected':''}>开放招募</option></select></label></div>`;
  });
  return `<details class="admin-optional" id="join27Editor" ${Object.keys(saved).length?'open':''}><summary>2027 韩语拼团 · 参团登记</summary>
  <p class="admin-section-help">只勾选本单实际报名的拼团线路。每条线填本单人数，不是全团人数。同一行程请勿重复登记。取消勾选并保存可撤出该线路。</p>
  <p>仅供应商已确认、客人可见状态为“预订已确认”的正式有效订单计数。确认愿意继续拼团后选“开放招募”。保存处理进度后生效。</p>
  ${fields.slice(0,4).join('')}
  <details id="join27More" ${['forest2','forest3','forest4'].some(id=>saved[id])?'open':''}><summary>森林公园多日入园</summary>${fields.slice(4).join('')}</details></details>`;
}
export function saveJoinFields(q,data){
  const enrolled={};
  for(const [id,name] of Object.entries(slots)){
    const key='join27'+id;
    if(!q(key).checked) continue;
    const date=q(key+'Date').value,pax=Number(q(key+'Pax').value);
    if(!/^2027-\d\d-\d\d$/.test(date)||Number.isNaN(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||!Number.isInteger(pax)||pax<1||pax>99){
      q('join27Editor').open=true;
      throw Error(name+'请填有效的 2027 年游览日期和本订单实际参团人数。');
    }
    if(id.startsWith('forest')&&Object.keys(enrolled).some(k=>k.startsWith('forest')&&enrolled[k].date===date)){
      q('join27Editor').open=true;
      if(q('join27More'))q('join27More').open=true;
      throw Error('森林公园同一游览日只登记一次，请核对日期与人数。');
    }
    enrolled[id]={date,pax,open:q(key+'Open').value==='1'};
  }
  if(Object.keys(enrolled).length) data.join_2027=enrolled;
  else delete data.join_2027;
}
export function joinBoard({api,q,active}){
  const panel=document.createElement('details');
  panel.className='admin-optional';
  panel.innerHTML='<summary>2027 拼团人数与招募状态</summary><p>每 30 秒刷新。只统计已确认且供应商已确认的拼团，不含关闭、取消、归档、测试或已全额退回的流水订单。同日同线路全部允许招募、至少 2 人且符合提前期时，官网最多推荐最近 3 班。其他班次仅内部显示。</p><button type="button" class="secondary">刷新人数</button><div role="status"></div>';
  q('metrics').after(panel);
  const status=panel.querySelector('[role=status]');
  let generation=0;
  const refresh=async()=>{
    if(!panel.open||!active()||document.hidden||panel.closest('[hidden]')) return;
    const seq=++generation;
    try{
      const data=await api('/rest/v1/rpc/ltc_join_2027',{method:'POST',body:'{}',cache:'no-store',signal:AbortSignal.timeout(12000)});
      if(seq!==generation||!active())return;
      if(!Array.isArray(data?.tours))throw Error();
      const lines=data.tours.filter(x=>own(routes,x.route)).map(x=>{
        const el=document.createElement('p');
        el.textContent=x.day+' · '+routes[x.route]+' · 已确认 '+x.pax+' 人 · '+(x.listed?'官网推荐中':'仅内部');
        return el;
      });
      status.replaceChildren(document.createTextNode((lines.length?'已更新':'暂无符合统计条件的拼团')+' · '+new Date().toLocaleTimeString('zh-CN')),...lines);
    }catch{if(seq===generation&&active())status.textContent='本次人数读取失败，请稍后刷新。'}
  };
  panel.addEventListener('toggle',refresh);
  panel.querySelector('button').onclick=refresh;
  document.addEventListener('visibilitychange',refresh);
  setInterval(refresh,30000);
  return {refresh,clear(){generation++;status.replaceChildren();panel.open=false;}};
}
