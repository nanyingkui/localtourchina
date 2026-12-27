// Release step. Overlay only the reviewed product entry points, never customer data.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {tours,copy,locales} from '../redesign/join-2027/content.mjs';
import {finishPage} from '../redesign/join-2027/finish.mjs';
import {packageStore} from '../redesign/join-2027/packages.mjs';
import {identity,symbol} from '../redesign/join-2027/identity.mjs';
const repo=fileURLToPath(new URL('../',import.meta.url));
const site=path.join(repo,'_site');
const asset=file=>path.join(repo,'redesign/join-2027',file);
const html=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const json=v=>JSON.stringify(v).replaceAll('<','\\u003c');
function stage(file,buf=fs.readFileSync(asset(file))) {
  const id=createHash('sha256').update(buf).digest('hex').slice(0,12);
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
  const app=identity(i);
  const prefix=lang==='ko'?'':lang+'/';
  const tx=Object.fromEntries(Object.entries(copy).map(([k,v])=>[k,v[i]]));
  const money=n=>'₩'+n.toLocaleString('en-US');
  const lines=tours.map(t=>({...t,name:t.name[i],route:t.route[i],fees:t.fees[i],meet:t.meet[i]}));
  const link=(slug='')=>'/'+prefix+'day-tours.html'+(slug?'?join='+slug:'')+'#join-2027';
  const hours={forest:'6–7',tianmen:'4–5',canyon:'7–8',furong:'7'};
  const glyph={
    person:'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M17 10l2 2 4-5',
    pass:'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4Z M15 5v3m0 3v2m0 3v3',
    check:'m5 12 4 4 10-10',plus:'M5 12h14M12 5v14',close:'M6 6l12 12M18 6L6 18',
    arrow:'M4 12h16m-6-6 6 6-6 6',shield:'M12 3 4 6v5q0 6 8 10 8-4 8-10V6Z M8 12l3 3 5-6',
    pin:'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12 M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    date:'M3 6h18v15H3ZM3 11h18M7 3v5M17 3v5M7 16h3',
    clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l4 2',
    map:'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2ZM9 3v16M15 5v16',
    refresh:'M20 6v5h-5M4 18v-5h5M5 9a8 8 0 0 1 15 2M4 13a8 8 0 0 0 15 2'
  };
  const icon=id=>`<svg aria-hidden="true" class="lu-icon lu-${id}" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${glyph[id]}"/></svg>`;
  const perks=`<div class="lu-perks"><span>${icon('person')}${tx.aloneOK}</span><span>${icon('pass')}${tx.optionalTicket}</span><span>${icon('shield')}${tx.noShop}</span></div>`;
  const photos={forest:'travel-scenes/f01-2c81a1ed52-840',tianmen:'travel-scenes/t03-dbac54c77e-840',canyon:'landscapes/bridge-720',furong:'landscapes/falls-720'};
  const pic=t=>`<img loading="lazy" width="360" height="230" src="/assets/${photos[t.id]}.webp" alt="">`;
  const cards=choose=>`<div class="lu-cards">${lines.map(t=>{
    const tag=choose?'button':'a',attr=choose?`type="button" data-j-route="${t.id}" aria-pressed="false"`:`href="${link(t.id)}"`;
    return `<${tag} class="lu-card" ${attr}><span class="lu-photo">${pic(t)}
      <span class="lu-duration">${icon('clock')}${hours[t.id]}${tx.timeUnit}</span>
      <span class="lu-mark">${choose?icon('plus')+icon('check'):icon('arrow')}</span></span>
      <span class="lu-text">${t.id==='forest'?`<span class="lu-tag">${tx.recommend}</span>`:''}<b>${t.name}</b><span class="lu-hook">${tx[t.id+'Hook']}</span>
      <strong>${money(t.base)}</strong></span></${tag}>`;
  }).join('')}</div>`;
  const bundle=money(lines[0].base+lines[1].base);
  const pair=choose=>choose?`<div class="lu-pair lai-duo">
      ${app.art}<div class="lai-duo-copy"><b>${symbol('sparkle')}${tx.pair}</b>
      <span><strong>${bundle}</strong> · ${tx.each} · ${tx.compact}</span><small>${tx.ownShort}</small>
      <button type="button" id="ltj-pair">${tx.both}${icon('plus')}</button></div>
    </div>`:`<a class="lai-suggestion" href="${link('forest,tianmen')}">${symbol('sparkle')}<span><b>${tx.pair} · <span class="lp-amount">${bundle}</span></b><small>${tx.per}</small></span>${symbol('right')}</a>`;
  const entry=`<section class="lu-entry" aria-labelledby="lu-title">
    ${pair(false)}<div class="lu-top"><h2 id="lu-title">${app.labels.overview}</h2>
      <a href="${link()}">${tx.see} ${icon('arrow')}</a>${app.view}</div>
    ${perks}<p class="lu-rate">${tx.per}</p>${cards(false)}</section>`;
  transform(prefix+'index.html',s=>{
    const from=s.indexOf('<section class="lt-opening"'),end=s.indexOf('<section class="ed-shell wl-home-top"');
    if(from<0||end<=from)throw Error('Missing home feature for '+lang);
    // Retain the original film, playback controls and deep links in the stories section.
    const film=s.slice(from,end).replace(/<h1 id="cloud-title">([^<]+)<\/h1>/,'<h2 id="cloud-title">$1</h2>')
      .replace('loading="eager" fetchpriority="high"','loading="lazy"');
    return insert(style(s.slice(0,from)+app.hero+entry+s.slice(end)),'<!-- local-films:start -->',film);
  });
  transform(prefix+'services.html',s=>insert(style(s),'<section class="calm-service-grid"',app.filter)
    .replace(/(<a class="calm-service-option" href="[^"]*day-tours\.html)">\s*<h2>[^<]+<\/h2>/,`$1#two-days"><h2>${tx.legacy}</h2>`)
    .replace(/(<section class="calm-service-grid"[^>]*>)/,`$1<a class="calm-service-option lai-shared" href="${link()}"><h2>${tx.joined}</h2><p>${tx.flexibleDays}</p><span class="calm-option-action">${app.labels.start}</span></a>`)
    .replace(/(<section class="calm-service-grid"[\s\S]*?<\/section>)/,`$1${entry}`));
  for(const t of lines){
    const file=prefix+(prefix?'tours/':'day-')+t.id+'.html';
    transform(file,s=>insert(style(s),'<section class="jd-detail-intro">',`<aside class="lu-alt"><a href="${link(t.id)}">${pic(t)}<span><b>${tx.joined} · ${money(t.base)}</b><small>${tx.per}</small><small>${tx.notice}</small></span>${icon('arrow')}</a></aside>`));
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
    return `${control} class="ltj-pass" data-key="${key}">${key==='all'?`<span class="lu-feature"><img loading="lazy" width="480" height="110" src="/assets/travel-scenes/f03-2cd6abe9d0-480.webp" alt=""><span>${tx.most}<b>${tx.standInfo}</b></span></span>`:''}<span class="ltj-pass-main">
       ${scope==='solo'?'<span class="ltj-dot"></span>':`<input type="radio" name="ltj-pass-${scope}" value="${key}" ${['own','site'].includes(key)?'checked':''}>`}
       <span class="ltj-name">${title} ${passLabel(key)}</span><strong data-price>${price}</strong></span>
       <span class="ltj-desc">${desc}</span>${key==='all'?`<span class="ltj-diff" data-diff>${scope==='solo'?tx.diff+' +'+money(prices['forest.all.adult']-prices['forest.two.adult']):''}</span>`:''}
       </${scope==='solo'?'button':'label'}>`;
  }
  const groups={forest:['all','two','basic','own'],tianmen:['escalator','tBasic','own'],canyon:['seven','own'],furong:['site']};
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
    const party=`<div class="lu-party">${qty('adult',2)}<details><summary>${tx.other}</summary>${['discount','senior','child'].map(k=>qty(k,0)).join('')}</details></div>`;
    const templates=lines.map(t=>{
      const rail=t.id==='furong',forest=t.id==='forest';
      const transfers=rail?'':`<small>${tx.eachWay} · ${tx.cab}</small><div class="ltj-legs">${leg('pick')+leg('back')}</div>`;
      const pass=groups[t.id].map(k=>offer(k,t.id)).join('');
      const form=`<article class="lu-day" data-route="${t.id}">
        <header class="lu-day-title">${pic(t)}<div><h3>${t.name}</h3><small data-day-rate></small></div>
        <button type="button" data-remove aria-label="${tx.removeTrip} · ${t.name}">${icon('close')}</button></header>
        <div class="lu-meet">${icon('pin')}<span>${t.meet}</span></div>
        <div class="lu-slot">
          <label class="lu-date"><span><b>${t.name}</b><small>${tx.deadline}${t.lead}${tx.lead}</small></span>
          <input type="date" aria-label="${t.name} · ${tx.start}" data-start required max="2027-12-31"></label>
          <div class="lu-dates" data-feed></div>
          <small class="lu-warning" data-warning role="status"></small>
        </div>
        <button type="button" class="lu-reschedule" data-reschedule>${icon('date')}<span></span></button>
        <details class="lu-adjust"><summary data-adjust>${tx.changes}</summary><details class="lu-flex"><summary>${tx.flexible}</summary><label>${tx.end}<input type="date" data-last max="2027-12-31"></label><small>${tx.info}</small></details>
        <label class="ltj-check"><input type="checkbox" data-own-pax>${tx.myPax}</label>
        <div data-override hidden>${party}</div></details>
        <details class="lu-tickets" ${forest?'open':''}><summary>${icon('pass')}${tx.pass}<span data-chosen></span></summary>
        ${rail?'':`<small>${tx.partyRates}${forest?' · '+tx.forestCommon:''}</small>`}
        ${pass}<small data-pass-warning></small></details>
        <details class="lu-options"><summary>${rail?tx.meal:tx.options}<span data-options></span></summary>
          <label class="ltj-check"><input type="checkbox" data-meal><span>${tx.meal} · ${tx.eat}</span></label>${transfers}</details>
        <details class="lu-details"><summary>${tx.incl} · ${tx.exclude}</summary><p>${t.route}</p><small>${t.fees}</small></details>
        <small class="lu-out">${tx[t.id+'Out']}</small>
        ${forest?`<div data-repeat><button class="lu-light" type="button" data-add-park>${icon('plus')}${tx.repeat}</button><small>${tx.repeatNote}</small></div>`:''}
        </article>`;
      return `<template id="ltj-template-${t.id}">${form.replace(/(for|id|name)="ltj-/g,'$1="ltj-UID-'+t.id+'-')}</template>`;
    }).join('');
    const shared=`<section class="ltj" id="join-2027" aria-labelledby="home-services-title">
      <span id="free-options"></span><div class="lu-top"><div><span class="lu-kicker">${tx.where}</span><h1 id="home-services-title">${tx.title}</h1></div>
      <div class="lu-tabs" role="group" aria-label="${tx.mode}"><button type="button" id="ltj-join" aria-controls="ltj-app" aria-pressed="true">${tx.joined}</button>
      <button type="button" id="ltj-private" aria-controls="ltj-private-panel" aria-pressed="false">${tx.exclusive}</button></div></div>
      <noscript>${lines.map(t=>`<p>${t.name} · ${money(t.base)} / ${tx.solo} ${money(t.base+t.extra)} · ${tx.deadline}${t.lead}${tx.lead}<br>${t.meet}<br>${t.route}<br>${t.fees}</p>`).join('')}<p>${tx.condition}</p>${chat}${tx.chat}</a></noscript>
      <div id="ltj-app" hidden>
        ${pair(true)}${perks}<div class="lu-top lu-copy"><div><h2>${tx.flexibleDays}</h2><span>${tx.per}</span></div>${app.view}</div>
        ${cards(true)}
        <div class="lu-strip">${icon('map')}${tx.fixed}</div>
        <form id="ltj-form" hidden novalidate>
          <div class="ltj-settings">
            <div class="lu-box" id="ltj-party"><div class="ltj-row"><h3>${tx.pax}</h3><small>${tx.sharedPax}</small></div>${party}</div>
            <div class="lu-box" id="ltj-schedule">
              <div class="ltj-row"><h3>${tx.chooseDays}</h3><small>${tx.calendarHelp}</small></div>
              <div id="ltj-calendar"></div>
              <div class="ltj-row ltj-status"><small id="ltj-status" role="status">${tx.updating}</small><button type="button" id="ltj-refresh" aria-label="${tx.refresh}">${icon('refresh')}</button></div>
            </div>
            <div id="ltj-days"></div>
            <a href="#join-2027" class="lu-light">${icon('plus')}${tx.startOver}</a>
          </div>
          <aside id="ltj-bill" class="lu-box" tabindex="-1">
            <div class="ltj-row"><h3>${tx.mine}</h3><small id="ltj-count"></small></div>
            <div id="ltj-lines"></div>
            <div class="ltj-row ltj-total" aria-live="polite"><b>${tx.joinedCost}</b><strong id="ltj-sum"></strong></div>
            <div id="ltj-extra" hidden><div class="ltj-row"><span>${tx.plusAll}</span><b id="ltj-max"></b></div><small>${tx.split}</small></div>
            <small id="ltj-exclusions">${tx.taxes}</small>
            <small class="lu-warning" role="alert" id="ltj-error"></small>
            <label class="ltj-check"><input type="checkbox" id="ltj-agree" required><span>${tx.agree}</span></label>
            <div class="ltj-actions"><button id="ltj-copy" type="submit">${tx.copy}</button>${chat.replace('<a ','<a id="ltj-chat" ')}${tx.chat}</a></div>
            <small id="ltj-feedback" role="status">${tx.explainer}</small>
            <details id="ltj-review"><summary>${tx.manual}</summary><textarea id="ltj-text" aria-label="${html(tx.manual)}" rows="10" readonly></textarea></details>
          </aside>
          <div id="ltj-dock"><div><small id="ltj-mini"></small><b id="ltj-running"></b></div><button type="button" id="ltj-next"></button></div>
        </form>
        <div class="lu-toast" id="ltj-undo" hidden><span role="status">${tx.removed}</span><button type="button">${tx.undo}</button></div>
        <details class="lu-rules"><summary>${tx.rules}</summary><p>${tx.condition}</p><p>${tx.duration}</p><p>${tx.cost}</p><p>${tx.cab}</p><small>${tx.when}</small></details>
      </div>
      ${templates}<script type="application/json" id="ltj-data">${json({lines,tx,lang,prices})}</script>
      <script src="/assets/supabase-config.js"></script><script type="module" src="${moduleUrl}"></script>
    </section>`;
    const from=s.indexOf('<header class="calm-hub-intro">'),first=s.indexOf('<section class="lt-break" id="two-days"'),end=s.indexOf('<aside class="calm-hub-help"');
    if(from<0||first<=from||end<=first)throw Error('Private tours layout changed');
    const title=tx.tourPage+' | 로투차 LocalTour China';
    const pageHead=s.slice(0,from)
      .replace(/<title>[^<]+<\/title>/,`<title>${html(title)}</title>`)
      .replace(/(<meta property="og:title" content=")[^"]+/,`$1${html(title)}`)
      .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]+/g,`$1${html(tx.tourDescription)}`)
      .replace(/(<span aria-current="page">)[^<]+(<\/span><\/li><\/ol><\/nav>)/,`$1${tx.shortTours}$2`);
    return style(pageHead+shared+`<div id="ltj-private-panel"><p class="lu-private-label">${tx.privateHint}</p>`+s.slice(first,end)+'</div>'+s.slice(end));
  });
}
// Preserve the single original operator console and its authentication.
fs.copyFileSync(path.join(repo,'redesign/public/assets/admin-join-2027.mjs'),path.join(site,'assets/admin-join-2027.mjs'));
transform('admin.html',s=>s.replace(/<script type="module" src="\/assets\/admin-route\.mjs[^"]*"/,'<script data-ltc-join-release type="module" src="/assets/admin-route.mjs?v=join-2027b"'));


// LOTUCHA AI 1.4.1 · Keep the separate traveler PWA, Care and account shells intact.
const stays={css:stage('packages.css'),js:stage('package-picker.mjs')};
const theme=stage('lotucha.css'),controls=stage('public-ui.mjs'),mark=stage('mark.svg');
for(const name of JSON.parse(fs.readFileSync(path.join(repo,'public-release-manifest.json'),'utf8'))){
  if(!name.endsWith('.html')||/^(?:zh\/|en\/)?(?:admin|app\/|care\/|account|inquiry-status|privacy|lotucha\/|auth|support)/.test(name))continue;
  const file=path.join(site,name);
  if(!fs.existsSync(file))continue;
  const source=fs.readFileSync(file,'utf8');
  if(!/<body[^>]*\bltc-wanderlog\b/.test(source)||!source.includes('data-journey-design')||source.includes('data-lotu-app'))continue;
  const locale=locales.indexOf(name.split('/')[0]);
  const i=locale===-1?0:locale;
  const page=insert(source,'</head>',`<link rel="stylesheet" data-lotu-app="1.4.1" href="${theme}">`)
    .replace(/(<div class="lt-nav-quick"[^>]*>\s*)<a href="([^"]*day-tours\.html)">[^<]*<\/a>/g,
      `$1<a href="$2#join-2027">${copy.joined[i]}</a><a href="$2#two-days">${copy.legacy[i]}</a>`)
    .replace(/(<h2 id="wl-home-title">)[^<]+/,`$1${copy.hotelTrips[i]}`)
    .replace(/(<div class="lt-duo"[^>]*>\s*<strong>)[^<]+/g,`$1${copy.legacy[i]}`)
    .replace(/(<a data-pair-link [^>]+>)[^<]+/g,`$1${copy.legacy[i]} →`);
  fs.writeFileSync(file,packageStore(identity(i).wrap(page,name,controls,mark),name,i,stays));
}
// All public HTML in the release, including pages with a separate navigation shell.
const visualAssets={
  sheet:stage('finish.css'),motion:stage('motion.mjs'),
  preview:fs.readFileSync(asset('preview.css'),'utf8')
};
for(const name of JSON.parse(fs.readFileSync(path.join(repo,'public-release-manifest.json'),'utf8'))){
  if(!name.endsWith('.html')||name==='admin.html')continue;
  const file=path.join(site,name);
  if(!fs.existsSync(file))continue;
  const before=fs.readFileSync(file,'utf8');
  const after=finishPage(before,name,visualAssets);
  if(before!==after)fs.writeFileSync(file,after);
}
// Refresh only the existing operator module chain after adding optional revisit slots.
for(const [name,before,after] of [['admin-route.mjs','admin.js?v=join-2027a','admin.js?v=join-2027b'],['admin.js','admin-join-2027.mjs?v=1','admin-join-2027.mjs?v=2']]){
  const file=path.join(site,'assets',name);
  fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace(before,after));
}
