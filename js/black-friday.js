/* ============================================
   BLACK FRIDAY EVENT 2026 — Laura's Beauty Touch
   25% off, Nov 18 through Mon Nov 30 (New York time).
   Excludes eyelash extensions, massages and nail services.

   Everything for the promotion lives in this file and
   /css/black-friday.css. It switches itself on and off by
   date, so the site returns to normal on Dec 1 with no edits.
   Preview: add ?bf=on or ?bf=off to any page URL.
   ============================================ */
(function () {
    'use strict';

    var START = Date.UTC(2026, 10, 18, 5, 0, 0); // Wed Nov 18, 12:00am ET
    var END = Date.UTC(2026, 11, 1, 5, 0, 0);    // end of Mon Nov 30 ET
    var PERCENT = 25;
    var BOOK_URL = 'https://www.fresha.com/book-now/lauras-beauty-touch-hyhbouyc/all-offer?share=true&pId=2609547';
    var EXCLUSIONS = 'eyelash extensions, massages and nail services';

    var now = Date.now();
    var active = now >= START && now < END;
    var preview = /[?&]bf=(on|off)\b/.exec(window.location.search);
    if (preview) active = preview[1] === 'on';

    // Categories where nothing is marked down
    var EXCLUDED_CATEGORIES = { nails: true, packages: true, specials: true };
    // Individual services that are not part of the offer
    var EXCLUDED_NAMES = /massage|extension|manicure|pedicure|\b[234]D\b|eyelash removal/i;

    function eligible(service, category) {
        if (!active || !service || !service.price) return false;
        if (EXCLUDED_CATEGORIES[category]) return false;
        if (service.regularPrice) return false; // already on its own sale price
        if (EXCLUDED_NAMES.test(service.name || '')) return false;
        return salePrice(service.price) !== null;
    }

    function formatMoney(n) {
        var cents = Math.round(n * 100);
        return '$' + (cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2));
    }

    function salePrice(price) {
        var m = /^\s*\$\s*([\d,]+(?:\.\d+)?)\s*(\+?)\s*$/.exec(String(price));
        if (!m) return null;
        var value = parseFloat(m[1].replace(/,/g, ''));
        if (!isFinite(value) || value <= 0) return null;
        return formatMoney(value * (100 - PERCENT) / 100) + m[2];
    }

    window.LBT_BF = {
        active: active,
        percent: PERCENT,
        end: END,
        eligible: eligible,
        salePrice: salePrice,
        specialsHero: {
            badge: 'Black Friday',
            title: PERCENT + '% off',
            subtitle: 'November 18 through Monday, November 30',
            description: 'Facials, laser hair removal, waxing, brows, lash lifts, permanent makeup and body treatments. Offer excludes ' + EXCLUSIONS + '.'
        }
    };

    if (!active) return;

    var root = document.documentElement;
    root.classList.add('bf-on');

    // Site root, so links work from any folder
    var base = '/';

    // Featured starting prices (regular price; sale price is calculated)
    var MENU = [
        { name: 'Facials', from: true, price: 60, href: 'servicecategories/facials.html' },
        { name: 'Hydra Facial', price: 180, href: 'servicecategories/facials.html' },
        { name: 'Laser Hair Removal', from: true, price: 45, href: 'servicecategories/laser.html' },
        { name: 'Full Body Laser for Her', price: 500, href: 'servicecategories/laser.html' },
        { name: 'Waxing', from: true, price: 8, href: 'servicecategories/wax.html' },
        { name: 'Lash Lift or Brow Lamination', price: 99, href: 'servicecategories/brows-lashes-pmu.html' },
        { name: 'Microblading Eyebrows', price: 500, href: 'servicecategories/brows-lashes-pmu.html' },
        { name: 'Body Treatments', from: true, price: 75, href: 'servicecategories/body.html' }
    ];

    function el(tag, className, html) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (html != null) node.innerHTML = html;
        return node;
    }

    /* ---------- Announcement bar (every page) ---------- */
    function buildBar() {
        var category = document.body.getAttribute('data-category');
        var onSpecials = category === 'specials';
        var bar = el('a', 'bf-bar');
        bar.href = onSpecials ? BOOK_URL : base + 'servicecategories/specials.html';
        if (onSpecials) {
            bar.target = '_blank';
            bar.rel = 'noopener';
        }
        var what = category === 'nails'
            ? ' facials, laser, waxing and more (nail services not included)'
            : ' facials, laser, waxing and more';
        bar.innerHTML =
            '<span class="bf-bar-name">Black Friday</span>' +
            '<span class="bf-bar-offer"><strong>' + PERCENT + '% off</strong><span class="bf-bar-long">' + what + '</span></span>' +
            '<span class="bf-bar-dates"><span class="bf-bar-long">through Monday, </span><span class="bf-bar-short">through </span>Nov 30</span>' +
            '<span class="bf-bar-cta">' + (onSpecials ? 'Book now' : 'See details') + '</span>';
        document.body.insertBefore(bar, document.body.firstChild);
    }

    /* ---------- Time left ---------- */
    function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }

    function buildTimeLeft() {
        var line = el('p', 'bf-time-left');
        line.setAttribute('role', 'timer');

        function tick() {
            var left = END - Date.now();
            if (left <= 0) {
                clearInterval(timer);
                if (!preview) window.location.reload();
                return;
            }
            var minutes = Math.floor(left / 60000);
            var days = Math.floor(minutes / 1440);
            var hours = Math.floor((minutes % 1440) / 60);
            var text;
            if (days >= 1) text = plural(days, 'day') + ', ' + plural(hours, 'hour') + ' left';
            else if (hours >= 1) text = plural(hours, 'hour') + ', ' + plural(minutes % 60, 'minute') + ' left';
            else text = plural(Math.max(1, minutes), 'minute') + ' left';
            line.innerHTML = 'Ends Monday, November 30 <span class="bf-time-left-count">' + text + '</span>';
        }
        var timer = setInterval(tick, 30000);
        tick();
        return line;
    }

    /* ---------- Home hero ---------- */
    function buildHero() {
        var wrapper = document.querySelector('.hero-section .hero-content-wrapper');
        if (!wrapper) return;
        document.body.classList.add('bf-home');
        var hero = el('div', 'bf-hero');
        hero.innerHTML =
            '<p class="bf-hero-name">Black Friday at Laura&rsquo;s Beauty Touch</p>' +
            '<p class="bf-hero-title">' + PERCENT + '% off</p>' +
            '<p class="bf-hero-sub">Facials, laser hair removal, waxing, brows, lash lifts and body treatments, November 18 to 30.</p>' +
            '<div class="bf-actions">' +
                '<a href="' + BOOK_URL + '" target="_blank" rel="noopener" class="bf-btn bf-btn-gold">Book an appointment</a>' +
                '<a href="' + base + 'servicecategories/specials.html" class="bf-btn bf-btn-line">See what&rsquo;s included</a>' +
            '</div>';
        hero.appendChild(buildTimeLeft());
        hero.appendChild(el('p', 'bf-terms', 'Offer excludes ' + EXCLUSIONS + '.'));
        wrapper.appendChild(hero);
    }

    /* ---------- Offer menu (home + specials page) ---------- */
    function buildMenu() {
        var section = el('section', 'bf-menu');
        section.id = 'black-friday';
        var rows = MENU.map(function (item) {
            return '<li><a class="bf-menu-row" href="' + base + item.href + '">' +
                '<span class="bf-menu-name">' + item.name + '</span>' +
                '<span class="bf-menu-dots" aria-hidden="true"></span>' +
                '<span class="bf-menu-price">' +
                    (item.from ? '<span class="bf-menu-from">from</span> ' : '') +
                    '<s>' + formatMoney(item.price) + '</s> ' +
                    '<strong>' + formatMoney(item.price * (100 - PERCENT) / 100) + '</strong>' +
                '</span>' +
                '</a></li>';
        }).join('');
        section.innerHTML =
            '<div class="bf-menu-inner">' +
                '<div class="bf-menu-head">' +
                    '<h2 class="bf-menu-title">The Black Friday menu</h2>' +
                    '<p class="bf-menu-lede">Every facial, laser, waxing, brow, lash lift, permanent makeup and body treatment is ' + PERCENT + '% off from November 18 through Monday, November 30. A few to start with:</p>' +
                '</div>' +
                '<ul class="bf-menu-list">' + rows + '</ul>' +
                '<div class="bf-menu-foot">' +
                    '<div class="bf-actions">' +
                        '<a href="' + BOOK_URL + '" target="_blank" rel="noopener" class="bf-btn bf-btn-gold">Book an appointment</a>' +
                        '<a href="tel:+17188419919" class="bf-btn bf-btn-line">Call (718) 841-9919</a>' +
                    '</div>' +
                    '<p class="bf-terms">Offer excludes ' + EXCLUSIONS + '.</p>' +
                '</div>' +
            '</div>';
        return section;
    }

    function placeMenu() {
        var homeHero = document.querySelector('.hero-section#home');
        if (homeHero) {
            homeHero.parentNode.insertBefore(buildMenu(), homeHero.nextSibling);
            return;
        }
        if (document.body.getAttribute('data-category') === 'specials') {
            var list = document.getElementById('services-section');
            if (list) list.parentNode.insertBefore(buildMenu(), list);
        }
    }

    function init() {
        buildBar();
        buildHero();
        placeMenu();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
