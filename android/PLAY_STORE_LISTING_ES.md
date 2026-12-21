# Borrador de ficha de Google Play — Cześć Amigo

Estado: borrador de trabajo. No enviar a revisión hasta completar la lista de bloqueos técnicos, legales y de cuenta de `android/GOOGLE_PLAY_RELEASE.md`.

## Nombre de la aplicación

Cześć Amigo: Aprende polaco

## Descripción breve

Aprende polaco desde cero con cursos, misiones, audio y cultura de Polonia.

## Descripción completa

Aprende polaco paso a paso y descubre cómo desenvolverte en situaciones de la vida cotidiana en Polonia.

Cześć Amigo está pensada para hispanohablantes que quieren empezar a aprender polaco y avanzar con explicaciones claras en español.

QUÉ ENCONTRARÁS

• Cursos de polaco organizados por niveles A0–B2.
• Vocabulario y gramática con ejemplos en polaco y español.
• Audios para escuchar palabras, conjugaciones y frases.
• Misiones prácticas inspiradas en situaciones cotidianas: pedir en una cafetería, buscar vivienda, viajar en tren y desenvolverte en el trabajo.
• Práctica oral opcional mediante el reconocimiento de voz compatible con tu dispositivo.
• Un pasaporte interactivo para explorar ciudades, regiones y cultura de Polonia.
• Seguimiento de tu aprendizaje mediante XP, niveles y logros.
• Acceso básico sin cuenta y sincronización de progreso cuando configuras una cuenta.

APRENDE A TU RITMO

Escucha, repite, practica y vuelve a las lecciones cuando lo necesites. La práctica oral depende de la disponibilidad y los permisos del servicio de reconocimiento de voz de tu dispositivo. Puedes utilizar las actividades táctiles si prefieres no activar el micrófono.

Cześć Amigo es un recurso educativo independiente. Los niveles, XP, insignias y certificados internos no equivalen a titulaciones oficiales ni acreditan por sí mismos un nivel lingüístico.

Contacto: nexplo.contact@gmail.com

## Configuración pendiente en Play Console

No completar por inferencia; confirmar en la cuenta del desarrollador:

- Categoría: Educación (propuesta).
- Idioma predeterminado de la ficha: español (propuesta).
- Países de distribución: decidir.
- Público objetivo y edades: seleccionar según la política real de cuentas, micrófono y servicios externos; revisar las reglas de Families si se incluye a menores.
- Anuncios: actualmente no se ha detectado una integración publicitaria activa en la app Android. Declarar únicamente el comportamiento del paquete que se suba.
- Clasificación de contenido: completar el cuestionario oficial.
- Data safety: declarar el tratamiento de datos de cuenta, correo, progreso sincronizado, datos técnicos de proveedores y reconocimiento de voz conforme al paquete y SDK reales.
- Política de privacidad: URL pública, revisada y definitiva: https://heverhumo-cpu.github.io/privacidad.html
- Contacto de soporte: confirmar que el correo publicado se atiende.
- App access: indicar cómo revisará Google las funciones protegidas por cuenta, si las hay.
- Declaración de permisos: explicar RECORD_AUDIO y el reconocimiento de voz del sistema Android.

## Recursos gráficos que exige preparar/revisar

- Icono de tienda de 512 × 512 px, PNG de alta calidad, sin transparencia.
- Imagen destacada de 1024 × 500 px.
- Capturas reales de la app en teléfonos Android; no usar mockups que muestren funciones no disponibles.
- Capturas recomendadas: Inicio, Curso A0, una lección interactiva, verbos frecuentes con audio, misión, Pasaporte con la silueta correcta y perfil/progreso.
- Confirmar que Alex, el icono y las capturas corresponden a la misma identidad visual publicada.

## Revisión antes de enviar

- [ ] Instalar y probar el APK Play firmado en un dispositivo real.
- [ ] Confirmar que el certificado SHA-256 de carga coincide con Play Console.
- [ ] Subir el AAB reconstruido desde el commit más reciente.
- [ ] Completar Data safety y clasificación de contenido.
- [ ] Revisar política de privacidad y términos con asesoría competente en Polonia/EEE.
- [ ] Confirmar público objetivo, permisos y acceso de revisión.
- [ ] Preparar icono, imagen destacada y capturas reales.
- [ ] Completar la verificación de la cuenta y los requisitos de pruebas que muestre Play Console.
- [ ] Revisar el informe de pre-lanzamiento de Play antes de producción.
