# RC7 experimental: ad-first saturation recovery

Base RC6 08f2d0209388363b7d3e701d51a6db6c5849d227. Field report: RC6 native continuity played visible advertising. The 300 s capture began ~75 s after break start; native continuity remained active until ~42 s after capture start. The full break was 117.506 s. No user log or screenshot is included.

Default: no intentional native ad pass-through during saturation. Continue the existing segment filter, suppress low-latency parts/hints while saturated, and wait if clean content is unavailable. This may cause black screens or pauses. Optional previous behavior: set localStorage.abu_allow_ads_on_saturation='true' and reload. Never promises zero ads or uninterrupted playback.

Recheck old cached sessions on both available login modes, one request per 3 s (1 s for second confirmation), 450 ms abort deadline, no token creation, no blocking the main playlist poll. Deduplicate target URLs, rotate cached targets, prefer matching codec variants and source-quality candidates in initial ordering. Require at least two live-labelled segments, no known ad tags, valid HLS time/sequence, advancing timestamps and sequence across two polls, fresh result and compatible timeline. Reject stale break/cache state. A successful recheck resumes ordinary engine behavior. Hidden-tab pause classification uses recent same-video playback and unchanged input evidence; actual resume still requires visibility. Manual intent is heuristic.

Sources/inspiration (independent implementation, not a code transplant): https://github.com/GosuDRM/TTV-AB (v41.0.2, Dec 13 and v42.0.0–42.0.1 Dec 14–15); https://github.com/Helli24/TwitchAdSolutions/releases (Dec 13); https://github.com/Helli24/TwitchAdSolutions/issues/36; https://github.com/xBandaku/TwitchAdSolutions. Public-recording fallback from TTV-AB not ported; it requires separate VOD/live alignment and access/codec validation. No third-party proxy or runtime dependency.

Preserve installed scriptlet name abu-adaptive-rc5.js; canonical artifact dist/abu-adaptive-rc7.js. Full browser and Node regression validation pending. Run npm run verify:rc7 on the development branch.
