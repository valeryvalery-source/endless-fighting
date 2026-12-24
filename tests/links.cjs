// Exercise the same tap, charge and direction input as a two-player game.
// Run with node tests/links.cjs.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

const scripts=LinkReplays;
const buttons={Q:'parry',E:'switchWeapon',J:'light',K:'heavy',L:'special',U:'ultimate'};
function play(id,side,script=scripts[id],defend=()=>({}),length=120) {
  const [gap,...taps]=script;
  const d=side?new Duel('pan',id):new Duel(id,'pan');
  const a=d.fighters[side],b=d.fighters[1-side],forward=a.face;
  b.x=a.x+forward*gap;
  if(id==='tony')a.hp-=30;
  if(id==='james')a.energy=100;
  if(id==='nikolaos')a.ammo-=4;
  const events=[],arrows=[];
  for(let tick=0;tick<length;tick++) {
    const keys={};
    for(const [button,start,end=start] of taps)if(tick>=start && tick<=end)keys[buttons[button]]=true;
    if(id==='lily' && keys.special)Object.assign(keys,{aim:true,aimAngle:-.06});
    const other=id==='pan' && tick===0?{light:true}:defend(tick);
    const cd=a.powerCD;
    const frame=side?d.step(other,keys):d.step(keys,other);
    for(const e of frame) {
      if(e.owner!==side)continue;
      events.push({...e,tick,vy:b.vy,cdChange:cd-a.powerCD});
    }
    for(const p of d.projectiles)if(p.kind==='arrow' && p.route==='L' && p.age===1)
      arrows.push({aim:p.aim,charge:p.charge});
    assert(Number.isFinite(a.x+a.y+b.x+b.y+a.hp+b.hp),id);
  }
  const list=(type,route,kind)=>events.filter(e=>e.type===type &&
    (!route||e.route===route) && (!kind||e.kind===kind));
  return {a,b,d,list,arrows,forward};
}

assert.deepEqual(Object.keys(SkillLinks).sort(),Object.keys(FightGuide).sort());
assert.deepEqual(Object.keys(scripts).sort(),Object.keys(SkillLinks).sort());
const random=Math.random;
try {
  // Eliminate random dazes and guard breaks from the guard checks.
  Math.random=()=>.99;
  for(const side of [0,1])for(const [id,info] of Object.entries(SkillLinks)) {
    const {a,b,d,list,arrows,forward}=play(id,side);
    for(const text of [info.name,info.desc]) {
      assert.equal(text.length,2);
      assert(/[\u4e00-\u9fff]/.test(text[0]) && /^[\x20-\x7e]+$/.test(text[1]));
    }
    const links=list('link');
    assert.equal(links.length,1,id+' should trigger exactly once on side '+side);
    const [link]=links;
    assert.equal(link.name,info.name[0]);
    assert.equal(link.id,id);
    assert.equal(link.target,b.side);
    assert(Number.isFinite(link.x+link.y) && Math.abs(link.face)===1);
    assert.equal(a.linkTime,0);

    switch(id) {
      case 'pan':
        assert.equal(list('parry').length,1);
        assert.equal(list('hit','L','rift').length,1);
        assert.equal(a.riposte,0);
        break;
      case 'jiahui':
        assert.deepEqual(list('hit').map(e=>e.route),['J','JJ','JJK']);
        break;
      case 'zoe':
        assert.equal(list('hit','P','singularity').length,1);
        assert.equal(list('hit','L','star').length,2);
        assert.equal(list('blink','L').length,2);
        assert(Math.abs(b.x-a.x)<110);
        break;
      case 'river':
        assert.equal(list('hit','K','ball').length,1);
        assert(!list('blink').length);
        break;
      case 'sample':
        assert(a.rulerMode);
        assert.deepEqual(list('paint').map(e=>e.paint),[1,3]);
        assert.equal(list('hit','R','ruler').length,1);
        assert.equal(a.paint,0);
        break;
      case 'jessie':
        assert.equal(list('fire','L','arrow')[0].charge,1);
        assert.equal(list('hit','L','arrow')[0].face,-forward);
        break;
      case 'lee':
        assert(a.barbell&&!a.cd);
        assert.equal(a.flurry,0);
        break;
      case 'nikolaos':
        assert.equal(list('hit','L','shell').length,4);
        assert.equal(a.ammo,a.mag-1);
        break;
      case 'scarlett7':
        assert.equal(list('fire','P','star').length,3);
        assert.equal(list('fire','L','orb')[0].effect,'diveCannon');
        assert.equal(list('fire','L','star').length,1);
        assert.equal(list('hit','L','star').filter(e=>e.effect==='orbit').length,1);
        break;
      case 'x':
        assert(!a.gunMode);
        assert.equal(list('blink','K').length,2);
        assert(list('hit','K')[0].greatsword);
        break;
      case 'yang':
        assert.equal(list('hit','K')[0].vy,-8);
        assert.equal(list('hit','K')[0].damage,20);
        assert.equal(b.bind,0);
        break;
      case 'leo':
        assert.equal(list('hit','K','trap').length,1);
        assert.equal(list('fire','L','bullet').length,8);
        assert(!d.projectiles.some(p=>p.kind==='trap'));
        break;
      case 'tony':
        assert.deepEqual(list('heal').map(e=>e.amount),[2]);
        assert.equal(a.hp,a.maxHp-28);
        break;
      case 'seer':
        assert.equal(link.cdChange,61);
        assert.equal(b.mute,0);
        assert.equal(a.orbits,3);
        break;
      case 'leoni':
        assert.deepEqual(list('hit','L').map(e=>e.kind),['chicken','salamander']);
        assert.equal(list('hit','K')[0].face,-forward);
        break;
      case 'lily':
        assert.deepEqual(arrows,[{aim:-.06,charge:0}]);
        assert.equal(b.poisonStacks,1);
        assert.equal(list('hit','K').length,1);
        assert(!list('fire','K').length);
        break;
      case 'james':
        assert(a.beast && a.hp===a.maxHp);
        for(let t=0;t<40;t++)d.step();
        assert.equal(a.hp,a.maxHp-6);
        break;
      case 'steve':
        assert.equal(link.name,'加冰');
        assert.equal(list('hit','L','shaker').length,2);
        assert.equal(list('fire','K','splash').length,9);
        assert(list('hit','K','splash').length>1);
        break;
      case 'zenith':
        assert.equal(list('hit','L','laserKnife').length,1);
        assert(b.lLock>0);
        assert.equal(list('hit','K').length,1);
        break;
      case 'fei':
        assert.equal(list('hookLatch').length,1);
        assert.equal(list('hit','L').length,2);
        assert.equal(list('hit','K').length,1);
        break;
    }

    // A guarded burst must not arm Leo's mine either.
    if(id!=='pan') {
      const guard=play(id,side,scripts[id],()=>({guard:true}));
      assert.equal(guard.list('link').length,0,id+' blocked');
    }
  }
  // Late, incomplete, and uncharged sequences keep the base move.
  const late=play('jessie',0,[56,['K',0],['L',120]],undefined,170);
  assert.equal(late.list('fire','L','arrow')[0].charge,0);
  assert.equal(late.list('link').length,0);
  const single=play('leoni',0,scripts.leoni,t=>({guard:t<21}));
  assert.equal(single.list('hit','L').length,1);
  assert.equal(single.list('link').length,0);
  const trap=play('leo',0,[62,['L',0],['K',49,69]]);
  assert.equal(trap.list('link').length,0);
  assert.equal(trap.list('hit','K').length,1);
  assert.equal(trap.list('fire','K','trap').length,0);
  const cautious=play('lee',0,scripts.lee,t=>({guard:t>42}));
  assert(cautious.a.barbell&&!cautious.a.cd);
  assert.equal(cautious.list('block','L').length,0);
  assert.equal(cautious.list('hit','L').length,0);
} finally {
  Math.random=random;
}
console.log(Object.keys(scripts).length+' skill links passed on both sides');
