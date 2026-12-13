'use strict';
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');const assert=require('node:assert/strict');
const {generate}=require('../scripts/build.cjs');
const root=path.resolve(__dirname,'..');const cfg=require('../sources.json');
generate(true);
for(const e of cfg.engines){
 const text=fs.readFileSync(path.join(root,'dist',e.file),'utf8');
 assert.ok(text.startsWith('adblock-ultimate.js text/javascript\n'));
 const code=new vm.Script(text.slice(text.indexOf('\n')+1));
 const scenario=(hostname,disabled,prior)=>{
  const window={frameElement:null};if(prior)window.twitchAdSolutionsVersion=1;
  let reads=0; const ctx={window,document:{location:{hostname,pathname:'/test'}},localStorage:{getItem(){reads++;return disabled?'true':null;}},console:{info(){},warn(){},log(){}}};
  code.runInNewContext(ctx,{timeout:1000});assert.equal(window.adBlockUltimate,undefined);return reads;
 };
 assert.equal(scenario('example.org',false,false),0);
 assert.equal(scenario('www.twitch.tv',true,false),1);
 assert.equal(scenario('www.twitch.tv',false,true),0);
 if(e.id==='continuidad')assert.ok(!/^\s*checkForUpdate\(\);/m.test(text));
 console.log('[OK] '+e.id+' — non-Twitch, disabled, duplicate, resource framing');
}
