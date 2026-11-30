(() => {
  const section = document.querySelector('[data-video-evidence]');
  if (!section || section.dataset.evidenceReady) return;
  const dialog = section.querySelector('.ve-dialog');
  const host = section.querySelector('[data-evidence-host]');
  const configuration = section.querySelector('[data-evidence-config]');
  if (!dialog || !host || !configuration || typeof dialog.showModal !== 'function') return;
  let config;
  try { config = JSON.parse(configuration.textContent); } catch { return; }
  const videos = new Map((config.videos || []).filter(video => {
    if (!/^[A-Za-z0-9_-]{11}$/.test(video.id || '')) return false;
    return video.url === `https://www.youtube.com/watch?v=${video.id}`;
  }).map(video => [video.id, video]));
  if (!videos.size) return;
  section.dataset.evidenceReady = 'true';
  const closeButton = dialog.querySelector('[data-evidence-close]');
  const title = dialog.querySelector('#ve-dialog-title');
  const status = dialog.querySelector('[data-evidence-status]');
  const message = dialog.querySelector('[data-evidence-message]');
  const fallback = dialog.querySelector('[data-evidence-fallback]');
  let player = null;
  let modulePromise = null;
  let opener = null;
  let request = 0;

  function teardown(restoreFocus = true) {
    request += 1;
    player?.close({restoreFocus:false});
    const previous = opener;
    opener = null;
    previous?.setAttribute('aria-expanded', 'false');
    if (restoreFocus && previous?.isConnected) previous.focus({preventScroll:true});
  }
  function close(restoreFocus = true) {
    const previous = opener;
    teardown(false);
    if (dialog.open) dialog.close();
    if (restoreFocus && previous?.isConnected) previous.focus({preventScroll:true});
  }
  async function open(video, trigger) {
    teardown(false);
    const currentRequest = ++request;
    opener = trigger;
    trigger.setAttribute('aria-expanded', 'true');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', dialog.id);
    title.textContent = video.displayTitle || video.title[config.lang] || video.title.ko;
    message.textContent = config.loading;
    fallback.href = video.url;
    status.hidden = false;
    if (!dialog.open) dialog.showModal();
    closeButton.focus({preventScroll:true});
    try {
      // This import and the iframe it creates are both deferred until a deliberate click.
      modulePromise ||= import('/assets/video-player.mjs').catch(error => { modulePromise = null; throw error; });
      const {createVideoPlayer} = await modulePromise;
      if (currentRequest !== request || !dialog.open) return;
      player ||= createVideoPlayer(host, {lang:config.lang});
      player.open(video, trigger);
      trigger.setAttribute('aria-controls', dialog.id);
      status.hidden = true;
      closeButton.focus({preventScroll:true});
      document.dispatchEvent(new CustomEvent('ltc:video-open', {detail:{videoId:video.id, placement:trigger.dataset.evidencePlacement || 'home'}}));
    } catch {
      if (currentRequest !== request || !dialog.open) return;
      player?.close({restoreFocus:false});
      message.textContent = config.failed;
      status.hidden = false;
    }
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const trigger = event.target.closest?.('[data-evidence-video]');
    const video = trigger && videos.get(trigger.dataset.evidenceVideo);
    if (!video) return;
    event.preventDefault();
    open(video, trigger);
  });
  closeButton.addEventListener('click', () => close());
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    close();
  }, true);
  dialog.addEventListener('close', () => { if (!dialog.open) teardown(); });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close();
  });
  window.addEventListener('pagehide', () => close(false));
  window.addEventListener('popstate', () => close(false));
})();

