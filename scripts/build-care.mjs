import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {renderCarePage} from '../redesign/care/render.mjs';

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
const assets=['care.css','care-form.mjs','care-validation.mjs'];
const hash=crypto.createHash('sha256');
for(const name of ['render.mjs',...assets])hash.update(fs.readFileSync(path.join(source,name)));
const version=hash.digest('hex').slice(0,12);
for(const name of assets){
 let text=fs.readFileSync(path.join(source,name),'utf8');
 if(name==='care-form.mjs')text=text.replace("'./care-validation.mjs'",`'./care-validation.mjs?v=${version}'`);
 emit('care/assets/'+name,text);
}
for(const language of ['ko','zh']){
 const html=renderCarePage(language)
  .replaceAll('/care/assets/care.css"',`/care/assets/care.css?v=${version}"`)
  .replaceAll('/care/assets/care-form.mjs"',`/care/assets/care-form.mjs?v=${version}"`);
 if(/googletagmanager|google-analytics|pf\.kakao\.com|chatgpt|type="file"|\/signin-with-chatgpt|\/api\//i.test(html))throw Error('Care contains an unsupported public integration');
 emit(language==='zh'?'care/zh/index.html':'care/index.html',html);
}
fs.writeFileSync(manifestPath,JSON.stringify([...manifest].sort(),null,2)+'\n');
console.log(`Care public consultation: 2 languages; version ${version}; original inquiry ledger.`);
