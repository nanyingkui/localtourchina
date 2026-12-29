// Canonical public product content from owner-supplied product-range-comparison.html
// and select-4n5d-client.html (2026-12-10). These are proposals, not confirmed inventory.
import {classicPackage,partyTariff,fiveGuestNote,furongOption} from './classic-package.mjs';
export const DURATION_IDS = Object.freeze([3, 4, 5]);
export const TIER_IDS = Object.freeze(['classic', 'select', 'premium']);
const keys = ['guide', 'vehicle', 'meals', 'show', 'massage'];
const COPY = {
  "ko": {
    "eyebrow": "우리 일행만의 장가계",
    "title": "여행 기간을 고르고, 편안함을 더하세요.",
    "intro": "세 코스 모두 우리 일행만 한국어로 안내해요. 식사와 공연 좌석, 마사지 구성을 비교해 보세요.",
    "chooseDuration": "먼저, 며칠 머무를까요?",
    "chooseTier": "어떤 구성이 잘 맞을까요?",
    "compare": "세 가지 구성 비교",
    "itinerary": "날짜별 일정",
    "inclusions": "포함 구성과 확인할 내용",
    "mealTitle": "식사도 여행의 한 장면",
    "guideTitle": "가이드가 미리 살피는 것들",
    "localLifeTitle": "현지의 일상도 잠깐",
    "quoteTitle": "견적서에서 한 번에 확인하세요",
    "conditionsTitle": "항공편에 맞춰 조정해요",
    "detail": "이 구성 자세히 보기",
    "consult": "이 구성으로 상담하기",
    "copy": "상담 내용 복사",
    "copied": "복사했습니다. 상담 채팅에 붙여 넣어 주세요.",
    "copyFallback": "아래 문구를 직접 복사해 주세요.",
    "copyNotice": "문구만 복사합니다. 메시지 전송이나 예약은 이루어지지 않습니다.",
    "pendingPrice": "날짜·인원 확인 후 전체 견적",
    "status": "일정 제안 · 예약 미확정",
    "party": "2~10명 일행 단독 여행",
    "largerParty": "11명 이상은 별도로 상담해 주세요.",
    "recommended": "추천 구성",
    "durationLabel": "여행 기간",
    "tierLabel": "여행 구성",
    "sameRoute": "4박과 5박은 등급에 따라 방문지도 달라요. 날짜별 일정과 포함 내역을 함께 확인하세요.",
    "sharedTitle": "세 가지 구성에 공통으로",
    "routeNote": "늦은 도착과 약 23시 출국을 기준으로 한 참고 일정입니다. 항공편에 따라 첫날과 마지막 날부터 조정합니다.",
    "difference": "구성의 차이",
    "guide": "가이드",
    "vehicle": "교통",
    "meals": "포함 식사",
    "show": "공연",
    "massage": "마사지",
    "durations": [
      {
        "id": 3,
        "label": "3박 4일",
        "summary": "핵심 명소를 중심으로"
      },
      {
        "id": 4,
        "label": "4박 5일",
        "summary": "황석채·금편계까지"
      },
      {
        "id": 5,
        "label": "5박 6일",
        "summary": "부용진 야경까지"
      }
    ],
    "tiers": [
      {
        "id": "classic",
        "label": "클래식",
        "summary": "여행의 기본을 빠짐없이"
      },
      {
        "id": "select",
        "label": "셀렉트",
        "summary": "식사와 공연 좌석 업그레이드"
      },
      {
        "id": "premium",
        "label": "프리미엄",
        "summary": "전체 구성을 한 단계 더"
      }
    ]
  },
  "zh": {
    "eyebrow": "只属于你们的张家界",
    "title": "先选旅行时长，再选舒适配置。",
    "intro": "三档均由韩语导游单独带团，可以按餐食、演出票档和按摩安排选择。",
    "chooseDuration": "先选住几晚",
    "chooseTier": "哪一种配置更适合你们？",
    "compare": "比较三档配置",
    "itinerary": "每天怎么走",
    "inclusions": "包含配置与待确认事项",
    "mealTitle": "把吃饭也安排成旅行的一部分",
    "guideTitle": "导游提前理清这些细节",
    "localLifeTitle": "留一段当地生活",
    "quoteTitle": "报价会一次说清楚",
    "conditionsTitle": "按实际航班调整行程",
    "detail": "查看这套配置",
    "consult": "按这套配置咨询",
    "copy": "复制咨询要点",
    "copied": "已复制，可粘贴到咨询聊天继续确认。",
    "copyFallback": "请手动复制下面的文字。",
    "copyNotice": "只复制文字，尚未发送或预订。",
    "pendingPrice": "按日期、人数确认整团报价",
    "status": "行程方案 · 尚未预订",
    "party": "2—10人独立成团",
    "largerParty": "超过10人请单独咨询。",
    "recommended": "推荐配置",
    "durationLabel": "旅行时长",
    "tierLabel": "旅行配置",
    "sameRoute": "4晚和5晚的景点也随档次变化，请对照每日行程和包含项目。",
    "sharedTitle": "三档共同包含",
    "routeNote": "以下按晚到、约23:00返程拟定。航班不同时，先调整首尾日。",
    "difference": "配置区别",
    "guide": "导游",
    "vehicle": "交通",
    "meals": "已含正餐",
    "show": "演出",
    "massage": "按摩",
    "durations": [
      {
        "id": 3,
        "label": "三晚四天",
        "summary": "核心景点"
      },
      {
        "id": 4,
        "label": "四晚五天",
        "summary": "展开山水行程"
      },
      {
        "id": 5,
        "label": "五晚六天",
        "summary": "加上芙蓉夜景"
      }
    ],
    "tiers": [
      {
        "id": "classic",
        "label": "经典",
        "summary": "完整旅行"
      },
      {
        "id": "select",
        "label": "精选",
        "summary": "升级重点体验"
      },
      {
        "id": "premium",
        "label": "尊享",
        "summary": "进一步提升整体配置"
      }
    ]
  },
  "en": {
    "eyebrow": "Zhangjiajie, with your own group",
    "title": "Choose your stay. Then choose your comforts.",
    "intro": "Every tier includes a Korean-speaking guide for your group only. Compare meals, show seats and massages.",
    "chooseDuration": "How long would you like to stay?",
    "chooseTier": "Which service level suits your group?",
    "compare": "Compare the three service levels",
    "itinerary": "Day by day",
    "inclusions": "Inclusions and details to confirm",
    "mealTitle": "Meals worth making time for",
    "guideTitle": "What your guide prepares",
    "localLifeTitle": "A little time for local life",
    "quoteTitle": "All the details in one quote",
    "conditionsTitle": "Adjusted around your flights",
    "detail": "Explore this plan",
    "consult": "Ask about this plan",
    "copy": "Copy inquiry details",
    "copied": "Copied. Paste the text into your consultation chat.",
    "copyFallback": "Please copy the text below manually.",
    "copyNotice": "Copies text only. No message is sent and no booking is made.",
    "pendingPrice": "Group quote after dates and party size are checked",
    "status": "Proposed itinerary · not booked",
    "party": "Private trips for 2–10 people",
    "largerParty": "For more than 10 people, please ask for a separate plan.",
    "recommended": "Suggested option",
    "durationLabel": "Length of stay",
    "tierLabel": "Service level",
    "sameRoute": "On four- and five-night trips, stops vary by tier. Compare the itinerary and inclusions.",
    "sharedTitle": "Included in all three plans",
    "routeNote": "These examples assume a late arrival and a departure around 23:00. We adjust the first and last days around your actual flights.",
    "difference": "What changes",
    "guide": "Guide",
    "vehicle": "Transport",
    "meals": "Included meals",
    "show": "Show",
    "massage": "Massage",
    "durations": [
      {
        "id": 3,
        "label": "3 nights / 4 days",
        "summary": "The main sights"
      },
      {
        "id": 4,
        "label": "4 nights / 5 days",
        "summary": "Add Huangshizhai and forest paths"
      },
      {
        "id": 5,
        "label": "5 nights / 6 days",
        "summary": "Add Furong after dark"
      }
    ],
    "tiers": [
      {
        "id": "classic",
        "label": "Classic",
        "summary": "A complete trip"
      },
      {
        "id": "select",
        "label": "Select",
        "summary": "More comfort where it matters"
      },
      {
        "id": "premium",
        "label": "Premium",
        "summary": "Upgrades throughout the trip"
      }
    ]
  }
};

const ROWS = {
  "ko": {
    "classic": [
      [
        "한국어 가이드",
        "명소 설명과 일정 안내"
      ],
      [
        "일정 내 이동비 포함",
        "인원과 짐에 맞춰 이동 방법 확인"
      ],
      [
        "기본 포함 식사",
        "날짜별 포함 식사를 견적에 명시"
      ],
      [
        "VIP석 공연 1회",
        "매력상서 또는 천문호선 · 공연장과 날짜 확인"
      ],
      [
        "80분 마사지 1회",
        "발과 전신을 포함한 80분"
      ]
    ],
    "select": [
      [
        "일행의 여행 성향에 맞춰 안내",
        "가족·부모님 동행 등 요청 사항 반영"
      ],
      [
        "일정 내 이동비 포함",
        "승하차와 짐을 고려해 이동 방법 확인"
      ],
      [
        "포함 식사 중 {meals}회 업그레이드",
        "나머지 포함 식사는 기본 구성"
      ],
      [
        "공연 좌석 한 단계 업그레이드",
        "매력상서 1회 · 클래식 대비 티켓 등급 확인"
      ],
      [
        "90분 마사지와 오일 등 관리 1회",
        "오일 관리가 90분 안에 포함되는지 예약 전 확인"
      ]
    ],
    "premium": [
      [
        "가이드 경력과 전문 분야 확인",
        "실제 담당자와 경력을 견적에 안내"
      ],
      [
        "일정 내 이동비 포함",
        "구간별 이동 방법과 좌석 확인"
      ],
      [
        "모든 포함 식사 업그레이드",
        "하이디라오·고급 양식 각 1회 이상 포함하는 구성"
      ],
      [
        "해당 공연의 최고 티켓 등급",
        "매력상서 1회 · 실제 티켓 명칭 확인"
      ],
      [
        "80분 마사지 2회",
        "각각 별도의 예약 시간 확보"
      ]
    ]
  },
  "zh": {
    "classic": [
      [
        "韩语导游",
        "讲解与行程服务"
      ],
      [
        "行程内交通费已含",
        "按人数与行李确认交通方式"
      ],
      [
        "标准正餐",
        "每天已含餐次列明"
      ],
      [
        "VIP座演出1场",
        "魅力湘西或天门狐仙，确认剧场和日期"
      ],
      [
        "80分钟按摩1次",
        "足部加全身，共80分钟"
      ]
    ],
    "select": [
      [
        "按同行需求匹配导游",
        "结合家庭、长辈等出行偏好"
      ],
      [
        "行程内交通费已含",
        "结合上下车和行李需求确认交通安排"
      ],
      [
        "升级{meals}顿已含正餐",
        "其余已含正餐为标准餐"
      ],
      [
        "演出座席升一档",
        "魅力湘西1次，确认比经典高一档的票名"
      ],
      [
        "90分钟按摩加精油推背1次",
        "预约前确认精油推背是否包含在90分钟内"
      ]
    ],
    "premium": [
      [
        "金牌或精英导游配置",
        "实际人选与经历在报价中列明"
      ],
      [
        "行程内交通费已含",
        "逐段确认交通方式和座位"
      ],
      [
        "全部已含正餐升级",
        "海底捞、高端西餐各至少1顿，计入已含餐次"
      ],
      [
        "对应演出的最高票档",
        "魅力湘西1次，列明实际票名"
      ],
      [
        "80分钟按摩2次",
        "分别安排两次完整预约"
      ]
    ]
  },
  "en": {
    "classic": [
      [
        "Korean-speaking guide",
        "Sight explanations and itinerary support"
      ],
      [
        "Itinerary transport costs included",
        "Confirm transport for your group and luggage"
      ],
      [
        "Standard included meals",
        "Included meals listed for each day"
      ],
      [
        "One VIP show seat",
        "Charming Xiangxi or Tianmen Fox Fairy, with the venue and date confirmed"
      ],
      [
        "One 80-minute massage",
        "Foot and full-body treatment, 80 minutes in total"
      ]
    ],
    "select": [
      [
        "Guide matched to your group’s needs",
        "Requests for families and older travellers considered"
      ],
      [
        "Itinerary transport costs included",
        "Check boarding and luggage needs before booking"
      ],
      [
        "{meals} included meals upgraded",
        "Other included meals remain standard"
      ],
      [
        "Show seats one category higher",
        "One Charming Xiangxi show; upgrade from Classic confirmed"
      ],
      [
        "One 90-minute massage with oil back care",
        "Confirm whether oil back care is within the 90 minutes"
      ]
    ],
    "premium": [
      [
        "Guide experience specified",
        "The assigned guide and experience listed in your quote"
      ],
      [
        "Itinerary transport costs included",
        "Confirm transport and seating for each leg"
      ],
      [
        "All included meals upgraded",
        "At least one Haidilao meal and one upscale Western meal"
      ],
      [
        "The show’s highest ticket category",
        "One Charming Xiangxi show; exact category confirmed"
      ],
      [
        "Two 80-minute massages",
        "Two separate full appointments"
      ]
    ]
  }
};

const ROUTES = {
  "ko": {
    "3": [
      "공항 픽업 · 호텔 휴식",
      "현지 동네 · 천문산",
      "국가삼림공원 · 원가계와 천자산",
      "황룡동 · 대협곡 · 공항 이동"
    ],
    "4": [
      "공항 픽업 · 호텔 휴식",
      "국가삼림공원 · 원가계와 천자산",
      "황석채 · 금편계",
      "현지 동네 · 천문산",
      "황룡동 · 대협곡 · 공항 이동"
    ],
    "5": [
      "공항 픽업 · 호텔 휴식",
      "국가삼림공원 · 원가계와 천자산",
      "황석채 · 여유로운 오후",
      "현지 동네 · 천문산",
      "부용진 야경 · 당일 장가계 복귀",
      "황룡동 · 대협곡 · 공항 이동"
    ]
  },
  "zh": {
    "3": [
      "接机 · 入住休息",
      "当地街区 · 天门山",
      "森林公园 · 袁家界与天子山",
      "黄龙洞 · 大峡谷 · 送机"
    ],
    "4": [
      "接机 · 入住休息",
      "森林公园 · 袁家界与天子山",
      "黄石寨 · 金鞭溪",
      "当地街区 · 天门山",
      "黄龙洞 · 大峡谷 · 送机"
    ],
    "5": [
      "接机 · 入住休息",
      "森林公园 · 袁家界与天子山",
      "黄石寨 · 舒缓下午",
      "当地街区 · 天门山",
      "芙蓉镇夜景 · 当晚回张家界",
      "黄龙洞 · 大峡谷 · 送机"
    ]
  },
  "en": {
    "3": [
      "Airport pickup and hotel rest",
      "Local neighbourhoods and Tianmen Mountain",
      "Forest Park, Yuanjiajie and Tianzi Mountain",
      "Huanglong Cave, Grand Canyon and airport transfer"
    ],
    "4": [
      "Airport pickup and hotel rest",
      "Forest Park, Yuanjiajie and Tianzi Mountain",
      "Huangshizhai and Golden Whip Stream",
      "Local neighbourhoods and Tianmen Mountain",
      "Huanglong Cave, Grand Canyon and airport transfer"
    ],
    "5": [
      "Airport pickup and hotel rest",
      "Forest Park, Yuanjiajie and Tianzi Mountain",
      "Huangshizhai and a restful afternoon",
      "Local neighbourhoods and Tianmen Mountain",
      "Furong after dark, returning to Zhangjiajie that night",
      "Huanglong Cave, Grand Canyon and airport transfer"
    ]
  }
};

const DETAILS = {
  "ko": {
    "common": [
      "항공편과 입장·이동 시간을 확인한 뒤 실제 방문 순서를 조정합니다. 마지막 날 황룡동·대협곡 동시 방문은 약 23시 출국편 예시이며, 더 이른 항공편에는 그대로 적용하지 않습니다.",
      "호텔 지점·객실·조식, 어린이 입장권과 식사, 별도 객실은 실제 조건을 견적에 명시합니다. 총 정식 식사 횟수는 날짜별로 확인합니다.",
      "두 분이 천문산이나 삼림공원에 가실 때 가까운 구간은 차량을 호출할 수 있어요. 가이드, 이동 방법, 공연 티켓과 예약 시간을 확인한 뒤 견적을 안내합니다. 항공권, 개인 쇼핑과 미확정 추가 소비는 포함하지 않습니다."
    ],
    "select": [
      "식사 업그레이드는 기존 포함 식사를 바꾸며, 식사 횟수를 추가하지 않습니다.",
      "오일 등 관리가 90분 안에 포함되는지 확인하고 전체 이용 시간과 이동 일정을 안내합니다."
    ],
    "premium": [
      "하이디라오·고급 양식은 업그레이드된 포함 식사에 각각 1회 이상 배치하는 구성입니다. 실제 식당과 이용 시간을 먼저 확인합니다.",
      "구간별 이동 방법은 일행과 짐에 맞춰 견적에 명시합니다.",
      "마사지는 80분씩 두 차례입니다. 한 번의 160분 이용으로 바꾸지 않으며, 각각의 예약 시간을 확인합니다."
    ],
    "shortPremium": "3박 4일 프리미엄은 마사지 두 차례를 위한 시간을 확인합니다. 항공편상 여유가 없으면 일정이나 기간을 먼저 조정한 뒤 견적을 안내합니다.",
    "furong": "부용진 야경 후 장가계로 돌아옵니다. 부용진 숙박은 포함하지 않으며, 이날 밤은 휴식을 우선해 마사지는 다른 날에 배치합니다.",
    "mealSchedule": "식사는 공연·마사지와 겹치지 않도록 조율합니다. 변경이 필요하면 다른 포함 식사로 옮기고 미리 안내합니다.",
    "vehicleCaption": "기존 9인승 차량의 실제 내부 참고 사진입니다. 배차는 인원·짐·날짜에 따라 확인하며 사진 속 차량의 배정을 보장하지 않습니다.",
    "heroCaption": "금편계 풍경 참고 사진입니다. 실제 모습은 날씨와 계절에 따라 달라집니다.",
    "shared": [
      "주요 일정과 {nights}박 숙박",
      "우리 일행 전담 한국어 가이드와 일정 내 이동비 포함",
      "견적에 명시한 입장권·식사",
      "매력상서 공연 1회와 등급별 마사지"
    ],
    "guide": "전달해 주신 요청을 이어받아 당일 동선, 주요 도보 구간, 쉬는 곳과 만나는 장소를 한국어로 안내합니다. 입장·식사 취향·이동을 조율하고 다음 날 준비 사항을 전합니다. 실제 담당 가이드와 서비스 범위는 견적서에서 확인합니다.",
    "localLife": "시장, 자연 속 카페, 차 체험, 보광선사, 계곡 산책, 현지 간식 중 관심 있는 것을 알려주세요. 동선과 시간을 확인하고, 포함되는 장소·내용·참여 인원은 견적에 적습니다.",
    "quote": [
      "호텔 지점·객실·숙박과 조식 조건",
      "구간별 이동 방법과 한국어 가이드 범위",
      "날짜별 입장권과 포함 식사",
      "업그레이드 메뉴와 횟수",
      "공연 티켓과 마사지 전체 시간",
      "현지 체험의 포함 여부",
      "전체 금액과 결제·변경 조건"
    ],
    "excluded": [
      "항공권",
      "개인 쇼핑",
      "미확정 추가 소비"
    ],
    "firstDay": "공항에서 만나 호텔로 바로 갑니다. 첫날 저녁은 비워 두었어요.",
    "lastDay": "밤 11시 무렵 출국편을 기준으로 잡은 코스예요. 입장·이동 시간에 따라 두 곳을 모두 보기 어려울 수 있어요. 이른 출국편은 방문지를 줄이거나 다른 날로 옮깁니다."
  },
  "zh": {
    "common": [
      "按实际航班、入园和交通调整顺序。末日黄龙洞、大峡谷和送机以约23:00航班为参考，不能直接套用于更早航班。",
      "酒店分店、房型、早餐、儿童票餐及特殊房间按实际条件写入报价。正餐总次数逐日确认。",
      "两人游览天门山或森林公园时，短途可安排叫车。导游、交通方式、演出票档及预约时段确认后提供报价。机票、个人购物和未确认的增选消费不包含。"
    ],
    "select": [
      "正餐升级替换原已含餐次，不额外增加餐次。",
      "预约前确认精油推背在90分钟内还是另计时长，并说明完整服务时间与接送安排。"
    ],
    "premium": [
      "海底捞、高端西餐各至少1顿，计入已含正餐；实际餐厅与用餐时段需确认。",
      "各段交通方式按人数和行李安排，写入报价。",
      "按摩为两次80分钟，分别确认预约时段，不按一次160分钟替代。"
    ],
    "shortPremium": "三晚四天尊享需安排两次完整按摩。若航班留下的时间不足，先调整路线或时长，再确认报价。",
    "furong": "芙蓉镇看完夜景后返回张家界，不在芙蓉住宿。当晚以休息为主，按摩安排在其他合适时段。",
    "mealSchedule": "升级餐与演出、按摩错开；如需调整到其他已含正餐，会提前确认。",
    "vehicleCaption": "既有9座车辆内饰实拍参考。实际派车按同行人数、行李与日期确认，不代表已锁定图中车辆。",
    "heroCaption": "金鞭溪景观参考，实际景色随天气与季节变化。",
    "shared": [
      "主要路线与{nights}晚住宿",
      "含本团专属韩语导游及行程内交通费",
      "报价中列明的门票与餐次",
      "魅力湘西演出1次及对应按摩"
    ],
    "guide": "接收已提供的需求，用韩语说明当日路线、主要步行段、休息与集合位置；协调票务、用餐偏好和接送，结束后告知次日准备事项。具体带团人选与服务范围在报价中确认。",
    "localLife": "可以告诉我们对市场、山野咖啡、品茶、普光禅寺、溪边散步或当地小吃的兴趣。先检查路线和时间，具体包含的店家、项目、份数与参加人数写入报价。",
    "quote": [
      "酒店分店、房型、住宿与早餐条件",
      "各段交通方式与韩语导游服务范围",
      "每天的门票与已含餐次",
      "升级菜单与次数",
      "演出票档和按摩完整时长",
      "当地体验是否包含",
      "整团总额、付款和变更约定"
    ],
    "excluded": [
      "机票",
      "个人购物",
      "未确认的增选消费"
    ],
    "firstDay": "机场见面后直接去酒店。第一晚留给大家休息。",
    "lastDay": "这条路线按晚上11点左右的航班安排。两处能否都去，要看入园和路上的时间；航班较早时，会减少景点或调到其他日子。"
  },
  "en": {
    "common": [
      "We adjust the order after checking flights, entry slots and transfers. The final-day cave, canyon and airport combination assumes a flight around 23:00 and cannot automatically fit an earlier departure.",
      "Hotel property, room, breakfast, child tickets and meals, and separate rooms are specified in the quote. The total number of main meals is checked day by day.",
      "For two guests, we may book rides for short trips around Tianmen Mountain or Forest Park. We confirm your guide, transport, show category and appointment times before quoting. Flights, personal shopping and unconfirmed extras are not included."
    ],
    "select": [
      "Meal upgrades replace meals already included; they do not add extra meal sittings.",
      "We confirm whether oil back care is within or beyond the 90 minutes, then state the full treatment and transfer times."
    ],
    "premium": [
      "At least one Haidilao meal and one upscale Western meal are part of the included upgraded meals. Actual restaurants and dining times are checked first.",
      "Your quote lists transport for each leg based on group size and luggage.",
      "Massage means two separate 80-minute appointments, not one 160-minute session. Both appointment times must be confirmed."
    ],
    "shortPremium": "A three-night Premium trip needs time for both massage appointments. If the flights leave too little time, we discuss changing the route or trip length before quoting.",
    "furong": "After the night views, return to Zhangjiajie; no overnight stay in Furong is included. That evening is for rest, with massages arranged on other suitable days.",
    "mealSchedule": "We coordinate meals around the show and massages. If needed, an upgrade moves to another included meal with your agreement.",
    "vehicleCaption": "Reference photo of an existing 9-seat vehicle. Allocation depends on your group, luggage and dates; the vehicle pictured is not reserved.",
    "heroCaption": "Golden Whip Stream reference photo. The scenery varies with weather and season.",
    "shared": [
      "Main itinerary and {nights} hotel nights",
      "A Korean-speaking guide for your group only and transport costs for the listed itinerary",
      "Admission tickets and meals listed in the quote",
      "One Charming Xiangxi show and the selected massage arrangements"
    ],
    "guide": "Your guide receives the requests you have already shared, explains the day’s route, walking sections, rest stops and meeting points in Korean, and coordinates tickets, food preferences and transfers. The assigned guide and service scope are specified in your quote.",
    "localLife": "Tell us if you are interested in a market, a countryside café, tea, Puguang Temple, a streamside walk or local snacks. We check the route and time first, then list any included venue, item, portion and participant count in the quote.",
    "quote": [
      "Hotel property, room, nights and breakfast terms",
      "Transport for each leg and Korean-speaking guide services",
      "Admission tickets and included meals by day",
      "Upgrade menus and meal counts",
      "Show category and full massage duration",
      "Whether local experiences are included",
      "Whole-group total, payment and change terms"
    ],
    "excluded": [
      "Flights",
      "Personal shopping",
      "Unconfirmed extras"
    ],
    "firstDay": "Meet at the airport and go straight to the hotel. The first evening is free to rest.",
    "lastDay": "This route assumes a flight around 11 pm. Entry slots and driving time determine whether both visits fit. For an earlier flight, we move or shorten the sightseeing."
  }
};

const SELECT4 = {
  "ko": {
    "subtitle": "풍경을 즐기고, 식사와 이동, 쉬는 시간까지 살펴보는 여행.",
    "intro": "먼저 일정을 살펴보세요. 항공편과 동행 인원, 실제 이용 가능한 서비스를 확인한 뒤 전체 견적을 안내합니다.",
    "itinerary": [
      {
        "day": 1,
        "title": "장가계 도착",
        "description": "공항에서 만나 호텔로 바로 갑니다. 첫날 저녁은 비워 두었어요."
      },
      {
        "day": 2,
        "title": "원가계와 천자산, 저녁엔 매력상서",
        "description": "십리화랑을 지나 원가계와 천자산에서 바위 봉우리를 내려다봐요. 저녁에는 매력상서 공연을 봅니다."
      },
      {
        "day": 3,
        "title": "황석채에서 금편계로",
        "description": "황석채에서 내려와 금편계 물길을 따라 걸어요. 나무 그늘에서 잠깐 쉬거나 사진을 찍기 좋은 날이에요."
      },
      {
        "day": 4,
        "title": "시내 한 바퀴와 천문산",
        "description": "천문동 아래에서 고개를 들면 양쪽 절벽이 한눈에 들어와요. 산에 오르는 시간에 맞춰 시내도 둘러봅니다."
      },
      {
        "day": 5,
        "title": "황룡동·대협곡과 공항 이동",
        "description": "밤 11시 무렵 출국편을 기준으로 잡은 코스예요. 입장·이동 시간에 따라 두 곳을 모두 보기 어려울 수 있어요. 이른 출국편은 방문지를 줄이거나 다른 날로 옮깁니다."
      }
    ],
    "meals": [
      {
        "title": "현지 음식 맛보기",
        "description": "싼샤궈 또는 가정식 전골에 주요리·채소·국·밥을 곁들이는 방향입니다. 재료를 설명하고 못 드시는 음식과 맵기를 먼저 확인합니다."
      },
      {
        "title": "담백하게 즐기는 식사",
        "description": "생선찜이나 버섯 닭요리 등을 중심으로 채소와 밥을 곁들입니다. 생선을 드시지 않으면 미리 다른 메뉴를 협의합니다."
      },
      {
        "title": "일행의 취향을 반영한 식사",
        "description": "소고기 요리와 가정식 두부요리 등을 검토합니다. 앞선 식사의 의견을 반영해 조리법과 양을 확인합니다."
      }
    ],
    "mealSchedule": "2~4일차 저녁을 우선 검토합니다. 공연이나 마사지와 시간이 겹치면 다른 포함 식사로 옮기고 미리 안내합니다.",
    "mealIntro": "아래는 메뉴 제안입니다. 식당과 메뉴를 확인해 견적에 기재하며, 참고 메뉴가 예약 완료를 의미하지는 않습니다.",
    "localLife": "시장, 자연 속 카페, 차 체험, 보광선사, 계곡 산책, 현지 간식 중 관심 있는 것을 알려주세요. 셀렉트는 커피·차·간식 중 한 가지 체험을 구성하는 방향이며 장소, 포함 내용과 참여 인원을 확인해 견적서에 적습니다.",
    "localLifeExample": "예를 들어 정해진 음료 한 잔, 또는 설명을 듣고 차를 우려 마시는 체험입니다. 이동 동선과 시간을 먼저 확인해 하루에 무리하게 몰아넣지 않습니다.",
    "inquiry": "장가계 4박 5일 셀렉트 구성을 문의합니다. 여행 날짜, 인원과 항공편에 맞춰 날짜별 일정, 숙소와 구간별 이동 방법, 식사 업그레이드 3회 메뉴, 공연 티켓, 마사지 전체 시간, 현지 체험의 포함 내용을 확인한 뒤 전체 견적을 안내해 주세요."
  },
  "zh": {
    "subtitle": "看山水，也把用餐、乘车和休息安排好。",
    "intro": "先看这份行程是否适合你们。确认航班、同行情况和实际资源后，再提供完整报价。",
    "itinerary": [
      {
        "day": 1,
        "title": "抵达张家界",
        "description": "机场见面后直接去酒店。第一晚留给大家休息。"
      },
      {
        "day": 2,
        "title": "袁家界、天子山与《魅力湘西》",
        "description": "经过十里画廊，到袁家界和天子山俯看峰林。晚上坐下来看一场《魅力湘西》。"
      },
      {
        "day": 3,
        "title": "从黄石寨走到金鞭溪",
        "description": "在黄石寨看过峰顶，下山沿金鞭溪走。遇到喜欢的那段水色，就在树荫里多停一会儿。"
      },
      {
        "day": 4,
        "title": "逛市区，上天门山",
        "description": "站到天门洞下往上看，两侧都是峭壁。这天也逛逛市区，先后顺序按进山时段来排。"
      },
      {
        "day": 5,
        "title": "黄龙洞、大峡谷与送机",
        "description": "这条路线按晚上11点左右的航班安排。两处能否都去，要看入园和路上的时间；航班较早时，会减少景点或调到其他日子。"
      }
    ],
    "meals": [
      {
        "title": "当地风味",
        "description": "三下锅或家常炖锅，搭配主菜、时蔬、汤和主食；先说明食材，再按忌口与辣度调整。"
      },
      {
        "title": "清淡舒适",
        "description": "清蒸鱼、菌菇炖鸡等方向，搭配时蔬与主食；不吃鱼可事先更换。"
      },
      {
        "title": "按同行口味收尾",
        "description": "牛肉主菜、家常豆腐等方向；结合前两餐反馈确定做法和份量。"
      }
    ],
    "mealSchedule": "三顿优先检查D2—D4晚餐时段。若演出或按摩衔接紧张，就调整到其他已含正餐，提前确认。",
    "mealIntro": "以下是菜单方向，餐厅与菜品确认后写入本团报价；参考菜例不代表已经预订。",
    "localLife": "可表达市场、山野咖啡、品茶、普光禅寺、溪边散步或本地小吃的兴趣。精选拟落实一项咖啡、茶或小吃体验，具体店家、包含内容和参加人数确认后写入报价。",
    "localLifeExample": "例如一杯约定饮品，或有讲解与冲泡内容的品茶体验。先检查路线和时间，不把所有选项挤在同一天。",
    "inquiry": "我想了解张家界四晚五天精选方案。请结合我的日期、人数和航班，确认每日行程、实际酒店和各段交通方式、三顿升级菜单、演出票档、按摩完整时长及当地体验包含内容，再提供整团报价。"
  },
  "en": {
    "subtitle": "Enjoy the scenery, with care for meals, transfers and time to rest.",
    "intro": "See whether this itinerary suits your group. After checking flights, your party and actual availability, we provide a complete quote.",
    "itinerary": [
      {
        "day": 1,
        "title": "Arrive in Zhangjiajie",
        "description": "Meet at the airport and go straight to the hotel. The first evening is free to rest."
      },
      {
        "day": 2,
        "title": "Yuanjiajie, Tianzi Mountain and an evening show",
        "description": "Pass through Ten-Mile Gallery and look down on the sandstone pillars from Yuanjiajie and Tianzi Mountain. In the evening, take a seat for Charming Xiangxi."
      },
      {
        "day": 3,
        "title": "From Huangshizhai to Golden Whip Stream",
        "description": "After the views from Huangshizhai, follow the water beneath the trees. Stop in the shade when a stretch of the stream catches your eye."
      },
      {
        "day": 4,
        "title": "Town streets and Tianmen Mountain",
        "description": "Stand below Tianmen Cave and look up between its walls. There’s also time in town, before or after the mountain depending on your entry slot."
      },
      {
        "day": 5,
        "title": "Yellow Dragon Cave, Grand Canyon and departure",
        "description": "This route assumes a flight around 11 pm. Entry slots and driving time determine whether both visits fit. For an earlier flight, we move or shorten the sightseeing."
      }
    ],
    "meals": [
      {
        "title": "A taste of local cooking",
        "description": "A local sanxiaguo or home-style stew, with a main dish, vegetables, soup and rice. Ingredients, dietary restrictions and spice levels are discussed first."
      },
      {
        "title": "A lighter meal",
        "description": "Steamed fish or chicken with mushrooms, alongside vegetables and rice. If you do not eat fish, agree an alternative in advance."
      },
      {
        "title": "A meal shaped around your group",
        "description": "Beef and home-style tofu dishes are among the ideas. Preparation and portions are adjusted using feedback from the earlier meals."
      }
    ],
    "mealSchedule": "Dinners on days 2–4 are checked first. If the show or massage leaves too little time, move an upgrade to another included meal with your agreement.",
    "mealIntro": "These are menu ideas, not reserved meals. Confirmed restaurants and dishes are listed in your group’s quote.",
    "localLife": "Share your interest in a market, countryside café, tea, Puguang Temple, a streamside walk or local snacks. Select proposes one coffee, tea or snack experience, with the venue, included items and participants listed after confirmation.",
    "localLifeExample": "For example, one agreed drink or a tea session with explanation and brewing. We check the route and timing first rather than fitting every option into one day.",
    "inquiry": "I would like to ask about the Zhangjiajie 4-night / 5-day Select plan. Please use my dates, party size and flights to confirm the daily itinerary, hotel and transport for each leg, three upgraded meal menus, show ticket category, full massage duration and included local experience, then provide a whole-group quote."
  }
};

const normalizeLang = value => {
  const language = typeof value === 'string' ? value.toLowerCase().split(/[-_]/)[0] : '';
  return ['ko', 'zh', 'en'].includes(language) ? language : 'ko';
};
const normalizeNights = value => {
  const number = typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN;
  return DURATION_IDS.includes(number) ? number : 4;
};
const normalizeTier = value => TIER_IDS.includes(value) ? value : 'select';
const clone = value => JSON.parse(JSON.stringify(value));
const fill = (value, nights) => value.replaceAll('{nights}', String(nights)).replaceAll('{meals}', String(nights - 1));

/** Fresh localized labels; callers may safely adapt their local copy. Korean is default. */
export function copyFor(lang = 'ko') {
  return clone(COPY[normalizeLang(lang)]);
}

// Public retail estimates in KRW per full-fare traveller by party size.
const upgradeRates = {
  select: {
    3: {2: 1010000, 3: 970000, 4: 840000, 5: 850000, 6: 810000, 8: 790000, 10: 760000},
    4: {2: 1260000, 3: 1160000, 4: 960000, 5: 990000, 6: 940000, 8: 910000, 10: 890000},
    5: {2: 1560000, 3: 1410000, 4: 1140000, 5: 1180000, 6: 1110000, 8: 1080000, 10: 1050000},
  },
  premium: {
    3: {2: 1150000, 3: 1120000, 4: 970000, 5: 970000, 6: 940000, 8: 900000, 10: 880000},
    4: {2: 1450000, 3: 1320000, 4: 1120000, 5: 1140000, 6: 1090000, 8: 1060000, 10: 1030000},
    5: {2: 1810000, 3: 1620000, 4: 1340000, 5: 1360000, 6: 1300000, 8: 1260000, 10: 1220000},
  },
};

function upgradeTariff(nights, tier) {
  return partyTariff(upgradeRates[tier][nights]);
}

export const hotelPolicy = {
  "ko": "여행 요금에는 호텔 숙박이 포함돼요. 원하는 호텔이 있으면 이름을 알려 주세요. 객실을 확인한 뒤 전체 여행 요금을 안내해 드려요. 호텔만 따로 예약하거나 요금을 안내해 드리지는 않아요.",
  "zh": "团费已含酒店住宿。有想住的酒店，请告诉我们酒店名称。我们会确认房态，再报包含该酒店的整团总价。酒店不单订，也不单独报价。",
  "en": "Hotel accommodation is included. If you have a hotel in mind, tell us its name. We’ll check availability and quote the full package for your group. We don’t offer hotel-only bookings or rates."
};

function displayRate(lang, tier, krw) {
  const short = lang === 'ko' ? `${krw / 10000}만 원` : lang === 'zh' ? `${krw / 10000}万韩元` : `KRW ${krw.toLocaleString('en-US')}`;
  const basis = {
    ko: '성인 4명 · 2인실 2개 · 일반 시즌 · 1인 요금 · 항공권 별도',
    zh: '4位成人 · 2间双人房 · 常规日期 · 每人价格 · 机票另购',
    en: 'Per person for 4 adults sharing 2 rooms, regular dates. Flights extra.',
  }[lang];
  const hotel = tier === 'classic' ? '' : {
    ko: '클래식과 같은 호텔의 기본 객실 기준입니다. 9~10명은 차량 좌석과 짐 공간을 예약 전에 확인합니다.',
    zh: '与 Classic 同酒店、基础房型。9–10人团预订前确认车型、座位与行李空间。',
    en: 'Standard rooms at the Classic hotel. For 9–10 guests we confirm vehicle and luggage capacity before booking.',
  }[lang];
  const view = tier === 'premium' ? {
    ko: '전망 객실을 원하시면 해당 객실을 포함한 여행 총액을 안내합니다.',
    zh: '如需全程景观房，可咨询包含该房型的整团总价。',
    en: 'Ask for a full package quote with view rooms throughout.',
  }[lang] : '';
  return {short, basis, fiveGuestNote: fiveGuestNote(lang), note: [hotel, view].filter(Boolean).join(' ')};
}

/**
 * Return one of the nine configurations. Invalid input normalizes to ko / 4 / select.
 * mealUpgrades is 0, 2/3/4, or 'all'; massage always keeps separate appointment counts.
 * No dates or flight-fit verdict are inferred. Only 4-night Select has the detailed source menu.
 */
const dayDescriptions = {
  forest: {ko:'원가계와 천자산 전망대에 서면 발아래로 골짜기가 깊게 펼쳐져요.', zh:'从袁家界、天子山的观景台往下看，脚下是石峰之间的深谷。', en:'Look down from Yuanjiajie and Tianzi Mountain into the deep valleys between the pillars.'},
  tianmen: {ko:'천문동 아래에서 올려다보는 바위벽이 특히 커 보여요. 시내 구경은 산에 오르는 시간에 맞춰요.', zh:'从天门洞脚下望上去，才看得出两侧崖壁有多高。市区也会逛，先后顺序随入山时段安排。', en:'Stand at the foot of Tianmen Cave and look up at the cliff walls. Explore town before or after the mountain, depending on your entry time.'},
  stream: {ko:'황석채에서 봉우리를 본 뒤 금편계로 내려와 물가를 따라 걸어요.', zh:'在黄石寨看过峰林，再下到金鞭溪，沿着水边走一段。', en:'After the peaks of Huangshizhai, come down to walk beside Golden Whip Stream.'},
  mountain: {ko:'황석채에서는 전망대를 따라 걸어요. 오후엔 여유를 두고 쉬어갑니다.', zh:'沿黄石寨的观景步道看山，下午把脚步放慢一些。', en:'Follow the lookout trail at Huangshizhai, with an easy afternoon afterwards.'},
  lake: {ko:'황석채에서 내려와 보봉호에서는 배에 앉아 양쪽 산을 바라봐요.', zh:'从黄石寨下来，换乘宝峰湖的游船，坐着看两岸的山。', en:'Come down from Huangshizhai for a boat ride between the mountains at Baofeng Lake.'},
};
// Each introduction follows that duration's itinerary and the tier's booked inclusions.
const planIntros = {
  3: {
    classic: ['사흘 밤 머물며 천문동을 올려다보고, 원가계에서는 발아래 솟은 봉우리를 봐요.', '住三晚，去天门洞下仰头看山，再到袁家界俯看一根根石峰。', 'Look up through Tianmen Cave and down between the pillars at Yuanjiajie, all in a three-night stay.'],
    select: ['천문산과 원가계를 보고 두 끼는 조금 더 특별하게 먹어요. 많이 걸은 날을 위해 90분 마사지도 한 번 넣었어요.', '看天门山和袁家界，两顿正餐换点好菜。走了一天山路，也留了一次90分钟按摩。', 'See Tianmen and Yuanjiajie, sit down to two upgraded meals, and give tired legs a break with a 90-minute massage.'],
    premium: ['천문산과 원가계를 걷고, 저녁 공연은 가장 높은 등급의 티켓으로 봅니다. 포함된 식사는 모두 업그레이드해요.', '白天走天门山和袁家界，晚上看一场湘西演出，用这场演出的最高票档。行程里包含的正餐也都升级。', 'Explore Tianmen and Yuanjiajie, then see a local show on its highest ticket tier. Every included main meal is upgraded.'],
  },
  4: {
    classic: ['황석채에서 본 산을 금편계에서는 올려다보고, 보봉호에서는 배에 앉아 바라봐요.', '在黄石寨看山顶，到金鞭溪看山脚。走完步道，还能坐上宝峰湖的船，歇歇脚再看山。', 'See the peaks from Huangshizhai, walk beneath them at Golden Whip Stream, then rest your feet on the boat across Baofeng Lake.'],
    select: ['금편계에서는 물소리를 들으며 천천히 걸어요. 저녁 세 끼는 일행 입맛을 살펴 준비하고, 하루는 매력상서 공연을 보러 갑니다.', '金鞭溪这段可以慢慢走，听听水声。三顿晚餐按大家的口味安排，其中一晚去看《魅力湘西》。', 'Take your time along Golden Whip Stream. Three dinners are planned around the group’s tastes, with an evening out for Charming Xiangxi.'],
    premium: ['황석채와 금편계를 걸은 뒤엔 저녁 식탁에 둘러앉아요. 포함된 식사는 모두 업그레이드하고 80분 마사지도 두 번 받습니다.', '走过黄石寨和金鞭溪，晚上围桌好好吃饭。已含正餐全部升级，四晚里还有两次80分钟按摩。', 'After walking Huangshizhai and Golden Whip Stream, sit down to dinner together. Every included main meal is upgraded, with two 80-minute massages during the trip.'],
  },
  5: {
    classic: ['황석채에서 내려와 보봉호 유람선을 탑니다. 부용진에 가는 날은 폭포에 불이 켜지는 모습을 보고 장가계 숙소로 돌아와요.', '黄石寨下山后，坐船游宝峰湖。另一天去芙蓉镇，看过瀑布亮灯，再回张家界住。', 'Take a boat across Baofeng Lake after visiting Huangshizhai. On another day, watch the waterfall light up in Furong before returning to Zhangjiajie.'],
    select: ['황석채를 본 날은 오후를 여유롭게 보내요. 부용진에서는 불 밝힌 폭포를 보고 돌아오고, 여행 중 네 끼는 업그레이드해요.', '看过黄石寨，下午留得宽松些。另一天去芙蓉镇看瀑布夜色，五晚里有四顿正餐升级。', 'Enjoy an easy afternoon after Huangshizhai and a separate evening by the falls in Furong. Four included meals get an upgrade.'],
    premium: ['부용진 불빛을 보고 장가계로 돌아오는 밤은 쉬어 가요. 다른 날에 80분 마사지를 두 번 나누어 받고, 공연은 가장 높은 티켓 등급으로 봅니다.', '芙蓉镇看灯的那天，回张家界就休息。两次80分钟按摩留给其他日子，演出选所看场次的最高票档。', 'Head back to your hotel after the lights come on in Furong. Two 80-minute massages fit on other days, and the show comes with its highest ticket tier.'],
  },
};
import {tripScope} from './trip-scope.mjs';
export function getPlan(lang = 'ko', nights = 4, tier = 'select') {
  lang = normalizeLang(lang);
  nights = normalizeNights(nights);
  tier = normalizeTier(tier);
  const c = COPY[lang];
  const d = DETAILS[lang];
  const s = nights === 4 && tier === 'select' ? SELECT4[lang] : null;
  const pack = tier === 'classic' ? classicPackage(lang, nights) : null;
  const price = pack?.perPerson ?? upgradeTariff(nights, tier);
  const display = displayRate(lang, tier, price[4]);
  const duration = c.durations.find(item => item.id === nights);
  const level = c.tiers.find(item => item.id === tier);
  const title = lang === 'ko' ? `장가계 ${duration.label} ${level.label}`
    : lang === 'zh' ? `张家界${duration.label} · ${level.label}`
      : `Zhangjiajie ${duration.label} · ${level.label}`;
  const upgrades = ROWS[lang][tier].map(([heading, body], index) => ({
    key: keys[index], label: c[keys[index]], title: fill(heading, nights), description: fill(body, nights),
  }));
  const middleDays = nights === 3 ? ['tianmen','forest'] : ['forest',nights === 4 ? 'stream' : tier === 'classic' ? 'lake' : 'mountain','tianmen'];
  const itinerary = s ? clone(s.itinerary) : ROUTES[lang][nights].map((title, index, list) => ({
    day: index + 1, title,
    description: index === 0 ? d.firstDay : index === list.length - 1 ? d.lastDay
      : nights === 5 && index === 4 ? d.furong : dayDescriptions[middleDays[index - 1]][lang],
  }));
  if (pack && nights >= 4) {
    const thirdDay = itinerary[2];
    if (nights === 5) thirdDay.title = {ko: '황석채', zh: '黄石寨', en: 'Huangshizhai'}[lang];
    thirdDay.title += ' · ' + pack.lakeDay;
  }
  const conditions = [hotelPolicy[lang], ...d.common, ...(d[tier] || [])];
  if (nights === 3 && tier === 'premium') conditions.push(d.shortPremium);
  if (nights === 5) conditions.push(d.furong);
  const summary = planIntros[nights][tier][{ko:0,zh:1,en:2}[lang]];
  const request = lang === 'ko'
    ? `${title} 구성을 문의합니다. 여행 날짜, 인원과 항공편에 맞춰 날짜별 일정, 숙소와 구간별 이동 방법, 식사 구성, 공연 티켓과 마사지 전체 시간을 확인한 뒤 전체 견적을 안내해 주세요.`
    : lang === 'zh'
      ? `我想了解${title}方案。请结合日期、人数和航班，确认每日行程、实际酒店和各段交通方式、正餐配置、演出票档与按摩完整时长，再提供整团报价。`
      : `I would like to ask about the ${title} plan. Please confirm the daily itinerary, hotel and transport for each leg, meal arrangements, show ticket and full massage duration for my dates, party size and flights, then provide a whole-group quote.`;
  const inquiryText = `${s ? s.inquiry : request}\n\n${upgrades.map(item => `${item.label}: ${item.title} — ${item.description}`).join('\n')}`;
  const shared = d.shared.map(item => fill(item, nights));
  if (pack) shared[shared.length - 1] = pack.inclusions[2];
  const classicRequest = pack ? [pack.heading, ...pack.rateLines, pack.basis, pack.senior, ...pack.inclusions, pack.change].join('\n') : '';
  return {
    lang, nights, days: nights + 1, tier, id: `${nights}n${nights + 1}d-${tier}`,
    title, durationLabel: duration.label, durationSummary: duration.summary, tierLabel: level.label,
    summary, intro: s ? s.intro : c.intro, partyLabel: pack?.party ?? c.party, status: 'quote-required', statusLabel: c.status,
    shared, upgrades, itinerary, scope: tripScope(lang,nights,tier,pack,shared,upgrades),
    mealUpgrades: tier === 'classic' ? 0 : tier === 'select' ? nights - 1 : 'all',
    meals: s ? clone(s.meals) : [], mealIntro: s ? s.mealIntro : '', mealSchedule: s ? s.mealSchedule : d.mealSchedule,
    guideDescription: d.guide, localLife: s ? s.localLife : d.localLife,
    localLifeExample: s ? s.localLifeExample : '',
    conditions, quoteChecklist: [...d.quote], excluded: [...d.excluded], inquiryText: inquiryText + '\n\n' + (classicRequest || [display.short, display.basis, display.note].join(' · ')),
    flightBasis: c.routeNote, hotelNights: nights, showCount: 1,
    massage: { count: tier === 'premium' ? 2 : 1, minutesEach: tier === 'select' ? 90 : 80, oilBackCare: tier === 'select', oilWithinMinutes: null },
    heroCaption: d.heroCaption, vehicleCaption: d.vehicleCaption,
    display, price, furongOption: furongOption(lang,nights), classic: pack, priceLabel: pack?.priceLabel ?? display.short, source: 'owner-documents-20261210',
  };
}
