/* SOS Esmeraldas: pinta la página pública.
   Con Supabase configurado lee y guarda ahí; sin él, usa los JSON de /data. */
function iniciarSitio() {
  'use strict';

  var C = window.CAMPANA || {};
  var T = window.I18N.t, LOC = window.I18N.loc, EN = window.I18N.lang === 'en';
  var $ = function (id) { return document.getElementById(id); };
  var DEMO = /[?&]demo=1\b/.test(location.search) || location.hash === '#demo';
  var BASE = DEMO ? 'data/ejemplo/' : 'data/';

  /* ── Formato ── */
  function usd(n) {
    var v = Number(n) || 0;
    var dec = Math.round(v * 100) % 100 === 0 ? 0 : 2;
    return '$' + v.toLocaleString(LOC, { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' });
  }
  function fecha(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    if (!m) return '';
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.toLocaleDateString(LOC, { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function suma(lista) {
    return lista.reduce(function (t, x) { return t + (Number(x.monto) || 0); }, 0);
  }
  function porFechaDesc(a, b) { return String(b.fecha).localeCompare(String(a.fecha)); }

  /* ── Configuración: cuenta, acopio, avisos ── */
  function pintarConfig() {
    /* Remesas desde el exterior: solo se aceptan enlaces de los dominios de Banco Pichincha. */
    var ext = C.exterior || {}, hayExt = false;
    [['eeuu', /^https:\/\/envios\.pichincha\.com\/[\w\/-]+$/], ['espana', /^https:\/\/www\.pichinchaenvios\.es\/[\w\/-]+$/]].forEach(function (p) {
      if (p[1].test(ext[p[0]] || '')) { $('ext-' + p[0] + '-enlace').href = ext[p[0]]; $('ext-' + p[0]).hidden = false; hayExt = true; }
    });
    $('exterior').hidden = !hayExt;
    var c = C.cuenta || {};
    var set = function (id, v) { if (v && $(id)) $(id).textContent = v; };
    set('c-banco', c.banco); set('c-tipo', c.tipo); set('c-numero', c.numero);
    set('c-titular', c.titular); set('c-id', c.identificacion); set('c-correo', c.correo);
    $('c-correo-fila').hidden = !c.correo;

    var a = C.acopio || {};
    set('acopio-dir', a.direccion);
    if (a.detalle) $('acopio-detalle').textContent = a.detalle; else $('acopio-detalle').hidden = true;
    $('acopio-copiar').setAttribute('data-copia-texto', [a.direccion, a.detalle, a.ciudad].filter(Boolean).join(', '));
    if (a.ciudad) { $('acopio-ciudad').textContent = a.ciudad; $('acopio-ciudad').hidden = false; }
    set('acopio-horario', a.horario);
    if (a.contacto) { $('acopio-contacto').textContent = a.contacto; $('acopio-contacto-fila').hidden = false; }
    $('acopio-chip').hidden = a.esEjemplo === false;
    if (typeof a.lat === 'number' && typeof a.lng === 'number') {
      var visor = document.createElement('iframe');
      visor.src = 'https://www.google.com/maps?q=' + a.lat + ',' + a.lng + '&z=16&hl=es&output=embed';
      visor.title = 'Mapa del punto de acopio';
      visor.loading = 'lazy';
      visor.referrerPolicy = 'no-referrer-when-downgrade';
      visor.setAttribute('allowfullscreen', '');
      $('acopio-visor').appendChild(visor);
      $('acopio-visor').hidden = false;
    }
    var mapa = $('acopio-mapa');
    if (/^https:\/\//.test(a.mapa || '')) mapa.href = a.mapa; else mapa.hidden = true;

    var cuentaReal = C.cuentaEsEjemplo === false;
    $('cuenta-chip').hidden = cuentaReal;
    var aviso = $('aviso-preparacion');
    aviso.hidden = false;
    if (cuentaReal && a.esEjemplo === false) {
      aviso.hidden = true;
    } else if (!cuentaReal && a.esEjemplo !== false) {
      aviso.innerHTML = '<strong>Sitio en preparación.</strong> La cuenta bancaria y la dirección de acopio son de ejemplo. Todavía no transfieras ni envíes nada.';
    } else if (cuentaReal) {
      aviso.innerHTML = '<strong>Sitio en preparación.</strong> La dirección de acopio es de ejemplo. Todavía no envíes víveres.';
    } else if (a.esEjemplo === false) {
      aviso.innerHTML = '<strong>Sitio en preparación.</strong> La cuenta bancaria que aparece es de ejemplo. Todavía no transfieras.';
    }
    if (DEMO) $('aviso-demo').hidden = false;

    var o = C.organizador || {};
    if (o.nombre) {
      $('quien-txt').textContent = (o.ciudad ? T('Organiza {n}, desde {c}.', { n: o.nombre, c: o.ciudad }) : T('Organiza {n}.', { n: o.nombre })) +
        (o.correo ? T(' Escríbenos a {e}.', { e: o.correo }) : '');
      $('quien').hidden = false;
    } else if (o.lema) {
      $('quien-txt').textContent = T(o.lema);
      $('camp-org-txt').textContent = T(o.lema); $('camp-org').hidden = false;
      $('quien-iconos').hidden = false;
      $('quien').hidden = false;
    }
    if (o.telefono) {
      var tel = 'tel:+' + String(o.telefono).replace(/\D/g, '');
      $('quien-tel').textContent = o.telefono; $('quien-tel').href = tel; $('quien-contacto').hidden = false;
      $('pie-tel').textContent = o.telefono; $('pie-tel').href = tel; $('pie-contacto').hidden = false;
      if (o.whatsapp) { $('quien-wa').href = 'https://wa.me/' + String(o.whatsapp).replace(/\D/g, ''); $('quien-wa-caja').hidden = false; }
      $('quien').hidden = false;
    }
    /* Redes: solo se enlazan si de verdad apuntan a x.com o instagram.com. */
    var hayX = /^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]{1,15}$/.test(o.x || '');
    var hayIG = /^https:\/\/www\.instagram\.com\/[A-Za-z0-9_.]{1,30}$/.test(o.instagram || '');
    function usuario(url) { return '@' + url.split('/').pop(); }
    if (hayX) { $('red-x').href = o.x; $('red-x-usuario').textContent = usuario(o.x); $('red-x').hidden = false; }
    if (hayIG) { $('red-ig').href = o.instagram; $('red-ig-usuario').textContent = usuario(o.instagram); $('red-ig').hidden = false; }
    $('redes').hidden = !(hayX || hayIG);
    if (C.cifrasAl) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(C.cifrasAl);
      if (m) {
        $('cifras-al').dateTime = C.cifrasAl;
        $('cifras-al').textContent = new Date(+m[1], +m[2] - 1, +m[3])
          .toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' });
      }
    }
  }

  /* ── Datos ── */
  function leer(archivo) {
    return fetch(BASE + archivo, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { return Array.isArray(j) ? j : []; })
      .catch(function () { return null; });
  }

  var verTodas = false;
  function pintarDonantes(don) {
    var ok = don.filter(function (d) { return d.verificada === true; }).sort(porFechaDesc);
    var pendientes = don.length - ok.length;
    var ul = $('lista-donantes');
    ul.textContent = '';
    var LIMITE = 8;
    (verTodas ? ok : ok.slice(0, LIMITE)).forEach(function (d) {
      var li = el('li');
      li.appendChild(el('span', 'don__nombre', T(d.nombre || 'Anónimo')));
      li.appendChild(el('span', 'don__monto', usd(d.monto)));
      var meta = fecha(d.fecha) + (d.mensaje ? ', “' + d.mensaje + '”' : '');
      li.appendChild(el('span', 'don__meta', meta));
      ul.appendChild(li);
    });
    $('don-vacio').hidden = ok.length > 0;
    $('don-mas').hidden = verTodas || ok.length <= LIMITE;
    $('don-mas').textContent = T('Ver las {n} donaciones', { n: ok.length });
    if (ok.length) {
      $('don-resumen').textContent = T(ok.length === 1 ? '{n} donación verificada por {t}.' : '{n} donaciones verificadas por {t}.', { n: ok.length, t: usd(suma(ok)) }) +
        (pendientes ? T(pendientes === 1 ? ' Hay {n} registro en verificación.' : ' Hay {n} registros en verificación.', { n: pendientes }) : '');
    }
    return ok;
  }

  function enlaceFactura(g) {
    var f = String(g.factura || '');
    if (/^(facturas\/|https:\/\/)/.test(f)) {
      var a = el('a', null, 'Ver factura');
      a.href = f; a.target = '_blank'; a.rel = 'noopener';
      return a;
    }
    return el('span', 'sin-factura', DEMO ? 'Factura de ejemplo' : 'Factura pendiente');
  }

  function pintarGastos(gas) {
    var filas = gas.slice().sort(porFechaDesc);
    var tb = $('cuerpo-gastos');
    tb.textContent = '';
    filas.forEach(function (g) {
      var tr = el('tr');
      tr.appendChild(el('td', null, fecha(g.fecha)));
      var td = el('td');
      td.appendChild(el('strong', null, g.concepto || ''));
      var det = [g.proveedor, g.entregadoEn ? T('Entregado en {l}', { l: g.entregadoEn }) : ''].filter(Boolean).join('. ');
      if (det) td.appendChild(el('small', null, det));
      tr.appendChild(td);
      tr.appendChild(el('td', 'num', usd(g.monto)));
      var tf = el('td'); tf.appendChild(enlaceFactura(g)); tr.appendChild(tf);
      tb.appendChild(tr);
    });
    $('tabla-gastos').hidden = filas.length === 0;
    $('gas-vacio').hidden = filas.length > 0;

    var porCat = {};
    filas.forEach(function (g) { var k = g.categoria || 'Otros'; porCat[k] = (porCat[k] || 0) + (Number(g.monto) || 0); });
    var cats = Object.keys(porCat).sort(function (a, b) { return porCat[b] - porCat[a]; });
    var caja = $('categorias');
    caja.textContent = '';
    var max = cats.length ? porCat[cats[0]] : 0;
    cats.forEach(function (k) {
      var fila = el('div', 'cat');
      fila.appendChild(el('span', null, T(k)));
      var barra = el('span', 'cat__barra'); var i = el('i');
      i.style.width = (max ? Math.max(4, porCat[k] / max * 100) : 0) + '%';
      barra.appendChild(i); fila.appendChild(barra);
      fila.appendChild(el('span', 'cat__monto', usd(porCat[k])));
      caja.appendChild(fila);
    });
    caja.hidden = cats.length === 0;
  }

  function pintarTotales(ok, gas) {
    var rec = suma(ok), gasto = suma(gas), saldo = rec - gasto, meta = Number(C.metaUSD) || 0;
    subir($('m-recaudado'), rec);
    $('m-donaciones').textContent = ok.length;
    $('m-gastado').textContent = usd(gasto);
    $('m-saldo').textContent = usd(saldo);
    $('t-recaudado').textContent = usd(rec);
    $('t-gastado').textContent = usd(gasto);
    $('t-saldo').textContent = usd(saldo);
    if (meta > 0) {
      var pct = Math.min(100, rec / meta * 100), falta = Math.max(0, meta - rec);
      $('m-meta-txt').textContent = T('de {m}', { m: usd(meta) });
      $('m-falta').textContent = falta > 0 ? T('Faltan {x} para la meta', { x: usd(falta) }) : T('Meta alcanzada');
      /* Con algo recaudado, la barra muestra al menos un tramo. */
      $('m-barra').style.width = (rec > 0 ? Math.max(2, pct) : 0) + '%';
      $('m-barra-caja').setAttribute('aria-valuenow', Math.round(pct));
    } else {
      $('m-meta-txt').textContent = '';
      $('m-falta').hidden = true;
      $('m-barra-caja').hidden = true;
    }
    if (ok.length) {
      var ult = ok[0];
      $('m-pie').textContent = T('Última donación: {m} el {f}.', { m: usd(ult.monto), f: fecha(ult.fecha) });
    }
  }

  /* Entregas publicadas por el equipo: fotos, fecha, lugar y relato. */
  function pintarEntregas(lista) {
    var validas = (lista || []).filter(function (e) { return e && Array.isArray(e.fotos) && e.fotos.length; });
    var caja = $('lista-entregas');
    caja.textContent = '';
    validas.forEach(function (e) {
      var art = el('article', 'entrega'), marco = el('div', 'entrega__marco'), tira = el('div', 'entrega__fotos');
      var fotos = e.fotos.filter(function (n) { return /^[A-Za-z0-9._-]+$/.test(String(n)); }).slice(0, 4);
      var grandes = fotos.map(function (n) { return { url: SB.urlPublica('entregas', n), texto: [e.lugar, e.descripcion].filter(Boolean).join('. ') }; });
      fotos.forEach(function (n, i) {
        var url = SB.urlPublica('entregas', n), a = el('a'), img = el('img');
        a.href = url; a.target = '_blank'; a.rel = 'noopener';
        a.addEventListener('click', function (ev) { ev.preventDefault(); abrirVisor(grandes, i); });
        img.src = url; img.alt = T('Foto {i} de la entrega en {l}', { i: i + 1, l: e.lugar || '' }); img.loading = 'lazy'; img.decoding = 'async';
        img.width = 800; img.height = 600;
        a.appendChild(img); tira.appendChild(a);
      });
      marco.appendChild(tira);
      if (fotos.length > 1) marco.appendChild(el('span', 'entrega__cuantas', T('{n} fotos, desliza', { n: fotos.length })));
      art.appendChild(marco);
      var txt = el('div', 'entrega__txt');
      txt.appendChild(el('p', 'entrega__meta', fecha(e.fecha)));
      var lugar = el('p', 'entrega__lugar', e.lugar || ''); lugar.setAttribute('data-sin-traducir', '');
      var desc = el('p', 'entrega__desc', e.descripcion || ''); desc.setAttribute('data-sin-traducir', '');
      txt.appendChild(lugar); txt.appendChild(desc);
      art.appendChild(txt);
      caja.appendChild(art);
    });
    $('entregas').hidden = validas.length === 0;
  }

  function pintarFotos(fotos) {
    var validas = (fotos || []).filter(function (f) { return /^(fotos\/|https:\/\/)/.test(String(f.archivo || '')); });
    if (!validas.length) return;
    var g = $('galeria');
    var grandes = validas.map(function (f) {
      return { url: f.archivo, texto: [T(f.descripcion || ''), f.credito ? T('Foto: {c}', { c: f.credito }) : ''].filter(Boolean).join(' ') };
    });
    validas.forEach(function (f, i) {
      var fig = el('figure');
      fig.tabIndex = 0; fig.setAttribute('role', 'button');
      fig.setAttribute('aria-label', T('Ampliar foto: {d}', { d: T(f.descripcion || '') }));
      fig.addEventListener('click', function () { abrirVisor(grandes, i); });
      fig.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirVisor(grandes, i); } });
      var img = el('img');
      var desc = T(f.descripcion || '');
      img.src = f.archivo; img.alt = desc; img.loading = 'lazy'; img.decoding = 'async';
      /* Si hay versión liviana (WebP) se usa esa; la original queda de respaldo. */
      if (/^fotos\/[\w.-]+\.webp$/.test(String(f.ligera || ''))) {
        var pic = el('picture'), src = el('source');
        src.type = 'image/webp'; src.srcset = f.ligera;
        pic.appendChild(src); pic.appendChild(img); fig.appendChild(pic);
      } else {
        fig.appendChild(img);
      }
      var pie = [desc, f.credito ? T('Foto: {c}', { c: f.credito }) : ''].filter(Boolean).join(' ');
      if (pie) fig.appendChild(el('figcaption', null, pie));
      img.width = 1600; img.height = 1200;
      g.appendChild(fig);
    });
    g.hidden = false;
  }

  /* Publicaciones oficiales incrustadas. El script de X se carga solo cuando
     la sección está por entrar en pantalla; si no carga, queda la tarjeta con el enlace. */
  function pintarPublicaciones() {
    var lista = (C.publicaciones || []).filter(function (p) { return /^https:\/\/(x|twitter)\.com\/\w+\/status\/\d+$/.test(p.url || ''); });
    var caja = $('embeds');
    if (!lista.length || !caja) return;
    var oscuro = document.documentElement.getAttribute('data-tema') !== 'light';
    lista.forEach(function (p) {
      var bq = el('blockquote', 'twitter-tweet');
      bq.setAttribute('data-lang', EN ? 'en' : 'es'); bq.setAttribute('data-dnt', 'true');
      if (oscuro) bq.setAttribute('data-theme', 'dark');
      bq.appendChild(el('p', null, T(p.texto || '')));
      var a = el('a', null, T('Ver la publicación de {c} en X', { c: T(p.cuenta || '') }));
      a.href = p.url.replace('https://x.com/', 'https://twitter.com/'); a.rel = 'noopener';
      bq.appendChild(a);
      caja.appendChild(bq);
    });
    var cargar = function () {
      var s = document.createElement('script');
      s.src = 'https://platform.twitter.com/widgets.js'; s.async = true;
      document.body.appendChild(s);
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (e) {
        if (e.some(function (x) { return x.isIntersecting; })) { io.disconnect(); cargar(); }
      }, { rootMargin: '600px' });
      io.observe(caja);
    } else { cargar(); }
  }

  function armar(resumen, donantes, gastos, entregas) {
    var don = (donantes || []).map(function (d) {
      return { nombre: d.publicar_como, monto: d.monto, fecha: d.fecha, mensaje: d.mensaje, verificada: true };
    });
    var pend = (resumen && Number(resumen.pendientes)) || 0;
    for (var i = 0; i < pend; i++) don.push({ verificada: false });
    var gas = (gastos || []).map(function (g) {
      return { fecha: g.fecha, concepto: g.concepto, categoria: g.categoria, proveedor: g.proveedor, monto: g.monto,
        entregadoEn: g.entregado_en, factura: g.factura_path ? SB.urlPublica('facturas', g.factura_path) : '' };
    });
    return [don, gas, null, entregas || []];
  }
  /* Una sola consulta trae todo; si esa función no existe todavía, se usan las tres de antes. */
  function desdeBase() {
    return SB.rpc('portada_publica').then(function (p) {
      if (!p || !p.resumen) throw new Error('sin datos');
      return armar(p.resumen, p.donantes, p.gastos, p.entregas);
    }).catch(function () {
      return Promise.all([SB.rpc('resumen_publico'), SB.rpc('donantes_publicos'), SB.listar('gastos', 'select=*&order=fecha.desc'),
        SB.listar('entregas', 'select=*&order=fecha.desc').catch(function () { return []; })])
        .then(function (r) { return armar(Array.isArray(r[0]) ? r[0][0] : r[0], r[1], r[2], r[3]); });
    }).catch(function () { return [null, null, null, []]; });
  }

  /* Las últimas cifras vistas se guardan en el teléfono: la próxima visita las muestra al
     instante mientras llegan las nuevas. Son los mismos datos públicos de la página. */
  var GUARDADO = 'sos-cifras';
  function pintarCifras(don, gas, ent) {
    pintarEntregas(ent);
    var ok = pintarDonantes(don);
    pintarGastos(gas);
    pintarTotales(ok, gas);
    $('don-mas').onclick = function () { verTodas = true; pintarDonantes(don); };
  }

  function cargar() {
    var conBase = SB.activo && !DEMO, raiz = document.documentElement, habiaGuardado = false;
    if (conBase) {
      try {
        var g = JSON.parse(localStorage.getItem(GUARDADO) || 'null');
        if (g && Array.isArray(g.don) && Array.isArray(g.gas)) { yaConto = true; pintarCifras(g.don, g.gas, g.ent); habiaGuardado = true; }
      } catch (e) { /* sin almacenamiento o dato dañado: se espera a la red */ }
      /* Sin cifras guardadas, se muestra un brillo de carga en vez de "$0". */
      if (!habiaGuardado) raiz.classList.add('cargando');
    }
    var fuente = conBase
      ? Promise.all([desdeBase(), leer('fotos.json')]).then(function (r) { r[0][2] = r[1]; return r[0]; })
      : Promise.all([leer('donaciones.json'), leer('gastos.json'), DEMO ? Promise.resolve([]) : leer('fotos.json')]);
    fuente.then(function (r) {
      var don = r[0], gas = r[1];
      raiz.classList.remove('cargando');
      if (don === null || gas === null) {
        $('m-pie').textContent = T('No pudimos cargar las cifras. Recarga la página en un momento.');
        if (!habiaGuardado) {
          /* Sin datos no se afirma "$0": se deja una raya. */
          document.querySelectorAll('.cifra-viva').forEach(function (n) { n.textContent = '—'; });
          $('m-falta').hidden = true;
        }
      } else if (conBase) {
        try { localStorage.setItem(GUARDADO, JSON.stringify({ don: don, gas: gas, ent: r[3] || [] })); } catch (e) { /* sin almacenamiento */ }
      }
      if (don !== null && gas !== null) pintarCifras(don, gas, conBase ? r[3] : []);
      pintarFotos(r[2]);
    });
  }

  /* ── Copiar ── */
  function copiar(texto, boton, etiqueta) {
    var listo = function () {
      var antes = etiqueta || boton.textContent;
      boton.textContent = 'Copiado'; boton.classList.add('ok');
      setTimeout(function () { boton.textContent = antes; boton.classList.remove('ok'); }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(listo).catch(function () { respaldo(texto); listo(); });
    } else { respaldo(texto); listo(); }
  }
  function respaldo(texto) {
    var t = document.createElement('textarea');
    t.value = texto; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch (e) { /* sin portapapeles */ }
    document.body.removeChild(t);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copia]');
    if (b) copiar(b.getAttribute('data-copia-texto') || $(b.getAttribute('data-copia')).textContent.trim(), b);
  });

  /* ── Registro de donación ── */
  var form = $('form-registro');
  var hoy = new Date();
  var hoyISO = hoy.getFullYear() + '-' + String(hoy.getMonth() + 1).padStart(2, '0') + '-' + String(hoy.getDate()).padStart(2, '0');
  $('f-fecha').max = hoyISO;
  $('f-fecha').value = hoyISO;

  function marcar(campo, msg) {
    var input = $('f-' + campo), err = $('e-' + campo);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    err.textContent = msg || ''; err.hidden = !msg;
    return !msg;
  }

  function validar() {
    var v = {
      nombre: $('f-nombre').value.trim(),
      anonimo: $('f-anonimo').checked,
      monto: parseFloat($('f-monto').value),
      fecha: $('f-fecha').value,
      comprobante: $('f-comprobante').value.trim(),
      contacto: $('f-contacto').value.trim(),
      mensaje: $('f-mensaje').value.trim()
    };
    var ok = [
      marcar('nombre', v.nombre ? '' : 'Escribe tu nombre. Si marcas anónimo, no se publica.'),
      marcar('monto', v.monto > 0 ? '' : 'Escribe el monto que transferiste, por ejemplo 25.'),
      marcar('fecha', !v.fecha ? 'Elige la fecha de la transferencia.' : (v.fecha > hoyISO ? 'La fecha no puede ser futura.' : '')),
      marcar('comprobante', v.comprobante ? '' : 'Escribe el número de comprobante de tu banco.'),
      marcar('contacto', v.contacto.length >= 6 ? '' : 'Déjanos un celular o correo por si hay dudas con el depósito.')
    ].every(Boolean);
    return ok ? v : null;
  }

  function resumen(v) {
    return [
      'Registro de donación · ' + (C.nombre || 'SOS Esmeraldas'),
      'Nombre: ' + v.nombre + (v.anonimo ? ' (publicar como Anónimo)' : ''),
      'Monto: ' + usd(v.monto),
      'Fecha: ' + fecha(v.fecha),
      'Comprobante: ' + v.comprobante,
      'Contacto: ' + v.contacto,
      v.mensaje ? 'Mensaje: ' + v.mensaje : ''
    ].filter(Boolean).join('\n');
  }

  // La mascota agradece solo cuando el envío llegó de verdad.
  function agradecer(id, llego) {
    var caja = $(id);
    if (!caja) return;
    caja.hidden = !(llego && window.Colibri);
    if (caja.hidden) return;
    var svg = window.Colibri.poner(caja, 'guia');
    setTimeout(function () { svg.setAttribute('data-estado', 'gracias'); }, 350);
  }

  function mostrarResultado(titulo, texto, v, conCanales, llego) {
    var o = C.organizador || {}, txt = resumen(v);
    $('res-titulo').textContent = titulo;
    $('res-texto').textContent = texto;
    $('res-resumen').textContent = txt;
    var wa = $('res-wa'), mail = $('res-mail');
    wa.hidden = !(conCanales && o.whatsapp);
    mail.hidden = !(conCanales && o.correo);
    if (!wa.hidden) { wa.href = 'https://wa.me/' + String(o.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(txt); wa.target = '_blank'; }
    if (!mail.hidden) mail.href = 'mailto:' + o.correo + '?subject=' + encodeURIComponent('Registro de donación') + '&body=' + encodeURIComponent(txt);
    $('res-copiar').onclick = function () { copiar(txt, $('res-copiar'), 'Copiar registro'); };
    agradecer('res-mascota', llego);
    form.hidden = true;
    $('resultado').hidden = false;
    $('resultado').focus();
  }

  var MAX_ARCHIVO = 5 * 1024 * 1024;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = validar();
    var foto = $('f-foto').files[0];
    var fotoOk = marcarFoto(foto && foto.size > MAX_ARCHIVO && !/^image\//.test(foto.type) ? 'El archivo pesa más de 5 MB. Sube una foto o una captura.' : '');
    if (!v || !fotoOk) { var mal = form.querySelector('[aria-invalid="true"]'); if (mal) mal.focus(); return; }
    var o = C.organizador || {};
    var boton = form.querySelector('button[type="submit"]');

    if (SB.activo) {
      var id = SB.uuid();
      boton.disabled = true; boton.textContent = 'Enviando…';
      var subida = !foto ? Promise.resolve(null) : SB.comprimir(foto, 1400, 300).then(function (blob) {
        var ext = blob.type === 'application/pdf' ? 'pdf' : (blob.type === 'image/png' ? 'png' : (blob.type === 'image/webp' ? 'webp' : 'jpg'));
        var ruta = 'comprobantes/' + id + '.' + ext;
        return SB.subir('privado', ruta, blob).then(function () { return ruta; });
      });
      subida.then(function (ruta) {
        return SB.insertar('donaciones', {
          id: id, nombre: v.nombre, publicar_como: v.anonimo ? 'Anónimo' : v.nombre, monto: v.monto, fecha: v.fecha,
          comprobante: v.comprobante, comprobante_foto: ruta, contacto: v.contacto, mensaje: v.mensaje || null
        });
      }).then(function () {
        mostrarResultado('Recibimos tu registro', 'Gracias. Tu donación aparecerá en la lista cuando el equipo la confirme contra el estado de cuenta.', v, false, true);
      }).catch(function () {
        mostrarResultado('No se pudo enviar el registro', 'Falló la conexión. Vuelve a intentarlo o envíanos este resumen por otro canal para que tu donación quede registrada.', v, true);
      }).then(function () { boton.disabled = false; boton.textContent = 'Registrar mi donación'; });
    } else if (o.whatsapp || o.correo) {
      mostrarResultado('Un paso más: envíanos tu registro', 'Mándanos este resumen junto con la foto de tu comprobante. Tu donación aparecerá en la lista cuando la confirmemos.', v, true);
    } else {
      mostrarResultado('Sitio en preparación', 'Todavía no hay un canal activo para recibir registros, así que este no se envió a nadie. Puedes copiarlo y guardarlo.', v, false);
    }
  });

  function marcarFoto(msg) {
    $('e-foto').textContent = msg || ''; $('e-foto').hidden = !msg;
    $('f-foto').setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }

  $('res-otra').addEventListener('click', function () {
    form.reset(); $('f-fecha').value = hoyISO; $('f-foto-info').textContent = T(AYUDA_COMPROBANTE);
    $('resultado').hidden = true; form.hidden = false; $('f-nombre').focus();
  });

  /* ── Pedido de ayuda ── */
  var formA = $('form-ayuda');

  function marcarA(campo, msg) {
    var input = $('a-' + campo), err = $('e-a-' + campo);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    err.textContent = msg || ''; err.hidden = !msg;
    return !msg;
  }

  /* Al elegir fotos se optimizan ahí mismo y se muestra cuánto pesan ya listas. */
  var AYUDA_COMPROBANTE = 'Solo la ve el equipo organizador. Con ella confirmamos tu donación más rápido.';
  var AYUDA_FOTOS = 'Fotos de tu casa o de los daños. Nos ayudan a entender qué hace falta.';
  function avisoDePeso(input, info, ayuda, lado, maxKB, tope) {
    var archivos = Array.prototype.slice.call(input.files).slice(0, tope);
    if (!archivos.length) { info.textContent = T(ayuda); return; }
    info.textContent = T('Optimizando…');
    Promise.all(archivos.map(function (f) { return SB.comprimir(f, lado, maxKB); })).then(function (listos) {
      if (Array.prototype.slice.call(input.files).slice(0, tope).some(function (f, i) { return f !== archivos[i]; })) return;
      var antes = archivos.reduce(function (t, f) { return t + f.size; }, 0), ahora = listos.reduce(function (t, b) { return t + b.size; }, 0);
      var n = archivos.length, cuantos = n === 1 ? T('1 archivo listo para enviar') : T('{n} fotos listas para enviar', { n: n });
      info.textContent = cuantos + (ahora < antes * 0.95
        ? T(': {a} (antes {b}).', { a: SB.peso(ahora), b: SB.peso(antes) })
        : T(': {a}.', { a: SB.peso(ahora) }));
    });
  }
  $('f-foto').addEventListener('change', function () { avisoDePeso(this, $('f-foto-info'), AYUDA_COMPROBANTE, 1400, 300, 1); });
  $('a-fotos').addEventListener('change', function () { avisoDePeso(this, $('a-fotos-info'), AYUDA_FOTOS, 1280, 250, 4); });

  function validarAyuda() {
    var v = {
      nombre: $('a-nombre').value.trim(),
      contacto: $('a-contacto').value.trim(),
      canton: $('a-canton').value,
      sector: $('a-sector').value.trim(),
      personas: parseInt($('a-personas').value, 10),
      necesidades: Array.prototype.map.call(formA.querySelectorAll('input[name="necesidad"]:checked'), function (c) { return c.value; }),
      mensaje: $('a-mensaje').value.trim(),
      fotos: Array.prototype.slice.call($('a-fotos').files)
    };
    var ok = [
      marcarA('nombre', v.nombre ? '' : 'Escribe tu nombre.'),
      marcarA('contacto', v.contacto.replace(/\D/g, '').length >= 7 ? '' : 'Escribe un celular al que podamos llamarte.'),
      marcarA('personas', v.personas >= 1 && v.personas <= 200 ? '' : 'Escribe cuántas personas viven contigo, por ejemplo 4.'),
      marcarA('sector', v.sector ? '' : 'Dinos dónde encontrarte: barrio, calle o albergue.'),
      marcarA('mensaje', v.mensaje.length >= 10 ? '' : 'Cuéntanos en unas líneas qué pasó y qué necesitas.'),
      marcarA('fotos', v.fotos.length > 4 ? 'Elige máximo 4 fotos.' : '')
    ].every(Boolean);
    return ok ? v : null;
  }

  function resumenAyuda(v) {
    return [
      'Pedido de ayuda · ' + (C.nombre || 'SOS Esmeraldas'),
      'Nombre: ' + v.nombre,
      'Celular: ' + v.contacto,
      'Lugar: ' + v.canton + ', ' + v.sector,
      'Personas: ' + v.personas,
      v.necesidades.length ? 'Necesita: ' + v.necesidades.join(', ') : '',
      'Situación: ' + v.mensaje
    ].filter(Boolean).join('\n');
  }

  function resultadoAyuda(titulo, texto, v, manual, llego) {
    var o = C.organizador || {}, txt = resumenAyuda(v);
    $('a-res-titulo').textContent = titulo;
    $('a-res-texto').textContent = texto;
    $('a-res-resumen').textContent = txt;
    $('a-res-resumen').hidden = !manual;
    var wa = $('a-res-wa');
    wa.hidden = !(manual && o.whatsapp);
    if (!wa.hidden) { wa.href = 'https://wa.me/' + String(o.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(txt); wa.target = '_blank'; }
    $('a-res-copiar').hidden = !manual;
    $('a-res-copiar').onclick = function () { copiar(txt, $('a-res-copiar'), 'Copiar pedido'); };
    agradecer('a-res-mascota', llego);
    formA.hidden = true;
    $('a-resultado').hidden = false;
    $('a-resultado').focus();
  }

  formA.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = validarAyuda();
    if (!v) { var mal = formA.querySelector('[aria-invalid="true"]'); if (mal) mal.focus(); return; }
    var o = C.organizador || {};
    var boton = formA.querySelector('button[type="submit"]');

    if (SB.activo) {
      var id = SB.uuid();
      boton.disabled = true; boton.textContent = v.fotos.length ? 'Subiendo fotos…' : 'Enviando…';
      var subidas = v.fotos.map(function (f, i) {
        return SB.comprimir(f, 1280, 250).then(function (blob) {
          var ruta = 'pedidos/' + id + '/' + (i + 1) + (blob.type === 'image/png' ? '.png' : (blob.type === 'image/webp' ? '.webp' : '.jpg'));
          return SB.subir('privado', ruta, blob).then(function () { return ruta; });
        });
      });
      Promise.all(subidas).then(function (rutas) {
        return SB.insertar('pedidos', {
          id: id, nombre: v.nombre, contacto: v.contacto, canton: v.canton, sector: v.sector,
          personas: v.personas, necesidades: v.necesidades, mensaje: v.mensaje, fotos: rutas
        });
      }).then(function () {
        resultadoAyuda('Recibimos tu pedido', T('Gracias por escribirnos, {n}. El equipo lo va a leer y te contactará al {c}. Si hay peligro inmediato, llama al 911.', { n: v.nombre, c: v.contacto }), v, false, true);
      }).catch(function () {
        resultadoAyuda('No se pudo enviar tu pedido', 'Falló la conexión. Inténtalo de nuevo cuando tengas señal o envíanos este texto por otro canal.', v, true);
      }).then(function () { boton.disabled = false; boton.textContent = 'Enviar mi pedido de ayuda'; });
    } else if (o.whatsapp) {
      resultadoAyuda('Un paso más: envíanos tu pedido', 'Mándanos este texto por WhatsApp y adjunta ahí tus fotos.', v, true);
    } else {
      resultadoAyuda('Sitio en preparación', 'Todavía no hay un canal activo para recibir pedidos, así que este no se envió a nadie. Si necesitas ayuda urgente, llama al 911.', v, true);
    }
  });

  $('a-res-otra').addEventListener('click', function () {
    formA.reset(); $('a-fotos-info').textContent = T(AYUDA_FOTOS);
    $('a-resultado').hidden = true; formA.hidden = false; $('a-nombre').focus();
  });

  /* ── Cifras que cuentan hacia arriba al entrar en pantalla ── */
  /* Las cifras de la emergencia se muestran fijas, con el formato del idioma. */
  function cifrasFijas() {
    document.querySelectorAll('[data-cifra]').forEach(function (n) {
      n.textContent = Number(n.getAttribute('data-cifra')).toLocaleString(LOC, { useGrouping: 'always' });
    });
  }

  /* Lo recaudado sube contando la primera vez que se pinta con datos reales. */
  var yaConto = false;
  function subir(nodo, fin) {
    var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (quieto || yaConto || !(fin > 0) || !window.requestAnimationFrame) { nodo.textContent = usd(fin); return; }
    yaConto = true;
    var t0 = null, dur = 900;
    (function paso(t) {
      if (t0 === null) t0 = t || 0;
      var k = Math.min(1, ((t || 0) - t0) / dur), suave = 1 - Math.pow(1 - k, 3);
      nodo.textContent = usd(k < 1 ? Math.round(fin * suave) : fin);
      if (k < 1) requestAnimationFrame(paso);
    })(performance.now());
  }

  /* ── Visor: amplía una foto sobre la página ── */
  var visor = $('visor'), visorFotos = [], visorI = 0;
  function visorPinta() {
    var f = visorFotos[visorI]; if (!f) return;
    $('visor-img').src = f.url; $('visor-img').alt = f.texto || '';
    $('visor-pie').textContent = f.texto || '';
    $('visor-cuenta').textContent = visorFotos.length > 1 ? T('{i} de {n}', { i: visorI + 1, n: visorFotos.length }) : '';
    $('visor-ant').hidden = $('visor-sig').hidden = visorFotos.length < 2;
  }
  function visorMueve(d) { visorI = (visorI + d + visorFotos.length) % visorFotos.length; visorPinta(); }
  function abrirVisor(fotos, i) {
    if (!visor || typeof visor.showModal !== 'function') { window.open(fotos[i].url, '_blank', 'noopener'); return; }
    visorFotos = fotos; visorI = i; visorPinta(); visor.showModal();
  }
  if (visor) {
    $('visor-cerrar').addEventListener('click', function () { visor.close(); });
    $('visor-ant').addEventListener('click', function () { visorMueve(-1); });
    $('visor-sig').addEventListener('click', function () { visorMueve(1); });
    visor.addEventListener('click', function (e) { if (e.target === visor || e.target.classList.contains('visor__marco')) visor.close(); });
    visor.addEventListener('keydown', function (e) {
      if (visorFotos.length < 2) return;
      if (e.key === 'ArrowLeft') visorMueve(-1); else if (e.key === 'ArrowRight') visorMueve(1);
    });
    var x0 = null;
    visor.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    visor.addEventListener('touchend', function (e) {
      if (x0 === null || visorFotos.length < 2) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) visorMueve(dx < 0 ? 1 : -1);
    }, { passive: true });
    visor.addEventListener('close', function () { $('visor-img').removeAttribute('src'); });
  }

  /* ── Tema e idioma ── */
  $('btn-tema').addEventListener('click', function () {
    var claro = document.documentElement.getAttribute('data-tema') === 'light';
    document.documentElement.setAttribute('data-tema', claro ? 'dark' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', claro ? '#06100b' : '#ffffff');
    try { localStorage.setItem('sos-tema', claro ? 'dark' : 'light'); } catch (e) { /* sin almacenamiento */ }
  });
  var bi = $('btn-idioma');
  bi.textContent = EN ? 'ES' : 'EN';
  bi.setAttribute('aria-label', EN ? 'Cambiar a español' : 'Switch to English');
  bi.addEventListener('click', function () {
    try { localStorage.setItem('sos-idioma', EN ? 'es' : 'en'); } catch (e) { /* sin almacenamiento */ }
    location.href = location.pathname + (EN ? '?lang=es' : '?lang=en') + location.hash;
  });

  /* ── Compartir ── */
  (function () {
    var url = (C.url || location.origin + location.pathname) + (EN ? '?lang=en' : '');
    var txt = T('SOS Esmeraldas: es tiempo de ayudar. Dona, lleva víveres o comparte para apoyar a las familias afectadas por las inundaciones:');
    var enc = encodeURIComponent, imagen = 'compartir/historia-' + (EN ? 'en' : 'es') + '.jpg';
    $('comp-wa').href = 'https://wa.me/?text=' + enc(txt + ' ' + url);
    $('comp-fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + enc(url);
    $('comp-x').href = 'https://twitter.com/intent/tweet?text=' + enc(txt) + '&url=' + enc(url);
    $('comp-tg').href = 'https://t.me/share/url?url=' + enc(url) + '&text=' + enc(txt);
    $('comp-img').src = imagen; $('comp-descarga').href = imagen;
    $('comp-copiar').addEventListener('click', function () { copiar(url, $('comp-copiar')); });
    if (navigator.share) {
      $('comp-nativo').hidden = false;
      $('comp-nativo').addEventListener('click', function () {
        navigator.share({ title: 'SOS Esmeraldas', text: txt, url: url }).catch(function () { /* la persona cerró el menú */ });
      });
    }
    if (navigator.canShare && window.File) {
      $('comp-imagen').hidden = false;
      $('comp-imagen').addEventListener('click', function () {
        fetch(imagen).then(function (r) { return r.blob(); }).then(function (b) {
          var archivo = new File([b], 'sos-esmeraldas.jpg', { type: 'image/jpeg' });
          if (navigator.canShare({ files: [archivo] })) return navigator.share({ files: [archivo], text: txt + ' ' + url });
          $('comp-descarga').click();
        }).catch(function () { /* cancelado o sin conexión */ });
      });
    }
  })();

  pintarConfig();
  pintarPublicaciones();
  cifrasFijas();
  cargar();

  /* Si la dirección trae una sección (#donar), la página se mantiene en ella mientras cargan
     las fotos, las cifras y la publicación incrustada, que cambian el alto de lo que hay arriba.
     En cuanto la persona toca o desplaza, se deja de ajustar. */
  (function () {
    var id = location.hash.slice(1), destino = /^[\w-]+$/.test(id) ? document.getElementById(id) : null;
    if (!destino) return;
    var libre = false, raiz = document.documentElement;
    function soltar() { libre = true; }
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, soltar, { passive: true, once: true }); });
    function alinear() {
      if (libre || destino.hidden) return;
      raiz.style.scrollBehavior = 'auto';      /* sin animación: es un ajuste, no un viaje */
      destino.scrollIntoView();
      raiz.style.scrollBehavior = '';
    }
    alinear();
    window.addEventListener('load', alinear);
    if ('ResizeObserver' in window) {
      var vigia = new ResizeObserver(alinear);
      vigia.observe(document.querySelector('main'));
      setTimeout(function () { vigia.disconnect(); }, 8000);
    }
  })();
}
/* En inglés se espera a que llegue el diccionario; en español se empieza de una. */
if (window.I18N_PENDIENTE) document.addEventListener('i18n-listo', iniciarSitio, { once: true }); else iniciarSitio();
