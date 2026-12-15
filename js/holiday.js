/* ==========================================================
   HOLIDAY 2026 THEME  (Christmas & New Year specials)
   Adds falling snow, warm lights and snow drifts to the
   homepage hero, the homepage holiday band and the specials page.
   Remove together with css/holiday.css when the specials end.
   ========================================================== */
(function () {
    'use strict';

    if (!document.body || !document.body.classList.contains('holiday-theme')) return;

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function el(className) {
        var node = document.createElement('div');
        node.className = className;
        node.setAttribute('aria-hidden', 'true');
        return node;
    }

    /* ---------- falling snow ---------- */
    function Snow(host) {
        this.host = host;
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'hol-snow-canvas';
        this.canvas.setAttribute('aria-hidden', 'true');
        this.ctx = this.canvas.getContext('2d');
        this.flakes = [];
        this.running = false;
        this.last = 0;
        host.appendChild(this.canvas);

        this.resize();
        this.seed();
        this.draw(0);

        var self = this;
        window.addEventListener('resize', function () {
            self.resize();
            self.seed();
            if (!self.running) self.draw(0);
        });

        if (reduceMotion) return;

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) self.start(); else self.stop();
                });
            }, { threshold: 0 }).observe(host);
        } else {
            this.start();
        }

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) self.stop();
        });
    }

    Snow.prototype.resize = function () {
        var rect = this.host.getBoundingClientRect();
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.w = Math.max(1, Math.round(rect.width));
        this.h = Math.max(1, Math.round(rect.height));
        this.canvas.width = this.w * this.dpr;
        this.canvas.height = this.h * this.dpr;
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    };

    Snow.prototype.seed = function () {
        var count = Math.round(Math.min(110, Math.max(28, (this.w * this.h) / 14000)));
        this.flakes = [];
        for (var i = 0; i < count; i++) {
            var depth = Math.random();               // 0 = far, 1 = near
            this.flakes.push({
                x: Math.random() * this.w,
                y: Math.random() * this.h,
                r: 0.7 + depth * 2.6,
                speed: 14 + depth * 46,
                sway: 8 + Math.random() * 22,
                phase: Math.random() * Math.PI * 2,
                alpha: 0.28 + depth * 0.6
            });
        }
    };

    Snow.prototype.draw = function (dt) {
        var ctx = this.ctx;
        ctx.clearRect(0, 0, this.w, this.h);
        ctx.fillStyle = '#FFFFFF';
        for (var i = 0; i < this.flakes.length; i++) {
            var f = this.flakes[i];
            f.y += f.speed * dt;
            f.phase += dt * 0.9;
            if (f.y - f.r > this.h) {
                f.y = -f.r;
                f.x = Math.random() * this.w;
            }
            var x = f.x + Math.sin(f.phase) * f.sway;
            ctx.globalAlpha = f.alpha;
            ctx.beginPath();
            ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    };

    Snow.prototype.start = function () {
        if (this.running || document.hidden) return;
        this.running = true;
        this.last = 0;
        var self = this;
        (function frame(now) {
            if (!self.running) return;
            var dt = self.last ? Math.min((now - self.last) / 1000, 0.05) : 0;
            self.last = now;
            self.draw(dt);
            self.raf = requestAnimationFrame(frame);
        })(performance.now());
    };

    Snow.prototype.stop = function () {
        this.running = false;
        if (this.raf) cancelAnimationFrame(this.raf);
    };

    /* ---------- decorate the page ---------- */
    function decorate() {
        // Homepage hero
        var homeHero = document.querySelector('.hero-section');
        if (homeHero) {
            homeHero.appendChild(el('hol-bokeh'));
            new Snow(homeHero);
            homeHero.appendChild(el('hol-drift'));
        }

        // Homepage holiday band
        var band = document.querySelector('.hol-band');
        if (band) new Snow(band);

        // Specials page hero
        var catHero = document.querySelector('.category-hero');
        if (catHero) {
            catHero.appendChild(el('hol-bokeh'));
            catHero.appendChild(el('hol-lights'));
            new Snow(catHero);
            catHero.appendChild(el('hol-drift'));
        }

        // Specials page closing call to action
        var cta = document.querySelector('.services-cta-section');
        if (cta) {
            cta.insertBefore(el('hol-lights'), cta.firstChild);
            new Snow(cta);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', decorate);
    } else {
        decorate();
    }
})();
