# Hoja interna de trabajo — Google Play Data safety

**No copiar como declaración final.** Esta hoja identifica tratamientos detectados en el código y preguntas que deben confirmarse en el APK/AAB, SDK y contratos vigentes. Google Play incluye los datos transmitidos por SDK y por WebView cuando el desarrollador controla el contenido mostrado.

## Datos observados en la experiencia

| Tipo / dato | Flujo observado | Uso | Confirmación pendiente |
|---|---|---|---|
| Correo electrónico | Supabase Auth al crear/iniciar sesión y recuperar contraseña | Gestión de cuenta | Confirmar datos/metadata y retención en Supabase Auth. |
| Identificador de usuario | Supabase Auth y relación con progreso | Cuenta y sincronización | Confirmar el alcance de IDs en logs/SDK. |
| Apodo | Metadata opcional del perfil | Mostrar saludo | Confirmar si se sincroniza y quién puede verlo. |
| País y objetivo de aprendizaje | Campos opcionales del alta | Personalizar contexto de aprendizaje | Confirmar que no se usan para perfiles publicitarios. |
| Progreso y actividad educativa | localStorage; sincronización en public.user_progress y eventos XP | Guardar cursos, actividades, niveles, XP y restaurar progreso | Revisar claves exactas, eventos, exportación y borrado. |
| Voz / audio de micrófono | Android SpeechRecognizer; Web SpeechRecognition | Transcribir ejercicios orales | Identificar motor real por dispositivo/navegador, si el audio sale del dispositivo, proveedor, región, retención y datos transmitidos. |
| Datos técnicos de red | Hosting/CDN/Supabase y motor de voz | Seguridad, entrega de contenido y operación | Confirmar IP, user-agent, logs, telemetría, identificadores y plazos de retención con cada proveedor. |

## Proveedores detectados

- **Supabase:** Auth, base de datos, sincronización y Edge Function de eliminación. Proyecto primario observado en Frankfurt; confirmar DPA, subprocesadores, transferencias y retención fuera de región.
- **GitHub Pages:** hosting web; registra IP de visitantes por motivos de seguridad según su documentación. Revisar la compatibilidad con el modelo comercial previsto.
- **jsDelivr:** entrega del SDK Supabase desde CDN.
- **unpkg / Cloudflare:** fallback de entrega del SDK Supabase.
- **Proveedor SpeechRecognizer / SpeechRecognition:** depende de la configuración del dispositivo y navegador; no se ha identificado un único proveedor.
- **Google Play:** distribución y servicios de tienda; completar sus declaraciones según el paquete final.

## Preguntas que deben responderse antes de enviar

1. ¿La app recopila o comparte datos? Sí, el correo y el progreso salen del dispositivo cuando se crea una cuenta y se sincroniza.
2. ¿Se recopilan datos personales de forma opcional o requerida? Determinarlo para cada campo del perfil y la práctica oral.
3. ¿El audio se transmite fuera del dispositivo? No marcar “no” sin verificar motores de voz soportados.
4. ¿Qué datos recopilan los SDK incluidos en el WebView? Revisar el SDK de Supabase, el motor de voz y dependencias del paquete.
5. ¿Hay cifrado en tránsito y en reposo para cada categoría? Confirmar con proveedor y configuración; no deducirlo solo por HTTPS.
6. ¿Se ofrece eliminación de cuenta y datos? Hay función de servidor y prueba E2E previa; verificar de nuevo con una cuenta QA y documentar backups/logs.
7. ¿Se comparte información con proveedores? Identificar tratamiento del hosting, CDN, Supabase y reconocimiento de voz; distinguir encargados de otros destinatarios según contratos.
8. ¿La app contiene anuncios? No se detectó SDK/integración publicitaria activa en el paquete Android revisado. Confirmar con el AAB final.
9. ¿La app está dirigida a menores? Decisión de audiencia pendiente. El contenido educativo se puede consultar sin cuenta; el alta requiere autodeclarar al menos 16 años. Esto no es verificación de edad.
10. ¿Se declara micrófono? Sí, el manifiesto declara RECORD_AUDIO y la app lo solicita al iniciar una práctica oral.

## Material que debe archivarse

- Inventario de SDK y versiones del AAB final.
- DPA y subprocesadores de cada proveedor.
- Configuración de región y retención de Supabase.
- Resultado de pruebas de eliminación y acceso no autorizado.
- Política de privacidad definitiva accesible desde la ficha y dentro de la app.
- Copia de cada respuesta de Data safety y su fecha de revisión.

**Regla:** no enviar Data safety hasta confirmar las respuestas en el paquete final y en los contratos de los proveedores.
