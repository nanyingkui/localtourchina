(() => {
  'use strict';

  const nights = ['3', '4', '5'];
  const tiers = ['classic', 'select', 'premium'];

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function dayNode(day) {
    const row = element('li', 'wl-planner-day');
    const heading = element(day.description ? 'summary' : 'div', day.description ? '' : 'wl-planner-day-heading');
    heading.append(element('span', 'wl-planner-day-number', day.label), element('span', 'wl-planner-day-title', day.title));
    if (day.description) {
      const details = element('details');
      const toggle = element('span', 'wl-planner-day-toggle');
      toggle.setAttribute('aria-hidden', 'true');
      heading.append(toggle);
      details.append(heading, element('p', 'wl-planner-day-description', day.description));
      row.append(details);
    } else {
      row.append(heading);
    }
    return row;
  }

  function initialize(root) {
    if (root.dataset.homePlannerReady === 'true') return;
    const payload = root.querySelector('[data-home-planner-data]');
    if (!payload) return;
    let data;
    try { data = JSON.parse(payload.textContent); } catch { return; }
    if (!data?.plans?.['4-select']) return;

    const fields = {
      rate: root.querySelector('[data-home-planner-rate]'),
      party: root.querySelector('[data-home-planner-party]'),
      name: root.querySelector('[data-home-planner-name]'),
      summary: root.querySelector('[data-home-planner-description]'),
      upgrades: root.querySelector('[data-home-planner-upgrades]'),
      duration: root.querySelector('[data-home-planner-duration]'),
      days: root.querySelector('[data-home-planner-days]'),
      flight: root.querySelector('[data-home-planner-flight]'),
      detail: root.querySelector('[data-home-planner-detail]'),
      inquiry: root.querySelector('[data-home-planner-inquiry]'),
      status: root.querySelector('[data-home-planner-status]'),
    };
    if (Object.values(fields).some(node => !node)) return;
    let animationTimer;

    function update(announce = false) {
      const selectedNights = root.querySelector('[data-home-planner-nights]:checked')?.value;
      const selectedTier = root.querySelector('[data-home-planner-tier]:checked')?.value;
      if (!nights.includes(selectedNights) || !tiers.includes(selectedTier)) return;
      const plan = data.plans[`${selectedNights}-${selectedTier}`];
      if (!plan || !Array.isArray(plan.upgrades) || !Array.isArray(plan.itinerary)) return;

      for (const tier of tiers) {
        const option = data.plans[`${selectedNights}-${tier}`];
        root.querySelector(`[data-tier-price="${tier}"]`).textContent = option.cardPrice;
        root.querySelector(`[data-tier-feature="${tier}"]`).textContent = option.cardFeature;
      }
      fields.rate.textContent = plan.rateNote;
      fields.party.textContent = plan.partyNote;
      fields.name.textContent = plan.name;
      fields.summary.textContent = plan.summary;
      fields.duration.textContent = plan.duration;
      fields.flight.textContent = plan.flightBasis;
      fields.upgrades.replaceChildren(...plan.upgrades.map(item => {
        const row = element('li');
        row.dataset.upgradeKey = item.key;
        row.append(element('span', 'wl-planner-upgrade-label', item.label), element('strong', '', item.title));
        return row;
      }));
      fields.days.replaceChildren(...plan.itinerary.map(dayNode));
      fields.detail.setAttribute('href', plan.detailHref);
      fields.inquiry.setAttribute('href', plan.inquiryHref);
      document.querySelectorAll('[data-private-service-link]').forEach(link => {
        link.setAttribute('href', plan.detailHref.replace(/#.*$/, '') + '#private-tour-service');
      });
      root.dataset.selectedNights = selectedNights;
      root.dataset.selectedTier = selectedTier;

      if (announce) {
        fields.status.textContent = data.statusPrefix + plan.name;
        clearTimeout(animationTimer);
        root.classList.remove('wl-planner-updated');
        // Presentation can highlight changed content, but never gates visibility.
        if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
          root.classList.add('wl-planner-updated');
          animationTimer = setTimeout(() => root.classList.remove('wl-planner-updated'), 240);
        }
      }
    }

    // Synchronize a browser-restored radio state without reading or changing URL,
    // storage, contact fields, other page controls, or existing customer drafts.
    update();
    root.addEventListener('change', event => {
      if (event.target.matches('input[data-home-planner-nights], input[data-home-planner-tier]')) update(true);
    });
    root.querySelectorAll('[data-home-planner-fieldset]').forEach(fieldset => { fieldset.disabled = false; });
    root.dataset.homePlannerReady = 'true';
  }

  const start = () => document.querySelectorAll('[data-home-planner]').forEach(initialize);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true});
  else start();
})();
