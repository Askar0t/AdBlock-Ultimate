'use strict';
const {generateBeta2}=require('../scripts/build-adaptive-beta2.cjs');
function testBeta2(s){
 let count=0;
 const eq=(a,b,label)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(label+": "+JSON.stringify(a)+" != "+JSON.stringify(b));count++};
 const start=s.indexOf("    const abuSession ="),end=s.indexOf("    const abuHistory = [];",start);
 const doc={location:{hostname:"www.twitch.tv",pathname:"/nemurf"}},state={inAdBreak:true,allBackupsAdLaden:true,position:12,numSame:3},notice={active:true,deadline:42,route:"/nemurf"};
 const api=new Function("document","playerBufferState","abuNotice","clearInterval","abuHideNotice","abuParseJson","let switchDiagTimer=null;let isActivelyStrippingAds=true;let playerForMonitoringBuffering=null;let currentWorker=null;function getPlayerAndState(){return {player:{core:{worker:currentWorker}}}};\n"+s.slice(start,end)+"\nreturn {sync:abuSyncRoute,context:abuReloadContext,current:abuContextCurrent,duplicate:abuDuplicateReload,active:abuActiveWorker,session:abuSession,lifecycle:abuLifecycle,setWorker(w){currentWorker=w},setCached(w){playerForMonitoringBuffering={player:{core:{worker:w}}}},cached:()=>playerForMonitoringBuffering};")(doc,state,notice,()=>{},()=>{},JSON.parse);
 const w={},w2={};
 api.sync();const ctx=api.context();eq(api.current(ctx),true,"same generation");const next=api.context();eq(api.current(ctx),false,"superseded");eq(api.current(next),true,"new generation");
 doc.location.pathname="/mimoontv";eq(api.current(next),false,"route changed before tick");api.setCached(w);api.sync();eq(api.cached(),null,"stale cached player cleared");eq(api.session.epoch,2,"route epoch");
 api.setCached(w);api.setWorker(w2);eq(api.active(w,true),w2,"fresh worker");eq(api.active(w,false),w,"cached fast path");
 const data={channel:"mimoontv",breakStartedAt:100,kind:"early"};
 eq(api.duplicate(w,data,1000),false,"first reload");eq(api.duplicate(w,data,1200),true,"duplicate");eq(api.duplicate(w,data,1400),false,"later retry");eq(api.duplicate(w,{...data,kind:"codec-swap"},1401),false,"distinct recovery");eq(api.duplicate(w2,data,1401),false,"different worker");eq(api.duplicate(w2,{...data,breakStartedAt:101},1402),false,"different break");eq(api.duplicate(w2,{kind:"early"},1403),false,"unknown identity not deduped");eq(api.lifecycle.duplicateReloads,1,"counter");
 eq(s.includes("FailedBackupPlayerTypes.get(abuFailureKey)"),true,"auth-specific cooldown");eq(s.includes("FailedBackupPlayerTypes.set(realPlayerType"),false,"no unscoped failure writes");
 eq(s.includes("contaminatedCandidates: sum('contaminatedCandidates')"),true,"contamination metric");eq(s.includes("cooldownSkips: sum('cooldownSkips')"),true,"cooldown metric");
 eq(s.includes("finally { clearTimeout(timeoutId); }"),true,"timeout cleanup");eq(s.includes("clearTimeout(timeoutId);\n            const responseBody"),false,"body timeout retained");
 eq(s.includes("pictureFrozenVisibleSampleMs: abuFramePairs > 0 ? pictureFrozenMs : null"),true,"frame evidence");eq(s.includes("visibleUnpausedStallSampleMs: abuVisiblePairs > 0 ? abuVisibleStallMs : null"),true,"stall evidence");
 eq(s.split("abuContextCurrent(abuReloadCtx)").length-1,4,"four delayed guards");eq(s.includes("!userIntendedMute && !playerBufferState.userMuteIntent"),true,"respect latest mute");
 eq(s.includes("streamInfo.ReloadTimestamps = (streamInfo.ReloadTimestamps || []).filter"),true,"prune no-strip history");
 // Early guards and banner lifecycle remain tested in historical suites; syntax of the actual generated script is checked by the builder.
 return count;
}
console.log('[OK] '+testBeta2(generateBeta2(true))+' beta.2 assertions');
