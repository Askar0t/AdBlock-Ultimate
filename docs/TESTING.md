# Pruebas de aceptación

Las pruebas automatizadas verifican sintaxis, integridad de snapshots, reproducibilidad, encabezado uBO y salida temprana cuando el dominio no coincide, ABU está desactivado o ya existe otro motor. No simulan un reproductor ni prueban anuncios reales. Antes de declarar estable, probar cada motor por separado, con sesión iniciada en Brave/uBO completo.

- [ ] Carga ABU (window.adBlockUltimate) y Worker interceptado.
- [ ] Pre-roll: abrir varios canales, registrar si hay anuncio, espera y resolución.
- [ ] Mid-roll: observar al menos tres cortes naturales; registrar tiempo sin reproducción, calidad y recuperación.
- [ ] VOD: comprobar publicidad y seek; continuidad de reproducción.
- [ ] Calidad automática y manual, 1080p/1440p cuando disponible.
- [ ] Pausa, silencio, cambio de canal, segundo plano, PiP, raids y pérdida de red.
- [ ] Ausencia de recargas repetidas y errores 1000–4000.
- [ ] Desactivación y vuelta al script anterior.

No compartir HAR, tokens, cookies, firmas ni URLs de playlists. Compartir solo mensajes sanitizados de ABU, descripción de síntomas, hora aproximada, navegador, motor y tipo de anuncio. Si todos los streams llevan publicidad, ningún script puede reconstruir contenido que Twitch no entrega.
