import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {travelModes,renderFreeTravelRedirect} from '../brand-upgrade/travel-modes.mjs';
import {enhanceImageResolution, imageResolutionAssetPaths} from '../brand-upgrade/enhance-image-resolution.mjs';
import {recordPhotoSource, responsiveCovers} from '../brand-upgrade/responsive-covers.mjs';

const notebook = '/assets/notebook/405f1da552c8/';
const root = new URL('../../', import.meta.url);
const read = path => readFileSync(new URL(path, root));
const digest = data => createHash('sha256').update(data).digest('hex');

// Simple lossy WebP files carry dimensions directly in the VP8 keyframe.
function webp(src) {
  const bytes = read('redesign/public'+src);
  assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8 ', src);
  return {width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff, bytes: bytes.length};
}

test('package and independent covers use distinct responsive scenes in every language', () => {
  for (const lang of ['ko', 'zh', 'en']) {
    const html = enhanceImageResolution(travelModes(lang, 'package'));
    const covers = html.match(/<img\b[^>]*\/assets\/travel-scenes\/[^>]+fetchpriority="high"[^>]*>/g) || [];
    assert.equal(covers.length, 2, lang);
    for (const [i, cover] of covers.entries()) {
      assert.ok(cover.includes('/travel-scenes/'+['f01-', 'w03-'][i]));
      assert.match(cover, /sizes="\(max-width:760px\) 340px,[^"]+" alt="[^"]+" loading="eager"/);
      const candidates = [...cover.matchAll(/(\/assets\/travel-scenes\/[\w-]+\.webp) (\d+)w/g)];
      assert.deepEqual(candidates.map(([, , width]) => +width), [480, 840, 1536]);
      for (const [, src, width] of candidates) {
        const image = webp(src);
        assert.equal(image.width, +width);
        assert.equal(image.width * 2, image.height * 3);
      }
    }
  }
});


test('retired free-travel pages are light redirects rather than duplicated photographic landing pages',()=>{
 for(const lang of ['ko','zh','en']){
  const html=renderFreeTravelRedirect(lang);
  assert.match(html,/data-compatibility-redirect/);
  assert.match(html,/rel="canonical" href="https:\/\/localtourchina\.com\/(?:zh\/|en\/)?services\.html"/);
  assert.match(html,/<noscript>/);
  assert.doesNotMatch(html,/<img|<video|srcset=|data-field|data-moments/);
 }
});

test('cover variants preserve the approved source aspect and use real pixel widths', () => {
  for (const {src, width, height, variants, digest: hash} of responsiveCovers) {
    const original = read(src.slice(1));
    assert.equal(digest(original).slice(0, 10), hash, src);
    let previous = 0;
    for (const variant of variants) {
      const file = webp(variant.src);
      assert.ok(imageResolutionAssetPaths.includes(variant.src), variant.src);
      assert.equal(file.width, variant.width);
      assert.ok(file.width > previous && file.width <= width, src);
      assert.ok(Math.abs(file.height - file.width * height / width) <= 1, src);
      assert.ok(file.bytes < Math.min(original.length, 500 * 1024), variant.src);
      previous = file.width;
    }
  }
});

test('the same scene keeps its focus, caption and fallback with a slot-specific sizes hint', () => {
  const photo = '<img src="/travel-planner/assets/scenery/places/golden-whip-day.webp" alt="금편계" style="--focus:50% 50%" loading="lazy">';
  const output = enhanceImageResolution('<div class="ltc-cover-frame">'+photo+'</div>');
  assert.match(output, /alt="금편계" style="--focus:50% 50%" loading="lazy"/);
  assert.match(output, /golden-whip-day-[a-f0-9]+-768\.webp 768w/);
  assert.match(output, /sizes="\(max-width: 960px\) 75vw, 720px"/);
  assert.equal(enhanceImageResolution(output), output);
  const illustration = '<img src="/photos/nantian-hot-spring-illustration.png" alt="温泉示意图">';
  assert.match(enhanceImageResolution('<a class="store-card-image">'+illustration+'</a>'), /90vw, 440px/);
  assert.match(enhanceImageResolution(illustration), /40px\), 880px/);
  const remote = photo.replace('src="/', 'src="https://example.org/');
  assert.equal(enhanceImageResolution(remote), remote);
});

test('legacy annotations still match only the reviewed local guest-photo files', () => {
  const records = JSON.parse(read('redesign/brand-upgrade/record-photo-options.json'));
  for (const name of ['guest-airport-privacy.png', 'guest-guide-privacy.png']) {
    const path = notebook+'photos/'+name;
    const [, source, file] = recordPhotoSource('<img src="'+path+'?v=guide">');
    assert.equal(source, path);
    assert.equal(file, name);
    assert.equal(digest(read(source.slice(1))), records[name].digest);
    assert.equal(recordPhotoSource('<img data-src="'+path+'">'), null);
    assert.equal(recordPhotoSource('<img src="https://example.org'+path+'">'), null);
  }
});
