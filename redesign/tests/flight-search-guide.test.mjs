import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../../' + name, import.meta.url), 'utf8');
const data = JSON.parse(read('src/winter-flights.json'));
const direct = data.itineraries.filter(({outbound}) =>
  outbound.segments.length === 1 && !outbound.stops && !outbound.segments[0].isStop &&
  outbound.segments[0].arriveAirport === 'DYG');
for (const prefix of ['', 'zh/']) {
  test(prefix + 'flights.html provides time examples and current search without running JavaScript', () => {
    const html = read(prefix + 'flights.html');
    assert.match(html, prefix ? /<title>韩国到张家界的飞行时间/ : /<title>장가계 비행시간/);
    assert.doesNotMatch(html, /11·12월|11、12月/);
    assert.ok(html.includes('rel="canonical" href="https://localtourchina.com/' + prefix + 'flights.html"'));
    assert.match(html, /href="airport-transfer.html"/);
    assert.match(html, /href="https:\/\/kr\.trip\.com\/flights\//);
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    const dates = direct.map(f => f.outbound.departTime.slice(0,10)).sort();
    assert.ok(html.includes(dates[0] + ' – ' + dates.at(-1)));
    for (const code of new Set(direct.map(f => f.origin))) {
      const mins = direct.filter(f => f.origin === code).map(f => f.outbound.duration);
      const fmt = m => Math.floor(m/60) + (prefix ? '小时' : '시간 ') + (m%60 ? m%60 + (prefix ? '分' : '분') : '');
      const range = [...new Set([Math.min(...mins), Math.max(...mins)])].map(fmt).join('–');
      assert.ok(html.includes(code + '</dt><dd>' + range + '</dd>'), code);
    }
    for (const name of ['tickets','private-tour','company','travel-info','food-map']) {
      assert.doesNotMatch(read(prefix + name + '.html'), /11·12월|11、12月/);
    }
  });
}
