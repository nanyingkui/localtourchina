import {MOUNJARO_SPECS} from './care-request.mjs';
import {CUSTOMER_CHAT_URL} from '../src/chat-handoff.mjs';
const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));
// Reuse the owner's existing LocalTourChina channel. This is a plain link:
// no SDK, tracking, automatic messages or customer data in the destination.
export const CARE_KAKAO_URL = CUSTOMER_CHAT_URL;

const copy = {
  ko: {
    title: 'Local Tour Care · 중국 의료 통역·약국 이용 도움',
    description: '중국 진료 예약, 한중 통역, 약국 문의와 본인 약 수령 절차를 돕습니다. 진행 전에 담당 기관과 전체 비용, 결제·환불 조건을 서면으로 안내합니다.',
    skip: '본문으로 바로가기', home: 'LocalTourChina 홈', language: '언어 선택', sectionNav: '페이지 안내',
    services: '지원 내용', process: '진행 방법', fees: '비용 안내', ask: '지원 가능 여부 문의',
    eyebrow: '중국 방문객을 위한 한중 소통 지원',
    headline: ['중국 진료와 약국 이용,', '한국어로 소통하세요.'],
    intro: '진료 예약, 약국 문의, 본인 약 수령까지. 직접 요청하신 내용을 중국어로 전달하고, 기관의 안내를 한국어로 이해하도록 돕습니다.',
    cta: '필요한 도움 선택하기', secondary: '카카오톡으로 바로 문의',
    heroNote: '필요한 서비스를 고르면 문의 내용을 정리해 드립니다. 복사한 뒤 로컬투어차이나 카카오톡 채널에 보내 주세요.',
    kakaoChannel: '카카오톡 채널 · 로컬투어차이나',
    kakaoOpen: '카카오톡 채팅 열기',
    kakaoNotice: '채팅창을 연 뒤 메시지를 보내야 대화가 시작됩니다.',
    kakaoNewWindow: '새 창에서 열림',
    kakaoReceipt: '카카오톡으로 이어서 문의하시려면 접수번호를 복사한 뒤 채팅창에 직접 붙여 넣어 보내 주세요. 양식 내용은 자동으로 전송되지 않습니다.',
    medicineEntry: '마운자로(Mounjaro) 관련 소통 안내',
    medicineEyebrow: '약품명과 지원 범위',
    medicineTitle: '마운자로 · Mounjaro',
    medicineIdentity: '중국 상품명은 穆峰达입니다. 성분명은 터제파타이드(tirzepatide)이며, 처방이 필요한 의약품입니다.',
    medicineSource: '명칭 확인: 릴리 중국 공식 제품 정보',
    medicineScopeTitle: '의료기관·약국에 문의할 때, 한국어로 소통하세요.',
    medicineScope: '중국 방문 중 마운자로와 관련해 의료기관이나 약국에 문의하실 때, 한중 통역·번역과 진료 예약 문의, 약국 연락, 본인 수령 절차를 돕습니다.',
    medicineRoles: '처방 여부는 의사가 진료 후 결정하고, 약사는 처방 검토와 복약지도를 담당합니다. 실제 담당 기관과 필요한 절차는 방문 도시와 일정에 맞춰 안내합니다.',
    medicineProcess: '마운자로 문의 내용 선택하기',
    noteLabel: '이렇게 준비해 주세요', noteTitle: '도시, 날짜, 필요한 도움.',
    noteItems: [['01', '방문할 중국 도시'], ['02', '예정 날짜 또는 미정'], ['03', '진료 통역·약국 이용 도움']],
    noteFooter: '첫 문의에 여권 사진이나 병력은 필요하지 않아요.',
    servicesEyebrow: '필요한 부분부터', servicesTitle: '무엇을 도와드릴까요?',
    serviceCards: [
      ['calendar', '예약 문의와 일정 조율', '방문 도시와 일정을 바탕으로 기관 이용 절차, 예약 가능 여부와 준비 사항을 확인합니다.'],
      ['speech', '한국어·중국어 소통', '예약·접수 과정의 의사소통과 기관에서 안내한 내용을 이해하도록 돕습니다. 지원 방식과 범위는 먼저 확인합니다.'],
      ['bag', '약국 문의·구매 절차 도움', '본인이 요청한 내용의 번역, 약국의 가격·수령 안내 확인을 돕습니다. 중국 내 배송은 실제 주소와 체류 일정, 보관·운송 조건을 함께 확인합니다.'],
    ],
    pharmacyTitle: '약국에 물어보고 싶은 내용이 있나요?',
    pharmacyIntro: '아래에서 해당 약품 문의와 필요한 수령·배송 도움을 고른 뒤 카카오톡으로 보내 주세요. 담당 기관과 필요한 정보, 전달 방법을 안내한 뒤 본인 동의를 받아 번역·전달합니다.',
    pharmacyCases: [
      ['일상적인 약국 이용', '감기 등으로 약국 상담이 필요할 때 소통을 돕습니다. 처방이 필요한 제품인지는 약사가 실제 제품별로 확인합니다.'],
      ['처방이 필요한 약 문의', '항생제 등 처방약은 의사의 진료·처방과 약사의 처방 검토를 거칩니다. 구매 가능한 품목·규격·수량은 그 결과에 따라 확인합니다.'],
    ],
    rolesTitle: '역할을 분명하게 안내합니다',
    roles: 'Local Tour Care는 번역·통역과 절차 조율을 맡습니다. 처방 여부는 처방권이 있는 의사가 진료 후 결정하며, 약사는 처방 검토·조제와 복약지도를 담당합니다. 진행 전에 실제 의료기관·약국과 서비스 제공자를 안내합니다.',
    processEyebrow: '문의부터 진행까지', processTitle: '확인하고, 선택하고, 진행합니다.',
    steps: [
      ['선택하고 카카오톡으로 보내기', '필요한 도움·도시·일정을 선택하면 문의 내용을 정리해 드립니다. 복사한 내용을 카카오톡에 붙여 넣고 직접 보내 주세요.'],
      ['기관과 서비스 견적 확인', '지원 범위와 담당 기관, 서비스 견적 및 결제·취소·환불 조건을 먼저 확인합니다. 약품 비용은 필요한 처방과 약국 확인 후 안내합니다.'],
      ['번역·전달과 본인 수령', '동의한 범위에서 번역·전달합니다. 필요한 진료와 약국 확인을 거쳐 전체 비용 내역을 안내하고, 본인 확인 후 구매·수령을 조율합니다.'],
    ],
    feesEyebrow: '결제 전에 한눈에',
    feesTitle: '전체 비용을 먼저, 항목은 투명하게.',
    feesIntro: '약값만 따로 보여드리는 대신, 필요한 지원을 합친 전체 견적과 각 항목을 함께 안내합니다.',
    feeComponents: [['약품 비용', '약국 확인 금액'], ['번역·통역 비용', '지원 범위·시간별 확인'], ['조율 서비스 비용', '요청 내용별 확인'], ['진료·배송 등', '발생 시 별도 표시']],
    quoteLabel: '고객이 확인할 금액',
    quoteValue: '모든 항목을 합친 최종 총액',
    quoteNote: '선택한 문의 내용을 카카오톡으로 보내 주시면 각 방문객의 요청에 맞춰 전체 견적을 안내합니다. 약품 비용은 실제 처방과 약국 확인 결과에 따릅니다. 결제 전 견적에 통화, 적용 환율, 유효기간과 각 수납 주체를 표시합니다.',
    quoteCta: '내 일정에 맞는 견적 문의',
    feeTitle: '비용과 진행 기준',
    feeIntro: '이 페이지의 첫 문의 접수는 무료입니다. 실제 서비스와 제3자 비용은 서면 안내에 동의한 뒤 약정에 따라 진행합니다.',
    feeItems: [
      ['전체 금액을 먼저 확인', '견적에는 서비스 비용과 의료기관·약국 등 제3자 비용, 각 수납 주체를 구분해 적습니다. 추가 비용은 동의 후 진행합니다.'],
      ['일정과 완료 기준을 함께 확인', '서비스 범위, 완료 기준, 선결제·잔금 시점과 중국 내 수령 일정을 확정한 뒤 진행합니다. 배송이 필요한 경우 출국 전 여유 시간을 확보해 주세요.'],
      ['변경·취소 조건을 결제 전에 확인', '환불 대상, 처리 기한과 이미 발생한 제3자 비용의 취급을 서면으로 안내합니다. 일정이나 제공 가능 범위가 바뀌면 먼저 알려드립니다.'],
    ],
    inquiryEyebrow: '이메일로 문의하기', inquiryTitle: '이메일 답변을 원하시나요?',
    inquiryIntro: '이메일로 답변받고 싶으시면 아래 양식을 이용해 주세요. 제출이 완료되면 접수번호가 표시됩니다.',
    dataNote: '첫 문의에는 여행 일정과 연락 정보만 받습니다. 여권 사진, 처방전, 병력 또는 계좌 정보는 입력하지 마세요.',
    city: '방문 도시', cityPlaceholder: '예: 상하이 / 上海', cityHelp: '중국 전 지역을 입력할 수 있습니다. 한글·중문 모두 가능해요.',
    date: '도움이 필요한 날짜', dateUnknown: '날짜는 아직 미정이에요',
    service: '필요한 도움', servicePlaceholder: '가장 필요한 도움을 선택해 주세요',
    serviceOptions: [['appointment', '예약 문의·일정 조율'], ['interpretation', '한중 통역·소통 지원'], ['collection', '약국 문의·본인 수령 도움']],
    people: '지원이 필요한 성인 수', peopleHelp: '각자의 실제 일정과 필요한 지원을 확인합니다.',
    name: '회신받을 이름 또는 닉네임', namePlaceholder: '이름 또는 닉네임',
    email: '회신받을 이메일', emailPlaceholder: 'name@example.com', emailHelp: '답변을 받을 수 있는 주소인지 확인해 주세요.',
    privacyHeading: '문의 정보 이용 안내',
    privacyText: '이 안내는 Local Tour Care의 첫 문의에 적용됩니다. 운영·처리 주체는 로컬투어차이나(사업자등록번호 696-34-01557)입니다. 이름 또는 닉네임, 이메일, 방문 도시·예정일·성인 인원·지원 항목과 언어·동의 기록을 문의 접수와 답변에 사용합니다. 광고 수신 동의가 아니며, 이 양식에서는 여권 사진·처방전·병력·계좌 정보를 받지 않습니다.',
    privacyRetention: '이 문의 시스템에 저장된 미전환 문의 기록 중 결제, 공급업체 확인 또는 법적 보존 사유가 없는 기록은 제출 후 90일이 지나면 일일 정리 작업으로 삭제합니다. 실제 이메일 연락, 체결한 계약과 결제·거래·분쟁 자료의 보관 기준은 관련 계약과 법령에 따라 별도로 안내하며, 해당 자료의 열람·정정·삭제도 아래 연락처로 요청할 수 있습니다. 다른 시스템에 보관된 사본이 모두 90일 후 자동 삭제되는 것은 아닙니다.',
    crossborderHeading: '국외 전송·저장 안내',
    crossborderText: '위 문의 정보와 언어·동의 기록은 문의 제출 시 암호화된 연결을 통해 Supabase Pte. Ltd.가 제공하는 싱가포르 호스팅 환경으로 전송·저장됩니다. Supabase는 문의 접수와 답변을 위한 시스템 저장을 제공하며, 보관 기준은 위 안내와 같습니다. 서비스 제공자의 개인정보 처리 내용은 아래 링크에서 확인할 수 있습니다.',
    providerPrivacy: 'Supabase 개인정보 처리방침',
    privacyRights: '정보 열람·정정·삭제 요청은 답변을 받기 전에도 아래 개인정보 문의 전화로 할 수 있습니다. 이 번호는 이 페이지에서 개인정보 권리 행사 연락처로 안내합니다. 답변을 받은 뒤에는 해당 이메일에 회신할 수도 있습니다.',
    privacyContact: '개인정보 문의: +82 10-5572-2601',
    consentChoice: '각 동의를 거부할 수 있습니다. 다만, 필수 항목에 동의하지 않으면 이 양식으로 문의를 접수할 수 없습니다.',
    privacyLink: '개인정보 처리 안내',
    consent: '문의 접수와 답변을 위한 위 정보의 수집·이용에 동의합니다. (필수)',
    crossborderConsent: '위 안내에 따른 문의 정보의 싱가포르 전송·저장에 별도로 동의합니다. (필수)',
    submit: '지원 가능 여부 문의 보내기',
    submitNote: '문의 접수만으로 예약·처방·결제가 확정되지는 않습니다.',
    loading: '문의 양식을 준비하고 있습니다.',
    noScript: '문의 양식을 사용하려면 브라우저에서 JavaScript를 켜 주세요. 입력한 정보가 자동으로 전송되지는 않습니다.',
    successTitle: '문의가 정상적으로 접수되었습니다',
    successBody: '문의가 저장되었습니다. 같은 내용을 다시 보내지 않으셔도 됩니다.',
    successEmail: '답변받을 이메일',
    successNextTitle: '다음에는 어떻게 진행되나요?',
    successNext: '담당자가 도시·일정과 필요한 지원을 확인한 뒤, 위 이메일로 가능 여부와 다음 절차를 안내드립니다.',
    successMailNotice: '현재 자동 접수 확인 메일은 발송되지 않습니다. 이 화면이 접수 확인 내역이며, 담당자의 답변은 별도 이메일로 전달됩니다.',
    copyReference: '접수번호 복사',
    successClose: '접수 내역 확인하기',
    reference: '접수번호', successNote: '답변을 받기 전에는 송금하거나 민감한 자료를 보내지 마세요.',
    trustEyebrow: '운영팀 알아보기', trustTitle: 'LocalTourChina의 현지 소통 경험을 바탕으로.',
    trustBody: 'Local Tour Care는 한국인 방문객의 현지 소통을 돕는 별도 서비스 안내입니다. 운영 정보와 여행 활동은 공식 홈페이지와 네이버 카페에서 확인할 수 있습니다.',
    trustHome: '공식 홈페이지', trustCafe: '네이버 카페', trustCompany: '운영 정보',
    footerNote: '한중 통역 · 약국 문의 · 중국 내 본인 수령 절차 지원',
    emailAlternative: '이메일로 문의 남기기 (선택)',
    requestEyebrow: '선택 · 복사 · 카카오톡 전송', requestTitle: '어떤 도움이 필요하세요?',
    requestIntro: '필요한 항목을 고르면 카카오톡에 보낼 문의 내용을 정리해 드립니다. 이름이나 이메일 없이 시작할 수 있어요.',
    requestSteps: ['필요한 도움과 일정을 선택하세요.', '정리된 문의 내용을 확인하고 복사하세요.', '카카오톡 채팅창에 붙여 넣고 직접 보내 주세요.'],
    requestLocal: '선택 내용은 이 화면에서만 정리합니다. 카카오톡에 직접 보내기 전에는 담당자에게 전달되지 않습니다.',
    requestServices: '필요한 도움 (복수 선택 가능)',
    requestOptions: [
      ['mounjaro', '마운자로(Mounjaro) 관련 문의', '의료기관·약국과의 소통 및 규격 확인'],
      ['appointment', '진료 예약·일정 조율', '방문 도시와 일정에 맞는 절차 문의'],
      ['interpretation', '한중 통역·안내 번역', '접수·진료·약국 이용 과정의 소통'],
      ['pharmacy', '다른 의약품 관련 약국 문의', '본인이 요청한 내용을 번역·전달'],
      ['delivery', '중국 내 본인 수령·배송 문의', '수령 방법·주소·일정 조율'],
    ],
    requestPeopleHelp: '실제로 중국에 방문하여 도움이 필요한 성인 인원입니다.',
    requestSpecsTitle: '마운자로 문의 규격과 수량',
    requestSpecsHelp: '기존 처방이나 포장에 적힌 규격을 선택해 주세요. 잘 모르시면 “확인 필요”를 선택하셔도 됩니다. 각 방문객의 실제 처방과 수량은 의료기관·약국에서 확인합니다.',
    requestSpec: '문의할 규격', requestQuantity: '문의할 수량', requestPerson: '방문객',
    requestUnknownSpec: '규격 확인 필요', requestNone: '이 방문객은 해당 문의 없음', requestUnknownQuantity: '수량 확인 필요',
    requestSpecLabel: spec => `총 ${spec.totalMg} mg/펜 · ${spec.doseMg} mg × 4회분`,
    requestQuantityLabel: count => `${count}개`,
    requestPackaging: '위 표기는 다회 투여용 펜의 총 함량과 고정 1회분을 구분한 것입니다. 사용량을 추천하거나 변경하는 안내가 아닙니다.',
    requestPackagingSource: '포장 규격: 릴리 공식 사용설명서',
    requestPrice: '약품 비용 + 조율 서비스 비용 + 번역 비용을 합친 전체 견적을 카카오톡으로 안내합니다. 각 방문객의 규격과 수량을 따로 확인하며, 결제 전에 실제 비용 내역을 확인하실 수 있습니다.',
    requestPreview: '카카오톡에 보낼 전체 문의 내용', requestPreviewPlaceholder: '필요한 도움, 도시, 날짜와 인원을 선택하면 여기에 문의 내용이 표시됩니다.',
    requestCopyOpen: '문의 내용 복사 · 카카오톡 열기', requestCopyOnly: '내용만 복사',
    requestSendNote: '카카오톡을 연 뒤 붙여 넣고 직접 보내 주세요. 문의 내용의 복사·열기만으로 접수나 예약이 확정되지는 않습니다.',
    requestNoScript: '선택 내용을 자동으로 정리하려면 JavaScript가 필요합니다. 카카오톡 직접 문의 링크는 그대로 이용할 수 있습니다.',
  },
  zh: {
    title: 'Local Tour Care · 中国就医翻译与药房沟通协助',
    description: '协助来华访客预约就医、韩中翻译、药房询价及本人取药。办理前书面说明实际服务机构、总费用及付款退款条件。',
    skip: '跳到正文', home: 'LocalTourChina 主页', language: '选择语言', sectionNav: '页面导航',
    services: '服务内容', process: '如何办理', fees: '费用说明', ask: '咨询能否安排',
    eyebrow: '为来华访客提供韩中沟通协助',
    headline: ['在中国就医、联系药房，', '我们帮你沟通。'],
    intro: '从预约看诊、药房咨询到本人取药，协助翻译你主动提出的需求，并帮你理解机构提供的答复。',
    cta: '选择需要的帮助', secondary: '直接通过 Kakao 咨询',
    heroNote: '选择需要的服务，我们帮你整理咨询内容。复制后发送到“로컬투어차이나”Kakao Channel 即可。',
    kakaoChannel: 'Kakao Channel · 로컬투어차이나',
    kakaoOpen: '打开 Kakao 聊天',
    kakaoNotice: '打开聊天后，请发送消息，工作人员才能看到你的咨询。',
    kakaoNewWindow: '在新窗口打开',
    kakaoReceipt: '如想通过 Kakao 继续沟通，请复制咨询编号，进入聊天后自行粘贴并发送。表单内容不会自动转发。',
    medicineEntry: 'Mounjaro（마운자로／穆峰达）相关沟通说明',
    medicineEyebrow: '药品名称与协助范围',
    medicineTitle: 'Mounjaro · 마운자로 · 穆峰达',
    medicineIdentity: '穆峰达是 Mounjaro 在中国的商品名，成分为替尔泊肽（tirzepatide），属于处方药。',
    medicineSource: '名称资料：礼来中国官方产品信息',
    medicineScopeTitle: '向医疗机构、药房咨询时，我们帮你沟通。',
    medicineScope: '来华期间，如需就 Mounjaro 向医疗机构或药房咨询，我们可按你的实际需求，协助中韩翻译、预约沟通、药房联系及本人收取流程。',
    medicineRoles: '医师诊疗后决定是否开具处方，药师负责审方与用药指导。实际接洽机构及所需流程，会结合到访城市和行程告知。',
    medicineProcess: '选择 Mounjaro 协助需求',
    noteLabel: '从这些信息开始', noteTitle: '城市、日期、需要的帮助。',
    noteItems: [['01', '准备到访的中国城市'], ['02', '预计日期，或暂未确定'], ['03', '就医翻译、药房沟通或取药协助']],
    noteFooter: '初次咨询不需要护照照片或病历。',
    servicesEyebrow: '从实际需要出发', servicesTitle: '我们可以协助哪些事？',
    serviceCards: [
      ['calendar', '预约沟通与时间协调', '根据到访城市与行程，协助确认机构办理流程、可预约时间和需要准备的事项。'],
      ['speech', '韩语与中文沟通', '协助预约、接待过程中的交流，理解机构提供的说明。具体支持方式与范围会提前确认。'],
      ['bag', '药房咨询与购药流程协助', '翻译本人提出的需求，协助确认药房的价格与收取安排。中国境内配送会结合真实地址、停留时间和储运条件确认。'],
    ],
    pharmacyTitle: '有想向药房咨询的用药需求？',
    pharmacyIntro: '在下方选择对应的药品咨询，以及需要的本人取药或配送协助，再将需求发到 Kakao。我们先说明接洽机构、所需资料及传递方式，再经本人同意翻译、转达。',
    pharmacyCases: [
      ['日常药房沟通', '如感冒期间需要向药房咨询，我们提供语言协助。具体产品是否需要处方，由药师按实际药品确认。'],
      ['需要处方的用药咨询', '抗生素等处方药需要经过医师诊疗、开方与药师审方。可购买的品种、规格和数量按实际结果确认。'],
    ],
    rolesTitle: '各方职责，提前说明',
    roles: 'Local Tour Care 负责翻译与流程协调。有处方权的医师诊疗后决定是否开具处方，药师负责审方、调配和用药指导。办理前告知实际医疗机构、药房和服务提供者。',
    processEyebrow: '从咨询到办理', processTitle: '先确认，再决定，按约定办理。',
    steps: [
      ['选择需求并发到 Kakao', '选择需要的帮助、城市和行程，我们会整理成完整咨询内容。复制后在 Kakao 聊天中粘贴并自行发送。'],
      ['确认机构与服务报价', '先确认服务范围、实际机构、服务报价及付款退款条件；药品费用待所需处方和药房确认后列明。'],
      ['翻译转达与本人收取', '按同意的范围翻译、转达。完成必要诊疗与药房确认后，补齐费用明细，经本人确认再安排购买与收取。'],
    ],
    feesEyebrow: '付款之前，一眼看清',
    feesTitle: '先看总费用，再看每一项。',
    feesIntro: '我们会一起列明药费和所需服务，向你提供完整总报价及各项明细。',
    feeComponents: [['药品费用', '按药房确认的金额'], ['翻译费用', '按协助范围与时间确认'], ['协调服务费用', '按实际服务内容确认'], ['诊疗、配送等', '发生时单独列明']],
    quoteLabel: '你最终确认的金额',
    quoteValue: '以上各项合计的完整总额',
    quoteNote: '将选好的需求发到 Kakao 后，我们会按每位访客的实际需求提供完整总报价。药品费用按实际处方和药房确认结果列明。付款前的报价同时注明币种、适用汇率、有效期及各项收款主体。',
    quoteCta: '咨询我的行程与报价',
    feeTitle: '费用与办理标准',
    feeIntro: '提交本页初次咨询不收费。实际服务与第三方费用在书面说明并经你同意后，按约定办理。',
    feeItems: [
      ['先看清完整费用', '书面报价分别列明服务费用、医疗机构或药房等第三方费用，以及各自的收款主体。新增费用经你确认后办理。'],
      ['一起确认时间与完成标准', '确认服务范围、完成标准、预付款与尾款节点，以及中国境内的取药安排后办理。如需配送，请为离境前收取预留时间。'],
      ['付款前看清取消退款条件', '书面说明可退项目、处理时限和已经发生的第三方费用如何处理。行程或可提供的服务发生变化时，会先与你沟通。'],
    ],
    inquiryEyebrow: '通过邮箱咨询', inquiryTitle: '更希望通过邮箱接收回复？',
    inquiryIntro: '如果希望通过邮箱回复，可以填写以下表单。提交成功后会显示咨询编号。',
    dataNote: '初次咨询仅收集行程与联系信息。请勿输入护照照片、处方、病历或银行账户信息。',
    city: '到访城市', cityPlaceholder: '例如：上海 / 상하이', cityHelp: '支持填写中国各地城市，中文或韩文均可。',
    date: '需要协助的日期', dateUnknown: '日期暂未确定',
    service: '需要的帮助', servicePlaceholder: '请选择最需要的帮助',
    serviceOptions: [['appointment', '预约沟通与时间协调'], ['interpretation', '韩中翻译与沟通协助'], ['collection', '药房沟通与本人取药协助']],
    people: '需要协助的成人人数', peopleHelp: '我们会分别确认每个人的真实行程及所需帮助。',
    name: '回复时如何称呼你', namePlaceholder: '姓名或昵称',
    email: '接收回复的邮箱', emailPlaceholder: 'name@example.com', emailHelp: '请确认填写的是能够接收回复的邮箱。',
    privacyHeading: '咨询信息如何使用',
    privacyText: '本说明适用于 Local Tour Care 的初次咨询。运营及信息处理主体为 로컬투어차이나（韩国事业者登记号码 696-34-01557）。姓名或昵称、邮箱、到访城市、预计日期、成人人数、协助事项、语言和同意记录用于受理咨询和回复。本项同意不包含营销信息订阅；本表单不收集护照照片、处方、病历或银行账户信息。',
    privacyRetention: '本咨询系统中的未成交咨询记录，如无付款、供应商确认或法定保留事由，提交满90天后由每日清理任务删除。实际邮件往来、已签合同及付款、交易或争议资料，按相关合同及法律要求另行说明保存规则，也可通过下方联系方式申请查询、更正或删除；其他系统中留存的副本并非都会在90天后自动删除。',
    crossborderHeading: '境外传输与存储说明',
    crossborderText: '提交咨询时，上述咨询信息、语言和同意记录通过加密连接传输并存储于 Supabase Pte. Ltd. 提供的新加坡托管环境。Supabase 提供受理咨询和回复所需的系统存储，保存规则与上述说明一致。服务提供方的信息处理说明可通过下方链接查看。',
    providerPrivacy: 'Supabase 隐私政策',
    privacyRights: '尚未收到回复时，也可以通过下方个人信息联系电话申请查询、更正或删除资料。本页仅将该号码作为个人信息权利申请的联系方式。收到回复后，也可以直接回复该邮件提出申请。',
    privacyContact: '个人信息联系：+82 10-5572-2601',
    consentChoice: '你可以拒绝任一项同意；未同意必选项时，本表单无法提交咨询。',
    privacyLink: '个人信息处理说明',
    consent: '我同意为受理咨询和回复而收集、使用上述信息。（必选）',
    crossborderConsent: '我另行同意按上述说明，将咨询信息传输并存储于新加坡。（必选）',
    submit: '提交咨询，确认能否安排',
    submitNote: '提交咨询并不代表预约、处方或付款已经完成。',
    loading: '正在准备咨询表单。',
    noScript: '请开启浏览器的 JavaScript 功能后使用咨询表单。你填写的信息不会自动发送。',
    successTitle: '咨询已成功提交',
    successBody: '我们已保存你的咨询，无需重复提交相同内容。',
    successEmail: '接收回复的邮箱',
    successNextTitle: '接下来怎么进行？',
    successNext: '工作人员会核对城市、行程和所需协助，再通过以上邮箱告知能否安排及下一步。',
    successMailNotice: '目前不会自动发送确认邮件，本页就是你的提交回执；工作人员的答复会通过邮件另行发送。',
    copyReference: '复制咨询编号',
    successClose: '查看咨询回执',
    reference: '咨询编号', successNote: '收到回复前，请先不要汇款或发送敏感资料。',
    trustEyebrow: '了解我们的团队', trustTitle: '延续 LocalTourChina 的当地沟通经验。',
    trustBody: 'Local Tour Care 为韩国访客提供独立的当地沟通服务介绍。你可以通过官方主页和 Naver Cafe 查看经营信息及旅行服务活动。',
    trustHome: '官方主页', trustCafe: 'Naver Cafe', trustCompany: '经营信息',
    footerNote: '韩中翻译 · 药房沟通 · 中国境内本人取药流程协助',
    emailAlternative: '通过邮箱提交咨询（可选）',
    requestEyebrow: '选择需求 · 复制内容 · 发到 Kakao', requestTitle: '你需要哪些帮助？',
    requestIntro: '选好需要的服务，我们帮你整理发给客服的完整需求。无需先填写姓名或邮箱。',
    requestSteps: ['选择需要的帮助与行程。', '核对并复制整理好的咨询内容。', '在 Kakao 聊天中粘贴并自行发送。'],
    requestLocal: '选择内容只在当前页面整理；你在 Kakao 主动发送前，工作人员不会收到。',
    requestServices: '需要的帮助（可多选）',
    requestOptions: [
      ['mounjaro', 'Mounjaro（마운자로／穆峰达）相关咨询', '医疗机构、药房沟通及规格核对'],
      ['appointment', '就医预约与时间协调', '按到访城市和行程咨询办理流程'],
      ['interpretation', '韩中口译与说明翻译', '预约、诊疗及药房沟通过程的语言协助'],
      ['pharmacy', '其他药品的药房咨询', '翻译、转达本人提出的需求'],
      ['delivery', '中国境内本人取药与配送沟通', '收取方式、地址和时间协调'],
    ],
    requestPeopleHelp: '填写实际来中国、需要协助的成人人数。',
    requestSpecsTitle: 'Mounjaro 希望咨询的规格与支数',
    requestSpecsHelp: '请按已有处方或包装上的规格选择；不清楚可以选“待确认”。每位访客的实际处方与数量由医疗机构、药房确认。',
    requestSpec: '希望核对的规格', requestQuantity: '希望咨询的支数', requestPerson: '同行人',
    requestUnknownSpec: '规格待确认', requestNone: '本位不需要此项协助', requestUnknownQuantity: '支数待确认',
    requestSpecLabel: spec => `${spec.totalMg} mg/支 · ${spec.doseMg} mg/次 × 4 次`,
    requestQuantityLabel: count => `${count} 支`,
    requestPackaging: '以上区分的是多剂量笔的每支总含量与固定每次剂量，不是用药剂量推荐或调整指导。',
    requestPackagingSource: '包装规格：礼来官方使用说明',
    requestPrice: '药费＋服务居间费＋翻译费的完整总报价，会通过 Kakao 告知。每位访客的规格与支数分别核对，付款前确认实际费用明细。',
    requestPreview: '将要发送到 Kakao 的完整需求', requestPreviewPlaceholder: '选好服务、城市、日期和人数后，这里会显示整理好的咨询内容。',
    requestCopyOpen: '复制需求并打开 Kakao', requestCopyOnly: '只复制需求',
    requestSendNote: '打开 Kakao 后，请粘贴并自行发送。复制或打开聊天不代表咨询已送达，也不代表预约已确认。',
    requestNoScript: '自动整理需求需要启用 JavaScript。你也可以直接点击 Kakao 链接联系。',
  },
};

const icons = {
  calendar: '<rect x="4" y="6" width="24" height="23" rx="4"/><path d="M10 3v7M22 3v7M4 14h24M10 20h4M19 20h3M10 25h4"/>',
  speech: '<path d="M6 5h20a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H14l-7 6v-6H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z"/><path d="M9 11h14M9 17h9"/>',
  bag: '<rect x="5" y="10" width="22" height="20" rx="4"/><path d="M11 10V7a5 5 0 0 1 10 0v3M12 20l3 3 6-7"/>',
};
const icon = name => `<svg class="care-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;

function renderRequestBuilder(t, lang, kakaoLink) {
  const e = escape;
  return `<section class="care-shell care-request" id="inquiry" aria-labelledby="care-request-title">
    <div class="care-request-intro"><p class="care-eyebrow">${e(t.requestEyebrow)}</p><h2 id="care-request-title">${e(t.requestTitle)}</h2><p>${e(t.requestIntro)}</p><ol>${t.requestSteps.map(step=>`<li>${e(step)}</li>`).join('')}</ol><p class="care-request-local">${e(t.requestLocal)}</p></div>
    <div class="care-form-panel"><form id="care-request-form" data-language="${lang}" method="post" action="/care/${lang==='zh'?'zh/':''}" novalidate>
      <fieldset class="care-request-services"><legend>${e(t.requestServices)}</legend><div class="care-request-options">${t.requestOptions.map(([id,title,help])=>`<label class="care-request-option${id==='mounjaro'?' care-request-mounjaro':''}" for="care-request-${id}"><input id="care-request-${id}" name="services" type="checkbox" value="${id}"><span><strong>${e(title)}</strong><small>${e(help)}</small></span></label>`).join('')}</div></fieldset>
      <div class="care-form-grid care-request-details">
        <div class="care-field care-field-wide"><label for="care-request-city">${e(t.city)}</label><input id="care-request-city" name="city" type="text" required maxlength="80" autocomplete="off" placeholder="${e(t.cityPlaceholder)}" aria-describedby="care-request-city-help"><p class="care-field-help" id="care-request-city-help">${e(t.cityHelp)}</p></div>
        <div class="care-field"><label for="care-request-date">${e(t.date)}</label><input id="care-request-date" name="date" type="date" required><label class="care-checkbox care-date-check" for="care-request-unknown"><input id="care-request-unknown" name="date_unknown" type="checkbox"><span>${e(t.dateUnknown)}</span></label></div>
        <div class="care-field"><label for="care-request-people">${e(t.people)}</label><input id="care-request-people" name="people" type="number" min="1" max="20" step="1" inputmode="numeric" value="1" required aria-describedby="care-request-people-help"><p class="care-field-help" id="care-request-people-help">${e(t.requestPeopleHelp)}</p></div>
      </div>
      <section id="care-request-specs" class="care-request-specs" aria-labelledby="care-request-specs-title" hidden><h3 id="care-request-specs-title">${e(t.requestSpecsTitle)}</h3><p>${e(t.requestSpecsHelp)}</p><div id="care-request-travelers" data-person-label="${e(t.requestPerson)}"></div><p class="care-request-packaging">${e(t.requestPackaging)} <a href="https://www.lillymedical.cn/file/raw/59ae9376-1e8d-475e-9bb9-907dac4448f9/20250429%2520Tirzepatide%2520Injection%2520Kwikpen%2520UM_MTC.pdf" target="_blank" rel="noopener noreferrer">${e(t.requestPackagingSource)}</a></p><p class="care-request-price">${e(t.requestPrice)}</p></section>
      <template id="care-request-person-template"><fieldset class="care-request-person"><legend data-person-heading></legend><div class="care-request-person-fields"><div class="care-field"><label data-spec-label>${e(t.requestSpec)}</label><select data-person-spec><option value="unsure">${e(t.requestUnknownSpec)}</option>${MOUNJARO_SPECS.map(spec=>`<option value="${spec.id}">${e(t.requestSpecLabel(spec))}</option>`).join('')}<option value="none">${e(t.requestNone)}</option></select></div><div class="care-field"><label data-quantity-label>${e(t.requestQuantity)}</label><select data-person-quantity><option value="unsure">${e(t.requestUnknownQuantity)}</option>${[1,2,3].map(count=>`<option value="${count}">${e(t.requestQuantityLabel(count))}</option>`).join('')}</select></div></div></fieldset></template>
      <div class="care-request-preview"><label for="care-request-message">${e(t.requestPreview)}</label><textarea id="care-request-message" rows="9" readonly placeholder="${e(t.requestPreviewPlaceholder)}"></textarea></div>
      <div class="care-request-actions"><button class="care-button care-kakao" type="submit" id="care-request-copy-open" disabled>${icon('speech')}${e(t.requestCopyOpen)}</button><button class="care-copy-reference" type="button" id="care-request-copy-only" disabled>${e(t.requestCopyOnly)}</button>${kakaoLink(t.kakaoOpen,'care-request-direct')}</div>
      <p id="care-request-feedback" class="care-feedback" role="status" aria-live="polite" tabindex="-1" hidden></p><p class="care-request-send-note">${e(t.requestSendNote)}</p><noscript><p class="care-noscript">${e(t.requestNoScript)}</p></noscript>
    </form></div>
  </section>`;
}

export function renderCarePage(language = 'ko') {
  const lang = String(language).startsWith('zh') ? 'zh' : 'ko';
  const t = copy[lang];
  const root = lang === 'zh' ? '/zh/' : '/';
  const canonical = `https://localtourchina.com/care/${lang === 'zh' ? 'zh/' : ''}`;
  const e = escape;
  const kakaoLink = (label, extraClass = '') => `<a class="care-button care-kakao ${extraClass}" href="${CARE_KAKAO_URL}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${icon('speech')}${e(label)}<span class="care-sr-only"> (${e(t.kakaoNewWindow)})</span></a>`;
  return `<!doctype html>
<html lang="${lang === 'zh' ? 'zh-CN' : 'ko'}" data-care-public="20261129">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="${e(t.description)}">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src https://znfcmancrhymrdnlowuh.supabase.co; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
  <meta name="theme-color" content="#244b41">
  <title>${e(t.title)}</title>
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="ko" href="https://localtourchina.com/care/">
  <link rel="alternate" hreflang="zh-CN" href="https://localtourchina.com/care/zh/">
  <link rel="alternate" hreflang="x-default" href="https://localtourchina.com/care/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${e(t.title)}">
  <meta property="og:description" content="${e(t.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:site_name" content="Local Tour Care">
  <link rel="icon" href="/favicon.ico">
  <link rel="stylesheet" href="/care/assets/care.css">
  <script src="/assets/supabase-config.js" defer></script>
  <script type="module" src="/care/assets/care-form.mjs"></script>
  <script type="module" src="/care/assets/care-handoff.mjs"></script>
</head>
<body class="care-page">
  <a class="care-skip" href="#main">${e(t.skip)}</a>
  <header class="care-header">
    <div class="care-shell care-header-inner">
      <a class="care-brand" href="/care/${lang === 'zh' ? 'zh/' : ''}" aria-label="Local Tour Care">
        <span class="care-brand-mark" aria-hidden="true"><span>l</span><span>c</span></span>
        <span>Local Tour <strong>Care</strong></span>
      </a>
      <nav class="care-nav" aria-label="${e(t.sectionNav)}"><a href="#services">${e(t.services)}</a><a href="#fees">${e(t.fees)}</a><a href="#process">${e(t.process)}</a></nav>
      <nav class="care-languages" aria-label="${e(t.language)}"><a href="/care/" lang="ko"${lang === 'ko' ? ' aria-current="page"' : ''}>한국어</a><a href="/care/zh/" lang="zh-CN"${lang === 'zh' ? ' aria-current="page"' : ''}>中文</a></nav>
    </div>
  </header>
  <main id="main">
    <section class="care-shell care-hero" aria-labelledby="care-title">
      <div class="care-hero-copy"><p class="care-eyebrow"><span aria-hidden="true"></span>${e(t.eyebrow)}</p><h1 id="care-title">${t.headline.map(e).join('<br>')}</h1><p class="care-lead">${e(t.intro)}</p><a class="care-medicine-entry" href="#medicine-info">${e(t.medicineEntry)}</a><div class="care-actions"><a class="care-button" href="#inquiry">${e(t.cta)}</a>${kakaoLink(t.secondary)}</div><p class="care-hero-note">${e(t.heroNote)}</p></div>
      <aside class="care-prep" aria-labelledby="care-prep-title"><div class="care-prep-top"><span class="care-paper-tab" aria-hidden="true"></span><span>${e(t.noteLabel)}</span><span class="care-spark" aria-hidden="true">✳</span></div><h2 id="care-prep-title">${e(t.noteTitle)}</h2><ol>${t.noteItems.map(([number, text]) => `<li><span aria-hidden="true">${number}</span>${e(text)}</li>`).join('')}</ol><p>${e(t.noteFooter)}</p></aside>
    </section>
    <section class="care-shell care-medicine" id="medicine-info" aria-labelledby="care-medicine-title"><div class="care-medicine-card"><div class="care-medicine-name"><p class="care-eyebrow">${e(t.medicineEyebrow)}</p><h2 id="care-medicine-title">${e(t.medicineTitle)}</h2><p>${e(t.medicineIdentity)}</p><a class="care-medicine-source" href="https://www.lilly.com.cn/medicines/current-medicines" target="_blank" rel="noopener noreferrer">${e(t.medicineSource)}</a></div><div class="care-medicine-scope"><h3>${e(t.medicineScopeTitle)}</h3><p>${e(t.medicineScope)}</p><p class="care-medicine-roles">${e(t.medicineRoles)}</p><a class="care-text-link" href="#inquiry" data-care-choose="mounjaro">${e(t.medicineProcess)}</a></div></div></section>
    <section class="care-shell care-section" id="services" aria-labelledby="care-services-title"><div class="care-section-heading"><p class="care-eyebrow">${e(t.servicesEyebrow)}</p><h2 id="care-services-title">${e(t.servicesTitle)}</h2></div><div class="care-services">${t.serviceCards.map(([symbol, title, body]) => `<article class="care-service">${icon(symbol)}<h3>${e(title)}</h3><p>${e(body)}</p></article>`).join('')}</div><div class="care-pharmacy"><div><h3>${e(t.pharmacyTitle)}</h3><p>${e(t.pharmacyIntro)}</p></div><div class="care-pharmacy-cases">${t.pharmacyCases.map(([title, body]) => `<article><h4>${e(title)}</h4><p>${e(body)}</p></article>`).join('')}</div></div><aside class="care-role-note"><h3>${e(t.rolesTitle)}</h3><p>${e(t.roles)}</p></aside></section>
    <section class="care-fee-band" id="fees" aria-labelledby="care-fees-title"><div class="care-shell care-section"><div class="care-section-heading"><p class="care-eyebrow">${e(t.feesEyebrow)}</p><h2 id="care-fees-title">${e(t.feesTitle)}</h2><p class="care-fees-intro">${e(t.feesIntro)}</p></div><dl class="care-fee-components">${t.feeComponents.map(([title, body]) => `<div><dt>${e(title)}</dt><dd>${e(body)}</dd></div>`).join('')}</dl><div class="care-quote"><div><p class="care-eyebrow">${e(t.quoteLabel)}</p><h3>${e(t.quoteValue)}</h3><p>${e(t.quoteNote)}</p></div><a class="care-button" href="#inquiry">${e(t.quoteCta)}<span aria-hidden="true">↗</span></a></div><details class="care-terms"><summary>${e(t.feeTitle)}<span aria-hidden="true">＋</span></summary><div class="care-terms-body"><p>${e(t.feeIntro)}</p><dl>${t.feeItems.map(([title, body]) => `<div><dt>${e(title)}</dt><dd>${e(body)}</dd></div>`).join('')}</dl></div></details></div></section>
    <section class="care-process-band" id="process" aria-labelledby="care-process-title"><div class="care-shell care-section"><div class="care-section-heading"><p class="care-eyebrow">${e(t.processEyebrow)}</p><h2 id="care-process-title">${e(t.processTitle)}</h2></div><ol class="care-steps">${t.steps.map(([title, body], index) => `<li><span class="care-step-number" aria-hidden="true">0${index + 1}</span><h3>${e(title)}</h3><p>${e(body)}</p></li>`).join('')}</ol></div></section>
    ${renderRequestBuilder(t, lang, kakaoLink)}
    <details class="care-shell care-email-fallback"><summary>${e(t.emailAlternative)}</summary><section class="care-shell care-section care-inquiry" id="email-inquiry" aria-labelledby="care-inquiry-title"><div class="care-inquiry-intro"><p class="care-eyebrow">${e(t.inquiryEyebrow)}</p><h2 id="care-inquiry-title">${e(t.inquiryTitle)}</h2><p>${e(t.inquiryIntro)}</p><div class="care-data-note">${icon('speech')}<p>${e(t.dataNote)}</p></div></div><div class="care-form-panel"><form id="care-inquiry-form" action="/care/${lang === 'zh' ? 'zh/' : ''}" method="post" data-language="${lang}" data-consent-version="care-20261129">
      <div class="care-form-grid">
        <div class="care-field care-field-wide"><label for="care-city">${e(t.city)}</label><input id="care-city" name="city" type="text" required maxlength="80" autocomplete="address-level2" placeholder="${e(t.cityPlaceholder)}" aria-describedby="care-city-help"><p class="care-field-help" id="care-city-help">${e(t.cityHelp)}</p></div>
        <div class="care-field"><label for="care-date">${e(t.date)}</label><input id="care-date" name="date" type="date" required><label class="care-checkbox care-date-check" for="care-date-unknown"><input id="care-date-unknown" name="date_unknown" type="checkbox"><span>${e(t.dateUnknown)}</span></label></div>
        <div class="care-field"><label for="care-people">${e(t.people)}</label><input id="care-people" name="people" type="number" inputmode="numeric" min="1" max="20" step="1" value="1" required aria-describedby="care-people-help"><p class="care-field-help" id="care-people-help">${e(t.peopleHelp)}</p></div>
        <div class="care-field care-field-wide"><label for="care-service">${e(t.service)}</label><select id="care-service" name="service" required><option value="">${e(t.servicePlaceholder)}</option>${t.serviceOptions.map(([value, label]) => `<option value="${value}">${e(label)}</option>`).join('')}</select></div>
        <div class="care-field care-field-wide"><label for="care-name">${e(t.name)}</label><input id="care-name" name="customer_name" type="text" maxlength="80" autocomplete="nickname" placeholder="${e(t.namePlaceholder)}" required></div>
        <div class="care-field care-field-wide"><label for="care-email">${e(t.email)}</label><input id="care-email" name="email" type="email" maxlength="150" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="${e(t.emailPlaceholder)}" required aria-describedby="care-email-help"><p class="care-field-help" id="care-email-help">${e(t.emailHelp)}</p></div>
      </div>
      <div class="care-privacy"><details><summary>${e(t.privacyHeading)}<span aria-hidden="true">＋</span></summary><p>${e(t.privacyText)}</p><p>${e(t.privacyRetention)}</p><p><strong>${e(t.crossborderHeading)}</strong></p><p>${e(t.crossborderText)} <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer">${e(t.providerPrivacy)} ↗</a></p><p>${e(t.privacyRights)} <a href="tel:+821055722601">${e(t.privacyContact)}</a></p><p>${e(t.consentChoice)} <a href="${root}privacy.html" target="_blank" rel="noopener noreferrer">${e(t.privacyLink)} ↗</a></p></details><label class="care-checkbox" for="care-privacy-consent"><input id="care-privacy-consent" name="privacy_consent" type="checkbox" required><span>${e(t.consent)}</span></label><label class="care-checkbox" for="care-crossborder-consent"><input id="care-crossborder-consent" name="crossborder_consent" type="checkbox" required><span>${e(t.crossborderConsent)}</span></label></div>
      <button class="care-button care-submit" type="submit" data-care-submit disabled>${e(t.submit)}<span aria-hidden="true">↗</span></button><p class="care-submit-note">${e(t.submitNote)}</p><div id="care-feedback" class="care-feedback" role="status" aria-live="polite" tabindex="-1">${e(t.loading)}</div><noscript><p class="care-noscript">${e(t.noScript)}</p></noscript>
    </form><section id="care-success" class="care-success" tabindex="-1" aria-labelledby="care-success-title" hidden><span class="care-success-check" aria-hidden="true">✓</span><h3 id="care-success-title">${e(t.successTitle)}</h3><p>${e(t.successBody)}</p><div class="care-reference"><span>${e(t.reference)}</span><strong id="care-reference" tabindex="0"></strong><button class="care-copy-reference" type="button" id="care-copy-reference">${e(t.copyReference)}</button><p id="care-copy-feedback" class="care-copy-feedback" role="status" aria-live="polite" hidden></p></div><div class="care-receipt-chat"><p>${e(t.kakaoReceipt)}</p>${kakaoLink(t.kakaoOpen)}</div><div class="care-reply-address"><span>${e(t.successEmail)}</span><strong id="care-success-email"></strong></div><div class="care-success-next"><h4>${e(t.successNextTitle)}</h4><p>${e(t.successNext)}</p></div><p class="care-mail-notice">${e(t.successMailNotice)}</p><p class="care-field-help">${e(t.successNote)}</p></section></div></section></details>
    <dialog id="care-success-dialog" class="care-success-dialog" aria-labelledby="care-dialog-title" aria-describedby="care-dialog-body"><span class="care-success-check" aria-hidden="true">✓</span><h2 id="care-dialog-title" tabindex="-1">${e(t.successTitle)}</h2><p id="care-dialog-body">${e(t.successBody)}</p><div class="care-dialog-receipt"><div><span>${e(t.reference)}</span><strong id="care-dialog-reference" tabindex="0"></strong><button class="care-copy-reference" type="button" id="care-dialog-copy-reference">${e(t.copyReference)}</button><p id="care-dialog-copy-feedback" class="care-copy-feedback" role="status" aria-live="polite" hidden></p></div><div><span>${e(t.successEmail)}</span><strong id="care-dialog-email"></strong></div></div><div class="care-receipt-chat"><p>${e(t.kakaoReceipt)}</p>${kakaoLink(t.kakaoOpen)}</div><p class="care-dialog-next">${e(t.successNext)}</p><p class="care-mail-notice">${e(t.successMailNotice)}</p><button class="care-button care-dialog-close" type="button" id="care-success-close">${e(t.successClose)}</button></dialog>
    <section class="care-shell care-trust" aria-labelledby="care-trust-title"><div><p class="care-eyebrow">${e(t.trustEyebrow)}</p><h2 id="care-trust-title">${e(t.trustTitle)}</h2><p>${e(t.trustBody)}</p></div><nav aria-label="${e(t.trustEyebrow)}"><a href="${root}" target="_blank" rel="noopener noreferrer">${e(t.trustHome)}<span aria-hidden="true">↗</span></a><a href="https://cafe.naver.com/lotocha" target="_blank" rel="noopener noreferrer">${e(t.trustCafe)}<span aria-hidden="true">↗</span></a><a href="${root}company.html" target="_blank" rel="noopener noreferrer">${e(t.trustCompany)}<span aria-hidden="true">↗</span></a></nav></section>
  </main>
  <footer class="care-shell care-footer"><div><strong>Local Tour Care</strong><p>${e(t.footerNote)}</p></div><a href="${root}privacy.html">${e(t.privacyLink)}</a></footer>
</body>
</html>`;
}
