import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeTravelHeadings as normalize} from '../../scripts/travel-headings.mjs';

const pages = {
  'tickets.html': 'ticket', 'private-tour.html': 'private',
  'food-map.html': 'food', 'travel-info.html': 'info', 'company.html': 'company',
};
for (const prefix of ['', 'zh/']) for (const [file, service] of Object.entries(pages)) {
  const name = prefix + file;
  test(name + ' retains the selected service heading', () => {
    const source = readFileSync(new URL('../../' + name, import.meta.url), 'utf8');
    const html = normalize(name, source);
    assert.equal(html.match(/<h1\b/g)?.length, 1);
    assert.equal(normalize(name, html), html);
    if (service === 'company') {
      const text = prefix ? '公司与营业资质' : '회사·사업자 정보';
      assert.ok(html.includes('<h1 class="redesign-page-title">' + text + '</h1>'));
    } else {
      const start = html.indexOf('id="service-' + service + '"');
      assert.ok(start >= 0);
      const next = html.indexOf('id="service-', start + 1);
      assert.match(html.slice(start, next), /<h1\b/);
    }
  });
}

test('legacy markup only changes hidden headings, preserving scripts, IDs and controls', () => {
  const source = '<body data-initial-service="ticket"><main><header class="hero hero-with-media"><h1>Hero</h1></header>' +
    '<div class="service-panel" id="service-ticket"><h1>Tickets</h1><input value="500"></div>' +
    '<section class="service-panel" id="service-info" hidden><h1 id="travelInfoTitle">Info</h1></section>' +
    '<script>const label = "<h1>Title</h1>";</script></main></body>';
  assert.equal(normalize('tickets.html', source), source.replace('<h1>Hero</h1>', '<h2>Hero</h2>')
    .replace('<h1 id="travelInfoTitle">Info</h1>', '<h2 id="travelInfoTitle">Info</h2>'));
  for (const name of ['consultation.html', 'en/tickets.html', 'products.html', 'company.html']) {
    assert.equal(normalize(name, source), source);
  }
  const ambiguous = source.replace(' hidden', '');
  assert.equal(normalize('tickets.html', ambiguous), ambiguous);
});
