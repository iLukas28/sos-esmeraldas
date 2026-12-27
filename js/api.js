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
  var memo = typeof WeakMap === 'function' ? new WeakMap() : { get: function () {}, set: function () {} };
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
    /* Borra un archivo del almacén (solo el equipo puede). */
    quitar: function (bucket, ruta) {
      return pedir('/storage/v1/object/' + bucket + '/' + rutaSegura(ruta), { method: 'DELETE', headers: cab() });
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

    /* Optimiza una foto antes de subirla: la reduce a un JPEG de máximo `lado` px y baja la
       calidad por pasos hasta que pese menos de `maxKB`. Un PDF u otro archivo vuelve tal cual.
       El resultado se guarda por archivo, así elegir la foto y enviarla no la procesa dos veces. */
    comprimir: function (archivo, lado, maxKB) {
      if (!/^image\//.test(archivo.type)) return Promise.resolve(archivo);
      lado = lado || 1600; maxKB = maxKB || 350;
      var clave = lado + '/' + maxKB, hechos = memo.get(archivo);
      if (!hechos) { hechos = {}; memo.set(archivo, hechos); }
      if (hechos[clave]) return hechos[clave];

      function abrir() {
        var conBitmap = typeof createImageBitmap === 'function'
          ? createImageBitmap(archivo, { imageOrientation: 'from-image' }).catch(function () { return createImageBitmap(archivo); })
          : Promise.reject();
        return conBitmap.catch(function () {
          /* Respaldo para navegadores o formatos que createImageBitmap no abre. */
          return new Promise(function (ok, mal) {
            var url = URL.createObjectURL(archivo), img = new Image();
            img.onload = function () { URL.revokeObjectURL(url); ok(img); };
            img.onerror = function () { URL.revokeObjectURL(url); mal(new Error('no se pudo leer la imagen')); };
            img.src = url;
          });
        });
      }
      function pintar(img, max, calidad) {
        var ancho = img.naturalWidth || img.width, alto = img.naturalHeight || img.height;
        var escala = Math.min(1, max / Math.max(ancho, alto));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(ancho * escala)); c.height = Math.max(1, Math.round(alto * escala));
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);   /* un PNG transparente no queda negro */
        ctx.drawImage(img, 0, 0, c.width, c.height);
        return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', calidad); });
      }
      var PASOS = [[1, 0.8], [1, 0.68], [0.8, 0.62], [0.65, 0.56]];
      hechos[clave] = abrir().then(function (img) {
        function paso(i) {
          return pintar(img, lado * PASOS[i][0], PASOS[i][1]).then(function (b) {
            if (!b) return archivo;
            if (b.size <= maxKB * 1024 || i === PASOS.length - 1) return b;
            return paso(i + 1);
          });
        }
        return paso(0);
      }).then(function (b) {
        /* Si la foto ya venía liviana y en un formato aceptado, se queda como estaba. */
        return (b.size >= archivo.size && /^image\/(jpeg|png|webp)$/.test(archivo.type)) ? archivo : b;
      }).catch(function () { return archivo; });
      return hechos[clave];
    },
    /* Texto de un peso: 210 KB, 3,8 MB. */
    peso: function (bytes) {
      return bytes >= 1048576 ? (bytes / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
    },
    uuid: function () {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
      });
    }
  };
})();
