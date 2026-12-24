// The seat barrier runs on the same acknowledged stream as scene inputs.
'use strict';
const assert=require('node:assert/strict');
global.window=global;global.I18n={pick:s=>s};
require('../mugen/net.js');require('../mugen/party.js');
const closed=[];
global.EndlessWire={post:async data=>closed.push(data)};
function build(n,side){
 const cab={
  root:{querySelector:()=>null},
  sheet(mode,title,body){this.mode=mode;this.body=body},
  resume(){this.mode='car'}
 };
 const net=Object.assign(Object.create(MugenNetwork.prototype),{
  cab,side,live:true,wire:new MugenNetwork.Stream(),session:{pin:'1234',side},latest:[0,0,0],lastRx:[],
  send(cmd){this.wire.q.push(cmd)},fail(k){throw Error(k)}
 });
 net.party=new MugenParty(net,{names:['A','B','C'].slice(0,n),side});
 return net;
}
for(const roles of [['gunner','driver'],['bike','driver'],['driver','bike','gunner'],['gunner','driver','bike']]){
 const n=roles.length,peers=roles.map((_,side)=>build(n,side));
 for(const net of peers){
  net.party.seats();assert.equal(net.cab.mode,'seats');
  assert.equal(net.cab.body.match(/data-m="seat-/g).length,3);
  assert(!net.party.accept(0,['seat',0,'auto']));
  assert(!net.party.accept(0,['seat',1,'driver']));
 }
 peers[1].party.chooseSeat(roles[1]);assert.equal(peers[1].wire.q.length,0);
 for(let i=0;i<n;i++){
  const net=peers[i],p=net.party;
  if(i){p.chooseSeat(roles[0]);assert.equal(net.wire.q.length,0)}
  assert(peers.every(peer=>peer.cab.mode==='seats'&&!peer.party.rideRoles));
  p.chooseSeat(roles[i]);p.chooseSeat(roles[i]);
  assert.equal(net.wire.q.length,1);
  const packet={protocol:2,...net.wire.snapshot()};
  for(const peer of peers){
   if(peer!==net){
    peer.receive(i,1,packet);peer.receive(i,2,packet);
    assert.equal(peer.wire.a[i],1);
   }
   assert(!peer.party.accept(i,['seat',0,roles[i]]));
   peer.party.settle();
  }
 }
 for(const net of peers){
  assert.deepEqual(net.party.rideRoles,roles);assert.equal(net.cab.mode,'car');
  assert.equal(net.party.ride,1);assert(!net.party.accept(0,['seat',0,'bike']));
  net.party.rideRoles=null;net.party.seats();
  assert.equal(net.cab.mode,'seats');assert(!net.party.rideRoles);
  const before=closed.length;
  net.stop();net.stop();
  assert.equal(net.live,false);assert.equal(net.party,null);
  assert.equal(closed.length,before+1);assert.equal(closed.at(-1).op,'close');
 }
}
const mixed=build(2,1);
assert.throws(()=>mixed.receive(0,1,mixed.wire.snapshot()),/sync/);
console.log('PASS voluntary seats, duplicates, stale convoy, acknowledged retries, legacy build rejection and exit');
