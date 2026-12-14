// These are proportional WebP encodes of approved site images. Keep the source
// names intact for old links, photo credits, illustrations and gallery scripts.
// The ten hex digits identify the SHA-256 of the input. No cropping or upscaling.
const places = '/travel-planner/assets/scenery/places/';
const notebook = '/assets/notebook/405f1da552c8/photos/';
const standalone = '(max-width: 920px) calc(100vw - 40px), 880px';
// In the second column of a 16:9 cover, the *height* scales a 4:3 photograph.
const companion = '(max-width: 960px) 75vw, 720px';
const inset = '(max-width: 760px) calc(100vw - 40px), 584px';

function cover(src, digest, width, height, sizes, widths = [480, 768, 1080, 1440]) {
  const name = src.endsWith('/sanya-private/3.jpg') ? 'sanya-private-3' : src.split('/').pop().split('.')[0];
  const variants = widths.map(w => ({width: w, src: `/assets/responsive-covers/${name}-${digest}-${w}.webp`}));
  return {src, digest, width, height, sizes, variants};
}

export const responsiveCovers = [
  cover(places+'golden-whip-day.webp', '08528344d7', 4032, 3024, companion),
  cover(places+'furong-night.webp', '24fb924577', 1448, 1086, companion),
  cover(places+'tianzishan-day.webp', '882306c6ab', 1448, 1086, companion),
  cover(places+'fenghuang-night.webp', '1722b21951', 1448, 1086, '(max-width: 640px) 90vw, 570px', [480, 768, 1080]),
  cover(places+'tianmen-day.webp', '72029f44c7', 1800, 1013, '(max-width: 960px) 96vw, 960px'),
  cover(places+'furong-day.webp', '8467e313bb', 1448, 1086, standalone),
  cover('/photos/changsha-south.jpg', '4984c0a81c', 2560, 1536, standalone),
  cover('/photos/nantian-hot-spring-illustration.png', 'abbb45ee65', 1536, 1024, standalone),
  cover('/assets/media/sanya-private/3.jpg', '83545fd13d', 1700, 1129, standalone),
  cover(notebook+'mist.webp', '9368694eb8', 1080, 1440, '(max-width: 760px) calc(100vw - 40px), 720px', [480, 768, 1080]),
  cover(notebook+'golden-whip-owner-real.webp', '66e6b3de56', 1672, 1115, inset),
  cover(notebook+'bailong.webp', '186aafd5b0', 1240, 2126, '(max-width: 540px) calc(100vw - 40px), 500px', [400, 640, 960]),
  cover(notebook+'furong-riverside-evening.jpg', '9684a34352', 1800, 1350, '(max-width: 760px) calc(100vw - 40px), 440px', [480, 768, 1080]),
];

// The legacy ?v=guide flag selects an annotation, not a different photo.
// Only a local notebook path can be passed to the build's digest check.
export function recordPhotoSource(tag) {
  return tag.match(/\ssrc="(\/assets\/notebook\/[a-f0-9]+\/photos\/([a-z-]+\.png))(?:[?#][^"]*)?"/);
}
