'use strict';
const {generateRC2}=require('../scripts/build-adaptive-rc2.cjs');
function testRC2(s){
 let count=0;const eq=(a,b,l)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(l+": "+JSON.stringify(a)+" != "+JSON.stringify(b));count++};
 const a=s.indexOf("    function abuDiagSanitize("),b=s.indexOf("    function abuIsSourceTier(",a);
 const shared=new Function(s.slice(a,b)+"\nreturn {sanitize:abuDiagSanitize,shape:abuDiagPlaylistShape};")();
 const safe=shared.sanitize("token-result",{channel:"Nemurf",candidate:"site",status:200,signedOut:true,elapsedMs:123,url:"https://private",token:"secret",headers:{Authorization:"secret"},body:"secret",cookie:"secret",foo:"secret"});
 eq(safe,{elapsedMs:123,status:200,signedOut:true,channel:"nemurf",candidate:"site"},"whitelist");
 eq(shared.sanitize("bad",{status:200}),null,"unknown event");
 eq(shared.sanitize("candidate",{channel:"https://private",candidate:"secret",status:-1,clean:"yes"}),{},"invalid fields");
 const shape=shared.shape('#EXTM3U\n#EXT-X-CUE-OUT:30\n#EXTINF:2,live\nhttps://secret\n#EXTINF:2,private-id\n#EXT-X-NEW-AD:private-token',true,true);
 eq(shape,{rawAds:true,effectiveAds:true,markerMask:2,segments:2,liveSegments:1,nonLiveSegments:1,unknownTags:1},"playlist shape");eq(JSON.stringify(shape).includes("private"),false,"no raw values");
 const x=s.indexOf("    const abuDiagState ="),y=s.indexOf("    function countCsaiRequest(",x);let now=100000,seq=0,downloads=0;const timers=new Map(),signals=[];
 const doc={location:{pathname:"/nemurf"},pictureInPictureElement:null,createElement:()=>({click(){downloads++},remove(){}}),body:{appendChild(){}}};
 const win={addEventListener(){}};
 const code=s.slice(a,b)+s.slice(x,y)+"\nreturn {api:window.abuDiagnostics,event:abuDiagEvent,trigger:abuDiagTrigger,sample:abuDiagSample,deadline:abuDiagWorkerDeadline};";
 const fakeDate=class extends Date{static now(){return now;}};
 const env=new Function("window","document","Date","URL","Blob","setInterval","clearInterval","setTimeout","abuRouteChannel","abuIsVodRoute","abuSession","postTwitchWorkerMessage","abuSnapshot","abuDiagnosticVideo","isDocumentHidden","playerBufferState","console",code)(win,doc,fakeDate,{createObjectURL:()=>"blob:test",revokeObjectURL(){}},class{},fn=>{timers.set(++seq,fn);return seq},id=>timers.delete(id),()=>{},()=> "nemurf",()=>false,{epoch:1},(k,v)=>signals.push([k,v]),()=>({completedBreaks:0}),()=>({videoWidth:1920,videoHeight:1080,readyState:4,paused:false,seeking:false,muted:false,buffered:{length:0},seekable:{length:0}}),()=>false,{inAdBreak:false},{info(){}});
 const api=env.api;
 eq(api.status().active,false,"off default");eq(api.report(),null,"no report");eq(api.arm(5,{autoDownload:false}).armed,true,"arm");eq(api.status().active,false,"armed idle");env.trigger();eq(api.status().active,true,"trigger starts");eq(api.status().remainingSeconds,300,"5min");eq(timers.size,1,"one timer");api.start(15);eq(timers.size,1,"no duplicate timer");eq(api.mark("secret"),false,"unknown mark");eq(api.mark("smooth"),true,"allowed mark");env.event("token-result",{token:"secret",status:200});eq(JSON.stringify(api.report()).includes('"token":"secret"'),false,"secret not stored");now+=300000;env.sample();eq(api.status().active,false,"deadline stop");eq(timers.size,0,"timer removed");eq(api.report().trigger,"deadline","reason");eq(downloads,0,"no auto download setting");eq(api.export(),true,"manual download");eq(downloads,1,"download clicked");eq(env.deadline(),0,"worker off");eq(signals.at(-1),["UpdateAbuDiagnosticUntil",0],"worker disable");
 api.start(0,{autoDownload:false});eq(api.status().plannedMinutes,1,"min clamp");for(let i=0;i<5100;i++)env.event("candidate",{candidate:"site"});eq(api.status().events,5000,"cap");eq(api.status().droppedEvents>0,true,"drop count");eq(api.clear(),false,"no active clear");api.stop();eq(api.report().events.length,5000,"bounded export");eq(api.clear(),true,"clear");eq(api.report(),null,"report cleared");
 api.start(100);eq(api.status().plannedMinutes,30,"max clamp");api.stop();eq(downloads,2,"auto download");
 for(const anchor of ["${abuDiagSanitize.toString()}","${abuDiagPlaylistShape.toString()}","${abuDiagWorkerEvent.toString()}","abuDiagWorkerEvent('token-result'","abuDiagWorkerEvent('candidate'","abuDiagWorkerEvent('playlist'","abuDiagEvent('break-summary'","abuDiagEvent('csai'"])eq(s.includes(anchor),true,anchor);
 return count;
}
console.log('[OK] '+testRC2(generateRC2(true))+' rc.2 assertions');
