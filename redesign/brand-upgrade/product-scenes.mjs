import archive from './archive-photos.json' with {type:'json'};
import photos from './product-scenes.json' with {type:'json'};
import {mediaImage} from './media-assets.mjs';

const scenes = {
  '34': photos.tianmen, '45': archive.forest[0], '56': archive.furong[2],
  '56fh': archive.fenghuang[0], '45furong': archive.furong[0],
  trek34: archive.huangshi[0], trek45: archive.qixing[0], trek56: archive.qixing[1],
  forest: archive.yuanjiajie[0], tianmen: photos.tianmen, canyon: archive.canyon[0],
  furong: photos.waterfall, fenghuang: archive.fenghuang[1],
};
export function sceneImage(id,lang,sizes){
  const image = scenes[id] || photos[id];
  if(!image) return '';
  const variants = image.variants || [];
  const set = variants.map(v=>v.src+' '+v.width+'w').join(', ');
  return `<img class="product-scene" src="${variants[0]?.src || image.src}"${set ? ` srcset="${set}" sizes="${sizes}"` : ''} width="${image.width}" height="${image.height}" alt="${image.alt[lang]}" loading="lazy" decoding="async">`;
}
export function tierImage(tier,nights,lang,sizes){
  if(tier==='classic') return sceneImage(({3:'34',4:'45',5:'56'})[nights],lang,sizes);
  if(tier==='premium') return sceneImage('show',lang,sizes);
  return mediaImage('food-local-dinner',lang,{sizes});
}
