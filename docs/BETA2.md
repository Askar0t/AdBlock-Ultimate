# Beta 2 — estabilización experimental

Base Beta 1 a7bfba732f423dfc7584b13f2de27626c4413b54. En las pruebas Beta 1: dos midrolls de MimoonTV, 12 intentos de token, 25 usos de caché, 13 cambios, 0 segmentos eliminados, 4 recargas hard (2 codec-swap, 2 early), resolución actual 1440p; todas las 320 muestras ocultas. Otros dos directos sin cortes registrados ni recargas; una sesión alcanzó epoch 4. No se ha validado VOD, fluidez visible ni consumo real de CPU/RAM de Beta 1.

## Cambios
- Los callbacks de recarga se invalidan por ruta, epoch o una recarga posterior. Los ajustes diferidos de calidad, mute y búsqueda de directo no actúan sobre una sesión conocida como distinta. La restauración de audio usa la intención de mute más reciente; el pre-mute original no se revierte automáticamente en un contexto invalidado, para no desmutear otro canal.
- El caché del reproductor se invalida al cambiar de ruta; las órdenes de control consultan el worker actual sin usar un caché antiguo como respaldo. Si no puede identificarse, permanece el fallback de Beta 1.
- Se omiten repeticiones de una misma orden de recarga del mismo worker/canal/corte/tipo en menos de 400 ms; otras órdenes y reintentos posteriores se conservan. Se depura el historial de recargas de cortes sin segmentos eliminados. No se omiten conversiones de codec o recargas de recuperación necesarias.
- El timeout de Fetch del puente dura hasta terminar la lectura del cuerpo. Se controla el envío a workers terminados y se contabilizan errores.
- El cooldown de fallos por tipo de alternativa se separa según el modo de sesión que ya utilizaba el motor. No se cambia el orden de selección, los dominios VOD ni los modos de autenticación. Esto puede permitir algún intento adicional válido; no garantiza una reducción de tokens.
- contaminatedCandidates cuenta observaciones de candidatos contaminados en el bloque de búsqueda que las registra (puede repetir tipo); dirtySeen conserva significado de playlist servida. cooldownSkips cuenta omisiones por cooldown. La medición de congelamiento de imagen requiere pares de muestras válidas y playhead en avance; si no hay evidencia, null. Pausas y visibilidad siguen separadas.
- lifecycleSincePageLoad: reloadGeneration, staleCallbacks, duplicateReloads, bridgeFailures. Son contadores locales, no se exportan URL o credenciales.

## Instalación
dist/abu-adaptive-beta2.js. userResourcesLocation file:///C:/AdBlock-Ultimate/dist/abu-adaptive-beta2.js. Mis filtros: twitch.tv##+js(abu-adaptive-beta2). Sustituir ambos valores anteriores, renovar recursos uBO; verificar window.adBlockUltimate. Reversión: beta1 en ambas referencias. No cargar dos motores simultáneamente.

## Validación
npm run check:beta2; npm run test:all (Node >=18). Las pruebas nuevas incluyen fixtures de generaciones, cambios de canal, deduplicación y comprobaciones estructurales; no son una reproducción completa en navegador. Node integral y pruebas reales pendientes. Probar pestaña visible durante corte, navegar durante corte, VOD (buscar/pausar/reanudar), calidad 1080p/1440p, audio y mute. Consultar JSON.stringify(window.abuStats.snapshot(), null, 2). No enviar HAR ni peticiones completas. Comparar recargas y tiempos bajo condiciones equivalentes. Beta 1 y alpha.6 son respaldos independientes.
