import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getPlan, TIER_IDS, DURATION_IDS } from '../brand-upgrade/product-range-data.mjs';
import { renderRange, renderSelectDetail } from '../brand-upgrade/product-range.mjs';
import { renderComparison } from '../brand-upgrade/comparison.mjs';
import { sceneImage } from '../brand-upgrade/product-scenes.mjs';
import { tripCatalog } from '../src/trip-catalog.mjs';

const load = name => JSON.parse(readFileSync(new URL('../../catalog-site/' + name, import.meta.url), 'utf8'));
const retired = /七星山|칠성산|치싱산|qi[ -]?xing|seven[ -]?star|레일썰매|轨道滑车|rail sled/i;
const fixedCar = /전용\s*차|벤츠|奔驰|独立包车|全程专车|private vehicle|Mercedes|driver-guide/i;
const furong = /부용진|芙蓉镇|Furong/i;
const catalog = load('catalog.json');

test('Current itinerary summaries exclude the retired mountain visit', () => {
  for (const data of [tripCatalog, load('product-intros.json'), load('route-highlights.json')]) {
    assert.doesNotMatch(JSON.stringify(data), retired);
  }
});

for (const lang of ['ko', 'zh', 'en']) {
  test(lang + ' multi-day plans include transport and a group guide without guaranteeing a dedicated car', () => {
    for (const nights of DURATION_IDS) for (const tier of TIER_IDS) {
      const plan = getPlan(lang, nights, tier);
      assert.doesNotMatch(JSON.stringify(plan), retired);
      assert.doesNotMatch(JSON.stringify(plan), fixedCar);
      assert.match(plan.scope.rows[0][1], /일정 내 이동비|行程内交通费|transport costs/i);
      assert.match(plan.scope.rows[0][1], /전담 한국어 가이드|专属韩语导游|guide for your group only/i);
      if (nights === 5) {
        assert.match(plan.itinerary[4].title, furong);
        if (tier === 'classic') {
          assert.match(plan.classic.inclusions.join(' '), /보봉호|宝峰湖|Baofeng/i);
          assert.match(plan.classic.inclusions.join(' '), furong);
        }
      }
    }
  });
  test(lang + ' sales pages and walking tour photos reflect the remaining itinerary', () => {
    for (const markup of [renderRange(lang), renderSelectDetail(lang), renderComparison(lang, {catalog})]) {
      assert.doesNotMatch(markup, retired);
    }
    assert.match(sceneImage('trek45', lang, '100vw'), /tianzi-/);
    assert.match(sceneImage('trek56', lang, '100vw'), /furong-/);
  });
}
