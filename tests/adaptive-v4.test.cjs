'use strict';
const {generateV4}=require('../scripts/build-adaptive-v4.cjs');
function testV4(s) {
 let count=0;
 function eq(a,b,label){if(JSON.stringify(a)!==JSON.stringify(b))throw Error(label+": "+JSON.stringify(a)+" != "+JSON.stringify(b));count++;}
 const start=s.indexOf("    function abuIsSourceTier("),end=s.indexOf("    function createStreamInfo(",start);
 const {rank,remember}=new Function(s.slice(start,end)+"\nreturn {rank:abuPrioritizeSource,remember:abuRememberSource};")();
 const base=["site-PS4","site","autoplay","popout","mobile_web","embed","site-android","picture-by-picture"];
 const ranked=["site-PS4","site-android","autoplay","site","mobile_web","popout","embed","picture-by-picture"];
 const info={AbuSourceWinner:{type:"site-android",at:1000,signedOut:true},AbuMidrollCount:2};
 let types=[...base];eq(rank(types,info,2000,true,true),true,"rank");eq(types,ranked,"only source slots move");
 for(const [label,obj,now,login,eligible] of [["expired",info,601001,true,true],["clock rollback",info,999,true,true],["login mismatch",info,2000,false,true],["not eligible",info,2000,true,false],["periodic default",{...info,AbuMidrollCount:3},2000,true,true],["low quality",{...info,AbuSourceWinner:{type:"autoplay",at:1000,signedOut:true}},2000,true,true],["no winner",{...info,AbuSourceWinner:null},2000,true,true]]){
 types=[...base];eq(rank(types,obj,now,login,eligible),false,label);eq(types,base,label+" unchanged");
 }
 types=["site","popout","autoplay"];eq(rank(types,info,2000,true,true),false,"unavailable candidate");
 const m={midroll:true,switches:1,cleanCommits:1};
 const good={AbuBreakMetrics:m,LastCommittedBackupPlayerType:"site-android",NumStrippedAdSegments:0,ActiveBackupWasClean:true,ActiveBackupSignedOut:true,LoggedBackupAdsByType:new Set()};
 remember(good,2000,true);eq(good.AbuSourceWinner,{type:"site-android",at:2000,signedOut:true},"stable winner");
 for(const [label,delta,live] of [["stripped",{NumStrippedAdSegments:1},true],["many switches",{AbuBreakMetrics:{...m,switches:2}},true],["contaminated",{LoggedBackupAdsByType:new Set(["site-android"])},true],["low quality",{LastCommittedBackupPlayerType:"picture-by-picture"},true],["no live",{},false],["unclean",{ActiveBackupWasClean:false},true]]){
 const obj={...good,...delta};remember(obj,3000,live);eq(obj.AbuSourceWinner,null,label);}
 const pre={...good,AbuBreakMetrics:{...m,midroll:false}};remember(pre,3000,true);eq(pre.AbuSourceWinner,good.AbuSourceWinner,"preroll preserves memory");
 const hstart=s.indexOf("    const abuHistory = []"),hend=s.indexOf("    function countCsaiRequest(",hstart);
 const window={};const csai={midroll:{inBreak:1,noBreak:2}};
 const record=new Function("window","csaiRequestCounts","getPlayerVideoElement",s.slice(hstart,hend)+"\nreturn abuRecordBreak;")(window,csai,()=>({videoWidth:1920,videoHeight:1080}));
 const sample={channel:"nemurf",startedAt:123,midroll:true,durationMs:30000,stripped:0,tokenAttempts:2,switches:1,cleanCommits:1,firstCleanMs:800,preferred:true,finalType:"site",finalClean:true,token:"secret",url:"https://example.invalid"};
 eq(record(sample),true,"record");eq(record(sample),false,"duplicate");eq(record({...sample,channel:"bad/channel"}),false,"invalid channel");
 let snap=window.abuStats.snapshot();eq(snap.completedBreaks,1,"count");eq(snap.tokenAttempts,2,"attempts");eq(snap.currentResolution,{width:1920,height:1080},"dimensions");eq(snap.csaiRequestsSincePageLoad,{during:1,outside:2},"CSAI counts");eq("token" in snap.breaks[0]||"url" in snap.breaks[0],false,"sensitive fields ignored");
 snap.breaks[0].tokenAttempts=999;eq(window.abuStats.snapshot().tokenAttempts,2,"copy isolation");
 for(let i=0;i<45;i++)record({...sample,startedAt:1000+i});eq(window.abuStats.snapshot().completedBreaks,40,"bounded");eq(window.abuStats.snapshot().breaks[0].startedAt,1005,"eviction");
 window.abuStats.clearHistory();eq(window.abuStats.snapshot().completedBreaks,0,"clear");
 return count;
}
console.log('[OK] '+testV4(generateV4(true))+' alpha.4 assertions');
