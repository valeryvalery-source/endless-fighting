// Run with node tests/platform-fall.cjs.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function setup(stage=0,side=0){
  const d=new Duel('jessie','pan',0,stage).enablePlatforms();
  const f=d.fighters[side];
  f.x=320;
  d.fighters[1-side].x=side?40:600;
  const step=keys=>side?d.step({},keys):d.step(keys);
  return {d,f,step};
}

for(let stage=0;stage<7;stage++)for(const side of [0,1]){
  const {d,f,step}=setup(stage,side);
  // A key held from before landing must not send the fighter through the deck.
  for(let t=0;t<55;t++)step({jump:t===0,drop:true});
  assert.equal(f.platform,d.platform);
  step({guard:true});
  assert.equal(f.pose,'guard');
  assert(!step({drop:true}).some(e=>e.type==='jump'||e.type==='spring'));
  assert(!f.platform && f.y>d.platform.y && !f.pad);
  for(let t=0;t<30;t++)step();
  assert.equal(f.y,303);
  assert.equal(f.pose,'idle');
}

{
  const {d,f,step}=setup();
  f.platform=d.platform;
  f.y=d.platform.y;
  f.bind=4;
  for(let t=0;t<6;t++)step({drop:true});
  assert.equal(f.platform,d.platform);
  step({special:true});
  assert(f.drawing);
  d.freeze=2;
  step({special:true,drop:true});
  step({special:true});
  step({special:true});
  assert(!f.drawing && !f.platform && !d.projectiles.length);
}
console.log('Direct platform drop checks passed');
