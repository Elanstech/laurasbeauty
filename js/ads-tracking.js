/* Google Ads conversion tracking (account 804-839-3459, added Nov 16 2026).
   Booking click  = any click on a Fresha link (book now, booking menu, gift cards).
   Site call click = any tap on a tel: link.
   Website call = a real call to the Google forwarding number shown to ad visitors (added Dec 8 2026).
   Each fires at most once per page view. Links are found by event delegation,
   so buttons added later by script.js are covered too. */
(function () {
  var AW = 'AW-929590055';
  var LABELS = { booking: 'E96eCIHg1rkdEKfWobsD', call: '5gflCLTp1rkdEKfWobsD' };
  var sent = {};
  function report(kind) {
    if (sent[kind] || typeof gtag !== 'function') return;
    sent[kind] = true;
    gtag('event', 'conversion', { send_to: AW + '/' + LABELS[kind] });
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = (a.getAttribute('href') || '').toLowerCase();
    if (href.indexOf('tel:') === 0) report('call');
    else if (href.indexOf('fresha.com') !== -1) report('booking');
  }, true);

  // "Website call" (added Dec 8 2026) - REAL calls from the site, not just taps.
  //    For a visitor who came from a Google ad, Google hands back a forwarding number. We show it in place of the
  //    office number (page text and tel: links), so Google can count the call and its length. Everyone else keeps
  //    seeing the normal number, and if Google returns nothing the page is left untouched. No personal data is sent.
  (function () {
    var WEBCALL_LABEL = 'AW-929590055/bUyQCJqvm8gdEKfWobsD';
    var OWN = '7188419919';      // the 10 digits of the line this page shows
    var SHOWN = '(' + OWN.slice(0, 3) + ') ' + OWN.slice(3, 6) + '-' + OWN.slice(6);
    if (typeof window.gtag !== 'function') return;
    var fwd = null;
    var RE = new RegExp('(\\()?' + OWN.slice(0, 3) + '\\)?[\\s.\\-]?' + OWN.slice(3, 6) + '[\\s.\\-]?' + OWN.slice(6), 'g');
    function fmt(t, paren) {
      return paren ? '(' + t.slice(0, 3) + ') ' + t.slice(3, 6) + '-' + t.slice(6) : t.slice(0, 3) + '-' + t.slice(3, 6) + '-' + t.slice(6);
    }
    function swap() {
      if (!fwd || !document.body) return;
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, hits = [];
      while ((n = w.nextNode())) {
        RE.lastIndex = 0;
        if (n.parentNode && !/^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentNode.nodeName) && RE.test(n.nodeValue)) hits.push(n);
      }
      hits.forEach(function (t) {
        RE.lastIndex = 0;
        t.nodeValue = t.nodeValue.replace(RE, function (m, p) { return fmt(fwd, !!p); });
      });
      var links = document.querySelectorAll('a[href^="tel:"]');
      for (var i = 0; i < links.length; i++) {
        if ((links[i].getAttribute('href') || '').replace(/\D/g, '').slice(-10) === OWN) {
          links[i].setAttribute('href', 'tel:+1' + fwd);
          links[i].setAttribute('data-ad-call', '1');
        }
      }
    }
    try {
      window.gtag('config', WEBCALL_LABEL, {
        phone_conversion_number: SHOWN,
        phone_conversion_callback: function (formatted, mobile) {
          var d = String(mobile || formatted || '').replace(/\D/g, '').slice(-10);
          if (d.length !== 10 || d === OWN) return;
          fwd = d;
          swap(); setTimeout(swap, 1500); setTimeout(swap, 4000);   // again for parts of the page that render late
        }
      });
    } catch (e) {}
  })();
})();
