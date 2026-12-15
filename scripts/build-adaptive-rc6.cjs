'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const {generateRC5}=require('./build-adaptive-rc5.cjs');
function buildRC6(input){
let s=input;function once(a,b){if(s.split(a).length!==2)throw Error("Anchor: "+a.slice(0,140));s=s.replace(a,()=>b);}
s=s.replaceAll("1.0.0-rc.5","1.0.0-rc.6");
once("'reload-cancelled','quality-probe'];","'reload-cancelled','quality-probe','continuity-fallback','pause-recovery'];");
once("'discontinuities','minVisibleHeight','maxVisibleHeight'];","'discontinuities','minVisibleHeight','maxVisibleHeight','playheadMs'];");
once("'preferred','allBackupsAdLaden'];","'preferred','allBackupsAdLaden','continuityFallback','userPauseIntent'];");
once("'timeout','rejected','accepted','stale'].includes(data.decision)","'timeout','rejected','accepted','stale','native-continuity','observed','attempted','cancelled'].includes(data.decision)");
once("    function abuIsSourceTier(type) {",String.raw`    function abuNativeMediaPresent(text) {
        return typeof text === 'string' && /^#EXTINF:/m.test(text);
    }
    function abuShouldYield(info, native, backup, simulated) {
        return simulated === 0 && info.IsShowingAd && info.AdBreakStartedAt > 0 &&
            info.AllBackupsAdLaden === true && (info.ConsecutiveAllStrippedPolls || 0) >= 2 &&
            abuNativeMediaPresent(native) && !/^#EXTINF:[^\r\n]*,live\s*$/m.test(native) &&
            !(typeof backup === 'string' && abuNativeMediaPresent(backup) && !backupPlaylistHasAds(backup) && !hasAdTags(backup));
    }
    function abuNativeContinuity(info, native, url) {
        const id=info.AdBreakStartedAt,first=info.AbuContinuityBreak !== id;
        info.AbuContinuityBreak=id;
        info.AllBackupsAdLaden=true;
        info.ActiveBackupWasClean=false;
        info.IsStrippingAdSegments=false;
        // Restore only native playlist URIs, not the entire shared segment cache.
        for (const line of native.split(/\r?\n/)) {
            const t=line.trim();
            const urls=t && !t.startsWith('#') ? [t] : [...t.matchAll(/(?:^|[:,])URI="([^"]+)"/g)].map(m=>m[1]);
            for (const u of urls) {
                AdSegmentCache.delete(u);
                try { AdSegmentCache.delete(new URL(u,url).href); } catch {}
            }
        }
        if (first) {
            abuDiagWorkerEvent('continuity-fallback',{channel:info.ChannelName,breakStartedAt:id,continuityFallback:true,decision:'native-continuity',allBackupsAdLaden:true});
            console.warn('[ABU] No clean media available; restoring native playback for this break. Ads may appear.');
        }
        postMessage({key:'UpdateAdBlockBanner',channel:info.ChannelName,breakStartedAt:id,isMidroll:info.IsMidroll,hasAds:true,isStrippingAdSegments:false,numStrippedAdSegments:info.NumStrippedAdSegments,activeBackupClean:false,allBackupsAdLaden:true,continuityFallback:true});
        return alignReturnFromBackup(shiftMediaSequence(native,info.ReturnSequenceOffset || 0),info);
    }
    function abuIsSourceTier(type) {`);
once("                    ${abuIsSourceTier.toString()}","                    ${abuNativeMediaPresent.toString()}\n                    ${abuShouldYield.toString()}\n                    ${abuNativeContinuity.toString()}\n                    ${abuIsSourceTier.toString()}");
once("        streamInfo.LastSeenAt = Date.now();\n        if (HasTriggeredPlayerReload)","        const abuNativeInput = textStr;\n        streamInfo.LastSeenAt = Date.now();\n        if (HasTriggeredPlayerReload)");
once("                for (const heldUrl of getHeldAdSegmentUrls(textStr)) {\n                    AdSegmentCache.set(heldUrl, heldAt);\n                }","                if (streamInfo.AbuContinuityBreak !== streamInfo.AdBreakStartedAt) {\n                    for (const heldUrl of getHeldAdSegmentUrls(textStr)) AdSegmentCache.set(heldUrl, heldAt);\n                }");
once("                streamInfo.AbuBreakMetrics = { midroll:","                streamInfo.AbuContinuityBreak = 0;\n                streamInfo.AbuBreakMetrics = { midroll:");
once("            // Spoof ad-completion every ad-laden poll (not just break-start).",`            // Latched continuity: no further backup searches for this break.
            if (streamInfo.AbuContinuityBreak === streamInfo.AdBreakStartedAt && abuNativeMediaPresent(abuNativeInput)) {
                return abuNativeContinuity(streamInfo,abuNativeInput,url);
            }
            // Spoof ad-completion every ad-laden poll (not just break-start).`);
once("            const abuSearchMetrics = streamInfo.AbuBreakMetrics;","            const abuSearchMetrics = streamInfo.AbuBreakMetrics;\n            const abuSearchBreakId = streamInfo.AdBreakStartedAt;");
once("            // ABU: reject an unverifiable first switch rather than jumping into an unrelated timeline.",`            // Prevent late commits after a route/break transition or after continuity latched.
            if (!streamInfo.IsShowingAd || streamInfo.AdBreakStartedAt !== abuSearchBreakId) return textStr;
            if (SimulatedAdsDepth === 0 && abuNativeMediaPresent(abuNativeInput) &&
                (streamInfo.AbuContinuityBreak === abuSearchBreakId || (rawAdTags && abuShouldYield(streamInfo,abuNativeInput,backupM3u8,SimulatedAdsDepth)))) {
                return abuNativeContinuity(streamInfo,abuNativeInput,url);
            }
            // ABU: reject an unverifiable first switch rather than jumping into an unrelated timeline.`);
once("allStrippedPolls: streamInfo.TotalAllStrippedPolls || 0 } });","allStrippedPolls: streamInfo.TotalAllStrippedPolls || 0, continuityFallback:streamInfo.AbuContinuityBreak === abuCompleted.startedAt } });");
once("                streamInfo.IsShowingAd = false;\n                streamInfo.IsStrippingAdSegments = false;","                streamInfo.IsShowingAd = false;\n                streamInfo.AbuContinuityBreak = 0;\n                streamInfo.IsStrippingAdSegments = false;");
once("allBackupsAdLaden: streamInfo.IsShowingAd && streamInfo.AllBackupsAdLaden === true","allBackupsAdLaden: streamInfo.IsShowingAd && streamInfo.AllBackupsAdLaden === true,\n            continuityFallback:streamInfo.IsShowingAd && streamInfo.AbuContinuityBreak === streamInfo.AdBreakStartedAt");
once("allStrippedPolls: n(value.allStrippedPolls) });","allStrippedPolls: n(value.allStrippedPolls), continuityFallback:value.continuityFallback===true });");
if(s.split("                            processAfter(response);").length!==3)throw Error("async anchors");s=s.replaceAll("                            processAfter(response);","                            return processAfter(response);");
once("allBackupsAdLaden:!!e.data.allBackupsAdLaden});","allBackupsAdLaden:!!e.data.allBackupsAdLaden,continuityFallback:!!e.data.continuityFallback});");
once("                        playerBufferState.allBackupsAdLaden = !!e.data.hasAds && e.data.allBackupsAdLaden === true;","                        playerBufferState.allBackupsAdLaden = !!e.data.hasAds && e.data.allBackupsAdLaden === true;\n                        playerBufferState.abuContinuityFallback = !!e.data.hasAds && e.data.continuityFallback === true;");
once("        playerBufferState.allBackupsAdLaden = false;\n        playerBufferState.position = 0;","        playerBufferState.allBackupsAdLaden = false;\n        playerBufferState.abuContinuityFallback = false;\n        playerBufferState.abuLastPlaying = null;\n        playerBufferState.abuStarvedPause = null;\n        playerBufferState.position = 0;");
once("bufferMs:buffer,latencyMs:latency,latencyValid:latency!==null,latencySource:reading.source});","bufferMs:buffer,latencyMs:latency,latencyValid:latency!==null,latencySource:reading.source,playheadMs:Math.round(v.currentTime*1000),userPauseIntent:!!playerBufferState.userPauseIntent,continuityFallback:!!playerBufferState.abuContinuityFallback});");
once("    function monitorPlayerBuffering() {",`    function abuIsStarvedPause(video, state, now, visible, epoch) {
        const prior=state.abuLastPlaying;
        return !!(visible && state.inAdBreak && prior && prior.video===video && prior.epoch===epoch &&
            now>=prior.at && now-prior.at<=3000 && now-(state.lastUserInputAt||0)>3000 &&
            video.paused && !video.ended && !video.seeking && video.readyState<3);
    }
    function abuResumeDecision(pending,video,state,now,visible,epoch) {
        if (!pending) return 'none';
        if (pending.video!==video || pending.epoch!==epoch || pending.inputAt!==(state.lastUserInputAt||0) ||
            state.userPauseIntent || video.ended || video.seeking || !video.paused || now<pending.at || now-pending.at>120000) return 'cancelled';
        if (!visible || video.readyState<3 || (state.inAdBreak && state.allBackupsAdLaden && !state.abuContinuityFallback)) return 'wait';
        return 'attempted';
    }
    function monitorPlayerBuffering() {`);
once("                            playerBufferState.userPauseIntent = true;\n                        }\n                    });",`                            const now=Date.now();
                            if (abuIsStarvedPause(video,playerBufferState,now,!isDocumentHidden(),abuSession.epoch)) {
                                playerBufferState.abuStarvedPause={video,epoch:abuSession.epoch,at:now,inputAt:playerBufferState.lastUserInputAt||0};
                                playerBufferState.userPauseIntent=false;
                                abuDiagEvent('pause-recovery',{decision:'observed'});
                            } else {
                                playerBufferState.abuStarvedPause=null;
                                playerBufferState.userPauseIntent = true;
                            }
                        }
                    });`);
once("                        playerBufferState.userPauseIntent = false;\n                        playerBufferState.loggedPauseIntent = false;\n                    });","                        playerBufferState.abuStarvedPause=null;\n                        playerBufferState.userPauseIntent = false;\n                        playerBufferState.loggedPauseIntent = false;\n                    });");
once("                }\n            }\n        }\n        if (playerForMonitoringBuffering) {\n            try {\n                const player = playerForMonitoringBuffering.player;",`                }
                if (video) {
                    const now=Date.now(),visible=!isDocumentHidden();
                    if (visible && !video.paused && !video.ended && video.readyState>=3) playerBufferState.abuLastPlaying={video,epoch:abuSession.epoch,at:now};
                    const pending=playerBufferState.abuStarvedPause;
                    const decision=abuResumeDecision(pending,video,playerBufferState,now,visible,abuSession.epoch);
                    if (decision==='cancelled' || decision==='attempted') {
                        playerBufferState.abuStarvedPause=null;
                        abuDiagEvent('pause-recovery',{decision});
                        if (decision==='attempted') {
                            try { Promise.resolve(playerAndState.player.play()).catch(()=>abuDiagEvent('pause-recovery',{decision:'rejected'})); } catch { abuDiagEvent('pause-recovery',{decision:'rejected'}); }
                        }
                    }
                }
            }
        }
        if (playerForMonitoringBuffering) {
            try {
                const player = playerForMonitoringBuffering.player;`);
once("        if (data.allBackupsAdLaden) {\n            return 'ABU · Esperando una señal sin publicidad';","        if (data.continuityFallback) return 'ABU · Continuidad prioritaria: puede aparecer publicidad';\n        if (data.allBackupsAdLaden) {\n            return 'ABU · Esperando una señal sin publicidad';");
once("    function hideTwitchAdOverlays() {",String.raw`    const abuHiddenNotices=new Map();
    let abuNoticeScanAt=0;
    function abuNoticeMatches(text,channel) {
        const m=String(text||'').trim().match(/^([a-z0-9_]{1,25}) is taking an ad break; stick around to support the stream!(?:\s*Ad\s*\(\d{1,2}:\d{2}\))?$/i);
        return !!m && m[1].toLowerCase()===channel;
    }
    function abuRestoreNotices() {
        for (const [el,old] of abuHiddenNotices) {
            if (el.style.getPropertyValue('visibility')==='hidden' && el.style.getPropertyPriority('visibility')==='important') {
                if (old.value) el.style.setProperty('visibility',old.value,old.priority);
                else el.style.removeProperty('visibility');
            }
        }
        abuHiddenNotices.clear();
    }
    function abuCleanOverlay(root) {
        const now=Date.now(),p=playerForMonitoringBuffering?.player,v=p?.getHTMLVideoElement?.();
        const t=abuRecentTracked(p?.core?.worker,now);
        if (!root || !root.isConnected || !t || !playerBufferState.inAdBreak || playerBufferState.abuContinuityFallback ||
            !v || v.paused || v.ended || v.seeking || v.readyState<3 || isDocumentHidden()) {
            if (abuHiddenNotices.size) abuRestoreNotices();
            return;
        }
        for (const el of abuHiddenNotices.keys()) {
            if (!el.isConnected || !root.contains(el) || !abuNoticeMatches(el.textContent,t.channel)) { abuRestoreNotices(); break; }
        }
        if (now-abuNoticeScanAt<1000) return;
        abuNoticeScanAt=now;
        for (const el of root.querySelectorAll('span,p,div')) {
            if (el.children.length || !abuNoticeMatches(el.textContent,t.channel) || abuHiddenNotices.has(el)) continue;
            abuHiddenNotices.set(el,{value:el.style.getPropertyValue('visibility'),priority:el.style.getPropertyPriority('visibility')});
            el.style.setProperty('visibility','hidden','important');
        }
    }
    function hideTwitchAdOverlays() {
        abuCleanOverlay(cachedPlayerRootDiv);`);
if(/\n[ \t]*\n/.test(s.trimEnd()))throw Error("uBO framing");
new Function(s.slice(s.indexOf("\n")+1));
new Function(s.split("\n").slice(1).filter(l=>!l.startsWith("#")&&!l.startsWith("// ")).join("\n").replace(/\/\*.+?\*\//gs,"").trim());
return s;
}
function generateRC6(check=false){const input=generateRC5(true),bytes=Buffer.from(input);const sha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(sha!=='c9de4629a5833efc7cd62326626f6a3ac28922b9')throw Error('Unexpected RC5 base');const out=buildRC6(input),file=path.join(__dirname,'..','dist','abu-adaptive-rc6.js');if(check){if(fs.readFileSync(file,'utf8')!==out)throw Error('Stale rc.6 dist');}else fs.writeFileSync(file,out);console.log(crypto.createHash('sha256').update(out).digest('hex')+'  abu-adaptive-rc6.js');return out;}
if(require.main===module)generateRC6(process.argv.includes('--check'));module.exports={buildRC6,generateRC6};
