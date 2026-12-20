# Cześć Amigo

Aplicación web progresiva para aprender polaco desde el español y practicar situaciones cotidianas en Polonia.

## Módulos existentes

- Cursos A0, A1, A2, B1 y B2, evaluaciones y progreso académico independiente por nivel.
- Misiones guiadas con audio y práctica oral cuando el navegador lo permite.
- Vocabulario, memoria espaciada, gramática y centro de práctica.
- Pasaporte, ciudades y cultura polaca.
- Progreso local, XP e insignias con protección contra recompensas duplicadas.

## Cursos B1 y B2

Los niveles B1 y B2 amplían el itinerario con seis unidades y dieciocho lecciones por nivel, vocabulario contextualizado, comprensión, producción de frases y evaluaciones de unidad. Cada nivel conserva su propio progreso y conecta sus palabras con el catálogo general y la memoria espaciada.

## Curso A2

El nivel A2 incorpora seis unidades y dieciocho lecciones con vocabulario contextualizado, pronunciación orientativa, ejemplos traducidos, ejercicios por lección y evaluaciones de unidad. Los temas incluyen rutinas, pasado y futuro, salud, trabajo, viajes y servicios, opiniones y relaciones. El progreso A2 se guarda por separado y sus palabras se integran en el vocabulario general y la memoria espaciada.

## Polonia interactiva: diez experiencias

El módulo `poland-world.js` y su hoja `poland-world.css` reúnen diez experiencias conectadas:

1. **Explora Polonia:** diez escenarios cotidianos: supermercado, cafetería, estación, vivienda, farmacia, centro médico, trabajo, oficina pública, ciudad y parque.
2. **Conversaciones:** ocho interlocutores con diálogos A1; las conversaciones B1 y B2 añaden situaciones laborales y administrativas con Marek y Zofia.
3. **Constructor de frases:** tres expresiones ordenables, con reinicio, corrección y repetición.
4. **Compras:** cesta con diez productos, cantidades, precios ficticios, total y recibo didáctico.
5. **Escucha:** diez frases con reproducción lenta, normal y rápida. La disponibilidad de voz depende del dispositivo.
6. **Álbum visual:** cuarenta palabras agrupadas por tema, con ilustración, traducción y pronunciación. Las ilustraciones emoji son apoyos visuales, no fotografías.
7. **Gramática:** siete casos polacos, explicación de función, formas frecuentes y 21 preguntas de práctica (tres por caso).
8. **Logros y certificados:** nueve logros de práctica y reconocimientos imprimibles de A0/A1 únicamente cuando los motores académicos confirman que el nivel está completado. Se pueden imprimir o guardar como PDF desde el navegador. No son titulaciones oficiales.
9. **Historias:** siete textos breves con traducción, pronunciación y preguntas de comprensión.
10. **Reto diario:** comprensión breve con el mismo identificador de recompensa del reto del águila para impedir XP duplicados.

## Diálogos guiados

Cześć Amigo mantiene las conversaciones guiadas de Polonia interactiva: personajes con frases preparadas, traducción, audio local y respuestas seleccionables. No ofrece chat libre con inteligencia artificial ni envía mensajes de conversación a un backend de IA.

## Progreso y privacidad

El módulo guarda su avance en `localStorage` bajo `cze-amigo-poland-world-v1`. No modifica los registros académicos de los cursos. La recompensa del reto diario reutiliza `eagle-daily-AAAA-MM-DD`. El progreso se conserva en el dispositivo y no se sincroniza entre dispositivos.

## Imágenes, audio y limitaciones

La fotografía del encabezado de Polonia interactiva procede de Wikimedia Commons: **View of Gdańsk, towards Old Town**, de Gerda Arendt, licencia CC0 1.0. El crédito aparece sobre la fotografía y enlaza al archivo original. Las tarjetas del álbum utilizan ilustraciones emoji, no fotografías de los objetos.

Las conversaciones incorporan un flujo de generación de audio local con Piper TTS. El workflow de GitHub Actions descarga las voces polacas `pl_PL-gosia-medium` y `pl_PL-darkman-medium` y genera archivos WAV reutilizables para las frases de los interlocutores. Si el manifiesto de audio aún no está disponible, se mantiene como alternativa la voz polaca instalada en el navegador. Las voces se seleccionan por personaje. La generación se ejecuta en GitHub Actions y no consume créditos de OpenAI. Los precios de la tienda son ficticios y no representan precios actuales. Los reconocimientos son internos de Cześć Amigo y no acreditan oficialmente un nivel lingüístico.

La revisión estática del código no sustituye pruebas manuales en navegadores y teléfonos reales.

 
### Respuestas por micrófono
Las conversaciones incluyen reconocimiento de voz del navegador (SpeechRecognition / webkitSpeechRecognition) configurado en pl-PL. El navegador puede requerir conexión y permiso de micrófono; según el proveedor, el audio puede procesarse fuera del dispositivo. La respuesta se compara con las opciones del ejercicio mediante coincidencia textual normalizada; no constituye una evaluación fonética ni una puntuación profesional de pronunciación. Si el navegador no lo admite, siguen disponibles las respuestas táctiles.

## Laboratorio de comunicación por niveles

El módulo `learning-communication.js` se integra en las pantallas A0–B2 y añade cinco prácticas: comprensión auditiva con selección, dictado, construcción de frases, expresión oral con micrófono y producción escrita con modelo y criterios de revisión. Cada nivel tiene consignas y frases adecuadas a su dificultad. Los audios se resuelven desde `assets/audio/vocabulary-manifest.json`; el validador comprueba que cada frase tenga su archivo local.

La comparación de voz del navegador evalúa únicamente coincidencia aproximada de transcripción. No es una evaluación fonética, de acento ni de fluidez certificada. La disponibilidad de `SpeechRecognition` depende del navegador y algunos motores envían el audio a un servicio remoto; la interfaz lo advierte. Las prácticas del laboratorio no otorgan XP para evitar duplicar recompensas. El laboratorio funciona de forma independiente y complementa los diálogos guiados con ejercicios de escucha, escritura, construcción de frases y expresión oral.

## Privacidad y condiciones

La aplicación incluye páginas informativas para privacidad, términos de uso y almacenamiento:
- `privacidad.html`
- `terminos.html`
- `cookies.html`

El proyecto es gestionado por una persona física; los datos identificativos del responsable se limitan a los textos legales pertinentes. La edad mínima configurada es de 16 años. El registro solicita aceptar los términos y la política de privacidad. Los textos identifican al titular personal y sus datos de contacto. Antes de activar publicidad, deben revisarse las condiciones concretas de Supabase, la CMP de Google y las obligaciones fiscales y migratorias aplicables.

## Monetización

La preparación y los requisitos están documentados en `MONETIZACION.md`. No hay pagos ni anuncios activos todavía. Se ha preparado una integración opcional de Google AdSense, desactivada hasta disponer de la aprobación, los identificadores oficiales y una CMP certificada. La recomendación es mantener GitHub Pages para el frontend y Supabase para las cuentas, sin introducir una migración de alojamiento innecesaria.


También se ha añadido `sobre.html`, `sitemap.xml` y `robots.txt` para explicar el proyecto y facilitar la indexación de las páginas públicas.

Android account and cloud-progress sync changes are verified through the Android CI build before a new APK is published.
