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
  function get(n) {
    if (frames[n]) return frames[n].p;
    var img = new Image(), f = frames[n] = { img: img, ok: false, over: false };
    f.p = new Promise(function (ok, no) { img.onload = ok; img.onerror = no; img.src = 'turn/' + ('00' + n).slice(-3) + '.webp'; })   /* onload ולא decode: באייפון decode נכשל כשיש הרבה תמונות */
      .then(function () { f.ok = f.over = true; }, function (e) { f.over = true; throw e; });
    return f.p;
  }
  /* 3MB של פריימים: נטענים רק כשמישהו מתקרב לדוגמן או לבדים, לפי סדר הסיבוב */
  function load() {
    if (loading) return;
    loading = true;
    for (var i = 0; i < LAST; i += step) get(i).catch(function () {});
    get(LAST).catch(function () {});
  }
  function draw() {
    var f = frames[near(head)];
    if (!f || !f.ok) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(f.img, 0, 0);
  }
  function tick(now) {
    var target = suit ? LAST : 0, move = Math.min(now - last, 60) / 1000 * FPS;
    last = now;
    var next = target > head ? Math.min(target, head + move) : Math.max(target, head - move), f = frames[near(next)];
    if (!f || f.over) { head = next; draw(); }   /* הפריים הבא עוד בדרך? מחכים לו */
    if (head !== target) return requestAnimationFrame(tick);
    running = false;
  }
  function wear(n) {
    if (n === suit) return;
    suit = n;
    cta.href = 'suit-' + NAMES[n] + '.html';   /* הכפתור מוביל לחליפה שעל הדוגמן */
    buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', i === n); });
    if (calm.matches) { get(n ? LAST : 0).then(function () { if (suit !== n) return; head = n ? LAST : 0; draw(); hero.classList.add('has-turned'); }, function () { delete frames[n ? LAST : 0]; }); return; }
    load();
    get(0).then(function () {
      if (running) return;
      draw();
      hero.classList.add('has-turned');
      running = true; last = performance.now();
      requestAnimationFrame(tick);
    }, function () { frames = {}; loading = null; });   /* אין רשת: הדוגמן נשאר, ולחיצה נוספת מנסה שוב */
  }
  hit.addEventListener('click', function () { wear(1 - suit); });
  buttons.forEach(function (b, i) { b.addEventListener('click', function () { wear(i); }); });
  if (!calm.matches) [hit].concat(buttons).forEach(function (b) { ['pointerenter', 'pointerdown', 'focus'].forEach(function (e) { b.addEventListener(e, load); }); });
})();
