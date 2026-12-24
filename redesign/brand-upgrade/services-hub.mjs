import {shortBreak} from './short-break.mjs';
import {contact} from './journey-navigation.mjs';
import {wideLandscape} from './landscapes.mjs';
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
// Both independent-travel entry points use the same translated destinations.
// Some products have a different form or anchor in each language.
export function serviceOptions(lang){
 const t=(ko,zh,en)=>words(lang,ko,zh,en);
 const item=(path,label,shortLabel,note)=>({href:local(lang,path),label,shortLabel,note});
 return [
  item('day-tours.html',t('장가계 1~3일 투어','张家界一至三日游','Zhangjiajie tours for 1–3 days'),t('1~3일 투어','短线游','Short tours'),t('삼림공원과 천문산은 하루씩, 여유가 있다면 대협곡까지.','森林公园、天门山各一天，有空再去大峡谷。','Pick the Forest Park or Tianmen for a day, combine both or add the canyon.')),
  item(lang==='ko'?'korean-guide.html#service-config':'local-guide.html#quote',t('현지 가이드','当地导游','Local guides'),t('가이드','导游','Guide'),guideRate(lang)),
  item('airport-transfer.html#service-config',t('공항 픽업·샌딩','机场接送','Airport transfers'),t('공항 픽업·샌딩','接送机','Airport'),t('공항에서 숙소까지, 또는 귀국일에 공항까지.','从机场到住处，或返程时送到机场。','Choose a ride to your hotel or back to the airport.')),
  item('day-charter.html#service-config',t('전용 차량','按天包车','Private car for the day'),t('전용 차량','包车','Car hire'),t('출발할 숙소와 그날의 이동 경로를 정해 보세요.','选择当天从哪家酒店出发、走哪条路线。','Choose your pickup area and route for the day.')),
  item('tickets.html'+(lang==='en'?'#inquiry':'#reservation'),t('관광지 입장권','景区门票','Attraction tickets'),t('입장권','门票','Tickets'),t('방문할 곳과 날짜, 입장 인원을 확인하세요.','选好景区，确认日期和入园人数。','Choose an attraction, date and group size.')),
  item('online-guide.html#quote',t('온라인 여행 도움','线上旅行协助','Online travel support'),t('온라인 도움','线上协助','Online help'),supportRate(lang)),
 ];
}
export function renderServicesHub(lang,{dayToursOnly=false}={}){
 const t=(ko,zh,en)=>words(lang,ko,zh,en),u=f=>local(lang,f);
 const title=dayToursOnly?t('장가계 1~3일 투어','张家界一至三日游','Zhangjiajie tours for 1–3 days'):t('가이드·차량·입장권, 필요한 것만','导游、用车、门票，按需选择','Guides, transport and tickets — just what you need');
 const intro=dayToursOnly?t('가고 싶은 곳을 골라 일정과 포함 항목을 확인하세요. 봉황고성은 현지에서 하룻밤 묵는 일정이에요.','选好目的地，查看行程和包含项目。凤凰古城路线会在当地住一晚。','Choose a destination to see the itinerary and inclusions. The Fenghuang trip includes an overnight stay.'):t('필요한 서비스를 누르면 요금과 예약 조건을 바로 확인할 수 있어요.','直接选择需要的服务，查看费用和预订条件。','Choose a service to see prices and booking conditions.');
 const careFeature=dayToursOnly?'':`<section class="calm-care-feature" id="service-care" aria-labelledby="service-care-title"><div><p class="calm-overline">Local Tour Care <small>${t('한중 소통 지원','韩中沟通协助','Korean–Chinese communication support')}</small></p><h2 id="service-care-title">${t('중국 병원·약국 이용, 소통이 필요할 때.','在中国联系医院、药房，需要沟通时。','Help communicating with hospitals and pharmacies in China.')}</h2><p>${t('진료 예약과 약국 문의 과정의 한국어·중국어 소통과 안내 번역을 돕습니다.','协助看诊预约与药房咨询过程中的韩中沟通和信息翻译。','Support with Korean–Chinese communication and translation when asking about appointments and pharmacy procedures.')}</p><ul aria-label="${t('지원 내용','协助内容','Support offered')}"><li>${t('이용 상담','咨询沟通','Enquiry support')}</li><li>${t('통역·번역','韩中翻译','Interpretation and translation')}</li><li>${t('기관 연락 지원','机构联系协助','Contact coordination')}</li></ul></div><a class="calm-care-action" data-sensitive-inquiry href="${lang==='zh'?'/care/zh/':'/care/'}">${t('Care 서비스 보기','查看 Care 服务','View Care services (in Korean)')} <span aria-hidden="true">↗</span></a></section>`;
 const covers={forest:'pine',tianmen:'summits',canyon:'bridge',furong:'falls',fenghuang:'fenghuang'};
 const cards=shortTrips.map((r,i)=>`<article class="calm-tour-card" data-product-card="${r.id}"><a href="${shortTripPath(lang,r.id)}" class="calm-tour-image">${wideLandscape(covers[r.id],lang,'(max-width:700px) 90vw, 560px',i===0)}</a><div><p class="calm-overline">${r.id==='fenghuang'?t('1박 2일','两天一晚','2 days / 1 night'):t('하루 투어','一日游','Day tour')}</p><h2><a href="${shortTripPath(lang,r.id)}">${esc(r[lang])}</a></h2><p>${esc(intros[r.id][lang])}</p><div class="lt-tour-links"><a class="calm-inline-link" href="${shortTripPath(lang,r.id)}">${t('일정과 포함 내역','查看行程与包含项目','Itinerary and inclusions')}</a><a href="${shortTripPath(lang,r.id)}#quote">${t('요금 확인','查看报价','Get a quote')} →</a></div></div></article>`).join('');
 return `<main class="calm-hub" id="main" tabindex="-1"><header class="calm-hub-intro"><span id="free-options"></span><h1 id="home-services-title">${title}</h1><p>${intro}</p></header>${dayToursOnly?shortBreak(lang,u(''),contact(lang)):''}${dayToursOnly?`<section class="calm-tour-grid" aria-label="${t('투어 고르기','选择短线旅行','Choose a short tour')}">${cards}</section>`:`<section class="calm-service-grid" id="services" aria-label="${t('서비스 고르기','选择服务','Choose a service')}">${serviceOptions(lang).map(({href,label,note})=>`<a class="calm-service-option" href="${href}"><h2>${label}</h2><p>${note}</p><span class="calm-option-action">${t('요금·예약 조건 보기','查看费用与预订条件','Prices and booking conditions')} <span class="calm-option-arrow" aria-hidden="true">↗</span></span></a>`).join('')}</section>${careFeature}<section class="calm-hub-related"><figure class="calm-transfer-reference">${mediaImage('vehicle-nine-interior',lang,{sizes:'(max-width: 700px) calc(100vw - 44px), 320px'})}</figure><div><p class="calm-overline">${t('이동만 필요할 때','只需要一段接送','POINT-TO-POINT')}</p><h2>${t('기차역·부용진·봉황·창사로 이동','高铁站、芙蓉镇、凤凰与长沙接送','Station, Furong, Fenghuang and Changsha transfers')}</h2><nav aria-label="${t('구간별 차량','按路线选择接送','Transfers by route')}">${[['station-transfer',t('기차역','高铁站接送','Railway station')],['furong-transfer',t('부용진','芙蓉镇接送','Furong')],['fenghuang-transfer',t('봉황고성','凤凰古城接送','Fenghuang')],['changsha-transfer',t('창사','长沙接送','Changsha')]].map(([id,label])=>`<a href="${u('services/'+id+'.html')}">${label} <span aria-hidden="true">↗</span></a>`).join('')}</nav></div></section>`}<aside class="calm-hub-help"><div><h2>${t('나머지 일정은 직접 준비하세요','其余行程自己安排','Plan the rest of your trip')}</h2><p>${t('머무는 곳 근처의 식당과 숙소를 지도에서 찾아보세요.','按区域查餐厅、咖啡店和住宿，直接打开地图。','Find places to eat and stay on the map.')}</p><a class="calm-inline-link" href="${u('independent-travel.html')}">${t('완전 자유여행 가이드','全自由行攻略','Self-guided travel guide')} ↗</a></div><div><h2>${t('여행 중 도움이 필요하다면.','旅途中需要帮助时。','Need help while travelling?')}</h2><p>${t('일정 준비와 현장 문제는 여행 도움 안내에서 확인하세요.','查看行程准备与旅途中遇到问题时的协助说明。','Read about help with planning and practical issues while travelling.')}</p><a class="calm-inline-link" href="${u('travel-care.html')}">${t('여행 도움','旅行协助','Travel help')} ↗</a></div></aside></main>`;
}

export function renderPreparationLinks(lang){
 const t=(ko,zh,en)=>words(lang,ko,zh,en);
 const planner=['/travel-planner/?lang='+lang,t('내 일정 만들기','行程规划器（韩文）','Planner (in Korean)')];
 const city=[local(lang,'independent-city.html'),t('시내 맛집·호텔','查市区餐厅和酒店','City food and hotel guide')];
 const prep=[local(lang,'travel-info.html'),t('출발 전 준비','出发前准备','Before you go')];
 const help=[local(lang,'travel-care.html'),t('여행 중 도움','旅途帮助','Travel help')];
 const links=lang==='ko'?[planner,city,prep,help]:[city,prep,help,planner];
 return `<!-- calm-preparation:start --><nav class="ind-quick" aria-label="${t('자유여행 준비','自由行工具','Plan your trip')}">${links.map(([href,title])=>`<a href="${href}">${title}<span aria-hidden="true">→</span></a>`).join('')}</nav><!-- calm-preparation:end -->`;
}
