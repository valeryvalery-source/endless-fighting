// Samplè's two loadouts, paint marks and falling ruler. Run with node tests/ruler.cjs.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function match(side=0,gap=60,foe='pan') {
  const d=side?new Duel(foe,'sample'):new Duel('sample',foe);
  const a=d.fighters[side],b=d.fighters[1-side];
  b.x=a.x+a.face*gap;
  const step=(own={},opp={})=>side?d.step(opp,own):d.step(own,opp);
  return {d,a,b,step};
}
const buttons={J:'light',K:'heavy',L:'special'};
const find=(events,type,kind)=>events.find(e=>e.type===type&&e.kind===kind);

for(const side of [0,1]){
  // Long press and repeated taps cannot toggle twice in the same switch window.
  // Changing weapons while charging discards the charge without firing.
  {
    const {a,step}=match(side);
    assert.equal(a.rulerMode,false);assert.equal(a.paint,0);
    for(let i=0;i<12;i++)step({heavy:true});
    const swap=step({heavy:true,switchWeapon:true});
    assert(find(swap,'switch').rulerMode);
    assert(a.rulerMode&&!a.charging&&!a.charge&&!a.action);
    assert.equal(a.switchCD,20);
    for(let i=0;i<30;i++){
      const events=step({switchWeapon:i!==4,heavy:i<14});
      assert(!events.some(e=>e.type==='attack'||e.type==='switch'));
    }
    step();
    assert.equal(find(step({switchWeapon:true}),'switch').rulerMode,false);
    const events=[];
    for(let t=0;t<50;t++)events.push(...step({heavy:t===0}));
    assert(find(events,'hit','bullet'));assert.equal(a.mag-a.ammo,1);
    assert.equal(a.paint,1);
    // Q still reloads the pistol. A reload in progress cannot disable the ruler.
    step({parry:true});assert(a.reload&&!a.parry);
    step({switchWeapon:true});
    step({heavy:true});step();
    assert(a.rulerMode&&a.reload&&a.action.def.variant==='sweep');
  }
  const heavyDamage=[0,21,42,70].map(duration=>{
    const {a,b,step}=match(side,86);
    step({switchWeapon:true});
    for(let i=0;i<=duration;i++)step({heavy:true});
    assert.equal(a.charge,Math.min(1,duration/42));
    step();
    assert.equal(a.action.def.hits[0].reach,78);
    for(let i=0;i<35;i++)step();
    assert.equal(a.ammo,a.mag);assert.equal(a.paint,1);
    return b.maxHp-b.hp;
  });
  assert.deepEqual(heavyDamage,[13,18,23,23]);

  // All five finishers are melee, despite the shared pistol button sequences.
  const guide=FightGuide.sample.ruler;
  assert.deepEqual(guide.combos.map(c=>c.keys),FightGuide.sample.combos.map(c=>c.keys));
  for(const {keys,name} of guide.combos){
    const {a,step}=match(side),events=[];
    step({switchWeapon:true});
    a.ammo=0;a.reload=72;
    for(let t=0;t<130;t++){
      const key=keys[t/10];
      events.push(...step(key?{[buttons[key]]:true}:{}));
    }
    assert(events.some(e=>e.type==='hit'&&e.route===keys&&e.rulerMode),keys);
    assert(events.some(e=>e.type==='chain'&&e.name===name),keys);
    assert(!events.some(e=>e.type==='fire'&&e.kind!=='ruler'));
    assert.equal(events.filter(e=>e.type==='paint'&&e.first).length,keys.length);
    assert.equal(events.filter(e=>e.type==='ruler').length,1);
    assert.equal(a.paint,keys.length%3);
  }
  // A launcher, both aerial links and the shared super keep the alternate
  // loadout. The four beacon pulses are a single new mark after the drop.
  {
    const {a,step}=match(side,70),events=[],demo=motionDemo('sample');
    a.energy=100;
    step({switchWeapon:true});
    for(let t=0;t<200;t++){
      const keys=demo.get(t)||{};
      events.push(...step(side?{...keys,left:keys.right,right:keys.left}:keys));
    }
    const hits=events.filter(e=>e.type==='hit');
    assert.deepEqual(hits.slice(0,3).map(e=>e.route),['M','AJ','AK']);
    assert.equal(hits[0].motion,guide.motion.name);
    assert(hits.at(-1).airSuper&&hits.at(-1).finisher);
    assert.equal(events.filter(e=>e.type==='ruler').length,1);
    assert.equal(a.paint,1);
    assert(a.rulerMode&&a.ammo===a.mag);
  }

  // The two swings of L and three shells of a burst each grant one mark.
  for(const rulerMode of [false,true]){
    const {a,step}=match(side),events=[];
    if(rulerMode)step({switchWeapon:true});
    for(let t=0;t<85;t++)events.push(...step({special:t===0}));
    const strokes=events.filter(e=>e.type==='paint');
    assert.equal(strokes.length,rulerMode?2:3);
    assert.equal(strokes.filter(e=>e.first).length,1);
    assert(strokes.every(e=>e.paint===1&&e.rulerMode===rulerMode));
    assert.equal(a.paint,1);
  }

  // A mark targets the end of natural knockback. It never follows a dodge.
  // Parrying plays the vertical flight backwards and stuns the attacker.
  for(const defense of ['none','guard','parry','walk']){
    const {a,b,d,step}=match(side),events=[];
    let column,reflected=false;
    for(let t=0;t<140;t++){
      const p=d.projectiles.find(p=>p.kind==='ruler');
      if(p){
        assert.equal(p.x,column);
        if(p.reflected){
          assert.equal(p.owner,b.side);assert(p.vy<0);reflected=true;
        }else if(p.age<p.delay){
          assert.equal(p.y,-12);assert.equal(p.delay,20);
        }
      }
      const tap=!!p&&!p.reflected;
      const e=step({switchWeapon:!t,light:[5,15,25].includes(t)},{
        [side?'left':'right']:tap&&defense==='walk',
        guard:tap&&defense==='guard',parry:tap&&defense==='parry'&&p.age===35
      });
      const marker=find(e,'ruler','ruler');
      if(marker)column=marker.x;
      events.push(...e);
    }
    assert.deepEqual(events.filter(e=>e.type==='paint').map(e=>e.paint),[1,2,3]);
    assert.equal(events.filter(e=>e.type==='ruler').length,1);
    assert(find(events,'fire','ruler'));
    assert.equal(!!find(events,'hit','ruler'),defense==='none');
    assert.equal(!!find(events,'block','ruler'),defense==='guard');
    assert.equal(!!find(events,'explode','ruler'),defense==='walk');
    assert.equal(reflected,defense==='parry');
    if(reflected)assert(events.some(e=>e.type==='daze'&&e.owner===side&&e.parry));
    assert.equal(a.paint,0);assert.equal(d.projectiles.length,0);
  }
  // A delayed bullet keeps its launch identity across a weapon switch.
  {
    const {a,b,step}=match(side,340),events=[];
    for(let t=0;t<54;t++)events.push(...step({heavy:t===0,switchWeapon:t===21}));
    assert(a.rulerMode&&a.paint===1);
    assert.equal(find(events,'paint').rulerMode,false);
    b.x=a.x+a.face*44;
    for(let t=0;t<90;t++)events.push(...step({light:t===0||t===10}));
    assert(find(events,'hit','ruler'));
    assert.equal(a.paint,0);
  }
  // A blocked or parried attack never leaves a mark. A successful Q enables K.
  {
    const {a,step}=match(side,43),events=[];
    step({switchWeapon:true});
    for(let t=0;t<30;t++)events.push(...step({light:!t},{guard:true}));
    assert(find(events,'block'));assert.equal(a.paint,0);
    for(let t=0;t<15;t++)events.push(...step({parry:t===3},{light:!t}));
    assert(find(events,'parry'));assert(a.riposte);
    step({heavy:true});step();
    assert.equal(a.action.def.variant,'drive');
  }
}

for(const rulerMode of [false,true]){
  const d=new TrainingDuel('sample'),[a,b]=d.fighters,events=[];
  a.rulerMode=rulerMode;
  // Leave time for the dummy to walk home after the full overhead daze.
  for(let t=0;t<240;t++)events.push(...d.step({light:[0,10,20].includes(t)}));
  assert.equal(find(events,'hit','ruler').stun,90);
  assert(!b.stun&&!b.daze);
  assert.equal(b.x,Math.max(d.home,a.x+a.s.width+b.s.width+4));
  assert.deepEqual(d.stats,{hits:1,damage:9,bestHits:3,bestDamage:rulerMode?18:14,total:rulerMode?27:23});
}
const savedRandom=Math.random;
try{
  Math.random=()=>.5;
  const d=new Duel('pan','sample',6),[a,b]=d.fighters;
  b.x=a.x+66;
  const events=[];
  for(let i=0;i<90;i++)events.push(...d.step());
  assert(events.some(e=>e.type==='switch'&&e.rulerMode&&e.owner===1));
  assert(events.some(e=>e.type==='hit'&&e.rulerMode&&e.owner===1));
  a.x=40;b.x=600;
  for(let i=0;i<100;i++)events.push(...d.step());
  assert(events.some(e=>e.type==='switch'&&!e.rulerMode&&e.owner===1));
}finally{Math.random=savedRandom}
console.log('Samplè weapon, paint and ruler checks passed');
