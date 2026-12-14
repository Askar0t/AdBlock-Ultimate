# Roadmap

1. Validar inyección uBO y reproducción real de ambos motores.
2. Comparar bloqueos, segundos sin reproducción y errores por corte, con misma configuración.
3. Importar pruebas de playlists anonimizadas y evaluar diferencias de AtomicTTV y TTV AB respetando licencias.
4. Integrar solo cambios compatibles con pruebas de regresión; motor único adaptativo pendiente.
5. Publicar estable únicamente tras pruebas reales. Mantener ramas/commits para reversión.

## Cierre 1.0.0

- [x] Alpha.1–6 y Beta 1–2: iteraciones publicadas por separado.
- [x] RC1: candidata y pruebas sintéticas.
- [ ] Verificación Node integral y pruebas reales de [RC1](RC1.md).
- [ ] Publicar 1.0.0 Stable si se cumplen criterios; RC2 si hay regresiones.

- [x] RC2: diagnóstico opt-in y exportación local.
- [ ] Validar captura RC2 y criterios RC1 antes de Stable.

- [x] RC3: aislamiento del control de diagnóstico tras fallo real de RC2.
- [ ] Validar arranque y captura en Brave antes de Stable.

- [x] RC4: corregir latencia de diagnóstico y reducir recargas consecutivas solo con evidencia suficiente.
- [ ] Validar RC4 en Brave y ejecutar Node integral antes de Stable.

- [x] RC5: cierre robusto de diagnóstico, recuperación conservadora y sonda de calidad limitada.
- [ ] Validación real RC5 y Node integral; VOD y múltiples canales antes de Stable.
