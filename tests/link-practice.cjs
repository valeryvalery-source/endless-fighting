// Run with node tests/link-practice.cjs. Only the player supplies inputs.
// The practice dummy must provide its own jab for Pan's parry.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

const heroes=Object.keys(FightGuide).sort();
assert.equal(heroes.length,20);
assert.deepEqual(Object.keys(LinkReplays).sort(),heroes);
assert.deepEqual(Object.keys(SkillLinks).sort(),heroes);

for(const id of heroes) {
  // Match game.js beginRound() with the link pinned at the default distance.
  const duel=new TrainingDuel(id);
  const [actor,dummy]=duel.fighters;
  duel.linkPractice=true;
  actor.x=duel.home-LinkReplays[id][0];
  if(id==='tony')actor.hp-=30;
  if(id==='nikolaos')actor.ammo-=4;

  const events=[];
  const start=id==='pan'?79:0;
  for(let tick=0;tick<=225;tick++) {
    const [keys]=linkInputs(id,tick-start);
    events.push(...duel.step(keys));
    assert.equal(dummy.hp,dummy.maxHp,id+' dummy health');
    assert.equal(actor.energy,100,id+' training meter');
    assert(Number.isFinite(actor.x+actor.y+dummy.x+dummy.y),id);
  }
  const linked=events.filter(e=>e.type==='link');
  assert.equal(linked.length,1,id+' must trigger one link in practice');
  const [link]=linked;
  assert.equal(link.id,id);
  assert.equal(link.name,SkillLinks[id].name[0]);
  assert.equal(link.owner,actor.side);
  assert.equal(link.target,dummy.side);
  const hits=events.filter(e=>e.owner===actor.side && e.type==='hit');
  assert(hits.length && duel.stats.total>0,id+' must damage the dummy');
  assert.equal(duel.stats.total,events.filter(e=>e.owner===actor.side && ['hit','tickDamage'].includes(e.type)).reduce((sum,e)=>sum+e.damage,0),id+' training stats');

  if(id==='pan') {
    const parry=events.find(e=>e.type==='parry' && e.owner===actor.side);
    assert(parry && events.indexOf(parry)<events.indexOf(link));
    assert(hits.some(e=>e.kind==='rift'));
  } else {
    assert(!events.some(e=>e.owner===dummy.side && e.type==='attack'),id+' dummy must stay passive');
  }
  if(id==='tony')assert.equal(actor.hp,actor.maxHp-28);
  if(id==='nikolaos')assert.equal(actor.ammo,actor.mag-1);
}

// The jab is exclusive to unguarded link practice, even after several cycles.
for(const practice of [false,true]) {
  const duel=new TrainingDuel('pan');
  duel.linkPractice=practice;
  duel.blocking=practice;
  for(let tick=0;tick<=225;tick++) {
    const events=duel.step(linkInputs('pan',tick-79)[0]);
    assert(!events.some(e=>e.type==='link'||(e.owner===1 && e.type==='attack')));
  }
}
console.log('All '+heroes.length+' training dummy skill links passed');
