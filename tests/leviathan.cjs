// Run with node tests/leviathan.cjs
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function setup(side=0,foe='pan',gap=112) {
  const d=side?new Duel(foe,'leoni',0,6):new Duel('leoni',foe,0,6);
  const a=d.fighters[side],b=d.fighters[1-side];
  a.energy=100;
  b.x=a.x+gap*a.face;
  const step=(keys={},other={})=>side?d.step(other,keys):d.step(keys,other);
  return {d,a,b,step};
}

// Check actual movement between turns as well as damage and VFX cues.
function perform({d,a,b,step},moves=new Map([[0,{ultimate:true}]])) {
  const hits=[],beats=[];
  let home,dir,previous;
  for(let i=0;i<240;i++) {
    const events=step(moves.get(i));
    for(const e of events) {
      if(e.type==='hit')hits.push(e);
      if(e.type==='haul')beats.push(e);
    }
    const k=a.action?.time;
    if(k===18) {
      home=previous=b.x;
      dir=a.action.haul.dir;
    }
    if(k>=18&&k<=123) {
      assert(!a.platform&&!b.platform);
      assert(a.x>=80&&a.x<=560&&b.x>=80&&b.x<=560);
      assert.equal(a.y,303);
      assert.equal(b.haulFrame,k);
      assert.equal(b.hauled,k<123);
      assert(b.y>=160&&b.y<=303);
      if(k===110)assert.equal(b.y,160);
      if(k===123)assert.equal(b.y,303);
    }
    if(k>18&&k<=90) {
      const sign=Math.ceil((k-18)/12)%2?dir:-dir;
      assert.equal(b.y,303);
      assert(Math.abs((b.x-a.x)*a.face-45)<1e-8);
      if(b.x!==previous)assert.equal(Math.sign(b.x-previous),sign);
      previous=b.x;
    }
  }
  assert.deepEqual(beats.map(e=>e.phase),['seize',...Array(6).fill('scrape'),'toss','fish','quake']);
  beats.slice(1,7).forEach((e,i)=>{
    assert.equal(e.leg,i+1);
    assert.equal(e.dir,i%2?-dir:dir);
    assert.equal(e.x,i%2?home:home+188*dir);
  });
  assert.equal(hits.filter(e=>e.move==='ultimate').length,9);
  assert.equal(hits.at(-1).combo,hits.length);
  assert(hits.at(-1).finisher);
  assert(!a.action&&!b.hauled&&!b.haulFrame&&!b.stun&&!b.juggleLock);
  assert.equal(b.y,303);
  assert.equal(d.winner,null);
  return hits;
}

for(const side of [0,1]) {
  for(const id of Object.keys(FightGuide)) {
    const fight=setup(side,id);
    perform(fight);
    assert.equal(fight.b.maxHp-fight.b.hp,37);
  }
  for(const edge of [22,618]) {
    const fight=setup(side,'james');
    const {a,b,d}=fight;
    d.enablePlatforms();
    a.x=edge===22?(side?66:22):(side?618:574);
    b.x=a.x+44*a.face;
    perform(fight);
  }
  const deck=setup(side);
  deck.d.enablePlatforms();
  const p=deck.d.platform;
  for(const f of deck.d.fighters) {
    f.x=p.x-22*f.face;f.y=p.y;f.platform=p;
  }
  perform(deck);
  const air=motionDemo('leoni');
  if(side)for(const [t,v] of air)air.set(t,{...v,left:v.right,right:v.left});
  assert(perform(setup(side,'pan',44),air).at(-1).airSuper);
}

for(const reason of ['miss','block','parry','counter','armor','bind']) {
  const {a,b,step}=setup(0,reason==='armor'?'james':'pan',reason==='miss'?285:44);
  if(reason==='bind')a.bind=60;
  b.energy=100;
  const events=[];
  for(let i=0;i<60;i++)events.push(...step({ultimate:i===0},{
    guard:reason==='block',parry:reason==='parry'&&i===9,
    ultimate:reason==='counter'&&i===7,special:reason==='armor'&&i===0
  }));
  assert(!events.some(e=>e.type==='haul'),reason);
  assert(!a.action&&!b.hauled&&!b.haulFrame);
  if(reason==='block'||reason==='parry')assert(events.some(e=>e.type===reason));
  if(reason==='counter')assert(events.some(e=>e.type==='interrupt'));
  if(reason==='armor')assert(events.some(e=>e.owner===0&&e.type==='hit'&&!e.stun));
}

// A delayed interruption during a pass or high in the air frees the victim.
for(const stop of [57,109]) {
  const {d,a,b,step}=setup();
  const events=[];
  for(let i=0;i<185;i++) {
    events.push(...step({ultimate:i===0}));
    if(a.action?.time===stop) {
      assert(b.hauled);
      d.stagger(a,18,-1);
      assert(!b.hauled&&!b.haulFrame);
    }
  }
  assert(events.some(e=>e.phase==='scrape')&&!events.some(e=>e.phase==='quake'));
  assert(!b.stun&&b.y===303&&!b.juggleLock);
  step({jump:true},{jump:true});
  assert(a.y<303&&b.y<303);
}

for(const ko of [true,false]) {
  const {d,a,b,step}=setup();
  if(ko)b.hp=9;
  for(let i=0;i<180;i++) {
    step({ultimate:i===0});
    if(!ko&&a.action?.time===110)d.finish(1);
  }
  assert.equal(d.winner,ko?0:1);
  assert(!a.action&&!b.hauled&&!b.haulFrame&&b.y===303);
}

{
  const d=new TrainingDuel('leoni'),[a,b]=d.fighters;
  perform({d,a,b,step:keys=>d.step(keys)});
  assert.equal(d.stats.bestHits,9);
  assert.equal(d.stats.bestDamage,37);
  assert.equal(b.x,d.home);
}
{
  const random=Math.random;
  try {
    Math.random=()=>.5;
    const d=new Duel('pan','leoni',6,6),[b,a]=d.fighters;
    b.x=a.x-112;a.energy=100;
    const events=[];
    for(let i=0;i<165;i++)events.push(...d.step());
    assert(events.some(e=>e.owner===1&&e.phase==='quake'));
  } finally {Math.random=random}
}
console.log('Leviathan Quake checks passed');
