'use strict';
const {generate}=require('../scripts/build-adaptive.cjs');const dist=generate(true);const js=dist.slice(dist.indexOf('\n')+1);
const runTests=function(js, URLImpl) {
 const eq=(actual,expected,label)=>{if(actual!==expected)throw Error(label+": "+actual+" != "+expected);};
 let count=0;
 for(const [hostname,disabled,prior,expected] of [["example.org",false,false,0],["www.twitch.tv",true,false,1],["www.twitch.tv",false,true,0]]){const window={frameElement:null};if(prior)window.twitchAdSolutionsVersion=1;let reads=0;new Function("window","document","localStorage","console",js)(window,{location:{hostname,pathname:"/test"}},{getItem(){reads++;return disabled?"true":null;}},{info(){},warn(){},log(){}});eq(reads,expected,"guard");eq(window.adBlockUltimate,undefined,"guard global");count++;}
 const f=js.slice(js.indexOf("    function getBackupSequenceOffset("),js.indexOf("    // Fork (68.20.3, AlignBackupSequence): the return"));
 const align=new Function(f+"\nreturn getBackupSequenceOffset;")();
 const sample=(seq,n,base)=>"#EXTM3U\n#EXT-X-MEDIA-SEQUENCE:"+seq+"\n"+Array.from({length:n},(_,i)=>"#EXT-X-PROGRAM-DATE-TIME:"+new Date(base+i*2000).toISOString()+"\n#EXTINF:2.0,live\nhttps://example.invalid/"+i+".ts\n").join("");
 const epoch=Date.UTC(2026,11,13,18,44,31),a=align(sample(0,3,epoch),sample(33575,14,epoch-24000));
 eq(a.valid,true,"alignment");eq(a.offset,-33587,"offset");eq(align(sample(0,3,epoch).replace(/#EXT-X-PROGRAM-DATE-TIME:[^\n]+\n/g,""),sample(33575,14,epoch)).valid,false,"missing PDT");eq(align("#EXTM3U\n#EXT-X-MEDIA-SEQUENCE:0\n",sample(1,2,epoch)).valid,false,"empty");count+=3;
 const vodText=js.slice(js.indexOf("    function abuShouldBlockVodRequest("),js.indexOf("    let isActivelyStrippingAds"));
 for(const [pathname,url,disabled,expected] of [["/videos/123","https://edge.ads.twitch.tv/foo",false,true],["/foo/v/123","https://a.amazon-adsystem.com/x",false,true],["/foo","https://edge.ads.twitch.tv/foo",false,false],["/videos/123","https://edge.ads.twitch.tv.example.org/foo",false,false],["/videos/123","https://gql.twitch.tv/gql",false,false],["/videos/123","https://edge.ads.twitch.tv/foo",true,false]]) {
 const fn=new Function("document","localStorage","URL",vodText+"\nreturn abuShouldBlockVodRequest;")({location:{pathname,href:"https://www.twitch.tv"+pathname}},{getItem(){return disabled?"false":null;}},URLImpl);eq(fn(url),expected,"VOD");count++;
 }
 eq(/^\s*checkForUpdate\(\);/m.test(js),false,"update call");return count;
};
console.log('[OK] '+runTests(js,URL)+' fixtures; native URL parser');

const expr=js.match(/const abuSoft = ([^\n;]+);/)[1];const soft=new Function('SoftReloadNoStrip','abuModifiedMaster','abuEndCodec','hasLiveSegments','streamInfo','return '+expr);
for(const [flag,modified,codec,live,type,expected] of [[true,false,"avc",true,"site-PS4",true],[true,false,"avc",true,"autoplay",false],[true,false,"hevc",true,"site",false],[true,false,"av1",true,"site",false],[true,true,"avc",true,"site",false],[true,false,"unknown",true,"site",false],[true,false,"avc",false,"site",false],[false,false,"avc",true,"site",false]]){if(soft(flag,modified,codec,live,{LastCommittedBackupPlayerType:type})!==expected)throw Error('recovery policy');}
console.log('[OK] 8 recovery policy cases');
