// Run with node tests/parry.cjs. Verify the reverse trip against the positions
// actually rendered on the way out, independently of the engine's history.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
const xy=p=>[p.x,p.y];
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);

// The return can cover fractional ticks. Check interpolation separately
// from the simulation and allow a hit to cut the last segment short.
function checkPoint(path,time,pos,hit=false){
  if(hit){
    assert(path.some((q,i)=>{
      if(!i||q.time<time||path[i-1].time>time+1.25)return false;
      const a=path[i-1],dist=(x,y)=>Math.hypot(x-pos[0],y-pos[1]);
      return Math.abs(dist(q.x,q.y)+dist(a.x,a.y)-Math.hypot(q.x-a.x,q.y-a.y))<1e-6;
    }));
    return;
  }
  const i=path.findIndex(q=>q.time>=time);
  const a=path[Math.max(0,i-1)],b=path[i],t=i?(time-a.time)/(b.time-a.time):0;
  near(pos[0],a.x+(b.x-a.x)*t);
  near(pos[1],a.y+(b.y-a.y)*t);
}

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
  let counter=false,elapsed=0,path;
  for(let t=0;t<165;t++){
    const frozen=!!d.freeze;
    const input=kind==='crate'?{interact:t===0||t===9}:
      kind==='arrow'?{[key]:t<55,jump:t<17,[side?'right':'left']:mode==='move'&&t>=80}:
      {[key]:t===0};
    if(mode==='guard'&&counter)input.guard=true;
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
      if(kind==='truck')frames.push(xy(p));
      else assert.deepEqual(xy(p),frames.at(-1));
      path=p.path;
      assert.deepEqual(path.filter(q=>Number.isInteger(q.time)).map(xy),frames);
      assert(p.returns===1&&e.returns===1&&p.speedScale===1.25);
      counter=true;
    } else {
      elapsed++;
      if(elapsed<=30) {
        assert.equal(a.daze,30-elapsed);
        assert.equal(a.pose==='daze',elapsed<30);
      }
      const impact=now.find(e=>e.reflected&&(e.type==='hit'||e.type==='block'));
      const time=Math.max(0,frames.length-1-1.25*elapsed);
      if(impact)checkPoint(path,time,[impact.projectileX,impact.projectileY],true);
      else if(p?.reflected)checkPoint(path,time,xy(p));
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
  reflect(side,'leoni','special',390,50,'chicken','guard');
  reflect(side,'lee','ultimate',310,51,'truck');
  reflect(side,'river','ultimate',310,32,'ball');
  reflect(side,'pan','interact',170,20,'crate');
  reflect(side,'jessie','special',400,97,'arrow');
  reflect(side,'lily','special',400,97,'arrow','move');

  // The paint reward falls from the sky rather than the shooter's muzzle.
  // It must rise up the same column without seeking the distant shooter.
  {
    const {d,a,step}=match(side,'sample',175);
    a.paint=2;
    let rising=0,peak;
    for(let t=0;t<125;t++){
      const current=d.projectiles.find(p=>p.kind==='ruler'),frozen=!!d.freeze;
      const events=step({heavy:t===0},{parry:current&&!current.reflected&&current.y>180});
      if(frozen)continue;
      const p=d.projectiles.find(p=>p.kind==='ruler');
      if(!p||p.y<0)continue;
      if(!p.reflected)peak=xy(p);
      else {
        assert(p.vy<0);
        near(p.x,peak[0]);
        near(p.y,peak[1]-13*1.25*rising);
        rising++;
      }
      assert(!events.some(e=>e.reflected&&e.type==='hit'));
    }
    assert(rising>10&&!d.projectiles.length);
    assert.equal(a.hp,a.maxHp);
  }

  // Melee, traps and stationary fields never create a returning projectile.
  for(const [id,key,gap,at] of [['pan','heavy',44,11],['seer','ultimate',240,14],['leo','special',62,93]]){
    const {d,a,b,step}=match(side,id,gap,'sample');
    step({},{switchWeapon:true});
    assert(b.rulerMode);
    a.dazeCD=120;
    for(let t=0;t<at;t++)step(id==='leo'?{special:t===0,heavy:t>=49&&t<72}:{[key]:t===0});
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
// Real alternating Q edges. Fire only once. No resetting meters, cooldowns,
// stuns or projectiles between returns, including the point-blank shotgun.
function rally(side,id,key,gap,at,kind,count){
  const {d,a,b,step}=match(side,id,gap);
  if(kind==='crate'){
    d.enablePlatforms();
    a.x=d.crates[side].x;b.x=a.x+a.face*gap;
  }
  const scatter=id==='x'&&kind==='bullet';
  if(scatter)step({switchWeapon:true});
  const current=()=>kind==='crate'?d.crates.find(c=>c.state==='flying'):d.projectiles.find(p=>p.kind===kind);
  let track,armed=0,damage=0,number=0,buffered=0;
  const events=[];
  for(let t=0;t<800;t++){
    const keys=kind==='crate'?{interact:t===0||t===9}:
      kind==='arrow'?{[key]:t<55,jump:t<17}:{[key]:t===0};
    const defense={parry:t===at};
    const p=current();
    if(p?.reflected&&p.returns<count&&p.returns!==armed){
      const receiver=d.fighters[1-p.owner];
      assert(d.canReturn(receiver)&&!d.canReturn(d.fighters[p.owner]));
      const remaining=p.direction<0?p.path[Math.ceil(p.cursor)].time:
        p.path.at(-1).time-p.path[Math.floor(p.cursor)].time;
      if(remaining<=7*p.speedScale){
        (receiver===a?keys:defense).parry=true;
        armed=p.returns;
        if(d.freeze)buffered++;
      }
    }
    // A late bullet now travels farther than the full length of the track
    // per tick. Move the recipient into its middle to exercise swept contact.
    if(p?.returns===51)a.x=side?420:220;
    const frame=step(keys,defense);
    events.push(...frame);
    for(const e of frame)if(e.type==='parry'){
      const q=current();
      number++;
      if(!track)track=q.path;
      assert.equal(q.path,track);
      assert(!q.history&&q.originalOwner===side);
      assert.equal(q.direction,number%2?-1:1);
      assert.equal(e.owner,number%2?1-side:side);
      assert(e.returns===number&&q.returns===number&&q.owner===e.owner);
      assert(e.speedScale===1+.25*number&&q.speedScale===e.speedScale);
      assert(e.returnDamage>damage&&q.item.damage===e.returnDamage);
      damage=e.returnDamage;
      assert.equal(d.fighters[e.attacker].daze,30);
      if(kind==='crate'&&number===2)assert(a.parryDaze>0&&a.stun===a.parryDaze&&!a.parry);
    }
    if(frame.some(e=>e.type==='hit'&&e.reflected))break;
  }
  assert.equal(number,count,kind);
  const hits=events.filter(e=>e.type==='hit'&&e.reflected);
  assert.equal(hits.length,scatter?5:1);
  assert(hits.every(e=>e.returns===count&&e.damage===damage&&e.owner===(count%2?1-side:side)));
  if(count===51)near(Math.abs(hits[0].projectileX-a.x),a.s.width+4);
  if(scatter)assert.equal(buffered,count-1);
  if(kind==='crate'){
    assert.equal(events.filter(e=>e.type==='shatter').length,1);
    const victim=d.fighters[1-hits[0].owner];
    assert(victim.parryDaze>0&&victim.stun===victim.parryDaze);
    const remaining=victim.parryDaze;
    for(let i=0;i<remaining;i++){
      while(d.freeze)step();
      step();
      assert.equal(victim.daze,remaining-i-1);
    }
    assert(!victim.stun);
  }
  if(kind==='arrow')assert.equal(events.filter(e=>e.type==='bounce').length,2*(count+1));
  assert(!current());
}
for(const side of [0,1]){
  rally(side,'sample','heavy',175,16,'bullet',51);
  rally(side,'leoni','special',140,20,'chicken',5);
  rally(side,'lee','ultimate',310,51,'truck',4);
  rally(side,'river','ultimate',310,32,'ball',5);
  for(const id of Object.keys(FightGuide))rally(side,id,'interact',170,20,'crate',6);
  rally(side,'jessie','special',400,97,'arrow',6);
  rally(side,'x','heavy',52,10,'bullet',5);
}

// Hold Q from the first frame of hitstop. A return at tick eight is valid,
// tick nine is too late, and holding cannot rearm it or trigger a reload.
for(const [gap,tick,expected] of [[190,17,2],[205,18,1]]){
  const {d,a,step}=match(0,'sample',gap);
  const events=[];
  for(let t=0;t<75;t++){
    events.push(...step({heavy:t===0,parry:t>tick},{parry:t===16}));
    if(a.returnWindow)assert(a.parryDaze&&!a.parry&&!a.reload);
  }
  assert.equal(events.filter(e=>e.type==='parry').length,expected);
  assert.equal(events.find(e=>e.type==='hit').returns,expected);
  assert(!events.some(e=>e.type==='reload')&&!d.canReturn(a));
}

// The computer also counters by pressing Q, even with a gun equipped.
const random=Math.random;
try {
  Math.random=()=>.5;
  const d=new Duel('pan','sample',6),events=[];
  d.fighters[0].x=80;d.fighters[1].x=380;
  for(let t=0;t<125;t++){
    const p=d.projectiles.find(p=>!p.reflected);
    events.push(...d.step({parry:p&&p.x<140}));
  }
  assert(events.some(e=>e.type==='parry'&&e.owner===1&&e.returns===2));
  assert(events.some(e=>e.type==='hit'&&e.owner===1&&e.returns===2));
} finally { Math.random=random; }
console.log('Parry and reverse flight checks passed');
