'use strict';
const {generateBeta1}=require('../scripts/build-adaptive-beta1.cjs');
function testBeta1(s){
 let count=0;
 const eq=(a,b,label)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(label+": "+JSON.stringify(a)+" != "+JSON.stringify(b));count++};
 const start=s.indexOf("    const abuSession ="),end=s.indexOf("    const abuHistory = [];",start);
 const doc={location:{hostname:"www.twitch.tv",pathname:"/nemurf"}};
 const state={inAdBreak:true,allBackupsAdLaden:true,position:12,numSame:3};
 const notice={active:true,deadline:42,route:"/nemurf"};let cleared=0,hidden=0;
 const api=new Function("document","playerBufferState","abuNotice","clearInterval","abuHideNotice","abuParseJson", "let switchDiagTimer=4; let isActivelyStrippingAds=true; let playerForMonitoringBuffering=null; let currentWorker=null; function getPlayerAndState(){return {player:{core:{worker:currentWorker}}}};\n"+s.slice(start,end)+"\nreturn {channel:abuRouteChannel,match:abuSignalMatches,rewrite:abuRewriteGql,sync:abuSyncRoute,accept:abuAcceptSignal,session:abuSession,setWorker(w){currentWorker=w},timer:()=>switchDiagTimer,stripping:()=>isActivelyStrippingAds};")(doc,state,notice,()=>cleared++,()=>hidden++,x=>{try{return JSON.parse(x)}catch{return null}});
 const worker={},oldWorker={};
 eq(api.channel(doc.location),"nemurf","route channel");
 eq(api.channel({hostname:"www.twitch.tv",pathname:"/videos/123"}),null,"vod");
 eq(api.channel({hostname:"www.twitch.tv",pathname:"/directory"}),null,"directory");
 eq(api.channel({hostname:"player.twitch.tv",pathname:"/"}),null,"embed");
 eq(api.match(doc.location,"NEMURF",worker,worker),true,"case insensitive");
 eq(api.match(doc.location,"other",worker,worker),false,"other channel");
 eq(api.match(doc.location,"nemurf",oldWorker,worker),false,"old worker");
 eq(api.match(doc.location,"nemurf",worker,null),true,"startup fallback");
 api.setWorker(worker);eq(api.accept(worker,{channel:"nemurf"}),true,"active");eq(api.accept(oldWorker,{channel:"nemurf"}),false,"stale worker");eq(api.session.staleSignals,1,"stale count");
 doc.location.pathname="/mimoontv";api.sync();eq(api.session.epoch,2,"epoch");eq(cleared,1,"cancel timer");eq(hidden,1,"hide notice");eq(api.timer(),null,"timer cleared");eq(state.inAdBreak,false,"ad state reset");eq(state.allBackupsAdLaden,false,"fallback state reset");eq(api.stripping(),false,"stripping reset");eq(notice.active,false,"notice reset");eq(api.session.cancelledDiagnostics,1,"cancel count");api.sync();eq(cleared,1,"idempotent");
 const op=(type,extra={})=>({operationName:"PlaybackAccessToken",variables:{playerType:type,isLive:true,...extra}});
 const init=Object.freeze({method:"POST",body:JSON.stringify(op("site")),headers:{x:"y"}});
 const rewritten=api.rewrite(init,"popout");eq(JSON.parse(rewritten.body).variables.playerType,"popout","rewrite");eq(JSON.parse(init.body).variables.playerType,"site","original not mutated");eq(rewritten.headers,init.headers,"headers preserved");
 for(const [label,body] of [["invalid","PlaybackAccessToken broken"],["vod",JSON.stringify(op("site",{isVod:true,isLive:false}))],["mini",JSON.stringify(op("picture-by-picture"))],["unrelated",JSON.stringify({operationName:"Other",variables:{playerType:"site",text:"PlaybackAccessToken"}})],["already forced",JSON.stringify(op("popout"))]]){const arg={body};eq(api.rewrite(arg,"popout")===arg,true,label);}
 const mixed=[op("site"),{operationName:"Other",variables:{playerType:"site"}},op("picture-by-picture"),op("site",{isVod:true,isLive:false})];
 const batch=JSON.parse(api.rewrite({body:JSON.stringify(mixed)},"popout").body);
 eq(batch.map(o=>o.variables.playerType),["popout","site","picture-by-picture","site"],"mixed batch");
 const cs=s.indexOf("    function getWasmWorkerJs("),ce=s.indexOf("    // Hook fetch() in the worker scope",cs);let reads=0;
 class MockXHR{open(_,url){this.url=url}overrideMimeType(){}send(){reads++;this.responseText=this.url==="big"?"x".repeat(8*1024*1024+1):"worker "+this.url}}
 const cache=new Function("XMLHttpRequest",s.slice(cs,ce)+"\nreturn getWasmWorkerJs;")(MockXHR);
 for(let i=0;i<4;i++)cache("w"+i);cache("w0");eq(reads,4,"cache hit");cache("w4");eq(Object.keys(cache.cache),["w2","w3","w0","w4"],"LRU cap");cache("w1");eq(reads,6,"evicted source refetched");cache("big");eq(Object.keys(cache.cache).length,4,"large source not retained");eq(Object.hasOwn(cache.cache,"big"),false,"large excluded");
 eq(s.includes("init.body = '';"),false,"no empty GQL body");
 eq(s.includes("channel: streamInfo.ChannelName, breakStartedAt: streamInfo.AdBreakStartedAt"),true,"worker channel signals");
 eq(s.includes("pictureFrozenVisibleSampleMs: abuVisibleSamples > 1 ? pictureFrozenMs : null"),true,"unknown hidden picture freeze");
 eq(s.includes("wall-clock since first all-stripped observation (not measured playback freeze)"),true,"diagnostic label");
 return count;
}
console.log('[OK] '+testBeta1(generateBeta1(true))+' beta.1 assertions');
