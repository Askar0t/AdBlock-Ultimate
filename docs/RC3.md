# RC3 — compatibilidad del canal de diagnóstico

Base RC2 19d3308b021721dd32db7c572e9170ec835ed174. La primera captura real completó 300,005 s, 203 eventos (201 muestras y dos límites), 0 descartes; las 201 muestras mostraron 0×0, readyState 0, paused=true. Una recarga hard antes de la captura, sin cortes registrados. La consola mostró TypeError leyendo startsWith en IVS con stack en Worker.postMessage durante construcción. La causa probable es el mensaje nuevo UpdateAbuDiagnosticUntil enviado antes de inicializar IVS y entregado también al listener nativo. No se ha reproducido el fallo en Brave desde el entorno de desarrollo.

## Corrección
- Se elimina el envío de diagnóstico desde el constructor; el worker nuevo recibe el plazo mediante la variable ya incrustada en su código.
- El listener del mensaje exclusivo de diagnóstico se registra antes de evaluar IVS, en captura, y detiene su propagación. Los otros mensajes siguen su ruta original.
- WeakSet de workers con inyección RC3 conocida; no enviar control de diagnóstico a blobs reutilizados no verificados. Eliminar al terminar. Los workers no compatibles no aportan eventos detallados.
- Contador workerErrors desde carga, incluso si la captura se inició posteriormente. No implica que ABU sea causa de todos los errores.
- Sin cambios de política HLS, tokens, VOD, códecs o interfaz.

## Prueba inmediata
Cerrar pestañas Twitch, renovar recursos uBO, userResourcesLocation file:///C:/AdBlock-Ultimate/dist/abu-adaptive-rc3.js, filtro twitch.tv##+js(abu-adaptive-rc3). Verificar versión 1.0.0-rc.3. Primero reproducir un directo sin iniciar captura. Si funciona, abuDiagnostics.start(5) en ese mismo directo; confirmar que continúa reproduciendo y adjuntar JSON. Si vuelve a fallar, volver a RC1 (o Beta 2 si RC1 tampoco funciona). No mantener múltiples recursos. Revisar arranque y control de diagnóstico antes de aceptar Stable. npm run verify:rc3. Las pruebas sintéticas comprueban listener, filtro de destinatarios y ciclo de control, no sustituyen IVS real. RC2 conservada para auditoría, no recomendada para uso.
