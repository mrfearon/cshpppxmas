// ============================================================
// app.js — shared logic for both steps.
//  - fills text from config.js
//  - step 1: Continue pops out of TikTok's in-app browser into Safari / the default browser
//  - step 2: hero image + Start Now go to CTA_URL
//  - URL parameters (source, ttclid, ...) are carried from step 1 -> step 2 -> CTA
// ============================================================
(function () {
  var cfg = window.SITE_CONFIG || {};

  function lookup(path) {
    return path.split('.').reduce(function (o, k) { return o && o[k]; }, cfg);
  }

  // ---- fill text ----
  document.querySelectorAll('[data-text]').forEach(function (el) {
    var v = lookup(el.getAttribute('data-text'));
    if (typeof v === 'string') el.textContent = v;
  });
  document.querySelectorAll('[data-alt]').forEach(function (el) {
    var v = lookup(el.getAttribute('data-alt'));
    if (typeof v === 'string') el.setAttribute('alt', v);
  });

  // ---- carry URL parameters ----
  var incoming = new URLSearchParams(window.location.search);
  function withParams(href, absolute) {
    var u = new URL(href, window.location.href);
    var have = new Set(Array.from(u.searchParams.keys()).map(function (k) { return k.toLowerCase(); }));
    incoming.forEach(function (v, k) {
      if (k.toLowerCase() === 'ob') return;
      if (!have.has(k.toLowerCase())) { u.searchParams.append(k, v); have.add(k.toLowerCase()); }
    });
    return absolute ? u.href : (u.pathname.split('/').pop() + u.search + u.hash);
  }

  // ===== step-1-open-in-browser =====
  var cont = document.getElementById('continue');
  if (cont) {
    var next = cont.getAttribute('href');
    var nextRel = withParams(next + (next.indexOf('?') > -1 ? '&' : '?') + 'ob=1', false);
    cont.setAttribute('href', nextRel);
    var left = false;
    ['pagehide', 'blur'].forEach(function (ev) { window.addEventListener(ev, function () { left = true; }); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) left = true; });

    cont.addEventListener('click', function (e) {
      e.preventDefault();
      var dest = new URL(nextRel, window.location.href).href;
      var ua = navigator.userAgent;
      var isAndroid = /Android/i.test(ua);
      var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

      // Android: Chrome intent (usually no extra prompt)
      if (isAndroid) {
        var intent = 'intent://' + dest.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end;';
        try {
          window.location.href = intent;
        } catch (err) {
          window.location.href = dest;
        }
        return;
      }

      // iOS: open normally in a new context first (avoids the x-safari-https prompt)
      // Then fall back. Note: modern iOS often still shows a system prompt for security.
      try {
        var win = window.open(dest, '_blank', 'noopener,noreferrer');
        if (!win) {
          window.location.href = dest;
        }
      } catch (err) {
        window.location.href = dest;
      }

      // Fallback if still visible
      setTimeout(function () {
        if (!left && !document.hidden) {
          window.location.href = dest;
        }
      }, 1000);
    });

    // Light auto attempt (delayed so page can render)
    setTimeout(function () {
      if (!left && cont) cont.click();
    }, 600);
  }

  // ===== step-2-offer =====
  document.querySelectorAll('a.cta').forEach(function (a) {
    a.setAttribute('href', withParams(cfg.CTA_URL || '#', true));
  });
})();