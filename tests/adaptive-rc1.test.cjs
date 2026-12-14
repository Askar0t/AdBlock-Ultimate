'use strict';
const {generateRC1}=require('../scripts/build-adaptive-rc1.cjs');
function testRC1(s){
 let count=0;const eq=(a,b,label)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(label+": "+JSON.stringify(a)+" != "+JSON.stringify(b));count++};
 const ds=s.indexOf("    let driftCatchUpInterval = null;"),de=s.indexOf("    const playerBufferState = {",ds);const doc={location:{pathname:"/nemurf"}},session={epoch:1},timers=new Map();let seq=0,current=null;
 const schedule=fn=>{const id=++seq;timers.set(id,fn);return id},clear=id=>timers.delete(id);
 const api=new Function("document","abuSession","DriftCorrectionRate","setInterval","clearInterval","setTimeout","clearTimeout","abuDiagnosticVideo",s.slice(ds,de)+"\nreturn {start:startDriftCorrection,stop:abuStopDrift,owner:()=>abuDriftOwner};")(doc,session,1.1,schedule,clear,schedule,clear,()=>current);
 const video=()=>({playbackRate:1,paused:false,currentTime:10,buffered:{length:1,end:()=>20}});
 const v=video();current=v;api.start(v);eq(v.playbackRate,1.1,"start");eq(timers.size,2,"two timers");api.stop();eq(v.playbackRate,1,"restore original");eq(timers.size,0,"timers cleaned");
 v.playbackRate=1.5;api.start(v);eq(v.playbackRate,1.5,"user speed preserved");eq(timers.size,0,"no timers for custom speed");
 v.playbackRate=1;api.start(v);v.playbackRate=1.25;[...timers.values()][0]();eq(v.playbackRate,1.25,"user change preserved");eq(timers.size,0,"changed speed ends drift");
 v.playbackRate=1;api.start(v);const v2=video();current=v2;[...timers.values()][0]();eq(v.playbackRate,1,"old video restored");eq(v2.playbackRate,1,"new video untouched");eq(timers.size,0,"old timers cleaned");
 current=v;api.start(v);doc.location.pathname="/mimoontv";[...timers.values()][0]();eq(v.playbackRate,1,"route invalidates drift");eq(timers.size,0,"route cleanup");api.start(v);session.epoch++;[...timers.values()][0]();eq(timers.size,0,"epoch cleanup");
 api.start(v);v.paused=true;[...timers.values()][0]();eq(v.playbackRate,1,"paused restoration");eq(timers.size,0,"pause cleanup");api.start(v);eq(timers.size,0,"paused not started");v.paused=false;v.currentTime=19.5;api.start(v);[...timers.values()][0]();eq(v.playbackRate,1,"caught up");eq(timers.size,0,"caught-up cleanup");
 const c1=s.indexOf("    let abuRestoreCleanup = null;"),c2=s.indexOf("    function abuReloadContext()",c1);let calls=0;const clean=new Function(s.slice(c1,c2)+"\nreturn {set(fn){abuRestoreCleanup=fn},cancel:abuCancelRestore};")();clean.set(()=>calls++);clean.cancel();clean.cancel();eq(calls,1,"cleanup once");
 for(const anchor of ["abuPreferencesUnchanged && currentQualityLS","abuPreferencesUnchanged && currentVolumeLS","abuPreferencesUnchanged && currentMutedLS","abuPreferencesUnchanged && currentLowLatencyLS !== null","reloadSetSrcFailures++","reloadSetSrcCalls++","discontinuities: abuDiscontinuities","frames < lastFrames","video.seeking","t - lastTime > 2","function abuSnapshot() {\n        abuSyncRoute();","function countCsaiRequest(csaiType, transport) {\n        abuSyncRoute();","if (e.data.hasAds) abuStopDrift();"])eq(s.includes(anchor),true,anchor);
 eq(s.split("abuHeader(init.headers, 'Client-Version')").length-1,1,"version header read once");eq(s.split("abuHeader(init.headers, 'Authorization')").length-1,1,"auth header read once");return count;
}
console.log('[OK] '+testRC1(generateRC1(true))+' rc.1 assertions');
