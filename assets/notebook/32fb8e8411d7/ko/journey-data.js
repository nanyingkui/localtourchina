(() => {
  const routes = {
    experience45: {
      id: 'experience45', nights: 4, title: '장가계, 풍경과 숲길', duration: '4박 5일',
      image: 'stream', alt: '금편계의 실제 숲길과 물길', caption: '금편계 · 봉우리 아래, 물소리를 따라 걷는 시간',
      heading: '산 위의 감탄을,<br>숲길의 여유까지.',
      story: '원가계를 내려다본 다음 날에는 황석채에 오르고, 금편계 물가를 걷습니다. 산의 높이와 숲의 가까움을 다른 날에 만나요.',
      reason: '삼림공원에 이틀을 씁니다. 전망만 보고 돌아오기 아쉽고, 숲길에서 멈춰 쉴 시간도 갖고 싶은 일행에게 맞아요.',
      tradeoff: '부용진은 포함하지 않아요. 천문산·황룡동·대협곡에서는 걷는 구간과 계단이 남아 있습니다.',
      scope: '원가계·천자산 / 황석채·금편계 / 천문산 / 황룡동·대협곡',
      condition: '늦은 도착·늦은 귀국편 기준입니다. 이른 귀국편이면 마지막 날 구성을 조정해요.',
      included: '우리 일행 전담 한국어 가이드·호텔 4박·식사 12회·일정 내 입장료 및 이동비·커피 1잔·80분 마사지',
      days: ['공항에서 만나 호텔로. 도착한 밤은 쉬어요.', '십리화랑 열차, 백룡 상행, 원가계, 천자산 하행.', '황석채 왕복 케이블카, 점심과 휴식, 금편계 구간 산책.', '시내 마트와 커피, 천문산. 하산 뒤 식사와 마사지.', '체크아웃, 황룡동·대협곡, 저녁 후 공항으로.'],
      detail: 'zhangjiajie.html', note: '같은 시내 호텔 4박 · 공연 포함 상품과는 구성이 달라요.'
    },
    regular34: {
      id:'regular34', nights:3, title:'장가계, 꼭 보고 싶던 풍경', duration:'3박 4일',
      image:'cliff', alt:'천문산 절벽을 따라 이어진 길', caption:'천문산 · 사진으로 보던 길 위에 서는 시간',
      heading:'짧은 휴가에,<br>오래 남을 장면.',
      story:'도착한 밤은 쉬고, 다음 날에는 천문산 절벽 옆 길을, 그다음 날에는 원가계의 봉우리를 만납니다. 마지막 날에는 동굴과 협곡을 보고 늦은 비행기로 돌아와요.',
      reason:'관광하는 세 날을 천문산, 삼림공원, 동굴·협곡으로 나눴습니다. 첫날 관광을 서두르지 않고도 대표 풍경을 담는 늦은 도착·늦은 귀국 구성입니다.',
      tradeoff:'황석채·금편계·부용진은 넣지 않았어요. 마지막 날도 걷는 일정이 있으며, 이른 귀국편이면 관광 범위를 다시 정합니다.',
      scope:'천문산 / 삼림공원·매력상서 / 황룡동·대협곡',
      condition:'첫날 늦은 도착·마지막 날 늦은 귀국편 기준입니다. 오전 또는 오후 도착은 천문산 배치를 다시 보고, 이른 귀국은 마지막 날 범위를 조정합니다.',
      included:'시내 호텔 3박·식사 9회·우리 일행 전담 한국어 가이드·입장료 및 이동비·매력상서 1회·마사지 80분',
      days:['공항에서 만나 호텔로. 늦게 도착한 밤은 휴식.', '시내 마트·커피 시간, 천문산. 마사지 시간은 실제 예약에 맞춰 조율.', '십리화랑·천자산 상행·원가계·백룡 하행, 저녁 뒤 매력상서.', '황룡동·대협곡을 둘러보고, 저녁 후 공항으로.'],
      detail:'zhangjiajie-4days.html', note:'커피·간식은 자유 구매·별도 비용. 공연·마사지 시간은 실제 예약에 맞춰 조율해요.'
    },
    regular56: {
      id:'regular56', nights:5, title:'장가계, 산의 낮과 부용진의 밤', duration:'5박 6일',
      image:'furong-evening', imageFile:'/assets/notebook/405f1da552c8/photos/furong-riverside-evening.jpg', alt:'부용진 강변에 불이 켜지기 시작하는 저녁', caption:'부용진 · 낮의 색이 남은 강변에서 시작하는 저녁',
      heading:'산의 낮을 지나,<br>마을의 밤에 머무는 마음.',
      story:'봉우리를 본 다음 날은 황석채를 둘러보고 호텔에서 쉽니다. 천문산을 지나 다섯째 날, 부용진의 낮과 밤을 한 번에 만나요.',
      reason:'황석채 뒤 오후는 호텔 휴식, 부용진 가는 날 오전은 자유시간. 산과 야경 사이에 쉬는 시간을 따로 남긴 여섯 날입니다.',
      tradeoff:'금편계 산책은 없고, 부용진에서 숙박하지 않습니다. 야경 후 장가계로 돌아오며 마지막 날에는 황룡동·대협곡 관광이 있어요.',
      scope:'삼림공원 / 황석채·호텔 휴식 / 천문산 / 부용진 / 황룡동·대협곡',
      condition:'첫날 늦은 도착·마지막 날 늦은 귀국편 기준. 부용진의 계단·돌길과 야경 후 차량 복귀까지 함께 살펴봐요.',
      included:'시내 호텔 5박·식사 15회·우리 일행 전담 한국어 가이드·입장료 및 이동비·부용진 왕복·공연 1회·마사지 80분',
      days:['공항 픽업, 호텔 체크인과 휴식.', '천자산·원가계·백룡·십리화랑. 저녁에는 매력상서.', '황석채 왕복 케이블카와 전망길. 점심 뒤 호텔 휴식.', '시내 마트·커피 시간, 천문산. 저녁과 마사지.', '오전 자유시간. 오후 부용진, 저녁·폭포·야경 뒤 장가계 귀환.', '체크아웃 후 황룡동·대협곡. 저녁 뒤 늦은 귀국편으로.'],
      detail:'zhangjiajie-6days.html', note:'같은 시내 호텔 5박 · 커피·간식은 별도. 4박 5일 산책 코스와는 걷기·휴식 구성이 달라요.'
    }
  };
  const concerns = ['부모님과 가요. 계단·걷는 양이 궁금해요.', '높은 곳이 부담스러워요.', '우리 인원의 현지 여행 총액이 궁금해요.', '호텔·객실을 먼저 보고 싶어요.'];
  const key = 'ltc-zjj-selection-preview-v1';
  const empty = () => ({ route: '', filter: 'all', moments: {}, concerns: [], fields: {} });
  // The price picker has eleven choices. Only an explicit navigation changes
  // drafts. Editing the number inside the current form keeps the whole family.
  const partyChoice=value=>/^(?:[1-9]|10|11)$/.test(value);
  const partyNumber=fields=>Number(window.NotebookFamily.partyInput(fields.party));
  const contextKeys=['ltc-private-tour-preferences-v1','ltc-product-range-context-v1'];
  function chooseParty(s,requested){
    const count=partyNumber(s.fields);
    const previous=Number.isInteger(count)&&count>0?String(Math.min(count,11)):s.draftParty;
    if(partyChoice(previous)&&previous!==requested){
      const drafts=s.partyDrafts||{};
      const restored=drafts[requested];
      const context={};
      // Keep checked requests and any legacy generated note with their own form.
      for(const k of contextKeys){
        context[k]=sessionStorage.getItem(k);
        if(restored?.context?.[k])sessionStorage.setItem(k,restored.context[k]);
        else sessionStorage.removeItem(k);
      }
      drafts[previous]={fields:s.fields,concerns:s.concerns,context};
      s.fields=restored?.fields||{};
      s.concerns=restored?.concerns||[];
      delete drafts[requested];
      s.partyDrafts=drafts;
    }
    s.draftParty=requested;
    // 11 means "11 or more". Only an actual typed count can complete it.
    const exact=partyNumber(s.fields);
    s.fields.party=requested==='11'?(Number.isInteger(exact)&&exact>=11?String(exact):''):requested;
  }
  function read(requestedParty) {
    try {
      const s={...empty(), ...JSON.parse(sessionStorage.getItem(key) || '{}')};
      if(partyChoice(requestedParty))chooseParty(s,requestedParty);
      s.concerns=(s.concerns||[]).map(window.Notebook.translate);
      for(const k of Object.keys(s.moments||{}))s.moments[k]=s.moments[k].map(window.Notebook.translate);
      if(s.fields?.pace)s.fields.pace=window.Notebook.translate(s.fields.pace);
      return s;
    } catch { return empty(); }
  }
  function save(state) { try { sessionStorage.setItem(key, JSON.stringify(state)); } catch {} }
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const answers = (id) => [
    id === 'experience45' ? '황석채는 왕복 케이블카로 연결하지만 전망대·금편계·동굴에서는 걸어요. 평소 걸을 수 있는 정도를 알려주시면 구간과 쉬는 지점을 함께 맞춥니다.' : id === 'regular56' ? '국가삼림공원·천문산뿐 아니라 부용진에도 계단과 돌길이 있어요. 일수가 길다고 걷는 양이 적은 코스는 아닙니다. 일행의 걸음부터 확인해요.' : '나이보다 평소 걷는 양과 계단 부담을 먼저 살펴요. 천문산과 삼림공원에는 도보가 남아 있어, 필요한 조정을 상담에서 확인합니다.',
    '천문산 절벽길과 대협곡 유리다리의 부담을 먼저 알려주세요. 티켓을 예약하기 전에 가능한 동선과 제외·대체 여부를 확인해요.',
    '선택한 코스의 기본요금과 총액을 확인해 주세요. 실제 날짜·항공편·나이·호텔과 객실의 적용 조건은 예약 전에 확인해요. 기본 일정의 가이드·기사 비용은 포함됩니다.',
    '호텔 브랜드만 적는 대신 실제 지점명·객실·침대 구성을 견적에서 안내해요. 원하는 객실이나 이미 예약한 숙소가 있다면 알려주세요.'
  ];
  window.Journey = {routes, concerns, answers, read, save, escape};
})();
