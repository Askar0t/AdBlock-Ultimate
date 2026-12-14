'use strict';
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');const {generateRC2}=require('./build-adaptive-rc2.cjs');
function buildRC3(input){
 let s=input;function once(a,b){if(s.split(a).length!==2)throw Error("Anchor: "+a.slice(0,120));s=s.replace(a,()=>b);}
 once("abu-adaptive-rc2.js text/javascript","abu-adaptive-rc3.js text/javascript");
 const count=(s.match(/1\.0\.0-rc\.2/g)||[]).length;if(count<4)throw Error("identity");s=s.replaceAll("1.0.0-rc.2","1.0.0-rc.3");
 once("                try { this.postMessage({key:'UpdateAbuDiagnosticUntil',value:abuDiagWorkerDeadline()}); } catch {}","                if (!alreadyHooked) abuDiagWorkers.add(this);");
 once("                    self.addEventListener('message', function(e) {\n                        if (e.data.key === 'UpdateAbuDiagnosticUntil') {\n                            abuDiagWorkerUntil = Number.isFinite(e.data.value) ? Math.min(e.data.value, Date.now()+1800000) : 0;\n                        } else if (e.data.key == 'UpdateClientVersion') {","                    self.addEventListener('message', function(e) {\n                        if (e.data?.key !== 'UpdateAbuDiagnosticUntil') return;\n                        e.stopImmediatePropagation();\n                        abuDiagWorkerUntil = Number.isFinite(e.data.value) && e.data.value > Date.now() ? Math.min(e.data.value, Date.now()+1800000) : 0;\n                    }, true);\n                    self.addEventListener('message', function(e) {\n                        if (e.data.key == 'UpdateClientVersion') {");
 once("    function abuDiagSignalWorkers() { try { postTwitchWorkerMessage('UpdateAbuDiagnosticUntil', abuDiagWorkerDeadline()); } catch {} }","    const abuDiagWorkers = new WeakSet();\n    function abuDiagSignalWorkers() {\n        try {\n            const candidates = new Set(twitchWorkers);\n            const active = abuActiveWorker(null);\n            if (active) candidates.add(active);\n            const deadline = abuDiagWorkerDeadline();\n            for (const worker of candidates) {\n                if (!abuDiagWorkers.has(worker)) continue;\n                try { worker.postMessage({key:'UpdateAbuDiagnosticUntil',value:deadline}); } catch {}\n            }\n        } catch {}\n    }");
 once("                    hookedTwitchWorkers.delete(this);","                    hookedTwitchWorkers.delete(this);\n                    abuDiagWorkers.delete(this);");
 // Keep startup error observable even when capture begins later.
 once("duplicateReloads: 0, bridgeFailures: 0, reloadSetSrcCalls:","duplicateReloads: 0, bridgeFailures: 0, workerErrors: 0, reloadSetSrcCalls:");
 once("                    crashed = true;\n                    if (!abuAcceptSignal","                    crashed = true;\n                    abuLifecycle.workerErrors++;\n                    if (!abuAcceptSignal");
 if(/\n[ \t]*\n/.test(s.trimEnd()))throw Error("uBO framing");
 new Function(s.slice(s.indexOf("\n")+1));
 new Function(s.split("\n").slice(1).filter(l=>!l.startsWith("#")&&!l.startsWith("// ")).join("\n").replace(/\/\*.+?\*\//gs,"").trim());
 return s;
}
function generateRC3(check=false){const input=generateRC2(true);const bytes=Buffer.from(input);const sha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(sha!=='4ad6f3bc41dd48935c4548373210b3046340c8df')throw Error('Unexpected RC2 base');const out=buildRC3(input);const file=path.join(__dirname,'..','dist','abu-adaptive-rc3.js');if(check){if(fs.readFileSync(file,'utf8')!==out)throw Error('Stale rc.3 dist');}else fs.writeFileSync(file,out);console.log(crypto.createHash('sha256').update(out).digest('hex')+'  abu-adaptive-rc3.js');return out;}
if(require.main===module)generateRC3(process.argv.includes('--check'));module.exports={buildRC3,generateRC3};
