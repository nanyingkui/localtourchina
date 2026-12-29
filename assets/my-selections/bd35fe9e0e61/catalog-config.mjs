import {furongPackageRate,FURONG_ADDON_KRW} from './package-rates.mjs';
import {runtimeFetch} from './runtime-api.mjs';
import {transportLines,transportMissing,transportDisplay,retiredPairQuote} from './transport-quote.mjs';
import {vehicleServiceQuote,vehicleConditionLines,vehicleMissing} from './vehicle-service.mjs';
// Reference prices mirror the existing catalogue. No inferred price for larger/shared parties.
export const pick=(lang,ko,zh,en)=>lang==='zh'?zh:lang==='en'?en:ko;
// A private party of two needs the day's train/transfer or overnight
// arrangements checked. A shared example may still use its own group rate.
export function needsPairConfirmation(id,conditions){
 return ['furong','fenghuang','56fh'].includes(id)&&Number(conditions?.party)===2;
}
export function referenceQuote(record,conditions,regular45){
 const n=Number(conditions.party),p=record.pricing;
 // An old catalogue may still be in the browser when a tour moves to manual review.
 if(p.requires_manual_review||p.policy==='competitor_usd_from')return null;
 if(p.policy==='vehicle_service')return vehicleServiceQuote(record,conditions);
 if(['dated_package','transport_server'].includes(p.policy))return null; // Private, date-specific costing is server-owned.
 if(!Number.isInteger(n)||n<1||n>99||!conditions.mode)return null;
 const date=conditions.date;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date||'')||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)return null;
 if(p.unit==='guide-day'){
  const start=Date.parse(conditions.date),end=Date.parse(conditions.endDate||conditions.date),days=(end-start)/86400000+1;
  const minutes=s=>/^\d{2}:\d{2}$/.test(s||'')?Number(s.slice(0,2))*60+Number(s.slice(3)):NaN;
  const hours=(minutes(conditions.endTime)-minutes(conditions.startTime))/60;
  if(conditions.guideMeals==='quote')return null;
  if(conditions.mode!=='private'||n>12||conditions.language!=='ko'||conditions.guideRole!=='tour'||!Number.isInteger(days)||days<1||days>31||!(hours>0&&hours<=12))return null;
  return {perUnitKRW:p.standard_daily_krw,perPersonKRW:null,totalKRW:p.standard_daily_krw*days,unit:'guide-day',days,hours,fxCnyFloor:p.fx_cny_floor,overtimeHoursPerDay:Math.max(0,hours-p.included_hours),directGuideOvertimeKRW:p.overtime_direct_krw,basis:'reference',currency:'KRW',conditions:{...conditions}};
 }
 if(p.unit==='group'){
  const start=Date.parse(conditions.date),end=Date.parse(conditions.endDate);
  const days=(end-start)/86400000+1;
  if(conditions.mode!=='private'||!Number.isInteger(days)||days<1||days>p.max_days)return null;
  return {perUnitKRW:p.price,perPersonKRW:null,totalKRW:p.price,unit:'group',basis:'reference',currency:'KRW',conditions:{...conditions}};
 }
 if(record.discovery?.group==='packages'&&(!conditions.arrival||!conditions.departure||!conditions.season||!conditions.room))return null;
 if(p.policy==='quote_required'||p.policy==='existing_service_form')return null;
 if(conditions.room==='extra'||record.id==='fenghuang'&&(!conditions.room||!conditions.season))return null;
 if(p.minimum_party&&n<p.minimum_party||p.maximum_reference_party&&n>p.maximum_reference_party)return null;
 if(conditions.mode==='shared'){
  if(record.discovery?.group!=='nearby')return null;
  const exampleParty=Math.max(4,n),table=p.season_rates?p.season_rates[conditions.season||'regular']:p.rates;
  const per=table?.[exampleParty];
  if(!per)return null;
  if(needsPairConfirmation(record.id,conditions))return {basis:'shared-example',productId:record.id,exampleParty,ownParty:n,perPersonKRW:per,totalKRW:null,fxCnyFloor:p.fx_cny_floor,conditions:{...conditions}};
  const privatePer=table?.[n];if(!privatePer)return null;
  return {basis:'shared-example',exampleParty,ownParty:n,perPersonKRW:per,privatePerPersonKRW:privatePer,savingPerPersonKRW:Math.max(0,privatePer-per),totalKRW:null,fxCnyFloor:p.fx_cny_floor,conditions:{...conditions}};
 }
 if(needsPairConfirmation(record.id,conditions))return null;
 const rates=p.rates||{};
 let per=p.price||rates[n];
 const scenario=conditions.arrival+'_'+conditions.departure;
 if(p.scenario_rates)per=p.scenario_rates[conditions.season]?.[scenario]?.[n];
 else if(p.season_rates)per=p.season_rates[conditions.season||'regular']?.[n];
 if(!per)return null;
 let previous=p.scenario_rates?.[conditions.season]?.[scenario]?.[n-1];
 if(record.id==='45furong'){
  per=furongPackageRate(regular45,conditions.season,scenario,n);
  if(!per)return null;
  previous=furongPackageRate(regular45,conditions.season,scenario,n-1);
 }
 return {productId:record.id,checkPartyRate:Boolean(previous&&per>previous),perPersonKRW:per,totalKRW:per*n,basis:p.price?'from':'reference',currency:'KRW',fxCnyFloor:p.fx_cny_floor,validUntil:p.valid_until,nights:p.nights,scenario,conditions:{...conditions}};
}
export async function resolveReferenceQuote(record,conditions,regular45){
 if(record.pricing.policy==='transport_server'){
  if(!conditions.date||!conditions.party||!conditions.mode||transportMissing(record,conditions,'en').length)return {status:'missing',quote:null};
  // The guided form omits this tariff key. Preserve explicit keys on legacy quotes.
  const request=record.pricing.service_type==='day_tour'&&!conditions.vehicleType?{...conditions,vehicleType:'auto'}:conditions;
  const response=await runtimeFetch('/api/transport/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId:record.id,conditions:request}),signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Quote temporarily unavailable');
  const result=await response.json();
  if(result.quote&&retiredPairQuote(record.id,conditions,result.quote))return {status:'pending',quote:null};
  if(result.quote)result.quote.conditions={...conditions};return result;
 }
 if(needsPairConfirmation(record.id,conditions)&&conditions.mode==='private')return {status:'pair_review',quote:null};
 if(record.pricing.policy!=='dated_package')return {status:'ok',quote:referenceQuote(record,conditions,regular45)};
 if(!conditions.date||!conditions.party||!conditions.hotel)return {status:'missing',quote:null};
 const response=await runtimeFetch('/api/package34/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(conditions),signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error('Quote temporarily unavailable');
 return response.json();
}
export function conditionText(c,lang,record=null){
 const w=(...x)=>pick(lang,...x),transport=record?.pricing?.policy==='vehicle_service'||(record?.pricing?.policy==='transport_server'&&record.pricing.service_type!=='day_tour');
 const labels={endDate:['마지막 이용일','服务结束日','Last service date'],servicePlace:['미팅 장소·호텔·도시','集合地点、酒店与城市','Meeting place, hotel and city'],language:['안내 언어','服务语言','Service language'],startTime:['시작 시간','开始时间','Start time'],endTime:['종료 시간','结束时间','End time'],guideRole:['서비스 종류','服务类型','Service type'],guidePreference:['희망 가이드','意向导游','Preferred guide'],transport:['교통 준비','交通安排','Transport'],tickets:['입장권','门票安排','Tickets'],guideMeals:['가이드 식사','导游用餐','Guide meals'],serviceScope:['구체적인 요청','具体需求','Specific help']};
 const values={ko:['한국어','韩语','Korean'],zh:['중국어','中文','Chinese'],en:['영어 (가능 여부 확인)','英语（待确认）','English (subject to availability)'],tour:['여행 안내','旅行向导','Tour guiding'],daily:['일상 통역','生活翻译','Everyday interpreting'],business:['비즈니스 통역','商务翻译','Business interpreting'],own:['직접 준비','自行安排','Already arranged'],taxi:['택시·디디','出租车 / 网约车','Taxi / ride hail'],request:['견적 필요','需要报价','Quote needed'],provided:['일행과 함께 제공','随团提供','Provided with our group'],quote:['식대 포함 견적 요청','需含餐补报价','Include meal allowance']};
 const extra=Object.entries(labels).filter(([key])=>c[key]&&!((transport||record?.pricing?.service_type==='day_tour')&&key==='startTime')).map(([key,label])=>w(...label)+': '+(values[c[key]]?w(...values[c[key]]):c[key]));
 if(record?.pricing?.policy==='vehicle_service')extra.push(...vehicleConditionLines(c,lang));
 if(record?.pricing?.policy==='transport_server')extra.push(...transportLines(c,lang,record));
 const hotel=record?.pricing?.hotelOptions?.find(h=>h.id===c.hotel);
 if(c.hotel)extra.push(w('호텔','酒店','Hotel')+': '+(hotel?.names?.[lang]||c.hotel));
 if(c.departure)extra.push(w('출발 항공편','返程航班时段','Departure flight')+': '+(c.departure==='night'?w('늦은 저녁','深夜','Late night'):w('오후','下午','Afternoon')));
 if(c.season)extra.push(w('여행 시기','价格适用日期','Travel period')+': '+(c.season==='holiday'?w('공휴일·호텔 할증','节假日及酒店加价日','Holiday / hotel surcharge'):w('일반 날짜','平日','Regular dates')));
 return [c.date&&`${w('날짜','日期','Date')}: ${c.date}`,c.party&&`${w('우리 일행','同行人数','Our party')}: ${c.party} ${w('명','人','guests')}`,c.mode&&(transport?w('차량 이용 방식','用车方式','Transfer type')+': '+(c.mode==='shared'?w('합승 좌석','拼车座位','Shared seats'):w('우리 일행 전용','本团专车','Private vehicle')):w('출발 방식','出发方式','Departure')+': '+(c.mode==='shared'?w('합류 희망','申请拼团','Join a group'):w('우리 일행 단독','独立出发','Private departure'))),c.arrival&&w('도착','抵达','Arrival')+': '+(c.arrival==='late'?w('늦은 도착','晚到','Late arrival'):w('정오 무렵 도착','中午抵达','Midday arrival')),c.room&&w('객실','房间','Rooms')+': '+(c.room==='extra'?w('추가 객실 요청','额外房间','Extra rooms requested'):w('2인 1실','双人一间','Twin sharing')),...extra,c.notes&&w('추가 요청','补充要求','Requests')+': '+c.notes].filter(Boolean).join('\n');
}
export function canonicalItem(record,lang,conditions={},quote=null){
 if(retiredPairQuote(record.id,conditions,quote)||quote?.basis==='benchmark-from'||record.pricing.policy==='competitor_usd_from'||record.pricing.requires_manual_review)quote=null;
 if(needsPairConfirmation(record.id,conditions)&&(conditions.mode!=='shared'||quote?.basis!=='shared-example'||quote?.privatePerPersonKRW!=null||quote?.savingPerPersonKRW!=null))quote=null;
 const w=(...x)=>pick(lang,...x),text=conditionText(conditions,lang,record);
 const missing=record.pricing.policy==='transport_server'?transportMissing(record,conditions,lang):record.pricing.policy==='vehicle_service'?vehicleMissing(record,conditions,lang):[];
 if(record.pricing.policy==='dated_package'&&!conditions.hotel)missing.push(w('호텔','酒店','Hotel'));
 if(!conditions.date)missing.push(w('날짜','日期','Date'));
 if(!conditions.party)missing.push(w('인원','人数','Party size'));
 if(!conditions.mode)missing.push(w('출발 방식','出发方式','Departure type'));
 if(record.discovery?.group==='packages'&&!conditions.arrival)missing.push(w('도착 시간','抵达时间','Arrival timing'));
 return {id:'product:'+record.id,productId:record.id,title:record.locales[lang].title,sourcePath:record.paths[lang],kind:'catalog',language:lang,conditions,quote,fields:Object.entries(conditions).map(([name,value])=>({id:'catalog-'+name,name,value:String(value),type:'text',checked:false})),summary:text.replaceAll('\n',' · ')||w('조건을 선택한 뒤 견적 확인','选择条件后确认报价','Choose conditions for a quote'),details:[text,quote?.displayText, w('최종 요금·가능 여부·포함 사항은 상담 후 확정합니다.','最终价格、可用情况及包含项须客服确认。','Final price, availability and inclusions require confirmation.')].filter(Boolean).join('\n'),amountKRW:quote?.unit==='guide-day'?(quote.estimatedSpendKRW??null):(quote?.totalKRW??null),missing};
}
// Rebuild cached text as well as clearing totals, even when offline. Keep user
// choices and notes, but never copy a retired quote from the previous summary.
export function cleanPairSelection(item,lang=item.language||'ko'){
 const id=item.productId||item.quote?.productId||item.id?.replace(/^product:/,'');
 const c=item.conditions||item.quote?.conditions||{};
 if(!retiredPairQuote(id,c,item.quote))return item;
 const record={id,pricing:{policy:'transport_server',service_type:'day_tour'}};
 const text=conditionText(c,lang,record);
 const pending=pick(lang,'두 분 요금은 다시 확인해 주세요.','双人价格须重新核对。','Please recheck the price for two.');
 return {...item,quote:null,amountKRW:null,displayAmountText:null,summary:text.replaceAll('\n',' · '),
  details:text+'\n'+pending,missing:(item.missing||[]).filter(x=>!['차량','车型','Vehicle'].includes(x))};
}
export function mergeSelection(record,lang,incoming,existing,configured){
 if(existing&&(!configured||!incoming.fields.length)){
  // Retain the saved travel conditions, but rebuild text that contained the retired price.
  if(existing.quote?.basis==='benchmark-from'||record.pricing.requires_manual_review||needsPairConfirmation(record.id,existing.conditions)){
   const clean=canonicalItem(record,lang,existing.conditions||{});
   return {...existing,quote:null,amountKRW:null,details:clean.details};
  }
  return {...cleanPairSelection(existing,lang)};
 }
 return incoming;
}

// One presentation path for product forms, saved selections and inquiry text.
export function formatReferenceQuote(input,lang,fx){
 if(!input||input.basis==='benchmark-from')return null;
 if(input.basis==='transport-server')return transportDisplay(input,lang);
 const q={...input},w=(...v)=>pick(lang,...v),currency=lang==='zh'?'CNY':lang==='en'?'USD':'KRW';
 if(q.validUntil&&new Date().toISOString().slice(0,10)>q.validUntil)return null;
 if(q.fxCnyFloor&&(!(fx?.rates?.CNY>=q.fxCnyFloor-1e-10)||!fx.date))return null;
 const fmt=(n,digits=currency==='KRW'?0:2)=>new Intl.NumberFormat(lang==='zh'?'zh-CN':lang==='en'?'en-US':'ko-KR',{style:'currency',currency,maximumFractionDigits:digits,minimumFractionDigits:digits}).format(n);
 if(q.basis==='shared-example'){
  if(lang!=='ko'&&(!(fx?.rates?.[currency]>0)||!fx.date))return null;
  const rate=lang==='ko'?1:fx.rates[currency];q.displayLanguage=lang;
  q.priceLabel=w(`${q.exampleParty}명 합류 시 1인 ${fmt(q.perPersonKRW*rate)}`,`${q.exampleParty}人成团时每人 ${fmt(q.perPersonKRW*rate)}`,`${fmt(q.perPersonKRW*rate)} each if ${q.exampleParty} guests join`);
  q.displayText=q.priceLabel+' · '+(q.ownParty===2?w('두 분만 출발할 때의 요금은 별도로 확인해요.', '两人独立出发的费用另核。', 'A private departure for two needs a separate quote.'):q.savingPerPersonKRW>0?w(`우리 ${q.ownParty}명 단독 출발보다 1인 ${fmt(q.savingPerPersonKRW*rate)} 절약 가능.`, `比我方${q.ownParty}人独立出发每人可省 ${fmt(q.savingPerPersonKRW*rate)}。`, `Potential saving of ${fmt(q.savingPerPersonKRW*rate)} each versus a private departure for your ${q.ownParty}.`):w('추가 합류 시 요금을 다시 확인합니다.','如有更多客人合流，再确认可减金额。','Any further joining guests require a revised saving estimate.'))+' '+w('예시이며 할인 확정이 아닙니다. 같은 날짜·일정의 합류 인원과 자원을 확인한 뒤 최종 금액을 안내합니다. 합류가 성사되지 않으면 단독 요금 또는 날짜 변경을 협의합니다.', '这是成团参考，不代表优惠已确认。客服落实同日同线人数及资源后确认总价；未成团时再协商独立出发价格或改期。', 'An example, not a confirmed discount. Staff confirm the same-date group and resources before quoting the total. If the group does not form, agree a private price or another date.');
  if(lang!=='ko')q.displayText+=' '+w('환율 기준일: ','汇率日期：','Exchange rate dated: ')+fx.date;
  return q;
 }
 if(lang!=='ko'&&(!(fx?.rates?.[currency]>0)||!fx.date))return null;
 const rate=lang==='ko'?1:fx.rates[currency],unit=q.perUnitKRW??q.perPersonKRW;
 const label=q.unit==='vehicle'?w('차량 1대·이번 이동','每车／本次服务','Per vehicle, this service'):q.unit==='seat'?w('1인·이번 이동','每人／本次接送','Per person, this transfer'):q.unit==='guide-day'?w('가이드 1명·1일 6시간','每位导游每天6小时','Per guide, per 6-hour day'):q.unit==='group'?w('한 팀·한 여행','每团一次旅行','Per group, per trip'):w('성인 1인','每位成人','Per adult');
 q.displayLanguage=lang;q.priceLabel=fmt(q.totalKRW*rate);
 q.displayText=label+' '+fmt(unit*rate)+(q.basis==='from'?w('부터','起',' from'):'')+' · '+w('참고 합계','参考合计','Reference total')+' '+fmt(q.totalKRW*rate);
 if(lang!=='ko'){q.fx={date:fx.date,rate,currency};q.displayText+=' · '+w('환율 기준일: ','汇率日期：','Exchange rate dated: ')+fx.date;}
 if(q.productId==='45furong'){
  const fee=FURONG_ADDON_KRW.toLocaleString('en-US');
  q.displayText+=' · '+w(
   `부용진 1인 추가 요금 ${fee}원 포함 (장가계에서 부용진까지 왕복 차량비와 기타 일정 비용)`,
   `已含芙蓉镇每人加收的 ${fee} 韩元，包括往返长途车费及该行程的其他费用。`,
   `Includes the KRW ${fee} supplement per person for round-trip transport and all other costs of the Furong excursion.`
  );
 }
 if(q.nights&&q.basis!=='dated-package'){
  const hotel=q.productId==='56fh'
    ? w('장가계 시내 4박과 봉황 1박, 조식 포함','张家界市区4晚和凤凰1晚，含早餐','4 nights in Zhangjiajie and 1 in Fenghuang, with breakfast')
    : w(`시내 기본 호텔 ${q.nights}박·조식`,`市区基础酒店${q.nights}晚含早`,`${q.nights} city-hotel nights with breakfast`);
  // Flight times alone cannot tell us which meals are served on travel days.
  const meals=Number.isInteger(q.mealCount)
    ? w(`중·석식 ${q.mealCount}회`,`正餐${q.mealCount}次`,`${q.mealCount} lunches and dinners`)
    : w('포함 식사는 항공편에 맞춰 날짜별로 확인해요.','按航班逐日确认所含正餐。','Confirm included meals day by day against the flight times.');
  q.displayText+=' · '+hotel+' · '+meals+' '+w('항공편이나 호텔, 추가 요청이 바뀌면 다시 견적합니다.','航班、酒店或额外要求变化须重算。','Different flights, hotels or extra requests require a revised quote.');
  if(q.checkPartyRate)q.displayText+=' · '+w('이 인원에서는 1인 요금이 올라갑니다. 객실 수와 차량, 일행 전체 요금을 먼저 확인해 주세요.','此人数档人均价比少一位时高，预订前请核对房数、用车和整团总价。','At this party size the rate per person rises. Check room count, vehicle and group total before booking.');
 }
 if(q.basis==='dated-package'){
  q.displayText+=' · '+(q.hotelNames?.[lang]||'')+' · '+w(`${q.nights}박·조식 포함 / 중·석식 ${q.mealCount}회`,`${q.nights}晚含早／正餐${q.mealCount}次`,`${q.nights} nights with breakfast / ${q.mealCount} lunches and dinners`);
  q.displayText+=' · '+w(`${q.rooms}개 객실 · 숙박일 ${q.hotelDates.join(', ')}`,`${q.rooms}间客房 · 入住晚间日期 ${q.hotelDates.join('、')}`,`${q.rooms} rooms · hotel nights ${q.hotelDates.join(', ')}`);
  q.displayText+=' · '+(q.hotelState==='confirmed'?w('해당 숙박일 요금 반영 · 객실 가능 여부 별도 확인','已按各晚已确认房价核算，房态另行确认','Rates for each night included; room availability to be confirmed'):w('날짜별 예상 숙박요금을 반영한 참고 견적입니다. 객실과 최종 금액은 상담 후 확정합니다.','已按逐晚住宿参考价测算；房态及最终价格经客服确认。','Includes estimated hotel rates for each night. Room availability and the final price are confirmed with our team.'));
 }
 if(q.basis==='vehicle-service')q.displayText+=' · '+w('차량·짐 적재·운행 시간과 별도 비용은 예약 전에 확인합니다.','车型、行李装载、服务时间与另付费用须预订前确认。','Confirm vehicle, luggage capacity, timing and separate expenses before booking.');
 if(q.unit==='guide-day'){
  const base=fmt(q.totalKRW*rate);
  const complete=Number.isInteger(q.overtimeHoursPerDay);
  const extra=complete?q.overtimeHoursPerDay*q.directGuideOvertimeKRW*q.days:null;
  q.estimatedSpendKRW=complete?q.totalKRW+extra:null;
  q.priceLabel=complete?fmt(q.estimatedSpendKRW*rate):w('시간 확인 필요','时长待确认','Confirm hours');
  q.displayText=w('기본 안내비 ','基础导游费 ','Base guide fee ')+base
   +' · '+w('가이드에게 직접 지급 ','另付导游 ','Paid directly to guide ')+(complete?fmt(extra*rate):q.priceLabel)
   +' · '+w('가이드 비용 합계 ','导游费用合计 ','Estimated guide total ')+q.priceLabel;
  if(lang!=='ko')q.displayText+=' · '+w('환율 기준일: ','汇率日期：','Exchange rate dated: ')+fx.date;
 }
 if(q.unit==='guide-day')q.displayText+=' · '+w(`${q.days}일 기본 안내비. 하루 6시간 초과분은 시간당 ₩20,000을 가이드에게 별도 지급합니다. 1시간 미만 정산은 사전 확인합니다.`,`${q.days}天基础导游费。每天超过6小时的部分，按₩20,000／小时另付导游；不足1小时如何结算须事前确认。`,`${q.days} day(s) of base guiding. Beyond 6 hours per day, pay the guide ₩20,000 per hour separately; agree partial-hour billing in advance.`);
 q.displayText+=' · '+w('최종 확정 전 참고 금액','参考报价，尚未最终确认','Estimate, subject to confirmation');
 return q;
}

let liveFxRequest;
export function latestExchangeRates(){
 if(!liveFxRequest)liveFxRequest=fetch('https://api.frankfurter.dev/v1/latest?base=KRW&symbols=CNY,USD',{signal:AbortSignal.timeout(8000)}).then(r=>r.ok?r.json():null).catch(()=>null);
 return liveFxRequest;
}
