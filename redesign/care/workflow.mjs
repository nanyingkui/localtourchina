import {CARE_RESERVATION_PER_PERSON_KRW} from '../public/assets/care-pricing.mjs';
const e=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const deposit=CARE_RESERVATION_PER_PERSON_KRW.toLocaleString('en-US');
const copy={
 ko:{
  title:'문의부터 수령까지, 네 단계.',
  steps:[['상담·견적','도시·일정·각자의 규격과 수량 확인'],['예약금·진료','진행 동의 후 예약금 납부·기관 접수'],['처방 확인·잔금','처방과 최종 금액 확인 후 잔금 납부'],['배송·수령','기관 발송 또는 가능한 장소에서 본인 수령']],
  more:'단계별 준비 사항 보기',
  details:[['상담·견적','첫 문의는 무료입니다. 도시·도착일·출국일·인원과 각자의 기존 포장 규격·수량을 알려 주세요. 실제 기관, 전체 예상 비용과 포함 항목, 수령 일정 및 취소 조건을 확인한 뒤 진행을 결정합니다.'],['예약금·기관 접수','예약금 입금 확인 후 기관과 자료 전달 방법에 동의하고, 별도 안내에 따라 여권 사진 등 필요한 자료를 준비합니다. 본인이 실제 진료를 받아야 하며, 처방 여부·규격·수량은 의사가 결정합니다.'],['처방 확인·잔금','기관의 처방 안내와 최종 비용을 확인한 뒤 실제 납부액을 뺀 잔금을 납부합니다. 규격·수량·비용이 달라지면 먼저 설명하고 동의를 받습니다.'],['수령·후속 확인','호텔 수령은 호텔명·정확한 주소·숙박일·예약자 영문명·수령인·중국 연락처를 확인합니다. 호텔의 수령·보관 가능 여부도 미리 확인합니다. 실제 발송 후 배송 정보를 안내하며, 수령 내용이나 포장에 문제가 있으면 기관·운송사에 확인합니다.']],
  payTitle:'예약금 먼저, 처방 확인 후 잔금.',
  deposit:'예약금',amount:`1인 ${deposit}원`,advance:'견적·진행 조건에 동의한 뒤 납부',
  balance:'잔금',formula:'최종 총액 − 실제 납부액',after:'처방·최종 내역 확인 후 납부',
  note:'예약금은 총액에 포함됩니다. 개인 예상 총액이 200,000원보다 낮으면 예약금을 별도로 확인합니다.',
  payMore:'결제 방법·변경·환불 안내',
  payDetails:[['결제 방법','공식 상담 채널에서 가능한 송금·결제 방법, 통화, 수납 주체와 계좌·예금주를 안내합니다. 환율·견적 유효기간·수수료와 약품·진료·번역·조율·배송의 포함 범위도 결제 전에 확인합니다.'],['입금 확인','입금자명·금액·입금 시각을 알려 주세요. 증빙을 보내실 때는 잔액과 무관한 거래 내역을 가려 주세요. 실제 입금을 확인한 뒤 다음 단계를 안내합니다.'],['변경·취소·환불','진행 불가·처방 변경·고객 취소 시 적용되는 조건을 결제 전에 서면으로 안내합니다. 환불 대상·금액·처리 주체·기한과 이미 발생한 비용은 실제 약정에 따라 확인합니다. 추가 비용은 사전에 확인받습니다.']],
 },
 zh:{title:'从咨询到收取，四步看懂。',
  steps:[['咨询报价','确认城市、行程及每位的规格与支数'],['预约金与诊疗','同意办理后支付预约金，安排机构登记'],['处方确认与尾款','核对处方和最终费用后，支付尾款'],['配送或取药','由机构发货，或在确认的地点本人收取']],
  more:'展开各步骤的准备事项',
  details:[['咨询与报价','首次咨询免费。告知城市、到达与离境日、人数，以及每位已有的包装规格与支数。确认实际机构、预计总额、包含项目、收取时间和取消条件后，再决定办理。'],['预约金与机构登记','核实预约金入账后，确认机构并同意资料传递方式，再按单独说明准备护照照片等所需资料。由本人接受实际诊疗，处方是否开具、规格和数量由医生决定。'],['处方与尾款','核对机构转达的处方与最终费用后，按最终总额减去实际已付金额支付尾款。规格、数量或费用有变化时，先说明并征得同意。'],['收取与后续跟进','酒店收件需核对酒店名、准确地址、住宿日期、预约人英文名、收件人及中国可联络号码，提前确认能否代收和按药房要求保管。机构实际发出后告知物流信息；收件或包装有问题时，协助向机构、承运方核实。']],
  payTitle:'先付预约金，确认处方后付尾款。',
  deposit:'预约金',amount:`每位 ${deposit} 韩元`,advance:'确认报价与办理条件后支付',balance:'尾款',formula:'最终总额 − 实际已付',after:'核对处方与最终明细后支付',note:'预约金包含在总价里。个人预计总额低于 200,000 韩元时，预约金单独确认。',payMore:'展开付款方式、变更与退款说明',payDetails:[['付款方式','通过官方咨询渠道告知可用的汇款／支付方式、币种、收款主体、账号及户名。付款前核对汇率、报价有效期、手续费，以及药费、诊疗、翻译、协调、配送的包含范围。'],['入账确认','告知付款人姓名、金额与时间。提供凭证时，请遮挡余额和无关交易。实际核实入账后，告知下一步安排。'],['变更、取消与退款','付款前书面说明无法办理、处方变化及客人取消时适用的条款。可退项目、金额、处理主体、时限与已发生费用，按实际约定核实；新增费用先说明并确认。']],
 }
};
export function renderPurchaseProcess(lang='ko'){
 const t=copy[lang]||copy.ko;
 return `<section class="care-shell care-simple-process" id="process" aria-labelledby="care-process-title"><h2 id="care-process-title">${e(t.title)}</h2><ol class="care-simple-steps">${t.steps.map(([title,text],i)=>`<li><span aria-hidden="true">${i+1}</span><div><h3>${e(title)}</h3><p>${e(text)}</p></div></li>`).join('')}</ol><details class="care-simple-more"><summary>${e(t.more)}</summary><dl>${t.details.map(([title,text])=>`<div><dt>${e(title)}</dt><dd>${e(text)}</dd></div>`).join('')}</dl></details></section>`;
}
export function renderPaymentProcess(lang='ko'){
 const t=copy[lang]||copy.ko;
 return `<section class="care-shell care-simple-payment" id="payment" aria-labelledby="care-payment-title"><h2 id="care-payment-title">${e(t.payTitle)}</h2><dl class="care-simple-amounts"><div><dt>${e(t.deposit)}</dt><dd><strong>${e(t.amount)}</strong><span>${e(t.advance)}</span></dd></div><div><dt>${e(t.balance)}</dt><dd><strong>${e(t.formula)}</strong><span>${e(t.after)}</span></dd></div></dl><p class="care-simple-note">${e(t.note)}</p><details class="care-simple-more"><summary>${e(t.payMore)}</summary><dl>${t.payDetails.map(([title,text])=>`<div><dt>${e(title)}</dt><dd>${e(text)}</dd></div>`).join('')}</dl></details></section>`;
}
