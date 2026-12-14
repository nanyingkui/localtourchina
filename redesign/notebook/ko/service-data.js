(()=>{
const records={airport:{title:'장가계 공항 픽업·샌딩',page:'airport-transfer.html'},charter:{title:'기사 포함 일일 전용차량',page:'day-charter.html'},guide:{title:'한국어 현지 관광 가이드',page:'korean-guide.html'}};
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
const zones={city:'장가계 시내',wulingyuan:'무릉원'},vehicles={auto:'인원에 맞춰 추천',car9:'9인승 · 여행객 최대 8명',car14:'14인승 · 여행객 최대 13명'},routes={forest:'삼림공원 + 매력상서 차량 이동',tianmen:'천문산 + 시내 차량 이동',canyon:'황룡동 + 대협곡 차량 이동'};
function conditions(s){const f=s.fields;if(s.id==='guide')return {date:f.date,party:f.party,days:f.days,hours:f.hours,startTime:f.startTime,preference:f.preference};return {productId:s.id==='charter'?'day-charter':f.direction==='dropoff'?'airport-dropoff':'airport-pickup',conditions:{date:f.date,party:f.party,mode:'private',vehicleType:f.vehicleType,route:f.route,...(s.id==='charter'?{tourRoute:f.tourRoute,endZone:f.endZone}:{})}};}
const key=s=>JSON.stringify(conditions(s));
function valid(s){if(!s.quote||s.quote.key!==key(s))return false;if(s.id!=='guide'&&Number(s.quote.pricingRevision||0)<7)return false;const expiry=s.quote.expiresOn;return !expiry||new Date(Date.now()+8*3600000).toISOString().slice(0,10)<=expiry;}
async function refresh(s){if(s.id==='guide'||!s.quote)return;const requestKey=key(s);s.quote=null;save(s);try{const response=await window.Notebook.api('/api/transport/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(conditions(s)),signal:AbortSignal.timeout(15000)});const result=await response.json();if(key(s)!==requestKey)return;if(response.ok&&result.status==='ok'&&Number.isFinite(result.quote?.totalKRW)){s.quote={...result.quote,key:requestKey};if(!valid(s))s.quote=null;}save(s);}catch{if(key(s)===requestKey){s.quote=null;save(s);}}}
function title(s){return s.id==='airport'?'장가계 공항 '+(s.fields.direction==='dropoff'?'샌딩':'픽업'):records[s.id].title;}
function rows(s){const f=s.fields,common=[['날짜',f.date||'아직 미정'],['인원',f.party+'명']];if(s.id==='guide')return [...common,['일정',`${f.days}일 연속 · 하루 ${f.hours}시간 · ${f.startTime} 시작 희망`],['가이드',f.preference==='owner'?'로투차 운영자 지정 희망 · 가능 여부 확인':'일반 한국어 관광 가이드']];return [...common,['이동',s.id==='charter'?`${zones[f.route]} 출발 → ${zones[f.endZone]} 종료`:(f.direction==='dropoff'?`${zones[f.route]} 호텔 → 장가계 공항`:`장가계 공항 → ${zones[f.route]} 호텔`)],...(s.id==='charter'?[['동선',routes[f.tourRoute]]]:[]),['차종',vehicles[f.vehicleType]]];}
function fleetText(q){return Object.entries(q.fleet||{}).filter(([,n])=>n>0).map(([k,n])=>(k==='car9'?'9인승':k==='car14'?'14인승':k)+' '+n+'대').join(' + ');}
function priceHTML(s){if(!valid(s))return '<div class="service-price"><b>우리 조건의 금액을 확인해요</b><p>날짜와 인원, 이용 구간을 선택하고 요금을 확인하세요. 아직 미정이면 금액 없이도 상담할 수 있어요.</p></div>';const q=s.quote;if(s.id==='guide')return `<div class="service-price"><b>가이드 1명 · ${s.fields.days}일 기본금액</b><strong>${won(q.totalKRW)}</strong><p>1일 6시간 기본 ${won(window.Notebook.data.catalog['local-guide'].pricing.standard_daily_krw)} · 한국어 관광 안내<br>인원당 금액이 아닙니다.</p><p class="extra-fee"><b>가이드에게 직접 지급할 초과 시간 비용: ${won(q.extraKRW)}</b><br>${q.extraKRW?'하루 6시간을 넘는 '+(Number(s.fields.hours)-6)+'시간 × '+s.fields.days+'일.':'선택한 일정은 하루 6시간 이내입니다.'}<br>추가 1시간당 ${won(window.Notebook.data.catalog['local-guide'].pricing.overtime_direct_krw)}. 1시간 미만은 사전 확인.</p><p>선택한 시간의 가이드 비용 합계 ${won(q.totalKRW+q.extraKRW)}<br>가이드·여행객의 교통·입장·식사·숙박은 별도.<br>요금 기준 확인 2026.11.17 · 실제 배정 가능 여부는 확인 전</p></div>`;return `<div class="service-price" data-fx-date="${esc(q.quoteFx.date)}"><b>선택한 조건의 차량 전체 금액</b><strong>${window.Notebook.transportMoney(q)}</strong><p>${fleetText(q)} · ${esc(s.fields.party)}명<br>한 사람당 가격이 아닌 전체 차량 합계입니다.</p><p>이용일 ${esc(s.fields.date)} · 조회 요금 유효일 ${esc(q.expiresOn)}<br>차량·기사·확인 구간의 도로·주차·야간 운행·일정 내 대기 포함. 가이드·입장권·식사·숙박 별도.</p><p>차량 배정과 짐 적재, 추가 요청은 예약 전 확인합니다.</p></div>`;}
function priceLines(s){if(!valid(s))return '현재 조건의 유효한 금액은 아직 확인 전입니다. 실제 일정과 조건으로 총액을 안내해 주세요.';const q=s.quote;if(s.id==='guide')return `확인한 가이드 기본금액: ${won(q.totalKRW)} (${s.fields.days}일, 하루 6시간 기본)\n초과 시간 직접 지급 비용: ${won(q.extraKRW)} / 가이드 비용 합계 ${won(q.totalKRW+q.extraKRW)}\n가이드와 여행객의 교통·입장·식사·숙박은 별도입니다. 실제 배정과 추가 비용을 확인해 주세요.`;return `확인한 차량 전체 요금: ${window.Notebook.transportMoney(q)} (${fleetText(q)}, 인당 가격 아님)\n조회 요금 유효일: ${q.expiresOn}\n차량·기사·확인 구간 도로/주차/야간/일정 내 대기 포함. 가이드·입장·식사·숙박 별도. 실제 차량 배정과 추가 조건을 확인해 주세요.`;}
window.Services={records,read,save,partySize,esc,won,zones,vehicles,routes,conditions,key,valid,refresh,title,rows,fleetText,priceHTML,priceLines};
})();
