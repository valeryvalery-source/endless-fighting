// Run with node tests/charge.cjs. A standalone K and an archer’s L wait for release.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function match(id,side=0,pistol=false){
  const d=side?new Duel('pan',id):new Duel(id,'pan');
  const a=d.fighters[side],b=d.fighters[1-side];
  b.x=a.x+a.face*44;
  const step=keys=>side?d.step({},keys):d.step(keys);
  if(pistol)step({switchWeapon:true});
  return {d,a,b,step};
}

function strike(id,side,pistol,frames){
  const {a,b,step}=match(id,side,pistol);
  const held=[];
  for(let t=0;t<=frames;t++){
    held.push(...step({heavy:true}));
    assert(a.charging&&!a.action&&a.pose==='heavy'&&a.route==='K');
    assert(!a.drawing&&!a.aiming);
    assert.equal(a.charge,Math.min(t/42,1));
    assert.equal(a.ammo,a.mag);
  }
  assert(!held.some(e=>['attack','swing','fire','hit'].includes(e.type)));
  assert.equal(held.filter(e=>e.type==='chargeStart').length,Number(frames>=10));
  assert.equal(held.filter(e=>e.type==='charge').length,Number(frames>=42));
  const strength=a.charge,events=step({});
  assert(!a.charging&&!a.drawing&&a.action.charge===strength);
  assert(events.some(e=>e.type==='attack'&&e.route==='K'&&e.charge===strength));
  if(id==='nikolaos')assert.equal(a.variant,'knee');
  if(id==='leo')assert.equal(a.variant,'headbutt');
  if(id==='jessie')assert.equal(a.variant,'railBow');
  for(let t=0;t<75;t++)events.push(...step({}));
  assert.equal(events.filter(e=>e.type==='attack').length,1);
  const hits=events.filter(e=>e.type==='hit');
  const count=id==='jessie'?1+Number(frames>=14)+Number(frames>=28):pistol?5:id==='steve'?7:1;
  assert.equal(hits.length,count,id+' K '+frames);
  if(id==='steve')assert(hits.every(e=>e.kind==='splash'&&!e.stun));
  assert(hits.every(e=>e.owner===side&&e.route==='K'&&e.charge===strength));
  assert(events.filter(e=>e.type==='fire').every(e=>e.charge===strength));
  const discCannon=id==='jiahui'&&strength===1;
  assert.equal(a.mag-a.ammo,id==='sample'||pistol||discCannon?1:0);
  if(discCannon)assert.deepEqual(hits.map(e=>[e.effect,e.damage,e.stun]),[['discCannon',20,60]]);
  if(id==='jessie'){
    assert.equal(events.filter(e=>e.type==='fire'&&e.kind==='arrow').length,count);
    assert(hits.every(e=>e.kind==='arrow'));
  }else if(a.system==='bow'||id==='leo')assert(!events.some(e=>e.type==='fire'));
  assert(!a.action&&!a.charge);
  return b.maxHp-b.hp;
}

for(const id of Object.keys(FightGuide))for(const side of [0,1]){
  for(const pistol of id==='x'?[false,true]:[false]){
    const [tap,half,full,over]=[0,21,42,100].map(t=>strike(id,side,pistol,t));
    assert(tap<half&&half<full&&full===over,id);
  }
  // A free airborne heavy can charge. Aerial chase links are tested by station.cjs.
  const {a,step}=match(id,side);
  step({jump:true});
  for(let t=0;t<12;t++)step({heavy:true});
  assert(a.y<303&&a.charging&&!a.action);
  step({});
  assert(a.y<303&&a.route===(a.system==='blade'?'AK':'K')&&a.action.charge===11/42);
  if(id==='nikolaos')assert.equal(a.variant,'shot');
}

// Guard/cancel and getting hit both discard the stored strike. No rearming
// from the same keypress, even after the character has recovered.
for(const id of ['pan','jessie','sample','tony','lee'])for(const hurt of [false,true]){
  const {d,a,step}=match(id);
  for(let t=0;t<20;t++)step({heavy:true});
  if(hurt)d.stagger(a,14,0);
  else step({heavy:true,guard:true});
  assert(!a.charging&&!a.charge);
  for(let t=0;t<35;t++)assert(!step({heavy:t<34}).some(e=>e.type==='attack'));
  step({heavy:true});
  assert(a.charging&&!a.charge);
}

// Weapon switching discards the old charge without auto-firing the new gun.
{
  const {a,step}=match('x');
  for(let t=0;t<30;t++)step({heavy:true});
  step({heavy:true,switchWeapon:true});
  assert(a.gunMode&&!a.charging&&!a.charge);
  for(let t=0;t<25;t++)assert(!step({heavy:t<6}).some(e=>e.type==='attack'));
  assert.equal(a.ammo,a.mag);
}

// Predict the release point during a moving jump and a mid-windup landing.
for(const id of ['jessie','lily'])for(const moving of [false,true]){
  const d=new Duel(id,'pan',0,0).enablePlatforms(),[a,b]=d.fighters;
  a.x=moving?55:355;b.x=610;
  d.step({jump:true,right:moving});
  for(let t=0;t<(moving?12:29);t++)d.step({special:true,right:moving});
  const {points}=aimGuide(a);
  assert(!a.platform&&a.y<303);
  for(let t=0;t<8;t++)d.step();
  const arrow=d.projectiles[0];
  assert(arrow?.kind==='arrow'&&arrow.age===1&&arrow.route==='L');
  assert.equal(!!a.platform,!moving);
  assert.equal(arrow.x,points[1].x);
  assert.equal(arrow.y,points[1].y);
}

// A release during hitstop is still consumed if the key goes down again.
{
  const {d,a,step}=match('lee');
  for(let i=0;i<22;i++)step({heavy:true});
  d.freeze=2;
  step({});
  step({heavy:true});
  assert(step({heavy:true}).some(e=>e.type==='attack'&&e.charge===.5));
  assert(!a.charging);
}

// Repressing L during hitstop must not eat the arrow release either.
for(const id of ['jessie','lily']){
  const {d,a,step}=match(id);
  for(let i=0;i<22;i++)step({special:true,aimAngle:-.15});
  d.freeze=2;
  step({});
  step({special:true});
  const events=step({special:true});
  assert(events.some(e=>e.type==='attack'&&e.route==='L'&&e.charge===.5));
  assert(!a.charging&&a.cd===a.cdMax&&a.cd>180);
}

// A training dummy records actual charged damage, including projectile bursts.
{
  const d=new TrainingDuel('x');
  d.step({switchWeapon:true});
  for(let t=0;t<100;t++)d.step({heavy:t<50});
  assert.equal(d.stats.hits,5);
  assert.equal(d.stats.total,18);
}

// The CPU can hold a distant shot and release a faster close-range heavy.
const random=Math.random;
try {
  Math.random=()=>.66;
  for(const [id,gap,charge] of [['sample',380,1],['pan',90,3/42],['nikolaos',76,3/42]]){
    const d=new Duel('pan',id,6),[a,b]=d.fighters;
    a.x=90;b.x=a.x+gap;
    b.cd=130; // Choose a normal attack while the skill is recharging.
    let hit;
    for(let t=0;t<125&&!hit;t++)hit=d.step().find(e=>e.type==='hit');
    assert(hit?.owner===1&&hit.route==='K'&&hit.charge===charge,id);
  }
} finally { Math.random=random; }
console.log('Heavy charge checks passed');
