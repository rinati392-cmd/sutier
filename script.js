(function () {
  var root = document.documentElement;

  /* תפריט */
  var button = document.querySelector('.menu-button');
  var menu = document.getElementById('menu');
  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'סגירה' : 'תפריט';
  }
  button.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); button.focus(); }
  });

  /* הסמל בהדר: רק בראש הדף */
  function atTop() { root.classList.toggle('scrolled', scrollY > 30); }
  addEventListener('scroll', atTop, { passive: true }); addEventListener('pageshow', atTop);

  /* כמה פריטים בסל */
  function count() { try { document.querySelector('.cart-count').textContent = (JSON.parse(localStorage.getItem('sutier-cart')) || []).reduce(function (n, i) { return n + i.qty; }, 0); } catch (e) {} }
  addEventListener('pageshow', count);

  /* מסך הפתיחה */
  var LENGTH = 3200, MAX = 9000;   /* אורך הפתיחה, והמתנה מקסימלית לקבצים, באלפיות שנייה */
  var calm = root.classList.contains('calm');
  var WINDOW = matchMedia('(orientation: portrait)').matches ? 0.3 : 0.34;   /* גודל החלון בשיאו */
  var value = document.querySelector('.tape-value');
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shots img'));
  var man = document.querySelector('.man');
  var loaded = false;

  /* סדר החיתוכים: תמונה, זום התחלתי, זום סופי, מוקד */
  var cuts = [
    [0, 1.0, 1.25, '55% 40%'],
    [1, 1.5, 1.2, '55% 62%'],
    [2, 1.0, 1.18, '48% 35%'],
    [3, 1.35, 1.1, '55% 55%'],
    [0, 2.3, 1.9, '54% 42%'],
    [2, 2.1, 1.8, '46% 32%'],
    [1, 1.0, 1.12, '50% 50%'],
    [3, 2.2, 1.8, '66% 58%']
  ];
  var LAST = 0.86;   /* מכאן ועד הסוף: הדוגמן עצמו */

  function whenReady(img) { return img.decode ? img.decode().catch(function () {}) : Promise.resolve(); }
  var font = document.fonts ? Promise.all([document.fonts.load('400 40px "Newsreader"'), document.fonts.load('italic 400 40px "Newsreader"')]).catch(function () {}) : Promise.resolve();
  Promise.all(shots.concat(man).map(whenReady).concat(font)).then(function () { loaded = true; });

  function frame(p) {
    var n = p >= LAST ? -1 : Math.floor(p / LAST * cuts.length);
    var cut = cuts[n];
    shots.forEach(function (img, i) { img.classList.toggle('is-on', !!cut && cut[0] === i); });
    if (!cut || calm) return;
    var local = p / LAST * cuts.length - n;
    var img = shots[cut[0]];
    img.style.transformOrigin = cut[3];
    img.style.transform = 'scale(' + (cut[1] + (cut[2] - cut[1]) * local).toFixed(4) + ')';
  }
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  var start = performance.now(), last = start, p = 0;
  (function tick(now) {
    var step = Math.min(now - last, 50) / (calm ? 1800 : LENGTH);
    last = now;
    var ready = loaded || now - start > MAX;
    p = Math.max(p, Math.min(p + step, ready ? 1 : 0.12));
    /* החלון נולד מנקודה, ודוחף את השורות לצדדים */
    var open = calm ? 1 : ease(Math.max(0, Math.min(1, (p - 0.12) / 0.6)));
    root.style.setProperty('--p', p.toFixed(4));
    root.style.setProperty('--w', (WINDOW * open).toFixed(4));
    value.textContent = Math.round(p * 100);
    frame(p);
    if (p < 1) return requestAnimationFrame(tick);
    setTimeout(finish, 180);
  })(start);

  function finish() {
    root.classList.add('open');
    setTimeout(function () {
      root.className = ''; atTop();
      root.removeAttribute('style');
    }, calm ? 500 : 2600);
  }
})();
