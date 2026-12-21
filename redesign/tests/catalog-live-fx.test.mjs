import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {totals} from '../src/selections/model.mjs';
import {channelBrief} from '../src/selections/channel-brief.mjs';

const formatterSource=fs.readFileSync(new URL('../public/assets/catalog-live-fx.js',import.meta.url),'utf8');
const bridgeSource=fs.readFileSync(new URL('../src/selections/bridge.mjs',import.meta.url),'utf8')
  .replace(/^import .*;\r?$/gm,'').replace(/\bexport (?=(?:const|function|async function))/g,'');
const weakFx={date:'2026-12-18',rates:{CNY:0.004984,USD:0.00074347}};
const goodFx={date:'2026-12-18',rates:{CNY:0.005,USD:0.00075}};

function mountFormatter(fx=null,document={}){
  const context=vm.createContext({
    window:{},
    document:{documentElement:{lang:'ko'},addEventListener(){},...document},
    location:{href:'https://localtourchina.example/tickets.html'},Intl,URL
  });
  vm.runInContext(formatterSource,context);
  context.window.LTCPriceFX=fx;
  return context;
}

test('Korean fares remain visible without FX and below the foreign conversion floor',()=>{
  for(const fx of [null,weakFx,goodFx]){
    const {window}=mountFormatter(fx);
    assert.equal(window.LTCFormatPrice(133934),'₩133,934');
    assert.equal(window.LTCFormatPrice(643003,'ko'),'₩643,003');
    assert.equal(window.LTCFormatPrice(784026,'ko-KR'),'₩784,026');
    assert.equal(window.LTCFormatPrice(0,'ko'),'₩0');
  }
});

test('invalid or negative amounts stay pending instead of producing NaN or a false zero fare',()=>{
  for(const fx of [null,goodFx]){
    const {window}=mountFormatter(fx);
    for(const amount of [NaN,Infinity,-Infinity,undefined,null,'',-1]){
      assert.equal(window.LTCFormatPrice(amount,'ko'),'요금 재확인');
      assert.equal(window.LTCFormatPrice(amount,'zh'),'报价待确认');
      assert.equal(window.LTCFormatPrice(amount,'en'),'Quote required');
    }
  }
});

test('valid foreign conversions and their quote-required fallback remain unchanged',()=>{
  const {window}=mountFormatter(goodFx);
  assert.equal(window.LTCFormatPrice(100000,'zh'),'¥500.00');
  assert.equal(window.LTCFormatPrice(100000,'en'),'$75.00');
  assert.equal(window.LTCFormatPrice(0,'zh'),'¥0.00');
  assert.equal(window.LTCFormatPrice(0,'en'),'$0.00');
  for(const fx of [null,weakFx]){
    window.LTCPriceFX=fx;
    assert.equal(window.LTCFormatPrice(100000,'zh'),'报价待确认');
    assert.equal(window.LTCFormatPrice(100000,'en'),'Quote required');
  }
});

function captureTicket(fx,total,canyonSubtotal){
  const context=mountFormatter(fx),money=context.window.LTCFormatPrice;
  const ages=[2,2,1].map(count=>({value:String(count),checkValidity:()=>true,getClientRects:()=>[{}],closest:()=>null}));
  const choices=[{value:'forest',closest:()=>null},{value:'canyon',closest:()=>null}];
  const dates=['2026-12-31','2027-01-01','2027-01-02'].map(value=>({value}));
  const configs=[{querySelectorAll:()=>ages},{querySelectorAll:()=>ages}];
  const scope={
    id:'service-ticket',getClientRects:()=>[{}],closest:()=>null,
    querySelector:selector=>selector==='#attractions input:checked'?choices[0]:null,
    querySelectorAll:selector=>({
      '#attractions input:checked':choices,
      '.config.active input[type=date]':dates,
      '.config.active':configs,
      'input[type=number]':ages,
      'input,select,textarea':[]
    }[selector]||[])
  };
  const totalNode={textContent:money(total),dataset:{referenceKrw:String(total)}};
  const inquiry={value:[
    '[로투차 장가계 티켓 예약 문의]',
    '국가삼림공원: '+money(508003),
    '대협곡: '+money(canyonSubtotal),
    '예상 총 금액: '+money(total)
  ].join('\n')};
  Object.assign(context.document,{
    body:{},
    querySelector:selector=>selector==='#total'?totalNode:null,
    querySelectorAll:selector=>selector==='.service-panel'?[scope]:[],
    getElementById:id=>id==='inquiry'?inquiry:null
  });
  vm.runInContext(bridgeSource,context);
  return context.captureProduct('ko');
}

test('ticket amounts survive the real selection bridge and Kakao summary while an unfinished vehicle stays unquoted',()=>{
  for(const fx of [null,weakFx])for(const [amount,canyonSubtotal] of [[643003,135000],[784026,276023]]){
    const captured=captureTicket(fx,amount,canyonSubtotal);
    assert.equal(captured.amountKRW,amount);
    assert.equal(captured.summary,'2026-12-31 · 5명');
    assert.match(captured.details,/508,003/);
    const ticket={...captured,id:'ticket-regression',included:true};
    const vehicle={id:'vehicle-regression',kind:'vehicle',included:true,title:'차량 문의',summary:'이동 조건 확인 필요',amountKRW:null,missing:['이용 날짜'],details:'공항 픽업·전용 차량'};
    const items=[ticket,vehicle],sum=totals(items),brief=channelBrief(items,'ko');
    assert.equal(sum.amount,amount);
    assert.equal(sum.priced,1);
    assert.equal(sum.quoted,1);
    assert.ok(brief.includes('개별 항목 참고 소계: KRW '+amount.toLocaleString('en-US')));
    assert.ok(brief.includes('예상 총 금액: ₩'+amount.toLocaleString('en-US')));
    assert.match(brief,/별도 견적 항목: 1/);
    assert.doesNotMatch(brief,/요금 재확인|NaN|KRW 0/);
  }
});
