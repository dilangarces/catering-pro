(function () {
  var root = document.documentElement;
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // Idioma: el inicial lo decide el script del encabezado de cada página.
  function setLang(l, save) {
    root.className = 'cp-' + l;
    root.lang = l;
    all('[data-attr]').forEach(function (el) { el.setAttribute(el.dataset.attr, el.dataset[l]); });
    all('.cp-lang').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === l)); });
    document.title = document.body.dataset[l === 'en' ? 'titleEn' : 'titleEs'];
    if (save) { try { localStorage.setItem('cateringpro-idioma', l); } catch (e) {} }
  }
  setLang(root.className === 'cp-en' ? 'en' : 'es', false);
  all('.cp-lang').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang, true); }); });

  // Menú del celular
  var menu = document.getElementById('menu'), toggle = document.getElementById('abrir-menu');
  toggle.addEventListener('click', function () {
    menu.hidden = !menu.hidden;
    toggle.setAttribute('aria-expanded', String(!menu.hidden));
  });

  // Botones de una sola opción: categorías de Gastronomía y tipo de evento
  function choose(sel, then) {
    var bs = all(sel);
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        bs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        if (then) then(b.dataset.value);
      });
    });
  }
  choose('.cp-cat', function (v) { all('[data-cat]').forEach(function (f) { f.hidden = v !== 'Todo' && f.dataset.cat !== v; }); });
  choose('.cp-tipo');

  // Versión de revisión: el formulario no envía nada.
  var form = document.querySelector('form');
  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); document.getElementById('aviso').hidden = false; });
})();
