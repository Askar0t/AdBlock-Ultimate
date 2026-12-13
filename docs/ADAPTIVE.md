# ABU 1.0.0-alpha.2 — Adaptive (experimental)

13 diciembre 2026. Base Helli24 68.21.1 (130). Se conserva la alineación de secuencias comprobada por el usuario y se añade prioridad adaptativa de calidad, guardia inicial PDT (máximo 20 s de diferencia), recuperación suave selectiva sin segmentos eliminados cuando no se modificó el master y el códec de retorno está identificado como AVC, diagnóstico de fotogramas que excluye pestaña oculta, cartel propio en español y filtro VOD limitado inspirado en ryanbr v222. No se incorpora íntegramente la recuperación anticipada de ryanbr ni se bloquea CSAI de directos por red: riesgo de romper el reproductor. La detección CSAI heredada sigue siendo diagnóstica. No hay promesa de bloqueo total. No hay telemetría propia ni actualización automática externa; el código heredado se comunica con Twitch para reproducir. No se activa spoofing de finalización de anuncios.

## Instalar

Descargar la rama experimental y copiar solo dist/adblock-ultimate-adaptive.js al directorio dist de la instalación local existente. En userResourcesLocation:

```text
userResourcesLocation file:///C:/AdBlock-Ultimate/dist/adblock-ultimate-adaptive.js
```

Mantener twitch.tv##+js(adblock-ultimate). Actualizar uBlock filters, cerrar Twitch y reiniciar Brave. window.adBlockUltimate debe indicar version 1.0.0-alpha.2, engine adaptive. window.twitchAdSolutionsVersion sigue siendo 130 porque es la versión interna heredada. Para volver, restaurar la ruta del motor continuidad o calidad alpha.1 y actualizar recursos. No cargar dos motores simultáneamente.

## Opciones (consola de Twitch)

- Ocultar aviso: localStorage.setItem('abu_banner','false'); location.reload();
- Restaurar aviso: localStorage.removeItem('abu_banner'); location.reload();
- Desactivar filtro VOD: localStorage.setItem('abu_vod','false'); location.reload();
- Restaurar filtro VOD: localStorage.removeItem('abu_vod'); location.reload();

## Verificación

Node 18+: node scripts/build-adaptive.cjs --check; node tests/adaptive.test.cjs. Las pruebas son sintéticas; no prueban Twitch real, decodificación ni cambios de calidad. Validar con Brave y registrar percepción visual, pausas, calidad, recargas, posición de pestaña y mensajes ABU/AD DEBUG. No compartir cookies, tokens, URLs de playlist ni HAR. Mantener main como respaldo.

Fuentes: vendor/continuidad (MIT) y política VOD adaptada de vendor/calidad (MIT); ver THIRD_PARTY_NOTICES.md. El único script activo es adaptive, no dos motores simultáneos.
