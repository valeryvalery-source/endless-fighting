// Run with node tests/priority.cjs. No DOM or cinematic timing required.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
const U={ultimate:true};
function match(left,right){
  const d=new Duel(left,right);
  for(const f of d.fighters)f.energy=100;
  return d;
}

// Commit both inputs first. Equal-tier ties consume both meters, otherwise
// only the surviving super starts a cinematic. Test all ordered pairs.
for(const [left,a] of Object.entries(FightGuide))for(const [right,b] of Object.entries(FightGuide)){
  for(const later of [-1,0,1]){
    const d=match(left,right);
    if(later!==-1)d.step(later===1?U:{},later===0?U:{});
    const events=d.step(later===1?{}:U,later===0?{}:U);
    const winner=(a.system==='orbit')===(b.system==='orbit')?later:a.system==='orbit'?0:1;
    const interrupts=events.filter(e=>e.type==='interrupt');
    assert.equal(interrupts.length,winner===-1?2:1);
    assert.equal(events.filter(e=>e.type==='attack').length,Number(winner!==-1&&(winner===later||later===-1)));
    for(const f of d.fighters){
      assert.equal(f.energy,0);
      assert.equal(f.route==='U',f.side===winner);
      if(f.side!==winner){
        const e=interrupts.find(e=>e.owner===f.side);
        assert(e.attacker===1-f.side&&e.tie===(winner===-1));
        assert(f.pose==='hurt'&&!f.action&&f.stun===e.duration);
      }
    }
  }
}

// Interrupt before hit collection, even on the first active frame or after
// a projectile has detached. No lingering field, truck, ball or salvo.
for(const [id,frame] of [['yang',12],['river',23],['lee',43],['sample',28],['leo',16],['jessie',16]]){
  const d=match(id,'zoe'),[a,b]=d.fighters;
  if(id==='yang')b.x=a.x+44;
  for(let t=0;t<frame;t++)d.step(t?{}:U);
  if(id!=='yang')assert(d.projectiles.length);
  const events=d.step({},U);
  assert(events.some(e=>e.type==='interrupt'&&e.owner===0));
  assert(!d.projectiles.length&&!a.action);
  for(let t=0;t<120;t++)events.push(...d.step());
  assert(!events.some(e=>e.type==='hit'&&e.owner===0));
  assert(events.some(e=>e.type==='hit'&&e.owner===1&&e.finisher));
}

// A cancelled super cannot heal or transform on the interruption frame.
for(const [id,frame] of [['nikolaos',8],['tony',8],['james',14]]){
  const d=match(id,'zoe'),[a]=d.fighters;
  a.hp-=30;
  for(let t=0;t<frame;t++)d.step(t?{}:U);
  const events=d.step({},U);
  assert(events.some(e=>e.type==='interrupt'&&e.owner===0));
  assert(!a.beast&&a.hp===a.maxHp-30);
}

// An unrelated, already deployed trap survives the owner's cancelled super.
{
  const d=match('leo','leoni'),[a,b]=d.fighters;
  b.x=a.x+62;
  for(let t=0;t<100&&!d.projectiles.some(p=>p.kind==='trap');t++)
    d.step(...linkInputs('leo',t));
  assert(d.projectiles.some(p=>p.kind==='trap'));
  for(let t=0;t<80&&!d.projectiles.some(p=>p.kind==='bullet');t++)
    d.step(U,{right:true});
  assert(d.projectiles.some(p=>p.kind==='bullet'&&p.route==='U'));
  assert(d.step({},U).some(e=>e.type==='interrupt'&&e.owner===0));
  assert.deepEqual(d.projectiles.map(p=>p.kind),['trap']);
}

// A late projectile can outlive its owner’s recovery. Interrupt the old
// projectile without cancelling the next independent attack.
{
  const d=match('pan','lee'),[a,b]=d.fighters;
  a.x=24;b.x=616;b.wakeup=130;
  for(let t=0;t<=68;t++)d.step(t?{}:U);
  assert(!a.action&&d.projectiles.some(p=>p.kind==='rift'));
  const events=d.step({light:true},U);
  assert(events.some(e=>e.type==='interrupt'&&e.duration===0));
  assert(!d.projectiles.length&&a.route==='J'&&b.route==='U');
}

// An orbit ultimate only disrupts an ordinary armored attack upon contact.
{
  const d=match('seer','river'),[a,b]=d.fighters;
  b.x=a.x+44;
  for(let t=0;t<14;t++)d.step(t?{}:U,{special:t===12});
  assert(b.route==='L'&&b.action.time<b.action.def.armorTo);
  const events=d.step();
  assert(events.some(e=>e.type==='hit'&&e.stun>0));
  assert(!b.action&&b.pose==='hurt');
}

// Air pursuit remains a true combo. Repeated ultimate input during hitstun
// cannot evade the finisher or leave a stale lock after recovery.
{
  const d=match('yang','seer'),[a,b]=d.fighters,moves=motionDemo(a.id);
  b.x=a.x+44;
  let air=false,finished=false;
  // The finisher clears by tick 239 including hitstop. Inspect recovery
  // before the independent orbiting blade can strike (earliest tick 264).
  for(let t=0;t<250;t++){
    const events=d.step(moves.get(t),air&&!finished&&b.stun>1?U:{});
    if(events.some(e=>e.type==='attack'&&e.airSuper))air=true;
    if(events.some(e=>e.type==='hit'&&e.airSuper&&e.finisher))finished=true;
    assert(!events.some(e=>e.type==='interrupt'));
  }
  assert(finished&&!b.daze&&!b.stun&&!b.juggleLock&&!a.pursuit);
}
// A lit counter button means the defender can actually start a super.
{
  const d=match('pan','lee'),[a,b]=d.fighters;
  assert(d.canCounter(b,a));
  for(const state of [{stun:8},{block:8},{held:{guard:true}},{grabbed:true},
    {carry:'crate'},{mute:8},{silence:8},{energy:99},{y:200}])
    assert(!d.canCounter({...b,...state},a));
  assert(d.canCounter({...b,y:200,platform:{}},a));
  assert(!d.canCounter(b,{...a,system:'orbit'}));
  d.step({}, {special:true});
  assert(b.action&&!d.canCounter(b,a));
}
console.log('Super priority checks passed');
