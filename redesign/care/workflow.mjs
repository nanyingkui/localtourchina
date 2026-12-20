import {CARE_RESERVATION_PER_PERSON_KRW} from '../public/assets/care-pricing.mjs';
const e=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const deposit=CARE_RESERVATION_PER_PERSON_KRW.toLocaleString('en-US');
const copy={
 ko:{
  title:'문의부터 수령까지, 다섯 단계.',
  steps:[['기관·견적 확인','도시·일정과 실제 이용 기관 확인'],['예약금·진료','진행 동의 후 예약금 납부·기관 접수'],['본인 처방 확인','기관이 발급한 본인 처방을 직접 확인'],['내역 동의·잔금','처방·최종 내역에 동의한 뒤 잔금 납부'],['배송·수령','기관 발송 또는 가능한 장소에서 본인 수령']],
  more:'단계별 준비 사항 보기',
  details:[['상담·견적','첫 문의는 무료입니다. 도시·도착일·출국일·인원과 필요한 도움을 알려 주세요. 기존 포장 정보는 아는 경우에만 전달하시면 됩니다. 실제 기관, 전체 예상 비용과 포함 항목, 수령 일정 및 취소 조건을 확인한 뒤 진행을 결정합니다.'],['예약금·기관 접수','예약금 입금 확인 후 기관과 자료 전달 방법에 동의하고, 별도 안내에 따라 여권 사진 등 필요한 자료를 준비합니다. 본인이 실제 진료를 받아야 하며, 처방 여부·규격·수량은 의사가 결정합니다.'],['본인 처방 확인','기관이 발급한 본인의 실제 처방전(전자 처방 포함)을 제공받아 확인합니다. 기관명·처방 의사·발급일·본인 정보와 약품명·규격·수량을 대조하며, 다른 점이나 궁금한 점은 기관에 먼저 확인합니다.'],['최종 내역·잔금','처방과 최종 내역에 동의한 뒤 실제 납부액을 뺀 잔금을 납부합니다. 약품·기관 비용과 번역·조율 서비스 비용의 지급 대상을 구분하고, 변경 사항은 결제 전에 확인합니다.'],['수령·후속 확인','호텔 수령은 호텔명·정확한 주소·숙박일·예약자 영문명·수령인·중국 연락처를 확인합니다. 호텔의 수령·보관 가능 여부도 미리 확인합니다. 실제 발송 후 배송 정보를 안내하며, 수령 내용이나 포장에 문제가 있으면 기관·운송사에 확인합니다.']],
  payTitle:'견적에 동의한 뒤 예약금, 처방 확인 후 잔금.',
  deposit:'예약금',amount:`1인 ${deposit}원`,advance:'견적·진행 조건에 동의한 뒤 납부',
  balance:'잔금',formula:'최종 총액 − 실제 납부액',after:'처방·최종 내역 확인 후 납부',
  note:'예약금은 총액에 포함됩니다. 개인 예상 총액이 200,000원보다 낮으면 예약금을 별도로 확인합니다.',
  payMore:'결제 방법·변경·환불 안내',
  payDetails:[['결제 방법','공식 상담 채널에서 가능한 송금·결제 방법, 통화, 수납 주체와 계좌·예금주를 안내합니다. 환율·견적 유효기간·수수료와 약품·진료·번역·조율·배송의 포함 범위도 결제 전에 확인합니다.'],['입금 확인','입금자명·금액·입금 시각을 알려 주세요. 증빙을 보내실 때는 잔액과 무관한 거래 내역을 가려 주세요. 실제 입금을 확인한 뒤 다음 단계를 안내합니다.'],['변경·취소·환불','진행 불가·처방 변경·고객 취소 시 적용되는 조건을 결제 전에 서면으로 안내합니다. 환불 대상·금액·처리 주체·기한과 이미 발생한 비용은 실제 약정에 따라 확인합니다. 추가 비용은 사전에 확인받습니다.']],
 },
 zh:{title:'从咨询到收取，五步看懂。',
  steps:[['机构与报价','确认城市、行程及实际接洽机构'],['预约金与诊疗','同意办理后支付预约金，安排机构登记'],['本人处方核对','收到并核对机构开具的本人真实处方'],['明细同意与尾款','确认处方和最终明细后，支付尾款'],['配送或取药','由机构发货，或在确认的地点本人收取']],
  more:'展开各步骤的准备事项',
  details:[['咨询与报价','首次咨询免费。告知城市、到达与离境日、人数及需要的协助；知道既有包装信息时再补充。确认实际机构、预计总额、包含项目、收取时间和取消条件后，再决定办理。'],['预约金与机构登记','核实预约金入账后，确认机构并同意资料传递方式，再按单独说明准备护照照片等所需资料。由本人接受实际诊疗，处方是否开具、规格和数量由医生决定。'],['本人处方核对','由机构提供实际开具的本人处方（含电子处方），核对机构、医师、开具日期、本人信息、品名、规格及数量。如有不一致或疑问，先向机构确认。'],['最终明细与尾款','本人同意处方与最终明细后，按最终总额减去实际已付支付尾款。区分药品、机构费用与翻译协调服务费的收款方；变更事项在付款前确认。'],['收取与后续跟进','酒店收件需核对酒店名、准确地址、住宿日期、预约人英文名、收件人及中国可联络号码，提前确认能否代收和按药房要求保管。机构实际发出后告知物流信息；收件或包装有问题时，协助向机构、承运方核实。']],
  payTitle:'同意报价后付预约金，核对处方后付尾款。',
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


// This describes a real institution-issued prescription handoff. It is not a
// sample prescription, an automated verification badge, or a medical-data form.
export function renderPrescriptionCheck(lang='ko'){
 const zh=lang==='zh';
 const title=zh?'支付尾款前，单独核对本人处方。':'잔금 전에, 본인 처방을 한 번 더 확인합니다.';
 const intro=zh?'本人完成问诊后，由医疗机构提供实际开具的处方。我们可以协助翻译，让你看懂并核对后再继续。':'본인이 진료를 받은 뒤, 의료기관이 실제로 발급한 처방전을 확인하는 단계입니다. 필요한 내용을 한국어로 이해하고 대조할 수 있도록 번역을 돕습니다.';
 const items=zh?[
  ['谁开具','机构名称、开方医师与开具日期。本人处方由实际接诊机构提供；有疑问时，通过机构官方联系方式或其提供的处方核验渠道确认，不能以服务报价单代替。'],
  ['是否对应本人','本人向机构核对姓名等身份信息，以及药品名称、规格和数量；不一致时先向机构确认。'],
  ['费用是否一致','核对处方对应的最终明细、各项收款方及取消条件。有变更先说明并取得同意，再支付尾款。']
 ]:[
  ['누가 발급했는지','기관명·처방 의사·발급일을 확인합니다. 의문이 있으면 기관의 공식 연락처나 기관이 안내한 처방 확인 경로로 발급 여부를 확인하세요. 서비스 견적서로 대신하지 않습니다.'],
  ['본인 처방과 맞는지','본인이 기관에 이름 등 신원 정보와 약품명·규격·수량을 대조합니다. 일치하지 않거나 이해하기 어려운 점은 기관에 먼저 확인합니다.'],
  ['최종 내역과 맞는지','처방에 따른 최종 비용, 각 지급 대상과 취소 조건을 확인합니다. 변경 사항을 설명받고 동의한 뒤 잔금을 납부합니다.']
 ];
 const note=zh?'处方及身份资料通过确认后的机构渠道提供，不在本页上传。如需翻译，仅按同意的范围传递必要信息。药师仍须审方；问诊并不保证开具处方。':'처방전·신원 자료는 확인한 기관의 안내에 따라 전달하며 이 페이지에 올리지 않습니다. 번역에 필요한 정보만 동의한 범위에서 전달합니다. 약사의 처방 확인 절차는 별도이며, 진료가 처방 발급을 보장하지는 않습니다.';
 return `<section class="care-shell care-rx-review" id="prescription-check" aria-labelledby="care-rx-title"><div><h2 id="care-rx-title">${e(title)}</h2><p>${e(intro)}</p><a href="#process">${zh?'查看完整办理顺序':'전체 진행 순서 보기'}</a></div><div><dl>${items.map(([heading,text])=>`<div><dt>${e(heading)}</dt><dd>${e(text)}</dd></div>`).join('')}</dl><p class="care-rx-note">${e(note)}</p></div></section>`;
}
