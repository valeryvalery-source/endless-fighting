// node tests/mugen-lords.cjs
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const file of ['route','bestiary','predators','squad','supply','locker','styles','melee','ranged','core','arena','arena-view','run','atlas'])
  require('../mugen/'+file+'.js');

function start(id){
  const g=new MugenRun(['pan','sample','jessie']);
  g.seed=860+id;
  assert(g.selectNode(g.chart[0][0]));
  if(id>=0)g.node.boss=null;
  g.index=g.room.count-1;g.enter();g.nextScene();
  for(const [i,h] of g.heroes.entries())Object.assign(h,{x:502-i*36,z:i===0?0:i*92-52,inv:9999});
  return g;
}
// Exercise actual world coordinates projected by every articulated rig.
// A rotated guardian exposes different geometry even with a fixed camera.
function mesh(m){
  const edges=[];
  function vertex(x,y){assert(Number.isFinite(x+y));edges.push(x,y)}
  const c={moveTo:vertex,lineTo:vertex,fillRect:vertex,save(){},restore(){},
    beginPath(){},closePath(){},fill(){},stroke(){}};
  MugenArenaView.model(c,m,{x:300,y:200},(x,z,h)=>({x:300+z,y:200-h,depth:x-300}),87,false);
  assert(edges.length>300);
  return edges.join(',');
}
const rigs=new Set(),signatures=new Set(),all=new Set();
for(let i=0;i<10;i++){
  const g=start(i),b=g.mobs[0],a=g.arena,p=g.player;
  assert.equal(b.lord,i);
  assert.equal(new MugenRun(g.ids,structuredClone(g.entry)).mobs[0].lord,i);
  const front=mesh(b);
  rigs.add(front);assert.notEqual(front,mesh({...b,heading:1.12}));
  const hand=new Set(),patterns=new Set();
  for(let k=0;k<64;k++){
    const card=a.choose(b,p,g.heroes);
    assert.equal(card.lord,i);hand.add(card.id);
    const enemy={...b,card,rethink:0,age:0,approach:0,follow:false};
    const phases=[];
    // No side channel that merely describes a route. Run the real enemy AI
    // through approach, first attack, recovery and the second telegraph.
    for(let n=0;n<360&&enemy.card;n++){
      const pending=enemy.tell;
      a.enemy(enemy);
      assert(Number.isFinite(enemy.x+enemy.z+enemy.heading));
      assert(Math.hypot(enemy.x-520,enemy.z)<314.001);
      if(!pending&&enemy.tell){
        const v=enemy.plan;
        assert(v.zones.length>0&&v.wind>=22);
        assert.equal(v.card,card.id);
        assert.equal(v.follow,phases.length===1);
        assert(v.zones.every(s=>Number.isFinite(s.x+s.z+s.yaw+s.width+s.reach)));
        phases.push(v.zones);
        if(v.move===7&&v.follow)signatures.add(JSON.stringify(MugenArena.geometry(b,p,g.heroes,7,true).zones));
      }
    }
    assert.equal(phases.length,2);
    assert(!enemy.card);
    patterns.add(JSON.stringify(phases));all.add(JSON.stringify(phases));
    g.effects.length=a.pulses.length=0;
    Object.assign(b,{lastOpen:card.open,lastFinish:card.finish});
  }
  assert.equal(patterns.size,64);
  assert.equal(hand.size,64);
  assert(a.choose(b,p,g.heroes));
  assert.equal(b.hand.length,63);
}
assert.equal(rigs.size,10);
assert.equal(all.size,640);
assert.equal(signatures.size,10);
{
  const g=start(2),a=g.arena,p=g.player,m=g.mobs[0];
  for(const elapsed of [6,5]){
    Object.assign(p,{stamina:52,rushCD:105,evasion:24,dash:24-elapsed,inv:8});
    a.wind(m,p,'rush');a.hit(m);
    assert.equal(p.stamina,elapsed<6?64:52);
    assert.equal(p.rushCD,elapsed<6?0:105);
  }
}
{
  const g=start(7),a=g.arena,p=g.player,m=g.mobs[0];
  // The double annulus has a real safe centre and a gap between rings.
  const eclipse=MugenArena.geometry(m,p,g.heroes,7,true);
  for(const [d,hit] of [[28,false],[90,true],[155,false],[240,true],[303,false]])
    assert.equal(a.inside(eclipse,{x:m.x-d,z:m.z}),hit);
  p.x=m.x-65;p.z=m.z;p.heading=0;p.guard=true;p.guardAge=2;p.inv=0;
  m.card=MugenArena.hands[7][0];m.approach=150;m.follow=false;
  a.pattern(m,p,g.heroes);a.hit(m);
  assert(!m.card&&m.exposed>=66&&p.hp===p.maxHp);
  m.card=MugenArena.hands[7][1];a.pattern(m,p,g.heroes);
  g.damage(p,m,10,{poiseDamage:999});
  assert(!m.plan&&!m.card&&m.broken);
  g.attackRate=3;
  a.wind(m,p,'lunge');assert.equal(m.tell,22);
}
{
  const g=start(-1),a=g.arena,m=g.mobs[0],p=g.player;
  assert.equal(m.rival,'zhou');
  m.cycle=2;m.rethink=0;a.enemy(m);
  const centre={x:p.x,z:p.z};
  const safe={x:p.x+48,z:p.z};
  for(let i=0;i<3;i++){
    const v=m.plan;
    assert.equal(v.wave,i);
    assert.equal(v.kind,'ice');
    assert(v.zones.length>=34);
    assert.equal(a.inside(v,centre),i!==1);
    assert(!a.inside(v,safe));
    // A step to the safe lane, an iframe, then a failed dodge.
    p.inv=i===1?8:0;
    p.x=i===0?safe.x:i===1?centre.x+48:centre.x;
    p.z=i===1?centre.z+48:centre.z;
    assert.equal(a.inside(v,p),i>0);
    m.tell=1;a.enemy(m);
    assert.equal(p.hp===p.maxHp,i<2);
  }
  assert(!m.plan&&m.exposed>0);
}
console.log('Ten projected rigs, 640 distinct tactical sequences, parry, posture break, rings and three ice curtains passed.');
