# ABU alpha.4 — Optimización conservadora

Base validada por el usuario: alpha.3, commit 233bcb5dd6c0bce5e34a9b16570903ba787c501c. El usuario confirmó otros canales sin anuncios visibles, aviso de tres segundos, reproducción a 1080p y sin cortes perceptibles. No es una garantía general.

## Cambios

- Memoria de una alternativa Source por sesión del canal, solo tras un midroll que terminó con una única conmutación limpia, sin stripping y con retorno a señal live. Expira a los 10 min, requiere el mismo modo de autenticación y se omite cada tercer midroll. Solo ordena las posiciones Source existentes, sin eliminar candidatos, tocar PS4 o posiciones 360p ni añadir solicitudes. La protección de alternativa activa y la contaminación heredadas siguen después de esta preferencia. No es persistente entre páginas ni garantiza 1080p.
- Estadísticas en memoria de los últimos 40 cortes finalizados. Cuenta intentos de token en el bucle de búsqueda, conmutaciones, commits limpios, tiempo hasta primer commit limpio, duración y stripping. Son indicadores de diagnóstico, no número de anuncios visibles evitados. Los intentos no incluyen rutas ajenas al bucle; trabajos asíncronos pendientes pueden quedar fuera del resumen. Dimensiones de video se leen al consultar, no son un histórico de resolución. CSAI se cuenta desde la carga de página. No se almacenan tokens, URLs ni credenciales en esta nueva interfaz; no hay envío externo de estadísticas.
- Conserva aviso, alineación HLS, selección de autenticación, VOD y recuperación de alpha.3. No introduce bloqueo CSAI de directos por red, ni nuevas estrategias de autenticación. Reducción de recargas adicionales pendiente de datos.

## Instalación

Copiar dist/abu-adaptive-v4.js a C:\AdBlock-Ultimate\dist. En opciones avanzadas:

```text
userResourcesLocation file:///C:/AdBlock-Ultimate/dist/abu-adaptive-v4.js
```

En Mis filtros sustituir la regla anterior por:

```text
twitch.tv##+js(abu-adaptive-v4)
```

Aplicar cambios, actualizar uBlock filters y recargar Twitch. Comprobar window.adBlockUltimate: version 1.0.0-alpha.4, engine adaptive.

## Diagnóstico

```js
window.abuStats.snapshot()
console.table(window.abuStats.snapshot().breaks)
```

window.abuStats.clearHistory() borra solo el historial de cortes; los contadores CSAI heredados se reinician recargando la página. No compartir HAR, URLs de playlist ni tokens.

## Pruebas y respaldo

Node 18+: node scripts/build-adaptive-v4.cjs --check; node tests/adaptive-v4.test.cjs. Pruebas sintéticas de orden, expiración, autenticación coincidente, ausencia de candidato, memoria, resumen y límites. Validación real pendiente; no se afirma reducción de tokens hasta medirla. Para volver a alpha.3 usar file:///C:/AdBlock-Ultimate/dist/abu-adaptive-v3.js y twitch.tv##+js(abu-adaptive-v3). La rama experimental/abu-alpha-2 y main se preservan.
