const scenes=[
 ['walk',10,'숲길 끝에 만난 봉우리','沿林间小路看峰林','Peaks beyond the forest'],
 ['together',10,'둘러앉아 골라 먹는 꼬치','围一桌，挑串吃','Skewers to share'],
 ['tea',10,'찻잔을 건네는 손','接一杯刚泡好的茶','A freshly brewed cup'],
 ['boat',8,'배를 타고 동굴 속으로','泛舟地下河','Boating through a cave'],
 ['town',10,'부용진 골목 산책','漫步芙蓉镇','A walk through Furong'],
 ['table',10,'불맛 가득한 한 끼','小炒趁热吃','From wok to table'],
];
const dir='/assets/local-films/';
export const experienceFiles=scenes.flatMap(([name])=>['.mp4','.webp'].map(ext=>dir+name+ext));
export function localFilms(input,lang,page){
 const html=input.replace(/<!-- local-films:start -->[\s\S]*?<!-- local-films:end -->/g,'');
 if(!['index.html','free-travel.html','scenes.html'].includes(page))return html;
 const t=(ko,zh,en)=>({ko,zh,en})[lang];
 const anchor=page==='scenes.html'?'<div class="lt-field-exits">':'<!-- field-strip:start -->';
 const title=t('함께 먹고, 함께 걷고','一起吃，一起逛','Meals and moments to share');
 const story=page==='index.html'?`<p class="lt-film-story">${t('여섯 식구가 여행 후기에 남긴 건 전용차로 여유롭게 다닌 시간과 현지 음식 이야기였어요.','一家六口在游记里写到，坐着专车慢慢逛，还尝了当地菜。','In their trip report, a family of six recalls exploring at their own pace in a private car and trying local dishes.')}
 <a href="https://cafe.naver.com/f-e/cafes/31682774/articles/265" target="_blank" rel="noopener noreferrer">${t('가족 여행 후기 읽기','读这家人的游记','Read their story in Korean')} <span aria-hidden="true">↗</span></a></p>`:'';
 const cards=scenes.map(([key,length,...names])=>`<a href="${dir+key}.mp4" class="lt-film-item" aria-haspopup="dialog" data-reel="${key}">
  <img src="${dir+key}.webp" alt="" width="960" height="540" loading="lazy" decoding="async">
  <span class="lt-film-length" dir="ltr">0:${String(length).padStart(2,'0')}</span>
  <span class="lt-film-caption"><svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true"><circle cx="18" cy="18" r="17" stroke="currentColor" stroke-width="1.4"/><path d="M15 11.5 25 18l-10 6.5z" fill="currentColor"/></svg><strong>${t(...names)}</strong></span>
 </a>`).join('');
 if(!html.includes(anchor))throw new Error('Missing film section anchor for '+page);
 const block=`<!-- local-films:start --><section class="lt-local-films" id="local-films" aria-labelledby="lt-moments-title">
 <h2 id="lt-moments-title">${title}</h2>
 <div class="lt-film-row">${cards}</div>${story}
 <dialog class="lt-film-room" aria-labelledby="lt-watch-title">
  <div><strong id="lt-watch-title">${title}</strong>
   <button data-reel-close type="button" aria-label="${t('닫기','关闭','Close')}" autofocus><svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 5 14 14M5 19 19 5"/></svg></button>
  </div>
  <video controls playsinline muted preload="none"></video>
  <p hidden role="status">${t('영상을 불러오지 못했어요. 사진으로 둘러보세요.','视频暂时无法播放，请稍后再试。','Video unavailable. You can browse the photos instead.')}</p>
  <div class="lt-film-picker">${scenes.map(([key,,...names])=>`<button type="button" data-reel-select="${key}">${t(...names)}</button>`).join('')}</div>
 </dialog>
 </section><!-- local-films:end -->`;
 return html.replace(anchor,()=>block+anchor);
}
