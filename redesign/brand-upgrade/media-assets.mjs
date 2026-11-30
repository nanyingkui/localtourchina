import {RESPONSIVE_MEDIA} from './media-responsive.mjs';

export const MEDIA_BASE='/assets/visual-stories/20261130-rich/';
const descriptions={
 'bailong':['바위 절벽 옆으로 오르는 백룡엘리베이터','岩壁旁的百龙天梯','Bailong Elevator beside the sandstone cliffs'],
 'cable':['케이블카에서 바라본 구름 사이의 봉우리','索道车厢中望见的云雾峰林','Misty peaks seen from a cable car'],
 'canyon':['푸른 물과 초록 숲이 이어지는 협곡','绿树围绕的碧色峡谷水面','Turquoise water surrounded by forest in a canyon'],
 'coffee-clean':['검은 배경 위 라테아트 커피 한 잔','黑色背景上的拉花咖啡','A cup of coffee with latte art'],
 'food-dumpling-noodle':['만두와 국수로 차린 한 끼','饺子与汤面组成的一餐','Dumplings and noodle soup served together'],
 'food-local-dinner':['여행 중 함께 나눈 현지 식탁','旅行中围桌分享的当地菜肴','A table of local dishes shared during a trip'],
 'food-market-ingredients':['현지 식당에 진열된 다양한 식재료','当地餐馆陈列的食材','Ingredients displayed at a local restaurant'],
 'food-sanxiaguo':['현지 식당에서 나온 따뜻한 요리 한 접시','当地餐馆的一盘热菜','A freshly served local dish'],
 'food-stirfry':['고추와 고기를 함께 볶은 현지 요리','青椒与肉类炒制的当地菜肴','A local stir-fry with peppers and meat'],
 'food-vegetable-dish':['채소로 차린 현지 요리 한 접시','一盘当地素菜','A local vegetable dish'],
 'furong-evening':['저녁 불빛이 켜진 부용진의 건물과 폭포','亮灯后的芙蓉镇建筑与瀑布','Furong buildings and waterfall illuminated at night'],
 'furong-riverside-evening':['해질 무렵 강변에 이어진 부용진 건물들','傍晚芙蓉镇临水的古建筑','Riverside buildings in Furong at dusk'],
 'hotel-homeinn-breakfast':['밝은 호텔 조식 공간과 뷔페','明亮的酒店早餐餐厅与自助台','A bright hotel breakfast room and buffet'],
 'hotel-homeinn-twin':['창가 공간과 침대 두 개가 있는 호텔 객실 참고','带窗边空间的酒店双床房参考','Reference hotel twin room with a window-side sitting area'],
 'hotel-orange-breakfast':['호텔 조식 식당과 셀프서비스 공간 참고','酒店早餐餐厅与自助区参考','Reference hotel breakfast and self-service area'],
 'hotel-orange-twin':['따뜻한 색감의 호텔 트윈룸 참고','暖色调酒店双床客房参考','Reference hotel twin room in warm colors'],
 'huangshi':['황석채 전망 구간에서 바라본 바위 봉우리','黄石寨观景区的峰林','Sandstone peaks seen from Huangshizhai'],
 'huangshiview':['소나무와 구름 사이로 보이는 바위 봉우리','松树与云雾间的石峰','Rock pinnacles framed by pine trees and mist'],
 'route-furong-daytime':['낮에 바라본 부용진의 폭포와 건물들','白天的芙蓉镇瀑布与建筑','Furong waterfall and buildings in daylight'],
 'route-stream-stones':['나무 그늘 아래 돌과 얕은 시냇물','树荫下的石头与浅溪','Stones and shallow water beneath a leafy canopy'],
 'tianmen-cave':['천문동 안에서 하늘을 향해 바라본 모습','天门洞内向外仰视的天空','The sky seen from inside Tianmen Cave'],
 'van':['문을 열어 좌석이 보이는 전용차량 참고','侧门打开可见座椅的车辆参考','Reference vehicle with its side door open to show the seats'],
 'vehicle-fourteen-interior':['여러 줄의 독립 좌석이 있는 차량 내부 참고','多排独立座椅的车厢参考','Reference vehicle interior with rows of individual seats'],
 'vehicle-nine-interior':['차량 문을 열어 본 좌석과 실내 공간 참고','开门展示座椅与内部空间的车辆参考','Reference vehicle showing seating and interior space through the open door'],
 'campaign-ko':['장가계 풍경에 로투차의 여행 메시지를 더한 디자인 이미지','张家界景观与罗途查旅行理念结合的设计图','A designed travel graphic based on a Zhangjiajie landscape photograph']
};
// Match intrinsic attributes and srcset descriptors to the actual delivered pixels.
export const PHOTO_DIMENSIONS=Object.fromEntries(Object.entries(RESPONSIVE_MEDIA).map(([id,image])=>[id,[image.width,image.height]]));
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function mediaUrl(id){if(!descriptions[id]||!RESPONSIVE_MEDIA[id])throw new Error('Unknown travel photo: '+id);return RESPONSIVE_MEDIA[id].src;}
export function mediaImage(id,lang='ko',options={}){
 const [width,height]=PHOTO_DIMENSIONS[id]??[];
 if(!width||!height)throw new Error('Missing travel photo dimensions: '+id);
 const {className='',loading='lazy',sizes='(max-width: 760px) calc(100vw - 40px), (max-width: 1100px) 50vw, 33vw',fetchpriority,alt}=options;
 const description=alt??descriptions[id][{ko:0,zh:1,en:2}[lang]??0];
 const srcset=RESPONSIVE_MEDIA[id].variants.map(image=>`${image.src} ${image.width}w`).join(', ');
 return `<img src="${mediaUrl(id)}" srcset="${srcset}" sizes="${escape(sizes)}" alt="${escape(description)}" width="${width}" height="${height}" loading="${escape(loading)}" decoding="async"${className?` class="${escape(className)}"`:''}${fetchpriority?` fetchpriority="${escape(fetchpriority)}"`:''} data-travel-photo="${escape(id)}">`;
}
