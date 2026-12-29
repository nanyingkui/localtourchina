import {CLASSIC_RATES as rates, FURONG_ADDON_KRW} from '../src/selections/package-rates.mjs';

export function furongOption(lang, nights) {
  const included = nights === 5;
  const fee = included ? 0 : FURONG_ADDON_KRW;
  const amount = fee.toLocaleString('en-US');
  const label = {
    ko: included ? '부용진 야경 포함' : '부용진 추가 · 1인 +' + fee / 10000 + '만 원',
    zh: included ? '已含芙蓉镇夜游' : '加游芙蓉镇 · 每人加 ' + fee / 10000 + ' 万韩元',
    en: included ? 'Furong evening included' : 'Add Furong · +KRW ' + amount + ' per person',
  }[lang];
  const coverage = {
    ko: '장가계에서 부용진까지 왕복 장거리 차량비와 입장료 등 부용진 일정에 필요한 비용이 모두 포함돼요.',
    zh: '含张家界往返芙蓉镇的长途车费、门票及该行程所需的其他费用。',
    en: 'Covers round-trip transport from Zhangjiajie, admission and all other costs of the scheduled Furong visit.',
  }[lang];
  return {fee, label, coverage};
}

const wording = {
  ko: {
    rate: (count, value) => `${count}명 기준 1인 ${value}원`,
    heading: '클래식 요금과 포함 사항', party: '2~10명 일행 단독 여행',
    basis: '일반 시즌 · 성인 2인 1실 · 항공권 별도. 표에 없는 인원, 만 14세 이하 어린이, 1인실, 성수기와 객실 업그레이드는 해당 조건을 포함한 여행 총액으로 안내합니다. 비자·여행자보험은 별도입니다.',
    senior: '만 60세 이상 손님은 귀국 전 마지막으로 제공되는 식사에서 추가 비용 없이 업그레이드 메뉴를 드실 수 있습니다. 메뉴는 입맛과 식사 제한을 미리 확인해 정합니다.',
    included: [
      '공항 왕복 이동과 일정에 적힌 교통비가 포함돼요. 한국어 가이드는 우리 일행만 안내하며, 구간별 이동 방법은 예약 전에 확인해요. 쇼핑센터 방문과 필수 유료 옵션은 없습니다.',
      '숙박과 호텔 조식, 일정표에 기재한 식사가 포함됩니다. 현지 식당에서 일행의 입맛에 맞춰 주문하며, 산에서는 간편식이 될 수 있습니다.',
      'VIP석 공연 1회(매력상서 또는 천문호선), 발과 전신 마사지 80분 1회.',
      '대협곡 입장·유리다리·짚라인·VR·유람선, 황룡동 입장·동굴 보트, 천문산 입장·케이블카 왕복·에스컬레이터 편도, 삼림공원 입장·십리화랑 왕복 모노레일·백룡엘리베이터·천자산 케이블카 요금이 포함됩니다.',
      '여행 중 아메리카노 1인 1잔 제공(전체 일정 중 1회), 물티슈·휴지, 정식 환전소 이용 지원. 여름에는 쿨토시와 반납형 목선풍기를 준비하며 날씨에 따라 다른 계절 용품으로 바뀔 수 있습니다.',
    ],
    lake: '보봉호 입장과 유람선, 현지 공연 일정에 맞춘 토가족 노래 관람', furong: '부용진 입장과 야경 관람',
    lakeDay: '보봉호 유람선',
    change: '날씨·운휴·탑승 제한이 있으면 변경 내용과 비용 차이를 먼저 안내합니다. 고객이 별도로 요청한 추가 활동은 실비를 확인한 뒤 진행합니다.',
  },
  zh: {
    rate: (count, value) => `${count}人团 · 每人 ${value} 韩元`,
    heading: 'Classic 价格与包含项目', party: '2—10人独立成团',
    basis: '常规日期，成人两人一间，机票另购。其他人数、14岁及以下儿童、单房、旺季与房型升级请咨询整团总价。签证、旅行保险另计。',
    senior: '满60岁的客人，每人在回国前行程安排的最后一餐可免费升级一次。我们会提前确认口味和忌口，再安排菜单。',
    included: [
      '含机场接送和行程列明的交通费用。韩语导游只服务本团，各段交通方式在预订前确认。全程无购物店、无强制付费项目。',
      '含住宿、酒店早餐及行程列明的餐次。按同行人的口味在当地餐厅点菜，山上游览时可安排简餐。',
      '一场VIP座演出（魅力湘西或天门狐仙），一次80分钟足部加全身按摩。',
      '含大峡谷门票、玻璃桥、滑索、VR和游船，黄龙洞门票及洞内游船，天门山门票、往返索道及单程扶梯，以及森林公园门票、十里画廊往返小火车、百龙天梯和天子山索道。',
      '全程包含一次美式咖啡，每人一杯；另提供湿巾、纸巾和正规兑换点的换汇协助。夏季提供冰袖及借用的挂颈风扇，按天气调整应季用品。',
    ],
    lake: '宝峰湖门票、游船，依景区当日场次欣赏土家山歌', furong: '芙蓉镇门票与夜游',
    lakeDay: '宝峰湖游船',
    change: '遇天气、停运或乘坐限制，先说明调整内容和费用差异。客人另选的活动按实际费用提前确认。',
  },
  en: {
    rate: (count, value) => `KRW ${value} per person · ${count} guests`,
    heading: 'Classic rates and inclusions', party: 'Private trips for 2–10 people',
    basis: 'Regular dates, two adults per room. Flights, visas and travel insurance are separate. Ask for a full package quote for other group sizes, children aged 14 or under, single rooms, peak dates or room upgrades.',
    senior: 'Guests aged 60 and over receive a complimentary upgrade to their last included meal before the flight home. We plan the menu around their tastes and dietary needs.',
    included: [
      'Airport transfers and transport costs for the listed itinerary are included. A Korean-speaking guide looks after your group only. We confirm transport for each leg before booking. No shopping stops or compulsory paid extras.',
      'Accommodation, hotel breakfasts and meals listed in your itinerary. Local restaurants cater to your group’s tastes. Lunch in the mountains may be a simple meal.',
      'One VIP seat for Charming Xiangxi or Tianmen Fox Fairy, and one 80-minute foot and full-body massage.',
      'Grand Canyon admission, glass bridge, zipline, VR and boat ride. Huanglong Cave admission and boat ride. Tianmen Mountain admission, return cable car and one-way escalator. Forest Park admission, return Ten-Mile Gallery train, Bailong Elevator and Tianzi Mountain cable car.',
      'One Americano per guest, once during the entire trip, plus wet wipes, tissues and assistance at an authorised currency exchange. Summer supplies include cooling sleeves and a neck fan on loan. Seasonal items may change with the weather.',
    ],
    lake: 'Baofeng Lake admission and cruise with Tujia singing when scheduled', furong: 'Furong admission and evening visit',
    lakeDay: 'Baofeng Lake cruise',
    change: 'If weather, closures or rider restrictions affect an activity, we explain the change and any price difference first. We confirm the actual price of any extras you request.',
  },
};

// Render the same occupancy bands in all three tiers and in enquiries.
// Four and five are distinct occupancies even when both prices happen to match.
export function partyTariff(base) {
  return {...base,7:base[6],9:base[8]};
}
export function rateBands(prices) {
  return [2,3,4,5,6,8,10].map(first=>[
    first===6 || first===8 ? `${first}–${first+1}` : String(first),prices[first]
  ]);
}
export function fiveGuestNote(lang) {
  return {
    ko: '4명은 2인실 2개 기준이에요. 5명은 세 번째 객실과 차량 좌석을 추가로 확인해 일행 전체 일정에 맞춰 견적을 드려요.',
    zh: '4人按两间双人房计算。5人需另核第3间房和车辆座位，再结合整团行程确认报价。',
    en: 'Four guests share two twin or double rooms. For five, we check a third room and vehicle seating before confirming the quote for the whole itinerary.',
  }[lang];
}
export function fiveGuestTotal(lang, unit) {
  const amount = (unit*5).toLocaleString('en-US');
  return {ko:`5명 합계 ${amount}원`,zh:`5人合计 ${amount} 韩元`,en:`Total for 5 guests KRW ${amount}`}[lang];
}
export function classicPackage(lang, nights, route) {
  const c = wording[lang];
  const perPerson = partyTariff(rates[nights]);
  const swap = route === 'furong' && nights === 4;
  if (swap) for (const count in perPerson) perPerson[count] += FURONG_ADDON_KRW;
  const rateLabel = (count, amount) => c.rate(count, amount.toLocaleString('en-US'))
    + (count==='5' ? ' · '+fiveGuestTotal(lang,amount) : '');
  const rateLines = rateBands(perPerson).map(([count, amount])=>rateLabel(count,amount));
  const inclusions = [...c.included];
  if (nights >= 4 && !swap) inclusions.push(c.lake);
  if (nights === 5 || swap) inclusions.push(c.furong);
  return {
    perPerson, party: c.party, priceLabel: rateLabel(4, perPerson[4]), heading: c.heading,
    rateLines,
    basis: fiveGuestNote(lang)+' '+c.basis, senior: c.senior, inclusions, change: c.change,
    lakeDay: c.lakeDay,
  };
}
