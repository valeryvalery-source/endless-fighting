// Run with node tests/daze.cjs. Use local versus so only daze consumes RNG.
const assert = require('node:assert/strict');
global.window = global;
require('../combat.js');

function fight(id, move, chance, { foe='pan', target, defend, detach } = {}) {
  const duel = new Duel(id, foe);
  const [a,b] = duel.fighters;
  a.energy = 100;
  b.x = a.x + (detach ? 360 : 44);
  Object.assign(b, target);
  const events = [];
  const random = Math.random;
  let rolls = 0;
  Math.random = () => { rolls++; return chance; };
  try {
    for (let t=0; t<240; t++) {
      const input = typeof move === 'string' ? { [move]:t===0 } : move.get(t);
      const frame = duel.step(input, defend?.(t));
      events.push(...frame);
      if (detach && duel.projectiles.some(p=>p.launched)) a.action = null;
      if (frame.some(e=>e.type==='daze')) assert.equal(b.daze,b.stunMax);
      if (b.daze) assert.equal(b.pose,'daze');
      else assert.notEqual(b.pose,'daze');
    }
  } finally {
    Math.random = random;
  }
  assert.equal(b.daze,0);
  const hits = events.filter(e=>e.type==='hit' && e.owner===0);
  const dazes = events.filter(e=>e.type==='daze' && e.owner===1);
  assert.equal(dazes.length,hits.filter(h=>h.dazed).length);
  return { rolls, hits, dazes, events };
}

for (const id of ['lee','river']) {
  for (const [move,limit] of [['heavy',.25], ['ultimate',.5]]) {
    const opts = { detach:move==='ultimate' };
    const success = fight(id,move,limit-.001,opts);
    const miss = fight(id,move,limit,opts);
    if(id==='lee' && move==='ultimate'){
      // The overhead truck now guarantees a 90-frame daze.
      for(const result of [success,miss]){
        assert.equal(result.rolls,0);
        assert.equal(result.dazes.length,1);
        assert.equal(result.hits[0].stun,90);
      }
      continue;
    }
    assert.equal(success.rolls,1);
    assert.equal(miss.rolls,1);
    assert.equal(success.dazes.length,1);
    assert.equal(miss.dazes.length,0);
    assert.equal(success.hits[0].stun,miss.hits[0].stun+12);
  }
  const air = fight(id,motionDemo(id),0);
  assert.deepEqual(air.hits.slice(0,3).map(h=>h.route),['M','AJ','AK']);
  assert.equal(air.rolls,id==='lee'?0:1);
  assert(air.hits.at(-1).finisher && air.hits.at(-1).dazed);
  const combo = fight(id,new Map([[0,{heavy:true}],[10,{light:true}]]),0);
  assert(combo.hits[0].dazed && combo.hits[1].route==='KJ');
}

for (const target of [{hp:1},{dazeCD:60}]) {
  assert.equal(fight('lee','heavy',0,{target}).rolls,0);
}
for (const [type,defend] of [['block',()=>({guard:true})],['parry',t=>({parry:t===8})]]) {
  const result = fight('river','heavy',0,{defend});
  assert(result.events.some(e=>e.type===type));
  assert.equal(result.events.some(e=>e.type==='daze'&&e.owner===0&&e.duration===30),type==='parry');
  assert.equal(result.rolls,0);
}
const armor = fight('river','heavy',0,{foe:'lee',target:{flurry:3,flurryTimer:108},defend:t=>({special:t===0})});
assert.equal(armor.hits[0].stun,0);
assert.equal(armor.rolls,0);
const third = fight('pan','light',1,{target:{dazeHits:2,dazeWindow:80}});
assert.equal(third.dazes.length,1);
assert.equal(third.rolls,0);
assert.equal(fight('pan','heavy',0).rolls,0);
console.log('Daze checks passed');
