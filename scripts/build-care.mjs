import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {renderCarePage,CARE_KAKAO_URL} from '../redesign/care/render.mjs';
import {renderCarePrivacy} from '../redesign/care/privacy.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=path.join(root,'redesign/care');
const dist=path.join(root,'redesign/dist/client');
const manifestPath=path.join(root,'public-release-manifest.json');
const manifest=new Set(JSON.parse(fs.readFileSync(manifestPath,'utf8')));
function emit(relative,contents){
 for(const parent of [root,dist]){
  const file=path.join(parent,relative);fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,contents);
 }
 manifest.add(relative);
}
const assets=['care.css','care-form.mjs','care-validation.mjs','care-request.mjs','care-handoff.mjs','care-chat-handoff.mjs','care-pricing.mjs'];
const sourceFor=name=>name==='care-chat-handoff.mjs'?path.join(root,'redesign/src/chat-handoff.mjs'):name==='care-pricing.mjs'?path.join(root,'redesign/public/assets/care-pricing.mjs'):path.join(source,name);
const hash=crypto.createHash('sha256');
for(const name of ['render.mjs','education.mjs','workflow.mjs','privacy.mjs','refinement.css',...assets])hash.update(fs.readFileSync(sourceFor(name)));
const images=fs.readdirSync(path.join(source,'images')).filter(name=>name.endsWith('.svg')).sort();
for(const name of images)hash.update(fs.readFileSync(path.join(source,'images',name)));
const version=hash.digest('hex').slice(0,12);
for(const name of images)emit('care/assets/images/'+name,fs.readFileSync(path.join(source,'images',name)));
for(const name of assets){
 let text=fs.readFileSync(sourceFor(name),'utf8');
 if(name==='care.css')text+='\n'+fs.readFileSync(path.join(source,'refinement.css'),'utf8');
 text=text.replaceAll("'../public/assets/care-pricing.mjs'",`'./care-pricing.mjs?v=${version}'`);
 for(const dependency of assets.filter(file=>file.endsWith('.mjs')))text=text.replaceAll(`'./${dependency}'`,`'./${dependency}?v=${version}'`);
 emit('care/assets/'+name,text);
}
// The public estimate and existing staff quote share one source of customer
// reference tiers. No supplier costs, margins or customer records are emitted.
emit('assets/care-pricing.mjs',fs.readFileSync(sourceFor('care-pricing.mjs'),'utf8'));
emit('assets/admin-care-quote.mjs',fs.readFileSync(path.join(root,'redesign/public/assets/admin-care-quote.mjs'),'utf8').replaceAll("'./care-pricing.mjs'",`'./care-pricing.mjs?v=${version}'`));
for(const language of ['ko','zh']){
 let html=renderCarePage(language)
  .replaceAll('/care/assets/care.css"',`/care/assets/care.css?v=${version}"`)
  .replaceAll('/care/assets/care-form.mjs"',`/care/assets/care-form.mjs?v=${version}"`)
  .replaceAll('/care/assets/care-handoff.mjs"',`/care/assets/care-handoff.mjs?v=${version}"`);
 for(const name of images)html=html.replaceAll(`/care/assets/images/${name}"`,`/care/assets/images/${name}?v=${version}"`);
 // The owner authorized this one plain contact link; SDKs, trackers and
 // private information in external URLs remain outside the Care release.
 const integrationCheck=html.replaceAll(`href="${CARE_KAKAO_URL}"`,'');
 if(/googletagmanager|google-analytics|kakao\.com|chatgpt|type="file"|\/signin-with-chatgpt|\/api\//i.test(integrationCheck))throw Error('Care contains an unsupported public integration');
 emit(language==='zh'?'care/zh/index.html':'care/index.html',html);
 const privacy=renderCarePrivacy(language).replaceAll('/care/assets/care.css"',`/care/assets/care.css?v=${version}"`);
 emit(language==='zh'?'care/zh/privacy/index.html':'care/privacy/index.html',privacy);
}
// The unlisted quote has its own payload. Never link it from the public intake.
emit('care/quote/index.html',fs.readFileSync(path.join(source,'quote.html'),'utf8')
 .replaceAll('/care/assets/care.css"',`/care/assets/care.css?v=${version}"`));
fs.writeFileSync(manifestPath,JSON.stringify([...manifest].sort(),null,2)+'\n');
console.log(`Care public consultation and privacy: 2 languages; version ${version}; original inquiry ledger.`);

