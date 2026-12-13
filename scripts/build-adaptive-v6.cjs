'use strict';
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');const {generateV5}=require('./build-adaptive-v5.cjs');
function buildV6(input){
 let s=input;
 function once(a,b){if(s.split(a).length!==2)throw Error("Anchor: "+a.slice(0,90));s=s.replace(a,()=>b);}
 once("abu-adaptive-v5.js text/javascript","abu-adaptive-v6.js text/javascript");
 if((s.match(/1\.0\.0-alpha\.5/g)||[]).length!==4)throw Error("Identity count");
 s=s.replaceAll("1.0.0-alpha.5","1.0.0-alpha.6");
 const helpers=`    // ABU: parse actual HTTP(S) request targets, never match a hostname in a path or query.
    const abuVod = { observed: 0, fetchBlocked: 0, xhrRedirected: 0, allowedBySetting: 0 };
    function abuRequestUrl(input) {
        try {
            const value = typeof input === 'string' ? input : typeof input?.url === 'string' ? input.url : typeof input?.href === 'string' ? input.href : null;
            if (value === null) return null;
            const parsed = new URL(value, document.location.href);
            return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed : null;
        } catch { return null; }
    }
    function abuIsVodRoute(location) {
        return (location.hostname === 'www.twitch.tv' || location.hostname === 'twitch.tv') && /^\\/(?:videos\\/\\d+|[a-z0-9_]+\\/v\\/\\d+)\\/?$/i.test(location.pathname);
    }
    function abuIsVodAdTarget(parsed) {
        if (!parsed) return false;
        const host = parsed.hostname.toLowerCase();
        return host === 'edge.ads.twitch.tv' || /(^|\\.)amazon-adsystem\\.com$/.test(host);
    }
    function abuCsaiType(parsed) {
        if (!parsed || parsed.hostname !== 'edge.ads.twitch.tv') return null;
        const bp = parsed.searchParams.get('bp');
        return bp === 'preroll' || bp === 'midroll' ? bp : 'unknown';
    }
    function abuShouldBlockVodRequest(parsed, transport) {
        if (!abuIsVodRoute(document.location) || !abuIsVodAdTarget(parsed)) return false;
        abuVod.observed++;
        try {
            if (localStorage.getItem('abu_vod') === 'false') { abuVod.allowedBySetting++; return false; }
        } catch { return false; }
        if (transport === 'fetch') abuVod.fetchBlocked++;
        else if (transport === 'xhr') abuVod.xhrRedirected++;
        return true;
    }
    function abuHeader(headers, name) {
        try {
            if (!headers) return undefined;
            if (typeof headers.get === 'function') return headers.get(name) ?? undefined;
            if (Array.isArray(headers)) {
                const pair = headers.find(h => Array.isArray(h) && typeof h[0] === 'string' && h[0].toLowerCase() === name.toLowerCase());
                return pair?.[1];
            }
            const key = Object.keys(headers).find(k => k.toLowerCase() === name.toLowerCase());
            return key === undefined ? undefined : headers[key];
        } catch { return undefined; }
    }
    function abuParseJson(body) {
        try { return JSON.parse(body); } catch { return null; }
    }
`;
 const start=s.indexOf("    // ABU: replay-only ad request filter"),end=s.indexOf("    let isActivelyStrippingAds = false;",start);
 if(start<0||end<0)throw Error("VOD anchors");
 s=s.slice(0,start)+helpers+s.slice(end);
 once("currentResolution: resolution, recoverySincePageLoad:", "currentResolution: resolution, vodSincePageLoad: {...abuVod}, recoverySincePageLoad:");
 once("firstCleanMs: value.firstCleanMs === null ? null : n(value.firstCleanMs)", "firstCleanMs: Number.isSafeInteger(value.firstCleanMs) && value.firstCleanMs >= 0 ? value.firstCleanMs : null");
 once("m.switches === 1 && m.cleanCommits === 1 && abuIsSourceTier(type)", "m.switches === 1 && m.cleanCommits === 1 && !m.lowTierSeen && !m.dirtySeen && abuIsSourceTier(type)");
 once("        window.fetch = maskAsNative(function(url, init) {\n            if (typeof url === 'string') {\n                if (url.includes('gql')) {", "        window.fetch = maskAsNative(function(url, init) {\n            const parsed = abuRequestUrl(url);\n            if (typeof url === 'string') {\n                if (parsed?.hostname === 'gql.twitch.tv' && init && typeof init === 'object') {");
 for(const name of ["X-Device-Id","Device-ID","Client-Version","Client-Session-Id","Client-Integrity","Authorization"]){
   const needle="init.headers['"+name+"']";
   const scopeStart=s.indexOf("    function hookFetch()"),scopeEnd=s.indexOf("    // Fork (68.19.1",scopeStart);
   const part=s.slice(scopeStart,scopeEnd);
   if(!part.includes(needle))throw Error("Missing header "+name);
   s=s.slice(0,scopeStart)+part.split(needle).join("abuHeader(init.headers, '"+name+"')")+s.slice(scopeEnd);
 }
 once("const newBody = JSON.parse(init.body);","const newBody = abuParseJson(init.body);");
 once("                if (url.includes('edge.ads.twitch.tv')) {\n                    const csaiType = url.includes('bp=midroll') ? 'midroll' : url.includes('bp=preroll') ? 'preroll' : 'unknown';\n                    countCsaiRequest(csaiType, 'fetch');\n                }\n            }\n            if (abuShouldBlockVodRequest(url))","            }\n            const csaiType = abuCsaiType(parsed);\n            if (csaiType !== null) countCsaiRequest(csaiType, 'fetch');\n            if (abuShouldBlockVodRequest(parsed, 'fetch'))");
 once("        if (typeof url === 'string' && url.includes('edge.ads.twitch.tv')) {\n            const csaiType = url.includes('bp=midroll') ? 'midroll' : url.includes('bp=preroll') ? 'preroll' : 'unknown';\n            countCsaiRequest(csaiType, 'xhr');\n        }\n        if (abuShouldBlockVodRequest(url))","        const parsed = abuRequestUrl(url);\n        const csaiType = abuCsaiType(parsed);\n        if (csaiType !== null) countCsaiRequest(csaiType, 'xhr');\n        if (abuShouldBlockVodRequest(parsed, 'xhr'))");
 once("                if (abuLastVideo !== video || !abuVisible) { lastFrames = null; pictureRunMs = 0; }","                if (abuLastVideo !== video) { lastTime = null; lastTrailFrames = null; runMs = 0; }\n                if (abuLastVideo !== video || !abuVisible) { lastFrames = null; pictureRunMs = 0; }");
 once("            } else if (ticks % 2 === 0) {\n                trail.push((elapsed / 1000).toFixed(1) + 's:no-video');\n            }","            } else {\n                abuLastVideo = null; lastTime = null; lastFrames = null; lastTrailFrames = null; runMs = 0; pictureRunMs = 0;\n                if (ticks % 2 === 0) trail.push((elapsed / 1000).toFixed(1) + 's:no-video');\n            }");
 if(/\n[ \t]*\n/.test(s.trimEnd()))throw Error("uBO framing");
 new Function(s.slice(s.indexOf("\n")+1));
 new Function(s.split("\n").slice(1).filter(l=>!l.startsWith("#")&&!l.startsWith("// ")).join("\n").replace(/\/\*.+?\*\//gs,"").trim());
 return s;
}
function generateV6(check=false){const input=generateV5(true);const bytes=Buffer.from(input);const sha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(sha!=='fe3d27103e121e231fba5bdd51c45a52dd750858')throw Error('Unexpected alpha.5 base');const out=buildV6(input);const file=path.join(__dirname,'..','dist','abu-adaptive-v6.js');if(check){if(fs.readFileSync(file,'utf8')!==out)throw Error('Stale alpha.6 dist');}else fs.writeFileSync(file,out);console.log(crypto.createHash('sha256').update(out).digest('hex')+'  abu-adaptive-v6.js');return out;}
if(require.main===module)generateV6(process.argv.includes('--check'));module.exports={buildV6,generateV6};
