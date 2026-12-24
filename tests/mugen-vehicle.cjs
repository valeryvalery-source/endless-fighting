'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../mugen/vehicle.js');
const {Convoy}=MugenVehicle;

// Drive with ordinary inputs. Every fourth frame steer toward the nearest
// target, breaking away from incoming fire and telegraphed orbital strikes.
function pilot(g){
 const p=g.p,threat=(x,y,t)=>
   g.bullets.some(a=>!a.friend&&Math.hypot(a.x+t*a.vx-x,a.y+t*a.vy-y)<13)||
   g.lasers.some(a=>a.t<t+21&&a.t>t&&Math.abs(a.x-x)<17);
 const target=g.boss||g.enemies.filter(a=>a.y<160).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
 let best=Infinity,input;
 for(const x of [-1,0,1])for(const y of [-1,0,1]){
   const nx=Math.min(283,Math.max(17,p.x+x*2.47*8));
   const ny=Math.min(218,Math.max(g.car?141:91,p.y+y*2.25*8));
   let cost=Math.abs((target?.x??p.x)-p.x-x*2.47*8)*.09+Math.abs(ny-188)*.04;
   for(let t=2;t<=12;t+=2)
     if(t>=p.inv&&threat(p.x+(nx-p.x)*t/8,p.y+(ny-p.y)*t/8,t))cost+=100;
   if(cost<best){
     best=cost;
     input={x,y,fire:true,dash:cost>80&&!p.cd};
   }
 }
 return input;
}

for(const kind of ['car','flight']){
 const idle=new Convoy({kind});
 while(!idle.done)idle.step();
 assert(!idle.won);
 const g=new Convoy({kind});
 g.step({dash:true,x:1});assert(g.p.cd&&g.p.inv);
 const cd=g.p.cd;
 g.step({dash:true,x:-1});assert.equal(g.p.cd,cd-1);
 if(g.car){
   // The unlimited machine gun now pauses to cool down every 20 shots.
   // R still cannot start a reload or skip the heat lock.
   let shots=0;
   g.cue=k=>{if(k==='rifle')shots++};
   g.p.inv=1500;
   for(let i=0;i<1200;i++)g.step({fire:true,reload:true});
   assert.equal(shots,120);assert.equal(g.p.reload,0);
   assert.equal(g.p.mag,Infinity);assert.equal(g.p.reserve,Infinity);
   assert.equal(g.index,1);assert.equal(g.quota,0);
 }else{
   g.step({fire:true});assert.equal(g.p.mag,11);
   const reserve=g.p.reserve;
   g.step({reload:true});assert(g.p.reload);
   for(let i=0;i<40;i++)g.step();
   assert.equal(g.p.mag,12);assert.equal(g.p.reserve,reserve-1);
   const lastClip=new Convoy({kind});
   lastClip.p.mag=1;lastClip.p.reserve=4;
   lastClip.step({fire:true});
   assert(lastClip.p.reload>0);
   while(lastClip.p.reload)lastClip.step();
   assert.equal(lastClip.p.mag,4);assert.equal(lastClip.p.reserve,0);
   const spent=new Convoy({kind});
   spent.p.reserve=0;spent.p.mag=1;
   for(let i=0;i<50;i++)spent.step({fire:true,reload:true});
   assert.equal(spent.p.mag,0);
   assert.equal(spent.p.reserve,0);
   assert.equal(spent.p.reload,0);
 }
 for(const count of [5,10])for(let index=0;index<count;index++){
   const paid=[];
   const game=new Convoy({kind,index,count,stage:count-4,seed:index*23+45,onSegment:score=>paid.push(score)});
   assert.equal(game.final,index===count-1);
   let keys;
   while(!game.done&&game.f<14000){
     if(game.f%4===0)keys=pilot(game);
     game.step(keys);
     if(game.car)assert(!game.p.reload&&game.p.mag===Infinity);
     else assert(game.p.mag>=0&&game.p.mag<=12&&game.p.reserve>=0);
     assert(game.p.hp>=0&&game.p.hp<=5);
   }
   assert(game.done&&game.won&&game.score>0,kind+' '+index+' / '+count);
   assert.equal(paid.length,count-index-1);
   assert.equal(paid.reduce((sum,v)=>sum+v,game.payout),game.score);
   assert.equal(game.index,count-1);assert.equal(game.meters,0);
   assert(game.final);
   assert.equal(game.boss.health,Math.round((108+Math.round(game.heat*4))/3));
   assert.equal(game.boss.hp,0);
   const f=game.f;
   game.step({fire:true});assert.equal(game.f,f);
 }
}
const fleet=Array.from({length:5},(_,faction)=>{
 const g=new Convoy({kind:'flight',faction});
 g.step({dash:true,fire:true});
 assert.equal(g.p.mag,11);
 return g;
});
assert.equal(new Set(fleet.map(g=>g.wing.name[0])).size,5);
const [union,dynasty,rebels,sunlight,alliance]=fleet;
assert.equal(union.p.shield,1);
union.p.inv=0;union.hurt();
assert.equal(union.p.shield,0);assert.equal(union.p.hp,5);
assert.equal(dynasty.p.pierce,2);assert.equal(dynasty.bullets[0].damage,2);
assert(dynasty.bullets[0].pierced);
assert.equal(rebels.p.wingTime,90);
assert.equal(rebels.bullets.filter(a=>a.wing).length,2);
sunlight.bullets.push({x:150,y:194,vx:0,vy:0,life:10});
sunlight.step();
assert.equal(sunlight.bullets.filter(a=>!a.friend).length,0);
assert.equal(sunlight.score,5);
assert.equal(alliance.bullets.filter(a=>a.orb).length,4);

// No flight kill gate. A mid-reload checkpoint carries the partial clip,
// reserve cap, enemies and an active wing module through to the next sector.
const air=new Convoy({kind:'flight',faction:2,count:3});
air.f=air.duration-1;
const ship=air.p;
Object.assign(ship,{hp:2,mag:3,reserve:8,reload:24,wingTime:45,power:2});
air.spawn(0,50);
const drone=air.enemies[0];
air.step();
assert.equal(ship,air.p);assert(air.enemies.includes(drone));
assert.deepEqual([air.index,air.legTime,air.f,air.done],[1,0,640,false]);
assert.deepEqual([ship.hp,ship.mag,ship.reserve,ship.reload,ship.wingTime,ship.power],[2,3,96,23,44,2]);
const rejoin=new Convoy({kind:'flight',count:3,index:1});
assert.equal(air.meters,rejoin.meters);assert.equal(air.pattern,rejoin.pattern);
for(let i=0;i<23;i++)air.step();
assert.equal(ship.mag,12);assert.equal(ship.reserve,87);
air.rings.push({x:ship.x,y:ship.y});
air.step();assert.equal(ship.reserve,96);
air.f+=air.remaining-1;
air.step();
assert(air.final&&!air.done);assert.equal(ship.reserve,180);
air.step();assert(air.boss.hp);

// Every approach leg is exactly two thirds of its prior length.
for(let i=0;i<9;i++){
 for(const kind of ['car','flight']){
   const g=new Convoy({kind,index:i,count:10});
   assert.equal(g.duration*3,(960+60*(i%4))*2);
 }
}
const road=new Convoy({kind:'car'});
assert.equal(road.meters,1400);
// No kill gate. The same objects are still live immediately after the
// segment change; none of the enemies, bullets, buffs or controls reset.
const highway=new Convoy({kind:'car',count:5});
highway.f=highway.duration-1;
const player=highway.p;
Object.assign(player,{hp:3,boost:28,cd:35,power:2});
highway.spawn(0,45);
const shot={x:120,y:125,vx:0,vy:-7,life:30,friend:true};
highway.bullets.push(shot);
highway.step();
assert.equal(highway.p,player);
assert(!highway.done&&!highway.won&&!highway.kills);
assert.deepEqual([highway.index,highway.legTime,highway.f],[1,0,640]);
assert.deepEqual([player.hp,player.boost,player.cd,player.power],[3,27,34,2]);
assert.equal(highway.enemies.length,1);assert(highway.bullets.includes(shot));
const resume=new Convoy({kind:'car',count:5,index:1});
assert.equal(resume.meters,highway.meters);
assert.equal(resume.f,highway.f);
const stress=new Convoy({kind:'car'});
stress.p.inv=999;
for(let i=0;i<=135;i++)stress.step();
assert.equal(stress.serial,3);
for(let i=136;i<=169;i++)stress.step();
assert(stress.serial>3);
stress.enemyFire(stress.enemies[0]);
assert.equal(stress.enemies[0].next,140);

// Air raids lock to the lane, warn for 49 frames and stop damaging
// when the beam ends. Other traffic cannot interfere with this test.
for(const dodge of [false,true]){
 const g=new Convoy({kind:'car'});
 g.f=107;g.wave=()=>{};
 while(!g.lasers.length&&g.f<200)g.step();
 assert(g.gunship);assert.equal(g.lasers[0].t,69);
 assert.equal(g.lasers[0].x,150);
 for(let i=0;i<48;i++)g.step({x:dodge&&i<15?-1:0});
 assert.equal(g.p.hp,5);assert.equal(g.lasers[0].x,150);
 g.step();assert.equal(g.p.hp,dodge?5:4);
 for(let i=0;i<80;i++)g.step();
 assert(!g.gunship&&!g.lasers.length);
}
const rigs=new Set();
for(let seed=0;seed<40;seed++){
 const g=new Convoy({kind:'car',seed});
 g.step();
 const side=g.enemies[2];rigs.add(side.type);
 g.enemyFire(side);
 assert.equal(g.bullets.length,side.type-3);
 assert(g.bullets.every(b=>Number.isFinite(b.vy)));
}
assert.deepEqual([...rigs].sort(),[4,5,6]);
road.p.hp=3;
road.ramps.push({x:150,y:194,repair:true});
road.step({dash:true});
assert.equal(road.p.hp,4);assert(road.p.boost);assert.equal(road.p.cd,0);
assert.equal(road.p.shield,0);
const gates=new Convoy({kind:'flight'});
for(let i=0;i<2;i++){
 gates.rings.push({x:150,y:194});
 gates.step({dash:true});
 assert.equal(gates.p.cd,0);
}
assert.equal(gates.beacons,2);assert.equal(gates.score,600);

function snapshot(seed){
 const g=new Convoy({kind:'flight',seed});
 for(let i=0;i<125;i++)g.step();
 assert(g.lasers.length>=2&&g.lasers.every(l=>l.t>20));
 return {lasers:g.lasers,enemies:g.enemies,rings:g.rings};
}
assert.deepEqual(snapshot(8),snapshot(8));
assert.notDeepEqual(snapshot(8),snapshot(9));
// In both layouts the camera pushes in on the last approach without
// resetting the crew. Reduced motion skips the moving blend, not the view.
const {follow,at}=MugenVehicle.projection;
for(const kind of ['car','flight'])for(const [w,h] of [[400,244],[288,332]]){
 const g=new Convoy({kind,count:2});
 Object.assign(g,{w,h,bend:0});
 const p=g.p;
 assert.equal(follow(g,false),null);
 g.f=g.duration-21;
 assert.equal(follow(g,false).mix,.5);
 assert.equal(follow(g,true),null);
 g.f=g.duration-1;
 g.step();
 assert(g.final);assert.equal(g.p,p);
 assert.equal(follow(g,true).mix,1);
 for(const x of [17,150,283])for(const y of [g.car?141:91,194,218]){
   Object.assign(p,{x,y});
   g.camera=follow(g,false);
   assert.equal(g.camera.mix,1);
   const pilot=at(g,x,y);
   assert(pilot.x>.30*w&&pilot.x<.70*w&&pilot.y>.65*h&&pilot.y<.85*h);
   for(const edge of [81-45,219+45]){
     const enemy=at(g,edge,57);
     assert(enemy.x>0&&enemy.x<w&&enemy.y>0&&enemy.y<pilot.y&&enemy.k<pilot.k);
   }
   // At the pilot depth a 22-unit strike has exactly the collision width.
   // Each oblique beam edge remains collinear across the whole grid.
   const line=z=>at(g,x+.52*(z-y)-11,z);
   const a=line(0),b=line(y),c=line(y+12);
   assert(Math.abs(at(g,x+11,y).x-b.x-22*pilot.k)<1e-8);
   assert(Math.abs((b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y))<1e-8);
 }
}
console.log('Continuous road and flight, shorter pursuits, gunship locks, raiders, flight resupply, fleet modules and rear-view boss projection passed.');
