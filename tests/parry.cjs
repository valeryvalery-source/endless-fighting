// Run with node tests/parry.cjs. Verify the reverse trip against the positions
// actually rendered on the way out, independently of the engine's history.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
const xy=p=>[p.x,p.y];

function match(side,id,gap,defender='pan'){
  const d=side?new Duel(defender,id,0,0):new Duel(id,defender,0,0);
  const a=d.fighters[side],b=d.fighters[1-side];
  a.energy=100;
  a.x=side?520:120;
  b.x=a.x+a.face*gap;
  const step=(keys={},guard={})=>side?d.step(guard,keys):d.step(keys,guard);
  return {d,a,b,step};
}

function reflect(side,id,key,gap,at,kind,mode=''){
  const {d,a,b,step}=match(side,id,gap);
  if(kind==='crate'){
    d.enablePlatforms();
    a.x=d.crates[side].x;
    b.x=a.x+a.face*gap;
  }
  const frames=[],events=[];
  let counter=false,elapsed=0;
  for(let t=0;t<165;t++){
    const frozen=!!d.freeze;
    const input=kind==='crate'?{interact:t===0||t===9}:
      kind==='arrow'?{heavy:t<55,jump:t<17,[side?'right':'left']:mode==='move'&&t>=80}:
      {[key]:t===0};
    if(mode==='guard'&&counter&&elapsed===30)input.parry=true;
    const now=step(input,{parry:t===at});
    events.push(...now);
    const p=kind==='crate'?d.crates.find(c=>c.state==='flying'):d.projectiles.find(q=>q.kind===kind);
    if(frozen){
      if(counter&&elapsed<30)assert.equal(a.daze,30-elapsed);
      continue;
    }
    if(t<at){
      const start=now.find(e=>(e.type==='fire'||e.type==='throw')&&e.kind===kind);
      if(start)frames.push(xy(start));
      if(p&&p.launched!==false)frames.push(xy(p));
    } else if(t===at){
      const e=now.find(e=>e.type==='parry');
      assert(e&&e.reflected&&e.kind===kind&&e.duration===30,kind);
      assert(e.owner===b.side&&e.attacker===a.side);
      assert(p.reflected&&p.owner===b.side&&p.originalOwner===a.side);
      assert(a.daze===30&&a.stun===30&&a.pose==='daze');
      if(kind!=='truck')assert.deepEqual(xy(p),frames.pop());
      counter=true;
    } else {
      elapsed++;
      if(elapsed<=30) {
        assert.equal(a.daze,30-elapsed);
        assert.equal(a.pose==='daze',elapsed<30);
      }
      const impact=now.find(e=>e.reflected&&(e.type==='hit'||e.type==='block'));
      if(impact)assert.deepEqual([impact.projectileX,impact.projectileY],frames.pop());
      else if(p?.reflected)assert.deepEqual(xy(p),frames.pop());
    }
  }
  assert.equal(events.filter(e=>e.type==='parry').length,1);
  assert.equal(events.filter(e=>e.type==='daze'&&e.parry).length,1);
  const returns=events.filter(e=>e.reflected&&(e.type==='hit'||e.type==='block'));
  assert.equal(returns.length,mode==='move'?0:1,kind);
  if(returns.length){
    const [hit]=returns;
    assert.equal(hit.type,mode==='guard'?'block':'hit');
    assert(hit.owner===b.side&&hit.kind===kind&&!hit.finisher&&!hit.rangeBonus);
  }
  if(kind==='crate'){
    assert.equal(events.filter(e=>e.type==='shatter').length,1);
    assert.equal(d.crates[side].state,'cooldown');
  }
  if(kind==='arrow'){
    const banks=events.filter(e=>e.type==='bounce');
    assert.equal(banks.length,4);
    assert.deepEqual(banks.slice(0,2).map(xy),banks.slice(2).reverse().map(xy));
  }
}

for(const side of [0,1]){
  reflect(side,'sample','heavy',175,16,'bullet');
  reflect(side,'leoni','special',330,43,'chicken');
  reflect(side,'leoni','special',330,43,'chicken','guard');
  reflect(side,'lee','ultimate',310,51,'truck');
  reflect(side,'river','ultimate',310,32,'ball');
  reflect(side,'pan','interact',170,20,'crate');
  reflect(side,'jessie','heavy',400,95,'arrow');
  reflect(side,'lily','heavy',400,95,'arrow','move');

  // The paint reward falls from the sky rather than the shooter's muzzle.
  // It must rise up the same column without seeking the distant shooter.
  {
    const {d,a,step}=match(side,'sample',175);
    a.paint=2;
    const path=[];
    let rising=0;
    for(let t=0;t<125;t++){
      const current=d.projectiles.find(p=>p.kind==='ruler'),frozen=!!d.freeze;
      const events=step({heavy:t===0},{parry:current&&!current.reflected&&current.y>180});
      if(frozen)continue;
      const p=d.projectiles.find(p=>p.kind==='ruler');
      if(!p||p.y<0)continue;
      if(!p.reflected)path.push(xy(p));
      else {
        assert(p.vy<0);
        assert.deepEqual(xy(p),path.pop());
        rising++;
      }
      assert(!events.some(e=>e.reflected&&e.type==='hit'));
    }
    assert(rising>10&&!path.length&&!d.projectiles.length);
    assert.equal(a.hp,a.maxHp);
  }

  // Melee, traps and stationary fields never create a returning projectile.
  for(const [id,key,gap,at] of [['pan','heavy',44,11],['zoe','ultimate',240,14],['leo','special',75,11]]){
    const {d,a,b,step}=match(side,id,gap,'sample');
    step({},{switchWeapon:true});
    assert(b.rulerMode);
    a.dazeCD=120;
    for(let t=0;t<at;t++)step({[key]:t===0});
    const parry=step({},{parry:true}).find(e=>e.type==='parry');
    assert(parry&&!parry.reflected&&!d.projectiles.length);
    assert.equal(a.hp,a.maxHp-(key==='heavy'?7:0));
    assert(a.daze===30&&a.pose==='daze');
    for(let i=0;i<30;i++){
      while(d.freeze)step();
      step();
      assert.equal(a.daze,29-i);
    }
    assert(!a.stun);
  }

  // Five simultaneous pellets reflect but only one parry reward is granted.
  const {d,a,b,step}=match(side,'x',52);
  step({switchWeapon:true});
  for(let t=0;t<10;t++)step({heavy:t===0});
  const parries=step({},{parry:true}).filter(e=>e.type==='parry');
  assert.equal(parries.length,1);
  assert.equal(b.energy,20);
  assert.equal(d.projectiles.filter(p=>p.reflected).length,5);
  while(d.freeze)step();
  assert.equal(step().filter(e=>e.type==='hit'&&e.reflected).length,5);
  assert.equal(a.daze,29);
}
console.log('Parry and reverse flight checks passed');
