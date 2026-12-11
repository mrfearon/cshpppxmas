// ============================================================
// app.js — shared logic for both steps.
// ============================================================
(function () {
  var cfg = window.SITE_CONFIG || {};

  function lookup(path) {
    return path.split('.').reduce(function (o, k) { return o && o[k]; }, cfg);
  }

  document.querySelectorAll('[data-text]').forEach(function (el) {
    var v = lookup(el.getAttribute('data-text'));
    if (typeof v === 'string') el.textContent = v;
  });
  document.querySelectorAll('[data-alt]').forEach(function (el) {
    var v = lookup(el.getAttribute('data-alt'));
    if (typeof v === 'string') el.setAttribute('alt', v);
  });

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

      if (isAndroid) {
        var intent = 'intent://' + dest.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(dest) + ';end;';
        window.location.href = intent;
        return;
      }

      if (isIOS) {
        // This is the reliable way to force Safari out of TikTok/IG in-app browser
        var safariUrl = dest.replace(/^https?:/, 'x-safari-https:');
        try {
          window.location.href = safariUrl;
        } catch (err) {
          window.location.href = dest;
        }
        // Fallback if the scheme is blocked
        setTimeout(function () {
          if (!left && !document.hidden) window.location.href = dest;
        }, 1500);
        return;
      }

      // Desktop / other
      window.location.href = dest;
    });

    // Auto-trigger pop-out
    setTimeout(function () {
      if (!left && cont) cont.click();
    }, 500);
  }

  document.querySelectorAll('a.cta').forEach(function (a) {
    a.setAttribute('href', withParams(cfg.CTA_URL || '#', true));
  });
})();
