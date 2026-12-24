// Run with node tests/particles.cjs. Check both facing directions.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
// The two melee lights do not emit a three-particle volley.
const melee={steve:'snap',zoe:'gloveJab'};
const ids=Object.keys(FightGuide).filter(id=>FightGuide[id].system==='orbit'&&!melee[id]);
assert.deepEqual(ids.sort(),['scarlett7','seer','tony']);
for(const id of Object.keys(melee))assert.equal(FightGuide[id].system,'orbit');
function match(id,side=0,gap=145){
  const d=side?new Duel('pan',id):new Duel(id,'pan');
  const a=d.fighters[side],b=d.fighters[1-side];
  b.x=a.x+gap*a.face;
  const step=(keys={},guard={})=>side?d.step(guard,keys):d.step(keys,guard);
  return {d,a,b,step};
}

for(const id of Object.keys(melee))for(const side of [0,1])for(const guard of [false,true])for(const gap of [44,145]){
  const {step}=match(id,side,gap),events=[];
  for(let t=0;t<40;t++)events.push(...step({light:t===0},{guard}));
  assert(!events.some(e=>e.type==='fire'||e.throughGuard));
  const contacts=events.filter(e=>e.type==='block'||e.type==='hit');
  assert.equal(contacts.length,Number(gap===44));
  for(const e of contacts){
    assert.equal(e.type,guard?'block':'hit');
    assert.equal(e.variant,melee[id]);
    if(guard)assert.equal(e.stun,0);
    else assert(e.stun>0);
  }
}

for(const id of ids)for(const side of [0,1]){
  const start=id==='seer'?6:5;
  for(const gap of [44,145,205,240])for(const guard of [false,true]){
    const {d,a,b,step}=match(id,side,gap);
    const fires=[],hits=[];
    for(let t=0;t<55;t++){
      for(const e of step({light:t===0},{guard})){
        if(e.type==='fire') {
          assert.equal(e.kind,'particle');
          assert.equal(e.index,fires.length);
          assert.equal(e.x,a.x+34*a.face);
          fires.push(t);
        }
        if(e.type==='hit')hits.push(e);
        assert(e.type!=='guardBreak'&&e.type!=='block');
      }
      if(guard)assert(b.pose==='guard'&&!b.stun&&!b.block);
      for(const p of d.projectiles){
        assert.equal(p.vx,a.face*9);
        assert.equal(p.y,p.startY);
        assert(Math.abs(p.x-a.x)<=205);
      }
    }
    assert.deepEqual(fires,[start,start+3,start+6]);
    assert.equal(d.projectiles.length,0);
    assert.equal(hits.length,gap>220?0:3);
    const each=guard?1:2;
    assert.equal(b.hp,b.maxHp-each*hits.length);
    assert.equal(a.orbits,hits.length?1:0);
    assert.equal(a.energy,hits.length?(guard?1:1.5):0);
    assert.equal(b.energy,hits.length?(guard?1.6:2.4):0);
    for(const [i,e] of hits.entries()){
      assert.equal(e.owner,side);
      assert.equal(e.kind,'particle');
      assert.equal(e.index,i);
      assert.equal(e.damage,each);
      assert.equal(e.throughGuard,guard);
      assert.equal(e.combo,i+1);
      assert.equal(e.stun,0);
    }
  }

  // Each successful volley can link into the next. A continued guard
  // still protects against the non-particle finisher.
  for(const guard of [false,true]){
    const {step}=match(id,side,44),events=[];
    for(let t=0;t<95;t++)events.push(...step({light:t===0||t===10,heavy:t===20},{guard}));
    assert.equal(events.filter(e=>e.kind==='particle'&&e.type==='hit').length,6);
    assert(events.some(e=>e.route==='JJK'&&e.type===(guard?'block':'hit')));
  }
  {
    const {step}=match(id,side,130),events=[];
    for(let t=0;t<100;t++)events.push(...step({light:t<49}));
    assert.deepEqual(events.filter(e=>e.type==='fire').map(e=>e.route),
      ['J','J','J','JJ','JJ','JJ','JJJ','JJJ','JJJ']);
    assert.equal(events.filter(e=>e.type==='hit').length,9);
  }

  // Interruption stops the two shots still in the hand, but not the
  // one in flight. Its impact cannot connect a newer action.
  {
    const {d,a,step}=match(id,side,191),events=[];
    for(let t=0;t<40;t++){
      if(t===start+1)d.stagger(a,6,0);
      const tick=step({light:t===0||t===start+9});
      if(tick.some(e=>e.type==='hit')&&!events.some(e=>e.type==='hit'))
        assert(a.action&&!a.action.connected);
      events.push(...tick);
    }
    assert.equal(events.filter(e=>e.type==='fire').length,4);
    assert(events.some(e=>e.type==='hit'));
  }
}

// A held shield can be pierced for the last point. Timed parries are
// still distinct from guard and send a particle back to its caster.
{
  const {b,step,d}=match('tony');
  b.hp=1;
  for(let i=0;i<40;i++)step({light:i===0},{guard:true});
  assert.equal(d.winner,0);
}
{
  const {step}=match('scarlett7',0,100),events=[];
  for(let i=0;i<50;i++)events.push(...step({light:i===0},{parry:i===10,guard:true}));
  assert(events.some(e=>e.type==='parry'&&e.kind==='particle'));
  assert(events.some(e=>e.type==='hit'&&e.kind==='particle'&&e.owner===1));
}

// A CPU fighter recognizes the medium-range option against a guard.
{
  const d=new Duel('pan','seer',6),[a,b]=d.fighters,random=Math.random;
  b.x=a.x+145;b.powerCD=150;
  const events=[];
  try {
    Math.random=()=>.3;
    for(let i=0;i<50;i++)events.push(...d.step({guard:true}));
  } finally {Math.random=random;}
  assert(events.some(e=>e.type==='hit'&&e.kind==='particle'&&e.owner===1&&e.throughGuard));
}
console.log('Orbit particle checks passed');
