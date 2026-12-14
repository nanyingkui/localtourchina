const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
const normalizeLanguage = lang => String(lang).startsWith('zh') ? 'zh' : String(lang).startsWith('en') ? 'en' : 'ko';
const safeJson = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const reviewId = 'UgxY-AYDffnOabY5bGF4AaABAg';

const copy = {
  ko: {
    eyebrow: 'YouTube에서 보던 로투차',
    title: '어떤 여행인지, 먼저 보고 결정하세요.',
    intro: '관광지 동선부터 공항 도착, 현지 식당까지. 로투차가 현장에서 기록한 여행입니다.',
    channel: '로투차 YouTube 채널',
    watch: '현장 영상 보기',
    photos: '사진은 홈페이지의 현장 자료이며, 영상 캡처가 아닙니다.',
    note: '한국어 영상입니다. 촬영 후 운영 방식이 바뀔 수 있어 방문일 안내는 다시 확인해 주세요.',
    reviewLabel: '영상 아래 남겨진 여행 경험',
    reviewTitle: '영상으로 알고, 팀과 함께 여행했어요.',
    reviewBody: '영상을 보고 일일투어를 선택한 여행자는 다른 가이드가 배정된 뒤에도 상담과 현장 안내가 잘 이어졌다고 전했습니다.',
    reviewSource: 'YouTube 공개 댓글 요약',
    reviewLink: '댓글 원문 보기',
    reviewNote: '작성자의 당시 경험을 요약했습니다.',
    team: '상담 담당자와 현지 가이드는 여행 날짜와 요청 사항에 맞춰 안내해 드립니다.',
    close: '영상 닫기',
    loading: '영상을 불러오는 중입니다.',
    failed: '여기서 영상을 불러오지 못했어요. YouTube에서 바로 확인해 주세요.',
    fallback: 'YouTube에서 열기',
    cards: [
      ['국가삼림공원, 실제로 걷는 길', '백룡엘리베이터·원가계·천자산의 동선을 미리 살펴보세요.', '삼림공원 하루투어 보기', '국가삼림공원의 황석채 봉우리 자료 사진'],
      ['공항에 도착하면 이렇게 만나요', '픽업이 어떻게 진행되는지 영상으로 먼저 확인해 보세요.', '공항 픽업 안내', '비어 있는 차량 좌석의 자료 사진'],
      ['풍경 너머, 현지의 일상까지', '시장과 식당에서 만나는 장가계의 생활을 담았습니다.', '현지 가이드 안내', '현지 식당의 식재료 진열 자료 사진'],
    ],
  },
  zh: {
    eyebrow: '在 YouTube 认识罗途查',
    title: '先看看真实的旅行，再做决定。',
    intro: '从景区路线、机场抵达，到当地市场和餐厅，看看罗途查在现场记录的旅行。',
    channel: '罗途查 YouTube 频道',
    watch: '观看实地视频',
    photos: '图片为网站已有现场资料图，并非视频截图。',
    note: '视频为韩语。拍摄后运营安排可能变化，请确认到访日期的最新说明。',
    reviewLabel: '旅行者留在视频下的经历',
    reviewTitle: '从视频认识，再由团队陪同。',
    reviewBody: '这位旅行者看过视频后选择了一日游，并分享了分配另一位导游后，咨询与现场服务仍然衔接顺畅的经历。',
    reviewSource: 'YouTube 公开留言摘要',
    reviewLink: '查看留言原文',
    reviewNote: '此处为作者当时经历的摘要。',
    team: '咨询人员与当地导游根据出行日期及具体需求安排。',
    close: '关闭视频',
    loading: '正在加载视频。',
    failed: '暂时无法在这里加载视频，请在 YouTube 查看。',
    fallback: '在 YouTube 打开',
    cards: [
      ['森林公园，实际怎么走', '提前了解百龙天梯、袁家界与天子山的游览动线。', '查看森林公园一日游', '国家森林公园黄石寨峰林资料照片'],
      ['抵达机场，如何会合', '用视频了解接机的实际过程。', '了解机场接送', '空置车内座椅资料照片'],
      ['风景之外，还有当地生活', '走进市场与餐厅，看看张家界的日常。', '了解当地导游服务', '当地餐厅食材陈列资料照片'],
    ],
  },
  en: {
    eyebrow: 'Meet LocalTourChina on YouTube',
    title: 'See the journey before you decide.',
    intro: 'Walking routes, airport arrivals and local food: travel recorded on location by LocalTourChina.',
    channel: 'LocalTourChina on YouTube',
    watch: 'Watch the field video',
    photos: 'Photos are from our website archive, not frames from the videos.',
    note: 'Videos are in Korean. Operations may have changed since filming; check guidance for your visit date.',
    reviewLabel: 'A traveller’s experience in the comments',
    reviewTitle: 'From watching a video to travelling with the team.',
    reviewBody: 'After finding LocalTourChina through its videos, this traveller booked a day tour and described helpful coordination and on-site guidance with a different assigned guide.',
    reviewSource: 'Summary of a public YouTube comment',
    reviewLink: 'Read the original comment',
    reviewNote: 'A summary of the author’s experience at the time.',
    team: 'Your consultation contact and local guide are arranged around your dates and requests.',
    close: 'Close video',
    loading: 'Loading the video.',
    failed: 'The video could not load here. You can open it directly on YouTube.',
    fallback: 'Open on YouTube',
    cards: [
      ['The Forest Park, on foot', 'Preview the route through Bailong, Yuanjiajie and Tianzi Mountain.', 'View the Forest Park day tour', 'Archive photo of Huangshizhai peaks in the Forest Park'],
      ['What happens when you arrive?', 'See how an airport pickup works before you travel.', 'Explore airport transfers', 'Archive photo of unoccupied vehicle seats'],
      ['Local life beyond the scenery', 'Explore Zhangjiajie through its markets and restaurants.', 'Explore local guide services', 'Archive photo of ingredients displayed at a local restaurant'],
    ],
  },
};

const selections = [
  {id:'Bwirejhyn1o', photo:'huangshi.webp', width:1280, height:647, paths:{ko:'/day-forest.html', zh:'/zh/tours/forest.html', en:'/en/tours/forest.html'}},
  {id:'M12d9W4QpUI', photo:'vehicle-fourteen-interior.jpg', width:1706, height:1279, paths:{ko:'/airport-transfer.html', zh:'/zh/airport-transfer.html', en:'/en/airport-transfer.html'}},
  {id:'URJYJh57Gk8', photo:'food-market-ingredients.webp', width:999, height:1280, paths:{ko:'/korean-guide.html', zh:'/zh/local-guide.html', en:'/en/local-guide.html'}},
];

function youtubeUrl(value, videoId, commentId) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !['youtube.com', 'www.youtube.com'].includes(url.hostname) || url.pathname !== '/watch' || url.searchParams.get('v') !== videoId) return null;
    if (commentId && url.searchParams.get('lc') !== commentId) return null;
    return `https://www.youtube.com/watch?v=${videoId}${commentId ? '&lc=' + commentId : ''}`;
  } catch { return null; }
}

/** Render maintained public evidence only. No live counts, remote images or iframe requests. */
export function renderVideoEvidence(lang = 'ko', {videos = [], reviews = [], packageOnly=false, assetBase = '/assets/notebook/'} = {}) {
  lang = normalizeLanguage(lang);
  const t = copy[lang];
  const base = String(assetBase).replace(/\/$/, '') + '/';
  const selected = selections.flatMap((selection, index) => {
    const source = videos.find(video => video?.id === selection.id);
    const url = source && youtubeUrl(source.url, selection.id);
    if (!url || !source.title?.ko) return [];
    const [title, description, service, alt] = t.cards[index];
    return [{...selection, title, description, service, alt, video:{id:selection.id, url, title:{ko:String(source.title.ko), zh:String(source.title.zh || source.title.ko), en:String(source.title.en || source.title.ko)}, format:source.format === 'short' ? 'short' : 'video', displayTitle:title}}];
  });
  if (!selected.length) return '';
  const record = reviews.find(review => review?.id === reviewId && review.kind === 'review' && review.classification === 'guest_travel_review');
  const reviewUrl = record && youtubeUrl(record.sourceUrl, '7QMuXRdhyHg', reviewId);
  const review = reviewUrl ? `<aside class="ve-review" aria-labelledby="ve-review-title">
    <div><p class="ve-review-label">${t.reviewLabel}</p><h3 id="ve-review-title">${t.reviewTitle}</h3><p>${t.reviewBody}</p></div>
    <div class="ve-review-source"><strong>${escapeHtml(record.author)}</strong><span>${t.reviewSource}</span><a href="${escapeHtml(reviewUrl)}" target="_blank" rel="noopener noreferrer">${t.reviewLink}</a><small>${t.reviewNote}</small></div>
  </aside>` : '';
  const cards = selected.map(item => `<article class="ve-card">
    <a class="ve-watch" href="${escapeHtml(item.video.url)}" data-evidence-video="${item.id}" data-evidence-placement="video_card" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(t.watch + ': ' + item.title)}">
      <span class="ve-photo"><img src="${escapeHtml(base + 'photos/' + item.photo)}" alt="${escapeHtml(item.alt)}" width="${item.width}" height="${item.height}" loading="lazy" decoding="async"><span class="ve-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 5.5 19 12 8 18.5Z" fill="currentColor"/></svg>YouTube</span></span>
      <div class="ve-copy"><h3>${item.title}</h3><span class="ve-description">${item.description}</span><span class="ve-watch-label">${t.watch}</span></div>
    </a>
${packageOnly?'':`<a class="ve-service" href="${item.paths[lang]}" data-ed-action="video_related_service">${item.service}</a>`}
  </article>`).join('');
  const configuration = {lang, videos:selected.map(item => item.video), loading:t.loading, failed:t.failed};
  return `<section class="ed-shell ed-section ve-evidence" id="local-videos" data-video-evidence data-lang="${lang}" aria-labelledby="ve-title">
    <div class="ve-heading"><div><p class="ve-eyebrow">${t.eyebrow}</p><h2 id="ve-title">${t.title}</h2><p class="ve-intro">${t.intro}</p></div><a class="ve-channel" href="https://www.youtube.com/@Lctch" target="_blank" rel="noopener noreferrer">${t.channel}</a></div>
    <div class="ve-grid">${cards}</div>
    <p class="ve-photo-note">${t.photos}</p>
    ${review}
    <p class="ve-team">${t.team}</p><p class="ve-context">${t.note}</p>
    <dialog class="ve-dialog" id="ve-video-dialog" aria-labelledby="ve-dialog-title">
      <div class="ve-dialog-header"><h2 id="ve-dialog-title">${t.watch}</h2><button type="button" class="ve-dialog-close" data-evidence-close>${t.close}<span aria-hidden="true"> ×</span></button></div>
      <div class="ve-dialog-status" data-evidence-status role="status" aria-live="polite"><p data-evidence-message>${t.loading}</p><a data-evidence-fallback href="https://www.youtube.com/@Lctch" target="_blank" rel="noopener noreferrer">${t.fallback}</a></div>
      <div class="ve-player-host" id="ve-video-host" data-evidence-host hidden></div>
    </dialog>
    <script type="application/json" data-evidence-config>${safeJson(configuration)}</script>
  </section>`;
}
