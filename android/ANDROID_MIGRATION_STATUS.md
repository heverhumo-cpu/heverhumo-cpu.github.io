# Estado de Android

Actualizado: 21 de diciembre de 2026.

## Arquitectura verificada

- La aplicación Android actual es un contenedor híbrido con Kotlin y WebView.
- MainActivity.kt carga la experiencia web publicada mediante SITE_URL?app=android.
- La web es la fuente principal de pantallas, cursos, misiones, pasaporte, cuenta, progreso y reproducción de audio.
- Los builds actuales ya no duplican dentro del APK los WAV del sitio: la tarea anterior añadía aproximadamente 68 MB que el WebView no utilizaba. Los audios web siguen bajo la política de red y caché del Service Worker.
- Kotlin aporta puentes para reconocimiento de voz, hápticos, notificaciones y navegación.
- Hay dos variantes: play, sin actualizador externo y sin REQUEST_INSTALL_PACKAGES; direct, con actualizador de GitHub Releases y permiso de instalación externa.
- No es correcto describir el proyecto actual como una aplicación enteramente nativa Jetpack Compose. Las dependencias Compose, DataStore y Room presentes en Gradle no demuestran que las pantallas principales estén implementadas con esas tecnologías.

## Permisos y reconocimiento de voz

El manifiesto declara:
- INTERNET
- RECORD_AUDIO
- POST_NOTIFICATIONS
- VIBRATE
- REQUEST_INSTALL_PACKAGES

El permiso de micrófono se solicita al iniciar una práctica oral. El puente Kotlin usa SpeechRecognizer y entrega una transcripción a la capa web. Esa transcripción sirve para comprobar coincidencias de texto; no certifica pronunciación, acento ni fluidez. El reconocimiento puede depender de servicios y políticas del proveedor instalado en Android.

## Progreso y sincronización

- La experiencia web guarda el progreso local en localStorage.
- La web incluye sincronización con Supabase cuando el usuario inicia sesión y el servicio está configurado.
- No se ha verificado una base de datos Android nativa DataStore/Room como fuente principal del progreso.
- La persistencia, restauración, conflictos y sincronización entre dispositivos deben probarse dentro del WebView, no deducirse de las dependencias Gradle.

## Verificaciones automatizadas

En el commit 70955e4a165de94aff8e783b2b1361cad17c99e0 terminaron correctamente:
- Android web-experience build.
- Validate curriculum and audio.
- pages build and deployment.

Los manifiestos de audio web contienen 163 entradas de diálogos y 719 de vocabulario. Se comprobó que las 882 rutas apuntan a archivos existentes en el árbol Git del commit auditado. Esta comprobación valida existencia de archivos, no que cada grabación se haya escuchado y contrastado manualmente con su frase.

## Bloqueos antes de producción

1. Verificar que playRelease genera com.heverhumo.cesciamigo y que directRelease genera com.heverhumo.cesciamigo.direct.
2. Configurar firma segura y generar AAB firmado.
3. Revisar privacidad y declaraciones de Google Play conforme a los permisos reales, especialmente micrófono, notificaciones e instalación de paquetes.
4. Completar pruebas funcionales en dispositivos físicos: navegación, voz, audios, progreso, cierre/reinicio, modo avión, actualizaciones y accesibilidad.
5. Verificar la cobertura y correspondencia semántica de todos los audios; no basta con que los WAV existan.
6. Revisar la experiencia de cuenta, sincronización y eliminación de datos desde el contenedor Android.
7. Confirmar estrategia offline y comportamiento cuando el sitio remoto no está disponible.

## Límites conocidos

- El reconocimiento de voz devuelve texto; no realiza evaluación fonética.
- El contenedor depende de la web publicada para cargar la experiencia principal.
- El progreso web se almacena en el origen del sitio y no se comparte automáticamente con otros navegadores o dispositivos sin iniciar sesión y sincronizar.
- Los workflows verdes no sustituyen las pruebas en un teléfono real.
- La variante playRelease debe usar com.heverhumo.cesciamigo; directRelease usa com.heverhumo.cesciamigo.direct. Ambas variantes debug añaden .debug.

## Política de entrega

No declarar la APK lista para producción ni compartirla como versión final hasta resolver los bloqueos anteriores y completar las pruebas físicas.
