'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.localStorage={getItem:()=>JSON.stringify(['relay-sg.onrender.com','relay-eu.onrender.com'])};
const sockets=[];
global.WebSocket=class extends EventTarget{
 constructor(url,protocols){super();this.url=url;this.protocols=protocols;this.readyState=0;this.bufferedAmount=0;sockets.push(this)}
 start(){this.readyState=1;this.dispatchEvent(new Event('open'));return this.onopen?.()}
 send(data){this.sent=JSON.parse(data)}
 message(value){this.onmessage({data:JSON.stringify(value)})}
 close(){if(this.readyState===3)return;this.readyState=3;this.dispatchEvent(new Event('close'));this.onclose?.()}
};
require('../voyage/lanes.js');
const {address}=GameLanes;
assert.equal(address('https://PLAY-SG.onrender.com/'),'play-sg.onrender.com');
for(const v of [null,12,'http://x.onrender.com','https://node.onrender.com:8080','node.onrender.com/path','user@node.onrender.com','node.onrender.com.invalid','127.0.0.1'])assert.equal(address(v),'');
async function check(duel){
 const session={side:0,pin:'0000',key:'local-only'},token='a'.repeat(32);
 const received=[],fallback=[];
 global.fetch=async(url,options)=>{
  assert.equal(new URL(url).pathname,'/ticket');
  assert.equal(JSON.parse(options.body).key,session.key);
  return {ok:true,json:async()=>({token})};
 };
 const lane=new GameLanes(session,duel,(...v)=>received.push(v));
 lane.startRegions();lane.startRegions();
 const [edge,sg,fra]=sockets.splice(0);
 assert(edge.url.endsWith(duel?'/stream/room':'/stream/crew'));
 await Promise.all([edge.start(),sg.start(),fra.start()]);
 assert.deepEqual(sg.sent,['join',token]);
 assert.deepEqual(fra.sent,['join',token]);
 assert(!lane.best);
 sg.message(['route',82]);fra.message(['route',93]);
 assert.equal(lane.best.label,'SG');
 fra.message(['route',55]);assert.equal(lane.best.label,'SG');
 fra.message(['route',20]);assert.equal(lane.best.label,'FRA');
 sg.message(['route',82,100,[],32]);fra.message(['route',20,28,[],15]);
 lane.choose('SG');
 assert.deepEqual(fra.sent,['prefer',1,'SG']);
 assert.equal(lane.best.label,'SG');assert(lane.pinned);
 sg.message(['offline']);assert.equal(lane.best.label,'FRA');assert(!lane.pinned);
 sg.message(['route',82,100,[],32]);assert(lane.pinned);
 lane.choose('auto');assert.equal(lane.best.label,'FRA');assert(!lane.pinned);
 assert.deepEqual(sg.sent,['prefer',2,'auto']);
 lane.send(6,{action:2});assert.deepEqual(fra.sent,['input',6,{action:2}]);
 fra.message(['input',0,5,{}]);fra.message(['input',duel?2:3,5,{}]);
 fra.message(['input',1,8,{action:1}]);assert.deepEqual(received,[[1,8,{action:1}]]);
 fra.message(['offline']);assert.equal(lane.best.label,'SG');
 lane.best.stamp-=6000;assert(!lane.best);
 const retry=body=>{fallback.push(body.seq);return {retry:body.seq}};
 const a=lane.request({seq:9},retry),b=lane.request({seq:10},retry);
 edge.message([10,{received:10}]);edge.message([10,{received:10}]);
 assert.deepEqual(await b,{received:10});assert(lane.streaming);
 edge.close();assert.deepEqual(await a,{retry:9});assert(!lane.streaming);
 assert.deepEqual(fallback,[9]);assert.equal(lane.inflight.size,0);
 lane.close();assert.equal(sg.readyState,3);assert.equal(fra.readyState,3);
}
async function cloud(){
 const {cloudAddress}=GameLanes;
 assert.equal(cloudAddress('HTTPS://Node.team.Workers.dev/'),'node.team.workers.dev');
 for(const v of [null,'foo.workers.dev','https://u:p@foo.bar.workers.dev','demo.a.workers.dev/apac/play','ws://demo.a.workers.dev','a.b.workers.dev.untrusted','a.b.workers.dev?x=1'])assert.equal(cloudAddress(v),'');
 for(const stored of [null,'[]']){
  global.localStorage.getItem=()=>stored;
  const automatic=new GameLanes({side:0,key:'local-only'},true,()=>{});
  automatic.startRegions();
  await new Promise(resolve=>setImmediate(resolve));
  const [edge,...regional]=sockets.splice(0);
  assert.deepEqual(regional.map(s=>s.url),stored===null?
   ['apac','weur'].map(r=>'wss://endless-fighting.viktorxu1551.workers.dev/'+r+'/play'):[]);
  automatic.close();assert.equal(edge.readyState,3);
 }
 global.localStorage.getItem=()=>JSON.stringify({cloud:'endless.team.workers.dev'});
 const lane=new GameLanes({side:1,pin:'0000',key:'local-only'},false,()=>{});
 lane.startRegions();assert(!lane.best);
 await new Promise(resolve=>setImmediate(resolve));
 const [edge,ap,eu]=sockets.splice(0);
 assert.equal(ap.url,'wss://endless.team.workers.dev/apac/play');
 assert.equal(eu.url,'wss://endless.team.workers.dev/weur/play');
 assert.deepEqual(ap.protocols,['endless','ticket.'+'a'.repeat(32)]);
 await Promise.all([edge.start(),ap.start(),eu.start()]);
 assert.equal(ap.sent,undefined);
 ap.message(['probe',1750000000123]);assert.deepEqual(ap.sent,['echo',1750000000123]);
 ap.message(['route',85]);eu.message(['route',57]);assert.equal(lane.best.label,'EU');
 eu.close();assert.equal(lane.best.label,'AP');
 // Only a trusted base URL may be used for the team's candidate regions.
 ap.message(['route',85,150,['apac-ne','eeur','wss://bad.example']]);
 ap.message(['route',85,150,['apac-ne','eeur','apac-ne']]);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(sockets.length,2);
 const [nea,ee]=sockets.splice(0);
 assert.equal(nea.url,'wss://endless.team.workers.dev/apac-ne/play');
 assert.equal(ee.url,'wss://endless.team.workers.dev/eeur/play');
 await Promise.all([nea.start(),ee.start()]);
 nea.message(['route',80,155,[]]);ee.message(['route',84,86,[]]);
 lane.choose('AP');assert.equal(lane.preference,'auto','guest cannot choose');
 ee.message(['prefer',3,'NEA']);assert.equal(lane.best.label,'NEA');
 ap.message(['prefer',2,'EU']);assert.equal(lane.preference,'NEA');
 ap.message(['prefer',4,'wss://unknown.example']);assert.equal(lane.preference,'NEA');
 ap.message(['prefer',5,'OC']);
 await new Promise(resolve=>setImmediate(resolve));
 const ocean=sockets.shift();
 assert.equal(ocean.url,'wss://endless.team.workers.dev/oc/play');
 await ocean.start();ocean.message(['route',300,420,[],115]);
 assert.equal(lane.best.label,'OC');assert.equal(lane.best.rtt,115);
 ee.message(['prefer',6,'auto']);
 assert.equal(lane.best.label,'EE','more balanced route even if its mean is slightly higher');
 ee.bufferedAmount=35000;
 assert.notEqual(lane.best.label,'EE');
 ee.bufferedAmount=0;assert.equal(lane.best.label,'EE');
 for(const ms of [325,250,279])ee.message(['route',ms,ms,[]]);
 assert.notEqual(lane.best.label,'EE','leave a deteriorating route');
 nea.close();assert.equal(lane.best.label,'AP');
 ap.message(['offline']);assert.equal(lane.best.label,'EE');
 lane.close();
 const waiting=new GameLanes({side:1,key:'local-only'},false,()=>{});
 waiting.startRegions();waiting.close();
 await new Promise(resolve=>setImmediate(resolve));assert.equal(sockets.length,1);
}
(async()=>{await check(true);await check(false);await cloud();console.log('VS and co-op route selection, scoped tickets, ACKs and fallback passed')})().catch(e=>{console.error(e);process.exitCode=1});
