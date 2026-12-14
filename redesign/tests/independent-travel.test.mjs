import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {addIndependentHome,renderIndependent} from '../independent-travel/independent.mjs';
import {renderPreparationLinks,renderServicesHub,serviceOptions} from '../brand-upgrade/services-hub.mjs';

const read=file=>fs.readFileSync(new URL('../independent-travel/'+file, import.meta.url),'utf8');
const directory=JSON.parse(read('independent-data.json'));
const city=JSON.parse(read('independent-city-data.json'));
const options={assetBase:'/notebook/',editorialBase:'/editorial/',styleBase:'/guide/',home:''};

test('upgrading a package home removes old guide promotions, preserving metadata and the shared navigation',()=>{
  const old='<head><title>Original</title><link data-independent-style href="old.css"></head>'+
    '<header class="home-header"><nav><a data-independent-nav href="/independent-travel.html">Old</a><a href="/consultation.html">Contact</a></nav></header>'+
    '<span data-independent-home-link></span><a class="ed-text-link ed-independent-link" href="/independent-travel.html">Old</a>'+
    '<nav class="ltc-nav-sub"><a href="/independent-travel.html" data-independent-nav>Shared</a></nav>';
  const result=addIndependentHome(old,'ko','/new/');
  assert.equal(addIndependentHome(result,'ko','/new/'),result);
  assert.doesNotMatch(result,/Old|old.css|ed-independent-link/);
  assert.equal(result.match(/data-independent-style/g).length,1);
  for(const text of ['<title>Original</title>','data-independent-home-link','Shared','Contact','/new/independent.css'])assert.ok(result.includes(text));
  const clean=addIndependentHome('<head></head><main>Packages</main>','en','/new/');
  assert.doesNotMatch(clean,/independent-travel.html/);
});

for(const lang of ['ko','zh','en']){
  const prefix=lang==='ko'?'/':'/'+lang+'/';
  test(lang+' self-guided page prioritises a usable local tool and keeps the complete directory',()=>{
    const page=renderIndependent({...options,lang,records:directory,hasCity:true});
    const nav=renderPreparationLinks(lang);
    const first=lang==='ko'?'/travel-planner/?lang=ko':prefix+'independent-city.html';
    assert.equal(nav.match(/href="([^"]+)"/)[1],first);
    assert.equal(page.split(nav).length,2);
    assert.ok(page.indexOf('<h1')<page.indexOf(nav)&&page.indexOf(nav)<page.indexOf('data-ind-filter'));
    assert.match(page,{ko:/완전 자유여행/,zh:/全自由行攻略/,en:/on your own/}[lang]);
    for(const url of ['travel-info.html','independent-city.html','travel-care.html','travel-library.html']){
      assert.ok(page.includes('href="'+prefix+url+'"'),url);
    }
    assert.equal(page.match(/data-ind-place/g).length,directory.length);
    assert.equal(page.match(/class="ind-map"/g).length,directory.filter(r=>r.map).length);
    assert.doesNotMatch(page,/\/(?:trips|services|consultation)\.html/);
    if(lang!=='ko')assert.match(nav,lang==='zh'?/韩文/:/in Korean/);
    const cityPage=renderIndependent({...options,lang,records:city,city:true});
    assert.equal(cityPage.match(/data-ind-place/g).length,city.length);
    assert.ok(cityPage.includes('href="'+prefix+'independent-travel.html"'));
    assert.doesNotMatch(cityPage,/data-ind-filter="area"/);
  });

  test(lang+' local help offers the same six destinations and a separate guide for the rest of the trip',()=>{
    const html=renderServicesHub(lang);
    const options=serviceOptions(lang);
    assert.equal(options.length,6);
    assert.equal(new Set(options.map(o=>o.href)).size,6);
    assert.match(html,{ko:/부분 자유여행/,zh:/部分自由行/,en:/Local help for your independent trip/}[lang]);
    for(const {href,label,shortLabel,note} of options){
      assert.ok(shortLabel&&label&&note);
      assert.ok(html.includes('href="'+href+'"'));
    }
    assert.ok(html.includes('href="'+prefix+'independent-travel.html"'));
    assert.ok(html.includes('id="service-care"'));
    assert.doesNotMatch(html,/\/trips\.html/);
  });
}

function openGuide(url) {
  const location=new URL(url,'https://local.invalid');
  const history={state:{keep:true},replaceState(s,_,href){assert.equal(s,this.state);location.href=new URL(href,location).href;}};
  const button=(indFilter,value)=>({dataset:{indFilter,value},addEventListener(evt,fn){this[evt]=fn;},setAttribute(_,v){this.pressed=v;},focus(){}});
  const buttons=[button('area','all'),button('area','city'),button('category','all'),button('category','hotel')];
  const places=directory.map(r=>({dataset:{area:r.area,type:r.category}}));
  const status={},reset=button(),empty={};
  const list={dataset:{countLabel:'places',oneLabel:'place'},querySelectorAll:q=>q==='[data-ind-filter]'?buttons:q==='[data-ind-place]'?places:[],
    querySelector:q=>q==='[data-ind-status]'?status:q==='[data-ind-reset]'?reset:empty};
  const link={href:'/zh/independent-travel.html'};
  const document={documentElement:{lang:'en'},querySelector:()=>list,querySelectorAll:()=>[link]};
  vm.runInNewContext(read('independent.js'),{location,history,document,URL,URLSearchParams});
  return {location,link,buttons,status,reset,visible:()=>places.filter(p=>!p.hidden).map(p=>p.dataset)};
}

test('area and category survive reload and language changes without adding a history entry per tap',()=>{
  const page=openGuide('/en/independent-travel.html?area=unknown#independent-places');
  assert.equal(page.visible().length,directory.length);
  page.buttons[1].click();
  page.buttons[3].click();
  assert.equal(page.status.textContent,'1 place');
  assert.equal(page.location.hash,'#independent-places');
  assert.deepEqual(page.visible(),[{area:'city',type:'hotel'}]);
  for(const href of [page.location.href,page.link.href]){
    const reloaded=openGuide(href);
    assert.deepEqual(reloaded.visible(),page.visible());
    assert.equal(reloaded.buttons[1].pressed,'true');
    reloaded.reset.click();
    assert.equal(reloaded.location.search,'');
    assert.equal(reloaded.visible().length,directory.length);
  }
});
