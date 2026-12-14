(() => {
  const list = document.querySelector('[data-independent]');
  if (!list) return;
  const buttons = [...list.querySelectorAll('[data-ind-filter]')];
  const places = [...list.querySelectorAll('[data-ind-place]')];
  const status = list.querySelector('[data-ind-status]');
  const empty = list.querySelector('[data-ind-empty]');
  const selection = {area:'all',category:'all'};

  // Region and category are public directory filters. Restore only values
  // offered on this page; a city guide has no area selector.
  const query = new URLSearchParams(location.search);
  for (const {dataset:{indFilter,value}} of buttons) {
    if (query.get(indFilter) === value) selection[indFilter] = value;
  }
  function withFilters(href) {
    const url = new URL(href, location.href);
    for (const [name, value] of Object.entries(selection)) {
      if (value === 'all') url.searchParams.delete(name);
      else url.searchParams.set(name, value);
    }
    return url.pathname + url.search + url.hash;
  }
  function rememberSelection() {
    try { history.replaceState(history.state, '', withFilters(location.href)); }
    catch { return; } // The local filter still works if history is disabled.
    for (const link of document.querySelectorAll('a[data-journey-language]')) {
      link.href = withFilters(link.href);
    }
  }

  // Amap owns its restaurant photographs. Keep a listing usable when a
  // particular image URL expires; the restaurant's address and map link stay visible.
  function removeUnavailablePhoto(image) {
    const card = image.closest('.ind-city-card');
    if (!card) return;
    const cover = image.closest('.ind-photo');
    if (cover) {
      cover.hidden = true;
      return;
    }
    const gallery = image.closest('.ind-city-photos');
    if (!gallery) return;
    image.closest('a').hidden = true;
    const available = gallery.querySelectorAll('a:not([hidden])').length;
    gallery.hidden = available === 0;
    const count = card.querySelector('[data-city-photo-count]');
    if (count) {
      count.hidden = available === 0;
      count.querySelector('span').textContent = String(available);
    }
  }
  for (const image of list.querySelectorAll('.ind-city-card img')) {
    image.addEventListener('error', () => removeUnavailablePhoto(image), {once:true});
    if (image.complete && !image.naturalWidth) removeUnavailablePhoto(image);
  }

  function render() {
    let count = 0;
    for (const place of places) {
      const inArea = selection.area === 'all' || place.dataset.area === selection.area;
      const inCategory = selection.category === 'all' || place.dataset.type === selection.category;
      place.hidden = !inArea || !inCategory;
      if (!place.hidden) count++;
    }
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(selection[button.dataset.indFilter] === button.dataset.value));
    }
    const label = count === 1 ? list.dataset.oneLabel : list.dataset.countLabel;
    status.textContent = count + (document.documentElement.lang === 'en' ? ' ' : '') + label;
    empty.hidden = count !== 0;
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      selection[button.dataset.indFilter] = button.dataset.value;
      render();
      rememberSelection();
    });
  }
  list.querySelector('[data-ind-reset]').addEventListener('click', () => {
    selection.area = selection.category = 'all';
    render();
    rememberSelection();
    buttons[0].focus();
  });
  render();
})();
