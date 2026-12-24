// Relay protocol and input parity without sockets, timers or a public room.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
require('../voyage/link.js');
require('../voyage/online.js');
const {InputStream,Room,encode,decode}=RelayNet;
// Switching routes can deliver overlapping packets and delayed HTTP replies.
// Each input must be delivered exactly once, in order, across both routes.
const outbox=new RoomLink.Mailbox(),inbox=new RoomLink.Mailbox();
const delivered=[];
const receive=p=>inbox.receive(p,message=>delivered.push(message));
const frame=n=>['f',n,16];
outbox.enqueue(frame(0));
const delayed=outbox.snapshot();
outbox.enqueue(frame(1));
assert(receive(outbox.snapshot()));
assert(receive(delayed));
assert(outbox.receive(inbox.snapshot(),assert.fail));
assert.equal(outbox.packets.length,0);
outbox.enqueue(frame(2));
const resend=outbox.snapshot();
outbox.enqueue(frame(3));
assert(receive(resend));
assert(receive(outbox.snapshot(3)));
assert(receive(outbox.snapshot()));
assert.deepEqual(delivered,[0,1,2,3].map(frame));
assert(!receive({base:5,ack:0,packets:[frame(5)]}));
assert(!receive({base:4,ack:100,packets:[]}));
for(let h=-110;h<=50;h++){
 const a={left:true,guard:true,drop:true,switchWeapon:true,aimAngle:h*Math.PI/360};
 const f=decode(encode(a));
 assert(f.left&&f.guard&&f.down&&f.drop&&f.switchWeapon&&!f.right);
 assert.equal(f.aimAngle,a.aimAngle);
}
assert.equal(decode(0).aimAngle,undefined);
const s=new InputStream(0,91);
assert.equal(s.take(),null);
assert.equal(s.remote(0,-1),false);
assert.equal(s.remote(1,1),false);
for(let i=0;i<18;i++)assert(s.local(()=>({})));
assert.equal(s.local(()=>assert.fail('consumed input during a stall')),null);
assert(s.remote(0,2));assert(!s.remote(0,2));assert(s.take()[1].right);
assert(s.verify(0,'abc',true)&&!s.verify(0,'wrong',false));
const prev=Math.random;
assert.throws(()=>s.run(()=>{throw Error('interrupt')}));
assert.equal(Math.random,prev);

// Only different peer revisions should produce the refresh-both-players prompt.
let failure;
const mismatch=new Room({line:[0,1,2],count:20,error:why=>{failure=why}});
mismatch.state='connecting';
assert(mismatch.accept(['hello','endless-relay-5',[0,1,19]]));
assert(mismatch.closed);
assert.equal(failure,'version');
RoomLink.prototype.consume.call({room:{fail:why=>{failure=why}},box:new RoomLink.Mailbox()},
 {base:4,ack:0,packets:[]});
assert.equal(failure,'sync');
async function checkRejection(){
 const link={pending:0,seq:0,room:{fail:why=>{failure=why}},box:new RoomLink.Mailbox(),
  lanes:{request:async()=>({error:'packet'})}};
 await RoomLink.prototype.exchange.call(link);
 assert.equal(failure,'packet');
}
checkRejection().catch(e=>{console.error(e);process.exitCode=1});

const pair=[0,1].map(side=>new Room({pin:side?'0041':undefined,line:side?[9,8,3]:[2,0,16],
 count:19,stages:7,changed(){},start(room){assert.equal(room.stage,4)},error:assert.fail}));
const [host,guest]=pair;
for(const room of pair){
 room.state='connecting';
 const other=pair[1-room.side];
 assert(!room.accept(['hello',null,other.teams[other.side]]));
 assert.equal(room.state,'connecting');
 other.send=packet=>assert(room.accept(structuredClone(packet)));
 other.greet();
 clearInterval(room.watch);
 assert.equal(room.state,'select');
}
for(const room of pair){
 const other=pair[1-room.side];
 room.send=packet=>assert(other.accept(structuredClone(packet)));
 assert(!room.accept(['line',[0,0,2],2,true]));
 assert(!room.accept(['line',[9,2,19],2,true]));
 assert(!room.accept(['line',[9,2,1],-1,true]));
 assert(!room.accept(['start',100]));
}
host.update([0,9,3],4);
guest.update([9,8,3],2,true);
assert(!host.accept(['line',[7,6,5],4,false]));
host.update([0,9,3],4,true);
assert.deepEqual(host.teams,guest.teams);
assert.equal(host.stream.seed,guest.stream.seed);
assert.equal(host.state,'playing');
assert.equal(guest.state,'playing');

const duels=pair.map(r=>r.stream.run(()=>new Duel('pan','yang',0,4)));
for(const d of duels){
 d.prepareVersus();
 d.enablePlatforms();
 d.fighters[1].energy=100;
}
const log=[[],[]];
for(let t=0;t<1230;t++){
 for(const r of pair){
  const isHost=r===host;
  const pads=r.step(()=>isHost?{right:t<48,light:t%15<2,guard:t%11===0}:
   {left:t<40,ultimate:t===0,light:t>120&&t%17<3,heavy:t>120&&t%95<22});
  if(!pads)continue;
  const d=duels[r.side];
  r.stream.run(()=>d.step(...pads));
  const stats=d.fighters.map(f=>[f.hp,f.x,f.y,f.rapier,f.action?.time]);
  log[r.side].push(stats);r.check(()=>stats);
  Math.random(); // rendering can consume any number of random values
 }
}
assert.equal(log[0].length,1229);
assert.deepEqual(log[0],log[1].slice(0,-1));
assert(log[1].some(t=>t[1][3]>0));
assert.equal(host.stream.checks.size,0);
assert.equal(guest.stream.checks.size,0);
console.log('PIN room lineup, control codec, backpressure, seeded relay and 1,229 shared frames passed.');
