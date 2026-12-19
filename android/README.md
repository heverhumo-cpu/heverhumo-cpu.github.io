# Cześć Amigo — Android nativo

Aplicación Android nativa en Kotlin + Jetpack Compose. No utiliza WebView ni envuelve la web existente.

## Identidad técnica
- Application ID: `com.heverhumo.cesciamigo`
- Namespace: `com.heverhumo.cesciamigo`
- Min SDK: 26
- Compile/Target SDK: 36
- Java: 17

## Funciones implementadas en el código
- Navegación nativa: Inicio, Misiones, Cursos, Biblioteca, Pasaporte y Perfil.
- Mascota Álex e ilustraciones de las misiones empaquetadas en los builds de CI.
- Catálogo nativo de cursos A0, A1, A2, B1 y B2, extraído de las fuentes curriculares originales y validado antes de exportarlo.
- Seis unidades por nivel, tres lecciones por unidad; vocabulario, explicaciones, ejemplos y preguntas de práctica.
- Pronunciación mediante grabaciones locales y el motor de voz polaco instalado en Android como alternativa.
- Misiones guiadas y práctica oral mediante el reconocedor de voz del sistema Android.
- Persistencia local de XP y lecciones/misiones completadas con DataStore; una recompensa por contenido completado.

## Generación local
Antes de abrir o compilar el proyecto, desde la raíz del repositorio ejecuta:

```bash
node android/scripts/export-curriculum.mjs
node android/scripts/download-visual-assets.mjs
node android/scripts/download-dialog-audio.mjs
```

Esto genera el JSON del currículo en `android/app/src/main/assets/`, descarga las ilustraciones y prepara los audios. GitHub Actions ejecuta estos pasos automáticamente antes de compilar.

Abre `android/` en Android Studio con Android SDK 36 y JDK 17. Para CI se utiliza Gradle 8.13.

## Voz y privacidad
La práctica oral abre el reconocedor de voz disponible en Android mediante `RecognizerIntent`. La app no declara el permiso directo `RECORD_AUDIO` ni graba audio en segundo plano: el servicio de reconocimiento del sistema gestiona la captura y puede procesar el audio según el proveedor, sus ajustes y su política de privacidad. La transcripción es orientativa; no mide fonética, acento ni fluidez. La pronunciación de las frases utiliza audios empaquetados y, cuando falta una grabación, TextToSpeech del sistema. La disponibilidad de una voz polaca depende del dispositivo.

No hay anuncios ni analítica en la aplicación Android actual.

## Aún no declarar listo para producción
Antes de producción se deben verificar:
- Compilación y tests verdes en el commit final, APK descargable e instalación en dispositivos físicos.
- Pruebas completas de navegación, respuestas, XP, reinicio, accesibilidad y modo avión.
- Sincronización de cuenta y progreso con Supabase (todavía no conectada en la app Android).
- Revisión legal de privacidad, tratamiento de datos, proveedores y políticas de Google Play.
- Keystore de carga privado, AAB firmado y pruebas de publicación en Play Console.

La compilación de CI no sustituye las pruebas en teléfonos reales ni la revisión de Google Play.
