# Cześć Amigo — auditoría y plan de preparación internacional

Fecha de revisión: 20 de diciembre de 2026  
Estado: documento interno de trabajo. No es una certificación legal ni de seguridad.

## Situación comprobada en el repositorio y servicios

- Aplicación web estática publicada mediante GitHub Pages; manifest PWA y service worker presentes.
- Interfaz y contenidos principales en español; cursos A0–B2, misiones, audio, pasaporte y práctica.
- Cuentas opcionales con Supabase Auth. El código de cuenta usa correo, contraseña gestionada por Supabase, apodo y campos opcionales de país y objetivo de aprendizaje.
- La sincronización guarda en `public.user_progress` un objeto JSON con claves de progreso local. Las recompensas XP se registran además en `public.user_progress_events` con clave única por usuario y actividad; `sync_user_progress` bloquea la fila del usuario y combina los cambios en una transacción con `SECURITY INVOKER`. La tabla de progreso está en `supabase_realtime` para actualizaciones entre dispositivos. El proyecto conectado está en `eu-central-1` (Frankfurt). RLS está activada y las políticas restringen el acceso al usuario autenticado. Se probaron en PostgreSQL dos recompensas simultáneas (20 + 25 XP) y el reintento idempotente; la transacción de prueba se revirtió. Advisors de seguridad, rendimiento y salud completados sin findings en la última consulta; esto no equivale a auditoría independiente.
- El progreso sin cuenta se conserva en `localStorage`; el service worker instala y mantiene caché de recursos de la PWA.
- Se retiró el chat libre con IA y su backend Cloudflare asociado. Se mantienen diálogos guiados con frases preparadas y audio.
- SpeechRecognition del navegador se usa en prácticas de micrófono. Su proveedor y tratamiento dependen del navegador/dispositivo; no afirmar que el audio siempre permanece en el teléfono.
- El SDK de Supabase se carga desde jsDelivr y el código de cuenta conserva una alternativa unpkg.
- Se eliminó la barrera general de 16 años para permitir el acceso educativo a estudiantes de todas las edades. La disponibilidad de cursos no equivale a consentimiento para crear cuentas ni a autorización para tratar datos personales de menores.
- Edge Function `delete-account`: ACTIVE, versión 2, `verify_jwt: true`. Usa claves actuales `SUPABASE_SECRET_KEYS` y `SUPABASE_PUBLISHABLE_KEYS`, con compatibilidad legacy.
- **Prueba E2E QA completada el 19-12-2026:** se confirmó correo, inicio de sesión, sincronización en `public.user_progress`, eliminación desde la interfaz, ausencia del usuario QA en `auth.users` y cero filas restantes en `public.user_progress`. No demuestra eliminación inmediata de backups, logs o almacenamiento local de otros dispositivos.
- No se detectó integración de AdSense, analítica propia ni pagos en los archivos revisados. Esto no excluye logs o datos técnicos de hosting/CDN/proveedores.
- El README documenta que el reconocimiento de voz compara transcripciones aproximadas y no certifica pronunciación; los certificados internos no son titulaciones oficiales.
- La caché offline del Service Worker se actualizó a `cze-amigo-shell-v173` para obligar a instalar la nueva versión del módulo de cuentas y sincronización.
- La prueba E2E de eliminación de cuenta con una cuenta QA desechable se documentó como completada el 19-12-2026; siguen pendientes pruebas negativas y verificación de retención de backups/logs.
- El borrador legal sigue sin completar bases jurídicas, conservación, inventario de proveedores/transferencias y revisión profesional.

## Bloqueos antes de abrir el servicio como producto comercial

1. **Responsable y contacto:** el titular previsto es una persona física. Confirmar que la dirección postal de contacto incluida en los borradores sigue siendo apta para comunicaciones legales y que se acepta hacerla pública. NEXPLO no consta constituida y no debe figurar como responsable.
2. **Proveedores:** cerrar DPA, subencargados, roles, ubicaciones, transferencias y retención para Supabase, GitHub Pages, jsDelivr, unpkg/Cloudflare y motores de reconocimiento de voz soportados.
3. **Privacidad y términos:** completar bases jurídicas por finalidad, conservación, derechos, almacenamiento local/PWA, logs de IP, transferencias y contacto. Revisar versiones polaca y española profesionalmente.
4. **GitHub Pages:** confirmar con GitHub que el uso actual y cualquier futura explotación comercial son compatibles con las condiciones de Pages; migrar hosting si corresponde.
5. **Micrófono:** identificar proveedor por navegador, explicar el posible procesamiento remoto antes de iniciar la captura y ofrecer alternativa táctil.
6. **Menores:** antes de habilitar cuentas, sincronización, reconocimiento de voz con servicios externos o publicidad para menores, definir bases jurídicas, consentimiento parental verificable cuando corresponda, minimización de datos y salvaguardas apropiadas. La aplicación permite el acceso educativo sin una barrera general de edad.
7. **Almacenamiento:** evaluar `localStorage`, service worker/caché y tecnologías futuras bajo el art. 399 PKE polaco; no asumir que la ausencia de cookies equivale a ausencia de obligaciones.
8. **Calidad y accesibilidad:** pruebas manuales Android/iOS, teclado, lector de pantalla, contraste, fallos de red, restauración de progreso y pruebas negativas de eliminación.
9. **Distribución y monetización:** no activar anuncios, analítica ni pagos hasta cerrar las cuestiones legales, fiscales, de consentimiento y hosting.

## Criterio de salida

No marcar el lanzamiento comercial como listo hasta que:
- titular, contacto y dirección postal estén confirmados;
- documentos legales hayan sido revisados por profesional competente para los mercados objetivo;
- inventario de proveedores, bases jurídicas, conservación y transferencias esté validado;
- hosting sea compatible con el modelo de servicio;
- los controles de cuenta/datos estén probados, incluidas pruebas negativas;
- PWA supere pruebas reales de accesibilidad y dispositivos;
- no haya secretos privados en el frontend ni permisos de base de datos excesivos.


## Actualización de Android y audio — 21 de diciembre de 2026

- La generación de audio Piper para el catálogo de verbos frecuentes terminó correctamente; la validación del currículo y audio terminó en verde. El último árbol contiene 877 WAV en `assets/audio`.
- La compilación Android web-experience del commit `43bfa265e38e` terminó correctamente.
- La publicación Android #3 terminó correctamente en [GitHub Actions](https://github.com/heverhumo-cpu/heverhumo-cpu.github.io/actions/runs/50775663010), commit `0d727cb70c5d`. Restauró la clave JKS desde GitHub Secrets, construyó AAB Play y ambos APK, verificó la firma y confirmó el ID `com.heverhumo.cesciamigo`.
- Certificado de carga observado: SHA-256 `50ae0fdfd921629fa6e5d92b6f723c03751725d99dba174bf06f14b9d133a844`. Debe cotejarse con Play Console.
- El AAB de esa ejecución es técnicamente firmado, pero se construyó antes de los últimos cambios de audio. La publicación se debe reconstruir desde el último commit antes de subirla.
- No se ha instalado el APK en un dispositivo físico en esta auditoría. Tampoco se ha completado la revisión de privacidad ni la verificación de la cuenta Play Console.


## Ajuste de registro y edad — 21 de diciembre de 2026

- El formulario de creación de cuenta ahora exige dos confirmaciones separadas: aceptación de términos/política y declaración expresa de tener al menos 16 años.
- La declaración de edad se valida también en el controlador de registro; no depende solo del atributo HTML `required`.
- El acceso a contenidos educativos básicos sigue disponible sin cuenta.
- Esta medida es una autodeclaración, no una verificación documental ni un control robusto contra suplantación. No afirmar que la edad queda verificada.
- Las páginas públicas de privacidad y términos describen esta diferencia. Sigue pendiente la evaluación jurídica de la política de edad y su idoneidad para los mercados elegidos.


## Verificación de requisitos de Google Play y hosting — 21 de diciembre de 2026

- Google Play exige para nuevas aplicaciones y actualizaciones desde el 31 de agosto de 2026 target API 36 o superior. Cześć Amigo compila con `targetSdk = 36`; el workflow también comprueba el SDK del APK Play. La exigencia debe volver a verificarse antes de cada envío.
- Google Play exige una política de privacidad pública, accesible sin inicio de sesión ni restricciones geográficas, y que describa específicamente los datos recopilados, utilizados y compartidos. La página actual existe, pero no está terminada y no debe enviarse como versión legal definitiva.
- La ficha y App content requieren declaraciones de anuncios, acceso de revisores, audiencia, clasificación de contenido, permisos sensibles y Data safety. El paquete declara RECORD_AUDIO; Data safety debe incluir también el tratamiento que ocurra en el WebView y SDK de terceros.
- GitHub documenta que Pages no está permitido como hosting gratuito de una web principalmente dirigida a operar un negocio online o un SaaS comercial. Si Cześć Amigo se convierte en un servicio comercial/SaaS, no asumir que Pages es válido: confirmar el encaje o migrar a un hosting adecuado antes de monetizar.
- Este documento sigue siendo una auditoría interna, no una aprobación de Google ni dictamen legal.


## Última compilación candidata — 21 de diciembre de 2026

- Commit final de candidato: `4da96c4a6b6461a397712c3aea31c766ae89a426`.
- `Android release bundle`: correcto; se construyeron AAB Play y APKs firmados, se verificó la identidad del paquete y se publicó el artefacto `czesc-amigo-signed-android`.
- `Android web-experience build`: correcto.
- `pages build and deployment`: correcto.
- `Privacy and account release guardrails` y `Validate curriculum and audio`: correctos en el commit `c952f2880c759182e677e07fc9c0035215324a81`, que contiene los últimos cambios de lógica y pruebas. Los commits posteriores solo añadieron documentación de publicación.
- Artefacto más reciente: [ejecución Android #50780309870](https://github.com/heverhumo-cpu/heverhumo-cpu.github.io/actions/runs/50780309870), caduca el 21 de marzo de 2027.
- Sigue sin haberse instalado ni probado en un teléfono físico. La publicación comercial continúa bloqueada por la revisión legal, Data safety, la decisión sobre hosting, Play Console y las capturas reales.


## Última reconstrucción firmada — 21 de diciembre de 2026

- Ejecución: [Android release bundle #50782214342](https://github.com/heverhumo-cpu/heverhumo-cpu.github.io/actions/runs/50782214342), resultado SUCCESS.
- Commit empaquetado: `cecab0690af957a509da859fc80dfc352d4cc879`.
- Artefacto `czesc-amigo-signed-android`, Artifact ID `17429742617`, 8.725.187 bytes, disponible hasta el 21 de marzo de 2027. El hash ZIP de esta reconstrucción no se calculó; no reutilizar el hash de una ejecución anterior.
- El workflow completó exportación de currículo A0–B2, descarga de ilustraciones, restauración de la clave desde GitHub Secrets, pruebas unitarias, compilación AAB/APKs, verificación de identidad, SDK y firmas.
- Application ID Play verificado: `com.heverhumo.cesciamigo`; certificado de carga SHA-256: `50ae0fdfd921629fa6e5d92b6f723c03751725d99dba174bf06f14b9d133a844`.
- El despliegue de GitHub Pages del mismo commit terminó SUCCESS. La compilación Android web-experience seguía en curso al actualizar esta auditoría.
- Se corrigieron los enlaces de `android/DEVICE_RELEASE_QA.md` y `android/GOOGLE_PLAY_RELEASE.md` para que apunten a este candidato firmado.
- El paquete sigue sin prueba física. El certificado aún debe cotejarse en Play Console y no se han completado Data safety, revisión legal, decisión de hosting, recursos gráficos ni ficha final.



## Corrección de páginas legales y candidato Android — 21 de diciembre de 2026

- Se detectó y corrigió un error de publicación: los contenidos de `privacidad.html` y `terminos.html` estaban intercambiados. Ahora cada URL contiene su documento correspondiente.
- El despliegue de GitHub Pages y la compilación Android web-experience terminaron correctamente para el commit `c1a8d7392ce1c89ee14b4b8e93dfa1346505852d`.
- Se actualizó `android/DEVICE_RELEASE_QA.md` para no seguir instalando un candidato Android anterior. La nueva ejecución de Android release bundle #19 (run ID `50807350369`) se inició desde el commit `a87e45970203d3b44ed34cfb785900ef5fcee93d`; al redactar esta nota seguía en curso. No se debe declarar un nuevo AAB listo hasta que finalice en SUCCESS y se compruebe su artefacto.
- La última compilación firmada completada anterior a esta corrección es #18 (run ID `50782475156`, commit `66c0d49b73d5760334913fe7daef0f75797c6f29`). No es el candidato final tras la corrección legal.
- Continúan bloqueando la publicación pública: prueba manual en dispositivo físico; cotejo del certificado con Play Console; Data safety basada en el paquete y proveedores reales; dirección/canal postal del responsable y confirmación del correo público; revisión profesional de privacidad/condiciones; ficha, recursos gráficos y requisitos de pruebas/verificación de Play Console.
- Publicidad, analítica y pagos permanecen desactivados. GitHub Pages se mantiene; no se ha iniciado migración.
