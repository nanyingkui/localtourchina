/* Apply the approved storefront presentation to existing service controls. */
(()=>{
 const start=()=>{
  if(document.getElementById('root'))return;
  import('/assets/journey-resume.mjs?v=20261014-resume3').then(module=>module.mountJourneyResume()).catch(()=>{});
  document.body.classList.add('rounded-page');if(location.pathname.endsWith('multi-booking.html'))document.body.classList.add('rounded-booking-flow');
  const lang=document.documentElement.lang.startsWith('zh')?'zh':document.documentElement.lang.startsWith('en')?'en':'ko';
  const prefix=lang==='ko'?'/':'/'+lang+'/';const home=prefix;
  const t={ko:{links:['홈','여행정보','예약하기','내 일정'],menu:'메뉴',support:'카카오톡 상담',details:'예약 전 이용 안내'},zh:{links:['首页','旅行情报','预订服务','我的行程'],menu:'菜单',support:'KakaoTalk 咨询',details:'预订前使用指南'},en:{links:['Home','Travel information','Bookings','My itinerary'],menu:'Menu',support:'Chat on KakaoTalk',details:'Before you book'}}[lang];
  const header=document.querySelector('.brand-header,.topbar,.site-header');
  if(header){
   header.classList.add('rounded-page-header');
   let nav=header.querySelector('.service-nav,.nav');if(!nav){nav=document.createElement('nav');nav.className='service-nav';header.append(nav);}nav.id='main-navigation';nav.replaceChildren();
   const routes=[home,prefix+'travel-info.html',prefix+'multi-booking.html?category=ticket','/travel-planner/'];
   t.links.forEach((label,i)=>{const a=document.createElement('a');a.href=routes[i];a.textContent=label;const paid=/(multi-booking|booking|tickets|vehicles|local-guide|day-tours|private-tour|online-guide|inquiry-status)\.html$/.test(location.pathname);if(i===(paid?2:1))a.setAttribute('aria-current','page');nav.append(a)});
   header.querySelectorAll('.brand-my-trip,.journal-home-link').forEach(x=>x.remove());
   let contact=header.querySelector('.rounded-page-contact');if(!contact){contact=document.createElement('a');contact.className='rounded-page-contact';contact.href='https://pf.kakao.com/_hvrmn/chat';contact.target='_blank';contact.rel='noopener noreferrer';contact.textContent=t.support;header.append(contact);}
   const logo=header.querySelector('.brand-home');if(logo){logo.href=home;const img=logo.querySelector('img');if(img)img.src='/assets/home-20261013/mascot-clean.webp';}
   if(logo)header.querySelectorAll(':scope>a').forEach(a=>{if(a!==logo&&['로투차','罗途查','LocalTourChina'].includes(a.textContent.trim()))a.remove();});
   let toggle=header.querySelector('.mobile-nav-toggle,.redesign-menu');if(!toggle){toggle=document.createElement('button');toggle.className='rounded-page-menu';toggle.type='button';toggle.textContent=t.menu;toggle.setAttribute('aria-controls',nav.id);toggle.setAttribute('aria-expanded','false');toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('menu-open',open)});header.append(toggle);}
   const existingToggle=header.querySelector('.mobile-nav-toggle,.redesign-menu');if(existingToggle)existingToggle.setAttribute('aria-controls',nav.id);
  }
  const filename=location.pathname.split('/').pop();if(header){const free=['travel-info.html','food-map.html','reviews.html','flights.html','company.html','privacy.html','travel-library.html','travel-help.html'].includes(filename);if(free)document.body.classList.add('information-page');const purpose=document.createElement('p');purpose.className='page-purpose';purpose.textContent=free?{ko:'무료 여행 정보 · 상품을 예약하지 않아도 확인할 수 있어요.',zh:'免费旅行情报 · 不购买也可以查看。',en:'Free travel information · No booking required.'}[lang]:{ko:'선택 유료 현지 서비스 · 필요한 항목만 고르고, 예약 조건을 확인하세요.',zh:'可选付费当地服务 · 只选择需要的项目，并核对预订条件。',en:'Optional paid local services · Choose what you need and check booking terms.'}[lang];header.after(purpose);}const pose=({'tickets.html':'tickets','vehicles.html':'pickup','hotels.html':'hotel','local-guide.html':'guide','online-guide.html':'support','travel-info.html':'checklist','flights.html':'reminder','food-map.html':'photo','private-tour.html':'route','day-tours.html':'route','multi-booking.html':'route','company.html':'welcome','reviews.html':'success'})[filename];
  if(pose){const tip=document.createElement('aside');tip.className='mascot-page-tip';const image=document.createElement('img');image.src='/assets/mascot-v1/'+pose+'.webp';image.className='mascot-accent';image.alt='';image.width=96;image.height=96;image.loading='lazy';const body=document.createElement('div');const p=document.createElement('p');p.textContent={ko:'필요한 항목만 준비하세요. 날짜·인원·예약 조건을 함께 확인해요.',zh:'只准备你需要的项目，一起核对日期、人数和预订条件。',en:'Prepare what you need. Check your dates, party and booking conditions.'}[lang];const a=document.createElement('a');a.href='/travel-planner/';a.textContent={ko:'내 여행 준비 점검하기',zh:'检查我的行前准备（韩文工具）',en:'Check my preparations (Korean tool)'}[lang];body.append(p,a);tip.append(image,body);let pending=false;const place=()=>{pending=false;const host=[...document.querySelectorAll('.service-illustration-hero,.module-head,.selection-catalog>h2,main h1')].find(x=>x.getBoundingClientRect().height>0&&!x.closest('[hidden]'));if(!host){if(tip.isConnected)tip.remove();return;}const active=host.closest('.service-panel')?.id;const use=({'service-ticket':'tickets','service-vehicle':'pickup','service-hotel':'hotel','service-guide':'guide','service-info':'checklist','service-private':'route'})[active]||pose;const path='/assets/mascot-v1/'+use+'.webp';if(image.getAttribute('src')!==path)image.src=path;if(host.nextElementSibling!==tip)host.insertAdjacentElement('afterend',tip);};const observer=new MutationObserver(()=>{if(!pending){pending=true;requestAnimationFrame(place)}});observer.observe(document.querySelector('main')||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']});place();}
  if(filename==='travel-info.html'){
   const weather=document.createElement('details');weather.id='weather-information';weather.className='info-weather-disclosure';
   const summary=document.createElement('summary');summary.textContent={ko:'날씨와 관람 준비 · 10일 / 시간별',zh:'天气与观景准备 · 10天及分时预报',en:'Weather & sightseeing · 10 days / hourly'}[lang];
   const content=document.createElement('div');weather.append(summary,content);
   const slot=document.querySelector('[data-forecast-slot]');
   if(slot)slot.replaceWith(weather);
   else document.querySelector('.prep-hero,main > .hero,.page-purpose')?.after(weather);
   let started=false;weather.addEventListener('toggle',()=>{if(!weather.open||started)return;started=true;const css=document.createElement('link');css.rel='stylesheet';css.href='/assets/weather-widget.css?v=hub2';document.head.append(css);import('/assets/weather-widget.mjs').then(m=>m.mountWeatherWidget(content,{lang})).catch(()=>{started=false;content.textContent={ko:'날씨를 불러오지 못했어요. 잠시 후 다시 펼쳐 주세요.',zh:'天气暂时无法加载，请稍后重新展开。',en:'Weather could not load. Close and reopen to try again.'}[lang]});});
   const openForecast=()=>{if(location.hash==='#weather-information'){weather.open=true;requestAnimationFrame(()=>weather.scrollIntoView({block:'start'}));}};
   window.addEventListener('hashchange',openForecast);openForecast();
  }
  const rail=document.querySelector('.brand-service-rail');
  if(rail){const icons=['mountain','ticket','transfer','guide','experience','help'];rail.querySelectorAll('a').forEach((a,i)=>{a.querySelector('svg')?.remove();const img=document.createElement('img');img.src='/assets/home-20261013/icons/'+icons[i]+'-v2.svg';if(i===5)img.src='/assets/home-20261013/icons/help.svg';img.alt='';img.width=48;img.height=48;a.prepend(img)});}
  const flow=document.querySelector('.journal-flow-guide');if(flow){const anchor=rail||header;if(anchor)anchor.after(flow);}
  document.querySelectorAll('.seo-service-overview').forEach(section=>{
   const panel=section.closest('.service-panel');const hero=panel?.querySelector('.module-head,.service-illustration-hero');
   const details=document.createElement('details');details.className='rounded-service-details';const summary=document.createElement('summary');summary.textContent=t.details;details.append(summary);section.before(details);details.append(section);
   if(hero){const strip=hero.nextElementSibling?.classList.contains('service-media-strip')?hero.nextElementSibling:hero;strip.after(details);}
  });
  document.querySelectorAll('.brand-heading-icon').forEach(x=>x.remove());
  const phases=()=>{if(!flow)return;const editing=[...document.querySelectorAll('.service-panel')].some(x=>!x.hidden&&x.id!=='service-combo');const reviewing=location.hash==='#my-trip-selections';const step=reviewing?2:editing?1:0;[...flow.children].forEach((x,i)=>{x.classList.toggle('is-current',i===step);if(i===step)x.setAttribute('aria-current','step');else x.removeAttribute('aria-current');});};phases();const observer=new MutationObserver(phases);document.querySelectorAll('.service-panel').forEach(x=>observer.observe(x,{attributes:true,attributeFilter:['hidden']}));window.addEventListener('hashchange',phases);
  const combo=document.querySelector('#service-combo');if(combo&&document.body.classList.contains('rounded-booking-flow')){const area=document.getElementById('comboInquiry');const field=area?.closest('.field');if(field){const details=document.createElement('details');details.className='rounded-quote-details';const summary=document.createElement('summary');summary.textContent={ko:'전체 상담 내용 확인',zh:'查看完整咨询内容',en:'View the full inquiry text'}[lang];details.append(summary);field.before(details);details.append(field);}}
  const config={ticket:['ticket',true],vehicle:['transfer',false],guide:['guide',false],private:['hero-desktop',true],daytour:['village',true],onlineguide:['guide',false]};
  for(const [id,[asset,photo]]of Object.entries(config)){
   const hero=document.querySelector('#service-'+id+' .module-head,#service-'+id+' .service-illustration-hero');if(!hero)continue;
   hero.classList.add('rounded-service-hero');
   const copy=document.createElement('div');copy.className='rounded-hero-copy';const source=hero.querySelector('.service-illustration-copy')||hero;for(const node of [...source.children])if(node.matches('h1,p,a'))copy.append(node);hero.querySelectorAll('.service-illustration-copy,.brand').forEach(x=>x.remove());hero.prepend(copy);
   const picture=document.createElement('figure');picture.className='rounded-service-visual';
   const img=document.createElement('img');img.src='/assets/home-20261013/'+asset+'.webp';img.alt='';img.width=1448;img.height=1086;img.decoding='async';picture.append(img);
   const caption=document.createElement('figcaption');caption.textContent=photo?{ko:'현지 사진을 바탕으로 AI 보정한 이미지',zh:'基于当地实拍，经 AI 调色与构图调整',en:'AI adjustments based on local photography'}[lang]:{ko:'서비스 설명을 위한 AI 콘셉트 이미지',zh:'用于服务说明的 AI 概念图',en:'AI concept image illustrating the service'}[lang];picture.append(caption);
   hero.querySelectorAll('.service-illustration,figure').forEach(x=>x.remove());hero.append(picture);
  }
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
