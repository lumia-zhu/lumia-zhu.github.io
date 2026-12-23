(() => {
  'use strict';
  const id = 'G-YYVVC589D7';
  if (location.hostname !== 'lumia-zhu.github.io') return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  // Keep honoring visitors who previously declined all site analytics.
  try {
    if (localStorage.getItem('analytics-choice-v1') === 'no') return;
  } catch { /* Storage is optional for cookieless measurement. */ }

  function gtag() { window.dataLayer.push(arguments); }

  const page = new URL(location.origin + location.pathname);
  for (const [key, value] of new URLSearchParams(location.search)) {
    if (/^utm_(source|medium|campaign|content|term)$/.test(key) && /^[\w -]{1,100}$/.test(value)) {
      page.searchParams.set(key, value);
    }
  }
  window.dataLayer = window.dataLayer || [];
  gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied'
  });
  gtag('set', 'ads_data_redaction', true);
  gtag('js', new Date());
  gtag('config', id, {
    page_location: page.href,
    page_referrer: document.referrer ? new URL(document.referrer).origin : '',
    ...(new URLSearchParams(location.search).get('ga_debug') === '1' ? { debug_mode: true } : {}),
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.append(script);

  function trackClick(event) {
    const control = event.target.closest('a, button');
    if (!control) return;
    const contact = control.dataset.contact;
    if (contact) {
      gtag('event', contact === 'cv' ? 'cv_click' : 'contact_email_click', {
        entry_point: control.dataset.entry
      });
      return;
    }
    const type = control.dataset.resource;
    if (!type) return;
    const card = control.closest('.sel-pub-item, .pub-item-v2');
    let entry;
    if (control.closest('#home-news')) entry = 'news';
    else if (card) entry = card.matches('.sel-pub-item') ? 'home' : 'publications';
    else if (location.pathname.startsWith('/projects/')) entry = 'project';
    else return;

    let paper = control.dataset.paperId;
    if (!paper && entry !== 'news') {
      const pdf = (card || document).querySelector('a[href*="/papers/"][href$=".pdf"], a[href^="papers/"][href$=".pdf"]');
      if (pdf) paper = new URL(pdf.href).pathname.split('/').pop().replace(/\.pdf$/, '');
    }
    if (!paper) return;
    gtag('event', 'paper_resource_click', {
      paper_id: paper, resource_type: type, entry_point: entry
    });
  }
  document.addEventListener('click', trackClick);
  document.addEventListener('auxclick', event => { if (event.button === 1) trackClick(event); });
})();
