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
  document.querySelectorAll('.ltc-journey-mobile nav a').forEach(link => link.addEventListener('click', () => {
    const menu = link.closest('details');
    if (menu) menu.open = false;
  }));
})();
