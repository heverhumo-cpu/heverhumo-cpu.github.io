# Cześć Amigo para Android

## Arquitectura actual

La aplicación Android actual es un **contenedor Android híbrido basado en WebView**, no una aplicación de pantallas nativas Jetpack Compose. MainActivity.kt crea un WebView y carga la experiencia web publicada en SITE_URL?app=android. La web es la fuente principal de navegación, cursos, misiones, pasaporte, perfil y estilos.

Kotlin aporta integración con Android:
- Reconocimiento de voz del sistema mediante SpeechRecognizer y un puente JavaScript.
- Solicitud del permiso RECORD_AUDIO cuando el usuario inicia una práctica oral.
- Hápticos, notificaciones y navegación del sistema.
- Descarga y gestión de actualizaciones de GitHub Releases únicamente en la variante direct. La variante play deja las actualizaciones en manos de Google Play.

Por tanto, el contenido web necesita conexión para cargarse inicialmente y sus capacidades sin conexión dependen del Service Worker, la caché del navegador y los recursos que ya se hayan descargado. No debe describirse como una app totalmente nativa ni atribuirle pantallas Compose que no están implementadas.

## Identidad y compilación

- Namespace y application ID base: com.heverhumo.cesciamigo.
- Min SDK: 26.
- Compile SDK / Target SDK: 36.
- Java: 17.
- Hay dos variantes de distribución: play (Google Play) y direct (APK directo). Play usa el identificador permanente com.heverhumo.cesciamigo y no incluye el actualizador externo ni el permiso REQUEST_INSTALL_PACKAGES. Direct usa com.heverhumo.cesciamigo.direct y conserva el actualizador de GitHub Releases. Las variantes debug añaden además el sufijo .debug.
- La variante release requiere configurar la firma mediante variables de entorno; no se deben guardar keystores ni contraseñas en el repositorio. El workflow de publicación verifica la firma y confirma que el paquete Play mantiene `com.heverhumo.cesciamigo`.

## Permisos y voz

El manifiesto declara INTERNET, RECORD_AUDIO, POST_NOTIFICATIONS, VIBRATE y REQUEST_INSTALL_PACKAGES. El permiso de micrófono se solicita al comenzar el reconocimiento oral. La aplicación no debe describirse como una app que no declara RECORD_AUDIO.

El reconocimiento devuelve una transcripción del servicio disponible en el dispositivo; no mide con precisión fonética el acento ni la pronunciación. El tratamiento del audio puede depender del proveedor de reconocimiento y de sus políticas. Hay que mantener esta información alineada con la política de privacidad y las declaraciones de Google Play.

## Progreso y cuentas

El progreso de la experiencia web se guarda en el almacenamiento local del navegador (localStorage). La web incluye una integración de cuentas con Supabase para restaurar y sincronizar progreso cuando el usuario inicia sesión y la configuración del servicio está disponible. Esto no equivale a una base de datos Android nativa con DataStore o Room: esas dependencias están declaradas en Gradle, pero el flujo principal que carga MainActivity es el WebView.

La sincronización y la recuperación de progreso deben probarse tanto en web como dentro del contenedor Android. No asumir que una sesión o progreso local se comparte automáticamente entre navegadores o dispositivos.

## Desarrollo y generación de recursos

Desde la raíz del repositorio:

```bash
node android/scripts/export-curriculum.mjs
node android/scripts/download-visual-assets.mjs
```

Estos scripts preparan el currículo y las ilustraciones nativas. La interfaz activa es un WebView y reproduce los audios publicados en la web, donde el Service Worker aplica la política de red y caché. Por eso los WAV del catálogo web no se duplican dentro del APK: la antigua tarea de empaquetarlos generaba unos 68 MB de recursos que el WebView no utilizaba. El script download-dialog-audio.mjs se conserva para una futura integración nativa, pero no forma parte de los builds actuales.

## Antes de publicar

- Resolver el identificador de paquete definitivo y retirar el sufijo .debug de la variante publicable.
- Configurar firma segura y generar un AAB firmado.
- Revisar los permisos y las declaraciones de privacidad según el comportamiento real.
- Probar navegación, micrófono, audios, progreso, sincronización, actualizaciones, modo avión y accesibilidad en teléfonos físicos.
- Confirmar que la experiencia web no depende de recursos remotos que deban estar disponibles sin conexión.
- Completar la revisión legal y de Google Play.

Una compilación verde de CI no sustituye las pruebas en dispositivos físicos ni demuestra que el paquete esté listo para publicación.
