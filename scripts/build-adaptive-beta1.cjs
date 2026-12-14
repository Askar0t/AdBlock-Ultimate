'use strict';
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');const {generateV6}=require('./build-adaptive-v6.cjs');
function buildBeta1(input){
 let s=input;
 function once(a,b){if(s.split(a).length!==2)throw Error("Anchor: "+a.slice(0,100));s=s.replace(a,()=>b);}
 once("abu-adaptive-v6.js text/javascript","abu-adaptive-beta1.js text/javascript");
 if((s.match(/1\.0\.0-alpha\.6/g)||[]).length!==4)throw Error("Identity count");
 s=s.replaceAll("1.0.0-alpha.6","1.0.0-beta.1");
 const helpers=`    // ABU: page-side isolation. Do not issue player control actions for a known other channel/worker.
    const abuSession = { route: null, epoch: 0, staleSignals: 0, staleSummaries: 0, cancelledDiagnostics: 0, workerTerminations: 0 };
    const abuReloadKinds = Object.create(null);
    function abuRouteChannel(location) {
        if (!location || !['www.twitch.tv','twitch.tv'].includes(location.hostname)) return null;
        const match = /^\\/([a-z0-9_]{1,25})\\/?$/i.exec(location.pathname);
        if (!match || ['directory','downloads','subscriptions','settings','inventory','search','videos','collections','wallet','turbo','drops','friends','following'].includes(match[1].toLowerCase())) return null;
        return match[1].toLowerCase();
    }
    function abuChannelMatches(location, channel) {
        const routeChannel = abuRouteChannel(location);
        return !routeChannel || !channel || routeChannel === String(channel).toLowerCase();
    }
    function abuSignalMatches(location, channel, sender, activeWorker) {
        return abuChannelMatches(location, channel) && (!activeWorker || activeWorker === sender);
    }
    function abuActiveWorker(sender) {
        try {
            const cached = playerForMonitoringBuffering?.player?.core?.worker;
            if (cached && cached === sender) return cached;
            return getPlayerAndState()?.player?.core?.worker || cached || null;
        } catch { return null; }
    }
    function abuSyncRoute() {
        const route = document.location.pathname;
        if (abuSession.route === route) return;
        const initial = abuSession.route === null;
        abuSession.route = route;
        abuSession.epoch++;
        if (initial) return;
        if (switchDiagTimer !== null) { clearInterval(switchDiagTimer); switchDiagTimer = null; abuSession.cancelledDiagnostics++; }
        abuHideNotice();
        abuNotice.active = false;
        abuNotice.deadline = 0;
        abuNotice.route = route;
        playerBufferState.inAdBreak = false;
        playerBufferState.allBackupsAdLaden = false;
        playerBufferState.position = 0;
        playerBufferState.numSame = 0;
        isActivelyStrippingAds = false;
    }
    function abuAcceptSignal(worker, data) {
        abuSyncRoute();
        if (abuSignalMatches(document.location, data.channel, worker, abuActiveWorker(worker))) return true;
        abuSession.staleSignals++;
        return false;
    }
    // Rewrite only the existing live playback-token operation, preserving mixed batches, VODs and mini-player requests.
    function abuRewriteGql(init, forcedType) {
        if (!init || typeof init.body !== 'string' || !forcedType || !init.body.includes('PlaybackAccessToken')) return init;
        const parsed = abuParseJson(init.body);
        if (!parsed || typeof parsed !== 'object') return init;
        const operations = Array.isArray(parsed) ? parsed : [parsed];
        let changed = false;
        for (const op of operations) {
            if (!op || typeof op !== 'object' || !['PlaybackAccessToken','PlaybackAccessToken_Template'].includes(op.operationName)) continue;
            const v = op.variables;
            if (!v || v.isVod === true || v.isLive === false || typeof v.playerType !== 'string' || !v.playerType || v.playerType === 'picture-by-picture' || v.playerType === forcedType) continue;
            v.playerType = forcedType;
            changed = true;
        }
        return changed ? {...init, body: JSON.stringify(parsed)} : init;
    }
`;
 once("    const abuHistory = [];",helpers+"    const abuHistory = [];");
 once("currentResolution: resolution, vodSincePageLoad:", "currentResolution: resolution, sessionSincePageLoad: {epoch: abuSession.epoch, staleSignals: abuSession.staleSignals, staleSummaries: abuSession.staleSummaries, cancelledDiagnostics: abuSession.cancelledDiagnostics, workerTerminations: abuSession.workerTerminations}, reloadKindsSincePageLoad: {...abuReloadKinds}, vodSincePageLoad:");
 once("try { const v = getPlayerVideoElement(); if (v && v.videoWidth > 0", "try { const v = abuDiagnosticVideo(); if (v && v.videoWidth > 0");
 once("                    if (e.data.key == 'UpdateAdBlockBanner') {","                    if (!e.data || typeof e.data !== 'object') return;\n                    if (['UpdateAdBlockBanner','PauseResumePlayer','ReloadPlayer','RecentRequests'].includes(e.data.key) && !abuAcceptSignal(this, e.data)) return;\n                    if (e.data.key == 'UpdateAdBlockBanner') {");
 once("startSwitchPlaybackDiag(e.data.hasAds ? 'ad start' : 'ad end');","startSwitchPlaybackDiag(e.data.hasAds ? 'ad start' : 'ad end', e.data.channel, e.data.breakStartedAt);");
 once("                        if (abuRecordBreak(e.data.value))","                        if (!abuChannelMatches(document.location, e.data.value?.channel)) { abuSession.staleSummaries++; return; }\n                        if (abuRecordBreak(e.data.value))");
 once("                    if (event.data.key == 'FetchRequest') {","                    if (event.data?.key == 'FetchRequest') {");
 once("                    if (crashed) return;\n                    crashed = true;","                    if (crashed) return;\n                    crashed = true;\n                    if (!abuAcceptSignal(this, {})) return;");
 once("                });\n            }\n        };\n        let workerInstance = reinsertWorkers","                });\n            }\n            terminate() {\n                if (hookedTwitchWorkers.has(this)) {\n                    hookedTwitchWorkers.delete(this);\n                    const index = twitchWorkers.indexOf(this);\n                    if (index >= 0) twitchWorkers.splice(index, 1);\n                    abuSession.workerTerminations++;\n                }\n                return super.terminate();\n            }\n        };\n        let workerInstance = reinsertWorkers");
 once("        if (getWasmWorkerJs.cache[twitchBlobUrl]) {\n            return getWasmWorkerJs.cache[twitchBlobUrl];\n        }","        if (getWasmWorkerJs.cache[twitchBlobUrl]) {\n            const hit = getWasmWorkerJs.cache[twitchBlobUrl];\n            delete getWasmWorkerJs.cache[twitchBlobUrl];\n            getWasmWorkerJs.cache[twitchBlobUrl] = hit;\n            return hit;\n        }");
 once("        getWasmWorkerJs.cache[twitchBlobUrl] = text;\n        return text;","        if (text && text.length <= 8 * 1024 * 1024) {\n            getWasmWorkerJs.cache[twitchBlobUrl] = text;\n            const keys = Object.keys(getWasmWorkerJs.cache);\n            while (keys.length > 4) delete getWasmWorkerJs.cache[keys.shift()];\n        }\n        return text;");
 // Only add channel identity to messages emitted in the known streamInfo branch.
 const start=s.indexOf("        streamInfo.LastSeenAt = Date.now();",s.indexOf("    async function processM3U8(")),end=s.indexOf("    function parseAttributes(",start);
 if(start<0||end<0)throw Error("process bounds");
 let part=s.slice(start,end),n=0;
 part=part.replace(/key: '(UpdateAdBlockBanner|ReloadPlayer|PauseResumePlayer)'/g,(match,key)=>{n++;return match+", channel: streamInfo.ChannelName, breakStartedAt: streamInfo.AdBreakStartedAt"});
 if(n<7)throw Error("signal count "+n);
 s=s.slice(0,start)+part+s.slice(end);
 once(" all-stripped polls, freeze duration: "," all-stripped polls, wall-clock since first all-stripped observation (not measured playback freeze): ");
 once("    function monitorPlayerBuffering() {\n","    function monitorPlayerBuffering() {\n        abuSyncRoute();\n");
 once("                        if (!playerBufferState.weJustPaused ||","                        if (playerForMonitoringBuffering?.player?.getHTMLVideoElement?.() !== video) return;\n                        if (!playerBufferState.weJustPaused ||");
 once("                    video.addEventListener('play', () => {\n                        playerBufferState.userPauseIntent","                    video.addEventListener('play', () => {\n                        if (playerForMonitoringBuffering?.player?.getHTMLVideoElement?.() !== video) return;\n                        playerBufferState.userPauseIntent");
 once("            if (!cachedRootNode) {","            if (!cachedRootNode || !cachedRootNode.isConnected) {");
 const diagHelper=`    function abuDiagnosticVideo() {
        try {
            const current = playerForMonitoringBuffering?.player?.getHTMLVideoElement?.();
            if (current && current.isConnected !== false && !current.dataset?.tasAdHidden) return current;
        } catch {}
        return getPlayerVideoElement();
    }
`;
 once("    let switchDiagTimer = null;\n    function startSwitchPlaybackDiag(label) {",diagHelper+"    let switchDiagTimer = null;\n    function startSwitchPlaybackDiag(label, channel, breakStartedAt) {");
 once("        if (switchDiagTimer) {\n            clearInterval(switchDiagTimer);\n            switchDiagTimer = null;\n        }\n        const startedAt = Date.now();","        if (switchDiagTimer !== null) {\n            clearInterval(switchDiagTimer);\n            switchDiagTimer = null;\n            abuSession.cancelledDiagnostics++;\n        }\n        const epoch = abuSession.epoch;\n        const route = document.location.pathname;\n        const startedAt = Date.now();");
 once("        let abuVisibleSamples = 0;","        let abuVisibleSamples = 0;\n        let abuVisibleStallMs = 0;\n        let abuHiddenStallMs = 0;\n        let abuPausedSamples = 0;\n        let abuLastVisible = null;\n        let abuLastPaused = false;");
 once("        switchDiagTimer = setInterval(() => {\n            ticks++;","        switchDiagTimer = setInterval(() => {\n            if (epoch !== abuSession.epoch || route !== document.location.pathname) { clearInterval(switchDiagTimer); switchDiagTimer = null; abuSession.cancelledDiagnostics++; return; }\n            ticks++;");
 once("            try { video = getPlayerVideoElement(); } catch {}\n            if (video) {","            try { video = abuDiagnosticVideo(); } catch {}\n            if (video) {");
 once("                if (!abuVisible) abuHiddenSamples++;","                if (video.paused) abuPausedSamples++;\n                if (!abuVisible) abuHiddenSamples++;");
 once("                if (abuLastVideo !== video || !abuVisible) { lastFrames = null; pictureRunMs = 0; }","                if (abuLastVideo !== video || !abuVisible || abuLastVisible !== abuVisible) { lastFrames = null; pictureRunMs = 0; }");
 once("                        frozenMs += tickMs;\n                        runMs += tickMs;","                        frozenMs += tickMs;\n                        if (!video.paused && !abuLastPaused && abuLastVisible === abuVisible) {\n                            if (abuVisible) abuVisibleStallMs += tickMs; else abuHiddenStallMs += tickMs;\n                        }\n                        runMs += tickMs;");
 once("                lastTime = t;\n                if (ticks % 2 === 0) {","                lastTime = t;\n                abuLastVisible = abuVisible;\n                abuLastPaused = video.paused;\n                if (ticks % 2 === 0) {");
 once("abuLastVideo = null; lastTime = null; lastFrames = null; lastTrailFrames = null; runMs = 0; pictureRunMs = 0;","abuLastVideo = null; lastTime = null; lastFrames = null; lastTrailFrames = null; runMs = 0; pictureRunMs = 0; abuLastVisible = null; abuLastPaused = false;");
 once("abuAddPlayback({ label, startedAt, elapsedMs: elapsed, playheadFrozenSampleMs: frozenMs, pictureFrozenVisibleSampleMs: pictureFrozenMs, visibleSamples: abuVisibleSamples, hiddenSamples: abuHiddenSamples,","abuAddPlayback({ label, channel: typeof channel === 'string' && /^[a-z0-9_]{1,25}$/i.test(channel) ? channel : null, breakStartedAt: Number.isSafeInteger(breakStartedAt) && breakStartedAt > 0 ? breakStartedAt : null, epoch, startedAt, elapsedMs: elapsed, playheadFrozenSampleMs: frozenMs, visibleUnpausedStallSampleMs: abuVisibleSamples > 1 ? abuVisibleStallMs : null, hiddenUnpausedStallSampleMs: abuHiddenSamples > 1 ? abuHiddenStallMs : null, pausedSamples: abuPausedSamples, pictureFrozenVisibleSampleMs: abuVisibleSamples > 1 ? pictureFrozenMs : null, visibleSamples: abuVisibleSamples, hiddenSamples: abuHiddenSamples,");
 once("            abuRecovery[hardReload ? 'hardAttempts' : 'softAttempts']++;","            abuRecovery[hardReload ? 'hardAttempts' : 'softAttempts']++;\n            const abuKind = ['early','post-ad','codec-swap','worker-recovery','untracked-ads','error-recovery'].includes(reloadKind) ? reloadKind : 'other';\n            abuReloadKinds[abuKind] = (abuReloadKinds[abuKind] || 0) + 1;");
 once("        twitchWorkers.forEach((worker) => {\n            worker.postMessage({key: key, value: value});\n        });","        const active = abuActiveWorker(null);\n        const targets = new Set();\n        if (active && hookedTwitchWorkers.has(active)) targets.add(active);\n        if (!targets.size || key.startsWith('Update')) for (const worker of twitchWorkers) targets.add(worker);\n        for (const worker of targets) { try { worker.postMessage({key: key, value: value}); } catch {} }");
 const gqlStart=s.indexOf("                    // Get rid of mini player above chat"),gqlEnd=s.indexOf("\n                }\n            }\n            const csaiType",gqlStart);
 if(gqlStart<0||gqlEnd<0)throw Error("gql bounds");
 s=s.slice(0,gqlStart)+"                    const rewritten = abuRewriteGql(init, ForceAccessTokenPlayerType);\n                    if (rewritten !== init) { console.log('[ABU] Live playback-token operation updated'); init = rewritten; arguments[1] = rewritten; }"+s.slice(gqlEnd);
 // Separate cache-use counters from new token requests. Observational, does not change fallback ordering.
 once("lastClean: null };","lastClean: null, cacheUses: 0 };");
 once("                    let encodingsM3u8 = streamInfo.BackupEncodingsM3U8Cache[playerType];\n                    if (!encodingsM3u8) {","                    let encodingsM3u8 = streamInfo.BackupEncodingsM3U8Cache[playerType];\n                    if (encodingsM3u8 && abuSearchMetrics) abuSearchMetrics.cacheUses++;\n                    if (!encodingsM3u8) {");
 once("cleanToDirty: abuCompleted.cleanToDirty } });","cleanToDirty: abuCompleted.cleanToDirty, cacheUses: abuCompleted.cacheUses, allStrippedPolls: streamInfo.TotalAllStrippedPolls || 0 } });");
 once("cleanToDirty: n(value.cleanToDirty) });","cleanToDirty: n(value.cleanToDirty), cacheUses: n(value.cacheUses), allStrippedPolls: n(value.allStrippedPolls) });");
 once("tokenAttempts: sum('tokenAttempts'), switches:","tokenAttempts: sum('tokenAttempts'), cacheUses: sum('cacheUses'), switches:");
 if(/\n[ \t]*\n/.test(s.trimEnd()))throw Error("uBO framing");
 new Function(s.slice(s.indexOf("\n")+1));
 new Function(s.split("\n").slice(1).filter(l=>!l.startsWith("#")&&!l.startsWith("// ")).join("\n").replace(/\/\*.+?\*\//gs,"").trim());
 return s;
}
function generateBeta1(check=false){const input=generateV6(true);const bytes=Buffer.from(input);const sha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(sha!=='6ee1001b33facfaf58710e0835f1ec0e6fefe1d0')throw Error('Unexpected alpha.6 base');const out=buildBeta1(input);const file=path.join(__dirname,'..','dist','abu-adaptive-beta1.js');if(check){if(fs.readFileSync(file,'utf8')!==out)throw Error('Stale beta.1 dist');}else fs.writeFileSync(file,out);console.log(crypto.createHash('sha256').update(out).digest('hex')+'  abu-adaptive-beta1.js');return out;}
if(require.main===module)generateBeta1(process.argv.includes('--check'));module.exports={buildBeta1,generateBeta1};
