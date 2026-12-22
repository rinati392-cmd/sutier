/* סל ותשלום בעמוד אחד. הסל נשמר בדפדפן (sutier-cart); הפרטים האישיים לא נשמרים ולא נשלחים */
(function () {
  var $ = function (s, e) { return (e || document).querySelector(s); };
  var SIZES = [46, 48, 50, 52, 54, 56], MAX = 9;   /* מידות לדוגמה, כמו בעמוד המוצר */
  var SUITS = {
    beige: ['חליפה בז׳', '#e8e1d5'], sky: ['תכלת עם וסט', '#dae3eb'], grey: ['אפור פסים', '#e0e1e3'], blue: ['כחול אפור', '#d2d9e2'],
    brown: ['חום כהה', '#ddd5ce'], 'black-vest': ['שחורה עם וסט', '#f0e2e5'], black: ['חליפה שחורה', '#ededed']
  };
  var goods = $('.goods'), list = $('.goods ul'), undo = $('.undo'), form = $('.pay'), done = $('.done'), cart = read(), last = null;

  function read() {
    try { return (JSON.parse(localStorage.getItem('sutier-cart')) || []).filter(function (i) { return SUITS.hasOwnProperty(i.suit) && SIZES.indexOf(i.size) > -1 && i.qty > 0; }); } catch (e) { return []; }
  }
  function save() { try { localStorage.setItem('sutier-cart', JSON.stringify(cart)); } catch (e) {} draw(); }
  function step(act, label, value, less, more) {
    return '<div class="step" role="group" aria-label="' + label + '"><span>' + label + '</span><button type="button" data-act="' + act + '-" aria-label="' + label + ': פחות"' + (less ? '' : ' disabled') + '>−</button><output>' + value + '</output><button type="button" data-act="' + act + '+" aria-label="' + label + ': יותר"' + (more ? '' : ' disabled') + '>+</button></div>';
  }
  function draw() {
    $('.cart-count').textContent = cart.reduce(function (n, i) { return n + i.qty; }, 0);
    $('.bare').hidden = !!(cart.length || last); goods.hidden = !(cart.length || last); form.hidden = !cart.length;
    list.innerHTML = cart.map(function (i, n) {
      var s = SUITS[i.suit], at = SIZES.indexOf(i.size), url = 'suit-' + i.suit + '.html';
      return '<li data-n="' + n + '"><a class="shot" href="' + url + '" tabindex="-1" aria-hidden="true" style="background:' + s[1] + '"><img src="suits/' + i.suit + '.webp?v=2" width="630" height="1620" alt=""></a>' +
        '<div><h2><a href="' + url + '">' + s[0] + '</a></h2>' + step('size', 'מידה', i.size, at > 0, at < SIZES.length - 1) + step('qty', 'כמות', i.qty, i.qty > 1, i.qty < MAX) +
        '<button class="drop" type="button" data-act="drop" aria-label="הסרת ' + s[0] + '">הסרה</button></div></li>';
    }).join('');
  }
  list.onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var n = +b.closest('li').dataset.n, i = cart[n], act = b.dataset.act;
    undo.innerHTML = ''; last = null;
    if (act === 'drop') {
      last = { item: i, n: n }; cart.splice(n, 1);
      undo.innerHTML = SUITS[i.suit][0] + ' הוסרה. <button type="button">ביטול</button>';
      $('button', undo).onclick = function () { cart.splice(last.n, 0, last.item); last = null; undo.innerHTML = ''; save(); };
      save(); $('button', undo).focus(); return;
    }
    if (act.slice(0, 3) === 'qty') i.qty += act === 'qty+' ? 1 : -1;
    else {
      i.size = SIZES[SIZES.indexOf(i.size) + (act === 'size+' ? 1 : -1)];
      var twin = cart.filter(function (o) { return o !== i && o.suit === i.suit && o.size === i.size; })[0];   /* אותה חליפה באותה מידה: שורה אחת */
      if (twin) { i.qty = Math.min(MAX, i.qty + twin.qty); cart.splice(cart.indexOf(twin), 1); }
    }
    save();
    var again = $('li[data-n="' + cart.indexOf(i) + '"] [data-act="' + act + '"]'); if (again.disabled) again = $('[data-act="' + act.slice(0, -1) + (act.slice(-1) === '+' ? '-' : '+') + '"]', again.parentNode);
    again.focus();
  };

  /* בדיקת הפרטים, רק אחרי שלוחצים */
  var RULES = {
    name: [/\S+\s+\S+/, 'שם פרטי ושם משפחה'], tel: [/^(?:\+?972|0)\d{8,9}$/, 'מספר טלפון ישראלי, למשל 050-0000000'], email: [/^\S+@\S+\.\S+$/, 'כתובת מייל מלאה'],
    street: [/\S+.*\d/, 'רחוב ומספר בית'], city: [/\S{2,}/, 'שם העיר']
  };
  function check(k) {
    var f = form.elements[k], v = f.value.trim(); if (k === 'tel') v = v.replace(/[\s()-]/g, '');
    var ok = RULES[k][0].test(v), e = $('#' + k + '-e');
    f.setAttribute('aria-invalid', !ok); e.textContent = ok ? '' : 'צריך ' + RULES[k][1]; if (ok) f.removeAttribute('aria-describedby'); else f.setAttribute('aria-describedby', k + '-e');
    return ok;
  }
  form.addEventListener('input', function (e) { done.textContent = ''; if (e.target.getAttribute('aria-invalid') === 'true') check(e.target.name); });
  form.onsubmit = function (e) {
    e.preventDefault();
    var bad = Object.keys(RULES).filter(function (k) { return !check(k); });
    if (bad.length) { done.textContent = ''; form.elements[bad[0]].focus(); return; }
    /* כאן מתחברת חברת הסליקה: פותחים את חלון התשלום שלה. לא אוספים פרטי כרטיס באתר */
    done.textContent = 'הפרטים מלאים. באתר האמיתי ייפתח כאן חלון התשלום. זו הדגמה, אז לא חויבת ולא נשלחה הזמנה.';
  };
  addEventListener('pageshow', function (e) { if (e.persisted) { cart = read(); draw(); } });
  draw();
})();
