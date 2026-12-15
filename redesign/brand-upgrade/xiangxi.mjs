// Photos from the owner's archive. Source coordinates and device data stay private.
const scenes={
 steps:[1155,1540,'천문동 계단에 앉아 두 팔을 든 여행자','坐在天门洞台阶上举起双手的旅人','A traveller raising both arms on the steps of Tianmen Cave'],
 brook:[1540,1027,'햇살이 비치는 금편계 물가와 나무다리','阳光下的金鞭溪和木桥','Sunlight on Golden Whip Stream and its footbridge'],
 glow:[1540,1156,'해 질 녘 불이 켜진 부용진 폭포마을','暮色中亮起灯的芙蓉镇瀑布人家','Houses lit above the waterfall in Furong at dusk'],
 cliffs:[1540,1155,'천문산 위로 흘러가는 여름 구름','天门山上空的夏云','Summer clouds over Tianmen Mountain'],
 path:[1540,1156,'장가계 삼림공원의 숲길과 암봉','张家界森林公园里的步道和峰柱','A trail below the pillars of Zhangjiajie Forest Park'],
 lights:[1540,1156,'부용진 폭포에 비친 밤 불빛','夜灯照亮芙蓉镇瀑布','Night lights on Furong waterfall'],
 valley:[1540,1156,'장가계 대협곡 나무 데크를 걷는 일행','同行人走在张家界大峡谷木栈道上','Travellers walking along the Grand Canyon boardwalk'],
 ridge:[1540,1155,'천문산 절벽 위 길과 빨간 소원 리본','天门山崖边步道上的红色祈愿带','Red wish ribbons on the Tianmen cliff path'],
 dusk:[1540,1155,'해질녘 천문산 케이블카','夕阳中的天门山索道','Tianmen cable car at sunset'],
 river:[1540,1156,'강에서 본 부용진의 저녁','从河边望见的芙蓉镇暮色','Furong from the river at dusk']
};
const source=(key,width)=>'/assets/xiangxi/'+key+'-'+width+'.webp';
export const xiangxiFiles=Object.entries(scenes).flatMap(([key,[width]])=>[480,960,width].map(w=>source(key,w)));
export function regionPhoto(key,lang,sizes,priority=false){
 const [width,height,ko,zh,en]=scenes[key];
 const set=[480,960,width].map(w=>source(key,w)+' '+w+'w').join(', ');
 return `<img width="${width}" height="${height}" src="${source(key,480)}" srcset="${set}" sizes="${sizes}" alt="${{ko,zh,en}[lang]}" loading="${priority?'eager':'lazy'}" decoding="async">`;
}
export const linework=`<svg class="lt-ridge-line" aria-hidden="true" width="174" height="30" viewBox="0 0 174 30" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M1 23h50l7-3 6 1 3-9 5-2 1 10 4-2 2-12 6-2 2 15 3 2 2-7 4-2 2 5 3-1 2-7 4 1 2 10 6-1 6 4h52"/><path d="M66 26h10m4 0h18m-9-3h14m-43-1h9M94 3a5 5 0 0 1 5 5M92 3a5 5 0 0 0-3 4"/></svg>`;
