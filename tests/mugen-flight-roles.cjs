// Fixed-frame replays through the same role mapping as the online panel.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../mugen/vehicle.js');
const {Convoy,projection}=MugenVehicle;
const names=['A','B','C'];
function game(kind,n,roles,opt={}){
 const coop=n===1?null:{names:names.slice(0,n),side:0};
 return new Convoy({kind,coop,roles,count:5,seed:123,...opt});
}
const pad=(x=0,y=0,b=0)=>[x,y,b];
const tick=(g,...pads)=>g.step(g.controls(pads));
const hit=(g,p)=>g.bullets.push({x:p.x,y:p.y,vx:0,vy:0,life:6});
for(const count of [5,10])for(const n of [1,2,3]){
 const g=game('flight',n,null,{count});
 assert.equal(g.highway,count===5?2800:6240);
 assert.equal(g.strength,1+(n-1)*.5);
 assert.equal(g.units.length,n);
 assert.equal(new Set(g.units.map(p=>p.x)).size,n);
 g.spawn(1,100);g.spawn(3,150);
 assert.equal(g.enemies[0].hp,Math.round(5*g.strength));
 assert.equal(g.boss.hp,36*g.strength);
 const approach=game('flight',n,null,{index:count-2,count});
 approach.f=approach.highway-181;assert.equal(approach.cameraCue,'');
 approach.step();assert.match(approach.cameraCue,/3 秒/);
 approach.f=approach.highway-21;assert.equal(projection.follow(approach,false).mix,.5);
 assert.equal(projection.follow(approach,true),null);
 approach.f=approach.highway-1;approach.step();
 assert(approach.final);assert.equal(approach.duration,39*60);
 assert.match(approach.cameraCue,/操作不变/);
 assert.equal(projection.follow(approach,true).mix,1);
}
for(const index of [0,4]){
 const g=game('flight',3,null,{index}),[a,b,c]=g.units;
 tick(g,pad(100,0,1),pad(-100,0,0),pad(0,-100,5));
 assert(a.x>72&&b.x<150&&c.x===228&&c.y<194);
 assert.deepEqual(g.units.map(p=>p.mag),[11,12,11]);
 assert.deepEqual(g.units.map(p=>p.shield),[0,0,1]);
 assert.deepEqual(g.bullets.filter(b=>b.friend).map(b=>b.owner),[0,2]);
 hit(g,b);
 tick(g,pad(0,0,2),pad(0,0,1),pad());
 assert(a.reload===38&&!b.reload&&!c.reload);
 assert.deepEqual(g.units.map(p=>p.hp),[5,4,5]);
 assert.deepEqual(g.units.map(p=>p.mag),[11,11,11]);
 for(let n=0;n<38;n++)tick(g,pad(),pad(),pad());
 assert.equal(a.mag,12);assert.equal(a.reserve,(g.final?180:96)-1);
 if(g.final)for(const p of g.units){
   Object.assign(g,{w:400,h:244});g.camera=projection.follow(g,false,p);
   const pos=projection.at(g,p.x,p.y);
   assert(pos.x>0&&pos.x<g.w&&pos.y>0&&pos.y<g.h);
   assert.equal(g.camera.origin,p.x);
 }
}
// Two allied flares have different origins and their own collision sets.
{
 const g=game('flight',2,null,{faction:3});
 tick(g,pad(0,0,4),pad(0,0,4));
 const [a,b]=g.units;
 assert.notEqual(a.flare.x,b.flare.x);assert.notEqual(a.flare.hits,b.flare.hits);
 hit(g,a);hit(g,b);tick(g,pad(),pad());assert.equal(g.score,10);
}
// No auto-pick and no duplicate or missing roles.
for(const roles of [null,[],['driver'],['bike','bike'],['driver','pilot']]){
 assert.throws(()=>game('car',2,roles),/roles/);
}
const jobs=['driver','gunner','bike'];
const choices=[['driver']];
for(const a of jobs)for(const b of jobs)if(a!==b){
 choices.push([a,b],[a,b,jobs.find(x=>x!==a&&x!==b)]);
}
for(const roles of choices)for(const index of [0,4]){
 const g=game('car',roles.length,roles,{index}),p=g.p;
 assert.deepEqual(g.roles,roles);
 assert.equal(g.units.length,roles.includes('bike')?2:1);
 assert.equal(g.unit(g.gunner),p);assert.equal(g.unit(g.driver),p);
 const separate=g.driver!==g.gunner;
 const frame=roles.map((_,i)=>i===g.rider?pad(-100,-100,1):
   i===g.driver?pad(100,0,separate?4:5):pad(-100,0,1));
 tick(g,...frame);
 assert(p.x>150&&p.dash&&p.fire&&p.heat===5);
 if(separate)assert(p.aim<0);
 if(g.rider>=0){
   const r=g.unit(g.rider);
   assert(r.bike&&r.x<72&&r.y<194&&r.mag===7&&!r.dash&&!r.heat);
   hit(g,r);
   for(let i=0;i<41;i++)tick(g,...roles.map((_,s)=>s===g.rider?pad(0,-100,i?0:2):pad()));
   assert(r.y<100&&r.hp===4&&r.reload===20&&!p.reload);
   for(let i=0;i<20;i++)tick(g,...roles.map(()=>pad()));
   assert.equal(r.mag,8);assert.equal(r.reserve,Infinity);
 }
}
// Heat changes with actual shots, not button spam. Holding R never
// bypasses a lockout. The rider keeps shooting and reloading throughout.
{
 const g=game('car',3,jobs),[p,b]=g.units;
 const frame=[pad(),pad(0,0,1),pad(0,0,1)];
 for(let i=0;i<115;i++)tick(g,...frame);
 assert.equal(p.heat,100);assert.equal(p.overheat,90);
 assert.equal(b.mag,0);assert.equal(b.reload,2);
 tick(g,...frame);tick(g,...frame);
 assert.equal(b.mag,7);assert.equal(b.reload,0);
 for(let i=0;i<87;i++)tick(g,pad(),pad(0,0,3),pad(0,0,1));
 assert.equal(b.mag,0);assert(b.reload>0);
 assert.equal(p.overheat,1);assert.equal(p.fire,0);
 tick(g,...frame);assert.equal(p.heat,5);assert.equal(p.overheat,0);
 for(let i=0;i<10;i++)tick(g,pad(),pad(),pad());
 assert.equal(p.heat,0);
}
// The lead vehicle is not a single point of failure. Reinforcements
// arrive at the next marker, but a full wipe and a boss timeout are final.
for(const kind of ['flight','car']){
 const make=index=>game(kind,3,jobs,{index});
 const g=make(3);g.p.hp=1;hit(g,g.p);g.step();
 assert(!g.p.hp&&!g.done);
 g.f=g.highway-1;
 g.step();assert.equal(g.p.hp,1);assert(g.p.inv&&g.final);
 const last=make(4);last.step();last.p.hp=0;last.damage(last.boss,1e3,last.units[1]);last.step();
 assert(last.done&&last.won&&!last.p.hp);
 const lost=make(4);lost.step();lost.units.forEach(p=>{p.hp=1;hit(lost,p)});
 lost.step();assert(lost.done&&!lost.won);
 const timeout=make(4);timeout.step();timeout.f+=timeout.remaining-1;timeout.step();
 assert(timeout.done&&!timeout.won&&timeout.boss.hp);
}
// All players participate from the start through the rear-view boss.
// Follow lanes with the normal input packets; no invincibility or warps.
function run(kind,roles,seed){
 const g=game(kind,roles.length,roles,{seed});
 while(!g.done&&g.f<5500){
   const pads=roles.map((role,i)=>{
     const p=g.unit(i),target=g.boss||g.enemies.filter(e=>e.y<p.y-20)
       .sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
     const goal=target?.x??(g.car?(p.bike?72:150):150+(i-(roles.length-1)/2)*78);
     const steer=Math.abs(goal-p.x)<4?0:Math.sign(goal-p.x)*100;
     const risk=g.bullets.some(a=>!a.friend&&Math.hypot(a.x+5*a.vx-p.x,a.y+5*a.vy-p.y)<15)||
       g.lasers.some(l=>l.t<30&&Math.abs(l.x+(l.slope||0)*(p.y-170)-p.x)<15);
     if(g.car&&i===g.gunner&&i!==g.driver)return pad(0,0,1);
     return pad(steer,0,1+(risk&&!p.cd?4:0));
   });
   tick(g,...pads);
 }
 return g;
}
for(const [kind,roles] of [...choices.map(r=>['car',r]),...[1,2,3].map(n=>['flight',Array(n).fill('pilot')])]){
 const g=run(kind,roles,123);
 assert(g.done&&g.won&&!g.boss.hp,kind+' '+roles);
 assert(g.units.every(p=>p.hits>0));
}
// Only types 0, 1, 2 and the carrier (3) spawn on flight routes.
// Even the lightest actual drone has 3 HP. Verify integer rounding never
// erases a player-count tier at any encounter difficulty.
for(const stage of [1,4,12])for(const index of [0,2,4]){
 const pools=[1,2,3].map(n=>{
   const g=game('flight',n,null,{stage,index});
   for(const type of [0,1,2,3])g.spawn(type,150);
   return g.enemies.map(e=>e.health);
 });
 for(let i=0;i<4;i++){
   const [solo,duo,trio]=pools.map(a=>a[i]);
   assert(solo>=3&&solo<duo&&duo<trio);
   assert.equal(duo,Math.round(solo*1.5));assert.equal(trio,solo*2);
 }
}
// Pause solo. Online, keep the simulation running, clear pending input
// and require a separate confirmation. The default action must be cancel.
global.document={activeElement:null};
global.innerWidth=1280;global.innerHeight=720;
for(const kind of ['flight','car'])for(const n of [1,2,3])for(let side=0;side<n;side++){
 const g=game(kind,n,jobs.slice(0,n));
 let exits=0;
 const button=()=>({focus(){document.activeElement=this}});
 const confirm=button(),cancel=button(),exitButton=button(),go=button();
 const view=Object.assign(Object.create(MugenVehicle.prototype),{
   g,mode:'play',opt:{coop:n===1?null:{side},onExit(){exits++}},portrait:false,
   keys:new Set(),taps:new Set(),dx:0,dy:0,panel:{querySelector:()=>go},exitButton,
   prompt:{hidden:true,querySelector:q=>q.includes('confirm')?confirm:cancel},
   fireButton:{classList:{toggle(){}}},overlay(){},draw(){}
 });
 const key=code=>view.key({code});
 key('KeyJ');key('KeyQ');key('KeyD');key('Escape');
 if(n===1){
   assert.equal(view.mode,'pause');assert.equal(exits,0);
   global.sound={play(){}};
   key('Escape');assert.equal(view.mode,'play');continue;
 }
 assert.equal(view.mode,'play');assert(view.asking&&!view.prompt.hidden);
 assert.equal(document.activeElement,cancel);assert.deepEqual(view.netInput(),pad());
 view.netStep(Array.from({length:n},()=>pad()));assert.equal(g.f,1);
 key('Enter');assert(!view.asking&&view.prompt.hidden);assert.equal(exits,0);
 key('Escape');key('Escape');assert(!view.asking);assert.equal(exits,0);
 key('Escape');key('ArrowRight');assert.equal(document.activeElement,confirm);
 key('Enter');key('Enter');assert(view.closed);assert.equal(exits,1);
}
console.log('Independent flights, 13 road configurations, cockpit projections, heat, bike magazines and result paths passed.');
