/*
 * Configuración de la campaña. Este es el único archivo que hay que editar
 * para cambiar la cuenta, la meta y los datos de contacto.
 */
window.CAMPANA = {
  nombre: 'SOS Esmeraldas',

  // Meta de recaudación en dólares. Pon 0 para ocultar la barra de avance.
  metaUSD: 10000,

  // true = la cuenta de abajo es de EJEMPLO y el sitio muestra el aviso
  // "en preparación". Cámbialo a false solo cuando la cuenta sea real.
  cuentaEsEjemplo: false,

  cuenta: {
    banco: 'Banco Pichincha',
    tipo: 'Cuenta de ahorros',
    numero: '2202902914',
    titular: 'Vielka Villavicencio',
    identificacion: '0850129610',
    // Correo al que el banco envía la notificación. Vacío = no se muestra.
    correo: ''
  },

  // Punto de acopio de víveres. esEjemplo: true muestra la etiqueta
  // "Dirección de ejemplo". Cámbialo a false cuando la dirección sea real.
  acopio: {
    esEjemplo: false,
    direccion: 'Aurora Estrada y Ayala 1615',
    detalle: 'Mz. A14, villa 22',
    // Enlace de Google Maps para el botón "Cómo llegar".
    mapa: 'https://maps.app.goo.gl/BX9ogJ4CNiFMMgzN6',
    // Coordenadas para el visor de Google Maps (salen del enlace de arriba).
    lat: -2.2225176,
    lng: -79.9010707,
    ciudad: 'Guayaquil',
    horario: 'De 8:00 a 16:00',
    contacto: ''
  },

  // Quién organiza. Por ahora no se publica ningún nombre: se muestra solo la
  // frase de "lema". Si algún día se llena "nombre", se muestra el nombre.
  organizador: {
    nombre: '',
    lema: 'Jóvenes que aman su tierrita',
    ciudad: '',
    // Teléfono de contacto, tal como se muestra en la página.
    telefono: '+1 (518) 903-1650',
    // WhatsApp con código de país y sin signos, por ejemplo 593991234567.
    whatsapp: '15189031650',
    // Redes de la colecta: dirección completa del perfil, sin parámetros.
    x: 'https://x.com/sosesmeraldasec',
    instagram: 'https://www.instagram.com/sos_esmeraldas.ec',
    correo: ''
  },

  // Base de datos (Supabase). Con estos dos datos se activan el registro
  // de donaciones con comprobante, los pedidos de ayuda con fotos y el
  // panel del equipo (admin.html).
  // La clave publicable (anon / publishable) puede ir aquí: es pública por
  // diseño. NUNCA pegues la clave secreta (service_role / secret).
  supabase: {
    url: 'https://hitxcfxysfzfswgpbzyx.supabase.co',
    anonKey: 'sb_publishable_bwTno53ZMTd2e5EDcrPw8g_mzpbmyBy'
  },

  // Publicaciones oficiales de X que se muestran incrustadas en
  // "Imágenes de la emergencia". Las fotos se cargan desde la cuenta de
  // cada institución, con su autor a la vista. Para añadir otra, copia el
  // enlace de la publicación.
  publicaciones: [
    {
      url: 'https://x.com/RobertoLuqueN/status/2136625217845768307',
      cuenta: 'Roberto Luque, presidente del COE Nacional',
      texto: 'Balance oficial de la emergencia en Esmeraldas y Atacames y acciones de respuesta.'
    }
  ],

  // Enlaces para donar desde el exterior (servicios de remesas de Banco Pichincha).
  // Aquí van solo los enlaces: ningún nombre ni número de cuenta personal.
  exterior: {
    eeuu: 'https://envios.pichincha.com/l/Cw3VBCbd',
    espana: 'https://www.pichinchaenvios.es/bancamovil'
  },

  // Dirección pública del sitio: se usa en los botones de compartir.
  url: 'https://sosesmeraldas.com/',

  // Repositorio público: se usa para enlazar el historial de cambios.
  repo: 'https://github.com/iLukas28/sos-esmeraldas',

  // Fecha del último corte de cifras de la emergencia (AAAA-MM-DD).
  cifrasAl: '2026-12-26'
};
