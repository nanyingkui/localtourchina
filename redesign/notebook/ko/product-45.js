(() => {
  // The forest-trail itinerary is quote-only. Its archived rates are not a fallback,
  // even if the visitor has a party size saved from a previous visit.
  const product = {
    "id": "experience45",
    included: [
      ["호텔과 식사", "시내 호텔 4박·조식 4회. 중식 4회·석식 4회, 총 12회 식사. 도착일 식사는 제외됩니다."],
      ["가이드와 교통비", "우리 일행만을 위한 한국어 안내와 일정 내 이동비, 장가계 공항 왕복 이동, 주차·도로비. 기본 일정의 가이드·기사 비용을 포함합니다."],
      ["2·3일차 공원과 교통", "삼림공원 입장·셔틀, 십리화랑 열차 왕복, 백룡엘리베이터 상행, 천자산 케이블카 하행, 황석채 케이블카 왕복. 금편계는 공원 입장권 안의 산책 구간입니다."],
      ["4일차 천문산과 휴식", "천문산 입장·예약 노선의 교통과 에스컬레이터, 유리잔도 이용 시 덧신, 커피 1인 1잔, 발·전신 마사지 80분 1회."],
      ["5일차 동굴과 협곡", "황룡동 입장·동굴 내 유람선. 대협곡 입장·유리다리·7종 중 5종 이용권. 다섯 가지를 모두 해야 하는 일정은 아니며 실제 이용 항목은 체력과 운영 상황에 맞춥니다."],
    ],
    excluded: [
      ["직접 준비하는 비용", "왕복 항공권과 장가계까지의 장거리 교통, 필요한 비자 비용, 여행자보험."],
      ["개인 선택에 따른 비용", "도착일 식사, 쇼핑·간식·주류·추가 음료, 세탁 등 개인 경비. 포함된 커피 1잔 외 추가 주문은 별도입니다."],
      ["추가 요청은 먼저 견적", "호텔·객실 업그레이드, 추가 객실·숙박·차량·식사, 추가 마사지, 기본 일정 밖의 방문지와 서비스 연장. 동의한 항목만 진행합니다."],
      ["이번 코스에 없는 체험", "공연·부용진·봉황고성, 번지점프·비아페라타·암벽등반은 포함하지 않습니다."],
    ],
    daily: [
      "공항 픽업·한국어 미팅·호텔 1박. 도착일 식사는 별도.",
      "삼림공원·셔틀·십리화랑 왕복 열차·백룡 상행·천자산 하행. 조식·중식·석식, 호텔 1박.",
      "같은 공원 입장권으로 황석채·금편계. 황석채 왕복 케이블카, 조식·중식·석식, 호텔 1박.",
      "천문산 입장·교통·에스컬레이터·유리잔도 덧신, 커피 1잔·마사지 80분. 조식·중식·석식, 호텔 1박.",
      "황룡동·동굴 유람선, 대협곡·유리다리·7종 중 5종 이용권, 조식·중식·석식, 공항 샌딩.",
    ],
  };
  const includedLabel = '여기까지 포함해요.';
  function scopeHTML(){return `<div class="scope45"><h3>${includedLabel}</h3><dl>${product.included.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><h3>따로 준비하거나 선택해요</h3><dl>${product.excluded.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="scope-end">예약 전 일정·호텔·총액·취소 조건을 한 문서에서 확인합니다. 추가 요청이나 현장 변경에 비용이 생기면 진행 전에 알려드려요.</p></div>`;}
  const heading = '우리 일행만의 맞춤 견적';
  const explanation = '날짜와 인원에 맞춰 여행을 제안해 드려요.';
  const inlineLabel = '장가계 4박 5일';
  // Numeric price panels are annotated with a currency date. A quote request has no rate.
  function quoteNote(extra=''){
    return `<aside class="price-note"${extra}><div><b>${heading}</b><p>${explanation}</p></div></aside>`;
  }
  function priceHTML(){return quoteNote();}
  function glanceHTML(){return quoteNote(' data-product-glance="experience45"');}
  function quoteFor(){
    return {status:'custom',reason:explanation};
  }
  function inquiryHTML(){return quoteNote();}
  function inquiryLines(){
    return '현재 조건의 유효한 금액은 아직 확인 전입니다. 실제 일정과 조건으로 총액을 안내해 주세요.';
  }
  function mount(){
    document.querySelectorAll('[data-price45-panel]').forEach(el=>el.innerHTML=priceHTML());
    document.querySelectorAll('[data-price45-scope]').forEach(el=>el.innerHTML=scopeHTML());
    document.querySelectorAll('[data-price-glance]').forEach(el=>el.outerHTML=glanceHTML());
    document.querySelectorAll('[data-price45-inline]').forEach(el=>el.textContent=inlineLabel);
  }
  window.Product45={...product,inlineLabel,scopeHTML,priceHTML,glanceHTML,quoteFor,inquiryHTML,inquiryLines,mount};
})();
