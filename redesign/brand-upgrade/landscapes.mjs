import {fieldSlides} from './field-guide.mjs';
import {responsiveCovers} from './responsive-covers.mjs';
// Scenery is browsed independently of package selection. Gallery images are fetched on demand.
const views = [
 ['forest',1600,'구름 아래 펼쳐진 장가계 삼림공원','夏云下的张家界森林公园','Summer clouds over Zhangjiajie Forest Park'],
 ['spire',940,'원가계의 바위 기둥','袁家界的石柱','A sandstone pillar in Yuanjiajie'],
 ['pine',1600,'봉우리 사이로 뻗은 소나무','峰林间的青松','A pine among the peaks'],
 ['gorge',941,'비안개가 걷히는 골짜기','雨雾中的峡谷','Mist lifting from the gorge'],
 ['brook',1600,'바위 절벽 아래 숲길과 계곡','岩壁下的溪水','A stream beneath the cliffs'],
 ['veil',1600,'안개 사이로 드러난 봉우리','雾中的孤峰','A summit emerging from the mist'],
 ['summits',1600,'천문산의 여름 능선','天门山夏日山脊','Summer ridges on Tianmen Mountain'],
 ['gate',941,'천문동으로 오르는 계단','通往天门洞的石阶','The stairs to Tianmen Cave'],
 ['bridge',1600,'장가계 대협곡 유리다리','张家界大峡谷玻璃桥','The glass bridge above the Grand Canyon'],
 ['falls',1600,'불빛이 번지는 부용진 폭포','华灯初上的芙蓉镇瀑布','Furong waterfall at dusk'],
 ['lanterns',941,'부용진 목조 가옥의 등불','芙蓉镇木楼的灯笼','Lanterns on the wooden houses of Furong'],
 ['eaves',1600,'해 질 무렵 부용진의 처마','蓝调时刻的芙蓉镇飞檐','Furong rooftops at blue hour'],
];
export const scenicRoute = {3:'summits',4:'forest',5:'falls'};
export function scenicPhoto(key,lang){
 const [name,width,...titles]=views.find(([id])=>id===key);
 return {name,width,caption:titles[['ko','zh','en'].indexOf(lang)]};
}
export function wideLandscape(name,lang,sizes,priority=false){
 const caption=name==='fenghuang'
  ? {ko:'봉황고성 강변의 밤',zh:'凤凰古城的江畔夜景',en:'Fenghuang by the river at night'}[lang]
  : scenicPhoto(name,lang).caption;
 const path='/assets/landscapes/'+name;
 return `<img ${priority?'loading="eager" fetchpriority="high"':'loading="lazy"'} decoding="async" src="${path}-720.webp" srcset="${path}-720.webp 720w, ${path}-1600.webp 1600w" sizes="${sizes}" width="1600" height="900" alt="${caption}">`;
}
export function routeScenery(nights,lang,sizes){
 if(Number(nights)!==4)return wideLandscape(scenicRoute[nights],lang,sizes);
 const creek=responsiveCovers.find(photo=>photo.src.endsWith('/golden-whip-owner-real.webp'));
 const sources=creek.variants.map(photo=>photo.src+' '+photo.width+'w').join(', ');
 const description={ko:'금편계 물가의 산책로',zh:'金鞭溪的水边步道',en:'The path by Golden Whip Stream'}[lang];
 return `<img loading="lazy" decoding="async" src="${creek.src}" srcset="${sources}" sizes="${sizes}" width="${creek.width}" height="${creek.height}" alt="${description}">`;
}
export function galleryMarkup(lang){
 const t=(ko,zh,en)=>({ko,zh,en})[lang];
 const items=[...fieldSlides(lang),...views.map(([id])=>scenicPhoto(id,lang))];
 return `<div class="lt-scene-tools">
 <button type="button" class="lt-film-trigger" data-open-film aria-haspopup="dialog" aria-label="${t('풍경 영상 보기','播放风景短片','Play scenic film')}" hidden>0:12</button>
 <button type="button" class="lt-album-trigger" data-open-scenes aria-haspopup="dialog" hidden><span>${t('풍경 보기','看风景','Gallery')}</span> ${items.length}</button>
 </div>
 <dialog class="lt-cinema" aria-label="${t('장가계 여행 영상','张家界风景短片','Zhangjiajie film')}">
  <button type="button" data-scenes-close aria-label="${t('닫기','关闭','Close')}" autofocus></button>
  <video playsinline muted controls preload="none" data-source="/assets/landscapes/film.mp4" data-portrait="/assets/landscapes/film-tall.mp4" aria-label="${t('장가계 여행 풍경 · 소리 없는 영상','张家界实景 · 无声短片','Zhangjiajie scenery · silent film')}"></video>
  <p role="status" hidden>${t('영상을 불러오지 못했어요. 사진으로 둘러보세요.','视频未能加载，可以关闭后查看照片。','Video unavailable. Close to explore the photos.')}</p>
 </dialog>
 <dialog class="lt-album" aria-label="${t('여행지 풍경','沿途风景','Destination photographs')}">
  <button type="button" data-scenes-close aria-label="${t('닫기','关闭','Close')}" autofocus></button>
  <div class="lt-album-stage"><img alt="" decoding="async"><span hidden>${t('사진을 불러오지 못했어요.','照片加载失败','Photo unavailable')}</span></div>
  <div class="lt-album-nav">
   <button type="button" data-scenes-prev aria-label="${t('이전 사진','上一张','Previous photo')}"></button>
   <div aria-live="polite" aria-atomic="true"><strong></strong><small></small></div>
   <button type="button" data-scenes-next aria-label="${t('다음 사진','下一张','Next photo')}"></button>
  </div>
  <script type="application/json" data-scenes>${JSON.stringify(items).replaceAll('<','\\u003c')}</script>
 </dialog>`;
}
