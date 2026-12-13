# Alpha.6 — VOD y correcciones de regresión

Base alpha.5 95d1c363388971752a7dde80469032abc6cf43ee. En la prueba de campo de alpha.5 hubo dos cortes registrados, resolución 1080p en todas las muestras visibles, 0 ms de imagen congelada en ellas y 750 ms de pausa de playhead registrada al final del midroll. No implica una resolución constante durante todo el corte. No se cambia el algoritmo HLS, la política de recuperación ni el aviso.

## Cambios
- VOD: se restringe el filtro ya existente a rutas de reproducción /videos/ID y /canal/v/ID del host Twitch web. No se amplían los dominios bloqueados. Se distingue un host real de una coincidencia en una ruta, consulta o sufijo falso; se admiten entradas URL/Request. Las solicitudes bloqueadas vía Fetch se rechazan como antes; XHR conserva la redirección a .invalid. No se toca la entrega de medios ni se simula la finalización de anuncios. El contador XHR mide redirecciones intentadas, no resultados. VOD no está validado en reproducción real. Opt-out: localStorage.setItem('abu_vod','false'); para restaurar el comportamiento predeterminado: localStorage.removeItem('abu_vod'). Si el almacenamiento falla, el filtro VOD deja pasar la solicitud.
- GraphQL: solo procesa el host gql.twitch.tv y un init presente; tolera headers ausentes, variantes de mayúsculas, pares y Headers. JSON no válido no debe causar una excepción del hook. Se conserva la reescritura existente en solicitudes válidas.
- CSAI: clasificación por host exacto y parámetro bp real; no se amplía el bloqueo en directos. Los conteos son solicitudes, no anuncios mostrados.
- Diagnóstico: evita comparar playhead y cuadros de elementos de vídeo distintos o ausentes; una métrica de primer limpio ausente permanece null. Memoria Source no aprende si hubo playlists contaminadas servidas o alternativas 360p durante el corte.
- Nuevos contadores locales vodSincePageLoad: observed, fetchBlocked, xhrRedirected, allowedBySetting. No se exportan URLs, cookies ni tokens. El filtro VOD puede afectar compatibilidad; comprobar con reproducción real, pausar, buscar y reanudar.

## Instalación
Copiar dist/abu-adaptive-v6.js a C:\AdBlock-Ultimate\dist. En opciones avanzadas userResourcesLocation file:///C:/AdBlock-Ultimate/dist/abu-adaptive-v6.js y en Mis filtros twitch.tv##+js(abu-adaptive-v6). Reemplazar ambas referencias anteriores, aplicar, actualizar uBlock filters. Si no carga, renovar recursos con unset y restaurar ruta. Verificar window.adBlockUltimate.

## Pruebas
Node 18+: npm run check:v6 y npm run test:all. El runner encadena las seis suites históricas sin modificar sus archivos. Validación local de navegador y ejecución completa con Node pendientes. Las aserciones nuevas prueban rutas, clasificación, lectura de cabeceras, memoria y contadores con fixtures; la suite publicada usa URL estándar de Node. No hay garantía sobre publicidad VOD en producción.

Probar un VOD público no restringido, inicio, avance/retroceso, pausa y reanudación; comprobar también directo antes y después de la navegación. Consultar window.abuStats.snapshot().vodSincePageLoad y copiar JSON.stringify(window.abuStats.snapshot(), null, 2). Si no hay solicitudes VOD elegibles no se puede validar su bloqueo. Para revertir usar alpha.5 cambiando ruta y regla, sin cargar versiones simultáneas.
