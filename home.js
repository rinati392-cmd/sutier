/* תנועה עדינה בגלילה: הלוגו והדוגמן בהירו, והכותרת של הקולקציה */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  history.scrollRestoration = 'manual';
  var run = document.querySelector('.run'), hero = run.querySelector('.hero'), line = document.querySelector('.line'), title = line.querySelector('h2');
  var a = 0, b = 0, busy = false;
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function tick() {
    var h = innerHeight, ta = clamp(-run.getBoundingClientRect().top / h), tb = clamp((h - title.getBoundingClientRect().top) / (h * .75));
    a += (ta - a) * .14; b += (tb - b) * .14;
    var still = Math.abs(ta - a) < .001 && Math.abs(tb - b) < .001;
    if (still) { a = ta; b = tb; }
    hero.style.setProperty('--q', a.toFixed(4)); line.style.setProperty('--q', b.toFixed(4));
    if (still) busy = false; else requestAnimationFrame(tick);
  }
  function go() { if (!busy) { busy = true; requestAnimationFrame(tick); } }
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); go();
})();
