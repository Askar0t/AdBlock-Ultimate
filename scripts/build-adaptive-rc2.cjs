'use strict';
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');const {generateRC1}=require('./build-adaptive-rc1.cjs');
function buildRC2(input){
 let s=input;function once(a,b){if(s.split(a).length!==2)throw Error("Anchor: "+a.slice(0,110));s=s.replace(a,()=>b);}
 once("abu-adaptive-rc1.js text/javascript","abu-adaptive-rc2.js text/javascript");if((s.match(/1\.0\.0-rc\.1/g)||[]).length!==4)throw Error("identity");s=s.replaceAll("1.0.0-rc.1","1.0.0-rc.2");
 // Strict schema for all diagnostic events, including worker-originated payloads.
 const shared=`    function abuDiagSanitize(kind, data) {
        const types = ['site','popout','embed','mobile_web','site-android','site-PS4','autoplay','picture-by-picture','picture-by-picture-android','primary'];
        const codecs = ['avc','hevc','av1','unknown'];
        const reloads = ['early','post-ad','codec-swap','worker-recovery','untracked-ads','error-recovery','other'];
        const kinds = ['capture-start','capture-end','route','worker-start','worker-end','worker-error','playlist','token-result','candidate','backup-commit','ad-state','break-summary','csai','vod','reload','reload-result','bridge','playback','playback-window','user-mark'];
        if (!kinds.includes(kind) || !data || typeof data !== 'object') return null;
        const out = {};
        const nums = ['breakStartedAt','durationMs','elapsedMs','status','width','height','readyState','bufferMs','latencyMs','frameCount','droppedFrames','segments','liveSegments','nonLiveSegments','unknownTags','markerMask','stripped','tokenAttempts','cacheUses','switches','cleanCommits','firstCleanMs','contaminatedCandidates','cooldownSkips','allStrippedPolls','epoch','visibleSamples','hiddenSamples','pausedSamples','visibleUnpausedStallSampleMs','hiddenUnpausedStallSampleMs','pictureFrozenVisibleSampleMs','visibleAdvancingFramePairs','discontinuities','minVisibleHeight','maxVisibleHeight'];
        for (const key of nums) if (Number.isSafeInteger(data[key]) && data[key] >= 0 && data[key] <= Number.MAX_SAFE_INTEGER) out[key] = data[key];
        const bools = ['hasAds','midroll','clean','rawAds','effectiveAds','changed','cached','signedOut','paused','hidden','seeking','muted','inBreak','success','lowTierSeen','dirtySeen','finalClean','preferred','allBackupsAdLaden'];
        for (const key of bools) if (typeof data[key] === 'boolean') out[key] = data[key];
        if (typeof data.channel === 'string' && /^[a-z0-9_]{1,25}$/i.test(data.channel)) out.channel = data.channel.toLowerCase();
        for (const key of ['candidate','finalType']) if (types.includes(data[key])) out[key] = data[key];
        if (codecs.includes(data.codec)) out.codec = data.codec;
        if (reloads.includes(data.reason)) out.reason = data.reason;
        if (['fetch','xhr','other'].includes(data.transport)) out.transport = data.transport;
        if (['preroll','midroll','unknown'].includes(data.adType)) out.adType = data.adType;
        if (['hard','soft'].includes(data.mode)) out.mode = data.mode;
        if (['blocked','redirected','allowed','storage-unavailable'].includes(data.action)) out.action = data.action;
        if (['live','vod','other'].includes(data.routeType)) out.routeType = data.routeType;
        if (['ad start','ad end'].includes(data.label)) out.label = data.label;
        if (['manual','deadline','event','pagehide','capacity','stopped'].includes(data.trigger)) out.trigger = data.trigger;
        if (['ad-visible','black-screen','stutter','quality-drop','audio-problem','smooth'].includes(data.mark)) out.mark = data.mark;
        return out;
    }
    function abuDiagPlaylistShape(text, rawAds, effectiveAds) {
        const known = ['stitched-ad','EXT-X-CUE-OUT','twitch-stitched','EXT-X-DATERANGE:CLASS="twitch-maf-ad"','EXT-X-DATERANGE:CLASS="twitch-trigger"'];
        let markerMask = 0, segments = 0, liveSegments = 0, unknownTags = 0;
        known.forEach((tag,i) => { if (text.includes(tag)) markerMask |= (1 << i); });
        for (const line of text.split(/\\r?\\n/)) {
            if (line.startsWith('#EXTINF:')) { segments++; if (line.endsWith(',live')) liveSegments++; }
            else if (/^#EXT[^:]*?(?:AD|CUE|SCTE|SPONSOR)[^:]*:/i.test(line) && !known.some(tag => line.includes(tag))) unknownTags++;
        }
        return { rawAds: !!rawAds, effectiveAds: !!effectiveAds, markerMask, segments, liveSegments, nonLiveSegments: segments - liveSegments, unknownTags };
    }
    function abuDiagWorkerEvent(kind, data) {
        if (typeof abuDiagWorkerUntil !== 'number' || Date.now() >= abuDiagWorkerUntil) return;
        try { const safe = abuDiagSanitize(kind, data); if (safe) postMessage({ key: 'AbuDiagnosticEvent', value: { kind, data: safe } }); } catch {}
    }
`;
 once("    function abuIsSourceTier(type) {",shared+"    function abuIsSourceTier(type) {");
 // Page recorder only, explicit opt-in; bounded report and automatic download, no storage/network.
 const recorder=`    const abuDiagState = { active: false, armed: false, startedAt: 0, deadline: 0, minutes: 5, autoDownload: true, timer: null, events: [], dropped: 0, lastSampleAt: 0, lastReport: null, startSnapshot: null };
    function abuDiagMinutes(value) { const n = Number(value); return Number.isFinite(n) ? Math.min(30, Math.max(1, n)) : 5; }
    function abuDiagRoute() {
        const channel = abuRouteChannel(document.location);
        return { channel, routeType: abuIsVodRoute(document.location) ? 'vod' : channel ? 'live' : 'other', epoch: abuSession.epoch };
    }
    function abuDiagEvent(kind, data = {}) {
        if (!abuDiagState.active) return;
        const now = Date.now();
        if (now > abuDiagState.deadline && kind !== 'capture-end') return;
        try {
            const safe = abuDiagSanitize(kind, {...abuDiagRoute(), ...data});
            if (!safe) return;
            if (abuDiagState.events.length >= 5000) { abuDiagState.dropped++; return; }
            abuDiagState.events.push({ at: now, offsetMs: Math.max(0, now - abuDiagState.startedAt), kind, ...safe });
        } catch {}
    }
    function abuDiagWorkerDeadline() {
        if (abuDiagState.active && Date.now() < abuDiagState.deadline) return abuDiagState.deadline;
        return 0;
    }
    function abuDiagSignalWorkers() { try { postTwitchWorkerMessage('UpdateAbuDiagnosticUntil', abuDiagWorkerDeadline()); } catch {} }
    function abuDiagSample() {
        if (!abuDiagState.active) return;
        const now = Date.now();
        if (now >= abuDiagState.deadline) { abuDiagFinish('deadline'); return; }
        if (now - abuDiagState.lastSampleAt < 1000) return;
        abuDiagState.lastSampleAt = now;
        try {
            const v = abuDiagnosticVideo();
            if (!v) return;
            let frames = null, dropped = null, buffer = null, latency = null;
            try { const q = v.getVideoPlaybackQuality?.(); frames = q?.totalVideoFrames; dropped = q?.droppedVideoFrames; } catch {}
            try { for(let i=0;i<v.buffered.length;i++) if(v.buffered.start(i)<=v.currentTime && v.buffered.end(i)>=v.currentTime) { buffer=Math.round((v.buffered.end(i)-v.currentTime)*1000); break; } } catch {}
            try { if(v.seekable.length) latency=Math.round(Math.max(0,v.seekable.end(v.seekable.length-1)-v.currentTime)*1000); } catch {}
            abuDiagEvent('playback',{width:v.videoWidth,height:v.videoHeight,readyState:v.readyState,paused:v.paused,hidden:isDocumentHidden() && document.pictureInPictureElement!==v,seeking:v.seeking,muted:v.muted,inBreak:playerBufferState.inAdBreak,frameCount:frames,droppedFrames:dropped,bufferMs:buffer,latencyMs:latency});
        } catch {}
    }
    function abuDiagSnapshot() { try { return abuSnapshot(); } catch { return null; } }
    function abuDiagMakeReport(trigger) {
        return {schema:'abu-diagnostics/1',version:'1.0.0-rc.2',startedAt:abuDiagState.startedAt,endedAt:Date.now(),plannedMinutes:abuDiagState.minutes,trigger,droppedEvents:abuDiagState.dropped,events:abuDiagState.events.map(e=>({...e})),startSnapshot:abuDiagState.startSnapshot,endSnapshot:abuDiagSnapshot(),notes:['Local diagnostic only.','No raw request URLs, headers, bodies, tokens or cookies collected by this recorder.','Playback samples are not proof of ad visibility; latencyMs is seekable-edge estimate.','Worker detail starts when enabled; early events before arming trigger may be absent.','Timers and sampling may be delayed in hidden tabs.']};
    }
    function abuDiagDownload(report) {
        if (!report) return false;
        let url = null, anchor = null;
        try {
            url = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
            anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = 'ABU-Diagnostics-' + new Date(report.startedAt).toISOString().replace(/[:.]/g,'-') + '.json';
            (document.body || document.documentElement).appendChild(anchor);
            anchor.click();
            return true;
        } catch { return false; }
        finally {
            try { anchor?.remove(); } catch {}
            if (url) setTimeout(()=>{ try { URL.revokeObjectURL(url); } catch {} },10000);
        }
    }
    function abuDiagFinish(trigger = 'manual', download = abuDiagState.autoDownload) {
        if (!abuDiagState.active) { abuDiagState.armed = false; return null; }
        abuDiagEvent('capture-end',{trigger});
        abuDiagState.active = false; abuDiagState.armed = false;
        if (abuDiagState.timer !== null) clearInterval(abuDiagState.timer);
        abuDiagState.timer = null;
        abuDiagSignalWorkers();
        abuDiagState.lastReport = abuDiagMakeReport(trigger);
        abuDiagState.events = [];
        abuDiagState.startSnapshot = null;
        if (download) abuDiagDownload(abuDiagState.lastReport);
        console.info('[ABU Diagnostics] Capture finished. Use abuDiagnostics.export() if the download did not appear.');
        return abuDiagStatus();
    }
    function abuDiagStart(minutes = 5, options = {}) {
        if (abuDiagState.active) return abuDiagStatus();
        abuDiagState.armed = false;
        abuDiagState.minutes = abuDiagMinutes(minutes);
        abuDiagState.autoDownload = options?.autoDownload !== false;
        abuDiagState.startedAt = Date.now();
        abuDiagState.deadline = abuDiagState.startedAt + Math.round(abuDiagState.minutes * 60000);
        abuDiagState.events = []; abuDiagState.dropped = 0; abuDiagState.lastSampleAt = 0;
        abuDiagState.startSnapshot = abuDiagSnapshot();
        abuDiagState.active = true;
        abuDiagEvent('capture-start',{trigger:options?.trigger === 'event' ? 'event' : 'manual'});
        abuDiagSignalWorkers();
        abuDiagSample();
        abuDiagState.timer = setInterval(abuDiagSample,1000);
        return abuDiagStatus();
    }
    function abuDiagArm(minutes = 5, options = {}) {
        if (abuDiagState.active) return abuDiagStatus();
        abuDiagState.armed = true;
        abuDiagState.minutes = abuDiagMinutes(minutes);
        abuDiagState.autoDownload = options?.autoDownload !== false;
        return abuDiagStatus();
    }
    function abuDiagTrigger() {
        if (abuDiagState.armed && !abuDiagState.active) abuDiagStart(abuDiagState.minutes,{autoDownload:abuDiagState.autoDownload,trigger:'event'});
    }
    function abuDiagStatus() {
        return {active:abuDiagState.active,armed:abuDiagState.armed,plannedMinutes:abuDiagState.minutes,remainingSeconds:abuDiagState.active ? Math.max(0,Math.ceil((abuDiagState.deadline-Date.now())/1000)) : null,events:abuDiagState.active ? abuDiagState.events.length : abuDiagState.lastReport?.events.length || 0,droppedEvents:abuDiagState.active ? abuDiagState.dropped : abuDiagState.lastReport?.droppedEvents || 0,reportAvailable:!!abuDiagState.lastReport};
    }
    window.abuDiagnostics = Object.freeze({
        start:abuDiagStart,arm:abuDiagArm,status:abuDiagStatus,
        stop:()=>abuDiagFinish('manual'),
        export:()=>abuDiagDownload(abuDiagState.active ? abuDiagMakeReport('manual') : abuDiagState.lastReport),
        report:()=>{const report=abuDiagState.active ? abuDiagMakeReport('manual') : abuDiagState.lastReport;return report ? JSON.parse(JSON.stringify(report)) : null;},
        mark:mark=>{if (!abuDiagState.active || !['ad-visible','black-screen','stutter','quality-drop','audio-problem','smooth'].includes(mark)) return false;abuDiagEvent('user-mark',{mark});return true;},
        clear:()=>{if(abuDiagState.active)return false;abuDiagState.armed=false;abuDiagState.lastReport=null;return true;}
    });
    // Full navigation ends this page's capture; SPA navigation continues. No durable storage.
    window.addEventListener('pagehide',()=>{if(abuDiagState.active)abuDiagFinish('pagehide',false);});
`;
 once("    function countCsaiRequest(csaiType, transport) {",recorder+"    function countCsaiRequest(csaiType, transport) {");
 // Page hooks use whitelist and preserve existing flow.
 once("        abuLifecycle.reloadGeneration++;\n        abuStopDrift();","        abuLifecycle.reloadGeneration++;\n        abuDiagEvent('route');\n        abuStopDrift();");
 once("        abuPlayback.push(value);","        abuPlayback.push(value);\n        abuDiagEvent('playback-window',value);");
 once("        if (abuHistory.length > 40) abuHistory.shift();","        if (abuHistory.length > 40) abuHistory.shift();\n        abuDiagEvent('break-summary',{...abuHistory[abuHistory.length-1],breakStartedAt:value.startedAt});");
 once("        abuObserveCsai(transport, inBreak);","        abuObserveCsai(transport, inBreak);\n        abuDiagEvent('csai',{transport,adType:csaiType,inBreak});");
 once("if (localStorage.getItem('abu_vod') === 'false') { abuVod.allowedBySetting++; return false; }\n        } catch { return false; }","if (localStorage.getItem('abu_vod') === 'false') { abuVod.allowedBySetting++; abuDiagEvent('vod',{transport,action:'allowed'}); return false; }\n        } catch { abuDiagEvent('vod',{transport,action:'storage-unavailable'}); return false; }");
 once("        else if (transport === 'xhr') abuVod.xhrRedirected++;\n        return true;","        else if (transport === 'xhr') abuVod.xhrRedirected++;\n        abuDiagEvent('vod',{transport,action:transport==='xhr'?'redirected':'blocked'});\n        return true;");
 once("                    const pendingFetchRequests = new Map();","                    const pendingFetchRequests = new Map();\n                    let abuDiagWorkerUntil = ${abuDiagWorkerDeadline()};\n                    ${abuDiagSanitize.toString()}\n                    ${abuDiagPlaylistShape.toString()}\n                    ${abuDiagWorkerEvent.toString()}");
 once("                        if (e.data.key == 'UpdateClientVersion') {","                        if (e.data.key === 'UpdateAbuDiagnosticUntil') {\n                            abuDiagWorkerUntil = Number.isFinite(e.data.value) ? Math.min(e.data.value, Date.now()+1800000) : 0;\n                        } else if (e.data.key == 'UpdateClientVersion') {");
 once("                hookedTwitchWorkers.add(this);\n                this.addEventListener","                hookedTwitchWorkers.add(this);\n                abuDiagEvent('worker-start');\n                try { this.postMessage({key:'UpdateAbuDiagnosticUntil',value:abuDiagWorkerDeadline()}); } catch {}\n                this.addEventListener");
 once("                    if (e.data.key == 'UpdateAdBlockBanner') {\n                        updateAdblockBanner(e.data);","                    if (e.data.key === 'AbuDiagnosticEvent') {\n                        if (abuDiagState.active && abuChannelMatches(document.location,e.data.value?.data?.channel)) abuDiagEvent(e.data.value?.kind,e.data.value?.data);\n                        return;\n                    }\n                    if (e.data.key == 'UpdateAdBlockBanner') {\n                        if (e.data.hasAds) abuDiagTrigger();\n                        if (e.data.hasAds || playerBufferState.inAdBreak) abuDiagEvent('ad-state',{channel:e.data.channel,breakStartedAt:e.data.breakStartedAt,hasAds:!!e.data.hasAds,midroll:!!e.data.isMidroll,stripped:e.data.numStrippedAdSegments,candidate:e.data.activeBackupPlayerType,allBackupsAdLaden:!!e.data.allBackupsAdLaden});\n                        updateAdblockBanner(e.data);");
 once("                    crashed = true;\n                    if (!abuAcceptSignal","                    crashed = true;\n                    if (!abuAcceptSignal"); // intentional exact anchor check
 once("                    console.log('[AD DEBUG] IVS WASM worker crashed:","                    abuDiagTrigger();\n                    abuDiagEvent('worker-error');\n                    console.log('[AD DEBUG] IVS WASM worker crashed:");
 once("                    abuSession.workerTerminations++;","                    abuSession.workerTerminations++;\n                    abuDiagEvent('worker-end');");
 once("        if (isReload) abuRecovery.requests++;","        if (isReload) abuRecovery.requests++;");
 once("            abuReloadKinds[abuKind] = (abuReloadKinds[abuKind] || 0) + 1;","            abuReloadKinds[abuKind] = (abuReloadKinds[abuKind] || 0) + 1;\n            abuDiagEvent('reload',{reason:abuKind,mode:hardReload?'hard':'soft'});");
 once("                abuLifecycle.reloadSetSrcCalls++;","                abuLifecycle.reloadSetSrcCalls++;\n                abuDiagEvent('reload-result',{success:true,reason:abuKind});");
 once("                abuLifecycle.reloadSetSrcFailures++;","                abuLifecycle.reloadSetSrcFailures++;\n                abuDiagTrigger();\n                abuDiagEvent('reload-result',{success:false,reason:abuKind});");
 once("            const responseBody = await response.text();\n            const responseObject","            const responseBody = await response.text();\n            abuDiagEvent('bridge',{status:response.status,success:response.ok});\n            const responseObject");
 once("            abuLifecycle.bridgeFailures++;\n            return { id: fetchRequest.id,","            abuLifecycle.bridgeFailures++;\n            abuDiagTrigger();\n            abuDiagEvent('bridge',{success:false});\n            return { id: fetchRequest.id,");
 // Worker diagnostics only while capture enabled; no request data.
 once("        if (haveAdTags === rawAdTags) {","        if (typeof abuDiagWorkerUntil === 'number' && Date.now() < abuDiagWorkerUntil) {\n            try { abuDiagWorkerEvent('playlist',{channel:streamInfo.ChannelName,breakStartedAt:streamInfo.AdBreakStartedAt,codec:videoCodecFamily(streamInfo.Urls[url]?.Codecs || ''),...abuDiagPlaylistShape(textStr,rawAdTags,haveAdTags)}); } catch {}\n        }\n        if (haveAdTags === rawAdTags) {");
 once("                            const accessTokenResponse = await getAccessToken(streamInfo.ChannelName, realPlayerType, backupSignedOut);","                            const abuTokenAt = Date.now();\n                            const accessTokenResponse = await getAccessToken(streamInfo.ChannelName, realPlayerType, backupSignedOut);\n                            abuDiagWorkerEvent('token-result',{channel:streamInfo.ChannelName,breakStartedAt:streamInfo.AdBreakStartedAt,candidate:realPlayerType,signedOut:backupSignedOut,status:accessTokenResponse.status,elapsedMs:Math.max(0,Date.now()-abuTokenAt)});");
 once("                                    const m3u8HasAds = backupPlaylistHasAds(m3u8Text);","                                    const m3u8HasAds = backupPlaylistHasAds(m3u8Text);\n                                    abuDiagWorkerEvent('candidate',{channel:streamInfo.ChannelName,breakStartedAt:streamInfo.AdBreakStartedAt,candidate:realPlayerType,clean:!m3u8HasAds,cached:!isFreshM3u8,status:streamM3u8Response.status});");
 once("                if (backupChanged) {\n                    streamInfo.ActiveBackupPlayerType = backupPlayerType;","                if (backupChanged) {\n                    abuDiagWorkerEvent('backup-commit',{channel:streamInfo.ChannelName,breakStartedAt:streamInfo.AdBreakStartedAt,candidate:backupPlayerType,clean:streamInfo.ActiveBackupWasClean,changed:true});\n                    streamInfo.ActiveBackupPlayerType = backupPlayerType;");
 if(/\n[ \t]*\n/.test(s.trimEnd()))throw Error("uBO framing");new Function(s.slice(s.indexOf("\n")+1));new Function(s.split("\n").slice(1).filter(l=>!l.startsWith("#")&&!l.startsWith("// ")).join("\n").replace(/\/\*.+?\*\//gs,"").trim());return s;
}
function generateRC2(check=false){const input=generateRC1(true);const bytes=Buffer.from(input);const sha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(sha!=='564ff76f82c8aeb1bc8ce9fad5f0101057bd5b55')throw Error('Unexpected RC1 base');const out=buildRC2(input);const file=path.join(__dirname,'..','dist','abu-adaptive-rc2.js');if(check){if(fs.readFileSync(file,'utf8')!==out)throw Error('Stale rc.2 dist');}else fs.writeFileSync(file,out);console.log(crypto.createHash('sha256').update(out).digest('hex')+'  abu-adaptive-rc2.js');return out;}
if(require.main===module)generateRC2(process.argv.includes('--check'));module.exports={buildRC2,generateRC2};
