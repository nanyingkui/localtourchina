import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {copy,locales} from './content.mjs';

// These substitutions apply only to the public ticket enquiry, never the booking ledger.
export function ticketValidation(src){
  const rules=src
    .replace("if(!$('#datesUndecided')?.checked)required($('#dates'));","")
    .replace("date(d);required(t);radio('forest-gate-'+n);","radio('forest-gate-'+n);")
    .replace("date($('#tianmenDate'));required($('#tianmenTime'));","")
    .replace("date($('#canyonDate'));","")
    .replace(/ *const d1=root\.querySelector\('\.date1'\)[^\n]*\n *if\(validDate\(d1\.value\)[^\n]+/,'')
    .replace("if(!el.matches('.date2'))el.min=today;","if(!el.closest('#reservation, #ltc-common-panel'))el.min=today;")
    .replace(/ *const first=\$\('#config-forest \.date1'\),second=[^\n]+/,'')
    .replace('const radio=name=>{const el=$(`input[name="${name}"]`)','const radio=name=>{const el=$(`input[name="${name}"]:not(:disabled)`)');
  const ticket=rules.slice(rules.indexOf("if(service==='ticket')"),rules.indexOf("if(service==='daytour')"));
  if(!ticket.includes("radio('forest-gate-'")||ticket.includes('date(')||ticket.includes('validDate('))throw Error('Ticket validation has changed');
  return rules;
}

const scene={
  forest:'travel-scenes/f01-2c81a1ed52-840',all:'travel-scenes/f03-2cd6abe9d0-840',
  two:'landscapes/forest-720',basic:'landscapes/brook-720',
  tianmen:'travel-scenes/t03-dbac54c77e-840',escalator:'travel-scenes/t02-89a9b82cbe-480',
  tBasic:'travel-scenes/t01-6601542cd4-480',canyon:'travel-scenes/c01-0d50402868-480',
  seven:'travel-scenes/c03-05d81c87cd-480',site:'landscapes/falls-720'
};
const photo=(key,hero=false)=>`<img src="/assets/${scene[key]}.webp" alt="" ${hero?'fetchpriority="high"':'loading="lazy"'} width="720" height="420">`;
export function ticketStore({tx,lang,prices,money,html,ticketRules}){
  const zh=lang==='zh';
  const price=(id,key)=>money(prices[id+'.'+key+'.adult']??prices[id+'.'+key+'.fixed']);
  function offer(key,scope,amount=''){
    const standalone=scope==='solo';
    const title=key==='site'?tx.tk2:tx[key];
    const desc=key==='site'?tx.furongOut:tx[key+'Note'];
    const value=key==='tBasic'?'basic':key;
    const control=standalone?`<button type="button" data-note="Forest Park · ${html(title)}" data-pass="${value}" aria-pressed="false"`:'<label';
    const art=key==='all'?`<span class="tc-feature">${photo(key)}<span>${tx.preferred}</span><b>${tx.most}</b></span>`:
      key==='own'?'':`<span class="tc-thumb">${photo(key)}</span>`;
    const marker=standalone?'<span class="tc-dot" aria-hidden="true"></span>':`<input type="radio" name="ltj-pass-${scope}" value="${key}" ${key==='site'?'checked':''}>`;
    const delta=key==='all'?`<span class="tc-diff" data-diff>${standalone?tx.diff+' +'+money(prices['forest.all.adult']-prices['forest.two.adult']):''}</span>`:'';
    return `${control} class="ltj-pass tc-pass" data-key="${key}">${art}
      <span class="tc-content"><span class="tc-title">${marker}<span>${title}</span></span>
      <span class="ltj-desc">${desc}</span>
      <span class="tc-rate"><strong data-price>${amount}</strong>${delta}</span></span>
      </${standalone?'button':'label'}>`;
  }
  function decorate(source){
    const hero=`<figure class="tc-hero">${photo('forest',true)}<figcaption><strong>${tx.gallery}</strong><a href="#${lang==='en'?'ltj-stand':'reservation'}">${tx.goPass} <span aria-hidden="true">↓</span></a></figcaption></figure>`;
    let page=source
      .replace('원하는 날짜와 입장 시간부터 확인합니다','날짜가 미정이어도 입장권을 비교할 수 있어요')
      .replace('방문할 장소와 날짜, 인원, 원하는 시간대를 알려 주세요.','관광지와 인원을 고르세요. 날짜와 시간은 상담할 때 정해도 돼요.')
      .replace('방문 날짜와 연령을 먼저 확인','관광지와 연령별 인원 확인')
      .replace('날짜와 연령에 맞는 관광지 입장권','관광지와 연령별 입장권 비교')
      .replace('按日期与年龄选择景区门票','按景区与年龄比较票价')
      .replace('按日期、人数和入场时段核对票种与包含设施。','先选景区和人数，日期与时段可稍后确认。')
      .replace(/(?:\.\.\/)?assets\/service-validation\.js\?v=[a-z0-9]+/g,ticketRules)
      .replace(/<figure class="ltc-cover ltc-cover-standalone"[^>]*>[\s\S]*?<\/figure>/,()=>hero);
    if(lang==='en')return page.replace('Travel dates<input id="dates"','Travel dates (optional)<input id="dates"')
      .replace("get('dates').value||'—'","get('dates').value||'Dates undecided'");
    const mountain=`<div id="ltj-mountain" class="ltj-stand"><div class="ltj-row"><strong>${tx.pass}</strong><small>${tx.adultRate} · KRW</small></div>
      ${offer('escalator','solo',price('tianmen','escalator'))}${offer('tBasic','solo',price('tianmen','basic'))}</div>`;
    const labels=['progress','readyLabel','needGate','needPath','pickPlace','agesNeeded','reviewTicket','revisit','ticket','required','unset','optional','guests','age','pass'];
    const next=`<button type="button" id="tc-next" hidden data-ui="${html(JSON.stringify(Object.fromEntries(labels.map(k=>[k,tx[k]]))))}"></button>`;
    page=page.replaceAll('张家界 张家界大峡谷','张家界大峡谷')
      .replace(/(<div class="choices" id="attractions">[\s\S]*?<\/div>)/,(_,group)=>group.replace(
        /(<label class="choice"><input type="checkbox" value="(forest|tianmen|canyon)">)(.*?)<\/label>/g,
        (m,start,key,info)=>`${start}<span class="tc-land">${photo(key)}<span aria-hidden="true"></span></span><span class="tc-info">${info}<span class="tc-from">${tx.adultRate} <strong>${price(key,'basic')}${zh?' 起':'~'}</strong></span></span></label>`)+next)
      .replace(/(<span class="step">2<\/span><div><h2>[^<]*<\/h2><p>)[^<]+/,(_,start)=>start+(zh?'先确认票种、人数和路线。日期与时间可以稍后再定。':'입장권과 인원, 코스부터 확인하세요. 날짜와 시간은 나중에 정해도 돼요.'))
      .replace(/(<select [^>]*id="tianmenPackage">.*?<\/select><\/div>)/,m=>m+mountain)
      .replace(/(<label class="pill package-card"><input [^>]*value="(\w+)"[^>]*>)(.*?)<\/label>/g,(_,start,key,info)=>
        `${start}<span class="tc-thumb">${photo(({basic:'canyon',seven:'seven'})[key]||'canyon')}</span><span class="tc-info">${info}<span class="tc-from">${tx.adultRate} <strong>${price('canyon',key)}</strong></span></span></label>`)
      .replace(/<div class="subhead">[^<]+<span class="required">\*<\/span><\/div>/,`<div class="subhead">${zh?'首次入园':'첫 입장'} <span class="tc-needed">${tx.required}</span></div>`)
      .replace(/<div class="subhead">[^<]+<span style="[^"]+">[^<]+<\/span><\/div>/,`<div class="subhead">${tx.revisit} · ${tx.optional}</div>`)
      // The entrance and conditional route come before the optional calendar.
      .replace(/(<div class="date-row">[^\n]+)\n( +<div class="field" [^\n]*forest-gate-[12][^\n]+\n +<div class="field forest-route"[^\n]+)/g,(_,date,fields)=>`${fields}\n<div class="tc-optional">${tx.dateOptional}</div>${date}`)
      .replace(/(<label for="(?:tianmenDate|tianmenTime|canyonDate)">[^<]*)(<\/label>)/g,`$1 · ${tx.optional}$2`)
      .replace("$$('.date').forEach(el=>el.min=today.toISOString().slice(0,10));",'')
      .replace(/if\(d1\)\{const first=new Date[^\n]+/,'')
      .replace(/need\(\$\('\.(?:date|time)[12]',root\),'[^']*'\);/g,'')
      .replace(/need\(\$\('#(?:canyonDate|tianmenDate|tianmenTime)'\),'[^']*'\);/g,'')
      .replace(/if\(!forestDatesValid\(\)\)\{issues\.push\([^\n]+/,'')
      .replace(/function tianmenCOnly\(date\)\{[^}]+\}/,'function tianmenCOnly(){return true;}')
      .replaceAll('예약天 ','入园 ').replaceAll('날짜 未选择',tx.clearDate).replaceAll('小时 未选择',tx.noTime)
      .replaceAll('날짜 미선택',tx.clearDate).replaceAll('시간 미선택',tx.noTime)
      .replace("if(d||t)detail.push(","detail.push(");
    // Retain instructions, while keeping the route restriction and ticket comparison in view.
    page=page.replace(/(<div class="config-title"><h3>[^<]+<\/h3><span class="tag">[^<]+<\/span><\/div>\s*)(<div class="use-guide">[\s\S]*?<\/details><\/div>)/g,
      (_,headline,guide,offset)=>headline+(offset<page.indexOf('id="config-tianmen"')?guide:`<details class="ltj-read tc-guide"><summary>${zh?'入园须知与退改说明':'입장 방법과 변경·환불 안내'}</summary>${guide}</details>`))
      .replace(/(<p class="warning-note" id="tianmenRouteNotice"[^>]*>)[\s\S]*?(<a href=[^>]+>[^<]+<\/a><\/p>)/,
        (_,start,end)=>start+(zh?'目前仅开放 C 线，A、B 线停运。08:00 开始运营，售票时间 07:30–16:00。':'현재 C코스만 운영합니다. A·B 운행 중단 · 08:00 개장 · 매표 07:30–16:00. ')+end)
      .replace(/<div class="notice"><b>[^<]+<\/b><br>[^\n]+(?=\n\s+<div class="field"><span>[^<]+<\/span><div class="package-cards)/,
        `<div class="notice tc-note">${zh?'玻璃桥往返选基础票。走完大峡谷全程需选含 7 选 5 的套票。':'유리다리만 왕복하면 기본권, 협곡 끝까지 걸으려면 7종 중 5종이 포함된 표를 고르세요.'}</div>`)
      .replace(/(<div class="seg cols3 radio-group">\s*)(<label class="pill route">[^\n]+\s*)(<label class="pill route">[^\n]+\s*)(<label class="pill route">[^\n]+)/,
        (_,start,a,b,c)=>start+c+'\n'+a+b)
      .replaceAll('未选择日期',tx.clearDate).replaceAll('未选择时间',tx.noTime)
      .replace('flag(document.querySelector(`input[name="${name}"]`),label)','flag(document.querySelector(`input[name="${name}"]:not(:disabled)`),label)');
    if(!page.includes('id="ltj-mountain"')||!page.includes('id="tc-next"')||!page.includes(ticketRules)
       ||page.includes("need($('.date1',root)")||page.includes('if(!forestDatesValid())'))throw Error('Unexpected ticket layout for '+lang);
    return page;
  }
  return {offer,decorate};
}

// Only the six admission and shared-tour documents use these resources.
// Write new, content-addressed files in the existing ticket asset directory.
const output=new URL('../../_site/assets/join-2027/',import.meta.url);
const input=name=>fs.readFileSync(new URL('../'+name,output),'utf8');
function ticketAsset(file,source){
  const digest=createHash('sha256').update(source).digest('hex').slice(0,12);
  const path=digest+'-'+file;
  const url=new URL(path,output);
  if(!fs.existsSync(url))fs.writeFileSync(url,source,{flag:'wx'});
  return '/assets/join-2027/'+path;
}
function ticketSelections(source){
  const root=source.match(/data-ltc-selections src="(\/assets\/my-selections\/[\da-f]+\/)start.js"/)?.[1];
  if(!root)return source;
  const read=name=>input(root.slice('/assets/'.length)+name).replaceAll("from './","from '"+root);
  const bridge=ticketAsset('ticket-bridge.mjs',read('bridge.mjs')
    .replace("if(!date&&kind!=='private')","if(!date&&kind!=='private'&&kind!=='ticket')")
    .replace("if(!date||!Number(people)||!scope.querySelector('#attractions input:checked')",
      `const todo=scope.querySelector('#tc-next[data-done="false"]');
   if(todo&&scope.querySelector('#attractions input:checked'))missing.push(todo.textContent.replace(/ ↓$/,'').trim());
   if(todo||!Number(people)||!scope.querySelector('#attractions input:checked')`));
  const ui=ticketAsset('ticket-selection.mjs',read('ui.mjs').replace(root+'bridge.mjs',bridge));
  return source.replace(root+'start.js',ticketAsset('ticket-start.js',`import('${ui}');`));
}

function sharedTickets(page,tx,offer){
  const steps=`<div class="tc-steps" role="group" aria-label="${tx.progress}">
              ${['pax','pass','confirm'].map((key,i)=>`<button type="button" id="ltj-check-${key}"><span aria-hidden="true">${i+1}</span><b></b></button>`).join('')}
            </div>`;
  const result=page
    .replace('<div class="ltj-settings">',`<div class="ltj-settings">\n            ${steps}`)
    .replace('            <div id="ltj-days"></div>\n','')
    .replace('<div class="lu-box" id="ltj-schedule">','<div id="ltj-days"></div>\n            <div class="lu-box" id="ltj-schedule">')
    .replace(`<h3>${tx.chooseDays}</h3>`,`<h3>${tx.dateLabel}</h3>`)
    .replace('<div id="ltj-extra"',`<small id="ltj-unpriced" hidden>${tx.incomplete}</small>\n            <div id="ltj-extra"`)
    .replace('id="ltj-agree" required><span>',`id="ltj-agree" required><span><b class="tc-needed">${tx.required}</b> `)
    .replace(/<template id="ltj-template-(forest|tianmen|canyon|furong)">[\s\S]*?<\/template>/g,(section,id)=>section
      .replace('<div class="lu-slot">','<div class="lu-slot" tabindex="-1">')
      .replace('data-start required max="2027-12-31"></label>',`data-start></label>\n          <button type="button" data-clear hidden>${tx.unset}</button>`)
      .replace('data-last max="2027-12-31"','data-last')
      .replace('<details class="lu-tickets" >','<details class="lu-tickets" open>')
      .replace(/<label class="ltj-pass" data-key="(\w+)">[\s\S]*?<\/label>/g,
        (_,key)=>offer(key,id).replace('name="ltj-pass-',`name="ltj-UID-${id}-pass-`)));
  if((result.match(/class="ltj-pass tc-pass"/g)||[]).length!==10||
     (result.match(/data-clear hidden/g)||[]).length!==4||!result.includes('id="ltj-check-pass"')){
    throw Error('Shared-tour ticket form changed');
  }
  return result;
}

export function finishTickets(page,name){
  const target=/^(?:(zh|en)\/)?(tickets|day-tours)\.html$/.exec(name);
  if(!target||!page.includes('data-ltc-join-release')||page.includes('class="ltj-pass tc-pass"'))return page;
  const lang=target[1]||'ko',i=locales.indexOf(lang);
  const tx=Object.fromEntries(Object.entries(copy).map(([k,v])=>[k,v[i]]));
  const html=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const money=n=>'₩'+n.toLocaleString('en-US');
  const sheet=ticketAsset('admission.css',fs.readFileSync(new URL('./admission.css',import.meta.url)));
  page=page.replace(/<link data-ltc-join-release [^>]+>/,link=>link+`<link rel="stylesheet" href="${sheet}">`);
  if(target[2]==='day-tours')return sharedTickets(page,tx,ticketStore({tx,lang,html,money}).offer);
  const rates=lang==='en'?fs.readFileSync(new URL('../../tickets.html',output),'utf8'):page;
  const prices=JSON.parse(rates.match(/const directPrices\s*=\s*(\{[^;]+?\});/)[1]);
  const ticketRules=ticketAsset('ticket-validation.js',ticketValidation(input('service-validation.js')));
  const {decorate,offer}=ticketStore({tx,lang,prices,money,html,ticketRules});
  page=page.replace(/<button type="button" data-note="[^"]*" data-pass="(all|two|basic)"[^>]*>[\s\S]*?<\/button>/g,
    (_,key)=>offer(key,'solo',money(prices['forest.'+key+'.adult'])));
  if((page.match(/class="ltj-pass tc-pass"/g)||[]).length!==3)throw Error('Forest Park pass selector changed');
  return decorate(lang==='en'?page:ticketSelections(page));
}
