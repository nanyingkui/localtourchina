(()=>{
const records={airport:{title:"张家界机场接送",page:'airport-transfer.html'},charter:{title:"一日包车（含司机）",page:'day-charter.html'},guide:{title:"当地韩语旅游导游",page:'korean-guide.html'}};
const defaults=id=>({id,fields:{date:'',party:'4',direction:'pickup',vehicleType:'car9',route:'city',endZone:'city',tourRoute:'forest',days:'1',hours:'6',startTime:'09:00',preference:'any'},quote:null,notes:{}});
// Canonicalize valid numeric inputs before a quote key is made and on draft restore.
// Leave incomplete and out-of-range drafts untouched for the form to correct.
function partySize(value){
 const raw=String(value??'');
 const count=Number(raw);
 return /^([0-9]+(\.[0-9]+)?|\.[0-9]+)([Ee][+-]?[0-9]+)?$/.test(raw) &&
  Number.isInteger(count) && count>=1 && count<=100 ? String(count) : null;
}
function read(id){
 try{
  const state={...defaults(id),...JSON.parse(sessionStorage.getItem('ltc-service-'+id)||'{}')};
  const count=partySize(state.fields?.party);
  if(count!==null)state.fields.party=count;
  return state;
 }catch{return defaults(id);}
}
const save=s=>{try{sessionStorage.setItem('ltc-service-'+s.id,JSON.stringify(s));}catch{}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const won=n=>window.Notebook.money(n);
const zones={city:"张家界市区",wulingyuan:"武陵源"},vehicles={auto:"按人数推荐",car9:"9座 · 最多8位游客",car14:"14座 · 最多13位游客"},routes={forest:"森林公园＋魅力湘西接送",tianmen:"天门山＋市区接送",canyon:"黄龙洞＋大峡谷接送"};
function conditions(s){const f=s.fields;if(s.id==='guide')return {date:f.date,party:f.party,days:f.days,hours:f.hours,startTime:f.startTime,preference:f.preference};return {productId:s.id==='charter'?'day-charter':f.direction==='dropoff'?'airport-dropoff':'airport-pickup',conditions:{date:f.date,party:f.party,mode:'private',vehicleType:f.vehicleType,route:f.route,...(s.id==='charter'?{tourRoute:f.tourRoute,endZone:f.endZone}:{})}};}
const key=s=>JSON.stringify(conditions(s));
function valid(s){if(!s.quote||s.quote.key!==key(s))return false;if(s.id!=='guide'&&Number(s.quote.pricingRevision||0)<7)return false;const expiry=s.quote.expiresOn;return !expiry||new Date(Date.now()+8*3600000).toISOString().slice(0,10)<=expiry;}
async function refresh(s){if(s.id==='guide'||!s.quote)return;const requestKey=key(s);s.quote=null;save(s);try{const response=await window.Notebook.api('/api/transport/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(conditions(s)),signal:AbortSignal.timeout(15000)});const result=await response.json();if(key(s)!==requestKey)return;if(response.ok&&result.status==='ok'&&Number.isFinite(result.quote?.totalKRW)){s.quote={...result.quote,key:requestKey};if(!valid(s))s.quote=null;}save(s);}catch{if(key(s)===requestKey){s.quote=null;save(s);}}}
function title(s){return s.id==='airport'?"张家界机场 "+(s.fields.direction==='dropoff'?"送机":"接机"):records[s.id].title;}
function rows(s){const f=s.fields,common=[["日期",f.date||"尚未确定"],["人数",f.party+"人"]];if(s.id==='guide')return [...common,["行程",`${f.days}天连续使用 · 每天 ${f.hours}小时 · ${f.startTime} 希望开始时间`],["导游",f.preference==='owner'?"希望指定罗途查经营者 · 需确认能否安排":"普通韩语旅游导游"]];return [...common,["接送",s.id==='charter'?`${zones[f.route]} 出发 → ${zones[f.endZone]} 结束`:(f.direction==='dropoff'?`${zones[f.route]} 酒店 → 张家界机场`:`张家界机场 → ${zones[f.route]} 酒店`)],...(s.id==='charter'?[["路线",routes[f.tourRoute]]]:[]),["车型",vehicles[f.vehicleType]]];}
function fleetText(q){return Object.entries(q.fleet||{}).filter(([,n])=>n>0).map(([k,n])=>(k==='car9'?"9座":k==='car14'?"14座":k)+' '+n+"辆").join(' + ');}
function priceHTML(s){if(!valid(s))return "<div class=\"service-price\"><b>核对我们的条件对应的费用</b><p>选择日期、人数和使用区间后查看费用。尚未确定，也可以先不查价格直接咨询。</p></div>";const q=s.quote;if(s.id==='guide')return `<div class="service-price"><b>1位导游 · ${s.fields.days}天基础费用</b><strong>${won(q.totalKRW)}</strong><p>每天6小时基础价 ${won(window.Notebook.data.catalog['local-guide'].pricing.standard_daily_krw)} · 韩语游览讲解<br>不是按每位游客计费。</p><p class="extra-fee"><b>直接支付给导游的加时费用： ${won(q.extraKRW)}</b><br>${q.extraKRW?"每天超过6小时的 "+(Number(s.fields.hours)-6)+"小时 × "+s.fields.days+"天。":"所选行程每天不超过6小时。"}<br>每增加1小时 ${won(window.Notebook.data.catalog['local-guide'].pricing.overtime_direct_krw)}。不满1小时如何计费，请提前确认。</p><p>所选时间的导游费用合计 ${won(q.totalKRW+q.extraKRW)}<br>导游与游客的交通、门票、餐饮和住宿另计。<br>价格依据核对于2026.11.17 · 实际能否安排人员尚待确认</p></div>`;return `<div class="service-price" data-fx-date="${esc(q.quoteFx.date)}"><b>所选条件的车辆总价</b><strong>${window.Notebook.transportMoney(q)}</strong><p>${fleetText(q)} · ${esc(s.fields.party)}人<br>这是全部车辆的合计费用，不是人均价格。</p><p>使用日期 ${esc(s.fields.date)} · 查询价格有效日期 ${esc(q.expiresOn)}<br>含车辆、司机及确认区间的道路、停车、夜间行驶、行程内等候。导游、门票、餐饮、住宿另计。</p><p>车辆安排、行李装载及其他需求，请在预订前确认。</p></div>`;}
function priceLines(s){if(!valid(s))return "当前条件的有效费用尚待确认，请按实际行程与要求说明总价。";const q=s.quote;if(s.id==='guide')return `已查看的导游基础费用： ${won(q.totalKRW)} (${s.fields.days}天，每天基础6小时）\n直接支付的加时费用： ${won(q.extraKRW)} ／导游费用合计 ${won(q.totalKRW+q.extraKRW)}\n导游和游客的交通、门票、餐饮及住宿另计。请确认实际人员安排和其他费用。`;return `已查看的整车费用： ${window.Notebook.transportMoney(q)} (${fleetText(q)}，非人均价格）\n查询价格有效日期： ${q.expiresOn}\n含车辆、司机及确认区间的道路、停车、夜间行驶、行程内等候。导游、门票、餐饮、住宿另计。请确认实际车辆安排及其他条件。`;}
window.Services={records,read,save,partySize,esc,won,zones,vehicles,routes,conditions,key,valid,refresh,title,rows,fleetText,priceHTML,priceLines};
})();
