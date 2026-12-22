// Exercise the squad wallet, shared stock, inventory and combat hooks.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
const storage={};
global.localStorage={getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v};
require('../roster.js');
require('../combat.js');
for(const id of ['route','bestiary','predators','squad','supply','locker','run'])require('../mugen/'+id+'.js');
const team=['pan','jessie','sample'];
const game=()=>new MugenRun(team);
const reload=g=>new MugenRun(team,structuredClone(g.entry));
function shop(g){
 g.stop='sam';g.depot.cash=2600;g.depot.seed=947;g.checkpoint();
 const l=g.locker;
 l.open('sam');
 return id=>{
   if(MugenLocker.ammunition.includes(id))assert(l.chooseAmmo(id));
   for(let n=0;n<400;n++){
     const offer=l.store.offers.find(o=>o.id===id);
     if(offer)return offer;
     l.open('sam',true);
   }
   assert.fail('Missing '+id);
 };
}
{
 const g=game(),l=g.locker,d=g.depot,q=shop(g);
 const start=d.cash;
 assert.equal(g.player.load.attack,.5);
 assert.equal(l.upgrade(0),true);assert.equal(g.player.load.attack,.7);
 assert.equal(g.heroes[1].load.attack,.5);assert.equal(d.cash,start-40);
 assert(l.buy(0,q('rail')));
 assert(d.pack(0).reserve.includes('rail'));
 const old=q('rail'),balance=d.cash;
 assert(old.sold&&!l.buy(1,old)&&d.cash===balance);
 assert(d.move(0,'rail',1));
 assert(d.draw(0,'rail'));
 assert.deepEqual(d.pack(0).slots,['knife','rail','empty']);
 assert(l.buy(1,q('arrow')));assert(l.buy(0,q('coil')));
 assert(l.buy(0,q('ammo')));
 const replay=reload(g);
 assert(replay.locker.store.offers.find(o=>o.id==='rail').sold);
 assert.equal(replay.player.load.attack,.7);
 assert.equal(replay.player.armory.coils,1);
 assert.equal(replay.heroes[1].armory.arrows,18);
 assert.equal(replay.player.armory.rounds,30);
 assert.equal(MugenGear.current(replay.player),'rail');
 assert(!l.buy(2,{...q('rail'),sold:false}));
 assert(!l.upgrade(0)||g.player.load.attack===.9);
 d.cash=0;assert(!l.buy(1,q('antidote'))&&!l.upgrade(1));
}
{
 const g=game(),l=g.locker,p=g.player;
 for(const [id] of MugenLocker.parts)assert(l.grant(0,id+'H'));
 assert.equal(p.load.weight,24);
 assert(p.load.speed<.7&&p.load.defense>.45&&p.load.poise>.7);
 assert.equal(p.worn.feet,'feetH');
 const hp=p.hp;p.inv=0;
 g.hurt(p,15,0);
 assert(hp-p.hp<15&&p.stun<5);
 assert(l.wear(0,'feetH'));
 assert.equal(p.load.weight,22);assert(!p.worn.feet);
 assert(l.grant(0,'servo'));assert(p.load.speed>.75);
 assert(l.grant(0,'aegis'));assert(l.wear(0,'aegis'));
 assert(p.load.speed<.75&&p.load.defense>.5);
 assert(l.grant(0,'fury'));assert(l.use(0,2));
 assert.equal(p.load.attack,.8);
 for(let n=0;n<1200;n++)l.tick(p);
 assert.equal(p.load.attack,.5);
 assert(l.grant(0,'antidote'));
 p.poison=100;p.stun=p.dizzy=12;
 assert(l.use(0,2));
 assert(!p.poison&&!p.stun&&!p.dizzy);
 p.hp-=60;const old=p.hp;
 assert(l.use(0,0));assert.equal(p.hp,old+50);
 assert(!l.use(0,0));
 assert(l.grant(0,'rescue'));assert(!l.use(0,0));p.hp=0;
 assert(l.use(0,0));assert.equal(p.hp,Math.ceil(p.maxHp/2));
}
{
 const g=game(),l=g.locker;
 const slots=l.kits[0].quick;
 assert.deepEqual(slots,['tonic','grenade',null]);
 assert(l.grant(0,'cryo'));assert(l.grant(0,'flare'));
 assert.equal(slots.length,3);assert(!slots.includes('flare'));
 assert(l.assign(0,'flare',0));assert(l.assign(0,'grenade',2));
 assert.deepEqual(slots,['flare','cryo','grenade']);
 assert(!l.assign(0,'grenade',3));
 const m=g.mobs[0];m.awake=true;
 assert(l.use(0,2));assert(!l.use(0,2));
 assert(m.hp<m.maxHp);
 assert(l.grant(0,'clock'));assert(!l.grant(1,'clock'));
 assert(game().locker.collection.includes('clock'));
}
{
 const g=game(),l=g.locker;
 const start=g.depot.cash;
 assert(l.chest(2));assert(g.depot.cash>=start+140);
 g.depot.cash=50000;
 while(l.price(1)!=null)assert(l.upgrade(1));
 assert(!l.upgrade(1));assert.equal(l.kits[1].rank,12);
}
{
 // A heavy piece disables an already latched sprint, and double taps
 // work again as soon as the last heavy piece is removed.
 const g=game(),h=g.player,l=g.locker;
 const tap=()=>{g.move(h,{dir:1,dirPress:true});g.move(h,{});g.move(h,{dir:1,dirPress:true})};
 tap();assert(h.sprinting);
 assert(l.grant(0,'headH'));assert(!h.sprinting&&h.load.heavy);
 tap();assert(!h.sprinting);
 assert(l.grant(0,'feetH'));assert(l.wear(0,'headH'));
 tap();assert(!h.sprinting);
 assert(l.wear(0,'feetH'));assert(!h.load.heavy);
 tap();assert(h.sprinting);
}
{
 const g=game(),q=shop(g),l=g.locker;
 const start=g.depot.cash;
 assert(l.info(0,'tonic').capped);assert.equal(g.depot.cash,start);
 assert(l.buy(0,q('haste')));assert(!l.buy(0,q('haste')));
 assert(l.buy(1,q('haste')));
 assert(l.use(0,2));assert(l.buy(0,q('haste')));
 const save=structuredClone(g.entry);
 save.locker.kits[0].stacks.tonic=5;
 const restored=new MugenRun(team,save);
 assert.equal(restored.locker.kits[0].stacks.tonic,1);
 assert.equal(restored.depot.cash,save.depot.cash+4*MugenLocker.stock.tonic.price);
 assert.equal(reload(restored).depot.cash,restored.depot.cash);
}
for(const id of MugenLocker.items){
 const g=game(),l=g.locker,h=g.player;
 if(!l.kits[0].stacks[id])assert(l.grant(0,id));
 assert(!l.grant(0,id));
 h.hp=id==='rescue'?0:30;h.energy=10;
 g.mobs[0].awake=true;
 const slot=l.kits[0].quick.indexOf(id);
 assert(l.use(0,slot),id);
 assert(!l.kits[0].stacks[id]);
 assert.equal(g.itemEffects[0].id,id);assert(g.itemEffects[0].duration>=150);
 assert(l.grant(0,id));
 g.t=g.itemEffects[0].duration;g.freeze=0;g.step({});
 assert.equal(g.itemEffects.length,0);
}
console.log('Shared store, three holsters, ammo, upgrades, armor, three-item belt, potions and collection passed.');
{
 const g=game(),l=g.locker,h=g.player;
 g.buffFactor=.5;
 for(const id of ['fury','haste','iron']){
   assert(l.grant(0,id));assert(l.use(0,2));
   assert(l.info(0,id).description.includes(id==='fury'?'30':'17.5'));
 }
 assert.equal(h.load.attack,.65);assert.equal(h.load.speed,1.175);
 assert.equal(h.load.defense,.175);assert.equal(h.load.poise,.175);
}
