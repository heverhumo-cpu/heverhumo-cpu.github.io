# Preparación de publicación en Google Play

La aplicación usa el identificador permanente `com.heverhumo.cesciamigo`. No lo cambies después de publicar la primera versión.

## Estado verificado el 21 de diciembre de 2026

- La clave JKS de carga ya está configurada como secretos de GitHub Actions; el workflow restauró el almacén y validó alias y contraseña.
- Ejecución de publicación correcta: [Android release bundle #3](https://github.com/heverhumo-cpu/heverhumo-cpu.github.io/actions/runs/50775663010).
- Se generaron el AAB de Play, el APK de Play y el APK directo. Los tres se incluyeron en el artefacto `czesc-amigo-signed-android`.
- El workflow validó `com.heverhumo.cesciamigo`, la firma APK v2 y la firma del AAB. También confirmó que APK Play y APK directo usan el mismo certificado de carga.
- SHA-256 del certificado de carga observado en el build: `50ae0fdfd921629fa6e5d92b6f723c03751725d99dba174bf06f14b9d133a844`. Debe compararse con el certificado de carga registrado en Play Console; la firma criptográfica correcta no demuestra por sí sola que Google Play ya lo haya registrado.
- El artefacto está disponible hasta el 21 de marzo de 2027. La compilación corresponde al commit `0d727cb70c5d651d5941ff6123f7583290e4d92a`; debe generarse otro paquete desde el último commit antes de subirlo a Play.
- La clave privada y sus contraseñas nunca deben subirse al repositorio.

## Configurar la clave de carga

Crea una clave de carga en un equipo de confianza con Java/Android Studio y conserva dos copias de seguridad cifradas fuera de GitHub. No compartas el archivo ni sus contraseñas en el chat. Ejemplo de generación (ejecutar localmente y guardar las contraseñas en un gestor seguro):

```bash
keytool -genkeypair -v -keystore czesc-amigo-upload.jks -alias czesc-amigo-upload -keyalg RSA -keysize 2048 -validity 10000
```

Elige una contraseña fuerte para el almacén y otra para la clave. No pierdas esta clave: futuras actualizaciones deben seguir firmándose con la misma clave de carga registrada en Play Console.

Añade estos cuatro GitHub Actions Secrets en Settings → Secrets and variables → Actions:

- `ANDROID_KEYSTORE_BASE64`: contenido Base64 del archivo JKS.
- `ANDROID_KEYSTORE_PASSWORD`: contraseña del almacén.
- `ANDROID_KEY_ALIAS`: alias de la clave.
- `ANDROID_KEY_PASSWORD`: contraseña de la clave.

En Linux/macOS, el valor Base64 se obtiene con:

```bash
base64 -w 0 czesc-amigo-upload.jks
```

En macOS, usa `base64 czesc-amigo-upload.jks | tr -d '\\n'`. En Windows PowerShell:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes('czesc-amigo-upload.jks'))
```

Después ejecuta manualmente el workflow **Android release bundle** desde GitHub Actions o crea un tag `android-v1.0.0`. Descarga el artefacto `czesc-amigo-signed-android`. Contiene el AAB de Play firmado, el APK de Play firmado y el APK directo firmado.

## Bloqueos técnicos detectados en el build actual

- La variante `playRelease` utiliza el identificador permanente `com.heverhumo.cesciamigo`; la variante `directRelease` usa `com.heverhumo.cesciamigo.direct`. Antes de publicar, verificar el application ID del AAB final y probar la instalación/actualización.
- La variante `play` desactiva el actualizador de GitHub y elimina `REQUEST_INSTALL_PACKAGES` del manifiesto combinado. La variante `direct` mantiene el actualizador externo para APK distribuidos directamente.
- MainActivity contiene el actualizador externo, pero solo se activa en la variante `direct`. La variante `play` lo desactiva y elimina `REQUEST_INSTALL_PACKAGES`; las actualizaciones de la versión Play quedan a cargo de Google Play.
- El workflow genera un AAB y APK Play para Google Play, y por separado publica el APK `direct` en GitHub Releases para instalaciones directas. Ese APK directo no es el paquete que se debe subir a Play Console.

## Antes de enviar a revisión

No publicar hasta completar y verificar:

1. Pruebas funcionales en dispositivos Android reales, incluida la versión mínima compatible.
2. Contenido A0–B2, misiones, audios e imágenes con sus licencias y atribuciones.
3. Inicio de sesión, sincronización, funcionamiento sin conexión y eliminación de cuenta/datos.
4. Política de privacidad pública y formulario Data safety coherente con el comportamiento real y todos los SDK.
5. Firma verificada automáticamente: el workflow comprueba el identificador de paquete Play y valida la firma del APK y del AAB antes de publicar los artefactos.
6. Confirmar que Play Console acepta la clave de carga y que la cuenta ha terminado la verificación de identidad.
7. Ficha de Play Store, capturas, icono, clasificación de contenido y declaración de anuncios.
8. Prueba cerrada y demás requisitos que Play Console muestre para esta cuenta.

La generación de un AAB no equivale a aprobación de Google Play ni significa que la aplicación esté lista para producción.
