# ABU alpha.5 — Recuperación y diagnóstico

Base alpha.4 ef0d7e65755c279ec4372193967631da0ef2268c. Usuario confirmó sin anuncios visibles, pantallas negras ni microcortes en sus pruebas iniciales. Dos cortes registrados en Nemurf: 1 y 9 intentos de token, 1 y 9 commits de cambio, 965 y 665 ms hasta primer commit limpio. La memoria Source todavía no fue validada. No se generaliza el resultado.

## Cambios
- Conserva la búsqueda de alternativas, aviso, HLS, VOD y memoria Source de alpha.4. No introduce nuevas solicitudes ni nuevas estrategias de autenticación.
- La recuperación suave de un corte sin stripping exige además no haber servido una alternativa 360p (por tipo) ni una playlist clasificada como contaminada en ese corte. Si hubo mezcla de calidad o contaminación se conserva la recuperación completa por seguridad de MediaSource. El cambio puede aumentar recargas completas en casos mixtos; no promete reducirlas.
- Mide contaminación posterior sin cambio de tipo, commits sucios y primera playlist limpia incluso si no cambió el tipo. Los indicadores de limpieza proceden de la clasificación HLS y no demuestran ausencia visual de publicidad.
- Cuenta solicitudes de recuperación, intentos hard/soft, omisiones por pausa o reproductor sano y downgrade PiP. Los contadores son intentos, no confirmaciones de éxito. Otros retornos anticipados no se contabilizan como una omisión específica.
- Ventanas diagnósticas completadas de 20 segundos: últimas 20, resolución vertical mínima/máxima observada en muestras visibles; no es un registro continuo de resolución ni tiempo real de congelación. Una ventana sustituida por otra no queda registrada. CSAI por transporte, dentro/fuera del corte HLS detectado; una solicitud no demuestra reproducción de anuncio. No bloquea CSAI adicionalmente. No envía métricas ni registra tokens o URLs en esta interfaz.
- La memoria de búsqueda permanece por sesión. Optimizar los nueve cambios y los intentos de token requiere más observaciones.

## Instalar o revertir
Copiar dist/abu-adaptive-v5.js a C:\AdBlock-Ultimate\dist. Configuración:

```text
userResourcesLocation file:///C:/AdBlock-Ultimate/dist/abu-adaptive-v5.js
twitch.tv##+js(abu-adaptive-v5)
```

La primera línea va en opciones avanzadas, la segunda en Mis filtros (sustituir regla anterior). Aplicar y actualizar uBlock filters. Si persiste caché, cerrar Twitch, establecer userResourcesLocation unset, aplicar y actualizar; restaurar URL v5, aplicar y actualizar. Abrir Twitch y verificar window.adBlockUltimate. Para revertir cambiar AMBOS a v4 y actualizar. No cargar motores simultáneamente.

```js
copy(JSON.stringify(window.abuStats.snapshot(), null, 2))
```

Historial local de página. No compartir HAR, cookies, URLs de playlist ni tokens. clearHistory borra cortes y ventanas diagnósticas, no contadores acumulados desde carga.

## Pruebas
Node 18+: node scripts/build-adaptive-v5.cjs --check; node tests/adaptive-v5.test.cjs. Pruebas sintéticas de observación, recuperación conservadora, estadísticas y límites. Validación real pendiente. Alpha.4 y main conservadas.
