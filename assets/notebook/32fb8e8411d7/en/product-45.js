(() => {
  // The forest-trail itinerary is quote-only. Its archived rates are not a fallback,
  // even if the visitor has a party size saved from a previous visit.
  const product = {
    "id": "experience45",
    included: [
      ["Hotel and meals", "4 nights in a downtown hotel with 4 breakfasts, 4 lunches and 4 dinners: 12 meals in total. Meals on arrival day are excluded."],
      ["Guide and transport costs", "A Korean-speaking guide for your group only, transport costs for the listed itinerary, return Zhangjiajie airport transfers, parking and road fees. Basic itinerary guide and driver costs are included."],
      ["Park and transport on days 2–3", "Forest park admission and shuttles, round-trip Ten-Mile Gallery train, Bailong Elevator up, Tianzi cable car down and Huangshizhai round-trip cable car. The Golden Whip Stream walk is within the park ticket."],
      ["Tianmen and rest on day 4", "Tianmen admission, transport and escalators on the booked route, shoe covers when using the glass walkway, one coffee per person and one 80-minute foot-and-body massage."],
      ["Cave and canyon on day 5", "Huanglong Cave admission and internal boat ride. Grand Canyon admission, glass bridge and a pass for 5 of 7 activities. You don’t have to do all five; choices depend on fitness and operations."],
    ],
    excluded: [
      ["Costs you arrange separately", "Return flights and long-distance travel to Zhangjiajie, any required visa costs and travel insurance."],
      ["Personal choices and spending", "Arrival-day meals, shopping, snacks, alcohol, extra drinks, laundry and other personal spending. Orders beyond the one included coffee are extra."],
      ["Extra requests are quoted first", "Hotel or room upgrades, extra rooms, nights, vehicles, meals or massages, places outside the basic itinerary and extended services. Only agreed items go ahead."],
      ["Experiences outside this route", "Shows, Furong, Fenghuang, bungee jumping, via ferrata and rock climbing are not included."],
    ],
    daily: [
      "Airport pickup, Korean-speaking meeting service and 1 hotel night. Arrival-day meals are extra.",
      "Forest park, shuttles, round-trip Ten-Mile Gallery train, Bailong up and Tianzi down. Breakfast, lunch, dinner and 1 hotel night.",
      "Huangshizhai and Golden Whip Stream under the same park ticket. Huangshizhai round-trip cable car, breakfast, lunch, dinner and 1 hotel night.",
      "Tianmen admission, transport, escalators and glass-walkway shoe covers, 1 coffee and an 80-minute massage. Breakfast, lunch, dinner and 1 hotel night.",
      "Huanglong Cave and boat ride; Grand Canyon, glass bridge and 5-of-7 activity pass; breakfast, lunch, dinner and airport drop-off.",
    ],
  };
  const includedLabel = "What the service covers.";
  function scopeHTML(){return `<div class="scope45"><h3>${includedLabel}</h3><dl>${product.included.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><h3>Arrange or choose separately</h3><dl>${product.excluded.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="scope-end">Before booking, review the itinerary, hotel, total and cancellation terms together in one document. Any paid extra request or on-site change is explained before proceeding.</p></div>`;}
  const heading = "A tailored quote for your private group";
  const explanation = "We’ll suggest a trip around your dates and group size.";
  const inlineLabel = "Zhangjiajie · 4 nights, 5 days";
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
    return "No valid price has been confirmed for the current conditions. Please quote a total for the actual itinerary and requirements.";
  }
  function mount(){
    document.querySelectorAll('[data-price45-panel]').forEach(el=>el.innerHTML=priceHTML());
    document.querySelectorAll('[data-price45-scope]').forEach(el=>el.innerHTML=scopeHTML());
    document.querySelectorAll('[data-price-glance]').forEach(el=>el.outerHTML=glanceHTML());
    document.querySelectorAll('[data-price45-inline]').forEach(el=>el.textContent=inlineLabel);
  }
  window.Product45={...product,inlineLabel,scopeHTML,priceHTML,glanceHTML,quoteFor,inquiryHTML,inquiryLines,mount};
})();
