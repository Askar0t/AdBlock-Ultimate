# RC6 — Continuity and Recovery (experimental)

Base RC5 d7b7e5c6edc991fb05f94e86b59ded038ef0203f. The field capture began mid-break at 360p, readyState 2, paused, 39 ms buffered. Repeated saturated backups and all-stripped polls were observed.

- When all backups are ad-laden, two or more all-stripped polls have occurred, native media has no live-labelled segment and no clean backup is available, latch native continuity for the rest of the break. Return native media, restore only native playlist URIs and stop repeated searches until ad-end. Ads may appear. No indefinite stale replay or global cache clearing. Already in-flight searches may finish; late commits guarded. Next break uses normal strategy.
- Return async playlist processing promises so failures reject instead of leaving wrapper pending.
- One-shot resume heuristic requires recent visible playback of same element, starvation during tracked live break, same epoch, no recent interaction, sufficient data and no saturation or native continuity. No repeated resume for same pending event. Manual/media-key intent cannot be inferred perfectly.
- Exact English Twitch notice text hidden reversibly only with fresh clean evidence, visible ready playback and current channel; no generic errors, countdown alone or fallback warnings hidden. DOM may vary.
- Local diagnostics add continuity-fallback, pause-recovery, playheadMs, userPauseIntent and continuityFallback. No user logs published.
- Resource header deliberately retains installed name abu-adaptive-rc5.js; development branch keeps RC5 dist intact and RC6 dist separately.

43 focused assertions executed in V8; JS syntax and uBO framing checked. Full Node regression and real Twitch tests pending. Run npm run verify:rc6 on RC6 branch.
