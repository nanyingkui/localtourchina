import {CUSTOMER_CHAT_URL} from '../src/chat-handoff.mjs';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));

const copy = {
  ko: {
    title: 'Local Tour Care 개인정보 처리 안내',
    intro: '첫 문의와 실제 기관 접수는 필요한 정보와 전달 시점이 다릅니다. 아래에서 각각 확인해 주세요.',
    back: '서비스 안내로 돌아가기', updated: '안내 정리일: 2026.12.06',
    sections: [
      ['운영·문의 처리 주체', 'Local Tour Care의 상담·번역·조율 서비스 운영 및 첫 문의 처리 주체는 로컬투어차이나입니다. 사업자등록번호는 696-34-01557이며, 담당자는 NAN YINGKUI(남영규)입니다. 실제 진료와 약국 업무의 제공 기관은 진행 전에 별도로 안내합니다.'],
      ['선택 내용을 복사하여 카카오톡으로 문의할 때', '서비스 페이지의 선택 내용은 해당 화면의 메모리에서만 정리합니다. 이름·이메일 없이 시작할 수 있으며, 선택만으로 문의가 접수되거나 예약이 확정되지 않습니다. 카카오톡에 직접 붙여 넣고 보내신 내용은 해당 상담에서 처리하며, 카카오톡에는 해당 서비스의 개인정보 처리 기준도 적용됩니다. 이 선택 양식에서 여권 사진·병력·처방전은 받지 않습니다.'],
      ['선택 사항인 이메일 문의를 제출할 때', '이름 또는 닉네임, 이메일, 방문 도시, 예정일 또는 미정 여부, 성인 인원, 지원 항목, 언어와 동의 기록을 문의 접수·답변에 사용합니다. 광고 수신 동의가 아닙니다. 여권 사진, 처방전, 병력 또는 계좌 정보는 첫 문의 양식에 입력하지 마세요.'],
      ['이메일 문의의 국외 전송·저장', '이메일 양식을 제출하면 위 문의 정보와 동의 기록을 암호화된 연결로 Supabase Pte. Ltd.의 싱가포르 호스팅 환경에 전송·저장합니다. 양식에서 문의 정보 수집·이용 및 국외 전송·저장에 각각 동의를 받습니다. 동의를 거부할 수 있으나 필수 항목에 동의하지 않으면 이메일 양식으로 접수할 수 없습니다.'],
      ['진행을 요청한 뒤 필요한 자료', '기관 접수를 위한 본인 확인 자료는 여권 사진입니다. 실제 이용 기관, 필요한 자료, 전달 방법과 목적을 먼저 안내하고 본인 동의를 받아 필요한 범위에서 번역·전달합니다. 배송이 필요한 경우 호텔명·주소, 체류 기간, 수령인과 연락처도 확인합니다. 의료기관·약국이 추가 확인을 요청하면 별도로 안내합니다. 공개 문의 양식에는 해당 자료를 올리지 않습니다.'],
      ['기관과 자료를 전달할 때', '의료기관·약국은 진료, 본인 확인, 처방·처방 검토와 수령 등 실제 업무에 필요한 정보를 처리합니다. 배송 정보는 실제 발송 기관과 운송 업무에 필요한 범위에서 전달합니다. 각 기관의 개인정보 처리 및 보관 기준은 이용 기관과 자료 전달 방식이 정해질 때 확인할 수 있도록 안내합니다.'],
      ['문의 정보의 보관과 삭제', '이 문의 시스템에 저장된 미전환 문의 기록 중 결제, 공급업체 확인 또는 법적 보존 사유가 없는 기록은 제출 후 90일이 지나면 일일 정리 작업으로 삭제합니다. 실제 이메일·카카오톡 연락, 계약과 결제·거래·분쟁 자료는 관련 계약과 법령에 따른 기준을 별도로 안내합니다. 다른 시스템이나 의료기관이 보관하는 사본까지 모두 90일 후 자동 삭제되는 것은 아닙니다.'],
      ['정보 열람·정정·삭제 요청', '담당자의 답변을 받기 전에도 아래 개인정보 문의 전화로 열람·정정·삭제를 요청할 수 있습니다. 답변 이후에는 회신 이메일이나 기존 상담 채널을 이용할 수도 있습니다. 요청을 처리할 때는 필요한 본인 확인 및 법령상 보관 사유를 함께 확인합니다.'],
    ],
    contact: '개인정보 문의: +82 10-5572-2601', provider: 'Supabase 개인정보 처리방침',
    chat: '기존 카카오톡 상담 채널', note: '이 안내는 Local Tour Care의 상담·접수에 관한 설명입니다. 여행 상품의 개인정보 안내와 구분됩니다.',
  },
  zh: {
    title: 'Local Tour Care 个人信息处理说明',
    intro: '初次咨询与实际机构接洽，所需资料和传递时间不同。请分别查看以下说明。',
    back: '返回服务说明', updated: '说明整理日期：2026年12月6日',
    sections: [
      ['运营与咨询信息处理主体', 'Local Tour Care 咨询、翻译与协调服务的运营及初次咨询信息处理主体为 로컬투어차이나，韩国事业者登记号码为 696-34-01557，负责人为 NAN YINGKUI（南英奎）。实际提供诊疗与药房服务的机构会在办理前另行说明。'],
      ['复制需求并通过 Kakao 咨询时', '服务页面的选择内容仅在当前页面内存中整理，无需姓名或邮箱即可开始。选择本身不代表咨询已提交或预约已确认。你自行在 Kakao 粘贴并发送后，内容才进入该咨询对话，同时适用 Kakao 的相关信息处理规则。此选择表单不收取护照照片、病历或处方。'],
      ['选择提交邮箱咨询时', '姓名或昵称、邮箱、到访城市、预计日期或未定状态、成人人数、协助事项、语言和同意记录用于受理咨询和回复，不代表同意接收营销信息。请勿在初次咨询表单输入护照照片、处方、病历或银行账户信息。'],
      ['邮箱咨询的境外传输与存储', '提交邮箱表单后，上述咨询资料与同意记录通过加密连接传输并存储于 Supabase Pte. Ltd. 提供的新加坡托管环境。表单分别取得信息收集使用及境外传输存储的同意。你可以拒绝；未同意必选项时，无法通过邮箱表单提交咨询。'],
      ['确认办理后需要的资料', '机构接洽所需的本人身份确认资料为护照照片。我们先说明实际机构、所需资料、传递方式与目的，经本人同意后，在必要范围内翻译、转达。如需配送，还会确认酒店名称与地址、停留时间、收件人和联系电话。机构如需补充确认，会另行告知。这些资料不通过公开咨询表单提交。'],
      ['向机构传递资料时', '医疗机构与药房为实际诊疗、本人身份确认、处方及审方、收取等事项处理必要资料。配送资料仅在实际发货机构和运输所需范围内传递。确定实际机构与资料传递方式时，会说明如何查看各机构的信息处理及保管规则。'],
      ['咨询资料的保存与删除', '本咨询系统中未成交、且不存在付款、供应商确认或法定保留事由的记录，提交满90天后由每日清理任务删除。实际邮件、Kakao往来、合同及付款、交易或争议资料的保存规则，按相关合同及法律要求另行说明。其他系统及医疗机构保管的副本，并非都会在90天后自动删除。'],
      ['查询、更正与删除申请', '尚未收到工作人员答复，也可以通过下方个人信息联系电话申请查询、更正或删除。收到回复后，也可回复原邮件或通过原咨询渠道提出申请。处理申请时，会核实必要身份及法定保留事由。'],
    ],
    contact: '个人信息联系：+82 10-5572-2601', provider: 'Supabase 隐私政策',
    chat: '现有 Kakao 咨询渠道', note: '本说明针对 Local Tour Care 的咨询与接洽，与旅游产品的信息处理说明区分。',
  },
};

export function renderCarePrivacy(language = 'ko') {
  const lang = String(language).startsWith('zh') ? 'zh' : 'ko';
  const t = copy[lang], e = escape;
  const home = lang === 'zh' ? '/care/zh/' : '/care/';
  const canonical = `https://localtourchina.com${home}privacy/`;
  return `<!doctype html>
<html lang="${lang === 'zh' ? 'zh-CN' : 'ko'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'none'">
<title>${e(t.title)}</title><meta name="description" content="${e(t.intro)}">
<link rel="canonical" href="${canonical}"><link rel="stylesheet" href="/care/assets/care.css">
<link rel="alternate" hreflang="ko" href="https://localtourchina.com/care/privacy/">
<link rel="alternate" hreflang="zh-CN" href="https://localtourchina.com/care/zh/privacy/">
</head><body class="care-page">
<header class="care-header"><div class="care-shell care-header-inner">
<a class="care-brand" href="${home}">Local Tour <strong>Care</strong></a>
<nav class="care-languages" aria-label="Language"><a href="/care/privacy/" lang="ko"${lang === 'ko' ? ' aria-current="page"' : ''}>한국어</a><a href="/care/zh/privacy/" lang="zh-CN"${lang === 'zh' ? ' aria-current="page"' : ''}>中文</a></nav></div></header>
<main class="care-shell care-section care-privacy-document">
<p class="care-eyebrow">${e(t.updated)}</p><h1>${e(t.title)}</h1><p class="care-lead">${e(t.intro)}</p>
${t.sections.map(([heading,body]) => `<section class="care-section" aria-labelledby="privacy-${t.sections.findIndex(item=>item[0]===heading)+1}"><h2 id="privacy-${t.sections.findIndex(item=>item[0]===heading)+1}">${e(heading)}</h2><p>${e(body)}</p></section>`).join('')}
<p><a href="tel:+821055722601">${e(t.contact)}</a></p>
<p><a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer">${e(t.provider)}</a></p>
<p><a href="${CUSTOMER_CHAT_URL}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${e(t.chat)}</a></p>
<p class="care-field-help">${e(t.note)}</p><a class="care-button" href="${home}">${e(t.back)}</a>
</main></body></html>`;
}
