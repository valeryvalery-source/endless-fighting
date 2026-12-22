// node tests/rapier.cjs. All timings below are active 60 Hz ticks.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
const U={ultimate:true},beats=[18,24,30,36,42,48,54,60,66,76];
assert.deepEqual(YangRapier.hits,beats);
function tick(d,...keys){
 while(d.freeze)d.step();
 return d.step(...keys);
}
function roll(value,run){
 const random=Math.random;
 try{Math.random=()=>value;return run()}finally{Math.random=random}
}
function cast(d){
 d.fighters[0].energy=100;
 tick(d,U);
 for(let i=1;i<=96;i++)tick(d);
 assert.equal(d.fighters[0].rapiers.at(-1).life,420);
}

// Both edges, both player slots and every body width. The summoned blades
// follow a jumping opponent without moving the caster or triggering a bumper.
for(const side of [0,1])for(const id of Object.keys(FightGuide)){
 const d=(side?new Duel(id,'yang',0,2):new Duel('yang',id,0,2)).enablePlatforms();
 const f=d.fighters[side],t=d.fighters[1-side],home=side?618:22;
 f.energy=100;f.x=home;t.x=640-home;
 const hits=[];
 for(let frame=0;frame<=96;frame++){
  const keys=[frame?{}:U,{jump:frame===9&&side===1}];
  const events=tick(d,...(side?keys.reverse():keys));
  assert.equal(f.x,home);
  assert.equal(f.rapier,frame===96?420:0);
  assert.equal(events.some(e=>e.type==='rapierReady'),frame===96);
  assert(!events.some(e=>e.type==='wallCrash'||e.type==='blink'));
  for(const e of events.filter(e=>e.type==='hit')){
   assert.equal(e.kind,'rapier');
   assert.equal(e.route,'U');
   assert.equal(e.owner,side);
   assert.equal(e.index,hits.length);
   assert.equal(e.finisher,hits.length===9);
   if(!e.finisher)assert(d.freeze<=1);
   assert.equal(e.combo,hits.length+1);
   assert.equal(e.x,t.x);
   assert.equal(e.y,t.y-42);
   hits.push(f.action.time);
  }
 }
 assert.deepEqual(hits,beats);
 assert.equal(t.maxHp-t.hp,31);
 assert(!f.action);
}

// The complete launcher route uses normal input edges including hitstop.
{
 const d=new TrainingDuel('yang'),moves=motionDemo('yang'),hits=[];
 for(let i=0;i<200;i++)hits.push(...d.step(moves.get(i)).filter(e=>e.type==='hit'));
 assert.deepEqual(hits.map(e=>e.route),['M','AJ','AK',...Array(10).fill('U')]);
 assert(hits.slice(3).every(e=>e.airSuper));
 assert(hits.at(-1).finisher);
 assert.equal(d.stats.bestHits,13);
 assert(d.fighters[0].rapier>0);
 assert.equal(new TrainingDuel('yang').fighters[0].rapier,0);
}
{
 const d=new TrainingDuel('yang',true);
 d.blocking=true;
 roll(0,()=>cast(d));
 assert.equal(d.stats.total,1); // Only the finisher chips through guard.
 assert.equal(d.stats.bestHits,0);
}

// Parry and counter-supers end the actual cast, cancelling remaining hits
// and the grant at recovery. A lethal first rapier ends the round instead.
for(const stop of ['parry','interrupt','ko']){
 const d=new Duel('yang',stop==='interrupt'?'zoe':'pan'),[f,t]=d.fighters,events=[];
 f.energy=t.energy=100;
 if(stop==='ko')t.hp=2;
 for(let i=0;i<130;i++)events.push(...d.step(i?{}:U,i===18?(stop==='parry'?{parry:true}:stop==='interrupt'?U:{}):{}));
 assert(events.some(e=>e.type===stop));
 assert.equal(events.filter(e=>e.type==='hit'&&e.owner===0).length,Number(stop==='ko'));
 assert(!f.rapier&&!events.some(e=>e.type==='rapierReady'));
}

// The whole seven-second clock, including both endpoints of the random
// interval, is frozen during hitstop. The sword hits once per launch.
for(const [random,delay] of [[0,90],[.99999,150]])roll(random,()=>{
 const d=new Duel('yang','pan'),[f,t]=d.fighters;
 cast(d);
 const hp=t.hp;
 let count=0;
 for(let i=1;i<=420;i++){
  const events=tick(d),launch=i%delay===0&&i<420;
  assert.equal(f.rapier,420-i);
  assert.equal(events.some(e=>e.type==='rapierLaunch'),launch);
  assert.equal(f.rapierStrike,i>=delay&&i<420?Math.max(0,24-i%delay):0);
  const hit=events.find(e=>e.type==='hit');
  assert.equal(!!hit,f.rapierStrike===12);
  if(hit){
   count++;
   assert(hit.route==='rapier'&&hit.damage===3);
   assert(d.freeze);
   d.step();
   assert.equal(f.rapier,420-i);
   assert.equal(f.rapierStrike,12);
  }
 }
 assert.equal(hp-t.hp,count*3);
 assert.equal(f.energy,0);
 assert.equal(f.rapiers.length,0);
});

// The companion is independent of the owner's attacks. A timed Q still
// dazes its owner, but there is no physical projectile to send back.
for(const defense of ['none','guard','parry'])roll(0,()=>{
 const d=new Duel('yang','pan'),[f,t]=d.fighters;
 cast(d);
 for(let i=1;i<=101;i++)tick(d,{light:i===100});
 const a=f.action,hp=t.hp;
 assert(a);
 const events=tick(d,{},defense==='none'?{}:{[defense]:true});
 const event=events.find(e=>e.kind==='rapier');
 assert.equal(event.type,{none:'hit',guard:'block',parry:'parry'}[defense]);
 assert.equal(t.hp,hp-(defense==='none'?3:0));
 assert.equal(d.projectiles.length,0);
 if(defense==='parry'){
  assert.equal(f.action,null);
  assert(!event.reflected&&event.returns===0&&event.returnDamage===0);
  for(let left=30;left>0;left--){
   assert.equal(f.daze,left);
   assert.equal(f.stun,left);
   tick(d);
  }
  assert(!f.stun&&!f.daze&&!d.projectiles.length);
  assert(d.fighters.every(h=>[h.x,h.y,h.vx,h.vy,h.hp].every(Number.isFinite)));
 }else{
  assert.equal(f.action,a);
  assert(!f.stun&&!f.daze);
 }
});

// Ignore a bullet which guard already stopped. A successful interception
// recalls an attacking blade, blocks statuses and cannot trigger twice in 45 ticks.
{
 const d=new Duel('yang','leo'),[f,t]=d.fighters;
 cast(d);
 const incoming=(kind,random)=>roll(random,()=>d.impact({f:t,target:f,
  route:'L',move:'special',face:-1,x:f.x,y:f.y-42,p:{kind,firearm:kind==='bullet'},
  power:{damage:12,push:5,stun:15,lift:3,daze:true,bind:60,mute:90}}));
 tick(d,{guard:true});
 incoming('bullet',0);
 assert.equal(f.rapierCD,0);
 while(!f.rapierStrike)tick(d);
 const hp=f.hp;
 incoming('trap',.2999);
 assert(d.events.some(e=>e.type==='rapierBlock'&&e.owner===0&&e.prevented===12));
 assert(!f.rapierStrike&&!f.stun&&!f.daze&&!f.mute&&!f.bind&&!f.silence&&!f.vx&&!f.vy);
 assert.equal(f.hp,hp);
 assert.equal(f.rapierBlock,16);
 assert.equal(f.rapierCD,45);
 for(let i=0;i<44;i++)tick(d);
 assert.equal(f.rapierBlock,0);
 incoming('bullet',0);
 assert.equal(f.hp,hp-9);
 tick(d);
 incoming('trap',0);
 assert.equal(f.hp,hp-9);
 assert.equal(f.rapierCD,45);
 for(let i=0;i<45;i++)tick(d);
 incoming('trap',.30);
 assert.equal(f.hp,hp-21);
 assert(f.silence&&f.bind&&f.mute);
}

// Retain both independent timers and clear everything when the round ends.
{
 const d=new Duel('yang','pan'),[f,t]=d.fighters;
 cast(d);
 for(let i=0;i<60;i++)tick(d);
 cast(d);
 assert.equal(f.rapiers.length,2);
 assert(!f.rapierBlock);
 t.hp=1;
 for(let i=0;i<175&&d.winner===null;i++)tick(d);
 assert.equal(d.winner,0);
 assert(!f.rapier&&!f.rapiers.length&&!f.rapierStrike&&!f.rapierBlock);
}
console.log('Ten Rapiers, pursuit, counters, roaming blade and interception checks passed');
