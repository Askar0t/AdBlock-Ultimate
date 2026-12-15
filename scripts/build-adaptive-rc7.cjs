'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const {generateRC6}=require('./build-adaptive-rc6.cjs');
function buildRC7(input){
let s=input;function once(x,y){if(s.split(x).length!==2)throw Error("Anchor: "+x.slice(0,140));s=s.replace(x,()=>y);}
s=s.replaceAll("1.0.0-rc.6","1.0.0-rc.7");
once("        scope.BackupTokensSignedOut = true;","        scope.AbuAllowNativeAds = false;\n        scope.BackupTokensSignedOut = true;");
once("                    BackupTokensSignedOut = ${BackupTokensSignedOut};","                    AbuAllowNativeAds = ${AbuAllowNativeAds};\n                    BackupTokensSignedOut = ${BackupTokensSignedOut};");
once("        const lsReloadAfterAd = localStorage.getItem('twitchAdSolutions_reloadPlayerAfterAd');","        AbuAllowNativeAds = localStorage.getItem('abu_allow_ads_on_saturation') === 'true';\n        const lsReloadAfterAd = localStorage.getItem('twitchAdSolutions_reloadPlayerAfterAd');");
once("'continuity-fallback','pause-recovery'];","'continuity-fallback','pause-recovery','saturation-wait','saturation-probe','saturation-recovered'];");
once("'continuityFallback','userPauseIntent'];","'continuityFallback','userPauseIntent','saturationWait'];");
once("'native-continuity','observed','attempted','cancelled'].includes(data.decision)","'native-continuity','observed','attempted','cancelled','first-clean','confirmed','not-clean','waiting','incompatible'].includes(data.decision)");
once("    function abuIsSourceTier(type) {",String.raw`    // RC7: recheck existing sessions during saturation without blocking the player's poll.
    // A single existing variant is checked per 3s, with a second advancing clean poll after 1s.
    function abuSaturationTarget(master,res) {
        if (typeof master!=='string' || !res || !res.Resolution) return null;
        const family=videoCodecFamily(res.Codecs);
        if (family==='unknown') return null;
        const [w,h]=res.Resolution.split('x').map(Number);
        if (!(w>0&&h>0)) return null;
        let best=null,score=Infinity;
        const lines=master.split(/\r?\n/);
        for(let i=0;i<lines.length-1;i++){
            if(!lines[i].startsWith('#EXT-X-STREAM-INF:'))continue;
            let attrs;try{attrs=parseAttributes(lines[i]);}catch{continue;}
            const url=lines[i+1].trim();
            if(!/^https:\/\//i.test(url)||videoCodecFamily(attrs.CODECS)!==family)continue;
            const [x,y]=String(attrs.RESOLUTION||'').split('x').map(Number);
            if(!(x>0&&y>0))continue;
            const rank=Math.abs(x*y-w*h)+(String(attrs['FRAME-RATE'])===String(res.FrameRate)?0:0.5);
            if(rank<score){score=rank;best={url,area:x*y};}
        }
        return best;
    }
    function abuSaturationTargets(info,res) {
        const result=[],seen=new Set(),signedOut=useSignedOutBackupToken(info);
        const groups=[{cache:info.BackupEncodingsM3U8Cache,signedOut}];
        if(mayTryOtherBackupLogin(info)&&info.ParkedBackupSessions?.encodings)groups.push({cache:info.ParkedBackupSessions.encodings,signedOut:!signedOut});
        for(const g of groups)for(const type of ['site','popout','embed','site-android','site-PS4','mobile_web','autoplay','picture-by-picture','picture-by-picture-android']){
            const master=g.cache?.[type],target=abuSaturationTarget(master,res);
            if(!target||seen.has(target.url))continue;
            seen.add(target.url);result.push({...target,type,master,cache:g.cache,signedOut:g.signedOut});
        }
        return result.sort((x,y)=>y.area-x.area);
    }
    function abuSaturationTargetCurrent(info,t) {
        const active=useSignedOutBackupToken(info)===t.signedOut;
        const cache=active?info.BackupEncodingsM3U8Cache:mayTryOtherBackupLogin(info)?info.ParkedBackupSessions?.encodings:null;
        return cache===t.cache && cache?.[t.type]===t.master;
    }
    function abuSaturationClean(text) {
        if(!abuNativeMediaPresent(text)||hasAdTags(text)||backupPlaylistHasAds(text))return false;
        const titles=text.match(/^#EXTINF:[^\r\n]*$/gm)||[];
        return titles.length>=2 && titles.every(t=>/,live\s*$/.test(t));
    }
    function abuSaturationState(info,url) {
        let p=info.AbuSaturationProbe;
        if(p&&p.id===info.AdBreakStartedAt&&p.url!==url&&p.busy)return p;
        if(!p||p.id!==info.AdBreakStartedAt||p.url!==url){
            p={id:info.AdBreakStartedAt,url,busy:false,lastAt:null,cursor:0,first:null,ready:null};
            info.AbuSaturationProbe=p;
        }
        return p;
    }
    function abuSaturationActive(info,p) {
        return info.IsShowingAd && info.AdBreakStartedAt===p.id && info.AbuContinuityBreak===p.id && info.AbuSaturationProbe===p;
    }
    function abuSaturationEvidence(p,t,text,now) {
        if(!abuSaturationClean(text)){p.first=null;return 'not-clean';}
        const shape=getBackupSequenceOffset(text,text);
        if(!shape.valid){p.first=null;return 'incompatible';}
        const q=shape.backupInfo,prior=p.first;
        if(prior&&prior.target.url===t.url&&prior.target.cache===t.cache&&prior.target.master===t.master&&prior.target.signedOut===t.signedOut&&now>=prior.at&&now-prior.at<=8000){
            if(q.newest>prior.newest&&q.last>prior.last){p.first=null;p.ready={target:t,text,at:now};return 'confirmed';}
            if(q.newest===prior.newest&&q.last===prior.last&&now-prior.at<5000)return 'first-clean';
            p.first=null;return 'not-clean';
        }
        p.first={target:t,at:now,newest:q.newest,last:q.last};
        return 'first-clean';
    }
    function abuSaturationSchedule(info,p,res,fetcher,now) {
        if(p.busy||p.ready||!abuSaturationActive(info,p))return false;
        if(p.lastAt!==null&&(now<p.lastAt||now-p.lastAt<(p.first?1000:3000)))return false;
        const targets=abuSaturationTargets(info,res);
        if(!targets.length)return false;
        let t=p.first&&targets.find(x=>x.url===p.first.target.url&&x.cache===p.first.target.cache&&x.master===p.first.target.master&&x.signedOut===p.first.target.signedOut);
        if(!t){p.first=null;t=targets[p.cursor++%targets.length];}
        p.busy=true;p.lastAt=now;
        if(info.AbuBreakMetrics)info.AbuBreakMetrics.cacheUses++;
        Promise.resolve().then(()=>abuQualityProbeFetch(fetcher,t.url,450)).then(response=>{
            if(!abuSaturationActive(info,p)||!abuSaturationTargetCurrent(info,t))return;
            const decision=response?.text?abuSaturationEvidence(p,t,response.text,Date.now()):'timeout';
            if(!response?.text)p.first=null;
            abuDiagWorkerEvent('saturation-probe',{channel:info.ChannelName,breakStartedAt:p.id,candidate:t.type,cached:true,signedOut:t.signedOut,clean:decision==='first-clean'||decision==='confirmed',success:decision==='confirmed',decision});
        }).catch(()=>{p.first=null;}).finally(()=>{p.busy=false;});
        return true;
    }
    function abuSaturationCommit(info,p,native,now) {
        const ready=p.ready;
        if(!ready)return null;
        p.ready=null;
        const t=ready.target;
        if(!abuSaturationActive(info,p)||!abuSaturationTargetCurrent(info,t)||now<ready.at||now-ready.at>3500||!abuSaturationClean(ready.text))return null;
        const shifted=shiftMediaSequence(native,info.ReturnSequenceOffset||0);
        const alignment=getBackupSequenceOffset(shifted,ready.text);
        if(!AlignBackupSequence||!alignment.valid||Math.abs(alignment.nativeInfo.newest-alignment.backupInfo.newest)>8000||alignment.backupInfo.last+alignment.offset<0)return null;
        const result=shiftMediaSequence(ready.text,alignment.offset);
        if(!abuSaturationClean(result))return null;
        if(useSignedOutBackupToken(info)!==t.signedOut)switchBackupLogin(info);
        if(useSignedOutBackupToken(info)!==t.signedOut)return null;
        info.AbuContinuityBreak=0;info.AbuSaturationProbe=null;info.AbuSaturationGeneration=(info.AbuSaturationGeneration||0)+1;
        info.AllBackupsAdLaden=false;info.ActiveBackupWasClean=true;info.ActiveBackupPlayerType=t.type;info.ActiveBackupSignedOut=t.signedOut;
        info.LastCommittedBackupPlayerType=t.type;info.BackupSequenceOffset=alignment.offset;info.ConsecutiveAllStrippedPolls=0;info.IsStrippingAdSegments=false;
        info.LastServedBackupM3U8=result;info.LastServedBackupType=t.type;
        if(info.BackupSessionAdSince)delete info.BackupSessionAdSince[t.type];
        if(info.AbuBreakMetrics)abuObserveBackup(info.AbuBreakMetrics,t.type,true,true,now);
        abuDiagWorkerEvent('saturation-recovered',{channel:info.ChannelName,breakStartedAt:p.id,candidate:t.type,signedOut:t.signedOut,clean:true,success:true,decision:'confirmed'});
        abuDiagWorkerEvent('backup-commit',{channel:info.ChannelName,breakStartedAt:p.id,candidate:t.type,clean:true,changed:true});
        postMessage({key:'UpdateAdBlockBanner',channel:info.ChannelName,breakStartedAt:p.id,isMidroll:info.IsMidroll,hasAds:true,isStrippingAdSegments:false,numStrippedAdSegments:info.NumStrippedAdSegments,activeBackupPlayerType:t.type,activeBackupClean:true,allBackupsAdLaden:false,continuityFallback:false,saturationWait:false});
        return result;
    }
    function abuSaturationWait(info,native,url) {
        // Strict mode: never deliberately restore ad segment URIs. Strip LL-HLS hints and parts too.
        const shifted=alignReturnFromBackup(shiftMediaSequence(native,info.ReturnSequenceOffset||0),info);
        const now=Date.now();
        const safe=shifted.split(/\r?\n/).filter(line=>{
            const t=line.trim();
            if(!/^#EXT-X-(?:PART:|PRELOAD-HINT:|TWITCH-PREFETCH:)/.test(t))return true;
            const raw=t.startsWith('#EXT-X-TWITCH-PREFETCH:')?t.slice(23).trim():t.match(/URI="([^"]+)"/)?.[1];
            if(raw){AdSegmentCache.set(raw,now);try{AdSegmentCache.set(new URL(raw,url).href,now);}catch{}}
            return false;
        }).join('\n');
        const lines=safe.split(/\r?\n/);
        for(let i=0;i<lines.length-1;i++)if(/^#EXTINF:/.test(lines[i])&&!/,live\s*$/.test(lines[i])){
            const raw=lines[i+1].trim();if(raw&&!raw.startsWith('#')){
                AdSegmentCache.set(raw,now);try{AdSegmentCache.set(new URL(raw,url).href,now);}catch{}
            }
        }
        const result=stripAdSegments(safe,false,info);
        postMessage({key:'UpdateAdBlockBanner',channel:info.ChannelName,breakStartedAt:info.AdBreakStartedAt,isMidroll:info.IsMidroll,hasAds:true,isStrippingAdSegments:true,numStrippedAdSegments:info.NumStrippedAdSegments,activeBackupClean:false,allBackupsAdLaden:true,continuityFallback:false,saturationWait:true});
        return result;
    }
    function abuSaturationPlayback(info,native,url,fetcher) {
        const id=info.AdBreakStartedAt,now=Date.now();
        if(info.AbuContinuityBreak!==id){
            info.AbuContinuityBreak=id;info.AbuSaturationUsed=true;info.AbuSaturationGeneration=(info.AbuSaturationGeneration||0)+1;
            info.AbuSaturationProbe=null;
            abuDiagWorkerEvent('saturation-wait',{channel:info.ChannelName,breakStartedAt:id,saturationWait:!AbuAllowNativeAds,decision:'waiting',allBackupsAdLaden:true});
        }
        info.AllBackupsAdLaden=true;info.ActiveBackupWasClean=false;
        const p=abuSaturationState(info,url);
        if(p.url===url&&AlignBackupSequence&&SimulatedAdsDepth===0){
            const recovered=abuSaturationCommit(info,p,native,now);
            if(recovered)return recovered;
            abuSaturationSchedule(info,p,info.Urls[url],fetcher,now);
        }
        if(AbuAllowNativeAds){
            if(!info.AbuContinuityUsed)abuDiagWorkerEvent('continuity-fallback',{channel:info.ChannelName,breakStartedAt:id,continuityFallback:true,decision:'native-continuity',allBackupsAdLaden:true});
            info.AbuContinuityUsed=true;return abuNativeContinuity(info,native,url);
        }
        return abuSaturationWait(info,native,url);
    }
    function abuIsSourceTier(type) {`);
once("                    ${abuNativeContinuity.toString()}","                    ${abuNativeContinuity.toString()}\n"+["abuSaturationTarget","abuSaturationTargets","abuSaturationTargetCurrent","abuSaturationClean","abuSaturationState","abuSaturationActive","abuSaturationEvidence","abuSaturationSchedule","abuSaturationCommit","abuSaturationWait","abuSaturationPlayback"].map(x=>"                    ${"+x+".toString()}").join("\n"));
once("                if (streamInfo.AbuContinuityBreak !== streamInfo.AdBreakStartedAt) {","                if (!AbuAllowNativeAds || streamInfo.AbuContinuityBreak !== streamInfo.AdBreakStartedAt) {");
once("                streamInfo.AbuContinuityBreak = 0;\n                streamInfo.AbuBreakMetrics","                streamInfo.AbuContinuityBreak = 0;\n                streamInfo.AbuContinuityUsed=false;streamInfo.AbuSaturationUsed=false;streamInfo.AbuSaturationProbe=null;\n                streamInfo.AbuSaturationGeneration=(streamInfo.AbuSaturationGeneration||0)+1;\n                streamInfo.AbuBreakMetrics");
once("            // Latched continuity: no further backup searches for this break.\n            if (streamInfo.AbuContinuityBreak === streamInfo.AdBreakStartedAt && abuNativeMediaPresent(abuNativeInput)) {\n                return abuNativeContinuity(streamInfo,abuNativeInput,url);\n            }","            // During saturation, recheck existing sessions without a full search on every poll.\n            if (streamInfo.AbuContinuityBreak === streamInfo.AdBreakStartedAt && abuNativeMediaPresent(abuNativeInput)) {\n                return abuSaturationPlayback(streamInfo,abuNativeInput,url,realFetch);\n            }");
once("            const abuSearchBreakId = streamInfo.AdBreakStartedAt;","            const abuSearchBreakId = streamInfo.AdBreakStartedAt;\n            const abuSearchGeneration=streamInfo.AbuSaturationGeneration||0;");
once("            if (!streamInfo.IsShowingAd || streamInfo.AdBreakStartedAt !== abuSearchBreakId) return textStr;\n            if (SimulatedAdsDepth","            if (!streamInfo.IsShowingAd || streamInfo.AdBreakStartedAt !== abuSearchBreakId) return textStr;\n            if ((streamInfo.AbuSaturationGeneration||0)!==abuSearchGeneration && streamInfo.AbuContinuityBreak!==abuSearchBreakId) {\n                if (streamInfo.ActiveBackupWasClean && streamInfo.LastServedBackupM3U8 && abuSaturationClean(streamInfo.LastServedBackupM3U8)) return streamInfo.LastServedBackupM3U8;\n                return stripAdSegments(textStr,false,streamInfo);\n            }\n            if (SimulatedAdsDepth");
once("                return abuNativeContinuity(streamInfo,abuNativeInput,url);\n            }\n            // ABU: reject","                return abuSaturationPlayback(streamInfo,abuNativeInput,url,realFetch);\n            }\n            // ABU: reject");
once("continuityFallback:streamInfo.AbuContinuityBreak === abuCompleted.startedAt","continuityFallback:streamInfo.AbuContinuityUsed===true,saturationWait:streamInfo.AbuSaturationUsed===true&&!streamInfo.AbuContinuityUsed");
once("                streamInfo.AbuContinuityBreak = 0;\n                streamInfo.IsStrippingAdSegments","                streamInfo.AbuContinuityBreak = 0;\n                streamInfo.AbuSaturationProbe=null;\n                streamInfo.IsStrippingAdSegments");
once("continuityFallback:streamInfo.IsShowingAd && streamInfo.AbuContinuityBreak === streamInfo.AdBreakStartedAt","continuityFallback:AbuAllowNativeAds && streamInfo.IsShowingAd && streamInfo.AbuContinuityBreak === streamInfo.AdBreakStartedAt,\n            saturationWait:!AbuAllowNativeAds && streamInfo.IsShowingAd && streamInfo.AbuContinuityBreak===streamInfo.AdBreakStartedAt");
once("continuityFallback:value.continuityFallback===true });","continuityFallback:value.continuityFallback===true,saturationWait:value.saturationWait===true });");
once("continuityFallback:!!e.data.continuityFallback});","continuityFallback:!!e.data.continuityFallback,saturationWait:!!e.data.saturationWait});");
once("                        playerBufferState.abuContinuityFallback = !!e.data.hasAds && e.data.continuityFallback === true;","                        playerBufferState.abuContinuityFallback = !!e.data.hasAds && e.data.continuityFallback === true;\n                        playerBufferState.abuSaturationWait=!!e.data.hasAds && e.data.saturationWait===true;");
once("        playerBufferState.abuContinuityFallback = false;\n        playerBufferState.abuLastPlaying","        playerBufferState.abuContinuityFallback = false;\n        playerBufferState.abuSaturationWait=false;\n        playerBufferState.abuLastPlaying");
once("continuityFallback:!!playerBufferState.abuContinuityFallback});","continuityFallback:!!playerBufferState.abuContinuityFallback,saturationWait:!!playerBufferState.abuSaturationWait});");
once("        return !!(visible && state.inAdBreak && prior && prior.video===video && prior.epoch===epoch &&","        return !!((visible || (prior?.hidden===true && prior.inputAt===(state.lastUserInputAt||0))) && state.inAdBreak && prior && prior.video===video && prior.epoch===epoch &&");
once("                    if (visible && !video.paused && !video.ended && video.readyState>=3) playerBufferState.abuLastPlaying={video,epoch:abuSession.epoch,at:now};","                    if (!video.paused && !video.ended && video.readyState>=3) playerBufferState.abuLastPlaying={video,epoch:abuSession.epoch,at:now,hidden:!visible,inputAt:playerBufferState.lastUserInputAt||0};");
once("        if (data.continuityFallback) return 'ABU · Continuidad prioritaria: puede aparecer publicidad';","        if (data.continuityFallback) return 'ABU · Continuidad prioritaria: puede aparecer publicidad';\n        if (data.saturationWait) return 'ABU · Buscando señal limpia; puede haber una espera';");
if(/\n[ \t]*\n/.test(s.trimEnd()))throw Error("uBO framing");
new Function(s.slice(s.indexOf("\n")+1));
new Function(s.split("\n").slice(1).filter(l=>!l.startsWith("#")&&!l.startsWith("// ")).join("\n").replace(/\/\*.+?\*\//gs,"").trim());
return s;
}
function generateRC7(check=false){const input=generateRC6(true),bytes=Buffer.from(input);const sha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(sha!=='1a973bfd503c0f726fd43c152578a1c8deae6ced')throw Error('Unexpected RC6 base');const out=buildRC7(input),file=path.join(__dirname,'..','dist','abu-adaptive-rc7.js');if(check){if(fs.readFileSync(file,'utf8')!==out)throw Error('Stale rc.7 dist');}else fs.writeFileSync(file,out);console.log(crypto.createHash('sha256').update(out).digest('hex')+'  abu-adaptive-rc7.js');return out;}
if(require.main===module)generateRC7(process.argv.includes('--check'));module.exports={buildRC7,generateRC7};
