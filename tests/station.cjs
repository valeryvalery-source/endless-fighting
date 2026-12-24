// Run with node tests/station.cjs. No DOM or real-time clock required.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
const buttons={J:'light',K:'heavy',L:'special'};

function tick(d,keys) {
  const events=d.step(keys,{light:true,ultimate:true});
  const [a,b]=d.fighters;
  assert.equal(a.energy,100);
  if(a.beast)assert(a.id==='james' && a.hp>1 && a.hp<=a.maxHp);
  else assert.equal(a.hp,a.maxHp);
  assert.equal(b.hp,b.maxHp);
  assert.equal(d.winner,null);
  assert(!b.action&&!events.some(e=>e.type==='ko'||(e.type==='attack'&&e.owner===1)));
  if(Math.abs(a.y-b.y)<64)assert(Math.abs(a.x-b.x)>=a.s.width+b.s.width+4-1e-7);
  return events;
}

for(const [id,guide] of Object.entries(FightGuide)){
  for(const {keys} of guide.combos){
    const d=new TrainingDuel(id),hits=[];
    let statusDamage=0;
    // Measure the base string while Zhou is cooling down.
    if(id==='fei')d.fighters[0].zhouCD=180;
    for(let t=0;t<180;t++){
      const key=keys[t/10];
      const events=tick(d,key?{[buttons[key]]:true}:{});
      hits.push(...events.filter(e=>e.type==='hit'));
      for(const e of events)if(e.type==='tickDamage'&&e.owner===0)statusDamage+=e.damage;
    }
    // Without shot knockback, Samplè's ruler also lands after rifle
    // finishers. The drop starts its own count and adds to total damage.
    const drops=id==='sample' && ['JJK','JKL','JKK','KJL'].includes(keys);
    if(drops){
      assert.deepEqual([...new Set(hits.map(e=>e.route))],[keys[0],keys.slice(0,2),keys,'R']);
      assert.deepEqual(hits.map(e=>e.combo),hits.map((_,i)=>i===hits.length-1?1:i+1));
      assert.equal(hits.at(-1).kind,'ruler');
      assert.equal(hits.at(-1).damage,9);
    }
    // A roaming blade may already have reached the dummy. Its independent
    // strike counts in session damage without extending the input string.
    const pursuit=id==='yang'&&hits.at(-1)?.route==='rapier';
    const chain=drops||pursuit?hits.slice(0,-1):hits;
    if(pursuit)assert.equal(hits.at(-1).damage,3);
    assert.equal(chain.at(-1)?.route,keys,id+' '+keys);
    const damage=hits.reduce((sum,e)=>sum+e.damage,0);
    assert.deepEqual(d.stats,{hits:drops||pursuit?1:hits.length,damage:drops?9:pursuit?3:damage,
      bestHits:chain.length,bestDamage:chain.reduce((sum,e)=>sum+e.damage,0),total:damage+statusDamage});
  }
  const d=new TrainingDuel(id),moves=motionDemo(id),hits=[];
  const air=[];
  const airFrames=id==='zenith'?230:200;
  for(let i=0;i<airFrames;i++)air.push(...tick(d,moves.get(i)));
  hits.push(...air.filter(e=>e.type==='hit'));
  if(id==='steve'){
    assert.deepEqual(hits.map(e=>e.route),['M','AJ','AK']);
    assert(air.some(e=>e.type==='attack'&&e.airSuper));
    assert(air.some(e=>e.type==='barReady'));
  }else if(id==='scarlett7'){
    // Bounces change arrival order. All missiles remain part of the air super.
    const missiles=hits.filter(e=>e.kind==='phi');
    assert(missiles.length>=3 && missiles.length<=7);
    assert(missiles.every(e=>e.airSuper && e.damage===7 && e.stun===15));
    assert.equal(missiles.filter(e=>e.finisher).length,1);
    assert(hits.at(-1).finisher);
  }else assert(hits.at(-1).airSuper&&hits.at(-1).finisher,id);
  assert.equal(d.stats.hits,hits.length);
  const prior=d.stats.total;
  // Super Gorilla toggles on button edges. Alternate activation and
  // release while the other fighters repeat their held supers.
  let fields=0;
  // Give both slowed supers the same number of cycles. Steve needs two
  // complete pours, including the ten-second locks.
  const frames=id==='steve'?1400:['fei','zenith'].includes(id)?1600:1200;
  for(let t=0;t<frames;t++)fields+=tick(d,{ultimate:id!=='james'||t%54===0}).filter(e=>e.type==='barReady').length;
  if(id==='steve'){
    assert.equal(fields,2);
    assert.equal(d.stats.total,prior);
  }else assert(d.stats.total>prior+d.fighters[1].maxHp,id);
}

// Current numbers survive idle frames, reset on the next clean hit, and
// exclude chip damage, which still counts toward the session total.
for(const id of ['jessie','lily']){
  const d=new TrainingDuel(id), [a,b]=d.fighters;
  const home=b.x;
  let airborne=false,dazed=0;
  for(let t=0;t<150;t++){
    tick(d,{heavy:t===0});
    if(b.y<303&&b.x>home)airborne=true;
    dazed=Math.max(dazed,b.daze);
  }
  assert.equal(b.x,home);
  assert.equal(airborne,id==='lily');
  assert.equal(dazed,id==='jessie'?12:0);
  const first=d.stats.damage;
  d.blocking=true;
  const events=[];
  for(let t=0;t<90;t++)events.push(...tick(d,{heavy:t===5}));
  const chip=events.find(e=>e.type==='block').damage;
  assert(chip>0&&d.stats.damage===first);
  d.blocking=false;
  for(let t=0;t<60;t++)tick(d,{light:t===5});
  assert(d.stats.damage>0&&d.stats.damage<first);
  assert.equal(d.stats.bestDamage,first);
  assert.equal(d.stats.total,first+chip+d.stats.damage);
  for(let t=0;t<80;t++)tick(d,{left:true});
  assert(a.x<b.x-200&&b.x===home);
}

for(const id of ['lily','jessie'])for(const [angle,boards] of [[-33,[false]],[-22.5,[true]],[-24,[false,true]]]){
  const d=new TrainingDuel(id,true), [a,b]=d.fighters, home=b.x;
  assert(home-a.x>=320);
  for(let t=0;t<=42;t++)tick(d,{special:true,aimAngle:angle*Math.PI/180});
  const events=[];
  for(let t=0;t<150;t++)events.push(...tick(d));
  assert.deepEqual(events.filter(e=>e.type==='bounce').map(e=>!!e.element.vertical),boards);
  assert.equal(events.find(e=>e.type==='hit').bounces,boards.length);
  assert.equal(b.x,home);
}
const leo=new TrainingDuel('leo');
for(let t=0;t<120&&!leo.fighters[1].silence;t++)tick(leo,linkInputs('leo',t)[0]);
assert(leo.fighters[1].silence>0&&leo.stats.hits===2&&leo.stats.damage===28&&leo.stats.total===43);
console.log('Training station checks passed');
