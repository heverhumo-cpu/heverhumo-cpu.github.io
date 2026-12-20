# Procedimiento interno: eliminación de cuenta y datos asociados

**Estado: Edge Function desplegada en versión 2; prueba E2E completada el 19 de diciembre de 2026 con una cuenta QA desechable. Las pruebas negativas y los plazos de conservación de backups/logs siguen pendientes.**

## Flujo visible para el usuario

En el panel autenticado, la persona puede pulsar «Eliminar mi cuenta y mis datos». La interfaz exige confirmación explícita e invoca la Edge Function `delete-account`. Solo muestra éxito si recibe `{ success: true }`.

La acción separada «Borrar progreso de este dispositivo» elimina únicamente las claves de progreso local después de una confirmación. No elimina la cuenta ni la copia sincronizada.

## Funcionamiento técnico verificado

1. La Edge Function `delete-account` está desplegada en Supabase, figura ACTIVE, versión 2, con `verify_jwt: true`.
2. El código exige el origen oficial, POST, token Bearer y valida la sesión mediante `auth.getUser(token)`.
3. Solo después de validar la identidad ejecuta `auth.admin.deleteUser(user.id)` con una clave privilegiada del entorno servidor.
4. La función usa primero `SUPABASE_SECRET_KEYS` (clave predeterminada del objeto JSON) y mantiene compatibilidad con `SUPABASE_SERVICE_ROLE_KEY`. Para validar la sesión usa primero `SUPABASE_PUBLISHABLE_KEYS` y mantiene compatibilidad con `SUPABASE_ANON_KEY`.
5. El panel mostró que no hay secretos personalizados creados y que los nombres anteriores aparecen como secretos predeterminados reservados. Esto no revela ni demuestra el valor efectivo de las claves en tiempo de ejecución; la prueba E2E sigue siendo necesaria.
6. Se verificó en PostgreSQL que `user_progress_user_id_fkey` referencia `auth.users(id) ON DELETE CASCADE`.
7. Si el servidor confirma la eliminación, el cliente borra también el progreso local, cierra la sesión local y recarga la aplicación.
8. Si la función devuelve error o la red falla, la interfaz no debe afirmar que la cuenta fue eliminada. Revisar Auth y `user_progress` antes de reintentar para evitar confusión por un resultado incierto.

## Prueba E2E completada

El 19 de diciembre de 2026 se ejecutó el flujo con una cuenta QA desechable: registro y acceso, guardado de progreso, eliminación desde la interfaz, desaparición de la cuenta en Supabase Auth, eliminación por cascada de la fila de `user_progress`, limpieza del progreso local y cierre de la sesión. La cuenta QA se eliminó; no se conservan usuarios de prueba.

## Pruebas negativas pendientes antes del lanzamiento

- Solicitud sin JWT y con sesión caducada.
- Origen no permitido y método HTTP no admitido.
- Fallo de red durante la eliminación y reintento posterior.
- Confirmar qué sucede si el servidor elimina la cuenta pero se pierde la respuesta al cliente.
- No realizar estas pruebas con la cuenta personal del titular ni con cuentas de usuarios finales.
- Mantener logs mínimos; nunca registrar tokens ni contenido del progreso.

## Conservación y límites

- La eliminación de la cuenta y de la fila de progreso no demuestra la eliminación inmediata de copias de seguridad, registros técnicos o datos conservados por proveedores. Confirmar los plazos contractuales y explicar las excepciones legales aplicables.
- Si una persona utiliza varios dispositivos, debe iniciar el borrado local en cada uno. La eliminación de cuenta no puede borrar a distancia el almacenamiento local de otros dispositivos.
- Mantener un canal de soporte para fallos parciales y solicitudes de acceso, rectificación, exportación y demás derechos.
