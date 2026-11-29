import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {renderTravelerNeeds} from '../brand-upgrade/traveler-needs.mjs';
import {renderStandards,renderTeam,renderBooking} from '../brand-upgrade/evidence.mjs';

const source=fs.readFileSync(new URL('../brand-upgrade/traveler-needs.js',import.meta.url),'utf8');
const key='ltc-zjj-selection-preview-v1';
const familySource=fs.readFileSync(new URL('../notebook/assets/family-rule.js',import.meta.url),'utf8');
function runtime({state={},blocked=false}={}){
 const message='Please allow time for rest breaks.';
 const links=[{sensitive:false,message},{sensitive:true,message:''}].map(record=>({...record,handlers:{},addEventListener(name,fn){this.handlers[name]=fn;},hasAttribute(name){return name==='data-sensitive-inquiry'&&this.sensitive;},getAttribute(name){return name==='data-need-message'?this.message:null;}}));
 const writes=[],reads=[],store=new Map([[key,JSON.stringify(state)]]);
 const sessionStorage={getItem(k){reads.push(k);if(blocked)throw Error('blocked');return store.get(k);},setItem(k,value){if(blocked)throw Error('blocked');writes.push([k,value]);store.set(k,value);}};
 const document={querySelector:()=>({querySelectorAll:()=>links})};
 vm.runInNewContext(source,{document,sessionStorage,window:{gtag(){throw Error('Preferences must not be transmitted');}},JSON});
 function click(index=0){const event={button:0,defaultPrevented:false,stopped:false,stopPropagation(){this.stopped=true;}};links[index].handlers.click(event);return event;}
 return {click,reads,writes,store,message};
}

test('a preference appends to the existing detailed draft without replacing fields or selected route',()=>{
 const state={route:'experience45',moments:{experience45:['forest']},concerns:['stairs'],fields:{dates:'2027-02',party:'4',room:'two twins',wishes:'Original request'}};
 const r=runtime({state});r.click();
 const after=JSON.parse(r.store.get(key));
 assert.deepEqual({...after,fields:{...after.fields,wishes:state.fields.wishes}},state);
 assert.equal(after.fields.wishes,'Original request\n\n'+r.message);
 r.click();assert.equal(r.writes.length,1,'repeated selection does not duplicate the request');
});

test('sensitive accompaniment goes to generic inquiry without storage or delegated click telemetry',()=>{
 const r=runtime({state:{fields:{wishes:'Existing request'}}});const event=r.click(1);
 assert.equal(event.stopped,true);assert.equal(event.defaultPrevented,false);
 assert.equal(r.reads.length,0);assert.equal(r.writes.length,0);
});

test('blocked local draft storage leaves the actual inquiry link usable',()=>{
 const r=runtime({blocked:true});const event=r.click();
 assert.equal(event.defaultPrevented,false);assert.equal(r.writes.length,0);
});

test('ordinary needs retain inquiry routes and Care has a dedicated route without private URL data',()=>{
 for(const lang of ['ko','zh','en']){
  const html=renderTravelerNeeds(lang),path=(lang==='ko'?'/':`/${lang}/`)+'consultation.html';
  const links=[...html.matchAll(/href="([^"]+)"/g)].map(x=>x[1]);
  assert.equal(links.length,9);assert.ok(links.slice(0,8).every(link=>link===path));
  assert.equal(links[8],lang==='zh'?'/care/zh/':'/care/');
  const sensitive=html.match(/<a\b[^>]*data-sensitive-inquiry[^>]*>/)?.[0];
  assert.ok(sensitive);assert.doesNotMatch(sensitive,/data-need-message/);
  assert.doesNotMatch(html,/<form|<input|<textarea/);
  assert.equal((renderStandards(lang).match(/<li>/g)||[]).length,4);
  assert.doesNotMatch(renderTeam(lang),/남영규|南英奎|Namyongyu|Nan Yingkui/);
  assert.ok(renderBooking(lang).includes(path+'?trip=custom'));
 }
});

function familyForm({party=''}={}){
 const elements=[];
 const addControl=(name,value='')=>{const input={name,value,addEventListener(){}};elements.push(input);elements[name]=input;return input;};
 const partyInput=addControl('party',party);
 const parent={childNodes:[{nodeType:3,textContent:'Travellers'}],after(){}};
 partyInput.closest=()=>parent;
 const form={elements,prepend(){}};
 // Minimal element parsing makes newly inserted controls available through the
 // same form.elements interface used by the real family controller.
 function node(){
  const controls=[];
  return {textContent:'',addEventListener(){},set innerHTML(html){
   controls.length=0;
   for(const tag of html.match(/<input\b[^>]*>/g)||[]){
    const name=tag.match(/\bname="([^"]+)"/)?.[1];if(!name)continue;
    const value=tag.match(/\bvalue="([^"]*)"/)?.[1]||'';
    controls.push(addControl(name,value));
   }
  },querySelectorAll:()=>controls,querySelector(){return node();}};
 }
 const window={},document={documentElement:{lang:'ko'},createElement:()=>node()};
 vm.runInNewContext(familySource,{window,document});
 return {form,api:window.NotebookFamily};
}

test('a new preference-only draft retains a form party default and starts children at zero',()=>{
 const entry=runtime();entry.click();
 const fields=JSON.parse(entry.store.get(key)).fields;
 const {form,api}=familyForm({party:'3'});api.mount(form,fields);
 assert.equal(form.elements.party.value,'3','a missing saved party must not erase the HTML default');
 assert.equal(form.elements.childrenCount.value,'0','a missing saved child count must not require re-entering zero');
 assert.equal(fields.wishes,entry.message);
 assert.equal(api.valid({party:form.elements.party.value,childrenCount:form.elements.childrenCount.value}),true);
});

test('family restore preserves entered values and explicit blanks without inventing adults',()=>{
 const saved={party:'5',childrenCount:'1',childAge0:'8',wishes:'Please allow breaks'};
 const restored=familyForm({party:'2'});restored.api.mount(restored.form,saved);
 assert.equal(restored.form.elements.party.value,'5');assert.equal(restored.form.elements.childrenCount.value,'1');
 assert.equal(restored.form.elements.childAge0.value,'8');
 const cleared=familyForm({party:'2'});cleared.api.mount(cleared.form,{party:'',childrenCount:''});
 assert.equal(cleared.form.elements.party.value,'');assert.equal(cleared.form.elements.childrenCount.value,'');
 const unspecified=familyForm();unspecified.api.mount(unspecified.form,{wishes:'Food tour'});
 assert.equal(unspecified.form.elements.party.value,'');assert.equal(unspecified.form.elements.childrenCount.value,'0');
});

test('single-service family controls use zero only when no child count was saved',()=>{
 for(const [notes,expected] of [[{},'0'],[{childrenCount:'2',childAge0:'7',childAge1:'9'},'2'],[{childrenCount:''},'']]){
  const {form,api}=familyForm();api.mountService(form,{fields:{party:'4'},notes});
  assert.equal(form.elements.childrenCount.value,expected);
 }
});
