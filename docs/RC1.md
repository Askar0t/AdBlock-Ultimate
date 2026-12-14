# 1.0.0 RC1 — candidata a estable (no estable)

Base Beta 2 30f280db8265ebf4b324fe6f261c5476312fa7ca. Última muestra: 4 cortes, 4 alternativas finales limpias, 26 intentos de token, 187 usos de caché, 36 observaciones de candidatos contaminados, 20 cambios, 4 intentos de recarga hard y 1 soft, 0 segmentos eliminados y errores de puente. Una ventana de 20 s visible a 1080p sin estancamientos medidos; siete ocultas. VOD pendiente.

## Cambios finales
- Corrección de deriva limitada al vídeo y velocidad que modificó; se detiene al cambiar de ruta, vídeo, pausa, velocidad, anuncio o recarga. Respeta velocidad del usuario.
- Restauración de preferencias diferida con comprobación de interacción posterior; usa vídeo monitorizado en las rutas modificadas. Cancela listeners de restauración al navegar o empezar nueva recarga. Backstop de Beta 2 acotado y protegido. No garantiza detectar cambios de preferencias por APIs externas ni deshacer un pre-mute si se invalida el contexto.
- Contadores setSrc: llamadas sin excepción y fallos síncronos; no confundir con éxito de reproducción.
- Reinicio de medición por búsqueda, cambio de vídeo, retroceso, salto >2 s o reinicio de fotogramas; contador de discontinuidades, no cortes.
- Una lectura por cabecera relevante; sincronización de ruta antes de snapshot y CSAI. Sin cambios a selección HLS, códecs, VOD, modos de sesión o aviso de tres segundos.

## Instalación
Copia dist/abu-adaptive-rc1.js a C:/AdBlock-Ultimate/dist/. userResourcesLocation file:///C:/AdBlock-Ultimate/dist/abu-adaptive-rc1.js. Mis filtros: twitch.tv##+js(abu-adaptive-rc1). Reemplaza ambas referencias y renueva uBlock filters. Verifica window.adBlockUltimate.version === '1.0.0-rc.1'. Reversión: ambas referencias de Beta 2, renovar y recargar. No cargar simultáneamente.

## Puerta de aceptación antes de Stable
- [ ] Node >=18: npm run verify:rc1, reproducibilidad y todas las pruebas. Fixtures históricos comprueban sus versiones.
- [ ] Brave/uBlock Origin: versión correcta; Always Active Tab excluido de Twitch.
- [ ] Al menos 3 canales y 10 cortes completos (prerolls y midrolls); confirmar visualmente anuncios y aviso.
- [ ] Al menos 3 cortes con pestaña visible durante inicio y final; confirmar percepción, audio, calidad, pantallas negras y microcortes.
- [ ] Canal 1080p AVC y 1440p si disponible; comprobar recuperación. No exigir calidad imposible cuando no hay alternativa limpia.
- [ ] Cambiar de canal durante un corte; verificar que no se arrastra estado, audio o velocidad.
- [ ] VOD: iniciar, buscar, pausar, reanudar y volver a directo. Si no hay solicitudes observadas, no afirmar filtro probado.
- [ ] Ajustar volumen, mute y calidad durante recuperación; PiP si se utiliza.
- [ ] Comparar CPU y memoria en administrador de tareas Brave, condiciones equivalentes a Beta 2.
- [ ] Revisar errores de consola, bridgeFailures, reloadSetSrcFailures, contadores de recuperación. No compartir HAR, cabeceras ni tokens.
- [ ] Solo después de validar: generar 1.0.0, hash, documentación y publicación. Si aparece una regresión, RC2 puntual.

## Diagnóstico
JSON.stringify(window.abuStats.snapshot(), null, 2). Adjuntar percepción visual. Contadores de intentos no son éxitos; caché no equivale a solicitudes ahorradas. Muestras ocultas no prueban fluidez visible. clearHistory borra historiales, no contadores desde carga; recargar para comparaciones.
