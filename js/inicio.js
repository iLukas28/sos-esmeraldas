/* Se carga en la cabecera, antes de pintar la página. */
(function () {
  /* El panel del equipo no se muestra dentro de un marco de otra página. */
  if (/admin\.html$/.test(location.pathname) && window.top !== window.self) {
    document.documentElement.style.display = 'none';
    try { window.top.location = window.self.location.href; } catch (e) { /* el marco no lo permite: queda oculto */ }
    return;
  }
  /* En iPhone y iPad, evita el zoom automático al tocar un campo. El zoom con los dedos sigue funcionando. */
  if (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    var v = document.querySelector('meta[name="viewport"]');
    if (v) v.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1');
  }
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
})();
