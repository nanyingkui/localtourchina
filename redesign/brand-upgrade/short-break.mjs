export function shortBreak(lang,base,contact){
 const t=(ko,zh,en)=>({ko,zh,en})[lang];
 const guide=base+(lang==='ko'?'korean-guide.html#service-config':'local-guide.html#quote');
 const routes=[
  ['forest',t('삼림공원·매력상서','森林公园与魅力湘西','Forest Park & evening show'),
   t('삼림공원 · 십리화랑 열차 왕복, 케이블카와 백룡엘리베이터 각 1회, 매력상서 지정석과 공연 후 귀환 포함.','森林公园含十里画廊小火车往返、索道和百龙天梯各一次、魅力湘西指定席及散场后送返。','Forest Park includes the Ten-Mile Gallery return train, one cable car ride, one Bailong Elevator ride, a reserved Charming Xiangxi seat and the ride back.')],
  ['tianmen',t('천문산·시내 산책','天门山与市区漫步','Tianmen Mountain & city'),
   t('천문산 · 시장 산책과 커피 한 잔, 유리잔도, 예약 노선에 따라 운행하는 케이블카·셔틀·에스컬레이터 포함.','天门山含市场漫步、咖啡一杯、玻璃栈道及预约线路当日开放的索道、接驳和扶梯。','Tianmen includes a market walk, coffee, the glass walkway and cable car, shuttle and escalators operating on the booked route.')],
  ['canyon',t('황룡동·대협곡','黄龙洞与大峡谷','Yellow Dragon Cave & Grand Canyon'),
   t('황룡동·대협곡 · 운항 시 동굴 유람선, 유리다리·유리엘리베이터·유리잔도 포함.','黄龙洞和大峡谷含洞内游船（按当天运营）、玻璃桥、玻璃电梯及玻璃栈道。','Yellow Dragon Cave and Grand Canyon include the cave boat when operating, glass bridge, glass elevator and glass walkway.')]
 ];
 const shortNames={forest:'Forest Park & show',tianmen:'Tianmen & city',canyon:'Cave & canyon'};
 const options=i=>routes.map(([id,name],j)=>`<option data-tour-name="${name}" value="${id}"${j===i?' selected':''}>${lang==='en'?shortNames[id]:name}</option>`).join('');
 return `<section class="lt-break" id="two-days" data-two-days aria-labelledby="lt-break-title">
  <div class="lt-break-intro">
   <h2 id="lt-break-title">${t('필요한 날만 단독 투어','只选想跟导游玩的几天','Private tours for just the days you need')}</h2>
   <p>${t('하루부터 사흘까지, 원하는 코스를 하루에 하나씩 고르세요.','自由安排 1–3 天，每天选一条路线。','Choose one route per day for 1–3 consecutive days.')}</p>
   <a data-pair-guide href="${guide}">${t('가이드만 필요해요','只请导游','Hire a guide only')} →</a>
  </div>
  <div class="lt-break-form" data-pair-form hidden>
   <fieldset class="lt-break-duration">
    <legend>${t('함께할 일수','游玩天数','Number of days')}</legend>
    <div>${[1,2,3].map(n=>`<label><input type="radio" name="short-break-days" value="${n}" data-pair-days${n===2?' checked':''}><span>${t(n+'일',n+' 天',n===1?'1 day':n+' days')}</span></label>`).join('')}</div>
   </fieldset>
   <div class="lt-break-fields">
    <label>${t('성인 인원','成人人数','Adults')}<select data-pair-party required><option value="" disabled>${t('선택','选择','Select')}</option>${[2,3,4,5,6,7].map(n=>`<option value="${n}"${n===2?' selected':''}>${n}</option>`).join('')}</select></label>
    <label>${t('숙소 지역','住宿区域','Hotel area')}<select data-pair-zone><option value="city">${t('장가계 시내','张家界市区','Zhangjiajie city')}</option><option value="wulingyuan">${t('무릉원','武陵源','Wulingyuan')}</option></select></label>
   </div>
   <label>${t('첫날 · 비워 두면 예시 요금','出发日期 · 留空看示例','Start date · Leave blank for an example')}<input type="date" data-pair-date></label>
   <div class="lt-break-routes">${routes.map((_,i)=>`<label${i===2?' hidden':''}><span>${t(i+1+'일차','第'+(i+1)+'天','Day '+(i+1))}</span><select data-pair-route>${options(i)}</select></label>`).join('')}</div>
   <small data-pair-transport></small>
   <button type="button" data-pair-check>${t('일행 총액 확인','查看整团总价','Check group total')}</button>
   <div role="status" aria-live="polite" aria-atomic="true"><div data-pair-status></div><strong data-pair-total></strong></div>
   <div data-pair-result hidden>
    <div data-pair-lines></div><small data-pair-expiry></small>
    <button type="button" data-pair-copy>${t('문의글 복사','复制咨询内容','Copy enquiry')}</button>
    <div role="status" data-pair-copy-status></div><textarea readonly data-pair-fallback hidden aria-label="${t('문의글','咨询内容','Enquiry')}"></textarea>
   </div>
   <small>${t('성인 2~7명 기준이에요. 어린이 동반이나 다른 인원은 따로 문의해 주세요. 복사해도 전송이나 예약은 되지 않아요.','适用 2–7 位成人。带儿童或其他人数请另询。复制不会发送或预订。','For 2–7 adults. Ask separately for children or other group sizes. Copying does not send a message or make a booking.')}</small>
   <a href="${contact}" data-contact-mode="inquiry" data-contact-placement="two_days" target="_blank" rel="noopener noreferrer">${t('카카오톡으로 문의','微信咨询','Ask on WhatsApp')} ↗</a>
  </div>
  <div class="lt-break-info">
   <p data-pair-scope>${t('우리 일행끼리만 여행해요. 매일 같은 지역에서 출발하고 돌아오는 일정으로, 이동비와 한국어 가이드, 일정에 명시한 입장권, 매일 점심 한 끼가 포함돼요. 숙박·저녁·항공권·공항 이동·여행자보험·개인경비는 별도예요.','您和同行人单独成团，每天同区往返。含行程内交通费、韩语导游、所列门票及每天一顿午餐。住宿、晚餐、机票、接送机、旅行保险及个人消费另付。','The tour is for your group alone. Each day includes transport costs on the listed route with pickup and return in the same area, a Korean-speaking guide, listed tickets and lunch. Hotels, dinners, flights, airport transfers, travel insurance and personal expenses are extra.')}</p>
   <ul data-pair-inclusions hidden>${routes.map(([id,,note])=>`<li data-pair-inclusion="${id}">${note}</li>`).join('')}</ul>
   <small data-pair-terms>${t('일일투어 요금을 날짜별로 더한 예상가예요. 일정 내 가이드 초과요금은 없어요. 이동 방법과 가이드, 입장권, 운영 여부는 날짜별로 확인해요.','参考价按各日独立游相加，公布行程内不加收导游超时费。交通安排、导游、票位和开放情况需逐日确认。','The estimate adds up the individual day tours. No guide overtime fee applies within the listed itinerary. Transport arrangements, guides, tickets and opening times need confirmation for each day.')}</small>
   <a href="${base}tickets.html#${lang==='en'?'inquiry':'reservation'}">${t('입장권만 보기','只要门票','Tickets only')} →</a>
   <a href="${base}day-charter.html#service-config">${t('차량만 보기','只要用车','Car only')} →</a>
  </div>
 </section>`;
}
