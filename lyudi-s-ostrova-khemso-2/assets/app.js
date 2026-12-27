// Общие скрипты сайта: подсветка меню, прогресс чтения, настройки текста.
(function () {
  var path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach(function (a) {
    if (a.getAttribute('href') === path) a.classList.add('active');
  });

  var root = document.documentElement;
  var saved = JSON.parse(localStorage.getItem('hemso-reader') || '{}');

  function applySettings(s) {
    if (s.size) root.style.setProperty('--reading-size', s.size + 'px');
    if (s.font) document.querySelectorAll('.reader').forEach(function (r) {
      r.style.fontFamily = s.font;
    });
    document.body.classList.toggle('dark', !!s.dark);
    var sel = document.getElementById('font-select');
    if (sel && s.font) sel.value = s.font;
  }
  function save(patch) {
    saved = Object.assign(saved, patch);
    localStorage.setItem('hemso-reader', JSON.stringify(saved));
    applySettings(saved);
  }
  applySettings(saved);

  var inc = document.getElementById('font-plus');
  var dec = document.getElementById('font-minus');
  var dark = document.getElementById('theme-toggle');
  var sel = document.getElementById('font-select');
  function currentSize() {
    var v = parseFloat(getComputedStyle(root).getPropertyValue('--reading-size'));
    return isNaN(v) ? 19 : v;
  }
  if (inc) inc.addEventListener('click', function () { save({ size: Math.min(28, currentSize() + 1) }); });
  if (dec) dec.addEventListener('click', function () { save({ size: Math.max(14, currentSize() - 1) }); });
  if (dark) dark.addEventListener('click', function () { save({ dark: !document.body.classList.contains('dark') }); });
  if (sel) sel.addEventListener('change', function () { save({ font: sel.value }); });

  var bar = document.querySelector('.progress');
  if (bar) {
    window.addEventListener('scroll', function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%';
    }, { passive: true });
  }
})();
