'use strict';
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');const {generateRC3}=require('./build-adaptive-rc3.cjs');
function buildRC4(input){
 let s=input;function once(a,b){if(s.split(a).length!==2)throw Error("Anchor: "+a.slice(0,110));s=s.replace(a,()=>b);}
 once("abu-adaptive-rc3.js text/javascript","abu-adaptive-rc4.js text/javascript");
 if((s.match(/1\.0\.0-rc\.3/g)||[]).length<4)throw Error("identity");s=s.replaceAll("1.0.0-rc.3","1.0.0-rc.4");
 // Do not interpret IVS's sentinel seekable range as an actual live delay.
 once("    function abuDiagSample() {",`    function abuDiagLatency(video, live) {
        if (!live || !video) return null;
        try {
            const t = video.currentTime;
            const ranges = video.seekable;
            if (!Number.isFinite(t) || !ranges || !ranges.length) return null;
            const end = ranges.end(ranges.length - 1);
            if (!Number.isFinite(end)) return null;
            const delta = end - t;
            if (delta < 0 || delta >= 3600) return null;
            let contains = false;
            for (let i = 0; i < ranges.length; i++) {
                const a = ranges.start(i), b = ranges.end(i);
                if (Number.isFinite(a) && Number.isFinite(b) && a <= t && t <= b) { contains = true; break; }
            }
            return contains ? Math.round(delta * 1000) : null;
        } catch { return null; }
    }
    function abuDiagSample() {`);
 once("            try { if(v.seekable.length) latency=Math.round(Math.max(0,v.seekable.end(v.seekable.length-1)-v.currentTime)*1000); } catch {}","            latency = abuDiagLatency(v, abuDiagRoute().routeType === 'live');");
 once("bufferMs:buffer,latencyMs:latency});","bufferMs:buffer,latencyMs:latency,latencyValid:latency!==null});");
 once("        for (const key of bools) if (typeof data[key] === 'boolean') out[key] = data[key];","        for (const key of bools) if (typeof data[key] === 'boolean') out[key] = data[key];\n        if (kind === 'playback') {\n            const validLatency = data.latencyValid === true && Number.isSafeInteger(data.latencyMs) && data.latencyMs >= 0 && data.latencyMs < 3600000;\n            out.latencyValid = validLatency;\n            out.latencyMs = validLatency ? data.latencyMs : null;\n        }");
 once("'playback-window','user-mark'];","'playback-window','user-mark','reload-deferred','reload-settled','reload-retry','reload-cancelled'];");
 // Reuse a pure classification already calculated for the same final playlist.
 once("const backupHasAds = backupPlaylistHasAds(backupM3u8);// Fork:","const backupHasAds = !streamInfo.ActiveBackupWasClean;// Fork:");
 // Small local observation of the actually served clean backup, regardless of capture setting.
 once("    const abuLastReloadByWorker = new WeakMap();",`    const abuLastReloadByWorker = new WeakMap();
    let abuLastCodecRecovery = null;
    let abuTrackedClean = null;
    let abuPendingUntracked = null;
    function abuNoteTrackedBackup(worker, data, now) {
        const channel = abuRouteChannel(document.location);
        if (!channel || typeof data.channel !== 'string' || data.channel.toLowerCase() !== channel || !data.hasAds || data.activeBackupClean !== true || data.allBackupsAdLaden === true || !Number.isSafeInteger(data.breakStartedAt) || data.breakStartedAt <= 0) {
            if (abuTrackedClean?.worker === worker) abuTrackedClean = null;
            return;
        }
        abuTrackedClean = { worker, channel, epoch: abuSession.epoch, breakStartedAt: data.breakStartedAt, at: now };
    }
    function abuRecentTracked(worker, now) {
        const t = abuTrackedClean;
        return t && t.worker === worker && t.epoch === abuSession.epoch && t.channel === abuRouteChannel(document.location) && now >= t.at && now - t.at <= 2500 ? t : null;
    }
    function abuCancelPendingUntracked() {
        if (!abuPendingUntracked) return;
        clearTimeout(abuPendingUntracked.timer);
        abuPendingUntracked = null;
        abuLifecycle.cancelledUntracked++;
        abuDiagEvent('reload-cancelled',{reason:'untracked-ads'});
    }
    function abuDeferUntrackedReload(worker, data, now) {
        if (data.kind !== 'untracked-ads') return false;
        const codec = abuLastCodecRecovery;
        const tracked = abuRecentTracked(worker, now);
        if (!codec || !abuContextCurrent(codec.ctx) || now < codec.at || now - codec.at >= 3000 || !tracked || abuActiveWorker(null,true) !== worker) return false;
        if (abuPendingUntracked) return abuPendingUntracked.worker === worker && abuPendingUntracked.breakStartedAt === tracked.breakStartedAt;
        let video, before;
        try { video = abuDiagnosticVideo(); before = video?.currentTime; } catch { return false; }
        if (!video || !Number.isFinite(before)) return false;
        const pending = { worker, breakStartedAt: tracked.breakStartedAt, ctx: codec.ctx, video, before, at: now, timer: null };
        abuPendingUntracked = pending;
        abuLifecycle.deferredUntracked++;
        abuDiagEvent('reload-deferred',{reason:'untracked-ads',breakStartedAt:tracked.breakStartedAt});
        pending.timer = setTimeout(() => {
            if (abuPendingUntracked !== pending) return;
            abuPendingUntracked = null;
            const active = abuActiveWorker(null,true);
            if (!abuContextCurrent(pending.ctx) || (active && active !== worker)) {
                abuLifecycle.cancelledUntracked++;
                abuDiagEvent('reload-cancelled',{reason:'untracked-ads'});
                return;
            }
            const latest = abuRecentTracked(worker, Date.now());
            let healthy = false;
            try {
                const cur = abuDiagnosticVideo();
                healthy = active === worker && latest && latest.breakStartedAt === pending.breakStartedAt && latest.at > pending.at && playerBufferState.inAdBreak === true && cur === pending.video && cur.readyState >= 3 && !cur.paused && !cur.ended && !cur.seeking && Number.isFinite(cur.currentTime) && cur.currentTime > pending.before + 0.2;
            } catch {}
            if (healthy) {
                abuLifecycle.settledUntracked++;
                abuDiagEvent('reload-settled',{reason:'untracked-ads',breakStartedAt:pending.breakStartedAt});
                return;
            }
            abuLifecycle.retriedUntracked++;
            abuDiagEvent('reload-retry',{reason:'untracked-ads',breakStartedAt:pending.breakStartedAt});
            doTwitchPlayerTask(false,true,'untracked-ads');
        },1500);
        return true;
    }`);
 once("workerErrors: 0, reloadSetSrcCalls:","workerErrors: 0, deferredUntracked: 0, settledUntracked: 0, retriedUntracked: 0, cancelledUntracked: 0, reloadSetSrcCalls:");
 once("        abuLifecycle.reloadGeneration++;\n        abuDiagEvent('route');","        abuLifecycle.reloadGeneration++;\n        abuCancelPendingUntracked();\n        abuLastCodecRecovery = null;\n        abuTrackedClean = null;\n        abuDiagEvent('route');");
 once("    function abuReloadContext() { return { route: document.location.pathname, epoch: abuSession.epoch, generation: ++abuLifecycle.reloadGeneration }; }","    function abuReloadContext() { abuCancelPendingUntracked(); return { route: document.location.pathname, epoch: abuSession.epoch, generation: ++abuLifecycle.reloadGeneration }; }");
 once("                    if (e.data.key == 'UpdateAdBlockBanner') {\n                        if (e.data.hasAds) abuDiagTrigger();","                    if (e.data.key == 'UpdateAdBlockBanner') {\n                        abuNoteTrackedBackup(this,e.data,Date.now());\n                        if (e.data.hasAds) abuDiagTrigger();");
 once("                        if (!abuDuplicateReload(this, e.data, Date.now())) doTwitchPlayerTask(false, true, e.data.kind);","                        const now = Date.now();\n                        if (!abuDuplicateReload(this, e.data, now) && !abuDeferUntrackedReload(this,e.data,now)) doTwitchPlayerTask(false, true, e.data.kind);");
 once("            activeBackupPlayerType: streamInfo.ActiveBackupPlayerType,\n            allBackupsAdLaden:","            activeBackupPlayerType: streamInfo.ActiveBackupPlayerType,\n            activeBackupClean: !!servedBackupType && streamInfo.ActiveBackupWasClean === true,\n            allBackupsAdLaden:");
 once("                abuLifecycle.reloadSetSrcCalls++;\n                abuDiagEvent('reload-result'","                abuLifecycle.reloadSetSrcCalls++;\n                if (reloadKind === 'codec-swap') abuLastCodecRecovery = {ctx:abuReloadCtx,at:Date.now()};\n                abuDiagEvent('reload-result'");
 // Summarize candidate observations locally without changing search order or discarding detail.
 once("    function abuDiagMakeReport(trigger) {",`    function abuDiagCandidateSummary(events) {
        const result = {};
        for (const e of events) {
            if (e.kind !== 'candidate' || !e.candidate) continue;
            if (!result[e.candidate]) result[e.candidate] = {observations:0,clean:0,contaminated:0,cached:0};
            const r = result[e.candidate];
            r.observations++;
            if (e.clean === true) r.clean++;
            if (e.clean === false) r.contaminated++;
            if (e.cached === true) r.cached++;
        }
        return result;
    }
    function abuDiagMakeReport(trigger) {`);
 once("events:abuDiagState.events.map(e=>({...e})),startSnapshot:","events:abuDiagState.events.map(e=>({...e})),candidateSummary:abuDiagCandidateSummary(abuDiagState.events),startSnapshot:");
 once("latencyMs is seekable-edge estimate.","latencyMs is a bounded seekable-edge estimate; null means unavailable or invalid, not zero latency.");
 if(/\n[ \t]*\n/.test(s.trimEnd()))throw Error("uBO framing");
 new Function(s.slice(s.indexOf("\n")+1));
 new Function(s.split("\n").slice(1).filter(l=>!l.startsWith("#")&&!l.startsWith("// ")).join("\n").replace(/\/\*.+?\*\//gs,"").trim());
 return s;
}
function generateRC4(check=false){const input=generateRC3(true);const bytes=Buffer.from(input);const sha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(sha!=='35853c8ef260305f49cd6118ab626dc3b114bf01')throw Error('Unexpected RC3 base');const out=buildRC4(input);const file=path.join(__dirname,'..','dist','abu-adaptive-rc4.js');if(check){if(fs.readFileSync(file,'utf8')!==out)throw Error('Stale rc.4 dist');}else fs.writeFileSync(file,out);console.log(crypto.createHash('sha256').update(out).digest('hex')+'  abu-adaptive-rc4.js');return out;}
if(require.main===module)generateRC4(process.argv.includes('--check'));module.exports={buildRC4,generateRC4};
