# ABU Diagnostics — RC2

RC2 añade diagnóstico opt-in a RC1 4a1eb624d39edb51390ccdbdb389777de85a1857. No altera la selección HLS, tokens, filtros VOD, recargas ni códecs. Los nuevos mensajes de worker habilitan exclusivamente observación. No captura toda la consola, tráfico bruto, URLs, cabeceras, cuerpos, cookies o tokens. No envía informes a servidores. Se incluyen nombres públicos de canales, tiempos y métricas locales; revisar antes de compartir.

## Uso
Instala dist/abu-adaptive-rc2.js. userResourcesLocation file:///C:/AdBlock-Ultimate/dist/abu-adaptive-rc2.js; Mis filtros: twitch.tv##+js(abu-adaptive-rc2). Renovar recursos y comprobar window.adBlockUltimate.version === '1.0.0-rc.2'. Mantener RC1 de respaldo.

- abuDiagnostics.start(5): captura 5 minutos, intenta descargar JSON al terminar.
- abuDiagnostics.arm(5): espera el próximo aviso de corte detectado o error instrumentado; captura 5 minutos desde ese evento. No descarga mientras espera. One-shot. Puede perder los detalles iniciales del worker antes de activar observación. No se activa automáticamente para todo anuncio CSAI observado.
- abuDiagnostics.start(15,{autoDownload:false}): sin descarga automática.
- abuDiagnostics.status(): progreso.
- abuDiagnostics.stop(): finalizar o desarmar.
- abuDiagnostics.export(): descargar informe disponible o instantánea parcial.
- abuDiagnostics.report(): copia JSON del informe para copiar manualmente.
- abuDiagnostics.mark('ad-visible'|'black-screen'|'stutter'|'quality-drop'|'audio-problem'|'smooth'): anotación manual durante captura, útil para contrastar observaciones.
- abuDiagnostics.clear(): borrar último informe si inactivo.

Capturas 1–30 minutos; máximo 5000 eventos por captura, se contabilizan descartes. Solo último informe terminado en memoria; navegación SPA continúa, recarga/navegación completa puede perder informe no exportado. Guardar antes de cerrar o recargar. pagehide finaliza sin descarga, sin promesa de persistencia. Descarga automática depende del navegador; si no aparece usar export(). No inicia por defecto; no hay monitorización remota ni tareas en segundo plano fuera de Twitch. En pestaña oculta el temporizador puede retrasarse. No se puede medir CPU/RAM exacta del proceso Brave desde JavaScript de página; usar administrador de tareas.

## Datos
Cronología con milisegundos, snapshots inicial/final, eventos de canal/worker, estado HLS, máscara de cinco marcadores conocidos, número de segmentos live/no-live y etiquetas potencialmente publicitarias no reconocidas (heurístico), tiempos/status de token, resultado de candidatos, commits, CSAI, VOD, recargas, puente, muestras de reproducción de 1 s y ventanas detalladas existentes. Máscara bit0 stitched-ad, bit1 EXT-X-CUE-OUT, bit2 twitch-stitched, bit3 twitch-maf-ad, bit4 twitch-trigger. No se conservan nombres de tags desconocidos ni títulos de segmentos. latencia es estimación seekable, no latencia absoluta. Eventos observados no equivalen a anuncios visibles o resultados de recuperación. El registro de token-result es respuesta HTTP, no prueba de token válido. Datos de worker pueden faltar antes de activar captura o durante reemplazos; cambios de ruta filtran eventos de otros canales identificados. El informe contiene historial acotado de snapshots que puede preceder a la captura; events corresponde al intervalo.

## Validación
npm run verify:rc2. Pruebas sintéticas de sanitización, ciclo de vida, límites, descarga y presencia de hooks; no validan ejecución real en Brave. Completar también los criterios de RC1 antes de Stable, incluyendo VOD, cambio de canal, muestras visibles, audio y recursos. Compartir JSON aquí manualmente para análisis longitudinal; no HAR ni logs brutos.
