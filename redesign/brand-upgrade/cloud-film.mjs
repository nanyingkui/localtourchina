export const filmFiles=['wide','tall'].flatMap(view=>['mp4','webp'].map(ext=>'/assets/cloud-film/summits-'+view+'.'+ext));
export function cloudFilm(lang){
 const t=(ko,zh,en)=>({ko,zh,en})[lang];
 const base=lang==='ko'?'/':'/'+lang+'/';
 const title=t('장가계, 우리답게','张家界，尽兴而游','Zhangjiajie, your way');
 const chapters=[t('구름 속 케이블카','索道穿云','Cableway'),t('사암 봉우리','峰林之间','Stone peaks'),t('안개에 잠긴 숲','雾中的山林','Mist forest')];
 const mode=(href,label,detail)=>`<a href="${href}"><span>${label}<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></span><small>${detail}</small></a>`;
 return `<section class="lt-opening" data-opening aria-labelledby="cloud-title">
  <picture aria-hidden="true">
   <source media="(max-aspect-ratio: 4/5)" srcset="/assets/cloud-film/summits-tall.webp">
   <img src="/assets/cloud-film/summits-wide.webp" alt="" width="1920" height="1080" loading="eager" fetchpriority="high" decoding="async">
  </picture>
  <video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" disablepictureinpicture data-wide="/assets/cloud-film/summits-wide.mp4" data-tall="/assets/cloud-film/summits-tall.mp4"></video>
  <div class="lt-opening-copy">
   <span class="lt-opening-brand" lang="en">LOCALTOUR CHINA</span>
   <h1 id="cloud-title">${title}</h1>
   <nav aria-label="${t('여행 방식','出行方式','Travel style')}" data-travel-mode="package">
    ${mode('#package-options',t('단독 패키지','独立成团','Private packages'),t('일정과 요금 보기','查看套餐行程与价格','Itineraries and prices'))}
    ${mode(base+'free-travel.html',t('자유여행','自由行','Independent travel'),t('직접 계획 · 일부 예약','自己规划或按需委托','Guides and services'))}
   </nav>
  </div>
  <div class="lt-opening-foot">
   <button hidden type="button" data-film-toggle aria-label="${t('영상 재생','播放视频','Play video')}" data-play="${t('영상 재생','播放视频','Play video')}" data-pause="${t('영상 일시 정지','暂停视频','Pause video')}">
    <svg width="42" height="42" aria-hidden="true" viewBox="0 0 44 44" fill="none" stroke="currentColor">
     <circle cx="22" cy="22" r="20" opacity=".54"/><circle cx="22" cy="22" r="20" stroke-width="2" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" transform="rotate(-90 22 22)" data-film-time/>
     <path data-film-play fill="currentColor" d="M18.5 15.5 29 22l-10.5 6.5z"/><path data-film-pause stroke-width="3" d="M18.5 16v12m7-12v12"/>
    </svg>
   </button>
   <span aria-hidden="true" data-shot-titles="${chapters.join('|')}">${chapters[0]}</span>
   <a href="#local-films"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="m10 8 6 4-6 4z" fill="currentColor" stroke="none"/></svg>${t('여행 영상','体验短片','Trip films')}</a>
   <a href="${base}scenes.html"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.4"/><path d="m4 18 5-5 3 3 5-6 4 5"/></svg>${t('여행 사진 보기','旅行图集','Gallery')}</a>
  </div>
 </section>`;
}
