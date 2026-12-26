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
const css=stage('tours.css'),moduleUrl=stage('tours.mjs');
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
  transform(prefix+'day-tours.html',s=>{
    const action=s.match(/<a [^>]*data-contact-placement="two_days"[^>]*>/)?.[0];
    if(!action)throw Error('No localised contact gate for '+lang);
    const chat=action.replace('"two_days"','"shared_2027"').replace('<a ','<a class="ltj-chat" ');
    const select=(id,label,options)=>`<label>${label}<select id="ltj-${id}">${options.map(([value,title])=>`<option value="${value}">${title}</option>`).join('')}</select></label>`;
    const trip=[[0,tx.none],[5000,tx.local],[15000,tx.cross]];
    const cards=lines.map((t,n)=>`<button type="button" data-j-route="${t.id}" aria-pressed="${n===0}"><img width="240" height="110" loading="lazy" src="/assets/landscapes/${t.cover}-720.webp" alt=""><span>${t.name}</span><strong>${money(t.base)}</strong></button>`).join('');
    const section=`<section class="ltj" id="join-2027" aria-labelledby="ltj-title">
      <div class="ltj-heading"><div><b>${tx.entry}</b><h2 id="ltj-title">${tx.title}</h2></div><a href="#two-days">${tx.package} →</a></div>
      <p>${tx.intro}</p>
      <noscript>${lines.map(t=>`<p>${t.name} · ${money(t.base)} / ${tx.solo} ${money(t.base+t.extra)} · ${tx.deadline}${t.lead}${tx.lead}<br>${t.meet}<br>${t.route}<br>${t.fees}</p>`).join('')}<p>${tx.condition}</p>${chat}${tx.chat}</a></noscript>
      <div id="ltj-app" hidden>
        <div class="ltj-caption">${tx.per} · KRW</div>
        <div class="ltj-routes">${cards}</div>
        <div class="ltj-body">
          <div class="ltj-plan">
            <div aria-live="polite"><h3 id="ltj-name"></h3><strong id="ltj-meet"></strong>
            <p id="ltj-route"></p><p id="ltj-fees"></p><a id="ltj-prices" href="/${prefix}tickets.html#reservation" target="_blank" rel="noopener">${tx.priceLink} ↗</a><p id="ltj-solo"></p></div>
            <div class="ltj-live">
              <div class="ltj-heading"><h3>${tx.live}</h3><button type="button" id="ltj-refresh">${tx.refresh}</button></div>
              <div id="ltj-list"></div><p id="ltj-status" role="status">${tx.updating}</p><small>${tx.note}</small>
            </div>
            <p>${tx.condition}</p><a href="/${prefix}korean-guide.html">${tx.private}</a>
            <details><summary>${tx.terms}</summary><p>${tx.cost}</p><p>${tx.duration}</p></details>
          </div>
          <form id="ltj-form">
            <strong id="ltj-limit"></strong><p>${tx.info}</p>
            <div class="ltj-fields">
              <label>${tx.start}<input id="ltj-date" type="date" required max="2027-12-31"></label>
              <label>${tx.end}<input id="ltj-last" type="date" max="2027-12-31"></label>
              <label>${tx.pax}<input id="ltj-count" type="number" min="1" max="99" step="1" required inputmode="numeric" value="1"></label>
              ${select('ticket',tx.ticket,[[0,tx.tk0],[1,tx.tk1],[2,tx.tk2]])}
              ${select('meal',tx.meal,[[0,tx.none],[15000,tx.eat]])}
            </div>
            <div id="ltj-hotels"><div class="ltj-fields">${select('pick',tx.pick,trip)}${select('back',tx.back,trip)}</div><small>${tx.cab}</small></div>
            <div class="ltj-total" aria-live="polite"><div><span>${tx.sum}</span><strong id="ltj-sum"></strong></div><p id="ltj-extra"></p><small>${tx.excluded}</small></div>
            <label class="ltj-consent"><input type="checkbox" id="ltj-agree" required><span>${tx.agree}</span></label>
            <div class="ltj-actions"><button id="ltj-copy" type="submit">${tx.copy}</button>${chat}${tx.chat}</a></div>
            <p id="ltj-feedback" role="status"></p>
            <details id="ltj-review"><summary>${tx.manual}</summary><textarea id="ltj-text" aria-label="${html(tx.manual)}" rows="9" readonly></textarea></details>
          </form>
        </div>
      </div>
      <script type="application/json" id="ltj-data">${json({lines,tx,lang})}</script>
      <script src="/assets/supabase-config.js"></script><script type="module" src="${moduleUrl}"></script>
    </section>`;
    return insert(style(s),'<section class="lt-break" id="two-days"',section);
  });
}
// Preserve the single original operator console and its authentication.
fs.copyFileSync(path.join(repo,'redesign/public/assets/admin-join-2027.mjs'),path.join(site,'assets/admin-join-2027.mjs'));
transform('admin.html',s=>s.replace(/<script type="module" src="\/assets\/admin-route\.mjs[^"]*"/,'<script data-ltc-join-release type="module" src="/assets/admin-route.mjs?v=join-2027a"'));

