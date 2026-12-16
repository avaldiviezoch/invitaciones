# Entrega aislada V3 TEST

Archivo completo: `product-metadata.js` (ES module, sin dependencias externas).
Configuración completa: `wrangler.metadata-test.jsonc`.
Nombre exclusivo: `migrandia-product-metadata-v3-test`. No asignar rutas ni dominios de producción.
Respaldo original v2: commit `cdf6390`, mismo archivo. Tras fusionarse los PR #229 (DEV) y #583 (PROD), ambos frontends consultan este Worker. Cualquier redespliegue afecta ambos consumidores; no eliminar el Worker mientras sea utilizado.

## Configuración obligatoria

- compatibility_date: 2026-12-15.
- compatibility_flags: global_fetch_strictly_public (no habilitar global_fetch_private_origin).
- workers.dev habilitado; sin custom domains, routes, VPC, service bindings, KV, R2, D1 ni Firebase.
- Rate Limiting binding API_RATE_LIMIT: namespace_id 310229, límite 20 por 60 segundos. Este identificador debe reservarse para estas pruebas dentro de la cuenta; si ya está ocupado, usar otro namespace exclusivo antes de desplegar. No reutilizar el del servicio compartido.
- Sin variables ni secretos. Sin Browser Rendering ni servicios externos de scraping.
- Logs persistentes deshabilitados en la configuración entregada. Las URLs pueden contener identificadores: no añadir logs de URL completa.
- CORS admite los tres dominios existentes y localhost/127.0.0.1 en puerto 8788 para el laboratorio. CORS no autentica usuarios; el rate limiter es obligatorio y aproximado por ubicación, no una cuota global estricta.

## Despliegue

Desde la raíz de la aplicación, con Node y acceso a tu cuenta Cloudflare:

```powershell
npx wrangler@latest login
npx wrangler@latest deploy --dry-run --config workers/wrangler.metadata-test.jsonc
npx wrangler@latest deploy --config workers/wrangler.metadata-test.jsonc
```

Verificar antes de confirmar que Wrangler muestra exclusivamente el nombre terminado en v3-test. Se necesita permiso para editar Workers de la cuenta; no permisos Firebase ni acceso a los almacenes de producción. No compartir credenciales.

Alternativa Dashboard: crear Worker con ese nombre exacto; reemplazar todo el archivo de entrada por product-metadata.js; configurar fecha, flag y rate limiting como arriba; guardar/desplegar. Si el panel no permite crear el binding de rate limiting, usar Wrangler con la configuración incluida. Un binding ausente responde 503 deliberadamente.

## Comprobación

Abrir https://migrandia-product-metadata-v3-test.avaldiviezoch.workers.dev/health y verificar version:3, revision:3.1 y nombre V3 TEST. Esto solo prueba disponibilidad.

Desde la raíz de la aplicación:

```powershell
python -m http.server 8788 --bind 127.0.0.1
```

Abrir http://127.0.0.1:8788/tests/metadata-lab/ . Pegar enlaces, uno por línea, elegir POST y evaluar. Repetir con GET para enlaces cortos; para enlaces largos usar POST (los proxies pueden limitar la propia URI GET). Exportar JSON después de cada lote. No abrir por file://: el origen null se rechaza.

Muestra pendiente: al menos tres productos por tienda crítica, URL original, variante y versión con publicidad larga, descuentos/marketplace/sin stock. Ejecutar dos rondas separadas y comprobar manualmente nombre, imagen y precio actuales. No contar partial automáticamente como útil sin revisión. La tabla muestra URLs de imagen sin cargarlas para no confundir presencia con disponibilidad ni generar solicitudes adicionales a las tiendas. Los resultados no se guardan en Firebase ni KV.

La herramienta usa consultas secuenciales con pausas y permite cancelar. GET/POST reciben el mismo motor; timeout en el laboratorio de 20 segundos. 403/429 del comercio se conservan como error, no se evaden desafíos ni CAPTCHA. No hay render JavaScript: estructuras no presentes en HTML pueden fallar; no se promete cobertura real antes de medir.

## Seguridad y límites

DNS A/AAAA comprobado antes de cada fetch, rechazo de destinos privados y redirecciones peligrosas, flag de fetch público para no saltarse la frontera pública del runtime. El DNS preflight NO fija IP: la protección de enrutamiento depende de Cloudflare y su flag; no trasladar este código a otro runtime sin revisar SSRF. Los tests Node simulan DNS, no certifican la red efectiva de Cloudflare.

Petición JSON 65536 bytes, URL funcional 32768 caracteres tras retirar publicidad conocida, HTML hasta 8 MiB de lectura y tres redirecciones. Se lee un prefijo acotado aunque Content-Length sea mayor; si se supera el presupuesto, se cancela la lectura y se devuelve una vista parcial solo cuando hay nombre e imagen, sin precio ni moneda para evitar conclusiones de un documento incompleto. Sin metadatos útiles, se mantiene html-too-large. Revisar CPU/latencia reales tras redesplegar. Rate limit ausente falla cerrado. Se conserva variante/vendedor y codificación restante. Los límites son deliberados; no se garantiza que una lista pública pueda publicar un catálogo que exceda su propio límite agregado.

## Costos

No requiere almacenamiento, navegador remoto ni APIs pagadas. Usa Workers y su binding de rate limiting. El costo efectivo depende del plan/cuotas de la cuenta; Free permite hasta 100000 solicitudes diarias compartidas entre Workers y tiene límites de CPU. No activar un plan de pago para estas pruebas sin decidirlo expresamente. Consultar precios vigentes y disponibilidad de Rate Limiting API en la cuenta; si Cloudflare exige cambio de plan, detener ese cambio, no quitar el limiter. Los fetch DNS/tienda consumen subrequests/límites del runtime. Observabilidad persistente está desactivada.

Fuentes: https://developers.cloudflare.com/workers/platform/pricing/ ; https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/ ; https://developers.cloudflare.com/workers/configuration/compatibility-flags/#global-fetch-strictly-public

## Reversión

Como DEV y PROD consumen v3-test, no eliminarlo. Para revertir un redespliegue, restaurar la versión anterior de este mismo Worker registrada en Cloudflare. No modificar otros Workers ni Firebase. Registrar ID de versión y fecha tras desplegar para reproducir resultados. La misión integral continúa abierta.
