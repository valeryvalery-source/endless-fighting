// Run with node tests/platform.cjs. Use the same jump and light edges as the HUD.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);

function ride(stage,id='pan',side=0) {
  const d=new Duel(id,id,0,stage).enablePlatforms(),p=d.platform;
  const a=d.fighters[side],b=d.fighters[1-side];
  const step=keys=>side?d.step({},keys):d.step(keys);
  a.x=320;b.x=side?40:600;
  const events=[];
  for(let t=0;t<55;t++)events.push(...step({jump:t===0}));
  assert.equal(events.filter(e=>e.type==='land'&&e.element===p).length,1,id);
  assert.equal(a.platform,p);
  assert.equal(a.pad,p);
  assert.equal(a.y,p.y);
  return {d,p,a,b,step};
}

for(let stage=0;stage<7;stage++){
  const preview=Duel.stageElements(stage,true);
  assert.equal(preview.filter(e=>e.kind==='platform').length,1);
  assert(!Duel.stageElements(stage).some(e=>e.kind==='platform'));
  for(const side of [0,1])for(const id of Object.keys(FightGuide)){
    const {a,p,step}=ride(stage,id,side);
    const offset=a.x-p.x;
    step({});near(a.x-p.x,offset);
    step({light:true});
    assert.equal(a.padTimer,24);
    for(let i=0;i<8;i++)step({});
    const pulse=step({light:true}).find(e=>e.type==='pulse');
    assert(pulse&&pulse.owner===side&&pulse.element===p,id+' '+stage);
    assert.equal(a.energy,20);
    assert.equal(p.cd,240);
    for(let i=0;i<40;i++)assert(!step({light:i===4||i===9}).some(e=>e.type==='pulse'));
    assert.equal(a.energy,20);
  }
}

{
  const {d,a,p,step}=ride(6);
  const offset=a.x-p.x;
  let min=p.x,max=p.x;
  for(let t=0;t<1100;t++){
    step({});
    near(a.x-p.x,offset);
    min=Math.min(min,p.x);max=Math.max(max,p.x);
  }
  assert(min<p.home-190&&max>p.home+190);
  a.bind=6;
  for(let i=0;i<5;i++)step({left:true,jump:true});
  near(a.x-p.x,offset);
  step({});
  step({guard:true,jump:true});
  assert(!a.platform);
  for(let i=0;i<35;i++)step({});
  assert.equal(a.y,303);
  assert(!new TrainingDuel('jessie',true).platform);
  assert(!new Duel('pan','lee',0,d.stage).platform);
}

for(const mode of ['walk','jump','knockback','win']){
  const {d,a,p,step}=ride(0);
  if(mode==='win') {
    d.finish(a.side);
    step({});assert.equal(a.y,p.y);
  } else {
    if(mode==='knockback')d.stagger(a,24,12,-6);
    step({jump:mode==='jump',left:mode==='walk'});
    if(mode==='jump')assert(a.y<p.y&&!a.platform);
    for(let i=0;i<90;i++)step({left:true});
    assert(!a.platform&&a.y===303);
  }
}

for(const mode of ['normal','hold','late','guard']){
  const d=new Duel('pan','lee',0,6).enablePlatforms(),[a,b]=d.fighters;
  const pad=d.elements.find(e=>e.kind==='spring');
  a.x=pad.x;b.x=a.x+100;
  a.energy=94;
  const events=[];
  for(let i=0;i<40;i++)events.push(...d.step(
    {light:mode==='hold'||i===0||i===(mode==='late'?26:7)},{guard:mode==='guard'}));
  const pulse=events.find(e=>e.type==='pulse');
  if(mode==='hold'||mode==='late')assert(!pulse&&a.energy===94);
  else {
    assert(pulse&&pulse.element===pad&&pulse.energy===6);
    assert.equal(a.energy,100);
    assert(b.x>pad.x+100&&b.x<pad.x+(mode==='guard'?110:130));
    assert.equal(b.hp,b.maxHp);
  }
}

// CPU commands use the same light edges and cooldown as local controls.
{
  const d=new Duel('pan','james',6,6).enablePlatforms();
  const random=Math.random;
  try {
    Math.random=()=>0;
    for(let i=0;i<21;i++)d.step();
  } finally {
    Math.random=random;
  }
  const cpu=d.fighters[1];
  assert.equal(cpu.energy,20);
  assert(cpu.pad.cd>0);
}

// Traps, held payloads and cross-ups use the deck as their ground plane.
for(const stage of [2,6])for(const id of ['leo','river','lee','leoni','x']){
  const d=new Duel(id,'pan',0,stage).enablePlatforms(),[a,b]=d.fighters;
  const p=d.platform;
  a.x=p.x-22;b.x=p.x+22;
  a.y=b.y=p.y;a.platform=b.platform=p;
  a.energy=100;
  const events=[];
  for(let i=0;i<141;i++)events.push(...d.step(id==='leo'?linkInputs('leo',i)[0]:{ultimate:i===0}));
  const hits=events.filter(e=>e.type==='hit');
  if(id==='leo')assert.equal(hits.at(-1)?.kind,'trap');
  else assert(hits.at(-1)?.finisher,id);
}

{
  const {a,b,d,step,p}=ride(6,'leo');
  a.x=p.x-31;b.x=p.x+31;
  b.platform=p;b.y=p.y;
  for(let t=0;t<100&&!d.projectiles.some(e=>e.kind==='trap');t++)
    step(linkInputs('leo',t)[0]);
  const trap=d.projectiles.find(e=>e.kind==='trap');
  assert(trap&&trap.platform===p);
  const offset=trap.x-p.x,prior=b.hp;
  b.platform=null;b.y=303;b.x=trap.x;
  for(let i=0;i<60;i++)step({});
  assert.equal(b.hp,prior);
  near(trap.x-p.x,offset);
  b.platform=p;b.y=p.y;b.x=trap.x;
  assert(step({}).some(e=>e.type==='hit'&&e.kind==='trap'));
}

// Include platform motion through the bow's release delay.
for(const id of ['jessie','lily'])for(const side of [0,1]){
  const {a,d,step}=ride(4,id,side);
  for(let i=0;i<44;i++)step({special:true,aimAngle:.3});
  const {points}=aimGuide(a);
  let seen=false;
  for(let i=0;i<55;i++){
    step({});
    const arrow=d.projectiles[0];
    if(!arrow||!points[arrow.age])continue;
    seen=true;
    const dot=points[arrow.age];
    near(arrow.x,dot.x);
    if(arrow.y<303)near(arrow.y,dot.y);
  }
  assert(seen);
}
console.log('Moving platform checks passed');
