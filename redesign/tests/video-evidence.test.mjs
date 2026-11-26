import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {renderVideoEvidence} from '../brand-upgrade/video-evidence.mjs';

const videos = JSON.parse(fs.readFileSync(new URL('../src/video-guides.json', import.meta.url), 'utf8'));
const reviews = JSON.parse(fs.readFileSync(new URL('../../src/youtube-reviews.json', import.meta.url), 'utf8'));
const options = {videos, reviews, assetBase:'/assets/notebook/example/'};
const configOf = html => JSON.parse(html.match(/<script type="application\/json" data-evidence-config>([\s\S]+?)<\/script>/)[1]);

test('video evidence has working no-JavaScript links without third-party thumbnail requests', () => {
  const html = renderVideoEvidence('ko', options);
  const config = configOf(html);
  assert.equal(config.videos.length, 3);
  for (const video of config.videos) {
    assert.ok(videos.some(source => source.id === video.id && source.url === video.url));
    assert.ok(html.includes(`href="${video.url}" data-evidence-video="${video.id}"`));
  }
  assert.equal((html.match(/<img\b/g) || []).length, 3);
  assert.doesNotMatch(html, /<iframe|<img[^>]+src="https?:|i\.ytimg\.com/);
  assert.match(html, /<dialog[^>]+id="ve-video-dialog"/);
  assert.match(html, /댓글 원문 보기/);
});

test('untrusted or missing source records cannot turn into invented video or guest evidence', () => {
  assert.equal(renderVideoEvidence('ko'), '');
  const wrongOrigin = videos.map(video => ({...video, url:video.url.replace('www.youtube.com', 'www.youtube.com.example.org')}));
  assert.equal(renderVideoEvidence('ko', {...options, videos:wrongOrigin}), '');
  const ownerComments = reviews.map(review => ({...review, kind:'context', classification:'owner_information'}));
  const html = renderVideoEvidence('ko', {...options, reviews:ownerComments});
  assert.doesNotMatch(html, /class="ve-review"/);
});

test('translated routes remain concrete and source data cannot escape its JSON container', () => {
  for (const [lang, route] of [['ko','/day-forest.html'], ['zh','/zh/tours/forest.html'], ['en','/en/tours/forest.html']]) {
    const html = renderVideoEvidence(lang, options);
    assert.ok(html.includes(`href="${route}"`));
    assert.equal(configOf(html).lang, lang);
  }
  const attack = '</script><script>alert(1)</script>';
  const changed = videos.map(video => ({...video, title:{...video.title, ko:attack}}));
  const html = renderVideoEvidence('ko', {...options, videos:changed});
  assert.ok(!html.includes(attack));
  assert.equal(configOf(html).videos[0].title.ko, attack);
});
