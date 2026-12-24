(() => {
  // The forest-trail itinerary is quote-only. Its archived rates are not a fallback,
  // even if the visitor has a party size saved from a previous visit.
  const product = {
    "id": "experience45",
    included: [
      ["酒店与餐饮", "市区酒店4晚、早餐4次、午餐4次、晚餐4次，共12餐。不含抵达当天的餐食。"],
      ["导游与交通费", "含本团专属韩语讲解、行程内交通费、张家界机场往返、停车费及道路通行费。包含基础行程的导游、司机费用。"],
      ["第2、3天公园与交通", "森林公园门票、环保车、十里画廊往返小火车、百龙天梯上行、天子山索道下行、黄石寨往返索道。金鞭溪为公园门票内的步行路段。"],
      ["第4天天门山与休息", "天门山门票、预约线路交通及扶梯、使用玻璃栈道时的鞋套、每人1杯咖啡、1次80分钟足部及全身按摩。"],
      ["第5天溶洞与峡谷", "黄龙洞门票及洞内游船，大峡谷门票、玻璃桥、7项选5项体验票。无需完成全部五项，实际项目按体力与运营情况安排。"],
    ],
    excluded: [
      ["自行准备的费用", "往返机票及前往张家界的长途交通、所需签证费用、旅行保险。"],
      ["个人选择产生的费用", "抵达当天餐食、购物、零食、酒类、额外饮品、洗衣等个人消费。除包含的1杯咖啡外，其他加点另计。"],
      ["额外需求，先报价", "酒店或客房升级、增加房间、住宿、车辆、餐食、按摩，以及基础行程外的景点和服务延长。仅安排经你同意的项目。"],
      ["本行程不含的体验", "不含演出、芙蓉镇、凤凰古城、蹦极、飞拉达及攀岩。"],
    ],
    daily: [
      "机场接机、韩语会合协助、酒店1晚。抵达当天餐食另计。",
      "森林公园、环保车、十里画廊往返小火车、百龙天梯上行、天子山索道下行。早、午、晚餐及酒店1晚。",
      "使用同一张公园门票游览黄石寨、金鞭溪。含黄石寨往返索道、早午晚餐、酒店1晚。",
      "天门山门票、交通、扶梯、玻璃栈道鞋套，1杯咖啡、80分钟按摩。早、午、晚餐及酒店1晚。",
      "黄龙洞及洞内游船，大峡谷、玻璃桥、7项选5项体验票，早午晚餐及机场送机。",
    ],
  };
  const includedLabel = "这些已包含。";
  function scopeHTML(){return `<div class="scope45"><h3>${includedLabel}</h3><dl>${product.included.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><h3>需要另行准备或选择</h3><dl>${product.excluded.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="scope-end">预订前，在同一份文件中确认行程、酒店、总价及取消条件。额外要求或现场变更如产生费用，会在安排前说明。</p></div>`;}
  const heading = "只为我们同行人准备的定制报价";
  const explanation = "按日期与人数，推荐适合的旅行。";
  const inlineLabel = "张家界四晚五天";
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
    return "当前条件的有效费用尚待确认，请按实际行程与要求说明总价。";
  }
  function mount(){
    document.querySelectorAll('[data-price45-panel]').forEach(el=>el.innerHTML=priceHTML());
    document.querySelectorAll('[data-price45-scope]').forEach(el=>el.innerHTML=scopeHTML());
    document.querySelectorAll('[data-price-glance]').forEach(el=>el.outerHTML=glanceHTML());
    document.querySelectorAll('[data-price45-inline]').forEach(el=>el.textContent=inlineLabel);
  }
  window.Product45={...product,inlineLabel,scopeHTML,priceHTML,glanceHTML,quoteFor,inquiryHTML,inquiryLines,mount};
})();
