// Run with node tests/beast.cjs. An empty stretch of arena avoids impact
// freeze when measuring the transformation clock.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
const press={ultimate:true};
function match(side=0) {
  const d=new Duel('james','james');
  const a=d.fighters[side],b=d.fighters[1-side];
  a.energy=100;
  const step=keys=>side?d.step({},keys):d.step(keys);
  function run(n,keys={}) {
    const events=[];
    for(let i=0;i<n;i++)events.push(...step(keys));
    return events;
  }
  return {a,b,d,run,step};
}

for(const side of [0,1]){
  const {a,b,d,step,run}=match(side),normal=b.s.speed;
  run(14,press);
  assert(!a.beast&&a.energy===0);
  assert(step(press).some(e=>e.type==='beast'&&e.active&&e.owner===side));
  assert.equal(a.beast,1);
  assert.equal(a.s.speed,normal*1.25);
  assert.equal(b.s.speed,normal);
  run(59,press);
  assert(!a.action&&a.beast&&!b.beast);
  assert.equal(a.hp,a.maxHp);
  assert(step(press).some(e=>e.type==='drain'&&e.amount===6));
  const x=a.x;
  step({right:true});
  assert(Math.abs(a.x-x-normal*1.25)<1e-6);
  step({jump:true});
  assert(a.y<303&&a.beast);
  run(58);
  assert.equal(a.hp,a.maxHp-12);
  // Stop during freeze and hitstun. The U edge survives the pause, and
  // keeping it held cannot immediately spend another full meter.
  d.stagger(a,16,0);
  a.energy=100;
  d.freeze=3;
  const age=a.beast;
  run(3,press);
  assert.equal(a.beast,age);
  assert(step(press).some(e=>e.type==='beast'&&!e.active&&e.reason==='cancel'));
  run(70,press);
  assert(!a.beast&&!a.action&&a.energy===100);
  assert.equal(a.hp,a.maxHp-12);
  assert.equal(a.s.speed,normal);
}

function jab(active,gap) {
  const {a,b,step,run}=match();
  if(active)run(35,press);
  b.x=a.x+gap;
  step({light:true});
  run(14);
  return b.maxHp-b.hp;
}
assert.equal(jab(false,44),7);
assert.equal(jab(true,44),10);
assert.equal(jab(false,80),0);
assert.equal(jab(true,80),10);

{
  const {a,d,run,step}=match();
  a.hp=10;
  const events=run(150,press);
  assert.deepEqual(events.filter(e=>e.type==='drain').map(e=>e.amount),[6,3]);
  assert(events.some(e=>e.type==='beast'&&!e.active&&e.reason==='empty'));
  assert.equal(a.hp,1);
  assert(!a.beast&&d.winner===null);
  step({});
  a.energy=100;
  run(40,press);
  assert(!a.action&&!a.beast&&a.energy===100);
}

{
  const {a,b,d,run}=match();
  run(9,press);
  d.stagger(a,15,0);
  run(60);
  assert(!a.beast&&a.hp===a.maxHp);
  a.energy=100;
  run(35,press);
  assert(a.beast);
  d.finish(0);
  assert(!a.beast&&a.s.speed===b.s.speed);
  assert.equal(match().a.beast,0);
}

// Clash resolution runs before time 14's pulse. After the pulse, an
// interrupt cuts the remaining pose but cannot undo the transformation.
for(const side of [0,1])for(const at of [0,13,14,15,31,32]) {
  const d=side?new Duel('zoe','james'):new Duel('james','zoe');
  const a=d.fighters[side],b=d.fighters[1-side];
  a.energy=b.energy=100;
  const events=[];
  for(let t=0;t<=at;t++) {
    const cast=t===0?press:{},counter=t===at?press:{};
    events.push(...(side?d.step(counter,cast):d.step(cast,counter)));
  }
  assert.equal(events.some(e=>e.type==='interrupt'&&e.owner===side),at<32);
  assert.equal(events.some(e=>e.type==='beast'&&e.active),at>14);
  assert.equal(!!a.beast,at>14);
  assert.equal(b.route,'U');
}

{
  const {a,b,d,run}=match();
  run(40,press);
  d.step();
  b.energy=100;
  const events=d.step(press,press);
  assert(!a.beast&&b.route==='U');
  assert(!events.some(e=>e.type==='interrupt'));
}

{
  const d=new TrainingDuel('james'),[a]=d.fighters;
  const events=[];
  for(let i=0;i<110;i++)events.push(...d.step(press));
  assert(events.some(e=>e.type==='hit'&&e.finisher));
  assert.equal(a.hp,a.maxHp-6);
  d.step();
  d.step(press);
  assert(!a.beast&&a.hp===a.maxHp);
}

{
  // The AI uses the same toggle to preserve health at low HP.
  const random=Math.random;
  try {
    Math.random=()=>.5;
    const d=new Duel('pan','james',6),[a,b]=d.fighters;
    b.x=a.x+100;b.energy=100;
    for(let i=0;i<50;i++)d.step();
    assert(b.beast);
    b.hp=24;
    for(let i=0;i<5;i++)d.step();
    assert(!b.beast&&b.hp===24);
  } finally { Math.random=random; }
}
console.log('Super Gorilla checks passed');
