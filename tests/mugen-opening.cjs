// Global seed 6, stage 15. At 42076cd a drop was armed at t=9 and hit at
// t=37, seven frames after entry invulnerability ended (67 HP, all seats).
'use strict';
const assert=require('node:assert/strict');
global.window=global;require('../roster.js');require('../combat.js');
for(const file of ['route','bestiary','squad','predators','supply','locker','styles','melee','ranged','core','cabin','arena','run','atlas'])require('../mugen/'+file+'.js');
function start(n=1,level=1,seed=123456,side=0,index=0){
 const g=new MugenRun(['pan','sample','lee']);
 if(n>1)g.coop={names:['A','B','C'].slice(0,n),side};
 g.seed=seed;g.depot.seed=222;g.level=level;
 if(!g.selectNode(g.chart[0][0]))throw Error('no node');
 if(index){g.index=index;g.enter();g.nextScene();}
 return g;
}

for(const n of [1,2,3]){
 const g=start(n,15,6);
 const h=g.player,hp=h.hp;
 let first,damage;
 for(let t=0;t<220&&!damage;t++){
   g.step();
   const m=g.mobs.find(m=>m.tell);
   if(m&&!first)first=[g.t,m.wind,m.skill];
   if(h.hp<hp)damage=[g.t,hp-h.hp];
 }
 console.log({n,first,damage});
 assert(first&&first[0]>=48&&first[1]>=42,'first windup too early or short');
 assert(!damage||damage[0]>=90,'damage before the dodge window');
 if(n>1)assert.deepEqual(damage,[90,67],'idle players can still be hit');
 const dodge=start(n,15,6),lead=dodge.player;
 while(dodge.t<48)dodge.step();
 const drop=dodge.mobs.find(m=>m.tell&&m.skill==='drop'),target=drop.tx;
 assert.equal(lead.y,308,'entrance spring must not launch player');
 assert.equal(lead.inv,0);
 while(dodge.t<109){
   dodge.step(dodge.t>=73?{dir:-1,left:true}:{});
   if(dodge.t<90&&drop.tell)assert.equal(drop.tx,target);
 }
 assert(lead.x<110);assert.equal(lead.hp,hp,'walking out of the reticle must work');
 const intro=start(n);
 while(intro.t<47){intro.step();assert(!intro.mobs.some(m=>m.tell))}
 intro.room.waves.push(intro.room.waves[0]);intro.mobs=[];intro.waveIn();
 assert.equal(intro.approachUntil,intro.t+24);
 assert(intro.mobs.every(m=>m.openingAt===intro.approachUntil));
}
// The shorter platform layout must still have a safe spawn and pickup.
for(let seed=1;seed<=64;seed++){
 const g=start(3,10,seed),core=g.objects.find(o=>o.kind==='valor');
 assert(core);
 for(const o of g.objects){
   if(o.kind==='pad')assert(g.heroes.every(h=>Math.abs(o.x-h.x)>=20));
   const reach={laser:17,saw:67+24,spikes:32,vent:23}[o.kind];
   if(reach)assert(Math.abs(core.x-o.x)>=44+reach,'unsafe pickup at seed '+seed);
 }
}
// Summoned adds in ordinary rooms also get the reinforcement window.
{
 const g=start(3,10,43),initial=new Set(g.mobs);
 for(let n=0;n<150&&!g.mobs.some(m=>!initial.has(m));n++)g.step();
 const child=g.mobs.find(m=>!initial.has(m));
 assert(child&&child.openingAt>=g.t+23);
}
{
 const g=start(3),m=g.mobs[0];
 m.hp=3;g.damage(g.player,m,150);
 assert.equal(g.chainDamage,3,'exclude overkill');
 g.comboTime=1;
 for(let i=0;i<30&&g.comboTime;i++)g.step();
 assert.equal(g.chainDamage,0,'clear expired combo');
}
