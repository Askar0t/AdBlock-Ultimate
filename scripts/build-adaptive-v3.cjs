'use strict';
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');const {generate}=require('./build-adaptive.cjs');
function buildV3(old) {
 const v2=old.replace(/^adblock-ultimate\.js text\/javascript\n/,"abu-adaptive-v2.js text/javascript\n");
 if(v2===old)throw Error("Header missing");
 let v3=v2;
 function once(a,b){if(v3.split(a).length!==2)throw Error("Anchor: "+a.slice(0,80));v3=v3.replace(a,b);}
 once("abu-adaptive-v2.js text/javascript","abu-adaptive-v3.js text/javascript");
 if((v3.match(/1\.0\.0-alpha\.2/g)||[]).length!==3)throw Error("Identity count");
 v3=v3.replaceAll("1.0.0-alpha.2","1.0.0-alpha.3");
 const start=v3.indexOf("    function updateAdblockBanner(data) {");
 const end=v3.indexOf("    // Traverse React's fiber tree",start);
 if(start<0||end<0)throw Error("Banner anchors");
 const replacement=`    // ABU: transient notice, independent of playback and ad filtering.
    const abuNotice = { active: false, deadline: 0, route: '', timer: null, element: null };
    function abuHideNotice() {
        if (abuNotice.timer !== null) { clearTimeout(abuNotice.timer); abuNotice.timer = null; }
        if (abuNotice.element) { abuNotice.element.style.display = 'none'; }
    }
    function updateAdblockBanner(data) {
        // Keep the stripping state and Twitch-overlay handling even when our own notice is hidden.
        isActivelyStrippingAds = !!data.isStrippingAdSegments;
        const route = document.location.pathname;
        if (route !== abuNotice.route) {
            abuHideNotice();
            abuNotice.active = false;
            abuNotice.deadline = 0;
            abuNotice.route = route;
        }
        const active = !!data.hasAds && playerBufferState.isLive;
        if (!active) {
            abuNotice.active = false;
            abuNotice.deadline = 0;
            abuHideNotice();
        } else if (!abuNotice.active) {
            abuNotice.active = true;
            abuNotice.deadline = Date.now() + 3000;
        }
        let mode = 'auto';
        try { mode = localStorage.getItem('abu_banner') || 'auto'; } catch {}
        const remaining = abuNotice.deadline - Date.now();
        const show = active && mode !== 'false' && (mode === 'always' || remaining > 0);
        if (!cachedPlayerRootDiv || !cachedPlayerRootDiv.isConnected) {
            cachedPlayerRootDiv = document.querySelector('.video-player');
        }
        const root = cachedPlayerRootDiv;
        if (root) {
            let el = root.querySelector('.tas-adblock-overlay');
            if (!el && show) {
                el = document.createElement('div');
                el.className = 'tas-adblock-overlay';
                el.innerHTML = '<div class="player-adblock-notice" style="color:white;background:rgba(20,18,28,.86);position:absolute;top:8px;left:8px;padding:4px 8px;border-radius:5px;border-left:3px solid #9146ff;pointer-events:none;font-size:12px;"><p style="margin:0"></p></div>';
                el.style.display = 'none';
                el.P = el.querySelector('p');
                root.appendChild(el);
            }
            if (abuNotice.element !== el) {
                abuHideNotice();
                abuNotice.element = el;
            }
            if (el) {
                if (el.P) el.P.textContent = adblockBannerText(data);
                el.style.display = show ? 'block' : 'none';
                if (show && mode !== 'always' && abuNotice.timer === null) {
                    abuNotice.timer = setTimeout(() => {
                        abuNotice.timer = null;
                        if (abuNotice.element) abuNotice.element.style.display = 'none';
                    }, Math.max(0, remaining));
                } else if ((!show || mode === 'always') && abuNotice.timer !== null) {
                    clearTimeout(abuNotice.timer);
                    abuNotice.timer = null;
                }
            }
            if (data.hasAds) hideTwitchAdOverlays();
        } else { abuHideNotice(); }
    }
`;
 v3=v3.slice(0,start)+replacement+v3.slice(end);
 for(const s of [v2,v3]){
 if(/\n[ \t]*\n/.test(s.trimEnd()))throw Error("uBO blank line");
 new Function(s.slice(s.indexOf("\n")+1));
 new Function(s.split("\n").slice(1).filter(l=>!l.startsWith("#")&&!l.startsWith("// ")).join("\n").replace(/\/\*.+?\*\//gs,"").trim());
 }
 return {v2,v3};
}
function generateV3(check=false){const out=buildV3(generate(true));const names={v2:'abu-adaptive-v2.js',v3:'abu-adaptive-v3.js'};for(const [key,name] of Object.entries(names)){const file=path.join(__dirname,'..','dist',name);if(check){if(fs.readFileSync(file,'utf8')!==out[key])throw Error('Stale '+name);}else fs.writeFileSync(file,out[key]);console.log(crypto.createHash('sha256').update(out[key]).digest('hex')+'  '+name);}return out;}
if(require.main===module)generateV3(process.argv.includes('--check'));module.exports={buildV3,generateV3};
