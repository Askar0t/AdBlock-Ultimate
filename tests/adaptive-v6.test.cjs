'use strict';
const {generateV6}=require('../scripts/build-adaptive-v6.cjs');
function testV6(s,URLImpl){
 let count=0;
 const eq=(a,b,label)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(label+": "+JSON.stringify(a)+" != "+JSON.stringify(b));count++};
 const start=s.indexOf("    const abuVod ="),end=s.indexOf("    let isActivelyStrippingAds = false;",start);
 let mode=null,throws=false;
 const document={location:{hostname:"www.twitch.tv",pathname:"/videos/123",href:"https://www.twitch.tv/videos/123"}};
 const localStorage={getItem(){if(throws)throw Error("storage");return mode}};
 const {parse,route,target,csai,block,header,json,stats}=new Function("URL","document","localStorage",s.slice(start,end)+"\nreturn {parse:abuRequestUrl,route:abuIsVodRoute,target:abuIsVodAdTarget,csai:abuCsaiType,block:abuShouldBlockVodRequest,header:abuHeader,json:abuParseJson,stats:abuVod};")(URLImpl,document,localStorage);
 for(const [path,host,want] of [["/videos/123","www.twitch.tv",true],["/videos/123/","twitch.tv",true],["/nemurf/v/123","www.twitch.tv",true],["/nemurf","www.twitch.tv",false],["/videos/123/edit","www.twitch.tv",false],["/nemurf/clip/abc","www.twitch.tv",false],["/videos/abc","www.twitch.tv",false],["/videos/123","player.twitch.tv",false]])eq(route({pathname:path,hostname:host}),want,path+" "+host);
 for(const [url,want] of [["https://edge.ads.twitch.tv/a?bp=midroll",true],["https://aax.amazon-adsystem.com/a",true],["https://amazon-adsystem.com/a",true],["https://evil.example/edge.ads.twitch.tv",false],["https://edge.ads.twitch.tv.evil.example/",false],["https://evilamazon-adsystem.com/a",false],["https://usher.ttvnw.net/a",false],["data:text/plain,edge.ads.twitch.tv",false],["/api?url=edge.ads.twitch.tv",false],["https://edge.ads.twitch.tv@evil.example/",false]])eq(target(parse(url)),want,url);
 eq(csai(parse("https://edge.ads.twitch.tv/a?bp=midroll")),"midroll","exact parameter");eq(csai(parse("https://edge.ads.twitch.tv/a?other=bp=midroll")),"unknown","not substring");eq(csai(parse("https://evil.example/edge.ads.twitch.tv?bp=midroll")),null,"not host");
 eq(target(parse({url:"https://edge.ads.twitch.tv/a"})),true,"request-like");eq(target(parse({href:"https://edge.ads.twitch.tv/a"})),true,"URL-like");eq(parse(null),null,"null");
 const ad=parse("https://edge.ads.twitch.tv/a");eq(block(ad,"fetch"),true,"VOD fetch");eq(block(ad,"xhr"),true,"VOD XHR");mode="false";eq(block(ad,"fetch"),false,"opt-out");mode=null;throws=true;eq(block(ad,"fetch"),false,"storage unavailable");throws=false;document.location.pathname="/nemurf";eq(block(ad,"fetch"),false,"live untouched");document.location.pathname="/videos/123";eq(block(parse("https://usher.ttvnw.net/a"),"fetch"),false,"media untouched");eq(stats,{observed:4,fetchBlocked:1,xhrRedirected:1,allowedBySetting:1},"counters");
 eq(header(undefined,"Authorization"),undefined,"missing headers");eq(header({"authorization":"a"},"Authorization"),"a","case insensitive");eq(header([["AUTHORIZATION","b"]],"Authorization"),"b","tuple headers");eq(header({get:()=> "c"},"Authorization"),"c","Headers-like");eq(header({get(){throw Error("bad")}},"Authorization"),undefined,"throwing headers");eq(json("PlaybackAccessToken"),null,"malformed JSON");eq(json('{"variables":{"playerType":"site"}}'),{variables:{playerType:"site"}},"valid JSON");
 const wstart=s.indexOf("    function abuIsSourceTier("),wend=s.indexOf("    function createStreamInfo(",wstart);
 const remember=new Function(s.slice(wstart,wend)+"\nreturn abuRememberSource;")();
 const good={AbuBreakMetrics:{midroll:true,switches:1,cleanCommits:1,dirtySeen:false,lowTierSeen:false},LastCommittedBackupPlayerType:"site",NumStrippedAdSegments:0,ActiveBackupWasClean:true,ActiveBackupSignedOut:true,LoggedBackupAdsByType:new Set()};
 remember(good,100,true);eq(good.AbuSourceWinner,{type:"site",at:100,signedOut:true},"stable memory");
 for(const flag of ["dirtySeen","lowTierSeen"]){const info={...good,AbuBreakMetrics:{...good.AbuBreakMetrics,[flag]:true}};remember(info,100,true);eq(info.AbuSourceWinner,null,flag+" not remembered");}
 return count;
}
console.log('[OK] '+testV6(generateV6(true),URL)+' alpha.6 assertions');
