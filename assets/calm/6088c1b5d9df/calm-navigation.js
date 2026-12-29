(() => {
  // Language changes keep the active product, service and section in the URL.
  const syncLanguageLinks = () => {
    document.querySelectorAll('a[data-journey-language]').forEach(link => {
      const path = link.dataset.journeyLanguagePath;
      if (!path) return;
      const params = new URLSearchParams(location.search);
      if (params.has('lang')) params.set('lang', link.lang.startsWith('zh') ? 'zh' : link.lang.startsWith('en') ? 'en' : 'ko');
      link.href = path + (params.size ? '?' + params.toString() : '') + location.hash;
    });
  };
  syncLanguageLinks();
  addEventListener('hashchange', syncLanguageLinks);
  document.querySelectorAll('.ltc-nav-mobile nav a').forEach(link => link.addEventListener('click', () => {
    const menu = link.closest('details');
    if (menu) menu.open = false;
  }));

  // Only the floating shortcut back to this same form becomes redundant.
  // Keep full-page exports and bars with call or inquiry actions intact.
  if (!document.body?.matches('.service-page.ltc-calm[data-service]:not(.full-view)')) return;
  const config = document.querySelector('section#service-config.service-config');
  const bar = document.querySelector('.service-bottom');
  if (!config || !bar) return;
  const actions = bar.querySelectorAll('a, button, input, select, textarea, [role="button"], [role="link"]');
  if (actions.length !== 1 || !actions[0].matches('a.primary[href="#service-config"]')) return;

  const setConfigVisible = visible => bar.toggleAttribute('data-service-config-visible', visible);
  const syncShortcut = () => {
    const rect = config.getBoundingClientRect();
    setConfigVisible(rect.top < innerHeight && rect.bottom > 0);
  };
  syncShortcut();
  if (typeof IntersectionObserver === 'function') {
    new IntersectionObserver(entries => setConfigVisible(entries[entries.length - 1].isIntersecting)).observe(config);
  } else {
    addEventListener('scroll', syncShortcut, {passive: true});
    addEventListener('resize', syncShortcut);
  }
})();
