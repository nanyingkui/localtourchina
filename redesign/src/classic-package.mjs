import {formatEnglishPrice} from './english-pricing.mjs';
import {FURONG_ADDON_KRW} from './selections/package-rates.mjs';
// Owner-confirmed classic package scope, 2026-11-04. Trekking products retain their original terms.
export const classicTerms={
  "zh": {
    "basis": "美居／桔子酒店基准 · 非旺季 · 奇数人数含1人独用1间",
    "included": "酒店、行程列明的交通费、本团专属导游、所列游览行程、行程内所有餐食、1次演出、1次80分钟按摩、全程1次美式咖啡（每人1杯）",
    "inclusionNote": "奇数报价已含1人独用1间，其余成人双人一间，不重复收该房单房差。具体门店、床型、票单与场次在预约时确认。",
    "hotels": "以美居（Mercure）或桔子（Orange）酒店为基准，具体门店、床型及余房在预约时确认。奇数人数含1人独用1间。",
    "meals": "行程内所有餐食包含在全包参考价内，具体餐次按确认的服务起止时间列明。",
    "special": "儿童、旺季、房型升级和行程范围调整另行确认。奇数档含1人独用1间，不重复加收该房单房差。",
    "itineraryNote": "以中国当地时间为准。中午12点左右抵达且能衔接入园可安排当天下午天门山；13:00后抵达次日开始游览。13:00整由客服核对，未确认时按次日安排。中午抵达版的市区超市与咖啡可移至后续自由时段。演出、按摩全程各一次，时段由客服确认。"
  },
  "ko": {
    "basis": "머큐어·오렌지 호텔 기준 · 비성수기 · 홀수 인원 중 1명 객실 단독 사용 포함",
    "included": "호텔 · 일정에 명시한 교통비 · 우리 일행 전담 가이드 · 표시된 관광 일정 · 일정 내 모든 식사 · 공연 1회 · 80분 마사지 1회 · 아메리카노 1인 1잔(전체 일정 중 1회)",
    "inclusionNote": "홀수 인원 요금에는 1명의 객실 단독 사용이 포함됩니다. 나머지 성인은 2인 1실이며 해당 객실의 추가요금을 다시 부과하지 않습니다. 호텔 지점·침대 구성·입장권·공연 회차는 예약 시 확인합니다.",
    "hotels": "머큐어(Mercure) 또는 오렌지(Orange) 호텔 기준입니다. 지점·침대 구성·예약 가능 여부는 예약 시 확인합니다. 홀수 인원 중 1명은 객실을 단독 사용합니다.",
    "meals": "일정 내 모든 식사는 패키지 참고가에 포함됩니다. 식사 횟수는 확정된 서비스 시작·종료 시간에 맞춰 안내합니다.",
    "special": "아동·성수기·객실 업그레이드·코스 변경은 별도 확인합니다. 홀수 인원 중 1명의 객실 단독 사용에 대한 추가요금은 다시 부과하지 않습니다.",
    "itineraryNote": "중국 현지 시간 기준입니다. 정오 무렵 도착 후 입장 시간 확보 시 당일 오후 천문산을 배정할 수 있으며, 13:00 후 도착 시 다음 날부터 관광합니다. 13:00 정각 도착은 담당자 확인 전까지 다음 날 관광으로 안내합니다. 정오 도착형의 마트·카페는 다른 자유시간으로 옮길 수 있습니다. 공연·마사지는 전체 여행 중 각각 1회이며 시간은 담당자가 확인합니다."
  },
  "en": {
    "basis": "Mercure / Orange Hotel basis · off-peak · one room for sole use included for odd parties",
    "included": "Hotel, transport costs for the listed itinerary, a guide for your group only, listed sightseeing, all meals in the itinerary, one performance, one 80-minute massage and one Americano per guest once during the entire trip",
    "inclusionNote": "For odd parties, one guest has a room to themselves; the remaining adults share in pairs. No second single-room supplement for that included room. Confirm the hotel branch, bed setup, ticket list and show time when booking.",
    "hotels": "Mercure or Orange Hotel basis. Confirm the branch, bed setup and availability when booking. One guest in an odd party has a room to themselves, included.",
    "meals": "All meals in the itinerary are included. Confirm the meal count against the agreed service start and end times.",
    "special": "Children, peak dates, upgrades and changes of scope require confirmation. Do not add a second supplement for the sole-use room included for an odd party.",
    "itineraryNote": "China local time. Midday arrivals may visit Tianmen that afternoon only when transfers and entry time allow; later arrivals start sightseeing the next day. For an arrival at exactly 13:00, plan for the next day unless staff confirm otherwise. The supermarket and coffee stop can move to another free period for midday arrivals. One show and one massage per trip; staff confirm the times."
  }
};
export const classicItineraries={
  "regular34": {
    "zh": [
      "中午12点左右抵达且能衔接入园：接机、午餐后天门山，再入住；晚到则入住休息，次日开始游览。",
      "中午抵达版：森林公园核心线路；晚到版：上午市区本地超市＋咖啡，下午天门山。",
      "中午抵达版：黄龙洞＋大峡谷；晚到版：森林公园。演出与80分钟按摩各一次，安排在确认的时段。",
      "按航班退房送机。晚到版若黄龙洞、大峡谷也要全部保留，需增加可用游览日或延长天数。"
    ],
    "ko": [
      "정오 무렵 도착 후 입장 시간 확보: 픽업·점심 후 천문산·체크인. 늦게 도착하면 휴식 후 다음 날부터 관광합니다.",
      "정오 도착형: 국가삼림공원 핵심 코스. 늦은 도착형: 오전 시내 로컬 마트·카페, 오후 천문산.",
      "정오 도착형: 황룡동·대협곡. 늦은 도착형: 국가삼림공원. 공연·80분 마사지는 각각 1회, 확인된 시간에 배정합니다.",
      "항공편에 맞춰 체크아웃·샌딩. 늦은 도착형에서 황룡동·대협곡까지 모두 원하면 관광일 확보 또는 일정 연장이 필요합니다."
    ],
    "en": [
      "Midday arrival with a confirmed afternoon entry slot: pickup, lunch, afternoon Tianmen and check-in. Later arrivals rest and start sightseeing the next day.",
      "Midday-arrival version: Forest Park highlights. Late-arrival version: morning local supermarket and coffee, afternoon Tianmen.",
      "Midday-arrival version: Huanglong Cave and Grand Canyon. Late-arrival version: Forest Park. One show and one 80-minute massage at confirmed times.",
      "Check out and transfer for your flight. Late arrivals need extra sightseeing time or an extension to retain Huanglong Cave and Grand Canyon as well."
    ]
  },
  "regular45": {
    "zh": [
      "中午12点左右抵达且能衔接入园可安排下午天门山；晚到则接机入住、次日开始。市区超市＋咖啡可移至后续自由时段。",
      "中午抵达版：森林公园；晚到版：上午市区本地超市＋咖啡，下午天门山。",
      "中午抵达版：黄龙洞＋大峡谷，尽量同日；晚到版：森林公园。演出全程一次，按场次安排。",
      "中午抵达版：上午自由，下午芙蓉镇夜景可选，每人加10万韩元，含往返长途车费及该行程其他费用，需核价；晚到版：黄龙洞＋大峡谷。80分钟按摩全程一次。",
      "退房、按航班送机。晚到且所有核心景点与芙蓉镇都要保留，建议改为6天5晚。"
    ],
    "ko": [
      "정오 무렵 도착 후 입장 시간 확보 시 당일 오후 천문산을 배정할 수 있습니다. 늦게 도착하면 체크인 후 다음 날 시작합니다. 마트·카페는 다른 자유시간으로 옮길 수 있습니다.",
      "정오 도착형: 국가삼림공원. 늦은 도착형: 오전 시내 로컬 마트·카페, 오후 천문산.",
      "정오 도착형: 황룡동·대협곡을 가급적 같은 날. 늦은 도착형: 국가삼림공원. 공연은 전체 여행 중 1회입니다.",
      "정오 도착형: 오전 자유시간, 오후 부용진 야경 선택 시 1인 10만 원 추가(왕복 장거리 차량비와 부용진 일정 비용 포함). 늦은 도착형: 황룡동·대협곡. 80분 마사지는 전체 여행 중 1회입니다.",
      "체크아웃·공항 샌딩. 늦은 도착 후 핵심 관광과 부용진을 모두 원하면 5박6일을 권장합니다."
    ],
    "en": [
      "Midday arrival with a confirmed afternoon entry slot may allow Tianmen that afternoon. Later arrivals check in and begin the next day. Move supermarket and coffee to another free period if needed.",
      "Midday arrival: Forest Park. Late arrival: morning local supermarket and coffee, afternoon Tianmen.",
      "Midday arrival: Huanglong Cave and Grand Canyon, preferably together. Late arrival: Forest Park. One performance per trip.",
      "Midday arrival: free morning, optional Furong evening for " + formatEnglishPrice(FURONG_ADDON_KRW) + " extra per person, including round-trip transport and other excursion costs. Late arrival: Huanglong Cave and Grand Canyon. One 80-minute massage per trip.",
      "Check out and transfer for your flight. Late arrivals wanting all core sights plus Furong should consider six days and five nights."
    ]
  },
  "regular56": {
    "zh": [
      "接机、入住、休息。中午12点左右抵达且能衔接入园可把天门山提前到当天下午，释放后续自由时间。",
      "上午市区本地超市＋咖啡，下午天门山；如已在抵达日游览，则改为自由时间或确认后的替换安排。",
      "森林公园核心线路；演出按场次安排，全程一次。",
      "黄龙洞＋大峡谷尽量同一天，保留午餐与休息。",
      "上午自由活动，下午前往芙蓉镇，晚餐、瀑布与夜景后，按确认的交通方式返回。",
      "早餐、自由时间或退房，按航班送机。一次80分钟按摩安排在确认的空档，不与送机冲突。"
    ],
    "ko": [
      "공항 픽업·체크인·휴식. 정오 무렵 도착 후 입장 시간 확보 시 천문산을 당일 오후로 앞당겨 이후 자유시간을 확보할 수 있습니다.",
      "오전 시내 로컬 마트·카페, 오후 천문산. 이미 방문했다면 자유시간 또는 확인된 대체 일정으로 조정합니다.",
      "국가삼림공원 핵심 코스. 공연은 회차에 맞춰 전체 여행 중 1회 배정합니다.",
      "황룡동·대협곡은 가급적 같은 날, 점심·휴식 시간을 확보합니다.",
      "오전 자유시간, 오후 부용진 이동·저녁식사·폭포와 야경 후 확인한 교통편으로 돌아옵니다.",
      "조식·자유시간 또는 체크아웃 후 샌딩. 80분 마사지 1회는 항공편과 겹치지 않는 확인된 시간에 배정합니다."
    ],
    "en": [
      "Pickup, check-in and rest. An arrival before 13:00 may move Tianmen to this afternoon and release free time later.",
      "Morning local supermarket and coffee, afternoon Tianmen. If already visited, use free time or a confirmed alternative.",
      "Forest Park highlights. One performance at a confirmed time during the trip.",
      "Huanglong Cave and Grand Canyon, preferably on the same day, with lunch and rest.",
      "Free morning, afternoon Furong Town, dinner, waterfall and evening lights; return by the agreed transport.",
      "Breakfast, free time or check-out, and airport transfer. Schedule the one 80-minute massage in a confirmed gap away from the flight."
    ]
  }
};
export const classicWalking={
  "zh": "森林公园、天门山仍有步行和台阶，并非无障碍路线。金鞭溪全程或宝峰湖如需加入，作为替换或延长方案另行确认，不与上午自由时间重复承诺。",
  "ko": "국가삼림공원·천문산에는 도보와 계단이 있습니다. 금편계 전 구간이나 보봉호 추가는 대체 또는 연장 일정으로 확인하며, 오전 자유시간과 동시에 약속하지 않습니다.",
  "en": "Forest Park and Tianmen still involve walking and steps. Adding the full Golden Whip Stream walk or Baofeng Lake requires a route change or more time. Confirm the morning schedule before booking."
};
