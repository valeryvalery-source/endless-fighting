// Simulate two pilots sharing a browser's storage while running separate peers.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.document={};
require('../roster.js');require('../combat.js');require('../i18n.js');
for(const f of ['orders','witness','embers','log','manifest'])require('../voyage/'+f+'.js');
for(const f of ['route','bestiary','squad','predators','supply','locker','styles','run','party'])require('../mugen/'+f+'.js');
const store=new Map();
function profile(id){
 assert(VoyageManifest.useWallet(id));
 return new VoyageManifest({cast:I18n.cast,get:(key,d)=>store.get(key)??d,put:(key,v)=>store.set(key,v)});
}
const solo=profile('');
solo.startFaction(0);solo.earn(14500);
const names=['小明','B-2'],accounts=names.map(profile);
assert(!VoyageManifest.useWallet('<bad>'));
assert.equal(VoyageManifest.creditID,names[1]);
const peers=accounts.map((account,side)=>{
 const g=new MugenRun(['pan','sample','lee'],null,{credits:n=>account.earn(n)});
 g.coop={side,names};g.depot.seed=73;
 return g;
});
const wallets=()=>peers.map(g=>[g.depot.cash,g.depot.coins]);
for(const g of peers){
 const h=g.heroes[1];
 g.device({kind:'coin',x:h.x,y:h.y},{},h);
 g.device({kind:'switch',x:h.x,y:h.y},{use:true},h);
 g.damage(g.heroes[0],g.mobs[0],10000);
}
assert.deepEqual(wallets(),[[366,0],[437,.4]]);
for(const [i,g] of peers.entries()){
 const d=g.depot,l=g.locker;
 assert(!l.upgrade(1-i));assert(!l.chest(1-i));assert(!d.start(1-i,0));
 assert(d.start(i,0));assert(d.finish(3,i?3:0));
 assert(!d.finish(3,3));assert(d.take(d.gift.options[0]));
}
assert.deepEqual(wallets(),[[366,0],[1037,1.6]]);
assert.deepEqual(accounts.map(a=>a.credits),[0,300]);
const [a,b]=peers;
assert(b.locker.upgrade(1));
b.depot.coins=10.4;
b.locker.open();
const offer={id:'core-fire',price:10,currency:'coins'};
b.locker.store.offers.push(offer);
assert(!b.locker.buy(0,offer));assert(b.locker.buy(1,offer));
const parties=peers.map(g=>new MugenParty({cab:{run:g}},g.coop));
const kits=parties.map(p=>p.kit());
// Legacy inventory refunds must never pay for an incoming peer's stack.
kits[1].gear.stacks.tonic=20;
for(const p of parties)p.apply(kits);
assert.deepEqual(wallets(),[[366,0],[997,.4]]);
assert.equal(a.locker.kits[1].rank,1);
for(const g of peers){
 g.open=true;g.depart();g.node={event:'battle',id:'1-0-0'};g.completeNode();
}
assert.deepEqual(wallets(),[[438,0],[1069,.4]]);
assert.deepEqual(names.map(id=>profile(id).credits),[600,900]);
accounts[0].earn(10000);
assert(!accounts[1].buyRandom());
assert(accounts[0].buyRandom());
assert.deepEqual(names.map(id=>profile(id).credits),[600,900]);
assert.equal(profile('').credits,14500);
assert.equal(profile('').collectionSize,2);
assert(profile(names[1]).grantTestCredits());
assert.equal(profile(names[0]).credits,600);
assert.equal(profile(names[1]).credits,100000899);
assert.equal(profile('').credits,14500);
console.log('Personal pickups, kills, arcade, purchases, kit sync, team clears and local credit wallets passed.');
