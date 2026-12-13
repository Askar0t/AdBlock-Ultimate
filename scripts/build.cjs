'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const cfg = JSON.parse(fs.readFileSync(path.join(root,'sources.json'),'utf8'));
function build(engine, source, license, version) {
  const header="twitch-videoad.js text/javascript\n";
  if (!source.startsWith(header)) throw Error("Unexpected upstream header");
  let js=source.slice(header.length).trimEnd();
  const replaceOnce=(from,to)=>{if(js.split(from).length!==2)throw Error("Expected one anchor: "+from);js=js.replace(from,to);};
  const data=JSON.stringify({version,engine:engine.id,upstream:engine.repo,commit:engine.commit});
  const guard=`    // ABU: opt-out and duplicate protection, before any player hooks.\n    if (window.adBlockUltimate || typeof window.twitchAdSolutionsVersion !== 'undefined') { console.warn('[ABU] Another Twitch script is already active.'); return; }\n    try { if (localStorage.getItem('abu_disabled') === 'true') { console.info('[ABU] Disabled'); return; } } catch { console.warn('[ABU] Storage unavailable; continuing with defaults.'); }\n`;
  replaceOnce("    'use strict';\n","    'use strict';\n"+guard);
  replaceOnce("    window.twitchAdSolutionsVersion = ourTwitchAdSolutionsVersion;","    window.twitchAdSolutionsVersion = ourTwitchAdSolutionsVersion;\n    window.adBlockUltimate = Object.freeze("+data+");\n    console.info('[ABU] Engine selected: "+engine.id+" "+version+"');");
  if(engine.id==="continuidad") replaceOnce("    checkForUpdate();","    // ABU: external update check intentionally not invoked.");
  const notice=license.trim().split(/\r?\n/).map(line=>"// "+line).join("\n");
  const result="adblock-ultimate.js text/javascript\n// AdBlock-Ultimate "+version+" | "+engine.id+" | "+engine.repo+" @ "+engine.commit+"\n"+notice+"\n"+js+"\n";
  if(/\n[ \t]*\n/.test(result.trimEnd()))throw Error("Unexpected blank line within uBO resource");
  return result;
}
function gitBlobHash(s) {const b=Buffer.from(s,'utf8');return crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');}
function generate(check=false) {
 const output=[];
 for(const e of cfg.engines){
  const vendor=path.join(root,'vendor',e.id);
  const source=fs.readFileSync(path.join(vendor,'vaft-ublock-origin.js'),'utf8');
  const license=fs.readFileSync(path.join(vendor,'LICENSE'),'utf8');
  if(gitBlobHash(source)!==e.blob)throw Error('Upstream blob mismatch: '+e.id);
  const text=build(e,source,license,cfg.version);
  new vm.Script(text.slice(text.indexOf('\n')+1),{filename:e.file});
  const p=path.join(root,'dist',e.file);
  if(check){if(fs.readFileSync(p,'utf8')!==text)throw Error('Stale build: '+e.file);}else{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,text);}
  output.push(crypto.createHash('sha256').update(text).digest('hex')+'  '+e.file);
  console.log('[OK] '+e.id+' — integrity and JS syntax');
 }
 const sums=output.join('\n')+'\n', p=path.join(root,'dist','SHA256SUMS.txt');
 if(check){if(fs.readFileSync(p,'utf8')!==sums)throw Error('Stale checksums');}else fs.writeFileSync(p,sums);
}
if(require.main===module)generate(process.argv.includes('--check'));
module.exports={build,generate,gitBlobHash};
