'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.localStorage={getItem:()=>JSON.stringify(['relay-sg.onrender.com','relay-eu.onrender.com'])};
const sockets=[];
global.WebSocket=class extends EventTarget{
 constructor(url){super();this.url=url;this.readyState=0;this.bufferedAmount=0;sockets.push(this)}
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
(async()=>{await check(true);await check(false);console.log('VS and co-op route selection, scoped tickets, ACKs and fallback passed')})().catch(e=>{console.error(e);process.exitCode=1});
