'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../mugen/sortie.js');
const {make}=MugenSortie;
const sample=(kind,seed=52,stage=1)=>make({kind,hero:'zenith',seed,stage,index:1,theme:3,power:.55});

// Every lane sequence has a continuous safe path. Jump and slide offer alternatives.
for(const stage of [1,6,20])for(let seed=0;seed<60;seed++){
 const run=sample('runner',seed,stage);
 assert.deepEqual(run.rows,sample('runner',seed,stage).rows);
 let prior=0;
 for(const row of run.rows){
   assert(Math.abs(row.gap-prior)<=1);
   assert.equal(row.lanes[row.gap+1],0);
   prior=row.gap;
 }
 while(!run.done){
   const row=run.rows.find(r=>r.at>run.f);
   run.step({dx:row?row.gap-run.lane:0});
 }
 assert(run.won&&run.hp===run.maxHp&&run.chips===run.rows.length&&run.score>0);
 assert.equal(run.f,60*16);
}
for(const type of [1,2,3]){
 const run=sample('runner');
 run.rows=[{at:12,lanes:[0,type,1],gap:-1,length:100}];
 for(let i=0;i<12;i++)run.step({j:type===1,q:type===2});
 assert.equal(run.hp,type===3?2:3);
}

// Both cells and the exit must be reachable. Slow routes wait at a lit beam.
for(const stage of [1,16])for(let seed=0;seed<36;seed++){
 const maze=sample('maze',seed,stage);
 assert.deepEqual(maze.grid,sample('maze',seed,stage).grid);
 assert.equal(new Set([maze.cell,maze.exit,...maze.keys]).size,4);
 while(!maze.done){
   const step=maze.trail()[1];
   assert(maze.grid[step]);
   const d=step-maze.cell;
   assert([1,17].includes(Math.abs(d)));
   const trap=maze.traps.find(t=>t.cell===step);
   if(trap&&(maze.hazard(trap)<44||maze.hazard(trap)>118)){maze.step();continue}
   for(let tick=0;tick<10&&!maze.done;tick++)maze.step(tick?{}:
     {dx:Math.abs(d)===1?d:0,dy:Math.abs(d)===17?Math.sign(d):0});
 }
 assert(maze.won&&maze.f<=60*38&&maze.keys.length===0&&maze.cell===maze.exit);
}
{
 const maze=sample('maze');
 for(let n=0;n<16;n++)maze.step({dx:-1});
 assert.equal(maze.cell,18,'cannot walk through walls');
 maze.step({j:true,q:true});
 assert(maze.scan>0&&maze.path.length>1&&maze.inv&&maze.q);
 while(!maze.done)maze.step();
 assert(!maze.won&&maze.f===38*60);
}

// The first volley covers all four edges. A moving melee pilot can finish.
{
 const g=sample('swarm');
 for(let n=0;n<12;n++)g.step();
 assert.equal(g.mobs.length,4);
 for(const edge of [m=>m.x<=0,m=>m.x>=352,m=>m.y<=0,m=>m.y>=264])assert(g.mobs.some(edge));
 g.step({j:true,q:true});assert(g.pulse&&g.dash&&g.q&&g.j);
 const cd=[g.j,g.q];
 g.step({j:true,q:true});assert.deepEqual([g.j,g.q],cd.map(v=>v-1));
 while(!g.done)g.step({dx:Math.sin(g.f/60),dy:Math.cos(g.f/60),j:true});
 assert(g.won&&g.kills>10&&g.f===60*24);
}
for(const kind of ['runner','maze','swarm']){
 const g=sample(kind,84,15);
 for(let n=0;n<2400&&!g.done;n++)g.step();
 assert(g.done&&!g.won);
 const atEnd=[g.hp,g.score,g.f];
 g.step({dx:1,j:true,q:true});assert.deepEqual([g.hp,g.score,g.f],atEnd);
}
// Simulate a single deck target to verify aiming, class meters and card interactions.
const duel=(system,traits=[],d=35,opt={})=>{
 const g=make({kind:'swarm',seed:21,stage:1,power:.55,system,traits,...opt});
 g.spawn();g.next=1e6;
 Object.assign(g.mobs[0],{x:g.x+d,y:g.y,hp:100,maxHp:100,speed:0});
 return g;
};
// The deck scales ground distance to 352px. A rush must close in rather
// than teleport, and contact uses a single normal swing with class effects.
for(const system of ['blade','fist','orbit','bow','gun']){
 const g=duel(system,[],130,{meleeRush:true}),start=g.x,m=g.mobs[0];
 const pips=g.pips;
 g.step({rush:true});
 assert(g.rush&&g.x>start&&g.x<start+20&&!g.inv&&!g.dash);
 assert.equal(g.rushCD,120);
 for(let n=0;n<8;n++)g.step();
 assert(!g.rush&&g.rushCut&&g.x===start+99);
 assert.equal(m.hp,100-(.52+g.power));
 assert.equal(g.pips,pips+Number(system==='fist'||system==='blade'));
 assert(!g.rounds&&!g.volley);
 m.x-=130;g.step({rush:true});
 assert(!g.rush&&g.rushCD===111);
}
{
 const g=duel('blade',[],110);
 g.step({rush:true,dx:-1});
 assert(!g.rushCD,'explicit input cannot target a foe behind you');
 g.step({rush:true});g.step({q:true,dy:-1});
 assert(!g.rush&&g.dash&&g.q&&g.inv);
 const hit=duel('fist',[],110);
 hit.bullets.push({x:hit.x+11,y:hit.y,vx:0,vy:0});
 hit.step({rush:true});hit.step();
 assert(!hit.rush&&hit.hp===4);
 const ranged=duel('gun',[],99,{pursuit:1});
 ranged.step({rush:true});assert(!ranged.rush&&!ranged.rushCD);
}
for(const [pursuit,d,ok] of [[0,123,false],[1,148,true],[1,168,false],[2,168,true]]){
 const g=duel('blade',[],d,{pursuit});
 g.step({dx:1});g.step({dx:1});
 assert(!g.rush,'holding a direction must not move the player automatically');
 g.step();g.step({dx:1});
 assert.equal(!!g.rush,ok);
}
{
 const g=duel('blade',['bloodWard','bloodWell']);
 g.pips=2;g.step();assert(g.ward&&g.pips===0&&g.echo);
 g.hurt();assert.equal(g.hp,5);assert.equal(g.ward,false);
 g.hp=3;g.pips=2;g.cd=0;g.step();assert.equal(g.hp,4);
}
{
 const g=duel('fist',['ironBreak','ironEcho','ironGuard']);
 g.pips=2;g.q=12;g.step({j:true});
 assert(g.ward&&g.echo&&!g.pips&&!g.q);
}
{
 const g=duel('orbit',['coreLink','corePhase','coreEcho','coreCollapse']);
 g.step({j:true});
 assert(g.drain===5&&g.sentry&&!g.pips);
 g.step({q:true});
 assert(g.pips===1&&!g.drain);
 const orbit=duel('orbit',[],65);orbit.hp=3;orbit.pips=1;orbit.cd=60;orbit.step({j:true});
 for(let i=0;i<30;i++)orbit.step();
 assert.equal(orbit.hp,4);
}
{
 const near=duel('bow'),far=duel('bow',['downpour'],122);
 for(const g of [near,far]){g.j=100;g.step()}
 assert(!far.j&&near.j>0);
 assert(100-far.mobs[0].hp>2*(100-near.mobs[0].hp));
}
{
 const still=duel('gun'),run=duel('gun',['wing']);
 still.step();run.step({dx:1});
 assert(run.cd===still.cd/2&&run.mobs[0].hp<still.mobs[0].hp);
}
for(const file of ['styles','melee','ranged','core'])require('../mugen/'+file+'.js');
for(const system of ['blade','bow','gun','orbit','fist']){
 const traits=MugenStyles.get({system}).cards.map(a=>a.id);
 const g=make({kind:'swarm',seed:21,stage:10,power:2.5,system,traits});
 while(!g.done)g.step({dx:Math.sin(g.f/60),dy:Math.cos(g.f/60),j:true,q:g.f%160===100});
 assert(g.won&&g.kills>20,system);
}
console.log('Mugen swarm classes, maze paths and runner lanes passed.');

// Deck poses should retain the character's weapon. Exercise the rendering
// path without sampling the gameplay RNG or adding phantom hit events.
require('../roster.js');require('../combat.js');
global.MugenBeasts={draw(){}};
const canvas={
 drawImage(){},save(){},restore(){},fillRect(...args){assert(args.every(Number.isFinite))},
 translate(x,y){assert(Number.isFinite(x+y))},scale(){},rotate(a){assert(Number.isFinite(a))}
};
const panel=Object.create(MugenSortie.prototype);
Object.assign(panel,{ctx:canvas,mode:'play',opt:{reduce:false},hp:{},timer:{classList:{toggle(){}}},
 infoLine:{},progress:{style:{}},score:{},controls:{j:{},q:{}}});
for(const key of ['j','q'])panel.controls[key]={style:{setProperty(){}},classList:{toggle(){}}};
const poses=[];
global.drawFighter=(ctx,id,pose,t,p,actor)=>poses.push({id,pose,p,actor});
function render(reduce=false){
 poses.length=0;
 panel.opt.reduce=reduce;
 const before=JSON.stringify(panel.g);
 panel.render();
 assert.equal(JSON.stringify(panel.g),before);
 return poses.at(-1);
}
for(const {id} of endlessCast.filter(h=>!h.versusOnly&&h.id!=='x')){
 const system=new Duel(id,'pan').fighters[0].system;
 const g=panel.g=duel(system);g.hero=id;
 for(let strike=1;strike<=3;strike++){
  g.cd=0;Object.assign(g.mobs[0],{x:g.x-32,y:g.y-12});
  g.step({dx:1});
  const {pose,actor}=render();
  assert.equal(actor.fieldKnife,undefined);
  assert.equal(actor.face,-1);
  assert.equal(g.beat,strike);
  if(system==='gun')assert(actor.fieldGun);
  if(system==='bow')assert.equal(actor.variant,'shot');
  if(system==='fist'||system==='blade')assert.equal(pose,strike===3?'heavy':'light');
 }
 for(let n=0;n<5;n++)g.step({q:true,dx:1});
 render();assert.equal(poses.length,4);
 render(true);assert.equal(poses.length,1);
 assert.equal(g.trail.length,5);
 g.step({j:true});render();
 g.inv=0;g.hurt();assert.equal(render().pose,'hurt');
}
console.log('Deck rig, combo, ghost trail and reduced motion checks passed.');
