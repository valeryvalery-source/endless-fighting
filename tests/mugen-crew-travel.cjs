// Replay the same network frames from every seat without a canvas.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.innerWidth=1280;global.innerHeight=720;global.sound={play(){}};
for(const file of ['route','breach','vehicle','sortie'])require('../mugen/'+file+'.js');
const options={seed:123,theme:2,index:0,stage:1,count:2,hero:'pan',crew:[
 {hero:'pan',system:'blade'},{hero:'jessie',system:'bow'},{hero:'lee',system:'fist'}
]};
function panel(kind,count,side=0){
 const opt={...options,kind,coop:{names:['Alpha','Beta','Gamma'].slice(0,count),side}};
 if(kind==='car')opt.roles=['driver','gunner','bike'].slice(0,count);
 const vehicle=['car','flight'].includes(kind),fps=kind==='breach';
 const Class=vehicle?MugenVehicle:fps?MugenBreach:MugenSortie;
 const g=vehicle?new MugenVehicle.Convoy(opt):fps?new MugenBoarding(opt):MugenSortie.make(opt);
 return Object.assign(Object.create(Class.prototype),{opt,g,runner:kind==='runner',mode:'play',portrait:false,
   keys:new Set(),pending:new Set(),taps:new Set(),touch:new Map(),controls:{},load:false,pulse:false,dx:0,dy:0,pan:0,tilt:0,
   fireButton:{classList:{toggle(){}}},render(){},draw(){},panel(){},overlay(){},clear(){}});
}
for(const count of [2,3])for(const kind of ['car','flight','breach','maze','runner','swarm']){
 const views=Array.from({length:count},(_,i)=>panel(kind,count,i)),first=views[0],g=first.g;
 const origin=g.units?.[0]?.x;
 const press=(i,code)=>{views[i].key({code});views[i].up(code)};
 press(0,'KeyD');press(1,'KeyJ');press(count===3?2:0,'KeyQ');
 const pads=views.map(p=>p.netInput());
 for(const pad of pads){
  assert(first.netValid(pad),kind+" "+pad);assert(!first.netValid([...pad,0]));
  for(const bad of [Infinity,NaN,12345678,1.5,null,'0'])assert(!first.netValid([bad,...pad.slice(1)]));
 }
 assert(views.every(p=>p.netInput().every(v=>v===0)),'quick taps consumed once');
 for(const p of views)p.netStep(pads);
 if(kind==='breach')assert(g.team[0].p.y>6.5&&g.team[1].mag===9&&g.team[count===3?2:0].pulse);
 if(kind==='car')assert(g.p.x>150&&g.p.fire&&g.unit(count===3?2:0).dash);
 if(kind==='flight')assert(g.unit(0).x>origin&&g.unit(1).fire&&g.unit(count===3?2:0).dash);
 if(kind==='runner')assert(g.team[0].lane===1&&g.team[1].air);
 if(kind==='swarm'||kind==='maze')assert(g.team[1].j&&g.team[count===3?2:0].q);
 // Compare scores, positions and enemy state after a complete match.
 for(let f=0;f<6000&&first.mode==='play';f++){
   if(f%31===0)press(0,f%2?'KeyA':'KeyD');
   if(kind!=='breach'&&f%8===0)press(1,'KeyJ');
   if(kind!=='breach'&&f%109===0)press(count-1,'KeyQ');
   const frame=views.map(p=>p.netInput());
   for(const p of views)p.netStep(frame);
 }
 for(const p of views){
  assert.equal(p.mode,'result',kind);
  const snapshot=g=>JSON.stringify([g.f,g.tick,g.won,g.score,g.hp,g.team,g.p,g.units,g.mobs,g.foes,g.enemies]);
  assert.equal(snapshot(p.g),snapshot(g),kind);
 }
}
{
 const p=panel('swarm',3),g=p.g;
 for(let n=0;n<12;n++)p.netStep([[0,0,0],[0,0,0],[0,0,0]]);
 assert(g.mobs.length+g.kills===6&&g.mobs.every(m=>m.age===1),'one wave and enemy update per shared frame');
 const [a,b]=g.team;
 a.hp=0;b.x=a.x;
 p.netStep([[0,0,0],[0,0,0],[0,0,0]]);
 assert(a.hp&&a.inv,'touch rescue');
}
{
 const p=panel('maze',3),g=p.g;
 while(!g.done){
   const frame=g.team.map(h=>{
     const d=h.trail()[1]-h.cell;
     return [Math.abs(d)===1?d:0,Math.abs(d)===17?Math.sign(d):0,3];
   });
   p.netStep(frame);
 }
 assert(g.won&&g.team.every(h=>!h.keys.length)&&g.score<1100,'cells credited once');
}
for(const kind of ['flight','car','breach']){
 const p=panel(kind,3),g=p.g;
 if(kind==='breach'){
   g.shots.push({...g.p,dx:0,dy:0,dmg:20});p.netStep([[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0,0,0,8]]);
   assert(g.team[2].pulse&&!g.shots.length&&g.hp===100);
 }else{
   g.bullets.push({...g.p,vx:0,vy:0,life:3});p.netStep([[0,0,0],[100,0,1],[0,0,1]]);
   assert(g.p.hp===4&&g.bullets.every(b=>b.friend));
   if(kind==='car')assert(g.p.aim&&g.unit(2).bike&&g.unit(2).mag===7);
   else assert(g.unit(1).mag===11&&g.unit(2).mag===11&&g.p.mag===12);
 }
}
console.log('Two- and three-seat travel replays, shared objectives, crew rescues and projectile defence passed.');
