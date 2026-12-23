// Owner-approved Classic tariff. Panda Tour Zhangjiajie 01/02/03.php?cate=1, checked 2026-12-12.
// Keys are hotel nights and full-fare party size. Values are KRW per person.
const rates = {
  3: {2: 890000, 4: 790000, 6: 760000, 8: 740000, 10: 720000},
  4: {2: 1050000, 4: 890000, 6: 870000, 8: 850000, 10: 830000},
  5: {2: 1280000, 4: 1050000, 6: 1030000, 8: 1010000, 10: 980000},
};

const wording = {
  ko: {
    rate: (count, value) => `${count}명 기준 1인 ${value}원`,
    heading: '클래식 요금과 포함 사항', party: '2~10명 일행 단독 여행',
    basis: '일반 시즌 · 성인 2인 1실 · 항공권 별도. 표에 없는 인원, 만 14세 이하 어린이, 1인실, 성수기와 객실 업그레이드는 해당 조건을 포함한 여행 총액으로 안내합니다. 비자·여행자보험은 별도입니다.',
    senior: '만 60세 이상 손님은 귀국 전 마지막으로 제공되는 식사에서 추가 비용 없이 업그레이드 메뉴를 드실 수 있습니다. 메뉴는 입맛과 식사 제한을 미리 확인해 정합니다.',
    included: [
      '공항 왕복 픽업·샌딩, 일행 전용 차량과 한국어 안내. 7인승 이하는 드라이빙 가이드, 9인승 이상은 기사와 가이드가 따로 동행합니다. 쇼핑센터 방문과 필수 유료 옵션은 없습니다.',
      '숙박과 호텔 조식, 일정표에 기재한 식사가 포함됩니다. 현지 식당에서 일행의 입맛에 맞춰 주문하며, 산에서는 간편식이 될 수 있습니다.',
      'VIP석 공연 1회(매력상서 또는 천문호선), 발과 전신 마사지 80분 1회.',
      '대협곡 입장·유리다리·짚라인·VR·유람선, 황룡동 입장·동굴 보트, 천문산 입장·케이블카 왕복·에스컬레이터 편도, 삼림공원 입장·십리화랑 왕복 모노레일·백룡엘리베이터·천자산 케이블카 요금이 포함됩니다.',
      '여행 중 아메리카노 1인 1잔 제공(전체 일정 중 1회), 물티슈·휴지, 정식 환전소 이용 지원. 여름에는 쿨토시와 반납형 목선풍기를 준비하며 날씨에 따라 다른 계절 용품으로 바뀔 수 있습니다.',
    ],
    lake: '보봉호 입장과 유람선, 현지 공연 일정에 맞춘 토가족 노래 관람', mountain: '칠성산 하늘의 눈·레일썰매·유리잔도, 부용진 입장과 야경',
    lakeDay: '보봉호 유람선', mountainDay: '칠성산',
    change: '날씨·운휴·탑승 제한이 있으면 변경 내용과 비용 차이를 먼저 안내합니다. 고객이 별도로 요청한 추가 활동은 실비를 확인한 뒤 진행합니다.',
  },
  zh: {
    rate: (count, value) => `${count}人团 · 每人 ${value} 韩元`,
    heading: 'Classic 价格与包含项目', party: '2—10人独立成团',
    basis: '常规日期，成人两人一间，机票另购。其他人数、14岁及以下儿童、单房、旺季与房型升级请咨询整团总价。签证、旅行保险另计。',
    senior: '满60岁的客人，每人在回国前行程安排的最后一餐可免费升级一次。我们会提前确认口味和忌口，再安排菜单。',
    included: [
      '机场接送、独立包车、韩语讲解。7座及以下由司兼导陪同，9座及以上配独立司机和导游。全程无购物店、无强制付费项目。',
      '含住宿、酒店早餐及行程列明的餐次。按同行人的口味在当地餐厅点菜，山上游览时可安排简餐。',
      '一场VIP座演出（魅力湘西或天门狐仙），一次80分钟足部加全身按摩。',
      '含大峡谷门票、玻璃桥、滑索、VR和游船，黄龙洞门票及洞内游船，天门山门票、往返索道及单程扶梯，以及森林公园门票、十里画廊往返小火车、百龙天梯和天子山索道。',
      '全程包含一次美式咖啡，每人一杯；另提供湿巾、纸巾和正规兑换点的换汇协助。夏季提供冰袖及借用的挂颈风扇，按天气调整应季用品。',
    ],
    lake: '宝峰湖门票、游船，依景区当日场次欣赏土家山歌', mountain: '七星山天空之眼、轨道滑车和玻璃栈道，以及芙蓉镇门票与夜游',
    lakeDay: '宝峰湖游船', mountainDay: '七星山',
    change: '遇天气、停运或乘坐限制，先说明调整内容和费用差异。客人另选的活动按实际费用提前确认。',
  },
  en: {
    rate: (count, value) => `KRW ${value} per person · ${count} guests`,
    heading: 'Classic rates and inclusions', party: 'Private trips for 2–10 people',
    basis: 'Regular dates, two adults per room. Flights, visas and travel insurance are separate. Ask for a full package quote for other group sizes, children aged 14 or under, single rooms, peak dates or room upgrades.',
    senior: 'Guests aged 60 and over receive a complimentary upgrade to their last included meal before the flight home. We plan the menu around their tastes and dietary needs.',
    included: [
      'Round-trip airport transfers, a private vehicle and Korean-language guiding. Vehicles with up to seven seats have a driver-guide. Vehicles with nine or more seats have a separate driver and guide. No shopping stops or compulsory paid extras.',
      'Accommodation, hotel breakfasts and meals listed in your itinerary. Local restaurants cater to your group’s tastes. Lunch in the mountains may be a simple meal.',
      'One VIP seat for Charming Xiangxi or Tianmen Fox Fairy, and one 80-minute foot and full-body massage.',
      'Grand Canyon admission, glass bridge, zipline, VR and boat ride. Huanglong Cave admission and boat ride. Tianmen Mountain admission, return cable car and one-way escalator. Forest Park admission, return Ten-Mile Gallery train, Bailong Elevator and Tianzi Mountain cable car.',
      'One Americano per guest, once during the entire trip, plus wet wipes, tissues and assistance at an authorised currency exchange. Summer supplies include cooling sleeves and a neck fan on loan. Seasonal items may change with the weather.',
    ],
    lake: 'Baofeng Lake admission and cruise with Tujia singing when scheduled', mountain: 'Qixing Mountain’s Eye of the Sky, rail sled and glass walkway, plus entry to Furong for the evening visit',
    lakeDay: 'Baofeng Lake cruise', mountainDay: 'Qixing Mountain',
    change: 'If weather, closures or rider restrictions affect an activity, we explain the change and any price difference first. We confirm the actual price of any extras you request.',
  },
};

export function classicPackage(lang, nights) {
  const c = wording[lang];
  const baseRates = rates[nights];
  const perPerson = {...baseRates};
  const rateLines = [];
  const rateLabel = (count, amount) => c.rate(count, amount.toLocaleString('en-US'));
  for (const [count, amount] of Object.entries(baseRates)) {
    const even = Number(count);
    if (baseRates[even + 2] !== undefined) {
      perPerson[even + 1] = amount;
      rateLines.push(rateLabel(`${even}–${even + 1}`, amount));
    } else {
      rateLines.push(rateLabel(even, amount));
    }
  }
  const inclusions = [...c.included];
  if (nights >= 4) inclusions.push(c.lake);
  if (nights === 5) inclusions.push(c.mountain);
  return {
    perPerson, party: c.party, priceLabel: rateLabel(4, perPerson[4]), heading: c.heading,
    rateLines,
    basis: c.basis, senior: c.senior, inclusions, change: c.change,
    lakeDay: c.lakeDay, mountainDay: c.mountainDay,
  };
}
