'use strict';
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');const {generateBeta2}=require('./build-adaptive-beta2.cjs');
function buildRC1(input){
 let s=input;
 function once(a,b){if(s.split(a).length!==2)throw Error("Anchor: "+a.slice(0,120));s=s.replace(a,()=>b);}
 once("abu-adaptive-beta2.js text/javascript","abu-adaptive-rc1.js text/javascript");
 if((s.match(/1\.0\.0-beta\.2/g)||[]).length!==4)throw Error("Identity count");s=s.replaceAll("1.0.0-beta.2","1.0.0-rc.1");
 const ds=s.indexOf("    let driftCatchUpInterval = null;"),de=s.indexOf("    const playerBufferState = {",ds);if(ds<0||de<0)throw Error("Drift bounds");
 s=s.slice(0,ds)+`    let driftCatchUpInterval = null;
    let driftCatchUpTimeout = null;
    let abuDriftOwner = null;
    function abuStopDrift() {
        if (driftCatchUpInterval !== null) clearInterval(driftCatchUpInterval);
        if (driftCatchUpTimeout !== null) clearTimeout(driftCatchUpTimeout);
        driftCatchUpInterval = null;
        driftCatchUpTimeout = null;
        const owner = abuDriftOwner;
        abuDriftOwner = null;
        try {
            if (owner && owner.video.playbackRate === owner.appliedRate) owner.video.playbackRate = owner.originalRate;
        } catch {}
    }
    function startDriftCorrection(videoElement) {
        if (!videoElement || DriftCorrectionRate <= 1 || videoElement.paused) return;
        abuStopDrift();
        if (videoElement.playbackRate !== 1) return;
        const owner = { video: videoElement, originalRate: videoElement.playbackRate, appliedRate: DriftCorrectionRate, route: document.location.pathname, epoch: abuSession.epoch };
        abuDriftOwner = owner;
        try { videoElement.playbackRate = owner.appliedRate; } catch { abuStopDrift(); return; }
        driftCatchUpInterval = setInterval(() => {
            if (abuDriftOwner !== owner) return;
            try {
                if (owner.route !== document.location.pathname || owner.epoch !== abuSession.epoch || abuDiagnosticVideo() !== owner.video || owner.video.paused || owner.video.playbackRate !== owner.appliedRate) { abuStopDrift(); return; }
                const vid = owner.video;
                if (vid.buffered.length > 0 && vid.buffered.end(vid.buffered.length - 1) - vid.currentTime <= 1) abuStopDrift();
            } catch { abuStopDrift(); }
        }, 500);
        driftCatchUpTimeout = setTimeout(() => { if (abuDriftOwner === owner) abuStopDrift(); }, 30000);
    }
`+s.slice(de);
 once("        abuLifecycle.reloadGeneration++;\n        playerForMonitoringBuffering = null;","        abuLifecycle.reloadGeneration++;\n        abuStopDrift();\n        playerForMonitoringBuffering = null;");
 once("                        if (e.data.hasAds && (driftCatchUpInterval || driftCatchUpTimeout)) {\n                            if (driftCatchUpInterval) { clearInterval(driftCatchUpInterval); driftCatchUpInterval = null; }\n                            if (driftCatchUpTimeout) { clearTimeout(driftCatchUpTimeout); driftCatchUpTimeout = null; }\n                            try { getPlayerVideoElement().playbackRate = 1.0; } catch {}\n                        }","                        if (e.data.hasAds) abuStopDrift();");
 once("            const abuReloadCtx = abuReloadContext();","            abuStopDrift();\n            const abuReloadCtx = abuReloadContext();\n            const abuInputAtReload = playerBufferState.lastUserInputAt;");
 once("                        if (currentQualityLS) {\n                            localStorage.setItem(lsKeyQuality, currentQualityLS);","                        const abuPreferencesUnchanged = playerBufferState.lastUserInputAt === abuInputAtReload;\n                        if (abuPreferencesUnchanged && currentQualityLS) {\n                            localStorage.setItem(lsKeyQuality, currentQualityLS);");
 for(const cond of ["currentMutedLS","currentVolumeLS","currentLowLatencyLS !== null","currentPersistenceLS !== null"])once("                        if ("+cond+") {\n                            localStorage.setItem(","                        if (abuPreferencesUnchanged && "+cond+") {\n                            localStorage.setItem(");
 once("                        if (currentVideo && currentVideo.muted && !userIntendedMute && !playerBufferState.userMuteIntent)","                        if (abuPreferencesUnchanged && currentVideo && currentVideo.muted && !userIntendedMute && !playerBufferState.userMuteIntent)");
 once("target !== getPlayerVideoElement()) return;","target !== abuDiagnosticVideo()) return;");
 once("                    const v = getPlayerVideoElement();\n                    const wasInitiallyUnmuted","                    const v = abuDiagnosticVideo();\n                    const wasInitiallyUnmuted");
 once("                                const cur = getPlayerVideoElement();\n                                if (cur) {\n                                    cur.muted = false;","                                const cur = abuDiagnosticVideo();\n                                if (cur) {\n                                    cur.muted = false;");
 const guard="                            if (playerBufferState.userMuteIntent) return;";
 if(s.split(guard).length!==3)throw Error("Expected two restore guards");
 s=s.replaceAll(guard,"                            if (playerBufferState.userMuteIntent || playerBufferState.lastUserInputAt !== abuInputAtReload) return;");
 once("            const videoBeforeReload = getPlayerVideoElement();","            const videoBeforeReload = abuDiagnosticVideo();");
 once("    const abuLastReloadByWorker = new WeakMap();","    const abuLastReloadByWorker = new WeakMap();\n    let abuRestoreCleanup = null;\n    function abuCancelRestore() { const cleanup = abuRestoreCleanup; abuRestoreCleanup = null; if (cleanup) cleanup(); }");
 once("        abuStopDrift();\n        playerForMonitoringBuffering = null;","        abuStopDrift();\n        abuCancelRestore();\n        playerForMonitoringBuffering = null;");
 once("            abuStopDrift();\n            const abuReloadCtx","            abuStopDrift();\n            abuCancelRestore();\n            const abuReloadCtx");
 once("                        let done = false;\n                        const restore = () => {\n                            if (done) return;\n                            done = true;\n                            document.removeEventListener('canplay', listener, true);\n                            document.removeEventListener('playing', listener, true);\n                            document.removeEventListener('loadeddata', listener, true);","                        let done = false;\n                        let restoreTimer = null;\n                        const cleanup = () => {\n                            done = true;\n                            if (restoreTimer !== null) clearTimeout(restoreTimer);\n                            document.removeEventListener('canplay', listener, true);\n                            document.removeEventListener('playing', listener, true);\n                            document.removeEventListener('loadeddata', listener, true);\n                            if (abuRestoreCleanup === cleanup) abuRestoreCleanup = null;\n                        };\n                        const restore = () => {\n                            if (done) return;\n                            cleanup();");
 once("                        setTimeout(restore, 4000);","                        abuRestoreCleanup = cleanup;\n                        restoreTimer = setTimeout(restore, 4000);");
 // Keep existing restoration on failure: pending listener and 5.5s backstop can undo our pre-mute.
 once("            playerState.setSrc({ isNewMediaPlayerInstance: hardReload, refreshAccessToken: refreshToken });","            try {\n                playerState.setSrc({ isNewMediaPlayerInstance: hardReload, refreshAccessToken: refreshToken });\n                abuLifecycle.reloadSetSrcCalls++;\n            } catch (error) {\n                abuLifecycle.reloadSetSrcFailures++;\n                console.warn('[ABU] Player recovery could not start');\n                return;\n            }");
 once("duplicateReloads: 0, bridgeFailures: 0 };","duplicateReloads: 0, bridgeFailures: 0, reloadSetSrcCalls: 0, reloadSetSrcFailures: 0 };");
 once("        let abuFramePairs = 0;","        let abuFramePairs = 0;\n        let abuDiscontinuities = 0;");
 once("                if (abuLastVideo !== video) { lastTime = null; lastTrailFrames = null; runMs = 0; }\n                if (abuLastVideo !== video || !abuVisible || abuLastVisible !== abuVisible) { lastFrames = null; pictureRunMs = 0; }","                const discontinuity = abuLastVideo !== video || video.seeking || (lastTime !== null && (t < lastTime - 0.1 || t - lastTime > 2)) || (frames !== null && lastFrames !== null && frames < lastFrames);\n                if (discontinuity) {\n                    if (abuLastVideo !== null) abuDiscontinuities++;\n                    lastTime = null; lastTrailFrames = null; lastFrames = null; runMs = 0; pictureRunMs = 0;\n                }\n                if (!abuVisible || abuLastVisible !== abuVisible) { lastFrames = null; pictureRunMs = 0; }");
 once("                lastFrames = abuVisible ? frames : null;","                if (!abuVisible || video.paused || lastTime === null || t <= lastTime + 0.05) pictureRunMs = 0;\n                lastFrames = abuVisible ? frames : null;");
 once("visibleAdvancingFramePairs: abuFramePairs, pictureFrozenVisibleSampleMs:","visibleAdvancingFramePairs: abuFramePairs, discontinuities: abuDiscontinuities, pictureFrozenVisibleSampleMs:");
 for(const [name,variable,message,local] of [["Client-Version","ClientVersion","UpdateClientVersion","abuClientVersion"],["Client-Session-Id","ClientSession","UpdateClientSession","abuClientSession"],["Client-Integrity","ClientIntegrityHeader","UpdateClientIntegrityHeader","abuClientIntegrity"],["Authorization","AuthorizationHeader","UpdateAuthorizationHeader","abuAuthorization"]]){
 const getter="abuHeader(init.headers, '"+name+"')";once("                    if (typeof "+getter+" === 'string' && "+getter+" !== "+variable+") {\n                        postTwitchWorkerMessage('"+message+"', "+variable+" = "+getter+");","                    const "+local+" = "+getter+";\n                    if (typeof "+local+" === 'string' && "+local+" !== "+variable+") {\n                        postTwitchWorkerMessage('"+message+"', "+variable+" = "+local+");");}
 once("    function abuSnapshot() {\n        const sum","    function abuSnapshot() {\n        abuSyncRoute();\n        const sum");
 once("    function countCsaiRequest(csaiType, transport) {\n        const inBreak","    function countCsaiRequest(csaiType, transport) {\n        abuSyncRoute();\n        const inBreak");
 if(/\n[ \t]*\n/.test(s.trimEnd()))throw Error("uBO framing");
 new Function(s.slice(s.indexOf("\n")+1));new Function(s.split("\n").slice(1).filter(l=>!l.startsWith("#")&&!l.startsWith("// ")).join("\n").replace(/\/\*.+?\*\//gs,"").trim());
 return s;
}
function generateRC1(check=false){const input=generateBeta2(true);const bytes=Buffer.from(input);const sha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(sha!=='4c0e010ded1470c865f4bfcd0c3c4e4bcdc24704')throw Error('Unexpected beta.2 base');const out=buildRC1(input);const file=path.join(__dirname,'..','dist','abu-adaptive-rc1.js');if(check){if(fs.readFileSync(file,'utf8')!==out)throw Error('Stale rc.1 dist');}else fs.writeFileSync(file,out);console.log(crypto.createHash('sha256').update(out).digest('hex')+'  abu-adaptive-rc1.js');return out;}
if(require.main===module)generateRC1(process.argv.includes('--check'));module.exports={buildRC1,generateRC1};
