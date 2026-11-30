(() => {
  'use strict';
  const id = 'G-YYVVC589D7';
  const key = 'analytics-choice-v1';
  const panel = document.querySelector('.analytics-choice');
  const settings = document.querySelector('.analytics-settings');
  if (!panel || !settings) return;
  let enabled = false;
  let loaded = false;
  let preference;
  try { preference = localStorage.getItem(key); } catch { /* Private browsing. */ }

  function gtag() { window.dataLayer.push(arguments); }

  function start() {
    if (location.hostname !== 'lumia-zhu.github.io' || loaded) return;
    loaded = true;
    const page = new URL(location.origin + location.pathname);
    for (const [key, value] of new URLSearchParams(location.search)) {
      if (/^utm_(source|medium|campaign|content|term)$/.test(key) && /^[\w -]{1,100}$/.test(value)) {
        page.searchParams.set(key, value);
      }
    }
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', id, {
      page_location: page.href,
      page_referrer: document.referrer ? new URL(document.referrer).origin : '',
      ...(new URLSearchParams(location.search).get('ga_debug') === '1' ? { debug_mode: true } : {}),
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: location.hostname
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }

  function apply(choice) {
    enabled = choice === 'yes';
    window['ga-disable-' + id] = !enabled;
    panel.hidden = choice === 'yes' || choice === 'no';
    settings.hidden = false;
    if (enabled) start();
  }
  apply(preference);
  settings.addEventListener('click', () => {
    panel.hidden = false;
    panel.querySelector('button').focus();
  });
  panel.addEventListener('click', event => {
    const choice = event.target.closest('[data-consent]')?.dataset.consent;
    if (!choice) return;
    try { localStorage.setItem(key, choice); } catch { /* Use this page only. */ }
    apply(choice);
    if (choice === 'no') {
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (!/^_ga(?:_|$)/.test(name)) continue;
        document.cookie = name + '=; Max-Age=0; Path=/';
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname;
      }
    }
    settings.focus({preventScroll: true});
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(event.newValue);
  });

  function trackClick(event) {
    if (!enabled || !loaded) return;
    const control = event.target.closest('a, button');
    if (!control) return;
    const contact = control.dataset.contact;
    if (contact) {
      gtag('event', contact === 'cv' ? 'cv_click' : 'contact_email_click', {
        entry_point: control.dataset.entry
      });
      return;
    }
    const group = control.closest('.sel-pub-item, .pub-item-v2') ||
      (location.pathname.startsWith('/projects/') ? document : null);
    if (!group) return;
    const paperLink = group.querySelector('a[href*="/papers/"][href$=".pdf"], a[href^="papers/"][href$=".pdf"]');
    if (!paperLink) return;
    const paper = new URL(paperLink.href).pathname.split('/').pop().replace(/\.pdf$/, '');
    const type = control.dataset.resource;
    if (type) gtag('event', 'paper_resource_click', {
      paper_id: paper, resource_type: type,
      entry_point: group === document ? 'project' : group.matches('.sel-pub-item') ? 'home' : 'publications'
    });
  }
  document.addEventListener('click', trackClick);
  document.addEventListener('auxclick', event => { if (event.button === 1) trackClick(event); });
})();
