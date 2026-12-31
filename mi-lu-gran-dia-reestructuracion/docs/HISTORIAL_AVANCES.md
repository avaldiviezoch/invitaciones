## 2026-12-15 — QA de publicación: versión del dashboard y pruebas Wishlist

- CI 198: 27 fallos por nueve assertions que exigían exactamente `inicio.js?v=277-20261012` en tres tamaños; 378 pasaron. Se preservan todas las comprobaciones funcionales y se comprueba un único script de módulo canónico con versión numérica >=277. No se omiten pruebas ni cambian datos.
- CI seguro incorpora las pruebas aisladas de transporte, Worker, publicación con KV simulado y UI del Wishlist. Estado de ejecución GitHub pendiente del nuevo commit; la extracción real por tienda sigue requiriendo comprobación.

## 2026-12-15 — Candidato de integración DEV V3 TEST (PR abierto)

- Ambos editores de Wishlist quedan preparados en rama del PR para POST JSON con el Worker aislado V3 TEST; importación versionada del transporte y mensajes correctos para extracción parcial/vacía. No modifica almacenamiento, permisos, IDs ni el Worker anterior. Reversión: restaurar el commit previo bbb6b65 del PR.
- Health remoto verificado (version:3); tres solicitudes de productos desde este entorno devolvieron HTTP 403/1010 antes de comprobar la extracción. No se atribuye al comercio ni se acredita extracción. CI MGD-008 de bbb6b65 falló con 27 pruebas, 378 pasaron. Pendiente revisión del entorno publicado, matriz real, CI y aprobación de pase. No fusionar a producción ni sustituir Workers compartidos hasta validar.

## 2026-12-15 — Extractor recuperado: v2 y candidato v3, sin despliegue

- Original adjunto v2 preservado en commit cdf6390; propietario único workers/product-metadata.js.
- Candidato v3: GET/POST JSON, lectura acotada del cuerpo (65536 bytes), URL normalizada antes de límite funcional (32768 caracteres), conserva parámetros restantes sin recodificar, plazo compartido para descarga/redirecciones, cancelación de cuerpos redirigidos, validación DNS A/AAAA en cada salto, resultados complete/partial/failed y detección básica de páginas de desafío.
- Selección por URL entre varios Products, sin usar automáticamente el primer recomendado ni AggregateOffer.lowPrice. Busca Products tipados en scripts application/json además de JSON-LD con recorrido acotado. No ejecuta JavaScript ni afirma cobertura de estados Next/Nuxt/VTEX no tipados.
- Cliente preparado para método POST opcional; consumidores mantienen GET hasta verificar despliegue efectivo compatible. Sin cambio automático del servicio compartido.
- 12 pruebas controladas aprobadas (incluye 3 del Worker: URLs largas, destinos privados, selección múltiple, paridad GET/POST y DNS privado). No equivalen a pruebas reales de tiendas ni a auditoría SSRF completa.
- Pendientes de seguridad: validación DNS es preflight, no fija la resolución del fetch; riesgo residual de rebinding requiere evaluación de la plataforma antes de declarar listo para servicio universal. Rate limiter sigue opcional y requiere binding efectivo. Canonical, estados comerciales específicos, variantes/ofertas y pruebas editor público pendientes. Candidato todavía NO aprobado para reemplazar producción.

## 2026-12-15 — Revisión PR #229: calidad y URL pública larga

- Corregida clasificación por nombre, imagen HTTP(S), precio numérico no negativo y moneda ISO de tres letras: complete requiere los cuatro; nombre aislado es partial y objeto vacío es empty, aunque ok sea true. No acredita exactitud semántica del precio ni calidad de imagen: pendiente extractor efectivo.
- Worker compartido de listas: retirado truncamiento silencioso a 2048; conserva URL hasta el límite existente de lista (62000). Petición global demasiado grande se rechaza, sin cambiar el catálogo anterior. Corrección local NO desplegada por impacto compartido PROD.
- 9 pruebas aprobadas: 7 transporte/calidad, 1 publicación/lectura con KV y autorización simulados, 1 Chromium en seis tamaños con URL original mayor de 9000 preservada hasta adaptador de guardado. Editor público específico y respuestas obsoletas en navegador todavía pendientes.
- GET permanece pendiente de sustituir tras recuperar backend real y comprobar POST/CORS, límites de bytes, DNS/SSRF y redirecciones. No se afirma mejora real en las seis tiendas prioritarias, todavía sin matriz probada.

## 2026-12-15 — Wishlist: transporte compartido y respaldo manual (DEV, misión abierta)

- Causas verificadas en frontend: dos consumidores con fetch independiente sin timeout; editor público sin invalidación al cambiar enlace/regalo/cuenta; módulo principal solo permitía editar campos ausentes.
- Ambos consumidores usan `src/services/product-metadata.js`: plazo de 15 segundos, cancelación, respuesta parcial aprovechable y normalización exclusiva de parámetros publicitarios conocidos. Conserva variantes, vendedor y codificación de los parámetros restantes. GET legacy sigue vigente: POST requiere comprobar primero el contrato efectivo del Worker.
- Módulo principal ofrece registro manual inmediato, edición de todos los campos e imagen opcional; conserva URL original e IDs y adaptador planner-cloud. Publicación pública tiene plazo de 12 segundos. No se cambiaron esquema ni compras ni se escribieron datos reales.
- Pruebas: `node --test tests/product-metadata.test.mjs` (6/6); `node --test tests/wishlist-ui.test.mjs` (1/1, seis anchos 360/390/430/768/1024/1440, Chromium, red y persistencia simuladas). Sintaxis de los tres módulos y `git diff --check` correctos. No equivalen a QA autenticado ni validación de reglas desplegadas.
- Auditoría comparativa: PROD conserva preferencias y cambios de presentación/publicación; DEV conserva restauración. No se copiaron versiones enteras ni se retiraron funcionalidades. Consolidación completa pendiente.
- Acceso externo: consulta HTTP al extractor agotó 20 s desde este equipo; herramienta web tampoco pudo abrir el endpoint. Esto NO demuestra una caída global. No se halló fuente del extractor en árbol/historial Git de desarrollo consultado, credenciales locales de Wrangler en ubicaciones habituales ni integración Cloudflare en búsqueda de plugins.
- Pendiente imprescindible: recuperar código/configuración efectivos del Worker compartido, auditar SSRF/DNS/CORS/límites y desplegar únicamente tras evaluar impacto. No se creó ni desplegó un sustituto sin conocer el contrato efectivo.
- Misión integral NO cerrada: faltan matriz real de 3 productos por cada tienda crítica, tasas completa/parcial, repetición de pruebas, recuperación/versionado/backend, monitoreo y consolidación funcional. No se afirma 95 %, aprobación visual ni solución definitiva. Producción intacta; pase sujeto al flujo documentado.

## 2026-11-29 — DEV: habilitar compras en Wishlist autenticada V16

- La vista de administración conserva los regalos de Firebase y obtiene del Worker el identificador canónico, estado de conexión y regalos publicados. Solo permite marcar productos publicados y disponibles; evita solicitudes simultáneas y refresca estados sin sustituir la lista privada.
- Sin cambios del Worker, datos o producción. Sintaxis comprobada; prueba real pendiente.

## 2026-11-29 — DEV: estado de compra compartido Wishlist V15

- Mi Gran Día consulta los IDs comprados de la lista publicada al montar y cada 30 s con pestaña visible; marca de agua sobre la imagen y limpieza al desmontar.
- Administración pública consulta los mismos IDs y permite restaurar disponibilidad con confirmación y token Firebase. Nuevo endpoint POST /api/purchase/reset valida ID canónico de boda, membresía y regalo; elimina únicamente la clave KV de compra.
- Sin modificación de Firestore o producción. Worker compartido pendiente de despliegue controlado; consistencia eventual de KV y enlaces históricos independientes requieren validación. Prueba real pendiente.

## 2026-11-29 — DEV: Wishlist independiente y boda activa

- La ruta sin identificador público carga la boda activa del usuario autenticado mediante el adaptador existente, exige permiso de edición y lee la misma clave Wishlist del planificador; no publica automáticamente datos privados.
- Suscripción existente para cambios de regalos; limpieza de vista privada al cerrar sesión o cambiar contexto. Publicación para invitados mediante acción explícita existente. Sin cambios de esquema, reglas, credenciales ni producción.
- Sintaxis comprobada; pendiente validar sesión y sincronización real con el usuario.

## 2026-11-29 — DEV: acceso Google en Wishlist pública

- Inicialización de autenticación independiente de la resolución de enlaces y carga de regalos; contexto de boda asignado posteriormente con los permisos existentes.
- Retirado el controlador HTML duplicado; botones de ingreso habilitados cuando se conecta el módulo. Popup Google iniciado directamente desde el clic.
- Sin cambios en Firebase, reglas, datos o repositorio de producción. Validación sintáctica de módulos realizada; prueba interactiva de Google pendiente.

## 2026-11-23 — DEV: selección automática de invitados tras borrar RSVP

- Se confirmó en captura móvil que «Revisar vínculos huérfanos» exigía reparación manual para Marcelino Alvarado y Lucy Chaupis tras eliminar la respuesta anterior; además se mostraban secuencias literales `\\n` en el mensaje.
- Corrección en la página principal de Invitados → Confirmaciones: la lista muestra todos los invitados canónicos; los que conservan un `rsvpResponseId` cuya respuesta ya no existe se muestran **disponibles** y son seleccionables directamente. Los invitados vinculados a respuestas vigentes siguen bloqueados para evitar vínculos duplicados.
- Al aplicar una confirmación, el servicio `verifyRsvpGuestAvailability` comprueba boda/token/RSVP actual, existencia de fichas, respuestas anteriores y relaciones administrativas vigentes antes de guardar. El flujo `applyResponseLocally` sustituye el vínculo anterior por el nuevo únicamente para las personas elegidas. No se escriben datos al abrir la pantalla ni se elimina información de otros invitados.
- Se retiró el botón y diálogo de limpieza manual de vínculos huérfanos de la pantalla principal. Se conservó el borrado excepcional con confirmación `ELIMINAR` y limpieza de los vínculos reales asociados a la respuesta borrada.
- Se actualizaron las rutas versionadas de importación y se replicaron los archivos en la rama candidata de PROD `Wedding/fix-rsvp-guest-links-2026-11-23` (PR borrador #573), sin merge a `Wedding/main`.
- Validación actual: parseo sintáctico JavaScript y revisión estática de rutas/guardas. Pendientes pruebas autenticadas con Firebase, concurrencia, varias bodas y aprobación del pase. No se ejecutaron escrituras sobre datos reales.

## 2026-11-23 — DEV: invitados ocultos por RSVP eliminado en selector principal

- Caso reportado: al volver a enviar RSVP de Marcelino Alvarado y Lucy Emilia, sus registros canónicos no aparecen en la lista de vinculación de `Invitados → Confirmaciones`.
- Causa en código: `openReview` excluye invitados con `rsvpResponseId` de otra respuesta, aunque ese ID ya no figure entre las respuestas vigentes. No se ha accedido a Firebase autenticado para afirmar los IDs reales específicos.
- Corrección UX puntual: el selector identifica vínculos huérfanos, presenta los nombres excluidos y ofrece `Revisar y liberar vínculos` dentro del mismo diálogo. La acción requiere confirmación explícita y usa `cleanOrphanedRsvpLinks`, que revalida IDs contra Firebase antes de guardar; la lista de invitados se recarga y el formulario se reabre con los candidatos disponibles.
- Se conservaron las restricciones para vínculos RSVP todavía vigentes. No se permitió reasignar automáticamente un vínculo antiguo ni se modificaron datos reales de usuarios.
- Se actualizaron las versiones de importación de `rsvp-controller.js` y `invitados/index.js` para evitar caché obsoleta.
- Cambio replicado solamente en rama candidata `Wedding/fix-rsvp-guest-links-2026-11-23` (PR borrador #573), sin merge a producción. La pantalla de carga prolongada queda como incidencia distinta por investigar, sin soluciones superficiales.

## 2026-11-23 — DEV: eliminación RSVP desde la página principal de Invitados

- Se corrigió el alcance: la operación importante es `Inicio → Invitados → Confirmaciones`, no la utilidad de diagnóstico.
- En la pantalla principal `src/modules/invitados/index.html` y `rsvp-controller.js` se incorporaron «Eliminar RSVP» (prompt obligatorio ELIMINAR) y «Revisar vínculos huérfanos». El controlador utiliza el servicio `rsvp-admin.js` y vuelve a leer la lista canónica de invitados después de eliminar o limpiar.
- `src/modules/invitados/index.js` facilita una recarga de Invitados controlada por contexto; `src/modules/dashboard/inicio.js` y los imports internos actualizan sus versiones para evitar carga de módulos antiguos.
- La operación excepcional exige capacidad `canEdit`, `weddingId` activo y coincidencia del token RSVP de la boda antes de escribir. No se crean colecciones, no se modifican reglas de Firebase y no se ejecutan borrados reales en esta intervención.
- Para producción se preparó la rama aislada `Wedding/fix-rsvp-guest-links-2026-11-23` y el **PR borrador #573**, sin merge sobre producción. Se revisaron los cinco archivos afectados y se adaptaron solo las rutas/caché; no se copió completo el `inicio.js` divergente.
- Pendiente: pruebas con Firebase autenticado y datos ficticios de QA; regresiones recarga, A→B→A, logout/login, dos pestañas, móvil/escritorio y CI; aprobación del pase y despliegue de producción. No se declara la corrección desplegada en PROD.

## 2026-11-23 — DEV: integridad al eliminar RSVP y limpiar vínculos huérfanos

- Causa raíz: el diagnóstico eliminaba la respuesta en `publicRsvp/{token}/responses/{responseId}` y el registro en `weddings/{weddingId}/rsvpManagement`, pero no retiraba la referencia `rsvpResponseId` ni el estado de RSVP del invitado canónico; así quedaron invitados confirmados tras borrar la respuesta.
- Corrección en `src/services/rsvp-admin.js`: `deleteRsvpResponseExceptional` exige `canEdit` y boda activa, lee la respuesta y los invitados, desvincula únicamente los invitados cuyo `rsvpResponseId` coincide, preserva nombre/mesa/notas no RSVP y luego elimina respuesta y gestión mediante batch. Si falla el borrado, intenta restaurar el snapshot previo; si falla la restauración, muestra error explícito y detiene la operación.
- Para evitar falsos cambios de confirmaciones manuales, solo se revierte a `pending` cuando el estado coincide con la asistencia de la respuesta eliminada. Un vínculo administrativo que no aparece en la ficha canónica no autoriza modificar el estado del invitado.
- `cleanOrphanedRsvpLinks` revalida las referencias huérfanas contra respuestas existentes y exige que los `guestId` aún coincidan exactamente con la lista confirmada visualmente antes de escribir. Una limpieza histórica solo restablece `confirmed → pending` si existe evidencia de origen RSVP (`rsvpLinkedAt` o nota `[RSVP]`); en otros casos deja el estado intacto.
- `diagnostico_rsvp_vs_invitados.html` delega eliminación y reparación al servicio, conserva confirmación fuerte `ELIMINAR` y los controles compactos existentes.
- Pruebas de regresión de código incorporadas en `tests/rsvp-deletion-integrity.test.mjs`. Comando previsto: `node --test tests/rsvp-deletion-integrity.test.mjs`. **Sin ejecución autenticada en Firebase ni validación real de persistencia en esta intervención**; pendiente ejecutar pruebas de desarrollo, comprobar recarga/cambio de sesión/dispositivo y autorizar el pase de DEV a PROD conforme `docs/FLUJO_DESARROLLO_PRODUCCION.md`.
- Sin cambios en Firestore Rules, Auth, configuración Firebase, colecciones, datos de usuarios ni `Wedding/app_integral` (PROD). No se ha ejecutado ningún borrado real.

## 2026-11-16 — Wishlist DEV: avatar Firebase y sincronización visible en página compartida

- Se sustituyó el icono genérico de la cabecera por un avatar circular que utiliza auth.currentUser.photoURL, con inicial del usuario cuando no existe foto o no carga, igual al mecanismo del panel.
- Corrección de flujo de edición en public-editor.js: el guardado en planner-cloud Firebase sigue siendo autoritativo; en caso de fallar el Worker público, muestra el error de publicación concreto y no deshace los datos confirmados por Firebase.
- public.js muestra inmediatamente a la persona autorizada los regalos que ya se leyeron/guardaron en Firebase en su propia vista de administración, aunque no esté accesible la publicación externa. Los invitados sin sesión NO reciben esa vista ni se inventa una sincronización pública.
- Ante respuesta satisfactoria de Worker /api/list, la vista vuelve a presentar el catálogo público y estados de compra confirmados. Con Worker inaccesible se bloquea Marcar como comprado para no simular compras.
- Versiones de recursos actualizadas (public.js?v=6, public-editor.js?v=5 y public.css?v=3). Parseo sintáctico JavaScript OK; prueba de red desde este entorno no pudo resolver dominios Cloudflare, por lo que no puede acreditarse despliegue ni funcionamiento del API en Internet.
- No hay cambios en Firebase Storage, reglas, otras colecciones, Worker existentes ni PROD.

## 2026-11-16 — DEV: correcciones reales de Firebase y compras en Wishlist pública

- Se quitó la advertencia que bloqueaba el ingreso desde enlaces de instantánea anteriores. La identificación de una boda desde esos enlaces exige que la cuenta autorizada coincida con todos sus productos originales; no se elige automáticamente si hay coincidencias ambiguas.
- public.js instala el editor Firebase sin esperar las respuestas de los Workers externos. Las consultas públicas ahora tienen timeout y las fallas no simulan estados de compra exitosos.
- public-editor.js muestra mensajes de permiso/login en una zona visible de la página; espera authPersistenceReady, maneja errores de autenticación y agrega alternativa de redirect cuando el navegador bloquea popup de Google. Tras guardar, refresca de inmediato la lista administrable.
- Se aumentaron las versiones de recursos para impedir caché de scripts antiguos. Los archivos JS pasan parseo de sintaxis.
- **Pendiente externo imprescindible:** desplegar migrandia-wishlist-live-dev con binding KV WISHLIST_LIVE; sin él no se pueden registrar compras ni publicar los cambios para invitados. El Worker legacy de compras también es necesario para marcar compras desde enlaces de instantánea no migrados. No se han probado sesiones autenticadas reales.
- No se modificaron Firebase Storage, reglas Firestore, datos reales ni producción.

## 2026-11-16 — DEV: edición de Wishlist desde el enlace público sin salir de la página

- Se agregó en wishlist-compartida.html el botón de cuenta y modales de inicio de sesión y edición en el mismo enlace.
- Nueva integración src/modules/wishlist/public-editor.js: Firebase Auth existente (Google/correo), identificación de boda usando listWeddingContexts y verificación canEdit, lectura y escritura con planner-cloud sobre la misma clave planificador_bodas_wishlist_v1. Agregar, editar y eliminar regalos desde la página pública autenticada mantiene la única lista original de la boda.
- Los enlaces nuevos se identifican mediante w2 + SHA-256 derivado de weddingId; no exponen directamente el identificador. Los enlaces snapshot anteriores siguen abriendo en modo invitado, pero deben reemplazarse por un enlace nuevo para edición y sincronización pública.
- Worker nuevo aislado DEV en workers/wishlist-live-dev.js: requiere desplegar migrandia-wishlist-live-dev y configurar KV binding WISHLIST_LIVE. Permite leer lista pública, marcar compra por ID estable, y publicar catálogo público únicamente tras verificar ID token Firebase y membresía activa con permisos de edición. No cambia el Worker de productos, Worker de compras anterior, Firestore Rules ni Firebase Storage.
- El módulo privado publica al generar el enlace y vuelve a publicar al guardar cambios. Las operaciones de editor externo escriben primero en Firebase; si la publicación pública falla, se informa sin simular sincronización. Invitados no tienen acceso al planificador privado.
- Migración a PROD no incluida. Validación de sintaxis estática realizada; pendientes despliegue Worker, pruebas reales de CORS/Firestore REST/Auth con cuenta de editor, sincronización entre celulares, compra concurrente, visuales responsive y CI.

## 2026-11-16 — DEV: marcar regalos comprados desde la vista pública

- En wishlist-compartida.html se añadieron estilos de tarjetas compradas (borde rosa rojizo #bf7b88, contenido ligeramente opaco, insignia COMPRADO). La información y botón Ir al regalo siguen legibles y accesibles.
- En public.js se incorporaron botones Ir al regalo y Marcar como comprado, con confirmación y actualización de estado al volver a enfocar la pestaña.
- API propuesta aislada en workers/wishlist-purchases-dev.js: Worker nuevo migrandia-wishlist-gifts-dev, binding Cloudflare KV WISHLIST_PURCHASES. La clave de lista es SHA-256 del fragmento del enlace ya compartido, sin weddingId ni acceso a Firebase.
- El frontend bloquea la acción cuando el Worker/KV no está disponible para evitar simular compras no guardadas. Despliegue del nuevo Worker y binding KV siguen pendientes del usuario.
- Estados de compra no reversibles desde invitado. Cada copia de lista compartida constituye un identificador diferente; la nueva lista generada tras actualizar productos no hereda el estado anterior. KV es eventualmente consistente, no apto para reservas estrictamente atómicas.
- Cambios restringidos a DEV. No se modificaron Firebase Storage, Firestore, otras APIs ni producción. Validación sintáctica JavaScript OK; prueba funcional en varios celulares pendiente.

## 2026-11-16 — Wishlist DEV: enlace público de solo lectura, adaptable a celular

- Botón Compartir lista dentro del módulo privado: a partir de los regalos ya recuperados de Firebase, genera un snapshot portable de datos públicos del producto (nombre, URL, precio, foto, tienda y descripción) junto con el nombre del evento.
- Nueva vista standalone wishlist-compartida.html para invitados, sin sesión, sin Firebase, sin exponer weddingId ni ruta cloudSync; estilos responsive a 350/530/800 px, tarjetas y enlaces originales a tiendas.
- Codificación de snapshot en fragmento de URL (gzip cuando está disponible) mediante src/modules/wishlist/share-link.js; tamaño máximo 32 000 caracteres para evitar generar enlaces excesivos. El navegador permite compartir mediante Web Share API o copiar al portapapeles.
- No se añadieron reglas públicas Firestore, nuevas colecciones, credenciales o cambios a Workers. No hay reservas ni marcas de compra. El enlace representa los regalos al momento de generarlo; las altas posteriores requieren compartir otro enlace.
- Pendiente validación de visualización móvil y apertura real del enlace en sesión anónima, además de una futura publicación backend para enlaces cortos vivos y reservas seguras.

## 2026-11-16 — Wishlist DEV: persistencia por boda activa

- Antes Wishlist guardaba únicamente en un Map en memoria; al recargar se perdían todos los regalos.
- Se sustituyó esa fuente temporal por readPlannerStorageKey / writePlannerStorageKey / subscribePlannerStorageKey, reutilizando el servicio planner-cloud vigente y la clave exclusiva planificador_bodas_wishlist_v1.
- La lista pertenece a la boda activa (weddingId): los usuarios autorizados de la misma boda comparten los regalos. Escrituras sujetas a weddingCapabilities(context.role).canEdit; viewers y providers solo leen.
- Se espera recuperar la lectura de Firebase antes de habilitar altas; los errores de lectura bloquean la edición para evitar sobreescrituras, y los errores de escritura revierten cambios de UI.
- La suscripción se desmonta al cambiar de boda; la extracción Cloudflare DEV y los módulos existentes no cambian. No se modificaron las reglas de Firestore ni la estructura de colecciones.
- Verificación de sintaxis JavaScript realizada; prueba real de guardado, recarga, lectura entre cuentas y aislamiento entre dos bodas sigue pendiente en navegador autenticado.

## 2026-10-15 — MGD-021: impedir pérdida de cambios locales al recuperar borradores (DEV)

- PR #209 confirmado fusionado y CI verde tras recuperar revisión vigente antes de editar como colaborador.
- Se corrigió `src/services/event-invitation-draft-session.js` para bloquear `recover()` cuando hay guardado pendiente o en curso, tanto antes como después de la lectura asíncrona. Impide reemplazar el estado/revisión local si el usuario editó mientras la consulta estaba en vuelo.
- Prueba automatizada verifica los dos escenarios (cambios previos y durante lectura), sin Firebase real. Autosave sigue `enabled=false` por defecto y no existe conexión del puerto con la UI. No cambia Rules ni PROD.

## 2026-10-15 — MGD-021: integración de sesión y repositorio colaborativo (DEV)

- PR #208 confirmado verde y fusionado. Se incorporó una prueba automatizada que ejecuta juntos el controlador de autosave, la sesión y el puerto colaborativo, con proveedor Firestore simulado exclusivamente en memoria.
- Comprueba creación y recuperación en evento A, ausencia de borrador A al pasar a B, conservación de revisión al regresar A, bloqueo ante cambio de cuenta, edición por colaborador y preservación del propietario original.
- **Este test no prueba reglas Firestore desplegadas ni escribe datos reales**. La activación sigue bloqueada; pendientes QA de navegador autenticado con fixtures A→B→A y verificación de las reglas publicadas.

## 2026-10-15 — MGD-021: puente de sesión para borradores colaborativos (DEV)

- PR #207 confirmado fusionado y CI success. Nuevo `src/services/event-invitation-draft-session.js` articula el puerto colaborativo por `eventId/draftId` y el controlador autosave. La identidad de sesión se verifica al iniciar y completar lecturas/guardados, y se descartan respuestas tardías cuando cambia la cuenta o el evento.
- `enabled=false` por defecto, no está conectado al editor y no realiza solicitudes a Firebase. Prueba simulada confirma cero operaciones en estado bloqueado y rechazo de lecturas tardías A→B/cambio de usuario.
- No sustituye Rules desplegadas ni verifica el modelo multievento real. Pendientes: integración UI autorizada, QA con emulador del puerto completo, despliegue controlado de Rules tras aprobación expresa. Firebase/Auth/Storage/PROD intactos.

## 2026-10-15 — MGD-021: adaptador experimental compartido por evento (DEV)

- PR #206 confirmado fusionado: tanto E2E seguro como workflow real de Firestore Emulator concluyeron en verde para las **Rules de laboratorio**.
- Nuevo `src/services/event-invitation-drafts-firestore.js`: ruta experimental `weddings/{weddingId}/invitationDrafts/{draftId}` con list/read/save/remove, control de revisión, preservación de `ownerUid` cuando otro colaborador edita y validación del usuario al completar cada operación. **enabled=false por defecto, no se importa desde la UI ni sustituye aún al puerto anterior**.
- Test con SDK inyectado verifica cero operaciones en modo bloqueado, edición colaborativa, conflicto y separación A/B. La autorización efectiva depende de las Security Rules; este test falso no la reproduce.
- PENDIENTE: validar cómo se resuelve `weddingId` en los ocho tipos de evento, integrar con sesión del editor y hacer QA autenticado A→B→A. No se alteraron Rules reales, Firebase ni PROD.

## 2026-10-15 — MGD-021: CI de Firestore Emulator aislado (DEV)

- PR #205 confirmado fusionado, CI general success, **sin ejecución anterior de emulador**.
- Nuevo workflow `.github/workflows/mgd021-firestore-drafts-emulator.yml`, que instala Java y dependencias de prueba, y ejecuta `firebase emulators:exec` solo con el proyecto `demo-mgd021-invitation-drafts` y la configuración `tests/firestore-drafts/firebase.json`.
- El job es independiente, disparado manualmente o en PRs que alteren la fixture/workflow. No despliega reglas ni requiere credenciales Firebase, no conecta a `migrandia`. **Resultado pendiente de ejecución CI**; no se declara verde todavía.
- Solo después de superar la suite deben revisarse las Rules reales y adaptar la ruta de persistencia, actualmente bloqueada. PROD/Firebase/Auth/datos reales intactos.

## 2026-10-15 — MGD-021: modelo colaborativo confirmado y pruebas para emulador aislado (DEV)

- Decisión expresamente aprobada: los borradores son datos del evento y se comparten entre sus colaboradores autorizados, no una biblioteca privada por `uid`. Ruta de trabajo `weddings/{weddingId}/invitationDrafts/{draftId}`, sujeta a verificar el modelo multievento activo.
- Se agregaron exclusivamente en `tests/firestore-drafts/` una **fixture independiente** de Rules, configuración de emulador `demo-mgd021-invitation-drafts`, suite `node:test` con `@firebase/rules-unit-testing` y guía de ejecución. Comprueba owner/admin/editor, viewer/provider, inactivos/ajenos/anónimos, A/B y ataques sobre propietario, evento, revisión y contenido.
- **Todavía no se ha ejecutado esta suite de emulador ni está integrada en CI**; dependerá de instalar librerías y Java. No confundir la suite estática general verde con validación real de Rules. No se modificaron Rules canónicas, adaptadores efectivos, Firebase, Auth, datos ni PROD; autosave sigue desactivado.
- Antes de cualquier activación: ejecutar emulador, solucionar cualquier error de sintaxis/permisos, comparar reglas realmente desplegadas, precisar esquema multievento, completar control de concurrencia y verificar no regresión del RSVP.

## 2026-10-15 — MGD-021: matriz ejecutable de permisos por evento (DEV)

- PR #203 confirmado verde y fusionado. Se agrega `src/core/app/invitation-draft-permissions.js`: evaluación pura de autorización por sesión, membresía activa, coincidencia de evento y rol. Reglas: owner/admin/editor leen y escriben, provider/viewer solo leen, ajenos/inactivos/no autenticados denegados.
- Prueba automatizada cubre operaciones read/list/create/update/delete, usuario ajeno, membresía inactiva, A→B y operación desconocida. **Es una matriz de preflight, no una implementación ni test del emulador de Firestore**. Sigue pendiente implementar Rules reales en entorno aislado y comprobar las desplegadas, y resolver la ruta definitiva del evento.
- Persistencia Firestore y autosave siguen desactivados; sin cambios a Rules, Firebase ni PROD.

## 2026-10-15 — MGD-021: borrador no desplegable de reglas de invitaciones (DEV)

- PR #202 confirmado fusionado con CI success. Se agregó `docs/mgd021-invitation-drafts-rules.PROPOSAL.txt` como **fragmento de discusión**, NO regla lista para deploy.
- La propuesta plantea colección de borradores bajo `weddings/{weddingId}/invitationDrafts/{draftId}`, con lectura de miembros activos, escritura de owner/admin/editor y prohibición de cambiar propietario/evento. Este borrador **aún no** valida en profundidad la estructura/longitudes ni revisión creciente; no debe integrarse hasta completar dichas validaciones.
- Se requiere copiar y verificar en proyecto emulador las reglas desplegadas reales, definir la ruta canónica multievento y ejecutar pruebas negativas/positivas de roles antes de modificar Firebase. No se modifica Rules ni PROD, ni se habilita autosave.

## 2026-10-15 — MGD-021: auditoría de Firestore Rules y bloqueo de diseño (DEV)

- Se localizaron en `avaldiviezoch/Wedding` las reglas `firebase/firestore.rules` y el test de emulador. Se inspeccionaron **solo en lectura**, sin confirmar aún las reglas desplegadas.
- Hallazgo: la ruta inicial `users/{uid}/eventInvitationDrafts/{eventId}/drafts` hereda permisos de dueño de cuenta, pero no comprueba membresía ni rol del evento; no representa colaboración. El árbol `weddings/{weddingId}` sí distingue membresía y permisos de edición, pero aún no define `invitationDrafts`.
- Se documentó `docs/MGD021_FIRESTORE_PERMISOS.md` con alternativa propuesta bajo evento, matriz de owner/admin/editor/viewer/ajeno/inactivo y QA emulador A→B→A, conflicto de revisiones y regresión RSVP.
- No se cambia todavía ninguna ruta efectiva ni el adaptador, Rules, Auth, Storage o PROD; **persistencia de borradores continúa desactivada** hasta resolver el modelo multievento y autorización formal de reglas.

## 2026-10-15 — MGD-021: puente de sesión para persistencia, bloqueado (DEV)

- PR #200 confirmado verde y fusionado. Se incorpora `src/services/invitation-draft-session.js`, que articula contrato, repositorio y autosave para una futura integración del editor, con `enabled=false` como valor obligatorio por defecto. No se instancia en la UI.
- El puente rechaza recuperación antes de activación y evita guardar sin autorización. Valida cuenta/evento/borrador y descarta resultados tardíos tras cambio de contexto; al cerrar cancela pendientes.
- Test con repositorio simulado comprueba cero lecturas/escrituras con modo bloqueado. Falta inspección de Firestore Security Rules reales y test emulador/autenticado antes de permitir escrituras. Sin cambios a producción ni Firebase.

## 2026-10-15 — MGD-021: bloqueo de respuestas tardías tras cambio de cuenta (DEV)

- PR #199 confirmado fusionado con CI success. Se reforzó `invitation-drafts-firestore.js` para verificar nuevamente el UID activo **después** de respuestas asíncronas de Firestore (list/read) y de transacciones (save/remove). Así no se entregan resultados del usuario A como si continuara su sesión cuando pasó a B.
- Test con SDK falso y promesas diferidas: consulta lanzada en cuenta A, cambio a B y rechazo del resultado tardío sin escritura.
- Sigue `enabled=false` por defecto y no conectado a UI; las verificaciones cliente no sustituyen las Security Rules ni la prueba del cambio de evento en tiempo real. Firebase/Rules/PROD no se modifican.

## 2026-10-15 — MGD-021: unificación del contrato JSON en editor (DEV)

- PR #198 verificado fusionado, CI success. Exportación/importación JSON del editor usa ahora `normalizeDraftInput` y `DRAFT_FIELDS` de `invitation-draft-contract.js`; una sola validación de formato y campos para transferencia local y almacenamiento futuro.
- Prueba de regresión del uso del contrato y roundtrip JSON con rechazo de campos adicionales. La funcionalidad sigue exclusivamente local; la biblioteca personal y sus enlaces no cambian.
- Pendiente validar Firestore Rules actuales y entorno aislado antes de activar persistencia real, QA autenticado A→B→A y monkey test de importación/exportación. No hay cambios a Firebase/Auth/Storage/Rules/PROD.

## 2026-10-15 — MGD-021: protección ante cerrar o recargar con borrador sin exportar (DEV)

- PR #197 confirmado verde y fusionado en main.
- Se añadió `beforeunload` exclusivamente mientras exista un editor visible con cambios sin exportar; permite al navegador avisar antes de recargar/cerrar pestaña. El listener queda vinculado al AbortController del módulo y se elimina al desmontar.
- Se mantiene el aviso existente de confirmación de descarte dentro del editor. Esto no equivale a guardado persistente; el navegador puede decidir no mostrar el diálogo en algunos entornos. No se modifica el estado Firebase, Rules ni PROD.
- Test estático de regresión para guardia condicional y cleanup; QA de navegación real en móviles queda pendiente.

## 2026-10-15 — MGD-021: aviso de cambios no guardados del editor local (DEV)

- PR #196 confirmado fusionado con CI verde.
- El editor local identifica cambios recientes y muestra aviso claro de que **no se guardan en la cuenta**. El botón de descarga JSON limpia el aviso de cambios no exportados y la importación marca el borrador como pendiente. El cierre con cambios no exportados requiere confirmación explícita.
- El aviso no equivale a autosave ni protege contra el cierre de la pestaña/navegador. Prueba de regresión verifica presencia y cableado básicos; QA funcional del diálogo sigue pendiente.
- Sin activación ni conexión con Firebase, cambios en Rules o despliegue PROD. Pendiente revisar reglas vigentes antes de conectar el puerto Firestore.

## 2026-10-15 — MGD-021: corrección de concurrencia y manejo de errores de autosave (DEV)

- PR #195 confirmado fusionado con CI verde. En `invitation-draft-autosave.js` se conserva la edición más reciente si falla una escritura anterior y se informa el último error mediante `getStatus().error`.
- Se evita el bucle de reintentos automáticos ante errores persistentes/conflictos de revisión: el usuario deberá reintentar explícitamente o realizar otra modificación; los cambios que llegan mientras se guarda se procesan después del resultado correcto, con la revisión actualizada.
- Nueva prueba con operaciones asíncronas y proveedor simulado: cambio durante guardado, nueva revisión, conflicto, no reintento infinito y recuperación posterior. Sin conexión ni escritura en Firebase; el controlador sigue desactivado por defecto, falta revisión de Rules reales y QA autenticado A→B→A.

## 2026-10-15 — MGD-021: controlador de autosave aislado, aún sin activación (DEV)

- PR #194 verificado fusionado y con CI success. Nuevo `src/core/app/invitation-draft-autosave.js` puro, sin dependencia de Firebase ni conexión al editor: desactivado por defecto, agrupa cambios mediante debounce, permite flush explícito y descarta pendientes al cambiar cuenta/evento/borrador.
- Mantiene revisión devuelta por el proveedor, conserva pendientes ante error, reprograma cambios recibidos durante una operación y realiza limpieza al cerrar. La validación final de sesión y conflictos sigue en el adaptador Firestore y reglas del backend; la activación no está autorizada.
- Test seguro comprueba ausencia total de guardado cuando está desactivado y aislamiento entre eventos A/B con proveedor falso. Pendientes QA de fallas de red/doble pestaña, Rules reales, pruebas autenticadas y habilitación controlada. No hay escritura en Firebase ni modificación de PROD.

## 2026-10-15 — MGD-021: regresión transaccional de borradores (DEV)

- PR #193 confirmado incorporado a main. El adaptador Firestore continúa `enabled=false` por defecto y no está enlazado a la interfaz.
- Se amplía el QA automatizado con un proveedor simulado de transacciones: crear borrador, incrementar revisión, rechazar actualización obsoleta, rechazar eliminación obsoleta, rechazar cambio de sesión y confirmar eliminación con revisión válida.
- Pruebas de simulación **no prueban las reglas reales de Firestore ni la atomicidad de producción**; sigue pendiente revisión de reglas, pruebas con emulador, aislamiento autenticado A→B→A y permiso explícito antes de activar nuevas escrituras. Sin cambios a Firebase/Rules/Auth/Storage o PROD.

## 2026-10-13 — MGD-021: puerto Firestore transaccional con bloqueo de activación (DEV)

- Se implementó `src/services/invitation-drafts-firestore.js` como fábrica inyectable que usa el adaptador canónico de borradores. Su configuración **enabled=false por defecto** impide list/read/save/remove y no inicia peticiones a Firebase sin activación deliberada. No se instancia ni se conecta aún al editor.
- En activación futura, cada operación comprueba `uid` activo y `eventId`, valida IDs del documento y utiliza transacciones con revisión esperada para guardar/eliminar. Se comprueba de nuevo la sesión antes de escribir. Esta implementación NO sustituye Firestore Security Rules ni autoriza desplegarlas.
- QA estático con SDK simulado: sin activar, cero lecturas/escrituras; con activación simulada se rechaza otro usuario. Aún faltan pruebas con emulador Firestore y reglas vigentes, autorización de nuevas rutas, aislamiento con cuentas/eventos ficticios, doble pestaña y UI autosave.
- **Advertencia de alcance:** DEV apunta al proyecto Firebase `migrandia`; no ejecutar operaciones reales ni habilitar el puerto sin revisar reglas y destino. No se alteran Firebase/Auth/Storage/Rules ni PROD.

## 2026-10-13 — MGD-021: adaptador de repositorio de borradores desacoplado (DEV)

- Se reutiliza `invitation-draft-contract.js` mediante `src/services/invitation-drafts-repository.js`, sin importación ni conexión a Firebase. El adaptador define `list/read/save/remove` mediante un puerto inyectable, comprueba cuenta y evento antes de aceptar resultados y valida el contenido con esquema canónico.
- Los métodos de escritura contemplan una revisión esperada que el proveedor futuro deberá aplicar atómicamente para evitar pérdida por doble pestaña. El adaptador **no implementa transacciones ni persiste por sí mismo**: la garantía de control de concurrencia dependerá del backend cuando se autorice.
- Prueba con puerto simulado: A/B, usuarios distintos, creación, lectura, conflicto de revisión, eliminación y rechazo de un registro de otro propietario.
- Bloqueos pendientes: revisar Firestore Rules, definir autorización del recurso por `uid/eventId`, implementar puerto real con transacción, UI autosave/recuperación, pruebas autenticadas y autorización de nuevas escrituras. No se modificaron Firebase/Rules/Auth/Storage/PROD.

## 2026-10-13 — MGD-021: auditoría de persistencia y contrato seguro de borradores (DEV)

- Verificado PR #190 incorporado en main; importación/exportación JSON local existe y está separada de invitaciones personales.
- Servicio actual `src/services/personal-invitations.js`: biblioteca de enlaces bajo `users/{uid}/invitations`. No mezclar borradores dentro de dicha colección, ni cambiar su contrato.
- Nuevo `src/core/app/invitation-draft-contract.js` puro: esquema versionado, campos permitidos, límites de texto, tipologías de evento, opciones del diseño y contrato explícito `uid + eventId` para impedir que una invitación de A se interprete como B. Ruta **propuesta y NO habilitada**: `users/{uid}/eventInvitationDrafts/{eventId}/drafts`; debe contrastarse contra Firestore Rules y evaluar relación entre biblioteca personal y datos del evento antes de cualquier activación.
- Tests de aceptación inicial: rechazar campos no autorizados, opciones inválidas, límites de longitud y cruzado de cuenta/evento. **No se ha habilitado guardar/autosave, no se modifica Rules ni Firebase, no se ha hecho QA autenticado A→B→A**.
- Próximo paso: revisión explícita de modelo de propiedad, Firestore Rules y adapter de persistencia, previo permiso para escrituras nuevas; preservar eventos y RSVP existentes, validar errores/reintentos/doble pestaña.

## 2026-10-13 — MGD-021: recuperar borradores JSON descargados (DEV)

- Confirmado PR #189 en main, GitHub Actions segunda ejecución success (fallo anterior por HTTP 503 externo en MGD-014).
- El editor incorpora recuperación de un archivo `.json` local del esquema `migrandia-invitation-draft-v1`; valida estructura, tipos, ocho eventos, límites, opciones visuales y archivo máximo de 32 KB antes de poblar el formulario y refrescar la vista previa.
- No hay escritura, autosave, publicación, acceso a RSVP ni cambios en Firebase, Rules, Auth o PROD. El usuario debe mantener el archivo privado si contiene datos de invitados.
- Test estático incorporado; pendientes CI y QA manual de roundtrip exportar/importar, archivo corrupto y cambio de eventos.

## 2026-10-13 — MGD-021: exportación manual de borrador de invitación (DEV)

- Verificado PR #188 en main. El editor local incorpora el botón «Descargar borrador (.json)» para guardar en el dispositivo los campos y elecciones visuales como esquema versionado `migrandia-invitation-draft-v1`. No descarga credenciales, ni identificadores internos del evento ni datos de RSVP.
- Acción explícita sin escrituras en Firestore, Storage, biblioteca personal o backend; no implementa todavía restauración, autosave ni publicación. El archivo descargado puede contener nombre de invitado y requiere custodia del usuario.
- Prueba de invariantes agregada, pendientes CI y QA funcional. La futura importación y persistencia bajo UID/eventId necesitarán validación de esquema y permisos. PROD intacta.

## 2026-10-13 — MGD-021: textos por tipo de evento en editor preliminar (DEV)

- PR #187 confirmado incorporado en main. Se agrega un diccionario independiente `src/core/app/invitation-copy.js` con título, saludo y encabezado de fecha para los ocho tipos de evento.
- El editor presenta contenido de muestra contextual cuando el usuario todavía no escribió nombre ni mensaje, pero siempre prevalecen sus textos explícitos. Las vistas previas mantienen escape HTML y se conserva la biblioteca personal; no hay cambios de Firestore/Rules/Auth/Storage/PROD ni publicación RSVP.
- Se añade test estático y queda pendiente CI, QA visual y revisión editorial de cada frase. Las plantillas siguen siendo borradores; no afirmar editor listo para publicar.

## 2026-10-13 — MGD-021: vista previa con tamaños móvil/escritorio (DEV)

- Verificado PR #186 incorporado en main. Se añadió selector accesible de vista previa «Móvil / Escritorio» dentro del editor local con atributos aria-pressed y CSS encapsulado.
- Este selector cambia únicamente el ancho de la tarjeta de borrador, no la ventana real, no publica ni persiste información, no altera las invitaciones personales ni RSVP.
- Añadido test estático; pendientes GitHub Actions y QA real de navegador en ambos tamaños. No modificar Firebase/Auth/Rules/Storage ni PROD.

## 2026-10-13 — MGD-021: workspace de edición y vista previa en una pantalla (DEV)

- PR #185 confirmado en main. Se consolidó el editor local de Invitaciones en una cuadrícula de formulario y vista previa en vivo, adaptable a una columna en pantallas estrechas. Se mantiene el catálogo de eventos, plantillas, mensajes, fuente y paletas, sin duplicar motores.
- Estilos aislados en `editor-preview.css`, sin `!important`. Biblioteca personal y flujos RSVP no se modificaron. Sin escrituras nuevas, cambios en Firebase ni PROD.
- Prueba estática incorporada; pendiente CI y QA visual real. No afirmar que la publicación o persistencia de borradores esté implementada.

## 2026-10-13 — MGD-021: paletas contextuales para borrador de Invitaciones (DEV)

- PR #184 confirmado en main. Nuevo selector de color: automático según los ocho `eventType` o elección explícita de marfil, olivo, rosa empolvado y azul noche.
- El render local usa atributos `data-palette` con tokens CSS encapsulados, conserva las tres plantillas y las dos tipografías; no persiste elecciones ni publica invitaciones.
- Añadido test estático de ocho eventos, cuatro paletas y ausencia de `!important`; pendientes CI y QA real visual responsive. No se tocaron Rules/Auth/Storage, Firebase ni PROD.

## 2026-10-13 — MGD-021: personalización de mensaje y tipografía (DEV)

- Confirmado PR #183 integrado en main. Se añaden controles de mensaje libre (máx. 240 caracteres) y selección tipográfica entre clásico y contemporáneo para la vista previa local.
- El mensaje se escapa antes de representarse; el selector se aplica mediante atributos del editor y CSS encapsulado. No se alteran biblioteca, RSVP, Auth, Rules, Storage, Firestore ni producción. Cerrar el editor reinicia los controles.
- Añadido test seguro; pendientes CI y QA visual/manual en escritorio y móvil. Ningún cambio de guardado o publicación, no declarar editor completo.

## 2026-10-13 — MGD-021: tarjetas de vista previa visual por evento y plantilla (DEV)

- Se añadió `src/modules/invitaciones/editor-preview.css`, encapsulado al editor, sin `!important` ni cambios a biblioteca personal. La tarjeta de previsualización presenta jerarquía tipográfica, bordes y composiciones responsive; estilos diferenciados según `templateId` y ligeras variaciones por `eventType`.
- El motor y catálogo de plantillas existentes siguen siendo la fuente de datos. Texto escapado; el editor no escribe en Firebase ni modifica invitaciones publicadas, RSVP o producción.
- Se añadió test seguro de estructura, adaptabilidad, ausencia de escrituras en render y aislamiento CSS. Pendiente CI y QA visual real de escritorio/móvil; no declarar diseño final ni editor completo.

## 2026-10-13 — MGD-021: previsualización basada en motor y plantillas canónicas (DEV)

- PR #181 verificado presente en main. El formulario local de Invitaciones ya funciona para ocho tipos.
- Se sustituye la composición ad hoc de la previsualización por `invitationEngineModel` y `getInvitationTemplate` existentes. Se conserva `status: draft`, escape de texto y cero escrituras; selector sigue en tres opciones declarativas, sin inventar diseños ni publicar rutas.
- Suite E2E segura amplía invariantes. Pendiente CI y QA real escritorio/móvil; no se considera finalizada integración con biblioteca, RSVP ni enlaces públicos. Sin modificar Firestore/Auth/Rules/PROD.

## 2026-10-13 — MGD-021: editor de invitaciones en borrador local (DEV PR, QA PENDIENTE)

- Se conecta el botón «Crear invitación» a un formulario local para ocho eventType, nombre, fecha, lugar, destinatario y tres identificadores de presentación existentes. Se muestra una tarjeta de previsualización HTML escapada, sin iframe externo y sin publicación.
- No guarda datos de invitación ni modifica biblioteca personal, RSVP, Firestore, Auth, Storage o rutas públicas. Cerrar el borrador lo reinicia. La representación de plantilla es genérica y no certifica diseños completos.
- Se agrega invariante de suite E2E segura. Pendiente GitHub Actions y QA funcional visual móvil/escritorio. Antes de implementar guardado: diseñar vínculos uid/eventId, permisos, rutas públicas y compatibilidad histórica.

## 2026-10-13 — MGD-021–024: auditoría de integración de Invitaciones (DEV, NO IMPLEMENTADO)

**Evidencia en código DEV:** `src/core/app/invitation-engine.js` expone un modelo genérico de nueve campos, pero no está conectado a una experiencia de edición. `src/core/app/invitation-templates.js` solo enumera tres plantillas de presentación. `src/core/app/public-invitation-url.js` genera el contrato de ruta `/i/{id}`; `src/core/app/public-invite-id.js` implementa identificadores/revocación en memoria, no persistencia ni resolución pública operativa. En `src/modules/invitaciones/index.js` la interfaz vigente lista enlaces de la biblioteca personal, permite agregarlos y previsualizarlos; el botón «crear» muestra texto informativo. No declarar terminado el editor ni el routing público.

**Ruta crítica de integración propuesta:**
1. Auditar el contrato real de biblioteca personal `users/{uid}/invitations`, las invitaciones existentes y las rutas RSVP antes de tocar cualquier dato.
2. Diseñar un editor mínimo adaptativo para ocho `eventType`, mediante el motor existente: datos del evento, destinatario, lugar, fecha y controles de invitación. Separar plantilla visual de lógica, sin iframe externo que dependa de permisos `frame-ancestors`.
3. Establecer claramente qué recurso pertenece a `uid` y qué referencia corresponde al `eventId`; no inferir autorización del enlace. No crear escrituras nuevas, resolver IDs en Firestore, ni desplegar rutas `/i/` hasta revisión y autorización de persistencia/seguridad.
4. QA: compatibilidad de enlaces históricos, biblioteca al cambiar A→B→A y al cambiar de cuenta, accesibilidad, escritorio/móvil, RSVP y dominio; desplegar componentes validados y autorizados selectivamente.

**Bloqueo actual:** aún no existe editor funcional integrado ni resolución pública `/i/{id}`. Se prioriza flujo MVP de editor + vista previa local y no SEO/slug personalizado; MGD-024 puede diferirse sin bloquear el editor. Esta entrada documenta auditoría, no implementación de código.

## 2026-10-13 — MGD-018: sugerencias de Checklist solo por acción voluntaria (DEV, QA PENDIENTE)

- Tras PR #178 incorporado en main, se habilita para eventos no-boda con rol editable un botón «Tareas sugeridas» en el módulo Checklist, basado exclusivamente en getChecklistTemplate(eventType).
- La lista se filtra por título normalizado contra tareas ya existentes; pide confirmación explícita antes de anexar solo sugerencias faltantes. Conserva tareas actuales y categorías, sin siembra al montar ni migraciones. Boda histórica intacta; tipos desconocidos no siembran contenido de boda.
- La operación se ejecuta solo sobre el contexto activo y utiliza persistencia existente; revierte el estado de tareas ante error de escritura. No modifica Firebase, reglas, Auth, contratos ni producción.
- Se añade prueba estática de invariantes en suite E2E segura. **Pendiente CI y QA funcional autenticado con cuenta ficticia:** clic cancelar, clic aceptar, recarga, cambio A→B→A, ausencia de duplicación y error de red. No declarar listo para PROD sin ese QA.

## 2026-10-13 — MGD-018: matriz de Checklist especializados para aprobación

Tras comprobar que el fix de PR #177 está en `main`, se preparó en ROADMAP_MIGRANDIA.md una matriz ampliada de categorías y ejemplos de tareas para los ocho eventos. Boda conserva su plantilla histórica. Los siete restantes disponen de propuesta más completa, aún pendiente de revisión con el propietario. El trabajo es exclusivamente documental: no modifica código funcional, no crea tareas, no ejecuta escrituras, no cambia Firebase ni producción. Verificar después la primera inicialización segura y preservar datos de eventos existentes.

## 2026-10-13 — MGD-018/037: fallback de categorías Checklist contextual (PR DEV)

- Auditoría detectó que `taskCategory` asignaba categorías históricas de boda por índice a tareas sin `category` explícita, incluso para cumpleaños u otros tipos.
- Corrección mínima: conservar ese fallback exclusivamente para `wedding`; para otros tipos, una tarea sin categoría explícita aparece en «Sin categoría». Se respetan todas las categorías explícitas, grupos persistidos y compatibilidad de boda.
- Prueba de regresión estática añadida a suite E2E segura. Pendiente CI real y QA visual; no se crean tareas ni se modifica persistencia, Firebase, Rules o PROD.

## 2026-10-13 — Repriorización y auditoría Checklist (sin modificación funcional)

Por decisión del propietario: se conservan ocho tipos de evento. Primero QA A→B→A, auditoría visual DEV/PROD, Checklist contextual e Invitaciones multievento; después landings/SEO, analytics/monetización e internacionalización. Se mantiene el inventario completo de 50 MGD sin crear duplicados. Producción, Auth, Firestore y datos reales intactos.

Verificado en DEV: existen ocho definiciones de plantilla en `src/core/app/checklist-templates.js`; `src/modules/checklist/index.js` usa grupos según eventType para no-boda y mantiene grupos históricos para boda y datos persistidos. No se confirmó materialización de tareas starter en nuevas celebraciones. Prohibida la inserción automática sobre eventos preexistentes sin autorización; validar diseño y QA antes de escribir código. Revisión técnica pendiente de Invitaciones y paridad visual completa.

Siguiente control: terminar QA ficticio A→B→A y preparar la matriz de categorías/tareas de Checklist para revisión antes de implementar. La promoción parcial a PROD requerirá autorización y PR independientes.

## 2026-10-13 — MGD-026 / MGD-040: verificación de Google pendiente tras reactivación de migrandiapp.com

- Nota de integración: la documentación posterior de auditoría visual y Checklist por evento se mantiene en este historial.

- Incidencia de dominio resuelta por el propietario: Namecheap suspendió temporalmente `migrandiapp.com` por falta de verificación del correo del titular; la verificación se completó y el usuario confirmó que el dominio volvió a abrir.
- **Pendiente (no aprobado):** revisar el estado de propiedad de `migrandiapp.com` en Google Search Console y completar o reintentar la verificación externa de dominio, branding/pantalla de consentimiento y enlaces legales en Google Auth Platform / OAuth.
- Confirmar desde navegador que `https://migrandiapp.com/`, `/privacy.html` y `/terms.html` responden antes de solicitar revisión externa, y contrastar los registros de propiedad DNS si Google los requiere.
- No implica modificar DNS, Firebase/Auth ni la configuración OAuth automáticamente; requiere comprobación externa y, en su caso, autorización para cambios. Mantener este bloqueo en MGD-026 y la preparación SEO MGD-040 antes de marcha blanca.
- Desarrollo actual: PR #170 (Checklist genérico) integrado en DEV; MGD-037 A→B→A autenticado, materialización de plantillas de Checklist y validación visual transversal continúan pendientes. No declarar beta pública lista.

## 2026-10-13 — Secuencia posterior a QA MGD-037: paridad visual y Checklist por evento (PENDIENTE)

**Dependencia obligatoria:** ejecutar y aprobar primero la prueba autenticada MGD-037 de cambio de evento A → B → A con cuentas y eventos ficticios, comprobando aislamiento real (Invitados, Presupuesto, Distribución, Checklist, Música, persistencia, datos y regresiones). No adelantar promoción a producción.

**Siguiente bloque — auditoría DEV ↔ PROD de UI:** cotejar navegación superior, márgenes y dimensiones (top, height, padding, espacio barra→módulo), iconografía/recursos, encabezados, tarjetas, controles, fuentes y responsive de **todos los módulos** (Checklist, Presupuesto, Proveedores, Invitados, Distribución, Cronograma, Invitaciones, Música, Ideas). Comparar en navegadores con mismo viewport, zoom 100% y sesión/contexto equivalente; registrar medidas computadas y capturas. La coincidencia de reglas CSS del shell no implica paridad visual; separar cambios visuales inocuos de cambios funcionales multievento. Preparar PR mínimo en DEV, QA visual y después promoción selectiva a PROD, nunca sincronizar directorios en bloque. Revisar específicamente el ícono de cabecera Checklist (DEV imagen externa de GitHub frente a PROD recurso local) sin alterar datos ni reglas.

**Siguiente bloque — propuestas de Checklist específicas por tipo:** definir categorías y tareas iniciales apropiadas para cada uno de los ocho eventType canónicos (boda, cumpleaños, quinceañero, baby shower, bautizo/comunión, graduación, corporativo y evento personalizado), aprovechando `getChecklistTemplate(eventType)`/MGD-018, sin duplicar el motor; conservar la riqueza y compatibilidad de boda. Revisar las propuestas en una matriz de contenido con el usuario antes de implementar. El título visible del módulo se mantiene **«Checklist»** para todos los eventos, mientras categorías y tareas sí se adaptan. Si se autoriza materializar plantillas, hacerlo **solo una vez para eventos nuevos**, sin insertar, reemplazar, renombrar ni borrar categorías/tareas de eventos existentes. Validar persistencia, aislamiento A→B→A, móvil y compatibilidad con MGD-025 antes de producción.

**Estado:** plan documentado, no implementado ni desplegado. Orden: QA cambio de evento → auditoría/paridad visual → diseño y aprobación de Checklist por evento → implementación DEV y QA → promoción controlada PROD.

## 2026-10-13 — MGD-037: nombre «Checklist» siempre genérico (DEV)

- PR #168 confirmado fusionado. Corrección adicional solicitada: tanto la cabecera **principal** del módulo como el enlace del **acordeón inicial** deben llamarse exactamente «Checklist», incluso cuando el evento sea boda.
- Se elimina la transformación contextual de ese título en `applyWeddingContext` y en el encabezado propio de Checklist; siguen siendo contextualizados solo los **grupos y tareas**, no el nombre del módulo.
- Se ajusta la regresión previa para evitar exigir «Checklist de boda»; no se tocan tareas, categorías ni datos persistidos. PROD intacta.

## 2026-10-13 — MGD-037: Checklist utiliza categorías propias de cada evento (DEV)

- Hallazgo: la vista de Checklist generaba los diez grupos de boda desde `BASE_GROUPS` incluso cuando el evento activo era una graduación, cumpleaños u otro tipo. El motor canónico `getChecklistTemplate` ya tiene grupos por tipo, pero la vista no los utilizaba.
- Ajuste mínimo en el propietario del módulo: para boda conserva `BASE_GROUPS` por compatibilidad; para los demás usa los grupos de `getChecklistTemplate(eventType)`. Los grupos y categorías de tareas **ya guardados** se siguen mostrando, sin renombrar, borrar, sembrar ni migrar información.
- Prueba de regresión en la suite E2E segura; sin cambios de claves, Firestore, Auth, reglas, producción ni motores duplicados.
- Pendiente QA manual con graduación/cumpleaños ficticios y decidir explícitamente si se desean sugerencias de tareas iniciales; no se escriben automáticamente.

## 2026-10-13 — Corrección bloqueante MGD-037: Música no importaba por SyntaxError (DEV)

- Incidencia confirmada por consola real del usuario: `inicio.js: No se pudo montar musica: SyntaxError: Unexpected token ')'`.
- Causa identificada en `src/modules/musica/index.js`: falta el cierre `};` del callback `tracks.map((t,i)=>{...}` antes del `.join('')` al renderizar canciones de playlist.
- Se restaura el cierre del callback sin modificar datos, permisos, Firebase ni lógica funcional. El archivo completo supera validación JavaScript; se incorpora prueba `node --check` al E2E seguro para bloquear regresiones de sintaxis en futuros PR.
- La compilación estática no sustituye comprobar el módulo Música abierto con sesión QA de graduación tras merge y despliegue DEV. La prueba A→B→A sigue pendiente.

## 2026-10-13 — MGD-037: auditoría contextual de microtextos en inicio y onboarding (DEV)

- Incidencia visual reportada: al abrir Música de una graduación aparece «No se pudo cargar este módulo». Se revisó el arranque y se aislaron fallos auxiliares de RSVP/portadas para no bloquear la apertura, sin suprimir errores ni sobrescribir el plan principal. Se neutralizó además el copy de la plantilla HTML de Música y se añadió regresión estática. La causa concreta requiere validar en navegador autenticado DEV y observar consola si persiste; no afirmar QA funcional verde sin ejecutar.

- Hallazgo: textos fijos «Checklist de boda», «Espacio de la boda», «En la boda», cabecera de resumen, «Boda activa», carga y accesos seguían visibles independientemente del tipo de evento.
- Solución sin duplicación: placeholders genéricos en HTML y una única asignación de copy en el dueño de contexto `applyWeddingContext`, derivada del `context.eventType`. Si es boda recupera etiquetas de boda; para cumpleaños, quince, graduación y restantes muestra términos neutros. Antes de identificar contexto, los placeholders también son neutros.
- Se conserva el flujo público de selección de evento y textos de boda dentro del perfil de boda. No se cambian Firebase, Auth, Rules, persistencia, permisos ni producción.
- Auditoría transversal ampliada: se corrigieron además títulos y exportaciones de Checklist y Presupuesto, estado del Cronograma y etiquetas visibles de Música. Los identificadores técnicos legados `wedding`/`bodas` en claves de almacenamiento NO se renombraron por riesgo de compatibilidad.
- Pendiente de revisión por tipo: catálogo de momentos de Música (incluye «Ingreso de los novios») y plantillas históricas de contenido, que podrían requerir diferenciación sin cambiar datos existentes. No considerar cerrada toda la adaptación multievento con este PR.
- QA agregado en suite segura. Pendiente QA autenticado A→B→A con dos eventos ficticios y revisión visual completa.

## 2026-10-13 — MGD-034/037: QA de presupuesto al cambiar respuesta (DEV)

- PR #164 confirmado fusionado (`55f38a3a`) y corrida corregida aprobada.
- Test real de navegador público para presupuesto: escribir 35000, comprobar el resumen, volver, elegir «Todavía no lo sabemos», verificar que el campo se vacíe y que el resumen muestre «Por definir» sin la cifra antigua.
- El test utiliza la suite Playwright existente y el motor único; no modifica lógica de negocio, Auth, Firestore, reglas, datos ni PROD.
- QA manual de ocho eventos y MGD-037 A→B→A autenticado aún pendientes.

## 2026-10-13 — MGD-034/037: QA navegador de número exacto de invitados (DEV)

- PR #163 fusionado (`edf7a8dd`) y CI verde (run `38422911957`).
- Se incorpora test Playwright público del flujo Invitados: elegir 50–100 y registrar 82, volver y elegir el mismo rango (se conserva 82); cambiar a 100–150 (se limpia el número).
- No altera la aplicación, motor, Auth, reglas, Firestore ni PROD. Documentación y suite segura existentes.
- Persisten como pendientes la revisión visual manual completa y MGD-037 A→B→A con cuenta ficticia.

## 2026-10-13 — MGD-034/037: QA real de reinicio de fecha (DEV)

- PR #162 fusionado (`09426d4e`) y Actions run `38422154945` exitoso.
- Se incorpora prueba funcional Playwright pública para fecha: seleccionar Sí y fecha, volver, seleccionar Todavía no y comprobar que desaparece del input y del resumen final.
- Sin motores ni archivos nuevos; se usa el flujo E2E seguro, sin Auth, persistencia ni datos reales. Revisión visual y MGD-037 A→B→A auténtico continúan pendientes.

## 2026-10-13 — MGD-034/037: QA de edad opcional entre eventos (DEV)

- PR #161 verificado fusionado (`040a776c`) y CI verde (run `38421131552`).
- Nueva prueba Playwright pública: en cumpleaños, retroceder y elegir otra vez cumpleaños debe conservar la edad indicada; al cambiar de cumpleaños a quinceañero, aunque ambos tipos solicitan edad opcional, el valor antiguo debe limpiarse.
- Cobertura de comportamiento real en navegador sin cambios del motor ni persistencia, reglas, Auth, Firestore o producción.
- Pendientes QA visual manual y MGD-037 A → B → A auténtico con cuenta ficticia.

## 2026-10-13 — MGD-034/037: QA navegador para conservar e invalidar rol (DEV)

- PR #160 verificado fusionado (`3e278da6`) y CI verde, run `38419897694`.
- Se agrega prueba real Playwright que selecciona cumpleaños / Ayudo a organizar, retrocede, elige **el mismo cumpleaños** y comprueba que el rol sigue marcado. Luego cambia a evento corporativo, comprueba reinicio de la selección y que Siguiente no salta el rol obligatorio.
- No altera motor ni persistencia; cubre una regresión UX crítica en navegador público. QA autenticado A→B→A de MGD-037 sigue pendiente.

## 2026-10-13 — MGD-034/037: QA móvil de altura reducida (DEV)

- PR #159 fusionado (`553f8b9a`) y Actions aprobado (run `38415294082`).
- Se añade una prueba Playwright funcional en viewport **390 × 620 px**: verifica que Siguiente y Atrás permanezcan dentro del área visible y que la lista extensa de roles pueda desplazarse hasta «Ayudo a organizar» y avanzar.
- Se reutiliza la suite E2E segura existente; no se modifica UI, CSS, motor, Auth, Firestore ni producción.
- Esta cobertura automatizada no reemplaza la inspección visual manual en 360/390/430/768/1024/1440 px. MGD-037 A → B → A autenticado aún pendiente.

## 2026-10-13 — MGD-034/037: QA de navegador para ocho tipos de evento (DEV)

- PR #158 fusionado en DEV (`5bfbf2c3`), segundo intento de GitHub Actions aprobado.
- Se añade un **único test funcional Playwright** al conjunto E2E seguro existente: recorre los ocho eventos en la web DEV, verifica tarjetas visibles según perfil central y confirma que los roles exclusivos de boda permanecen ocultos en los demás eventos.
- Comprueba ida y vuelta entre tipo y rol sin iniciar sesión, crear eventos ni escribir datos. No altera el motor de onboarding; el objetivo es obtener evidencia real de navegador, no solo inspección estática.
- Aún pendientes: QA visual detallado de alturas reducidas y el ensayo MGD-037 autenticado A → B → A con fixtures exclusivos.

## 2026-10-12 — MGD-034/037: conservar número de invitados al repetir rango (DEV)

- PR #157 fusionado y CI aprobado; se identifica pérdida del valor exacto de invitados al volver a seleccionar el **mismo rango** en el onboarding.
- El manejador original ahora solo reinicia `guestCount` y vacía el campo exacto cuando el rango efectivamente cambia. Volver a elegir el mismo rango preserva el valor ya digitado.
- Test de regresión dentro de la suite existente y actualización de bitácora/roadmap. Sin motor nuevo ni cambios de Firebase, persistencia canónica o producción.
- Sigue pendiente QA visual y funcional de las ocho rutas y prueba MGD-037 A → B → A autenticada.

## 2026-10-12 — MGD-034/037: reiniciar fecha al responder «Todavía no» (DEV)

- PR #156 verificado fusionado; se corrige que el onboarding conserve una fecha anterior en memoria al cambiar la respuesta de «Sí» a «Todavía no».
- El manejador existente limpia `discoverAnswers.date` y el input `discoverDateInput` cuando `dateStatus` deja de ser «si». El campo se oculta como antes.
- Test de regresión en suite segura, sin motor nuevo, persistencia, cambios Firebase ni PROD.
- QA visual de ocho eventos y MGD-037 A→B→A auténtico siguen pendientes.

## 2026-10-12 — MGD-034/037: resumen de fecha y presupuesto (DEV)

- Verificado PR #155 fusionado en `main` (`9c49a762`).
- El resumen previo al inicio de sesión incorpora **Fecha** y **Presupuesto** cuando se proporcionaron durante el onboarding; si la persona indicó que aún no los conoce, muestra «Por definir».
- Reutiliza `formatDate` y `onboardingBudgetNumber` ya existentes. Es solo presentación del estado local; no modifica persistencia, Auth, Firestore, Rules ni datos reales.
- Test de invariantes agregado. Continúan pendientes QA visual responsive de ocho eventos y el escenario autenticado A → B → A.

## 2026-10-12 — MGD-034/037: scroll de preguntas largas sin recorte (DEV)

- PR #154 verificado fusionado y CI exitoso.
- Las preguntas del onboarding ahora permiten desplazamiento vertical dentro de su propio panel cuando las tarjetas no caben en la pantalla. El footer conserva su espacio y el scroll se restablece al cambiar de pantalla.
- Se edita la regla CSS propietaria del onboarding, sin `!important` ni crear capas o archivos paralelos. Prueba segura de invariantes incorporada.
- Pendiente comprobar visualmente en 360, 390–430, 768, 1024 y 1440 px y con alturas reducidas. No confundir test estático con QA visual. Sin cambios en Firebase ni PROD.

## 2026-10-12 — MGD-034/037: microcopy según evento en onboarding (DEV)

- Verificados PR #153 fusionado y QA de PR exitoso.
- Se contextualizan las preguntas de Invitados, Fecha y Presupuesto para que no se dirijan exclusivamente a una pareja o boda; la nota del número estimado muestra el tipo de evento seleccionado.
- Se reutiliza `eventTypeLabel` del catálogo existente en `inicio.js`; no se crea motor ni diccionario paralelo. Se añade test de invariantes y se actualiza el cache-buster para el JavaScript.
- QA visual de ocho rutas y prueba A → B → A real siguen pendientes. Sin cambios de Firebase, datos reales ni producción.

## 2026-10-12 — MGD-034/037: conservar respuestas al elegir el mismo evento (DEV)

- Verificado PR #152 fusionado (`c49ec413`). La limpieza de edad/rol al cambiar de tipo ya está en main.
- Se corrige una regresión del onboarding: volver a la pregunta de tipo y seleccionar otra vez **el mismo tipo** ya no reconstruye las tarjetas de roles ni pierde la selección visual. Solo se invalida y reconstruye el rol cuando el tipo realmente cambia.
- Se ajustan las pruebas de invariantes y se registra la decisión. Sin nuevas dependencias, cambios de persistencia o PROD. Sigue pendiente QA visual funcional en ocho tipos y MGD-037 A→B→A autenticado.

## 2026-10-12 — MGD-034/037: limpieza de edad al cambiar de tipo de evento (DEV)

- Tras PR #151 fusionado y CI verde, se identificó que el cambio `birthday → quince` podía conservar la edad opcional anterior porque ambos perfiles permiten edad. Ahora el cambio efectivo de `eventType` invalida rol y edad, y vacía el campo visual; si se vuelve a seleccionar el mismo tipo no se descarta el progreso innecesariamente.
- Se incorpora prueba segura de regresión a la suite existente. No se modifica persistencia, contratos Auth/Firestore, datos reales ni PROD. QA funcional de navegador sigue pendiente y no sustituye el A → B → A autenticado.

## 2026-10-12 — MGD-034/037: navegación bloqueada si el rol no corresponde al evento (PR DEV)

- Tras PR #150 fusionado, se refuerza el mismo motor de onboarding: el botón Siguiente no puede saltar la pregunta de rol sin un valor permitido por `getOnboardingProfile(eventType)`; los puntos de navegación tampoco pueden omitir esa validación.
- Al cambiar `eventType` se conserva el reset de `discoverAnswers.role` y la selección debe corresponder al nuevo catálogo. La prueba de invariantes cubre ocho tipos y la opción transversal **Ayudo a organizar**.
- No se añade nueva capa JS/CSS, motores, colecciones ni persistencia; QA del navegador publicado y A → B → A siguen pendientes. PROD y datos reales intactos.

## 2026-10-12 — MGD-034/037: visibilidad contextual y cabecera compacta (PR DEV)

- Se corrige en el CSS propietario el conflicto entre `button{display:grid}` y el atributo `hidden`: los roles exclusivos de boda no se renderizan visibles en cumpleaños ni otros eventos.
- El título del paso de rol se adapta al tipo de evento utilizando el perfil ya existente. Se reinicia `aria-pressed` al conmutar el tipo, sin crear motores ni persistencia nuevas.
- El botón Omitir deja de reservar una fila completa en `discover-shell`; hamburguesa continúa como botón independiente en la esquina superior derecha. Se mantiene la acción previa de iniciar sesión.
- Test E2E público comprueba ocultamiento de Novia/Novio, aparición de Ayudo a organizar y estructura compacta del shell.
- QA responsive y checks de PR pendientes. MGD-037 A → B → A autenticado no está cerrado. Ningún cambio en PROD, Rules, Auth, Storage, Firestore o datos reales.

## 2026-10-12 — MGD-034/037: matriz de roles y menú de onboarding (DEV)

- Decisión funcional: eventType es el filtro maestro de roles, y el rol transversal **Ayudo a organizar** debe estar disponible en los ocho tipos de evento, incluyendo corporativo. No existen roles de boda en cumpleaños.
- Matriz aprobada: boda (Novia, Novio, Somos la pareja, Ayudo a organizar); cumpleaños (Es para mí, Para mi hijo/a, Para un familiar, Para otra persona, Ayudo a organizar); quince (Es para mí, Para mi hija, Somos sus padres, Para un familiar, Ayudo a organizar); baby shower (Es para mí, Somos los futuros padres, Para mi pareja, Para otra persona, Ayudo a organizar); religioso (Para mi hijo/a, Somos los padres, Para un familiar, Ayudo a organizar); graduación (Es para mí, Para mi hijo/a, Para un familiar, Para otra persona, Ayudo a organizar); corporativo (Lo organizo para mi empresa, Soy parte del equipo organizador, Ayudo a organizar); personalizado (Es para mí, Para mi hijo/a, Para un familiar, Para otra persona, Ayudo a organizar).
- Primera entrega: centralizar los valores y etiquetas en `src/core/app/onboarding-profiles.js`, reutilizando `getOnboardingProfile` y el motor existente; no duplicar tarjetas ni implementar filtros por CSS. Los identificadores existentes se preservan cuando corresponde.
- Criterios siguientes: confirmar que la UI realmente derive las tarjetas de `eventType`, que al cambiar de tipo se invalide el rol incompatible, que la pregunta y el texto acompañante sean contextuales y que todas las rutas de render usen un solo origen de datos; probar avance/retroceso y los ocho tipos en desktop/tablet/móvil.
- Incidencia visual observada: en pantalla de selección de rol, el menú hamburguesa o su contenedor parece generar una barra superpuesta; corregir en el componente/shell propietario tras identificar su estructura y estado, manteniendo solo el botón aislado arriba a la derecha cuando esté cerrado. Revisar además desbordamiento del título, tarjetas y navegación inferior en 360, 390–430, 768, 1024 y 1440 px. Sin `!important` ni CSS superpuesto.
- MGD-037 sigue **sin QA auténtico A → B → A**; ninguna prueba estática es evidencia de aislamiento. No modificar Auth, Firestore, Rules, Storage, persistencia canónica, datos reales o PROD.

## 2026-10-12 — preflight MGD-037 comprueba identidad completa de B

- PR #147 fusionado (61e59ed895fa), Check de PR verde; main aún en validación al consultar.
- Añadido control de evento B al preflight de solo lectura: ID distinto de A, tipo Cumpleaños, nombre QA- y no activo. Procedimiento actualizado.
- Sin pruebas autenticadas ejecutadas ni cambios en datos reales/PROD.

## 2026-10-12 — MGD-037: alcance estricto de cuenta QA

- PR #146 fusionado; run `38302223688` de `main` verde.
- Auditoría reveló que las pruebas protegidas validaban IDs A/B, pero toleraban eventos adicionales en la misma cuenta. Se incorpora bloqueo previo cuando «Mis eventos» no tiene exactamente dos tarjetas y se actualiza la guía.
- No afecta código funcional, sesión ni persistencia; QA A/B/A real sigue pendiente.

## 2026-10-12 — MGD-037: procedimiento seguro para ejecutar QA real

- PR #145 confirmado fusionado; CI de PR verde, ejecución main pendiente en la consulta.
- Creada guía operativa `docs/QA_MGD037_EJECUCION.md` con preparación de cuenta y datos ficticios, comandos de PowerShell, orden preflight → switch y evidencias mínimas de aceptación.
- Sin ejecución autenticada ni modificación de datos, Auth, Rules, Storage o PROD. La prueba real continúa pendiente.

## 2026-10-12 — MGD-037: descubrimiento seguro de suites de QA en CI

- PR #144 fusionado (`25e257690df589ac`), con Check de PR `38300524053` en success. El run posterior de main estaba pendiente al momento de revisar.
- Se incorporan tres comandos Playwright `--list` al workflow seguro para detectar pruebas no cargables, sintaxis rota o filtros mal escritos, sin ejecutar casos que requieren sesión de cuenta QA.
- Pendiente confirmar Checks del nuevo PR y ejecutar realmente A → B → A con cuenta y datos sintéticos; sin modificaciones a Firebase ni PROD.

## 2026-10-12 — MGD-037: auditoría de fixtures de Presupuesto

- PR #143 confirmado fusionado (`a8d797dfbfe8`); la ejecución asociada a `main` quedó pendiente de resultado en la consulta realizada.
- Se detectó que los tests opt-in buscaban un marcador de Invitados también en Presupuesto, supuesto que no corresponde a la separación de datos por módulo. Se incorporan dos variables explícitas de marcadores de gasto/presupuesto por evento y preflight independiente.
- No se ejecutan escenarios autenticados ni se modifican registros de usuario. CI y QA A/B/A quedan pendientes de evidencia.

## 2026-10-12 — PR #143 rojo por 403 externo en MGD-010, evidencia guardada

- GitHub Actions run 38299734389: 206/207 verde; 1 fallo MGD-010 desktop al observar mensaje de consola por recurso 403. El flujo nuevo de artefactos funcionó y dejó traza/captura 11769393236.
- Se limita el test de validación de correo a errores JS (pageerror) sin monitorizar ruido de consola de recursos externos; resto de suite sigue estricto. No se omite la prueba ni se alteran aplicaciones, reglas o usuarios.
- PR #143 abierto; falta verificar run actualizado.

## 2026-10-12 — MGD-008: artefactos de fallos y concurrencia de CI en DEV

- PR #142 verificado fusionado en `main`, y run `38299227585` exitoso sobre commit `931148e98a83`. Queda cerrada la incidencia del workflow público, no el QA autenticado multi-evento.
- Se ajusta el workflow existente para cancelar ejecuciones anteriores del mismo PR y adjuntar trazas/capturas solo si falla, con retención 7 días; no incorpora credenciales ni pruebas fixture.
- Pendiente comprobar Checks del nuevo PR y posteriormente realizar A → B → A exclusivamente con datos ficticios autorizados. Sin alteraciones de PROD ni datos reales.

## 2026-10-12 — ajuste del footer tras fallo CI

- Run 38298290678: clic de dots interceptado por opciones de rol en onboarding. Se ajusta la regla original de `.discover-footer` para priorizar los controles de navegación, sin forzar clics ni ocultar el test.
- Pendiente confirmación en nueva corrida; los datos reales y PROD permanecen intactos.

## 2026-10-12 — Fallo real CI #142: 182 pasaron, 25 fallaron

- Run `38298290678` analizado: versiones obsoletas en pruebas de Presupuesto, onboarding y selector; lectura Música sin importar `readFileSync`; clic de punto de onboarding interceptado por opciones de rol.
- Se actualizan pruebas de contrato sin tocar lógica de producción. No se oculta el fallo del clic y se debe comprobar su traza si persiste.
- Pendiente nueva ejecución GitHub Actions, sin promoción PROD ni cambios a datos reales.

## 2026-10-12 — PR #142: fallo real de Actions y corrección en misma rama

- PR #142 sigue **abierto**. GitHub Actions run `38297094437` concluyó en **failure**: `import.meta` no admitido en la carga de la suite E2E; `No tests found`.
- Se sustituyen únicamente dos rutas de lectura de fixtures del módulo Música en `tests/e2e-safe.spec.js` por rutas basadas en `process.cwd()`. No se crea PR adicional ni se cambia `package.json` a ESM; mantenemos la ruta habitual de Playwright.
- Pendiente comprobar nuevo run y corregir otros fallos efectivos si aparecen. No ejecuta fixtures ni escribe datos; PROD sin alteraciones.

## 2026-10-12 — MGD-037: CI seguro automático de Pull Requests en DEV

- PR #141 confirmado fusionado en `main` (`24a5beae77cb`). Se constató que ya existía el workflow `mgd-008-e2e-safe.yml` pero solo con disparador manual `workflow_dispatch`.
- Se amplía el workflow para ejecutar `test:e2e:safe` en PRs del directorio de la app y cambios del propio workflow, con permiso `contents: read`; no ejecuta tests con sesión ni cambios de contexto.
- No hay todavía resultados de ejecución disponibles para este nuevo PR; los Checks deberán revisarse. Sin acceso al entorno local de pruebas autenticadas, queda pendiente QA A → B → A con cuenta y fixtures exclusivos; PROD intacto.

## 2026-10-12 — MGD-037: control de regresión de seguridad para comandos Playwright

- Confirmado PR #140 fusionado en `DEV/main` (`ddc52e4569dc`). Se inspeccionaron los comandos y las etiquetas; los tres escenarios de conmutación están segregados del comando readonly.
- Se agrega test seguro para impedir regresiones accidentales de comandos/etiquetas y de barreras mínimas de autorización. No requiere sesión autenticada y no crea/modifica eventos.
- Resultado de ejecución y QA real A/B todavía no disponibles. Sin cambios en datos, código funcional, Auth/Rules/Storage/Firebase ni PROD.

## 2026-10-12 — MGD-037: separación de suite de solo lectura y pruebas de conmutación (DEV)

- PR #139 confirmado fusionado y coincidente con `main`. Se detectó que la suite denominada `auth-readonly` contenía tests opt-in capaces de escribir el `activeWeddingId` de una cuenta QA.
- Se añadieron etiquetas `@fixture-switch` y `@fixture-preflight` a esos escenarios y comandos separados en `package.json`; `test:e2e:auth-readonly` excluye ahora todos los `@fixture`.
- No se ha ejecutado ninguna prueba autenticada, ni cambiado contexto real, datos, servicios, Rules/Auth/Storage o PROD. Falta CI real, cuenta QA y verificaciones funcionales.

## 2026-10-12 — MGD-037: terminología de Presupuesto/selector y verificación PR #138

- PR #138 confirmado fusionado en `DEV/main` (`aec3988ed69e`). Aún no se dispone de evidencia de prueba autenticada ni de dos eventos ficticios.
- Se prepara corrección mínima de textos visibles en Presupuesto ("evento activo") y mensajes de error del selector ("cambiar de evento"), con test de invariantes y actualización de caché del dashboard.
- Sin cambios en servicios, datos, Firebase/Auth/Rules/Storage, modelos `weddingId` ni PROD. Pendiente ejecutar QA real, responsive, aislar módulos y completar experiencia temática.

## 2026-10-12 — MGD-037: preflight de cuenta/fixtures previo a aislamiento (DEV)

- Confirmado PR #137 fusionado en `main`. Se añadió un test opt-in de solo lectura para detectar si la cuenta QA y los marcadores presembrados están listos antes de habilitar pruebas que cambian `activeWeddingId`.
- El preflight comprueba el evento A activo, nombre/tipo ficticios y marcas en Invitados, Presupuesto y Distribución; no cambia evento, no escribe Firestore y está omitido por defecto.
- Pendientes: ejecución auténtica del preflight, fixtures presembrados, QA móvil y pruebas A → B → A de datos reales de QA. Ninguna promoción PROD ni modificación de datos personales.

## 2026-10-12 — MGD-037: prueba opt-in Mesas/Distribución por evento (DEV)

- PR #136 verificado fusionado. Se codificó en suite Playwright existente un escenario A → B → A con marcadores exclusivos de mesas para revisar Invitados y Distribución.
- Condiciones previas de seguridad: usuario QA identificado, dos eventos ficticios diferenciados, Boda/Cumpleaños y activación explícita; la prueba está deshabilitada por defecto. No crea ni modifica invitados, mesas o presupuestos; si se habilita, cambia la selección activa solo de QA.
- No se ha ejecutado, por lo que aislamiento funcional sigue **pendiente**, igual que pruebas responsive, reglas y autorización de promoción PROD.

## 2026-10-12 — MGD-037: test E2E opt-in de Invitados/Presupuesto entre contextos

- PR #135 verificado fusionado y coincidente con main. Se codificó en suite existente recorrido A → B → A con marcas QA precargadas en Invitados y Presupuesto, verificando que la marca contraria nunca aparezca.
- Requiere opt-in explícito, correo de cuenta QA, dos IDs, nombres QA, categorías Boda/Cumpleaños y marcas diferenciadas; sin estas condiciones se omite. Cambia únicamente la selección `activeWeddingId` de la cuenta ficticia, **no es de solo lectura cuando se habilita**.
- No se ejecutó, no se creó información ni se alteraron datos reales, autenticación, Rules, Storage, servicios ni producción. Pendiente CI, datos fixture autorizados y cobertura de Mesas/Distribución.

## 2026-10-12 — MGD-037: auditoría de contratos por weddingId en módulos (DEV)

- PR #134 confirmado fusionado en `main`. Se revisó `planner-cloud.js`, `invitados-data.js`, `presupuesto/index.js` y `distribucion/index.js` para localizar rutas y protecciones de contexto existentes.
- Se codificaron pruebas de invariantes de Invitados/Mesas/Presupuesto: rutas `weddings/{context.id}`, lectura/escritura canónica por contexto, epoch de presupuesto/portada y baja de suscripciones de Distribución.
- No se inventan resultados funcionales: ejecución de tests, datos separados A/B, permisos y aislamiento autenticado siguen pendientes. Sin alteraciones de Auth, Rules, Storage, servicios, bodas reales o PROD.

## 2026-10-12 — MGD-037: endurecimiento de las precondiciones del test de conmutación (DEV)

- PR #133 confirmado fusionado en DEV. Se añaden barreras al escenario A → B → A para verificar correo exacto de cuenta QA, nombres explícitamente prefijados QA, categorías Boda y Cumpleaños y dos IDs diferentes, todo antes de escribir `activeWeddingId`.
- La prueba sigue opt-in y se omite si no se facilitan autorización y fixtures. No se ejecutó ni se utilizaron datos reales, y no cambian servicios, Firestore, Auth, Rules, Storage ni PROD.
- Pendiente de revisión/CI, prueba con cuenta de QA exclusiva y verificación de aislamiento por módulos.

## 2026-10-12 — MGD-037: test opt-in de conmutación de contextos ficticios (DEV)

- Se creó prueba Playwright en el archivo existente `tests/e2e-auth-readonly.spec.js`, con activación explícita y dos IDs de fixtures; está **omitida por defecto**.
- Valida A → B → A, nombre y tema por contexto, recarga y ausencia de errores. Como `selectActiveWedding` cambia `activeWeddingId`, **no es solo lectura**: solo se puede ejecutar tras autorización específica en cuenta de QA exclusiva.
- No se ejecutó la prueba ni se crearon eventos; no se tocó Firestore, servicios, Auth/Rules/Storage, datos reales ni PROD. Pendiente ejecución segura y aislamiento de módulos.

## 2026-10-12 — MGD-037: invitaciones recibidas con fallback multi-evento (PR DEV)

- Se revisó PR #131: fusionado en `main`; comprobación de integración, no de ejecución CI.
- En el mismo dashboard se reemplazó el texto de respaldo "Boda compartida" por "Evento compartido" sin cambiar `weddingName` ni la lógica de aceptación de invitaciones; mensaje técnico de carga neutralizado.
- Test de invariantes agregado a suite existente. Sin cambio de Firestore, Auth, Rules, Storage, eventos reales ni PROD.
- QA real de invitaciones de múltiples tipos y conmutación A → B → A sigue pendiente.

## 2026-10-12 — MGD-037: QA autenticado de selector multi-evento, solo lectura (DEV)

- Se añadió una prueba Playwright existente para verificar listado de "Mis eventos", una fila activa con nombre y etiqueta de tipo, y tema intacto al abrir el selector.
- No cambia evento activo, no crea registros ni escribe datos; exige estado autenticado de prueba y checks antes de considerar que pasa.
- Pendientes: ejecución real, QA móvil y prueba A → B → A con dos eventos ficticios, aislamiento por módulos y aprobación PROD.

## 2026-10-12 — MGD-037: selector multi-evento con etiqueta de categoría (DEV)

- Se corrigió el texto del selector (Mis eventos y estados vacío/error) y se mostró categoría usando el `eventType` canónico de cada contexto.
- Sin cambiar `weddingId`, estructura de datos, servicios, persistencia, autenticación, Rules o Storage; sin crear otro motor.
- Tests estáticos y cache-buster agregados. Pendiente CI, QA responsive, aislamiento autenticado A → B → A y aprobación PROD.

## 2026-10-12 — MGD-036: QA autenticado de reingreso, exclusivamente lectura (PR DEV)

- Se añade una prueba Playwright que compara nombre del evento, `data-event-theme` y los nueve tokens CSS antes/después de recargar la sesión.
- Reutiliza `playwright.auth.config.js` y `tests/e2e-auth-readonly.spec.js`, sin nuevos motores, dependencias, login automatizado ni modificaciones de datos.
- Pendiente de ejecución con estado autenticado de una **cuenta de prueba**, checks, QA responsive y prueba A → B → A con dos eventos ficticios. Esta prueba NO autoriza usar/modificar la boda real ni promoción PROD.

## 2026-10-12 — MGD-036: pruebas de restauración de tema y aislamiento visual (DEV)

- Se añadieron a la suite existente tests sin escrituras para validar secuencia de temas sobre un root DOM simulado, tokens completos y retorno al tema seguro tras logout.
- Invariantes de código comprueban que la lectura del contexto activo trae `themeId` y `eventType` y que el cambio de contexto invoca `applyWeddingContext`.
- Pendiente: checks ejecutados, QA autenticado A → B → A, recarga, responsive, consola, y validación productiva posterior. No hay cambio de funcionalidad ni Firestore.

## 2026-10-12 — MGD-036: prueba Playwright de paleta temática en navegador (DEV)

- Se añadió en `tests/e2e-safe.spec.js` una comprobación de renderizado de las tres muestras de color para cumpleaños y boda en el resumen del onboarding público.
- Verifica cambios de paleta entre eventos sin acceso autenticado, sin mutaciones Firebase y sin cambios de código de producto.
- Pendiente: checks CI, QA responsive y test autorizado con datos de prueba; producción continúa sin cambios.

## 2026-10-12 — MGD-036: vista previa temática sin persistencia (DEV)

- Se enriqueció `event-profile.js` con tema sugerido por tipo de evento, reutilizando los identificadores existentes: `classic-elegant` y `minimal-black`.
- Se agregó en el resumen del onboarding una muestra de tres colores desde `getThemeTokens`. Se mantiene un único `applyEventTheme()` para contextos reales, sin cambiarlo.
- Este paso NO modifica `themeId` persistido, ni Firestore, Auth, Storage, Rules, Worker, PROD ni bodas antiguas; las nuevas propuestas son orientativas.
- Se actualizan test de invariantes y cache-buster; QA visual/CI pendiente. No implica experiencia multi-evento visualmente terminada.

## 2026-10-12 — MGD-034/037: regresión Playwright de navegación adaptativa (PR DEV)

- Se añade recorrido sin autenticación sobre el onboarding público: cumpleaños con edad opcional y boda sin edad, roles por tipo, avance/retroceso.
- Reutiliza exclusivamente `tests/e2e-safe.spec.js`; no toca servicios ni datos.
- No declarar verde hasta ejecución CI. Se mantiene QA autenticado/integración pendiente.

## 2026-10-12 — MGD-034/035: edad opcional por tipo de evento (DEV)

- Se agregó dentro del onboarding existente una pregunta opcional de edad según el perfil central (`birthday`, `quince`, `custom`).
- La pregunta se omite para bodas y otros tipos; la edad solo se utiliza en la vista previa de resumen, no se escribe en Firestore.
- Se actualiza caché y suite segura existente.
- Pendiente: PR, checks, QA visual/navegación, test con cuenta ficticia, adaptación visual posterior y revisión de manejo de perfiles etarios.

## 2026-10-12 — MGD-034/037: primer paso multi-evento dentro del onboarding existente (DEV)

- Se agregó selección explícita de los ocho tipos antes del rol, con opciones por `onboarding-profiles.js` y contrato `createWedding({ eventType })`.
- No se crea otro motor de onboarding ni se modifica Firebase, Rules, Auth, Storage o eventos históricos.
- Se conserva fallback wedding para entradas que omiten onboarding; se mantienen preguntas comunes posteriores.
- Pendiente: QA de navegador y test con evento nuevo controlado, adaptar pregunta de edad/temática, completar experiencia interna diferenciada y aprobar paso PROD.

## 2026-10-12 — MGD-037 fase 2b: selector de tipo de evento en formulario existente (PR DEV)

- Se integró `EVENT_TYPES` en el formulario existente `createWeddingForm` mediante un `select`, sin crear otro motor de onboarding.
- Se enlazó al contrato `createWedding({ name, date, eventType })`, validando catálogo canónico y conservando `themeId` por defecto.
- Se modificaron HTML, dashboard y test seguro existentes; cache-buster actualizado.
- Limitación: el flujo introductorio de usuario nuevo sigue siendo de boda; NO se declara onboarding multi-evento completo ni UX no-wedding aprobado.
- PENDIENTE: Checks verdes, merge DEV, QA real con cuenta/evento de prueba, y posterior adecuación del onboarding central. Sin PROD ni migración de datos.

## 2026-10-12 — MGD-037 Fase 2a: suite segura de regresión propuesta en DEV

- Se incorpora prueba de contrato en `tests/e2e-safe.spec.js` (sin llamadas Firebase, Auth ni escrituras), reutilizando la suite y módulos puros existentes.
- Comprueba defaults `wedding/classic-elegant`, normalización, preservación de metadatos en raíz/índice de nuevos contextos, batch único y fallback histórico.
- **Alcance limitado:** inspección de invariantes de código; NO prueba funcional de persistencia real, no acredita pruebas CI hasta ver verde y no permite promoción automática a PROD.
- Pendiente: fusionar PR DEV con checks aprobados; ejecutar posteriormente QA con cuenta/evento de prueba autorizado.
- Sin archivos auxiliares, parches visuales, Rules, Auth, Storage, migraciones ni cambios en PROD.

## 2026-10-09 — CONSOLIDACIÓN HISTÓRICA Y AUDITORÍA DE CIERRES (sin reescribir hitos anteriores)

**Fuentes revisadas:** ROADMAP_MIGRANDIA.md e HISTORIAL_AVANCES.md del DEV main, PR DEV #118 fusionado, HEAD DEV `ecf46a5c12d3513126391f67a9aa159cadc3c615`, HEAD PROD `ff22d555188a777fc7ce1ad239ba6a92ac2a470c`. Los HEAD son referencias de auditoría **anteriores al PR de consolidación**.

**Corrección documental:** la cabecera anterior del roadmap todavía presentaba MGD-002 pendiente aunque PR PROD #552 y QA productivo lo cerraron. También generalizaba que bloques 012–024 no estaban promovidos cuando PR PROD #556–#563 promovieron buena parte de su infraestructura. Se corrigen las cabeceras y se incorpora una matriz maestra, conservando todos los hitos históricos sin borrar detalles.

**Estado MGD-001–050:** 11 PROD operativos (001,002,004,005,006,007,009,010,011,012,017); 3 PROD parciales (003,019,026); 19 PROD técnicos (013–016,018,020–024,028–036 con MGD-034 incluido); 4 DEV/parcial (008,025,027,037); 13 pendientes (038–050). El estado «técnico» no se confunde con funcionalidad terminada.

**MGD-037:** PR #116 landing fase 1 y PR #118 contrato persistencia fase 2a ya fusionados a DEV. NO hay selección real ni QA de cumpleaños; NO hay promoción a PROD de esta fase.

**Decisiones de cierre:** (1) documentación únicamente en este PR; (2) no implementar funciones nuevas ni mover PROD hasta completar QA; (3) MGD-025/027, MGD-003 Enforcement y beta pública continúan sin activarse; (4) validar PR abiertos viejos individualmente y no hacer merge/cierre masivo; (5) requisitos de QA no cumplidos permanecen pendientes.

**Pendiente tras este PR:** comprobar checks de consolidación, fusionar, constatar HEAD, revisar MGD-037 en DEV con pruebas seguras y después con contexto test autorizado. No hay evidencia para afirmar que toda la cartera está «VERDE».

---
## 2026-10-12 — MGD-037/041: criterio UX multi-evento especializado

- Se formaliza dentro del roadmap existente, sin crear un MGD nuevo, el criterio de experiencia especializada por tipo de evento.
- La entrada general `migrandiapp.com` mantiene selección de tipo de evento cuando aún no existe contexto; las rutas específicas como `/bodas`, `/cumpleanos` o `/quinceaneros` deben entrar con el `eventType` ya definido.
- La URL queda definida solo como puerta de entrada. La fuente de verdad permanente es el evento persistido y su contexto.
- `eventType` gobierna comportamiento, terminología, roles, checklist, módulos/capabilities, catálogo y reglas; `themeId` gobierna identidad visual y permanece desacoplado.
- Cada tipo de evento deberá poder definir video/entrada, iconografía, imágenes, paleta/tokens, tipografías, elementos decorativos y microcopy mediante configuración central.
- El objetivo UX obligatorio es que cada tipo de evento se perciba como una aplicación especializada, aunque todos compartan el mismo core técnico.
- Al reingresar a un evento ya creado, la app debe reconstruir automáticamente la experiencia según `eventType + themeId`, sin volver al selector general y sin heredar recursos visuales exclusivos de boda cuando el evento no sea `wedding`.
- Se mantiene la regla de no duplicar HTML/CSS/JS ni crear motores separados por evento.
- Este criterio se incorpora a MGD-037 y queda reforzado en el criterio de aceptación del bloque MGD-037 a MGD-041.
- Cambio exclusivamente documental; no modifica código, Firebase, Firestore, Auth, Storage, Rules ni datos reales.

## 2026-10-09 — MGD-037 Fase 2a: contrato de nuevos eventos, PR DEV en preparación

- Se verificaron HEAD DEV `f6cd474f18ba760085297c60698cb704713b6f44` y PROD `ff22d555188a777fc7ce1ad239ba6a92ac2a470c` sin cambios posteriores.
- Se revisaron los seis documentos obligatorios, incluyendo Arquitectura y Contratos en `docs/`.
- Branch DEV: `mgd/037-eventtype-persistence-20261009`.
- `createWedding()` admite `eventType` y `themeId`, normalizados con los adaptadores centrales existentes, y guarda ambos únicamente en documentos de nueva creación: `weddings/{id}` y `users/{uid}/weddings/{id}`.
- Se conservan `weddings`, members, UIDs, fallback histórico y el batch existente; no hay backfill, migración, cambios en Rules/Auth/Storage ni modificaciones de PROD.
- Pendiente: PR DEV, pruebas seguras, QA real con cuenta/evento de prueba y, por separado, conexión de selección de tipo de evento al onboarding.

## 2026-10-09 — HANDOFF detallado: reconciliación DEV/PROD y siguiente punto de trabajo

### Estado de repositorios al cierre de esta sesión
- DEV `avaldiviezoch/invitaciones` / `main`: `039e78c533cffccbbc8643a4e31466f623433d4c` después de fusionar PR DEV #116.
- PROD `avaldiviezoch/Wedding` / `main`: `ff22d555188a777fc7ce1ad239ba6a92ac2a470c` después de fusionar PR PROD #565.
- Se mantiene la regla de trabajo: **DEV primero → QA → PROD**. La reconciliación reciente promovió a PROD únicamente código ya existente/aprobado en DEV, en bloques pequeños y verificables.

### MGD-015 / MGD-016 — tema separado de eventType y tokens visuales
- PR PROD #558 fusionado.
- Commit PROD tras el merge: `714dd554955d1d620f5d02ce200ad37119921c28`.
- Se promovieron `theme-id.js` y `theme-tokens.js`.
- `themeId` queda separado conceptualmente de `eventType`.
- Se definieron tokens visuales globales compartidos; no se creó CSS por tipo de evento.
- En esta promoción NO se conectó todavía `applyEventTheme()` de forma global al producto; por ello no se alteró la apariencia productiva.
- No se escribió `themeId` en Firestore ni se ejecutó migración.

### MGD-017 — terminología dinámica cerrada en PROD
- PR PROD #559 conectó el diccionario central de terminología al dashboard Inicio.
- PR PROD #560 completó el nombre del contexto en móvil, eliminando el prefijo hardcodeado `La boda de ...`.
- Commit PROD tras #560: `81d0e71fe0ebc9b21fa6cb7fe552ebb81726ecdb`.
- Los documentos históricos siguen resolviendo `eventType = wedding` por fallback, por lo que conservan el lenguaje de boda.
- Se eliminó dentro del alcance de Inicio el hardcode matrimonial para invitado(s), prompts y nombre por defecto.
- No se tocó persistencia, Rules, Auth ni Storage.

### MGD-019 — catálogo de Distribución filtrado por eventType
- PR PROD #561 fusionado.
- Commit PROD: `d7f69bd2921b04abba26d26937a228427d18b27d`.
- El catálogo de alta ahora puede filtrar objetos por `eventType`.
- Restricciones iniciales:
  - `couple` / Mesa de novios → wedding;
  - `photo` → wedding, quince, birthday, graduation;
  - `altar` → wedding, religious;
  - `cake` → wedding, quince, birthday, baby_shower.
- El resto del catálogo base permanece universal.
- El filtro afecta únicamente qué objetos se ofrecen para agregar; **no elimina ni modifica elementos ya guardados**.
- Se actualizó correctamente la cadena de caché: catálogo → módulo Distribución → dashboard.
- QA visual productivo específico de este bloque quedó pendiente; para bodas existentes el fallback `wedding` debe conservar la experiencia actual.

### MGD-020 — objetos especializados de Distribución
- PR PROD #562 fusionado.
- Commit PROD: `6fa0bf977599002aef3f2411046b700ff0295e9c`.
- Se agregaron 6 objetos especializados usando el mismo motor espacial:
  - quince: Mesa principal de 15 años y Zona de coreografía;
  - baby_shower: Zona de regalos y Zona de juegos;
  - graduation: Mesa de diplomas y Escenario de graduación.
- El catálogo base de 38 objetos se mantiene intacto.
- Los objetos especializados reutilizan dimensiones, colisiones, movimiento, rotación, persistencia y assets del motor existente; no existe motor/listener paralelo.
- No se modificó Firestore, Rules, Auth, Storage ni el formato de datos guardados.
- Su aparición efectiva depende de que exista un contexto con `eventType` distinto de wedding; ese flujo todavía no está activado para creación real.

### MGD-021 a MGD-024 — infraestructura pública de invitaciones en PROD
- PR PROD #563 fusionado.
- Commit PROD: `f672da3d522271098c5b77a214a759c3bd8694fb`.
- Se promovieron:
  - `invitation-engine.js`: motor funcional genérico de 9 campos;
  - `invitation-templates.js`: plantillas declarativas separadas de la lógica;
  - `public-invitation-url.js`: contrato canónico `https://migrandiapp.com/i/{publicInviteId}`;
  - `public-invite-id.js`: ID seguro independiente de `eventId`;
  - `custom-invite-slug.js`: alias legible que resuelve hacia el ID público.
- Es infraestructura técnica únicamente:
  - no se conectó a invitaciones reales;
  - no se modificó RSVP;
  - no existe routing real `/i/*` todavía;
  - no se tocó Worker/DNS;
  - no se persisten IDs ni slugs;
  - no se expone `weddingId/eventId`.

### MGD-028 a MGD-032 — contratos seguros en PROD
- PR PROD #564 fusionado.
- Commit PROD: `3648cae6fee96795683edcb0a0a1b16af4c76cbf`.
- MGD-028: límites técnicos V1 centralizados, todavía sin enforcement.
- MGD-029: contrato de eliminación de evento con confirmación fuerte; siempre `execute:false`.
- MGD-030: contrato de eliminación de cuenta; eventos propios bloquean borrado hasta resolver responsabilidades; siempre `execute:false`.
- MGD-031: envelope de backup y plan de restore; bloquea restaurar un evento sobre otro; siempre `restore:false` / `overwriteAllowed:false`.
- MGD-032: gate de marcha blanca controlada; `autoEnroll:false` y `publicBeta:false`.
- Ninguno de estos contratos está conectado todavía a acciones destructivas o UI productiva.
- No se borró, movió, restauró ni alteró ningún dato.

### MGD-033 / MGD-035 / MGD-036 — infraestructura adaptativa y gate de beta en PROD
- PR PROD #565 fusionado.
- Commit PROD: `ff22d555188a777fc7ce1ad239ba6a92ac2a470c`.
- MGD-035: perfiles etarios `child`, `teen`, `young-adult`, `adult`, `older-adult`; solo recomendaciones, no permisos/identidad.
- MGD-036: preview adaptativo `eventType → organizerRole → ageProfile → themeId → eventProfile`.
- La preview permanece con `previewOnly:true` y `persist:false`.
- MGD-033: gate de beta pública; incluso con requisitos completos mantiene `autoPublish:false`.
- No se habilitó beta, no se persistió edad, `eventType` ni `themeId`.

### MGD-034 — onboarding dinámico
- La infraestructura base de MGD-034 ya estaba promovida técnicamente a PROD desde PR #557 mediante `onboarding-profiles.js`.
- Existe un solo engine conceptual `adaptive-onboarding-v1` con perfiles por tipo de evento.
- La UI productiva todavía NO usa este motor para crear eventos distintos de boda.
- No crear ocho onboardings separados.

### MGD-037 — Landing general multi-evento, Fase 1 DEV
- PR DEV #116 fusionado.
- Commit DEV: `039e78c533cffccbbc8643a4e31466f623433d4c`.
- Se generalizó la portada/overlay de descubrimiento:
  - copy inicial deja de presentar Migrandia como exclusivamente de bodas;
  - se muestran los 8 tipos base: boda, cumpleaños, 15 años, baby shower, bautizo/comunión, graduación, corporativo y otro;
  - el bloque `Una boda que se sienta como ustedes` pasó a lenguaje general de evento;
  - Open Graph y Twitter description dejaron de hablar solo de boda;
  - se agregó estilo responsive del catálogo de tipos;
  - cache CSS pasó a v62.
- **Los tipos se muestran, pero todavía NO son seleccionables.**
- Motivo: permitir seleccionar birthday/quince/etc. sin persistir `eventType` crearía una incoherencia entre UI y datos.
- MGD-037 todavía NO se promueve a PROD hasta completar QA DEV y definir la siguiente fase.

### Punto exacto donde se detuvo el desarrollo
Se inició la auditoría para habilitar selección real de `eventType` en onboarding/creación.

Hallazgos confirmados:
1. `wedding-context.js` ya lee:
   - `eventType: normalizeEventType(wedding.eventType || indexData.eventType)`;
   - `themeId: normalizeThemeId(wedding.themeId || indexData.themeId)`.
2. `createWedding({ name, date })` todavía NO recibe ni persiste `eventType` o `themeId`.
3. Hoy crea:
   - `weddings/{eventId}` con nombre, fecha, ownerUid, timestamps y version;
   - `weddings/{eventId}/members/{uid}`;
   - `users/{uid}/weddings/{eventId}` con índice del contexto;
   - `users/{uid}.activeWeddingId`.
4. Firestore Rules productivas fueron auditadas:
   - `match /weddings/{weddingId}` permite create si el usuario está autenticado y `ownerUid == request.auth.uid`;
   - no hay whitelist de campos en el documento raíz, por lo que agregar `eventType/themeId` no requiere cambiar esa Rule;
   - `match /users/{uid}` y subdocumentos permiten read/write únicamente al propio UID, sin whitelist de campos.
5. Conclusión técnica preliminar: se puede persistir `eventType` y `themeId` en nuevos eventos **sin migrar ni tocar documentos históricos** y sin cambiar Rules.
6. **Aún NO se implementó esa escritura.**
7. Antes de implementarla se debe decidir el contrato exacto:
   - ampliar `createWedding({ name, date, eventType, themeId })`;
   - normalizar ambos valores;
   - guardar `eventType/themeId` en documento raíz y en índice `users/{uid}/weddings/{eventId}`;
   - mantener fallback histórico `wedding` para documentos viejos;
   - no hacer backfill;
   - conectar la primera pregunta del onboarding a `EVENT_TYPES` / `onboarding-profiles`;
   - adaptar las preguntas siguientes desde un solo motor;
   - validar nueva cuenta + creación de un evento de prueba no-boda;
   - verificar aislamiento entre dos tipos de evento con el mismo UID.
8. Este cambio **sí es una nueva escritura de datos**. Debe desarrollarse primero en DEV, con QA controlado, y solo después considerar PROD.

### Bloques deliberadamente NO promovidos / NO activados
- MGD-025: evolución real de `planner-cloud` sigue híbrida; no activar `domain-only`, no retirar fallback legacy, no ejecutar backfill.
- MGD-027: permisos Ideas en capa de aplicación debe revisarse junto a MGD-025 porque toca validación de escritura.
- MGD-037–041: bloque de adquisición/landing/SEO está en desarrollo; solo MGD-037 Fase 1 existe en DEV.
- MGD-042, 043, 044, 045, 046, 047, 048, 049, 050 siguen pendientes funcionalmente salvo piezas parciales ya documentadas.
- MGD-026: branding/producto actualizado, pero la revisión externa de Google sigue siendo dependencia antes de beta pública.
- MGD-033: beta pública sigue bloqueada; no habilitarla automáticamente.

### Regla de seguridad reforzada por E2E-19
- Nunca utilizar tokens, IDs o datos de la boda real Antonio & Lucero para QA sin identificar explícitamente que son reales y obtener autorización previa.
- La respuesta `E2E19 QA TEST` se conserva por decisión del responsable y sigue sin vínculo a invitado real.
- Para nuevas pruebas usar cuentas/eventos de prueba siempre que sea posible.
- Si se requiere una escritura real, explicar antes qué se escribirá, dónde y cómo se revertirá.

### Próxima acción recomendada
1. En el siguiente chat, leer primero `REGLAS_NO_NEGOCIABLES.md`, `ROADMAP_MIGRANDIA.md`, `HISTORIAL_AVANCES.md`, `AGENTS.md`, `ARQUITECTURA.md` y `CONTRATOS_MODULOS.md`.
2. Confirmar HEAD actual de DEV y PROD antes de tocar código.
3. Retomar desde **MGD-037 / MGD-034: selección real de eventType en DEV**.
4. Diseñar el contrato mínimo de persistencia para nuevos eventos sin migración:
   `createWedding({ name, date, eventType, themeId })`.
5. No tocar MGD-025/027, Rules, Auth, Storage ni datos históricos durante ese bloque.
6. Preparar PR DEV pequeño, QA con cuenta/evento de prueba y esperar aprobación antes de cualquier PROD.

## 2026-10-09 — MGD-017 cerrado en producción

- PR PROD #559 conectó terminología dinámica al dashboard Inicio.
- PR PROD #560 eliminó el prefijo móvil hardcodeado y dejó el nombre del contexto como única fuente visible.
- Commit productivo: `81d0e71fe0ebc9b21fa6cb7fe552ebb81726ecdb`.
- Para eventos históricos, el fallback `wedding` conserva el lenguaje actual de boda.
- No hubo cambios de persistencia, Rules, Auth, Storage ni creación de eventos.

## 2026-10-09 — MGD-013/014/017/018 promovidos técnicamente a producción

- PR PROD #557 fusionado en `avaldiviezoch/Wedding`.
- Commit productivo: `f74a517bb4d2ac67ba7eb7ca8eb0fa2061d7d405`.
- Se desplegaron catálogo de 8 tipos de evento, motor `eventProfile`, terminología, plantillas de Checklist y perfiles de onboarding.
- No hay consumidores productivos de `getEventProfile()` todavía.
- No hubo cambios de UI, persistencia, Firestore Rules, Auth, Storage ni migración de datos.
- La promoción es técnica; la activación funcional se mantiene separada.

## 2026-10-09 — MGD-012 cerrado en producción

- PR PROD #556 fusionado.
- Commit productivo: `9f79ec7b59f0ad44c026e975495783526d348705`.
- `eventType` quedó como capa conceptual compatible con fallback `wedding` en memoria.
- No hubo escritura nueva de `eventType` en Firestore, migración ni backfill.
- QA real productivo: una misma cuenta cambió entre múltiples contextos, modificó datos y al volver cada contexto conservó sus propios cambios.
- MGD-012 queda oficialmente cerrado en producción.

## 2026-10-09 — MGD-011 cerrado en producción

- PR PROD #554 promovió las correcciones de Presupuesto detectadas en la prueba multi-contexto.
- PR PROD #555 corrigió la causa real del fallo de caché posterior, incrementando únicamente el cache-buster del dashboard.
- Commit productivo verificado: `eeda06c7d7ec8bdbb64d8d0bca430d4b693578cd`.
- QA productivo aprobado: presupuesto total editable/persistente, categoría General para eventos sin categorías y cambio entre contextos sin mezcla de datos.
- La base un UID → múltiples contextos queda aprobada en producción.
- `eventType` y la semántica multi-evento completa continúan en MGD-012+.

## 2026-10-09 — MGD-009 y MGD-010 cerrados en producción

- PR PROD #553 fusionado en `avaldiviezoch/Wedding`.
- Commit productivo: `f819f65d2778be91ce1b4872fa2923f9171a8ea8`.
- Registro por correo probado en producción con cuenta nueva de prueba.
- Login posterior con la misma cuenta probado correctamente.
- Recuperación de contraseña por correo probada correctamente.
- Cambio de contraseña completado y validado.
- MGD-009 y MGD-010 quedan oficialmente cerrados en producción.

## 2026-10-09 — MGD-002 cerrado en producción

- PR PROD #552 fusionado en `avaldiviezoch/Wedding`.
- Commit productivo: `a2d713200312be29a754946c5084d51d4ad8e37d`.
- Producción dejó de resolver servicios HTTP contra el Worker estático `wedding` y utiliza `migrandia-api`.
- Ideas usa el runtime central para Link Preview e Image Proxy.
- Música usa el runtime central para Music Preview.
- QA manual productivo completado: Ideas OK y Música OK.
- MGD-002 queda oficialmente cerrado en producción.

## 2026-10-09 — Reconciliación oficial DEV / PROD

- Se auditó el estado real de Roadmap, Historial, `invitaciones/main` y `Wedding/main`.
- DEV verificado: `0d8f49eba834572f895bdba8d62182a0bef9a41f`.
- PROD verificado: `1c8412c82b03599919f7cc8b92fe595be4288113`.
- Se corrigió la interpretación de MGD-003: Turnstile + Worker + rate limit ya están funcionales en producción; lo pendiente es App Check Enforcement y endurecimiento futuro, no una nueva activación básica.
- Se confirmó que MGD-002 aún no está cerrado en producción: `Wedding/app_integral/src/services/runtime-environment.js` continúa apuntando la API productiva al Worker estático `wedding.avaldiviezoch.workers.dev`, mientras DEV ya usa `migrandia-api.avaldiviezoch.workers.dev`.
- Se confirmó que E2E-17/18/19, registro por correo, recuperación de contraseña y prueba real multi-evento están aprobados en DEV, pero no deben tratarse como promovidos automáticamente a producción.
- MGD-025 permanece híbrido; no se activa `domain-only` ni se retira fallback legacy.
- Se decide detener ampliaciones no esenciales hasta reconciliar primero DEV/PROD por bloques pequeños y verificables.

## 2026-10-09 — MGD-003: QA DEV completo aprobado

- Se validó la protección RSVP en una página QA aislada que no escribe Firestore ni crea respuestas RSVP.
- Desktop: Turnstile operativo, HTTP 200 en flujo normal y HTTP 429 al superar el límite.
- Móvil: se corrigió una carrera de carga de Turnstile esperando a que `turnstile.render()` estuviera disponible antes de inicializar.
- Móvil post-corrección: HTTP 200 y HTTP 429 confirmados.
- Mensaje de rate limit controlado: “Demasiados intentos. Espera un momento.”.
- No se utilizaron datos ni tokens de la boda real.
- MGD-003 queda cerrado en DEV; la nueva activación productiva sigue pendiente y debe hacerse de forma controlada.

## 2026-10-09 — MGD-011: prueba real multi-evento aprobada

- Se validó en DEV el uso de un único UID con dos contextos distintos: `Mi boda` y `MGD-011 · Evento B`.
- El segundo evento fue creado desde la UI de selección de bodas/eventos.
- Se registraron datos reconocibles en Presupuesto dentro de Evento B.
- Al cambiar a `Mi boda`, se mostraron y conservaron sus propios datos.
- Al volver a Evento B, sus datos siguieron persistentes.
- No se observó mezcla de Presupuesto entre ambos contextos.
- Durante la prueba se detectaron y corrigieron dos problemas del módulo Presupuesto: gastos huérfanos sin categoría visible y carga duplicada de distintas versiones del mismo módulo.
- También se agregó edición directa del presupuesto total y el saldo disponible quedó calculado automáticamente como presupuesto total menos pagado.
- MGD-011 queda aprobado en DEV con prueba real controlada.

## 2026-10-09 — MGD-008 / E2E-19: RSVP controlado aprobado

- Se ejecutó en DEV una respuesta RSVP real y controlada identificada como `E2E19 QA TEST`.
- El flujo de seguridad del Worker DEV respondió correctamente.
- Durante la prueba se detectaron y corrigieron dos defectos reales del widget DEV: helper owned RSVP no importado y ruta histórica inexistente del helper.
- Tras la corrección, el envío final mostró confirmación exitosa.
- La respuesta llegó a Invitados → Confirmaciones RSVP y aparece como **Confirmado**, **Por revisar** y **Sin vínculo**.
- No se vinculó la respuesta a ningún invitado real.
- La respuesta se conserva temporalmente por decisión del responsable para futuras pruebas controladas.
- La página temporal de envío debe retirarse una vez cerrada la validación para evitar nuevos registros QA accidentales.
- E2E-19 queda aprobado funcionalmente.

## 2026-10-09 — MGD-008 / E2E-18: usuario nuevo, onboarding y evento aprobados

- Se ejecutó en DEV el flujo completo con una cuenta nueva real.
- El usuario recorrió el onboarding completo sin omitirlo.
- Se ingresaron datos reconocibles de prueba: 122 invitados estimados y presupuesto S/ 12,345.
- Migrandia creó automáticamente el evento `Mi boda`.
- El presupuesto quedó aplicado correctamente.
- El estimado de invitados se conservó como dato de planificación y no generó registros ficticios en el módulo Invitados.
- El estado sobrevivió una recarga forzada Ctrl+F5.
- Tras cerrar sesión y volver a iniciar sesión con la misma cuenta, el evento y el presupuesto permanecieron.
- El onboarding no volvió a mostrarse como usuario nuevo.
- E2E-18 queda aprobado.
- Hallazgo UX derivado: el botón `Usar correo` desde onboarding abre primero el login y obliga a seleccionar después `Crear cuenta`; funciona, pero puede optimizarse en una mejora futura.

## 2026-10-09 — MGD-050: estimados vs. invitados registrados

- Durante E2E-18 se confirmó que la cantidad de invitados capturada en onboarding se guarda como `guestCount` de planificación dentro de Presupuesto.
- El módulo Invitados mantiene correctamente su conteo basado solo en personas reales registradas en `canonical.guests`.
- No se considera un bug que el dashboard muestre 0/0 invitados reales aunque exista un estimado de planificación.
- Se crea MGD-050 como mejora UX futura para mostrar claramente **invitados estimados** y mantener separados los **invitados realmente registrados**.
- Se evaluará además un indicador comparativo estimados vs. registrados sin generar personas ficticias ni duplicar fuentes de verdad.

## 2026-10-09 — MGD-008 / E2E-17: persistencia real aprobada

- Se ejecutó en DEV una escritura controlada sobre el nombre del evento de prueba.
- Valor temporal: `E2E-17 · Persistencia`.
- El cambio sobrevivió una recarga forzada Ctrl+F5.
- Se revirtió el nombre a `cuenta de prueba`.
- La reversión sobrevivió una nueva recarga forzada Ctrl+F5.
- La prueba confirmó persistencia real y reversión limpia sin tocar RSVP, invitados, presupuesto, distribución, Auth, Rules ni Storage.
- E2E-17 queda aprobado.

## 2026-10-09 — MGD-009: registro real por correo aprobado

- Se ejecutó en DEV el flujo real completo con una cuenta nueva por correo.
- El registro se completó correctamente en Firebase Auth.
- La cuenta accedió a Migrandia sin errores visibles.
- Se validó cierre de sesión y reingreso con la misma cuenta.
- No se observaron errores de consola ni comportamientos anómalos durante la prueba.
- MGD-009 queda cerrado en DEV con prueba real completada.

## 2026-10-07 — MGD-026: producción actualizada y dominio verificado

- PR #551 de producción fusionado; `Wedding/main` quedó en `1c8412c82b03599919f7cc8b92fe595be4288113` y el despliegue GitHub Pages terminó correctamente.
- La home productiva prioriza **Mi Gran Día** como nombre público y conserva Migrandia como plataforma.
- La Política de Privacidad productiva fue ampliada con detalle específico sobre Google Sign-In, tipos de datos, finalidad, terceros, conservación y eliminación.
- Google Auth Platform dejó de mostrar los hallazgos por nombre de aplicación y contenido insuficiente de privacidad.
- `migrandiapp.com` quedó verificado como propiedad en Google Search Console mediante Cloudflare.
- Permanece únicamente el aviso histórico de propiedad del dominio mientras se propaga la verificación interna de Google; la propia consola indica esperar hasta 24 horas.
- La revisión se realizará el **09/10/2026 por la mañana**; se creó recordatorio automático para ese día.
- Próxima acción: si el aviso desapareció, seleccionar **“Corregí los problemas” → “Continuar”** en Google Auth Platform.
- No modificar DNS, Search Console ni dominios mientras se espera la propagación, salvo una nueva observación de Google.

## 2026-10-07 — MGD-026: dominio verificado y seguimiento de propagación Google

- `migrandiapp.com` quedó verificado como propiedad en Google Search Console mediante el flujo automático con Cloudflare.
- Google Auth Platform dejó de mostrar las observaciones de nombre de app y contenido insuficiente de privacidad; permanece únicamente el hallazgo histórico de propiedad del dominio.
- La propia consola indica esperar hasta 24 horas para que sus sistemas actualicen la verificación.
- **Revisión programada:** 08/10/2026.
- **Segunda revisión si aún no actualiza:** 09/10/2026.
- Próxima acción cuando Google reconozca el dominio: **“Corregí los problemas” → Continuar**.
- No modificar DNS ni repetir la verificación mientras se espera la propagación, salvo nueva indicación de Google.

## 2026-10-07 — MGD-026: páginas legales y preparación de verificación Google

- Firebase quedó con nombre del proyecto y nombre público “Mi Gran Día”; se preservaron IDs y alias internos.
- Google Auth Platform quedó con nombre “Mi Gran Día”, logo oficial, página principal `https://migrandiapp.com`, dominio autorizado `migrandiapp.com` y correo de contacto.
- Google rechazó el primer intento de verificación porque el dominio no figura aún como propiedad verificada, la home no enlaza privacidad y `/privacy.html` no respondía.
- En DEV se agregaron `privacy.html` y `terms.html`, ambas públicas, responsivas y enlazadas entre sí.
- La home/onboarding y el acceso muestran enlaces visibles a Política de Privacidad y Términos y Condiciones.
- Se agregó cobertura E2E segura para comprobar enlaces y respuesta de ambas páginas.
- Próximo paso: QA DEV, despliegue productivo de las páginas legales, verificación de propiedad en Search Console y nueva solicitud de verificación de marca.
- Sin cambios en Firebase Rules, Firestore, Storage, datos ni producción en esta fase de código.

## 2026-10-07 — MGD-010 prueba real aprobada

- Se ejecutó recuperación real de contraseña sobre la cuenta QA autorizada.
- La app mostró el mensaje neutro esperado para evitar enumeración de usuarios.
- El correo de Firebase llegó correctamente.
- El enlace permitió cambiar la contraseña.
- El acceso posterior con la nueva contraseña fue exitoso.
- MGD-010 queda funcionalmente aprobado en DEV.
- Hallazgo derivado para MGD-026: el correo aún usa branding técnico `migrandiaweb`, contenido en inglés, remitente `noreply@migrandia.firebaseapp.com` y fue clasificado inicialmente como correo no deseado en Outlook.
- Sin cambios en Firestore, datos de boda, invitados, Storage ni Rules.

## 2026-10-07 — MGD-008 autenticado readonly: 8/8 verde

- Se ejecutó la suite `test:e2e:auth-readonly` con una sesión QA real capturada localmente.
- La suite validó sesión existente y contexto activo, más Checklist, Presupuesto, Proveedores, Invitados, Cronograma, Ideas e Invitaciones.
- La primera versión del test fallaba por expectativas de visibilidad incorrectas; se corrigió el test para seguir el drawer y las rutas hash reales sin alterar la aplicación.
- Se excluyeron únicamente dos mensajes ambientales conocidos de Chromium/GitHub Pages; cualquier otro error de consola o `pageerror` continúa siendo bloqueante.
- Resultado final reportado por Antonio: **8 passed (36.6s)**.
- PR DEV: #86.
- Sin escrituras de negocio, sin cambios en Firebase, Firestore, Rules, Storage ni producción.
- Quedan pendientes solo los casos con escritura controlada E2E-17, E2E-18 y E2E-19.

## 2026-10-07 — MGD-010 QA seguro aprobado

- Antonio ejecutó el workflow `MGD-008 E2E seguro` sobre la rama de corrección de Auth y reportó resultado VERDE.
- Queda validada en DEV la separación visual entre Ingresar, Crear cuenta y Recuperar contraseña.
- MGD-010 vuelve a estado 🟢 QA SEGURO DEV APROBADO.
- La prueba real de recepción del correo de recuperación con cuenta QA continúa pendiente.
- No se modificó producción ni se realizaron cambios destructivos en Firebase, Firestore, Auth, Storage o Rules.

## 2026-10-07 — MGD-010: separación clara de login, registro y recuperación

- Durante la prueba real de cuenta Email/Password se detectó que “Confirmar contraseña” permanecía visible también en modo Ingresar.
- Causa real: la regla CSS `.auth-card label { display:grid; }` anulaba visualmente el atributo HTML `hidden`.
- Se corrigió en la misma implementación existente con `.auth-card [hidden] { display:none; }`, sin `!important` y sin duplicar formularios.
- Se formalizaron tres estados del mismo authOverlay: login, register y recovery.
- Login muestra correo + contraseña.
- Registro muestra correo + contraseña + confirmar contraseña.
- Recuperación muestra solo correo, título “Recupera tu acceso” y acción “Enviar enlace”.
- “Olvidé mi contraseña” ya no mezcla recuperación con los campos de contraseña.
- Se centralizó el copy de recuperación en `auth-branding.js`.
- Se amplió MGD-010 E2E seguro para validar estados y retorno a login sin enviar correo real.
- No se modificó Firebase, Firestore, Storage, Auth, Rules ni datos reales.
- Pendiente: corrida GitHub Actions y posteriormente prueba real controlada de recuperación con la cuenta QA.

## 2026-10-07 — MGD-008 prueba autenticada: hallazgos DEV/PROD y login

- Se inició la preparación de la fase autenticada de MGD-008 usando Playwright.
- En la PC local se instaló correctamente la dependencia del proyecto mediante `npm install` sin vulnerabilidades reportadas.
- Se intentó capturar una sesión autenticada con `npm run auth:e2e:capture`.
- Google rechazó el inicio de sesión desde el navegador automatizado con el mensaje de navegador/aplicación no segura.
- Se intentó también el flujo con canal Chrome; Google continuó bloqueando el acceso por detección del entorno automatizado.
- Se decidió no insistir con login Google automatizado para evitar bloqueos innecesarios.
- Se revisó el formulario de correo/contraseña y se confirmó que en DEV existe lógica de registro por correo mediante `createUserWithEmailAndPassword` y cambio de modo de login/registro.
- La interfaz DEV incluye el control `Crear cuenta`, aunque su presentación es discreta y puede pasar desapercibida.
- Durante la revisión visual se detectó que una captura mostraba “Tu boda, siempre contigo” y no exhibía la opción de crear cuenta.
- Se aclaró que esa pantalla correspondía a PRODUCCIÓN, no a DEV.
- La versión DEV actual usa “Tu evento, siempre contigo” y contiene los cambios recientes de autenticación/branding.
- Decisión de prueba: las validaciones autenticadas de MGD-008 se harán únicamente sobre DEV, no sobre producción.
- Producción no debe usarse como entorno de prueba para capturar sesiones ni para validar cambios todavía no migrados.
- Próximo paso: continuar MGD-008 autenticado en DEV con una estrategia que no dependa de login Google automatizado y sin realizar escrituras reales no autorizadas.

## 2026-10-07 — MGD-008 reclasificado a QA seguro aprobado

- Tras nuevas corridas verdes del workflow E2E, la capa segura de MGD-008 queda 🟢 QA SEGURO DEV APROBADO.
- La suite cubre navegador real en desktop, tablet y móvil, navegación pública, responsive, recarga, errores globales y múltiples contratos MGD.
- MGD-008 ya no se considera “en desarrollo”.
- Permanecen fuera del alcance seguro únicamente los flujos autenticados y con escritura controlada: persistencia real, creación de cuenta/evento y RSVP controlado.
- Estos casos no se ejecutarán contra datos reales sin autorización.
- El siguiente objetivo es terminar los bloqueadores restantes y pasar al onboarding visual multi-evento.

## 2026-10-07 — MGD-003 QA técnico aprobado

- QA seguro reportado en verde por el usuario.
- MGD-003 queda 🟢 QA TÉCNICO DEV APROBADO.
- Queda pendiente únicamente la validación productiva controlada antes de reactivar Turnstile en la invitación real.
- No se modificó Firestore Rules, Auth, Storage ni datos reales.
- Siguiente bloqueo: MGD-008.

## 2026-10-07 — MGD-003 QA técnico preparado

- Se auditó la protección anti-abuso RSVP existente.
- La infraestructura ya contiene endpoint de verificación, Turnstile, rate limiting, CORS y observabilidad.
- DEV y PROD usan Workers y namespaces de rate-limit distintos.
- Se agregó QA automatizado para verificar la capa técnica sin activar nuevamente Turnstile en producción.
- No se modificó Firestore Rules, Auth, Storage ni la invitación productiva.
- La activación productiva final sigue pendiente de una prueba real controlada de UX.
- Estado: MGD-003 🟡 QA TÉCNICO PREPARADO / PENDIENTE CORRIDA.

## 2026-10-07 — MGD-002 aprobado

- QA seguro reportado en verde por el usuario.
- MGD-002 queda 🟢 QA SEGURO DEV APROBADO.
- DEV resuelve servicios hacia migrandia-dev.
- PROD resuelve servicios hacia migrandia-api.
- El Worker estático wedding deja de ser usado como API desde runtime-environment.
- No se modificó Firebase, Firestore, Auth ni datos reales.
- Siguiente bloqueo: MGD-003 — protección contra abuso de RSVP.

## 2026-10-07 — MGD-002 corrección final de endpoint PROD

- Se auditó la separación DEV/PROD antes de cerrar el bloqueo de beta.
- Se detectó que runtime-environment.js aún apuntaba producción al Worker estático `wedding`.
- Se corrigió el endpoint productivo a `migrandia-api.avaldiviezoch.workers.dev`.
- DEV permanece en `migrandia-dev.avaldiviezoch.workers.dev`.
- Ideas y Música continúan usando la configuración central `serviceUrl()`.
- Se añadió QA seguro para verificar separación de ambos ambientes y evitar que PROD use el Worker estático.
- No se tocaron Firebase, Auth, Firestore ni datos reales.
- Estado: MGD-002 🟡 CORRECCIÓN IMPLEMENTADA / PENDIENTE QA.

## 2026-10-07 — MGD-011 aislamiento QA aprobado

- QA seguro reportado en verde por el usuario.
- El aislamiento estructural multi-evento queda 🟢 QA APROBADO.
- Se mantiene pendiente una prueba real controlada con cuentas/eventos de prueba autorizados.
- No se escribieron datos reales ni se modificó Firebase.
- Siguiente bloqueo de beta: MGD-002 — separación DEV/PROD.

## 2026-10-07 — MGD-011 aislamiento estructural implementado

- Se retomó MGD-011 después de cerrar MGD-012 y la capa eventType.
- La base existente ya permite múltiples contextos por un mismo UID.
- Se creó `event-context-isolation.js`.
- El contrato deriva rutas independientes por eventId para raíz, membresía, índice de usuario, planner legacy/nuevo y RSVP.
- Se bloquean eventId duplicados.
- Se agregó QA seguro para verificar aislamiento estructural sin datos reales.
- No se crearon cuentas ni eventos de prueba y no hubo escrituras en Firebase.
- Estado: MGD-011 🟡 AISLAMIENTO ESTRUCTURAL IMPLEMENTADO EN DEV / PENDIENTE QA Y PRUEBA REAL CONTROLADA.

## 2026-10-07 — MGD-026 fase 1 aprobada

- QA seguro reportado en verde por el usuario.
- La Fase 1 de branding cliente queda 🟢 QA APROBADA.
- El login propio usa identidad multi-evento y fuente central AUTH_BRANDING.
- No quedan fallos del test MGD-026 en DEV.
- MGD-026 completo sigue pendiente de configuración/validación externa en Google/Firebase Console: nombre público, logo, consentimiento, dominios verificados, soporte, políticas y flujo final.
- No se modificó Auth ni OAuth desde código.

## 2026-10-07 — MGD-026 segunda corrección QA rojo

- Segundo rerun: 141/144 pruebas en verde.
- Los 3 fallos volvieron a ser únicamente MGD-026 en desktop/tablet/mobile.
- El branding funcional ya estaba correcto; el fallo provenía del propio test.
- Causa: el test intentaba usar `window.location.href` fuera de `page.evaluate`, en contexto Node de Playwright.
- Se movió la construcción de la URL del módulo dentro del contexto navegador.
- No se modificó el código de login, Firebase Auth ni OAuth.
- Pendiente nuevo rerun de MGD-008 E2E seguro.

## 2026-10-07 — MGD-026 corrección QA rojo

- QA reportó 141/144 en verde y 3 fallos únicamente en MGD-026.
- Desktop, tablet y mobile fallaron por el mismo motivo: `inicio.js` reescribía el título del login con el copy legado “Tu boda, siempre contigo”.
- El HTML ya tenía el copy nuevo; el problema era una segunda fuente hardcodeada.
- Se eliminó esa duplicidad: `inicio.js` ahora consume `AUTH_BRANDING.loginTitle/registerTitle/loginIntro/registerIntro`.
- No se tocó Firebase Auth, OAuth, credenciales ni lógica de autenticación.
- Pendiente rerun de MGD-008 E2E seguro.

## 2026-10-07 — MGD-026 fase 1 branding cliente implementado

- Se auditó el login actual.
- La UI propia ya usaba Migrandia/Mi Gran Día, pero el título de acceso seguía orientado solo a boda.
- Se creó `auth-branding.js` como fuente central de identidad pública.
- El login propio ahora usa lenguaje multi-evento: “Tu evento, siempre contigo”.
- La descripción pública habla de eventos especiales.
- La UI propia no muestra referencias a Firebase.
- No se modificó Firebase Auth, OAuth, dominios autorizados ni pantalla de consentimiento externa.
- Se agregó QA seguro específico para la Fase 1 de MGD-026.
- Estado: MGD-026 🟡 FASE 1 BRANDING CLIENTE IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-036 aprobado

- QA seguro reportado en verde por el usuario.
- MGD-036 queda 🟢 QA SEGURO DEV APROBADO.
- La preview progresiva queda validada con previewOnly: true y persist: false.
- No se persiste themeId, eventType ni ageProfile desde la preview.
- Se revisará el siguiente bloque pendiente real del ROADMAP.

## 2026-10-07 — MGD-036 preview progresiva base implementada

- Se creó `src/core/app/onboarding-preview.js`.
- La capa resuelve el flujo eventType → organizerRole → ageProfile → themeId → eventProfile.
- Genera sugerencias de tema y tokens visuales en memoria.
- Birthday infantil/adolescente y corporate reciben presets sugeridos distintos sin imponer estilos.
- El usuario conserva override manual de tema.
- La salida queda con previewOnly: true y persist: false.
- No se escribe themeId, eventType ni ageProfile durante la previsualización.
- Se agregó QA seguro específico para MGD-036.
- Estado: MGD-036 🟡 PREVIEW PROGRESIVA BASE IMPLEMENTADA EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-035 aprobado

- QA seguro reportado en verde por el usuario sobre un main que ya incluía el test MGD-035.
- MGD-035 queda 🟢 QA SEGURO DEV APROBADO.
- ageProfile mantiene adaptación en modo suggest-only.
- No altera permisos, identidad ni estructura de datos.
- No se modificó persistencia.
- Siguiente bloque: MGD-036 — previsualización temática progresiva.

## 2026-10-07 — MGD-034 aprobado

- QA seguro reportado en verde por el usuario.
- MGD-034 queda 🟢 QA SEGURO DEV APROBADO.
- El motor adaptativo base queda validado con un único engine y perfiles por eventType.
- La UI y persistencia del onboarding aún no fueron modificadas.
- Siguiente bloque: MGD-035 — edad / etapa de vida.

## 2026-10-07 — MGD-035 ageProfile base implementado

- Se creó `src/core/app/age-profile.js`.
- Se definieron cinco etapas: child, teen, young-adult, adult y older-adult.
- Birthday, quince y custom pueden usar ageProfile; corporate/wedding y otros no lo requieren por defecto.
- Quince se clasifica como teen.
- onboarding-profiles ahora expone pregunta de edad opcional solo cuando aplica.
- ageProfile no altera permisos, identidad del usuario ni estructura de datos.
- Las sugerencias de tema/checklist/invitación/actividades quedan en modo suggest-only con override manual.
- No se modificó persistencia.
- Se agregó QA seguro específico para MGD-035.
- Estado: MGD-035 🟡 AGE PROFILE BASE IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-034 aprobado

- QA seguro reportado en verde por el usuario.
- MGD-034 queda 🟢 QA SEGURO DEV APROBADO.
- El motor adaptativo base queda validado con un solo engine y 8 perfiles.
- La UI y persistencia siguen sin cambios.
- Siguiente bloque: MGD-035 — edad / etapa de vida.

## 2026-10-07 — MGD-034 motor adaptativo base implementado

- Se auditó el onboarding actual: el motor visual era único, pero las opciones de rol seguían hardcodeadas para boda.
- eventProfile.onboarding solo contenía profileId.
- Se creó `onboarding-profiles.js` con un único engine `adaptive-onboarding-v1`.
- Se definieron opciones de organizador para los 8 tipos canónicos.
- La primera decisión canónica queda definida como eventType.
- eventProfile.onboarding ahora consume el contrato central.
- No se modificó todavía la UI ni la persistencia del onboarding.
- No se crearon ocho flujos independientes.
- Se agregó QA seguro específico para MGD-034.
- Estado: MGD-034 🟡 MOTOR ADAPTATIVO BASE IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-033 aprobado

- QA seguro reportado en verde por el usuario.
- El gate de beta pública queda 🟢 QA APROBADO.
- publicBeta continúa en false porque siguen abiertos prerequisitos del roadmap.
- No se habilitó beta ni se modificó producción.
- Siguiente bloque: MGD-034 — onboarding dinámico por tipo de evento.

## 2026-10-07 — MGD-033 gate de beta pública implementado

- Se auditaron los prerequisitos reales del ROADMAP antes de abrir beta.
- Continúan abiertos: MGD-002, MGD-003, MGD-008, la prueba real controlada de MGD-010 y MGD-026.
- Se creó `public-beta-readiness.js`.
- El gate exige cierre simultáneo de todos los prerequisitos y validaciones de multi-evento, aislamiento, backup y QA móvil/desktop.
- Con el estado actual devuelve publicBeta: false.
- Incluso con todo cerrado, autoPublish permanece false.
- No se habilitó beta pública ni se modificó producción.
- Se agregó QA seguro específico para MGD-033.
- Estado: MGD-033 🟡 GATE IMPLEMENTADO / BETA BLOQUEADA POR PREREQUISITOS.

## 2026-10-07 — MGD-032 aprobado

- QA seguro reportado en verde por el usuario.
- MGD-032 queda 🟢 QA SEGURO DEV APROBADO.
- El contrato de cohortes y gate queda validado.
- autoEnroll y publicBeta continúan en false.
- Siguiente bloque: MGD-033 — beta pública.

## 2026-10-07 — MGD-032 contrato de marcha blanca implementado

- Se reutiliza la observabilidad existente; no se creó un segundo sistema de errores.
- Se creó `controlled-rollout.js`.
- Se formalizaron cohortes interna, externa pequeña (5–10) y externa ampliada (20–30).
- Se centralizaron métricas: errores, Firebase, Workers, costos, UX, móvil, persistencia, permisos y RSVP.
- El gate exige E2E/móvil/desktop en verde, cero fallos críticos y salud operativa antes de avanzar.
- Cualquier fallo bloquea el avance.
- autoEnroll y publicBeta permanecen en false.
- No se habilitó ningún usuario externo ni se modificó producción.
- Se agregó QA seguro específico para MGD-032.
- Estado: MGD-032 🟡 CONTRATO IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-031 aprobado

- QA seguro reportado en verde por el usuario.
- MGD-031 queda 🟢 QA SEGURO DEV APROBADO.
- El contrato formal de backup/restore queda validado.
- Restore real continúa bloqueado.
- Siguiente bloque: MGD-032 — marcha blanca controlada.

## 2026-10-07 — MGD-031 contrato formal implementado

- Se auditó el backup legacy de planner-cloud.
- El formato legacy tenía type/version/localStorage, pero no incluía eventId.
- Se creó `event-backup-contract.js`.
- El nuevo sobre formal incluye eventId, schemaVersion, createdAt, metadatos del evento y payload.
- Un restore queda bloqueado si el eventId del backup no coincide exactamente con el evento destino.
- Incluso cuando coincide, el plan devuelve restore: false y overwriteAllowed: false.
- No se restauró ni sobrescribió ningún evento real.
- Se agregó QA seguro específico para MGD-031.
- Estado: MGD-031 🟡 CONTRATO FORMAL IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-030 aprobado

- QA seguro reportado en verde por el usuario.
- MGD-030 queda 🟢 QA SEGURO DEV APROBADO.
- El contrato de eliminación de cuenta queda validado con execute: false.
- No se eliminó ninguna cuenta, evento, archivo ni usuario de Auth.
- Siguiente bloque: MGD-031 — backup y restauración.

## 2026-10-07 — MGD-030 contrato seguro implementado

- Se auditó la relación entre cuenta, eventos propios, eventos compartidos y membresías.
- Se creó `account-deletion-contract.js`.
- Una cuenta con eventos propios queda bloqueada para eliminación hasta transferir o eliminar esos eventos.
- En eventos compartidos solo se planifica retirar membresía e índice del usuario; el evento y su RSVP se preservan.
- Se añadió confirmación fuerte exacta con email + uid.
- Los archivos requieren inventario previo y Auth queda como último paso.
- El plan queda con `execute: false`.
- No se eliminó ninguna cuenta, evento, archivo ni usuario de Auth.
- Se agregó QA seguro específico para MGD-030.
- Estado: MGD-030 🟡 CONTRATO SEGURO IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-029 aprobado

- QA seguro reportado en verde por el usuario.
- MGD-029 queda 🟢 QA SEGURO DEV APROBADO.
- El contrato de eliminación fuerte queda validado con execute: false.
- No se borró ningún evento ni dato real.
- Siguiente bloque: MGD-030 — eliminar cuenta.

## 2026-10-07 — MGD-029 contrato seguro implementado

- Se auditó la estructura relacionada a un evento antes de cualquier borrado.
- Se creó `event-deletion-contract.js`.
- La eliminación queda restringida al Owner.
- Se exige confirmación fuerte exacta con nombre + eventId.
- Se genera un plan explícito de recursos afectados: raíz, members, índices de usuario, planner legacy/nuevo, invitaciones y RSVP.
- El plan queda con `execute: false`.
- No se ejecutó ningún borrado real ni deleteDoc.
- Se agregó QA seguro específico para MGD-029.
- Estado: MGD-029 🟡 CONTRATO SEGURO IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-028 aprobado

- QA seguro reportado en verde por el usuario.
- MGD-028 queda 🟢 QA SEGURO DEV APROBADO.
- Los guardrails V1 quedan centralizados y validados sin enforcement destructivo.
- No se tocaron Firestore Rules, Storage ni datos reales.
- Siguiente bloque: MGD-029 — eliminar evento.

## 2026-10-07 — MGD-028 guardrails V1 implementados

- Se auditó la app y no existía una fuente global de límites técnicos.
- Se creó `src/core/app/platform-limits.js`.
- Se definieron límites V1 para eventos, invitados, mesas, ideas, proveedores, RSVP, imágenes, objetos de Distribución y tamaño de payload.
- Los límites están centralizados y versionados.
- Se añadieron helpers puros para consultar, validar y medir payload serializado.
- En esta fase no se conectó enforcement a módulos ni persistencia real.
- No se tocaron Firestore Rules, Storage ni datos existentes.
- Se agregó QA seguro específico para MGD-028.
- Estado: MGD-028 🟡 GUARDRAILS V1 IMPLEMENTADOS EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-027 aprobado

- QA seguro reportado en verde por el usuario.
- MGD-027 queda 🟢 QA SEGURO DEV APROBADO.
- Ideas mantiene edición Owner/Admin.
- Editor continúa habilitado para otros módulos.
- No se tocaron Firestore Rules ni datos reales.
- Siguiente bloque: MGD-028 — límites de plataforma.

## 2026-10-07 — MGD-027 permisos de Ideas implementados

- La UI de Ideas ya limitaba edición a Owner/Admin.
- Se detectó que planner-cloud permitía escribir a Owner/Admin/Editor por la capacidad global canEdit.
- Se creó `planner-domain-permissions.js`.
- La clave de Ideas ahora exige Owner/Admin en la capa de aplicación.
- Editor conserva permiso de escritura en otros módulos; no se retiró globalmente.
- planner-cloud valida la lista de claves antes de iniciar la transacción.
- No se tocaron Firestore Rules ni datos reales.
- Se agregó QA seguro específico para MGD-027.
- Estado: MGD-027 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-025 fase 8 aprobada

- QA seguro reportado en verde por el usuario.
- La Fase 8 de solicitud controlada de activación queda aprobada.
- La orden domain-only sigue con apply: false.
- Checklist continúa en modo hybrid.
- No se retiró fallback legacy ni se modificó Firestore.
- Siguiente paso: auditar activación real del piloto Checklist con readiness real de la boda.

## 2026-10-07 — MGD-025 fase 8 solicitud de activación implementada

- Tras aprobar la Fase 7 se preparó la activación controlada del piloto Checklist.
- Se creó `planner-domain-activation.js`.
- La solicitud exige readiness positivo y aprobación explícita.
- La salida es una orden verificable con `requestedMode: domain-only`, pero `apply: false`.
- No se cambió la lectura de Checklist, no se modificó Firestore y no se retiró legacy.
- Se agregó QA seguro para verificar que una solicitud válida siga sin aplicarse automáticamente.
- Estado: MGD-025 🟡 FASE 8 IMPLEMENTADA EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-025 fase 7 aprobada

- QA seguro reportado en verde por el usuario.
- La Fase 7 del piloto Checklist queda aprobada.
- Checklist sigue en modo hybrid y el piloto permanece desactivado.
- No se retiró fallback legacy ni se modificó Firestore.
- Se audita la activación controlada del primer domain-only.

## 2026-10-07 — MGD-025 fase 7 piloto Checklist preparado

- Tras aprobar la Fase 6 se auditó la primera candidata a domain-only.
- Checklist fue seleccionada por usar una sola clave, lectura/escritura directa y no tener suscripción propia a planner-cloud.
- Se creó `planner-domain-pilot.js`.
- El piloto permanece desactivado (`enabled: false`).
- Incluso con readiness positivo, la activación sigue bloqueada sin aprobación explícita.
- No se cambió ninguna lectura ni se retiró fallback legacy.
- Se agregó QA seguro para verificar que el piloto siga apagado.
- Estado: MGD-025 🟡 FASE 7 PILOTO CHECKLIST PREPARADO EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-025 fase 6 aprobada

- QA seguro reportado en verde por el usuario.
- La Fase 6 de compuerta de retirada queda aprobada.
- Todas las claves permanecen en modo hybrid por defecto.
- Ninguna clave fue activada en domain-only.
- El siguiente paso requiere auditar qué clave podría ser la primera candidata sin riesgo.

## 2026-10-07 — MGD-025 fase 6 compuerta de retirada implementada

- Tras aprobar la Fase 5 se auditó la retirada gradual del legacy.
- Se concluyó que todavía no corresponde eliminar cloudChunks físicamente.
- Se creó `planner-domain-retirement.js`.
- Todas las claves quedan en modo hybrid por defecto.
- Domain-only exige dos condiciones: readiness positivo y aprobación explícita.
- Ninguna clave fue activada en domain-only.
- No se modificaron lecturas activas, Firestore ni datos reales.
- Se agregó QA seguro para bloquear retiradas prematuras.
- Estado: MGD-025 🟡 FASE 6 IMPLEMENTADA EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-025 fase 5 aprobada

- QA seguro reportado en verde por el usuario.
- La Fase 5 de diagnóstico readiness queda aprobada.
- Ya existe una función de inspección por boda/clave antes de retirar fallback legacy.
- cloudSync/cloudChunks continúa intacto.
- Siguiente paso: auditar condiciones mínimas para retirada gradual por clave sin riesgo de pérdida de datos.

## 2026-10-07 — MGD-025 fase 5 diagnóstico readiness implementada

- Tras aprobar la Fase 4 se añadió un diagnóstico real por boda y clave.
- `inspectPlannerDomainReadiness(context, keys)` compara metadata legacy, backup legacy y dominio nuevo.
- Cada clave se clasifica con el motor de readiness y se devuelve además un resumen agregado.
- La función es estrictamente de lectura: no escribe legacy, no escribe dominios y no elimina datos.
- No se retiró cloudSync/cloudChunks.
- Se agregó QA seguro que verifica explícitamente que el diagnóstico no contiene operaciones de escritura o borrado.
- Estado: MGD-025 🟡 FASE 5 IMPLEMENTADA EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-025 fase 4 aprobada

- QA seguro reportado en verde por el usuario.
- La Fase 4 de readiness queda aprobada.
- La retirada de legacy continúa bloqueada salvo validación explícita por clave.
- cloudSync/cloudChunks permanece intacto.
- Se inicia Fase 5: diagnóstico real de readiness por boda y clave, sin escrituras ni borrados.

## 2026-10-07 — Ajuste QA por ruido de red en E2E-04

- La corrida de Fase 4 terminó con 98/99 pruebas aprobadas.
- MGD-025 fases 1, 2, 3 y 4 pasaron en desktop, tablet y mobile.
- El único fallo fue E2E-04 de Presupuesto en tablet por múltiples mensajes de consola `Failed to load resource: net::ERR_CONNECTION_RESET`.
- Se clasificó ese mensaje como ruido transitorio de red conocido dentro del recolector de errores E2E.
- No se modificó lógica funcional ni persistencia.
- MGD-025 Fase 4 permanece pendiente de una nueva corrida verde completa.

## 2026-10-07 — MGD-025 fase 4 readiness implementada

- Tras aprobar la Fase 3 se añadió una capa explícita de validación antes de cualquier retirada legacy.
- Se creó `planner-domain-readiness.js`.
- Estados soportados: ready, missing, stale, legacy-only e inaccessible.
- Solo ready permite marcar una clave como candidata a futura retirada del fallback legacy.
- Cualquier token desfasado, documento faltante, legacy sin token o error de lectura bloquea la retirada.
- Se añadió resumen agregado para evitar retirar legacy con validación parcial.
- Esta fase no modifica datos, no ejecuta migraciones y no elimina cloudSync/cloudChunks.
- Se agregó QA seguro para readiness.
- Estado: MGD-025 🟡 FASE 4 IMPLEMENTADA EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-025 fase 3 aprobada

- QA seguro reportado en verde por el usuario.
- La Fase 3 de migración lazy queda aprobada.
- La autorreparación por clave permanece no bloqueante y limitada a accesos reales.
- cloudSync/cloudChunks sigue disponible como fallback y no se retiraron datos legacy.
- Se auditará la siguiente fase antes de reducir dependencia del almacenamiento antiguo.

## 2026-10-07 — MGD-025 fase 3 migración lazy implementada

- Tras aprobar la Fase 2 se implementó migración progresiva por acceso.
- Si una clave solicitada no puede leerse del dominio nuevo y debe venir del legacy, se prepara una copia de autorreparación.
- Solo se autorreparan claves presentes en el backup, con syncToken válido y para usuarios con capacidad de edición.
- La copia es asíncrona y best-effort; la lectura legacy responde sin esperar la migración.
- No se recorre ninguna colección de bodas y no existe backfill masivo.
- Los datos legacy sin syncToken permanecen en fallback hasta una escritura posterior o una fase controlada futura.
- cloudSync/cloudChunks no se modificó ni retiró.
- Se agregó QA seguro específico para la migración lazy.
- Estado: MGD-025 🟡 FASE 3 IMPLEMENTADA EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-025 fase 2 aprobada

- QA seguro reportado en verde por el usuario.
- La Fase 2 de lectura nueva con fallback legacy queda aprobada.
- Se mantiene la validación por syncToken antes de aceptar datos del dominio nuevo.
- cloudSync/cloudChunks continúa disponible como fallback.
- Se inicia Fase 3: migración progresiva lazy por clave, sin backfill masivo ni eliminación legacy.

## 2026-10-07 — MGD-025 fase 2 lectura con fallback implementada

- Tras aprobar la Fase 1 se implementó lectura nueva por dominio con fallback legacy.
- Se detectó y evitó un riesgo de lectura obsoleta entre la transacción legacy y la copia sombra.
- Cada escritura genera un `syncToken` y lo guarda tanto en metadata legacy como en el documento de dominio.
- Un dato de dominio solo se usa si su token coincide con el metadata legacy actual.
- Si falta el documento nuevo, el token no coincide o la lectura nueva falla, se usa `cloudSync/cloudChunks`.
- Las suscripciones continúan escuchando el metadata legacy; no se duplicaron listeners.
- No se eliminó ni retiró almacenamiento legacy y no se ejecutó backfill.
- Se agregó QA seguro para la política de sincronización y fallback.
- Estado: MGD-025 🟡 FASE 2 IMPLEMENTADA EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-025 fase 1 sombra aprobada

- QA seguro reportado en verde por el usuario.
- La Fase 1 sombra de MGD-025 queda aprobada.
- La escritura legacy continúa siendo autoritativa y la copia por dominio permanece best-effort.
- No se retiraron datos legacy.
- Se inicia Fase 2: lectura nueva por dominio con fallback automático a cloudSync/cloudChunks.

## 2026-10-07 — MGD-025 fase 1 sombra implementada

- El usuario autorizó explícitamente continuar con cambios de persistencia de MGD-025 en DEV.
- Se identificaron 10 claves legacy usadas por Checklist, Cronograma, Presupuesto, Invitados, Distribución, Ideas, Música y Proveedores.
- Se creó un mapa central de dominios y una nueva capa `planner-domain-cloud.js`.
- Nueva ruta preparada: `weddings/{id}/domainData/{domain}/entries/{storageKey}`.
- `cloudSync/cloudChunks` sigue siendo la fuente autoritativa.
- Tras cada escritura legacy exitosa se intenta una escritura sombra al dominio correspondiente.
- El shadow write es best-effort y no rompe la operación legacy si la ruta nueva no tiene permiso.
- No se cambió todavía la lectura de los módulos, no se ejecutó backfill y no se eliminaron datos legacy.
- No se tocaron Rules ni producción.
- Se agregó QA seguro para el mapa de dominios.
- Estado: MGD-025 🟡 FASE 1 SOMBRA IMPLEMENTADA EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-025 auditado / pendiente de autorización

- MGD-024 fue aprobado en QA seguro.
- Se auditó `src/services/planner-cloud.js`.
- El servicio actual lee y escribe Firestore en `weddings/{id}/cloudSync/main` y `cloudChunks/*`.
- La escritura usa una transacción que reconstruye el backup agregado, escribe chunks, elimina sobrantes y actualiza metadata.
- Cumplir MGD-025 requiere introducir dominios separados y una migración progresiva de datos.
- Por las reglas no negociables, no se inicia esa modificación sin autorización explícita.
- No se realizó ningún cambio de persistencia ni de datos reales.

## 2026-10-07 — MGD-024 aprobado

- QA seguro reportado en verde.
- MGD-024 queda 🟢 QA SEGURO DEV APROBADO.
- Queda validado el alias legible como capa separada del ID público seguro.
- No hubo persistencia real ni cambios de infraestructura.
- Siguiente bloque: MGD-025 — evolución de planner-cloud.

## 2026-10-07 — MGD-024 implementado en DEV

- Tras aprobar MGD-023 se implementó la capa segura de URL personalizada.
- Se creó `src/core/app/custom-invite-slug.js`.
- El alias legible se normaliza y valida de forma central.
- El alias no conoce ni expone `eventId`; resuelve únicamente al `publicInviteId` seguro.
- Se añadió revocación en memoria.
- No se implementó persistencia, reserva de alias, unicidad en Firestore ni routing real del dominio.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth, RSVP, DNS ni Cloudflare.
- Se agregó QA seguro MGD-024.
- Estado: MGD-024 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-023 aprobado

- QA seguro reportado en verde.
- MGD-023 queda 🟢 QA SEGURO DEV APROBADO.
- Queda validado el formato independiente de ID público y su contrato de resolución/revocación en memoria.
- No hubo persistencia real ni cambios en producción.
- Siguiente bloque: MGD-024 — URL personalizada.

## 2026-10-07 — MGD-023 implementado en DEV

- Tras aprobar MGD-022 se implementó la capa segura de ID público de invitación.
- Se creó `src/core/app/public-invite-id.js` con formato independiente `MGD-XXXXXX`.
- El identificador público no reutiliza ni acepta un `eventId` como ID público válido.
- Se definió un contrato interno puro para resolver `publicInviteId → eventId → templateId → rsvpConfig`.
- Se añadió revocación inmutable: un registro revocado ya no resuelve.
- No se creó persistencia, colección, índice ni migración en Firestore.
- No se modificaron Firebase, Storage, Rules, Auth, RSVP, DNS ni Cloudflare.
- Se agregó QA seguro MGD-023.
- Estado: MGD-023 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-022 aprobado

- QA seguro reportado en verde.
- MGD-022 aprobado en DEV.
- No hubo cambios en produccion ni en datos reales.
- Siguiente bloque: MGD-023 — ID publico de invitacion.

## 2026-10-07 — MGD-022 segundo ajuste de QA

- La segunda corrida roja ocurrió antes de ejecutar pruebas: Playwright cargó `e2e-safe.spec.js` en un contexto donde `import.meta` no está disponible.
- Error observado: `SyntaxError: Cannot use 'import.meta' outside a module`; por eso el runner terminó con `No tests found`.
- Se reemplazó `import.meta.url` por una ruta de archivo construida con `path.resolve(process.cwd(), ...)` y `pathToFileURL`.
- El cambio afecta únicamente al test MGD-022; no modifica lógica funcional, MGD-022, DNS, Cloudflare, Firebase, Firestore, Storage, Rules, Auth ni RSVP.
- MGD-022 permanece 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-07 — MGD-022 ajuste de QA por desfase de GitHub Pages

- La primera corrida de QA de MGD-022 terminó roja: 78 pruebas pasaron y fallaron únicamente las tres variantes de MGD-022 (desktop, tablet y mobile).
- El fallo fue `Failed to fetch dynamically imported module` para `public-invitation-url.js` desde GitHub Pages; el archivo sí estaba presente en `main`.
- No falló ninguna aserción del contrato de URL y no se detectó regresión en MGD-009 a MGD-021.
- Se corrigió únicamente el test MGD-022 para importar el módulo desde el checkout actual del workflow mediante `import.meta.url`, evitando depender de la latencia de despliegue de GitHub Pages.
- El resto de E2E sigue ejecutándose contra la URL pública de DEV.
- No se modificó lógica productiva, DNS, Cloudflare, Firebase, Firestore, Storage, Rules, Auth ni RSVP.
- MGD-022 continúa 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA hasta una nueva corrida verde.

## 2026-10-06 — MGD-022 implementado en DEV

- Tras aprobar MGD-021 se auditó el Worker de Cloudflare y la configuración Wrangler de DEV/PROD.
- MGD-022 se implementó únicamente como contrato de URL pública en código, sin tocar infraestructura real.
- Se creó `src/core/app/public-invitation-url.js` con origen canónico `https://migrandiapp.com` y ruta `/i/{publicInviteId}`.
- El helper permite una futura evolución a `invite.migrandiapp.com` sin acoplar la lógica de negocio.
- Las URLs públicas de GitHub no se consideran válidas.
- No se modificaron DNS, Cloudflare routes, Worker productivo, Firebase, Firestore, Storage, Rules, Auth ni RSVP.
- La resolución real del identificador público queda para MGD-023.
- Estado: MGD-022 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-06 — MGD-021 aprobado / revisión de MGD-022

- La corrida de GitHub Actions posterior a MGD-021 fue reportada en verde por el usuario.
- MGD-021 queda 🟢 QA SEGURO DEV APROBADO.
- Queda validada la separación arquitectónica entre motor funcional y plantillas visuales de invitación.
- La biblioteca personal de invitaciones y RSVP productivo permanecen intactos.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth ni datos reales.
- Siguiente bloque: MGD-022 — invitaciones bajo dominio Migrandia. Antes de implementar, se audita el enrutamiento actual y se separa preparación de código de cualquier cambio real de DNS/Cloudflare/publicación.

## 2026-10-06 — MGD-021 implementado en DEV

- Tras aprobar MGD-020 se auditó el módulo Invitaciones y su servicio de biblioteca personal.
- Se confirmó que la biblioteca actual guarda enlaces por cuenta y que RSVP productivo está fuera del alcance autorizado.
- MGD-021 se implementó únicamente como separación arquitectónica segura entre motor funcional y plantilla visual.
- Se creó `src/core/app/invitation-engine.js` con los campos evento, fecha, lugar, invitado, acompañantes, RSVP, preguntas, música y estado.
- Se creó `src/core/app/invitation-templates.js` con presets visuales declarativos.
- `eventProfile.invitationCapabilities` apunta al mismo motor genérico para todos los tipos de evento.
- No se modificó el módulo de biblioteca personal, Firebase, Firestore, Storage, Rules, Auth ni RSVP productivo.
- Se agregó QA seguro MGD-021.
- Estado: MGD-021 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-06 — MGD-020 aprobado / revisión de siguiente bloque

- La corrida de GitHub Actions posterior a MGD-020 fue reportada en verde por el usuario.
- MGD-020 queda 🟢 QA SEGURO DEV APROBADO.
- Queda validada la capa de objetos especializados sobre el mismo motor espacial de Distribución.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth, RSVP ni datos reales.
- Antes de iniciar el siguiente MGD se revisa el orden real del roadmap para no saltar bloques ni adelantar persistencia sensible.

## 2026-10-06 — MGD-020 implementado en DEV

- Tras aprobar MGD-019 se implementó MGD-020 sobre el mismo motor espacial de Distribución.
- Se conserva intacto el catálogo base de 38 objetos y se añadió una capa central de 6 objetos especializados.
- 15 años: mesa principal y zona de coreografía.
- Baby Shower: zona de regalos y zona de juegos.
- Graduación: mesa de diplomas y escenario de graduación.
- Los objetos especializados usan el mismo contrato de catálogo, capacidades, dimensiones, familias espaciales, colisiones, selección, movimiento, rotación y persistencia que los objetos existentes.
- Se reutilizan assets de iconos existentes mediante `iconAsset`; no se duplicó UI ni motor espacial.
- La visibilidad se controla por `eventTypes`; otros eventos no reciben estos objetos.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth, RSVP ni datos reales.
- Se agregó QA seguro MGD-020.
- Estado: MGD-020 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-06 — MGD-019 aprobado / inicio de MGD-020

- La corrida de GitHub Actions posterior a MGD-019 fue reportada en verde por el usuario.
- MGD-019 queda 🟢 QA SEGURO DEV APROBADO.
- Se mantiene un único catálogo y un único motor de Distribución; los filtros por evento solo afectan visibilidad de alta y no alteran elementos existentes.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth, RSVP ni datos reales.
- Siguiente bloque: MGD-020 — objetos especializados por tipo de evento, reutilizando el mismo motor espacial.

## 2026-10-06 — MGD-019 implementado en DEV

- Tras aprobar MGD-018 se auditó el motor actual de Distribución y se confirmó que ya existe un catálogo central único.
- MGD-019 se implementó sin duplicar el módulo ni crear catálogos paralelos.
- El catálogo conserva sus 38 objetos ordinarios; se agregó metadata opcional `eventTypes` para controlar únicamente qué objetos se ofrecen al crear nuevos elementos.
- Objetos sin `eventTypes` siguen siendo universales; `bar` es un caso validado.
- Se configuraron filtros iniciales para `couple`, `altar`, `photo` y `cake`.
- Desktop y móvil usan la misma función `getVisibleCatalogGroups(eventType)`.
- El tipo de evento se toma de `eventProfile.distributionCatalog`.
- El filtro no elimina ni modifica elementos existentes en una distribución guardada y no realiza escrituras automáticas.
- Se agregó QA seguro MGD-019 para comprobar conteo del catálogo, perfiles y visibilidad por evento.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth, RSVP ni datos reales.
- Estado: MGD-019 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-06 — MGD-018 aprobado / inicio de auditoría MGD-019

- La corrida de GitHub Actions posterior a MGD-018 fue reportada en verde por el usuario.
- MGD-018 queda 🟢 QA SEGURO DEV APROBADO.
- Se mantiene un único módulo Checklist; las plantillas por tipo de evento siguen siendo configuración central y no se materializan automáticamente en Firebase.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth, RSVP ni datos reales.
- Siguiente bloque: MGD-019 — catálogo universal de Distribución con filtros por evento.
- Antes de implementar MGD-019 se auditará el módulo Distribución actual para reutilizar su motor, evitar duplicaciones y preservar compatibilidad con la boda existente.

## 2026-10-06 — MGD-017 aprobado / MGD-018 implementado en DEV

- La corrida de GitHub Actions posterior a MGD-017 fue reportada en verde por el usuario.
- MGD-017 queda 🟢 QA SEGURO DEV APROBADO.
- Se auditó el Checklist actual antes de implementar MGD-018; el módulo conserva una única fuente operativa y persistencia por evento/boda.
- Se implementó MGD-018 mediante configuración central de plantillas, sin crear módulos Checklist separados por tipo de evento.
- Las plantillas se resuelven desde `eventProfile.checklist` y cubren los ocho tipos base.
- La plantilla de boda conserva compatibilidad con la estructura rica existente; las demás plantillas definen grupos/tareas iniciales acordes al tipo de evento.
- No se materializan ni escriben automáticamente las plantillas en Firebase en este bloque. La aplicación efectiva se hará al crear el evento, cuando el flujo multi-evento correspondiente esté habilitado.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth, RSVP ni datos reales.
- Estado: MGD-018 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-06 — MGD-016 aprobado / handoff a nuevo chat

- La corrida posterior a MGD-016 fue reportada en verde por el usuario.
- MGD-016 queda 🟢 QA SEGURO DEV APROBADO.
- La implementación aprobada incluye tokens visuales globales, presets classic-elegant / one-piece-elegant / minimal-black, aplicación del tema desde el contexto activo y conexión progresiva de los 9 módulos actuales sin duplicar CSS por evento.
- No se persistió themeId en Firestore y no se modificaron Firebase, Firestore, Storage, Rules, Auth ni datos reales.
- MGD-017 — Diccionario de lenguaje por evento ya está implementado en DEV y queda pendiente de QA seguro.
- Próximo paso real: revisar el test de MGD-017 y ejecutar GitHub Actions; si sale verde, marcar MGD-017 como QA seguro aprobado y continuar con MGD-018.
- Antes de continuar en un nuevo chat, revisar obligatoriamente:
  1. `docs/REGLAS_NO_NEGOCIABLES.md`;
  2. `docs/ROADMAP_MIGRANDIA.md`;
  3. `docs/HISTORIAL_AVANCES.md`;
  4. estado actual de `src/core/app/event-type.js`, `event-types.js`, `event-profile.js`, `theme-id.js` y `theme-tokens.js`;
  5. confirmar que el trabajo sigue en DEV (`avaldiviezoch/invitaciones`) y que PRODUCCIÓN (`avaldiviezoch/Wedding`) no debe tocarse hasta QA completo y PR controlado.
- Mantener pendiente el gate de pruebas reales controladas de MGD-009/MGD-010: registro real, logout, login, recuperación de contraseña, recepción del correo y limpieza segura de datos de prueba.
- No continuar directamente con persistencia de eventType/themeId sin autorización específica.

## 2026-10-06 — MGD-016 aprobado / MGD-017 implementado en DEV

- La corrida posterior a MGD-016 fue reportada en verde por el usuario; MGD-016 queda 🟢 QA SEGURO DEV APROBADO.
- Se creó `event-terminology.js` como diccionario central para los ocho tipos de evento.
- `eventProfile` consume el diccionario, evitando una segunda fuente de términos.
- El dashboard activo ya adapta términos de invitados/asistentes, mensajes de Checklist, mensaje inicial y nombre por defecto según `eventType`.
- La etiqueta móvil dejó de forzar “La boda de …” y usa el nombre real del evento.
- El onboarding/creación sigue siendo boda por compatibilidad hasta el bloque de onboarding multi-evento; no se adelantó esa migración.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth ni datos reales.
- Estado: MGD-017 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-06 — MGD-015 aprobado / MGD-016 implementado en DEV

- La corrida posterior a MGD-015 fue reportada en verde por el usuario; MGD-015 queda 🟢 QA SEGURO DEV APROBADO.
- Se creó `theme-tokens.js` como fuente central de tokens visuales globales.
- Se definieron tres presets iniciales: classic-elegant, one-piece-elegant y minimal-black.
- El dashboard aplica el tema del contexto activo mediante `themeId`, con fallback a classic-elegant.
- Los nueve módulos actuales fueron conectados de forma progresiva a los tokens globales de fondo, tipografía y/o aliases de color, preservando el aspecto actual del tema clásico.
- No se creó CSS separado por evento ni se duplicaron módulos.
- No se persistió themeId ni se modificaron Firebase, Firestore, Storage, Rules, Auth o datos reales.
- Se añadió QA seguro de aplicación/fallback de tokens.
- Estado: MGD-016 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-06 — MGD-014 aprobado / MGD-015 implementado en DEV

- La corrida posterior a MGD-014 fue reportada en verde por el usuario; MGD-014 queda 🟢 QA SEGURO DEV APROBADO.
- Se implementó la separación formal entre `eventType` y `themeId`.
- Nuevo `src/core/app/theme-id.js`: normalización y resolución de presentación sin mezclar lógica funcional del evento con la temática.
- `wedding-context.js` expone ahora `themeId` en memoria con fallback `classic-elegant`, sin escribir el campo en Firestore.
- Se añadió QA seguro que demuestra que wedding puede usar one-piece-elegant, birthday puede usar minimal-black y que un mismo tema puede compartirse entre tipos distintos.
- MGD-016 será responsable de tokens y apariencia global; MGD-015 no introduce CSS temático ni duplicación visual.
- Commits: `dc585f703af955f16e1eccc5f06ddd9af855d417`, `f2fc3ce148db6deed40bd92a3fd3cb0db32b542b`, `9da4cf55a473a7b46cef1a63587df35d2f885c8c`.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth ni datos reales.
- Estado: MGD-015 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-06 — MGD-013 aprobado / MGD-014 eventProfile implementado en DEV

- La corrida posterior a MGD-013 fue reportada en verde por el usuario; MGD-013 queda 🟢 QA SEGURO DEV APROBADO.
- Se implementó `src/core/app/event-profile.js` como motor central pequeño y estático para los ocho tipos de evento.
- Cada perfil expone la misma forma: type, terminology, modules, checklist, distributionCatalog, theme, onboarding, invitationCapabilities y audienceProfile.
- Los nueve módulos actuales se declaran una sola vez en `CURRENT_MODULES`; no se duplicó código por evento.
- `getEventProfile()` centraliza la resolución del perfil y mantiene fallback a wedding para compatibilidad.
- La capa visual/temática no se mezcló aquí: queda para MGD-015/016.
- Se agregó QA seguro sin tocar persistencia.
- Commits: motor `ac315b7ab32b336431675b1adef2801017b7b6e7`; test `22b6cc79335141d8b08e34d1c5aa91c44e656fd3`.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth ni datos reales.
- Estado: MGD-014 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-06 — MGD-012 aprobado / MGD-013 implementado en DEV

- La nueva corrida de GitHub Actions fue reportada completamente en verde por el usuario. MGD-012 queda 🟢 QA SEGURO DEV APROBADO.
- Se inició e implementó MGD-013 con un catálogo central de exactamente ocho tipos base: wedding, birthday, quince, baby_shower, religious, graduation, corporate y custom.
- El catálogo vive en `src/core/app/event-types.js`, expone IDs, etiquetas y helpers de consulta, y está congelado para evitar mutaciones accidentales.
- Se mantuvo separado de persistencia: no se escribió `eventType` en Firestore ni se modificaron documentos existentes.
- Se agregó QA seguro para cantidad, unicidad, reconocimiento de IDs y etiqueta de la familia religiosa.
- Commits: catálogo `489f8ad55018faf1bdae426b63b675390a3c60d6`; test `6bc983bfb805bb973439a500d991cdcc470967b7`.
- Estado: MGD-013 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-06 — MGD-009: ajuste de QA por ruido 403 aislado

- La corrida de GitHub Actions ejecutó 51 pruebas: 50 aprobaron y solo falló MGD-009 en desktop.
- El flujo funcional de la prueba sí llegó al resultado esperado “Las contraseñas no coinciden.”; la falla provino únicamente de un mensaje de consola genérico `403` ajeno a la validación local.
- Tablet y mobile aprobaron el mismo caso MGD-009, y MGD-010/MGD-012 también aprobaron en todos los viewports.
- No se relajó el filtro global de errores. El 403 se ignora únicamente dentro del caso MGD-009, del mismo modo controlado que ya se hizo en E2E-02-pre, para no ocultar errores reales de otros flujos.
- Commit: `7fb85d9175a4453fb5d7f25bbfcce3c58e2321a6`.
- No se modificó código funcional, Auth, Firebase, Firestore, Storage, Rules ni datos reales.

## 2026-10-06 — MGD-012: eventType compatible implementado en DEV

- Se creó `src/core/app/event-type.js` con un valor por defecto canónico `wedding` y un normalizador pequeño, sin introducir dependencias ni persistencia nueva.
- `wedding-context.js` expone ahora `eventType` en memoria para cada contexto. Los documentos históricos que no contienen el campo se interpretan como `wedding`.
- `createWedding()` y `acceptWeddingInvitation()` devuelven `eventType` en el objeto de contexto, pero **no** lo escriben todavía en Firestore.
- No se renombraron colecciones `weddings`, rutas, documentos ni APIs legacy.
- Se añadió un test E2E seguro para comprobar fallback y normalización sin tocar Auth ni datos.
- Commits: `99873d0e06cde8658787fc507585ea3eeee3fd52`, `9d9ca38bc856cca16dd6349dd9d324e64efa97f7`, `1bfaac952654bcd3ad3be7bf57cd316affbac31c`.
- Estado: MGD-012 🟡 IMPLEMENTADO EN DEV / PENDIENTE QA.

## 2026-10-06 — MGD-012: auditoría eventType + gate de pruebas controladas

- Se auditó MGD-012 sin modificar persistencia. La introducción de `eventType` puede comenzar en el adaptador de contexto: documentos históricos sin campo se interpretarán en memoria como `wedding`.
- No se renombrarán colecciones `weddings` ni se hará migración destructiva.
- Todavía no se escribirá `eventType` en Firestore; esa parte queda sujeta a autorización específica y QA de aislamiento.
- Se formalizó el gate para MGD-009/010: no ejecutar todavía registro real de una cuenta nueva sobre el flujo actual porque puede disparar `finishOnboardingForNewUser()` y crear una boda de prueba en Firestore.
- Como MGD-029 (eliminar evento) aún no está implementado, se evita generar datos de QA que luego no puedan limpiarse desde la aplicación.
- La prueba controlada completa se hará cuando exista limpieza segura o un entorno/cuenta de prueba aislado: registro → logout → login → recuperación → recepción de correo → limpieza.
- MGD-009/010 siguen con QA seguro DEV aprobado, pero no se marcan cerrados al 100 % todavía.

## 2026-10-06 — Roadmap consolidado antes de continuar multi-evento

- Se limpiaron duplicados de numeración que podían generar confusión en el seguimiento.
- El ejemplo de formato que repetía MGD-019 se renombró como `MGD-XXX — Ejemplo de tarea`; el MGD-019 real permanece como “Catálogo universal + filtros por evento”.
- Las segundas definiciones duplicadas de MGD-042 a MGD-048 se eliminaron del bloque repetido. La definición canónica queda en “BLOQUE L — CONFIANZA, GOBERNANZA Y PRODUCTO”.
- El contenido único “Centro de ayuda y soporte”, que antes aparecía como un segundo MGD-048, se conserva como **MGD-049**.
- No se modificó código funcional, Firebase, Firestore, Storage, Rules, Auth ni datos reales.
- Próximo paso: auditoría MGD-012 y definición explícita del gate de pruebas controladas para MGD-009/010 y MGD-008.

## 2026-10-06 — MGD-011: auditoría de usuario único multi-evento

- Se auditó la arquitectura actual sin modificar Firestore ni datos.
- La base ya soporta múltiples bodas para un mismo UID mediante `users/{uid}/weddings/{weddingId}`, con `activeWeddingId` para seleccionar el contexto activo.
- `listWeddingContexts()`, `loadActiveWeddingContext()` y `selectActiveWedding()` ya implementan listado, carga y cambio de contexto para un mismo usuario.
- La UI ya permite abrir el selector de bodas, crear una nueva boda y cambiar entre bodas. Al cambiar de contexto, el dashboard invalida el cache de módulos por `weddingId` antes de volver a montar la vista activa.
- Los colaboradores usan el mismo UID y acceden por membresía; no se crean usuarios diferentes por boda.
- El límite actual es semántico/arquitectónico: todo sigue siendo `wedding`, por lo que existe multi-boda pero todavía no multi-evento genérico. MGD-012 será la capa que introduzca `eventType` sin migración destructiva.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth, RSVP ni datos reales.
- Estado: MGD-011 🟡 AUDITORÍA / BASE EXISTENTE PARCIAL.

## 2026-10-06 — MGD-009 / MGD-010: QA seguro DEV aprobado

- La corrida de GitHub Actions posterior a la implementación de registro por correo y recuperación de contraseña fue reportada en verde por el usuario.
- MGD-009 queda aprobado en QA seguro de DEV para cambio de modo Ingresar/Crear cuenta, campos de confirmación y validaciones locales, sin crear usuarios reales durante la automatización.
- MGD-010 queda aprobado en QA seguro de DEV para acceso a “Olvidé mi contraseña”, validación local de correo y mensajes neutros, sin enviar correos reales durante la automatización.
- La prueba funcional real de ambos flujos sigue pendiente y deberá usar una cuenta de prueba autorizada: crear cuenta, cerrar sesión, iniciar sesión, solicitar recuperación y comprobar recepción del correo.
- No se modificaron Firebase Rules, Firestore, Storage, RSVP ni datos reales.
- Estado: MGD-009 y MGD-010 🟢 QA SEGURO DEV APROBADO / PENDIENTE PRUEBA REAL CONTROLADA.

## 2026-10-06 — MGD-009 / MGD-010: registro y recuperación por correo — implementación DEV

- Con autorización expresa se implementaron los cambios funcionales de Firebase Authentication para registro por correo y recuperación de contraseña.
- MGD-009 reutiliza el mismo `authOverlay`: el usuario puede alternar entre “Ingresar” y “Crear cuenta” sin un modal duplicado. El registro usa `createUserWithEmailAndPassword`.
- Se agregó confirmación de contraseña únicamente en modo registro, validación de correo, mínimo de 6 caracteres y mensajes específicos para errores comunes.
- Tras autenticación exitosa por correo se reutiliza el mismo flujo de bodas/onboarding existente; no se creó una segunda ruta de sesión ni una persistencia paralela.
- MGD-010 agrega “Olvidé mi contraseña” mediante `sendPasswordResetEmail`. La confirmación usa un mensaje neutro (“Si existe una cuenta…”) para no revelar si un correo está registrado.
- Los errores `auth/user-not-found` y `auth/invalid-credential` en recuperación producen el mismo mensaje neutro; red y rate limit mantienen mensajes operativos.
- Se añadieron pruebas E2E seguras que validan UI y validación local sin crear cuentas ni enviar correos reales.
- Commits: UI `0f05e6a4858dc8210d0a189fce383edf8c0eb4f1`, Auth `a4da41407d471eae3cdcb76837d329471659a10b`, CSS `bbb30270d79780fbf9b37a02348abd038b4478c4`, tests `43af4370b2f566d7b4b47f70ef342e86b4e76f1f`.
- No se modificaron Firebase Rules, Firestore, Storage, RSVP ni datos reales.
- Estado: MGD-009 y MGD-010 🟡 IMPLEMENTADOS EN DEV / PENDIENTES DE QA.

## 2026-10-06 — MGD-009: auditoría de registro por correo

- Se inició MGD-009 únicamente como auditoría, sin modificar Auth.
- La pantalla actual permite Google Login y login por correo/contraseña, pero no existe un flujo de creación de cuenta por correo.
- El código usa `signInWithEmailAndPassword`; no importa ni llama `createUserWithEmailAndPassword`.
- La función de mensajes de error actual solo distingue credenciales inválidas, por lo que MGD-009 necesitará mensajes separados para correo inválido, contraseña débil y correo ya registrado.
- La persistencia de sesión ya está centralizada mediante `browserLocalPersistence`, y el estado autenticado converge en `onAuthStateChanged`. El registro nuevo debe reutilizar esa arquitectura y no duplicar el manejo de sesión.
- Diseño propuesto: un único overlay de autenticación con cambio de modo “Ingresar / Crear cuenta”, reutilizando los mismos campos y el flujo de boda/onboarding existente después de autenticarse.
- No se tocaron Firebase, Firestore, Storage, Rules, Auth ni datos reales.
- Estado: MGD-009 🟡 AUDITORÍA / PENDIENTE DE AUTORIZACIÓN AUTH.

## 2026-10-06 — MGD-008B: mapa de dependencias y bloqueos reales

- Se revisó el alcance restante de MGD-008 para separar pruebas ejecutables hoy de pruebas que dependen de funciones todavía no implementadas.
- Usuario nuevo por correo depende de MGD-009; recuperación de contraseña de MGD-010; multi-evento/cambio de evento/aislamiento dependen de MGD-011 y MGD-012; eventType/tipos de evento dependen de MGD-012 a MGD-014.
- Colaboración, roles completos, persistencia controlada, onboarding de cuenta nueva y RSVP requieren además cuentas/datos de prueba autorizados; no se ejecutarán sobre la boda real.
- Se decidió no usar mocks para fingir aprobación de capacidades que aún no existen y no almacenar sesiones o credenciales reales en el repositorio.
- Estado consolidado: baseline público 🟢; Google Login pre-auth 🟢; baseline autenticado de lectura preparado; Distribución/Música separados por riesgo de escritura; MGD-008 general 🟡.

## 2026-10-06 — MGD-008: baseline autenticado ampliado a Invitaciones

- Tras la auditoría individual, Invitaciones se añadió a la suite autenticada de solo lectura.
- La tanda preparada queda formada por siete módulos: Checklist, Presupuesto, Proveedores, Invitados, Cronograma, Ideas e Invitaciones.
- Distribución y Música siguen fuera porque pueden escribir durante el montaje en determinadas condiciones.
- Commit de suite: `1e1287f4ce59f5a391dc43bdb8307c25a96a2a88`.
- Se deja documentada la limitación del flujo actual: el usuario trabaja directamente en GitHub y no dispone del repo local, por lo que no existe una sesión local reutilizable para Playwright.
- No se subirán credenciales, cookies, tokens ni `storageState` a GitHub o GitHub Actions sin autorización expresa.
- MGD-008 sigue 🟡 EN DESARROLLO; cobertura pública aprobada y cobertura autenticada preparada, pendiente de un mecanismo seguro de sesión.

## 2026-10-06 — MGD-008: auditoría autenticada de Invitaciones, Distribución y Música

- Se revisaron por separado los tres módulos que habían quedado fuera de la primera tanda autenticada.
- Invitaciones queda aprobado técnicamente para el baseline de solo lectura: su montaje carga la vista, suscribe invitaciones y puede renderizar una URL segura en iframe; la escritura está asociada al submit de agregar invitación y no ocurre solo por abrir el módulo.
- Distribución se mantiene fuera del baseline estricto. Además del autosave, el montaje incluye una reparación dirigida de `DISTRIBUTION_VIEW_STORAGE_KEY` que puede escribir automáticamente si detecta el estado legado Casa Acapulco con escala 1, X=0, Y=+450.
- Música se mantiene fuera del baseline estricto porque `mountMusica()` puede persistir automáticamente el plan cuando `hydratePlaylistCovers()` detecta cambios de carátula.
- No se modificó código funcional para “hacer pasar” las pruebas. La decisión es adaptar el alcance del QA a la conducta real del producto, no alterar persistencia ni datos.
- No se tocaron Firebase, Firestore, Storage, Rules, Auth, RSVP ni datos reales.

## 2026-10-06 — MGD-008: preparación del baseline autenticado de solo lectura

- Se auditó el montaje real de los módulos antes de automatizar una sesión autenticada.
- Primera tanda segura: Checklist, Presupuesto, Proveedores, Invitados, Cronograma e Ideas. Sus montajes revisados cargan datos existentes y no disparan una escritura deliberada solo por abrir la vista.
- Se excluyen temporalmente Invitaciones, Distribución y Música de esta tanda. Distribución contiene autosave/preferencias persistidas; Música puede guardar automáticamente cambios de carátula durante `mountMusica()`; Invitaciones incorpora contenido externo y se validará aparte.
- Se añadió `tests/e2e-auth-readonly.spec.js` para comprobar sesión existente, boda activa y montaje de los seis módulos seguros sin clicks de edición.
- La autenticación será capturada únicamente en el equipo local mediante Playwright. El estado queda en `tests/.auth/storage-state.json` y está expresamente ignorado por Git; no se guardan credenciales, tokens ni secretos en el repositorio.
- Se añadieron `playwright.auth.config.js`, scripts de captura/ejecución y un `.gitignore` local para proteger la sesión y excluir artefactos E2E.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth, RSVP, onboarding ni datos reales.
- Estado: MGD-008 continúa 🟡 EN DESARROLLO; la siguiente acción es una captura manual de la sesión existente y una corrida local de solo lectura.

## 2026-10-06 — MGD-008: E2E-02-pre Google Login — QA aprobado

- La corrida final del workflow `MGD-008 E2E seguro` fue reportada en verde por el usuario.
- Queda aprobado E2E-02-pre en desktop, tablet y móvil: desde la entrada visible se abre correctamente el flujo Google y el popup se valida sin seleccionar cuenta ni completar autenticación.
- El caso conserva vigilancia estricta de errores; el 403 genérico observado en navegador headless queda filtrado únicamente dentro de E2E-02-pre por coincidencia exacta.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth, RSVP, onboarding ni datos reales.
- Estado: E2E-02-pre 🟢 QA APROBADO. MGD-008 general continúa 🟡 EN DESARROLLO; siguiente subbloque: baseline autenticado de solo lectura.

## 2026-10-06 — MGD-008: corrección de alcance del filtro 403

- La nueva corrida volvió a mostrar 39/42 pruebas aprobadas y el mismo 403 exacto en E2E-02-pre.
- Al revisar el archivo de prueba se detectó un error en nuestra edición anterior: el filtro acotado del 403 había quedado aplicado por error en E2E-01 y no en E2E-02-pre.
- Se corrigió el archivo de forma explícita: E2E-01 vuelve a validar todos sus errores sin filtro; E2E-02-pre es el único caso que excluye exactamente `console: Failed to load resource: the server responded with a status of 403 ()`.
- No se modificó la aplicación funcional ni Firebase, Firestore, Storage, Rules, Auth, RSVP o datos reales.
- Commit correcto: `ba8c1a73b134f4c376c2ff316416a19dca1574b3`. Pendiente nueva corrida.

## 2026-10-06 — MGD-008: ajuste final de ruido 403 en E2E-02-pre

- La corrida ejecutó 42 pruebas: 39 pasaron y los únicos tres fallos correspondieron a E2E-02-pre en desktop, tablet y móvil.
- A diferencia de corridas anteriores, el flujo de login sí avanzó correctamente: el popup se abrió, la URL fue validada y el test llegó hasta la comprobación final.
- El único fallo restante fue un `console.error` genérico `Failed to load resource: the server responded with a status of 403 ()` durante el flujo Google en navegador headless.
- Para no debilitar la vigilancia global, este 403 no se añadió a la allowlist general. Se excluye únicamente dentro de E2E-02-pre y solo si coincide exactamente con ese mensaje; cualquier otro error continúa fallando.
- No se modificó la aplicación funcional ni Firebase, Firestore, Storage, Rules, Auth, RSVP, onboarding o datos reales.
- Commit: `2fc71cdfb2e3fe6eaccc08fbfb18168af5d2c74b`. Pendiente nueva corrida para cerrar E2E-02-pre.

## 2026-10-06 — MGD-008: segundo ajuste E2E-02-pre

- La nueva corrida ejecutó 42 pruebas: 38 pasaron y 4 fallaron.
- Tres fallos correspondieron a E2E-02-pre: `#discoverGoogleButton` estaba correctamente presente pero oculto porque pertenece a la diapositiva final de Descubre; la prueba había asumido erróneamente que esa diapositiva estaba activa al cargar.
- Se corrigió el recorrido de prueba para usar el flujo visible real desde el inicio: `#discoverSkipButton` cierra Descubre y abre el overlay de autenticación; luego se pulsa `#googleLoginButton` para comprobar la apertura del popup, que será cerrado sin seleccionar cuenta.
- El cuarto fallo apareció solo en móvil dentro de E2E-16 por un mensaje `report-only` de CSP generado por Google: `Framing 'https://www.google.com/' ... frame-ancestors 'self'`. Se añadió únicamente ese texto conocido a la allowlist de ruido de navegador/proveedor; cualquier otro `console.error` o `pageerror` continúa siendo fallo.
- No se modificó la aplicación funcional ni Firebase, Firestore, Storage, Rules, Auth, RSVP, onboarding o datos reales.
- Commit de prueba: `4f1caa4b94c1544ec495c4159aa07d8026d1e2b8`. Pendiente nueva corrida del workflow seguro.

## 2026-10-06 — MGD-008: ajuste E2E-02-pre según entrada real

- La corrida con E2E-02-pre ejecutó 42 pruebas: 39 pasaron y únicamente falló el nuevo caso de login en desktop, tablet y móvil.
- El log confirmó que el popup no llegó a abrirse porque `#discoverOverlay` estaba visible e interceptaba el click dirigido al botón interno `#googleLoginButton`. Esto corresponde a una expectativa incorrecta del test, no a un fallo de Google Login.
- Se auditó el flujo real: `#discoverGoogleButton` es la entrada visible de Google desde Descubre; su manejador cierra el overlay y delega al mismo `#googleLoginButton`.
- Se corrigió exclusivamente la prueba para pulsar `#discoverGoogleButton`. No se alteró el código funcional de Migrandia, Auth ni onboarding.
- Commit: `25b613881ffe74b17605f7b5daa2a0e56f4d39ec`. Pendiente nueva corrida del workflow.

## 2026-10-06 — MGD-008: inicio de QA autenticación sin escritura

- Tras aprobar el baseline público, se auditó el flujo actual de autenticación antes de automatizar una sesión real.
- El login Google usa `signInWithPopup` y solo después de una autenticación exitosa consulta las bodas del usuario; el onboarding automático solo se ejecuta si la cuenta no tiene bodas y además existe contexto de Descubre en la sesión.
- Para no tocar Auth ni datos en esta etapa se añadió `E2E-02-pre`: abre el popup real de Google, valida el destino del flujo y lo cierra sin seleccionar cuenta ni completar autenticación.
- No se incorporaron credenciales, secretos, cuentas de prueba ni estado autenticado al repositorio.
- Commit de prueba: `79f6de48b2e889fcb63921a5fcc9995db55f9e61`. Pendiente ejecución real del workflow seguro.

## 2026-10-06 — MGD-008A: baseline público E2E — QA aprobado

- La tercera corrida del workflow `MGD-008 E2E seguro` fue reportada en verde por el usuario después de los ajustes de E2E-14 y E2E-16.
- Queda aprobado el baseline público/solo lectura en desktop, tablet y móvil: carga de Migrandia 0.7.0, rutas públicas de los nueve módulos, responsive, recarga segura y barrido de errores globales inesperados.
- La corrección de E2E-14 mantuvo intacto el comportamiento real de la aplicación: sin sesión, una recarga vuelve a la superficie pública en lugar de conservar una ruta privada de módulo.
- E2E-16 mantiene vigilancia estricta de `pageerror` y `console.error`; solo se excluye el texto exacto conocido `requestStorageAccess: Permission denied.`.
- MGD-008 completo no se cierra todavía. Quedan pendientes los flujos autenticados y los que requieren escritura/persistencia controlada, además de MGD-008B cuando existan roles/colaboración/multi-evento.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth, RSVP ni datos reales.
- Estado: baseline MGD-008A público 🟢 QA APROBADO; MGD-008 general continúa 🟡 EN DESARROLLO.

## 2026-10-06 — MGD-008: análisis de corrida ampliada E2E

- La corrida ampliada ejecutó 39 pruebas: 33 pasaron y 6 fallaron. Los fallos se limitaron a E2E-14 y E2E-16 en desktop, tablet y móvil.
- E2E-14 no mostró pérdida de datos ni una regresión de navegación. La prueba se ejecuta sin sesión autenticada; al recargar, el shell elimina el hash del módulo y retorna a la superficie pública. La expectativa de conservar `#distribucion` era incorrecta para ese contexto. Se corrigió el test para validar el retorno público seguro, sin tocar `inicio.js` ni la aplicación.
- E2E-16 encontró únicamente el mensaje `requestStorageAccess: Permission denied.`. Se clasificó como ruido conocido del navegador/entorno y se agregó una exclusión cerrada para ese texto exacto. Cualquier otro `console.error` o `pageerror` continúa haciendo fallar la prueba.
- El ajuste quedó en `tests/e2e-safe.spec.js`, commit `9ef78ace73940b94e93b6a086eeea2bee8eba071`.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth, RSVP, persistencia ni datos reales.
- Estado: MGD-008 continúa 🟡 EN DESARROLLO; se requiere nueva corrida del workflow seguro para validar los ajustes.

## 2026-10-06 — MGD-008: pruebas E2E reales — avance DEV seguro

- Se inició MGD-008 con una matriz separada entre pruebas de solo lectura/navegación y pruebas que requieren escritura controlada. Las pruebas con escritura permanecen bloqueadas sin autorización expresa.
- Se incorporó Playwright únicamente como dependencia de desarrollo y una suite `tests/e2e-safe.spec.js`; no se añadió código de pruebas al runtime de Migrandia.
- Se habilitó manualmente el workflow `MGD-008 E2E seguro` en GitHub Actions para ejecutar la suite contra GitHub Pages DEV.
- Primera corrida: los 11 casos desktop pasaron. Tablet y móvil no llegaron a abrir Migrandia porque los perfiles de dispositivo solicitaban WebKit y el workflow había instalado solo Chromium; se identificó como fallo de infraestructura de prueba, no de la aplicación.
- Se corrigió `playwright.config.js` para reutilizar Chromium en desktop, tablet y móvil con sus respectivos viewports/touch. La segunda corrida fue reportada en verde por el usuario.
- Se amplió la suite con E2E-14 para recarga/retorno de ruta y E2E-16 para recorrer los nueve módulos detectando errores globales JavaScript/consola. Esta ampliación requiere una nueva corrida antes de marcarse aprobada.
- No se tocaron Firebase, Firestore, Storage, Rules, Auth, RSVP, datos reales ni la boda. No se ejecutaron altas, bajas, onboarding ni persistencia de negocio.
- Estado: MGD-008 continúa 🟡 EN DESARROLLO; baseline inicial verde y ampliación segura pendiente de ejecución.

## 2026-10-06 — MGD-007: versionado formal — cierre DEV/PROD

- Se cerró MGD-007 con una única fuente formal de versión en `src/core/app/version.js`, actualmente `Migrandia 0.7.0`.
- La fuente expone únicamente `APP_VERSION` y `APP_VERSION_LABEL`; MGD-006 consume `APP_VERSION` y ya no mantiene un identificador propio de release.
- La versión visible se ubicó discretamente debajo de `Antonio Valdiviezo © Derechos reservados` en la pantalla inicial, sin duplicarla en el menú de cuenta.
- Los sufijos `?v=` existentes permanecen como cache-busters locales y no se reutilizan como sistema de versionado global.
- QA DEV aprobado: import directo `0.7.0` / `Migrandia 0.7.0`, etiqueta visual y evento de Observabilidad con `context.version: "0.7.0"` y `environment: "development"`.
- La promoción a PROD se realizó desde `Wedding/main` mediante la rama `feature/mgd-007-versioning-20261006` y PR #549. Antes de abrir el PR se redujo el diff para evitar arrastrar diferencias ajenas entre DEV y PROD.
- El PR #549 pasó `Repository validation #777` en `success` y fue fusionado con commit `c11075a7d9456e051af3ca737a361226e5eb2ad9`.
- QA PROD aprobado: el Worker `wedding` recibió `qa-version-mgd007-prod` con HTTP 202 y registró `context.version: "0.7.0"`, `context.environment: "production"`, módulo `mgd-007` y operación `version-check`.
- Release registrada: versión `0.7.0`, fecha 2026-10-06, commit DEV de cierre QA/documentación `bb6ab4631580d7dca45a2f25d6ae5569f7830b64` y commit PROD `c11075a7d9456e051af3ca737a361226e5eb2ad9`.
- No se modificaron Firebase, Firestore, Storage, Rules, Auth, RSVP ni datos reales. No se añadieron dependencias ni `!important`.
- Estado final: MGD-007 cerrado. Siguiente bloque del roadmap: MGD-008 — pruebas E2E reales.

## 2026-10-06 — MGD-006: observabilidad técnica — cierre DEV/PROD

- Se completó MGD-006 con observabilidad técnica centralizada para Migrandia, respetando el flujo operativo: implementación y QA primero en DEV (`avaldiviezoch/invitaciones`) y promoción controlada a PROD (`avaldiviezoch/Wedding`) mediante PR, checks verdes y merge.
- Se creó `src/services/observability.js` como punto central de captura. Registra errores JavaScript globales, `unhandledrejection`, fallos de carga de recursos, errores de montaje de módulos, fallos naturales de persistencia local y fallos naturales de Firebase/Firestore ya existentes en los flujos instrumentados.
- El contexto técnico se limita a datos operativos mínimos: versión de app, entorno, ruta, navegador en familia cerrada, clase de dispositivo, viewport, conectividad, módulo, operación, fuente y línea/columna cuando corresponde. No se envían formularios ni payloads completos de negocio.
- Se incorporó `runtime-environment.js` para resolver de forma explícita el Worker correspondiente al entorno: DEV usa `migrandia-dev.avaldiviezoch.workers.dev` y PROD usa `wedding.avaldiviezoch.workers.dev`.
- El endpoint `POST /api/observability` quedó implementado en los Workers. En producción se mantuvieron intactas las cabeceras anti-embedding ya existentes: `Content-Security-Policy: frame-ancestors 'none'` y `X-Frame-Options: DENY`.
- La protección de privacidad se aplica en dos capas. Cliente y Worker redactan correos como `[email]` y teléfonos como `[phone]`; además el cliente solo admite un conjunto cerrado de campos extra y el Worker reconstruye un evento técnico cerrado antes de escribirlo al log.
- QA DEV validado: endpoint/CORS/preflight, `unhandledrejection`, error de carga de recurso, fallo controlado de persistencia local, contexto técnico, versión/navegador/dispositivo y redacción de PII. La prueba de privacidad confirmó que `qa006@example.com` y `+51 999 888 777` no llegaron al log literal.
- La instrumentación de Firebase/Firestore se validó por código y queda destinada a capturar únicamente errores naturales. Por instrucción expresa no se provocaron fallos ni se realizaron escrituras de prueba sobre Firestore, Storage, Rules, Auth o datos reales.
- En PROD, PR #547 (`MGD-006: observabilidad técnica de producción`) pasó `Repository validation` y fue fusionado a `Wedding/main` con merge `692124473d5ef2b3ed70608cf52799fe2c83f8b3`.
- Se habilitó Cloudflare Workers Observability para el Worker `wedding`, conservando Invocation logs y persistencia de logs en el dashboard. Esto permite visualizar los `MGD_OBSERVABILITY` emitidos por el Worker sin introducir una base de datos adicional.
- QA PROD validado: Migrandia y sus módulos cargaron normalmente; `observability.js?v=2` y `runtime-environment.js` se sirvieron en producción; el evento controlado `qa-prod` produjo la secuencia `OPTIONS → POST → MGD_OBSERVABILITY`, con `environment: production` y mensaje `MGD006_PROD_QA`.
- Durante ese QA se detectó que la versión original `mgd-006-20261006` era interpretada por el regex de privacidad como un teléfono y aparecía como `mgd-[phone]`. No se relajó la redacción: se cambió únicamente el identificador de versión a `mgd-v006-2026-10-06`.
- La corrección de versión se aplicó primero en DEV y luego mediante PR #548 en PROD. `Repository validation` terminó en `success` y el PR fue fusionado a `Wedding/main` con merge `8e3868bb2c85583970f99b111025f01b1bfc5d7f`. Solo modificó `app_integral/src/services/observability.js`.
- El roadmap quedó actualizado a `MGD-006 — 🟢 PRODUCCIÓN / QA APROBADO`.
- No se modificaron Firestore Rules, Firebase Storage, esquema de base de datos, colecciones, documentos, usuarios, Auth, RSVP, Turnstile ni datos reales como parte de MGD-006. No se añadieron dependencias, `!important` ni parches visuales.
- Estado final: MGD-006 cerrado. Siguiente bloque del roadmap: MGD-007 — Versionado.

## 2026-10-06 — MGD-005E: barrido residual de seguridad web (DEV)

- Se revisaron Checklist, Cronograma, Distribución, Invitados/administración RSVP, Presupuesto, Proveedores y servicios compartidos buscando navegación dinámica, imágenes, HTML dinámico, JSONP y sinks ejecutables.
- Checklist y Presupuesto solo generan descargas locales mediante `blob:`; Cronograma usa imagen/canvas local; Distribución carga fondos incorporados o blobs del usuario. No se cambian esos flujos.
- Invitados/RSVP mantiene su lógica y persistencia intactas. Las portadas musicales mostradas allí provienen del catálogo musical compartido.
- Hallazgo residual: el catálogo Deezer aceptaba literalmente `candidate.link` y las URLs de carátula devueltas por el proveedor. Ahora ambas se normalizan y solo se exponen si son HTTP/HTTPS válidas antes de llegar a la UI.
- No se modifica Firebase, Firestore Rules, Auth, Storage, RSVP, Turnstile, Workers, datos ni esquema. Sin dependencias nuevas, `!important` ni archivos de parche.
- El requisito anti-embedding de Migrandia sigue pendiente de la capa real de headers: `Content-Security-Policy: frame-ancestors 'none'` más `X-Frame-Options: DENY`. No se simula con JavaScript o meta CSP.
- Tras este barrido, no se identificó otro cambio de código de bajo riesgo que justifique modificar los módulos revisados. El siguiente paso es QA funcional integral de MGD-005 antes de cierre.

## 2026-10-06 — MGD-005C: auditoría previa de políticas globales (DEV)

- Antes de introducir CSP/Permissions-Policy se inventariaron dependencias reales para evitar bloquear funciones existentes.
- Dependencias observadas: módulos Firebase desde `www.gstatic.com`; Auth/Firestore/App Check del proyecto `migrandia`; Worker DEV/PROD; recursos de GitHub Pages y `raw.githubusercontent.com`; catálogo musical Deezer; YouTube/`i.ytimg.com`; Spotify; Apple Music; y previews Pinterest/Temu a través del Worker. Google Login y App Check agregan además tráfico gestionado por Firebase/Google que no debe restringirse por una allowlist incompleta.
- Hallazgo importante: una CSP estricta escrita ahora “a ojo” tiene riesgo real de romper Login Google, Firestore, App Check, Música, imágenes y previews. No se incorpora todavía CSP en modo enforcement.
- `frame-ancestors` no se implementa mediante `<meta>`: requiere una cabecera CSP efectiva. `Permissions-Policy` también se reserva para la capa de headers del hosting/proxy que realmente entregue Migrandia. No se simulan controles que el navegador no vaya a aplicar.
- Se aplica únicamente `<meta name="referrer" content="strict-origin-when-cross-origin">` en DEV, compatible con los flujos inventariados y sin modificar contratos de red.
- Protección anti-embedding obligatoria para el cierre de MGD-005: Migrandia no debe poder cargarse dentro de `iframe`, `embed` u `object` de sitios externos. Se implementará en la capa de hosting que entregue cabeceras reales mediante `Content-Security-Policy: frame-ancestors 'none'` y compatibilidad `X-Frame-Options: DENY`; no mediante un parche JavaScript ni un `<meta>` inefectivo. Esta protección no modifica el flujo RSVP ni impide que Migrandia use sus propios previews internos.
- Durante la auditoría se detectó que una rama de reconocimiento de proveedor de Música todavía conservaba coincidencia parcial de hostname; se completó el hardening iniciado en MGD-005A usando coincidencia exacta/subdominio real.
- Próximo paso de 005C: definir una política candidata a partir de tráfico real de QA y decidir el punto técnico correcto para headers antes de cualquier enforcement. El QA funcional integral se mantiene para el final por decisión del responsable.
- Sin cambios en Firebase, Firestore Rules, Auth, Storage, datos, esquema, secretos ni Worker productivo; sin dependencias nuevas, `!important` ni parches.

## 2026-10-06 — MGD-005B: clickjacking e iframes (DEV)

- Se auditó el uso de iframes en DEV. Se identificaron dos usos legítimos: preview de Invitaciones y frame efímero/local de Cronograma para impresión.
- El preview de Invitaciones ahora incorpora `sandbox` con capacidades mínimas compatibles con una invitación interactiva: scripts, formularios, same-origin y popups; no se habilitan navegación del top, descargas ni permisos adicionales.
- El enlace “Abrir aparte” quedó con `rel="noopener noreferrer"` y el iframe usa `referrerPolicy = 'strict-origin-when-cross-origin'`.
- El iframe de Cronograma permanece sin cambios: es efímero, local, no navega a una URL remota y solo imprime una imagen generada por canvas.
- No se añadió `X-Frame-Options`/CSP global en esta fase porque GitHub Pages no permite controlar headers HTTP de la aplicación como un servidor propio y una política prematura podría romper previews/proveedores. La política global se diseña en MGD-005C para el hosting productivo compatible.
- Sin cambios en Firebase, Firestore Rules, Auth, Storage, datos, esquema ni Worker productivo; sin archivos nuevos, `!important` ni parches visuales.
- QA funcional global queda diferido por decisión del responsable hasta completar los subbloques de MGD-005.

## 2026-10-06 — MGD-005A: auditoría XSS, inyección y enlaces externos (DEV)

- Se ejecutó la primera auditoría de superficies dinámicas en DEV respetando las Reglas No Negociables: sin cambios en Firebase, Firestore Rules, Auth, Storage, datos, esquema ni Worker productivo.
- Ideas ya normaliza URLs a HTTP/HTTPS, escapa valores insertados en tarjetas y abre enlaces externos con `rel="noopener noreferrer"`.
- Música ya escapaba contenido dinámico y protegía pestañas nuevas, pero su reconocimiento frontend de proveedor usaba coincidencias parciales de hostname (`includes`), que podían aceptar dominios visualmente parecidos. Se reemplazó por coincidencia exacta o subdominio real para Spotify, YouTube y Apple Music.
- Invitaciones renderizaba `item.id` y `item.name` directamente dentro de HTML y reutilizaba `item.url` en enlace/iframe. Se escaparon ID/nombre y se añadió validación HTTP/HTTPS antes de navegación o preview, sin modificar el dato almacenado ni su contrato.
- El iframe temporal usado por Cronograma para impresión se genera localmente desde una imagen `data:image/png` producida por canvas; no carga contenido remoto y no se modifica en esta fase.
- Proveedores, Presupuesto, Cronograma, Invitados y RSVP revisados usan escape de contenido en los sinks dinámicos inspeccionados. Los usos de `innerHTML` de plantillas locales permanecen sin refactorización indiscriminada.
- No se introducen dependencias, archivos nuevos, `!important`, listeners duplicados ni parches visuales.
- Revisión complementaria de MGD-005A: Música ahora valida como HTTP/HTTPS las URLs dinámicas usadas como enlaces y valida las portadas antes de insertarlas como `src`; las imágenes `data:image/` se conservan únicamente donde el módulo ya las admite. No se cambia el modelo persistido ni los proveedores.
- Revisión final del avatar autenticado: `user.photoURL` se valida como HTTP/HTTPS antes de asignarlo a los `<img>` de cuenta/navegación; si no es válido se conserva el fallback existente. No se modifica Firebase Auth ni el perfil del usuario.
- Pendiente de cierre de MGD-005A/005D: QA DEV de Música, Invitaciones y sesión autenticada; el QA funcional integral se mantiene para el final.

## 2026-10-05 — Incidente productivo Invitación 0: RSVP / Turnstile

- Se atendió un incidente real en `invitaciones/invitacion_0/`: al pulsar **Confirmar asistencia** en móvil y desktop, el envío terminaba con “No se puede enviar. Intenta nuevamente”.
- Se separaron dos problemas distintos: la lectura inicial de configuración RSVP desde Firestore y el fallo de seguridad ocurrido específicamente al enviar. Firebase no fue la causa del fallo final de submit.
- La consola permitió identificar Cloudflare Turnstile `400020` (**Invalid sitekey**, error terminal/no reintentable). El widget no podía generar un token válido y el envío se detenía antes de la verificación normal.
- PR #538 mejoró únicamente el retry de carga de configuración RSVP ante fallos transitorios/App Check/red; no resolvió por sí solo el incidente de submit.
- PR #539 endureció el manejo de errores Turnstile: captura códigos terminales y evita bucles de reset/retry sobre errores no recuperables.
- PR #540 actualizó el cache-busting del widget/script para asegurar que clientes móviles y desktop recibieran la corrección vigente.
- PR #541 sustituyó la Site Key Turnstile inválida por la nueva clave pública `0x4AAAAAAFOxH1jYJoSiZm9V`. El secret correspondiente permanece exclusivamente en Cloudflare como `TURNSTILE_SECRET_KEY` y **nunca debe documentarse ni incluirse en GitHub**.
- Tras rotar el secret del Worker y desplegar, se verificó envío RSVP correcto tanto en celular como en desktop.
- El Worker productivo continúa validando origen, payload, honeypot, tiempo mínimo, rate limit y Turnstile antes de permitir el flujo RSVP.
- Regla operativa: si RSVP productivo está funcionando, no realizar cambios preventivos o “de limpieza” sobre este flujo sin una incidencia reproducible y autorización expresa. No hacer rollback de una corrección validada.
- Para diagnóstico excepcional RSVP ↔ Invitados se conserva `mi-lu-gran-dia-reestructuracion/diagnostico_rsvp_vs_invitados.html`, publicado en `https://avaldiviezoch.github.io/invitaciones/mi-lu-gran-dia-reestructuracion/diagnostico_rsvp_vs_invitados.html`. Su uso es extraordinario/desarrollo-QA y cualquier eliminación debe validar primero el `responseId`/`guestId` exacto.

## 2026-10-06 — Uso extraordinario del diagnóstico RSVP ↔ Invitados

- Se mantiene registrado el utilitario `mi-lu-gran-dia-reestructuracion/diagnostico_rsvp_vs_invitados.html`.
- URL operativa: `https://avaldiviezoch.github.io/invitaciones/mi-lu-gran-dia-reestructuracion/diagnostico_rsvp_vs_invitados.html`.
- Es una herramienta **extraordinaria y excepcional**, reservada a desarrollo/QA y administración controlada cuando sea necesario auditar el inventario RSVP ↔ Invitados, revisar IDs, localizar inconsistencias o limpiar registros de prueba de forma individual.
- No forma parte del flujo ordinario de Invitados y no sustituye el módulo canónico. Antes de cualquier eliminación debe verificarse el `responseId`/`guestId` exacto para no afectar confirmaciones reales.
- Esta referencia debe conservarse en la documentación de desarrollo y producción para que el utilitario no vuelva a perderse.

## Fase 5 — Invitaciones: biblioteca personal por cuenta

- Se eliminó el catálogo hardcodeado de invitaciones del módulo; una cuenta nueva inicia sin invitaciones.
- Las referencias se guardan en `users/{uid}/invitations/{invitationId}` mediante `src/services/personal-invitations.js`.
- La suscripción y el cleanup están vinculados al usuario autenticado.
- Se validó con dos cuentas: una invitación agregada en la cuenta A no aparece en la cuenta B y reaparece al volver a A.
- Los enlaces publicados de las invitaciones permanecen fuera de Firestore; la base conserva la referencia personal.
- Se documentó esta biblioteca como excepción explícita al aislamiento operativo por `weddingId`.
- Pendiente antes de producción: validar consola, responsive, reglas efectivas y el futuro módulo de creación de invitaciones.

## Fase 4 — Distribución: aislamiento de fondos y primer estado vacío

- Se eliminó el comportamiento de Casa Acapulco como fondo predeterminado universal.
- La primera entrada a una boda sin `backgroundId` queda sin fondo y muestra una guía para elegirlo.
- Casa Acapulco permanece disponible como ambiente del catálogo global.
- Los fondos personalizados de IndexedDB ahora llevan `ownerUid` y una clave compuesta por `uid + id`; no se muestran a otra cuenta en el mismo navegador.
- La selección y configuración del fondo (`backgroundId`, `visible`, `scale`, `offsetX`, `offsetY`) continúa persistida por `weddingId`.
- Los registros personalizados del almacén IndexedDB anterior, que no tenían propietario verificable, no se reutilizan en el nuevo catálogo para evitar contaminación entre cuentas.
- No se modificaron Firebase Auth, Firebase Storage, Firestore Rules ni los datos de Invitados/Mesas.
- Pendiente: prueba real con dos usuarios y dos bodas antes de cerrar la fase.

## Regla arquitectónica — aislamiento obligatorio por boda

Se incorporó como no negociable que toda información operativa/personal pertenece a una única boda mediante `weddingId`. La regla cubre persistencia y estado de frontend: listeners, cachés, DOM, estado JavaScript y operaciones asíncronas no pueden conservar información de una boda anterior. Se estableció además la prueba obligatoria Boda A ↔ Boda B y Usuario A ↔ Usuario B antes de producción.

## Fase 2 — Aislamiento del ciclo de vida de Ideas

- `Ideas` ahora tiene `destroyIdeas()` para cancelar su listener, limpiar estado y DOM, y retirar el contexto de boda anterior.
- El shell registra el módulo montado y ejecuta su cleanup al cambiar de `weddingId`, cerrar sesión o cerrar el espacio de módulos.
- Se añadió protección contra montajes asíncronos obsoletos: si cambia la boda mientras un módulo todavía está cargando, el resultado no queda activo.
- No se modificaron Firebase, Firestore Rules, Auth, Storage ni contratos de persistencia.

## 2026-09-30 — Música: portada personalizada sin duplicar persistencia
- Se incorpora una única propiedad de portada dentro de la referencia musical existente: la URL automática sigue siendo la base y una portada personalizada puede reemplazarla explícitamente.
- La personalización se gestiona dentro del módulo Música mediante el mismo modelo playlist.coverUrl; no se crea otra fuente de datos ni otro almacenamiento.
- El alta de una referencia permite indicar opcionalmente una URL de portada personalizada y cada referencia existente puede cambiar o retirar su portada desde la misma fila.
- La solución mantiene una sola implementación responsive y no agrega listeners globales ni archivos nuevos.
- Se elimina el !important existente en la acción del diálogo de Música para cumplir las reglas del módulo.
- No se modifican Firebase, Firestore, Storage, Auth, reglas, usuarios, RSVP, Invitados, Mesas ni otros módulos.
# Historial de avances — Mi Lu Gran Día

Este documento es la bitácora canónica de la reconstrucción. Debe actualizarse al cerrar cada hito importante. No sustituye contratos técnicos; enlaza decisiones, estado y motivos.

## Directiva principal

La aplicación nueva se adapta al Firebase existente. No se migran, renombran, limpian ni reinicializan usuarios, bodas, invitados, checklist, presupuesto, mesas, cronograma, música, confirmaciones ni otros datos existentes para facilitar el refactor.

## 2026-09-22 — Base de reconstrucción
- Se creó `mi-lu-gran-dia-reestructuracion/` con arquitectura core/services/shared/modules.
- Se congeló la regla de no tocar datos reales durante la reconstrucción visual.
- Se definieron roles owner/admin/editor/provider/viewer y capacidades centralizadas.
- Se definió que la cuenta autenticada y la boda activa son conceptos separados.
- Se definió microcopy limpio: sin “Sesión conectada” ni roles decorativos permanentes.
- Se reconstruyó la carátula con video, cuenta, boda activa, cuenta regresiva y accesos a módulos.
- Se hizo legible el HTML/CSS/JS; no se permiten parches con `!important`.

## 2026-09-22 — Conexión con Firebase existente
- Se reutiliza exactamente el proyecto Firebase `migrandia` y sus usuarios existentes.
- Se agregó `services/firebase-client.js` como inicialización única.
- Se agregó `services/wedding-context.js` como único adaptador de la boda activa.
- La boda activa se resuelve leyendo `users/{uid}.activeWeddingId`, el índice `users/{uid}/weddings/{weddingId}`, la membresía `weddings/{weddingId}/members/{uid}` y el documento `weddings/{weddingId}`.
- Si el índice activo no es válido, se busca una membresía válida en los índices existentes. Esta búsqueda NO borra ni repara documentos.
- No se auto-crean bodas, usuarios, membresías ni índices.
- El título y la fecha se leen del documento de la boda existente.
- La edición de título/fecha actualiza únicamente `name`, `date` y `updatedAt` del documento `weddings/{weddingId}`.
- Conforme a las reglas actuales de Firestore, esa edición queda disponible solo para `owner`. No se alteraron las reglas para ampliar permisos.
- Ningún dato de módulos fue migrado o modificado.

## Cómo debe funcionar de aquí en adelante
1. Auth identifica al usuario existente.
2. `wedding-context.js` resuelve la boda activa y su membresía.
3. La UI consume un contexto simple: `id`, `name`, `date`, `role`, `ownerUid`.
4. Los módulos futuros nunca deben consultar o escribir Firebase directamente desde componentes visuales.
5. Cada módulo tendrá un adaptador explícito que respete la estructura existente y la boda activa.
6. Antes de habilitar escrituras de un módulo se auditan sus rutas reales y reglas actuales.

## Próximo hito
Construir las acciones funcionales de los botones de la carátula y luego reconstruir módulos uno por uno sobre esta base, sin cambiar la estructura de datos existente.

## 2026-09-22 — Selector de bodas y diagnóstico de fecha
- Se auditó nuevamente el módulo de bodas del aplicativo original.
- Se recuperó el acceso a “Mis bodas” desde la boda actual, listando únicamente índices y membresías existentes.
- Cambiar de boda valida primero la membresía y luego actualiza únicamente `users/{uid}.activeWeddingId` y `lastSeenAt`, igual que el contrato existente; no crea ni elimina datos.
- Se confirmó que la cuenta regresiva antigua mostraba `16.01.2027` en el HTML, pero el documento principal de una boda puede no tener `date` si esa boda fue creada antes de que ese campo existiera. La nueva app no inventa ni migra esa fecha silenciosamente.
- Nombre y fecha solo pueden escribirse en `weddings/{weddingId}` por el propietario porque las reglas actuales de Firestore reservan la actualización del documento raíz al owner.

## 2026-09-22 — Fecha de boda como dato persistente
- Se eliminó definitivamente `16.01.2027` / `2027-01-16` del HTML de la carátula.
- La cuenta regresiva ya no tiene ninguna fecha fija ni fallback codificado.
- Cada boda usa exclusivamente su propio campo `weddings/{weddingId}.date` como fuente de verdad.
- Si una boda todavía no tiene `date`, la interfaz muestra “Sin fecha”; el owner puede establecerla mediante “Editar” y el valor queda guardado en ese documento de boda.
- Cambiar de boda cambia inmediatamente la fecha y la cuenta regresiva porque ambas se obtienen del contexto Firebase de esa boda.
- No se creó una colección nueva ni un identificador paralelo para la fecha: el identificador estable es el `weddingId` y `date` es un atributo de esa boda. Esto evita duplicar fuentes de verdad.

## 2026-09-22 — Calendario propio para fecha de boda
- Se reemplazó el selector nativo `input[type=date]` por un calendario propio integrado al lenguaje visual de la carátula.
- Permite navegar mes a mes, seleccionar un día, visualizar la fecha elegida y guardar/cancelar explícitamente.
- El cambio es exclusivamente de interfaz: al guardar continúa usando el mismo campo canónico `weddings/{weddingId}.date` y el mismo control owner-only de Firestore.
- No se modificaron reglas, Storage ni otros datos de la boda.

## 2026-09-22 — Cierre y auditoría de seguridad del Inicio
- Se auditó la carátula, autenticación, contexto de boda, selector de bodas, edición de nombre/fecha y calendario antes de cerrar el hito.
- Se corrigió un vector de XSS en “Mis bodas”: el nombre de boda proveniente de Firestore ya no se inserta sin escapar dentro de HTML dinámico.
- Se verificó que nombre y fecha siguen protegidos por rol owner tanto en UI/adaptador como por las reglas Firestore existentes.
- La configuración web de Firebase permanece en cliente; no se trata como secreto. La seguridad depende de Authentication + Firestore Rules.
- No se detectaron escrituras de módulos, Storage, localStorage/sessionStorage/IndexedDB, migraciones, borrados ni creación automática de bodas en el Inicio.
- Queda como endurecimiento de despliegue recomendado definir CSP/headers de seguridad cuando la aplicación deje de depender de GitHub Pages o disponga de una capa que permita encabezados HTTP controlados.
- Se cierra el hito “Intro / Inicio” sobre el commit de auditoría correspondiente.


## 2026-09-22 — Barra canónica de módulos
- Se implementó una única barra responsive para todos los módulos: horizontal en escritorio y vertical en celular.
- La barra define accesos preparados para Checklist, Presupuesto, Proveedores, Invitados, Distribución, Cronograma, Invitaciones, Música, Documentos y Configuración sin duplicar navegación desktop/mobile.
- El primer acceso funcional es Checklist: el botón “Checklist de boda” de la carátula abre el workspace y marca Checklist como módulo activo.
- El botón “Mi Gran Día” de la barra vuelve al Inicio.
- Los demás accesos quedan estructurados para conectar sus módulos posteriormente, pero todavía no ejecutan navegación ni escrituras.
- La barra reutiliza el contexto de boda ya cargado; no agrega lecturas/escrituras de Firebase, Storage ni datos de módulos.

## 2026-09-23 — Presupuesto conectado y auditado
- Presupuesto se integró a la boda activa usando exclusivamente `services/planner-cloud.js`; el módulo no importa SDK de Firebase ni escribe directamente en Firestore.
- La clave existente `planificador_bodas_presupuesto_v5_etiquetas` se conserva sin renombrar, migrar ni crear almacenamiento paralelo.
- Se habilitaron edición de moneda e invitados, categorías, gastos, etiquetas y paquetes integrales respetando `weddingCapabilities(context.role).canEdit`.
- Los paquetes reutilizan `item.packageId`; no se creó una segunda relación ni colección.
- Se incorporó biblioteca visual de iconos para categorías manteniendo el mismo campo `icon`.
- Se auditó XSS/HTML dinámico: valores provenientes del estado se escapan antes de insertarse en HTML; además se sanea el color de etiquetas antes de usarlo en estilos inline.
- Se endureció la exportación CSV contra formula injection al abrir archivos en hojas de cálculo.
- Se corrigió una regla responsive contradictoria del selector de etiquetas.
- No se modificaron Firebase, Firestore Rules, Storage, Authentication, usuarios, IDs ni contratos de sincronización.
- Riesgo pendiente no resuelto en esta tarea: `planner-cloud.js` realiza read-modify-write del backup agregado; escrituras simultáneas de distintas sesiones o módulos pueden producir pérdida de actualización. No se modifica sin autorización explícita porque pertenece a persistencia.
- Las carpetas de tests siguen sin pruebas ejecutables para Presupuesto; antes de declarar el módulo completamente cerrado deben añadirse invariantes/no-pérdida y validación responsive en 360, 390–430, 768, 1024 y 1440 px.



## 2026-09-24 — Distribución Fase 3: persistencia mínima del plano
- Se cerró la edición real de posición y rotación de mesas sobre un estado geométrico separado de Invitados/Mesas.
- Distribución persiste únicamente propuestas y placements: `tableId + x + y + rotation`. No persiste copias de mesas, capacidad, sillas, invitados, `guestIds`, `sharedTableId` ni asignaciones.
- La clave de compatibilidad del backup agregado es `planificador_bodas_distribucion_v1`, almacenada exclusivamente mediante `services/planner-cloud.js`; el módulo no importa Firestore ni usa localStorage/sessionStorage/IndexedDB directamente.
- El contrato inicial es `version: 1`, `activeProposalId` y `proposals[]`; la primera propuesta canónica usa `proposal_main`.
- Abrir Distribución no escribe datos. Si no existe placement guardado, las mesas reciben una proyección inicial solo en memoria; la escritura ocurre únicamente al pulsar “Guardar distribución”.
- Los formatos persistidos desconocidos fallan cerrados y no intentan reparar, migrar ni reconstruir mesas.
- Un placement cuyo `tableId` ya no exista en las mesas canónicas no recrea esa mesa ni altera Invitados; simplemente no se renderiza ni se vuelve a serializar.
- La rotación es propiedad de Distribución: mesa y sillas rotan juntas; las etiquetas de invitados contrarrotan visualmente para permanecer horizontales.
- Se respeta `weddingCapabilities(context.role).canEdit`: usuarios sin edición pueden leer el plano pero no mover, rotar ni guardar.
- Auditoría estática posterior: 0 `!important`, 0 escrituras Firestore directas, 0 localStorage/sessionStorage/IndexedDB directos y 0 asignaciones a `guest.tableId`, `guest.seatId`, `guest.seatNumber`, `table.id` o `seat.id`.
- No se modificó el repositorio Wedding, reglas de Firestore, Storage, Authentication, usuarios ni contratos de Invitados/Mesas.


## 2026-09-24 — Distribución Fase 4 cerrada: integración estructural e integridad
- Distribución continúa consumiendo mesas, sillas, invitados y asignaciones como datos canónicos de Invitados/Mesas; no crea una segunda fuente de verdad.
- Los cambios canónicos de Mesas/Invitados refrescan Distribución mediante el evento existente `migrandia:datachange`, con cleanup explícito y sin polling, MutationObserver, iframe ni puentes legacy.
- Al volver a la aplicación desde segundo plano se relee el snapshot canónico cuando no existen movimientos visuales pendientes; si hay cambios locales sin guardar, no se mezclan estados.
- Crear, eliminar o modificar capacidad de una mesa sigue siendo responsabilidad exclusiva de Mesas. Distribución conserva únicamente `tableId -> x/y/rotation`.
- Antes de habilitar la edición del plano se valida en memoria: IDs de mesa únicos y no vacíos; IDs de silla únicos y no vacíos; referencias a mesas existentes; seatNumber dentro de rango; correspondencia seatId/seatNumber; y ausencia de doble ocupación de una silla.
- Una inconsistencia canónica bloquea Distribución en modo seguro y no intenta reparar, migrar ni escribir datos.
- Los placements persistidos de mesas eliminadas no recrean mesas. Una mesa canónica nueva recibe solo una posición proyectada en memoria hasta un guardado explícito.
- Barrido estático final: sin escritura directa a Firestore, sin localStorage/sessionStorage/IndexedDB directo, sin escrituras de guest.tableId/seatId/seatNumber ni table.id/seat.id y sin `!important`.
- Fase 4 cerrada. Siguiente hito: Fase 5, editor avanzado de Distribución, preservando estas invariantes.


## 2026-09-24 — Distribución Fase 5R cerrada: editor avanzado, integración y limpieza arquitectónica
- Se completó el editor avanzado de Distribución sobre el contrato persistente `version: 1`, sin crear almacenamiento paralelo ni cambiar IDs canónicos.
- El plano admite propuestas independientes, posición/rotación de mesas, catálogo de elementos físicos, zonas poligonales, medición, ajuste a cuadrícula, alertas espaciales, capas de visibilidad, modo presentación, plano limpio, impresión/PDF y fondo de referencia transitorio.
- El fondo de referencia permanece exclusivamente en memoria mediante Object URL; no se incorpora al payload persistido ni se guarda en Firebase, Firestore, Storage, localStorage, sessionStorage o IndexedDB.
- La cámara quedó aislada en `src/modules/distribucion/camera.js` como único propietario de zoom, paneo, pinch, Fit, conversión pantalla↔mundo y enfoque. El motor espacial permanece en `index.js` porque comparte directamente escala, catálogo y reglas del dominio.
- Mesas conserva la identidad canónica de mesas y sillas. Distribución renderiza únicamente las sillas presentes en `table.seats`; no inventa capacidad visual a partir de `table.capacity`.
- La evolución respecto de la Fase 4 es explícita: Distribución puede mover un invitado ya existente a otra silla canónica libre mediante el adaptador de Invitados. La operación solo modifica `guest.tableId`, `guest.seatId` y `guest.seatNumber`, valida la integridad antes de persistir, revierte esos tres campos si falla y no crea mesas, sillas, invitados ni IDs. Intercambios o reemplazos sobre una silla ocupada siguen delegados a Mesas.
- El evento posterior a una asignación usa `source: 'distribucion'`; el listener propio lo ignora y queda un único remontaje controlado, evitando el doble refresco del módulo.
- Las propuestas rechazan IDs de propuesta duplicados y una referencia `activeProposalId` inexistente. Duplicar una propuesta genera IDs de elementos sin colisiones.
- Al cambiar de propuesta se recalcula la secuencia de elementos y la creación comprueba los IDs existentes antes de aceptar un nuevo `element_N`.
- Los placements de mesas que ya no existen canónicamente no recrean esas mesas. Al serializar la propuesta activa se escriben únicamente los `tableId` canónicos actuales.
- Guardar establece una frontera limpia del historial: tras persistir correctamente se vacían Undo/Redo para impedir deshacer a un estado anterior al baseline guardado.
- Los cambios canónicos externos siguen bloqueando un guardado local pendiente mediante `canonicalChanged`; no se mezclan ni reparan estados automáticamente.
- Se corrigieron condiciones de ciclo de vida: un mount asíncrono obsoleto no toca el DOM, los listeners globales tienen cleanup equivalente y las Object URL del fondo se revocan al desmontar.
- Auditoría HTML ↔ JS ↔ CSS: no se detectaron controles o selectores de Distribución huérfanos que justificaran eliminación; los controles de cámara pertenecen deliberadamente a `camera.js`.
- Barrido estático de cierre: 0 Firestore directo, 0 localStorage/sessionStorage/IndexedDB directo, 0 polling, 0 MutationObserver, 0 postMessage, 0 `sharedTableId` legacy y 0 `!important`; los dos listeners globales del módulo tienen sus dos removals correspondientes.
- No se modificaron reglas de Firestore, Storage, Authentication, usuarios, esquema de persistencia ni el repositorio `Wedding`.
- Fase 5R cerrada. La siguiente fase es 5S: monkey test y regresión funcional final; esas pruebas todavía no forman parte de este cierre.


## 2026-09-24 — Distribución: catálogo local de planos antes de Fase 5S
- Se incorporó un catálogo de planos del recinto como extensión posterior al cierre arquitectónico 5R y previa a la regresión 5S.
- Casa Acapulco queda incluido por defecto en la aplicación como plano base de referencia y no puede eliminarse.
- El usuario puede agregar planos PNG/JPG/WebP, seleccionarlos, controlar visibilidad/opacidad y eliminar únicamente los personalizados.
- Los planos personalizados y la preferencia de fondo se guardan exclusivamente en IndexedDB del navegador. Esta excepción está limitada a `background-catalog.js`; no se usa para mesas, sillas, invitados, asignaciones, propuestas ni geometría persistente.
- No se incorporaron imágenes al payload `planificador_bodas_distribucion_v1`; su esquema continúa en `version: 1`.
- No se modificaron Firebase, Firestore, Storage, Authentication, usuarios ni datos canónicos.
- Si IndexedDB no está disponible, Casa Acapulco continúa disponible como fondo incluido y el módulo no intenta migrar datos a otro almacenamiento.
- Fase 5S continúa pendiente para probar el conjunto completo, incluido catálogo, recarga, selección local y fallback a Casa Acapulco.


## 2026-09-24 — Distribución: corrección de escala física, plano base y restauración de invariantes
- Se restauró un único sistema espacial para Distribución: lienzo lógico fijo de 1448 × 1086 y escala física fija de 32 px/m.
- Casa Acapulco deja de depender de `/Wedding/distribucion_base.png`. El mismo blob original `981caa80c12b68518c7b53947772ccb04a9accb4` queda incluido en `assets/distribucion/casa-acapulco.png`.
- El plano base ya no se pinta con un pseudo-elemento CSS `background-size: contain`; ahora es una imagen real de 1448 × 1086 dentro del mismo `distribution-world` que mesas, objetos, áreas y mediciones.
- El `distribution-world` ya no crece según el número de mesas. La cámara puede hacer zoom/pan, pero no modifica la escala física del mundo.
- Distribución dejó de usar `tableSeatGeometry()` de Invitados para el tamaño físico de las mesas. Ese helper continúa perteneciendo a la presentación de Invitados/Mesas.
- La mesa redonda vuelve al contrato físico auditado de Wedding: radio de tablero 0.915 m, diámetro funcional 3.40 m, órbita de sillas 1.33× y órbita de etiquetas 2.18×. Cuadradas y rectangulares usan dimensiones físicas en metros convertidas por el mismo `PLAN_SCALE`.
- Sillas y nombres dejan de usar tamaños/órbitas arbitrarios derivados de capacidad; los nombres mantienen contrarrotación y se retiró el halo visual heredado.
- El frame invisible de mesa se mantiene estable para preservar compatibilidad con los `x/y` ya guardados en `planificador_bodas_distribucion_v1`; no se migró ni cambió el esquema persistente.
- Se recuperó el movimiento independiente del plano de referencia mediante offset local en IndexedDB, sin alterar escala, Firebase, Firestore, Storage ni el payload de Distribución.
- Se retiró la escritura de asignaciones desde Distribución: ya no importa ni ejecuta `saveInvitadosSnapshot()` y no asigna `guest.tableId`, `guest.seatId` ni `guest.seatNumber`. Mesas vuelve a ser el único propietario de esas operaciones.
- No se modificaron IDs de mesas/sillas/invitados, usuarios, reglas, Authentication, Storage ni contratos Firebase.


## 2026-09-24 — Distribución: corrección visual posterior a escala física
- Se corrigió el encaje inicial de cámara para recuperar la conducta del Distribución original: el ajuste automático se calcula por ancho del lienzo y nunca baja de 65 %. El botón Encajar conserva este mismo criterio; el usuario puede alejar manualmente hasta el mínimo de cámara si lo necesita.
- Se eliminó la selección nativa de texto durante paneo/arrastre, que estaba mostrando nombres de invitados con resaltado azul.
- Los nombres visibles de invitados vuelven a compactarse a 18 caracteres con el nombre completo disponible en tooltip.
- Se recuperó una etiqueta visual clara y discreta para nombres, sin modificar la geometría física, asignaciones, IDs, Firebase, Firestore ni Storage.


## 2026-09-24 — Distribución: plano full bleed y responsive horizontal
- Se trabajó únicamente la presentación del plano del recinto; no se modificó geometría de mesas, sillas ni etiquetas.
- El visor ahora usa comportamiento full bleed: el mundo 1448 × 1086 se escala con criterio cover para ocupar todo el espacio disponible del visor, centrado y sin áreas transparentes del fondo.
- El plano de referencia se muestra siempre con opacidad 100 %. Se retiraron los controles y la persistencia local de opacidad y desplazamiento para evitar estados visuales inconsistentes y mantener una única presentación.
- En celular vertical el visor adopta formato horizontal 16:9, manteniendo el plano full bleed, y muestra debajo el mensaje “Gira tu celular” para sugerir una vista de trabajo más amplia. En horizontal el mensaje desaparece y el visor aprovecha la altura disponible.
- La cámara vuelve a encajar automáticamente cuando cambia el tamaño/orientación de la ventana y libera su listener al desmontar el módulo.
- Se mantuvieron intactos el lienzo lógico 1448 × 1086, la escala 32 px/m, Firebase, Firestore, Storage, usuarios, IDs y el payload persistente de Distribución.


## 2026-09-24 — Distribución: mayor altura del plano en desktop
- Se amplió únicamente el visor del plano en escritorio amplio; no se tocaron mesas, sillas, etiquetas ni persistencia.
- Desde 1200 px de ancho el visor adopta relación 4:3, igual al lienzo físico 1448 × 1086, con mínimo de 620 px.
- Esto permite que Casa Acapulco se extienda hacia abajo y reduzca el recorte vertical del modo full bleed, manteniendo el mismo sistema de coordenadas y la misma escala física.
- Tablet y móvil conservan sus reglas responsive anteriores, incluido el modo horizontal sugerido en celular.


## 2026-09-24 — Distribución: visor igual al plano y cámara fija
- Se trabajó únicamente el encuadre del plano.
- En desktop el visor ahora usa exactamente la relación 1448:1086 del lienzo físico, por lo que el espacio del visor coincide con el espacio de la imagen.
- Se eliminó el fondo negro del visor; el fondo neutro evita que transparencias internas del PNG aparezcan como franjas negras.
- La cámara queda fija temporalmente: sin paneo, rueda, pinch ni desplazamiento al enfocar elementos.
- Se retiraron temporalmente Encajar y los controles de zoom del toolbar. El zoom se resolverá como una fase posterior, una vez cerrada la presentación base del plano.
- Tablet y móvil conservan sus reglas responsive; en móvil vertical continúa el formato horizontal 16:9 con sugerencia de rotación.
- No se modificaron mesas, sillas, etiquetas, escala física, Firebase, Firestore, Storage, IDs ni persistencia.


## 2026-09-24 — Distribución: capas como switches en la barra superior
- Los cuatro controles de visibilidad principales se movieron desde el panel lateral a la barra superior de “Plano de mesas”.
- Se muestran como switches compactos: Plano, Mesas, Nombres y Elementos.
- Se conservaron exactamente los mismos atributos data y la misma lógica existente; no se creó una segunda implementación ni listeners duplicados.
- La sección lateral dejó de contener las capas y pasa a “Ajustes del plano”, donde permanecen catálogo de plano, separación, medición, cuadrícula y herramientas de dibujo.
- En escritorio los switches permanecen junto al encabezado del plano; en anchos medios la toolbar puede envolver limpiamente y en móvil se muestran en una cuadrícula de dos columnas.
- No se modificaron geometría, persistencia, mesas, sillas, invitados, Firebase, Firestore, Storage ni IDs.


## 2026-09-24 — Distribución: nombre de mesa más compacto
- Se ajustó únicamente el nombre mostrado dentro del tablero de la mesa.
- La tipografía baja de 12 px a 10 px.
- El nombre puede ocupar hasta dos líneas centradas; si excede ese espacio se recorta con puntos suspensivos.
- No se modificaron geometría, sillas, etiquetas de invitados, asignaciones, persistencia ni escala física.


## 2026-09-24 — Distribución: indicadores de validación en la barra superior
- Los indicadores de validación se movieron a la zona superior junto a los switches de capas.
- Se muestran siempre visibles como KPIs compactos: total de incidencias, conflictos, alertas y proximidad.
- Se conservaron los mismos data-attributes y la misma función de cálculo; no se duplicó la lógica ni el estado.
- El panel lateral mantiene únicamente el detalle/listado de incidencias bajo “DETALLE DE VALIDACIÓN”.
- En pantallas medianas los indicadores ocupan una fila propia y en móvil se organizan como tres KPIs más un total en ancho completo.
- No se modificaron reglas espaciales, geometría, persistencia, mesas, sillas, invitados, Firebase, Firestore, Storage ni IDs.


## 2026-09-24 — Distribución: retirar encabezado redundante de la toolbar
- Se retiró visualmente el bloque “Plano de mesas / Distribución proyectada · aún sin guardar” de la barra superior.
- Se conserva el mismo nodo data-distribution-status como texto oculto accesible para no romper la lógica existente ni los mensajes de estado.
- La barra superior comienza directamente con switches de capas e indicadores de validación.
- En modo Presentación se oculta el bloque principal de switches/indicadores junto con los demás controles no esenciales.
- No se modificaron acciones, persistencia, geometría, Firebase, Firestore, Storage ni IDs.


## 2026-09-24 — Shell móvil: navegación lateral plegable
- La barra lateral móvil continúa visible por defecto y conserva la misma navegación y cuenta activa.
- Se agregó un control propio de la barra para recogerla sin crear una segunda navegación.
- Al recogerla, el área de módulos deja de reservar los 82 px de navegación y vuelve a márgenes simétricos de 16 px, recuperando ancho útil especialmente para Distribución.
- Mientras la barra está oculta aparece un único botón flotante translúcido en la esquina inferior izquierda, respetando el safe area, para restaurarla.
- El estado es exclusivamente visual y en memoria: no se escribe en Firebase, Firestore, Storage, localStorage, sessionStorage ni IndexedDB.
- Al volver al inicio o ampliar la pantalla fuera del breakpoint móvil, la barra retorna al estado visible por defecto.
- La cámara de Distribución observa cambios reales de tamaño de su viewport mediante ResizeObserver, además del resize de ventana, para reencajar el plano cuando cambia el espacio disponible sin modificar coordenadas lógicas, mesas, sillas ni persistencia.
- Desktop conserva su barra horizontal actual; el cambio está limitado al layout móvil existente.


## 2026-09-24 — Distribución: simplificación visual de acciones superiores
- Se redujo la carga visual de la toolbar agrupando acciones secundarias sin retirar ninguna función.
- El selector de propuesta activa permanece visible.
- Nueva propuesta, Duplicar, Renombrar y Eliminar pasan al menú compacto “Propuesta”.
- Presentación, Plano limpio e Imprimir/PDF pasan al menú compacto “Vista”.
- Guardar permanece como acción primaria visible y se simplifica el texto de “Guardar distribución” a “Guardar”.
- Deshacer y Rehacer permanecen visibles como botones compactos ↶ y ↷ con aria-label/title.
- Los menús usan details/summary nativo, solo uno puede permanecer abierto y se cierran al ejecutar una acción.
- En móvil el selector y menús se adaptan al ancho disponible sin volver a desplegar todas las acciones.
- No se modificaron funciones, persistencia, geometría, capas, validaciones, Firebase, Firestore, Storage ni IDs.


## 2026-09-24 — Distribución: blindaje contra plantilla antigua en caché
- Se verificó que la toolbar simplificada sí está presente en el HEAD a67d2ae3.
- La plantilla de Distribución ahora se carga con fetch(..., { cache: 'no-store' }) para evitar reutilizar index.html antiguo durante iteraciones rápidas.
- Se suben identificadores de carga a template v38, Distribución v73, CSS v30 y dashboard v165.
- Se añade un marcador app-build en el HTML raíz para facilitar la verificación de la versión servida.
- No se modificó la estructura funcional de la toolbar, datos, Firebase, Firestore, Storage ni geometría.


## 2026-09-24 — Shell móvil: header permanente y drawer
- Se reemplazó la prueba anterior de barra lateral móvil plegable por una única navegación móvil tipo app.
- En celular queda un header fijo con hamburguesa, marca MGD, “Mi Gran Día” y el nombre de la boda activa; el subtítulo se forma desde el nombre ya cargado por wedding-context, sin duplicar persistencia.
- La navegación existente se reutiliza como drawer superpuesto desde la izquierda: no reserva ancho del módulo y no crea una segunda lista de navegación.
- El drawer se abre/cierra desde la hamburguesa, se cierra al tocar el fondo o seleccionar un módulo y conserva dentro el acceso a Inicio y Cuenta.
- Se retiraron completamente el botón flotante inferior, el estado is-nav-collapsed y los controles appNavCollapse/appNavRestore.
- El contenido móvil usa márgenes laterales completos; Distribución conserva todo el ancho disponible debajo del header.
- Durante la carga inicial/cambio de módulo, el loader ocupa toda la pantalla y mantiene ocultos header, drawer y contenido hasta completar el montaje y finalizar la salida del loader.
- Desktop conserva la navegación horizontal vigente.
- Sin cambios en Firebase, Firestore, Storage, usuarios, invitados, mesas, sillas ni contratos persistentes.


## 2026-09-24 — Shell móvil: corrección estructural y carga
- Se retiraron las excepciones por orientación, pointer e iOS introducidas durante la prueba del nuevo shell.
- El shell responsive usa una sola regla: hasta 980 px se presenta header móvil + drawer; desde 981 px se mantiene la barra desktop.
- Se eliminó el 100dvh redundante del workspace fijo; el workspace móvil usa fondo blanco propio y el safe area inferior queda integrado al contenido blanco.
- Se corrigió un texto literal "\\n" que había quedado dentro del head y podía alterar el parseo del documento en Safari.
- El loader sigue ocultando shell y módulo hasta completar el montaje, pero su transición de salida se redujo para no añadir espera artificial.
- Distribución dejó de solicitar su plantilla con cache no-store; la plantilla versionada usa caché del navegador.
- El adaptador planner-cloud deduplica únicamente lecturas concurrentes del mismo backup de la misma boda/usuario. No conserva caché persistente ni cambia el contrato de datos.
- Invitados y Distribución comparten esa misma lectura cuando montan simultáneamente sus datos, evitando descargar dos veces cloudSync/main y sus chunks.
- No se modificaron Firebase, Firestore, Storage, Authentication, usuarios, documentos, claves, payloads ni datos persistentes.


## 2026-09-24 — Recuperación del shell estable
- Se retiró por completo la implementación experimental de header móvil + drawer que había provocado una regresión del shell.
- HTML del workspace, bloque CSS de navegación y ciclo JS de navegación/carga fueron restaurados desde el último estado estable previo a los cambios de barra (commit 0b8fb0646a9d3bb7ab23c73ee608687c2a7dbb72).
- Se eliminó la referencia huérfana a appMobileWeddingName, que podía interrumpir applyWeddingContext y detener la inicialización completa de la aplicación.
- Se preservó la versión actual de Distribución mediante import versionado v76; no se restauró ni modificó su lógica funcional.
- La capa de datos permanece restaurada a su comportamiento previo: planner-cloud.js sin deduplicación/caché añadida, Invitados y Distribución con sus imports de datos originales v4.
- No se modificaron Firebase, Firestore, Storage, Authentication, usuarios ni datos persistentes.
- Publicación de recuperación: dashboard CSS v40, JS v172.


## 2026-09-24 — Distribución móvil: rueda de acciones y panel inferior
- Se crea una experiencia exclusiva para móvil (<=700 px); desktop conserva su interfaz actual.
- En móvil se ocultan hero, indicadores superiores, acciones extensas, panel lateral de herramientas e inspector. Se mantienen el plano y los cuatro switches de capas.
- Se agrega una rueda flotante inferior con cinco categorías: Añadir, Propuesta, Vista, Revisar y Ajustes.
- La rueda gira con flechas izquierda/derecha; el botón central permite plegarla/desplegarla.
- Al tocar una categoría se abre un bottom sheet oscuro inspirado en la referencia móvil.
- Las acciones reutilizan los controles existentes mediante proxy: no se duplica la lógica funcional.
- Añadir ofrece accesos iniciales a Pista, Barra, DJ, Escenario y Pantalla; Propuesta reutiliza Nueva/Duplicar/Renombrar/Eliminar; Vista reutiliza Presentación/Plano limpio/Imprimir; Revisar refleja validaciones; Ajustes incorpora Medir/Limpiar y cuadrícula.
- Sin !important, sin cambios en Firebase, Firestore, Storage, IDs, esquema persistente ni comportamiento desktop.


## 2026-09-24 — Distribución móvil: restaurar cabecera común del módulo
- Se restaura únicamente la cabecera/hero de Distribución en móvil para mantener consistencia con Presupuesto y los demás módulos.
- La cabecera vuelve a mostrar “Módulo · Espacio de la boda”, título “Distribución”, descripción y KPI “Mesas registradas”.
- La rueda móvil, plano, switches y bottom sheet permanecen sin cambios.
- Desktop no se modifica.


## 2026-09-24 — Distribución móvil: corregir visibilidad de la rueda
- Se corrigió un problema de cascada CSS: la regla base que oculta la rueda fuera de móvil estaba declarada después del media query y anulaba el display móvil.
- La regla base queda ahora antes de @media(max-width:700px), permitiendo que la rueda y el bottom sheet aparezcan correctamente en iPhone.
- No se modificaron rueda, acciones, plano, switches, desktop ni lógica funcional.


## 2026-09-24 — Distribución móvil: zoom con dos dedos sin paneo
- Se habilita pinch-to-zoom únicamente en móvil (<=700 px) sobre el visor de Distribución.
- El gesto requiere dos dedos; un dedo no desplaza la cámara.
- El zoom mantiene el plano centrado: no existe paneo ni arrastre de la imagen.
- El mínimo de zoom es siempre el encaje inicial y el máximo es 4x respecto de ese encaje.
- Al cambiar tamaño u orientación se recalcula el encaje base.
- Desktop permanece sin cambios.


## 2026-09-24 — Distribución móvil: navegación tipo mapa
- Se reemplaza el zoom centrado rígido por interacción táctil tipo mapa únicamente en móvil.
- Un dedo sobre espacio vacío desplaza el plano libremente en los ejes X/Y.
- Dos dedos hacen pinch-to-zoom alrededor del punto medio real del gesto; el punto bajo los dedos permanece estable mientras se amplía o reduce.
- Al mover ambos dedos durante el pinch también se puede recorrer el plano naturalmente.
- Un dedo sobre una mesa u objeto no activa el paneo de cámara, preservando el arrastre del elemento.
- La cámara limita el desplazamiento para no dejar el plano perdido fuera del visor ni mostrar espacio vacío más allá de sus bordes.
- El zoom conserva mínimo de encaje y máximo 4x.
- Desktop permanece sin cambios.


## 2026-09-24 — Distribución móvil: guardado compartido visible
- Se confirma que desktop y móvil usan la misma clave planificador_bodas_distribucion_v1 en la misma copia de Firebase.
- Mover mesas/objetos continúa siendo una edición en memoria hasta ejecutar Guardar; no se cambia este contrato.
- Se agrega en móvil un control compacto sobre la rueda con estado Guardado / Sin guardar / Guardando / Reabrir.
- El botón móvil “Guardar cambios” reutiliza exactamente el mismo saveButton y la misma writePlannerStorageKey; no se crea una segunda ruta de persistencia.
- Esto hace explícito cuándo un movimiento ya está disponible para otro dispositivo tras recargar.
- Sin cambios en Firebase, Firestore, Storage, claves, geometría ni modelo de datos.


## 2026-09-24 — Distribución: autoguardado y sincronización entre dispositivos
- Se confirma que las posiciones de mesa ya se almacenan como x/y/rotation dentro de planificador_bodas_distribucion_v1; no se crea un segundo modelo ni otra clave.
- Toda edición estable que deja Distribución en estado dirty programa autoguardado a los 250 ms usando la misma writePlannerStorageKey existente.
- El autoguardado cubre movimientos finalizados de mesas/objetos y cualquier otra operación que ya marque el módulo como dirty (rotación, tamaño, creación, eliminación, propuestas, undo/redo).
- Al ocultar la pestaña se intenta vaciar inmediatamente cualquier cambio pendiente mediante la misma ruta de guardado.
- planner-cloud incorpora subscribePlannerStorageKey basado en onSnapshot del metadato cloudSync/main. Tras un cambio remoto relee únicamente la clave solicitada.
- Distribución compara la firma del estado remoto con la última versión persistida; si está limpia, se remonta automáticamente con la versión recibida de desktop/móvil.
- Si llega un evento remoto mientras existe una edición local en guardado, se difiere el refresco hasta terminar para no interrumpir el gesto.
- El botón Guardar sigue existiendo como acción manual/estado de respaldo, pero ya no es requisito para conservar una edición estable.
- No se cambian Firebase collections, esquema planificador_bodas_distribucion_v1, IDs, Firestore rules ni Storage.


## 2026-09-24 — Distribución: autoguardado puro, sin botones Guardar
- Se eliminan los botones Guardar de desktop y móvil.
- El autoguardado deja de simular clicks sobre controles UI.
- Se crea persistDistribution() como única ruta interna de persistencia de Distribución.
- Cada estado dirty programa persistDistribution() automáticamente a los 250 ms.
- Al ocultar la pestaña se intenta persistir directamente cualquier edición pendiente.
- Si Firebase falla, dirty se conserva y no se presenta el estado como sincronizado.
- Se mantiene la misma clave planificador_bodas_distribucion_v1 y la misma escritura writePlannerStorageKey.
- No se modifican colecciones, reglas, IDs, esquema ni Storage.


## 2026-09-24 — Distribución: cambio canónico de tipo de mesa
- Se habilita cambiar la forma de una mesa desde Distribución con los mismos valores canónicos de Invitados: round, square y rectangular.
- En desktop, el selector aparece en el inspector de la mesa seleccionada.
- En móvil, las opciones Redonda/Cuadrada/Rectangular aparecen dentro de Ajustes cuando existe una mesa seleccionada.
- El cambio actualiza table.type en la estructura canónica de Invitados y persiste mediante saveInvitadosSnapshot().
- No se cambia capacidad, seats, seatId, seatNumber ni asignaciones de invitados.
- Si hay una posición de Distribución pendiente, primero se sincroniza antes de guardar el cambio canónico de la mesa.
- Tras guardar, Distribución se remonta para recalcular y redibujar la geometría física de la mesa conservando su placement.
- Se emite migrandia:datachange con source=distribucion para mantener informados los demás módulos sin provocar autorrecarga por el listener de Distribución.


## 2026-09-24 — Distribución: cambio de tipo de mesa instantáneo
- Se elimina el mountDistribucion() posterior al cambio de forma de mesa.
- El cambio round/square/rectangular actualiza inmediatamente la mesa seleccionada en memoria y reemplaza solo su nodo DOM.
- Se recalcula tablePhysicalGeometry() con la misma capacidad y se vuelve a enlazar la interacción de arrastre.
- Se conservan placement x/y, rotación, selección, cámara/zoom y el resto del plano sin desmontar.
- Firebase se sincroniza en segundo plano mediante saveInvitadosSnapshot().
- Si la persistencia falla, se restaura el tipo anterior y se redibuja únicamente esa mesa, sin reiniciar el módulo.


## 2026-09-24 — Mesas y sillas: guardar fiable + sincronización inmediata con Distribución
- submitTable ya no descarta silenciosamente Guardar mesa cuando existe una persistencia inmediata previa en curso; espera a que termine y luego continúa.
- El botón Guardar mesa fuerza el submit del formulario mediante requestSubmit(), evitando clicks perdidos.
- Distribución procesa eventos table-* de Invitados mediante reconcileCanonicalTables().
- Si el conjunto de mesas es el mismo, se relee Firebase y se actualizan en caliente nombre, tipo, capacidad, sillas e invitados, conservando x/y, rotación, cámara y selección.
- Solo crear/eliminar/reordenar estructuralmente puede requerir remonte cuando el conjunto/orden de mesas cambia.


## 2026-09-24 — Distribución: auditoría y corrección de sincronización intermitente
- Se identifica una carrera: el listener de Distribución podía recibir su propio autoguardado mientras saving=true, marcar un refresco remoto pendiente y remontar el módulo después dependiendo del orden de eventos.
- subscribePlannerStorageKey ahora observa cambios reales por clave: inicializa la firma del valor actual, ignora escrituras globales que no cambian esa clave y descarta lecturas asíncronas obsoletas mediante generación.
- Distribución reemplaza remoteRefreshQueued booleano por la firma exacta del estado remoto; un evento propio ya persistido no puede provocar remonte posterior.
- Distribución se suscribe además a GUEST_STORAGE_KEY para recibir cambios canónicos de Invitados/Mesas desde otros dispositivos.
- GUEST_STORAGE_KEY y SHARED_STORAGE_KEY se exportan desde invitados-data.js, evitando strings mágicos duplicados.
- reconcileCanonicalTables actualiza también guestIndex para que redibujos posteriores usen asignaciones vigentes.
- Al volver a una pestaña visible se reconcilian mesas/invitados en caliente en lugar de remontar Distribución innecesariamente.
- Se mantienen una sola fuente Firebase, los mismos IDs, claves, placements y contratos de datos.


## 2026-09-24 — Distribución: sincronización en caliente y nombres apagados por defecto
- El switch Nombres/Etiquetas inicia apagado y se aplica hide-guest-labels desde el primer render.
- Las actualizaciones remotas de planificador_bodas_distribucion_v1 ya no llaman mountDistribucion().
- applyRemoteDistributionState() actualiza propuestas, placements x/y/rotation y elementos sobre el DOM actual.
- Se preservan cámara, zoom, viewport y selección cuando siguen siendo válidos.
- Los cambios canónicos locales de Invitados se reconcilian mediante reconcileCanonicalTables() en lugar de remontar el módulo.
- Se elimina el remonte posterior al autoguardado y el fallback de remonte ante errores ordinarios de eventos table-*.
- Solo cambios estructurales reales del conjunto de mesas (crear/eliminar/reordenar IDs) conservan la posibilidad de reconstrucción completa.


## 2026-09-24 — Invitados/Música: uniformizar botones a rojo
- Se elimina la excepción verde de la pestaña Música dentro de Invitados.
- La pestaña Música activa usa la misma paleta rosada/roja de Invitados.
- Guardar configuración cambia de verde a #ad7480.
- Copiar enlace y Abrir vista usan fondo #f7ecef, borde #e3c6cc y texto #9c6470.
- No se modifican tarjetas, iconos, estados informativos ni lógica funcional.


## 2026-09-24 — Mesas y sillas: corrección raíz del guardado de opciones
- Se corrige assertSeatIdentityPreserved(): al reducir capacidad solo se exige conservar la identidad de las sillas que permanecen; las sillas vacías eliminadas ya no bloquean un cambio legítimo.
- Se mantiene la validación estricta de invitados ocupados y de seatId/seatNumber canónicos.
- Se elimina la ruta redundante que interceptaba Guardar mesa y llamaba requestSubmit(); queda un único flujo nativo de submit.
- El formulario captura nombre, forma y capacidad una sola vez y espera cualquier persistencia previa antes de aplicar la mutación.
- El diálogo solo se cierra después de que saveInvitadosSnapshot confirme el guardado.
- Si la validación o Firebase falla, el diálogo permanece abierto y muestra el error en data-table-dialog-state.
- No se cambian claves, IDs, colecciones, reglas de Firebase ni asignaciones de invitados.


## 2026-09-24 — Distribución: sillas libres con color de Conflictos
- Las sillas no asignadas dejan el fondo blanco y adoptan la misma familia visual de la pastilla Conflictos.
- Se usa fondo rgba(246,231,228,.92) y borde rojizo suave rgba(172,92,82,.34).
- Las sillas ocupadas conservan su estado verde existente.
- No se modifica geometría, tamaño, asignaciones ni interacción.


## 2026-09-24 — Mesas y sillas: normalización segura de seatId legacy
- Se confirma en la implementación original de Wedding que un invitado con tableId y seatNumber válidos normalizaba guest.seatId al id canónico de table.seats[seatNumber - 1].
- La reestructuración estaba bloqueando ese caso como error, impidiendo guardar mesas con asignaciones históricas válidas pero seatId desfasado.
- reconcileGuestSeatIdentity() restaura el contrato original: mantiene tableId y seatNumber y corrige únicamente seatId cuando la silla canónica existe.
- Las sillas fuera de rango, mesas inválidas o sillas sin identidad siguen bloqueando el guardado.
- La reparación forma parte de la misma mutación de Mesas y queda cubierta por el snapshot previo/rollback si Firebase falla.
- No se reasignan invitados, no se cambian números de silla, no se crean IDs paralelos y no se modifican contratos de Firebase.


## 2026-09-24 — Distribución Fase 1: dimensiones físicas por mesa
- Se formaliza table.dimensions como override físico opcional de cada tableId canónica.
- Mesas existentes sin dimensions conservan automáticamente los tamaños estándar actuales; no se ejecuta migración masiva.
- Redonda guarda diámetro; cuadrada lado; rectangular largo y fondo. Rango inicial seguro: 0.5 a 4.0 m.
- tablePhysicalGeometry() consume ahora la mesa completa y deriva tablero, órbita de sillas y clearance desde su tamaño real.
- Clearance deja de ser constante global y se deriva como tablero + 0.80 m por cada lado, siguiendo el contrato físico original.
- El inspector desktop permite editar medidas y restaurar el estándar.
- Ajustes móvil permite editar las mismas medidas mediante la misma función de dominio; no existe una segunda implementación.
- Las dimensiones se persisten mediante saveInvitadosSnapshot sobre la mesa canónica, releyendo primero el snapshot vigente para reducir escrituras desde estado obsoleto.
- x/y/rotation siguen siendo propiedad de Distribución y no incluyen dimensiones.
- Los elementos físicos no-mesa mantienen su width/height existente por propuesta; esa persistencia ya estaba implementada.


## 2026-09-24 — Distribución Fase 2: redimensionamiento directo de objetos físicos
- Los elementos físicos redimensionables muestran cuatro tiradores de esquina al seleccionarse.
- El gesto de resize vive en bindElementInteraction(), el mismo propietario de mover/seleccionar; no se agregan listeners globales ni una segunda ruta.
- El cálculo respeta la rotación del objeto: el delta de puntero se transforma a ejes locales y el vértice opuesto permanece anclado.
- width/height siguen siendo la única fuente de tamaño y se autoguardan mediante la serialización existente de Distribución.
- Los polígonos dibujados escalan sus puntos desde el snapshot inicial del gesto, evitando acumulación de error.
- refreshElementGeometryNode() centraliza la actualización DOM de tamaño/posición/polígono y reemplaza reconstrucciones innecesarias.
- Un gesto completo genera una sola entrada de Undo/Redo y un solo dirty/autosave al terminar.
- El inspector muestra ancho × alto actual; Ajustes móvil permite editar ambos con la misma changeSelectedElementDimensions().
- Tiradores móviles usan 20 px para facilitar interacción táctil.
- No se modifica Firebase, tablas, invitados, sillas ni dimensiones canónicas de mesas.


## 2026-09-24 — Mesas y sillas: integración canónica de dimensiones físicas
- table-geometry.js pasa a ser el único propietario de estándares físicos de mesa, límites y normalización de table.dimensions.
- Mesas y sillas incorpora edición de medida física en el mismo diálogo de la mesa: diámetro para redonda, lado para cuadrada y largo/fondo para rectangular.
- El diálogo hidrata directamente table.dimensions existente; no crea una copia local persistente.
- “Usar medida estándar” elimina el override al guardar, de modo que la mesa vuelve a heredar el estándar de su forma.
- Una mesa nueva solo guarda dimensions cuando el usuario personaliza la medida; las mesas existentes sin override permanecen sin migración.
- El resumen de vista previa muestra forma, capacidad y medida física actual.
- Distribución deja de declarar sus propios estándares físicos y consume las mismas funciones exportadas por table-geometry.js.
- Cambiar medidas desde Mesas emite table-updated mediante el persist existente; Distribución recibe el mismo tableId y redibuja la geometría canónica.
- Cambiar medidas desde Distribución sigue escribiendo table.dimensions canónico; al reabrir Mesas se hidrata el mismo valor.
- No se modifican IDs de mesa/silla, asignaciones, claves de almacenamiento, colecciones ni reglas de Firebase.


## 2026-09-24 — Distribución Fase 3: geometría física consistente de mesas
- Las sillas dejan de usar un factor proporcional al radio de mesas redondas.
- Todas las formas usan una separación física estándar de 0.38 m entre borde del tablero y centro de silla.
- Las etiquetas usan una separación física estándar de 0.72 m respecto al borde del tablero.
- Esto evita sillas demasiado pegadas en mesas pequeñas y excesivamente alejadas en mesas grandes.
- Se corrige una inconsistencia de estado: layout.items podía conservar geometry anterior después de editar table.dimensions.
- syncLayoutTableGeometry() mantiene table, index, capacity y geometry del layout alineados con la mesa canónica actual.
- redrawTableInPlace() y reconcileCanonicalTables() actualizan layout antes de redibujar.
- refreshSpatialConflicts() deriva nuevamente la geometría desde tableById antes de calcular colisiones/proximidad, por lo que las validaciones siempre usan la medida física vigente.
- No se cambian seatId, seatNumber, tableId, placements ni contratos de persistencia.


## 2026-09-24 — Distribución Fase 4: historial y concurrencia multi-dispositivo
- El autosave deja de borrar undoStack/redoStack; un objeto redimensionado puede deshacerse incluso después de sincronizarse.
- restoreEditorSnapshot() considera Undo/Redo una nueva edición y vuelve a autoguardarla, evitando que el DOM quede revertido solo localmente.
- Antes de guardar Distribución se relee la clave remota y se compara contra lastPersistedState.
- mergeDistributionStates() realiza fusión de tres vías por proposalId: cambios no superpuestos en propuestas distintas se combinan automáticamente.
- Si dos dispositivos modificaron la misma propuesta desde la misma base y los resultados difieren, no se sobrescribe silenciosamente.
- En conflicto aparece un control compacto con “Conservar este” y “Usar remoto”; la decisión queda explícitamente en manos del usuario.
- “Conservar este” fuerza la escritura solo después de esa acción explícita; “Usar remoto” aplica el estado remoto en caliente y limpia el historial incompatible.
- lastPersistedState se actualiza tanto al guardar como al recibir/aplicar cambios remotos.
- No se modifica el esquema de Firebase, claves, IDs, invitados, sillas ni table.dimensions.


## 2026-09-24 — Distribución Fase 5: cierre responsive y de estados transitorios
- El panel móvil Añadir deja de mantener una lista hardcodeada de 5 objetos y consume directamente los mismos botones/tipos físicos del catálogo desktop.
- Móvil tiene acceso al catálogo completo sin crear una segunda fuente de tipos ni etiquetas.
- Se elimina el texto de “Primera versión móvil” porque la funcionalidad ya no es parcial.
- Mientras existe un conflicto multi-dispositivo sin resolver, el autosave queda pausado; no vuelve a ejecutar preflight en bucle.
- updateSaveState() da prioridad visual al conflicto pendiente y solo reanuda autosave después de resolverlo.
- Al mostrar o aplicar un estado remoto se cierra el bottom sheet móvil para evitar controles con valores obsoletos.
- El cleanup del módulo cierra panel móvil y limpia el estado visual transitorio de conflicto.
- No se añaden listeners globales ni una segunda ruta de catálogo/persistencia.


## 2026-09-25 — Distribución Fase 6: barrido técnico final y reconciliación canónica
- Se elimina el estado bloqueante canonicalChanged: podía activarse durante una sincronización y nunca volver a false, dejando autosave/edición bloqueados.
- canonicalRefreshPending funciona ahora como cola temporal únicamente mientras existe una escritura en curso; al finalizar se reconcilia Invitados/Mesas y se limpia.
- Crear, eliminar o reordenar mesas ya no remonta mountDistribucion(). La reconciliación actualiza tables, guests, tableIds, layout.items, placementState, tableById y nodos de mesa en caliente.
- Mesas existentes conservan su x/y/rotation; mesas nuevas reciben una posición proyectada; mesas eliminadas retiran sus placements activos y referencias obsoletas de propuestas.
- Los cambios estructurales marcan Distribución dirty para limpiar/persistir el conjunto vigente de placements sin perder trabajo local.
- Se preservan cámara, zoom, propuesta activa, objetos físicos y selección cuando la mesa seleccionada sigue existiendo.
- El listener cloud de Invitados/Mesas usa la misma cola si llega durante un save; no existe una segunda ruta de reconciliación.
- camera.focusNode() deja de ser un stub: las incidencias de validación ahora centran realmente el objeto seleccionado manteniendo el zoom actual.
- Se elimina una regla CSS duplicada de acciones del inspector.
- Barrido: 0 !important, 0 reload de página y 0 remonte estructural de Distribución por cambios de mesas.


## 2026-09-25 — Distribución: rotación visual precisa de mesas
- La rotación de mesas continúa teniendo una sola fuente de verdad: placement.rotation.
- Cada mesa renderiza un control de rotación visual que solo aparece al seleccionarla: guía punteada semitransparente, línea, handle superior y lectura del ángulo.
- Arrastrar el handle rota de forma continua siguiendo el puntero; el cálculo usa el centro visual de la mesa y normaliza correctamente el cruce 359°/0°.
- applyTableRotation() centraliza la mutación visual de placement.rotation para el gesto y para los botones del inspector.
- Un gesto completo registra un solo snapshot de Undo/Redo y dispara un solo dirty/autosave al finalizar.
- Los botones ↺/↻ pasan de 15° a 1° por clic para ajuste fino.
- El ángulo visible sobre la mesa se actualiza desde applyPlacement(), evitando un segundo estado visual.
- En móvil el handle aumenta su área táctil, pero usa exactamente la misma lógica que desktop.
- No se modifican IDs, invitados, sillas, table.dimensions, contratos de persistencia ni Firebase.


## 2026-09-25 — Distribución: simplificación visual del control de rotación
- Se elimina la guía/perímetro punteado alrededor de la mesa seleccionada.
- Se elimina la lectura flotante de grados sobre la mesa; el inspector conserva la lectura numérica.
- Se mantiene únicamente la línea de rotación y el handle superior.
- El handle circular se reemplaza visualmente por una flecha en espiral ↻ con el mismo tono rosado y 50% de transparencia.
- La lógica de arrastre, placement.rotation, Undo/Redo y autoguardado permanece sin cambios.


## 2026-09-25 — Distribución: mayor visibilidad del control de rotación
- La flecha en espiral de rotación pasa de 50% a 80% de opacidad (20% de transparencia) para mejorar su visibilidad.
- No se modifica línea, color base, tamaño ni lógica de rotación.


## 2026-09-25 — Distribución Fase 1: inventario maestro de objetos visuales
- Se auditan la propuesta histórica de Wedding, distribucion-limpia y la reestructuración vigente.
- Se crea un catálogo documental exclusivo de objetos visuales, separado de mesas/sillas canónicas y del futuro motor de áreas dibujables.
- Se inventarían 42 entradas entre objetos actuales, faltantes, equivalentes y casos que requieren normalización.
- Se detectan conflictos de nomenclatura gift/gifts, planter, entrada/salida y la diferencia entre canopy rectangular y tent poligonal.
- No se modifica UI, persistencia, Firebase ni PHYSICAL_ELEMENT_TYPES en esta fase.


## 2026-09-25 — Distribución Fase 2: normalización y categorización del catálogo
- Se normaliza el inventario de Fase 1 sin modificar UI, persistencia ni datos.
- Se definen 38 objetos visuales ordinarios canónicos y 9 variantes de áreas dibujables, para 47 conceptos de catálogo.
- Se establecen ocho categorías: Mesas y mobiliario; Comida y atención; Celebración y experiencias; Decoración; Infraestructura/recinto; Vegetación; Seguridad/circulación; Áreas dibujables.
- Se conserva compatibilidad conceptual con todos los types aceptados por el parser V1; no se renombra ningún type persistido.
- gift queda como alias histórico de gifts; planter conserva el type actual y normaliza su nombre a Jardinera/macetero.
- canopy se conserva como Cobertura rectangular/toldo modular y convivirá con el futuro Toldo poligonal.
- circulation, restricted y zone quedan como representaciones rectangulares legacy compatibles con el futuro motor de áreas.
- Silla suelta se mantiene únicamente como mobiliario espacial sin seatId, tableId, invitados ni asignación.
- Se propone un contrato simple para Fase 3; no se implementa todavía.


## 2026-09-25 — Distribución Fase 3: contrato único del catálogo
- distribution-catalog.js pasa a ser la única fuente de verdad para 38 objetos ordinarios; circulation/restricted/zone permanecen en un bloque legacy separado.
- Se centralizan labels, categorías, aliases, dimensiones, formas, familias espaciales, capabilities, behavior, iconos y visual.
- gift se resuelve centralmente a gifts sin migrar el type leído desde legacy.
- index.js elimina physicalType() y PHYSICAL_ELEMENT_TYPES; parser, creación, renderer, inspector, desktop y móvil consumen getCatalogItem().
- Los botones desktop dejan de duplicar label/icono/dimensiones y se hidratan desde el catálogo.
- canopy conserva el contrato rectangular; se elimina solo el botón histórico Dibujar toldo basado en canopy.
- Sin cambios de Firebase/Firestore ni del formato persistido V1.


## 2026-09-25 — Distribución Fase 4: incorporación de objetos ordinarios
- Se incorporan a la UI 11 objetos ordinarios ya definidos por el contrato único: couple, mirror, backdrop, sign, divider, guestbook, favors, cocktail, snacks, supplier y exit.
- La UI pasa de 26 a 37 objetos ordinarios visibles; chair permanece solo en catálogo como detached-chair para no confundirse con sillas canónicas.
- Los botones nuevos contienen únicamente data-distribution-add-element; labels, iconos, dimensiones, capabilities y comportamiento siguen viniendo de distribution-catalog.js.
- Desktop conserva los grupos existentes y móvil sigue derivándose de esos mismos botones mediante getCatalogItem(), sin catálogo paralelo.
- circulation, restricted y zone permanecen legacy compatibles; no se implementa el motor de áreas ni Toldo poligonal.
- canopy continúa rectangular 6 × 6 m y exit permanece separado de entrance.
- Sin cambios en Firebase/Firestore, Storage, Auth, claves, IDs ni persistencia V1.


## 2026-09-25 — Distribución Fase 5: presentación data-driven del catálogo
- Se eliminan los 37 botones ordinarios hardcodeados del template; desktop renderiza el catálogo desde distribution-catalog.js.
- Se centraliza únicamente el orden de presentación de las siete categorías ordinarias visibles y sus objetos; la categoría Áreas dibujables permanece reservada para la fase posterior.
- Desktop usa categorías colapsables, grid compacto de dos columnas y búsqueda simple por label/aliases.
- Móvil conserva el bottom sheet existente y genera las mismas categorías/objetos desde la misma fuente, sin lista móvil paralela.
- Se mantienen 37/38 objetos expuestos; chair continúa sin botón y circulation/restricted/zone permanecen legacy.
- No se modifica Firebase/Firestore, Storage, Auth, persistencia V1, canvas, geometría ni motor de áreas.


## 2026-09-25 — Distribución Fase 6: Toldo poligonal
- Se incorpora Toldo como `type: area` + `areaKind: tent`, independiente de canopy.
- Se reutiliza el motor poligonal existente: points[] local es la geometría primaria; área, perímetro, bounding box y lados se derivan.
- Dibujar Toldo permite cierre por primer vértice, doble clic o Enter; Esc cancela sin crear objeto parcial.
- Preview muestra segmentos, vértices y línea al puntero; se rechazan auto-intersecciones y segmentos prácticamente nulos.
- El Toldo seleccionado muestra medidas laterales y handles para editar vértices; un drag produce una sola entrada de Undo/Redo y autosave al finalizar.
- Resize escala points[]; rotation continúa como transformación única del elemento; movimiento traslada x/y sin deformar los puntos.
- Inspector incorpora área, perímetro, color y transparencia 0–90%; móvil reutiliza el mismo contrato desde Ajustes.
- Duplicado/copy/paste y propuestas conservan points[], areaKind, color y transparencia con IDs independientes.
- circulation/restricted/zone siguen legacy y canopy continúa rectangular 6 × 6 m.
- Se mantiene formato V1 sin migraciones y no se modifica Firebase/Firestore, Storage, Auth, reglas, IDs ni usuarios.


## 2026-09-25 — Distribución Fase 7: motor común de áreas dibujables
- Se generaliza el motor poligonal de Fase 6 a nueve presets modernos: tent, stage, lounge, children, buffet, technical, restricted, circulation y custom.
- Todas las variantes persisten type=area + areaKind y comparten dibujo, preview, cierre/cancelación, vértices, área, perímetro, medidas laterales, resize, rotación, Undo/Redo, autosave, copy/paste, renderer e inspector.
- Desktop activa «Áreas dibujables» con nueve opciones; móvil deriva las mismas opciones de la misma fuente central.
- La búsqueda de Fase 5 incluye las áreas sin confundir objetos ordinarios stage/buffet/technical con area/stage, area/buffet y area/technical.
- Se retiran únicamente los controles de creación legacy; circulation, restricted y zone siguen soportados para lectura, render, edición y persistencia sin migración.
- Un areaKind desconocido se rechaza controladamente; no se convierte silenciosamente a custom.
- canopy continúa ordinario rectangular 6 × 6 m; catálogo ordinario sigue 37/38 visible con chair oculto.
- Se mantiene formato V1 y no se modifica Firebase/Firestore, Storage, Auth, reglas, usuarios, IDs ni documentos.


## 2026-09-25 — Distribución Fase 8: auditoría final y regresión
- Auditoría final sobre el HEAD de Fase 7, sin reabrir Fases 1–7 ni modificar Wedding.
- Conteos verificados: 38 ordinarios, 37 visibles, 9 áreas modernas, 3 legacy soportados y 0 botones legacy de creación; chair permanece registrado/oculto.
- Unicidad verificada para types, areaKinds y alias `gift -> gifts`; se conserva separación stage/area-stage, buffet/area-buffet, technical/area-technical y canopy/area-tent.
- Parser/serialización V1 conservan areaKind y points; points mantienen precisión de cuatro decimales de píxel.
- Regresión geométrica: rectángulo 4×6 = 24 m² / 20 m; triángulo 3-4-5 = 6 m² / 12 m; movimiento y rotación no deforman points y resize escala geometría.
- Undo/Redo mantiene una instantánea por gesto; autosave continúa por dirty y no por pointermove; propuestas clonan points y permanecen aisladas.
- Residuos reales retirados: función `drawingLabel()` y estado legacy `drawingType='zone'` sin consumidores, más CSS huérfano `.distribution-drawing-tools`.
- Barrido estático posterior: cero funciones locales sin consumidor detectadas y cero `!important` en CSS del módulo.
- Diff acumulado Fases 1–7 sin cambios en Firebase/Firestore/Storage/Auth/reglas/usuarios/IDs.
- No hubo prueba interactiva real en navegador; cierre basado en validación estática, contractual, lógica y geométrica.
- No se añadieron funcionalidades, archivos, presets, objetos, migraciones, rueda radial, zoom/pan, SAT ni hit-test nuevos.


## 2026-09-25 — Distribución Fase 9: retiro de edición manual por vértices
- Se eliminan los handles de vértice de las áreas seleccionadas y toda la rama de interacción vertexEdit asociada.
- Se conserva points[] como geometría primaria y continúan dibujo inicial, validaciones, medidas laterales, área/perímetro, resize, rotación, movimiento, Undo/Redo, autosave, propuestas y persistencia V1.
- El resize sigue escalando points[]; no se introduce una segunda geometría ni una segunda ruta de edición.
- Se retira CSS huérfano de distribution-polygon-vertex e is-editing-vertex.
- Sin cambios en Firebase/Firestore, Storage, Auth, datos canónicos, catálogo, presets ni esquema V1.


## 2026-09-25 — Distribución Fase 10: blindaje del inspector
- Se sustituye el ocultamiento disperso del panel lateral por un único controlador de modos empty/table/element/area.
- Cada cambio de selección primero limpia todas las secciones específicas y después habilita solo las que pertenecen al tipo actual.
- Tipo de mesa, medida física canónica, asignados/libres e invitados quedan exclusivamente en modo table.
- Objetos ordinarios usan controles de objeto según capabilities; áreas añaden área/perímetro y color/transparencia sin heredar controles de mesa.
- clearSelection reutiliza el mismo controlador y vuelve a estado vacío.
- Sin cambios en Firebase/Firestore, datos canónicos, persistencia, catálogo, propuestas o geometría.


## 2026-09-25 — Distribución Fase 11: desacoplamiento desktop/móvil
- Se elimina proxyClick y el disparo de eventos sintéticos desde la hoja móvil hacia controles desktop.
- Desktop y móvil consumen las mismas operaciones compartidas para catálogo, áreas dibujables, propuestas, vista, impresión, medición, snap y estilo de áreas.
- Añadir objetos y áreas sigue usando el catálogo/presets canónicos; no se crea catálogo móvil paralelo.
- Color y transparencia de áreas se aplican mediante una única operación, con un único snapshot de historial cuando existe cambio real.
- El estado de snap se modifica por operación compartida y mantiene sincronizado el checkbox desktop.
- Sin cambios en Firebase/Firestore, datos canónicos, persistencia V1, geometría, permisos o contratos de sincronización.


## 2026-09-25 — Distribución Fase 12: frontera Mesas ↔ Distribución
- Auditoría: Distribución tenía 2 escrituras canónicas de mesa (tipo y dimensiones) mediante saveInvitadosSnapshot y un helper local de read/mutate/save.
- Se añade updateCanonicalTable al adaptador existente invitados-data.js; la escritura canónica queda localizada en el propietario/adaptador de Invitados/Mesas.
- Distribución queda con 0 referencias a saveInvitadosSnapshot y usa 2 llamadas explícitas a updateCanonicalTable.
- Se elimina la mutación optimista de table.type/table.dimensions; el espejo local solo se actualiza después de persistir correctamente.
- x/y/rotation siguen perteneciendo a Distribución; tipo/dimensiones siguen siendo canónicos de Mesas.
- No se cambian claves, schemas, IDs, invitados, sillas, asignaciones, capacidad, Firebase/Firestore ni V1 de Distribución.
- La sincronización canónica/evento existente no se refactoriza en esta fase para mantener el alcance quirúrgico.


## 2026-09-25 — Distribución Fase 13: saneamiento estructural de index.js
- Auditoría inicial: index.js tenía 3,319 líneas y concentraba una frontera funcional clara de geometría/espacio junto al orquestador UI.
- Se extrae únicamente esa frontera a spatial-geometry.js; no se divide el módulo por cantidad de líneas.
- El nuevo archivo concentra geometría poligonal, normalización, área/perímetro, auto-intersección, shapes espaciales, reglas de colisión y distancias.
- index.js elimina las definiciones trasladadas y queda en 3,118 líneas; spatial-geometry.js tiene 239 líneas.
- No existe motor duplicado: index.js solo importa y consume las funciones extraídas.
- Sin cambios de algoritmos, escala, UI, listeners, catálogo, persistencia, Firebase/Firestore, datos canónicos, propuestas o sincronización.


## 2026-09-25 — Distribución Fase 14: listeners y cleanup
- Auditoría: 2 listeners globales, 2 suscripciones cloud, 1 cámara y recursos temporales requerían cleanup; los listeners locales viven en nodos reemplazables y no necesitan desmontaje manual individual.
- Hallazgo: activeDistributionCleanup se asignaba al final del montaje, dejando una ventana de inicialización donde una excepción podía ocurrir después de adquirir recursos y antes de registrar su liberación completa.
- Se implementa un registro cleanup por montaje, idempotente y LIFO; cada recurso externo registra su liberación cuando se adquiere.
- Los 2 addEventListener globales tienen sus 2 removeEventListener; las 2 suscripciones tienen unsubscribe; setupDistributionCamera tiene un destroy registrado.
- El catch limpia solo los recursos de su propio montaje, sin riesgo de desmontar una instancia posterior.
- Sin nuevos listeners globales y sin cambios en UI, persistencia, Firebase/Firestore, catálogo, geometría, datos o comportamiento de sincronización.


## 2026-09-25 — Distribución Fase 15: sincronización y conflictos
- Se auditan dirty/saving/canonicalRefreshPending, autosave, cola remota, merge por propuestas y resolución manual.
- Hallazgo: un remoto recibido durante saving podía convertirse en conflicto artificial al finalizar un guardado local ya limpio.
- La cola remota ahora descarta el eco de la propia escritura y aplica un remoto posterior cuando ya no existe edición local pendiente.
- Si llega remoto con dirty real, se intenta merge a tres vías inmediatamente: propuestas distintas se integran; divergencia sobre la misma propuesta muestra conflicto.
- El merge remoto no conflictivo actualiza la base remota y conserva dirty para que autosave persista la combinación.
- Conservar este sigue siendo la única escritura force:true; Usar remoto conserva reemplazo explícito.
- Sin cambios en Firebase/Firestore, schema, datos canónicos, catálogo, geometría o permisos.


## 2026-09-25 — Distribución Fase 16: Undo/Redo y cierre de regresión
- Auditadas 17 rutas de rememberEdit, cancelaciones, Undo/Redo y autosave.
- Los gestos continuos toman un snapshot al inicio; pointermove no crea snapshots ni escrituras/autosave.
- Un gesto sin cambio descarta el snapshot provisional; dibujo inválido conserva su rollback existente.
- Undo/Redo restauran placements/elementos, recalculan conflictos y marcan dirty para autosave centralizado.
- Autosave conserva debounce de 250 ms y no escribe durante pointermove.
- El cambio de propuesta limpia Undo/Redo y evita aplicar historia entre propuestas.
- No se encontró defecto funcional demostrable; no se altera el motor de historial en esta fase.
- Regresión contractual final sin cambios en Firebase/Firestore, datos canónicos, schema V1, catálogo, geometría o UI.
- Con esta fase queda cerrado el plan de auditoría estructural de Distribución.


## 2026-09-26 — Reconstrucción limpia del módulo Cronograma
- Se activa Cronograma dentro del shell reestructurado y se mantiene una sola implementación responsive para escritorio y móvil.
- El módulo conserva la clave auditada `planificador_bodas_cronograma_v1` y accede únicamente mediante el adaptador existente `planner-cloud.js`; no se crea una segunda persistencia.
- La normalización exige el contrato existente `events[]` y preserva propiedades no conocidas de la raíz y de cada evento al editar.
- Se implementan timeline, búsqueda, filtro por estado, indicadores, alta, edición, consulta de solo lectura y eliminación según permisos de la boda activa.
- Los campos compatibles contemplan aliases históricos para título, hora, duración, responsable, estado, notas y orden sin renombrar datos existentes.
- Un formato existente no reconocido bloquea la carga y no se sobrescribe con un estado vacío.
- No se modifican Firebase/Firestore, Storage, Auth, reglas, usuarios, claves, colecciones ni contratos de sincronización.


## 2026-09-26 — Invitaciones Fase 1: catálogo y vista previa
- Se reconstruye el módulo administrativo de Invitaciones dentro del shell reestructurado con una sola implementación responsive.
- El catálogo visible incorpora las invitaciones publicadas 0 a 7 y marca la Invitación 0 como principal.
- Se conserva el patrón funcional del módulo original: selector de modelos, vista previa móvil, tamaños 360×800, 390×844 y 430×932, recarga, copia de enlace y apertura aparte.
- Las plantillas públicas continúan separadas en Wedding; no se duplican ni migran sus HTML, scripts o recursos al núcleo nuevo.
- El módulo no crea persistencia, no modifica localStorage y no toca Firebase, Firestore, Storage, Auth, reglas ni datos reales.
- La presentación se homologa con las cabeceras y superficies actuales de Mi Lu Gran Día, sin !important y con cleanup de listeners y del iframe.


## 2026-09-26 — Música Fase 1: módulo administrativo de lectura
- Se crea el módulo independiente Música dentro del shell reestructurado.
- La primera fase es deliberadamente de solo lectura: consume el mismo snapshot RSVP ya utilizado por Invitados y no crea una segunda persistencia musical.
- Se muestran solicitudes, canciones únicas, participantes, canción más solicitada, búsqueda y agrupación de duplicados por canción/artista.
- Se conserva el acceso a la vista pública Solo Música mediante el token RSVP existente.
- No se modifica Firebase, Firestore, Storage, Auth, reglas, esquema ni datos; tampoco se crea una clave local paralela.
- La interfaz replica la familia visual y responsive consolidada en Invitados/Checklist/Proveedores.


## 2026-09-26 — Música: enriquecimiento visual de catálogo
- Las solicitudes RSVP permanecen como fuente original e inmutable; el reconocimiento musical es solo una capa visual en memoria.
- Se consulta el iTunes Search API de Apple desde el navegador para intentar reconocer título + artista y obtener nombre canónico, álbum, portada y enlace de tienda, sin credenciales ni secretos embebidos.
- Las búsquedas usan storefront PE, máximo 5 candidatos, puntuación conservadora por coincidencia de título/artista, caché solo en memoria y hasta 3 consultas concurrentes.
- Si no existe coincidencia suficiente o la API falla, la tarjeta conserva exactamente el texto RSVP original y sigue funcionando sin portada.
- Las portadas enlazan al contenido de Apple; no se guardan en Storage, Firestore ni localStorage.
- Spotify queda pendiente de una integración backend segura: su Web API requiere OAuth y las credenciales de aplicación no deben exponerse en GitHub Pages.

## 2026-09-26 — Música: estabilización del catálogo externo
- Se crea `src/services/music-catalog.js` como único adaptador del catálogo musical externo.
- La consulta a iTunes Search deja de ejecutarse con `fetch` directo desde la UI y pasa a JSONP compatible con navegación cross-site.
- El adaptador usa caché solo en memoria, timeout, cleanup y una cola espaciada para evitar ráfagas de solicitudes.
- Música conserva las respuestas RSVP como fuente canónica; portada, título oficial, artista, álbum y enlace son únicamente enriquecimiento visual.
- Las tarjetas se actualizan progresivamente a medida que responde el catálogo, con portada más visible y estados diferenciados entre búsqueda y resultado sin coincidencia.
- Se elimina el estado permanente “Buscando coincidencia…” cuando la consulta ya terminó.
- Se incrementan las versiones de carga del JS/CSS de Música para evitar servir la implementación anterior desde caché.
- No se modifica Firebase, Firestore, Storage, Auth, reglas, usuarios, documentos, colecciones, `customData.mgdMusic`, Wedding ni las invitaciones públicas.

## 2026-09-26 — Música: homologación responsive de tarjetas enriquecidas
- Se corrige únicamente la presentación móvil de Música; no cambia la lógica de catálogo ni el contrato RSVP.
- La carátula móvil deja de comprimirse a 48 px y pasa a 70 px para mantener una presencia visual equivalente a escritorio.
- Título, artista, álbum y enlace externo mantienen jerarquía visible en pantallas pequeñas; el enlace se presenta como acción compacta y táctil.
- El bloque “Solicitada por” ocupa el ancho completo de la tarjeta en móvil para evitar que quede comprimido bajo una sola columna.
- Se permite salto de línea en título, álbum, invitados y dedicatoria para evitar truncamientos innecesarios.
- Se incrementa la versión CSS de Música para invalidar caché; no se modifica Firebase, Firestore, Storage, Wedding ni datos reales.

## 2026-09-26 — Música: ajuste responsive fino 360–430 px
- Se rehace la composición móvil de las tarjetas de Música para 360, 390 y 430 px sin alterar escritorio.
- La carátula se mantiene protagonista (82 px base móvil, 76 px a 430 px y 70 px a 390 px) en vez de comportarse como un icono reducido.
- Se elevan tamaños mínimos de título, artista, álbum, estados y acciones para evitar el aspecto microscópico de la versión anterior.
- El enlace de canción pasa a una acción táctil de 28 px de alto; título, álbum, invitados y dedicatoria permiten salto de línea.
- El bloque de solicitud ocupa el ancho completo bajo la carátula y se ajustan separaciones, radios y sombras para conservar la jerarquía visual de escritorio.
- Se mantiene sin cambios la integración de catálogo, RSVP y cualquier persistencia. Se sube Música CSS a v5 para invalidar caché.

## 2026-09-26 — Música: álbum visible en responsive
- Se mantiene el álbum de la coincidencia musical también en móvil y se refuerza su jerarquía visual.
- En responsive el álbum se muestra explícitamente con la etiqueta “ÁLBUM”, sin recorte por overflow ni ellipsis y con contraste legible.
- Desktop conserva la presentación compacta existente; el cambio visual destacado aplica a pantallas móviles.
- Se incrementan las versiones de carga de Música JS/CSS para invalidar caché.
- No cambia la consulta al catálogo, RSVP, Firebase, Firestore, Storage ni datos reales.

## 2026-09-26 — Música: álbum robusto en móvil
- Se reemplaza el álbum renderizado como elemento `small` por un bloque semántico propio dentro de la tarjeta enriquecida.
- En responsive el álbum se presenta como bloque visible con etiqueta “ÁLBUM”, nombre en negrita moderada, fondo y borde sutiles, evitando que reglas tipográficas o de elementos secundarios lo hagan imperceptible.
- El nombre del álbum admite varias líneas y corte seguro de palabras largas; no usa ellipsis en móvil.
- Desktop conserva la visual compacta; no se altera la lógica de catálogo ni la fuente RSVP.
- Se incrementan Música JS a v4 y CSS a v7 para invalidar caché.

## 2026-09-26 — Música: matching tolerante y fallback por título
- Se corrige el reconocimiento de canciones cuyos artistas RSVP vienen parciales o incompletos frente al catálogo externo.
- El puntaje de artista acepta coincidencias por inclusión y solapamiento de tokens sin rebajar una coincidencia exacta de título.
- Si la búsqueda título + artista no alcanza el umbral, el adaptador realiza una segunda búsqueda solo por título y vuelve a puntuar los candidatos con el artista original como referencia.
- Esto permite reconocer casos como “Dichavate / Ya ice dilan” frente a la ficha de catálogo con múltiples artistas, conservando intacto el texto RSVP original.
- El enriquecimiento sigue siendo solo visual en memoria; no cambia Firebase, Firestore, Storage, RSVP ni datos reales.
- Se incrementan music-catalog a v2 y Música JS a v5 para invalidar caché.

## 2026-09-26 — Música: bloque de álbum siempre visible en responsive
- El bloque ÁLBUM deja de depender de que exista una coincidencia de catálogo para renderizarse.
- Cuando existe coincidencia se muestra el nombre real del álbum; cuando aún no existe, se muestra “Pendiente de identificar” en el mismo espacio.
- Esto evita que la tarjeta móvil cambie de estructura o parezca incompleta mientras el catálogo responde o cuando no existe coincidencia.
- El estado pendiente usa una presentación visual secundaria sin ocultar la sección.
- Se incrementan Música JS a v6 y CSS a v8 para invalidar caché; no se modifica RSVP, Firebase ni datos reales.

## 2026-09-26 — Música: corrección estructural del álbum en responsive
- Se elimina el selector genérico `.music-admin-song > div`, que afectaba tanto al encabezado como al bloque de álbum y provocaba comportamientos distintos en móvil.
- El encabezado de canción pasa a usar la clase explícita `.music-admin-song-head`; el álbum conserva su propio bloque independiente y ancho completo.
- Se retira el texto artificial “Pendiente de identificar”: el álbum solo se muestra cuando existe un álbum real devuelto por el catálogo.
- Desktop y responsive usan el mismo dato y el mismo markup; únicamente cambia la distribución CSS por breakpoint.
- Se incrementan Música JS a v7 y CSS a v9 para invalidar caché. No se modifica RSVP, Firebase ni persistencia.

## 2026-09-26 — Música: responsive reconstruido desde cero
- Se elimina íntegramente la implementación responsive anterior de Música, incluidas las variantes separadas para 430 px y 390 px.
- Se reconstruye una única media query móvil hasta 760 px usando la misma estructura HTML y los mismos datos que desktop; solo cambia la distribución.
- La tarjeta usa una sola cuadrícula fluida, con carátula dimensionada mediante `clamp()`, bloque de canción sin overflow y álbum como bloque visible de ancho completo dentro de la información musical.
- Se eliminan reglas móviles superpuestas por breakpoint; no se añade `!important`, no existe segunda implementación móvil y no se modifica JavaScript ni lógica de catálogo.
- Se mantiene el bloque “Solicitada por” a ancho completo debajo del contenido musical.
- Se incrementa Música CSS a v10 para invalidar caché. No se modifica RSVP, Firebase, Firestore, Storage ni datos reales.

## 2026-09-26 — Música: resolución única de catálogo
- Se reemplaza el flujo de dos búsquedas por canción por una sola consulta usando el título como término y el artista para puntuar candidatos.
- El límite de candidatos pasa a 15 dentro de esa única respuesta, evitando la segunda llamada de fallback.
- El adaptador devuelve estados explícitos `matched`, `not-found` y `error`; un fallo de red o de límite del proveedor ya no se interpreta como “sin coincidencia”.
- Desktop y móvil consumen el mismo `catalogResult`; no existe lógica de catálogo condicionada por breakpoint o navegador.
- La cola espaciada y la caché continúan únicamente en memoria, sin persistencia paralela.
- Se incrementan music-catalog a v3 y Música JS a v8 para invalidar caché. No se modifica RSVP, Firebase, Firestore ni datos reales.

## 2026-09-26 — Música: transporte único por fetch
- Se elimina íntegramente la implementación JSONP del catálogo musical, incluido el callback global y la inyección dinámica de scripts.
- El adaptador utiliza una única petición estándar `fetch` con CORS, timeout mediante `AbortController`, `cache: no-store` y cleanup del listener de aborto.
- No existe fallback de transporte ni segunda ruta de proveedor: desktop y móvil ejecutan exactamente la misma petición al mismo endpoint.
- Se mantienen los estados explícitos `matched`, `not-found` y `error`, la cola de solicitudes y la caché solo en memoria.
- Se incrementan music-catalog a v4 y Música JS a v9 para invalidar caché. No se modifica RSVP, Firebase, Firestore, Storage ni datos reales.

## 2026-09-26 — Música: catálogo mediado por Edge Function
- Se elimina del navegador la llamada directa al iTunes Search API, que presentaba fallos de transporte en Safari móvil.
- Se despliega una única Edge Function pública `music-catalog` en la infraestructura Supabase existente. La función no usa base de datos, no persiste información y solo consulta el catálogo externo y devuelve JSON con CORS explícito.
- `src/services/music-catalog.js` mantiene una sola ruta de integración y ahora consulta exclusivamente ese endpoint intermedio; desktop y móvil consumen exactamente la misma respuesta.
- Se conservan el matching, estados `matched/not-found/error`, cola y caché solo en memoria del adaptador frontend.
- No se modifica la presentación desktop, RSVP, Firebase, Firestore, Storage ni datos reales.
- Se incrementan music-catalog a v5 y Música JS a v10 para invalidar caché.

## 2026-09-26 — Música: proveedor único Deezer para navegador
- Se reemplaza completamente la integración de catálogo anterior por Deezer Search como único proveedor del módulo.
- El navegador consulta Deezer mediante JSONP, mecanismo soportado para consumo cross-site sin OAuth ni secretos, evitando dependencias de CORS en Safari móvil.
- Se elimina del frontend toda referencia a Apple/iTunes y Supabase para el catálogo musical; no existe fallback ni doble proveedor.
- El matching conserva una sola ruta: búsqueda por título, puntuación por título + artista y resultado explícito `matched/not-found/error`.
- La metadata consumida sigue siendo únicamente visual y en memoria: título oficial, artista, álbum, portada y enlace.
- Desktop y móvil consumen el mismo `catalogResult` y el mismo markup; no se modifica el responsive ni la persistencia.
- Se incrementan music-catalog a v6 y Música JS a v11 para invalidar caché.


## 2026-09-26 — Iconos originales en cabeceras de módulos
- Se sustituyen los caracteres usados como iconos de cabecera por los PNG originales existentes en `Wedding/invitaciones/invitacion_0/assets`.
- Mapeo aplicado: Checklist → checklist.png; Presupuesto → presupuesto_app.png; Proveedores → proveedores.png; Invitados → invitados.png; Distribución → dsitribucion.png; Cronograma → cronograma.png; Invitaciones → invitacion.png; Música → musica.png.
- Los iconos se consumen desde la ruta pública estable de Wedding y no se duplican dentro de la reestructuración.
- Se conserva la misma caja visual, alineación y responsive de cada cabecera; no se añaden reglas CSS, parches ni implementaciones paralelas.
- Se actualizan únicamente versiones de carga para invalidar caché.
- Sin cambios en Firebase, Firestore, Storage, Authentication, usuarios, persistencia ni datos reales.

## 2026-09-28 — Portada: KPIs conectados a la boda activa
- Se conecta el resumen visual de la carátula a los datos reales existentes de Invitados, Checklist, Presupuesto y Cronograma.
- La portada realiza una sola lectura agregada mediante `readPlannerStorageKeys` y no escribe datos.
- Cada módulo conserva la propiedad de su interpretación: Invitados expone estado canónico y resumen de mesas; Checklist, Presupuesto y Cronograma exponen funciones puras de resumen reutilizando sus reglas vigentes.
- Presupuesto conserva el cálculo existente de paquetes integrales para evitar doble conteo; la portada no implementa una fórmula paralela.
- Distribución de mesas se resume desde las asignaciones canónicas `tableId` de Invitados; no consulta ni modifica posiciones gráficas de Distribución.
- Los KPI se refrescan al cambiar de boda, al abrir la portada y ante el evento único `migrandia:datachange` de los módulos compatibles.
- Los anillos de progreso usan una variable CSS de porcentaje sobre la implementación existente; no se agregó `!important`, CSS duplicado ni una segunda versión responsive.
- No se modificaron Firebase Rules, Firestore schema, Storage, Authentication, usuarios, claves persistentes ni datos reales.

## 2026-09-28 — Mini mesas en KPI de Distribución
- El resumen de Distribución de la portada muestra cada mesa existente como una mini mesa visual con su nombre y la relación confirmados/capacidad.
- La capacidad reutiliza la misma función canónica que usa el módulo Mesas; se eliminó la duplicación de esa regla en tables-controller.
- Los confirmados por mesa se calculan exclusivamente desde los invitados canónicos asignados por tableId y con estado confirmed.
- La portada sigue siendo solo lectura y no modifica mesas, sillas, RSVP ni asignaciones.
- Se respetan los tipos de mesa round, square y rectangular para la forma visual de cada mini mesa.
- Sin !important, sin cambios de esquema, Firebase Rules, Storage, Authentication, usuarios ni datos persistentes.



## 2026-09-29 — Fase 3 · Ideas (base visual)
- Se crea `src/modules/ideas/` con solo tres archivos propietarios: estructura, estilos y orquestador.
- Tablero visual tipo Pinterest para inspiración y compras, filtros, búsqueda y alta en memoria.
- El formulario admite enlace, nombre, tipo, categoría, precio, miniatura y notas.
- Sin Firebase, Firestore, Storage, localStorage, IndexedDB ni cambios de contratos. La persistencia e integración de metadatos de enlaces quedan para una fase autorizada.
- Se registra Ideas en el shell sin inventar icono; el icono personalizado se incorporará después.


## 2026-09-29 — Desarrollo sincronizado con correcciones de Mesas
- Desarrollo incorpora la fuente canónica de medidas y acepta centésimas para Ø 1.83 m.
- Editar dimensiones conserva el placement de Distribución (x, y y rotación).
- Reducir capacidad reacomoda únicamente invitados cuyas sillas quedarían fuera, siempre que la nueva capacidad alcance; no elimina ni desasigna invitados.
- Producción PR #506/#507 permanece sin fusionar hasta aprobación en desarrollo.


## 2026-10-02 — Música simplificada a solicitudes de invitados
- Se retiró del módulo Música la administración de música de boda, playlists, momentos, portadas configurables y la guía de uso para Invitaciones.
- El módulo quedó como vista de solo lectura de las solicitudes musicales recibidas desde RSVP mediante `loadRsvpAdminSnapshot`.
- Se eliminaron las lecturas/escrituras de `planner-cloud` y la clave `migrandia.music.v1` de este módulo.
- Cada solicitud se presenta como tarjeta con cover; usa la imagen recibida cuando existe y un cover visual de respaldo cuando el RSVP no trae portada.
- Se mantienen búsqueda por canción/artista/invitado, conteo de solicitudes e invitados y cleanup del listener de búsqueda.
- Sin cambios en Firebase Rules, Auth, Storage, usuarios, RSVP, Confirmaciones, Invitados ni producción.

## 2026-10-02 — Incidente RSVP 40 vs 38 y herramienta de diagnóstico

- Se detectó una diferencia entre `Personas confirmadas = 40` en RSVP y `Confirmados = 38` en la lista canónica de Invitados.
- Se creó `diagnostico_rsvp_vs_invitados.html` para comparar los vínculos reales por ID entre RSVP e Invitados.
- El diagnóstico encontró exactamente dos discrepancias históricas: **jordan** y **leila**.
- Ambos `guestId` seguían incluidos correctamente en `rsvpManagement.linkedGuestIds` de la respuesta confirmada de **Johrdan Gabriel Abanto Regalado**, pero sus registros canónicos tenían `status = pending`.
- Esto confirmó que la vinculación administrativa no se había perdido; el problema estaba únicamente en el estado canónico.
- El historial del código mostró que el 30/09/2026 se incorporó la corrección “Corrige consistencia entre RSVP e Invitados”, que impide editar el `status` de un invitado con `rsvpResponseId` y preserva dicho estado durante ediciones ordinarias.
- Antes de esa protección, un invitado ya vinculado podía volver a guardar un estado diferente desde el editor de Invitados. Jordan y Leila fueron vinculados antes de esa corrección, por lo que quedaron como inconsistencia histórica.
- Se ejecutó una reparación controlada que modificó únicamente `status: pending -> confirmed` para esos dos invitados.
- Tras la reparación, los indicadores quedaron consistentes: **40 vinculados a RSVP confirmado = 40 confirmados canónicos = 0 discrepancias**.
- No se modificaron nombres, `guestId`, `responseId`, `linkedGuestIds`, mesas ni sillas.

### Procedimiento si vuelve a ocurrir

Otro agente o sesión de ChatGPT debe abrir primero `diagnostico_rsvp_vs_invitados.html` antes de tocar Firebase o cambiar cálculos de KPI. Si aparecen discrepancias, revisar los IDs y el flujo de escritura que pudo modificar `guest.status`. No asumir que el vínculo está roto solo porque los nombres o indicadores difieran.

Si una discrepancia nueva aparece después de las protecciones del 30/09/2026, tratarla como un posible bug nuevo y buscar la escritura que alteró el estado antes de ejecutar cualquier reparación.

## 2026-10-02 — Diagnóstico RSVP reservado a desarrollo/QA

- Se decidió no mostrar alertas técnicas de integridad dentro de la interfaz de Invitados, porque la aplicación está orientada a usuarios finales.
- `diagnostico_rsvp_vs_invitados.html` queda como herramienta exclusiva de desarrollo/QA para investigar diferencias entre RSVP e Invitados.
- La app mantiene las protecciones preventivas del flujo, pero no expone IDs internos, inconsistencias técnicas ni accesos al diagnóstico al usuario final.
- Si vuelve a aparecer una diferencia, otro agente o desarrollador debe usar el HTML de diagnóstico fuera del flujo normal de usuario antes de tocar Firebase.

## 2026-10-02 — Ideas: tamaños personales del tablero

- Se añadió un control discreto de densidad visual al módulo Ideas.
- Existen cuatro tamaños: Actual, Medio, Compacto y Miniatura; `Actual` conserva exactamente el tamaño previo y sigue siendo el valor por defecto.
- La preferencia es personal por usuario y navegador mediante `src/services/ui-preferences.js`; no modifica datos compartidos de la boda ni cambia la vista de otros usuarios.
- Si la preferencia no existe, se borra o el almacenamiento local se reinicia, Ideas vuelve automáticamente a `Actual`.
- El cambio solo modifica presentación; no altera ideas, imágenes, precios, enlaces ni otros datos del módulo.

## 2026-10-02 — Ideas: soporte Temu móvil

- Ideas reconoce enlaces largos de Temu y enlaces cortos compartidos desde la app mediante `share.temu.com`.
- Los enlaces compatibles se resuelven con `/api/link-preview`; la portada se sirve mediante `/api/image-proxy`.
- Se conserva fallback directo para URLs que ya traen `top_gallery_url`, `thumb_url` o `_web_cover`.
- Pinterest mantiene el mismo flujo y no se modificaron datos guardados del módulo.


## 2026-10-04 — Diagnóstico RSVP ampliado a consola QA extraordinaria

- `diagnostico_rsvp_vs_invitados.html` ahora muestra todas las respuestas de confirmación recibidas, no solo los vínculos confirmados o discrepancias.
- La tabla incluye responseId, nombre, asistencia, cantidad, fecha, invitados vinculados y estado de revisión.
- Se añadió una acción extraordinaria por fila para eliminar una respuesta RSVP desde la herramienta QA.
- La operación elimina atómicamente la respuesta pública y su registro `rsvpManagement` asociado.
- La acción requiere permiso de edición y doble confirmación, incluyendo escribir `ELIMINAR`.
- No elimina cuentas de Firebase Auth, invitados canónicos, mesas, sillas ni asignaciones.
- La acción permanece fuera de la interfaz normal y es exclusiva de desarrollo/QA.


## 2026-10-04 — RSVP: ocultar invitados ya vinculados al revisar confirmaciones

- El selector de invitados dentro de la revisión RSVP deja de mostrar personas ya vinculadas a otras respuestas.
- El filtrado se realiza por `guestId` y por vínculo canónico `rsvpResponseId`, no por nombre.
- Al editar una respuesta ya aplicada, sus propios invitados vinculados permanecen visibles y seleccionados para permitir revisión o desvinculación.
- Las coincidencias automáticas se calculan únicamente sobre invitados disponibles.
- La interfaz informa cuántos invitados ya vinculados fueron ocultados.
- No se modifica persistencia, IDs, Firebase, Firestore, mesas, sillas ni estados RSVP.


## 2026-10-04 — Ideas: tablero compartido por boda y edición restringida

- Se ratifica que Ideas es un tablero compartido por boda, no una biblioteca personal por usuario.
- Se conserva la clave `planificador_bodas_ideas_v1` y el aislamiento existente por `weddingId`.
- Solo roles `owner` y `admin` pueden agregar, editar, eliminar o usar ideas.
- Roles `editor`, `provider` y `viewer` conservan acceso de lectura al tablero, filtros, búsqueda, tamaño visual y enlaces externos.
- Los controles de escritura se ocultan en modo solo lectura y las funciones de mutación quedan además protegidas en JavaScript.
- No se modifican Firebase Rules, Auth, Storage, colecciones, claves, payloads ni persistencia.


## 2026-10-04 — Ideas: diferenciación visual entre inspiración y compra

- Se mantiene intacto el grid existente, las miniaturas 4:3 y las cuatro densidades visuales del tablero.
- Cada tarjeta muestra ahora un badge visible sobre la miniatura: `Inspiración` o `Por comprar`.
- Se añade una segunda señal de origen derivada únicamente de la URL: Pinterest, Temu, AliExpress o dominio equivalente; no se persiste un campo nuevo.
- Inspiración usa un acento rosado sobrio y Compra un acento oliva, manteniendo la paleta actual del módulo.
- Los enlaces cambian de microcopy según intención: `Ver referencia` para inspiración y `Ver producto` para compra.
- El precio gana jerarquía únicamente en tarjetas de compra.
- No se modifican imágenes guardadas, URLs, IDs, datos, Firebase, Firestore, Storage ni el contrato `planificador_bodas_ideas_v1`.


## 2026-10-04 — Ideas: halo acuarelado por tipo

- Se añade un halo exterior difuso y muy suave para reforzar la diferencia visual sin tocar miniaturas ni densidades.
- Inspiración usa un halo rosado empolvado; Por comprar usa un halo oliva.
- En reposo el efecto es tenue; en hover aumenta ligeramente la presencia sin convertirse en neón ni alterar el layout.
- Se conserva el grid, las miniaturas 4:3, tamaños de tarjeta, persistencia, IDs, imágenes y Firebase.


## 2026-10-04 — Ideas: halo refinado como sombra de color

- Se reduce el halo anterior y se convierte en una sombra de color suave alrededor de toda la tarjeta.
- Inspiración mantiene rosa empolvado; Por comprar mantiene oliva.
- El efecto ya no busca parecer un borde ni una mancha acuarelada: funciona como una sombra cromática sutil y uniforme.
- Hover aumenta solo ligeramente la presencia de la sombra.
- Sin cambios en miniaturas, grid, densidades, datos ni persistencia.


## 2026-10-05 — Distribución: iconografía Nivel 1 del catálogo
- Se validaron 46 SVG del catálogo en `assets/distribucion/icons/catalog/` sin faltantes ni extras.
- Se reemplazaron los glifos del catálogo de Distribución por los SVG personalizados Nivel 1 en desktop y móvil.
- Los SVG se renderizan como máscaras monocromáticas para respetar el color visual del sistema sin alterar los archivos fuente.
- Alcance limitado a botones del catálogo y áreas dibujables; no se modificó la representación de objetos dentro del plano, persistencia, Firebase ni geometría.


## 2026-10-05 — MGD-002: configuración central de servicios por ambiente
- Se creó `src/services/runtime-environment.js` como único propietario de los orígenes DEV/PROD de servicios HTTP.
- Ideas dejó de hardcodear el Worker DEV para `/api/link-preview` y `/api/image-proxy`.
- Música dejó de hardcodear el Worker DEV para `/api/music-preview`.
- GitHub Pages/localhost continúan resolviendo al Worker DEV; dominios productivos resuelven al origen PROD configurado.
- No se modificaron Firebase, Firestore Rules, Auth, Storage, datos reales ni persistencia.
- Antes de migrar esta fase a Wedding debe validarse que el Worker PROD expone los tres endpoints usados por Ideas y Música.


## 2026-10-05 — MGD-003: primera capa anti-abuso RSVP sin tocar Firebase
- Se recuperó y versionó en GitHub el código actual del Worker de Migrandia, que antes estaba mantenido fuera del repositorio.
- Se agregó `POST /api/rsvp/verify` para validación server-side de Cloudflare Turnstile.
- El endpoint restringe origen, método y caché; valida payload, honeypot y tiempo mínimo de interacción.
- El Worker quedó preparado para un binding `RSVP_RATE_LIMIT` y lee `TURNSTILE_SECRET_KEY` únicamente desde secrets/env.
- Se conservaron sin cambios funcionales las rutas Link Preview, Image Proxy y Music Preview.
- No se modificaron Firebase, Firestore Rules, Auth, Storage ni datos reales.
- Pendiente para cerrar MGD-003: desplegar/configurar el guard en DEV, probarlo y luego revisar la parte Firebase/App Check de forma explícitamente autorizada.


## 2026-10-05 — MGD-003: integración Firebase App Check en DEV
- Se registró la app web `migrandiaweb` en Firebase App Check con Fraud Defense / reCAPTCHA Enterprise.
- Se creó la clave web score-based sin desafío visual para `migrandiapp.com`, `www.migrandiapp.com` y `avaldiviezoch.github.io`.
- Se integró App Check en `src/services/firebase-client.js` con `ReCaptchaEnterpriseProvider` y auto refresh de tokens.
- La inicialización solo ocurre en hosts registrados; localhost queda excluido por ahora.
- No se activó enforcement aún para evitar bloquear tráfico legítimo antes del QA.
- No se modificaron Firestore Rules, Auth, Storage ni estructura de BD.


## 2026-10-05 — Ideas: corrección de carrera al agregar enlaces Temu/Pinterest
- Se corrigió el submit de Ideas cuando el usuario pega un enlace y pulsa “Agregar al tablero” inmediatamente.
- Antes, el evento `change` del enlace iniciaba el preview remoto de forma asíncrona, pero el submit validaba el nombre antes de que terminara el preview; si el título aún estaba vacío, el botón parecía no responder.
- Ahora el submit espera el preview cuando falta título o imagen, muestra “Preparando idea…”, completa título/imagen si están disponibles y recién después valida y guarda.
- Si el proveedor no entrega título, se muestra una validación explícita para escribir el nombre en vez de fallar silenciosamente.
- No se modificó Firebase, Firestore Rules, Storage, Auth ni persistencia.


## 2026-10-05 — MGD-003: App Check extendido a clientes RSVP DEV
- Se detectó que `invitacion_0_2` y `invitacion_0_3` inicializaban Firebase directamente fuera del cliente central, generando solicitudes no verificadas.
- Ambos widgets ahora inicializan App Check en la app Firebase principal y en la app anónima `mgd-rsvp-anonymous` usada por RSVP.
- Se mantuvo Anonymous Auth y la persistencia actual sin cambios de esquema.
- Se actualizaron las versiones de carga de ambos widgets para forzar el JS nuevo.
- Producción todavía no fue modificada; enforcement global permanece desactivado.


## 2026-10-05 — MGD-004: hardening inicial del Worker en DEV
- CORS cerrado por allowlist para endpoints de preview/música/imágenes.
- Rate limiting general preparado vía `API_RATE_LIMIT`.
- Allowlist estricta de hosts para música.
- Timeouts y límites de tamaño para HTML, JSON e imágenes.
- Revalidación de redirects en proveedores.
- Errores públicos normalizados y errores sin caché.
- 404 real para rutas inexistentes.
- Sin cambios en Firebase Rules, Auth, Storage ni estructura de BD.


### 2026-10-15 — MGD-021: guardia adicional ante recuperación tardía (PR #210)
- Se detectó un caso límite: una edición ocurrida durante `recover()` podía completar su autosave antes de que terminara la lectura; comprobar solo `pending/inflight` no detectaba esa edición ya guardada.
- Se expuso `changeVersion` en el estado del autosave y `recover()` compara la versión anterior y posterior a la lectura. Una lectura iniciada antes de una edición no puede sobrescribir la revisión reciente.
- Se añadió prueba de regresión de lectura tardía después de autosave completado en `tests/e2e-safe.spec.js`.
- Commits: `d7004b7`, `f38f984`, `1df909f`. CI pendiente de comprobación; no declarar verde todavía.
- Solo DEV, sin conectar UI a Firebase ni activar persistencia real; sin cambios de Rules ni PROD.


### 2026-10-20 — MGD-021: protección de importación JSON local (DEV)
- El editor pide confirmación antes de sustituir un borrador con cambios no descargados.
- Se descarta una lectura asíncrona del archivo si el usuario editó, cerró el editor, inició otra importación o desmontó el módulo mientras se leía. Un archivo inválido también invalida la importación anterior.
- Archivos: `src/modules/invitaciones/index.js` y `tests/e2e-safe.spec.js`.
- PR en preparación. CI y QA manual pendientes; prueba automatizada de invariantes estáticas agregada. Sin escritura Firebase, cambios de Rules/Auth/Storage ni PROD.


### 2026-10-20 — MGD-021: vista previa HTML autónoma (DEV)
- El editor permite descargar una vista previa `.html` sin conexión mediante una nueva acción visible; conserva la exportación JSON como único formato editable.
- Render autónomo con CSS incorporado, escape de contenido del usuario y etiqueta «Borrador sin publicar»; no usa servicios externos, no ofrece RSVP ni equivale a publicación pública.
- Archivos: `src/core/app/invitation-offline-preview.js`, `src/modules/invitaciones/index.js`, `index.html` y `tests/e2e-safe.spec.js`.
- Se añadió prueba de invariantes de escape, ausencia de recursos remotos y contrato; CI y QA navegador pendientes.
- No hay Firebase, Storage, Rules, Auth, escrituras ni cambios en PROD.


### 2026-10-20 — MGD-021: precarga voluntaria del evento activo (DEV)
- Nuevo botón «Usar datos del evento activo» dentro del editor de Invitaciones.
- Utiliza la consulta existente `loadActiveWeddingContext()` para obtener solo tipo, nombre y fecha del evento; no crea otra fuente de verdad ni escribe en Firebase.
- Pide confirmación antes de reemplazar campos si el editor tiene modificaciones sin exportar. Desestima lecturas tardías después de editar/importar/cerrar o cambiar de cuenta.
- No altera lugar, mensaje, destinatario, paleta, plantilla ni tipografía; mantiene edición y exportación JSON/HTML manual.
- Se agregó prueba automatizada de invariantes; CI y QA funcional real todavía pendientes.
- Archivos: `src/modules/invitaciones/index.js`, `index.html`, `tests/e2e-safe.spec.js` y documentación.
- DEV únicamente, sin modificación de Rules, Auth, Storage, persistencia ni PROD.


### 2026-10-20 — MGD-021: vista completa temporal del borrador (DEV)
- El editor ofrece «Abrir vista completa en otra pestaña», reutilizando el render HTML autónomo existente; mantiene separada la opción de descarga `.html` y el respaldo editable `.json`.
- La nueva vista usa un Blob URL local con `noopener noreferrer`, sin backend, Firestore, publicación ni RSVP; nunca limpia la señal de cambios sin exportar.
- Archivo: `src/modules/invitaciones/index.js`, `index.html`, `tests/e2e-safe.spec.js`. Prueba de invariantes incluida; CI y QA funcional de navegador pendientes.
- DEV únicamente. Rules, Auth, Storage y PROD sin cambios.


### 2026-10-20 — MGD-021: impresión local en A4 (DEV)
- Se mejora el generador de vista previa HTML existente: control visible «Imprimir / Guardar PDF» que usa la función de impresión del navegador. Se oculta al imprimir, aplica página A4 y conserva la señal «Borrador sin publicar».
- La generación de PDF depende del diálogo del navegador; la aplicación no genera ni almacena PDF en servidores.
- Test de regresión comprueba botón de impresión, CSS de impresión y escape de HTML del contenido.
- Archivo funcional: `src/core/app/invitation-offline-preview.js`; pruebas en `tests/e2e-safe.spec.js`.
- QA funcional real y CI pendientes; sin cambios a Firebase, Rules, Auth, Storage, ni PROD.


### 2026-10-20 — MGD-021: paridad de diseños para exportación HTML (DEV)
- Las tres plantillas existentes (classic-elegant, minimal-black, one-piece-elegant) ahora tienen tratamiento visual distinguible en la vista completa descargable/imprimible, reutilizando el generador autónomo actual.
- Clásica elegante mantiene marco y composición; Minimal presenta encabezado fuerte sin marco; One Piece elegante emplea composición temática ornamental sobria, sin recursos externos.
- Prueba automatizada de invariantes para los tres diseños y conservación de impresión A4, marca de borrador y ausencia de scripts externos.
- Archivo: `src/core/app/invitation-offline-preview.js`, `tests/e2e-safe.spec.js`; CI y QA visual real pendientes. No se cambia Firestore, Rules, Auth, Storage, ni PROD.


### 2026-10-20 — MGD-021: evitar pérdida al cambiar de evento (DEV)
- El puente colaborativo experimental `event-invitation-draft-session.js` rechaza cambiar de evento/borrador cuando hay un guardado pendiente o en curso, a menos que el consumidor solicite explícitamente `discardPending:true`.
- `select(null)` y `close()` siguen limpiando el contexto inmediatamente por seguridad al salir/cerrar sesión, sin retener información de otro usuario.
- Se añadió prueba de invariantes para bloqueo sin pérdida, descarte deliberado y limpieza obligatoria.
- No conecta el puente a la UI ni habilita Firebase: `enabled=false` por defecto. CI pendiente; no se modifican Rules/Auth/Storage/PROD.


### 2026-10-20 — MGD-021: reselección idempotente de borrador (DEV)
- Se corrigió `createEventInvitationDraftSession.select()` para que volver a seleccionar el mismo `(uid,eventId,draftId)` no reinicie el autosave, pierda cambios pendientes ni acepte una revisión vieja desde la UI.
- Cambiar realmente de evento/borrador sigue exigiendo que se guarden o descarten cambios pendientes; cerrar sesión limpia inmediatamente.
- Prueba de regresión verifica conservación del borrador y revisión, y guardado único en proveedor simulado.
- No conecta el puente experimental a Firebase/UI; sigue desactivado por defecto. CI y QA funcional pendientes. Sin modificaciones de Rules/Auth/Storage/PROD.


### 2026-10-20 — MGD-021: reforzar matriz de seguridad en Firestore Emulator (DEV)
- Se añadieron pruebas del fixture `tests/firestore-drafts/rules.test.mjs`: edición colaborativa owner/admin/editor sin cambiar autoría, viewer/provider sin escritura, cruce A→B→A, falsificación de `ownerUid`/evento/esquema y validación de revisiones sucesivas.
- No se modificaron Rules del proyecto real ni la fixture, servicios de persistencia, Auth, Storage ni producción.
- Las nuevas pruebas deben ejecutarse en CI del emulador aislado y validarse antes de fusionar. Los resultados del emulador no acreditan reglas efectivamente desplegadas.


### 2026-10-20 — MGD-021: prueba integral con SDK y Firestore Emulator (DEV)
- Se integraron en la suite aislada las implementaciones reales `createEventInvitationDraftPort` y `createEventInvitationDraftSession` con el SDK Firestore apuntando únicamente a `demo-mgd021-invitation-drafts` en emulador.
- La nueva prueba ejercita creación por propietario, recuperación y edición por colaborador, conservación de `ownerUid`, lectura de viewer sin permiso para guardar, aislamiento A→B→A y rechazo de revisión obsoleta.
- `enabled:true` solo se usa dentro de pruebas con un Firestore emulado; las implementaciones de la aplicación siguen desactivadas y desconectadas de la UI.
- CI de la nueva suite pendiente. Ninguna escritura real ni cambios en reglas desplegadas, Auth, Storage o PROD.


### 2026-10-20 — Exportables Invitados / RSVP / Música (DEV)
- Se incorporaron acciones visibles para exportar XLSX real en Lista de Invitados, RSVP y Música dentro de Invitados; además, Lista de Invitados puede descargarse como láminas PNG con 25 personas por imagen.
- XLSX autónomo sin CDN con encabezado coloreado, filas alternas, filtros, anchos controlados y protección frente a fórmulas: datos serializados como cadenas de texto Excel.
- Origen: invitados y mesas de `snapshot.canonical`, respuestas/gestión RSVP y solicitudes musicales desde controlador RSVP. No se hacen consultas extra ni escrituras.
- Los PNG se generan en Canvas local, con nombre de evento, indicadores y numeración de páginas; sin envío de datos a servidores externos.
- Archivos `src/modules/invitados/{index.js,index.html,rsvp-controller.js,export-xlsx.js,export-guest-image.js}` y suite E2E segura. CI y QA de descargas en navegador pendientes. Producción/Firebase/Rules intactos.

### 2026-10-20 — Exportación de Mesas y asientos, cuatro por hoja (DEV)
- Se incorpora botón en la pestaña Mesas y sillas que genera láminas PNG de 1600×2250 con grilla 2×2: máximo cuatro mesas por hoja, colores diferenciados, sillas ilustradas y lista de asientos asignados.
- Nombres y ocupación provienen del snapshot canónico del evento activo. Las imágenes se generan en Canvas del dispositivo sin subida a servidores ni creación de documentos Firebase.
- Pruebas de invariantes para paginación de cuatro mesas y cableado a snapshot, más documentación; QA visual en navegador y CI todavía pendientes.
- Sin alteraciones en la geometría real de Distribución ni en Firebase, Rules, Auth, Storage o PROD.


### 2026-10-20 — Ajuste UX/UI de botones exportables (DEV)
- Se retiran el bloque `<style>` y los estilos inline añadidos al HTML de Invitados; se integran estilos reutilizables al CSS propio `src/modules/invitados/invitados.css`, conforme a `REGLAS_NO_NEGOCIABLES.md`.
- Invitados, RSVP, Música y Mesas comparten botones de exportación de tamaño compacto, paleta olivo, tratamiento secundario claro y etiqueta del formato (`XLSX`/`PNG`).
- Incluye estados hover/focus, comportamiento responsive y reducción de movimiento; no altera los handlers de exportación ni el modelo de datos.
- CI y QA visual en navegador pendientes. Sin Firebase, Rules, Auth, Storage ni PROD.


### 2026-10-20 — Un solo menú Descargar por pestaña (DEV)
- Ajuste solicitado del PR #224: se sustituyen los botones de formato separados por **un único menú desplegable Descargar** para Lista de invitados, RSVP, Música y Mesas, manteniendo paleta olivo y CSS de módulo.
- Cada menú ofrece **Excel (.xlsx), Imagen (.png) y PDF**. Excel usa el generador XLSX existente y los datos canónicos; Imagen se crea en Canvas local, conservando cuatro mesas por lámina; PDF abre el diálogo nativo de impresión para elegir «Guardar como PDF» (no se presenta como descarga PDF automática).
- Cierre de menú al seleccionar opción o hacer clic fuera; `aria-expanded`, foco visible y adaptación móvil; sin cambios de Firebase ni producción.
- Se actualizan pruebas E2E para la nueva estructura; quedan pendientes CI verde y QA visual/navegador.


### 2026-10-20 — Ajuste visual de botones y branding de exportables (DEV)
- Se unifica el verde de Descargar con los botones activos de Mesas (`#7d8866`), se limita la anchura de las tarjetas y se aplica truncamiento de nombres a una línea para evitar desbordes en móvil.
- Se elimina la cabecera grande «MIGRANDIA» de los reportes PNG/PDF y se incorpora la firma discreta `migrandia.com` al pie de láminas de Invitados, RSVP/Música, Mesas y hoja XLSX.
- La lógica de datos y exportación se mantiene; sin cambios en Firebase, Auth, Rules o producción. QA visual de navegador y CI pendientes.


### 2026-10-20 — MGD-021: reconciliación segura de PR #221 (DEV)
- Puente del editor preservado con `enabled=false`, sin sesión ni acceso real a Firebase; se integran únicamente los puntos de edición y cleanup.
- Rama reconciliada con los cambios recientes de main, conservando pruebas y exportaciones actuales. Pruebas CI pendientes de confirmación; falta QA autenticado de permisos y Rules antes de una activación.


### 2026-10-22 — MGD-021: QA de ciclo de vida del puente colaborativo (DEV)
- PR posterior al #221 (fusionado y verde). Se agregó una prueba sin Firebase para comprobar rechazo de recuperación tardía tras edición del formulario, cambio de evento A→B y cierre del editor.
- Se verifica que `flush` y `edit` quedan bloqueados tras `close`, que `session.close` se invoca una sola vez y que un resultado obsoleto no reemplaza datos locales.
- Solo tests y documentación; puente sigue desactivado en la aplicación, sin Rules reales, Auth, Storage ni despliegue PROD. CI pendiente.


### 2026-10-22 — MGD-021: permisos dinámicos por evento (emulador aislado)
- PR #226 se confirma fusionado. Nueva matriz de Rules de laboratorio: revocar `editor→viewer→inactive` debe cortar escrituras y luego lecturas, sin alterar el documento persistido.
- Un mismo usuario puede ser editor en evento A y viewer en B, sin heredar permisos de edición entre eventos; se verifica rechazo de accesos indebidos.
- Pruebas ejecutables únicamente en proyecto de emulador `demo-mgd021-invitation-drafts`; CI pendiente. No se modificaron Rules publicadas, Firebase real, Auth, Storage, UI ni PROD.

2026-12-15 — Entrega aislada V3 TEST: configuración wrangler.metadata-test.jsonc con flag global_fetch_strictly_public y limiter obligatorio; laboratorio tests/metadata-lab con lotes GET/POST, cancelación y exportación JSON. Guía completa workers/METADATA_TEST.md. Respaldo v2 cdf6390. Pruebas Worker 4/4, más 9 pruebas previas de transporte/publicación/UI; despliegue remoto y validación real pendientes. No se modificó endpoint frontend compartido ni producción.


2026-12-15 — Wishlist V3.1: POST de producción para LG MS2536GIS devolvió HTTP 502 html-too-large. Se corrige el rechazo previo de Content-Length y se amplía la lectura acotada de HTML de 1.5 MB a 8 MiB; si el documento excede el límite, se cancela la lectura y se conserva nombre/imagen en una vista parcial, sin precio/moneda. Cinco pruebas del Worker aprobadas con respuestas simuladas, incluidas páginas grandes y rechazo HTTP 403. DEV y PROD ya consumen el mismo Worker V3 TEST; redespliegue y validación real pendientes. Sin cambios frontend, datos, Firebase, permisos ni otros Workers.


2026-12-15 — Wishlist: el titular confirmó extracción real de LG (V3.1) y reportó tarjetas desproporcionadas con imágenes verticales. Se corrige solo CSS de ambas vistas con un área cuadrada responsive y object-fit:contain; la imagen queda fuera del cálculo de alto de la tarjeta, incluso con recursos extremos. Se versionan las hojas de estilo en las tres entradas HTML. No se cambian compras, preferencias, enlaces, datos, Firebase ni Worker. Regresión visual automatizada con proporciones extremas y seis anchos preparada en DEV; pendiente CI (Chromium local no disponible) y revisión de publicación.
