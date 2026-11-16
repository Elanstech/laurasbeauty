/* Google Ads conversion tracking (account 804-839-3459, added Nov 16 2026).
   Booking click  = any click on a Fresha link (book now, booking menu, gift cards).
   Site call click = any tap on a tel: link.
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
})();
