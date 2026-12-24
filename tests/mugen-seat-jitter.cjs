// Run consecutive seat selections and input epochs entirely in memory.
// Only the panel, clock and packet transport are simulated.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.I18n={pick:s=>s};
global.document={createElement:()=>({remove(){}})};
require('../mugen/net.js');
require('../mugen/party.js');
require('../mugen/vehicle.js');

const rounds=10,frames=100,timeout=15000;
function replay(count,seed){
 const label=count+' pilots, seed '+seed;
 const rand=n=>{seed=seed*48271%2147483647;return seed%n};
 const peers=[],packets=[];
 let t=0,dropped=0,reordered=0,waiting=0;
 for(let side=0;side<count;side++){
  const outcomes=[];
  const cab={
   mode:'seats',root:{querySelector:()=>null,append(){}},
   sheet(mode){this.mode=mode},
   resume(){
    assert.equal(this.mode,'seats');
    const start=t+rand(120),roles=net.party.rideRoles.slice(),history=[];
    let end;
    net.party.rideRoles=null;
    this.mode='car';
    this.panel={
     mode:'ready',netValid:MugenVehicle.prototype.netValid,
     netInput:()=>[rand(201)-100,rand(201)-100,rand(8)],
     netStep(pads){
      history.push(pads);
      if(history.length===frames){
       outcomes.push({roles,history});
       this.mode='result';end=t+rand(120);
      }
     },
     tick(){
      if(this.mode==='ready'&&t>=start)this.mode='play';
      else if(this.mode==='result'&&t>=end){
       cab.panel=null;cab.mode=outcomes.length===rounds?'over':'seats';
      }
     }
    };
   }
  };
  const net=Object.assign(Object.create(MugenNetwork.prototype),{
   cab,side,live:true,wire:new MugenNetwork.Stream(),latest:[0,0,0],lastRx:[],
   fast:!!rand(2),rtt:140,outcomes,
   fail(kind){assert.fail([label,kind,'tick '+t,'side '+side,cab.mode,'round '+outcomes.length].join(', '))}
  });
  net.party=new MugenParty(net,{names:['A','B','C'].slice(0,count),side});
  peers.push(net);
 }
 for(t=1;t<=timeout;t++){
  for(const net of peers){
   const party=net.party;
   // Peers tick independently and spend different times on ready/result.
   if(rand(12)){
    party.tick(t*1000/60,1000/60);
    if(net.cab.mode==='seats'){
     const rows=party.barriers.get('seat'+party.ride);
     if(rows?.indexOf(null)===net.side){
      const free=['driver','gunner','bike'].filter(job=>!rows.includes(job));
      party.chooseSeat(free[rand(free.length)]);
     }
    }
    if(party.stalled>800)waiting++;
   }
   if(rand(party.active?4:7))continue;
   const data={protocol:2,...net.wire.snapshot()};
   for(const dest of peers)if(net!==dest){
    // Drop individual deliveries. Only a later stream snapshot can repair them.
    if(!rand(9)){dropped++;continue}
    packets.push({at:t+rand(10),dest,side:net.side,seq:t,data});
   }
  }
  for(let i=packets.length-1;i>=0;i--){
   const {at,dest,side,seq,data}=packets[i];
   if(at>t)continue;
   if(dest.latest[side]>seq)reordered++;
   dest.receive(side,seq,data);
   packets.splice(i,1);
  }
  if(peers.every(p=>p.cab.mode==='over'))break;
 }
 assert(t<=timeout,label+' timed out');
 assert(dropped&&reordered&&waiting,label+' must exercise loss, reordering and waiting');
 for(const net of peers){
  assert.equal(net.party.ride,rounds,label);
  assert.equal(net.party.epoch,rounds,label);
  assert.equal(net.outcomes.length,rounds,label);
  assert.deepEqual(net.outcomes,peers[0].outcomes,label+' seat assignments and ordered inputs');
 }
}
for(const count of [2,3])for(let seed=1;seed<=5;seed++)replay(count,seed);
console.log('PASS 100 convoy rounds, 2/3 pilots, 10,000 synchronized frames, dropped and reordered snapshots');
