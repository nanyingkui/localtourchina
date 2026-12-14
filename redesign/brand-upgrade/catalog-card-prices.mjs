import {loadCatalog} from '/assets/runtime-api.mjs';
import {referenceQuote,formatReferenceQuote,latestExchangeRates,pick} from '/catalog-config.mjs';

async function showExamples(){
  const lang=document.documentElement.lang.split('-')[0];
  const w=(ko,zh,en)=>pick(lang,ko,zh,en);
  const [records,fx]=await Promise.all([loadCatalog(),latestExchangeRates()]);
  const example={date:new Date().toISOString().slice(0,10),party:4,mode:'private',arrival:'late',departure:'night',season:'regular',room:'twin'};
  for(const card of document.querySelectorAll('[data-product-card]')){
    const slot=card.querySelector('[data-catalog-rate]');
    const record=records[card.dataset.productCard];
    if(!slot||!record)continue;
    const policy=record.pricing;
    if(!policy.scenario_rates&&!policy.season_rates&&policy.policy!=='competitor_usd_from')continue;
    const quote=formatReferenceQuote(referenceQuote(record,example),lang,fx);
    if(!quote)continue;
    if(quote.basis==='benchmark-from'){
      slot.textContent=quote.priceLabel;
      continue;
    }
    const basis=policy.scenario_rates
      ? w('일반 시즌 · 4명 · 늦은 도착·심야 귀국 · 2인 1실','常规日期 · 4人 · 晚到深夜返 · 两人一间','Regular dates · 4 guests · late arrival and late return · twin sharing')
      : w('일반 시즌 · 4명 단독','常规日期 · 4人独立成团','Regular dates · 4 private guests');
    slot.textContent=basis+' · '+quote.displayText.split(' · ').slice(0,2).join(' · ');
  }
}
showExamples().catch(()=>{/* Keep the server-rendered conditions when rates are unavailable. */});
