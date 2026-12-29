// The same product can appear in the catalogue, a travel story and a booking
// page. Describe the purpose of the current URL, not the first card on it.
const descriptions = new Map(Object.entries({
  'travel-safety.html': '여행을 예약하기 전 서비스 제공 업체와 변경·취소 조건을 확인하세요. 현장에서 도움이 필요할 때와 긴급 상황에 어디로 연락할지 안내합니다.',
  'zh/travel-safety.html': '预订前如何确认服务方和退改条件？了解旅途中遇到预订问题时如何求助，以及紧急情况下应先联系谁。',
  'en/travel-safety.html': 'Check who provides your booking and what changes or cancellations are allowed. Find out who to contact for help during your trip or in an emergency.',
  'products.html': '장가계 단독 여행부터 하루 투어, 가이드, 차량, 입장권까지 한곳에서 비교하고 인원에 맞는 요금을 확인하세요.',
  'zh/products.html': '比较张家界独立包团、一日游、导游、用车和门票，按同行人数查看适合的行程和报价。',
  'en/products.html': 'Compare private Zhangjiajie trips, day tours, guides, transport and tickets. Select your group size to see pricing for your plans.',
  'airport-transfer.html': '장가계 공항에서 호텔까지 픽업이 필요하거나 출국일에 공항으로 가시나요? 항공편과 숙소 위치, 짐에 맞는 차량과 요금을 확인하세요.',
  'zh/airport-transfer.html': '查看张家界机场与酒店之间的接机和送机服务，按航班、住宿地点、同行人数和行李选择车辆。',
  'day-charter.html': '장가계에서 하루 동안 기사와 함께 이동할 코스를 정해 보세요. 출발지와 도착지, 방문할 곳에 따라 차량 이용 조건을 확인하세요.',
  'zh/day-charter.html': '在张家界包车一天，按出发地、想去的景点和返程地点规划用车。查看含司机的用车范围以及需另订的门票和导游。',
  'korean-guide.html': '장가계 한국어 가이드가 필요한 날만 골라 보세요. 방문할 관광지와 일행의 걷는 속도에 맞춰 동행 시간과 안내 범위를 확인하세요.',
  'zh/korean-guide.html': '只在需要的日期预约张家界韩语导游。根据想去的景点和同行人的步行节奏，了解陪同时间、讲解范围和另付项目。',
  'zh/zhangjiajie-4days.html': '三晚四天怎么安排天门山和袁家界？跟着张家界短途旅行手记看沿途风景，再比较不同的住宿与行程选择。',
  'zh/zhangjiajie-6days.html': '张家界五晚六天旅行手记，从黄石寨的峰林走到芙蓉镇的瀑布，看看如何为古镇夜景多留一个傍晚。',
  'zh/travel-library.html': '查看张家界旅行视频、景点介绍、美食和出行准备资料，参考当地行程安排。资料以韩语为主。',
  'en/travel-library.html': 'Browse Zhangjiajie travel videos, sample itineraries and local tips on food and sightseeing. Most resources are in Korean.',
  'consultation.html': '장가계 여행 날짜와 인원, 가고 싶은 곳을 아는 만큼만 알려주세요. 문의 내용을 확인한 뒤 카카오톡으로 상담할 수 있어요.',
  'zh/consultation.html': '计划去张家界？填写已确定的日期、人数和想去的景点，核对行程需求后通过微信咨询。',
  'en/consultation.html': 'Plan a Zhangjiajie trip with your dates, group size and places you want to visit. Review your questions before contacting us on WhatsApp.',
  'service-consultation.html': '선택한 서비스와 요금을 확인하고 만날 장소와 시간을 추가하세요. 항공편이나 숙소가 미정이어도 카카오톡으로 문의할 수 있어요.',
  'zh/service-consultation.html': '核对已选服务和费用，补充会合地点与时间，再通过微信咨询。航班或酒店还没确定也可以先留空。',
  'en/service-consultation.html': 'Review your selected services and prices, add a meeting time and place, then ask on WhatsApp. You can leave undecided flight or hotel details blank.',
}));

export function travelSnippets(name, html) {
  const title = name === 'zhangjiajie-4n5d.html' ? '장가계 4박 5일 일정·요금 비교 | 로투차' : null;
  const description = descriptions.get(name);
  if (!title && !description) return html;
  return html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => {
    if (title) {
      head = head.replace(/<title>[^<]*<\/title>/, '<title>' + title + '</title>')
        .replace(/(<meta property="og:title" content=")[^"]*"/, '$1' + title + '"');
    }
    if (!description) return head;
    const tag = '<meta name="description" content="' + description + '">';
    const pattern = /<meta name="description"[^>]*>/;
    head = pattern.test(head) ? head.replace(pattern, tag) : head.replace('</head>', tag + '</head>');
    // The form pages skip sitemap generation and its default social tags.
    // Use static localized copy only, never the visitor's form values.
    if (/^(?:(?:zh|en)\/)?(?:service-)?consultation\.html$/.test(name)) {
      const heading = head.match(/<title>([^<]+)<\/title>/)?.[1];
      for (const [key, value] of Object.entries({title: heading, description})) {
        if (value && !head.includes('property="og:' + key + '"')) {
          head = head.replace('</head>', '<meta property="og:' + key + '" content="' + value + '"></head>');
        }
      }
    }
    return head.replace(/(<meta property="og:description" content=")[^"]*"/, '$1' + description + '"');
  });
}
