// Native input sequences, both corners of all seven arenas. No DOM or audio.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
for(const side of [0,1])for(let stage=0;stage<7;stage++){
 const match=()=>{
  const d=new Duel(side?'pan':'x',side?'x':'pan',0,stage).enablePlatforms();
  const a=d.fighters[side],b=d.fighters[1-side],s=a.face;
  const step=(keys={},foe={})=>side?d.step(foe,keys):d.step(keys,foe);
  a.x=side?170:470;b.x=side?45:595;
  return {d,a,b,s,step};
 };
 for(const defend of ['none','tech','block']){
  const {a,b,d,s,step}=match(),ev=[];
  a.cd=240;a.ammo=3;
  const random=Math.random;
  try{
   Math.random=()=>.99;
   for(let t=0;t<80;t++)ev.push(...step({heavy:t<48},{guard:defend==='block'||defend==='tech'&&t===68}));
  }finally{Math.random=random}
  const hits=ev.filter(e=>e.type==='groundSmash');
  assert.equal(hits.length,1);
  assert.equal(hits[0].charge,1);assert.equal(hits[0].y,303);
  assert.equal(hits[0].face,s);
  const crash=ev.find(e=>e.type==='wallCrash');
  if(defend==='none'){
    assert(crash&&crash.owner===side&&crash.face===s&&crash.target===1-side);
    assert(d.walls[1-side].cd>350);assert.equal(d.walls[side].cd,0);
    assert.equal(b.maxHp-b.hp,32+(stage===2?9:5));
    assert.equal(b.vx,s*(stage===3?-18:-9));
    if(stage===1)assert.equal(b.vy,-7.6);
    if(stage===4)assert(a.cd<90);
    if(stage===5)assert(b.stun>=29);
    if(stage===6)assert.equal(a.ammo,a.mag);
    for(let i=0;i<380;i++)assert(!step().some(e=>e.type==='wallCrash'));
    assert.equal(d.walls[1-side].cd,0);
  }else{
    assert(!crash);assert(d.walls.every(w=>w.cd===0));
    if(defend==='tech'){
      assert(ev.some(e=>e.type==='wallTech'&&e.owner===1-side));
      assert(!b.stun);assert.equal(b.maxHp-b.hp,32);
    }else assert(ev.some(e=>e.type==='block'));
  }
 }
 {
  const {a,b,s,step,d}=match();
  a.x=side?95:545;b.x=a.x+43*s;
  assert.equal(d.grabTarget(a),'fighter');
  const all=[];
  for(let i=0;i<=36;i++)all.push(...step({interact:i===0||i===3}));
  assert.equal(all.filter(e=>e.type==='wallCrash').length,1);
 }
 {
  const {a,b,s,step,d}=match();
  b.x=320;a.x=side?615:25;
  for(const crate of d.crates)crate.state='cooldown';
  assert.equal(d.grabTarget(a),'wall');
  assert(step({interact:true}).some(e=>e.type==='vault'));
  assert(a.y<303&&a.vx*s>0&&!a.carry);
  for(let i=0;i<52;i++)step();
  assert.equal(a.y,303);
 }
}
for(const surface of ['floor','platform','gun']){
 const d=new Duel('x','pan',0,3).enablePlatforms(),a=d.fighters[0],events=[];
 if(surface==='platform'){
  a.platform=d.platform;a.x=d.platform.x;a.y=d.platform.y;
 }else if(surface==='gun')d.step({switchWeapon:true});
 for(let t=0;t<72;t++)events.push(...d.step({heavy:t===0}));
 const smashes=events.filter(e=>e.type==='groundSmash');
 assert.equal(smashes.length,surface==='gun'?0:1);
 if(smashes.length){
  assert.equal(smashes[0].charge,0);
  assert.equal(smashes[0].platform,surface==='floor'?null:d.platform);
 }
}
console.log('Seven arenas: break, recover, block, throw, vault and cleave passed');
