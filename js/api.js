/* Cliente mínimo de Supabase con fetch, sin dependencias.
   Usa la clave publicable en "apikey" y, si hay sesión del equipo,
   el token de esa sesión en "Authorization". */
window.SB = (function () {
  'use strict';
  var cfg = (window.CAMPANA || {}).supabase || {};
  var BASE = String(cfg.url || '').replace(/\/+$/, '');
  var KEY = String(cfg.anonKey || '');
  var CLAVE = 'sos-sesion';

  function sesion() {
    try { return JSON.parse(sessionStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; }
  }
  function guardar(s) {
    try { if (s) sessionStorage.setItem(CLAVE, JSON.stringify(s)); else sessionStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ }
  }
  function cab(extra) {
    var h = { apikey: KEY }, s = sesion(), k;
    if (s && s.access_token) h.Authorization = 'Bearer ' + s.access_token;
    for (k in extra || {}) h[k] = extra[k];
    return h;
  }
  function pedir(ruta, opt) {
    return fetch(BASE + ruta, opt).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) {
          var e = new Error(t || ('Error ' + r.status)); e.status = r.status;
          if (r.status === 401) guardar(null);
          throw e;
        });
      }
      if (r.status === 204) return null;
      var ct = r.headers.get('content-type') || '';
      return ct.indexOf('json') >= 0 ? r.text().then(function (t) { return t ? JSON.parse(t) : null; }) : r;
    });
  }
  function rutaSegura(ruta) { return ruta.split('/').map(encodeURIComponent).join('/'); }

  return {
    activo: !!(BASE && KEY),
    sesion: sesion,

    insertar: function (tabla, fila) {
      return pedir('/rest/v1/' + tabla, {
        method: 'POST', headers: cab({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }), body: JSON.stringify(fila)
      });
    },
    listar: function (tabla, consulta) {
      return pedir('/rest/v1/' + tabla + '?' + (consulta || 'select=*'), { headers: cab() });
    },
    actualizar: function (tabla, id, cambios) {
      return pedir('/rest/v1/' + tabla + '?id=eq.' + encodeURIComponent(id), {
        method: 'PATCH', headers: cab({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }), body: JSON.stringify(cambios)
      });
    },
    borrar: function (tabla, id) {
      return pedir('/rest/v1/' + tabla + '?id=eq.' + encodeURIComponent(id), { method: 'DELETE', headers: cab() });
    },
    rpc: function (nombre, args) {
      return pedir('/rest/v1/rpc/' + nombre, {
        method: 'POST', headers: cab({ 'Content-Type': 'application/json' }), body: JSON.stringify(args || {})
      });
    },

    subir: function (bucket, ruta, blob) {
      return pedir('/storage/v1/object/' + bucket + '/' + rutaSegura(ruta), {
        method: 'POST', headers: cab({ 'Content-Type': blob.type || 'application/octet-stream' }), body: blob
      });
    },
    descargar: function (bucket, ruta) {
      return pedir('/storage/v1/object/authenticated/' + bucket + '/' + rutaSegura(ruta), { headers: cab() })
        .then(function (r) { return r.blob(); });
    },
    urlPublica: function (bucket, ruta) {
      return BASE + '/storage/v1/object/public/' + bucket + '/' + rutaSegura(ruta);
    },

    entrar: function (correo, clave) {
      return pedir('/auth/v1/token?grant_type=password', {
        method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: correo, password: clave })
      }).then(function (s) { guardar({ access_token: s.access_token, correo: correo }); return s; });
    },
    salir: function () { guardar(null); },
    usarSesion: function (token) { guardar({ access_token: token }); },
    /* Pide a Supabase que envíe el correo con el enlace para crear una clave nueva. */
    recuperar: function (correo, volverA) {
      return pedir('/auth/v1/recover?redirect_to=' + encodeURIComponent(volverA), {
        method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: correo })
      });
    },
    cambiarClave: function (nueva) {
      return pedir('/auth/v1/user', {
        method: 'PUT', headers: cab({ 'Content-Type': 'application/json' }), body: JSON.stringify({ password: nueva })
      });
    },

    /* Reduce una foto a un JPEG de máximo `lado` px. Devuelve el archivo original si no es imagen. */
    comprimir: function (archivo, lado) {
      if (!/^image\//.test(archivo.type) || typeof createImageBitmap !== 'function') return Promise.resolve(archivo);
      return createImageBitmap(archivo).then(function (bmp) {
        var escala = Math.min(1, (lado || 1600) / Math.max(bmp.width, bmp.height));
        var c = document.createElement('canvas');
        c.width = Math.round(bmp.width * escala); c.height = Math.round(bmp.height * escala);
        c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
        return new Promise(function (ok) { c.toBlob(function (b) { ok(b || archivo); }, 'image/jpeg', 0.82); });
      }).catch(function () { return archivo; });
    },
    uuid: function () {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
      });
    }
  };
})();
