# Estado de la migración a Android nativo

Actualizado: 19 de diciembre de 2026.

## Implementado en el código
- Aplicación Android nativa en Kotlin + Jetpack Compose; no utiliza WebView.
- Navegación: Inicio, Misiones, Cursos, Biblioteca, Pasaporte y Perfil.
- Currículo A0–B2 exportado desde las fuentes web: cinco niveles, seis unidades por nivel, tres lecciones por unidad y tres preguntas por lección.
- Biblioteca: gramática, historias, comunicación, verbos, cultura, regiones, vocabulario y práctica de casos.
- Misiones con reconocimiento de voz del dispositivo y recompensa única por misión.
- Progreso local con DataStore: XP, lecciones, misiones, actividades y sellos del pasaporte.
- Pasaporte con diez ciudades, cultura, símbolos nacionales y fichas de los 16 voivodatos.
- Reproducción de grabaciones polacas incluidas como recursos; TextToSpeech polaco como alternativa cuando no existe audio grabado en las pantallas que lo implementan.
- Práctica oral basada en transcripción del reconocedor del dispositivo. No equivale a evaluación fonética.
- Expresión escrita con contador de palabras y ejemplo oculto hasta que el estudiante lo solicite. No corrige gramática ni calidad del texto.
- Icono adaptativo de Álex y recursos gráficos descargados durante CI.

## Verificación automatizada
- El workflow Android exporta el currículo, descarga imágenes y audios, ejecuta pruebas unitarias y compila el APK de depuración.
- La exportación del currículo valida los cinco niveles, las unidades, lecciones y preguntas; también comprueba biblioteca, historias, regiones y verbos.
- No considerar superada la compilación hasta que el último workflow del commit vigente termine con éxito.
- No se ha certificado el comportamiento en dispositivos físicos ni en todas las versiones Android compatibles.

## Pendiente antes de considerar la aplicación terminada
1. Esperar y revisar el resultado de compilación y pruebas del último commit; corregir cualquier fallo.
2. Ejecutar una revisión funcional completa de cursos, misiones, biblioteca, pasaporte, navegación, audio y persistencia.
3. Verificar los audios descargados, su cobertura y correspondencia exacta con las frases mostradas.
4. Revisar accesibilidad, tamaños de pantalla, rotación, estados sin conexión y consumo de memoria/almacenamiento.
5. Decidir y construir, si se requiere, inicio de sesión y sincronización. Actualmente el progreso se guarda localmente y no se sincroniza entre dispositivos.
6. Preparar política de privacidad y declaraciones de Google Play conforme a permisos, reconocimiento de voz y SDK realmente utilizados.
7. Configurar de forma segura la clave de firma, generar un AAB firmado y validar el proceso de publicación.
8. Realizar pruebas en teléfonos reales y completar la ficha y requisitos de Play Console.

## Límites conocidos
- El reconocimiento de voz devuelve una transcripción; no mide de forma fiable pronunciación, acento o fluidez.
- La revisión de escritura comprueba únicamente la extensión orientativa, no gramática ni semántica.
- Sin credenciales de firma no puede producirse una versión publicable.
- La compilación de CI no sustituye las pruebas en dispositivos reales ni la revisión de Google Play.

## Política de entrega
No entregar APK intermedio. Compartir una versión instalable sólo después de completar las comprobaciones automatizadas y la revisión funcional acordada.