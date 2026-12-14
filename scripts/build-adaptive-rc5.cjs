'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const {generateRC4}=require('./build-adaptive-rc4.cjs');
function buildRC5(input){
let s=input;function once(a,b){if(s.split(a).length!==2)throw Error("Anchor: "+a.slice(0,120));s=s.replace(a,()=>b);}
once("abu-adaptive-rc4.js text/javascript","abu-adaptive-rc5.js text/javascript");
s=s.replaceAll("1.0.0-rc.4","1.0.0-rc.5");
once("'reload-retry','reload-cancelled'];","'reload-retry','reload-cancelled','quality-probe'];");
once("            out.latencyMs = validLatency ? data.latencyMs : null;","            out.latencyMs = validLatency ? data.latencyMs : null;\n            out.latencySource = validLatency && ['ivs','seekable'].includes(data.latencySource) ? data.latencySource : 'unavailable';");
once("        if (['ad start','ad end'].includes(data.label)) out.label = data.label;","        if (['ad start','ad end'].includes(data.label)) out.label = data.label;\n        if (['healthy-awaiting-signal','fresh-confirmation','fallback','timeout','rejected','accepted','stale'].includes(data.decision)) out.decision = data.decision;");
once("    const abuDiagState = { active: false, armed: false, startedAt: 0, deadline: 0, minutes: 5, autoDownload: true, timer: null, events: [], dropped: 0, lastSampleAt: 0, lastReport: null, startSnapshot: null };","    const abuDiagState = { active: false, armed: false, armedAt: null, startedAt: 0, deadline: 0, minutes: 5, captureTrigger:'manual', autoDownload: true, timer: null, deadlineTimer:null, downloadAttempted:false, downloadRequested:false, events: [], dropped: 0, lastSampleAt: 0, lastReport: null, startSnapshot: null };\n    function abuDiagCheckDeadline() {\n        if (abuDiagState.active && Date.now() >= abuDiagState.deadline) { abuDiagFinish('deadline'); return true; }\n        return false;\n    }");
once("        if (now > abuDiagState.deadline && kind !== 'capture-end') return;","        if (kind !== 'capture-end' && now >= abuDiagState.deadline) { abuDiagCheckDeadline(); return; }");
once("            if (abuDiagState.events.length >= 5000) { abuDiagState.dropped++; return; }","            if (abuDiagState.events.length >= (kind === 'capture-end' ? 5000 : 4999)) { abuDiagState.dropped++; return; }");
once("    function abuDiagSample() {",`    function abuDiagLatencyReading(video, live, player) {
        if (!live || !video) return {ms:null,source:'unavailable'};
        try {
            if (video.readyState >= 2 && player?.getHTMLVideoElement?.() === video && typeof player.getLiveLatency === 'function') {
                const n = player.getLiveLatency();
                if (Number.isFinite(n) && n > 0 && n < 3600) return {ms:Math.round(n*1000),source:'ivs'};
            }
        } catch {}
        const ms = abuDiagLatency(video,live);
        return {ms,source:ms===null?'unavailable':'seekable'};
    }
    function abuDiagSample() {`);
once("        if (now >= abuDiagState.deadline) { abuDiagFinish('deadline'); return; }","        if (abuDiagCheckDeadline()) return;");
once("            latency = abuDiagLatency(v, abuDiagRoute().routeType === 'live');","            const reading = abuDiagLatencyReading(v, abuDiagRoute().routeType === 'live', playerForMonitoringBuffering?.player);\n            latency = reading.ms;");
once("latencyValid:latency!==null});","latencyValid:latency!==null,latencySource:reading.source});");
once("endedAt:Date.now(),plannedMinutes:abuDiagState.minutes,trigger,","endedAt:trigger==='deadline'?abuDiagState.deadline:Date.now(),finalizedAt:abuDiagState.active?null:Date.now(),deadlineAt:abuDiagState.deadline,elapsedMs:Math.max(0,Math.min(Date.now(),abuDiagState.deadline)-abuDiagState.startedAt),deadlineDelayMs:trigger==='deadline'?Math.max(0,Date.now()-abuDiagState.deadline):null,captureTrigger:abuDiagState.captureTrigger,complete:trigger==='deadline'&&!abuDiagState.active,reportState:abuDiagState.active?'partial':'final',plannedMinutes:abuDiagState.minutes,trigger,");
once("latencyMs is a bounded seekable-edge estimate; null means unavailable or invalid, not zero latency.","latencyMs is server-to-player IVS latency when latencySource=ivs, or a bounded seekable-edge estimate when latencySource=seekable; null means unavailable. These are different measurements.");
once("        if (!abuDiagState.active) { abuDiagState.armed = false; return null; }","        if (!abuDiagState.active) { abuDiagState.armed = false; return abuDiagStatus(); }\n        if (Date.now() >= abuDiagState.deadline && trigger !== 'pagehide') trigger = 'deadline';");
once("        abuDiagState.timer = null;\n        abuDiagSignalWorkers();","        abuDiagState.timer = null;\n        if (abuDiagState.deadlineTimer !== null) clearTimeout(abuDiagState.deadlineTimer);\n        abuDiagState.deadlineTimer = null;\n        abuDiagSignalWorkers();");
once("        if (download) abuDiagDownload(abuDiagState.lastReport);","        if (download) { abuDiagState.downloadAttempted = true; abuDiagState.downloadRequested = abuDiagDownload(abuDiagState.lastReport); }");
once("        if (abuDiagState.active) return abuDiagStatus();\n        abuDiagState.armed = false;","        abuDiagCheckDeadline();\n        if (abuDiagState.active) return abuDiagStatus();\n        abuDiagState.armed = false;\n        abuDiagState.armedAt = null;\n        abuDiagState.captureTrigger = options?.trigger === 'event' ? 'event' : 'manual';\n        abuDiagState.lastReport = null;\n        abuDiagState.downloadAttempted = false; abuDiagState.downloadRequested = false;");
once("        abuDiagState.timer = setInterval(abuDiagSample,1000);","        if (abuDiagState.active) {\n            abuDiagState.timer = setInterval(abuDiagSample,1000);\n            abuDiagState.deadlineTimer = setTimeout(abuDiagCheckDeadline, Math.max(0,abuDiagState.deadline-Date.now()));\n        }\n        console.info('[ABU Diagnostics] Capture active: '+abuDiagState.minutes+' min.');");
once("        if (abuDiagState.active) return abuDiagStatus();\n        abuDiagState.armed = true;","        abuDiagCheckDeadline();\n        if (abuDiagState.active) return abuDiagStatus();\n        abuDiagState.armed = true;\n        abuDiagState.armedAt = Date.now();\n        abuDiagState.lastReport = null;\n        abuDiagState.downloadAttempted = false; abuDiagState.downloadRequested = false;\n        console.info('[ABU Diagnostics] Armed: waiting for a detected event; countdown has not started.');");
const statusStart=s.indexOf("    function abuDiagStatus() {"),statusEnd=s.indexOf("    // Full navigation",statusStart);if(statusStart<0||statusEnd<0)throw Error("status anchors");
s=s.slice(0,statusStart)+`    function abuDiagStatus() {
        abuDiagCheckDeadline();
        const d = abuDiagState, r = d.lastReport;
        return {phase:d.active?'capturing':d.armed?'waiting':r?'finished':'idle',active:d.active,armed:d.armed,armedAt:d.armed?d.armedAt:null,plannedMinutes:d.minutes,startedAt:d.active?d.startedAt:r?.startedAt??null,deadlineAt:d.active?d.deadline:r?.deadlineAt??null,elapsedSeconds:d.active?Math.max(0,Math.floor((Date.now()-d.startedAt)/1000)):r?Math.floor(r.elapsedMs/1000):0,remainingSeconds:d.active?Math.max(0,Math.ceil((d.deadline-Date.now())/1000)):null,events:d.active?d.events.length:r?.events.length||0,droppedEvents:d.active?d.dropped:r?.droppedEvents||0,reportAvailable:!!r,complete:r?.complete===true,downloadAttempted:d.downloadAttempted,downloadRequested:d.downloadRequested};
    }
    function abuDiagExport() {
        abuDiagCheckDeadline();
        const d = abuDiagState, report = d.active?abuDiagMakeReport('manual'):d.lastReport;
        if (!report) return false;
        d.downloadAttempted = true; d.downloadRequested = abuDiagDownload(report);
        return d.downloadRequested;
    }
    window.abuDiagnostics = Object.freeze({
        start:abuDiagStart,arm:abuDiagArm,status:abuDiagStatus,
        stop:()=>abuDiagFinish('manual'),
        finish:()=>{if(abuDiagState.active)return abuDiagFinish('manual',true);if(abuDiagState.armed)return abuDiagFinish('manual',false);abuDiagExport();return abuDiagStatus();},
        export:abuDiagExport,
        report:()=>{abuDiagCheckDeadline();const report=abuDiagState.active?abuDiagMakeReport('manual'):abuDiagState.lastReport;return report?JSON.parse(JSON.stringify(report)):null;},
        mark:mark=>{abuDiagCheckDeadline();if (!abuDiagState.active || !['ad-visible','black-screen','stutter','quality-drop','audio-problem','smooth'].includes(mark)) return false;abuDiagEvent('user-mark',{mark});return true;},
        clear:()=>{abuDiagCheckDeadline();if(abuDiagState.active)return false;abuDiagState.armed=false;abuDiagState.armedAt=null;abuDiagState.lastReport=null;abuDiagState.downloadAttempted=false;abuDiagState.downloadRequested=false;return true;}
    });
    document.addEventListener('visibilitychange',abuDiagCheckDeadline,true);
    window.addEventListener('focus',abuDiagCheckDeadline,true);
    window.addEventListener('pageshow',abuDiagCheckDeadline,true);
`+s.slice(statusEnd);
once("        pending.timer = setTimeout(() => {\n            if (abuPendingUntracked !== pending) return;\n            abuPendingUntracked = null;","        let extended = false;\n        const check = () => {\n            if (abuPendingUntracked !== pending) return;\n            const now = Date.now();");
once("            if (!abuContextCurrent(pending.ctx) || (active && active !== worker)) {\n                abuLifecycle.cancelledUntracked++;","            if (!abuContextCurrent(pending.ctx) || (active && active !== worker)) {\n                abuPendingUntracked = null;\n                abuLifecycle.cancelledUntracked++;");
once("            const latest = abuRecentTracked(worker, Date.now());","            const latest = abuRecentTracked(worker, now);");
once("            let healthy = false;\n            try {\n                const cur = abuDiagnosticVideo();\n                healthy = active === worker && latest && latest.breakStartedAt === pending.breakStartedAt && latest.at > pending.at && playerBufferState.inAdBreak === true && cur === pending.video && cur.readyState >= 3 && !cur.paused && !cur.ended && !cur.seeking && Number.isFinite(cur.currentTime) && cur.currentTime > pending.before + 0.2;\n            } catch {}\n            if (healthy) {","            let healthy = false;\n            try {\n                const cur = abuDiagnosticVideo();\n                healthy = active === worker && latest && latest.breakStartedAt === pending.breakStartedAt && playerBufferState.inAdBreak === true && cur === pending.video && cur.readyState >= 3 && !cur.paused && !cur.ended && !cur.seeking && Number.isFinite(cur.currentTime) && cur.currentTime > pending.before + 0.2;\n            } catch {}\n            if (healthy && latest.at <= pending.at && !extended && now-pending.at < 2500) {\n                extended = true;\n                abuDiagEvent('reload-deferred',{reason:'untracked-ads',breakStartedAt:pending.breakStartedAt,decision:'healthy-awaiting-signal'});\n                pending.timer = setTimeout(check,Math.min(1000,2500-(now-pending.at)));\n                return;\n            }\n            abuPendingUntracked = null;\n            if (healthy && latest.at > pending.at) {");
once("abuDiagEvent('reload-settled',{reason:'untracked-ads',breakStartedAt:pending.breakStartedAt});","abuDiagEvent('reload-settled',{reason:'untracked-ads',breakStartedAt:pending.breakStartedAt,decision:'fresh-confirmation'});");
once("abuDiagEvent('reload-retry',{reason:'untracked-ads',breakStartedAt:pending.breakStartedAt});","abuDiagEvent('reload-retry',{reason:'untracked-ads',breakStartedAt:pending.breakStartedAt,decision:'fallback'});");
once("        },1500);\n        return true;\n    }\n    let abuRestoreCleanup","        };\n        pending.timer = setTimeout(check,1500);\n        return true;\n    }\n    let abuRestoreCleanup");
once("    function abuPrioritizeSource(types, info, now, signedOut, eligible) {",`    function abuQualityProbeCandidate(info, types, now, eligible) {
        if (!eligible || !info.IsShowingAd || !info.ActiveBackupWasClean || info.AllBackupsAdLaden || !info.LastServedBackupM3U8 || info.ConsecutiveAllStrippedPolls || !['autoplay','picture-by-picture','picture-by-picture-android'].includes(info.ActiveBackupPlayerType)) return null;
        const id=info.AdBreakStartedAt;
        if (!Number.isSafeInteger(id) || id<=0) return null;
        const p=info.AbuQualityProbe;
        if (p?.id===id && now-p.at<12000) return null;
        const typesCached=types.filter(t=>abuIsSourceTier(t)&&typeof info.BackupEncodingsM3U8Cache?.[t]==='string'&&info.BackupEncodingsM3U8Cache[t].length>0);
        if (!typesCached.length) return null;
        const index=p?.id===id?(p.index+1)%typesCached.length:0;
        info.AbuQualityProbe={id,at:now,index};
        return typesCached[index];
    }
    async function abuQualityProbeFetch(fetcher,url,limit=450) {
        if (!url || typeof AbortController!=='function') return null;
        const controller=new AbortController();let timer;
        try {
            return await Promise.race([
                (async()=>{const r=await fetcher(url,{signal:controller.signal});if(r.status!==200)return null;return {status:r.status,text:await r.text()};})().catch(()=>null),
                new Promise(resolve=>{timer=setTimeout(()=>{controller.abort();resolve(null);},limit);})
            ]);
        } catch { return null; } finally { clearTimeout(timer); }
    }
    function abuPrioritizeSource(types, info, now, signedOut, eligible) {`);
once("                    ${abuIsSourceTier.toString()}","                    ${abuIsSourceTier.toString()}\n                    ${abuQualityProbeCandidate.toString()}\n                    ${abuQualityProbeFetch.toString()}");
once("            for (let playerTypeIndex = startIndex; !backupM3u8; playerTypeIndex++) {",`            // A single bounded, cached Source probe while a clean low tier is active. Failure leaves normal search unchanged.
            const abuUpgradeType=abuQualityProbeCandidate(streamInfo,playerTypesToTry,Date.now(),!LowQualityFirst&&!isDoingMinimalRequests&&SimulatedAdsDepth===0&&AlignBackupSequence&&!!currentResolution);
            if (abuUpgradeType) {
                const probeAt=Date.now(), breakId=streamInfo.AdBreakStartedAt, activeType=streamInfo.ActiveBackupPlayerType, signedOut=useSignedOutBackupToken(streamInfo), cache=streamInfo.BackupEncodingsM3U8Cache[abuUpgradeType];
                let response=null, accepted=false, clean=false;
                try {
                    const target=getStreamUrlForResolution(cache,currentResolution,parseBackupCandidate(abuUpgradeType).hasPlatformSuffix);
                    if(abuSearchMetrics)abuSearchMetrics.cacheUses++;
                    response=await abuQualityProbeFetch(realFetch,target);
                    if(response?.text) {
                        clean=!!response.text.includes('#EXTINF:')&&!backupPlaylistHasAds(response.text)&&!hasAdTags(response.text);
                        const alignment=getBackupSequenceOffset(textStr,response.text);
                        const gap=Math.abs(alignment.nativeInfo.newest-alignment.backupInfo.newest);
                        accepted=clean&&alignment.valid&&gap<=4000&&alignment.backupInfo.last+alignment.offset>=0&&streamInfo.IsShowingAd&&streamInfo.AdBreakStartedAt===breakId&&streamInfo.ActiveBackupPlayerType===activeType&&streamInfo.ActiveBackupWasClean===true&&!streamInfo.AllBackupsAdLaden&&useSignedOutBackupToken(streamInfo)===signedOut&&streamInfo.BackupEncodingsM3U8Cache[abuUpgradeType]===cache;
                        if(accepted) {
                            backupPlayerType=abuUpgradeType; backupM3u8=response.text;
                            const since=streamInfo.BackupSessionAdSince[abuUpgradeType];
                            committedAfterOwnAds=since?Math.max(0,Date.now()-since):null;
                            delete streamInfo.BackupSessionAdSince[abuUpgradeType];
                        }
                    }
                } catch {}
                abuDiagWorkerEvent('quality-probe',{channel:streamInfo.ChannelName,breakStartedAt:breakId,candidate:abuUpgradeType,cached:true,clean,success:accepted,elapsedMs:Math.max(0,Date.now()-probeAt),decision:accepted?'accepted':response?'rejected':'timeout'});
            }
            for (let playerTypeIndex = startIndex; !backupM3u8; playerTypeIndex++) {`);
if(/\n[ \t]*\n/.test(s.trimEnd()))throw Error("uBO framing");
new Function(s.slice(s.indexOf("\n")+1));
new Function(s.split("\n").slice(1).filter(l=>!l.startsWith("#")&&!l.startsWith("// ")).join("\n").replace(/\/\*.+?\*\//gs,"").trim());
return s;
}
function generateRC5(check=false){const input=generateRC4(true),bytes=Buffer.from(input);const sha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(sha!=="9286074d407ccb5e0f9c531e0e8089d3f7038b60")throw Error('Unexpected RC4 base');const out=buildRC5(input),file=path.join(__dirname,'..','dist','abu-adaptive-rc5.js');if(check){if(fs.readFileSync(file,'utf8')!==out)throw Error('Stale rc.5 dist');}else fs.writeFileSync(file,out);console.log(crypto.createHash('sha256').update(out).digest('hex')+'  abu-adaptive-rc5.js');return out;}
if(require.main===module)generateRC5(process.argv.includes('--check'));module.exports={buildRC5,generateRC5};
