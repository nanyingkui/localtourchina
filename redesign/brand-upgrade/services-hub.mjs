import {sceneImage} from './product-scenes.mjs';
import intros from '../../catalog-site/product-intros.json' with {type:'json'};
import {guideRate,supportRate} from './service-rate-labels.mjs';
import {mediaImage} from './media-assets.mjs';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words=(lang,ko,zh,en)=>({ko,zh,en})[lang];
const local=(lang,file)=>(lang==='ko'?'/':'/'+lang+'/')+file;

export const shortTrips=[
 {id:'forest',ko:'무릉원 국가삼림공원',zh:'武陵源国家森林公园',en:'Wulingyuan Forest Park'},
 {id:'tianmen',ko:'천문산',zh:'天门山',en:'Tianmen Mountain'},
 {id:'canyon',ko:'황룡동·장가계 대협곡',zh:'黄龙洞与张家界大峡谷',en:'Yellow Dragon Cave and Grand Canyon'},
 {id:'furong',ko:'부용진',zh:'芙蓉镇',en:'Furong Town'},
 {id:'fenghuang',ko:'봉황고성 · 1박 2일',zh:'凤凰古城 · 两天一晚',en:'Fenghuang · 2 days / 1 night'},
];
export function shortTripPath(lang,id){return lang==='ko'?'/day-'+id+'.html':'/'+lang+'/tours/'+id+'.html';}
export function renderServicesHub(lang,{dayToursOnly=false}={}){
 const t=(ko,zh,en)=>words(lang,ko,zh,en),u=f=>local(lang,f);
 const options=[
  ['day-tours.html',t('하루·1박 투어','一日与短线旅行','Day and overnight tours'),t('삼림공원·천문산·고성, 필요한 하루만.','森林公园、天门山与古镇，选择需要的几天。','The Forest Park, Tianmen and old towns, one trip at a time.')],
  [lang==='ko'?'korean-guide.html':'local-guide.html',t('현지 가이드','当地导游','Local guides'),guideRate(lang)],
  ['airport-transfer.html',t('공항 픽업·샌딩','机场接送','Airport transfers'),t('도착과 출발, 숙소까지 편안하게.','从机场到酒店，也安排好返程。','An easier arrival and departure.')],
  ['day-charter.html',t('전용 차량','包车与用车','Private vehicles'),t('인원·짐·이동 구간부터 확인해요.','根据人数、行李和用车路线选择。','Choose by group size, luggage and route.')],
  ['tickets.html',t('관광지 입장권','景区门票','Attraction tickets'),t('방문 날짜와 입장 시간, 연령 조건까지.','核对日期、入场时段与年龄条件。','Confirm dates, entry times and age conditions.')],
  ['online-guide.html',t('온라인 여행 도움','线上旅行协助','Online travel support'),supportRate(lang)],
 ];
 const title=dayToursOnly?t('하루 더 머문다면 어디로 갈까요?','多留一天，去哪儿走走？','Where would you spend an extra day?'):t('여행에 무엇이 필요하세요?','旅行需要哪些帮助？','What do you need for your trip?');
 const intro=dayToursOnly?t('일정 전체를 맡기지 않아도 괜찮아요. 가고 싶은 곳의 상세 일정과 포함 항목을 먼저 살펴보세요.','不必把整趟旅行都交给我们。先看看想去的地方，再确认具体行程和包含项目。','You can book one part of your trip. Explore the itinerary and inclusions for the places you want to visit.'):t('하루투어부터 가이드, 차량과 입장권까지. 필요한 서비스를 고르고, 상세 페이지에서 날짜와 조건을 확인하세요.','一日游、导游、用车和门票。先选择所需服务，再在详情页确认日期与条件。','Choose a tour, guide, transfer or ticket, then confirm dates and conditions on its detail page.');
 const careFeature=dayToursOnly?'':`<section class="calm-care-feature" id="service-care" aria-labelledby="service-care-title"><div><p class="calm-overline">Local Tour Care <small>${t('한중 소통 지원','韩中沟通协助','Korean–Chinese communication support')}</small></p><h2 id="service-care-title">${t('중국 병원·약국 이용, 소통이 필요할 때.','在中国联系医院、药房，需要沟通时。','Help communicating with hospitals and pharmacies in China.')}</h2><p>${t('진료 예약과 약국 문의 과정의 한국어·중국어 소통과 안내 번역을 돕습니다.','协助看诊预约与药房咨询过程中的韩中沟通和信息翻译。','Support with Korean–Chinese communication and translation when asking about appointments and pharmacy procedures.')}</p><ul aria-label="${t('지원 내용','协助内容','Support offered')}"><li>${t('이용 상담','咨询沟通','Enquiry support')}</li><li>${t('통역·번역','韩中翻译','Interpretation and translation')}</li><li>${t('기관 연락 지원','机构联系协助','Contact coordination')}</li></ul></div><a class="calm-care-action" data-sensitive-inquiry href="${lang==='zh'?'/care/zh/':'/care/'}">${t('Care 서비스 보기','查看Care服务','View Care services')} <span aria-hidden="true">↗</span></a></section>`;
 const cards=shortTrips.map(r=>`<article class="calm-tour-card" data-product-card="${r.id}"><a href="${shortTripPath(lang,r.id)}" class="calm-tour-image">${sceneImage(r.id,lang,'(max-width:700px) 90vw, 560px')}</a><div><p class="calm-overline">${r.id==='fenghuang'?t('1박 2일','两天一晚','2 days / 1 night'):t('하루 투어','一日游','Day tour')}</p><h2><a href="${shortTripPath(lang,r.id)}">${esc(r[lang])}</a></h2><p>${esc(intros[r.id][lang])}</p><div class="lt-tour-links"><a class="calm-inline-link" href="${shortTripPath(lang,r.id)}">${t('일정과 포함 내역','查看行程与包含项目','Itinerary and inclusions')}</a><a href="${shortTripPath(lang,r.id)}#quote">${t('요금 확인','查看报价','Get a quote')} →</a></div></div></article>`).join('');
 return `<main class="calm-hub" id="main" tabindex="-1"><header class="calm-hub-intro"><p class="calm-overline">${t(dayToursOnly?'하루·1박 투어':'필요한 서비스',dayToursOnly?'一日与短线旅行':'按需选择服务',dayToursOnly?'DAY & OVERNIGHT TOURS':'TRAVEL, YOUR WAY')}</p><h1>${title}</h1><p>${intro}</p></header>${dayToursOnly?`<section class="calm-tour-grid" aria-label="${t('투어 고르기','选择短线旅行','Choose a short tour')}">${cards}</section>`:`<section class="calm-service-grid" aria-label="${t('서비스 고르기','选择服务','Choose a service')}">${options.map(([href,label,note])=>`<a class="calm-service-option" href="${u(href)}"><h2>${label}</h2><p>${note}</p><span class="calm-option-action">${t('선택하기','查看服务','View details')} <span class="calm-option-arrow" aria-hidden="true">↗</span></span></a>`).join('')}</section>${careFeature}<section class="calm-hub-related"><figure class="calm-transfer-reference">${mediaImage('vehicle-nine-interior',lang,{sizes:'(max-width: 700px) calc(100vw - 44px), 320px'})}</figure><div><p class="calm-overline">${t('이동만 필요할 때','只需要一段接送','POINT-TO-POINT')}</p><h2>${t('공항 밖의 이동도.','机场之外，也有接送。','Beyond the airport.')}</h2><nav aria-label="${t('구간별 차량','按路线选择接送','Transfers by route')}">${[['station-transfer',t('기차역','高铁站接送','Railway station')],['furong-transfer',t('부용진','芙蓉镇接送','Furong')],['fenghuang-transfer',t('봉황고성','凤凰古城接送','Fenghuang')],['changsha-transfer',t('창사','长沙接送','Changsha')]].map(([id,label])=>`<a href="${u('services/'+id+'.html')}">${label} <span aria-hidden="true">↗</span></a>`).join('')}</nav></div></section>`}<aside class="calm-hub-help"><div><h2>${t('여행 전체를 함께 준비하고 싶다면.','想把整趟旅行一起安排？','Would you like help with the whole trip?')}</h2><p>${t('숙소·차량·가이드가 함께 있는 단독여행을 비교해 보세요.','比较包含住宿、用车和导游的私人旅行。','Compare private trips with stays, transport and a guide.')}</p><a class="calm-inline-link" href="${u('trips.html')}">${t('세 가지 구성과 요금 비교','比较三档行程与价格','Compare plans and prices')} ↗</a></div><div><h2>${t('여행 중 도움이 필요하다면.','旅途中需要帮助时。','Need help while travelling?')}</h2><p>${t('일정 준비와 현장 문제는 여행 도움 안내에서 확인하세요.','查看行程准备与旅途中遇到问题时的协助说明。','Read about help with planning and practical issues while travelling.')}</p><a class="calm-inline-link" href="${u('travel-care.html')}">${t('여행 도움','旅行协助','Travel help')} ↗</a></div></aside></main>`;
}

export function renderPreparationLinks(lang){
 const t=(ko,zh,en)=>words(lang,ko,zh,en),u=f=>local(lang,f);
 return `<!-- calm-preparation:start --><nav class="calm-preparation-links" aria-label="${t('여행 준비 길잡이','旅行准备导航','Travel preparation guide')}">${[
  ['travel-info.html',t('출발 전 준비','出发前准备','Before you go'),t('여행 전 확인할 기본 정보','旅行前需要了解的信息','Essential travel information')],
  ['#independent-places',t('현지의 먹고 쉬는 곳','当地吃住与休闲','Eat, stay and explore'),t('식당·카페·호텔과 주변 이야기','餐厅、咖啡馆、酒店与周边','Restaurants, cafés, hotels and neighbourhoods')],
  ['travel-planner/',t('내 일정 준비','规划自己的行程','Plan your itinerary'),t('여행 계획 도구 열기','打开韩语版规划工具','Open the planner in Korean')],
  ['travel-care.html',t('여행 중 도움','旅行途中需要帮助','Help while travelling'),t('현지 지원 안내 확인','查看当地协助说明','Read about local support')],
 ].map(([href,title,note])=>`<a href="${href.startsWith('#')?href:href==='travel-planner/'?'/travel-planner/?lang='+lang:u(href)}"><strong>${title}</strong><span>${note}</span></a>`).join('')}</nav><!-- calm-preparation:end -->`;
}
