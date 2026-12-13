'use strict';
const {generateV5}=require('../scripts/build-adaptive-v5.cjs');
function testV5(s){
 let count=0;
 const eq=(a,b,label)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(label+": "+JSON.stringify(a)+" != "+JSON.stringify(b));count++};
 const start=s.indexOf("    function abuObserveBackup("),end=s.indexOf("    function abuRememberSource(",start);
 const {observe,soft}=new Function(s.slice(start,end)+"\nreturn {observe:abuObserveBackup,soft:abuMayRecoverSoft};")();
 const base=()=>({startedAt:1000,firstCleanMs:null,switches:0,cleanCommits:0,dirtyCommits:0,cleanToDirty:0,lastClean:null,lowTierSeen:false,dirtySeen:false});
 let m=base();
 observe(m,"site",true,true,1500);eq(m.firstCleanMs,500,"first clean");eq(m.switches,1,"switch");eq(m.cleanCommits,1,"clean commit");
 observe(m,"site",false,false,2000);eq(m.dirtySeen,true,"dirty later");eq(m.cleanToDirty,1,"same-type contamination");eq(m.switches,1,"not a switch");
 observe(m,"site",true,false,2500);eq(m.firstCleanMs,500,"first clean stable");eq(m.cleanCommits,1,"no extra commit");
 observe(m,"picture-by-picture-android",true,true,3000);eq(m.lowTierSeen,true,"low tier");eq(m.switches,2,"second switch");
 m=base();observe(m,"site",false,true,1100);eq(m.dirtyCommits,1,"dirty commit");observe(m,"site",true,false,1300);eq(m.firstCleanMs,300,"first clean without switch");
 for(const [label,flag,modified,codec,live,type,metrics,expected] of [["healthy",true,false,"avc",true,"site",base(),true],["PS4",true,false,"avc",true,"site-PS4",base(),true],["low previously",true,false,"avc",true,"site",{...base(),lowTierSeen:true},false],["dirty previously",true,false,"avc",true,"site",{...base(),dirtySeen:true},false],["final low",true,false,"avc",true,"autoplay",base(),false],["missing metrics",true,false,"avc",true,"site",null,false],["hevc",true,false,"hevc",true,"site",base(),false],["modified",true,true,"avc",true,"site",base(),false],["not live",true,false,"avc",false,"site",base(),false],["disabled",false,false,"avc",true,"site",base(),false]])eq(soft(flag,modified,codec,live,type,metrics),expected,label);
 const hstart=s.indexOf("    const abuRecovery ="),hend=s.indexOf("    function countCsaiRequest(",hstart);
 const window={};const api=new Function("window","csaiRequestCounts","getPlayerVideoElement",s.slice(hstart,hend)+"\nreturn {record:abuRecordBreak,csai:abuObserveCsai,play:abuAddPlayback,recovery:abuRecovery};")(window,{},()=>({videoWidth:1920,videoHeight:1080}));
 const rec={channel:"test",startedAt:123,dirtySeen:true,lowTierSeen:true,dirtyCommits:2,cleanToDirty:1};
 eq(api.record(rec),true,"summary");eq(window.abuStats.snapshot().breaks[0].dirtyCommits,2,"dirty commits in summary");eq(window.abuStats.snapshot().breaks[0].lowTierSeen,true,"low tier in summary");
 api.csai("fetch",true);api.csai("xhr",false);api.csai("unknown",false);eq(window.abuStats.snapshot().csaiByTransport,{fetch:{during:1,outside:0},xhr:{during:0,outside:1},other:{during:0,outside:1}},"transport counts");
 api.recovery.requests++;api.recovery.softAttempts++;const snap=window.abuStats.snapshot();eq(snap.recoverySincePageLoad.softAttempts,1,"soft attempts");snap.recoverySincePageLoad.softAttempts=99;eq(window.abuStats.snapshot().recoverySincePageLoad.softAttempts,1,"snapshot copy");
 for(let i=0;i<25;i++)api.play({startedAt:i,minVisibleHeight:1080});eq(window.abuStats.snapshot().playbackSamples.length,20,"bounded playback");eq(window.abuStats.snapshot().playbackSamples[0].startedAt,5,"eviction");window.abuStats.clearHistory();eq(window.abuStats.snapshot().playbackSamples.length,0,"clear");eq(window.abuStats.snapshot().completedBreaks,0,"clear breaks");
 return count;
}
console.log('[OK] '+testV5(generateV5(true))+' alpha.5 assertions');
