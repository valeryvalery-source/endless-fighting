// Run with node tests/steel.cjs. Use real inputs at both ends of the arena.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
function match(id,side){
  const d=side?new Duel('lee',id):new Duel(id,'lee'),f=d.fighters[side],t=d.fighters[1-side];
  const tick=(keys={},other={})=>{
    while(d.freeze)d.step();
    return side?d.step(other,keys):d.step(keys,other);
  };
  return {d,f,t,tick};
}
for(const side of [0,1]){
  for(const [key,reach] of [['light',66],['heavy',77],['special',83]])for(const miss of [0,1]){
    const {f,t,tick}=match('pan',side);
    f.bind=60; // Test the blade tip alone, with step-in movement suppressed.
    t.x=f.x+f.face*(reach+t.s.width+miss);
    let hits=0;
    for(let i=0;i<40;i++)hits+=tick({[key]:i===0}).filter(e=>e.type==='hit').length;
    assert.equal(hits,1-miss,key);
  }
  {
    const {f,t,d,tick}=match('pan',side);
    f.energy=100;
    tick({ultimate:true});
    for(let i=1;i<=68;i++){
      tick();
      assert.equal(f.panArmor,i===68?180:0);
    }
    const hit=()=>d.impact({f:t,target:f,move:'heavy',route:'K',x:f.x,y:f.y-42,
      face:-f.face,power:{damage:10,push:9,stun:31,lift:4}});
    tick({heavy:true});
    const hp=f.hp;
    hit();
    assert(f.charging&&!f.stun&&!f.vx&&f.hp<hp);
    d.step();
    assert.equal(f.panArmor,179);
    for(let i=0;i<178;i++)tick({heavy:true});
    assert.equal(f.panArmor,1);
    tick({heavy:true});
    hit();
    assert(!f.charging&&f.stun&&f.vx);
  }
  {
    const {f,t,tick}=match('pan',side);
    f.energy=t.energy=100;
    tick({ultimate:true});
    tick({},{ultimate:true});
    for(let i=0;i<90;i++)tick();
    assert(!f.panArmor);
  }
  {
    const {d,f,t,tick}=match('yang',side);
    t.x=f.x+f.face*44;t.hp=t.maxHp=3000;
    const inputs={light:true,[side?'left':'right']:true};
    const hands=[],summons=[];
    for(let i=0;i<530&&summons.length<6;i++){
      const events=tick(inputs);
      if(events.some(e=>e.type==='attack'&&e.variant==='flick'))hands.push(f.action.hand);
      if(events.some(e=>e.type==='rapierReady')){
        assert(events.some(e=>e.route==='JJJ'&&e.type==='hit'));
        summons.push(i);
        assert.equal(f.rapiers.length,Math.min(summons.length,5));
        assert.equal(f.rapiers.at(-1).life,420);
        assert.equal(YangRapier.active(f),summons.length>=3);
      }
    }
    assert.equal(summons.length,6);
    assert(hands.length>=6&&hands.every((hand,i)=>!i||hand===-hands[i-1]));
    const life=f.rapiers.map(b=>b.life);
    assert.deepEqual(life,summons.slice(-5).map(i=>420-summons.at(-1)+i));
    while(d.freeze)d.step();
    assert.deepEqual(f.rapiers.map(b=>b.life),life);
    for(let i=1;i<=420;i++){
      tick();
      const count=life.filter(n=>n>i).length;
      assert.equal(f.rapiers.length,count);
      assert.equal(YangRapier.active(f),count>=3);
    }
    assert(!f.rapier&&!f.rapierBlock&&!f.rapierStrike);
    tick({light:true});
    assert.equal(f.variant,'jab');
  }
  for(const charge of [0,42]){
    const {d,f,t,tick}=match('yang',side);
    t.x=f.x+f.face*65;
    for(let i=0;i<3;i++)d.summonRapier(f);
    for(let i=0;i<=charge;i++)tick({heavy:true});
    assert(f.charging&&f.charge===charge/42);
    tick();
    assert.equal(f.variant,'flurry');
    const hits=[];
    for(let i=0;i<39;i++)hits.push(...tick().filter(e=>e.type==='hit'));
    assert.deepEqual(hits.map(h=>h.index),[0,1,2,3,4]);
    assert.equal(t.maxHp-t.hp,charge?29:17);
    assert.equal(f.rapiers.length,3);
  }
}
// One reward at the last contact of each named string. Blocked starters
// cannot grant a sword even when the final strike subsequently connects.
for(const {keys} of FightGuide.yang.combos){
  const d=new TrainingDuel('yang'),events=[];
  for(let i=0;i<100;i++){
    const key=({J:'light',K:'heavy',L:'special'})[keys[i/10]];
    events.push(...d.step(key?{[key]:true}:{}));
  }
  assert.deepEqual(events.filter(e=>e.type==='rapierReady').map(e=>e.route),[keys]);
}
{
  const d=new TrainingDuel('yang'),random=Math.random;
  try{
    Math.random=()=>.99;d.blocking=true;
    for(let i=0;i<45;i++){
      if(i===11)d.blocking=false;
      d.step({light:true});
    }
  }finally{Math.random=random}
  assert(!d.fighters[0].rapier);
}
// Linked K keeps its bind until the final thrust so no beat misses.
{
  const d=new TrainingDuel('yang'),[f,t]=d.fighters,events=[];
  for(let i=0;i<3;i++)d.summonRapier(f);
  for(let i=0;i<84;i++)events.push(...d.step(linkInputs('yang',i)[0]));
  assert.deepEqual(events.filter(e=>e.type==='hit').map(e=>e.route),['L','L','K','K','K','K','K']);
  assert.equal(events.filter(e=>e.type==='link').length,1);
  assert.equal(f.rapiers.length,4);
  assert(!t.bind);
}
// A mid-attack expiry changes the next move, never the remaining beats.
{
  const {d,f,t,tick}=match('yang',0);
  t.x=f.x+70;
  for(let i=0;i<3;i++)d.summonRapier(f);
  f.rapiers[0].life=10;
  tick({heavy:true});tick();
  const hits=[];
  for(let i=0;i<40;i++)hits.push(...tick().filter(e=>e.type==='hit'));
  assert.equal(hits.length,5);
  assert.equal(f.rapiers.length,2);
  tick({light:true});assert.equal(f.variant,'jab');
}
console.log('Pan reach, post-super armor, both sides, Yang confirmed strings, five timers and charged thrusts passed.');
