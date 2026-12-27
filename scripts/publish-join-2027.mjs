// Release step. Overlay only the reviewed product entry points, never customer data.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {tours,copy,locales} from '../redesign/join-2027/content.mjs';
const repo=fileURLToPath(new URL('../',import.meta.url));
const site=path.join(repo,'_site');
const asset=file=>path.join(repo,'redesign/join-2027',file);
const html=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const json=v=>JSON.stringify(v).replaceAll('<','\\u003c');
function stage(file) {
  const buf=fs.readFileSync(asset(file)),id=createHash('sha256').update(buf).digest('hex').slice(0,12);
  const name='/assets/join-2027/'+id+'-'+file;
  fs.mkdirSync(path.dirname(path.join(site,name)),{recursive:true});
  fs.writeFileSync(path.join(site,name),buf);return name;
}
const css=stage('tours.css'),moduleUrl=stage('tours.mjs'),standUrl=stage('passes.mjs');
// Reuse only public retail prices, with the same age keys as the ticket page.
function publicPrices(prefix){
  const source=fs.readFileSync(path.join(site,prefix+'tickets.html'),'utf8');
  const match=source.match(/const directPrices\s*=\s*(\{[^;]+?\});/);
  if(!match)throw Error('Public ticket rate table missing');
  return JSON.parse(match[1]);
}
const prices=publicPrices(''),zhPrices=publicPrices('zh/');
for(const [key,value] of Object.entries(prices)){
  if(!Number.isSafeInteger(value)||value<0||zhPrices[key]!==value)throw Error('Conflicting ticket prices '+key);
}
function transform(file,action){
  const filename=path.join(site,file),before=fs.readFileSync(filename,'utf8');
  if(before.includes('data-ltc-join-release'))return;
  const after=action(before);
  if(!after.includes('data-ltc-join-release'))throw Error('Missing shared tour mount: '+file);
  fs.writeFileSync(filename, after);
}
function insert(s,anchor,extra){
  const i=s.indexOf(anchor);if(i<0)throw Error('Missing hook: '+anchor);
  return s.slice(0,i)+extra+s.slice(i);
}
function style(s){return insert(s,'</head>',`<link data-ltc-join-release rel="stylesheet" href="${css}">`);}
for(const [i,lang] of locales.entries()){
  const prefix=lang==='ko'?'':lang+'/';
  const tx=Object.fromEntries(Object.entries(copy).map(([k,v])=>[k,v[i]]));
  const money=n=>'₩'+n.toLocaleString('en-US');
  const lines=tours.map(t=>({...t,name:t.name[i],route:t.route[i],fees:t.fees[i],meet:t.meet[i]}));
  const link=(slug='')=>'/'+prefix+'day-tours.html'+(slug?'?join='+slug:'')+'#join-2027';
  const cta=`<a class="ltj-link" href="${link()}">${tx.entry} · ₩80,000${['부터',' 起','+'][i]} →</a>`;
  transform(prefix+'index.html', s=>insert(style(s),'<details class="lt-split-choice">',cta).replace(/(<div class="lt-nav-quick"[^>]*>)/,`$1<a href="${link()}">${tx.entry}</a>`));
  transform(prefix+'services.html',s=>insert(style(s),'<section class="calm-service-grid"',cta));
  for(const t of lines){
    const file=prefix+(prefix?'tours/':'day-')+t.id+'.html';
    transform(file,s=>insert(style(s),'<section class="jd-detail-intro">',`<aside class="ltj-ref"><a class="ltj-link" href="${link(t.id)}">${tx.entry} · ${money(t.base)} →</a><span>${tx.notice}</span></aside>`));
  }
  const qty=(key,n)=>`<div class="ltj-row"><label for="ltj-${key}">${tx[key]}</label><div class="ltj-step">
    <button type="button" data-delta="-1" data-age="${key}" aria-label="${tx[key]} · ${tx.remove}">−</button>
    <input id="ltj-${key}" type="number" min="0" max="99" step="1" required inputmode="numeric" value="${n}">
    <button type="button" data-delta="1" data-age="${key}" aria-label="${tx[key]} · ${tx.add}">+</button></div></div>`;
  const passLabel=(key)=>key==='all'?`<span class="ltj-badge">${tx.preferred}</span>`:'';
  function offer(key,scope,price=''){
    const title=key==='tBasic'?tx.tBasic:key==='site'?tx.tk2:tx[key];
    const desc=key==='site'?tx.furongOut:tx[key+'Note'];
    const control=scope==='solo'?`<button type="button" data-note="Forest Park · ${html(title)}" data-pass="${key}" aria-pressed="false"`:`<label`;
    return `${control} class="ltj-pass" data-key="${key}"><span class="ltj-pass-main">
       ${scope==='solo'?'<span class="ltj-dot"></span>':`<input type="radio" name="ltj-pass-${scope}" value="${key}" ${['own','site'].includes(key)?'checked':''}>`}
       <span class="ltj-name">${title} ${passLabel(key)}</span><strong data-price>${price}</strong></span>
       <span class="ltj-desc">${desc}</span>${key==='all'?`<span class="ltj-diff" data-diff>${scope==='solo'?tx.diff+' +'+money(prices['forest.all.adult']-prices['forest.two.adult']):''}</span>`:''}
       </${scope==='solo'?'button':'label'}>`;
  }
  const groups={forest:['all','two','basic','own'],tianmen:['escalator','tBasic','own'],canyon:['seven','own'],furong:['site']};
  const details=lines.map(t=>`<div data-passes="${t.id}" hidden>${groups[t.id].map(k=>offer(k,t.id)).join('')}</div>`).join('');
  const standalone=`<div class="ltj-stand" id="ltj-stand">
    <div class="ltj-row"><strong>${tx.choices}</strong><small>${tx.adultRate} · KRW</small></div>
    ${['all','two','basic'].map(k=>offer(k,'solo',money(prices['forest.'+k+'.adult']))).join('')}
    ${lang==="en"?"<small>Choose a pass to add it to your enquiry. Choose it again to remove it.</small>":""}<small>${tx.forestCommon}</small><small>${tx.forestOut}</small>
    <script type="module" src="${standUrl}"></script></div>`;
  transform(prefix+'tickets.html',s=>{
    const page=style(s);
    if(lang==='en')return insert(page,'<section class="inquiry card"',standalone);
    const start=page.indexOf('<div class="config-title">',page.indexOf('id="config-forest"'));
    const end=page.indexOf('<div class="age-title">',start);
    const afterTitle=page.indexOf('</div>',start)+6;
    const old=page.slice(afterTitle,end);
    const selector=old.match(/<div class="field"><label for="forestPackage">[\s\S]*?<\/select><\/div>/)?.[0];
    if(!selector||start<0||end<0)throw Error('Ticket picker changed for '+lang);
    const instructions=old.slice(0,old.indexOf(selector));
    return page.slice(0,afterTitle)+selector+standalone+`<details class="ltj-read"><summary>${tx.follow}</summary>${instructions}</details>`+page.slice(end);
  });
  transform(prefix+'day-tours.html',s=>{
    const action=s.match(/<a [^>]*data-contact-placement="two_days"[^>]*>/)?.[0];
    if(!action)throw Error('No localised contact gate for '+lang);
    const chat=action.replace('"two_days"','"shared_2027"').replace('<a ','<a class="ltj-chat" ');
    const leg=id=>`<fieldset class="ltj-leg"><legend>${tx[id]}</legend>${[['none',0],['local',5000],['cross',15000]].map(([k,v])=>`<label><input type="radio" name="ltj-${id}" value="${v}" ${v?'':'checked'}><span>${tx[k]}</span><b>${v?money(v):'—'}</b></label>`).join('')}</fieldset>`;
    const cards=lines.map((t,n)=>`<button type="button" data-j-route="${t.id}" aria-pressed="${n===0}"><img width="240" height="110" src="/assets/landscapes/${t.cover}-720.webp" alt=""><span>${t.name}</span><strong>${money(t.base)}</strong></button>`).join('');
    const section=`<section class="ltj" id="join-2027" aria-labelledby="ltj-title">
      <div class="ltj-row ltj-title"><h2 id="ltj-title"><span>2027</span> ${tx.title}</h2><a href="#two-days">${tx.package} →</a></div>
      <p class="ltj-intro">${tx.intro}</p>
      <noscript>${lines.map(t=>`<p>${t.name} · ${money(t.base)} / ${tx.solo} ${money(t.base+t.extra)} · ${tx.deadline}${t.lead}${tx.lead}<br>${t.meet}<br>${t.route}<br>${t.fees}</p>`).join('')}<p>${tx.condition}</p>${chat}${tx.chat}</a></noscript>
      <div id="ltj-app" hidden>
        <small>${tx.per}</small><div class="ltj-routes">${cards}</div>
        <div class="ltj-brief"><strong id="ltj-meet"></strong><span id="ltj-in"></span></div>
        <a class="ltj-skim" id="ltj-skim" href="#ltj-bill"><span id="ltj-running"></span><strong>${tx.jump} ↓</strong></a>
        <form id="ltj-form" autocomplete="off">
          <div class="ltj-settings">
            <div class="ltj-row"><h3>${tx.pax}</h3><b id="ltj-pax"></b></div>
            ${qty('adult',1)}
            <details id="ltj-ages"><summary>${tx.other}</summary>${['discount','senior','child'].map(k=>qty(k,0)).join('')}</details>
            <p id="ltj-error" role="alert" hidden>${tx.invalidCount}</p>
            <div class="ltj-section">
              <div class="ltj-row"><h3 id="ltj-pass-title">${tx.pass}</h3><small id="ltj-price-label"></small></div>
              <div id="ltj-passes" role="group" aria-labelledby="ltj-pass-title">${details}</div>
              <small id="ltj-common"></small><small id="ltj-warn"></small>
            </div>
            <details class="ltj-section" id="ltj-options"><summary><span id="ltj-opt-title"></span> <small id="ltj-opt-sum"></small></summary>
              <label class="ltj-check"><input type="checkbox" id="ltj-meal"><span>${tx.meal} · ${tx.eat}</span></label>
              <div id="ltj-hotels"><small>${tx.eachWay}</small><div class="ltj-legs">${leg('pick')}${leg('back')}</div><small>${tx.cab}</small></div>
            </details>
            <details class="ltj-read"><summary>${tx.detail}</summary>
              <p id="ltj-route"></p><p id="ltj-fees"></p><p>${tx.cost}</p><p>${tx.duration}</p><p>${tx.condition}</p>
            </details>
          </div>
          <div class="ltj-panel" id="ltj-bill">
            <div class="ltj-row"><h3 id="ltj-name"></h3><small>${tx.price} · KRW</small></div>
            <div id="ltj-lines"></div>
            <div class="ltj-total" aria-live="polite"><div class="ltj-row"><span id="ltj-caption"></span><strong id="ltj-sum"></strong></div>
              <small id="ltj-each"></small><div id="ltj-extra" class="ltj-row"><span id="ltj-one"></span><strong id="ltj-max"></strong></div></div>
            <div id="ltj-exclusions"></div>
            <div class="ltj-date">
              <div class="ltj-row"><label for="ltj-date">${tx.start}</label><small id="ltj-limit"></small></div>
              <input id="ltj-date" type="date" required max="2027-12-31">
              <div id="ltj-list"></div>
              <div class="ltj-row ltj-status"><small id="ltj-status" role="status">${tx.updating}</small><button type="button" id="ltj-refresh" aria-label="${tx.refresh}" title="${tx.refresh}">↻</button></div>
              <details id="ltj-flex"><summary>${tx.flexible}</summary><label for="ltj-last">${tx.end}</label><input id="ltj-last" type="date" max="2027-12-31"><small>${tx.info}</small></details>
            </div>
            <label class="ltj-check"><input type="checkbox" id="ltj-agree" required><span>${tx.agree}</span></label>
            <div class="ltj-actions"><button id="ltj-copy" type="submit">${tx.copy}</button>${chat}${tx.chat}</a></div>
            <small id="ltj-feedback" role="status">${tx.explainer}</small>
            <details id="ltj-review"><summary>${tx.manual}</summary><textarea id="ltj-text" aria-label="${html(tx.manual)}" rows="10" readonly></textarea></details>
            <a class="ltj-private" href="/${prefix}korean-guide.html">${tx.private}</a>
          </div>
        </form>
      </div>
      <script type="application/json" id="ltj-data">${json({lines,tx,lang,prices})}</script>
      <script src="/assets/supabase-config.js"></script><script type="module" src="${moduleUrl}"></script>
    </section>`;
    return insert(style(s),'<section class="lt-break" id="two-days"',section);
  });
}
// Preserve the single original operator console and its authentication.
fs.copyFileSync(path.join(repo,'redesign/public/assets/admin-join-2027.mjs'),path.join(site,'assets/admin-join-2027.mjs'));
transform('admin.html',s=>s.replace(/<script type="module" src="\/assets\/admin-route\.mjs[^"]*"/,'<script data-ltc-join-release type="module" src="/assets/admin-route.mjs?v=join-2027a"'));

