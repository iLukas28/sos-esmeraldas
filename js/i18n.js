/* Traducción al inglés.
   Solo se descarga cuando la página se abre en inglés (lo decide js/inicio.js). Reemplaza cada texto
   por su equivalente del diccionario, también los que el sitio escribe después.
   I18N.t('texto {n}', { n: 3 }) sirve para las frases con datos. */
window.I18N = (function () {
  'use strict';
  var lang = document.documentElement.lang === 'en' ? 'en' : 'es';

  var EN = {
    /* Cabecera y portada */
    'Ir a donar': 'Skip to donate',
    'Sitio en preparación.': 'Site in preparation.',
    'La cuenta bancaria que aparece es de ejemplo. Todavía no transfieras.': 'The bank account shown is a sample. Please do not transfer yet.',
    'La dirección de acopio es de ejemplo. Todavía no envíes víveres.': 'The drop-off address is a sample. Please do not send supplies yet.',
    'La cuenta bancaria y la dirección de acopio son de ejemplo. Todavía no transfieras ni envíes nada.': 'The bank account and the drop-off address are samples. Please do not transfer or send anything yet.',
    'Vista de ejemplo.': 'Sample view.',
    'Las donaciones y los gastos de esta vista son inventados para mostrar cómo se verá el sitio.': 'The donations and expenses in this view are made up to show how the site will look.',
    'Ver el sitio real': 'See the real site',
    'Qué pasa': 'What’s happening',
    'Víveres': 'Supplies',
    'Pedir ayuda': 'Ask for help',
    'Donantes': 'Donors',
    'Transparencia': 'Transparency',
    'Compartir': 'Share',
    'Ampliar foto: {d}': 'Enlarge photo: {d}',
    '{i} de {n}': '{i} of {n}',
    'Cerrar': 'Close',
    'Foto anterior': 'Previous photo',
    'Foto siguiente': 'Next photo',
    'Foto ampliada': 'Enlarged photo',
    'Entregas: así llega tu ayuda': 'Deliveries: how your help arrives',
    'Fotos de lo que ya se compró y se entregó con las donaciones.': 'Photos of what has already been bought and delivered with the donations.',
    '{n} fotos, desliza': '{n} photos, swipe',
    'Foto {i} de la entrega en {l}': 'Photo {i} of the delivery in {l}',
    'Contacto:': 'Contact:',
    'Donar ahora': 'Donate now',
    'Organiza:': 'Organized by:',
    'Ver cronología y cobertura de medios': 'See the timeline and media coverage',
    'Ver qué víveres recibimos': 'See which supplies we accept',
    'Barrios de Esmeraldas bajo el agua, vistos desde el aire.': 'Esmeraldas neighborhoods under water, seen from the air.',
    'Sigue la colecta en redes': 'Follow the fundraiser on social media',
    'Síguenos y comparte nuestras publicaciones: así llegan a más gente que puede ayudar.': 'Follow us and share our posts so they reach more people who can help.',
    'Seguir': 'Follow',
    '¿Donas desde el exterior?': 'Donating from abroad?',
    'Puedes enviar con los servicios de remesas de Banco Pichincha.': 'You can send through Banco Pichincha\'s remittance services.',
    'Desde Estados Unidos': 'From the United States',
    'El enlace abre el envío ya dirigido a una persona del equipo organizador.': 'The link opens the transfer already addressed to a member of the organizing team.',
    'Desde España': 'From Spain',
    'Regístrate en Pichincha Envíos y envía a la cuenta que aparece arriba.': 'Sign up at Pichincha Envíos and send to the account shown above.',
    'Después registra tu donación en el paso 2 con el número de envío.': 'Then register your donation in step 2 with the transfer number.',
    'Donar': 'Donate',
    'Emergencia por lluvias en Esmeraldas y Atacames, diciembre de 2026': 'Rain emergency in Esmeraldas and Atacames, Ecuador, December 2026',
    'Esmeraldas nos necesita hoy.': 'Esmeraldas needs us today.',
    'Las lluvias del 24 y 25 de diciembre sepultaron casas y desbordaron ríos. Hay familias que lo perdieron todo y duermen en albergues. Reunimos dinero para comprar agua, comida y abrigo, y publicamos aquí cada donación y cada factura.': 'The rains of December 24 and 25 buried homes and sent rivers over their banks. Families lost everything and are sleeping in shelters. We are raising money to buy water, food and bedding, and we publish every donation and every receipt here.',
    'Quiero donar': 'Donate now',
    'Ver en qué se gasta': 'See how it is spent',
    '¿Te afectaron las lluvias?': 'Were you affected by the rains?',
    'Pide ayuda aquí': 'Ask for help here',
    'Iniciativa ciudadana independiente. No es una entidad del Gobierno.': 'Independent citizen initiative. Not a government body.',
    'Recaudado y verificado': 'Raised and verified',
    'de {m}': 'of {m}',
    'de $10.000': 'of $10,000',
    'Faltan $10.000 para la meta': '$10,000 to goal',
    'Faltan {x} para la meta': '{x} to goal',
    'Meta alcanzada': 'Goal reached',
    'Aún no hay donaciones. La primera puede ser la tuya.': 'No donations yet. Yours can be the first.',
    'Última donación: {m} el {f}.': 'Latest donation: {m} on {f}.',
    'No pudimos cargar las cifras. Recarga la página en un momento.': 'We could not load the figures. Reload the page in a moment.',
    'Donaciones': 'Donations',
    'Gastado con factura': 'Spent, with receipts',
    'Saldo disponible': 'Available balance',
    'Cambiar a modo claro u oscuro': 'Switch between light and dark mode',

    /* Qué está pasando */
    'Qué está pasando': 'What is happening',
    'Esmeraldas lleva meses bajo lluvias asociadas al fenómeno de El Niño. En Navidad llegó lo peor: laderas que se vinieron abajo sobre barrios enteros y ríos fuera de su cauce. Cifras con corte al': 'Esmeraldas has endured months of rain linked to El Niño. The worst came at Christmas: hillsides collapsed onto whole neighborhoods and rivers left their banks. Figures as of',
    'personas fallecidas': 'people killed',
    'Por deslizamientos y colapso de viviendas el 25 de diciembre. Es el saldo oficial; El Universo reporta 18.': 'By landslides and collapsed homes on December 25. This is the official toll; El Universo reports 18.',
    'damnificados en la provincia': 'people left homeless in the province',
    'Acumulado desde el 29 de agosto, cuando se declaró la alerta roja por El Niño.': 'Running total since August 29, when the El Niño red alert was declared.',
    'personas afectadas': 'people affected',
    'En el mismo periodo, según la Secretaría de Gestión de Riesgos.': 'Over the same period, according to the national risk management agency.',
    'albergues abiertos': 'shelters open',
    'U. E. Margarita Cortés en Esmeraldas, con 115 personas la noche del 25, y un plantel en Atacames para 100.': 'Margarita Cortés school in Esmeraldas, with 115 people on the night of the 25th, and a school in Atacames with room for 100.',
    '34.806': '34,806',
    '17.255': '17,255',
    'Cómo llegamos hasta aquí': 'How we got here',
    '29 ago': 'Aug 29',
    'Alerta roja por El Niño.': 'El Niño red alert.',
    'Desde ese día se cuentan los afectados y damnificados de la provincia.': 'The province’s affected and homeless have been counted since that day.',
    '7 oct': 'Oct 7',
    'La provincia entra en emergencia.': 'The province declares an emergency.',
    'Las lluvias no dan tregua desde entonces.': 'The rains have not let up since.',
    '5 dic': 'Dec 5',
    'Se desbordan siete ríos.': 'Seven rivers overflow.',
    'El Teaone inunda el sector 50 Casas; hay vecinos evacuados en bote y otros esperan sobre los techos.': 'The Teaone floods the 50 Casas area; some residents are evacuated by boat while others wait on rooftops.',
    '24–25 dic': 'Dec 24–25',
    'La noche más dura.': 'The hardest night.',
    'Deslizamientos sepultan viviendas en El Embudo, Las Orquídeas, Colinas del Sol y San Pedro, en Esmeraldas, y en Súa, Atacames. En Las Orquídeas murieron nueve integrantes de una misma familia. La refinería suspende operaciones por la inundación.': 'Landslides bury homes in El Embudo, Las Orquídeas, Colinas del Sol and San Pedro, in Esmeraldas, and in Súa, Atacames. In Las Orquídeas nine members of one family died. The refinery halts operations because of flooding.',
    '26 dic': 'Dec 26',
    'Evacuación obligatoria.': 'Mandatory evacuation.',
    'Se desbordan los ríos Tigre y Atacames. El COE provincial ordena salir de las zonas de riesgo alto y ampliar los albergues. Hay 2.381 rescatistas desplegados y 2.500 kits de ayuda en camino.': 'The Tigre and Atacames rivers overflow. The provincial emergency committee orders people out of high-risk areas and more shelters opened. 2,381 responders are deployed and 2,500 aid kits are on the way.',
    'Reportes oficiales y cobertura': 'Official reports and coverage',
    'Más fotos y videos en la cobertura de los medios:': 'More photos and video in news coverage (in Spanish):',
    'En imágenes: la devastación por las lluvias': 'In pictures: the devastation left by the rains',
    'Yahoo Noticias, 26 de diciembre': 'Yahoo Noticias, December 26',
    'Con el agua hasta el cuello: fotos de las evacuaciones': 'Neck-deep in water: photos of the evacuations',
    'Primicias, 6 de diciembre': 'Primicias, December 6',
    'Ríos desbordados y labores de rescate': 'Overflowing rivers and rescue work',
    'Metro Ecuador, 26 de diciembre': 'Metro Ecuador, December 26',
    'Limpieza del lodo en Esmeraldas y Atacames': 'Clearing the mud in Esmeraldas and Atacames',
    'El Universo, 26 de diciembre': 'El Universo, December 26',
    '¿Estás en la zona y necesitas ayuda? Llama al': 'Are you in the area and need help? Call',
    'Ver la publicación de {c} en X': 'See the post by {c} on X',
    'Foto: {c}': 'Photo: {c}',

    /* En qué se usa */
    'En qué se usa tu aporte': 'How your donation is used',
    'Compramos lo que piden los albergues y las familias, lo entregamos en persona y subimos la factura. Nada se queda en gastos de administración.': 'We buy what shelters and families ask for, deliver it in person and upload the receipt. Nothing goes to administrative costs.',
    'Agua y alimentos': 'Water and food',
    'Agua segura, enlatados, arroz, granos y leche para niños.': 'Safe water, canned food, rice, beans and milk for children.',
    'Higiene': 'Hygiene',
    'Jabón, pañales, toallas sanitarias, cloro y papel higiénico.': 'Soap, diapers, sanitary pads, bleach and toilet paper.',
    'Abrigo': 'Bedding and clothes',
    'Colchonetas, cobijas, toldos contra mosquitos y ropa seca.': 'Sleeping mats, blankets, mosquito nets and dry clothes.',
    'Limpieza': 'Cleanup',
    'Palas, botas, escobas y carretillas para sacar el lodo de las casas.': 'Shovels, boots, brooms and wheelbarrows to clear mud out of homes.',
    'Transporte': 'Transport',
    'Otros': 'Other',

    /* Donar */
    'Cómo donar': 'How to donate',
    'Son dos pasos: transfieres a la cuenta y registras tu donación para que aparezca en la lista.': 'Two steps: transfer to the account, then register your donation so it appears on the list.',
    'Paso 1': 'Step 1',
    'Transfiere a esta cuenta': 'Transfer to this account',
    'Datos de ejemplo': 'Sample data',
    'Banco': 'Bank',
    'Tipo': 'Type',
    'Cuenta de ahorros': 'Savings account',
    'Número de cuenta': 'Account number',
    'Copiar': 'Copy',
    'Copiado': 'Copied',
    'Titular': 'Account holder',
    'Cédula': 'National ID',
    'Correo para la notificación': 'Email for the bank notice',
    'Cualquier monto ayuda. Guarda el comprobante: lo necesitas para el paso 2.': 'Any amount helps. Keep the receipt: you need it for step 2.',
    'Paso 2': 'Step 2',
    'Registra tu donación': 'Register your donation',
    'Tu nombre': 'Your name',
    'Mostrar mi donación como anónima': 'Show my donation as anonymous',
    'Monto en dólares': 'Amount in US dollars',
    'Fecha de la transferencia': 'Transfer date',
    'Número de comprobante': 'Receipt number',
    'Sale en el recibo de tu banco. Con ese número cotejamos el depósito.': 'It is on your bank receipt. We use that number to match the deposit.',
    'Foto o captura del comprobante': 'Photo or screenshot of the receipt',
    'recomendado': 'recommended',
    'Solo la ve el equipo organizador. Con ella confirmamos tu donación más rápido.': 'Only the organizing team sees it. It lets us confirm your donation faster.',
    'Celular o correo': 'Phone or email',
    'no se publica': 'not published',
    'Mensaje para Esmeraldas': 'Message for Esmeraldas',
    'opcional': 'optional',
    'Registrar mi donación': 'Register my donation',
    'Enviando…': 'Sending…',
    'Tu donación aparece en la lista cuando el equipo la confirma contra el estado de cuenta.': 'Your donation appears on the list once the team confirms it against the bank statement.',
    'Tu registro está listo': 'Your entry is ready',
    'Recibimos tu registro': 'We received your entry',
    'Gracias. Tu donación aparecerá en la lista cuando el equipo la confirme contra el estado de cuenta.': 'Thank you. Your donation will appear on the list once the team confirms it against the bank statement.',
    'No se pudo enviar el registro': 'The entry could not be sent',
    'Falló la conexión. Vuelve a intentarlo o envíanos este resumen por otro canal para que tu donación quede registrada.': 'The connection failed. Try again, or send us this summary another way so your donation is recorded.',
    'Un paso más: envíanos tu registro': 'One more step: send us your entry',
    'Mándanos este resumen junto con la foto de tu comprobante. Tu donación aparecerá en la lista cuando la confirmemos.': 'Send us this summary along with a photo of your receipt. Your donation will appear on the list once we confirm it.',
    'Sitio en preparación': 'Site in preparation',
    'Todavía no hay un canal activo para recibir registros, así que este no se envió a nadie. Puedes copiarlo y guardarlo.': 'There is no active channel for entries yet, so this one was not sent to anyone. You can copy and keep it.',
    'Enviar por WhatsApp': 'Send on WhatsApp',
    'Enviar por correo': 'Send by email',
    'Copiar registro': 'Copy entry',
    'Registrar otra donación': 'Register another donation',
    'Escribe tu nombre. Si marcas anónimo, no se publica.': 'Enter your name. If you choose anonymous, it is not published.',
    'Escribe el monto que transferiste, por ejemplo 25.': 'Enter the amount you transferred, for example 25.',
    'Elige la fecha de la transferencia.': 'Choose the transfer date.',
    'La fecha no puede ser futura.': 'The date cannot be in the future.',
    'Escribe el número de comprobante de tu banco.': 'Enter your bank receipt number.',
    'Déjanos un celular o correo por si hay dudas con el depósito.': 'Leave a phone or email in case we have questions about the deposit.',
    'El archivo pesa más de 5 MB. Sube una foto o una captura.': 'The file is larger than 5 MB. Upload a photo or a screenshot.',

    /* Víveres */
    'También recibimos víveres': 'We also accept supplies',
    'Si prefieres donar en especie, tráelo o envíalo al punto de acopio. Todo debe llegar nuevo, cerrado y con fecha de caducidad vigente.': 'If you prefer to give goods, bring or send them to the drop-off point. Everything must arrive new, sealed and within its expiry date.',
    'Agua embotellada o en botellón': 'Bottled water, any size',
    'Arroz, fideos, avena y granos secos': 'Rice, noodles, oats and dried beans',
    'Atún, sardina y otros enlatados': 'Tuna, sardines and other canned food',
    'Aceite, azúcar y sal': 'Cooking oil, sugar and salt',
    'Leche en polvo o de larga vida': 'Powdered or long-life milk',
    'Bebés y niños': 'Babies and children',
    'Pañales de todas las tallas': 'Diapers in every size',
    'Toallitas húmedas': 'Wet wipes',
    'Fórmula infantil sellada': 'Sealed infant formula',
    'Coladas y papillas': 'Baby cereal and purées',
    'Jabón, champú y pasta dental': 'Soap, shampoo and toothpaste',
    'Cepillos de dientes': 'Toothbrushes',
    'Toallas sanitarias': 'Sanitary pads',
    'Papel higiénico': 'Toilet paper',
    'Repelente de mosquitos': 'Mosquito repellent',
    'Abrigo y descanso': 'Bedding and clothes',
    'Cobijas y sábanas': 'Blankets and sheets',
    'Colchonetas': 'Sleeping mats',
    'Toldos contra mosquitos': 'Mosquito nets',
    'Ropa y zapatos en buen estado, limpios': 'Clean clothes and shoes in good condition',
    'Limpieza de casas': 'Home cleanup',
    'Palas y escobas': 'Shovels and brooms',
    'Botas de caucho y guantes': 'Rubber boots and gloves',
    'Cloro y desinfectante': 'Bleach and disinfectant',
    'Baldes y fundas de basura': 'Buckets and trash bags',
    'Lo que no podemos recibir': 'What we cannot accept',
    'Comida preparada, fresca o abierta': 'Cooked, fresh or opened food',
    'Productos caducados': 'Expired products',
    'Medicinas': 'Medicines',
    'Ropa rota o sucia': 'Torn or dirty clothes',
    'Dirección de ejemplo': 'Sample address',
    'Punto de acopio': 'Drop-off point',
    'Horario': 'Hours',
    'De 8:00 a 16:00': '8:00 am to 4:00 pm',
    'Por confirmar': 'To be confirmed',
    'Contacto': 'Contact',
    'Cómo llegar': 'Get directions',
    'Copiar dirección': 'Copy address',
    'Marca la caja con lo que contiene. Así se clasifica y sale más rápido hacia los albergues.': 'Label the box with its contents. That way it is sorted and sent to the shelters faster.',
    'Guayaquil': 'Guayaquil, Ecuador',

    /* Pedir ayuda */
    '¿Necesitas ayuda? Cuéntanos': 'Need help? Tell us',
    'Si tú o tu familia resultaron afectados, llena este formulario. Con lo que nos cuentes coordinamos que te lleguen recursos.': 'If you or your family were affected, fill in this form. We use what you tell us to get resources to you.',
    'Celular para contactarte': 'Phone number to reach you',
    'Cantón': 'Canton',
    'Otro': 'Other',
    'Personas en tu hogar': 'People in your household',
    'Barrio, dirección o referencia': 'Neighborhood, address or landmark',
    'Donde podamos encontrarte: barrio, calle, albergue o una referencia conocida.': 'Where we can find you: neighborhood, street, shelter or a well-known landmark.',
    '¿Qué necesitas con más urgencia?': 'What do you need most urgently?',
    'Agua y comida': 'Water and food',
    'Ropa y cobijas': 'Clothes and blankets',
    'Colchones': 'Mattresses',
    'Pañales y cosas de bebé': 'Diapers and baby items',
    'Sacar el lodo': 'Clearing out mud',
    'Dónde dormir': 'A place to sleep',
    'Cuéntanos tu situación': 'Tell us your situation',
    'Fotos': 'Photos',
    'opcional, hasta 4': 'optional, up to 4',
    'Fotos de tu casa o de los daños. Nos ayudan a entender qué hace falta.': 'Photos of your home or the damage. They help us understand what is needed.',
    '1 archivo listo para enviar': '1 file ready to send',
    '{n} fotos listas para enviar': '{n} photos ready to send',
    'Optimizando…': 'Optimizing…',
    ': {a} (antes {b}).': ': {a} (was {b}).',
    ': {a}.': ': {a}.',
    'Elige máximo 4 fotos.': 'Choose up to 4 photos.',
    'Enviar mi pedido de ayuda': 'Send my request for help',
    'Subiendo fotos…': 'Uploading photos…',
    'Recibimos tu pedido': 'We received your request',
    'Gracias por escribirnos, {n}. El equipo lo va a leer y te contactará al {c}. Si hay peligro inmediato, llama al 911.': 'Thank you for reaching out, {n}. The team will read it and contact you at {c}. If you are in immediate danger, call 911.',
    'No se pudo enviar tu pedido': 'Your request could not be sent',
    'Falló la conexión. Inténtalo de nuevo cuando tengas señal o envíanos este texto por otro canal.': 'The connection failed. Try again when you have signal, or send us this text another way.',
    'Un paso más: envíanos tu pedido': 'One more step: send us your request',
    'Mándanos este texto por WhatsApp y adjunta ahí tus fotos.': 'Send us this text on WhatsApp and attach your photos there.',
    'Todavía no hay un canal activo para recibir pedidos, así que este no se envió a nadie. Si necesitas ayuda urgente, llama al 911.': 'There is no active channel for requests yet, so this one was not sent to anyone. If you need urgent help, call 911.',
    'Copiar pedido': 'Copy request',
    'Enviar otro pedido': 'Send another request',
    'Escribe tu nombre.': 'Enter your name.',
    'Escribe un celular al que podamos llamarte.': 'Enter a phone number where we can call you.',
    'Escribe cuántas personas viven contigo, por ejemplo 4.': 'Enter how many people live with you, for example 4.',
    'Dinos dónde encontrarte: barrio, calle o albergue.': 'Tell us where to find you: neighborhood, street or shelter.',
    'Cuéntanos en unas líneas qué pasó y qué necesitas.': 'Tell us in a few lines what happened and what you need.',
    'Si hay peligro inmediato, llama al': 'If you are in immediate danger, call',
    'Tu pedido es privado.': 'Your request is private.',
    'Solo lo lee el equipo organizador. No se publica tu nombre, tu celular ni tus fotos.': 'Only the organizing team reads it. Your name, phone number and photos are never published.',
    'Te contactamos nosotros.': 'We contact you.',
    'Te escribimos o llamamos al número que dejes para coordinar la entrega.': 'We will text or call the number you leave to arrange delivery.',
    'La ayuda es gratis.': 'Help is free.',
    'Nunca te pediremos dinero, claves ni datos de tu banco.': 'We will never ask you for money, passwords or bank details.',

    /* Compartir */
    'Compartir también ayuda': 'Sharing helps too',
    'Si no puedes donar, comparte. Cada persona que ve esta página puede ser la que ayude a una familia.': 'If you cannot donate, share. Each person who sees this page could be the one who helps a family.',
    'Compartir enlace': 'Share link',
    'Copiar enlace': 'Copy link',
    'Compartir imagen': 'Share image',
    'Descargar imagen': 'Download image',
    'La imagen está pensada para historias de Instagram, WhatsApp y Facebook.': 'The image is sized for Instagram, WhatsApp and Facebook stories.',
    'Imagen para compartir en historias: SOS Esmeraldas, dona ahora': 'Image to share in stories: SOS Esmeraldas, donate now',
    'SOS Esmeraldas: es tiempo de ayudar. Dona, lleva víveres o comparte para apoyar a las familias afectadas por las inundaciones:': 'SOS Esmeraldas: it is time to help. Donate, bring supplies or share to support the families hit by the floods in Ecuador:',

    /* Donantes y transparencia */
    'Quiénes han donado': 'Who has donated',
    'Aquí aparece cada donación cuando el equipo la confirma contra el estado de cuenta.': 'Each donation appears here once the team confirms it against the bank statement.',
    'Aún no hay donaciones verificadas. Cuando llegue la primera, la verás aquí.': 'No verified donations yet. When the first one arrives, you will see it here.',
    'Ver todas las donaciones': 'See all donations',
    'Ver las {n} donaciones': 'See all {n} donations',
    '{n} donación verificada por {t}.': '{n} verified donation totaling {t}.',
    '{n} donaciones verificadas por {t}.': '{n} verified donations totaling {t}.',
    ' Hay {n} registro en verificación.': ' {n} entry is being verified.',
    ' Hay {n} registros en verificación.': ' {n} entries are being verified.',
    'Anónimo': 'Anonymous',
    'Transparencia: a dónde va cada dólar': 'Transparency: where every dollar goes',
    'Cada compra se publica con su factura. Puedes abrirla, revisarla y sumar tú mismo.': 'Every purchase is published with its receipt. You can open it, check it and add it up yourself.',
    'Recaudado': 'Raised',
    'Saldo por usar': 'Balance left',
    'Fecha': 'Date',
    'Qué se compró': 'What was bought',
    'Monto': 'Amount',
    'Factura': 'Receipt',
    'Ver factura': 'See receipt',
    'Factura de ejemplo': 'Sample receipt',
    'Factura pendiente': 'Receipt pending',
    'Entregado en {l}': 'Delivered at {l}',
    'Todavía no hay compras. La primera factura se publicará aquí el mismo día de la compra.': 'No purchases yet. The first receipt will be published here on the day of the purchase.',
    'Verificamos antes de publicar.': 'We verify before publishing.',
    'Una donación entra a la lista solo cuando aparece en el estado de cuenta.': 'A donation joins the list only once it shows on the bank statement.',
    'Factura por cada compra.': 'A receipt for every purchase.',
    'Si no hay factura, no se cuenta como gasto.': 'No receipt, no expense.',
    'Cuentas a la vista.': 'Open books.',
    'Recaudado, gastado y saldo se calculan solos con las donaciones confirmadas y las facturas publicadas.': 'Raised, spent and balance are calculated automatically from confirmed donations and published receipts.',
    'Quién está detrás': 'Who is behind this',
    'Organiza {n}.': 'Organized by {n}.',
    'Jóvenes que aman su tierrita': 'Young people who love their homeland',
    'Organiza {n}, desde {c}.': 'Organized by {n}, from {c}.',
    ' Escríbenos a {e}.': ' Write to us at {e}.',

    /* Pie */
    'Iniciativa ciudadana independiente, sin relación con el Gobierno ni con Banco Pichincha.': 'Independent citizen initiative, not affiliated with the government or with Banco Pichincha.',
    'Acceso del equipo': 'Team sign-in',
    'Fuentes de las cifras': 'Sources for the figures',
    'El Universo: efectivos, albergues y damnificados': 'El Universo: responders, shelters and people left homeless',
    'El Universo: evacuación obligatoria y barrios afectados': 'El Universo: mandatory evacuation and affected neighborhoods',
    'KCH FM: saldo oficial del COE Nacional': 'KCH FM: official toll from the national emergency committee',
    'El Comercio: suspensión de la refinería': 'El Comercio: refinery shutdown',
    'Metro Ecuador: ríos Tigre y Atacames': 'Metro Ecuador: Tigre and Atacames rivers',
    'Extra: deslave en Las Orquídeas': 'Extra: landslide in Las Orquídeas',
    'Primicias: inundaciones del 5 de diciembre': 'Primicias: the December 5 floods',
    'SOS Esmeraldas, inicio': 'SOS Esmeraldas, home',
    'Secciones': 'Sections',
    'Avance de la colecta': 'Fundraising progress',
    'Avance hacia la meta': 'Progress toward the goal',

    /* Fotos y publicaciones */
    'Barrios enteros bajo el agua tras el desbordamiento de los ríos.': 'Whole neighborhoods under water after the rivers overflowed.',
    'Militares y vecinos suben entre el lodo hacia la zona de un deslizamiento.': 'Soldiers and neighbors climb through the mud toward a landslide site.',
    'Vecinos remueven lodo y escombros con sus propias manos.': 'Neighbors clear mud and debris by hand.',
    'Familias con el agua a las rodillas en una calle inundada.': 'Families knee-deep in water on a flooded street.',
    'Una vía principal convertida en río.': 'A main road turned into a river.',
    'Balance oficial de la emergencia en Esmeraldas y Atacames y acciones de respuesta.': 'Official summary of the emergency in Esmeraldas and Atacames and the response.',
    'Roberto Luque, presidente del COE Nacional': 'Roberto Luque, head of the national emergency committee'
  };

  var TITULO_EN = 'SOS Esmeraldas | Help for families hit by the floods in Ecuador';
  var DESC_EN = 'Donate, bring supplies or ask for help. A citizen fundraiser for the floods and landslides in Esmeraldas, Ecuador. Every donation and every receipt is published.';

  function norm(s) { return String(s).replace(/\s+/g, ' ').trim(); }

  function t(es, vars) {
    var s = (lang === 'en' && EN[es]) || es, k;
    for (k in vars || {}) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }

  function texto(n) {
    var crudo = n.nodeValue, clave = norm(crudo), en = clave && EN[clave];
    if (en && en !== clave) n.nodeValue = crudo.match(/^\s*/)[0] + en + crudo.match(/\s*$/)[0];
  }
  var ATRIBUTOS = ['placeholder', 'aria-label', 'alt', 'title'];
  function atributos(e) {
    ATRIBUTOS.forEach(function (a) {
      var v = e.getAttribute && e.getAttribute(a), en = v && EN[norm(v)];
      if (en && en !== v) e.setAttribute(a, en);
    });
  }
  function omitir(n) {
    for (var p = n.parentNode; p && p.nodeType === 1; p = p.parentNode) {
      if (/^(SCRIPT|STYLE|PRE|TEXTAREA)$/.test(p.nodeName) || p.hasAttribute('data-sin-traducir')) return true;
    }
    return false;
  }
  function recorrer(raiz) {
    if (raiz.nodeType === 3) { if (!omitir(raiz)) texto(raiz); return; }
    if (raiz.nodeType !== 1) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null), n, lista = [];
    while ((n = w.nextNode())) lista.push(n);
    lista.forEach(function (x) { if (!omitir(x)) texto(x); });
    atributos(raiz);
    raiz.querySelectorAll('[placeholder],[aria-label],[alt],[title]').forEach(atributos);
  }

  if (lang === 'en') {
    document.title = TITULO_EN;
    var d = document.querySelector('meta[name="description"]');
    if (d) d.setAttribute('content', DESC_EN);
    var empezar = function () {
      recorrer(document.body);
      new MutationObserver(function (cambios) {
        cambios.forEach(function (c) {
          if (c.type === 'characterData') { if (!omitir(c.target)) texto(c.target); }
          else c.addedNodes.forEach(recorrer);
        });
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    };
    /* Este archivo puede llegar antes de que el navegador termine de leer la página. */
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', empezar); else empezar();
  }

  return { lang: lang, loc: lang === 'en' ? 'en-US' : 'es-EC', t: t };
})();
/* Avisa a la página que el diccionario ya está. */
window.I18N_PENDIENTE = false;
document.dispatchEvent(new Event('i18n-listo'));

