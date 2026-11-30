import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {enhanceMediaRichPage} from '../brand-upgrade/media-rich.mjs';
import {RESPONSIVE_MEDIA} from '../brand-upgrade/media-responsive.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8').replace(/<!-- media-rich:start -->[\s\S]*?<!-- media-rich:end -->/g, '');
const controls = html => html.match(/<(?:input|select|textarea|button)\b[^>]*>/g) ?? [];
const richCount = html => (html.match(/<!-- media-rich:start -->/g) ?? []).length;

test('protected and inquiry pages are byte-for-byte unchanged', () => {
  const sample = '<!doctype html><body class="test"><main><input name="passport"><button>예약</button></main></body>';
  for (const file of ['care/index.html','zh/care/index.html','admin.html','app/index.html','consultation.html','service-consultation.html','configure.html','inquiry-status.html','trips.html']) {
    assert.equal(enhanceMediaRichPage(sample, file, 'ko'), sample, file);
  }
});

test('service photos replace only the generic gallery and preserve every form control', () => {
  const base = read('korean-guide.html');
  const source = base.replace('</main>', '<!-- editorial:archive-gallery:start --><section id="old-generic-archive">old gallery</section><!-- editorial:archive-gallery:end --></main>');
  const result = enhanceMediaRichPage(source, 'korean-guide.html', 'ko');
  assert.deepEqual(controls(result), controls(source));
  assert.equal(richCount(result), 1);
  assert.ok(result.includes('mr-service-page'));
  assert.ok(!result.includes('old-generic-archive'));
  assert.equal(enhanceMediaRichPage(result, 'korean-guide.html', 'ko'), result);
  assert.ok(result.includes('₩220,000'));
  assert.ok(result.indexOf('data-media-rich="guide"') < result.indexOf('id="service-config"'));
});

test('ticket photos are inside the active ticket panel and leave all controls intact', () => {
  const source = read('tickets.html');
  const result = enhanceMediaRichPage(source, 'tickets.html', 'ko');
  assert.deepEqual(controls(result), controls(source));
  assert.equal(richCount(result), 1);
  assert.ok(result.indexOf('id="service-ticket"') < result.indexOf('data-media-rich="tickets"'));
  assert.ok(result.indexOf('data-media-rich="tickets"') < result.indexOf('id="reservation"'));
  assert.equal(enhanceMediaRichPage(result, 'tickets.html', 'ko'), result);
});

test('day-tour imagery sits by itinerary and does not move quote or change inclusions', () => {
  const source = read('day-forest.html');
  const result = enhanceMediaRichPage(source, 'day-forest.html', 'ko');
  assert.deepEqual(controls(result), controls(source));
  assert.equal(richCount(result), 1);
  assert.ok(result.indexOf('data-media-rich="forest"') < result.indexOf('id="included"'));
  assert.ok(!result.match(/data-media-rich="forest"[\s\S]*?huangshi\.jpg/));
  assert.equal(enhanceMediaRichPage(result, 'day-forest.html', 'ko'), result);
});

test('catalogue covers and service thumbnails preserve actions, attributes and visible prices', () => {
  const source = read('products.html');
  const result = enhanceMediaRichPage(source, 'products.html', 'ko');
  assert.deepEqual(controls(result), controls(source));
  assert.deepEqual(result.match(/data-product-card="[^"]*"/g), source.match(/data-product-card="[^"]*"/g));
  assert.deepEqual(result.match(/data-choice="[^"]*"/g), source.match(/data-choice="[^"]*"/g));
  assert.ok(result.includes('mr-service-cover'));
  for (const [productId, photoId, expectedSource] of [
    ['34', 'tianmen-cave', '/assets/visual-stories/20261130-rich/tianmen-cave-native.jpg'],
    ['experience45', 'route-stream-stones', '/assets/visual-stories/20261130-rich/route-stream-stones.jpg'],
  ]) {
    const card = result.match(new RegExp(`<article\\b[^>]*data-product-card="${productId}"[^>]*>[\\s\\S]*?<\\/article>`))?.[0];
    assert.ok(card, `catalogue product ${productId} remains present`);
    const image = card.match(new RegExp(`<img\\b[^>]*data-travel-photo="${photoId}"[^>]*>`))?.[0];
    assert.ok(image, `${productId} keeps the intended real photo ${photoId}`);
    const media = RESPONSIVE_MEDIA[photoId];
    const largest = media.variants.reduce((a, b) => a.width > b.width ? a : b);
    assert.equal(media.src, expectedSource, `${photoId} uses its reviewed highest-resolution source`);
    assert.equal(largest.src, expectedSource);
    assert.equal(largest.width, media.width);
    assert.equal(image.match(/\bsrc="([^"]+)"/)?.[1], expectedSource);
    assert.equal(image.match(/\bsrcset="([^"]+)"/)?.[1], media.variants.map(variant => `${variant.src} ${variant.width}w`).join(', '));
    assert.equal(image.match(/\bwidth="([^"]+)"/)?.[1], String(media.width));
    assert.equal(image.match(/\bheight="([^"]+)"/)?.[1], String(media.height));
    for (const variant of media.variants) assert.ok(fs.existsSync(path.join(root, variant.src.slice(1))), variant.src);
  }
  assert.equal(enhanceMediaRichPage(result, 'products.html', 'ko'), result);
});

test('all three language versions receive localized captions', () => {
  const source = read('day-furong.html');
  for (const [lang, label] of [['ko','부용진'], ['zh','芙蓉镇'], ['en','Furong']]) {
    const result = enhanceMediaRichPage(source, `${lang === 'ko' ? '' : lang + '/'}day-furong.html`, lang);
    assert.ok(result.includes(label), lang);
    assert.equal(richCount(result), 1, lang);
    assert.deepEqual(controls(result), controls(source), lang);
  }
});
