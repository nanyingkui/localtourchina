(() => {
  const picker = document.querySelector('[data-party-size]');
  const rates = document.querySelector('[data-party-rates]');
  if (!picker || !rates) return;
  const table = JSON.parse(rates.textContent);
  const lang = document.documentElement.lang.split('-')[0];
  const local = (ko, zh, en) => ({ko, zh, en})[lang];
  const home = document.querySelector('[data-home-planner]');
  const range = document.querySelector('[data-product-range]');
  const homePlans = home ? JSON.parse(home.querySelector('[data-home-planner-data]').textContent).plans : null;
  const fares = document.querySelector('[data-fare-picker]');
  const scopes=fares && JSON.parse(fares.querySelector('[data-fare-scopes]').textContent);
  const initial = new URLSearchParams(location.search).get('partySize');
  const valid = value => /^(?:[1-9]|10|11)$/.test(value);
  const format = n => local((n/10000)+'만 원', (n/10000)+'万韩元', 'KRW '+n.toLocaleString('en-US'));
  function update() {
    const n = Number(picker.value);
    const nights = home?.dataset.selectedNights || range?.querySelector('[data-plan-duration][aria-pressed=true]')?.dataset.planDuration || 4;
    const selected = home?.dataset.selectedTier || range?.querySelector('[data-plan-tier][aria-pressed=true]')?.dataset.planTier || 'select';
    const who = n === 11 ? local('11명 이상','11人及以上','11+ guests') : local(n+'명',n+'人',n+(n===1?' guest':' guests'));
    const rooms = n===4 ? local('2인실 2개','2间双人房','2 twin/double rooms')
      : n===5 ? local('세 번째 객실·좌석 확인','需确认第3间房和座位','Third room and seating to confirm')
      : local('2인 1실 기준','按双人入住','Twin sharing');
    const fiveGuestNote=local('4명은 2인실 2개 기준이에요. 5명은 세 번째 객실과 차량 좌석을 추가로 확인해 일행 전체 일정에 맞춰 견적을 드려요.','4人按两间双人房计算。5人需另核第3间房和车辆座位，再结合整团行程确认报价。','Four guests share two twin or double rooms. For five, we check a third room and vehicle seating before confirming the quote for the whole itinerary.');
    document.querySelectorAll('[data-five-guest-note]').forEach(el=>el.hidden=n!==5);
    const basis = who+' · '+rooms+' · '+local('일반 시즌 · 1인 요금','常规日期 · 每人价格','Regular dates · per person');
    const enquire = n===1 ? local('1인 단독 견적 문의','单人独立成团询价','Request a solo quote') : local('인원별 견적 문의','按人数询价','Request a group quote');
    function quote(tier, duration=nights) {
      const unit = table[duration][tier][n];
      if (!unit) return {short: enquire, total: who+' · '+enquire};
      return {short: format(unit), total: who+' · '+local('일행 합계 ','整团合计 ','Group total ')+format(unit*n)};
    }
    for(const label of document.querySelectorAll('[data-duration-rate]')){
      const duration=label.dataset.durationRate;
      const price=quote(selected,duration);
      const tierName={classic:local('클래식','经典','Classic'),select:local('셀렉트','精选','Select'),premium:local('프리미엄','尊享','Premium')}[selected];
      const amount=price.short===enquire ? enquire : local('1인 ','每人 ','Per person ')+price.short;
      label.textContent=[tierName,who,amount].join(' · ');
      for(const link of label.closest('article').querySelectorAll('a')){
        const url=new URL(link.href,location.href);
        url.searchParams.set('tier',selected);
        url.searchParams.set('partySize',n);
        link.href=url.pathname+url.search+url.hash;
      }
    }
    for (const el of document.querySelectorAll('[data-tier-price],[data-party-tier]')) {
      el.textContent = quote(el.dataset.tierPrice || el.dataset.partyTier).short;
    }
    for(const link of document.querySelectorAll('[data-hotel-inquiry]')){
      const url = new URL(link.href,location.href);
      url.searchParams.set('planNights',nights);
      url.searchParams.set('planTier',selected);
      url.searchParams.set('partySize',n);
      link.href=url.pathname+url.search;
    }
    function routeQuote(price, base, fee) {
      const unit = base ? base + fee : null;
      price.textContent = unit
        ? who+' · '+local('1인 ','每人 ','Per person ')+format(unit)+' · '+local('합계 ','整团 ','Group ')+format(unit*n)
        : who+' · '+enquire;
    }
    for (const box of document.querySelectorAll('[data-furong-fee]')) {
      const included = Number(nights) === 5;
      const summary = box.querySelector('[data-furong-option] summary');
      const link = box.querySelector('[data-furong-inquiry]');
      summary.textContent = included ? summary.dataset.included : summary.dataset.added;
      link.hidden = included;
      if (!included) {
        const url = new URL(link.href,location.href);
        url.searchParams.set('planNights',nights);
        url.searchParams.set('planTier',selected);
        url.searchParams.set('partySize',n);
        link.href = url.pathname+url.search;
        routeQuote(link.querySelector('[data-furong-total]'),table[nights][selected][n],Number(box.dataset.furongFee));
      }
    }
    for(const link of document.querySelectorAll('[data-classic-route]')){
      const url = new URL(link.href,location.href);
      url.searchParams.set('partySize',n);
      link.href=url.pathname+url.search+url.hash;
      const price = link.querySelector('[data-classic-route-price]');
      const fee = url.searchParams.get('route')==='furong' ? Number(link.closest('[data-furong-fee]').dataset.furongFee) : 0;
      routeQuote(price,table[price.dataset.classicRoutePrice].classic[n],fee);
    }
    const selectedQuote = quote(selected);
    if(fares){
      fares.querySelector('[data-duo]').hidden=n!==2;
      fares.querySelectorAll('[data-group-count]').forEach(button=>{
        button.setAttribute('aria-pressed',String(Number(button.dataset.groupCount)===n));
      });
      const custom=!table[nights][selected][n];
      const help=fares.querySelector('.lt-quote-help');
      const heading=fares.querySelector('[data-standard]');
      heading.textContent=custom ? heading.dataset.custom : heading.dataset.standard;
      for(const tier of fares.querySelectorAll('[data-series]'))tier.toggleAttribute('data-active',tier.dataset.series===selected);
      help.hidden=!custom;
      const prompt=custom ? local(who+' 여행은 별도 견적이에요. 일정과 구성을 골라 주세요.',who+'需要单独报价，请选择天数和档次。','For '+who+', choose a trip below to request a personal quote.') : '';
      if(help.textContent!==prompt) help.textContent=prompt;
      fares.querySelector('.lt-fare-guidance').hidden=custom;
      for(const button of fares.querySelectorAll('[data-fare-tier]')){
        const {fareNights, fareTier, fareLabel}=button.dataset;
        const value=table[fareNights][fareTier][n];
        const price=value?format(value):local('문의','询价','Ask');
        button.textContent=value ? (lang==='en' ? price.replace(/^KRW /,'') : price)
          : fares.querySelector('[data-series="'+fareTier+'"]').textContent;
        button.setAttribute('aria-label',fareLabel+' · '+who+' · '+price);
        button.setAttribute('aria-pressed',String(fareNights===String(nights)&&fareTier===selected));
      }
      const choice=fares.querySelector('[data-fare-tier][aria-pressed="true"]');
      const scene=fares.querySelector('.lt-chosen-photo');
      const photo='/assets/landscapes/'+choice.dataset.scene+'-192.webp';
      if(scene.getAttribute('src')!==photo) scene.src=photo;
      const result=fares.querySelector('[data-fare-total]');
      const feature=fares.querySelector('[data-fare-value]');
      const row=table[nights];
      const compare=selected==='select'?'classic':selected==='premium'?'select':null;
      const extra=compare && row[selected][n] && row[compare][n] ? (row[selected][n]-row[compare][n])*n : 0;
      const name=compare && fares.querySelector('[data-series="'+compare+'"]').textContent;
      const count=Number(nights)-1;
      const features={
        classic:local('한국어 가이드 · 일정 내 이동비 · VIP석 공연','韩语导游 · 行程内交通费 · VIP 演出','Korean-speaking guide · Itinerary transport · VIP show'),
        select:local('식사 '+count+'회 업그레이드 · 90분 마사지 1회','升级 '+count+' 餐 · 90 分钟按摩 1 次',count+' upgraded meals · One 90-minute massage'),
        premium:local('포함 식사 모두 업그레이드 · 80분 마사지 2회','所含正餐全部升级 · 80 分钟按摩 2 次','All included main meals upgraded · Two 80-minute massages')
      };
      const difference=extra>0?local(name+'보다 일행 전체 '+format(extra)+' 추가','比'+name+'整团多 '+format(extra),format(extra)+' more than '+name+' for the group'):'';
      const each=extra>0?local('1인 +','每人 +','Per person +')+format(extra/n):'';
      feature.textContent=[difference,each,features[selected]].filter(Boolean).join(' · ');
      const scope=scopes[nights+'-'+selected];
      fares.querySelector('[data-fare-route]').textContent=scope.route;
      const terms=fares.querySelector('[data-fare-terms]');
      terms.replaceChildren(...scope.rows.flatMap(([label,value])=>{
        const dt=document.createElement('dt'),dd=document.createElement('dd');
        dt.textContent=label;dd.textContent=value;return [dt,dd];
      }));
      const check=fares.querySelector('[data-fare-check]');
      check.textContent=n===2
        ? local('2인 예상가예요. 날짜별 객실·차량·입장권을 확인한 후 최종 견적을 드려요.','双人参考价，按日期核实客房、车辆和门票后确认最终报价。','Estimate for two. Final price depends on room, vehicle and ticket availability for your dates.')
        : n===5 ? fiveGuestNote
        : n%2 && !custom ? local('홀수 인원은 객실 배정에 따라 1인실 추가 요금이 생길 수 있어요.','奇数人数需确认分房，单人房可能有补差。','Odd group sizes may need a single-room supplement.') : '';
      check.hidden=!check.textContent;
      const pair=fares.querySelector('[data-pair-link]');
      const url=new URL(pair.href,location.href);
      url.searchParams.set('partySize',n);
      pair.href=url.pathname+url.search+url.hash;
      const summary=choice.dataset.fareLabel+'\n'+selectedQuote.total;
      if(result.textContent!==summary){
        const title=document.createElement('span');
        title.textContent=choice.dataset.fareLabel;
        const totalLine=document.createElement('span');
        totalLine.className='lt-total-line';
        totalLine.textContent=selectedQuote.total;
        result.replaceChildren(title,document.createTextNode('\n'),totalLine);
        fares.querySelector('[data-copy-status]').textContent='';
        fares.querySelector('[data-copy-fallback]').hidden=true;
      }
    }
    document.querySelectorAll('[data-party-basis]').forEach(el => el.textContent=table[nights][selected][n] ? basis : who);
    document.querySelectorAll('[data-party-total]').forEach(el => {
      el.textContent=el.classList.contains('lt-route-total')&&!table[nights][selected][n] ? '' : selectedQuote.total;
    });
    const homeRate = home?.querySelector('[data-home-planner-rate]');
    if (homeRate) {
      const plan = homePlans[nights+'-'+selected];
      const partyNote = home.querySelector('[data-home-planner-party]');
      if (partyNote && plan.partyNote) {
        const note = local('단독 패키지 · 별도 견적','独立成团 · 单独报价','Private package · custom quote');
        partyNote.textContent = table[nights][selected][n] ? plan.partyNote : [note,...plan.partyNote.split(' · ').slice(1)].join(' · ');
      }
      homeRate.textContent = [selectedQuote.total, plan.rateNote].filter(Boolean).join(' · ');
    }
    if(range) range.querySelector('[data-party-basis]').textContent = table[nights][selected][n] ? basis+' · '+selectedQuote.total.split(' · ').slice(1).join(' · ') : selectedQuote.total;
    for (const link of document.querySelectorAll('[data-home-planner-detail],[data-home-planner-inquiry],[data-plan-inquiry],[data-series-search],.series-catalog>a,.pr-text-link,[data-private-service-link],[data-journey-language]')) {
      const url = new URL(link.href, location.href);
      if (!/(index|products|trips|zhangjiajie-select-4n5d|consultation)\.html$/.test(url.pathname) && !/\/$/.test(url.pathname)) continue;
      if(home && link.hasAttribute('data-journey-language')){
        url.searchParams.set('duration', nights);
        url.searchParams.set('tier', selected);
      }
      if(n!==4 || link.matches('[data-plan-inquiry],[data-home-planner-inquiry]') || new URLSearchParams(location.search).has('partySize')) url.searchParams.set('partySize', n);
      else url.searchParams.delete('partySize');
      // A priced group can review the prepared enquiry immediately. Keep
      // open-ended quotes and custom itineraries on the editable form.
      if(link.matches('[data-plan-inquiry],[data-home-planner-inquiry]') &&
         url.pathname.endsWith('/consultation.html') && url.searchParams.get('trip')==='custom' &&
         !url.searchParams.has('route') && !url.searchParams.has('hotel')){
        url.hash=n>=2 && n<=10 ? 'quote-review' : '';
      }
      if(url.href!==link.href) link.href=url.pathname+url.search+url.hash;
    }
  }
  function restore() {
    const value = new URLSearchParams(location.search).get('partySize');
    picker.value = valid(value) ? value : '4';
    if(home?.dataset.homePlannerReady==='true'){
      const q=new URLSearchParams(location.search);
      const duration=q.get('duration'), tier=q.get('tier');
      const stay=['3','4','5'].includes(duration)?duration:'4';
      const level=['classic','select','premium'].includes(tier)?tier:'select';
      if(home.dataset.selectedNights!==stay||home.dataset.selectedTier!==level){
        home.querySelector('[data-home-planner-nights][value="'+stay+'"]').checked=true;
        const radio=home.querySelector('[data-home-planner-tier][value="'+level+'"]');
        radio.checked=true;
        radio.dispatchEvent(new Event('change',{bubbles:true}));
      }
    }
    update();
  }
  if(valid(initial)) picker.value=initial;
  if(fares){
    // Arrow keys move within each set without silently changing a quote.
    fares.addEventListener('keydown',event=>{
      const current=event.target.closest('[data-group-count],[data-fare-tier]');
      if(!current || event.altKey || event.metaKey || event.ctrlKey)return;
      const group=current.hasAttribute('data-group-count');
      const buttons=[...fares.querySelectorAll(group?'[data-group-count]':'[data-fare-tier]')];
      const columns=group ? buttons.filter(b=>b.offsetTop===buttons[0].offsetTop).length : 3;
      const offset={ArrowRight:1,ArrowLeft:-1,ArrowDown:columns,ArrowUp:-columns}[event.key];
      if(!offset)return;
      const target=buttons[buttons.indexOf(current)+offset];
      if(target){event.preventDefault();target.focus();}
    });
    fares.addEventListener('click',event=>{
      const choice=event.target.closest('[data-group-count],[data-fare-tier]');
      if(!choice)return;
      const {groupCount,fareNights,fareTier}=choice.dataset;
      if(groupCount){
        picker.value=groupCount;
        picker.dispatchEvent(new Event('change',{bubbles:true}));
      }else if(home){
        home.querySelector('[data-home-planner-nights][value="'+fareNights+'"]').checked=true;
        const radio=home.querySelector('[data-home-planner-tier][value="'+fareTier+'"]');
        radio.checked=true;
        radio.dispatchEvent(new Event('change',{bubbles:true}));
      }else{
        range.dispatchEvent(new CustomEvent('trip:choose',{detail:{nights:fareNights,tier:fareTier}}));
      }
      update();
      // A choice reveals the next action even on narrow phones without a second tap.
      const next=groupCount ? fares.querySelector(groupCount==='2'?'[data-duo]':'table') : (home||range).querySelector('.wl-planner-actions,.pr-bottom');
      if(next && event.detail===0){
        const focus=groupCount && groupCount!=='2' ? fares.querySelector('[data-fare-tier][aria-pressed="true"]') : next.querySelector('a');
        focus?.focus({preventScroll:true});
      }
      if(next && next.getBoundingClientRect().bottom > window.innerHeight-16){
        next.scrollIntoView({block:'nearest',behavior:'instant'});
      }
    });
    fares.querySelector('[data-copy-plan]').addEventListener('click',async()=>{
      const choice=fares.querySelector('[data-fare-tier][aria-pressed="true"]');
      const status=fares.querySelector('[data-copy-status]');
      const fallback=fares.querySelector('[data-copy-fallback]');
      const total=fares.querySelector('[data-fare-total]').textContent;
      const trip=new URL((lang==='ko'?'/':'/'+lang+'/')+'trips.html',location.origin);
      trip.searchParams.set('duration',choice.dataset.fareNights);
      trip.searchParams.set('tier',choice.dataset.fareTier);
      trip.searchParams.set('partySize',picker.value);
      trip.hash='selected-plan';
      const unit=table[choice.dataset.fareNights][choice.dataset.fareTier][picker.value];
      const perPerson=unit?local('1인 ','每人 ','Per person ')+format(unit):'';
      const message=[local('여행 예상 요금','参考团费','Estimated trip price'),total,perPerson,
        fares.querySelector('[data-fare-value]').textContent,
        unit ? fares.querySelector('.lt-fare-guidance span').textContent : fares.querySelector('.lt-quote-help').textContent,
        fares.querySelector('[data-fare-route]').textContent,fares.querySelector('[data-fare-check]').textContent,
        ...scopes[choice.dataset.fareNights+'-'+choice.dataset.fareTier].rows.map(row=>row.join(' · ')),trip.href].filter(Boolean).join('\n');
      let timer;
      try{
        await Promise.race([
          navigator.clipboard.writeText(message),
          new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('clipboard_timeout')),5000);})
        ]);
        if(total!==fares.querySelector('[data-fare-total]').textContent)return;
        fallback.hidden=true;
        status.textContent=local('요금과 일정 링크를 복사했어요.','已复制价格与行程链接。','Price and trip link copied.');
      }catch{
        if(total!==fares.querySelector('[data-fare-total]').textContent)return;
        fallback.hidden=false;
        fallback.value=message;
        fallback.select();
        status.textContent=local('아래 내용을 직접 복사해 주세요.','请手动复制下方内容。','Copy the text below.');
      }finally{clearTimeout(timer);}
    });
    function activate(){
      if(home && home.dataset.homePlannerReady!=='true')return;
      restore();
      if(range){
        for(const section of range.querySelectorAll('.pr-duration-section[id],.pr-tier-section[id]')){
          const anchor=document.createElement('span');
          anchor.id=section.id;
          section.removeAttribute('id');
          fares.before(anchor);
        }
      }
      (home||range).classList.add('lt-quick-fares');
      fares.hidden=false;
    }
    if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',activate);
    else activate();
  }
  picker.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('partySize',picker.value);
    history.replaceState(history.state,'',url.pathname+url.search+url.hash);
    update();
  });
  document.addEventListener('change', event => {
    if(!home?.contains(event.target))return;
    if(event.target.matches('[data-home-planner-tier],[data-home-planner-nights]')){
      const url=new URL(location.href);
      url.searchParams.set('duration',home.dataset.selectedNights);
      url.searchParams.set('tier',home.dataset.selectedTier);
      history.replaceState(history.state,'',url.pathname+url.search+url.hash);
    }
    update();
  });
  range?.addEventListener('click', event => {
    if(event.target.closest('[data-plan-duration],[data-plan-tier]')) update();
  });
  window.addEventListener('popstate',()=>queueMicrotask(restore));
  window.addEventListener('pageshow',restore);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',update);
  else { update(); document.addEventListener('DOMContentLoaded',update); }
})();
