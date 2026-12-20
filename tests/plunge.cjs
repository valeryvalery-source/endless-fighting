// Run with node tests/plunge.cjs. Drive held keys and releases through Duel.step.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
const ids=Object.keys(FightGuide);
assert(ids.length>=19);

// Facing changes the sign of the gait. Reversing, stopping and releasing
// must not drop the charge or leave a walk cycle running on the spot.
for(const id of ids)for(const side of [0,1]){
  const d=side?new Duel('pan',id):new Duel(id,'pan'),f=d.fighters[side];
  const step=keys=>side?d.step({},keys):d.step(keys);
  const start=f.x;
  step({heavy:true});
  for(const direction of [f.face,-f.face]){
    const x=f.x;
    for(let t=1;t<=24;t++){
      const events=step({heavy:true,right:direction>0,left:direction<0});
      assert(f.charging&&f.chargeWalking&&!f.action&&f.route==='K',id);
      assert(!events.some(e=>e.type==='attack'));
      near(f.x-x,t*direction*f.s.speed*.35);
      near(f.chargeStep,(f.x-x)*f.face*Math.PI/19);
    }
    step({heavy:true});
    assert(f.charging&&!f.chargeWalking&&f.chargeStep===0,id);
  }
  near(start,f.x);
  assert(step({}).some(e=>e.type==='attack'&&e.route==='K'&&e.charge===1),id);
  assert(!f.charging&&!f.chargeWalking&&f.chargeStep===0,id);
}
{
  const d=new Duel('pan','lee'),[f]=d.fighters;
  f.x=24;
  for(let i=0;i<10;i++)d.step({heavy:true,left:true});
  assert(f.charging&&!f.chargeWalking&&f.chargeStep===0);
}

// Put Pan's near edge exactly at the tip or a single pixel beyond it.
// This checks the live collision, not just the reach advertised to effects.
function plunge(id,held,miss=false,deck=false){
  const d=new Duel(id,'pan',0,0),[f,t]=d.fighters;
  const laser=id==='pan'||id==='leoni';
  const reach=(id==='sample'?78:f.s.heavy)+(laser?50:0);
  if(deck)d.enablePlatforms();
  f.x=320;
  t.x=deck?590:f.x+reach+t.s.width+Number(miss);
  if(id==='sample')d.step({switchWeapon:true});
  d.step({jump:true});
  for(let i=0;i<held;i++){
    d.step({heavy:true});
    assert(f.y<303&&!f.platform&&f.charging&&!f.action&&!f.chargeWalking,id);
  }
  const charge=(held-1)/42;
  const events=d.step({});
  assert(f.variant==='plunge'&&f.route==='AK'&&!f.charging,id);
  assert.equal(f.action.charge,charge);
  assert.equal(f.action.def.laser,laser);
  assert.equal(f.action.def.hits[0].start,id==='x'?9:6);
  let recovery=0;
  for(let i=0;i<45&&f.action;i++){
    if(f.action.landedAt!=null)recovery++;
    events.push(...d.step());
  }
  assert(!f.action,id);
  assert.equal(recovery,10,id+' recovery');
  const only=type=>{
    const matches=events.filter(e=>e.type===type);
    assert.equal(matches.length,1,id+' '+type);
    return matches[0];
  };
  assert.equal(only('attack').charge,charge);
  assert.equal(only('swing').reach,reach);
  assert.equal(only('plungeLand').laser,laser);
  assert.equal(only('land').y,deck?d.platform.y:303);
  if(deck)assert.equal(f.platform,d.platform);
  const hits=events.filter(e=>e.type==='hit');
  assert.equal(hits.length,deck||miss?0:1,id);
  if(hits.length){
    assert.equal(hits[0].route,'AK');
    assert.equal(hits[0].charge,charge);
  }
  return t.maxHp-t.hp;
}
for(const id of ['pan','leoni','yang','x','sample','fei','zenith']){
  assert(plunge(id,22)>plunge(id,1),id);
  assert.equal(plunge(id,22,true),0);
  plunge(id,12,false,true);
}
for(const id of ['x','sample']){
  const d=new Duel(id,'pan'),[f]=d.fighters;
  if(id==='x')d.step({switchWeapon:true});
  d.step({jump:true});
  d.step({heavy:true});
  d.step({});
  assert(f.route==='K'&&f.variant!=='plunge',id+' gun');
}

// A real sword hit midway through L leaves a partial magazine for Q.
// Otherwise all eight bullets leave the barrel before auto-reload begins.
function reload(manual){
  const d=new Duel('leo','pan'),[f,t]=d.fighters;
  f.x=100;t.x=142;
  assert.equal(f.ammo,8);
  const events=[];
  for(let i=0;i<70&&!f.reload;i++)
    events.push(...d.step({special:i===0},{light:manual&&i===11}));
  if(manual){
    assert(!f.reload&&f.ammo>0&&f.ammo<8&&!f.stun);
    events.push(...d.step({parry:true}));
  }else assert.equal(f.ammo,0);
  assert.equal(events.filter(e=>e.type==='fire'&&e.kind==='bullet').length,8-f.ammo);
  assert.equal(events.filter(e=>e.type==='reload').length,1);
  assert.equal(f.reload,24);
  return d;
}
for(const manual of [false,true]){
  const d=reload(manual),[f]=d.fighters;
  const {x,ammo}=f;
  f.energy=100;
  const inputs=['jump','guard','parry','left','right','interact','light','heavy','ultimate','special'];
  for(let left=24;left>0;left--){
    assert.equal(f.reload,left);
    assert.equal(f.ammo,ammo);
    assert(!f.action&&!f.charging&&!f.carry&&!f.queue.length&&!f.pending);
    assert(f.pose==='idle'&&f.x===x&&f.y===303&&f.energy===100);
    d.step(left===1?{jump:true}:{[inputs[(24-left)%inputs.length]]:true});
  }
  assert(!f.reload&&f.ammo===8&&!f.action&&f.pose==='jump'&&f.y<303);

  const interrupted=reload(manual),[a]=interrupted.fighters;
  const rounds=a.ammo,events=[];
  for(let i=0;i<32;i++)events.push(...interrupted.step({guard:true},{light:i===0}));
  assert(events.some(e=>e.type==='hit'&&e.owner===1&&e.damage>0));
  assert.equal(events.filter(e=>e.type==='reloadCancel').length,1);
  assert(!a.reload&&a.ammo===rounds);
}
console.log('Charge walking, plunge reach, platform landing and Regent reload passed.');
