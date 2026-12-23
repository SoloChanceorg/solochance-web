/*  WildWatts partner banner scene for SoloChance.org.

    A hand-painted-style countryside: a cosy shed with a battery bank, a small
    solar array and a Bitaxe on a crate. One day and night takes CYCLE seconds.
    By day the panels run the Bitaxe and charge the batteries; by night the
    batteries run the Bitaxe. Clouds, panel shines, birds, smoke, shooting
    stars and fireflies come and go at random, so it never repeats exactly.

    Markup:   <div class="ww-scene" data-ww-scene></div>
    Options:  data-ww-t="0.4"   start at this time of day (0 = sunrise)
              data-ww-static    draw one still frame (also used for
                                prefers-reduced-motion)                      */
(function () {
    'use strict';

    var W = 800, H = 290;
    var CYCLE = 30;          // seconds for one full day and night
    var K = 0.3;             // above 0 makes days longer than nights
    var LOAD = 0.42;         // Bitaxe power draw compared with full sun
    var START_T = 0.32;      // early afternoon
    var FRAME_MS = 33;       // about 30 frames per second is plenty

    /* ── Colours ─────────────────────────────────────────────────────────
       Daylight colours. Each frame they are multiplied by the light of the
       moment (golden hour, dusk, moonlight) and written to CSS variables.  */
    var BASE = {
        mtA: '#a9bfe2', mtB: '#d7e2f0', mnA: '#7f9fc8', mnB: '#b8cde2',
        h1A: '#9ac86f', h1B: '#79ad5a', h2A: '#88c160', h2B: '#5d9a45',
        h3A: '#7cba54', h3B: '#4e8b38', fgA: '#5f9e3f', fgB: '#2f6427',
        rim: '#e2f59a',
        fd1: '#a9cd6c', fd2: '#d2d67c', fd3: '#8dbd5d', fd4: '#bcd57a', fd5: '#9cc46a',
        hg: '#41723a', hgd: '#30592c',
        tr1: '#2c5729', tr2: '#457b35', tr3: '#6aa146', tr4: '#a2cd62', trk: '#5a4330', trk2: '#3f2f22',
        gr1: '#356d2d', gr2: '#55963b', gr3: '#8cc356', gr4: '#b5dc72',
        fl1: '#ffffff', fl2: '#ffd84d', fl3: '#f6a9bd', fl4: '#b9a7f2',
        wd1: '#c99a60', wd2: '#9d6e40', wd3: '#6c4629', wd4: '#4e3220',
        rf1: '#8f7e76', rf2: '#6a5b55', rf3: '#b3a397', rust: '#a8653c',
        win: '#a9cde2', frm: '#efe8d5',
        sh: '#f6f3ec', sh2: '#d8d2c6', shd: '#2a2927',
        pf: '#d6dbe2', pf2: '#9aa2ad', pc: '#1d3a73', pc2: '#2c56a6', pl: '#6c8fd0', rk: '#7a818c',
        bt: '#3a4553', bt2: '#56636f', bt3: '#252c35', red: '#d6453b', blk: '#1e1f22',
        cb1: '#2b6cb3', cb2: '#4b8fd8', cb3: '#1d4f86',
        po: '#7a5a3a', po2: '#5a4028',
        cr1: '#cfa267', cr2: '#a7794a', cr3: '#7d5732', nail: '#5b5650',
        sd1: '#f15800', sd2: '#c04600', sd3: '#ff8a3d',
        pcb: '#131519', pcb2: '#06070a', pcbt: '#22262d', slk: '#eeeee8', gold: '#d8ac40',
        hs1: '#b6bdc6', hs2: '#7b838d', fan3: '#1a120e', bl: '#6a3c2b', hub: '#7b4834', hub2: '#663927',
        nf0: '#f4ebdc', nf1: '#e5d6c0', nf2: '#c8b59b', nf3: '#9b8770', nfp: '#7d4a36',
        esp: '#cfd4da', esp2: '#9fa6af', oled: '#2156b0', cap: '#c79a5c', usb: '#d0d4da',
        jk: '#1b1c1f', jk2: '#3b3d42', jk3: '#0e0f11', wh: '#f1eee6', pin: '#f5f3ee', pin2: '#d7d3ca',
        wy: '#e0b52c', wg: '#3f9b4c', wb: '#2f6fd0', cu: '#c27b45',
        vw: '#efe8da', vr: '#6a5e5c', vc: '#dcd5c6', vd: '#56606a', wt: '#f2f4f6', wt2: '#c4cad1',
        st1: '#b4b0a5', st2: '#938f85', st3: '#cfccc2', hay1: '#dcb75c', hay2: '#b38d3c', hay3: '#efd58b',
        dt1: '#cfac80', dt2: '#ad875c', dt3: '#e4c79e', wb1: '#3f6f4a', wb2: '#2c5136',
        cat1: '#d98b3e', cat2: '#a9632a', owl1: '#6b5440', owl2: '#a1845f', lan: '#2c2a28',
        pop: '#e0392b', pop2: '#2a1a14', clv: '#4c8c38', brk: '#4a4e55', brk2: '#6d727a',
        cab: '#25272a', smoke: '#ece8e2'
    };

    var TINT  = { day: [1, 1, 1], gold: [1.14, 0.8, 0.56], dusk: [0.6, 0.5, 0.72], night: [0.13, 0.17, 0.34] };
    var SKY   = { day: ['#3a86d4', '#86bdea', '#ddeef7'], gold: ['#5b80c2', '#efbd8e', '#ffd08a'],
                  dusk: ['#2b3b7a', '#a3729f', '#f39b74'], night: ['#060a1d', '#111a44', '#2a3768'] };
    var CLOUD = { day: ['#ffffff', '#f1f4fb', '#b4c1dd'], gold: ['#fff1d4', '#f7caa4', '#b88ba4'],
                  dusk: ['#f7b49b', '#b9809d', '#5e507d'], night: ['#5f6b9a', '#2b335e', '#171d3e'] };
    var GOLD = [255, 196, 64], TEAL = [64, 232, 214];

    /* ── Small helpers ──────────────────────────────────────────────── */
    function seeded(seed) {
        return function () {
            seed = (seed + 0x6D2B79F5) | 0;
            var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    var rnd = seeded(20261223);
    function rr(a, b) { return a + (b - a) * rnd(); }
    function pick(list) { return list[Math.floor(rnd() * list.length)]; }
    function rand(a, b) { return a + (b - a) * Math.random(); }
    function n1(v) { return Math.round(v * 10) / 10; }
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function smooth(a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
    function lerp(a, b, f) { return a + (b - a) * f; }

    var rgbCache = {};
    function rgb(hex) {
        if (!rgbCache[hex]) {
            var n = parseInt(hex.slice(1), 16);
            rgbCache[hex] = [n >> 16 & 255, n >> 8 & 255, n & 255];
        }
        return rgbCache[hex];
    }
    function mixRGB(a, b, f) { return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; }
    function css(c) { return 'rgb(' + Math.round(clamp(c[0], 0, 255)) + ',' + Math.round(clamp(c[1], 0, 255)) + ',' + Math.round(clamp(c[2], 0, 255)) + ')'; }

    function attrs(a) {
        var s = '';
        for (var k in a) if (a[k] !== undefined && a[k] !== null) s += ' ' + k + '="' + a[k] + '"';
        return s;
    }
    function tag(name, a, inner) {
        return '<' + name + attrs(a) + (inner === undefined ? '/>' : '>' + inner + '</' + name + '>');
    }
    function f(key) { return 'ww-f-' + key; }
    function s(key) { return 'ww-s-' + key; }
    function circ(cx, cy, r) { return oval(cx, cy, r, r); }
    function oval(cx, cy, rx, ry) {
        return 'M' + n1(cx - rx) + ' ' + n1(cy) + 'a' + n1(rx) + ' ' + n1(ry) + ' 0 1 0 ' + n1(2 * rx) + ' 0a' + n1(rx) + ' ' + n1(ry) + ' 0 1 0 ' + n1(-2 * rx) + ' 0';
    }
    // collects path data per colour class and emits one <path> per class
    function bucket() {
        var b = {};
        return {
            add: function (key, d) { b[key] = (b[key] || '') + d; },
            fills: function () { return Object.keys(b).map(function (k) { return tag('path', { d: b[k], class: f(k) }); }).join(''); },
            strokes: function (extra) { return Object.keys(b).map(function (k) { return tag('path', Object.assign({ d: b[k], class: s(k), fill: 'none' }, extra && extra[k] ? extra[k] : {})); }).join(''); }
        };
    }
    // convex hull (monotone chain), used to outline cast shadows
    function hull(p) {
        p.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
        var cross = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); };
        var lo = [], up = [], i;
        for (i = 0; i < p.length; i++) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p[i]) <= 0) lo.pop(); lo.push(p[i]); }
        for (i = p.length - 1; i >= 0; i--) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p[i]) <= 0) up.pop(); up.push(p[i]); }
        lo.pop(); up.pop();
        return lo.concat(up);
    }
    function pts(list) { return list.map(function (p) { return n1(p[0]) + ',' + n1(p[1]); }).join(' '); }

    // Smooth curve through points (Catmull-Rom as cubic Béziers)
    function curve(p) {
        var d = 'M' + n1(p[0][0]) + ' ' + n1(p[0][1]);
        for (var i = 0; i < p.length - 1; i++) {
            var a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
            d += 'C' + n1(b[0] + (c[0] - a[0]) / 6) + ' ' + n1(b[1] + (c[1] - a[1]) / 6) + ' ' +
                 n1(c[0] - (e[0] - b[0]) / 6) + ' ' + n1(c[1] - (e[1] - b[1]) / 6) + ' ' + n1(c[0]) + ' ' + n1(c[1]);
        }
        return d;
    }

    // A rolling ridge: y = base + a sum of sines
    function ridge(base, waves) {
        var ph = waves.map(function () { return rr(0, Math.PI * 2); });
        var fn = function (x) {
            var y = base;
            for (var i = 0; i < waves.length; i++) y += waves[i][0] * Math.sin(x * waves[i][1] + ph[i]);
            return y;
        };
        fn.points = function (step) {
            var out = [];
            for (var x = -20; x <= W + 20; x += step) out.push([x, fn(x)]);
            return out;
        };
        fn.land = function (step, bottom) {
            return curve(fn.points(step)) + 'L' + (W + 20) + ' ' + bottom + 'L-20 ' + bottom + 'Z';
        };
        fn.edge = function (step) { return curve(fn.points(step)); };
        return fn;
    }

    /* ── Scene builder ──────────────────────────────────────────────── */
    function build(P) {
        rnd = seeded(20261223);   // same layout for every scene on the page
        var R = {};                       // things the animation needs later
        var u = function (id) { return 'url(#' + P + id + ')'; };
        var out = [];

        // Ridges, back to front
        var mtFar  = ridge(128, [[15, 0.010], [9, 0.027], [4, 0.061]]);
        var mtNear = ridge(146, [[10, 0.009], [6, 0.031], [3, 0.072]]);
        var hill1  = ridge(163, [[4, 0.012], [2.5, 0.041]]);
        var hill2  = ridge(177, [[6, 0.008], [3, 0.026]]);
        var hill3  = ridge(199, [[3.5, 0.006], [2, 0.021]]);
        var front  = ridge(246, [[6, 0.010], [3, 0.036]]);

        /* defs */
        var d = [];
        function lin(id, stops, a) {
            d.push(tag('linearGradient', Object.assign({ id: P + 'g-' + id }, a || { x1: 0, y1: 0, x2: 0, y2: 1 }),
                stops.map(function (st) {
                    return tag('stop', { offset: st[0], style: 'stop-color:' + st[1] + (st[2] !== undefined ? ';stop-opacity:' + st[2] : '') });
                }).join('')));
        }
        function rad(id, stops, a) {
            d.push(tag('radialGradient', Object.assign({ id: P + 'g-' + id }, a || {}),
                stops.map(function (st) {
                    return tag('stop', { offset: st[0], style: 'stop-color:' + st[1] + (st[2] !== undefined ? ';stop-opacity:' + st[2] : '') });
                }).join('')));
        }
        lin('sky', [[0, 'var(--ww-sk1)'], [0.55, 'var(--ww-sk2)'], [1, 'var(--ww-sk3)']]);
        lin('mt', [[0, 'var(--ww-mtA)'], [1, 'var(--ww-mtB)']]);
        lin('mn', [[0, 'var(--ww-mnA)'], [1, 'var(--ww-mnB)']]);
        lin('h1', [[0, 'var(--ww-h1A)'], [1, 'var(--ww-h1B)']]);
        lin('h2', [[0, 'var(--ww-h2A)'], [1, 'var(--ww-h2B)']]);
        lin('h3', [[0, 'var(--ww-h3A)'], [1, 'var(--ww-h3B)']]);
        lin('fg', [[0, 'var(--ww-fgA)'], [1, 'var(--ww-fgB)']]);
        rad('sun', [[0, '#fffdf2'], [0.5, 'var(--ww-sun1)'], [1, 'var(--ww-sun2)']]);
        rad('sunglow', [[0, 'var(--ww-glow)', 0.9], [0.25, 'var(--ww-glow)', 0.45], [1, 'var(--ww-glow)', 0]]);
        rad('moon', [[0, '#fffef6'], [1, '#d6d3c6']], { cx: 0.4, cy: 0.4 });
        rad('moonglow', [[0, '#c9d6ff', 0.45], [1, '#c9d6ff', 0]]);
        rad('milky', [[0, '#e8ecff', 0.16], [1, '#e8ecff', 0]]);
        lin('ray', [[0, '#fffbe6', 0.5], [1, '#fffbe6', 0]], { x1: 0, y1: 0, x2: 1, y2: 0 });
        lin('shoot', [[0, '#ffffff', 0], [1, '#ffffff', 1]], { x1: 0, y1: 0, x2: 1, y2: 0 });
        lin('sheen', [[0, '#ffffff', 0], [0.5, '#ffffff', 0.85], [1, '#ffffff', 0]], { x1: 0, y1: 0, x2: 1, y2: 0 });
        lin('can', [[0, 'var(--ww-esp)'], [1, 'var(--ww-esp2)']], { x1: 0, y1: 0, x2: 1, y2: 1 });
        lin('hs', [[0, 'var(--ww-hs1)'], [1, 'var(--ww-hs2)']], { x1: 0, y1: 0, x2: 1, y2: 1 });
        lin('board', [[0, '#ffffff', 0.09], [0.5, '#ffffff', 0], [1, '#000000', 0.12]], { x1: 0, y1: 0, x2: 1, y2: 1 });
        lin('glass', [[0, '#ffffff', 0.12], [0.4, '#ffffff', 0], [1, '#ffffff', 0.05]], { x1: 0, y1: 0, x2: 1, y2: 1 });
        rad('warm', [[0, '#ffd27a', 0.75], [1, '#ffb347', 0]]);
        rad('cyan', [[0, '#8fe9ff', 0.55], [1, '#8fe9ff', 0]]);
        rad('ff', [[0, '#fffbd4', 1], [0.25, '#f4ee86', 0.7], [1, '#e6e070', 0]]);
        rad('vig', [[0.6, '#0a0614', 0], [1, '#0a0614', 0.32]], { cx: 0.5, cy: 0.45, r: 0.75 });
        d.push(tag('clipPath', { id: P + 'cloudclip' }, tag('rect', { x: -600, y: -400, width: 1200, height: 400 })));
        d.push(tag('clipPath', { id: P + 'h2clip' }, tag('path', { d: hill2.land(20, 260) })));

        /* sky, milky way, stars */
        out.push(tag('rect', { width: W, height: 236, fill: u('g-sky') }));
        out.push(tag('ellipse', { id: P + 'milky', cx: 430, cy: 72, rx: 390, ry: 30, transform: 'rotate(-13 430 72)', fill: u('g-milky'), opacity: 0 }));
        var starD = ['', '', '', '', '', '', '', ''], i;
        for (i = 0; i < 160; i++) {
            var sr = rnd() < 0.08 ? rr(1.1, 1.6) : rr(0.35, 0.95);
            starD[i % 8] += circ(rr(0, W), 155 * Math.pow(rnd(), 1.35), sr);
        }
        R.stars = starD.map(function () { return { base: rr(0.55, 1), speed: rr(0.5, 2.2), ph: rr(0, 6.28) }; });
        out.push('<g id="' + P + 'stars" opacity="0">' + starD.map(function (dd, k) {
            return tag('path', { d: dd, fill: k % 4 === 0 ? '#ffe9c4' : '#f4f6ff' });
        }).join('') + '</g>');
        out.push('<g id="' + P + 'shoot" opacity="0">' + tag('polygon', { points: '0,-0.25 80,-1.1 80,1.1 0,0.25', fill: u('g-shoot') }) + tag('circle', { cx: 80, cy: 0, r: 1.4, fill: '#fff' }) + '</g>');

        /* moon, sun, sun rays */
        out.push('<g id="' + P + 'moon" opacity="0">' +
            tag('circle', { r: 48, fill: u('g-moonglow') }) +
            tag('circle', { r: 11.5, fill: u('g-moon') }) +
            tag('circle', { cx: -3.5, cy: -2.5, r: 2.6, fill: '#bdb8a8', opacity: 0.35 }) +
            tag('circle', { cx: 3.4, cy: 2.8, r: 3.2, fill: '#bdb8a8', opacity: 0.3 }) +
            tag('circle', { cx: 4, cy: -4.2, r: 1.4, fill: '#bdb8a8', opacity: 0.35 }) +
            tag('circle', { cx: -4.5, cy: 4.5, r: 1.2, fill: '#bdb8a8', opacity: 0.3 }) + '</g>');
        var rays = '';
        R.rays = [];
        for (i = 0; i < 9; i++) {
            var ang = -170 + i * 20 + rr(-6, 6), len = rr(230, 340), wd = rr(7, 16);
            R.rays.push({ op: 0, target: rr(0.2, 1), next: 0 });
            rays += tag('polygon', { points: '0,0 ' + n1(len) + ',' + n1(-wd) + ' ' + n1(len) + ',' + n1(wd), fill: u('g-ray'), transform: 'rotate(' + n1(ang) + ')', opacity: 0 });
        }
        out.push('<g id="' + P + 'rays" opacity="0">' + rays + '</g>');
        out.push('<g id="' + P + 'sun">' + tag('circle', { id: P + 'bloom', r: 230, fill: u('g-sunglow'), opacity: 0 }) + tag('circle', { r: 78, fill: u('g-sunglow') }) + tag('circle', { r: 16.5, fill: u('g-sun') }) + '</g>');

        /* clouds (behind the mountains so their bases tuck in) */
        R.clouds = [];
        var cloudDefs = [
            { x: 300, y: 152, w: 250, h: 112, v: 2.2 }, { x: 640, y: 118, w: 170, h: 62, v: 3.4 },
            { x: 110, y: 76, w: 120, h: 38, v: 4.6 }, { x: 760, y: 48, w: 96, h: 24, v: 5.8 },
            { x: 500, y: 98, w: 86, h: 26, v: 1.6 }, { x: -40, y: 140, w: 150, h: 70, v: 2.8 }
        ];
        // high, thin cirrus streaks
        [[150, 30, 120], [430, 22, 90], [620, 36, 140], [330, 52, 70]].forEach(function (c) {
            cloudDefs.push({ x: c[0], y: c[1], w: c[2], h: 4, v: rr(0.8, 1.6), cirrus: true });
        });
        cloudDefs.forEach(function (c, ci) {
            var inner;
            if (c.cirrus) {
                inner = '';
                for (var q = 0; q < 5; q++) {
                    inner += tag('ellipse', { cx: n1(rr(-0.3, 0.3) * c.w), cy: n1(rr(-4, 4)), rx: n1(c.w * rr(0.25, 0.5)), ry: n1(rr(0.8, 2.2)), transform: 'rotate(' + n1(rr(-5, 2)) + ')' });
                }
                inner = '<g class="' + f('cl') + '" opacity="0.42">' + inner + '</g>';
            } else {
                var puffs = [], n = Math.max(9, Math.round(c.w / 11)), j;
                for (j = 0; j < n; j++) {
                    var qq = j / (n - 1), dome = Math.pow(Math.max(0, 1 - Math.pow(2 * qq - 1, 2)), 0.5);
                    var r = c.h * rr(0.18, 0.28) * (0.6 + 0.4 * dome);
                    puffs.push([(qq - 0.5) * (c.w - r * 1.3), -r * 0.6 - dome * c.h * rr(0.25, 0.42), r]);
                }
                var towers = c.h > 50 ? 3 : 1;
                for (j = 0; j < towers; j++) {
                    var tx = rr(-0.22, 0.22) * c.w, r2 = c.h * rr(0.22, 0.3);
                    puffs.push([tx, -c.h + r2 * rr(0.95, 1.1), r2]);
                    puffs.push([tx + rr(-0.7, 0.7) * r2, -c.h * 0.66 + r2 * 0.3, r2 * 1.15]);
                    puffs.push([tx + rr(-1.2, 1.2) * r2, -c.h * 0.45, r2 * 1.2]);
                }
                for (j = 0; j < n; j++) puffs.push([rr(-0.42, 0.42) * c.w, -c.h * rr(0.08, 0.3), c.h * rr(0.17, 0.26)]);
                var shade = oval(0, -c.h * 0.06, c.w * 0.47, c.h * 0.16), body = '', lit = '';
                puffs.forEach(function (p) {
                    shade += circ(p[0], p[1], p[2]);
                    body += circ(p[0] - p[2] * 0.04, p[1] - p[2] * 0.13, p[2] * 0.96);
                    if (p[1] < -c.h * 0.3) lit += circ(p[0] - p[2] * 0.15, p[1] - p[2] * 0.21, p[2] * 0.78);
                });
                // a soft band of shadow across the lower body gives the cloud volume
                var band = oval(c.w * 0.04, -c.h * 0.2, c.w * 0.38, c.h * 0.13);
                inner = '<g clip-path="' + u('cloudclip') + '">' + tag('path', { d: shade, class: f('cs') }) + tag('path', { d: body, class: f('cb') }) +
                    tag('path', { d: band, class: f('cs'), opacity: 0.3 }) + tag('path', { d: lit, class: f('cl') }) + '</g>';
            }
            R.clouds.push({ x: c.x, y: c.y, w: c.w, v: c.v * rr(0.8, 1.25) });
            out.push('<g id="' + P + 'cloud' + ci + '" transform="translate(' + c.x + ' ' + c.y + ')">' + inner + '</g>');
        });

        /* mountains and hills */
        out.push(tag('path', { d: mtFar.land(16, 240), fill: u('g-mt') }));
        out.push(tag('path', { d: mtNear.land(16, 240), fill: u('g-mn') }));
        R.turbines = [];
        var turb = '';
        [[352, 1], [378, 0.85], [404, 0.95]].forEach(function (tw, j) {
            var bx = tw[0], by = mtNear(bx) + 2, hy = by - 26 * tw[1];
            turb += tag('path', { d: 'M' + n1(bx - 0.9) + ' ' + n1(by) + 'L' + n1(bx - 0.45) + ' ' + n1(hy) + 'H' + n1(bx + 0.45) + 'L' + n1(bx + 0.9) + ' ' + n1(by) + 'Z', class: f('wt') });
            turb += tag('rect', { x: n1(bx - 1.6), y: n1(hy - 1), width: 3.4, height: 1.8, rx: 0.8, class: f('wt2') });
            var bladeD = [0, 120, 240].map(function (ang) { return tag('path', { d: 'M0 0 L-0.7 -1.5 L0 ' + n1(-11 * tw[1]) + ' L0.7 -1.5 Z', transform: 'rotate(' + ang + ')' }); }).join('');
            turb += '<g transform="translate(' + bx + ' ' + n1(hy) + ')"><g id="' + P + 'turb' + j + '" class="' + f('wt') + '">' + bladeD + '</g>' + tag('circle', { r: 0.9, class: f('wt2') }) + '</g>';
            turb += tag('circle', { id: P + 'avl' + j, cx: n1(bx + 0.2), cy: n1(hy - 1.5), r: 0.75, fill: '#ff3b30', opacity: 0 });
            R.turbines.push({ a: rr(0, 360), v: rr(38, 72), next: rr(0, 2), on: 0 });
        });
        out.push('<g opacity="0.9">' + turb + '</g>');
        // birds fly far off, behind the land, the trees and the Bitaxe
        var birds = '', brnd = seeded(77), brr = function (a, b) { return a + (b - a) * brnd(); };   // own random source keeps the rest of the layout unchanged
        for (i = 0; i < 5; i++) birds += '<g transform="translate(' + n1(i * 13 + brr(-3, 3)) + ' ' + n1(Math.abs(i - 2) * 5 + brr(-2, 2)) + ')">' + tag('path', { d: 'M-4 0 Q-2 -2.6 0 0 Q2 -2.6 4 0', fill: 'none', stroke: '#2d3340', 'stroke-width': 0.9, 'stroke-linecap': 'round' }) + '</g>';
        out.push('<g id="' + P + 'birds" opacity="0">' + birds + '</g>');
        out.push(tag('path', { d: hill1.land(20, 240), fill: u('g-h1') }));
        out.push(tag('path', { d: hill1.edge(20), fill: 'none', class: s('rim'), 'stroke-width': 1, opacity: 0.55 }));
        // distant tree lines on the far hill
        var dt = bucket();
        for (var x = 6; x < W; x += rr(5, 13)) {
            if (rnd() < 0.35) { x += rr(20, 60); continue; }
            var y0 = hill1(x) + rr(0.5, 2.5), rx = rr(2.5, 5), ry = rr(2.2, 4);
            dt.add(pick(['hg', 'hgd', 'tr2']), oval(x, y0 - ry * 0.6, rx, ry));
        }
        out.push('<g opacity="0.85">' + dt.fills() + '</g>');
        var vil = bucket(), vwin = '';
        [[242, 6, 5], [250, 5, 4.5], [259, 7, 5.5], [268, 5, 4], [276, 6, 5], [313, 5, 4.4], [321, 6.5, 5], [330, 5, 4.2]].forEach(function (h) {
            var hx = h[0], hy = hill1(hx) + 1.5, w = h[1], ht = h[2];
            vil.add('vw', 'M' + n1(hx) + ' ' + n1(hy) + 'h' + n1(w) + 'v' + n1(-ht) + 'h' + n1(-w) + 'Z');
            vil.add('vr', 'M' + n1(hx - 0.8) + ' ' + n1(hy - ht) + 'L' + n1(hx + w / 2) + ' ' + n1(hy - ht - w * 0.45) + 'L' + n1(hx + w + 0.8) + ' ' + n1(hy - ht) + 'Z');
            vil.add('vr', 'M' + n1(hx + w * 0.68) + ' ' + n1(hy - ht - w * 0.3) + 'h1v-2.2h-1z');
            vwin += 'M' + n1(hx + w * 0.28) + ' ' + n1(hy - ht * 0.6) + 'h1v1.1h-1z';
        });
        var chx = 289, chy = hill1(chx) + 1.5;
        vil.add('vc', 'M' + chx + ' ' + n1(chy) + 'h11v-6h-11z M' + (chx + 8) + ' ' + n1(chy) + 'h4.2v-12h-4.2z');
        vil.add('vr', 'M' + (chx - 0.6) + ' ' + n1(chy - 6) + 'L' + (chx + 4) + ' ' + n1(chy - 9) + 'L' + (chx + 8.6) + ' ' + n1(chy - 6) + 'Z M' + (chx + 7.6) + ' ' + n1(chy - 12) + 'L' + (chx + 10.1) + ' ' + n1(chy - 21) + 'L' + (chx + 12.6) + ' ' + n1(chy - 12) + 'Z');
        vwin += 'M' + (chx + 9.5) + ' ' + n1(chy - 9.4) + 'h1.2v1.8h-1.2z M' + (chx + 2.4) + ' ' + n1(chy - 3.8) + 'h1v1.5h-1z M' + (chx + 5.2) + ' ' + n1(chy - 3.8) + 'h1v1.5h-1z';
        out.push('<g opacity="0.93">' + vil.fills() + tag('path', { d: vwin, class: f('vd') }) + tag('path', { id: P + 'vwin', d: vwin, fill: '#ffd27a', opacity: 0 }) + '</g>');

        // middle hill with a patchwork of fields, hedgerows and sheep
        out.push(tag('path', { d: hill2.land(20, 260), fill: u('g-h2') }));
        var fields = '', hedges = '';
        var bands = [[165, 175], [175, 186], [186, 200]];
        bands.forEach(function (b) {
            var xx = rr(-40, 0);
            while (xx < W + 20) {
                var wdt = rr(60, 150) * (0.7 + (b[0] - 160) / 60), slant = rr(-14, 14);
                var poly = [[xx, b[0]], [xx + wdt, b[0]], [xx + wdt + slant, b[1]], [xx + slant, b[1]]];
                fields += tag('polygon', { points: pts(poly), class: f(pick(['fd1', 'fd2', 'fd3', 'fd4', 'fd5'])), opacity: 0.85 });
                if (rnd() < 0.45) {   // crop rows or mowing stripes
                    var rows = '', nr = Math.round(wdt / 9);
                    for (var ro = 1; ro < nr; ro++) {
                        var rx0 = xx + wdt * ro / nr;
                        rows += 'M' + n1(rx0) + ' ' + b[0] + 'L' + n1(rx0 + slant + rr(-3, 3)) + ' ' + b[1];
                    }
                    fields += tag('path', { d: rows, fill: 'none', class: s(pick(['hg', 'gr1', 'fd3'])), 'stroke-width': 0.5, opacity: 0.35 });
                }
                hedges += tag('path', { d: 'M' + n1(xx + wdt) + ' ' + b[0] + 'L' + n1(xx + wdt + slant) + ' ' + b[1] });
                xx += wdt;
            }
            hedges += tag('path', { d: 'M-20 ' + b[1] + 'L' + (W + 20) + ' ' + b[1] });
        });
        out.push('<g clip-path="' + u('h2clip') + '">' + fields +
            '<g class="' + s('hg') + '" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="0.1 3.2">' + hedges + '</g>' +
            tag('path', { d: hill2.edge(20), fill: 'none', class: s('rim'), 'stroke-width': 1.2, opacity: 0.6 }) + '</g>');
        // sheep
        var sheep = '';
        [[446, 1], [458, -1], [474, 1], [489, 1], [431, -1]].forEach(function (sp) {
            var sx2 = sp[0], sy2 = hill2(sx2) + rr(4, 9), dir = sp[1];
            sheep += '<g transform="translate(' + n1(sx2) + ' ' + n1(sy2) + ') scale(' + dir + ' 1)">' +
                tag('line', { x1: -2.4, y1: 0, x2: -2.4, y2: 2.4, class: s('shd'), 'stroke-width': 0.7 }) +
                tag('line', { x1: 2, y1: 0, x2: 2, y2: 2.4, class: s('shd'), 'stroke-width': 0.7 }) +
                tag('ellipse', { cx: 0, cy: -1.2, rx: 4.2, ry: 2.7, class: f('sh2') }) +
                tag('circle', { cx: -1.6, cy: -2.6, r: 1.7, class: f('sh') }) +
                tag('circle', { cx: 0.8, cy: -2.8, r: 1.8, class: f('sh') }) +
                tag('ellipse', { cx: 4.6, cy: -2, rx: 1.4, ry: 1.1, class: f('shd') }) + '</g>';
        });
        out.push(sheep);
        var wall = bucket();
        for (var wx = 422; wx < 606;) {
            var sw2 = rr(2.2, 4), wy = hill2(wx) + 11;
            wall.add(pick(['st1', 'st2', 'st3']), 'M' + n1(wx) + ' ' + n1(wy) + 'h' + n1(sw2) + 'v-1.9h' + n1(-sw2) + 'z');
            wall.add(pick(['st1', 'st2', 'st3']), 'M' + n1(wx + sw2 * 0.45) + ' ' + n1(wy - 1.9) + 'h' + n1(sw2 * 0.9) + 'v-1.6h' + n1(-sw2 * 0.9) + 'z');
            wx += sw2 + 0.35;
        }
        out.push(wall.fills());
        var hay = '';
        [[716, 7], [731, 9.5], [751, 6.5], [769, 10.5], [787, 7.5]].forEach(function (hb) {
            var hx = hb[0], hy = hill2(hx) + hb[1], r = 3.2;
            hay += tag('ellipse', { cx: n1(hx + 2), cy: n1(hy + r * 0.92), rx: n1(r * 1.5), ry: 0.9, fill: '#000', opacity: 0.2 }) +
                tag('rect', { x: n1(hx), y: n1(hy - r), width: n1(r * 1.3), height: n1(r * 2), class: f('hay2') }) +
                tag('circle', { cx: n1(hx + r * 1.3), cy: n1(hy), r: r, class: f('hay2') }) +
                tag('circle', { cx: n1(hx), cy: n1(hy), r: r, class: f('hay1') }) +
                tag('path', { d: 'M' + n1(hx) + ' ' + n1(hy) + 'm-0.6 0a0.6 0.6 0 1 1 1.2 0a1.4 1.4 0 1 1 -2.8 0a2.2 2.2 0 1 1 4.4 0', fill: 'none', class: s('hay2'), 'stroke-width': 0.4 }) +
                tag('path', { d: 'M' + n1(hx - r * 0.5) + ' ' + n1(hy - r * 0.8) + 'a' + r + ' ' + r + ' 0 0 1 ' + n1(r * 1.2) + ' -0.1', fill: 'none', class: s('hay3'), 'stroke-width': 0.6, opacity: 0.8 });
        });
        out.push(hay);

        /* trees */
        R.sway = [];
        function tree(tx, ty, size, id) {
            var g = '', sh = '', md = '', hi = '', hl = '';
            g += tag('path', { d: 'M' + n1(tx - size * 0.09) + ' ' + ty + 'C' + n1(tx - size * 0.05) + ' ' + n1(ty - size * 0.5) + ' ' + n1(tx - size * 0.12) + ' ' + n1(ty - size * 0.8) + ' ' + n1(tx - size * 0.02) + ' ' + n1(ty - size * 1.05) +
                'L' + n1(tx + size * 0.05) + ' ' + n1(ty - size * 1.05) + 'C' + n1(tx + size * 0.08) + ' ' + n1(ty - size * 0.7) + ' ' + n1(tx + size * 0.04) + ' ' + n1(ty - size * 0.45) + ' ' + n1(tx + size * 0.1) + ' ' + ty + 'Z', class: f('trk') });
            g += tag('path', { d: 'M' + n1(tx + size * 0.02) + ' ' + n1(ty - size * 0.75) + 'Q' + n1(tx + size * 0.25) + ' ' + n1(ty - size * 0.95) + ' ' + n1(tx + size * 0.38) + ' ' + n1(ty - size * 1.05), fill: 'none', class: s('trk'), 'stroke-width': n1(size * 0.035) });
            g += tag('path', { d: 'M' + n1(tx - size * 0.03) + ' ' + n1(ty - size * 0.7) + 'Q' + n1(tx - size * 0.22) + ' ' + n1(ty - size * 0.9) + ' ' + n1(tx - size * 0.36) + ' ' + n1(ty - size * 0.98), fill: 'none', class: s('trk'), 'stroke-width': n1(size * 0.03) });
            var cx = tx, cy = ty - size * 1.25, rw = size * 0.78, rh = size * 0.62;
            for (var k = 0; k < 26; k++) {
                var a = rr(0, Math.PI * 2), rd = Math.sqrt(rnd());
                var px = cx + Math.cos(a) * rw * rd * 0.8, py = cy + Math.sin(a) * rh * rd * 0.75 + rh * 0.1;
                var r = size * rr(0.17, 0.27) * (1 - rd * 0.3);
                sh += circ(px + r * 0.15, py + r * 0.22, r);
                md += circ(px - r * 0.05, py - r * 0.12, r * 0.86);
                var up = (py - cy) < rh * 0.15 && (px - cx) < rw * 0.35;
                if (up) hi += circ(px - r * 0.28, py - r * 0.34, r * 0.55);
                if (up && rnd() < 0.45) hl += circ(px - r * 0.4, py - r * 0.48, r * 0.26);
            }
            R.sway.push({ id: id, x: tx, y: ty, amp: rr(0.5, 0.9), w: rr(0.5, 0.9), ph: rr(0, 6.28), kind: 'tree' });
            return '<g id="' + P + id + '">' + g + tag('path', { d: sh, class: f('tr1') }) + tag('path', { d: md, class: f('tr2') }) +
                tag('path', { d: hi, class: f('tr3') }) + (hl ? tag('path', { d: hl, class: f('tr4') }) : '') + '</g>';
        }
        R.casters = [];
        R.casters.push({ id: 'csTreeB', kind: 'tree', x: 486, y: hill2(486) + 4, size: 22 }, { id: 'csTreeC', kind: 'tree', x: 512, y: hill2(512) + 6, size: 17 });
        out.push('<g id="' + P + 'sh0" opacity="0" fill="#0d1830" stroke="#0d1830" stroke-opacity="0.4" stroke-width="2.6" stroke-linejoin="round">' + tag('path', { id: P + 'csTreeB' }) + tag('path', { id: P + 'csTreeC' }) + '</g>');
        out.push(tree(486, hill2(486) + 4, 22, 'treeB'));
        out.push(tree(512, hill2(512) + 6, 17, 'treeC'));

        /* near meadow */
        out.push(tag('path', { d: hill3.land(20, 290), fill: u('g-h3') }));
        out.push(tag('path', { d: hill3.edge(20), fill: 'none', class: s('rim'), 'stroke-width': 1.3, opacity: 0.5 }));
        var tex = bucket();
        for (i = 0; i < 160; i++) {
            var tx2 = rr(0, W), ty2 = rr(hill3(tx2) + 3, 250), tl = rr(3, 9);
            tex.add(pick(['gr2', 'gr3', 'gr1', 'gr4']), 'M' + n1(tx2) + ' ' + n1(ty2) + 'q' + n1(tl / 2) + ' ' + n1(-rr(0.5, 2)) + ' ' + n1(tl) + ' 0');
        }
        out.push('<g stroke-width="0.9" stroke-linecap="round" opacity="0.6">' + tex.strokes() + '</g>');

        /* foreground meadow */
        out.push(tag('path', { d: front.land(20, 300), fill: u('g-fg') }));
        out.push(tag('path', { d: front.edge(20), fill: 'none', class: s('gr3'), 'stroke-width': 1.2, opacity: 0.5 }));
        var pathD = 'M113 214 C111 226 100 237 88 249 C74 263 62 277 54 292 L98 292 C102 277 111 263 121 250 C130 238 134 226 133 214 Z';
        var pebbles = bucket();
        for (i = 0; i < 46; i++) {
            var pt = rnd(), cxp = lerp(123, 76, pt) + rr(-1, 1) * lerp(8, 18, pt), cyp = lerp(216, 290, pt);
            pebbles.add(pick(['dt2', 'dt3', 'st1']), oval(cxp, cyp, rr(0.6, 1.6) * lerp(0.7, 1.4, pt), rr(0.4, 0.9) * lerp(0.7, 1.4, pt)));
        }
        out.push(tag('path', { d: pathD, class: f('dt1') }) +
            tag('path', { d: 'M115 216 C113 228 103 239 92 251 C80 264 70 278 63 292 M131 216 C131 228 127 240 118 252 C109 264 100 278 95 292', fill: 'none', class: s('dt2'), 'stroke-width': 1.1, opacity: 0.6 }) +
            tag('path', { d: 'M122 220 C118 234 108 248 96 262', fill: 'none', class: s('dt3'), 'stroke-width': 2.2, opacity: 0.45, 'stroke-linecap': 'round' }) +
            pebbles.fills());

        /* contact shadows that stay put, and cast shadows that follow the light */
        out.push('<g id="' + P + 'ao" opacity="0.12" fill="#0d1830">' +
            tag('ellipse', { cx: 146, cy: 215.5, rx: 58, ry: 3.6 }) + tag('ellipse', { cx: 178, cy: 219.5, rx: 26, ry: 2.4 }) +
            tag('ellipse', { cx: 87, cy: 216.4, rx: 8, ry: 1.5 }) + tag('ellipse', { cx: 312, cy: 214.6, rx: 92, ry: 3 }) +
            tag('ellipse', { cx: 421, cy: 215.4, rx: 7, ry: 1.6 }) + tag('ellipse', { cx: 52, cy: 208.5, rx: 14, ry: 2.4 }) + '</g>');
        var fenceShadow = { id: 'csFence', kind: 'posts', posts: [] };
        R.casters.push(
            { id: 'csTreeA', kind: 'tree', x: 52, y: 208.5, size: 52 },
            { id: 'csShed', pts: [[95, 214, 0], [150, 214, 0], [192, 207, 0], [137, 207, 0], [95, 214, 49], [150, 214, 49], [192, 207, 49], [137, 207, 49], [122.5, 214, 75], [164.5, 207, 75]] },
            { id: 'csButt', pts: [[81, 216, 0], [93, 216, 0], [81, 213, 0], [93, 213, 0], [81, 216, 17], [93, 216, 17], [81, 213, 17], [93, 213, 17]] },
            { id: 'csBat', pts: [[154, 219.5, 0], [202, 219.5, 0], [154, 214, 0], [202, 214, 0], [157, 219.5, 35], [199, 219.5, 35], [157, 214.5, 35], [199, 214.5, 35]] },
            { id: 'csPost', pts: [[418, 215.5, 0], [424, 215.5, 0], [418, 215.5, 47], [424, 215.5, 47], [409, 215.5, 13], [433, 215.5, 13], [409, 215.5, 39], [433, 215.5, 39]] },
            fenceShadow
        );
        [0, 1, 2].forEach(function (pi) {
            var x0 = 226 + pi * 56, dy = pi * 0.8;
            R.casters.push({ id: 'csPanel' + pi, pts: [[x0 + 5, 214.5, 0], [x0 + 47, 214, 0], [x0, 214.5 - dy, 8], [x0 + 52, 214 - dy, 8], [x0 + 9, 211.5 - dy, 40], [x0 + 61, 211 - dy, 40]] });
        });
        out.push('<g id="' + P + 'sh1" opacity="0" fill="#0d1830" stroke="#0d1830" stroke-opacity="0.4" stroke-width="2.6" stroke-linejoin="round">' + ['csTreeA', 'csShed', 'csButt', 'csBat', 'csPost', 'csPanel0', 'csPanel1', 'csPanel2'].map(function (id) { return tag('path', { id: P + id }); }).join('') +
            tag('path', { id: P + 'csFence', fill: 'none', 'stroke-opacity': 1, 'stroke-width': 1.5, 'stroke-linecap': 'round' }) + '</g>');
        var posts = '', wireA = [], wireB = [];
        for (var fp = 440; fp < 552; fp += rr(12, 16)) {
            var fy = hill3(fp) + 13, tilt = rr(-1.2, 1.2);
            posts += 'M' + n1(fp) + ' ' + n1(fy) + 'l' + n1(tilt) + ' -11.5h1.6l' + n1(-tilt) + ' 11.5z';
            fenceShadow.posts.push([fp + 0.8, fy, 11.5]);
            wireA.push([fp + tilt * 0.4 + 0.8, fy - 4.4]); wireB.push([fp + tilt * 0.75 + 0.8, fy - 8.8]);
        }
        out.push(tag('path', { d: curve(wireA) + curve(wireB), fill: 'none', stroke: '#8a8d90', 'stroke-width': 0.4, opacity: 0.8 }) + tag('path', { d: posts, class: f('po') }));
        out.push(tree(52, 208, 52, 'treeA'));
        out.push(tag('path', { d: 'M84 168 Q94 165 106 166', fill: 'none', class: s('trk'), 'stroke-width': 1.7, 'stroke-linecap': 'round' }));
        out.push('<g id="' + P + 'owl" opacity="0" transform="translate(99 165.6)">' +
            tag('ellipse', { cx: 0, cy: -4.6, rx: 3.3, ry: 4.6, class: f('owl1') }) +
            tag('path', { d: 'M-2.6 -8.2 L-2.2 -10.6 L-0.8 -8.8 Z M2.6 -8.2 L2.2 -10.6 L0.8 -8.8 Z', class: f('owl1') }) +
            tag('ellipse', { cx: 0, cy: -6.4, rx: 2.7, ry: 2.1, class: f('owl2') }) +
            tag('path', { d: 'M-1.8 -2.6 Q0 -1.6 1.8 -2.6 M-1.6 -4.2 Q0 -3.2 1.6 -4.2', fill: 'none', class: s('owl2'), 'stroke-width': 0.4 }) +
            '<g id="' + P + 'owleyes">' + tag('circle', { cx: -1.1, cy: -6.5, r: 0.85, fill: '#ffd23f' }) + tag('circle', { cx: 1.1, cy: -6.5, r: 0.85, fill: '#ffd23f' }) +
            tag('circle', { cx: -1.1, cy: -6.5, r: 0.38, fill: '#1a1208' }) + tag('circle', { cx: 1.1, cy: -6.5, r: 0.38, fill: '#1a1208' }) + '</g>' +
            tag('path', { d: 'M-0.4 -5.6 L0 -4.9 L0.4 -5.6 Z', fill: '#c98f2c' }) + '</g>');


        /* shed (three-quarter view) */
        var shed = '';
        shed += tag('polygon', { points: '150,165 192,158 192,207 150,214', class: f('wd2') });
        for (x = 155; x < 192; x += 5.2) shed += tag('line', { x1: n1(x), y1: n1(165 - (x - 150) / 6), x2: n1(x), y2: n1(214 - (x - 150) / 6), class: s('wd3'), 'stroke-width': 0.6 });
        shed += tag('polygon', { id: P + 'shedside', points: '150,165 192,158 192,207 150,214', fill: '#0d1830', opacity: 0 });
        shed += tag('rect', { x: 95, y: 165, width: 55, height: 49, class: f('wd1') });
        shed += tag('polygon', { points: '92,166 122.5,140 153,166', class: f('wd1') });
        for (x = 99; x < 150; x += 5.5) shed += tag('line', { x1: n1(x), y1: n1(x < 122.5 ? 166 - (x - 92) * 0.85 : 166 - (153 - x) * 0.85), x2: n1(x), y2: 214, class: s('wd2'), 'stroke-width': 0.6 });
        shed += tag('rect', { x: 95, y: 165, width: 55, height: 2.2, class: f('wd3') });
        // roof
        shed += tag('polygon', { points: '122.5,139 164.5,132 197,158.5 155,165.5', class: f('rf1') });
        for (i = 0; i <= 12; i++) {
            var q2 = i / 12;
            shed += tag('line', { x1: n1(lerp(122.5, 164.5, q2)), y1: n1(lerp(139, 132, q2)), x2: n1(lerp(155, 197, q2)), y2: n1(lerp(165.5, 158.5, q2)), class: s(i % 2 ? 'rf3' : 'rf2'), 'stroke-width': 0.8 });
        }
        shed += tag('ellipse', { cx: 172, cy: 152, rx: 6, ry: 3, transform: 'rotate(38 172 152)', class: f('rust'), opacity: 0.55 });
        shed += tag('ellipse', { cx: 148, cy: 149, rx: 4, ry: 2, transform: 'rotate(38 148 149)', class: f('rust'), opacity: 0.45 });
        shed += tag('polygon', { id: P + 'shedroof', points: '122.5,139 164.5,132 197,158.5 155,165.5', fill: '#0d1830', opacity: 0 });
        shed += tag('path', { d: 'M89 168 L122.5 138.5 L156 167', fill: 'none', class: s('wd4'), 'stroke-width': 2.4, 'stroke-linejoin': 'round' });
        // stove pipe
        shed += tag('rect', { x: 166, y: 128, width: 4.2, height: 14, class: f('blk') });
        shed += tag('rect', { x: 165, y: 127, width: 6.2, height: 2.2, class: f('bt2') });
        // door
        shed += tag('rect', { x: 112, y: 181, width: 21, height: 33, class: f('wd3') });
        for (x = 116.2; x < 133; x += 4.2) shed += tag('line', { x1: n1(x), y1: 181, x2: n1(x), y2: 214, class: s('wd4'), 'stroke-width': 0.5 });
        shed += tag('path', { d: 'M113 186 H132 M113 208 H132 M113 207 L132 187', fill: 'none', class: s('wd2'), 'stroke-width': 1.6 });
        shed += tag('circle', { cx: 129.5, cy: 198, r: 0.9, class: f('gold') });
        // window (lit at night)
        shed += tag('rect', { x: 98, y: 174, width: 11, height: 12, class: f('frm') });
        shed += tag('rect', { x: 99, y: 175, width: 9, height: 10, class: f('win') });
        shed += tag('rect', { id: P + 'window', x: 99, y: 175, width: 9, height: 10, fill: '#ffcf6e', opacity: 0 });
        shed += tag('path', { d: 'M103.5 175 V185 M99 180 H108', class: s('frm'), 'stroke-width': 0.9 });
        // flower box
        shed += tag('rect', { x: 97, y: 186, width: 13, height: 3, class: f('wd3') });
        shed += tag('circle', { cx: 100, cy: 185.5, r: 1.2, class: f('fl3') }) + tag('circle', { cx: 103.5, cy: 185, r: 1.2, class: f('fl2') }) + tag('circle', { cx: 107, cy: 185.5, r: 1.2, class: f('fl1') });
        out.push(shed);
        out.push(tag('path', { d: 'M135 182.5 h4.6 v1.6', fill: 'none', class: s('lan'), 'stroke-width': 0.8 }) +
            tag('path', { d: 'M137.6 184.1 h4 l-0.6 -1 h-2.8 z', class: f('lan') }) +
            tag('rect', { x: 137.8, y: 184.1, width: 3.6, height: 5.4, rx: 0.5, class: f('lan') }) +
            tag('rect', { x: 138.5, y: 184.9, width: 2.2, height: 3.8, rx: 0.3, class: f('win') }) +
            tag('rect', { id: P + 'lantern', x: 138.5, y: 184.9, width: 2.2, height: 3.8, rx: 0.3, fill: '#ffd27a', opacity: 0 }));
        out.push(tag('ellipse', { cx: 87, cy: 216.6, rx: 8, ry: 1.6, fill: '#000', opacity: 0.18 }) +
            tag('path', { d: 'M80.6 199 Q80 207.5 81.2 216 H92.8 Q94 207.5 93.4 199 Z', class: f('wb1') }) +
            tag('path', { d: 'M80.5 202.4 H93.5 M80.6 211.6 H93.4', class: s('wb2'), 'stroke-width': 1 }) +
            tag('ellipse', { cx: 87, cy: 199, rx: 6.6, ry: 1.5, class: f('wb2') }) +
            tag('path', { d: 'M86 210.4 h3 v1 h-1 v1.6', fill: 'none', class: s('brk2'), 'stroke-width': 0.7 }) +
            tag('path', { d: 'M82.4 205 Q82 208 82.6 211', fill: 'none', stroke: '#ffffff', 'stroke-width': 0.6, opacity: 0.15 }));
        // smoke puffs
        R.smoke = [];
        var sm = '';
        for (i = 0; i < 7; i++) { R.smoke.push({ life: 0, max: 1, x: 0, y: 0, r: 0, vx: 0 }); sm += tag('circle', { r: 0, class: f('smoke'), opacity: 0 }); }
        out.push('<g id="' + P + 'smoke">' + sm + '</g>');

        /* battery bank on a pallet */
        var bat = '';
        bat += tag('rect', { x: 153, y: 216, width: 50, height: 4, class: f('wd2') });
        bat += tag('path', { d: 'M156 216v4M178 216v4M200 216v4', class: s('wd4'), 'stroke-width': 1.4 });
        function batteryBox(by, label) {
            var g = tag('rect', { x: 157, y: by, width: 42, height: 15, rx: 1.5, class: f('bt') });
            g += tag('rect', { x: 157, y: by, width: 42, height: 2.6, rx: 1.2, class: f('bt2') });
            g += tag('rect', { x: 157, y: by + 12.6, width: 42, height: 2.4, class: f('bt3') });
            g += tag('text', { x: 186, y: by + 10.6, 'font-size': 3.2, 'font-family': 'Arial, sans-serif', 'font-weight': 700, class: f('pf2') }, label);
            return g;
        }
        bat += batteryBox(201, 'LiFePO4');
        bat += batteryBox(186, '48 V');
        bat += tag('rect', { x: 162, y: 183.4, width: 3.2, height: 2.8, class: f('red') }) + tag('rect', { x: 190.5, y: 183.4, width: 3.2, height: 2.8, class: f('blk') });
        bat += tag('path', { d: 'M171 186 q7 -5 14 0', fill: 'none', class: s('bt3'), 'stroke-width': 1.4 });
        // display
        bat += tag('rect', { x: 160.5, y: 189.5, width: 22, height: 8.5, rx: 1, fill: '#06140f' });
        bat += tag('text', { id: P + 'batpct', x: 162, y: 196.2, 'font-size': 5.6, 'font-family': 'Menlo, Consolas, monospace', 'font-weight': 700, fill: '#7dffb6' }, '80%');
        bat += tag('path', { id: P + 'batbolt', d: 'M179 190.6 L176.6 194.4 H178.4 L177.4 197.2 L180.2 193.2 H178.3 Z', fill: '#ffd45a', opacity: 0 });
        var segs = '';
        for (i = 0; i < 5; i++) segs += tag('rect', { x: n1(185.5 + i * 2.3), y: 190.5, width: 1.7, height: 6.5, fill: '#7dffb6' });
        bat += '<g id="' + P + 'batsegs">' + segs + '</g>';
        bat += tag('rect', { x: 197.4, y: 188.6, width: 1.8, height: 22, rx: 0.4, class: f('cu') });
        bat += tag('path', { d: 'M160 206 h7 M160 208 h7 M160 210 h7', class: s('bt3'), 'stroke-width': 0.6 });
        bat += tag('path', { d: 'M163.6 183.4 C163 180.6 170 180.4 176 182.4', fill: 'none', class: s('red'), 'stroke-width': 0.9 });
        out.push(bat);

        /* solar array */
        R.panels = [];
        var arr = '';
        for (i = 0; i < 3; i++) {
            var x0 = 226 + i * 56;
            var bl2 = [x0, 206.5 - i * 0.8], br = [x0 + 52, 205.2 - i * 0.8], tr = [x0 + 61, 170.5 - i * 0.8], tl = [x0 + 9, 172 - i * 0.8];
            arr += tag('line', { x1: n1(tl[0] + 6), y1: n1(tl[1] + 2), x2: n1(tl[0] + 9), y2: 214, class: s('rk'), 'stroke-width': 1.6 });
            arr += tag('line', { x1: n1(tr[0] - 6), y1: n1(tr[1] + 2), x2: n1(tr[0] - 3), y2: 213, class: s('rk'), 'stroke-width': 1.6 });
            arr += tag('polygon', { points: pts([bl2, br, tr, tl]), class: f('pf') });
            var bi = function (a, b) {   // bilinear point inside the frame
                var lo = [lerp(bl2[0], br[0], a), lerp(bl2[1], br[1], a)], hi2 = [lerp(tl[0], tr[0], a), lerp(tl[1], tr[1], a)];
                return [lerp(lo[0], hi2[0], b), lerp(lo[1], hi2[1], b)];
            };
            var inner = [bi(0.03, 0.05), bi(0.97, 0.05), bi(0.97, 0.95), bi(0.03, 0.95)];
            arr += tag('polygon', { points: pts(inner), class: f('pl') });
            var cells = [], cellD = bucket(), bus = '';
            for (var cxi = 0; cxi < 6; cxi++) for (var cyi = 0; cyi < 4; cyi++) {
                var a0 = 0.03 + cxi * 0.94 / 6, a1 = a0 + 0.94 / 6, b0 = 0.05 + cyi * 0.9 / 4, b1 = b0 + 0.9 / 4, g2 = 0.012;
                var cp = [bi(a0 + g2, b0 + g2 * 2), bi(a1 - g2, b0 + g2 * 2), bi(a1 - g2, b1 - g2 * 2), bi(a0 + g2, b1 - g2 * 2)];
                cells.push(bi((a0 + a1) / 2, (b0 + b1) / 2));
                cellD.add(rnd() < 0.5 ? 'pc' : 'pc2', 'M' + pts(cp).replace(/ /g, 'L') + 'Z');
                [1 / 3, 2 / 3].forEach(function (q) {
                    bus += 'M' + n1(lerp(cp[0][0], cp[1][0], q)) + ' ' + n1(lerp(cp[0][1], cp[1][1], q)) + 'L' + n1(lerp(cp[3][0], cp[2][0], q)) + ' ' + n1(lerp(cp[3][1], cp[2][1], q));
                });
            }
            arr += cellD.fills();
            arr += tag('path', { d: bus, fill: 'none', stroke: '#c7d5ea', 'stroke-width': 0.25, opacity: 0.45 });
            arr += tag('line', { x1: n1(tl[0]), y1: n1(tl[1]), x2: n1(tr[0]), y2: n1(tr[1]), stroke: '#ffffff', 'stroke-width': 0.7, opacity: 0.5 });
            // a faint sky reflection on the top part of the glass
            arr += tag('polygon', { points: pts([bi(0.03, 0.62), bi(0.97, 0.7), bi(0.97, 0.95), bi(0.03, 0.95)]), fill: '#cfe6ff', opacity: 0.16 });
            arr += tag('clipPath', { id: P + 'pclip' + i }, tag('polygon', { points: pts(inner) }));
            arr += '<g clip-path="' + u('pclip' + i) + '"><g id="' + P + 'sheen' + i + '" opacity="0">' +
                tag('rect', { x: -7, y: -40, width: 14, height: 80, fill: u('g-sheen'), transform: 'rotate(28)' }) + '</g></g>';
            arr += tag('line', { x1: n1(bl2[0] + 5), y1: n1(bl2[1]), x2: n1(bl2[0] + 5), y2: 214.5, class: s('rk'), 'stroke-width': 1.8 });
            arr += tag('line', { x1: n1(br[0] - 5), y1: n1(br[1]), x2: n1(br[0] - 5), y2: 214, class: s('rk'), 'stroke-width': 1.8 });
            R.panels.push({ bl: bl2, br: br, tl: tl, tr: tr, cells: cells });
        }
        arr += tag('line', { x1: 224, y1: 210.5, x2: 395, y2: 208.5, class: s('rk'), 'stroke-width': 1.4 });
        arr += tag('rect', { x: 313, y: 205, width: 8, height: 5, rx: 1, class: f('bt3') });
        out.push(arr);
        out.push(tag('g', { id: P + 'glint', opacity: 0 }, tag('path', { d: 'M0 -7 L1.3 -1.3 L7 0 L1.3 1.3 L0 7 L-1.3 1.3 L-7 0 L-1.3 -1.3 Z', fill: '#ffffff' }) + tag('circle', { r: 1.8, fill: '#ffffff' })));

        /* post with the charge controller */
        var post = tag('rect', { x: 418, y: 170, width: 6, height: 46, class: f('po') });
        post += tag('rect', { x: 418, y: 170, width: 2, height: 46, class: f('po2') });
        post += tag('polygon', { points: '416,170 421,166 426,170', class: f('po2') });
        post += tag('rect', { x: 408.5, y: 177, width: 25, height: 26, rx: 2, class: f('cb1') });
        post += tag('rect', { x: 408.5, y: 177, width: 25, height: 3, rx: 1.5, class: f('cb2') });
        post += tag('rect', { x: 408.5, y: 200, width: 25, height: 3, class: f('cb3') });
        post += tag('rect', { x: 412.5, y: 182.5, width: 17, height: 9, rx: 1, fill: '#041018' });
        post += tag('path', { id: P + 'ctlsun', d: 'M416.5 187 m-1.8 0 a1.8 1.8 0 1 0 3.6 0 a1.8 1.8 0 1 0 -3.6 0', fill: '#ffd45a' });
        post += tag('path', { id: P + 'ctlbat', d: 'M414.6 185.8 h3.6 v2.6 h-3.6 z M418.2 186.5 h0.6 v1.2 h-0.6z', fill: '#59f0dc', opacity: 0 });
        post += tag('rect', { id: P + 'ctlbar', x: 421, y: 185, width: 7, height: 1.4, fill: '#59f0dc' });
        post += tag('rect', { x: 421, y: 188, width: 5, height: 1.4, fill: '#59f0dc', opacity: 0.6 });
        post += tag('circle', { cx: 413, cy: 196, r: 1, class: f('pf2') }) + tag('circle', { cx: 421, cy: 196, r: 1, class: f('pf2') }) + tag('circle', { cx: 429, cy: 196, r: 1, class: f('pf2') });
        post += tag('circle', { id: P + 'ctlled', cx: 429.6, cy: 180.6, r: 0.9, fill: '#4dff88', opacity: 0.3 });
        post += tag('path', { d: 'M410.6 179.4h0.1M431.4 179.4h0.1M410.6 200.6h0.1M431.4 200.6h0.1', class: s('cb3'), 'stroke-width': 1.2, 'stroke-linecap': 'round' });
        out.push(post);

        /* cables and the power flowing through them */
        var cPC = 'M317 209 C317 217 326 219 346 219 L400 218 C410 218 413 212 413 204';
        var cCB = 'M421 204 C418 224 392 228 352 228 L236 228 C214 228 204 224 200 211';
        var cCX = 'M429 204 C434 228 452 238 482 239 L600 240';
        var cCX2 = 'M744 204.8 C727 203 722 196 722 182 L721.8 92 C721.5 78 716 70.5 708.5 70.1';   // runs toward the jack
        out.push('<g fill="none" stroke-linecap="round" class="' + s('cab') + '" stroke-width="2.4">' +
            tag('path', { d: cPC }) + tag('path', { d: cCB }) + tag('path', { d: cCX }) + '</g>');
        // each flow is a soft wide glow plus a bright core, both dashed
        ['PC', 'CB', 'CX'].forEach(function (k) {
            var dd = k === 'PC' ? cPC : k === 'CB' ? cCB : cCX;
            out.push('<g id="' + P + 'f' + k + '" opacity="0" fill="none" stroke-linecap="round" stroke-dasharray="1.6 8.4">' +
                tag('path', { d: dd, 'stroke-width': 5, opacity: 0.28 }) + tag('path', { d: dd, 'stroke-width': 1.9 }) +
                tag('path', { d: dd, 'stroke-width': 0.8, stroke: '#fffbe8', opacity: 0.9 }) + '</g>');
        });

        /* crate */
        var crate = '';
        R.casters.push({ id: 'csCrate', pts: [[548, 284, 0], [748, 284, 0], [757, 277, 0], [557, 277, 0], [548, 284, 72], [748, 284, 72], [757, 277, 72], [557, 277, 72], [598, 281, 86], [702, 281, 86], [603, 280, 239], [694, 280, 239]] });
        crate += '<g id="' + P + 'sh2" opacity="0" fill="#0d1830" stroke="#0d1830" stroke-opacity="0.4" stroke-width="2.6" stroke-linejoin="round">' + tag('path', { id: P + 'csCrate' }) + '</g>';
        crate += tag('ellipse', { cx: 652, cy: 285.5, rx: 112, ry: 3.4, fill: '#0d1830', opacity: 0.2 });
        crate += tag('polygon', { points: '748,212 757,204.5 757,277 748,284', class: f('cr3') });
        crate += tag('polygon', { points: '548,212 748,212 757,204.5 557,204.5', class: f('cr2') });
        crate += tag('rect', { x: 548, y: 212, width: 200, height: 72, class: f('cr1') });
        [236, 260].forEach(function (yy) { crate += tag('rect', { x: 548, y: yy - 1, width: 200, height: 2, class: f('cr3') }); });
        var grain = '';
        for (i = 0; i < 30; i++) {
            var gy = rr(214, 282), gx = rr(560, 735), gl = rr(12, 40);
            grain += 'M' + n1(gx) + ' ' + n1(gy) + 'q' + n1(gl / 2) + ' ' + n1(rr(-1.2, 1.2)) + ' ' + n1(gl) + ' 0';
        }
        crate += tag('path', { d: grain, fill: 'none', class: s('cr2'), 'stroke-width': 0.6, opacity: 0.8 });
        crate += tag('rect', { x: 548, y: 212, width: 11, height: 72, class: f('cr2') }) + tag('rect', { x: 737, y: 212, width: 11, height: 72, class: f('cr2') });
        [218, 230, 242, 254, 266, 278].forEach(function (yy) {
            crate += tag('circle', { cx: 553.5, cy: yy, r: 0.9, class: f('nail') }) + tag('circle', { cx: 742.5, cy: yy, r: 0.9, class: f('nail') });
        });
        crate += tag('text', { x: 648, y: 253, 'text-anchor': 'middle', 'font-size': 11, 'font-family': 'Impact, "Arial Black", sans-serif', 'letter-spacing': 3, class: f('cr3'), opacity: 0.3 }, 'FRAGILE');
        crate += tag('path', { d: 'M703 276 v-9 m-2.6 2.6 l2.6 -2.6 l2.6 2.6 M712 276 v-9 m-2.6 2.6 l2.6 -2.6 l2.6 2.6', fill: 'none', class: s('cr3'), 'stroke-width': 1.4, opacity: 0.3 });
        crate += tag('text', { x: 584, y: 276, 'font-size': 6.5, 'font-family': 'Impact, "Arial Black", sans-serif', 'letter-spacing': 1, class: f('cr3'), opacity: 0.3 }, 'Nº 21');
        crate += tag('path', { d: 'M548 212 h10 v3 h-7 v7 h-3 z M748 212 h-10 v3 h7 v7 h3 z M548 284 h10 v-3 h-7 v-7 h-3 z M748 284 h-10 v-3 h7 v-7 h3 z', class: f('brk') });
        crate += tag('path', { d: 'M553.5 213.5h0.1M549.5 218h0.1M742.5 213.5h0.1M746.5 218h0.1M553.5 282.5h0.1M549.5 278h0.1M742.5 282.5h0.1M746.5 278h0.1', class: s('brk2'), 'stroke-width': 1.3, 'stroke-linecap': 'round' });
        crate += tag('polygon', { points: '748,212 757,204.5 757,277 748,284', fill: '#000', opacity: 0.12 });
        crate += tag('polygon', { id: P + 'crateside', points: '748,212 757,204.5 757,277 748,284', fill: '#0d1830', opacity: 0 });
        out.push(crate);

        /* the Bitaxe on a 3D-printed stand */
        out.push(bitaxe(P, u));

        /* stand (in front of the bottom edge of the board) */
        var stand = '';
        stand += tag('polygon', { points: '598,212 698,212 694,199 602,199', class: f('sd1') });
        stand += tag('polygon', { points: '602,199 694,199 698,195.5 606,195.5', class: f('sd3') });
        stand += tag('polygon', { points: '698,212 702,208.5 698,195.5 694,199', class: f('sd2') });
        stand += tag('rect', { x: 610, y: 196.6, width: 80, height: 1.2, rx: 0.6, class: f('sd2') });
        var layers = '';
        for (var ly = 200.6; ly < 212; ly += 1.6) layers += 'M' + n1(602 - (ly - 199) * 0.31) + ' ' + n1(ly) + 'H' + n1(694 + (ly - 199) * 0.31);
        stand += tag('path', { d: layers, class: s('sd2'), 'stroke-width': 0.35, opacity: 0.6 });
        stand += tag('text', { x: 648, y: 208.4, 'text-anchor': 'middle', 'font-size': 4.6, 'font-family': 'Arial, sans-serif', 'font-weight': 700, class: f('frm'), opacity: 0.9, 'letter-spacing': 1.2 }, 'SOLO');
        out.push(stand);
        out.push(tag('path', { d: cCX2, fill: 'none', class: s('cab'), 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
        out.push('<g id="' + P + 'fCX2" opacity="0" fill="none" stroke-linecap="round" stroke-dasharray="1.6 8.4">' +
            tag('path', { d: cCX2, 'stroke-width': 5, opacity: 0.28 }) + tag('path', { d: cCX2, 'stroke-width': 1.9 }) +
            tag('path', { d: cCX2, 'stroke-width': 0.8, stroke: '#fffbe8', opacity: 0.9 }) + '</g>');
        // a ginger cat on the crate, watching the hashrate
        out.push('<g transform="translate(574 210)">' +
            tag('ellipse', { id: P + 'cscat', cx: 1.5, cy: 0.6, rx: 10, ry: 1.4, fill: '#0d1830', opacity: 0 }) +
            tag('ellipse', { cx: 1.5, cy: 0.2, rx: 8.5, ry: 1.1, fill: '#0d1830', opacity: 0.25 }) +
            '<g id="' + P + 'cattail">' + tag('path', { d: 'M5 -1.2 C11 -0.6 13.6 -3.4 12.4 -7.6', fill: 'none', class: s('cat1'), 'stroke-width': 2.4, 'stroke-linecap': 'round' }) +
            tag('path', { d: 'M9.6 -1.2 l0.6 1 M12.2 -3.6 l1.1 0.4', fill: 'none', class: s('cat2'), 'stroke-width': 0.8 }) + '</g>' +
            tag('path', { d: 'M-7 0 C-8.5 -5 -7.5 -11 -3.5 -13.5 C-1 -15 1 -15 3.5 -13.5 C7.5 -11 8.5 -5 7 0 Z', class: f('cat1') }) +
            tag('path', { d: 'M-5 -10 Q0 -8.4 5 -10 M-6.3 -6.2 Q0 -4.4 6.3 -6.2 M-6.8 -2.6 Q0 -1 6.8 -2.6', fill: 'none', class: s('cat2'), 'stroke-width': 0.9, 'stroke-linecap': 'round' }) +
            tag('circle', { cx: 0.9, cy: -17, r: 4.8, class: f('cat1') }) +
            tag('path', { d: 'M-3.2 -19.4 L-3.4 -24.6 L0.2 -21.2 Z M1.8 -21.4 L5.6 -24.2 L5.1 -19 Z', class: f('cat1') }) +
            tag('path', { d: 'M-1.6 -20.6 Q0.9 -19.6 3.4 -20.6 M-0.8 -18.6 Q0.9 -18 2.6 -18.6', fill: 'none', class: s('cat2'), 'stroke-width': 0.7 }) +
            tag('path', { d: 'M-6.6 -1.2 Q-3.5 -0.2 -1 -1.4', fill: 'none', class: s('cat2'), 'stroke-width': 0.5, opacity: 0.6 }) + '</g>');
        R.sway.push({ id: 'cattail', x: 5, y: -1.2, amp: 6, w: rr(0.7, 1.1), ph: rr(0, 6.28), kind: 'tail' });

        /* foreground grass and flowers in groups that sway in the wind */
        var tufts = '';
        R.dandelions = [];
        for (var gi = 0; gi < 16; gi++) {
            var gx0 = gi * 52 + rr(-10, 10), blades = bucket(), petals = bucket(), stems = '';
            for (i = 0; i < 28; i++) {
                var bx = gx0 + rr(-26, 26), by = Math.max(front(bx) + rr(4, 44), 252), bh = rr(7, 19) * (by > 270 ? 1.25 : 1), lean = rr(-4, 5);
                blades.add(pick(['gr1', 'gr2', 'gr2', 'gr3', 'gr4']), 'M' + n1(bx) + ' ' + n1(by) + 'q' + n1(lean * 0.3) + ' ' + n1(-bh * 0.55) + ' ' + n1(lean) + ' ' + n1(-bh));
            }
            for (i = 0; i < 4; i++) {
                var fx = gx0 + rr(-24, 24), fy = Math.max(front(fx) + rr(6, 40), 254) - rr(6, 14), fc = pick(['fl1', 'fl1', 'fl2', 'fl3', 'fl4']);
                stems += 'M' + n1(fx) + ' ' + n1(fy) + 'l' + n1(rr(-1, 1)) + ' ' + n1(rr(8, 14));
                for (var pe = 0; pe < 5; pe++) petals.add(fc, circ(fx + Math.cos(pe * 1.2566) * 1.6, fy + Math.sin(pe * 1.2566) * 1.6, 1.15));
                petals.add(fc === 'fl2' ? 'cr3' : 'fl2', circ(fx, fy, 0.9));
            }
            var clocks = '';
            if (rnd() < 0.7) {   // poppy
                var ppx = gx0 + rr(-22, 22), ppy = Math.max(front(ppx) + rr(6, 30), 252) - rr(9, 17);
                stems += 'M' + n1(ppx) + ' ' + n1(ppy) + 'q1 6 0 ' + n1(rr(10, 16));
                for (var pp = 0; pp < 4; pp++) petals.add('pop', circ(ppx + Math.cos(pp * 1.5708 + 0.4) * 1.5, ppy + Math.sin(pp * 1.5708 + 0.4) * 1.3, 1.65));
                petals.add('pop2', circ(ppx, ppy, 0.7));
            }
            if (rnd() < 0.5) {   // dandelion clock
                var ddx = gx0 + rr(-22, 22), ddy = Math.max(front(ddx) + rr(6, 30), 252) - rr(13, 21);
                stems += 'M' + n1(ddx) + ' ' + n1(ddy) + 'l' + n1(rr(-1, 1)) + ' ' + n1(rr(13, 19));
                for (var sp = 0; sp < 16; sp++) clocks += 'M' + n1(ddx) + ' ' + n1(ddy) + 'l' + n1(Math.cos(sp * 0.3927) * 2.7) + ' ' + n1(Math.sin(sp * 0.3927) * 2.7);
                petals.add('fl1', circ(ddx, ddy, 0.6));
                R.dandelions.push([ddx, ddy]);
            }
            for (i = 0; i < 3; i++) {   // clover
                var clx = gx0 + rr(-24, 24), cly = Math.max(front(clx) + rr(10, 42), 258);
                for (var lf = 0; lf < 3; lf++) petals.add('clv', circ(clx + Math.cos(lf * 2.094 - 1.57) * 1.1, cly + Math.sin(lf * 2.094 - 1.57) * 1.1, 1));
            }
            R.sway.push({ id: 'tuft' + gi, x: gx0, y: 282, amp: rr(2.2, 4.2), w: rr(1.4, 2.6), ph: rr(0, 6.28), kind: 'grass' });
            tufts += '<g id="' + P + 'tuft' + gi + '"><g stroke-linecap="round">' +
                blades.strokes({ gr1: { 'stroke-width': 1.5 }, gr2: { 'stroke-width': 1.25 }, gr3: { 'stroke-width': 1.05 }, gr4: { 'stroke-width': 0.9 } }) +
                tag('path', { d: stems, fill: 'none', class: s('gr2'), 'stroke-width': 0.7 }) + (clocks ? tag('path', { d: clocks, fill: 'none', class: s('fl1'), 'stroke-width': 0.3, opacity: 0.9 }) : '') + '</g>' + petals.fills() + '</g>';
        }
        out.push(tufts);
        R.seeds = [];
        var seeds = '';
        for (i = 0; i < 12; i++) {
            R.seeds.push({ life: 1, max: 1 });
            seeds += '<g opacity="0">' + tag('path', { d: 'M0 0 v2.4 M0 0 l-1.1 -1 M0 0 l1.1 -1 M0 0 v-1.5 M0 0 l-0.6 -1.35 M0 0 l0.6 -1.35', fill: 'none', stroke: '#f6f4ee', 'stroke-width': 0.25 }) + '</g>';
        }
        out.push('<g id="' + P + 'seeds">' + seeds + '</g>');

        /* night lights */
        out.push(tag('ellipse', { id: P + 'winglow', cx: 103.5, cy: 180, rx: 22, ry: 18, fill: u('g-warm'), opacity: 0 }));
        out.push(tag('ellipse', { id: P + 'oledglow', cx: 648, cy: 54, rx: 42, ry: 20, fill: u('g-cyan'), opacity: 0 }));
        out.push(tag('ellipse', { id: P + 'langlow', cx: 139.6, cy: 187, rx: 17, ry: 15, fill: u('g-warm'), opacity: 0 }));
        // fireflies
        R.flies = [];
        var ff = '';
        for (i = 0; i < 16; i++) {
            R.flies.push({ x: rr(20, 540), y: rr(196, 272), ax: rr(8, 22), ay: rr(4, 10), wx: rr(0.15, 0.45), wy: rr(0.2, 0.6), p1: rr(0, 6.28), p2: rr(0, 6.28), blink: rr(0.6, 1.8), bp: rr(0, 6.28) });
            ff += '<g opacity="0">' + tag('circle', { r: 5, fill: u('g-ff') }) + tag('circle', { r: 0.8, fill: '#fffde6' }) + '</g>';
        }
        out.push('<g id="' + P + 'flies">' + ff + '</g>');
        // butterfly
        out.push('<g id="' + P + 'fly" opacity="0">' +
            tag('ellipse', { cx: -2, cy: -0.5, rx: 2.4, ry: 1.7, fill: '#ffb347' }) +
            tag('ellipse', { cx: 2, cy: -0.5, rx: 2.4, ry: 1.7, fill: '#ffb347' }) +
            tag('line', { x1: 0, y1: -2, x2: 0, y2: 1.5, stroke: '#3a2a1a', 'stroke-width': 0.6 }) + '</g>');

        out.push(tag('rect', { width: W, height: H, fill: u('g-vig'), 'pointer-events': 'none' }));

        var style = '<style>';
        Object.keys(BASE).concat(['cl', 'cb', 'cs']).forEach(function (k) {
            style += '.ww-f-' + k + '{fill:var(--ww-' + k + ')}.ww-s-' + k + '{stroke:var(--ww-' + k + ')}';
        });
        style += '</style>';

        return {
            refs: R,
            markup: '<svg class="ww-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
                style + '<defs>' + d.join('') + '</defs>' + out.join('') + '</svg>'
        };
    }

    /* ── The Bitaxe Gamma ────────────────────────────────────────────────
       Layout follows the open-source bitaxeGamma board (portrait, 60 × 98 mm):
       OLED along the top edge, ESP32-S3 module upper left with its antenna
       on the left, barrel jack and USB-C on the right edge, the gothic logo
       in the middle, RESET and BOOT on the left edge, and the 40 mm fan on
       its heatsink in the lower half with the fan header bottom right.
       Drawn in millimetres and scaled into the scene.                     */
    function polar(r, deg) { var a = (deg - 90) * Math.PI / 180; return n1(r * Math.cos(a)) + ' ' + n1(r * Math.sin(a)); }

    function bitaxe(P, u) {
        var g = '<g transform="translate(601.5 45) scale(1.55)">';
        var shadow = function (x, y, w, h, rx) { return tag('rect', { x: n1(x + 0.6), y: n1(y + 0.8), width: w, height: h, rx: rx || 0.5, fill: '#000', opacity: 0.32 }); };

        // board edge and solder mask
        g += tag('rect', { x: 0.7, y: 0.9, width: 60, height: 98, rx: 3, class: f('pcb2') });
        g += tag('rect', { width: 60, height: 98, rx: 3, class: f('pcb') });

        // copper traces under the solder mask
        g += tag('path', { d: 'M30 18 H35 L38 15 H42 M30 21 H36 L39 24 H48 V28 M30 24.5 H34 L37 27.5 V31 M30 28 H32.5 L34 29.5 M21 34.4 V37 L23.5 39.5 M15 34.4 V38 L12 41 V47 M7.5 35 V50 M52.5 39 V58 L55.5 61 V86 M48.5 88 V90 M33 12.5 V14.5 M36 12.5 H40 L42 10.5 M9.5 66 H8.6 V76 M10.5 48 L13 45.4 M49.5 47 L47.6 45.4',
            fill: 'none', class: s('pcbt'), 'stroke-width': 0.45, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });

        // vias and via fields
        var vias = '';
        function field(x0, y0, cols, rows, step) {
            for (var c = 0; c < cols; c++) for (var r = 0; r < rows; r++) vias += circ(x0 + c * step, y0 + r * step, 0.36);
        }
        field(7.4, 9.6, 3, 2, 1.3); field(32.6, 13.6, 3, 4, 1.15); field(39.8, 18.6, 3, 3, 1.15); field(51.6, 40, 3, 2, 1.25);
        [[3.6, 13], [2.6, 40], [31.6, 46], [56.6, 45], [57, 70], [56.8, 89], [3.4, 88], [20, 91], [28, 90.6], [35, 10.6], [46.2, 33], [31.2, 33.2]].forEach(function (v) { vias += circ(v[0], v[1], 0.42); });
        g += tag('path', { d: vias, class: f('gold') });

        // mounting holes
        [[5.2, 5.2], [54.8, 5.2], [5.2, 92.8], [54.8, 92.8]].forEach(function (h) {
            g += tag('circle', { cx: h[0], cy: h[1], r: 3.9, fill: 'none', class: s('slk'), 'stroke-width': 0.25, opacity: 0.55 });
            g += tag('circle', { cx: h[0], cy: h[1], r: 2.85, class: f('gold') });
            g += tag('circle', { cx: h[0], cy: h[1], r: 1.6, fill: '#07090a' });
        });

        // OLED module on its header, overhanging the top edge
        g += shadow(12.5, -1.2, 37, 12.6, 0.6);
        g += tag('rect', { x: 12.5, y: -1.2, width: 37, height: 12.6, rx: 0.6, class: f('oled') });
        g += tag('rect', { x: 12.9, y: -0.7, width: 3.6, height: 11.6, rx: 0.4, fill: '#16181b' });
        g += tag('rect', { x: 14.3, y: 7.6, width: 1.9, height: 2.6, class: f('pin2'), opacity: 0.85 });
        g += tag('rect', { x: 16.4, y: -0.5, width: 28.6, height: 11.2, rx: 0.4, fill: '#03050a' });
        g += tag('text', { id: P + 'hash', x: 17.6, y: 4.5, 'font-size': 3.5, 'font-family': 'Menlo, Consolas, monospace', 'font-weight': 700, fill: '#8fdcff' }, '1.21 TH/s');
        g += tag('text', { id: P + 'temp', x: 44.2, y: 4.5, 'text-anchor': 'end', 'font-size': 2.3, 'font-family': 'Menlo, Consolas, monospace', fill: '#8fdcff', opacity: 0.75 }, '58°C');
        g += '<g id="' + P + 'srcsun">' + tag('circle', { cx: 18.6, cy: 8, r: 0.8, fill: '#ffd45a' }) +
            tag('path', { d: 'M18.6 6.4v0.5M18.6 9.1v0.5M17 8h0.5M19.7 8h0.5M17.5 6.9l0.35 0.35M19.35 8.75l0.35 0.35M17.5 9.1l0.35 -0.35M19.35 7.25l0.35 -0.35', stroke: '#ffd45a', 'stroke-width': 0.3 }) + '</g>';
        g += '<g id="' + P + 'srcbat" opacity="0">' + tag('rect', { x: 17.2, y: 7.1, width: 2.6, height: 1.7, fill: 'none', stroke: '#59f0dc', 'stroke-width': 0.3 }) +
            tag('rect', { x: 19.9, y: 7.6, width: 0.4, height: 0.7, fill: '#59f0dc' }) + tag('rect', { id: P + 'srcbatfill', x: 17.5, y: 7.4, width: 2, height: 1.1, fill: '#59f0dc' }) + '</g>';
        g += tag('text', { id: P + 'src', x: 21, y: 9, 'font-size': 2.7, 'font-family': 'Menlo, Consolas, monospace', 'font-weight': 700, fill: '#ffd45a' }, 'SOLAR');
        g += tag('rect', { x: 16.4, y: -0.5, width: 28.6, height: 11.2, rx: 0.4, fill: u('g-glass') });
        [1.6, 4.3, 7, 9.7].forEach(function (py) {
            g += tag('circle', { cx: 47.6, cy: py, r: 0.85, class: f('gold') }) + tag('circle', { cx: 47.6, cy: py, r: 0.4, fill: '#111' });
        });
        g += tag('text', { x: 45.6, y: 0.3, 'font-size': 1.15, 'font-family': 'Arial, sans-serif', class: f('slk'), transform: 'rotate(90 45.6 0.3)', 'letter-spacing': 0.15 }, 'GND VCC SCL SDA');

        // ESP32-S3 module: antenna on the left, metal can on the right
        g += shadow(3.6, 15.4, 25.7, 18.4);
        g += tag('rect', { x: 3.6, y: 15.4, width: 7, height: 18.4, rx: 0.3, class: f('pcb2') });
        g += tag('path', { d: 'M5.2 17.4 H9 V19.4 H5.2 V21.4 H9 V23.4 H5.2 V25.4 H9 V27.4 H5.2 V29.4 H9 V31.6', fill: 'none', class: s('esp2'), 'stroke-width': 0.6 });
        g += tag('rect', { x: 10.5, y: 15.4, width: 18.4, height: 18.4, rx: 0.4, fill: u('g-can') });
        g += tag('rect', { x: 10.5, y: 15.4, width: 18.4, height: 18.4, rx: 0.4, fill: 'none', class: s('esp2'), 'stroke-width': 0.25 });
        var pads = '';
        for (var px = 11.3; px < 28.5; px += 1.27) { pads += 'M' + n1(px) + ' 14.7h0.7v0.8h-0.7z M' + n1(px) + ' 33.7h0.7v0.8h-0.7z'; }
        for (var py2 = 16.2; py2 < 33.2; py2 += 1.27) pads += 'M28.9 ' + n1(py2) + 'h0.8v0.7h-0.8z';
        g += tag('path', { d: pads, class: f('gold') });
        g += tag('text', { x: 13.8, y: 24.6, 'text-anchor': 'middle', 'font-size': 1.5, 'font-family': 'Arial, sans-serif', 'font-weight': 700, class: f('vd'), transform: 'rotate(-90 13.8 24.6)' }, 'ESP32-S3-WROOM-1');
        g += tag('text', { x: 16, y: 24.6, 'text-anchor': 'middle', 'font-size': 1.15, 'font-family': 'Arial, sans-serif', class: f('esp2'), transform: 'rotate(-90 16 24.6)' }, 'N16R8 · 2.4 GHz');
        var qr = '';
        for (var qx = 0; qx < 6; qx++) for (var qy = 0; qy < 6; qy++) if ((qx < 2 && qy < 2) || (qx > 3 && qy < 2) || (qx < 2 && qy > 3) || rnd() < 0.5) qr += 'M' + n1(22 + qx * 0.85) + ' ' + n1(17 + qy * 0.85) + 'h0.8v0.8h-0.8z';
        g += tag('path', { d: qr, class: f('vd'), opacity: 0.85 });
        g += tag('circle', { cx: 18.4, cy: 30.6, r: 1.2, fill: 'none', class: s('esp2'), 'stroke-width': 0.25 });
        g += tag('circle', { cx: 27.4, cy: 32.3, r: 0.35, fill: '#2b2f33' });
        g += tag('rect', { x: 3, y: 14.2, width: 27.4, height: 20.8, rx: 0.5, fill: 'none', class: s('slk'), 'stroke-width': 0.2, opacity: 0.5 });

        // small parts: capacitors and resistors
        var caps = '', res = '';
        [[30.8, 16.2], [30.8, 18.2], [31.9, 29.6], [40.4, 12.4], [40.4, 14.4], [8.9, 51], [8.9, 59.8], [12.2, 42.6], [46, 42.6], [36.2, 88.8], [21.4, 88.8]].forEach(function (c) { caps += 'M' + c[0] + ' ' + c[1] + 'h1.5v0.9h-1.5z'; });
        [[30.8, 20.4], [30.8, 22], [33.2, 23.4], [41.6, 26.8], [9, 55.6], [14.2, 42.6], [44, 42.6], [24, 89]].forEach(function (c) { res += 'M' + c[0] + ' ' + c[1] + 'h1.3v0.7h-1.3z'; });
        g += tag('path', { d: caps, class: f('cap') }) + tag('path', { d: res, fill: '#141516' });

        // status LEDs
        g += tag('circle', { cx: 37.6, cy: 12.4, r: 0.75, fill: '#39e66b' });
        g += tag('circle', { id: P + 'led', cx: 32.2, cy: 32.4, r: 0.75, fill: '#4aa8ff', opacity: 0.2 });

        // barrel jack with the power plug coming in from the right
        g += shadow(43.5, 10, 15.9, 12.6, 0.6);
        g += tag('path', { d: 'M43.5 11.6 L44.3 10 H59.4 L58.6 11.6 Z', class: f('jk2') });
        g += tag('path', { d: 'M58.6 11.6 L59.4 10 V21 L58.6 22.6 Z', class: f('jk3') });
        g += tag('rect', { x: 43.5, y: 11.6, width: 15.1, height: 11, rx: 0.5, class: f('jk') });
        g += tag('path', { d: 'M45 13.2 H57 M45 21 H57', class: s('jk2'), 'stroke-width': 0.3, opacity: 0.8 });
        g += tag('path', { d: 'M47.2 22.6h1.8v1.6h-1.8z M53.8 22.6h1.8v1.6h-1.8z', class: f('hs1') });
        g += tag('rect', { x: 59, y: 13.3, width: 5.8, height: 5.8, rx: 1.1, class: f('blk') });
        g += tag('path', { d: 'M64.8 14.4 L69 15.2 V17.4 L64.8 18.2 Z', class: f('blk') });
        g += tag('path', { d: 'M60.2 14 V18.4 M61.6 14 V18.4', class: s('jk2'), 'stroke-width': 0.35 });
        g += tag('text', { x: 41.2, y: 27.6, 'font-size': 2.4, 'font-family': 'Arial, sans-serif', 'font-weight': 700, class: f('slk') }, '5VDC');
        g += tag('path', { d: 'M48.7 26.8 m-1 0 a1 1 0 1 0 2 0 a1 1 0 1 0 -2 0 M48.2 26.8 h1 M49.7 26.8 H51.2 M53.1 25.9 A1 1 0 1 0 53.1 27.7 M53.6 26.8 H55 M56 26.8 m-1 0 a1 1 0 1 0 2 0 a1 1 0 1 0 -2 0 M55.5 26.8 h1 M56 26.3 v1',
            fill: 'none', class: s('slk'), 'stroke-width': 0.28 }) + tag('circle', { cx: 52.6, cy: 26.8, r: 0.32, class: f('slk') });

        // USB-C
        g += shadow(49.6, 30, 9.4, 7.6, 2);
        g += tag('rect', { x: 49.6, y: 30, width: 9.4, height: 7.6, rx: 2, class: f('usb') });
        g += tag('rect', { x: 51.6, y: 31.5, width: 7.6, height: 4.6, rx: 1.5, fill: '#1b1d20' });
        g += tag('rect', { x: 53.4, y: 33.3, width: 5.4, height: 1, rx: 0.3, class: f('gold') });

        // logo
        g += tag('text', { x: 33.6, y: 35.4, 'text-anchor': 'middle', 'font-size': 2.9, 'font-family': 'Arial, sans-serif', class: f('slk') }, '600x');
        var logo = { x: 30, y: 44.4, 'text-anchor': 'middle', 'font-size': 10.6, 'font-weight': 700, 'font-family': "'UnifrakturCook', 'Old English Text MT', 'Luminari', Georgia, serif", 'letter-spacing': 0.25 };
        g += tag('text', Object.assign({}, logo, { x: 30.35, y: 44.8, fill: '#000', opacity: 0.35 }), 'Bitaxe');
        g += tag('text', Object.assign({}, logo, { class: f('slk') }), 'Bitaxe');

        // RESET and BOOT buttons on the left edge
        [[52, 'RESET'], [60.8, 'BOOT']].forEach(function (b) {
            g += shadow(3.3, b[0], 4.8, 3.4, 0.4);
            g += tag('rect', { x: 3.3, y: b[0], width: 4.8, height: 3.4, rx: 0.4, class: f('hs1') });
            g += tag('circle', { cx: 5.7, cy: b[0] + 1.7, r: 1.05, class: f('jk3') });
            g += tag('text', { x: 5.7, y: b[0] + 5.4, 'text-anchor': 'middle', 'font-size': 1.5, 'font-family': 'Arial, sans-serif', class: f('slk') }, b[1]);
        });

        // heatsink with the 40 mm fan on top, seen slightly from above
        g += tag('rect', { x: 11.2, y: 47.6, width: 40.6, height: 41.8, rx: 2.4, fill: '#000', opacity: 0.4 });
        g += tag('rect', { x: 10.2, y: 45.4, width: 39.6, height: 2.2, class: f('hs2') });
        var fins = '';
        for (var fx = 10.9; fx < 49.6; fx += 1.3) fins += 'M' + n1(fx) + ' 45.4v2.2';
        g += tag('path', { d: fins, class: s('hs1'), 'stroke-width': 0.5 });
        g += tag('rect', { x: 10, y: 47.4, width: 40, height: 1.6, rx: 0.6, class: f('nf0') });
        g += tag('rect', { x: 10, y: 48.6, width: 40, height: 40, rx: 2.4, class: f('nf1') });
        g += tag('path', { d: 'M10.4 49 H16.4 L10.4 55 Z M49.6 49 H43.6 L49.6 55 Z M10.4 88.2 H16.4 L10.4 82.2 Z M49.6 88.2 H43.6 L49.6 82.2 Z', class: f('nfp') });
        g += tag('circle', { cx: 30, cy: 68.6, r: 19.9, fill: 'none', class: s('nf2'), 'stroke-width': 0.9 });
        g += tag('circle', { cx: 30, cy: 68.6, r: 19.2, class: f('fan3') });
        g += tag('path', { d: 'M30 68.6 L43 55.6 M30 68.6 L17 55.6 M30 68.6 L17 81.6 M30 68.6 L43 81.6', class: s('nf3'), 'stroke-width': 1, opacity: 0.35 });
        g += tag('circle', { cx: 30, cy: 68.6, r: 18.5, class: f('bl'), opacity: 0.22 });
        var blades = '';
        for (var b = 0; b < 9; b++) {
            var a0 = b * 40;
            blades += 'M' + polar(7.9, a0) + 'Q' + polar(13.6, a0 - 13) + ' ' + polar(18.4, a0 - 14) +
                'A18.4 18.4 0 0 1 ' + polar(18.4, a0 + 14) + 'Q' + polar(13.4, a0 + 22) + ' ' + polar(7.9, a0 + 26) +
                'A7.9 7.9 0 0 0 ' + polar(7.9, a0) + 'Z';
        }
        g += '<g transform="translate(30 68.6)"><g id="' + P + 'blades">' + tag('path', { d: blades, class: f('bl'), opacity: 0.92 }) + '</g></g>';
        g += tag('circle', { cx: 30, cy: 68.6, r: 7.6, class: f('hub') });
        g += tag('circle', { cx: 30, cy: 68.6, r: 7.6, fill: 'none', class: s('nf3'), 'stroke-width': 0.35 });
        g += tag('circle', { cx: 30, cy: 68.6, r: 4.8, class: f('hub2') });
        g += tag('ellipse', { cx: 28.2, cy: 66.4, rx: 2.6, ry: 1.4, fill: '#fff', opacity: 0.12 });
        [[13.4, 52], [46.6, 52], [13.4, 85.2], [46.6, 85.2]].forEach(function (sc) {
            g += tag('circle', { cx: sc[0], cy: sc[1], r: 1.75, class: f('hs1') }) +
                tag('path', { d: 'M' + (sc[0] - 0.9) + ' ' + sc[1] + 'h1.8M' + sc[0] + ' ' + (sc[1] - 0.9) + 'v1.8', class: s('jk3'), 'stroke-width': 0.4 });
        });
        g += tag('rect', { x: 10, y: 48.6, width: 40, height: 40, rx: 2.4, fill: u('g-board') });
        // white push pins holding the heatsink
        [[8.6, 45.2], [51.4, 45.2]].forEach(function (pn) {
            g += tag('circle', { cx: pn[0] + 0.4, cy: pn[1] + 0.5, r: 1.6, fill: '#000', opacity: 0.3 }) +
                tag('circle', { cx: pn[0], cy: pn[1], r: 1.6, class: f('pin') }) + tag('circle', { cx: pn[0] + 0.3, cy: pn[1] + 0.3, r: 0.8, class: f('pin2') });
        });

        // fan wires and the 4-pin header at the bottom right
        var wires = ['wb', 'wg', 'wy', 'blk'];
        wires.forEach(function (w, i) {
            g += tag('path', { d: 'M' + n1(46.4 + i * 0.6) + ' 88.4 C' + n1(46.4 + i * 0.6) + ' 90.2 ' + n1(39.6 + i * 1.6) + ' 89.6 ' + n1(39.6 + i * 1.6) + ' 91.4', fill: 'none', class: s(w), 'stroke-width': 0.5 });
        });
        g += shadow(37.8, 91.2, 10.6, 5.8, 0.4);
        g += tag('rect', { x: 37.8, y: 91.2, width: 10.6, height: 5.8, rx: 0.4, class: f('wh') });
        g += tag('path', { d: 'M38.8 92.6h1.4v1.7h-1.4z M41.3 92.6h1.4v1.7h-1.4z M43.8 92.6h1.4v1.7h-1.4z M46.3 92.6h1.4v1.7h-1.4z', fill: '#2b2b2b' });
        g += tag('text', { x: 43.1, y: 90.6, 'text-anchor': 'middle', 'font-size': 1.05, 'font-family': 'Arial, sans-serif', class: f('slk'), 'letter-spacing': 0.2 }, 'PWM TAC 5V GND');

        // a gentle sheen across the board
        g += tag('rect', { width: 60, height: 98, rx: 3, fill: u('g-board') });
        return g + '</g>';
    }

    /* ── Animation ───────────────────────────────────────────────────── */
    function start(box, idx) {
        var P = 'ww' + idx + '-';
        var built = build(P);
        box.innerHTML = built.markup;
        var R = built.refs;
        var svg = box.querySelector('svg');
        var $ = function (id) { return svg.getElementById ? svg.getElementById(P + id) : box.querySelector('#' + P + id); };

        var el = {
            sun: $('sun'), moon: $('moon'), rays: $('rays'), stars: $('stars'), milky: $('milky'), shoot: $('shoot'),
            window: $('window'), winglow: $('winglow'), oledglow: $('oledglow'), ao: $('ao'),
            sh0: $('sh0'), sh1: $('sh1'), sh2: $('sh2'), shedside: $('shedside'), shedroof: $('shedroof'), crateside: $('crateside'), cscat: $('cscat'),
            fPC: $('fPC'), fCB: $('fCB'), fCX: $('fCX'), blades: $('blades'), led: $('led'),
            hash: $('hash'), src: $('src'), srcsun: $('srcsun'), srcbat: $('srcbat'), srcbatfill: $('srcbatfill'),
            batpct: $('batpct'), batbolt: $('batbolt'), batsegs: $('batsegs'), ctlsun: $('ctlsun'), ctlbat: $('ctlbat'), ctlbar: $('ctlbar'),
            glint: $('glint'), birds: $('birds'), fly: $('fly'), smoke: $('smoke'), flies: $('flies'),
            fCX2: $('fCX2'), temp: $('temp'), bloom: $('bloom'), lantern: $('lantern'), langlow: $('langlow'), vwin: $('vwin'),
            ctlled: $('ctlled'), owl: $('owl'), owleyes: $('owleyes'), seeds: $('seeds')
        };
        var starEls = el.stars.children, rayEls = el.rays.children, smokeEls = el.smoke.children, flyEls = el.flies.children;
        var birdEls = el.birds.children, segEls = el.batsegs.children;
        var cloudEls = R.clouds.map(function (c, i) { return $('cloud' + i); });
        var sheenEls = R.panels.map(function (p, i) { return $('sheen' + i); });
        var swayEls = R.sway.map(function (sw) { return $(sw.id); });
        var casterEls = R.casters.map(function (c) { return $(c.id); });
        var turbEls = R.turbines.map(function (tb, i) { return $('turb' + i); }), lightEls = R.turbines.map(function (tb, i) { return $('avl' + i); });
        var seedEls = el.seeds.children;

        var startAttr = parseFloat(box.getAttribute('data-ww-t'));
        var still = box.hasAttribute('data-ww-static') ||
            (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

        var st = {
            t: isNaN(startAttr) ? START_T : startAttr, clock: 0, charge: 0.72, solarSource: true,
            off: { PC: 0, CB: 0, CX: 0 }, fan: 0, gust: 0, gustTarget: 0,
            next: { sheen: 1.2, glint: 0.6, hash: 1, led: 0.8, smoke: 0, shoot: 3, birds: 2.5, gust: 4, flame: 0, ctl: 0.5, blink: 2, flick: 3, seed: 1 },
            flame: 1, flameTarget: 1, flick: 0, flickT: 9, seedIdx: 0, ctlOn: 0, blinkUntil: 0,
            sheen: null, glint: null, shoot: null, birds: null, smokeIdx: 0, lastPct: -1, palTick: 0
        };
        // Start with a sensible battery level for the time of day
        var startLight = sunlight(st.t);
        st.charge = startLight.L > 0.3 ? 0.7 : 0.88;

        function sunlight(t) {
            var phi = 2 * Math.PI * t - Math.asin(K);
            var e = (Math.sin(phi) + K) / (1 + K);
            return {
                phi: phi, e: e,
                L: smooth(-0.06, 0.3, e),
                G: Math.exp(-Math.pow((e - 0.09) / 0.19, 2)),
                D: Math.exp(-Math.pow((e + 0.02) / 0.12, 2)),
                N: 1 - smooth(-0.2, 0.02, e)
            };
        }
        function blend(set, k, lt) {
            return set.day.map(function (_, i) {
                var c = mixRGB(rgb(set.night[i]), rgb(set.day[i]), lt.L);
                c = mixRGB(c, rgb(set.gold[i]), lt.G * k[0]);
                return mixRGB(c, rgb(set.dusk[i]), lt.D * k[1]);
            });
        }
        function paint(lt) {
            var styleObj = svg.style;
            var tint = mixRGB(TINT.night, TINT.day, lt.L);
            tint = mixRGB(tint, TINT.gold, lt.G * 0.6);
            tint = mixRGB(tint, TINT.dusk, lt.D * 0.5);
            var amb = 1 - lt.L;
            for (var key in BASE) {
                var c = rgb(BASE[key]);
                styleObj.setProperty('--ww-' + key, css([c[0] * tint[0] + 4 * amb, c[1] * tint[1] + 6 * amb, c[2] * tint[2] + 14 * amb]));
            }
            var sky = blend(SKY, [0.75, 0.7], lt), cl = blend(CLOUD, [0.75, 0.7], lt);
            styleObj.setProperty('--ww-sk1', css(sky[0])); styleObj.setProperty('--ww-sk2', css(sky[1])); styleObj.setProperty('--ww-sk3', css(sky[2]));
            styleObj.setProperty('--ww-cl', css(cl[0])); styleObj.setProperty('--ww-cb', css(cl[1])); styleObj.setProperty('--ww-cs', css(cl[2]));
            styleObj.setProperty('--ww-sun1', css(mixRGB([255, 242, 178], [255, 170, 86], lt.G)));
            styleObj.setProperty('--ww-sun2', css(mixRGB([255, 214, 102], [255, 118, 56], lt.G)));
            styleObj.setProperty('--ww-glow', css(mixRGB([255, 244, 204], [255, 172, 108], lt.G)));
        }

        function frame(dt) {
            st.clock += dt;
            st.t = (st.t + dt / CYCLE) % 1;
            var lt = sunlight(st.t), now = st.clock;

            // colours change slowly, so repaint them a few times a second
            if (still || ++st.palTick % 3 === 1) paint(lt);

            // sun, moon and stars
            var sx = 400 - 392 * Math.cos(lt.phi), sy = 204 - 174 * lt.e;
            el.sun.setAttribute('transform', 'translate(' + n1(sx) + ' ' + n1(sy) + ')');
            el.sun.setAttribute('opacity', n1(smooth(-0.12, 0.02, lt.e) * 100) / 100);
            el.rays.setAttribute('transform', 'translate(' + n1(sx) + ' ' + n1(sy) + ') rotate(' + n1(now * 1.5) + ')');
            el.rays.setAttribute('opacity', n1(lt.L * (0.45 + 0.55 * lt.G) * 60) / 100);
            R.rays.forEach(function (ry, i) {
                if (now >= ry.next) { ry.target = Math.random() < 0.3 ? 0 : rand(0.25, 1); ry.next = now + rand(0.8, 3.6); }
                ry.op += (ry.target - ry.op) * Math.min(1, dt * 1.4);
                rayEls[i].setAttribute('opacity', n1(ry.op * 100) / 100);
            });
            var mphi = lt.phi + Math.PI, me = (Math.sin(mphi) + K) / (1 + K), mx = 400 - 392 * Math.cos(mphi);
            el.moon.setAttribute('transform', 'translate(' + n1(mx) + ' ' + n1(204 - 150 * me) + ')');
            el.moon.setAttribute('opacity', n1(lt.N * smooth(0, 0.12, me) * 100) / 100);
            var starOp = lt.N;
            el.stars.setAttribute('opacity', n1(starOp * 100) / 100);
            el.milky.setAttribute('opacity', n1(starOp * 100) / 100);
            if (starOp > 0.02) {
                for (var i = 0; i < starEls.length; i++) {
                    var sr = R.stars[i];
                    starEls[i].setAttribute('opacity', n1(sr.base * (0.55 + 0.45 * Math.sin(now * sr.speed + sr.ph)) * 100) / 100);
                }
            }

            // clouds drift at their own pace
            R.clouds.forEach(function (c, i) {
                c.x += c.v * dt * (1 + st.gust * 0.6);
                if (c.x - c.w / 2 > W + 30) c.x = -c.w / 2 - 30;
                cloudEls[i].setAttribute('transform', 'translate(' + n1(c.x) + ' ' + c.y + ')');
            });

            // wind gusts now and then
            if (now >= st.next.gust) { st.gustTarget = Math.random() < 0.5 ? rand(0.6, 1) : 0; st.next.gust = now + rand(2.5, 7); }
            st.gust += (st.gustTarget - st.gust) * Math.min(1, dt * 0.9);
            R.sway.forEach(function (sw, i) {
                var a = sw.amp * Math.sin(now * sw.w + sw.ph) + sw.amp * 0.4 * Math.sin(now * sw.w * 2.3 + sw.ph * 1.7);
                a = a * (1 + st.gust * 1.2) + st.gust * sw.amp * 0.9;
                if (sw.kind === 'tree') a *= 0.35;
                if (sw.kind === 'tail') a = sw.amp * Math.sin(now * sw.w + sw.ph) + st.flick;
                swayEls[i].setAttribute('transform', 'rotate(' + n1(a * 10) / 10 + ' ' + n1(sw.x) + ' ' + n1(sw.y) + ')');
            });

            // energy: panels → controller → Bitaxe, and to or from the batteries
            var solar = lt.L, net = solar - LOAD;
            st.charge = clamp(st.charge + net * dt * (net > 0 ? 0.1 : 0.07), 0.2, 1);
            var charging = net > 0.02 && st.charge < 0.995, discharging = net < -0.02;
            var share = clamp(solar / LOAD, 0, 1);
            if (st.solarSource && share < 0.45) st.solarSource = false;
            else if (!st.solarSource && share > 0.55) st.solarSource = true;

            st.off.PC -= dt * 26 * solar;
            el.fPC.setAttribute('stroke-dashoffset', n1(st.off.PC));
            el.fPC.setAttribute('opacity', n1(smooth(0.05, 0.3, solar) * 100) / 100);
            el.fPC.setAttribute('stroke', css(GOLD));
            var cbAmt = charging ? clamp(net * 2.2, 0.25, 1) : discharging ? clamp(-net * 2.2, 0.3, 1) : 0;
            st.off.CB += dt * 24 * (charging ? -1 : discharging ? 1 : 0);
            el.fCB.setAttribute('stroke-dashoffset', n1(st.off.CB));
            el.fCB.setAttribute('opacity', n1(cbAmt * 100) / 100);
            el.fCB.setAttribute('stroke', css(charging ? GOLD : TEAL));
            st.off.CX -= dt * 24;
            el.fCX.setAttribute('stroke-dashoffset', n1(st.off.CX));
            el.fCX.setAttribute('opacity', 1);
            el.fCX.setAttribute('stroke', css(mixRGB(TEAL, GOLD, share)));
            el.fCX2.setAttribute('stroke-dashoffset', n1(st.off.CX));
            el.fCX2.setAttribute('opacity', 1);
            el.fCX2.setAttribute('stroke', css(mixRGB(TEAL, GOLD, share)));

            // battery display
            var pct = Math.round(st.charge * 100);
            if (pct !== st.lastPct) {
                el.batpct.textContent = pct + '%';
                for (i = 0; i < segEls.length; i++) segEls[i].setAttribute('opacity', st.charge > (i + 0.5) / 5 ? 1 : 0.15);
                el.srcbatfill.setAttribute('width', n1(3.2 * st.charge));
                st.lastPct = pct;
            }
            el.batbolt.setAttribute('opacity', charging ? (0.6 + 0.4 * Math.sin(now * 5)) : 0);
            var batColor = discharging ? '#59f0dc' : '#7dffb6';
            el.batpct.setAttribute('fill', batColor);
            for (i = 0; i < segEls.length; i++) segEls[i].setAttribute('fill', batColor);

            // what powers the Bitaxe right now
            el.src.textContent = st.solarSource ? 'SOLAR' : 'BATTERY';
            el.src.setAttribute('fill', st.solarSource ? '#ffd45a' : '#59f0dc');
            el.srcsun.setAttribute('opacity', st.solarSource ? 1 : 0);
            el.srcbat.setAttribute('opacity', st.solarSource ? 0 : 1);
            el.ctlsun.setAttribute('opacity', st.solarSource ? 1 : 0);
            el.ctlbat.setAttribute('opacity', st.solarSource ? 0 : 1);
            el.ctlbar.setAttribute('width', n1(3 + 4 * (st.solarSource ? solar : st.charge)));

            // Bitaxe: fan, hashrate and the share-found light
            st.fan = (st.fan - dt * 620) % 360;   // counter-clockwise, as seen from the intake side
            el.blades.setAttribute('transform', 'rotate(' + n1(st.fan) + ')');
            if (now >= st.next.hash) {
                el.hash.textContent = (1.21 + rand(-0.07, 0.07)).toFixed(2) + ' TH/s';
                el.temp.textContent = Math.round(rand(55, 61) + (st.solarSource ? 1 : -1)) + '°C';
                st.next.hash = now + rand(0.6, 2.6);
            }
            if (now >= st.next.led) { st.ledUntil = now + rand(0.08, 0.22); st.next.led = now + (Math.random() < 0.3 ? rand(0.15, 0.4) : rand(0.8, 4.5)); }
            el.led.setAttribute('opacity', now < st.ledUntil ? 1 : 0.18);

            // panel shines at irregular moments
            if (solar > 0.35 && !st.sheen && now >= st.next.sheen) {
                st.sheen = { i: Math.floor(Math.random() * R.panels.length), t: 0, dur: rand(0.6, 1.5), str: rand(0.5, 1) };
            }
            sheenEls.forEach(function (sh) { sh.setAttribute('opacity', 0); });
            if (st.sheen) {
                var pn = R.panels[st.sheen.i], k = st.sheen.t / st.sheen.dur;
                var px = lerp(pn.tl[0] - 16, pn.tr[0] + 10, k), py = lerp(pn.tl[1] + 18, pn.tr[1] + 18, k);
                sheenEls[st.sheen.i].setAttribute('transform', 'translate(' + n1(px) + ' ' + n1(py) + ')');
                sheenEls[st.sheen.i].setAttribute('opacity', n1(st.sheen.str * Math.sin(Math.PI * k) * solar * 100) / 100);
                st.sheen.t += dt;
                if (st.sheen.t >= st.sheen.dur) { st.sheen = null; st.next.sheen = now + (Math.random() < 0.25 ? rand(0.3, 0.9) : rand(1.8, 7)); }
            }
            if (solar > 0.5 && !st.glint && now >= st.next.glint) {
                var gp = R.panels[Math.floor(Math.random() * R.panels.length)];
                st.glint = { at: gp.cells[Math.floor(Math.random() * gp.cells.length)], t: 0, dur: rand(0.45, 0.9), size: rand(0.6, 1.2) };
            }
            if (st.glint) {
                var gk = st.glint.t / st.glint.dur, gsz = Math.sin(Math.PI * gk) * st.glint.size;
                el.glint.setAttribute('transform', 'translate(' + n1(st.glint.at[0]) + ' ' + n1(st.glint.at[1]) + ') rotate(' + n1(gk * 90) + ') scale(' + n1(gsz * 100) / 100 + ')');
                el.glint.setAttribute('opacity', n1(solar * 100) / 100);
                st.glint.t += dt;
                if (st.glint.t >= st.glint.dur) { st.glint = null; el.glint.setAttribute('opacity', 0); st.next.glint = now + rand(0.7, 5); }
            }

            // stove smoke
            if (now >= st.next.smoke) {
                var p = R.smoke[st.smokeIdx = (st.smokeIdx + 1) % R.smoke.length];
                p.life = 0; p.max = rand(3.5, 6); p.x = 168.1; p.y = 126; p.r = rand(1.6, 2.6); p.vx = rand(1.5, 4);
                st.next.smoke = now + rand(0.5, 1.7);
            }
            R.smoke.forEach(function (pf, j) {
                if (pf.life >= pf.max) { smokeEls[j].setAttribute('opacity', 0); return; }
                pf.life += dt;
                var lk = pf.life / pf.max;
                smokeEls[j].setAttribute('cx', n1(pf.x + pf.vx * pf.life * (1 + st.gust) + Math.sin(pf.life * 1.7 + j) * 1.5));
                smokeEls[j].setAttribute('cy', n1(pf.y - pf.life * 7));
                smokeEls[j].setAttribute('r', n1(pf.r + lk * 6));
                smokeEls[j].setAttribute('opacity', n1((1 - lk) * 0.55 * 100) / 100);
            });

            // shadows lean away from the sun; a warm bloom at golden hour
            // cast shadows: from the sun by day, faintly from the moon by night.
            // Direction comes from where the light is across the sky, length from how high it is.
            var sunStr = smooth(0.01, 0.17, lt.e), moonStr = lt.N * smooth(0.05, 0.3, me) * 0.32;
            var bySun = sunStr >= moonStr, lx = bySun ? sx : mx, lel = bySun ? lt.e : me * 0.75;
            var az = clamp((lx - 400) / 400, -1, 1) * 1.05, beta = Math.max(0.14, lel * 1.05), kk = Math.min(2.1, 1 / Math.tan(beta));
            var ux = -Math.sin(az) * kk, uy = Math.cos(az) * kk * 0.42;
            var shOp = bySun ? sunStr * (0.36 - 0.06 * lt.G) : moonStr * 0.34;
            if (shOp > 0.005 || still) {
                R.casters.forEach(function (c, j) {
                    var d = '';
                    if (c.kind === 'tree') {
                        var tw = c.size * 0.07, th = c.size * 1.05, hc = c.size * 1.25;
                        d = 'M' + n1(c.x - tw) + ' ' + n1(c.y) + 'L' + n1(c.x + tw) + ' ' + n1(c.y) + 'L' + n1(c.x + tw * 0.6 + ux * th) + ' ' + n1(c.y + uy * th) + 'L' + n1(c.x - tw * 0.6 + ux * th) + ' ' + n1(c.y + uy * th) + 'Z' +
                            oval(c.x + ux * hc, c.y + uy * hc, c.size * (0.74 + 0.3 * Math.abs(ux)), c.size * (0.2 + 0.22 * uy));
                    } else if (c.kind === 'posts') {
                        c.posts.forEach(function (fp2) { d += 'M' + n1(fp2[0]) + ' ' + n1(fp2[1]) + 'l' + n1(ux * fp2[2]) + ' ' + n1(uy * fp2[2]); });
                    } else {
                        var pp = c.pts.map(function (q) { return [q[0] + ux * q[2], q[1] + uy * q[2]]; });
                        d = 'M' + hull(pp).map(function (q) { return n1(q[0]) + ' ' + n1(q[1]); }).join('L') + 'Z';
                    }
                    casterEls[j].setAttribute('d', d);
                });
                el.cscat.setAttribute('cx', n1(1.5 + ux * 9));
                el.cscat.setAttribute('cy', n1(0.6 + Math.min(uy * 9, 1.8)));
                el.cscat.setAttribute('rx', n1(8 + Math.abs(ux) * 5));
            }
            var shOpTxt = n1(shOp * 100) / 100;
            el.sh0.setAttribute('opacity', shOpTxt); el.sh1.setAttribute('opacity', shOpTxt); el.sh2.setAttribute('opacity', shOpTxt);
            el.cscat.setAttribute('opacity', n1(shOp * 1.4 * 100) / 100);
            el.ao.setAttribute('opacity', n1((0.05 + 0.1 * lt.L) * 100) / 100);
            // faces turned away from the sun fall into shade
            var away = function (x) { return smooth(-0.15, 0.55, (x - lx) / 320); };
            var faceStr = bySun ? sunStr : moonStr * 0.5;
            el.shedside.setAttribute('opacity', n1(0.34 * away(171) * faceStr * 100) / 100);
            el.shedroof.setAttribute('opacity', n1(0.2 * away(160) * faceStr * 100) / 100);
            el.crateside.setAttribute('opacity', n1(0.32 * away(752) * faceStr * 100) / 100);
            el.bloom.setAttribute('opacity', n1(lt.G * lt.L * 0.5 * 100) / 100);

            // wind turbines turn at their own pace; red lights blink at night
            R.turbines.forEach(function (tb, j) {
                tb.a = (tb.a + dt * tb.v * (1 + st.gust * 0.9)) % 360;
                turbEls[j].setAttribute('transform', 'rotate(' + n1(tb.a) + ')');
                if (now >= tb.next) { tb.on = now + 0.25; tb.next = now + rand(1.1, 2.6); }
                lightEls[j].setAttribute('opacity', n1((now < tb.on ? 1 : 0.06) * lt.N * 100) / 100);
            });

            // lantern flame flickers; village windows light up
            if (now >= st.next.flame) { st.flameTarget = rand(0.65, 1); st.next.flame = now + rand(0.05, 0.32); }
            st.flame += (st.flameTarget - st.flame) * Math.min(1, dt * 12);
            el.lantern.setAttribute('opacity', n1(lt.N * st.flame * 100) / 100);
            el.langlow.setAttribute('opacity', n1(lt.N * st.flame * 0.9 * 100) / 100);
            el.vwin.setAttribute('opacity', n1(lt.N * 0.95 * 100) / 100);
            if (now >= st.next.ctl) { st.ctlOn = now + rand(0.06, 0.18); st.next.ctl = now + rand(0.4, 2.4); }
            el.ctlled.setAttribute('opacity', now < st.ctlOn ? 1 : 0.28);

            // the owl comes out at night and blinks
            el.owl.setAttribute('opacity', n1(smooth(0.4, 0.85, lt.N) * 100) / 100);
            if (now >= st.next.blink) { st.blinkUntil = now + 0.14; st.next.blink = now + rand(1.4, 5.5); }
            el.owleyes.setAttribute('opacity', now < st.blinkUntil ? 0 : 1);

            // the cat flicks its tail now and then
            if (now >= st.next.flick) { st.flickT = 0; st.next.flick = now + rand(2.5, 9); }
            if (st.flickT < 0.6) { st.flick = Math.sin(st.flickT / 0.6 * Math.PI) * 16; st.flickT += dt; } else st.flick = 0;

            // dandelion seeds drift off in the breeze
            if (lt.L > 0.4 && R.dandelions.length && now >= st.next.seed) {
                var sd = R.seeds[st.seedIdx = (st.seedIdx + 1) % R.seeds.length], src = R.dandelions[Math.floor(Math.random() * R.dandelions.length)];
                sd.life = 0; sd.max = rand(4, 7.5); sd.x = src[0]; sd.y = src[1]; sd.vx = rand(6, 15); sd.vy = rand(-6, -2.5); sd.ph = rand(0, 6.28);
                st.next.seed = now + rand(0.35, 2.6);
            }
            R.seeds.forEach(function (sd2, j) {
                if (sd2.life >= sd2.max) { seedEls[j].setAttribute('opacity', 0); return; }
                sd2.life += dt;
                sd2.x += sd2.vx * (1 + st.gust) * dt;
                sd2.y += (sd2.vy + Math.sin(sd2.life * 2 + sd2.ph) * 4) * dt;
                var sk2 = sd2.life / sd2.max;
                seedEls[j].setAttribute('transform', 'translate(' + n1(sd2.x) + ' ' + n1(sd2.y) + ') rotate(' + n1(Math.sin(sd2.life * 3 + sd2.ph) * 25) + ')');
                seedEls[j].setAttribute('opacity', n1(Math.min(1, sk2 * 6) * (1 - sk2) * lt.L * 100) / 100);
            });

            // night lights
            el.window.setAttribute('opacity', n1(lt.N * 0.95 * 100) / 100);
            el.winglow.setAttribute('opacity', n1(lt.N * 100) / 100);
            el.oledglow.setAttribute('opacity', n1((0.2 + 0.8 * lt.N) * 100) / 100);

            // fireflies
            var ffOn = smooth(0.25, 0.7, lt.N);
            R.flies.forEach(function (fl, j) {
                var g = flyEls[j];
                if (ffOn < 0.01) { g.setAttribute('opacity', 0); return; }
                var fx = fl.x + fl.ax * Math.sin(now * fl.wx + fl.p1) + fl.ax * 0.4 * Math.sin(now * fl.wx * 2.7 + fl.p2);
                var fy = fl.y + fl.ay * Math.sin(now * fl.wy + fl.p2) + fl.ay * 0.5 * Math.sin(now * fl.wy * 3.1 + fl.p1);
                var bl = Math.max(0, Math.sin(now * fl.blink + fl.bp));
                g.setAttribute('transform', 'translate(' + n1(fx) + ' ' + n1(fy) + ')');
                g.setAttribute('opacity', n1(ffOn * (0.2 + 0.8 * bl * bl) * 100) / 100);
            });

            // shooting stars
            if (lt.N > 0.7 && !st.shoot && now >= st.next.shoot) {
                st.shoot = { x: rand(120, 620), y: rand(10, 70), a: rand(14, 32) * (Math.random() < 0.5 ? 1 : -1), t: 0, dur: rand(0.6, 1.1) };
                if (st.shoot.a < 0) st.shoot.a = 180 + st.shoot.a;
            }
            if (st.shoot) {
                var sk = st.shoot.t / st.shoot.dur, rad2 = st.shoot.a * Math.PI / 180;
                el.shoot.setAttribute('transform', 'translate(' + n1(st.shoot.x + Math.cos(rad2) * sk * 160) + ' ' + n1(st.shoot.y + Math.sin(rad2) * sk * 160) + ') rotate(' + n1(st.shoot.a) + ') scale(' + n1((0.4 + 0.6 * Math.sin(Math.PI * sk)) * 100) / 100 + ' 1)');
                el.shoot.setAttribute('opacity', n1(Math.sin(Math.PI * sk) * lt.N * 100) / 100);
                st.shoot.t += dt;
                if (st.shoot.t >= st.shoot.dur) { st.shoot = null; el.shoot.setAttribute('opacity', 0); st.next.shoot = now + rand(2.5, 9); }
            }

            // birds cross the sky now and then
            if (lt.L > 0.6 && !st.birds && now >= st.next.birds) {
                st.birds = { x: -70, y: rand(40, 110), v: rand(26, 40), bob: rand(0, 6.28) };
            }
            if (st.birds) {
                st.birds.x += st.birds.v * dt;
                el.birds.setAttribute('transform', 'translate(' + n1(st.birds.x) + ' ' + n1(st.birds.y + Math.sin(now * 0.9 + st.birds.bob) * 6) + ')');
                el.birds.setAttribute('opacity', n1(lt.L * 0.85 * 100) / 100);
                for (i = 0; i < birdEls.length; i++) {
                    birdEls[i].firstChild.setAttribute('transform', 'scale(1 ' + n1(Math.sin(now * 9 + i * 1.3) * 100) / 100 + ')');
                }
                if (st.birds.x > W + 30) { st.birds = null; el.birds.setAttribute('opacity', 0); st.next.birds = now + rand(6, 16); }
            }

            // a butterfly by day
            var bfOn = smooth(0.5, 0.8, lt.L);
            el.fly.setAttribute('opacity', n1(bfOn * 100) / 100);
            if (bfOn > 0.01) {
                var bx = 470 + 44 * Math.sin(now * 0.37) + 18 * Math.sin(now * 1.13), by = 254 + 10 * Math.sin(now * 0.61) + 6 * Math.sin(now * 1.9);
                var flap = 0.25 + 0.75 * Math.abs(Math.sin(now * 13));
                el.fly.setAttribute('transform', 'translate(' + n1(bx) + ' ' + n1(by) + ') scale(' + n1(flap * 100) / 100 + ' 1)');
            }
        }

        if (still) { frame(0); return; }

        var running = false, last = 0, acc = 0, raf = 0;
        function loop(ts) {
            if (!running) return;
            raf = requestAnimationFrame(loop);
            if (!last) { last = ts; return; }
            var dt = (ts - last) / 1000;
            last = ts;
            acc += Math.min(dt, 0.1);
            if (acc * 1000 < FRAME_MS) return;
            frame(acc);
            acc = 0;
        }
        function play() { if (!running) { running = true; last = 0; raf = requestAnimationFrame(loop); } }
        function pause() { running = false; cancelAnimationFrame(raf); }

        frame(0);
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                entries[0].isIntersecting ? play() : pause();
            }, { rootMargin: '80px' }).observe(box);
        } else {
            play();
        }
    }

    var boxes = document.querySelectorAll('[data-ww-scene]');
    for (var i = 0; i < boxes.length; i++) start(boxes[i], i);
}());
