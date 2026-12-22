// A quote modifies a single item in the shared store, survives a checkpoint,
// and can be used only once even if the buyer or the stock changes.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.localStorage={getItem(){},setItem(){}};
global.I18n={pick:z=>z};
global.sound={unlock(){},play(){}};
require('../roster.js');
require('../combat.js');
for(const id of ['route','bestiary','predators','squad','supply','locker','run','market','pack'])require('../mugen/'+id+'.js');
const team=['pan','jessie','sample'];
function counter(g){
 const market=Object.create(MugenMarket.prototype);
 g.stop='sam';g.checkpoint();g.locker.open(g.stop);
 return Object.assign(market,{g,d:g.depot,l:g.locker,i:0,station:g.stop,group:'weapons',
   groups:['weapons','equipment','ammo'],pages:{},render(){}});
}
// The merchant and pack must round per projectile only once, after upgrades.
// Compare their J/K displays against actual damage at point-blank range.
for(const model of ['tb7','nova','rail','command','court'])for(const upgraded of [false,true]){
 const g=new MugenRun(team),shop=counter(g),h=g.player;
 const pack=Object.assign(Object.create(MugenPack.prototype),{g,d:g.depot,i:0,vacant:-1,msg:''});
 g.mobs=[];g.objects=[];h.x=250;h.element=null;
 g.depot.give(0,model);assert(g.depot.draw(0,model));
 if(upgraded){h.book.gun=2;g.perks[0]=1}
 const stats=g.depot.weapon(0,model),mul=stats.pellets>1?'×'+stats.pellets:'';
 for(const stat of ['light','heavy']){
   const text='<b>'+stats[stat]+mul+'</b>';
   assert(shop.statline(model).includes(text));
   assert(pack.arms(pack.data).includes(text));
   const m=g.spawn(0,h.x+52,h.y);
   m.hp=m.maxHp=10000;
   if(stat==='heavy')for(let i=0;i<36;i++)MugenSquad.tick(g,h,{k:true});
   for(let i=0;i<45;i++){
     MugenSquad.tick(g,h,{j:i===0&&stat==='light'});g.missiles();
   }
   assert.equal(m.maxHp-m.hp,stats[stat]*stats.pellets,model+' '+stat);
   g.mobs=[];
 }
}
for(const [needle,rate] of [[.01,10],[.72,20],[.5,30]]){
 const m=counter(new MugenRun(team));
 m.sel=m.list.findIndex(o=>o.id==='rail');
 const offer=m.list[m.sel],start=m.d.cash,base=offer.price;
 m.action('bid');assert(m.bidding);
 m.needle=needle;m.action('bid');
 assert.deepEqual(m.l.store.haggle,{id:'rail',rate});
 assert.equal(m.d.cash,start);
 assert.equal(m.cost(offer),base-Math.round(base*rate/100));
 const restored=counter(new MugenRun(team,structuredClone(m.g.entry)));
 const rail=restored.list.find(o=>o.id==='rail');
 assert.equal(rail.price,offer.price);
 assert(restored.l.buy(2,rail));
 assert.equal(restored.d.cash,start-rail.price);
 assert(!restored.l.buy(1,rail));
 restored.action('roll');
 restored.sel=restored.list.findIndex(o=>o.id==='rail');
 restored.action('bid');assert(!restored.bidding);
 assert.equal(restored.list[restored.sel].price,base);
 restored.action('tab-tech');assert.equal(restored.sel,0);
 restored.action('tab-tech');assert.equal(restored.sel,5);
}
{
 const m=counter(new MugenRun(team));
 m.action('tab-ammo');
 const offer=m.list.find(o=>o.id==='ammo');
 m.g.heroes[0].armory.rounds=MugenGear.limits(m.g.heroes[0]).rounds-1;
 assert(m.cost(offer)<offer.price);
 m.sel=m.list.indexOf(offer);
 m.action('bid');assert(!m.bidding);
}
console.log('Mugen merchant quotes, shared stock, paging and partial refills passed');
