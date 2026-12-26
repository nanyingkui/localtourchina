// The legacy template ships all service panels. Only the selected panel is
// visible on these routes. Its heading, attributes and typography stay intact.
const services = new Map([
  ['tickets.html', 'ticket'], ['private-tour.html', 'private'],
  ['food-map.html', 'food'], ['travel-info.html', 'info'], ['company.html', 'company'],
]);

export function normalizeTravelHeadings(name, html) {
  const service = services.get(name.replace(/^zh\//, ''));
  if (!service || !html.includes('data-initial-service="' + service + '"')) return html;
  return html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/, main => {
    let panel = 'hero';
    const visible = [], headings = [];
    const result = main.replace(
      /<!--[\s\S]*?-->|<(script|style|textarea|template)\b[^>]*>[\s\S]*?<\/\1>|<(?:div|section)\b[^>]*\bclass="[^"]*\bservice-panel\b[^"]*"[^>]*>|<h1\b[^>]*>[\s\S]*?<\/h1>/g,
      tag => {
        if (/^<(?:div|section)\b/.test(tag)) {
          panel = tag.match(/\bid="service-([\w-]+)"/)?.[1];
          if (!/\shidden\b/.test(tag)) visible.push(panel);
          return tag;
        }
        if (!tag.startsWith('<h1')) return tag;
        headings.push(panel);
        return panel === service ? tag : tag.replace(/^<h1/, '<h2').replace(/<\/h1>$/, '</h2>');
      }
    );
    // Leave a different template or a previously normalized document alone.
    if (!main.includes('class="hero hero-with-media"') || headings[0] !== 'hero' ||
        headings.length < 2 || headings.includes(undefined) || new Set(headings).size !== headings.length) return main;
    if (service !== 'company') {
      return visible.length === 1 && visible[0] === service && headings.includes(service) ? result : main;
    }
    if (visible.length || !main.includes('id="service-ticket"')) return main;
    // Same heading and insertion point as the existing redesign.js fallback.
    const title = name.startsWith('zh/') ? '公司与营业资质' : '회사·사업자 정보';
    return result.replace(/^<main\b[^>]*>/, opening => opening + '<h1 class="redesign-page-title">' + title + '</h1>');
  });
}
