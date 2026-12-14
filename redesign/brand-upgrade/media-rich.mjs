import {sceneImage} from './product-scenes.mjs';
import {mediaImage, mediaUrl} from './media-assets.mjs';

const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const copy = (ko, zh, en) => ({ko, zh, en});
const scene = (id, caption) => ({id, caption});
const openLabel = copy('사진 크게 보기', '查看大图', 'View full-size photo');

// Each collection has a clear purpose and one or two photographs. Details,
// inclusions and booking conditions remain in the product's original content.
const profiles = {
  guide: {
    title: copy('일행에 맞춘 하루', '按同行人的节奏', 'A day at your pace.'),
    scenes: [
      scene('route-stream-stones', copy('걷는 구간과 쉬는 시간을 함께 상의해요.', '一起商量步行与休息安排。', 'Discuss walking sections and rest breaks together.')),
      scene('food-market-ingredients', copy('재료와 주문 방법이 궁금할 때 물어보세요.', '对食材和点餐方式有疑问，可以询问。', 'Ask about ingredients and ordering.')),
    ],
  },
  vehicle: {
    title: copy('좌석과 실내', '座椅与内部空间', 'Seats and space.'),
    scenes: [
      scene('vehicle-nine-interior', copy('전용차량 실내 참고. 실제 차종은 예약 전에 확인해요.', '车辆内部参考，实际车型在预订前确认。', 'Reference vehicle interior. Confirm the actual vehicle before booking.')),
      scene('vehicle-fourteen-interior', copy('여러 줄의 독립 좌석이 있는 차량 내부 참고.', '多排独立座椅的车厢参考。', 'Reference interior with rows of individual seats.')),
    ],
  },
  forest: {
    title: copy('산 위로 이어지는 길', '上山的两种视角', 'On the way into the mountains.'),
    scenes: [
      scene('cable', copy('케이블카에서 바라본 산 풍경.', '索道车厢中望见的山景。', 'Mountain scenery from a cable car.')),
      scene('bailong', copy('절벽 옆의 백룡엘리베이터.', '岩壁旁的百龙天梯。', 'The Bailong Elevator beside the cliff.')),
    ],
  },
  tickets: {
    title: copy('시설 미리 보기', '看看设施', 'A look at the facilities.'),
    scenes: [
      scene('cable', copy('삼림공원 케이블카. 포함 항목은 선택한 티켓에서 확인해요.', '森林公园索道，包含项目以所选门票确认。', 'Forest Park cable car. Check your selected ticket for inclusions.')),
      scene('bailong', copy('백룡엘리베이터. 이용 방향과 횟수는 예약 옵션에서 확인해요.', '百龙天梯，使用方向和次数在预订选项中确认。', 'Bailong Elevator. Check the booking options for direction and number of rides.')),
    ],
  },
  tianmen: {
    title: copy('천문동 안에서', '从天门洞内向外望', 'From inside Tianmen Cave.'),
    scenes: [scene('tianmen-cave', copy('천문동 안에서 바깥의 빛을 바라본 모습.', '从天门洞内望向外面的光。', 'Looking towards the light from inside Tianmen Cave.'))],
  },
  canyon: {
    title: copy('물빛과 숲 사이', '水色与森林之间', 'Water and forest.'),
    scenes: [scene('canyon', copy('대협곡의 물빛과 나무 그늘.', '大峡谷的水色与树荫。', 'Water and leafy shade in the Grand Canyon.'))],
  },
  furong: {
    title: copy('낮과 밤의 부용진', '芙蓉镇的昼与夜', 'Furong, by day and night.'),
    scenes: [
      scene('route-furong-daytime', copy('낮에 만나는 부용진의 건물과 폭포.', '白天的芙蓉镇建筑与瀑布。', 'Furong’s buildings and waterfall by daylight.')),
      scene('furong-evening', copy('불이 켜진 뒤의 부용진.', '亮灯后的芙蓉镇。', 'Furong after the lights come on.')),
    ],
  },
  stay: {
    title: copy('편안히 쉬는 시간', '好好休息的时间', 'Time to rest.'),
    scenes: [
      scene('hotel-homeinn-twin', copy('기존 호텔 자료의 트윈룸 참고.', '现有酒店资料中的双床房参考。', 'A twin-room reference from existing hotel material.')),
      scene('hotel-homeinn-breakfast', copy('기존 호텔 자료의 조식 공간 참고.', '现有酒店资料中的早餐空间参考。', 'A breakfast-room reference from existing hotel material.')),
    ],
  },
  support: {
    title: copy('말이 필요할 때', '需要沟通的时候', 'When a conversation helps.'),
    scenes: [scene('food-market-ingredients', copy('식재료와 주문 방법처럼 구체적으로 물어보세요.', '可以具体询问食材与点餐方式。', 'Ask a specific question about ingredients or ordering.'))],
  },
};

const guidePages = new Set(['korean-guide.html', 'local-guide.html']);
const vehiclePages = new Set(['airport-transfer.html', 'vehicles.html', 'day-charter.html', 'services/airport-pickup.html', 'services/airport-dropoff.html', 'services/station-transfer.html', 'services/day-charter.html', 'services/furong-transfer.html', 'services/changsha-transfer.html', 'services/fenghuang-transfer.html']);
const dailyPages = {'day-forest.html':'forest', 'day-tianmen.html':'tianmen', 'day-canyon.html':'canyon', 'day-furong.html':'furong'};
const mainMultiPages = new Set(['zhangjiajie-4days.html', 'zhangjiajie.html', 'zhangjiajie-6days.html']);
const otherMultiPages = new Set(['package-regular34.html', 'package-regular45.html', 'package-regular56.html', 'package-furong45.html', 'package-fenghuang56.html', 'package-experience45.html', 'package-trek34.html', 'package-trek45.html', 'package-trek56.html', 'zhangjiajie-4n5d.html']);
const supportPages = new Set(['online-guide.html', 'travel-help.html', 'travel-care.html']);

function renderScenes(key, lang, {compact = false, id = 'travel-scenes'} = {}) {
  const profile = profiles[key];
  const headingId = 'mr-' + id + '-title';
  const sizes = profile.scenes.length === 1 ? '(max-width: 720px) 90vw, 880px' : '(max-width: 720px) 45vw, 560px';
  const images = profile.scenes.map(item => {
    const caption = item.caption[lang] ?? item.caption.ko;
    const open = (openLabel[lang] ?? openLabel.ko) + ' · ' + caption;
    return `<figure class="mr-scene"><a class="mr-scene-photo" href="${escape(mediaUrl(item.id))}" target="_blank" rel="noopener noreferrer" aria-label="${escape(open)}">${mediaImage(item.id, lang, {className:'mr-scene-image', sizes})}</a><figcaption>${escape(caption)}</figcaption></figure>`;
  }).join('');
  return `<!-- media-rich:start --><section class="mr-scenes${compact?' mr-scenes--compact':''}" data-media-rich="${escape(key)}" data-media-count="${profile.scenes.length}" aria-labelledby="${headingId}"><header class="mr-scenes-heading"><h2 id="${headingId}">${escape(profile.title[lang] ?? profile.title.ko)}</h2></header><div class="mr-scene-grid">${images}</div></section><!-- media-rich:end -->`;
}

function addBodyClass(html, className) {
  return html.replace(/<body\b([^>]*)>/, (tag, attributes) => {
    if (/\bclass="/.test(attributes)) return '<body' + attributes.replace(/\bclass="([^"]*)"/, (_, value) => 'class="' + [...new Set((value + ' ' + className).split(/\s+/))].join(' ') + '"') + '>';
    return '<body class="' + className + '"' + attributes + '>';
  });
}

// Find a real HTML element without matching nested elements' closing tags.
function elementRange(html, tagName, matcher) {
  const expression = new RegExp('<' + tagName + '\\b[^>]*>', 'g');
  for (const match of html.matchAll(expression)) {
    if (!matcher(match[0])) continue;
    const tail = html.slice(match.index);
    let depth = 0;
    const elements = new RegExp('<\\/?' + tagName + '\\b[^>]*>', 'g');
    for (const element of tail.matchAll(elements)) {
      depth += element[0].startsWith('</') ? -1 : 1;
      if (!depth) return [match.index, match.index + element.index + element[0].length];
    }
    return null;
  }
  return null;
}

function insertBefore(html, expression, block) {
  const match = expression.exec(html);
  return match ? html.slice(0, match.index) + block + html.slice(match.index) : null;
}

function beforeMainEnd(html, block) {
  return insertBefore(html, /<footer\b[^>]*class="[^"]*service-footer[^>]*>/, block)
    ?? insertBefore(html, /<\/main>/, block)
    ?? html;
}

function afterServiceIntro(html, block) {
  const range = elementRange(html, 'section', tag => /class="[^"]*\bservice-section\b/.test(tag));
  return range ? html.slice(0, range[1]) + block + html.slice(range[1]) : beforeMainEnd(html, block);
}

function refineServiceHero(html, lang, kind) {
  const range = elementRange(html, 'section', tag => /class="[^"]*\bservice-hero\b/.test(tag));
  if (!range) return html;
  const current = html.slice(range[0], range[1]);
  if (/\bdata-media-rich-hero=/.test(current)) return html;
  const originalImage = current.match(/<img\b[^>]*>/)?.[0];
  if (!originalImage) return html;
  const imageId = kind === 'vehicle' ? 'vehicle-nine-interior' : 'route-stream-stones';
  const replacement = mediaImage(imageId, lang, {className:'mr-service-hero-image', loading:'eager', fetchpriority:'high', sizes:'(max-width: 720px) 90vw, 560px'});
  const hero = current.replace(/<section\b/, '<section data-media-rich-hero="' + kind + '"').replace(originalImage, replacement);
  let result = html.slice(0, range[0]) + hero + html.slice(range[1]);
  const source = originalImage.match(/\bsrc="([^"]+)"/)?.[1];
  // Keep a former guest-photo hero as a small, opt-in past-trip record. Never
  // attach it to a different named case or imply that a pictured guide is assigned.
  if (source && /(?:guest|family|privacy)/i.test(source) && !(html.slice(0, range[0]) + html.slice(range[1])).includes(source)) {
    const image = originalImage.replace(/\s(?:loading|fetchpriority)="[^"]*"/g, '').replace(/<img\b/, '<img loading="lazy"');
    const label = copy('이전 동행 사진 보기', '查看以往陪同照片', 'View an earlier accompaniment photo');
    const caption = copy('이전 여행의 참고 사진입니다. 가이드는 날짜에 맞춰 안내합니다.', '以往旅行的参考照片，导游按日期另行安排。', 'A reference photo from an earlier trip. Guides are arranged for your dates.');
    const record = `<details class="mr-service-records"><summary>${escape(label[lang] ?? label.ko)}</summary><figure class="story-photo mr-service-record"><a class="mr-scene-photo" href="${escape(source)}" target="_blank" rel="noopener noreferrer">${image}</a><figcaption>${escape(caption[lang] ?? caption.ko)}</figcaption></figure></details>`;
    result = insertBefore(result, /<section\b[^>]*\bid="service-config"[^>]*>/, record) ?? beforeMainEnd(result, record);
  }
  return result;
}

const coverIds = {
  '34':'tianmen-cave', '45':'cable', '56':'furong-evening', '45furong':'route-furong-daytime',
  experience45:'route-stream-stones', trek34:'huangshiview', trek45:'huangshi', trek56:'furong-riverside-evening',
  forest:'bailong', tianmen:'tianmen-cave', canyon:'canyon', furong:'furong-evening',
  'local-guide':'route-stream-stones', 'online-guide':'food-market-ingredients',
  vehicles:'vehicle-fourteen-interior', 'day-charter':'vehicle-nine-interior',
  'airport-pickup':'van', 'airport-dropoff':'vehicle-nine-interior', 'station-transfer':'van',
  'vehicles:furong-transfer':'vehicle-fourteen-interior',
  'vehicles:changsha-transfer':'vehicle-nine-interior',
  'vehicles:fenghuang-transfer':'van', tickets:'cable', 'private-tour':'huangshi',
};

function enrichCatalog(html, lang) {
  html = addBodyClass(html, 'mr-photo-catalog');
  return html.replace(/<article\b[^>]*\bdata-product-card="([^"]+)"[^>]*>[\s\S]*?<\/article>/g, (card, productId) => {
    if (card.includes('/photos/nantian-hot-spring-illustration.png') && !card.includes('data-illustration-caption')) {
      const label = copy('온천 일러스트', '温泉示意图', 'Hot spring illustration');
      return card.replace(/(<p class="store-eyebrow">[\s\S]*?)(<\/p>)/, (_, text, end) =>
        text + ' · <span data-illustration-caption>' + escape(label[lang] ?? label.ko) + '</span>' + end);
    }
    const id = coverIds[productId];
    const scenic = productId === '34' ? '' : sceneImage(productId,lang,'(max-width: 720px) 90vw, 440px');
    if (!id && !scenic) return card;
    const isTrip = new Set(['34','45','56','45furong','experience45','trek34','trek45','trek56','forest','tianmen','canyon','furong']).has(productId);
    const sizes = isTrip ? '(max-width: 720px) 90vw, 440px' : '(max-width: 650px) 88px, 112px';
    const image = scenic || mediaImage(id, lang, {className:'mr-catalog-photo', sizes});
    const cover = /(<a\b[^>]*class="[^"]*\bstore-card-image\b[^>]*>)[\s\S]*?<\/a>/;
    if (cover.test(card)) return card.replace(cover, coverMarkup => coverMarkup.replace(/<img\b[^>]*>/, image));
    // Existing service cards can be text-only. Add a decorative linked thumbnail
    // using the existing product URL, leaving every title/action/data field intact.
    const link = card.match(/<a\b[^>]*href="([^"#]+\.html(?:[^"]*)?)"/);
    if (!link || /^https?:/i.test(link[1])) return card;
    const thumbnail = `<a class="store-card-image mr-service-cover" href="${escape(link[1])}" tabindex="-1" aria-hidden="true">${image}</a>`;
    return card.replace(/(<article\b[^>]*>)/, '$1' + thumbnail);
  });
}

/** Add context-specific photos without changing a calculator or form field. */
export function enhanceMediaRichPage(input, name, lang = 'ko') {
  const page = String(name).replace(/^\/+/, '').replace(/^(?:zh|en)\//, '');
  // An explicit allowlist avoids changing medical, account, admin, private-flow
  // and inquiry pages even if new pages are added to the release manifest.
  const known = page === 'products.html' || page === 'tickets.html'
    || guidePages.has(page) || vehiclePages.has(page) || dailyPages[page]
    || mainMultiPages.has(page) || otherMultiPages.has(page) || supportPages.has(page);
  if (!known || /http-equiv=["']refresh/i.test(input)) return input;
  let html = input.replace(/<!-- media-rich:start -->[\s\S]*?<!-- media-rich:end -->/g, '');
  if (page === 'products.html') return enrichCatalog(html, lang);
  html = html.replace(/<!-- editorial:archive-gallery:start -->[\s\S]*?<!-- editorial:archive-gallery:end -->/g, '');
  html = addBodyClass(html, 'mr-visual-page');

  if (guidePages.has(page) || vehiclePages.has(page)) {
    html = addBodyClass(html, 'mr-service-page');
    html = refineServiceHero(html, lang, guidePages.has(page) ? 'guide' : 'vehicle');
    return afterServiceIntro(html, renderScenes(guidePages.has(page) ? 'guide' : 'vehicle', lang, {id:'service-scenes'}));
  }
  if (page === 'tickets.html') {
    // A real cable-car view replaces the former square service illustration.
    html = html.replace(/<img\b[^>]*\bsrc=["'](?:\/)?assets\/designed\/ticket-service\.webp["'][^>]*>/, mediaImage('cable', lang, {loading:'eager', fetchpriority:'high', sizes:'(max-width: 920px) calc(100vw - 40px), 880px'}));
    const block = renderScenes('tickets', lang, {compact:true, id:'ticket-scenes'});
    const range = elementRange(html, 'div', tag => /\bid="service-ticket"/.test(tag))
      ?? elementRange(html, 'section', tag => /\bid="service-ticket"/.test(tag));
    if (!range) return html;
    const panel = html.slice(range[0], range[1]);
    const enriched = insertBefore(panel, /<(?:div|section)\b[^>]*\bid="reservation"[^>]*>/, block);
    return enriched ? html.slice(0, range[0]) + enriched + html.slice(range[1]) : html;
  }
  if (dailyPages[page]) {
    const block = renderScenes(dailyPages[page], lang, {id:'day-scenes'});
    return insertBefore(html, /<section\b[^>]*\bid="included"[^>]*>/, block)
      ?? insertBefore(html, /<div\b[^>]*class="[^"]*\bjd-detail-layout\b[^>]*>/, block)
      ?? beforeMainEnd(html, block);
  }
  if (mainMultiPages.has(page) || otherMultiPages.has(page)) {
    const block = renderScenes('stay', lang, {compact:mainMultiPages.has(page), id:'trip-scenes'});
    return insertBefore(html, /<section\b[^>]*\bid="(?:price-reference|included)"[^>]*>/, block)
      ?? insertBefore(html, /<section\b[^>]*\bid="(?:quote|service-config)"[^>]*>/, block)
      ?? beforeMainEnd(html, block);
  }
  if (supportPages.has(page)) return afterServiceIntro(refineServiceHero(html, lang, 'support'), renderScenes('support', lang, {id:'support-scenes'}));
  return html;
}
