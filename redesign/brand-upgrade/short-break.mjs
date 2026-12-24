export function shortBreak(lang,base,contact){
 const t=(ko,zh,en)=>({ko,zh,en})[lang];
 const ages=t('성인 인원','成人人数','Adults');
 return `<section class="lt-break" id="two-days" data-two-days hidden aria-labelledby="lt-break-title">
  <div><h2 id="lt-break-title">${t('숙소는 예약했고, 이틀만 함께하고 싶다면','已经订好酒店，只想跟团玩两天？','Hotel booked? Choose two days with a guide')}</h2>
   <p>${t('첫날은 삼림공원과 저녁 공연, 다음 날은 천문산. 두 일일 투어의 요금을 한 번에 확인하세요.','第一天森林公园和晚场演出，第二天天门山。两条一日游可以一起算，也能分开订。','Forest Park and an evening show, then Tianmen Mountain the next day. Check both day tours together or book separately.')}</p>
   <p data-pair-scope>${t('9인승 전용 차량으로 매일 같은 지역을 왕복해요. 한국어 가이드, 일정표에 적힌 입장권과 이동, 점심 두 끼 포함. 숙박·저녁·항공권·공항 이동은 별도예요.','9座专车，每天同区往返。含韩语导游、行程所列门票和交通、两顿午餐。住宿、晚餐、机票和接送机另付。','Private 9-seater returning to the same area each day, Korean-speaking guide, listed tickets and transfers, and two lunches. Hotel, dinners, flights and airport transfers are extra.')}</p>
   <a href="${base}tickets.html#${lang==='en'?'inquiry':'reservation'}">${t('입장권만 보기','只要门票','Tickets only')} →</a>
   <a href="${base}day-charter.html#service-config">${t('차량만 보기','只要用车','Car only')} →</a>
  </div>
  <div class="lt-break-form">
   <div class="lt-break-fields">
    <label>${ages}<select data-pair-party required><option value="" disabled>${t('선택','选择','Select')}</option>${[2,3,4,5,6,7].map(n=>`<option value="${n}"${n===4?' selected':''}>${n}</option>`).join('')}</select></label>
    <label>${t('숙소 지역','酒店区域','Hotel area')}<select data-pair-zone><option value="city">${t('장가계 시내','张家界市区','Zhangjiajie city')}</option><option value="wulingyuan">${t('무릉원','武陵源','Wulingyuan')}</option></select></label>
   </div>
   <label>${t('첫날 날짜 · 비워 두면 예시 요금','首日日期 · 留空看示例','First date · Leave blank for an example')}<input type="date" data-pair-date></label>
   <button type="button" data-pair-check>${t('이틀 총액 확인','查看两天合计','Check two-day total')}</button>
   <div role="status" aria-live="polite" aria-atomic="true"><div data-pair-status></div><div data-pair-result hidden>
    <div data-pair-lines></div><strong data-pair-total></strong><small data-pair-expiry></small>
    <button type="button" data-pair-copy>${t('견적 문의글 복사','复制咨询内容','Copy enquiry')}</button>
    <div data-pair-copy-status></div><textarea readonly data-pair-fallback hidden aria-label="${t('문의글','咨询内容','Enquiry')}"></textarea>
   </div></div>
   <small>${t('성인 2~7명 단독 기준이에요. 아동 동반이나 다른 인원은 따로 문의해 주세요. 차량과 가이드, 입장권은 날짜별로 확인해요.','适用2–7位成人独立出行。带儿童或其他人数请单独询价，车、导游及票位需逐日确认。','For 2–7 adults travelling privately. Ask for other group sizes or children. Guide, vehicle and tickets need confirmation each day.')}</small>
   <a href="${contact}" data-contact-mode="inquiry" data-contact-placement="two_days" target="_blank" rel="noopener noreferrer">${t('카카오톡으로 문의','微信咨询','Ask on WhatsApp')} ↗</a>
  </div>
 </section>`;
}
