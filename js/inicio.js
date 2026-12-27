/* Se carga en la cabecera, antes de pintar la página. */
(function () {
  /* El panel del equipo no se muestra dentro de un marco de otra página. */
  if (/\/admin(\.html)?\/?$/.test(location.pathname) && window.top !== window.self) {
    document.documentElement.style.display = 'none';
    try { window.top.location = window.self.location.href; } catch (e) { /* el marco no lo permite: queda oculto */ }
    return;
  }
  /* En iPhone y iPad, evita el zoom automático al tocar un campo. El zoom con los dedos sigue funcionando. */
  if (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    var v = document.querySelector('meta[name="viewport"]');
    if (v) v.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1');
  }
  /* Al recargar, la página abre arriba (o en la sección del enlace) y no donde el navegador
     recuerde: el alto cambia mientras cargan las fotos y esa posición guardada caía en otra sección. */
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { /* queda el comportamiento del navegador */ }
  /* Tema e idioma: oscuro por defecto; el idioma sale de ?lang= o de lo guardado. */
  try {
    var t = localStorage.getItem('sos-tema');
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-tema', t);
    if (document.documentElement.hasAttribute('data-traducible')) {
      var q = /[?&]lang=(en|es)\b/.exec(location.search), l = q ? q[1] : localStorage.getItem('sos-idioma');
      if (q) localStorage.setItem('sos-idioma', l);
      if (l === 'en') document.documentElement.lang = 'en';
    }
  } catch (e) { /* sin almacenamiento: queda oscuro y en español */ }

  /* En español no hace falta el diccionario: basta esta versión mínima. El diccionario de
     inglés (js/i18n.js) se descarga solo cuando la página se abre en inglés. */
  if (document.documentElement.hasAttribute('data-traducible')) {
    if (document.documentElement.lang === 'en') {
      window.I18N_PENDIENTE = true;
      var yo = document.currentScript, v = yo && /\?v=\d+/.exec(yo.src || ''), d = document.createElement('script');
      d.src = 'js/i18n.js' + (v ? v[0] : '');
      d.onerror = function () { window.I18N = minimo(); window.I18N_PENDIENTE = false; document.dispatchEvent(new Event('i18n-listo')); };
      document.head.appendChild(d);
    } else {
      window.I18N = minimo();
    }
  }
  function minimo() {
    return { lang: 'es', loc: 'es-EC', t: function (es, vars) {
      var s = es, k; for (k in vars || {}) s = s.split('{' + k + '}').join(vars[k]); return s;
    } };
  }
})();
