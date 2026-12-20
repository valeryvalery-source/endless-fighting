// Run with node tests/defense.cjs. Mirror each guard test for both players.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function defend(side,id,key,{gap=44,roll=0,pistol=false,parry=false}={}){
  const d=side?new Duel('pan',id):new Duel(id,'pan');
  const a=d.fighters[side],b=d.fighters[1-side];
  const step=(attack,defense)=>side?d.step(defense,attack):d.step(attack,defense);
  a.energy=100;
  b.x=a.x+a.face*gap;
  if(pistol)step({switchWeapon:true});
  const events=[];
  const random=Math.random;
  let rolls=0;
  try {
    Math.random=()=>{rolls++;return roll};
    for(let t=0;t<110;t++){
      // A tap releases at t=1. Catch the hit on the last parry frame.
      const frame=step({[key]:t===0},{guard:true,parry:parry&&t===4});
      if(frame.some(e=>e.type==='guardBreak')){
        assert(b.stun>0&&!b.block&&b.pose==='hurt');
        assert(frame.some(e=>e.type==='hit'&&e.guardBreak&&e.stun===b.stun));
      }
      events.push(...frame);
    }
  } finally { Math.random=random; }
  return {rolls,events,blocks:events.filter(e=>e.type==='block'),damage:b.maxHp-b.hp};
}

for(const side of [0,1]){
  // X's solid blade uses a separate shatter and daze rule (greatsword.cjs).
  for(const id of ['pan','yang','leoni']){
    const broken=defend(side,id,'heavy',{roll:.249});
    assert.equal(broken.rolls,1);
    assert(broken.events.some(e=>e.type==='guardBreak'&&e.owner===1-side&&e.attacker===side));
    assert(!broken.blocks.length&&broken.damage===16);
    const held=defend(side,id,'heavy',{roll:.25});
    assert.equal(held.rolls,1);
    assert(held.blocks.length===1&&held.damage===3);
    const counter=defend(side,id,'heavy',{parry:true});
    assert(!counter.rolls&&!counter.damage&&counter.events.some(e=>e.type==='parry'));
  }
  for(const [id,key] of [['sample','heavy'],['nikolaos','special'],['nikolaos','ultimate'],
    ['leo','special'],['leo','ultimate'],['x','light'],['x','heavy']]){
    const pistol=id==='x';
    const {rolls,damage,blocks}=defend(side,id,key,{gap:pistol?44:180,pistol});
    assert(!rolls&&!damage&&blocks.length);
    assert(blocks.every(e=>e.bulletGuard&&e.damage===0));
  }
  // Medicine, headbutts, knee strikes, flying blades and thrown animals still chip.
  for(const [id,key] of [['tony','ultimate'],['leo','heavy'],['nikolaos','heavy'],
    ['pan','ultimate'],['leoni','special']]){
    const {damage,blocks,rolls}=defend(side,id,key);
    assert(!rolls&&damage>0&&blocks.some(e=>e.damage>0&&!e.bulletGuard));
  }
}
console.log('Guard and shield break checks passed');
