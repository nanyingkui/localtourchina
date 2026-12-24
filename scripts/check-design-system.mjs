import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const raw=read('redesign/design-system/tokens.json'),tokens=JSON.parse(raw);
const contract=JSON.parse(read('redesign/design-system/contract.json'));
assert.equal(tokens.version,contract.version,'Design tokens require a versioned decision.');
assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),contract.tokensSHA256,'Design tokens changed without updating the explicit design contract.');
const design=read('DESIGN.md'),agent=read('AGENTS.md');
assert.ok(design.includes('version: "'+tokens.version+'"'));
assert.ok(agent.includes('Fixed homepage design language (2026-12-10)'));
for(const key of ['action','ink','selected','canvas','muted','line'])assert.ok(design.includes(tokens.colors[key]),'Design documentation matches '+key);
const styles=read('redesign/brand-upgrade/journey-design.css');
assert.doesNotMatch(styles,/#(?:[0-9a-f]{3}){1,2}\b|rgba?\(/i,'Governed UI CSS must reference semantic tokens.');
const prefixes={colors:'color',spacing:'space',radius:'radius',motion:'motion',layout:'layout',type:'type',shadow:'shadow'};
const vars=new Set(Object.entries(prefixes).flatMap(([g,p])=>Object.keys(tokens[g]).map(k=>'--lt-'+p+'-'+k)));
const expectedTokens='/* Generated from redesign/design-system/tokens.json. Do not edit. */\n:root{\n'+Object.entries(prefixes).flatMap(([g,p])=>Object.entries(tokens[g]).map(([k,v])=>'  --lt-'+p+'-'+k+':'+v+';')).join('\n')+'\n}\n';
const expectedRuntime=read('redesign/brand-upgrade/homepage-planner.js');
const expectedDigest=crypto.createHash('sha256').update(expectedTokens).update(styles).update(expectedRuntime).digest('hex').slice(0,12);
for(const [,name]of styles.matchAll(/var\((--lt-[\w-]+)/g))assert.ok(vars.has(name),'Unknown token '+name);
const lum=hex=>hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>{const v=[lum(a),lum(b)].sort((a,b)=>a-b);return(v[1]+.05)/(v[0]+.05);};
const pairs=[['ink','canvas'],['muted','canvas'],['on-action','action-compact'],['link','selected'],['accent-text','accent-surface']];
const contrasts=Object.fromEntries(pairs.map(([a,b])=>{const value=ratio(tokens.colors[a],tokens.colors[b]);assert.ok(value>=4.5,a+'/'+b+' contrast');return[a+'/'+b,Number(value.toFixed(2))];}));
assert.ok(ratio(tokens.colors['on-action'],tokens.colors.action)>=3,'Large bold primary action contrast');
assert.ok(styles.includes('font-size:19px!important;font-weight:700!important'),'Reference coral is restricted to large bold action text');
assert.ok(styles.includes('prefers-reduced-motion:reduce'));
assert.doesNotMatch(styles,/animation[^;{}]*\binfinite\b|scroll-snap-type:[^;]*mandatory/);
// Compatibility URLs intentionally have no application theme or media. Validate
// their complete navigation boundary before excluding them from UI checks.
function isSafeCompatibilityRedirect(name,html){
 if(!html.includes('data-compatibility-redirect'))return false;
 assert.match(name,/^(?:(?:(?:zh|en)\/)?(?:free-travel|booking|multi-booking)\.html|sanya-catalog\.html)$/,'Only explicitly retired service/catalogue pages may use this compatibility marker.');
 const target='/'+name.replace(/free-travel\.html$/,'services.html').replace(/(?:booking|multi-booking|sanya-catalog)\.html$/,'products.html');
 const defaultHash=name==='sanya-catalog.html'?'#sanya':'';
 const fragment=defaultHash?'(location.hash||'+JSON.stringify(defaultHash)+')':'location.hash';
 const expectedCanonical='https://localtourchina.com'+target;
 const canonicals=[...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
 assert.equal(canonicals.length,1,name+' declares one canonical target');
 assert.equal(canonicals[0][1],expectedCanonical,name+' canonical stays on the fixed local service destination');
 assert.match(html,/<meta name="robots" content="noindex,follow">/,name+' is not a duplicate indexed landing');
 const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)];
 assert.equal(scripts.length,1,name+' has only the compatibility navigation script');
 assert.equal(scripts[0][1],'location.replace('+JSON.stringify(target)+'+location.search+'+fragment+');',name+' carries queries and fragments only to the fixed local target');
 const body=html.match(/<body>([\s\S]*?)<\/body>/)?.[1];
 assert.ok(body,name+' has a visible fallback document');
 assert.match(body,/<noscript>/,name+' explains navigation without JavaScript');
 const links=[...body.matchAll(/<a\b[^>]*href="([^"]+)"/g)];
 assert.equal(links.length,1,name+' offers one unambiguous fallback action');
 assert.equal(links[0][1],target+defaultHash,name+' fallback uses the same local destination');
 assert.doesNotMatch(html,/data-journey-design|data-visitor-flow|data-moments-script|data-rail-script|<form|<iframe|<img|<video|<script[^>]+src=|http-equiv=["']refresh/i,name+' remains a lightweight navigation document');
 return true;
}
for(const prefix of ['','zh/','en/'])for(const page of contract.scope){
 const html=read(prefix+page);
 if(isSafeCompatibilityRedirect(prefix+page,html))continue;
 assert.match(html,/<body[^>]*class="[^"]*\bltc-wanderlog\b/);
 const tokenLink=html.match(/<link data-journey-design[^>]*href="([^"]*tokens.css)"/)?.[1];
 const styleLink=html.match(/<link data-journey-design[^>]*href="([^"]*journey-design.css)"/)?.[1];
 assert.ok(tokenLink&&styleLink,prefix+page+' gets the theme');
 assert.ok(html.indexOf(styleLink)>html.lastIndexOf('data-calm-style'),prefix+page+' final token layer');
 assert.ok(fs.existsSync(path.join(root,tokenLink)));
 assert.ok(fs.existsSync(path.join(root,styleLink)));
 assert.ok(tokenLink.includes('/'+expectedDigest+'/'),'Built assets must use the current source digest.');
 assert.equal(read(tokenLink.slice(1)),expectedTokens,'Published token content must match the canonical source.');
 assert.equal(read(styleLink.slice(1)),styles,'Published theme CSS must match current source.');
 if(page==='index.html'){
  assert.match(html,/data-home-planner-data/);
  assert.match(html,/data-home-planner-runtime/);
  const runtime=html.match(/<script data-home-planner-runtime[^>]*src="([^"]+)"/)?.[1];
  assert.ok(runtime?.includes('/'+expectedDigest+'/'),'Homepage runtime must use the current source digest.');
  assert.equal(read(runtime.slice(1)),expectedRuntime,'Published planner runtime must match current source.');
  assert.doesNotMatch(html,/(?:src|href)="[^"]*Wanderlog iOS/);
 }
}
const flow=read('redesign/brand-upgrade/visitor-flow.js');
const flowId=crypto.createHash('sha256').update(flow).digest('hex').slice(0,12);
let governedPages=0;
for(const name of JSON.parse(read('public-release-manifest.json'))){
 if(!name.endsWith('.html') || name==='admin.html'|| /^(?:app\/preview|assets)\//.test(name))continue;
 const html=read(name);
 if(isSafeCompatibilityRedirect(name,html))continue;
 if(/http-equiv=["']refresh/i.test(html))continue;
 if(name.startsWith('care/')){
  assert.match(html,/<body class="care-page">/, name);
  assert.match(html,/<link rel="stylesheet" href="\/care\/assets\/care\.css\?v=[a-f0-9]{12}"/,name);
  assert.ok(fs.existsSync(path.join(root,'care/assets/care.css')));
  assert.doesNotMatch(html,/data-journey-design|data-rail-script|data-rail-style/,name);
  continue;
 }
 const base='/assets/journey-design/'+expectedDigest+'/';
 for(const file of ['tokens.css','journey-design.css']){
  assert.ok(html.includes('data-journey-design rel="stylesheet" href="'+base+file+'"'),name+' needs '+file);
 }
 assert.match(html,/<body[^>]*class="[^"]*\b(?:ltc-wanderlog|lt-support)\b/,name);
 if(html.includes('ltc-journey-header'))assert.ok(html.includes('data-visitor-flow defer src="'+base+'visitor-flow-'+flowId+'.js"'),name);
 if(/^(?:(?:zh|en)\/)?(?:trips|index)\.html$/.test(name)){
  assert.equal((html.match(/data-fare-nights="/g)||[]).length,9,name);
  assert.equal((html.match(/data-group-count="/g)||[]).length,11,name);
 }
 governedPages++;
}
console.log(JSON.stringify({designVersion:tokens.version,governedPages,contrasts,rule:'single token source and versioned design contract'}));
