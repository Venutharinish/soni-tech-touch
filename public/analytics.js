/* Consent-aware GA4 for the public website. Never send form contents or destination URLs. */
(() => {
  'use strict';
  const id = 'G-MX3M4VM3XP';
  const key = 'stt-analytics-preference-v1';
  const disable = 'ga-disable-' + id;
  const events = new Set(['phone_click','whatsapp_click','booking_whatsapp_click','booking_request_prepared','enquiry_request_prepared','email_click']);
  let choice = null;
  try { choice = localStorage.getItem(key); } catch {}
  let loaded = false;
  let panel = null;
  const cleanPath = /^\/services\/[a-z0-9-]+\/?$/.test(location.pathname) ? location.pathname : '/';
  const pageLocation = location.origin + cleanPath;
  let pageReferrer = '';
  try { pageReferrer = document.referrer ? new URL(document.referrer).origin + '/' : ''; } catch {}
  window[disable] = choice !== 'allow';
  function start() {
    window[disable] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, {
      send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: pageLocation, page_referrer: pageReferrer
    });
    window.gtag('event', 'page_view', { page_location: pageLocation, page_referrer: pageReferrer });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }
  function track(name) {
    if (choice === 'allow' && loaded && events.has(name)) {
      window.gtag('event', name, { page_location: pageLocation, page_referrer: pageReferrer });
    }
  }
  function save(value) {
    choice = value;
    try { localStorage.setItem(key, value); } catch {}
    if (value === 'allow') start();
    else {
      window[disable] = true;
      for (const item of document.cookie.split(';')) {
        const name = item.split('=')[0].trim();
        if (name !== '_ga' && !name.startsWith('_ga_')) continue;
        for (const domain of ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')]) {
          document.cookie = name + '=; Max-Age=0; path=/' + domain;
        }
      }
    }
    panel?.remove();
    panel = null;
  }
  function preferences() {
    if (panel) return;
    panel = document.createElement('section');
    panel.setAttribute('aria-label', 'Website analytics preferences');
    panel.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:10000;max-width:min(360px,calc(100vw - 32px));box-sizing:border-box;padding:14px;background:#092218;color:#f4fff6;border:1px solid #618449;border-radius:12px;box-shadow:0 4px 24px #0005;font:14px/1.5 system-ui,sans-serif;';
    const copy = document.createElement('p');
    copy.style.cssText = 'margin:0 0 10px';
    copy.textContent = 'Help us improve our website with optional analytics. We measure visits and enquiry clicks, not the content of your messages.';
    const buttons = document.createElement('div');
    buttons.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
    for (const [label, value] of [['Allow analytics','allow'],['Decline','deny']]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.style.cssText = 'cursor:pointer;font:inherit;padding:7px 12px;border:1px solid #accb7a;border-radius:6px;color:#f4fff6;background:#153b28;';
      button.addEventListener('click', () => save(value));
      buttons.append(button);
    }
    panel.append(copy, buttons);
    document.body.append(panel);
  }
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('[data-analytics-preferences]')) { event.preventDefault(); preferences(); return; }
    const anchor = event.target.closest('a[href]');
    if (!anchor) return;
    const marked = anchor.getAttribute('data-analytics-event');
    if (marked && events.has(marked)) { track(marked); return; }
    try {
      const url = new URL(anchor.href, location.href);
      if (url.protocol === 'tel:') track('phone_click');
      else if (url.protocol === 'mailto:') track('email_click');
      else if (['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(url.hostname)) track('whatsapp_click');
    } catch {}
  }, true);
  document.addEventListener('stt:analytics', event => track(event.detail));
  if (choice === 'allow') start();
  else if (choice !== 'deny') preferences();
})();
