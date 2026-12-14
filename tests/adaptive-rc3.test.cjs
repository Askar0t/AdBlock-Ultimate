'use strict';
const {generateRC3}=require('../scripts/build-adaptive-rc3.cjs');
function testRC3(s){
 let n=0;const eq=(a,b,label)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(label+": "+JSON.stringify(a)+" != "+JSON.stringify(b));n++};
 const start=s.indexOf("                    self.addEventListener('message', function(e) {\n                        if (e.data?.key !== 'UpdateAbuDiagnosticUntil')");
 const end=s.indexOf("                    self.addEventListener('message', function(e) {\n                        if (e.data.key == 'UpdateClientVersion')",start);
 if(start<0||end<0)throw Error("control listener missing");
 const listeners=[];const clock={now:()=>1000};
 const get=new Function("self","Date","let abuDiagWorkerUntil=0;\n"+s.slice(start,end)+"\nreturn ()=>abuDiagWorkerUntil;")({addEventListener(type,fn,capture){listeners.push({type,fn,capture})}},clock);
 eq(listeners.length,1,"one control listener");eq(listeners[0].capture,true,"capture registration");
 let nativeCalls=0;
 const dispatch=data=>{let stopped=false;const e={data,stopImmediatePropagation(){stopped=true}};for(const l of listeners){if(!stopped)l.fn(e)}if(!stopped)nativeCalls++;return stopped};
 eq(dispatch({key:"UpdateAbuDiagnosticUntil",value:5000}),true,"internal control consumed");eq(get(),5000,"deadline set");eq(nativeCalls,0,"native not called");
 eq(dispatch({type:"play",arg:"native"}),false,"native message preserved");eq(nativeCalls,1,"native sees normal");eq(dispatch(null),false,"null passes");eq(get(),5000,"deadline unchanged");
 eq(dispatch({key:"UpdateAbuDiagnosticUntil",value:0}),true,"stop consumed");eq(get(),0,"stop deadline");eq(dispatch({key:"UpdateAbuDiagnosticUntil",value:9999999}),true,"long consumed");eq(get(),1801000,"deadline clamp");dispatch({key:"UpdateAbuDiagnosticUntil",value:"secret"});eq(get(),0,"invalid deadline");dispatch({key:"UpdateAbuDiagnosticUntil",value:999});eq(get(),0,"expired deadline");
 const a=s.indexOf("    const abuDiagWorkers = new WeakSet();"),b=s.indexOf("    function abuDiagSample()",a);
 const messages=[];const good={postMessage:x=>messages.push(["good",x])},bad={postMessage:x=>messages.push(["bad",x])},old={postMessage:x=>messages.push(["old",x])};let active=good,deadline=1234;
 const api=new Function("twitchWorkers","abuActiveWorker","abuDiagWorkerDeadline",s.slice(a,b)+"\nreturn {add:w=>abuDiagWorkers.add(w),delete:w=>abuDiagWorkers.delete(w),signal:abuDiagSignalWorkers};")([good,bad],()=>active,()=>deadline);
 api.add(good);api.signal();eq(messages,[["good",{key:"UpdateAbuDiagnosticUntil",value:1234}]],"only known diagnostic worker");
 api.signal();eq(messages.length,2,"dedupe active and list");active=old;api.add(old);deadline=0;api.signal();eq(messages.slice(-2),[["good",{key:"UpdateAbuDiagnosticUntil",value:0}],["old",{key:"UpdateAbuDiagnosticUntil",value:0}]],"stop only known workers");
 api.delete(good);api.signal();eq(messages.at(-1)[0],"old","terminated excluded");
 eq(s.includes("try { this.postMessage({key:'UpdateAbuDiagnosticUntil'"),false,"no constructor message");eq(s.includes("if (!alreadyHooked) abuDiagWorkers.add(this);"),true,"reuse excluded");eq(s.includes("let abuDiagWorkerUntil = ${abuDiagWorkerDeadline()};"),true,"initial state embedded");
 eq(s.includes("abuLifecycle.workerErrors++"),true,"startup error counted");eq(s.includes("abuDiagWorkers.delete(this);"),true,"termination cleanup");
 return n;
}
console.log('[OK] '+testRC3(generateRC3(true))+' rc.3 assertions');
