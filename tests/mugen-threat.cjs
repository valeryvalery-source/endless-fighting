// Isolate enemy pressure from the team's selected guns, elemental effects and perks.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','run'])require('../mugen/'+name+'.js');
const beasts=MugenBeasts.list;
function arena(type,heat=0,risk=0){
  const g=new MugenRun(['pan','jessie','sample']),h=g.player;
  g.heat=heat;g.risk=risk;g.mobs.length=0;
  h.inv=0;h.hp=h.maxHp=100000;h.x=448;
  for(const ally of g.heroes)if(ally!==h)ally.hp=0;
  const m=g.spawn(type,115,308);
  m.awake=true;
  function step(){
    g.t++;m.age++;g.effects.length=0;
    if(h.inv)h.inv--;
    MugenAI.tick(g,m);g.missiles();
  }
  return {g,h,m,step};
}
function sample(heat,risk){
  let first=0,beast=0,boss=0;
  for(const type of beasts.keys()){
    const {m,step}=arena(type,heat,risk);
    let attacks=0;
    for(let n=1;n<=720;n++){
      const warning=m.tell;
      step();
      if(m.tell)assert(m.wind>=17&&!m.swing,m.en+' must have a readable warning');
      if(warning&&!m.tell&&m.swing){
        if(!attacks++)first+=n;
      }
    }
    assert(attacks>0,m.en+' never attacked');
    if(m.boss)boss+=attacks;
    else beast+=attacks;
  }
  return {first,beast,boss};
}
const start=sample(0,0),middle=sample(.45,0),late=sample(1,0),risk=sample(1,1);
for(const [a,b] of [[start,middle],[middle,late],[late,risk]]){
  assert(a.first>b.first,'higher pressure should reduce time to first attack');
  assert(a.beast<b.beast,'normal mobs should attack more often');
  assert(a.boss<=b.boss,'guardian pressure should not drop');
}
assert(late.boss>start.boss);

// A gunner favors the exposed ally over a guarded player, reads velocity
// only at the start of the tell, and does not silently retarget at release.
{
  const {g,h,m,step}=arena(beasts.findIndex(b=>b.style==='gun'));
  h.x=310;h.face=-1;h.guard=true;
  const ally=g.heroes[1];
  Object.assign(ally,{x:313,y:308,inv:0,hp:50,vx:3});
  for(let i=0;i<60&&!m.tell;i++)step();
  assert(m.tell&&m.tx>ally.x);
  const mark=m.tx;
  h.guard=false;ally.x=242;ally.vx=-3;
  for(let i=0;i<60&&m.tell;i++)step();
  assert.equal(m.tx,mark);
  assert(m.swing>0);
}
console.log('Mugen: higher pursuit and attack cadence, telegraphs and fixed gun aim passed');
