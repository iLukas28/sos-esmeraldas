/* Panel del equipo: pedidos de ayuda, donaciones por confirmar y gastos. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function usd(n) {
    var v = Number(n) || 0, dec = Math.round(v * 100) % 100 === 0 ? 0 : 2;
    return '$' + v.toLocaleString('es-EC', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' });
  }
  function fecha(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  }
  function cuando(iso) {
    var d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleString('es-EC', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
  function boton(txt, cls, fn) { var b = el('button', 'btn ' + cls, txt); b.type = 'button'; b.onclick = fn; return b; }
  function soloDigitos(t) { return String(t || '').replace(/\D/g, ''); }

  /* Si la sesión venció, vuelve al acceso. */
  function fallo(e, idMsg) {
    if (e && e.status === 401) { mostrarLogin('Tu sesión venció. Vuelve a entrar.'); return; }
    if (idMsg) $(idMsg).textContent = 'No se pudo cargar. Revisa tu conexión y recarga.';
  }

  /* ── Acceso ── */
  function soloVer(id) {
    if (typeof ocultarClaves === 'function') ocultarClaves();
    ['login', 'recuperar', 'nueva-clave', 'panel'].forEach(function (x) { $(x).hidden = x !== id; });
    $('salir').hidden = id !== 'panel'; $('cambiar-clave').hidden = id !== 'panel';
  }
  function mostrarLogin(msg) {
    soloVer('login');
    $('l-error').textContent = msg || ''; $('l-error').hidden = !msg;
  }
  function entrarAlPanel() {
    SB.rpc('es_admin').then(function (ok) {
      if (ok !== true) { SB.salir(); mostrarLogin('Esta cuenta no pertenece al equipo.'); return; }
      soloVer('panel');
      cargarTodo();
    }).catch(function (e) { SB.salir(); mostrarLogin(e.status === 401 ? '' : 'No se pudo verificar la cuenta. Intenta de nuevo.'); });
  }

  $('login').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = this.querySelector('button'); b.disabled = true;
    SB.entrar($('l-correo').value.trim(), $('l-clave').value)
      .then(function () { $('l-clave').value = ''; entrarAlPanel(); })
      .catch(function (e) {
        mostrarLogin(!e || !e.status ? 'No se pudo conectar. Revisa tu conexión e intenta de nuevo.' :
          e.status === 429 ? 'Demasiados intentos. Espera unos minutos y vuelve a probar.' : 'Correo o contraseña incorrectos.');
      })
      .then(function () { b.disabled = false; });
  });
  $('salir').addEventListener('click', function () { SB.salir(); mostrarLogin(''); });

  /* ── Recuperar y cambiar contraseña ── */
  var AQUI = location.origin + location.pathname;
  function aviso(id, msg) { $(id).textContent = msg || ''; $(id).hidden = !msg; }

  $('ir-recuperar').addEventListener('click', function () {
    $('r-correo').value = $('l-correo').value; aviso('r-error', ''); aviso('r-ok', ''); soloVer('recuperar');
  });
  $('volver-login').addEventListener('click', function () { mostrarLogin(''); });

  $('recuperar').addEventListener('submit', function (e) {
    e.preventDefault();
    var correo = $('r-correo').value.trim(), b = this.querySelector('button[type="submit"]');
    aviso('r-ok', '');
    if (!/^\S+@\S+\.\S+$/.test(correo)) { aviso('r-error', 'Escribe el correo de la cuenta, por ejemplo nombre@dominio.com.'); return; }
    aviso('r-error', ''); b.disabled = true;
    SB.recuperar(correo, AQUI).then(function () {
      aviso('r-ok', 'Listo. Si ese correo tiene una cuenta, llegará un enlace en unos minutos. Revisa también el correo no deseado.');
    }).catch(function (err) {
      var t = String(err && err.message || '');
      aviso('r-error', /not authorized/i.test(t) ? 'El servicio de correo todavía no puede enviar a esa dirección. Avisa a quien administra el sitio.'
        : (err && err.status === 429) || /rate limit/i.test(t) ? 'Se pidieron demasiados correos seguidos. Espera una hora y vuelve a intentar.'
        : 'No se pudo enviar el correo. Revisa tu conexión y vuelve a intentar.');
    }).then(function () { b.disabled = false; });
  });

  function pedirClaveNueva(desdePanel) {
    $('n-titulo').textContent = desdePanel ? 'Cambiar contraseña' : 'Crear contraseña nueva';
    $('n-cancelar').hidden = !desdePanel;
    $('n-clave').value = ''; $('n-clave2').value = ''; aviso('n-error', '');
    soloVer('nueva-clave'); $('n-clave').focus();
  }
  $('cambiar-clave').addEventListener('click', function () { pedirClaveNueva(true); });
  $('n-cancelar').addEventListener('click', function () { soloVer('panel'); });

  $('nueva-clave').addEventListener('submit', function (e) {
    e.preventDefault();
    var a = $('n-clave').value, b2 = $('n-clave2').value, b = this.querySelector('button[type="submit"]');
    var msg = a.length < 8 ? 'La contraseña debe tener al menos 8 caracteres.' : a !== b2 ? 'Las dos contraseñas no coinciden.' : '';
    aviso('n-error', msg);
    if (msg) return;
    b.disabled = true;
    SB.cambiarClave(a).then(function () {
      $('n-clave').value = ''; $('n-clave2').value = '';
      entrarAlPanel();
      aviso('p-aviso', 'Contraseña actualizada.');
      setTimeout(function () { aviso('p-aviso', ''); }, 6000);
    }).catch(function (err) {
      if (err && err.status === 401) { mostrarLogin('El enlace o la sesión venció. Pide un enlace nuevo.'); return; }
      var t = String(err && err.message || '');
      aviso('n-error', /same_password|different from the old/i.test(t) ? 'Esa es tu contraseña actual. Elige una distinta.'
        : /weak|at least|characters/i.test(t) ? 'La contraseña es muy débil. Usa una más larga, con letras y números.'
        : 'No se pudo guardar la contraseña. Vuelve a intentar.');
    }).then(function () { b.disabled = false; });
  });

  /* El enlace del correo vuelve aquí con la sesión en la parte # de la dirección. */
  function leerEnlace() {
    var h = new URLSearchParams(location.hash.replace(/^#/, ''));
    if (!h.get('access_token') && !h.get('error')) return null;
    try { history.replaceState(null, '', location.pathname); } catch (e) { location.hash = ''; }
    if (h.get('error')) return { error: true };
    SB.usarSesion(h.get('access_token'));
    return { recuperacion: h.get('type') === 'recovery' };
  }

  /* ── Mostrar u ocultar la contraseña ── */
  document.querySelectorAll('.ver-clave').forEach(function (b) {
    b.addEventListener('click', function () {
      var campo = $(b.getAttribute('data-para')), ver = campo.type === 'password';
      campo.type = ver ? 'text' : 'password';
      b.setAttribute('aria-pressed', ver ? 'true' : 'false');
      b.setAttribute('aria-label', ver ? 'Ocultar contraseña' : 'Mostrar contraseña');
    });
  });
  function ocultarClaves() {
    document.querySelectorAll('.ver-clave[aria-pressed="true"]').forEach(function (b) { b.click(); });
  }

  /* ── Pestañas ── */
  document.querySelectorAll('.tab').forEach(function (t) {
    t.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(function (x) {
        var activa = x === t;
        x.setAttribute('aria-selected', activa ? 'true' : 'false');
        $('t-' + x.getAttribute('data-tab')).hidden = !activa;
      });
    });
  });

  /* ── Archivos privados ── */
  function abrirPrivado(ruta, caja, comoImagen) {
    return SB.descargar('privado', ruta).then(function (blob) {
      /* Solo se abren fotos y PDF: cualquier otro tipo de archivo no se muestra ni se enlaza. */
      var esFoto = /^image\/(jpeg|png|webp)$/.test(blob.type), esPdf = blob.type === 'application/pdf';
      if (!esFoto && !esPdf) { caja.appendChild(el('p', 'ficha__meta', 'Archivo adjunto de un tipo no permitido. No se abre por seguridad.')); return; }
      var url = URL.createObjectURL(blob);
      if (comoImagen && esFoto) {
        var a = el('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener';
        var img = el('img'); img.src = url; img.alt = 'Foto adjunta';
        a.appendChild(img); caja.appendChild(a);
      } else {
        var l = el('a', null, 'Abrir archivo adjunto'); l.href = url; l.target = '_blank'; l.rel = 'noopener';
        caja.appendChild(l);
      }
    });
  }

  /* ── Pedidos de ayuda ── */
  var ESTADOS_PEDIDO = { nuevo: 'Nuevo', en_proceso: 'En proceso', atendido: 'Atendido' };

  function fichaPedido(p) {
    var f = el('article', 'ficha ficha--' + p.estado);
    var cab = el('div', 'ficha__cab');
    cab.appendChild(el('strong', null, p.nombre + ' · ' + p.personas + (p.personas === 1 ? ' persona' : ' personas')));
    cab.appendChild(el('span', 'ficha__meta', cuando(p.creado)));
    f.appendChild(cab);
    f.appendChild(el('p', 'ficha__meta', [p.canton, p.sector].filter(Boolean).join(' · ')));
    if (p.necesidades && p.necesidades.length) {
      var et = el('div', 'etiquetas');
      p.necesidades.forEach(function (n) { et.appendChild(el('span', null, n)); });
      f.appendChild(et);
    }
    f.appendChild(el('p', 'ficha__txt', p.mensaje));

    var fotos = el('div', 'ficha__fotos');
    f.appendChild(fotos);

    var acc = el('div', 'ficha__acc');
    var tel = soloDigitos(p.contacto);
    var llamar = el('a', 'btn btn--verde', 'Llamar ' + p.contacto); llamar.href = 'tel:' + tel; acc.appendChild(llamar);
    if (tel.length >= 9) {
      var wa = el('a', 'btn btn--linea-osc', 'WhatsApp');
      wa.href = 'https://wa.me/' + (tel.charAt(0) === '0' ? '593' + tel.slice(1) : tel); wa.target = '_blank'; wa.rel = 'noopener';
      acc.appendChild(wa);
    }
    if (p.fotos && p.fotos.length) {
      var ver = boton('Ver ' + p.fotos.length + (p.fotos.length === 1 ? ' foto' : ' fotos'), 'btn--linea-osc', function () {
        ver.disabled = true; ver.textContent = 'Cargando…';
        Promise.all(p.fotos.map(function (r) { return abrirPrivado(r, fotos, true); }))
          .then(function () { ver.remove(); })
          .catch(function (e) { ver.disabled = false; ver.textContent = 'Reintentar fotos'; fallo(e); });
      });
      acc.appendChild(ver);
    }
    var sel = el('select'); sel.setAttribute('aria-label', 'Estado del pedido');
    Object.keys(ESTADOS_PEDIDO).forEach(function (k) {
      var o = el('option', null, ESTADOS_PEDIDO[k]); o.value = k; o.selected = k === p.estado; sel.appendChild(o);
    });
    sel.onchange = function () {
      SB.actualizar('pedidos', p.id, { estado: sel.value }).then(cargarPedidos).catch(function (e) { fallo(e); sel.value = p.estado; });
    };
    acc.appendChild(sel);
    f.appendChild(acc);

    var nota = el('textarea'); nota.rows = 2; nota.maxLength = 1000; nota.value = p.nota || '';
    nota.placeholder = 'Nota interna: qué se entregó, quién fue, qué falta';
    nota.setAttribute('aria-label', 'Nota interna');
    var guardar = boton('Guardar nota', 'btn--linea-osc', function () {
      guardar.disabled = true;
      SB.actualizar('pedidos', p.id, { nota: nota.value.trim() || null })
        .then(function () { guardar.textContent = 'Nota guardada'; })
        .catch(fallo).then(function () { guardar.disabled = false; });
    });
    f.appendChild(nota);
    var acc2 = el('div', 'ficha__acc'); acc2.appendChild(guardar); f.appendChild(acc2);
    return f;
  }

  function cargarPedidos() {
    return SB.listar('pedidos', 'select=*&order=creado.desc').then(function (filas) {
      var orden = { nuevo: 0, en_proceso: 1, atendido: 2 };
      filas.sort(function (a, b) { return orden[a.estado] - orden[b.estado]; });
      var caja = $('lista-pedidos'); caja.textContent = '';
      filas.forEach(function (p) { caja.appendChild(fichaPedido(p)); });
      $('msg-pedidos').textContent = filas.length ? '' : 'Todavía no hay pedidos de ayuda.';
      $('n-pedidos').textContent = filas.filter(function (p) { return p.estado === 'nuevo'; }).length;
    }).catch(function (e) { fallo(e, 'msg-pedidos'); });
  }

  /* ── Donaciones ── */
  function fichaDonacion(d) {
    var f = el('article', 'ficha ficha--' + d.estado);
    var cab = el('div', 'ficha__cab');
    cab.appendChild(el('strong', null, d.nombre + (d.publicar_como !== d.nombre ? ' (se publica como ' + d.publicar_como + ')' : '')));
    cab.appendChild(el('span', 'ficha__monto', usd(d.monto)));
    f.appendChild(cab);
    f.appendChild(el('p', 'ficha__meta', 'Transferencia del ' + fecha(d.fecha) + ' · Comprobante ' + d.comprobante + ' · ' + d.contacto));
    if (d.mensaje) f.appendChild(el('p', 'ficha__txt', '“' + d.mensaje + '”'));
    var adj = el('div', 'ficha__fotos'); f.appendChild(adj);

    var acc = el('div', 'ficha__acc');
    if (d.comprobante_foto) {
      var ver = boton('Ver comprobante', 'btn--linea-osc', function () {
        ver.disabled = true;
        abrirPrivado(d.comprobante_foto, adj, true).then(function () { ver.remove(); })
          .catch(function (e) { ver.disabled = false; fallo(e); });
      });
      acc.appendChild(ver);
    }
    function pasar(estado) {
      return function () { SB.actualizar('donaciones', d.id, { estado: estado }).then(cargarDonaciones).catch(fallo); };
    }
    if (d.estado !== 'verificada') acc.appendChild(boton('Confirmar y publicar', 'btn--verde', pasar('verificada')));
    if (d.estado === 'pendiente') acc.appendChild(boton('Rechazar', 'btn--peligro', pasar('rechazada')));
    if (d.estado !== 'pendiente') acc.appendChild(boton('Volver a pendiente', 'btn--linea-osc', pasar('pendiente')));
    acc.appendChild(el('span', 'ficha__meta', { pendiente: 'Por confirmar', verificada: 'Publicada en la página', rechazada: 'Rechazada' }[d.estado]));
    f.appendChild(acc);
    return f;
  }

  function cargarDonaciones() {
    return SB.listar('donaciones', 'select=*&order=creado.desc').then(function (filas) {
      var orden = { pendiente: 0, verificada: 1, rechazada: 2 };
      filas.sort(function (a, b) { return orden[a.estado] - orden[b.estado]; });
      var caja = $('lista-donaciones'); caja.textContent = '';
      filas.forEach(function (d) { caja.appendChild(fichaDonacion(d)); });
      var ok = filas.filter(function (d) { return d.estado === 'verificada'; });
      var pend = filas.filter(function (d) { return d.estado === 'pendiente'; });
      $('msg-donaciones').textContent = filas.length ? '' : 'Todavía no hay donaciones registradas.';
      $('n-donaciones').textContent = pend.length;
      $('p-resumen').textContent = 'Confirmado: ' + usd(ok.reduce(function (t, d) { return t + Number(d.monto); }, 0)) +
        ' en ' + ok.length + (ok.length === 1 ? ' donación' : ' donaciones') + ' · ' + pend.length + ' por confirmar';
    }).catch(function (e) { fallo(e, 'msg-donaciones'); });
  }

  /* ── Gastos ── */
  function fichaGasto(g) {
    var f = el('article', 'ficha');
    var cab = el('div', 'ficha__cab');
    cab.appendChild(el('strong', null, g.concepto));
    cab.appendChild(el('span', 'ficha__monto', usd(g.monto)));
    f.appendChild(cab);
    f.appendChild(el('p', 'ficha__meta', [fecha(g.fecha), g.categoria, g.proveedor, g.entregado_en ? 'Entregado en ' + g.entregado_en : ''].filter(Boolean).join(' · ')));
    var acc = el('div', 'ficha__acc');
    if (g.factura_path) {
      var a = el('a', 'btn btn--linea-osc', 'Ver factura'); a.href = SB.urlPublica('facturas', g.factura_path); a.target = '_blank'; a.rel = 'noopener';
      acc.appendChild(a);
    }
    var borrar = boton('Borrar', 'btn--peligro', function () {
      if (borrar.getAttribute('data-seguro') !== '1') { borrar.setAttribute('data-seguro', '1'); borrar.textContent = 'Sí, borrar esta compra'; return; }
      SB.borrar('gastos', g.id).then(cargarGastos).catch(fallo);
    });
    acc.appendChild(borrar);
    f.appendChild(acc);
    return f;
  }

  function cargarGastos() {
    return SB.listar('gastos', 'select=*&order=fecha.desc').then(function (filas) {
      var caja = $('lista-gastos'); caja.textContent = '';
      filas.forEach(function (g) { caja.appendChild(fichaGasto(g)); });
      $('msg-gastos').textContent = filas.length ? 'Total publicado: ' + usd(filas.reduce(function (t, g) { return t + Number(g.monto); }, 0)) : 'Todavía no hay compras publicadas.';
    }).catch(function (e) { fallo(e, 'msg-gastos'); });
  }

  /* La fecha de la compra llega con el día de hoy; se puede cambiar. */
  function hoyISO() { var h = new Date(); return h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0'); }
  $('g-fecha').max = hoyISO(); $('g-fecha').value = hoyISO();

  $('g-factura').addEventListener('change', function () {
    var f = this.files[0], info = $('g-factura-info');
    if (!f) { info.textContent = 'Una foto se optimiza sola antes de subirla.'; return; }
    info.textContent = 'Optimizando…';
    SB.comprimir(f, 1800, 500).then(function (b) {
      if ($('g-factura').files[0] !== f) return;
      info.textContent = 'Lista para subir: ' + SB.peso(b.size) + (b.size < f.size * 0.95 ? ' (antes ' + SB.peso(f.size) + ').' : '.');
    });
  });

  $('form-gasto').addEventListener('submit', function (e) {
    e.preventDefault();
    var form = this, err = $('g-error'), archivo = $('g-factura').files[0];
    var v = {
      fecha: $('g-fecha').value, monto: parseFloat($('g-monto').value), concepto: $('g-concepto').value.trim(),
      categoria: $('g-categoria').value, proveedor: $('g-proveedor').value.trim() || null, entregado_en: $('g-entregado').value.trim() || null
    };
    var msg = !v.fecha ? 'Elige la fecha de la compra.' : !(v.monto > 0) ? 'Escribe el monto de la factura.' :
      !v.concepto ? 'Escribe qué se compró.' : !archivo ? 'Adjunta la factura: sin factura no se publica el gasto.' : '';
    err.textContent = msg; err.hidden = !msg;
    if (msg) return;
    var b = form.querySelector('button[type="submit"]'); b.disabled = true; b.textContent = 'Publicando…';
    var id = SB.uuid();
    SB.comprimir(archivo, 1800, 500).then(function (blob) {
      var ext = blob.type === 'application/pdf' ? 'pdf' : (blob.type === 'image/png' ? 'png' : (blob.type === 'image/webp' ? 'webp' : 'jpg'));
      var ruta = v.fecha + '-' + id.slice(0, 8) + '.' + ext;
      return SB.subir('facturas', ruta, blob).then(function () { return ruta; });
    }).then(function (ruta) {
      v.id = id; v.factura_path = ruta;
      return SB.insertar('gastos', v);
    }).then(function () { form.reset(); $('g-fecha').value = hoyISO(); $('g-factura-info').textContent = 'Una foto se optimiza sola antes de subirla.'; return cargarGastos(); })
      .catch(function (e2) { fallo(e2); err.textContent = 'No se pudo publicar la compra. Revisa el archivo (máximo 10 MB) y tu conexión.'; err.hidden = false; })
      .then(function () { b.disabled = false; b.textContent = 'Publicar compra'; });
  });

  /* ── Entregas ── */
  function fichaEntrega(e) {
    var f = el('article', 'ficha');
    var cab = el('div', 'ficha__cab');
    cab.appendChild(el('strong', null, e.lugar));
    cab.appendChild(el('span', 'ficha__meta', fecha(e.fecha)));
    f.appendChild(cab);
    f.appendChild(el('p', 'ficha__txt', e.descripcion));
    var mini = el('div', 'ficha__mini');
    (e.fotos || []).forEach(function (n) {
      var img = el('img'); img.src = SB.urlPublica('entregas', n); img.alt = 'Foto de la entrega'; img.loading = 'lazy';
      mini.appendChild(img);
    });
    f.appendChild(mini);
    var acc = el('div', 'ficha__acc');
    var borrar = boton('Borrar', 'btn--peligro', function () {
      if (borrar.getAttribute('data-seguro') !== '1') { borrar.setAttribute('data-seguro', '1'); borrar.textContent = 'Sí, borrar esta entrega y sus fotos'; return; }
      borrar.disabled = true;
      /* Primero la entrada, para que deje de verse; después las fotos del almacén. */
      SB.borrar('entregas', e.id).then(function () {
        return Promise.all((e.fotos || []).map(function (n) { return SB.quitar('entregas', n).catch(function () { return null; }); }));
      }).then(cargarEntregas).catch(function (x) { borrar.disabled = false; fallo(x); });
    });
    acc.appendChild(borrar);
    f.appendChild(acc);
    return f;
  }

  function cargarEntregas() {
    return SB.listar('entregas', 'select=*&order=fecha.desc,creado.desc').then(function (filas) {
      var caja = $('lista-entregas'); caja.textContent = '';
      filas.forEach(function (e) { caja.appendChild(fichaEntrega(e)); });
      $('msg-entregas').textContent = filas.length ? (filas.length === 1 ? '1 entrega publicada.' : filas.length + ' entregas publicadas.') : 'Todavía no hay entregas publicadas.';
    }).catch(function (x) { fallo(x, 'msg-entregas'); });
  }

  var AYUDA_ENTREGA = 'Las fotos se optimizan solas antes de subirlas.';
  $('e-fecha').max = hoyISO(); $('e-fecha').value = hoyISO();
  $('e-fotos').addEventListener('change', function () {
    var archivos = Array.prototype.slice.call(this.files).slice(0, 4), info = $('e-fotos-info');
    if (!archivos.length) { info.textContent = AYUDA_ENTREGA; return; }
    info.textContent = 'Optimizando…';
    Promise.all(archivos.map(function (f) { return SB.comprimir(f, 1600, 350); })).then(function (listos) {
      var antes = archivos.reduce(function (t, f) { return t + f.size; }, 0), ahora = listos.reduce(function (t, b) { return t + b.size; }, 0);
      info.textContent = (archivos.length === 1 ? '1 foto lista' : archivos.length + ' fotos listas') + ': ' + SB.peso(ahora) + (ahora < antes * 0.95 ? ' (antes ' + SB.peso(antes) + ').' : '.');
    });
  });
  $('form-entrega').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var form = this, err = $('e-error'), archivos = Array.prototype.slice.call($('e-fotos').files);
    var v = { fecha: $('e-fecha').value, lugar: $('e-lugar').value.trim(), descripcion: $('e-descripcion').value.trim() };
    var msg = !v.fecha ? 'Elige la fecha de la entrega.' : !v.lugar ? 'Escribe dónde se entregó.' : !v.descripcion ? 'Cuenta qué se entregó.' :
      !archivos.length ? 'Adjunta al menos una foto.' : archivos.length > 4 ? 'Máximo 4 fotos por entrega.' :
      archivos.some(function (f) { return !/^image\//.test(f.type); }) ? 'Solo se pueden subir fotos.' : '';
    err.textContent = msg; err.hidden = !msg;
    if (msg) return;
    var b = form.querySelector('button[type="submit"]'); b.disabled = true; b.textContent = 'Publicando…';
    var id = SB.uuid(), subidas = [];
    Promise.all(archivos.map(function (f, i) {
      return SB.comprimir(f, 1600, 350).then(function (blob) {
        var ext = blob.type === 'image/png' ? 'png' : (blob.type === 'image/webp' ? 'webp' : 'jpg');
        var nombre = v.fecha + '-' + id.slice(0, 8) + '-' + (i + 1) + '.' + ext;
        return SB.subir('entregas', nombre, blob).then(function () { subidas.push(nombre); return nombre; });
      });
    })).then(function (nombres) {
      v.id = id; v.fotos = nombres;
      return SB.insertar('entregas', v);
    }).then(function () {
      form.reset(); $('e-fecha').value = hoyISO(); $('e-fotos-info').textContent = AYUDA_ENTREGA;
      return cargarEntregas();
    }).catch(function (x) {
      /* Si algo falló, no se dejan fotos sueltas en el almacén público. */
      subidas.forEach(function (n) { SB.quitar('entregas', n).catch(function () {}); });
      fallo(x); err.textContent = 'No se pudo publicar la entrega. Revisa las fotos (JPG, PNG o WebP) y tu conexión.'; err.hidden = false;
    }).then(function () { b.disabled = false; b.textContent = 'Publicar entrega'; });
  });

  function cargarTodo() { cargarPedidos(); cargarDonaciones(); cargarGastos(); cargarEntregas(); }

  /* ── Arranque ── */
  function arrancar() {
    var enlace = leerEnlace();
    if (enlace && enlace.error) { SB.salir(); mostrarLogin('El enlace venció o ya se usó. Pide uno nuevo con “¿Olvidaste tu contraseña?”.'); }
    else if (enlace && enlace.recuperacion) { pedirClaveNueva(false); }
    else if (SB.sesion()) { entrarAlPanel(); }
    else { mostrarLogin(''); }
  }
  if (!SB.activo) { $('sin-base').hidden = false; }
  else {
    arrancar();
    window.addEventListener('hashchange', function () { if (/access_token=|error=/.test(location.hash)) arrancar(); });
  }
})();
