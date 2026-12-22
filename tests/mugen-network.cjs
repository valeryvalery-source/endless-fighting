// Simulate delayed snapshots, a dropped response and cross-channel retries.
const assert=require('node:assert/strict');
global.window=global;
global.I18n={pick:(a,b)=>b};
require('../mugen/net.js');
require('../mugen/party.js');
const {encode,decode}=MugenParty;
for(let i=0;i<4;i++)for(let j=0;j<4;j++){
 const pad={left:true,dash:true,k:true,jPress:true,pack:true,weaponSlot:i||undefined,item:j||undefined};
 for(const key of ['item','weaponSlot'])if(pad[key]!=null)pad[key]--;
 const copy=decode(encode(pad));
 assert.equal(copy.dir,-1);
 for(const k in pad)assert.equal(copy[k],pad[k]);
}
for(const n of [2,3]){
 const streams=Array.from({length:n},()=>new MugenNetwork.Stream());
 const sets=streams.map(()=>streams.map(()=>[]));
 const delayed=[];
 const deliver=([i,j,d])=>assert(streams[j].receive(i,j,n,d,x=>{sets[j][i].push(x);return true}));
 for(let tick=0;tick<305;tick++){
  if(tick<280)for(const s of streams)s.q.push(['f',0,tick]);
  for(let i=0;i<n;i++){
   const d=streams[i].snapshot();
   for(let j=0;j<n;j++)if(i!==j){
    const p=[i,j,d];
    if(tick%13===0)delayed.push(p);
    else if(tick%7!==0&&(j!==2||tick<16||tick>108))deliver(p);
    if(tick%37===0&&tick>110)delayed.reverse().splice(0).forEach(deliver);
   }
  }
 }
 delayed.forEach(deliver);
 for(let i=0;i<n;i++){
  assert.equal(streams[i].base,280);assert.equal(streams[i].q.length,0);
  for(let j=0;j<n;j++)if(i!==j)assert.deepEqual(sets[i][j].map(x=>x[2]),Array.from({length:280},(_,k)=>k));
 }
}
const party=new MugenParty({cab:{}},{names:['A','B','C'],side:0});
assert(!party.accept(2,['go',1,'1-0-0']));
assert(!party.accept(2,['kit',1,{gear:{},kit:{},style:{traits:['<bad>']}}]));
assert(party.accept(1,['f',1,4]));
party.advance();
assert(party.accept(1,['f',0,8]));assert.deepEqual(party.frames[1],[4]);
assert(!party.accept(1,['f',3,9]));
console.log('MUGEN input codec, 2/3-way replay, independent ACKs, host authority and scene boundaries passed.');
