import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';

const read = p => readFileSync(new URL('../../'+p,import.meta.url), 'utf8');
const script = read('redesign/public/assets/catalog-live.mjs');
const version = createHash('sha256').update(script).digest('hex').slice(0,12);
const origin = 'https://localtourchina.com';
const paths = {ko:'/tickets.html', zh:'/zh/tickets.html', en:'/en/tickets.html'};
const locales = {ko:{title:'입장권'},zh:{title:'景区门票'},en:{title:'Tickets'}};

for(const [lang,page] of Object.entries(paths)){
  test(lang+' language labels survive asynchronous product title updates', async () => {
    const html=read(page.slice(1));
    assert.ok(html.includes('/assets/catalog-live.mjs?v='+version+'"'));
    const switches=[...html.matchAll(/<a href="([^"]+)" data-journey-language="([^"]+)"[^>]*>([^<]+)<\/a>/g)];
    const link=(href,textContent,kind)=>({
      href, textContent, querySelector:()=>null,
      closest:selector=>selector==='[data-store-header]' || (kind && selector.split(',').map(s=>s.trim()).includes(kind)) ? {} : null
    });
    const menu=switches.map(([,href,code,label])=>{
      assert.equal(paths[code],href);
      return link(href,label,'[data-journey-language]');
    });
    const legacy=link(paths.ko,'KO','.store-languages');
    const alternate=link(paths.zh,'中文','[hreflang]');
    const product=link(page,'Old product');
    const document={
      documentElement:{lang:lang==='zh'?'zh-CN':lang},
      querySelectorAll:selector=>selector==='a[href]'?[...menu,legacy,alternate,product]:[],
      getElementById:()=>null
    };
    const source = script.replace(/^import .*?;\s*/, '');
    await vm.runInNewContext('(async()=>{'+source+'})()',{
      document, URL, location:new URL(origin+page),loadCatalog:async()=>({tickets:{paths,locales}})
    });
    assert.deepEqual(menu.map(a=>a.textContent),['한국어','中文','EN']);
    assert.equal(legacy.textContent,'KO');
    assert.equal(alternate.textContent,'中文');
    assert.equal(product.textContent,locales[lang].title);
  });
}
