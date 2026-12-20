// Run with node tests/aim.cjs. Fixed simulation steps, no browser required.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
const deg=Math.PI/180;
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);

function match(id,side=0,distance=400) {
  const d=side?new Duel('pan',id):new Duel(id,'pan');
  const a=d.fighters[side], b=d.fighters[1-side];
  a.x=side?560:80;
  b.x=a.x+a.face*distance;
  a.energy=100;
  return {a,b,d,step:keys=>side?d.step({},keys):d.step(keys)};
}

for(const id of Object.keys(FightGuide))for(const side of [0,1]){
  const {a,step,d}=match(id,side);
  if(a.system!=='bow'){
    step({aim:true,jump:true,aimAngle:-.5});
    assert.equal(a.pose,'jump');
    assert(!a.aim&&!a.aiming);
    assert.deepEqual(aimGuide(a),{points:[],bounces:[],melee:false});
    const guard=match(id,side);
    guard.step({aim:true,guard:true});
    assert.equal(guard.a.pose,'guard');
    for(let t=0;t<45;t++)step({aim:true});
    for(let t=0;t<24;t++){
      step({aim:true,aimAngle:-.5,heavy:t===0});
      assert(!a.aim&&!a.aiming&&d.projectiles.every(p=>!p.aim));
    }
    continue;
  }
  for(let t=0;t<45;t++)step({aim:true,jump:true});
  near(a.aim,-55*deg);
  assert(a.aiming&&a.y===303&&a.pose==='idle');
  const {points,melee}=aimGuide(a);
  assert(points.length>1&&points.every(p=>Number.isFinite(p.x+p.y)));
  assert((points.at(-1).x-a.x)*a.face>0);
  assert.equal(melee,false);
  for(let t=0;t<60;t++)step({aim:true,guard:true,down:true});
  near(a.aim,25*deg);
  assert.equal(a.pose,'idle');
  step({});
  assert(!a.aiming&&!a.aim&&!a.guardTap&&!a.jumpTap);
  step({aim:true,aimAngle:-.25});
  near(a.aim,-.25);
  step({aim:true,light:true});
  near(a.aim,-.25);
  assert.equal(a.pose,'light');
}

for(const key of ['jump','guard']){
  const {a,step}=match('lily');
  step({aim:true,[key]:true});
  for(let i=0;i<12;i++)step({[key]:true});
  assert.equal(a.pose,'idle');
  step({});
  step({[key]:true});
  assert.equal(a.pose,key);
}

function shoot(side,up,charge) {
  const {a,b,d,step}=match('jessie',side);
  for(let t=0;t<=charge;t++)step({heavy:true,jump:t<up});
  assert(a.drawing&&a.aiming);
  near(a.aim,-up*1.5*deg);
  const {points}=aimGuide(a);
  step({});
  assert(!a.drawing&&!a.aiming);
  for(let t=0;t<70;t++){
    step({});
    const p=d.projectiles[0];
    if(!p)continue;
    const point=points[p.age];
    if(point&&point.y<303){near(p.x,point.x);near(p.y,point.y)}
    near(p.aim,-up*1.5*deg);
  }
  return b.maxHp-b.hp;
}

for(const side of [0,1]){
  assert.equal(shoot(side,0,42),0,'A flat arrow should fall short');
  assert(shoot(side,7,42)>0,'Raising a full draw should reach the opponent');
  assert.equal(shoot(side,7,9),0,'Short draw should not travel as far');
  const {a,d,step}=match('jessie',side);
  step({heavy:true,guard:true});
  assert(a.drawing&&a.aim>0);
  step({heavy:true,parry:true});
  for(let i=0;i<15;i++)step({heavy:true});
  step({});
  assert(!a.action&&!a.drawing&&!a.aim&&!d.projectiles.length);
  step({heavy:true});
  assert(a.drawing);
  d.stagger(a,30,0,0,true);
  assert(!a.aiming&&!a.drawing&&a.pose==='daze');
}

// Identical special arrows must not home in on different target coordinates.
function volley(distance) {
  const {d,step}=match('jessie',0,distance);
  step({aim:true,aimAngle:-.35,ultimate:true});
  const arrows=[];
  for(let i=0;i<50;i++){
    step({});
    for(const p of d.projectiles)if(p.age===1)arrows.push([p.x,p.y,p.vx,p.vy]);
  }
  return arrows;
}
const arrows=volley(490);
assert.equal(arrows.length,6);
assert.deepEqual(arrows,volley(345));
assert(arrows.every(([x,y,vx,vy])=>vx>0&&vy<0));

// Injecting an angle cannot turn a grounded punch into an anti-air.
for(const angle of [0,-.85]){
  const {b,step}=match('lee',0,34);
  b.y=230;
  step({aim:true,aimAngle:angle,heavy:true});
  let hit=false;
  for(let t=0;t<14;t++){
    b.y=230;b.vy=0;
    if(step({}).some(e=>e.type==='hit'))hit=true;
  }
  assert.equal(hit,false);
}
const demo=match('jessie',0,44), moves=motionDemo('jessie'), hits=[];
for(let i=0;i<190;i++)hits.push(...demo.step(moves.get(i)).filter(e=>e.type==='hit'));
assert.equal(hits.at(-1).combo,9);
assert(hits.at(-1).airSuper&&hits.at(-1).finisher);
console.log('Aim checks passed');
