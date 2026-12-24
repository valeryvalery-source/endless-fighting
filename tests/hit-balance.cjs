// Run with node tests/hit-balance.cjs. Exercise both input sides.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
const psyche=['seer','scarlett7','zoe','tony','steve'], guns=['sample','leo','nikolaos'];
const attack=(key,frames=1)=>t=>({[key]:t<frames});
const charge=attack('heavy',100);
const idle=()=>({});
function bout(id,side,foe='pan',gap=44) {
  const d=side?new Duel(foe,id):new Duel(id,foe);
  const a=d.fighters[side],b=d.fighters[1-side];
  b.x=a.x+gap*a.face;
  const step=(keys,defense)=>side?d.step(defense,keys):d.step(keys,defense);
  function run(input=idle,defend=idle,length=55) {
    const events=[];
    for(let i=0;i<length;i++)events.push(...step(input(i),defend(i)));
    return events;
  }
  return {d,a,b,run,step};
}
const hits=events=>events.filter(e=>e.type==='hit');
for(const side of [0,1]){
  // Even a fully charged K must leave a defender free to finish a move.
  for(const id of [...psyche,...guns])for(const [key,held] of [['light',1],['heavy',1],['heavy',43]]){
    const {b,run}=bout(id,side,'pan',id==='zoe'&&key==='heavy'?145:44),startX=b.x;
    const contacts=hits(run(attack(key,held),charge,80));
    const label=id+'/'+key+'/'+held;
    if((id==='steve'||id==='zoe')&&key==='light'){
      assert.equal(contacts.length,1);
      assert(contacts[0].damage>0&&contacts[0].stun>0,label);
      assert(b.charge<1,label);
      continue;
    }
    assert(contacts.length&&contacts.every(e=>e.damage>0&&!e.stun&&!e.dazed),label);
    assert.equal(b.charge,1,label);
    assert(b.charging&&!b.stun&&!b.daze&&!b.block&&!b.vy&&b.y===303,label);
    if(psyche.includes(id))assert((b.x-startX)*(side?-1:1)>4,label+' repulsion');
    else assert(!b.vx&&b.x===startX,label+' no gun push');
  }
  {
    const {b,run}=bout('zoe',side);
    const upper=hits(run(attack('heavy'),charge,15));
    assert.equal(upper[0].variant,'gravityUpper');
    assert(upper[0].stun>0&&!b.charging&&b.y<303);
  }
  for(const [id,key,gap,total] of [['x','light',170,3],['sample','heavy',170,4],
    ['sample','special',170,9],['nikolaos','special',170,11],['leo','special',170,15]]){
    for(const guard of [false,true]){
      const {a,b,step,run}=bout(id,side,'pan',gap);
      if(id==='x')step({switchWeapon:true});
      const x=b.x;
      const events=run(attack(key),guard?()=>({guard:true}):charge,80);
      const contacts=events.filter(e=>e.type===(guard?'block':'hit'));
      assert(contacts.length&&contacts.every(e=>!e.stun&&(!guard||e.bulletGuard)));
      assert(!b.block&&!b.stun&&!b.vx&&!b.vy&&b.x===x);
      if(!guard)assert(b.charging&&b.charge===1);
      if(id==='leo'){
        assert.equal(a.mag,8);
        assert.equal(contacts.length,8);
        assert.equal(a.ammo,8);
        assert.equal(events.filter(e=>e.type==='reload').length,1);
      }
      assert.equal(b.maxHp-b.hp,guard?0:total,id+' '+key);
    }
  }
  // The headbutt stays interruptible. Only an unguarded hit places a
  // mine, and the target can still guard during the 12-frame warning.
  for(const mode of ['stand','guard','blockHead','jump']){
    const {a,b,step,d}=bout('leo',side,'pan',62);
    a.hp=10;
    let mine=false;
    for(let t=0;t<100;t++){
      const events=step({special:t===0,heavy:t>=49&&t<72},
        {guard:t>=81&&mode==='blockHead'||t>81&&mode==='guard',jump:t===82&&mode==='jump'});
      const trigger=events.find(e=>e.kind==='trap'&&e.type==='fire');
      if(trigger){
        assert.equal(t,81);
        assert.equal(trigger.x,b.x);
        assert.equal(trigger.y,b.y);
        assert(events.some(e=>e.type==='link'&&e.id==='leo'));
        assert(!b.stun);
        mine=true;
      }
      if(t>81&&t<93)assert(!events.some(e=>e.kind==='trap'));
      if(t===93){
        const hit=events.find(e=>e.kind==='trap'&&['hit','block'].includes(e.type));
        if(mode==='stand'||mode==='guard'){
          assert.equal(hit.type,mode==='stand'?'hit':'block');
          assert.equal(hit.damage,mode==='stand'?10:2);
          assert.equal(b.silence,120);
        }else assert(!hit);
      }
    }
    assert.equal(mine,mode!=='blockHead');
    assert.equal(d.projectiles.some(p=>p.kind==='trap'),mode==='jump');
  }
  // X retains pellet impact, and the ruler, powers and supers can still launch or stun.
  {
    const {step,run}=bout('x',side);
    step({switchWeapon:true});
    const spread=hits(run(attack('heavy'),charge));
    assert.equal(spread.length,5);
    assert(spread.every(e=>e.effect==='scatter'&&e.stun>0));
  }
  {
    const {step,run}=bout('sample',side);
    step({switchWeapon:true});
    assert(hits(run(attack('light')))[0].stun>0);
  }
  for(const [id,key] of [['leo','ultimate'],['zoe','special'],['nikolaos','ultimate']]){
    const {a,run}=bout(id,side);
    a.energy=100;
    assert(hits(run(attack(key),idle,105)).some(e=>e.stun>0),id);
  }
  // Attacks that do no stagger and rounds blocked for zero still spoil a
  // reload. Old clips stay unchanged until a new Q completes in full.
  for(const gun of [...guns,'x'])for(const [id,key,guard] of
    [['pan','light',false],['zoe','light',false],['scarlett7','light',false],['sample','heavy',true]]){
    const {b,step,run}=bout(id,side,gun);
    if(gun==='x')step({},{switchWeapon:true});
    b.ammo=1;
    step({},{parry:true});
    assert.equal(b.reload,gun==='leo'?24:72);
    const events=run(attack(key),()=>({guard}),90);
    assert.equal(events.filter(e=>e.type==='reloadCancel'&&e.owner===b.side).length,1,gun);
    assert(!b.reload&&b.ammo===1);
    step({},{parry:true});
    assert.equal(b.reload,gun==='leo'?24:72);
    run(idle,idle,b.reload-1);
    assert.equal(b.ammo,1);
    step();
    assert.equal(b.ammo,b.mag);
  }
  // Interrupt the automatic reload after expending the last cartridge.
  // A dry trigger should begin a new reload without any free pellets.
  {
    const {b,step,run}=bout('scarlett7',side,'x',120);
    step({},{switchWeapon:true});
    b.ammo=1;
    const events=run(attack('light'),attack('heavy'),60);
    assert.equal(events.filter(e=>e.type==='fire'&&e.owner===b.side).length,5);
    assert(events.some(e=>e.type==='reloadCancel'));
    assert(!b.reload&&!b.ammo);
    const dry=run(idle,attack('heavy'),26);
    assert(!dry.some(e=>e.type==='fire'||e.type==='attack'));
    assert(b.reload&&!b.ammo);
  }
  for(const [id,key] of [['sample','heavy'],['leo','special'],['nikolaos','heavy']]){
    const {a,step,run}=bout(id,side);
    a.ammo=0;
    if(id==='nikolaos')step({jump:true});
    const events=run(attack(key),idle,id==='leo'?23:30);
    assert.equal(events.filter(e=>e.type==='reload').length,1);
    assert(a.reload>0&&!a.ammo&&!a.cd);
    assert(!events.some(e=>e.type==='fire'));
  }
  // Check real gains. Multipliers apply after rounding and the target
  // receives double the ordinary gain against rounds and spells.
  for(const id of ['pan','zoe','sample'])for(const target of ['pan','zoe','sample']){
    const {a,b,run}=bout(id,side,target);
    const contacts=hits(run(attack('heavy')));
    assert.equal(contacts.length,1);
    const {damage}=contacts[0],rate={pan:4,zoe:5,sample:3};
    assert.equal(a.energy,Math.ceil(damage*1.45)*rate[id]/10);
    assert.equal(b.energy,Math.ceil(damage*1.05)*rate[target]*(id==='pan'?1:2)/10);
  }
}
console.log('Hit reactions, reload interruption, firearm damage and slower super gain passed.');
