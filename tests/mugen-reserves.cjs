// Automatic reloads, per-member carrying limits and companion fire discipline.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const mod of ['route','bestiary','predators','squad','supply','locker','styles','ranged','run'])
 require('../mugen/'+mod+'.js');

function arena(id='leo',cpu=false,distance=130){
 const g=new MugenRun([id,'pan','lee']),h=g.player;
 g.mobs=[];g.objects=[];g.room.shift=0;
 h.x=260;h.energy=0;
 if(cpu)g.slot=1;
 const m=g.spawn(0,h.x+distance,h.y);
 m.hp=m.maxHp=10000;m.awake=true;
 const step=(n=1,key={})=>{
   for(let j=0;j<n;j++){g.t++;g.move(h,cpu?g.follow(h,0):key);g.missiles()}
 };
 return {g,h,m,step,d:g.depot};
}
for(const id of ['leo','sample','nikolaos']){
 const {h,step}=arena(id);
 const cap=h.maxAmmo;
 h.armory.mags.side=1;MugenGear.sync(h);
 step(1,{j:true});step(21);
 assert(h.reload>0&&!h.ammo,'recovery precedes automatic reload');
 h.stun=4;step();
 assert.equal(h.reload,0);assert.equal(h.armory.rounds,24);
 step(50);
 assert.equal(h.ammo,cap);
 assert.equal(h.armory.rounds,24-cap);
}
// A queued switch cancels even a dry auto reload. Draw it again to resume.
{
 const {h,step}=arena();
 h.armory.mags.side=0;h.armory.rounds=3;MugenGear.sync(h);
 step(9);assert(h.reload);
 step(1,{weaponSlot:1});step(70);
 assert(h.knife&&!h.reload);assert.equal(h.armory.rounds,3);
 step(1,{weaponSlot:0});step(55);
 assert.equal(h.armory.rounds,0);assert.equal(h.ammo,3);
 step(65,{j:true});assert(!h.reload&&!h.ammo);
}
{
 const {h,d,step}=arena();
 assert(d.draw(0,'knife'));
 step(1,{l:true});step(145);
 assert(h.knife);assert.equal(h.armory.mags.side,8);
 assert.equal(h.armory.rounds,16,'eight shots, one reload, while holstered');
 assert(d.give(0,'rail')&&d.draw(0,'rail')&&d.give(0,'coil'));
 h.armory.mags.rail=4;MugenGear.sync(h);
 step(1,{j:true});step(84);
 assert.equal(h.armory.coils,0);assert.equal(h.ammo,100);
 assert.equal(h.armory.rounds,16);
}
{
 const g=new MugenRun(['sample','pan','jessie']),l=g.locker,d=g.depot;
 g.stop='sam';g.checkpoint();l.open('sam');
 const offer=id=>{assert(l.chooseAmmo(id));return l.store.offers.find(o=>o.id===id)};
 const [gun,blade,bow]=g.heroes;
 assert.equal(MugenGear.limits(gun).rounds,72);
 assert.equal(MugenGear.limits(blade).rounds,36);
 assert.equal(MugenGear.limits(bow).arrows,27);
 const initial=d.cash;
 assert(!l.buy(2,offer('ammo'))&&!l.buy(0,offer('arrow'))&&!l.buy(1,offer('coil')));
 assert.equal(d.cash,initial);
 assert(d.give(0,'ammo',45)); // 24 + 45, room for three
 const fullPrice=offer('ammo').price;
 assert.equal(l.info(0,'ammo').count,3);
 assert.equal(l.priceFor(0,offer('ammo')),40);
 assert.equal(l.priceFor(1,offer('ammo')),fullPrice);
 d.cash=39;assert(!l.buy(0,offer('ammo')));
 d.cash=40;assert(l.buy(0,offer('ammo')));
 assert.equal(offer('ammo').price,fullPrice);
 assert.equal(d.cash,0);assert.equal(gun.armory.rounds,72);
 d.cash=600;
 assert(!l.buy(0,offer('ammo'))&&!d.supplies(0,'ammo')&&!d.give(0,'ammo'));
 assert.equal(d.cash,600);
 for(let n=1;n<=3;n++){
   d.install(0,'expand');
   assert.equal(MugenGear.limits(gun).rounds,72+n*8);
   assert.equal(gun.armory.rounds,72+n*8);
 }
 assert(l.buy(2,offer('arrow'))&&l.buy(2,offer('arrow'))&&!l.buy(2,offer('arrow')));
 assert.equal(bow.armory.arrows,27);
 assert(d.give(1,'rail')&&d.give(1,'coil',3)&&!l.buy(1,offer('coil')));
 // Old saves could contain up to 999 rounds. Clamp after restoring upgrades.
 gun.armory.rounds=blade.armory.rounds=blade.armory.coils=bow.armory.arrows=999;
 const [a,b,c]=new MugenRun(g.ids,structuredClone(g.snapshot())).heroes;
 assert.equal(a.armory.rounds,96);assert.equal(b.armory.rounds,36);
 assert.equal(b.armory.coils,3);assert.equal(c.armory.arrows,27);
}
// Helpers reserve the last magazine for dangerous foes and avoid spending
// rounds into empty lanes even when an enemy dies in the middle of a salvo.
{
 const {m,h,step,d}=arena('sample',true,50);
 assert(d.give(0,'court'));assert(d.move(0,'court',1));assert(d.move(0,'ruler',2));
 step(65);
 assert(h.rulerMode);assert(m.hp<m.maxHp);
 assert.equal(h.armory.mags.side,8);
}
{
 const {m,h,step}=arena('leo',true);
 step(110);assert(m.hp<m.maxHp);
 assert(h.armory.mags.side>=4);assert.equal(h.armory.rounds,24);
 h.armory.rounds=0;step(35);
 assert(h.knife);
}
{
 const {m,h,step}=arena('leo',true);
 m.elite=true;step();assert.equal(h.action.key,'L');
 for(let i=0;i<40&&h.ammo===8;i++)step();
 assert.equal(h.ammo,7);
 m.hp=0;step(65);
 assert.equal(h.ammo,7);
}
{
 const {m,h,step}=arena('jessie',true,240);
 h.armory.arrows=2;
 step(95);assert.equal(h.armory.arrows,2);assert(m.hp<m.maxHp);
 m.elite=true;step(130);
 assert(h.armory.arrows<2);
}
console.log('MUGEN reserves, partial bundles, automatic reload, interruptions and companion fire discipline passed.');
