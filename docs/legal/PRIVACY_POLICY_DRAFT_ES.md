# Política de privacidad — borrador interno

**NO PUBLICAR TODAVÍA.** Este documento contiene campos y verificaciones pendientes. No sustituye una revisión jurídica. No presentar este borrador como una política vigente.

## 1. Responsable del tratamiento

- Titular legal: **[completar en la versión legal final]**, persona física.
- Nombre comercial/producto: Cześć Amigo.
- Dirección postal de contacto: **[utilizar un domicilio profesional o canal postal válido; no publicar domicilio residencial]**.
- Correo de privacidad: **nexplo.contact@gmail.com**
- Delegado de protección de datos: **[PENDIENTE: determinar si aplica; no inventar uno]**

NEXPLO es el nombre previsto para una futura empresa matriz, pero no se ha confirmado su constitución ni que sea el responsable. No atribuirle el tratamiento hasta verificarlo.

## 2. Qué datos puede tratar la aplicación

Según el código revisado:
- Cuenta: correo electrónico gestionado por Supabase Auth, apodo y, al registrarse, país y objetivo de aprendizaje opcionales.
- Progreso: claves de progreso académico y de uso almacenadas en el navegador; si se inicia sesión, se sincroniza un conjunto de claves de progreso en una fila vinculada al identificador de usuario.
- Uso de micrófono: ciertas prácticas llaman a SpeechRecognition del navegador. El proveedor y la ubicación del procesamiento dependen del navegador/dispositivo.
- Datos técnicos: los proveedores de hosting, autenticación, CDN y seguridad pueden procesar datos técnicos necesarios para prestar sus servicios. Confirmar qué registros se generan y sus periodos de conservación.

No afirmar que no se recopilan direcciones IP, identificadores técnicos o registros de seguridad sin revisar las configuraciones y condiciones de cada proveedor.

## 3. Finalidades y bases jurídicas

Completar una tabla definitiva después de revisar los flujos:
- Prestar la aplicación y guardar progreso: **[determinar base jurídica aplicable]**.
- Crear y mantener cuenta: **[determinar base jurídica]**.
- Seguridad, prevención de abuso y límites de uso: **[evaluar interés legítimo y prueba de ponderación, si procede]**.
- Publicidad: el titular ha decidido estudiar la monetización mediante anuncios, pero no existe integración activa ni cuenta publicitaria confirmada en esta revisión. Antes de incorporar publicidad deberán identificarse Google/AdSense u otra red, CMP certificada aplicable, proveedores publicitarios, finalidades, bases jurídicas, transferencias, conservación, señales de consentimiento y mecanismos de retirada. No describir anuncios como activos hasta desplegar y verificar la integración.

## 4. Proveedores y destinatarios

Inventario técnico detectado, pendiente de contratos y regiones:
- Supabase: autenticación y sincronización de progreso. El proyecto conectado está en `eu-central-1` (Frankfurt); la región primaria cubre base de datos, Auth y backups. La documentación de Supabase advierte que metadatos de cuenta, soporte, telemetría y logs pueden procesarse fuera de la región elegida.
- Red publicitaria y CMP: no seleccionadas ni integradas. Si se elige Google AdSense, añadir Google y todos los proveedores de tecnología publicitaria que efectivamente se habiliten, con enlaces a sus políticas y datos de transferencias.
- jsDelivr/unpkg: distribución del SDK de Supabase.
- GitHub Pages: alojamiento estático del sitio.

Añadir enlaces a acuerdos, listas de subencargados y garantías de transferencias internacionales después de verificarlos.

## 5. Conservación

- Progreso local: permanece en el dispositivo hasta que el usuario o el navegador lo elimine.
- Progreso sincronizado: **[definir periodo, borrado por cierre de cuenta y copias de seguridad según configuración real]**.
- Cuenta y credenciales: gestionadas por Supabase; **[definir retención y proceso de eliminación]**.
- Logs técnicos y de seguridad: **[confirmar periodos con los proveedores que permanecen]**.

## 6. Derechos

Explicar cómo solicitar acceso, rectificación, supresión, limitación, oposición y portabilidad cuando proceda, retirar consentimientos y presentar reclamación ante la autoridad de control competente. Añadir canal de contacto y procedimiento de verificación proporcionada de identidad.

## 7. Transferencias internacionales

Supabase: región primaria confirmada Frankfurt, pero su documentación indica que metadatos de cuenta, soporte, telemetría y logs pueden procesarse fuera de la región elegida. Confirmar los países, garantías, acuerdos de tratamiento, subencargados y mecanismos de transferencia aplicables a todos los proveedores que permanecen.

## 8. Menores

Edad mínima prevista para el servicio: **16 años**. Esta decisión debe validarse frente a los flujos reales de registro, consentimiento y tratamiento de datos antes del lanzamiento. No incluir publicidad comportamental a menores. No afirmar que el servicio está dirigido a menores sin evaluación específica.

## 9. Cookies y almacenamiento local

Explicar localStorage, service worker/cache y cualquier cookie o almacenamiento de terceros que efectivamente se detecte. Diferenciar almacenamiento estrictamente necesario de analítica/publicidad. Incorporar consentimiento previo y retirada cuando corresponda.

## 10. Cambios y contacto

Fecha de entrada en vigor: **[PENDIENTE]**  
Versión: borrador interno.  
Contacto de privacidad: **nexplo.contact@gmail.com**
