// Display conversion only; the original selling-price calculations remain in KRW.
window.LTCPriceFX=null;
window.LTCFormatPrice=(amount,language=document.documentElement.lang)=>{
 const ko=!language.startsWith('zh')&&language!=='en';
 const pending=ko?'요금 재확인':language==='en'?'Quote required':'报价待确认';
 if(!Number.isFinite(amount)||amount<0)return pending;
 // Approved KRW selling prices do not depend on a display-conversion request.
 if(ko)return new Intl.NumberFormat('ko-KR',{style:'currency',currency:'KRW',maximumFractionDigits:0}).format(amount);
 const fx=window.LTCPriceFX;
 if(!Number.isFinite(fx?.rates?.CNY)||fx.rates.CNY<0.0049897-1e-10)return pending;
 const currency=language==='en'?'USD':'CNY',rate=fx.rates[currency];
 if(!Number.isFinite(rate)||rate<=0||!Number.isFinite(amount*rate))return pending;
 return new Intl.NumberFormat(language==='en'?'en-US':'zh-CN',{style:'currency',currency,maximumFractionDigits:2}).format(amount*rate);
};
document.addEventListener('DOMContentLoaded',async()=>{
 try{
  const response=await fetch('https://api.frankfurter.dev/v1/latest?base=KRW&symbols=CNY,USD',{signal:AbortSignal.timeout(8000)});if(!response.ok)return;
  const fx=await response.json();if(!(fx.rates?.CNY>0)||!(fx.rates?.USD>0)||!fx.date)return;
  window.LTCPriceFX=fx;
  for(const id of ['service-ticket','service-vehicle','service-guide']){const panel=document.getElementById(id);if(panel)panel.dispatchEvent(new Event('input',{bubbles:true}));}
  const ticket=document.querySelector('.age-count');ticket?.dispatchEvent(new Event('input',{bubbles:true}));
  for(const panel of document.querySelectorAll('#service-ticket,#service-vehicle')){const note=document.createElement('p');note.className='store-fine';note.textContent=(document.documentElement.lang.startsWith('zh')?'汇率日期：':'환율 기준일: ')+fx.date;panel.append(note);}
 }catch{}
});
