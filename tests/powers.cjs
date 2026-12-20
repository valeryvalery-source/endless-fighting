// Run with node tests/powers.cjs.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function fight(id,foe='pan',gap=44) {
  const d=new Duel(id,foe), [a,b]=d.fighters;
  b.x=a.x+gap;
  return {d,a,b};
}
function run(d,frames,first={},defense={}) {
  const events=[];
  for(let i=0;i<frames;i++)events.push(...d.step(i?{}:first,defense));
  return events;
}

for(const id of ['zoe','scarlett7','tony','seer','steve']){
  const {d,a,b}=fight(id);
  const {cd}=FightGuide[id].power;
  a.hp-=20;
  a.cd=120;
  a.orbits=1;
  d.step({parry:true});
  assert.equal(a.route,'P');
  assert.equal(a.powerCD,cd);
  assert.equal(a.cd,119);
  const events=run(d,60);
  assert.equal(events.filter(e=>e.type==='hit').length,id==='scarlett7'?3:1);
  assert(a.orbits>=1);
  if(id==='scarlett7')assert.equal(a.orbits,3);
  if(id==='tony')assert.equal(a.hp,a.maxHp-12);
  d.step({parry:true});
  assert(!a.action);
  run(d,cd);
  d.step({parry:true});
  assert.equal(a.route,'P');
  assert.equal(b.silence,0);
}

for(const [id,key,status,frames] of [
  ['zoe','parry','bind',90],['tony','parry','daze',32],['seer','parry','mute',120],
  ['leoni','special','mute',90],['yang','special','bind',60],['james','special','daze',40]
]){
  for(const guard of [false,true]){
    const {d,b}=fight(id);
    // Test a successful guard independently of the blade break roll.
    const random=Math.random;
    let events;
    try {
      if(guard)Math.random=()=>.5;
      events=run(d,40,{[key]:true},{guard});
    } finally { Math.random=random; }
    const e=events.find(e=>e.type===status);
    if(guard)assert(!e&&!b[status]);
    else assert(e.owner===1&&e.duration===frames);
    run(d,frames);
    assert.equal(b[status],0);
  }
}

// Mute disables powers, L and U without taking away ordinary actions.
for(const key of ['light','heavy','jump','right']){
  const {d,a}=fight('seer');
  a.energy=100;a.mute=60;
  d.step({special:true,ultimate:true,parry:true,[key]:true});
  assert.equal(a.pose,key==='right'?'walk':key);
  assert(!a.cd&&!a.powerCD&&a.energy===100);
}
for(const [id,key] of [['x','special'],['pan','special'],['lee','parry'],['leoni','ultimate']]){
  const {d,a}=fight(id,'pan',200);
  a.energy=100;a.bind=100;
  const x=a.x;
  const events=run(d,74,{[key]:true,right:true,jump:true});
  assert.equal(a.x,x);
  assert(!events.some(e=>['jump','blink','slip'].includes(e.type)));
  assert.equal(events.some(e=>e.type==='attack'),key!=='parry');
}

// A held jump cannot escape a bind. A fresh tap on recovery must work.
for (const early of [true,false]) {
  const {d,a}=fight('pan');
  a.bind=2;
  d.step({jump:early});
  assert.equal(a.jumpTap,0);
  d.step({jump:true});
  assert.equal(a.bind,0);
  assert.equal(a.pose==='jump',!early);
}

// The knee remains available while reloading. Airborne K still fires.
for(const reload of [0,50]){
  const {d,a}=fight('nikolaos');
  a.reload=reload;
  const events=run(d,25,{heavy:true});
  assert(events.some(e=>e.type==='hit'&&e.variant==='knee'));
  assert(!events.some(e=>e.type==='fire'));
  assert.equal(a.ammo,a.mag);
}
{
  const {d,a}=fight('nikolaos');
  d.step({jump:true});
  assert.equal(run(d,25,{heavy:true}).filter(e=>e.type==='fire').length,3);
  assert.equal(a.ammo,a.mag-3);
}

for(const [id,units] of [['zoe',5],['leo',3],['pan',4]]){
  const {d,a,b}=fight(id,id);
  const {damage}=run(d,20,{light:true}).find(e=>e.type==='hit');
  assert.equal(a.energy,Math.ceil(damage*1.45)*units/10);
  assert.equal(b.energy,Math.ceil(damage*1.05)*units/10*(id==='zoe'?2:1));
}
const orbit=fight('seer');
run(orbit.d,79);
assert.equal(orbit.a.orbits,0);
orbit.d.step();
assert.equal(orbit.a.orbits,1);
console.log('Power checks passed');
