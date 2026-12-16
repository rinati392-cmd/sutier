/* עמוד מוצר. השורות לשינוי תוכן נמצאות ב-SUITS. הנקודות (x,y) הן פיקסלים בתוך פריים של 420 על 1080 */
(function () {
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var SIZES = [46, 48, 50, 52, 54, 56];   /* לדוגמה */
  var SUITS = {
    black: {
      name: 'חליפה שחורה', lines: ['חליפה', 'שחורה'], rest: 0, back: 47,
      notes: [
        ['r', 305, 262, 'דש מחודד', 'פתוח עד הכפתור העליון'],
        ['l', 172, 310, 'הבד', '[הרכב חסר]'],
        ['l', 250, 412, 'שני כפתורים', 'רק העליון נסגר'],
        ['r', 318, 458, 'כיסי צד', 'עם דש ישר']],
      turn: [[0, 192, 262, 'חזית', 'דש מחודד, שני כפתורים וחולצה לבנה פתוחה.'], [24, 215, 430, 'צד', 'הקו יורד ישר, מהכתף ועד הנעל.'], [47, 243, 440, 'גב', 'תפר אחד במרכז, ושסע בכל צד.']]
    },
    grey: {
      name: 'אפור פסים', lines: ['אפור', 'פסים'], rest: 107, back: 48,
      notes: [
        ['r', 305, 255, 'דש מחודד', 'פתוח עד הכפתור העליון'],
        ['l', 172, 310, 'פסים דקים', 'הרכב הבד: [חסר]'],
        ['l', 250, 412, 'שני כפתורים', 'רק העליון נסגר'],
        ['r', 318, 458, 'כיסי צד', 'עם דש ישר']],
      turn: [[107, 192, 255, 'חזית', 'פסים דקים על אפור, ודש מחודד.'], [66, 250, 400, 'צד', 'הקו יורד ישר, מהכתף ועד הנעל.'], [48, 243, 440, 'גב', 'תפר אחד במרכז, ושסע בכל צד.']]
    },
    /* חליפות בלי סיבוב: תמונה אחת מקדימה, מתוך STILLS */
    'black-vest': {
      name: 'שחורה עם וסט', lines: ['שחורה', 'עם וסט'], rest: 200,
      notes: [['r', 321, 283, 'מטפחת כיס', '[כלולה או לא: חסר]'], ['r', 300, 520, 'שלושה חלקים', 'ז׳קט, וסט ומכנסיים'], ['l', 172, 310, 'הבד', '[הרכב חסר]'], ['l', 252, 407, 'הווסט', 'באותו בד, חמישה כפתורים']]
    },
    'brown': {
      name: 'חום כהה', lines: ['חום', 'כהה'], rest: 201,
      notes: [['l', 176, 238, 'דש מחודד', 'פתוח עד הכפתור העליון'], ['r', 321, 283, 'מטפחת כיס', '[כלולה או לא: חסר]'], ['l', 150, 326, 'הבד', '[הרכב חסר]'], ['l', 257, 416, 'שני כפתורים', 'רק העליון נסגר']]
    },
    'blue': {
      name: 'כחול אפור', lines: ['כחול', 'אפור'], rest: 202,
      notes: [['l', 176, 238, 'דש מחודד', 'פתוח עד הכפתור העליון'], ['r', 321, 283, 'מטפחת כיס', '[כלולה או לא: חסר]'], ['l', 150, 326, 'הבד', '[הרכב חסר]'], ['l', 257, 416, 'שני כפתורים', 'רק העליון נסגר']]
    },
    'sky': {
      name: 'תכלת עם וסט', lines: ['תכלת', 'עם וסט'], rest: 203,
      notes: [['r', 321, 283, 'מטפחת כיס', '[כלולה או לא: חסר]'], ['r', 300, 520, 'שלושה חלקים', 'ז׳קט, וסט ומכנסיים'], ['l', 172, 310, 'הבד', '[הרכב חסר]'], ['l', 252, 407, 'הווסט', 'באותו בד, חמישה כפתורים']]
    },
    'beige': {
      name: 'חליפה בז׳', lines: ['חליפה', 'בז׳'], rest: 204,
      notes: [['l', 176, 238, 'דש מחודד', 'פתוח עד הכפתור העליון'], ['r', 321, 283, 'מטפחת כיס', '[כלולה או לא: חסר]'], ['l', 150, 326, 'הבד', '[הרכב חסר]'], ['l', 257, 416, 'שני כפתורים', 'רק העליון נסגר']]
    }
  };
  var STILLS = { 200: 'black-vest', 201: 'brown', 202: 'blue', 203: 'sky', 204: 'beige' };
  var KEYS = ['black', 'black-vest', 'brown', 'blue', 'grey', 'sky', 'beige'];
  var key = new URLSearchParams(location.search).get('suit');
  if (!SUITS[key]) key = 'black';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = matchMedia('(orientation: portrait), (max-width: 760px)');
  var step = matchMedia('(max-width: 760px)').matches ? 2 : 1;

  /* תפריט */
  var mb = $('.menu-button'), menu = $('#menu');
  function setMenu(o) { menu.classList.toggle('is-open', o); menu.inert = !o; mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'סגירה' : 'תפריט'; }
  mb.onclick = function () { setMenu(!menu.classList.contains('is-open')); };
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); mb.focus(); } });

  /* פריימים: קודם המנוחה, אחר כך השאר ברקע */
  var frames = {};
  function src(n) { return STILLS[n] ? 'suits/' + STILLS[n] + '.webp' : 'turn/' + ('00' + n).slice(-3) + '.webp'; }
  function get(n) {
    if (!frames[n]) { var i = new Image(); i.src = src(n); frames[n] = { img: i, ok: false }; frames[n].p = i.decode().then(function () { frames[n].ok = true; }, function () {}); }
    return frames[n].p;
  }
  function paint(canvas, n) {
    var best = -1;
    for (var k in frames) if (frames[k].ok && (n < 200 ? k < 200 : +k === n) && (best < 0 || Math.abs(k - n) < Math.abs(best - n))) best = +k;
    if (best < 0 || canvas._n === best) return;
    canvas._n = best; var c = canvas.getContext('2d'); c.clearRect(0, 0, canvas.width, canvas.height); c.drawImage(frames[best].img, 0, 0, canvas.width, canvas.height);
  }

  var look = $('.look'), lookC = $('.look canvas'), notes = $('.notes');
  var round = $('.round'), pin = $('.pin'), roundC = $('.round canvas'), cards = $('.cards');
  var head = SUITS[key].rest, spinning = false;

  function fill() {
    var s = SUITS[key];
    document.title = s.name + ' | SUTIER';
    $$('h1 span').forEach(function (el, i) { el.textContent = s.lines[i]; });
    $('.buy-name').textContent = s.name;
    lookC.setAttribute('aria-label', 'דוגמן לובש ' + s.name + ' של SUTIER');
    $$('.suits button').forEach(function (b, i) { b.setAttribute('aria-pressed', KEYS[i] === key); });
    notes.innerHTML = s.notes.map(function (n, i) { return '<li class="' + n[0] + '"><i class="num" aria-hidden="true" style="font-style:normal">' + (i + 1) + '</i><b>' + n[3] + '</b><span>' + n[4] + '</span></li>'; }).join('');
    round.hidden = !s.turn;
    cards.innerHTML = (s.turn || []).map(function (t) { return '<li><b>' + t[3] + '</b><span>' + t[4] + '</span></li>'; }).join('');
    var o = KEYS[(KEYS.indexOf(key) + 1) % KEYS.length];
    $('.other').href = 'suit.html?suit=' + o;
    $('.other b').textContent = SUITS[o].name;
    $('.other img').src = src(SUITS[o].rest);
    place(); active = -1; scroll();
  }

  /* קו דק מכל פרט אל הנקודה שלו על החליפה (המנגנון של Artefakt) */
  function place() {
    var f = $('.look .figure'), W = f.offsetWidth, k = W / 420, x0 = f.offsetLeft, y0 = f.offsetTop;
    $$('li', notes).forEach(function (li, i) {
      var n = SUITS[key].notes[i], x = x0 + n[1] * k, y = y0 + n[2] * k;
      if (small.matches) { li.style.top = ''; li.firstChild.style.setProperty('--x', x + 'px'); li.firstChild.style.setProperty('--y', y + 'px'); return; }
      li.style.top = y + 'px';
      li.style.setProperty('--line', Math.max(0, n[0] === 'r' ? li.offsetLeft - 12 - x : x - (li.offsetLeft + li.offsetWidth) - 12) + 'px');
    });
  }

  /* החלפת חליפה: סיבוב, וההחלפה בגב */
  function wear(next) {
    if (next === key || spinning) return;
    var to = SUITS[next].rest; look.classList.remove('ready');
    history.replaceState(null, '', '?suit=' + next);
    function land() { key = next; head = to; paint(lookC, head); fill(); requestAnimationFrame(function () { look.classList.add('ready'); }); spinning = false; }
    if (calm) { get(to).then(land); return; }
    spinning = true;
    if (!SUITS[next].turn || !SUITS[key].turn) {   /* אותה עמידה בדיוק, אז רק הבד מתחלף */
      var from = frames[Math.round(head)].img, W = lookC.width, H = lookC.height, c = lookC.getContext('2d');
      get(to).then(function () {
        var t0 = performance.now();
        requestAnimationFrame(function mix(now) {
          var q = Math.max(0, Math.min(1, (now - t0) / 420));
          c.globalAlpha = 1; c.clearRect(0, 0, W, H); c.globalAlpha = 1 - q * q; c.drawImage(from, 0, 0, W, H); c.globalAlpha = 1 - (1 - q) * (1 - q); c.drawImage(frames[to].img, 0, 0, W, H); c.globalAlpha = 1;
          if (q < 1) requestAnimationFrame(mix); else { lookC._n = -1; land(); if (SUITS[key].turn) Promise.all(all()).then(scroll); }
        });
      });
      return;
    }
    Promise.all(all()).then(function () {
      var last = performance.now();
      requestAnimationFrame(function tick(now) {
        var d = Math.min(now - last, 60) / 1000 * 46; last = now;
        head = to > head ? Math.min(to, head + d) : Math.max(to, head - d);
        paint(lookC, Math.round(head));
        if (head !== to) requestAnimationFrame(tick); else land();
      });
    });
  }
  $('.suits').innerHTML = KEYS.map(function (k, i) { return '<button type="button" aria-label="' + SUITS[k].name + '" title="' + SUITS[k].name + '" style="background-position:' + (4 - i * 36) + 'px 4px;background-origin:border-box"></button>'; }).join('');
  $$('.suits button').forEach(function (b, i) { b.onclick = function () { wear(KEYS[i]); }; });
  function all() { var a = [get(107)]; for (var i = 0; i < 107; i += step) a.push(get(i)); return a; }

  /* מכל צד: הגלילה מסובבת, וכרטיס אחד בכל פעם */
  var active = -1, queued = false, line = $('.leader line'), dot = $('.leader rect');
  function scroll() {
    queued = false;
    var s = SUITS[key]; if (!s.turn) return;
    var span = round.offsetHeight - pin.offsetHeight;
    var t = calm ? 0 : Math.max(0, Math.min(1, (pin.offsetTop) / Math.max(1, span)));
    var hold = function (a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); };
    /* עצירה בכל צד, סיבוב ביניהן */
    var T = s.turn, n = t < .5 ? T[0][0] + (T[1][0] - T[0][0]) * hold(.14, .42) : T[1][0] + (T[2][0] - T[1][0]) * hold(.58, .86);
    paint(roundC, Math.round(n));
    var i = t < .28 ? 0 : t < .72 ? 1 : 2, still = t < .16 || (t > .38 && t < .62) || t > .82;
    if (i !== active) { active = i; $$('li', cards).forEach(function (c, j) { c.classList.toggle('on', j === i); }); }
    var f = $('.round .figure'), k = f.offsetWidth / 420, x = f.offsetLeft + T[i][1] * k, y = f.offsetTop + T[i][2] * k, c = $$('li', cards)[i];
    var cx = small.matches ? c.offsetLeft : c.offsetLeft + c.offsetWidth, cy = c.offsetTop + (small.matches ? 24 : c.offsetHeight / 2);
    if (small.matches) { cx = c.offsetLeft + c.offsetWidth / 2; cy = c.offsetTop; }
    line.setAttribute('x1', cx); line.setAttribute('y1', cy); line.setAttribute('x2', x); line.setAttribute('y2', y);
    dot.setAttribute('x', x - 4.5); dot.setAttribute('y', y - 4.5);
    $('.leader').style.opacity = still ? 1 : 0;
  }
  $('.leader').style.transition = 'opacity .25s';
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(scroll); } }, { passive: true });
  addEventListener('resize', function () { place(); scroll(); });

  /* מידה וסל. הסל נשמר בדפדפן של הגולש */
  var size = null, sizes = $('.sizes'), said = $('.said'), hide;
  function read() { try { return JSON.parse(localStorage.getItem('sutier-cart')) || []; } catch (e) { return []; } }
  function count() { $('.cart-count').textContent = read().reduce(function (n, i) { return n + i.qty; }, 0); }
  function say(html) { said.innerHTML = html; said.classList.add('on'); clearTimeout(hide); hide = setTimeout(function () { said.classList.remove('on'); }, 6000); }
  $('.sizes-row').innerHTML = SIZES.map(function (n) { return '<button type="button" aria-pressed="false">' + n + '</button>'; }).join('');
  $$('.sizes-row button').forEach(function (b) {
    b.onclick = function () { size = +b.textContent; sizes.classList.remove('ask'); said.classList.remove('on'); $$('.sizes-row button').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); };
  });
  $('.add').onclick = function () {
    if (!size) { sizes.classList.remove('ask'); void sizes.offsetWidth; sizes.classList.add('ask'); say('קודם בוחרים מידה <a href="size-guide.html">איך מודדים?</a>'); return; }
    var cart = read(), same = cart.filter(function (i) { return i.suit === key && i.size === size; })[0];
    if (same) same.qty++; else cart.push({ suit: key, size: size, qty: 1 });
    try { localStorage.setItem('sutier-cart', JSON.stringify(cart)); } catch (e) {}
    count(); say(SUITS[key].name + ', מידה ' + size + ', בסל <a href="cart.html">לסל</a>');
  };
  addEventListener('pageshow', count);

  fill();
  get(head).then(function () {
    paint(lookC, head); if (SUITS[key].turn) paint(roundC, head);
    setTimeout(function () { place(); look.classList.add('ready'); }, calm ? 0 : 1050);
    if (SUITS[key].turn) Promise.all(all()).then(scroll);
  });
  if (document.fonts) document.fonts.ready.then(function () { place(); scroll(); });
})();
