# Historial

## 1.0.0-alpha.1 — 2026-12-13
- Dos snapshots MIT de VAFT incluidos y scripts uBO generados.
- Identidad ABU, protección de duplicados, interruptor local y aviso de motor.
- Eliminada la invocación de actualización remota de Helli24.
- Constructor reproducible y pruebas estáticas/de guardas. Validación en Twitch pendiente.

## 1.0.0-alpha.2 — experimental (2026-12-13)

- Base Continuidad; prioridad de calidad adaptativa, alineación inicial protegida, recuperación suave solo en AVC sin stripping y condiciones compatibles, diagnóstico de visibilidad, aviso ABU en español y política VOD limitada.
- Se conserva alpha.1 como respaldo. Validación real pendiente.

## 1.0.0-alpha.3 — experimental (2026-12-13)

- Aviso de inicio temporal (3 s), modo oculto y modo permanente opcional; preserva filtrado y seguimiento de reproducción.
- Identificadores exclusivos v2 y v3; respaldo alpha.2 intacto.
- 13 casos sintéticos de ciclo de vida del aviso y comprobación de sintaxis antes/después de importar en uBO. Validación del aviso en Brave pendiente.

## 1.0.0-alpha.4 — experimental (2026-12-13)

- Alpha.3 validada por el usuario en varios canales; se conserva como respaldo.
- Preferencia Source limitada por sesión y reexploración periódica, estadísticas locales de los últimos 40 cortes.
- 37 aserciones sintéticas nuevas y sintaxis antes/después del procesamiento de uBO. Validación real pendiente.

## 1.0.0-alpha.5 — experimental (2026-12-13)

- Alpha.4 validada inicialmente por el usuario. Recuperación suave restringida a cortes sin alternativas 360p ni contaminación observada; estadísticas de recuperación, contaminación y resolución visible, diagnóstico CSAI por transporte.
- 32 nuevas aserciones sintéticas; validación real pendiente.

## 1.0.0-alpha.6 — experimental (2026-12-13)

- Corrección del hook GraphQL ante entradas incompletas y JSON inválido, clasificación exacta CSAI/VOD, contadores VOD locales y saneamiento de métricas.
- Conserva el motor de alpha.5 y añade un runner histórico de regresión. 41 comprobaciones nuevas con fixtures; pruebas Node y VOD real pendientes.

## 1.0.0-beta.1 — experimental (2026-12-13)

- Señales por canal/worker, diagnóstico por sesión y corrección de métricas; caché de worker acotada, saneamiento GraphQL y métricas de caché y recarga.
- 39 comprobaciones nuevas con fixtures. Validación real y optimización adicional de tokens/códecs pendientes.

## 1.0.0-beta.2 — experimental (2026-12-13)

- Protecciones de ciclo de vida, deduplicación exacta de recargas, timeout del cuerpo y cooldown separado, métricas de evidencia de reproducción.
- 27 comprobaciones nuevas con fixtures y estructura. Validación real y Node integral pendientes.

## 1.0.0-rc.1 — candidata a estable (2026-12-13)

- Ciclo de vida de deriva y listeners, preferencias durante recarga, diagnóstico de discontinuidades, setSrc y cabeceras.
- 35 comprobaciones nuevas. Sin cambios de política HLS/VOD. Puerta de aceptación documentada.

## 1.0.0-rc.2 — ABU Diagnostics

- Captura local temporizada y por evento, JSON exportable, esquemas de datos limitados y 41 comprobaciones nuevas. Sin cambios de política de bloqueo. Validación navegador pendiente.

## 1.0.0-rc.3 — corrección de compatibilidad

- Elimina envío prematuro de diagnóstico; consume mensaje exclusivo antes de IVS y limita destinatarios. Contador workerErrors. 24 comprobaciones nuevas; validación Brave pendiente.

## 1.0.0-rc.4

- Latencia nullable, aplazamiento verificado de untracked-ads tras codec-swap, reutilización de clasificación y resumen de candidatos. 37 comprobaciones sintéticas nuevas. Validación real pendiente.

## 1.0.0-rc.5

- Diagnóstico con plazo absoluto, estados explícitos, informe parcial/final y fuente de latencia; recuperación acotada y sonda Source desde caché. 54 aserciones sintéticas ejecutadas en V8; validación integral Node y navegador pendiente.
