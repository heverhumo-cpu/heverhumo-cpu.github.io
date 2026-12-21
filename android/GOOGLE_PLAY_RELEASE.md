# Preparación de publicación en Google Play

La aplicación usa el identificador permanente `com.heverhumo.cesciamigo`. No lo cambies después de publicar la primera versión.

## Estado técnico verificado — 21 de diciembre de 2026

- El workflow de publicación restaura la clave JKS de carga desde GitHub Actions Secrets. No se necesita generar otra clave ni compartir contraseñas.
- Ejecución más reciente correcta: [Android release bundle #50780560360](https://github.com/heverhumo-cpu/heverhumo-cpu.github.io/actions/runs/50780560360).
- Commit empaquetado: `cdd0bcce11f3fb64113655e28719e3c4bd1f854e`.
- Artefacto: `czesc-amigo-signed-android` (Artifact ID `17429220956`), disponible hasta el 21 de marzo de 2027.
- Contiene `app-play-release.aab`, `app-play-release.apk` y `app-direct-release.apk`.
- El workflow validó el application ID Play `com.heverhumo.cesciamigo`, el ID direct `com.heverhumo.cesciamigo.direct`, el SDK objetivo 36, la firma APK/AAB y que la variante Play no declare `REQUEST_INSTALL_PACKAGES`.
- SHA-256 del certificado de carga observado: `50ae0fdfd921629fa6e5d92b6f723c03751725d99dba174bf06f14b9d133a844`. Comparar con el certificado de carga registrado en Play Console.
- La clave privada permanece fuera del repositorio y no debe enviarse por chat ni añadirse a Git.

## Descargar y probar

1. Abrir la ejecución más reciente enlazada arriba.
2. Descargar el artefacto `czesc-amigo-signed-android`.
3. Extraer `app-play-release.apk` para instalar y probar en un teléfono físico.
4. Para Play Console, usar únicamente `app-play-release.aab`. No subir el APK ni el paquete `direct`.
5. Seguir `android/DEVICE_RELEASE_QA.md` y registrar los resultados.

## Variantes de distribución

- `playRelease`: application ID `com.heverhumo.cesciamigo`; no incluye el actualizador externo ni el permiso de instalación de paquetes. Google Play gestiona las actualizaciones.
- `directRelease`: application ID `com.heverhumo.cesciamigo.direct`; conserva el actualizador de GitHub Releases. No subir este APK a Play Console.
- La app Android es un contenedor híbrido WebView con integración nativa. La experiencia educativa principal se sirve desde GitHub Pages; no es una app íntegramente nativa Compose.

## Pendientes que requieren acción fuera del repositorio

### En el teléfono
- Instalar el APK Play y probar inicio, navegación, cursos, XP, audio, micrófono, permisos, sesión, sincronización, recordatorios y modo avión.
- Verificar continuidad de datos al actualizar una versión anterior.
- No declarar una prueba física superada hasta registrar el modelo, Android y resultados.

### En Google Play Console
- Confirmar que el SHA-256 del certificado de carga coincide con el registrado.
- Completar verificación de identidad de la cuenta y cualquier requisito de pruebas cerradas.
- Completar Data safety, acceso a micrófono, audiencia, clasificación de contenido y anuncios según el comportamiento real.
- Añadir la ficha, icono 512×512, imagen destacada 1024×500 y capturas reales.
- Subir el AAB de este commit o uno reconstruido desde un commit posterior; revisar el informe de pre-lanzamiento antes de producción.

### Privacidad, contratos y operación
- No publicar los borradores legales como definitivos: faltan bases jurídicas, conservación, inventario contractual de proveedores/transferencias y revisión profesional para Polonia/EEE.
- Confirmar titular, correo y dirección postal profesional o canal postal válido que el responsable acepte hacer público. No publicar domicilio residencial sin decisión expresa.
- Verificar DPA, subencargados, ubicaciones y retención para Supabase, GitHub Pages, jsDelivr/unpkg y motores de reconocimiento de voz.
- Confirmar que GitHub Pages es compatible con el modelo de servicio previsto; migrar hosting si el uso comercial no encaja en sus condiciones.
- Mantener desactivados anuncios, analítica y pagos hasta cerrar las revisiones legales y de consentimiento.

## Regla de salida

Un AAB firmado significa que el paquete superó las verificaciones técnicas automatizadas. No significa que se haya probado en un teléfono, que el certificado esté aceptado por Play Console, que la ficha esté aprobada o que los documentos legales cumplan la normativa. No enviar a producción hasta cerrar todos los puntos bloqueantes.


## Reconstrucción final de candidato — 21 de diciembre de 2026

Se ha actualizado el formulario de registro para exigir una declaración expresa de edad mínima de 16 años y aceptación separada de los términos. La declaración es personal y no constituye verificación documental. El sitio web publica esta aclaración en privacidad y términos. Se ha vuelto a ejecutar la suite de privacidad y currículo/audio en el commit `c952f2880c759182e677e07fc9c0035215324a81`, ambas con resultado correcto. GitHub Pages está terminando la publicación de ese commit.

Se solicita una reconstrucción firmada desde el commit más reciente para que el artefacto de prueba quede alineado con el estado de publicación actual. Esta reconstrucción no reemplaza la prueba manual en un dispositivo.


El inventario interno para preparar Data safety está en `docs/PLAY_DATA_SAFETY_WORKSHEET.md`. No es una respuesta aprobada para Play Console; deben verificarse los SDK y los proveedores de voz antes de completar el formulario.


Último artefacto firmado: SHA-256 del ZIP `c7027b432ec98255617a28d2ea09375afc56ab98d1048918155088748fb2acc8`. Tamaño del artefacto ZIP: 8.725.196 bytes. Artifact ID `17429220956`; disponible hasta el 21 de marzo de 2027. La suma corresponde al ZIP de GitHub Actions, no al hash individual del AAB.
