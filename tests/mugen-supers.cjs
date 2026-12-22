// Exercise the actual squad clocks, shot collision, defenses and assist fields.
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','run'])require('../mugen/'+name+'.js');

function arena(id,dx=61,face=1){
  const party=[id,...['lee','jessie','zoe'].filter(i=>i!==id).slice(0,2)];
  const g=new MugenRun(party),h=g.player;
  g.mobs=[];g.objects=[];g.shots=[];
  Object.assign(h,{x:314,face,energy:100});
  function add(dx){
    const m=g.spawn(0,h.x+dx*face,h.y);
    return Object.assign(m,{hp:10000,maxHp:10000,awake:true,shield:0});
  }
  const m=add(dx),shots=[],hits=[],shoot=g.shoot.bind(g),damage=g.damage.bind(g);
  g.shoot=(...args)=>{shoot(...args);shots.push(g.shots.at(-1))};
  g.damage=(f,v,power,opt)=>{
    if(f===h&&v===m)hits.push([g.t,power,opt]);
    damage(f,v,power,opt);
  };
  function tick(count=1){
    for(let i=0;i<count;i++){
      g.t++;
      MugenSquad.tick(g,h,{u:g.t===1});
      g.missiles();
    }
  }
  return {g,h,m,shots,hits,add,tick};
}

// No pair of heroes should collapse to an identical pattern on a neutral target.
for(const face of [-1,1]){
  const fingerprints=new Set();
  for(const {id} of endlessCast.filter(f=>f.id!=='x')){
    const {g,h,m,tick,hits,shots}=arena(id,61,face);
    tick(130);
    assert(hits.length&&m.hp<m.maxHp,id+' made contact');
    assert(!h.action&&!h.busy,id+' recovered');
    assert.equal(h.energy,0,id+' did not self-charge');
    assert(hits.every(([, ,opt])=>opt.super),id+' ultimate damage');
    fingerprints.add(JSON.stringify(hits.map(([t,n])=>[t,n])));
    const count=kind=>shots.filter(p=>p.kind===kind).length;
    switch(id){
      case 'pan':assert.equal(count('edgeWave'),6);assert.equal(count('bullet'),0);assert(h.trail===null);break;
      case 'river':assert.equal(count('ball'),3);assert(shots[1].vx*face<0);break;
      case 'sample':assert.equal(shots.filter(p=>p.opt.art==='laser').length,4);break;
      case 'jessie':assert(m.burn&&m.freeze);assert.equal(count('arrow'),6);break;
      case 'lee':assert.equal(count('truck'),1);assert(shots[0].opt.vsShield>2);break;
      case 'scarlett7':assert.equal(new Set(shots.map(p=>p.x)).size,5);break;
      case 'yang':assert.equal(shots.filter(p=>p.opt.art==='rapier').length,10);break;
      case 'leo':assert.equal(count('bullet'),7);assert.equal(count('orb'),2);break;
      case 'seer':assert(m.burn>0);break;
      case 'lily':assert(m.venom>0);assert.equal(count('arrow'),7);break;
      case 'fei':assert(shots.some(p=>p.vx<0)&&shots.some(p=>p.vx>0));break;
      case 'zenith':assert(h.twinStaff>0&&m.vy<0);break;
    }
  }
  assert.equal(fingerprints.size,18);
}
{
  const {g,h,m,add,tick}=arena('zoe'),outer=add(193);
  const shot={x:m.x,y:m.y-50,vx:0,vy:0,r:2,m,opt:{},life:120};
  g.shots.push(shot);tick(41);
  assert(!g.shots.includes(shot)&&outer.x-m.x<15);
  assert.equal(h.energy,0);
}
{
  const {g,h,tick}=arena('nikolaos');
  const [self,ally,fallen]=g.heroes;
  for(const f of [self,ally]){f.hp-=23;f.poison=80;f.dizzy=50}
  fallen.hp=0;
  tick(12);
  assert.equal(h.hp,h.maxHp-6);assert.equal(ally.hp,ally.maxHp-6);
  assert(!ally.poison&&!h.dizzy&&ally.inv>=40);assert.equal(fallen.hp,0);
}
{
  const {h,m,tick}=arena('tony');
  h.hp-=20;m.hp=0;tick(17);assert.equal(h.hp,h.maxHp-20);
  m.hp=10000;tick(30);assert(h.hp>h.maxHp-20);
}
{
  const {h,tick}=arena('james');const hp=h.hp;
  tick(135);assert(h.beast&&h.hp<hp);
  h.hp=1;tick();assert(!h.beast);assert.equal(h.hp,1);
}
{
  const {m,add,tick}=arena('leoni');
  const boss=add(74);boss.boss=true;
  const {x,y}=boss,sides=[];
  let peak=m.y;
  for(let i=0;i<90;i++){
    tick();
    if(Math.abs(m.x-x)>32&&sides.at(-1)!==Math.sign(m.x-x))sides.push(Math.sign(m.x-x));
    peak=Math.min(peak,m.y);
    assert.equal(boss.x,x);assert.equal(boss.y,y);
  }
  assert.equal(sides.length,6);assert(peak<y-90);assert.equal(m.y,y);
}
{
  const {g,h,tick}=arena('yang');
  tick(85);const left=h.orbitBlade;
  assert(left<=600&&left>570);
  h.inv=0;g.rand=()=>0;
  assert.equal(g.hurt(h,9,h.x+20),false);assert.equal(h.hp,h.maxHp);
  h.inv=0;g.rand=()=>.9;
  assert(g.hurt(h,9,h.x-20));
  tick(left);assert(!h.orbitBlade);
}
{
  const {g,h,m,add,tick}=arena('steve'),out=add(300);
  tick(96);const left=h.lounge.left;
  g.slot=1;
  for(const enemy of [m,out])enemy.tell=8;
  tick();assert.equal(m.tell,0);assert.equal(out.tell,8);
  tick(left-1);assert(!h.lounge);
  m.tell=8;tick();assert.equal(m.tell,8);
}
console.log('Mugen: 18 distinct supers both ways, control, healing, defenses, tags and timed fields passed.');
