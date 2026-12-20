// Opponent decisions run through the actual input buffer and combat rules.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

const original=Math.random;
function match(player,cpu,gap) {
  const duel=new Duel(player,cpu,6);
  const [a,b]=duel.fighters;
  a.x=90;b.x=a.x+gap;
  const play=(ticks,keys={})=>{
    const events=[];
    for(let i=0;i<ticks;i++)events.push(...duel.step(keys));
    return events;
  };
  return {a,b,duel,play};
}
try {
  Math.random=()=>.5;
  // The opponent responds after the super becomes visible. It won't
  // waste an equal-priority counter against a higher-priority power.
  for(const player of ['lee','zoe']) {
    const {a,b,play}=match(player,'pan',110);
    a.energy=b.energy=100;
    assert(play(1,{ultimate:true}).some(e=>e.owner===0&&e.route==='U'));
    assert.equal(b.energy,100);
    const next=play(12);
    if(player==='lee') {
      assert(next.some(e=>e.type==='interrupt'&&e.owner===0));
      assert.equal(b.energy,0);
    } else {
      assert(!next.some(e=>e.type==='interrupt'));
      assert.equal(b.energy,100);
    }
  }
  // Interrupt a manual reload using a launcher and both pursuit edges.
  {
    const {a,play}=match('sample','seer',82);
    a.ammo=1;
    assert(play(1,{parry:true}).some(e=>e.type==='reload'));
    const events=play(51);
    assert(events.some(e=>e.type==='reloadCancel'&&e.owner===0));
    assert.deepEqual(events.filter(e=>e.type==='hit'&&e.owner===1).map(e=>e.route),['M','AJ','AK']);
  }
  // Walk into grab range against a stationary guard.
  {
    const {play}=match('lee','pan',71);
    assert(play(45,{guard:true}).some(e=>e.type==='throw'&&e.owner===1&&e.kind==='fighter'));
  }
  // With L on cooldown, both archers still connect in melee. Jessica
  // can start a close-range string with an uncharged straight shot.
  for(const id of ['jessie','lily']) {
    const {b,play}=match('lee',id,41);
    b.cd=210;
    const contacts=play(48).filter(e=>e.type==='hit'&&e.owner===1);
    assert(contacts.some(e=>e.kind!=='arrow'),id);
    for(const e of contacts.filter(e=>e.kind==='arrow'))
      assert(id==='jessie'&&e.straight&&e.route==='K'&&!e.charge,id);
  }
  {
    const {b,play}=match('lee','jessie',280);
    b.cd=210;
    const hits=play(70).filter(e=>e.type==='hit'&&e.owner===1);
    assert.equal(hits.length,3);
    assert(hits.every(e=>e.straight&&e.route==='K'&&e.charge===1));
  }
  // Smoke test all six difficulty bands and every roster member with
  // a reproducible mix of platforms, close pressure and projectiles.
  let seed=5381;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let level=1;level<=6;level++)for(const id of Object.keys(FightGuide)){
    const duel=new Duel('pan',id,level,level-1).enablePlatforms();
    const [a,b]=duel.fighters;
    let active=false;
    for(let t=0;t<400&&duel.winner===null;t++){
      const events=duel.step({right:a.x<b.x-55,left:a.x>b.x+55,
        light:Math.abs(a.x-b.x)<68,special:t%160===100});
      if(events.some(e=>e.owner===1&&['attack','throw','parry'].includes(e.type)))active=true;
    }
    assert(active && Number.isFinite(b.x+b.y+b.hp+b.energy),id+' level '+level);
  }
} finally {
  Math.random=original;
}
console.log('CPU counter priority, reload punishes, chase, grabs and all six difficulty bands passed.');
