/* הדוגמן מסתובב מהגב (47) לפנים (0) לפי הגלילה */
(function () {
  var c = document.querySelector('.turner canvas'), box = c.parentNode, x = c.getContext('2d'), contact = document.querySelector('.hello');
  var BACK = 47, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = matchMedia('(max-width: 900px)');
  var step = narrow.matches ? 2 : 1, frames = {}, head = calm ? 0 : BACK, busy = false;
  function load(n) { var i = frames[n] = new Image(); return new Promise(function (ok, no) { i.onload = ok; i.onerror = no; i.src = 'turn/' + ('00' + n).slice(-3) + '.webp'; }).then(function () { i.ok = true; go(); }, function () {}); }
  function draw() {
    var n = Math.round(head), best = -1;
    for (var k in frames) if (frames[k].ok && (best < 0 || Math.abs(k - n) < Math.abs(best - n))) best = +k;
    if (best < 0 || c._n === best) return;
    c._n = best; x.clearRect(0, 0, 420, 1080); x.drawImage(frames[best], 0, 0);
  }
  function aim() {
    if (calm) return 0;
    var p = narrow.matches ? (innerHeight * .75 - box.getBoundingClientRect().top) / (innerHeight * .6) : scrollY / Math.max(1, contact.offsetTop - innerHeight * .3);
    return BACK * (1 - Math.max(0, Math.min(1, p)));
  }
  function tick() { var t = aim(); head += (t - head) * .16; if (Math.abs(t - head) < .2) head = t; draw(); if (head === t) busy = false; else requestAnimationFrame(tick); }
  function go() { if (!busy) { busy = true; requestAnimationFrame(tick); } }
  load(Math.round(head)).then(function () { if (!calm) for (var n = 0; n < BACK; n += step) load(n); });
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', go);
})();
