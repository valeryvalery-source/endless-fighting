// node tests/mugen-arena.cjs
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const file of ['route','bestiary','predators','squad','supply','locker','styles','melee','ranged','core','arena','run','atlas'])
  require('../mugen/'+file+'.js');

function start(weapon='axe',id='pan',seed=849){
  const others=['pan','jessie','sample'].filter(k=>k!==id).slice(0,2);
  const g=new MugenRun([id,...others]);g.seed=seed;
  assert(g.depot.armBlade(0,weapon));
  assert(g.selectNode(g.chart[0][0]));
  assert(!g.arena);
  assert(g.objects.some(o=>o.kind==='valor'));
  g.index=g.room.count-1;g.enter();g.nextScene();
  assert(g.arena);
  return g;
}
{
  const g=start();
  // The reduction travels with player control, including on a forced tag.
  const cost=h=>{
    h.hp=h.maxHp;h.inv=0;
    g.hurt(h,20,h.x+10);
    return h.maxHp-h.hp;
  };
  const [a,b]=g.heroes;
  const normal=cost(a);
  assert.equal(cost(b),Math.round(.8*normal));
  g.swap(1,true);
  assert.equal(cost(b),normal);
  assert.equal(cost(a),Math.round(.8*normal));
  for(const h of g.heroes)h.hp=h.maxHp;
  g.stop='flight';g.finishScene(false,0,48);
  assert.deepEqual(g.heroes.map(h=>h.maxHp-h.hp),[13,16,13]);
}
for(const id of Object.keys(MugenGear.blades)){
  const g=start(id),h=g.player,slide=id==='knife';
  h.inv=0;
  g.step({dir:1,dash:true});
  assert.equal(h.slideT!=null,slide);
  assert.equal(h.rollT!=null,!slide);
  assert.equal(h.inv,slide?8:14);
  assert.equal(h.stamina,100-(slide?14:23+Math.floor(MugenGear.blades[id].weight*.6)));
  assert(!g.hurt(h,10,0));
  while(h.inv)g.step();
  assert(h.z>0&&h.dash>0);
  assert(g.hurt(h,10,0));
  assert.equal(h.dash,0);
  assert.equal(h.slideT,null);
  assert.equal(h.rollT,null);
}
{
  const g=start(),h=g.player,m=g.mobs[0];
  h.inv=0;h.stun=12;h.dizzy=5;
  const core=g.objects.find(o=>o.kind==='valor');
  h.x=core.x;h.z=core.z+50;g.devices({});
  assert(!h.hyper);
  h.z=core.z;g.devices({});
  assert(core.active&&h.hyper===300&&!h.stun&&!h.dizzy);
  assert(g.hurt(h,9,m.x,{attacker:m,dizzy:true}));
  assert(h.hp<h.maxHp&&!h.stun&&!h.drift&&!h.dizzy);
  for(let i=0;i<300;i++)g.move(h,{});
  assert(!h.hyper);
  g.devices({});assert(!h.hyper);
  assert(g.hurt(h,9,m.x,{attacker:m,dizzy:true})&&h.stun);
}
{
  const g=start(),p=g.player,m=g.mobs[0],a=g.arena;
  const from=p.x;
  for(let i=0;i<10;i++)g.step({jump:true});
  assert(p.x>from&&p.y===308);
  for(let i=0;i<10;i++)g.step({dir:-1});
  assert(p.z<0&&a.yaw>0);
  // A locked line can be sidestepped and a locked spell can be outrun.
  p.x=m.x-95;p.z=m.z;
  for(const k of ['lunge','rush','sweep','blast','cleave','rain']){
    a.wind(m,p,k);
    assert(a.inside(m.plan,p));
    assert(!a.inside(m.plan,{x:p.x,z:p.z+260}));
    assert.equal(m.plan.wind,m.tell);
  }
  p.inv=0;p.heading=0;
  a.wind(m,p,'rush');p.z+=80;
  a.hit(m);assert.equal(p.hp,p.maxHp);
  // Short parry, guard break, and poise break canceling a committed windup.
  p.z=m.z;p.x=m.x-64;p.guard=true;p.guardAge=7;p.stamina=20;
  a.wind(m,p,'sweep');a.hit(m);
  assert.equal(p.stamina,38);
  assert(m.exposed>=66&&p.hp===p.maxHp);
  p.inv=0;p.guardAge=21;
  assert(g.hurt(p,8,m.x,{frontal:true,heavy:true}));
  assert.equal(p.stamina,0);assert(!p.guard&&p.stun);
  a.wind(m,p,'cleave');
  const initial=m.hp;g.damage(p,m,100);
  const direct=initial-m.hp;
  g.damage(p,m,1,{poiseDamage:1000});
  assert(m.broken&&m.stun===61&&!m.plan&&!m.tell);
  const hp=m.hp;g.damage(p,m,100);
  assert(Math.abs(hp-m.hp-direct*1.35)<=1);
  m.stun=1;g.freeze=0;g.step();
  assert(!m.broken&&m.poise===m.maxPoise);
  const resumed=new MugenRun(g.ids,JSON.parse(JSON.stringify(g.entry)));
  assert(resumed.arena&&resumed.mobs[0].boss);
  assert.equal(resumed.player.meleeId,'axe');
}
for(const {id} of endlessCast.filter(h=>!h.versusOnly&&h.id!=='x')){
  const g=start('plasma',id),p=g.player,m=g.mobs[0];
  p.x=m.x;p.z=-67;
  p.energy=100;
  for(let i=0;i<235&&g.state==='run';i++){
    g.step({u:i===1,j:i>125,dir:i<40?1:-1});
    for(const h of [...g.heroes,...g.mobs,...g.shots]){
      assert(Number.isFinite(h.x+h.z+h.y),id+' coordinates');
    }
  }
}
{
  // Only the encounter version of Zhou gains the HP and direct damage bonus.
  const g=start(),b=g.mobs[0],p=g.player;
  assert.equal(b.rival,'zhou');
  assert.equal(b.maxHp,2016);
  const hurt=attacker=>{
    p.hp=p.maxHp;p.inv=0;
    g.hurt(p,20,b.x,{attacker});
    return p.maxHp-p.hp;
  };
  const base=MugenBeasts.rival('x');
  assert.equal(base.hp,1);
  const factor=1.55*(1+.04*(g.index/g.room.count));
  assert.equal(hurt(base),Math.round(20*factor));
  assert.equal(hurt(b),Math.round(30*factor));
  p.guard=true;p.guardAge=20;
  assert.equal(hurt(b),0);
}
{
  // The arena must leave its pre-existing guards alone and clean up portals,
  // avoid a wave after victory and never award kills for dismissed summons.
  const themes=new Set();
  for(let k=0;k<8;k++){
    const g=start();g.node.boss=null;g.node.theme=k;
    if(k===7)g.level=10;
    g.enter();g.nextScene();
    const a=g.arena,b=g.mobs[0],guard=g.mobs.slice(1);
    themes.add(g.room.theme);
    b.hp=Math.ceil(b.maxHp*.71);a.reinforce(b);
    assert(!a.call);
    b.hp=Math.floor(b.maxHp*.69);a.reinforce(b);
    assert.equal(a.call.pads.length,1);
    for(let t=1;t<72;t++)a.reinforce(b);
    assert.equal(g.mobs.length,guard.length+1);
    a.reinforce(b);
    const add=g.mobs.at(-1);
    assert(add.summoned&&add.awake&&add.rethink>0&&!add.boss);
    assert.equal(Math.floor(add.type/4),g.room.theme);
    assert(Math.hypot(add.x-520,add.z)<=314.001);
    b.hp=Math.floor(b.maxHp*.3);a.reinforce(b);assert(!a.call);
    g.t=300;
    if(!guard.length){
      if(k%2===0)add.hp=0;
      a.reinforce(b);assert.equal(a.call.pads.length,k%2?1:2);
      if(k!==0){
        for(let t=0;t<72;t++)a.reinforce(b);
        assert.equal(g.mobs.filter(m=>m.hp&&m.summoned).length,2);
        g.t=900;a.reinforce(b);assert(!a.call);
      }
    }else{
      assert.equal(guard.length,2);
      a.reinforce(b);assert(!a.call);
    }
    b.hp=0;
    for(let t=0;t<80;t++)a.reinforce();
    assert(!a.call);
    assert(!g.mobs.some(m=>m.summoned&&m.hp));
    assert(guard.every(m=>m.hp));assert.equal(g.kills,0);
  }
  assert.equal(themes.size,8);
}
for(const seed of [848,849]){
  // Follow both briefing types to victory, including the original greatsword run.
  const g=start('great','pan',seed),boss=g.mobs[0];
  const ranged=g.intel.ranged>0;
  assert.equal(ranged,seed===849);
  if(ranged)assert(g.depot.draw(0,'tb7'));
  for(let i=0;i<4400&&g.state==='run';i++){
    const p=g.player,dist=Math.hypot(p.x-boss.x,p.z-boss.z);
    const empty=p.primary&&!p.ammo&&!p.armory.rounds;
    // Stay close enough for the greatsword to catch both summoned guards
    // before Zhou falls and any surviving summons are dismissed.
    g.step({weapon:empty,jump:dist>(ranged&&!p.knife?165:55),j:true,u:p.energy>=100,l:dist<(ranged?185:88)&&!p.cd});
  }
  assert.equal(boss.hp,0);assert(boss.enraged);
  assert.equal(g.state,'transit');g.arrive();
  assert.equal(g.stop,'atlas');assert(g.styles.pending);
  assert.equal(g.kills,4); // Zhou, then two waves of 1 and 2 guards.
}
console.log('Arena: all fighters, squad scaling, evade timing, valor, boss patterns, parry, poise, resume and victory passed.');
