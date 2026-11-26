import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../public/assets/contact-gate.js',import.meta.url),'utf8');
const KAKAO='https://pf.kakao.com/_hvrmn/chat';

// Run the actual controller against a small platform-only DOM. These doubles
// implement elements/events, not the contact decision logic under test.
function page({lang='ko',links=[]}={}){
 const navigation=[],nativeOpens=[],events=[],dialogs=[],listeners=new Map();
 const location={href:'https://localtourchina.com/consultation.html',origin:'https://localtourchina.com',pathname:'/consultation.html',assign:url=>navigation.push(url)};
 class Element{
  constructor(tag='div',attributes={}){this.tag=tag;this.attrs={...attributes};this.children=[];this.nodeType=1;this.open=false;this.listeners=new Map();}
  getAttribute(name){return Object.hasOwn(this.attrs,name)?this.attrs[name]:null;}
  hasAttribute(name){return Object.hasOwn(this.attrs,name);}
  setAttribute(name,value){this.attrs[name]=String(value);}
  removeAttribute(name){delete this.attrs[name];}
  get href(){return new URL(this.attrs.href,location.href).href;}
  get origin(){return new URL(this.href).origin;}
  get pathname(){return new URL(this.href).pathname;}
  matches(selector){return selector==='a[href]'&&this.tag==='a'&&this.hasAttribute('href');}
  closest(selector){
   if(selector==='a[href]')return this.matches(selector)?this:null;
   if(selector==='[data-contact], [data-copy-contact="nanyingkui"], [data-safety-wechat]')return this.hasAttribute('data-contact')||this.hasAttribute('data-safety-wechat')||this.getAttribute('data-copy-contact')==='nanyingkui'?this:null;
   if(selector==='#copy-open, #service-copy-open, #chat-fallback')return ['copy-open','service-copy-open','chat-fallback'].includes(this.attrs.id)?this:null;
   return null;
  }
  querySelectorAll(selector){return this.children.flatMap(child=>[...(child.matches(selector)?[child]:[]),...child.querySelectorAll(selector)]);}
  append(...nodes){this.children.push(...nodes);}
  addEventListener(name,handler){this.listeners.set(name,handler);}
  showModal(){this.open=true;dialogs.push(this);}
  close(){this.open=false;this.listeners.get('close')?.();}
  focus(){this.focused=true;}
 }
 const anchors=links.map(attrs=>new Element('a',attrs));
 const html=new Element('html');html.lang=lang;html.append(...anchors);
 const document={documentElement:html,body:new Element('body'),head:new Element('head'),activeElement:null,createElement:tag=>new Element(tag),addEventListener:(name,handler)=>listeners.set(name,handler)};
 let mutations;
 class MutationObserver{constructor(callback){mutations=callback;}observe(){}}
 const window={open:(...args)=>{nativeOpens.push(args);return {};},gtag:(...args)=>events.push(args)};
 vm.runInNewContext(source,{window,document,location,URL,URLSearchParams,Element,HTMLElement:Element,Node:{ELEMENT_NODE:1},MutationObserver});
 function click(anchor,extra={}){
  const event={target:anchor,prevented:false,stopped:false,preventDefault(){this.prevented=true;},stopImmediatePropagation(){this.stopped=true;},...extra};
  document.activeElement=anchor;listeners.get('click')(event);return event;
 }
 return {anchors,window,click,navigation,nativeOpens,events,dialogs,Element,mutations};
}

test('marked Korean ordinary inquiry is a direct native link without a safety modal',()=>{
 const p=page({links:[{href:KAKAO,'data-contact':'','data-contact-mode':'inquiry','data-contact-placement':'home_hero'}]});
 assert.equal(p.anchors[0].getAttribute('href'),KAKAO);
 const event=p.click(p.anchors[0]);
 assert.equal(event.prevented,false);assert.equal(event.stopped,false);assert.equal(p.dialogs.length,0);assert.equal(p.navigation.length,0);
 assert.equal(p.events.filter(x=>x[1]==='ltc_contact_open').length,1);
 assert.equal(p.events.filter(x=>x[1]==='ltc_direct_contact_intent').length,1);
 assert.equal(p.events[0][2].cta_placement,'home_hero');
});

test('marked legacy safety URL is restored only for the fixed brand Kakao channel',()=>{
 const p=page({links:[{href:'/travel-safety.html?channel=kakao#next='+encodeURIComponent(KAKAO),'data-contact':'','data-contact-mode':'inquiry'}]});
 assert.equal(p.anchors[0].getAttribute('href'),KAKAO);
 p.click(p.anchors[0]);assert.equal(p.dialogs.length,0);
});

test('unmarked existing contacts still require the original safety confirmation',()=>{
 const p=page({links:[{href:KAKAO,'data-contact':''}]});
 assert.match(p.anchors[0].getAttribute('href'),/^\/travel-safety\.html\?channel=kakao#next=/);
 const event=p.click(p.anchors[0]);assert.equal(event.prevented,true);assert.equal(p.dialogs.length,1);assert.equal(p.navigation.length,0);
 assert.equal(p.events.some(x=>x[1]==='ltc_contact_safety_open'),true);
});

test('a safety document link remains readable as the safety dialog',()=>{
 const p=page({links:[{href:'/travel-safety.html'}]});
 const event=p.click(p.anchors[0]);assert.equal(event.prevented,true);assert.equal(p.dialogs.length,1);assert.equal(p.navigation.length,0);
});

test('other languages do not acquire direct access from an inquiry marker',()=>{
 for(const [lang,href] of [['en','https://wa.me/821055722601'],['zh','/zh/travel-safety.html?channel=wechat']]){
  const p=page({lang,links:[{href,'data-contact':'','data-contact-mode':'inquiry'}]});
  p.click(p.anchors[0]);assert.equal(p.dialogs.length,1);assert.equal(p.navigation.length,0);
  assert.equal(p.window.ltcOpenInquiryContact('kakao'),false);
 }
});

test('arbitrary target cannot become a direct inquiry through the marker',()=>{
 const href='/travel-safety.html?channel=kakao#next='+encodeURIComponent('https://pf.kakao.com/another/chat');
 const p=page({links:[{href,'data-contact':'','data-contact-mode':'inquiry'}]});
 assert.equal(p.anchors[0].getAttribute('href'),href);
 p.click(p.anchors[0]);assert.equal(p.dialogs.length,1);assert.equal(p.navigation.length,0);
});

test('copy handoff uses same-tab fixed-channel navigation, not the window.open wrapper',()=>{
 const p=page();
 assert.equal(p.window.ltcOpenInquiryContact('kakao',{placement:'quote_review'}),true);
 assert.deepEqual(p.navigation,[KAKAO]);assert.equal(p.nativeOpens.length,0);assert.equal(p.dialogs.length,0);
 assert.equal(p.events[0][2].cta_placement,'quote_review');
 assert.equal(p.window.ltcOpenInquiryContact('whatsapp'),false);
 assert.equal(p.navigation.length,1);
});

test('legacy programmatic contacts still enter the safety gate',()=>{
 const p=page();p.window.open(KAKAO,'_blank');
 assert.equal(p.dialogs.length,1);assert.equal(p.nativeOpens.length,0);assert.equal(p.navigation.length,0);
});

test('dynamically added My selections contact keeps the explicit direct marker',()=>{
 const p=page();const anchor=new p.Element('a',{href:KAKAO,'data-contact-mode':'inquiry','data-contact-placement':'quote_review'});
 p.mutations([{type:'childList',addedNodes:[anchor]}]);
 assert.equal(anchor.getAttribute('href'),KAKAO);assert.equal(p.click(anchor).prevented,false);assert.equal(p.dialogs.length,0);
});
