// Launch actual skills and count active battle frames, excluding hitstop.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
function duel(id,side=0) {
 const d=side?new Duel('pan',id):new Duel(id,'pan');
 const a=d.fighters[side],t=d.fighters[1-side];
 function step(input={},target={}){return side?d.step(target,input):d.step(input,target)}
 function frames(count){
  const ev=[];
  while(count>0){
   if(!d.freeze)count--;
   ev.push(...step());
   assert.equal(d.winner,null);
  }
  return ev;
 }
 function fire(guard=false) {
  assert(!a.cd&&!a.action);
  a.x=side?444:196;t.x=a.x+a.face*130;
  for(let n=0;n<45;n++){
   const ev=step({special:n===0},{guard});
   const e=ev.find(e=>e.type===(guard?'block':'hit')&&e.kind==='arrow');
   if(e){assert.equal(e.route,'L');return e}
  }
  assert.fail('Arrow missed');
 }
 return {a,t,d,step,fire,frames};
}
const random=Math.random;
try {
 for(const side of [0,1]) {
  // Even the highest roll now applies an element. A guard prevents it.
  for(const [status,roll] of [['burn',0],['frozen',.5],['daze',.9999]]){
   Math.random=()=>roll;
   const guarded=duel('jessie',side);
   guarded.fire(true);
   assert(!guarded.t.burn&&!guarded.t.frozen&&!guarded.t.daze);
   const {t,fire,frames}=duel('jessie',side);
   const e=fire();
   assert.equal(!!t.burn,status==='burn');
   assert.equal(!!t.frozen,status==='frozen');
   assert.equal(!!t.daze,status==='daze');
   assert.equal(e.dazed,status==='daze');
   const hp=t.hp;
   if(t.burn){
    assert.equal(t.burn,240);
    const events=frames(240).filter(e=>e.type==='tickDamage');
    assert.equal(events.length,8);assert.equal(t.hp,hp-8);assert.equal(t.burn,0);
   }else if(t.frozen){
    assert.equal(t.stun,60);assert.equal(t.vx,0);frames(59);assert.equal(t.frozen,1);
    frames(1);assert(!t.frozen&&!t.stun);
   }else{
    assert.equal(t.daze,54);
    frames(53);assert.equal(t.daze,1);
    frames(1);assert(!t.daze&&!t.stun);
   }
  }
  const {a,t,d,fire,frames}=duel('lily',side);
  const first=fire().damage;
  for(let layer=1;layer<=3;layer++){
   assert.equal(t.poisonStacks,layer);assert.equal(t.poison,406);
   const before=t.hp, energy=t.energy;
   frames(60);assert.equal(t.hp,before-layer);assert.equal(t.energy,energy);
   assert.equal(t.poison,346);
   if(layer!==3){
    frames(a.cd+3);
    assert.equal(fire().damage,first+2*layer);
   }
  }
  frames(a.cd+3);
  const before=t.poison;
  const guarded=fire(true);
  assert(guarded.damage<=Math.floor(first*.2));
  assert.equal(t.poisonStacks,3);assert(t.poison<before);
  frames(t.poison-1);assert.equal(t.poisonStacks,3);
  frames(1);assert.equal(t.poisonStacks,0);assert.equal(t.poison,0);
  frames(a.cd+3);
  assert.equal(fire().damage,first);
  t.hp=1;
  for(let i=0;i<100&&d.winner===null;i++)d.step();
  assert.equal(d.winner,side);assert(!t.poison&&!t.poisonStacks);
 }
 for(const id of Object.keys(FightGuide)){
  const {a,step,frames}=duel(id);
  step({special:true});step();
  if(id==='lee'){
   // L is a two-step pickup and throw. Its original cooldown now starts
   // when the projectile actually leaves Lee's hands.
   assert.equal(a.variant,'catchBar');assert.equal(a.cd,0);
   frames(15);assert(a.barbell);assert.equal(a.cd,0);
   frames(15);step({special:true});assert.equal(a.variant,'throwBar');
   frames(9);assert(a.barbell);assert.equal(a.cd,0);
   assert(frames(1).some(e=>e.type==='fire'&&e.kind==='barbell'));
   assert(!a.barbell);
  }
  const expected=id==='zenith'?900:id==='seer'?420:210;
  assert.equal(a.cdMax,expected,id);
  assert(a.cd>=expected-1&&a.cd<=expected,id);
 }
} finally { Math.random=random }
console.log('Element rolls, poison stacking and expiry, guarded arrows, damage over time, KOs and '+Object.keys(FightGuide).length+' cooldowns passed.');
