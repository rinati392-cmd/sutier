/* לחיצה על הדוגמן: הוא מסתובב, וכשהגב אלינו החליפה מתחלפת.
   פריים 0 = שחורה מקדימה, 48 = ההחלפה בגב, 107 = אפור פסים מקדימה. לחיצה באמצע הופכת כיוון. */
(function () {
  var LAST = 107, FPS = 27;
  var step = matchMedia('(max-width: 700px)').matches ? 2 : 1;   /* בטלפון טוענים חצי מהפריימים */
  var hero = document.querySelector('.hero');
  var canvas = document.querySelector('.turn'), ctx = canvas.getContext('2d');
  var hit = document.querySelector('.man-hit');
  var cta = document.querySelector('.hero .cta'), NAMES = ['black', 'grey'];
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.suits button'));
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var frames = {}, loading = null, suit = 0, head = 0, running = false, last = 0;

  function near(i) { return i >= LAST ? LAST : Math.min(LAST, Math.round(i / step) * step); }
  function load() {
    if (loading) return loading;
    var list = [LAST];
    for (var i = 0; i < LAST; i += step) list.push(i);
    loading = Promise.all(list.map(function (n) {
      var img = frames[n] = new Image();
      return new Promise(function (ok, no) { img.onload = ok; img.onerror = no; img.src = 'turn/' + ('00' + n).slice(-3) + '.webp'; });   /* onload ולא decode: באייפון decode נכשל כשיש הרבה תמונות */
    }));
    loading.catch(function () { loading = null; });
    return loading;
  }
  function draw() {
    var img = frames[near(head)];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
  }
  function tick(now) {
    var target = suit ? LAST : 0, move = Math.min(now - last, 60) / 1000 * FPS;
    last = now;
    head = target > head ? Math.min(target, head + move) : Math.max(target, head - move);
    draw();
    if (head !== target) return requestAnimationFrame(tick);
    running = false;
  }
  function wear(n) {
    if (n === suit) return;
    suit = n;
    cta.href = 'suit.html?suit=' + NAMES[n];   /* הכפתור מוביל לחליפה שעל הדוגמן */
    buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', i === n); });
    load().then(function () {
      if (calm.matches) { head = suit ? LAST : 0; draw(); hero.classList.add('has-turned'); return; }
      if (running) return;
      draw();
      hero.classList.add('has-turned');
      running = true; last = performance.now();
      requestAnimationFrame(tick);
    }, function () {});
  }
  hit.addEventListener('click', function () { wear(1 - suit); });
  buttons.forEach(function (b, i) { b.addEventListener('click', function () { wear(i); }); });
  addEventListener('load', load);   /* הפריימים נטענים ברקע, אחרי שהפתיחה התחילה */
})();
