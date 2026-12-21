# Monetización con publicidad — Cześć Amigo

Actualizado: 19 de diciembre de 2026.

## Titularidad

- Titular del proyecto: persona física. La identidad legal se mantiene únicamente en los textos legales que requieren identificar al responsable.
- Contacto publicado: nexplo.contact@gmail.com.
- No se constituye una sociedad para este proyecto.
- Edad mínima de la aplicación: 16 años.
- El titular de la cuenta Google AdSense debe ser mayor de 18 años.

## Estrategia publicitaria

- Google AdSense es el sistema publicitario elegido.
- La experiencia educativa principal seguirá siendo gratuita.
- Se ha preparado un único espacio responsive y no intrusivo en la pantalla de inicio.
- No colocar anuncios entre preguntas, respuestas, audio, controles del micrófono o navegación de una lección.
- No utilizar formatos que cubran el contenido, provoquen clics accidentales o interrumpan la actividad.
- No activar anuncios automáticos ni otros formatos invasivos sin una revisión posterior.

## Implementación técnica

Archivos:
- `ads-config.js`: configuración pública, desactivada por defecto.
- `ads.js`: carga condicional de la biblioteca de AdSense y del espacio de inicio.
- `ads.css`: presentación del espacio publicitario.
- `index.html`: carga de los módulos y espacio de inicio.

La publicidad permanece desactivada hasta disponer de:
1. Cuenta AdSense aprobada.
2. Identificador de editor `ca-pub-...`.
3. Identificador de bloque publicitario.
4. CMP certificada por Google e integrada con IAB TCF para tráfico del EEE.
5. Política de privacidad y almacenamiento actualizadas y enlazadas.
6. Archivo `ads.txt` con el identificador real del editor.

No se deben introducir identificadores inventados ni publicar un `ads.txt` de ejemplo. No activar `enabled: true` hasta que estén completos los requisitos anteriores y se haya probado el consentimiento.

## Consentimiento y privacidad

- El sitio está dirigido a personas de 16 años o más.
- La edad mínima del servicio no sustituye la edad mínima de 18 años para el titular de AdSense.
- Para usuarios del EEE, Google exige una CMP certificada por Google e integrada con TCF para servir anuncios personalizados.
- Configurar la CMP y los mensajes de privacidad desde la cuenta de AdSense, siguiendo la interfaz oficial. No crear un banner casero ni afirmar que una interfaz propia es una CMP certificada.
- La CMP debe permitir elecciones válidas y accesibles, incluida la retirada o modificación del consentimiento.
- No activar publicidad antes de que la CMP esté configurada y se haya verificado su funcionamiento.
- Revisar la política de privacidad y cookies cada vez que cambien proveedores, finalidades o tecnologías.

## Alojamiento

Mantener GitHub Pages para el frontend y Supabase para cuentas y sincronización. No es necesario añadir Cloudflare. Antes de solicitar AdSense, se recomienda conectar un dominio propio que controle el titular. El titular debe poder demostrar que controla el HTML del sitio y colocar el código de verificación que AdSense proporcione.

## Situación jurídica y fiscal en Polonia

La monetización publicitaria puede generar ingresos recurrentes y debe declararse correctamente. No se debe asumir que la etiqueta de actividad no registrada es automáticamente aplicable.

- En 2026 el límite general de ingresos de actividad no registrada es 10.813,50 PLN por trimestre (225% del salario mínimo de 4.806 PLN). Este límite cambia con el salario mínimo y debe actualizarse para 2027.
- Desde el 1 de junio de 2025, la información oficial polaca indica que los extranjeros que no son ciudadanos UE/EFTA/EEA deben cumplir los requisitos de residencia que permiten realizar actividad económica en Polonia también para poder realizar actividad no registrada. Verificar el título de residencia concreto antes de recibir ingresos.
- La normativa polaca exige que el proveedor de servicios electrónicos facilite de forma clara su nombre, domicilio/dirección y dirección electrónica.
- Confirmar con un asesor fiscal polaco cómo declarar ingresos de AdSense, IVA/VAT, lugar de prestación y documentación de pagos. La fiscalidad de ingresos publicitarios puede depender de los contratos y del lugar de establecimiento del pagador.
- No registrar una empresa ni declarar una actividad permitida sin comprobar primero la situación migratoria y fiscal del titular.

Fuentes oficiales de referencia:
- Google AdSense — requisitos: https://support.google.com/adsense/answer/9724
- Google AdSense — CMP en EEE/UK/Suiza: https://support.google.com/adsense/answer/13554116
- Google AdSense — añadir y verificar un sitio: https://support.google.com/adsense/answer/12169212
- Biznes.gov.pl — actividad no registrada: https://biznes.gov.pl/pl/portal/00115
- Biznes.gov.pl — actividad de extranjeros: https://biznes.gov.pl/pl/firma/cudzoziemcy/chce-prowadzic-biznes-w-polsce/zasady-prowadzenia-dzialalnosci-gospodarczej-w-polsce-przez-cudzoziemcow
- Ley polaca de servicios electrónicos, art. 5: https://api.sejm.gov.pl/eli/acts/DU/2024/1513/text.html

## Pendiente para activar ingresos

1. El titular debe crear o utilizar su propia cuenta Google y solicitar AdSense con sus datos personales reales.
2. Añadir Cześć Amigo como sitio y completar la verificación/inspección de Google.
3. Configurar el mensaje de privacidad y la CMP certificada para el EEE desde AdSense.
4. Facilitar el publisher ID y el ad slot ID reales para completar `ads-config.js`.
5. Crear `ads.txt` con la línea exacta que Google proporcione.
6. Comprobar la experiencia en móvil, escritorio, aceptación, rechazo y cambio de consentimiento.
7. Confirmar la elegibilidad migratoria y fiscal antes de recibir pagos.

## Estado

- Integración de anuncios preparada y desactivada por defecto.
- Sin identificador AdSense ni bloque publicitario real.
- Sin archivo ads.txt hasta tener el identificador oficial.
- Sin ingresos ni pagos activados.
- No se ha solicitado ni aprobado la cuenta AdSense desde este repositorio.
