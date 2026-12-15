# Remote uBlock deployment channel

Existing resource path dist/abu-adaptive-rc5.js now serves RC7. Resource header remains unchanged, runtime reports 1.0.0-rc.7.

Development: https://github.com/Askar0t/AdBlock-Ultimate/tree/release/abu-1.0.0-rc7 (commit 8355e73bdd5d59e25803441148d6b79c15245a0b). Deployment blob 9b92650a8d79d06c45959efcc7b08960ff5e7015. RC6 rollback: https://raw.githubusercontent.com/Askar0t/AdBlock-Ultimate/dca1d9ccff5399fbbd0ea63d1d10871ec921b0f5/dist/abu-adaptive-rc5.js. RC5 rollback: https://raw.githubusercontent.com/Askar0t/AdBlock-Ultimate/d7b7e5c6edc991fb05f94e86b59ded038ef0203f/dist/abu-adaptive-rc5.js.

RC7 is experimental. Default strict saturation policy does not intentionally return unfiltered native ads. Clean playback may be unavailable while Twitch serves ads on all candidates; interruptions may occur. Bounded cached-session probes continue and require two advancing clean playlists before recovery. Optional continuity preference documented in docs/RC7.md on development branch.

Validation: 60 RC7, 43 RC6 assertions (version expectation updated only), 54 RC5 assertions in V8; exact build reconstruction from RC6. Browser and full Node suite pending. This distribution branch is not a development snapshot; run npm run verify:rc7 on the RC7 development branch.
