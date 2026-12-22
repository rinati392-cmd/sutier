/* תנועה עדינה בגלילה: הלוגו והדוגמן בהירו, ואחריהם במת הקולקציה */
(function () {
  /* ריחוף על רצועה: הדוגמן לובש את החליפה הזאת כולה */
  var cut = document.querySelector('.cut'), layers = cut.querySelectorAll('img');
  [].forEach.call(cut.querySelectorAll('a'), function (a, i) { a.onpointerenter = function (e) { if (e.pointerType === 'mouse') [].forEach.call(layers, function (m, k) { m.classList.toggle('up', k === i); }); }; });
  cut.onpointerleave = function () { [].forEach.call(layers, function (m) { m.classList.remove('up'); }); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || innerHeight < 520) return;   /* טלפון שוכב: שורה פשוטה */
  history.scrollRestoration = 'manual';
  var $ = function (s, e) { return (e || document).querySelector(s); }, all = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); };
  var run = $('.run'), hero = $('.hero'), line = $('.line'), hold = $('.hold'), scan = $('.scan'), rail = $('.rail'), suits = all('.suit');
  /* ביחידות של גובה מסך: פתיחת הכותרת, ואז צעד לכל חליפה. מתוך כל צעד, REST הוא עמידה והשאר סריקה */
  var OPEN = .7, STEP = .78, REST = .45;
  var SWATCH = ['black', 'black-vest', 'brown', 'blue', 'grey', 'sky', 'beige'];   /* הסדר בתוך swatches.webp */
  line.classList.add('on');
  line.style.height = (1 + OPEN + STEP * (suits.length - 1) + .55) * 100 + 'svh';
  rail.innerHTML = suits.map(function (s) {
    var k = $('.who', s).href.match(/suit-([a-z-]+)\.html/)[1], n = $('.who', s).getAttribute('aria-label');
    return '<button type="button" aria-label="' + n + '" title="' + n + '"><i style="background-position:' + -26 * SWATCH.indexOf(k) + 'px 0"></i></button>';
  }).join('');
  var buttons = all('button', rail);
  buttons.forEach(function (b, i) { b.onclick = function () { scrollTo({ top: line.offsetTop + innerHeight * (OPEN + STEP * (i + .12)), behavior: 'smooth' }); }; });

  function place() {
    var who = $('.who', suits[0]), k = who.offsetWidth / 420;
    all('.marks li').forEach(function (m) {
      var at = m.dataset.at.split(','), x = who.offsetLeft + at[0] * k;
      m.style.top = who.offsetTop + at[1] * k + 'px';
      m.style.setProperty('--w', Math.max(0, m.className === 'r' ? m.offsetLeft - 12 - x : x - m.offsetLeft - m.offsetWidth - 12) + 'px');
    });
  }
  /* אזור, איפה במסך מתחילים, ואורך התנועה בגבהי מסך */
  var zones = [['.same', .8, .7], ['.how', .6, .6], ['.trust', 1, 1.6], ['.ready-now', 1, 1]].map(function (z) { return [$(z[0]), z[1], z[2]]; });
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  var a = 0, b = -1, busy = false, now = -2, near = false;
  function tick() {
    var h = innerHeight, ta = clamp(-run.getBoundingClientRect().top / h), tb = Math.max(-1, -line.getBoundingClientRect().top / h);
    a += (ta - a) * .14; b += (tb - b) * .16;
    var still = Math.abs(ta - a) < .001 && Math.abs(tb - b) < .001;
    if (still) { a = ta; b = tb; }
    hero.style.setProperty('--q', a.toFixed(4));
    if (!near && b > -1) { near = true; all('img', line).forEach(function (i) { i.loading = 'eager'; }); }
    stage(h);
    zones.forEach(function (z) { var r = z[0].getBoundingClientRect(); if (r.bottom < -h || r.top > 2 * h) return; z[0].style.setProperty('--q', clamp((h * z[1] - r.top) / (h * z[2])).toFixed(4)); });
    if (still) busy = false; else requestAnimationFrame(tick);
  }
  function stage(h) {
    var q = clamp((b - .08) / (OPEN - .2)), pos = (b - OPEN) / STEP, top = 64, cur = 0, y = -1;
    hold.style.setProperty('--q', (q * q * (3 - 2 * q)).toFixed(4));
    line.classList.toggle('lit', q > .82);
    var full = 0;
    suits.forEach(function (s, i) {
      var p = i ? clamp((pos - (i - 1) - REST) / (1 - REST)) : 1;
      if (p > .55) cur = i;
      if (p === 1) full = i;
      if (p > 0 && p < 1) { y = top + (h - top) * p; s.style.clipPath = 'inset(0 0 ' + (h - y).toFixed(1) + 'px 0)'; } else s.style.clipPath = '';
      s._p = p;
    });
    suits.forEach(function (s, i) { s.classList.toggle('show', s._p > 0 && i >= full); });
    scan.style.visibility = y < 0 ? 'hidden' : 'visible'; scan.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
    if (cur !== now) { now = cur; suits.forEach(function (s, i) { s.classList.toggle('cur', i === cur); }); buttons.forEach(function (x, i) { x.setAttribute('aria-pressed', i === cur); }); }
  }
  function go() { if (!busy) { busy = true; requestAnimationFrame(tick); } }
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', function () { place(); go(); });
  place(); go(); if (document.fonts) document.fonts.ready.then(place);
})();
