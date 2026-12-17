/* תפריט ההמבורגר, בכל העמודים */
(function () {
  var button = document.querySelector('.menu-button'), menu = document.getElementById('menu');
  function set(open) {
    menu.classList.toggle('is-open', open); menu.inert = !open;
    button.setAttribute('aria-expanded', open); button.setAttribute('aria-label', open ? 'סגירת התפריט' : 'תפריט');
  }
  button.addEventListener('click', function () { set(!menu.classList.contains('is-open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) { set(false); button.focus(); } });
  document.addEventListener('pointerdown', function (e) { if (menu.classList.contains('is-open') && !menu.contains(e.target) && !button.contains(e.target)) set(false); });
})();
