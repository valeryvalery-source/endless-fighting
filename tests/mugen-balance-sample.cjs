// Real MUGEN room/weapon clocks. Pass --sample for the reproducible balance probe.
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const file of ['route','bestiary','squad','predators','supply','locker','styles','melee','ranged','core','cabin','arena','run','atlas'])
  require('../mugen/'+file+'.js');

const trio=['pan','lee','jessie'];
function arena(ids,pilots,rank,seed,legacy=false){
  const g=new MugenRun(ids);
  g.seed=seed;g.depot.seed=222;
  for(const i of g.heroes.keys()){
    if(ids===trio)assert(g.depot.armBlade(i,'great'));
    if(i<pilots)g.locker.kits[i].rank=rank;
  }
  if(pilots>1)g.coop={names:['alpha','beta','gamma'].slice(0,pilots),side:0};
  assert(g.selectNode(g.chart[0][0]));
  // Recheck a five-stop opener as well as the current three-scene route.
  if(legacy)g.node.count=5;
  g.index=g.node.count-1;g.enter();g.nextScene();
  assert(g.arena&&g.mobs[0].rival==='zhou');
  return g;
}
function still(g){
  // Suppress other attackers and boss movement, never alter damage or hitboxes.
  g.mobs[0].rethink=3000;
  for(const h of g.heroes)if(!g.controlled(h))h.stun=3000;
}
function learn(g,h,id){
  h.traits.add(id);h.talents[id]=1;g.styles.rank++;
}
function shoot(id,gap,axis,trait){
  const ids=id==='lily'?['lily','leoni','james']:['jessie','lee','pan'];
  const g=arena(ids,1,2,849),b=g.mobs[0],h=g.player;
  still(g);
  if(trait)learn(g,h,trait);
  const dx=gap*axis[0]/2,dz=gap*axis[1]/2;
  b.x=520+dx;b.z=dz;
  h.x=520-dx;h.z=-dz;h.cd=240;
  const hint=g.styles.on(h,'hud');
  for(let i=0;i<112;i++)g.step({k:i<38});
  return {damage:b.maxHp-b.hp,cd:h.cd,hint};
}
// X, Z and a diagonal must agree even at the exact 180/280 cutoff.
for(const id of ['jessie','lily']){
  for(const [gap,tier] of [[179,1],[180,2],[279,2],[280,3],[300,3],[360,3]]){
    for(const trait of [null,'farShot','sunpiercer','prism','downpour']){
      const expected=shoot(id,gap,[1,0],trait);
      assert(expected.damage>0);
      assert(expected.hint.endsWith('×'+tier));
      assert.equal(!expected.cd,tier===3);
      for(const direction of [[0,1],[.6,-.8]])
        assert.deepEqual(shoot(id,gap,direction,trait),expected,[id,gap,direction,trait].join(' '));
    }
  }
}
console.log('3D archery: damage, secondary effects, cooldown and HUD agree at equal floor distances.');

// A missile used to cross 240 px on the Z axis in only 3 frames versus
// 15 on X, and could select a target well beyond its 440 px lock radius.
function rocket(depth,gap){
  const g=arena(['sample','pan','lee'],1,2,849),b=g.mobs[0],h=g.player;
  still(g);learn(g,h,'salvo');
  const dx=depth?0:gap/2,dz=depth?gap/2:0;
  h.x=520-dx;h.z=-dz;b.x=520+dx;b.z=dz;
  let start,end;
  for(let i=0;i<120;i++){
    g.step({j:i<45});
    if(h.style.missiles.length)start??=g.t;
    else if(start)end??=g.t;
  }
  return {duration:end?end-start:0,damage:b.maxHp-b.hp};
}
const flight=rocket(false,240);
assert(flight.duration>=14&&flight.damage>0);
assert.deepEqual(rocket(true,240),flight);
assert.deepEqual(rocket(true,500),{duration:0,damage:0});

// Exercise the actual encounter loop, including locked aim, invulnerability,
// interrupts, human-seat targeting, the 180° camera turn and a safe rail.
function checkBlink(n,mode,side=0){
  const g=arena(trio,n,2,848),b=g.mobs[0],h=g.player,a=g.arena;
  if(g.coop)g.coop.side=side;
  b.cycle=1;b.age=142;b.rethink=0;
  for(const f of g.heroes){f.inv=0;if(!g.controlled(f))f.stun=200}
  const start=b.x;
  g.step();
  const plan=b.plan;
  assert.equal(plan.kind,'blink');
  assert.equal(plan.target,0);
  assert(plan.x<h.x&&plan.wind-plan.arrival===18&&plan.arrival>=34);
  assert(a.inside(plan,h));
  const locked=structuredClone(plan);
  if(mode==='interrupt'||mode==='landed'){
    if(mode==='landed')for(let i=0;i<18;i++)g.step();
    const x=mode==='landed'?plan.x:start;
    assert.equal(b.x,x);
    g.damage(h,b,1,{poiseDamage:1000});
    assert(b.broken&&!b.plan);
    for(let i=0;i<48;i++)g.step();
    assert.equal(b.x,x);
    assert.equal(h.hp,h.maxHp);
    return;
  }
  for(let i=0;i<plan.wind;i++){
    assert.equal(h.hp,h.maxHp);
    assert.deepEqual(plan,locked);
    assert.equal(b.x,i<18?start:plan.x);
    g.step({dir:mode==='strafe'&&b.tell<=plan.arrival-10?1:0,
      guard:mode==='parry'&&b.tell<=5,dash:mode==='dash'&&b.tell===3});
  }
  assert.equal(b.recent,plan);
  if(mode==='idle')assert(h.hp<h.maxHp);
  else assert.equal(h.hp,h.maxHp);
  if(mode==='parry')assert(b.exposed>=66);
  if(mode==='strafe')assert(!a.inside(plan,h));
  return [g.heroes.map(f=>f.hp),b.x,b.z,b.exposed,plan.wind];
}
for(const n of [1,2,3]){
  const g=arena(trio,n,0,848),b=g.mobs[0],a=g.arena;
  const h=g.player;
  assert.equal(b.maxHp,2016);
  assert(Math.abs(a.pace(b)-(1.16+.06*(n-1)))<.001);
  assert.equal(a.power(b,13),[14,15,15][n-1]);
  h.x=b.x-100;h.z=b.z;h.inv=0;
  a.wind(b,h,'rush');
  assert.equal(b.tell,[41,39,37][n-1]);
  a.hit(b);
  assert.equal(h.maxHp-h.hp,[33,36,36][n-1]);
  assert.equal(b.exposed,[46,43,41][n-1]);
  a.cancel(b);
  h.x=207;h.z=0;
  assert(!a.blink(b,g.heroes),'no safe destination behind a pinned pilot');
  for(const mode of ['idle','strafe','parry','dash','interrupt','landed']){
    const first=checkBlink(n,mode);
    if(mode==='idle')assert.equal(first[4],[58,56,54][n-1]);
    for(let i=1;i<n;i++)assert.deepEqual(checkBlink(n,mode,i),first);
  }
}
console.log('Arena: synchronized rift, escape, block, interruption and rail checks passed.');

// Isolate two fully charged greatsword swings at a fixed range, then
// compare to an active arena, with attacks from ordinary CPU teammates.
function burst(n,rank,talents=false,stress=false){
  const g=arena(trio,n,rank,848),b=g.mobs[0];
  still(g);
  for(const h of g.heroes.slice(0,n)){
    h.x=b.x-73;h.z=b.z;
    if(talents)learn(g,h,'breacher');
    if(stress){
      const kit=g.locker.kits[h.kit];
      kit.worn.equipment='lens';kit.buffs.fury=1200;
      g.locker.refresh(h.kit);
      if(h.id==='pan')h.book.blade=3;
    }
  }
  const hit=()=>{const pad={k:g.t%98<38};g.step(pad,pad,pad)};
  for(let f=0;f<105&&g.t<90;f++)hit();
  const first=b.maxHp-b.hp;
  for(let f=0;f<125&&g.t<190;f++)hit();
  const second=b.maxHp-b.hp;
  if(rank<=4)assert(first>0&&second>first&&b.hp>0);
  return {n,rank,talents,stress,first,second};
}
function drive(g,h,b){
 const d=Math.hypot(h.x-b.x,h.z-b.z);
 if(h.charging)return {k:h.charge<1};
 if(b.plan&&b.tell<17&&g.arena.inside(b.plan,h)){
   if(b.tell<8)return {guard:true};
   return {};
 }
 const near=h.knife||h.rulerMode;
 const bow=!near&&h.system==='bow',gun=!near&&h.system==='gun',mage=!near&&h.system==='orbit';
 const reach=bow?311:gun?190:mage?127:h.knife?MugenGear.blades[h.meleeId].range*.74:45;
 if(gun&&!h.ammo&&!h.armory.rounds)return {weapon:true};
 const ready=d<=reach+18;
 return {jump:d>reach,drop:bow&&d<266,k:bow&&ready&&!!h.cd,j:!bow&&ready,l:ready&&!h.cd, u:ready&&h.energy>=100};
}
function fight(n,rank,party=trio,seed=848,legacy=false){
  const g=arena(party,n,rank,seed,legacy),b=g.mobs[0];
  let frame=0,player=0,cpu=0,hp=b.hp,blinks=0,attacks=0;
  // Read actual remaining health at each contact so nested procs and
  // overkill never inflate the contribution of either pilot or CPU.
  const impact=g.arena.impact;
  g.arena.impact=function(hero,m,...args){
    if(m===b){
      if(g.controlled(hero))player+=hp-m.hp;else cpu+=hp-m.hp;
      hp=m.hp;
    }
    impact.call(this,hero,m,...args);
  };
  for(;frame<3600&&b.hp&&g.state==='run';frame++){
    const pads=(n===1?[g.player]:g.heroes.slice(0,n)).map(h=>
      party===trio?{j:true,jump:Math.hypot(h.x-b.x,h.z-b.z)>75}:drive(g,h,b));
    const prev=b.plan;
    g.step(...pads);
    if(b.plan&&b.plan!==prev&&b.plan.kind==='blink')blinks++;
    if(prev&&b.plan!==prev&&b.recent===prev)attacks++;
  }
  assert.equal(player+cpu,b.maxHp-b.hp);
  assert.equal(g.heroes.filter(h=>g.controlled(h)).length,n);
  assert(player>0&&(!b.hp||g.state==='over'));
  const remaining=g.heroes.map(h=>h.hp).join('/');
  return {team:party[0],n,rank,seed,scenes:g.room.count,frame,player,cpu,hp:b.hp,attacks,blinks,remaining};
}

// Neutral, stationary side-view target. Time counts active combat ticks,
// excluding global hit-stop. No deck, talent, element or random resistance.
function field(id,key,distance,shield=0){
  const g=new MugenRun([id,...['lee','jessie','zoe'].filter(i=>i!==id).slice(0,2)]);
  g.intel=null;g.mobs=[];g.objects=[];g.room.platforms=[];
  const h=g.player;
  h.x=196;h.element=null;h.energy=100;
  const m=g.spawn(0,h.x+distance,h.y);
  Object.assign(m,{hp:10000,maxHp:10000,awake:true,shield,face:-1});
  let first=0,stun=0,freeze=0,length=0;
  for(let i=0;i<150;i++){
    g.t++;
    g.move(h,{[key]:i<(key==='k'?38:1)});
    if(h.action&&!length)length=h.action.length;
    g.missiles();
    if(!first&&m.hp<m.maxHp){first=g.t;stun=m.stun;freeze=m.freeze}
  }
  return {id,key,distance,shield,damage:m.maxHp-m.hp,first,length,stun,freeze};
}
function duel(id,key,guard){
  const g=new Duel(id,'pan'),[a,b]=g.fighters;
  a.energy=100;b.x=a.x+105;
  let through=0,blocks=0;
  for(let i=0;i<180;i++)for(const e of g.step({[key]:!i},{guard})){
    if(e.type==='block')blocks++;
    if(e.throughGuard)through++;
  }
  return {id,key,guard,damage:b.maxHp-b.hp,through,blocks};
}
for(const n of [1,2,3]){
  assert(burst(n,2).first>burst(n,0).first);
  assert(burst(n,4,true).first>burst(n,4).first);
  for(const party of [['pan','jessie','sample'],['river','zoe','scarlett7'],['yang','seer','jessie'],['leoni','james','lily']]){
    assert.equal(fight(n,2,party).hp,0,party[0]+' team, '+n+'P boss');
  }
}
console.log('12 squad simulations cleared the first boss, 1P/2P/3P.');
if(process.argv.includes('--sample')){
  const swings=[],live=[],teams=[],fields=[],duels=[];
  for(const n of [1,2,3]){
    for(const rank of [0,2,4,12])swings.push(burst(n,rank));
    swings.push(burst(n,4,true),burst(n,12,true,true));
    for(const rank of [0,2,4])live.push(fight(n,rank));
    live.push(fight(n,2,trio,848,true));
    for(const party of [['pan','jessie','sample'],['river','zoe','scarlett7'],['yang','seer','jessie'],['leoni','james','lily']])
      teams.push(fight(n,2,party));
  }
  for(const id of ['pan','yang','jessie','sample','zoe','scarlett7']){
    for(const key of ['j','k'])for(const gap of [48,150,240,300])fields.push(field(id,key,gap));
    for(const shield of [0,1])fields.push(field(id,'u',60,shield));
  }
  for(const [id,key] of [['zoe','light'],['zoe','ultimate'],['leo','ultimate'],['jessie','ultimate']])
    for(const guard of [false,true])duels.push(duel(id,key,guard));
  console.log(JSON.stringify({swings,live,teams,fields,duels}));
}
