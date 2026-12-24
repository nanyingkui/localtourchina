// All parallel price requests in a worker await the same refresh. Do not mark
// the cache fresh on a failed fetch. The quote engine still enforces expiry.
const day=86400000;
function usable(x,now){
 const time=Date.parse(x?.date);
 return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===x.date&&
   time<=now&&now-time<=7*day&&['CNY','USD'].every(k=>{
    const rate=x.rates?.[k];
    return Number.isFinite(rate)&&rate>0&&rate<=1;
   });
}
export function createExchange(request=fetch,clock=Date.now){
 let latest,validUntil=0,pending;
 async function refresh(){
  const res=await request('https://api.frankfurter.dev/v1/latest?base=KRW&symbols=CNY,USD',
   {signal:AbortSignal.timeout(5000)});
  if(!res.ok)throw Error('Exchange service unavailable');
  const result=await res.json();
  if(result.base!=='KRW'||!usable(result,clock()))throw Error('Invalid exchange rates');
  const {CNY,USD}=result.rates;
  if(!latest||result.date>=latest.date)latest={date:result.date,rates:{CNY,USD}};
  validUntil=clock()+3600000;
 }
 return async fallback=>{
  if(clock()>=validUntil||!usable(latest,clock())){
   pending??=refresh().finally(()=>{pending=undefined});
   try{await pending}catch{/* Last known good values remain subject to the quote age check. */}
  }
  if(usable(fallback,clock())&&(!latest||fallback.date>latest.date))return fallback;
  return latest||fallback;
 };
}
