'use strict';
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');const {generateV4}=require('./build-adaptive-v4.cjs');
function buildV5(input) {
 let s=input;
 function once(a,b){if(s.split(a).length!==2)throw Error("Anchor: "+a.slice(0,90));s=s.replace(a,()=>b);}
 once("abu-adaptive-v4.js text/javascript","abu-adaptive-v5.js text/javascript");
 if((s.match(/1\.0\.0-alpha\.4/g)||[]).length!==4)throw Error("Identity count");
 s=s.replaceAll("1.0.0-alpha.4","1.0.0-alpha.5");
 const worker=`    // ABU: observe every served playlist, including changes in cleanliness without a type switch.
    function abuObserveBackup(m, type, clean, changed, now) {
        if (!m) return;
        if (type === 'autoplay' || type.startsWith('picture-by-picture')) m.lowTierSeen = true;
        if (!clean) m.dirtySeen = true;
        if (clean && m.firstCleanMs === null) m.firstCleanMs = Math.max(0, now - m.startedAt);
        if (m.lastClean !== null && m.lastClean && !clean && !changed) m.cleanToDirty++;
        m.lastClean = clean;
        if (changed) {
            m.switches++;
            if (clean) m.cleanCommits++;
            else m.dirtyCommits++;
        }
    }
    function abuMayRecoverSoft(flag, modified, codec, live, type, metrics) {
        return !!(flag && !modified && codec === 'avc' && live && ['site','site-PS4','site-android','popout','embed'].includes(type) && metrics && !metrics.lowTierSeen && !metrics.dirtySeen);
    }
`;
 once("    function abuRememberSource(",worker+"    function abuRememberSource(");
 once("                    ${abuRememberSource.toString()}","                    ${abuObserveBackup.toString()}\n                    ${abuMayRecoverSoft.toString()}\n                    ${abuRememberSource.toString()}");
 once("firstCleanMs: null, preferred: false };","firstCleanMs: null, preferred: false, lowTierSeen: false, dirtySeen: false, dirtyCommits: 0, cleanToDirty: 0, lastClean: null };");
 once("                if (backupChanged) {\n                    if (abuSearchMetrics && streamInfo.AbuBreakMetrics === abuSearchMetrics) {\n                        abuSearchMetrics.switches++;\n                        if (streamInfo.ActiveBackupWasClean) {\n                            abuSearchMetrics.cleanCommits++;\n                            if (abuSearchMetrics.firstCleanMs === null) abuSearchMetrics.firstCleanMs = Math.max(0, Date.now() - abuSearchMetrics.startedAt);\n                        }\n                    }\n                    streamInfo.ActiveBackupPlayerType","                if (abuSearchMetrics && streamInfo.AbuBreakMetrics === abuSearchMetrics) abuObserveBackup(abuSearchMetrics, backupPlayerType, streamInfo.ActiveBackupWasClean, backupChanged, Date.now());\n                if (backupChanged) {\n                    streamInfo.ActiveBackupPlayerType");
 once("finalClean: streamInfo.ActiveBackupWasClean === true } });","finalClean: streamInfo.ActiveBackupWasClean === true, lowTierSeen: abuCompleted.lowTierSeen, dirtySeen: abuCompleted.dirtySeen, dirtyCommits: abuCompleted.dirtyCommits, cleanToDirty: abuCompleted.cleanToDirty } });");
 once("const abuSoft = SoftReloadNoStrip && !abuModifiedMaster && abuEndCodec === 'avc' && hasLiveSegments && ['site','site-PS4','site-android','popout','embed'].includes(streamInfo.LastCommittedBackupPlayerType);","const abuSoft = abuMayRecoverSoft(SoftReloadNoStrip, abuModifiedMaster, abuEndCodec, hasLiveSegments, streamInfo.LastCommittedBackupPlayerType, abuCompleted);");
 once("finalType: type, finalClean: value.finalClean === true });","finalType: type, finalClean: value.finalClean === true, lowTierSeen: value.lowTierSeen === true, dirtySeen: value.dirtySeen === true, dirtyCommits: n(value.dirtyCommits), cleanToDirty: n(value.cleanToDirty) });");
 const diag=`    const abuRecovery = { requests: 0, hardAttempts: 0, softAttempts: 0, healthySkips: 0, pausedSkips: 0, pipPausePlay: 0 };
    const abuPlayback = [];
    const abuCsaiTransport = { fetch: { during: 0, outside: 0 }, xhr: { during: 0, outside: 0 }, other: { during: 0, outside: 0 } };
    function abuObserveCsai(transport, inBreak) {
        const bucket = transport === 'fetch' ? abuCsaiTransport.fetch : transport === 'xhr' ? abuCsaiTransport.xhr : abuCsaiTransport.other;
        bucket[inBreak ? 'during' : 'outside']++;
    }
    function abuAddPlayback(value) {
        abuPlayback.push(value);
        if (abuPlayback.length > 20) abuPlayback.shift();
    }
`;
 once("    const abuHistory = [];",diag+"    const abuHistory = [];");
 once("currentResolution: resolution, breaks: abuHistory.map(r => ({...r}))","currentResolution: resolution, recoverySincePageLoad: {...abuRecovery}, csaiByTransport: Object.fromEntries(Object.entries(abuCsaiTransport).map(([k,v]) => [k,{...v}])), playbackSamples: abuPlayback.map(r => ({...r})), breaks: abuHistory.map(r => ({...r}))");
 once("clearHistory: () => { abuHistory.length = 0; }","clearHistory: () => { abuHistory.length = 0; abuPlayback.length = 0; }");
 once("        const inBreak = playerBufferState.inAdBreak === true;\n        const c = csaiRequestCounts","        const inBreak = playerBufferState.inAdBreak === true;\n        abuObserveCsai(transport, inBreak);\n        const c = csaiRequestCounts");
 once(" with NO break detected — vaft never saw this ad"," outside a detected HLS break — request observed, playback not established");
 once(" (client-side insertion, not blockable via m3u8)"," (CSAI diagnostic; request is not proof of a displayed ad)");
 once("    function doTwitchPlayerTask(isPausePlay, isReload, reloadKind) {","    function doTwitchPlayerTask(isPausePlay, isReload, reloadKind) {\n        if (isReload) abuRecovery.requests++;");
 once("        if (wasPaused && !(isReload && reloadKind === 'error-recovery')) {","        if (wasPaused && !(isReload && reloadKind === 'error-recovery')) {\n            if (isReload) abuRecovery.pausedSkips++;");
 once("        if (isReload && document.pictureInPictureElement) {","        if (isReload && document.pictureInPictureElement) {\n            abuRecovery.pipPausePlay++;");
 once("                    postTwitchWorkerMessage('ReloadSkipped');","                    abuRecovery.healthySkips++;\n                    postTwitchWorkerMessage('ReloadSkipped');");
 once("            playerBufferState.lastReloadDesc = (hardReload ? 'hard' : 'soft')","            abuRecovery[hardReload ? 'hardAttempts' : 'softAttempts']++;\n            playerBufferState.lastReloadDesc = (hardReload ? 'hard' : 'soft')");
 once("        let abuLastVideo = null;","        let abuLastVideo = null;\n        let abuVisibleSamples = 0;\n        let abuMinHeight = Infinity;\n        let abuMaxHeight = 0;");
 once("                if (!abuVisible) abuHiddenSamples++;","                if (!abuVisible) abuHiddenSamples++;\n                else {\n                    abuVisibleSamples++;\n                    if (video.videoHeight > 0) { abuMinHeight = Math.min(abuMinHeight, video.videoHeight); abuMaxHeight = Math.max(abuMaxHeight, video.videoHeight); }\n                }");
 once("            if (elapsed >= 20000) {\n                clearInterval(switchDiagTimer);","            if (elapsed >= 20000) {\n                abuAddPlayback({ label, startedAt, elapsedMs: elapsed, playheadFrozenSampleMs: frozenMs, pictureFrozenVisibleSampleMs: pictureFrozenMs, visibleSamples: abuVisibleSamples, hiddenSamples: abuHiddenSamples, minVisibleHeight: abuMinHeight === Infinity ? null : abuMinHeight, maxVisibleHeight: abuMaxHeight || null });\n                clearInterval(switchDiagTimer);");
 if(/\n[ \t]*\n/.test(s.trimEnd()))throw Error("uBO framing");
 new Function(s.slice(s.indexOf("\n")+1));
 new Function(s.split("\n").slice(1).filter(l=>!l.startsWith("#")&&!l.startsWith("// ")).join("\n").replace(/\/\*.+?\*\//gs,"").trim());
 return s;
}
function generateV5(check=false){const input=generateV4(true);const bytes=Buffer.from(input);const sha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(sha!=='9a1b19139159e072616684c77a6c7c00db377c58')throw Error('Unexpected alpha.4 base');const out=buildV5(input);const file=path.join(__dirname,'..','dist','abu-adaptive-v5.js');if(check){if(fs.readFileSync(file,'utf8')!==out)throw Error('Stale alpha.5 dist');}else fs.writeFileSync(file,out);console.log(crypto.createHash('sha256').update(out).digest('hex')+'  abu-adaptive-v5.js');return out;}
if(require.main===module)generateV5(process.argv.includes('--check'));module.exports={buildV5,generateV5};
