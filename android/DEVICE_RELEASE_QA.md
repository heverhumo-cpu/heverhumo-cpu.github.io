# Prueba manual de prepublicación — Cześć Amigo Android

**Objetivo:** comprobar el paquete Play firmado en un teléfono físico antes de enviar el AAB a Google Play.

**Candidato web/legal vigente:** commit `c1a8d7392ce1c89ee14b4b8e93dfa1346505852d`. En este commit se corrigió el intercambio de contenidos entre `privacidad.html` y `terminos.html`; GitHub Pages y la compilación Android web-experience finalizaron correctamente. La compilación firmada anterior (#50782475156) corresponde a un commit anterior. Se ha solicitado una nueva compilación Android firmada mediante este cambio en la guía; sustituye las referencias de abajo por el nuevo run/artifact cuando termine correctamente. No instalar el paquete anterior como candidato final.

## Paquete de prueba

- Workflow: Pendiente: enlazar aquí la ejecución de Android release bundle generada desde el commit final.
- Artefacto: `czesc-amigo-signed-android`
- Instalar `app-play-release.apk`, no el APK `direct` ni el APK `debug`.
- Application ID esperado: `com.heverhumo.cesciamigo`.
- El APK Play no debe solicitar permiso para instalar paquetes externos. Sus actualizaciones corresponden a Google Play.

## Preparación

1. Descargar el artefacto `czesc-amigo-signed-android` desde la ejecución de Android release bundle enlazada arriba y extraer el ZIP.
2. En el teléfono, permitir temporalmente la instalación desde el gestor de archivos utilizado, si Android lo solicita.
3. Instalar `app-play-release.apk`. Si ya existe una versión con el mismo application ID, actualizarla sin borrar los datos para comprobar continuidad.
4. Abrir la app con conexión Wi-Fi y luego repetir las pruebas principales con datos móviles si es posible.
5. No utilizar cuentas personales para probar eliminación. Para cuenta/sincronización, usar una cuenta de prueba controlada por el titular.

## Casos de prueba

### Inicio y navegación
- [ ] La app abre sin pantalla blanca, cierre inesperado ni mensaje de error.
- [ ] Alex y los iconos se ven correctamente.
- [ ] Inicio, Cursos, Misiones, Pasaporte, Perfil y Centro de práctica abren.
- [ ] El botón atrás de Android vuelve a la pantalla anterior sin cerrar inesperadamente la app.
- [ ] Los enlaces externos se abren fuera de la app; la navegación interna permanece en Cześć Amigo.

### Cursos y progreso
- [ ] Abrir A0 y completar una lección.
- [ ] Las tarjetas explicativas avanzan y retroceden correctamente.
- [ ] Respuestas correctas/incorrectas muestran la retroalimentación esperada.
- [ ] XP aumenta una sola vez al completar la actividad.
- [ ] Salir y volver a entrar conserva el progreso local.
- [ ] Probar A1 y al menos una lección de A2/B1/B2.

### Audio
- [ ] Reproducir palabras, frases y verbos frecuentes.
- [ ] Confirmar que el audio corresponde al texto visible y no reproduce una frase diferente.
- [ ] Detener audio y cambiar de pantalla; el audio anterior no debe continuar inesperadamente.
- [ ] Probar la misión de cafetería y comprobar que la voz de la camarera coincide con el diálogo.
- [ ] Si un audio falla, anotar la frase exacta, la pantalla y si había conexión.

### Micrófono y permisos
- [ ] Iniciar una práctica oral: Android debe pedir permiso de micrófono solo al utilizar esa función.
- [ ] Conceder permiso y comprobar que aparece el estado de escucha y una transcripción.
- [ ] Rechazar permiso y confirmar que la app no se bloquea y permite la alternativa táctil.
- [ ] Repetir después de denegar el permiso y comprobar el comportamiento de Android.
- [ ] Probar con conexión y, si el motor lo permite, sin conexión. No asumir que el reconocimiento es siempre local.

### Cuenta y sincronización
- [ ] Crear/iniciar sesión con una cuenta de QA (no la cuenta personal principal).
- [ ] Completar una actividad y comprobar que el progreso sincroniza.
- [ ] Cerrar sesión y volver a iniciar.
- [ ] Comprobar la restauración del progreso.
- [ ] No probar eliminación de cuenta en la cuenta personal; las pruebas negativas de eliminación deben hacerse con QA desechable.

### Notificaciones y recordatorios
- [ ] Activar un recordatorio y conceder permiso de notificaciones si Android lo solicita.
- [ ] Comprobar que el recordatorio se programa y se puede desactivar.
- [ ] Comprobar que denegar notificaciones no rompe otras funciones.

### Conectividad y estabilidad
- [ ] Abrir la app después de cerrarla completamente.
- [ ] Activar modo avión y comprobar qué pantallas/recursos ya descargados siguen disponibles.
- [ ] Desactivar modo avión y comprobar que la app recupera la conexión.
- [ ] Cambiar orientación si el teléfono lo permite y comprobar que no se pierde el estado.
- [ ] Mantener la app en segundo plano y volver.
- [ ] Comprobar que no hay errores visuales, texto cortado ni botones inaccesibles.

## Registro de resultados

Para cada fallo, anotar:
- modelo de teléfono y versión Android;
- pantalla y pasos para reproducirlo;
- resultado esperado y resultado observado;
- si había conexión Wi-Fi/datos o modo avión;
- captura de pantalla o grabación, ocultando correo y datos personales.

## Criterio de aceptación

No enviar a producción si falla inicio, navegación, progreso, audio esencial, permiso/alternativa de micrófono, sesión/sincronización o estabilidad. Los fallos menores visuales deben registrarse y priorizarse antes del lanzamiento público.
