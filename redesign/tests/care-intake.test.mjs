import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateCareInput,validReceipt,chinaToday,maxTravelDate} from '../care/care-validation.mjs';
import {renderCarePage} from '../care/render.mjs';
import {inquirySummary} from '../public/assets/admin-workspace.mjs';

const now=new Date('2026-11-29T16:30:00Z');
const base={language:'ko',city:'상하이',date:'2026-12-10',date_unknown:false,service:'interpretation',people:'2',customer_name:'홍길동',email:'CARE-TEST@EXAMPLE.INVALID',privacy_consent:true,crossborder_consent:true};

test('Care accepts actual China cities without a hard-coded city limit',()=>{
 for(const city of ['상하이','上海','延边朝鲜族自治州','乌鲁木齐','南京']){
  const value=validateCareInput({...base,city},now);assert.equal(value.valid,true);assert.equal(value.value.email,'care-test@example.invalid');
 }
 assert.equal(chinaToday(now),'2026-11-30');
 assert.equal(maxTravelDate(now),'2028-11-29');
});
test('unknown date is explicit and mutually exclusive with a selected date',()=>{
 assert.equal(validateCareInput({...base,date:'',date_unknown:true},now).valid,true);
 for(const date of ['2026-11-29','2027-02-30','2029-01-01','', '2026-12-10<script>'])assert.ok(validateCareInput({...base,date},now).errors.date);
 assert.equal(validateCareInput({...base,date_unknown:true},now).errors.date,'conflict');
});
test('both consent decisions must be actual booleans; unsupported service and malformed contact rejected',()=>{
 for(const consent of [false,'true',undefined])assert.ok(validateCareInput({...base,privacy_consent:consent},now).errors.privacy_consent);
 assert.ok(validateCareInput({...base,crossborder_consent:false},now).errors.crossborder_consent);
 for(const people of ['0','21','1.5','NaN'])assert.ok(validateCareInput({...base,people},now).errors.people);
 assert.ok(validateCareInput({...base,service:'buy-medicine'},now).errors.service);
 for(const email of ['a@b','a\nb@example.com','<script>@example.com'])assert.ok(validateCareInput({...base,email},now).errors.email);
 assert.ok(validateCareInput({...base,city:'<img src=x onerror=alert(1)>'},now).errors.city);
});
test('receipt requires an actual received reference, never an arbitrary successful HTTP response',()=>{
 assert.equal(validReceipt({status:'received',reference:'LTC-20261129-ABCDEF'}),true);
 for(const value of [{},{status:'paid',reference:'LTC-20261129-ABCDEF'},{status:'received',reference:'<script>'}])assert.ok(!validReceipt(value));
});
test('Care admin summaries read the structured intake without treating it as a medicine order',()=>{
 const summary=inquirySummary({service:'care',travel_date:'2026-12-10',inquiry_text:JSON.stringify({people:2,city:'上海',assistance:'interpretation'})});
 assert.equal(summary.people,'2');assert.equal(summary.date,'2026-12-10');assert.equal(summary.amount,'');
 assert.equal(inquirySummary({service:'care',inquiry_text:'unstructured historical note'}).people,'');
});
test('both public pages keep private data out of URLs and do not expose old simulated medicine checkout',()=>{
 for(const lang of ['ko','zh']){
  const html=renderCarePage(lang);
  assert.match(html,/method="post"/);assert.match(html,/form-action 'none'/);
  assert.match(html,/name="referrer" content="no-referrer"/);
  assert.match(html,/name="crossborder_consent" type="checkbox" required/);
  assert.doesNotMatch(html,/type="checkbox"[^>]*\bchecked\b/);
  // Requested packaging choices may show total pen content and fixed-dose labels.
  // This remains a local consultation draft, not the old simulated checkout.
  assert.doesNotMatch(html,/牧风达|chatgpt|type="file"|access_token|\?token=|自行调量|剩余药液|分割注射|분할 투여/i);
  const localForm=html.match(/<form id="care-request-form"[\s\S]*?<\/form>/)?.[0];
  assert.ok(localForm,'local copy-and-chat request exists');
  assert.doesNotMatch(localForm,/name="(?:email|customer_name|passport|privacy_consent|crossborder_consent)"/);
  assert.match(localForm,/name="services" type="checkbox" value="mounjaro"/);
  assert.match(localForm,/id="care-request-copy-open" disabled/);
  assert.match(localForm,/id="care-request-message"[^>]*readonly/);
  assert.match(html,/<details class="care-shell care-email-fallback"><summary>/);
  assert.match(html,/id="email-inquiry"/);
  assert.match(html,/id="care-success"[^>]*hidden/);
  assert.match(html,/<button[^>]*data-care-submit disabled/);
 }
});
test('Care channel links use only the approved public destination with no private parameters or SDK',()=>{
 for(const lang of ['ko','zh']){
  const html=renderCarePage(lang);
  const links=[...html.matchAll(/<a\b[^>]*\bhref="([^"]*kakao[^\"]*)"[^>]*>/gi)];
  assert.ok(links.length>=3,'direct contact is available before and after a website inquiry');
  for(const [anchor,href] of links){
   assert.equal(href,'https://pf.kakao.com/_hvrmn/chat');
   assert.match(anchor,/target="_blank"/);
   assert.match(anchor,/rel="noopener noreferrer"/);
   assert.match(anchor,/referrerpolicy="no-referrer"/);
   assert.equal(new URL(href).search,'');assert.equal(new URL(href).hash,'');
  }
  assert.doesNotMatch(html,/<script[^>]*src="https?:|contact-gate|googletagmanager|google-analytics|Kakao\.init/i);
 }
});
test('publication explicitly excludes Care pages from analytics and shared channel injection',()=>{
 const pack=fs.readFileSync(new URL('../../scripts/package-public-release.py',import.meta.url),'utf8');
 assert.match(pack,/private_intake = path\.parts\[0\] == 'care'/);
 assert.match(pack,/if not private_intake and/);
 const build=fs.readFileSync(new URL('../../scripts/public-build.mjs',import.meta.url),'utf8');
 assert.ok(build.includes('care\\/.*'));
});
