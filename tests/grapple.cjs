// Run with node tests/grapple.cjs. Use the same button edges as the HUD.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
const grab={interact:true};
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);

function game(hero='pan',side=0,stage=6) {
  const d=new Duel(hero,hero,0,stage).enablePlatforms();
  const a=d.fighters[side],b=d.fighters[1-side],box=d.crates[side];
  a.x=box.x;
  b.x=a.x+42*a.face;
  const step=(keys={},foe={})=>side?d.step(foe,keys):d.step(keys,foe);
  return {d,a,b,box,step};
}

// Both sides can grab through guard, turn around, buffer a high throw
// during the lift and recover. Nearby fighters take priority over cargo.
for(const hero of Object.keys(FightGuide))for(const side of [0,1]) {
  const {a,b,d,box,step}=game(hero,side);
  const face=a.face;
  step({},{guard:true});
  assert.equal(d.grabTarget(a),'fighter');
  assert(step(grab).some(e=>e.type==='grab'&&e.kind==='fighter'));
  assert(a.carry && b.grabbed && !b.action);
  assert.equal(box.state,'ready');
  const events=[];
  for(let i=1;i<=6;i++)events.push(...step(i===2?{...grab,jump:true,[side?'right':'left']:true}:{},
    {light:true,heavy:true,jump:true}));
  assert.equal(a.face,-face);
  assert.equal(b.face,face);
  assert.equal(a.pose,'throw');
  assert(!a.carry && !b.grabbed && b.thrown && b.stun && b.vx*face<0 && b.vy<0);
  assert.equal(events.find(e=>e.type==='throw').pitch,-1);
  assert.equal(events.find(e=>e.type==='hit').damage,11);
  assert.equal(b.hp,b.maxHp-11);
  for(let i=0;i<90;i++)step();
  assert(!a.grabCD&&!a.throwTime&&!b.thrown&&!b.stun);
  assert.equal(b.y,303);
}

for(const hero of Object.keys(FightGuide))for(const side of [0,1]) {
  const {a,b,d,box,step}=game(hero,side);
  b.x=a.x+150*a.face;
  assert.equal(d.grabTarget(a),'crate');
  step(grab);
  for(let i=0;i<6;i++)step();
  assert.equal(box.state,'held');
  near(box.x,a.x+27*a.face);near(box.y,a.y-64);
  const events=step(grab);
  assert.equal(box.state,'flying');
  for(let i=0;i<42;i++)events.push(...step());
  assert.equal(events.filter(e=>e.type==='shatter').length,1);
  assert.equal(events.filter(e=>e.type==='hit'&&e.kind==='crate').length,1);
  assert.equal(b.hp,b.maxHp-12);
  assert.equal(box.state,'cooldown');
}

// Holding the key auto-releases once. Cargo can be blocked or parried
// and always returns to its original site after the cooldown.
for(const mode of ['guard','parry','miss']) {
  const {a,b,box,step}=game();
  b.x=mode==='miss'?600:a.x+150;
  const events=[];
  for(let i=0;i<155;i++)events.push(...step(grab,
    {guard:mode==='guard',parry:mode==='parry'&&i===103}));
  assert.equal(events.filter(e=>e.type==='throw').length,1);
  assert.equal(box.state,'cooldown');
  if(mode!=='miss')assert(events.some(e=>e.type===(mode==='guard'?'block':'parry')));
  assert.equal(b.hp,b.maxHp-(mode==='guard'?2:0));
  for(let i=0;i<box.cdMax;i++)step();
  assert.equal(box.state,'ready');
  near(box.x,box.home);near(box.y,289);
}

for(const stage of [0,1,2,3,4,5,6]) {
  const {a,b,d,step}=game('james',0,stage),p=d.platform;
  a.x=p.x-21;b.x=p.x+21;
  a.platform=b.platform=p;a.y=b.y=p.y;
  step(grab);
  for(let i=0;i<23;i++)step();
  near(a.x,p.x-21);near(b.x,a.x+36);
  assert.equal(a.platform,p);
  assert(!b.platform);
  const events=step({...grab,guard:true});
  assert.equal(events.find(e=>e.type==='throw').pitch,1);
  for(let i=0;i<50;i++)step();
  assert.equal(b.y,303);
  assert.equal(a.platform,p);
}

{
  const {a,b,d,step}=game();
  step(grab,grab);
  assert(!a.carry&&!b.carry&&a.vx<0&&b.vx>0);
  assert.equal(a.pose,'grab');
  assert.equal(b.pose,'grab');
  for(let i=0;i<21;i++)step();
  a.x=300;b.x=342;
  a.bind=9;
  assert.equal(d.grabTarget(a),'');
  a.bind=0;
  d.stagger(b,30,0);
  assert.equal(d.grabTarget(a),'');
  d.stagger(b,30,0,0,true);
  assert.equal(d.grabTarget(a),'fighter');
  d.freeze=2;
  step(grab);step();
  assert(!a.carry);
  step();
  assert(a.carry && b.grabbed && !b.daze && !b.stun);
  d.stagger(a,18,5,-3);
  assert(!a.carry&&!b.grabbed);
  for(let i=0;i<55;i++)step();
  assert.equal(a.y,b.y);
}

{
  const {a,b,d,step,box}=game();
  b.x=500;
  step(grab);
  d.stagger(a,18,4);
  assert(!a.carry && box.state==='cooldown');
  assert(d.events.some(e=>e.type==='drop'));
  for(let i=0;i<40;i++)step();
  a.x=275;b.x=317;
  step(grab);
  assert(b.grabbed);
  d.finish(0);
  assert(!b.grabbed&&!a.carry);
  assert.equal(d.crates.length,0);
}

for(const far of [false,true]) {
  const d=new TrainingDuel('jessie',far),[a,b]=d.fighters;
  assert.equal(d.grabTarget(a),far?'crate':'fighter');
  for(let i=0;i<200;i++)d.step({interact:i===0||far&&i===10});
  assert.equal(d.stats.total,far?12:11);
  assert(!a.carry&&!b.grabbed&&!b.stun);
  near(b.x,d.home);
}

{
  const random=Math.random;
  try {
    Math.random=()=>0;
    for(const crate of [false,true]) {
      const d=new Duel('pan','lily',6,6).enablePlatforms(),[a,b]=d.fighters;
      b.x=d.crates[1].x;a.x=b.x-(crate?150:41);
      const events=[];
      for(let i=0;i<32;i++)events.push(...d.step());
      assert(events.some(e=>e.type==='throw'&&e.owner===1&&e.kind===(crate?'crate':'fighter')));
    }
  } finally {Math.random=random;}
}
console.log('Grab, carry and throw checks passed');
