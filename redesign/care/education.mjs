// Original educational copy and diagrams. No product photographs or third-party
// artwork are reproduced. Medical decisions remain with the treating institution.
const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));

const sources = {
  lilly: 'https://www.lillymedical.cn/zh-cn/diabetes/mounjaro',
  pmda: 'https://www.pmda.go.jp/PmdaSearch/rdDetail/iyaku/2499422G1024_1',
  nhc: 'https://www.nhc.gov.cn/wjw/c100395/202206/262eb1058d3c4274927f67a28660e502/files/1733795761985_78363.pdf',
  customs: 'https://www.customs.go.kr/kcs/na/ntt/selectNttInfo.do?bbsId=1362&mi=2891&nttSn=10183043&nttSnUrl=9fb9787afeecb32cf250e3dcd7fc0d8b',
};

const copy = {
  ko: {
    title: '중국판 마운자로, 먼저 알아둘 것',
    intro: '중국어 포장이라 낯설고, 일본 제품과 숫자가 달라 헷갈릴 수 있습니다. 제품의 이름, 포장 형태, 실제 진료 절차를 나눠 보면 이해하기 쉽습니다.',
    identity: '중국에서 판매되는 Mounjaro의 중국어 상품명은 穆峰达입니다. 성분명은 터제파타이드(tirzepatide)이며 처방이 필요한 의약품입니다. “중국판”은 판매 시장을 구분하는 표현이지, 제조 국가나 개별 제품의 진위를 보증하는 말은 아닙니다.',
    packagingTitle: '같은 숫자보다, 무엇을 뜻하는 숫자인지.',
    packagingText: '포장에서 먼저 확인할 것은 펜 전체 함량인지, 고정된 1회분인지입니다. 중국 공식 자료에는 다회용 펜과 1회용 펜이 함께 안내되어 있어, 중국 제품을 모두 “한 펜에 4회분”으로 보면 안 됩니다.',
    tableCaption: '중국과 일본의 대표적인 펜 형태 비교',
    tableHeads: ['확인할 제품 형태', '표기를 읽는 기준'],
    tableRows: [
      ['중국 다회용 펜', '한 펜에 고정된 4회분. 펜 전체 함량과 1회분을 구분합니다.'],
      ['중국 1회용 프리필드 펜', '한 기기를 한 번 사용합니다. 실제 포장과 설명서를 확인합니다.'],
      ['일본 ATEOS', '한 기기를 한 번 사용하는 형태입니다. 1회분을 기준으로 비교합니다.'],
    ],
    packagingNote: '이는 포장 표기를 이해하기 위한 설명입니다. 용량 변경, 임의 분할 또는 남은 약액 사용을 안내하는 내용이 아닙니다. 본인에게 적합한 제품·용량·수량은 의사가 결정합니다.',
    packagingAlt: '중국의 다회용 펜은 한 펜에 고정된 네 회분, 중국의 일회용 펜과 일본 ATEOS는 기기 하나에 한 회분이라는 포장 형태 비교 개념도',
    packagingCaption: '직접 제작한 포장 구조 개념도입니다. 실제 약품·포장 사진이 아니며 크기와 외형을 재현하지 않았습니다.',
    lillyLabel: '릴리 중국 · 제품과 사용설명서', pmdaLabel: '일본 PMDA · 제품 정보',
    processTitle: '온라인으로 소통해도, 진료 방식은 의사가 정합니다.',
    processText: '상담과 일정 조율은 온라인으로 진행할 수 있습니다. 다만 중국 인터넷 진료는 명확한 진단이 있는 진료기록을 바탕으로 담당 의사가 재진 가능 여부를 판단합니다. 한국에서 사용한 경험이나 여권만으로 온라인 진료가 확정되지는 않습니다.',
    processSteps: [
      ['처음 문의할 때', '도시·체류 일정·필요한 소통 지원부터 확인합니다. 여권 사진이나 진료기록을 공개 문의에 올리지 마세요.'],
      ['이용 기관을 확인한 뒤', '기관이 요구하는 본인 확인과 진료자료, 제출 방법을 안내받습니다. 의사가 대면 진료가 필요하다고 판단하면 방문 절차를 확인합니다.'],
      ['진료 후', '처방 여부와 용량·수량은 의사, 처방 확인·조제·복약지도는 약사의 역할입니다. 처방이 나오지 않거나 요청과 달라질 수 있습니다.'],
    ],
    processAlt: '온라인 소통으로 일정과 기관을 확인한 다음 의사가 진료기록을 검토하여 온라인 재진 또는 방문 진료를 판단하는 흐름도',
    processCaption: '직접 제작한 절차 개념도입니다. 특정 기관의 접수 화면이나 진료 승인 사례가 아닙니다.',
    nhcLabel: '중국 국가위생건강위원회 · 인터넷 진료 감독 세칙 (PDF)',
    receiptTitle: '수령 장소보다 먼저, 보관 조건을 확인하세요.',
    receiptText: '호텔에서 받을 계획이라면 택배를 받아주는지뿐 아니라 약사가 안내한 조건으로 보관할 수 있는지도 확인해야 합니다. 일반적인 호텔 미니바가 약품 보관 조건을 충족한다고 단정할 수는 없습니다.',
    receiptItems: [
      '담당 병원·약국이 확인한 발송일, 예상 도착일과 수령 주소',
      '호텔의 대리 수령 허용 여부, 수령인과 실제 보관 방법',
      '해당 제품의 온도 조건, 포장 상태와 이상 시 연락할 기관',
    ],
    receiptNote: '약품의 보관·출고·배송 관리는 담당 병원·약국이 진행합니다. 포장 손상이나 온도 이탈이 의심되면 사용 전에 담당 약사에게 확인하세요. 휴대용 보냉 파우치는 보조용품이며 냉장 보관이나 온도 확인을 대신하지 않습니다.',
    receiptAlt: '수령 전 기관의 일정과 호텔 보관 가능 여부를 확인하고 수령 시 포장과 온도 관련 안내를 확인하는 개념도',
    receiptCaption: '직접 제작한 수령 확인 개념도입니다. 실제 배송 포장이나 온도 기록의 증빙이 아닙니다.',
    faqTitle: '많이 걱정하시는 부분',
    faqs: [
      ['정상 유통 제품인지 어떻게 확인하나요?', '실제 판매 병원·약국의 정보와 자격, 본인 처방·조제 내역, 제품명·규격·유효기간·승인번호, 구매 영수증을 함께 확인하세요. 추적코드 조회 결과도 실물과 대조해야 합니다. 사진이나 코드 하나만으로 정품 여부와 보관 품질을 모두 판단할 수는 없습니다.'],
      ['중국과 일본 중 어느 쪽이 더 간편한가요?', '국가명만으로 정하기 어렵습니다. 외국인 접수, 진료기록 인정 여부, 온라인·방문 진료, 언어 지원, 약국 수령과 체류 일정을 실제 기관별로 비교해야 합니다. 일본도 기관에 따라 온라인 진료나 외국어 지원을 제공할 수 있습니다.'],
      ['중국에서 받은 약을 한국에 가져갈 수 있나요?', '한국 관세청은 정상 의료체계를 통해 처방·구매한 자가 치료용 의약품의 개인 휴대 반입을 조건부로 허용하고 있습니다. 제품 형태와 수량, 필요한 서류 등 본인의 적용 조건을 출국 전에 최신 공식 안내로 확인하세요. 중국 내 수령, 한국 개인 휴대 반입, 한국으로의 우편 배송은 각각 다른 절차입니다.'],
      ['제품이 같으면 누구나 같은 효과를 기대해도 되나요?', '본인에게 맞는지, 어떤 주의사항이 있는지는 진료로 확인해야 합니다. 국가나 가격만으로 적합성과 효과를 판단하지 마세요. 이 페이지는 제품 표기와 이용 절차를 설명하며, 개인별 치료나 용량을 권하지 않습니다.'],
    ],
    customsLabel: '한국 관세청 · 자가 치료용 의약품 휴대 반입 안내',
    checked: '정보 확인: 2026.12.20. 실제 제품에 동봉된 최신 설명서와 담당 의사·약사 안내를 우선 확인하세요.',
  },
  zh: {
    title: '中国版 Mounjaro，先了解这些',
    intro: '中文包装可能让人陌生，与日本产品不同的数字也容易混淆。把产品名称、包装类型和实际问诊流程分开看，会更容易理解。',
    identity: '穆峰达是 Mounjaro 在中国销售时的中文商品名，成分为替尔泊肽（tirzepatide），属于处方药。“中国版”用于区分销售市场，不能据此判断制造国或保证某一件实物的真伪。',
    packagingTitle: '先看数字代表什么，再作比较。',
    packagingText: '先确认标注的是整支总含量，还是固定单次剂量。中国官方资料同时列有多剂量笔和单次预填充笔，不能把所有中国包装都理解为“一支四次”。',
    tableCaption: '中国与日本常见注射笔包装形式比较',
    tableHeads: ['需要确认的产品类型', '如何理解标注'],
    tableRows: [
      ['中国多剂量预装笔', '一支包含四个固定剂量。需区分整支总含量与单次剂量。'],
      ['中国单次预填充笔', '一支装置单次使用。以实际包装及说明书为准。'],
      ['日本 ATEOS', '一支装置单次使用。比较时应以单次剂量为基础。'],
    ],
    packagingNote: '以上仅用于解释包装标注，不是调整剂量、自行分针或使用残余药液的指引。适用产品、用量和数量由医师决定。',
    packagingAlt: '包装结构概念图：中国多剂量笔为一支四个固定剂量，中国单次笔和日本ATEOS为一支装置一个剂量',
    packagingCaption: '原创包装结构示意图，并非药品或药盒实拍，未还原产品尺寸及外观。',
    lillyLabel: '礼来中国：产品与使用说明书', pmdaLabel: '日本 PMDA：产品信息',
    processTitle: '可以线上沟通，问诊方式仍由医师判断。',
    processText: '咨询和时间协调可以在线完成。但中国互联网诊疗需要依据已有明确诊断的病历资料，由接诊医师判断是否符合复诊条件。曾在韩国使用过药物或持有护照，不代表一定可以线上问诊。',
    processSteps: [
      ['初次咨询', '先确认城市、停留日期和需要的沟通协助。不要在公开咨询中提交护照照片或病历。'],
      ['确认实际机构后', '了解机构要求的身份核验、就诊资料及提交方式。医师如认为需要面诊，再确认到院流程。'],
      ['就诊后', '是否开具处方、剂量及数量由医师决定；药师负责审方、调配与用药指导。也可能无法开具处方，或与原先请求不同。'],
    ],
    processAlt: '先在线沟通行程并确认机构，再由医师审核诊疗资料，判断线上复诊或到院面诊的流程示意图',
    processCaption: '原创流程示意图，并非某家机构的登记页面或问诊获批案例。',
    nhcLabel: '中国国家卫生健康委员会：互联网诊疗监管细则（PDF）',
    receiptTitle: '确定收取地点之前，先确认保管条件。',
    receiptText: '计划在酒店收取时，除了酒店能否代收快递，还需确认能否按药师要求保管。普通酒店迷你吧不一定满足药品保管条件。',
    receiptItems: [
      '由实际医院或药房确认的出库日、预计到达日与收取地址',
      '酒店是否允许代收、由谁收取，以及实际保管方式',
      '具体产品的温度条件、包装状态与发生异常时的联系机构',
    ],
    receiptNote: '药品保管、出库与配送管理由实际医院或药房进行。如怀疑包装损坏或温度异常，使用前请向负责药师确认。便携保温袋只是辅助用品，不能代替冷藏保管或温度核验。',
    receiptAlt: '收取前向机构确认日期及酒店保管能力，收取时检查包装并核对温度相关说明的示意图',
    receiptCaption: '原创收取确认示意图，并非实际配送包装或温度记录证明。',
    faqTitle: '大家容易担心的问题',
    faqs: [
      ['如何核验是否来自正规流通渠道？', '请一并核实实际销售医院或药房的信息与资质、本人处方及调配记录、品名、规格、有效期、批准文号和购买票据。追溯码查询结果也需与实物核对。仅凭照片或一个码，无法全面判断真伪及保管质量。'],
      ['中国和日本，哪一边流程更方便？', '不能只按国家判断。需要逐一比较实际机构能否接诊外国人、是否接受既有病历、线上或面诊条件、语言支持、药房收取方式与停留行程。日本也可能有机构提供线上问诊或外语协助。'],
      ['在中国收取后，可以携带返回韩国吗？', '韩国关税厅已对通过正规医疗体系获得处方及购买的自用治疗药品，有条件允许个人携带入境。出境前请按产品类型、数量、所需文件等情况，确认最新官方规则。中国境内收取、个人携带入境韩国和邮寄至韩国，属于不同程序。'],
      ['产品相同，就可以期待同样效果吗？', '是否适用以及有哪些注意事项，需要通过问诊确认。不要仅凭国家或价格判断适用性和效果。本页解释产品标注和办理流程，不提供个人治疗或用量建议。'],
    ],
    customsLabel: '韩国关税厅：自用治疗药品个人携带入境说明',
    checked: '资料核对：2026.12.20。请优先核对实际产品随附的最新说明书及接诊医师、药师的说明。',
  },
};

function sourceLink(url, label) {
  return `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)}<span aria-hidden="true"> ↗</span></a>`;
}

function figure(lang, name, alt, caption) {
  return `<figure class="care-education-figure"><img src="/care/assets/images/${name}-${lang}.svg" width="600" height="520" loading="lazy" decoding="async" alt="${escape(alt)}"><figcaption>${escape(caption)}</figcaption></figure>`;
}

export function renderCareEducation(language = 'ko') {
  const lang = language === 'zh' ? 'zh' : 'ko';
  const t = copy[lang];
  return `<section class="care-shell care-section care-education" id="china-mounjaro" aria-labelledby="care-education-title">
  <header class="care-education-header"><h2 id="care-education-title">${escape(t.title)}</h2><p class="care-education-intro">${escape(t.intro)}</p><p>${escape(t.identity)}</p></header>
  <article class="care-education-row" aria-labelledby="care-education-packaging-title">
    ${figure(lang,'packaging',t.packagingAlt,t.packagingCaption)}
    <div class="care-education-copy"><h3 id="care-education-packaging-title">${escape(t.packagingTitle)}</h3><p>${escape(t.packagingText)}</p><div class="care-education-table-wrap"><table><caption>${escape(t.tableCaption)}</caption><thead><tr>${t.tableHeads.map(text=>`<th scope="col">${escape(text)}</th>`).join('')}</tr></thead><tbody>${t.tableRows.map(([title,text])=>`<tr><th scope="row">${escape(title)}</th><td>${escape(text)}</td></tr>`).join('')}</tbody></table></div><p class="care-education-note">${escape(t.packagingNote)}</p><p class="care-education-sources">${sourceLink(sources.lilly,t.lillyLabel)} ${sourceLink(sources.pmda,t.pmdaLabel)}</p></div>
  </article>
  <article class="care-education-row" aria-labelledby="care-education-receipt-title">
    ${figure(lang,'receiving',t.receiptAlt,t.receiptCaption)}
    <div class="care-education-copy"><h3 id="care-education-receipt-title">${escape(t.receiptTitle)}</h3><p>${escape(t.receiptText)}</p><ul>${t.receiptItems.map(text=>`<li>${escape(text)}</li>`).join('')}</ul><p class="care-education-note">${escape(t.receiptNote)}</p></div>
  </article>
  <div class="care-education-faq"><h3>${escape(t.faqTitle)}</h3><div class="care-faq-list"><details><summary>${escape(t.processTitle)}<span aria-hidden="true">＋</span></summary><p>${escape(t.processText)}</p><p>${escape(t.processSteps[0][1])}</p><p>${escape(t.processSteps[2][1])}</p><p class="care-education-sources">${sourceLink(sources.nhc,t.nhcLabel)}</p></details>${t.faqs.map(([question,answer],index)=>`<details><summary>${escape(question)}<span aria-hidden="true">＋</span></summary><p>${escape(answer)}</p>${index===2?`<p class="care-education-sources">${sourceLink(sources.customs,t.customsLabel)}</p>`:''}</details>`).join('')}</div></div>
  <p class="care-education-checked">${escape(t.checked)}</p>
</section>`;
}
