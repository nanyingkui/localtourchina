import fs from 'node:fs/promises';import path from 'node:path';
const repo=path.resolve(process.argv[2]||'..');
// Summarize scheduled outbound durations, not the number of round-trip combinations.
const data=JSON.parse(await fs.readFile(path.join(repo,'src/winter-flights.json'),'utf8'));
const direct=data.itineraries.filter(({outbound:f})=>f.segments.length===1 && !f.stops &&
  !f.segments[0].isStop && f.segments[0].arriveAirport==='DYG');
const routes=[['ICN','인천','仁川'],['PUS','부산','釜山'],['CJJ','청주','清州'],['TAE','대구','大邱']];
const dates=direct.map(f=>f.outbound.departTime.slice(0,10)).sort();
for(const lang of ['ko','zh']){
  const prefix=lang==='ko'?'':'zh/',rel=prefix?'../':'';
  const t=(ko,zh)=>lang==='ko'?ko:zh;
  const title=t('장가계 비행시간과 직항편 찾기','韩国到张家界的飞行时间与直飞航班查询');
  const description=t('인천·부산·청주·대구에서 장가계까지 직항으로 얼마나 걸릴까요? 공항별 소요 시간 예시와 시차, 직항편 검색 방법, 창사·충칭에서 기차로 가는 방법을 확인하세요.','查看仁川、釜山、清州和大邱直飞张家界的历史计划用时，了解中韩时差、按日期查询航班的方法，以及从长沙或重庆转乘高铁的路线。');
  const duration=m=>Math.floor(m/60)+t('시간 ','小时')+(m%60?m%60+t('분','分'):'');
  const ranges=routes.map(([code,ko,zh])=>{
    const mins=direct.filter(x=>x.origin===code).map(x=>x.outbound.duration);
    if(!mins.length)return '';
    const lo=Math.min(...mins),hi=Math.max(...mins);
    return '<div><dt>'+t(ko,zh)+' '+code+'</dt><dd>'+duration(lo)+(lo===hi?'':'–'+duration(hi))+'</dd></div>';
  }).join('');
  const overview=`<div class="flight-overview">
    <h2>${t('한국에서 장가계까지 얼마나 걸릴까요?','从韩国直飞张家界要多久？')}</h2>
    ${ranges?`<p>${dates[0]} – ${dates.at(-1)} · ${t('장가계 공항(DYG)으로 가는 직항편의 예정 소요 시간 예시입니다. 예매할 때는 여행 날짜의 운항 여부와 시간을 다시 확인하세요.','以下为直飞张家界机场（DYG）的历史计划用时，实际班次和时间请按出发日期查询。')}</p>
    <dl class="flight-times">${ranges}</dl>`:''}
    <p>${t('중국은 한국보다 1시간 느려요. 예를 들어 인천에서 저녁 7시에 출발해 장가계에 현지 시각 밤 10시에 도착하면 4시간이 걸려요. 공항 픽업은 항공권에 적힌 중국 도착 날짜와 시간으로 신청하세요.','中国比韩国慢1小时。例如，仁川当地时间19点起飞，张家界当地时间22点抵达，实际用时为4小时。预约接机时，请填写机票上的中国当地抵达日期和时间。')}</p>
    <div class="flight-actions">
      <a href="https://kr.trip.com/flights/" target="_blank" rel="noopener noreferrer" data-journey="flight_to_tripcom">${t('Trip.com에서 날짜별 항공편 찾기 ↗','在 Trip.com 按日期查航班 ↗')}</a>
      <a href="airport-transfer.html">${t('장가계 공항 픽업 요금 보기 →','查看张家界接机费用 →')}</a>
    </div>
    <p>${t('항공권은 직접 구매해 주세요. 로투차는 항공권을 판매하거나 발권하지 않습니다.','机票请自行购买，我们不代理销售或出票。')}</p>
  </div>`;
  const html=`<!doctype html><html lang="${lang==='zh'?'zh-CN':lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | LocalTourChina</title><meta name="description" content="${description}"><link rel="canonical" href="https://localtourchina.com/${prefix}flights.html"><link rel="stylesheet" href="${rel}assets/redesign.css"><link rel="stylesheet" href="${rel}assets/winter-flights.css"><style>:root{--brand:#0071e3;--soft:#f5f5f7;--line:#d2d2d7;--muted:#6e6e73}.flight-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}body{background:#f5f5f7;color:#1d1d1f;font-family:system-ui,sans-serif;margin:0}main{max-width:1120px;margin:auto;padding:28px 20px}nav{display:flex;gap:20px;flex-wrap:wrap;margin-bottom:32px}a{color:#0066cc}h1{font-size:clamp(28px,5vw,44px)}select{max-width:100%}.flight-reference{background:white;border-radius:24px;padding:24px}.flight-card{border:1px solid #ddd;border-radius:18px;padding:20px}button,a{touch-action:manipulation}footer{margin-top:32px}@media(max-width:600px){main{padding:20px 12px}.flight-reference{padding:16px}.flight-grid{grid-template-columns:1fr!important}}</style></head><body><main><nav><a href="index.html">LocalTourChina</a><a href="private-tour.html?mode=custom">${lang==='ko'?'프라이빗 여행 구성':'配置私人旅行'}</a><a href="${rel}${lang==='ko'?'zh/':''}flights.html">${lang==='ko'?'中文':'한국어'}</a></nav><h1>${title}</h1><section id="flight-reference" class="flight-reference" aria-label="${title}">${overview}<div id="winter-flight-content"></div><noscript>${lang==='ko'?'지난 항공편 기록은 JavaScript를 켜면 볼 수 있습니다.':'开启 JavaScript 可查看历史航班记录。'}</noscript></section><footer><a href="travel-info.html">${lang==='ko'?'입국·결제·통신 준비':'入境、支付与通信准备'}</a></footer></main><script src="${rel}assets/winter-flights-data.js"></script><script src="${rel}assets/winter-flights.js"></script></body></html>`;await fs.mkdir('public/'+prefix,{recursive:true});await fs.writeFile('public/'+prefix+'flights.html',html);}
let sitemap=await fs.readFile(path.join(repo,'sitemap.xml'),'utf8');sitemap=sitemap.replace('</urlset>','<url><loc>https://localtourchina.com/flights.html</loc></url><url><loc>https://localtourchina.com/zh/flights.html</loc></url></urlset>');await fs.writeFile('public/sitemap.xml',sitemap);
