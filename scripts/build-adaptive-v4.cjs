'use strict';
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');const {generateV3}=require('./build-adaptive-v3.cjs');
function buildV4(input) {
 let s=input;
 function once(a,b){if(s.split(a).length!==2)throw Error("Anchor: "+a.slice(0,90));s=s.replace(a,()=>b);}
 once("abu-adaptive-v3.js text/javascript","abu-adaptive-v4.js text/javascript");
 if((s.match(/1\.0\.0-alpha\.3/g)||[]).length!==3)throw Error("Identity count");
 s=s.replaceAll("1.0.0-alpha.3","1.0.0-alpha.4");
 const workerHelpers=`    // ABU: bounded, per-stream-session learning; never skip a candidate or change its authentication.
    function abuIsSourceTier(type) {
        return ['site','popout','embed','site-android'].includes(type);
    }
    function abuPrioritizeSource(types, info, now, signedOut, eligible) {
        const w = info.AbuSourceWinner;
        if (!eligible || !w || !info.AbuMidrollCount || info.AbuMidrollCount % 3 === 0 || !abuIsSourceTier(w.type) || w.signedOut !== signedOut || now < w.at || now - w.at > 600000) return false;
        const indices = [];
        for (let i = 0; i < types.length; i++) if (abuIsSourceTier(types[i])) indices.push(i);
        const ranked = indices.map(i => types[i]);
        const index = ranked.indexOf(w.type);
        if (index <= 0) return false;
        ranked.splice(index, 1);
        ranked.unshift(w.type);
        // Leave PS4, low-quality and other non-Source positions exactly where they were.
        indices.forEach((index, i) => { types[index] = ranked[i]; });
        return true;
    }
    function abuRememberSource(info, now, hasLiveSegments) {
        const m = info.AbuBreakMetrics;
        if (!m || !m.midroll) return;
        const type = info.LastCommittedBackupPlayerType;
        const stable = hasLiveSegments && info.NumStrippedAdSegments === 0 && info.ActiveBackupWasClean === true && m.switches === 1 && m.cleanCommits === 1 && abuIsSourceTier(type) && typeof info.ActiveBackupSignedOut === 'boolean' && !info.LoggedBackupAdsByType?.has(type);
        info.AbuSourceWinner = stable ? { type, at: now, signedOut: info.ActiveBackupSignedOut } : null;
    }
`;
 once("    function createStreamInfo(",workerHelpers+"    function createStreamInfo(");
 once("                    ${createStreamInfo.toString()}","                    ${abuIsSourceTier.toString()}\n                    ${abuPrioritizeSource.toString()}\n                    ${abuRememberSource.toString()}\n                    ${createStreamInfo.toString()}");
 once("            LastCommittedBackupPlayerType: null,","            LastCommittedBackupPlayerType: null,\n            AbuSourceWinner: null,\n            AbuMidrollCount: 0,\n            AbuBreakMetrics: null,");
 once("                streamInfo.AdBreakStartedAt = Date.now();","                streamInfo.AdBreakStartedAt = Date.now();\n                if (streamInfo.IsMidroll) streamInfo.AbuMidrollCount++;\n                streamInfo.AbuBreakMetrics = { midroll: !!streamInfo.IsMidroll, startedAt: streamInfo.AdBreakStartedAt, tokenAttempts: 0, switches: 0, cleanCommits: 0, firstCleanMs: null, preferred: false };");
 once("            const backupSearchStart = Date.now();","            const backupSearchStart = Date.now();\n            const abuSearchMetrics = streamInfo.AbuBreakMetrics;");
 once("            // Real-time contamination reorder:","            // ABU preference runs before contamination and active-clean protection. It cannot bypass either.\n            if (abuSearchMetrics && !abuSearchMetrics.preferred && abuPrioritizeSource(playerTypesToTry, streamInfo, Date.now(), useSignedOutBackupToken(streamInfo), PinBackupPlayerType && streamInfo.IsMidroll && !sitePs4ColdStart && !isDoingMinimalRequests && !LowQualityFirst && !streamInfo.ActiveBackupPlayerType && SimulatedAdsDepth === 0)) {\n                abuSearchMetrics.preferred = true;\n                console.info('[ABU] Prioridad de calidad por historial de la sesión');\n            }\n            // Real-time contamination reorder:");
 once("                        backupColdTokenFetches++;","                        backupColdTokenFetches++;\n                        if (abuSearchMetrics) abuSearchMetrics.tokenAttempts++;");
 once("                if (backupChanged) {\n                    streamInfo.ActiveBackupPlayerType","                if (backupChanged) {\n                    if (abuSearchMetrics && streamInfo.AbuBreakMetrics === abuSearchMetrics) {\n                        abuSearchMetrics.switches++;\n                        if (streamInfo.ActiveBackupWasClean) {\n                            abuSearchMetrics.cleanCommits++;\n                            if (abuSearchMetrics.firstCleanMs === null) abuSearchMetrics.firstCleanMs = Math.max(0, Date.now() - abuSearchMetrics.startedAt);\n                        }\n                    }\n                    streamInfo.ActiveBackupPlayerType");
 once("                const hadStrippedSegments = streamInfo.NumStrippedAdSegments > 0;","                const abuCompleted = streamInfo.AbuBreakMetrics;\n                if (abuCompleted) {\n                    abuRememberSource(streamInfo, Date.now(), hasLiveSegments);\n                    postMessage({ key: 'AbuBreakSummary', value: { channel: streamInfo.ChannelName, startedAt: abuCompleted.startedAt, midroll: abuCompleted.midroll, durationMs: Math.max(0, Date.now() - abuCompleted.startedAt), stripped: streamInfo.NumStrippedAdSegments, tokenAttempts: abuCompleted.tokenAttempts, switches: abuCompleted.switches, cleanCommits: abuCompleted.cleanCommits, firstCleanMs: abuCompleted.firstCleanMs, preferred: abuCompleted.preferred, finalType: streamInfo.LastCommittedBackupPlayerType, finalClean: streamInfo.ActiveBackupWasClean === true } });\n                    streamInfo.AbuBreakMetrics = null;\n                }\n                const hadStrippedSegments = streamInfo.NumStrippedAdSegments > 0;");
 const mainHelpers=`    // ABU: local-only bounded diagnostic history. No raw URLs, tokens or credentials.
    const abuHistory = [];
    function abuRecordBreak(value) {
        if (!value || typeof value.channel !== 'string' || !/^[a-z0-9_]{1,25}$/i.test(value.channel) || !Number.isSafeInteger(value.startedAt) || value.startedAt <= 0) return false;
        if (abuHistory.some(r => r.channel === value.channel && r.startedAt === value.startedAt)) return false;
        const n = v => Number.isSafeInteger(v) && v >= 0 ? v : 0;
        const type = ['site','popout','embed','mobile_web','site-android','site-PS4','autoplay','picture-by-picture','picture-by-picture-android'].includes(value.finalType) ? value.finalType : null;
        abuHistory.push({ channel: value.channel, startedAt: value.startedAt, midroll: value.midroll === true, durationMs: n(value.durationMs), stripped: n(value.stripped), tokenAttempts: n(value.tokenAttempts), switches: n(value.switches), cleanCommits: n(value.cleanCommits), firstCleanMs: value.firstCleanMs === null ? null : n(value.firstCleanMs), preferred: value.preferred === true, finalType: type, finalClean: value.finalClean === true });
        if (abuHistory.length > 40) abuHistory.shift();
        return true;
    }
    function abuSnapshot() {
        const sum = key => abuHistory.reduce((a, b) => a + b[key], 0);
        const csai = Object.values(csaiRequestCounts).reduce((a,b) => ({ during: a.during + b.inBreak, outside: a.outside + b.noBreak }), {during:0,outside:0});
        let resolution = null;
        try { const v = getPlayerVideoElement(); if (v && v.videoWidth > 0 && v.videoHeight > 0) resolution = { width: v.videoWidth, height: v.videoHeight }; } catch {}
        return { version: '1.0.0-alpha.4', scope: 'page / last 40 completed breaks', completedBreaks: abuHistory.length, tokenAttempts: sum('tokenAttempts'), switches: sum('switches'), stripped: sum('stripped'), preferredBreaks: abuHistory.filter(r => r.preferred).length, csaiRequestsSincePageLoad: csai, currentResolution: resolution, breaks: abuHistory.map(r => ({...r})) };
    }
    window.abuStats = Object.freeze({ snapshot: abuSnapshot, clearHistory: () => { abuHistory.length = 0; } });
`;
 once("    function countCsaiRequest(",mainHelpers+"    function countCsaiRequest(");
 once("                    } else if (e.data.key == 'RecentRequests') {","                    } else if (e.data.key === 'AbuBreakSummary') {\n                        if (abuRecordBreak(e.data.value)) console.info('[ABU] Resumen local del corte registrado; consulta window.abuStats.snapshot()');\n                    } else if (e.data.key == 'RecentRequests') {");
 if(/\n[ \t]*\n/.test(s.trimEnd()))throw Error("uBO framing");
 new Function(s.slice(s.indexOf("\n")+1));
 new Function(s.split("\n").slice(1).filter(l=>!l.startsWith("#")&&!l.startsWith("// ")).join("\n").replace(/\/\*.+?\*\//gs,"").trim());
 return s;
}
function generateV4(check=false){const input=generateV3(true).v3;const bytes=Buffer.from(input);const sha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(sha!=='7f67a0dd08b12c0e46336588e69b092c05dbfac7')throw Error('Unexpected alpha.3 base');const out=buildV4(input);const file=path.join(__dirname,'..','dist','abu-adaptive-v4.js');if(check){if(fs.readFileSync(file,'utf8')!==out)throw Error('Stale alpha.4 dist');}else fs.writeFileSync(file,out);console.log(crypto.createHash('sha256').update(out).digest('hex')+'  abu-adaptive-v4.js');return out;}
if(require.main===module)generateV4(process.argv.includes('--check'));module.exports={buildV4,generateV4};
