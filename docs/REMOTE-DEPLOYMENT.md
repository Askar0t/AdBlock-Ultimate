# Remote uBlock deployment channel

The branch `release/abu-1.0.0-rc5` now serves RC6 at the existing installed path `dist/abu-adaptive-rc5.js`. The resource header deliberately stays `abu-adaptive-rc5.js text/javascript` so the existing filter remains compatible. No user configuration change required.

- Runtime: 1.0.0-rc.6
- Canonical development source and reproducible build: https://github.com/Askar0t/AdBlock-Ultimate/tree/release/abu-1.0.0-rc6 (commit 08f2d0209388363b7d3e701d51a6db6c5849d227)
- Deployment blob: 1a973bfd503c0f726fd43c152578a1c8deae6ced
- Original RC5 recovery: https://raw.githubusercontent.com/Askar0t/AdBlock-Ultimate/d7b7e5c6edc991fb05f94e86b59ded038ef0203f/dist/abu-adaptive-rc5.js

This is a deployment channel, not the RC5 development snapshot. Historical RC5 builders/tests in this branch refer to the old runtime and may fail their dist checks; run npm run verify:rc6 from the RC6 development branch instead. Main and the original RC5 commit remain unchanged.

43 focused RC6 assertions plus 54 RC5 assertions on RC6 executed in V8; generated code matched the published artifact byte for byte. Full Node regression and actual Brave/Twitch validation pending. Native continuity fallback can show ads when all alternatives are saturated; do not interpret it as an ad-free guarantee.
