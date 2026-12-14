# AdBlock-Ultimate (ABU)

**1.0.0-alpha.1 — experimental, 13/12/2026.** Scriptlets locales para uBlock Origin completo. Repositorio privado de Askar0t. No requiere proxy, Tampermonkey ni Node durante la reproducción. Los motores están incluidos; no se descargan en tiempo de ejecución. No se garantiza ausencia de anuncios ni estabilidad en Twitch: falta validar en el navegador.

## Instalación (Windows + Brave)

1. En GitHub, Code → Download ZIP, extraer en `C:\AdBlock-Ultimate` de modo que exista `C:\AdBlock-Ultimate\dist\adblock-ultimate.js`. Alternativamente clonar con Git usando tu cuenta personal: `git clone https://github.com/Askar0t/AdBlock-Ultimate.git C:\AdBlock-Ultimate`.
2. Respaldar configuración de uBlock Origin. Usar uBO completo (no Lite); en brave://extensions/ → uBlock → Detalles, habilitar acceso a URLs de archivo si está disponible.
3. uBO → Configuración → Soy un usuario avanzado → engranaje. Sustituir únicamente la URL anterior específica de Twitch en userResourcesLocation (conservar otros recursos).

```text
userResourcesLocation file:///C:/AdBlock-Ultimate/dist/adblock-ultimate.js
```

4. En Mis filtros, quitar el anterior twitch-videoad y cualquier scriptlet específico de Twitch; agregar:

```text
twitch.tv##+js(adblock-ultimate)
```

5. Aplicar cambios. Invalidar caché de uBlock filters y actualizar listas (si el control está disponible); desactivar/reactivar uBO y reiniciar Brave. Cerrar y reabrir Twitch. En consola F12, contexto superior de Twitch, consultar `window.adBlockUltimate` y buscar [ABU] Engine selected y [AD DEBUG]. Si devuelve undefined, verificar ruta, permisos, caché e inyección. La carga de file:// depende de navegador y versión de uBO; ver docs/INSTALL.md para alternativa local HTTP.

## Modos

- Calidad (predeterminado): ryanbr 68.5.136; alternativas de alta calidad, recuperación y bloqueo de anuncios VOD del upstream.
- Continuidad: Helli24 68.21.1; prioriza continuidad y alterna sesiones/formatos, incluyendo 360p. Cambiar solo la URL a `file:///C:/AdBlock-Ultimate/dist/adblock-ultimate-continuidad.js`, mantener el mismo filtro y recargar recursos. **Nunca ambos a la vez.** No es conmutación automática ni motor unificado.

## Actualizar o revertir

Con clon local, `git pull --ff-only`, luego actualizar recursos de uBO y recargar Twitch. Con ZIP, descargar la revisión deseada y sustituir únicamente los scripts de dist/. No usar URL raw de un repo privado con tokens. Para desactivar: quitar el filtro, o ejecutar en consola `localStorage.setItem('abu_disabled','true'); location.reload();`. Para reactivar: `localStorage.removeItem('abu_disabled'); location.reload();`. Quitar la URL si dejas de usar ABU.

## Desarrollo

Node.js 18+ únicamente para compilar y comprobar: `node scripts/build.cjs`, `node tests/test.cjs`. No requiere npm install. Los archivos vendor/ son snapshots con licencia MIT, sources.json registra commits y hashes de blob. Editar el constructor, no dist directamente. Revisión manual de upstream y actualización consciente de hashes; nunca ejecutar actualizaciones remotas automáticamente.

Consulta [procedencia](THIRD_PARTY_NOTICES.md), [pruebas reales](docs/TESTING.md), [instalación alternativa](docs/INSTALL.md) e [historial](CHANGELOG.md).

## Experimental: ABU Adaptive alpha.2

Esta rama contiene el nuevo recurso `dist/adblock-ultimate-adaptive.js`. Los dos motores alpha.1 se mantienen sin cambios. Ver [instalación y pruebas de alpha.2](docs/ADAPTIVE.md). No sustituye main hasta validar la reproducción real.

## Adaptive alpha.3

Aviso de tres segundos, identificador exclusivo `abu-adaptive-v3`, sin cambios en el motor de reproducción. Ver [guía](docs/ADAPTIVE.md). Copia oficial `dist/abu-adaptive-v2.js` disponible para revertir.

## Adaptive alpha.4

Memoria de calidad por sesión y métricas locales; alpha.3 conservada como referencia. Ver [guía de alpha.4](docs/ALPHA4.md).

## Adaptive alpha.5

Recuperación conservadora y diagnóstico ampliado. Ver [guía de alpha.5](docs/ALPHA5.md). Alpha.4 conservada como respaldo.

## Adaptive alpha.6

Correcciones de solicitudes, diagnóstico y VOD; runner de regresión. Ver [guía de alpha.6](docs/ALPHA6.md).

## Beta 1 (experimental)

Aislamiento de sesiones, caché acotada, GraphQL y diagnóstico. Ver [guía Beta 1](docs/BETA1.md). Alpha.6 conservada.

## Beta 2 (experimental)

Aislamiento de callbacks de recuperación, deduplicación limitada, timeout del puente y diagnóstico. Ver [guía Beta 2](docs/BETA2.md).

## 1.0.0 RC1 — candidata a estable

[Instalación y aceptación](docs/RC1.md). Verificar con `npm run verify:rc1`. Beta 2 permanece intacta.

## RC2 — ABU Diagnostics

Captura local opt-in de 5 minutos: `abuDiagnostics.start(5)` o `abuDiagnostics.arm(5)`. [Guía completa](docs/RC2-DIAGNOSTICS.md).

## RC3 — corrección de compatibilidad

Reemplaza RC2 para pruebas. [Guía](docs/RC3.md). Diagnóstico local conservado.

## RC4 — ajustes conservadores de diagnóstico y recuperación

[Guía RC4](docs/RC4.md). RC3 conservada como respaldo.

## RC5 — diagnóstico y recuperación conservadora

[Guía RC5](docs/RC5.md). RC4 conservada. Captura inmediata: `abuDiagnostics.start(5)`. Verificar con `npm run verify:rc5`.
