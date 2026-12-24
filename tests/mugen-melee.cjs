// Run the real hit, dodge and armor lifecycle, including both keywords and
// secondary attacks. Each test starts in room one, before any rank bonuses.
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','styles','melee','run'])
  require('../mugen/'+name+'.js');
function arena(id,...traits){
 const g=new MugenRun([id,'sample','jessie']),h=g.player;
 g.mobs=[];g.objects=[];h.x=250;h.inv=0;
 for(const k of traits)h.traits.add(k);
 const m=g.spawn(0,285,h.y);
 m.hp=m.maxHp=5000;m.awake=true;
 // Isolate talent math from the stance-break damage window tested in mugen-arena.
 m.poise=m.maxPoise=5000;
 function hit(key='J',damage=10){
  h.action={key};h.charge=1;
  g.strike(h,h.x,h.y-26,140,60,damage);
  h.action=null;
 }
 function tick(n=1,k={}){
  for(let j=0;j<n;j++){g.t++;g.move(h,k)}
 }
 return {g,h,m,hit,tick};
}
const melee=endlessCast.filter(h=>!h.versusOnly).map(({id})=>MugenSquad.make(id)).filter(h=>h.id!=='x'&&['blade','fist'].includes(h.system));
assert.equal(melee.length,8);
for(const {id,system} of melee){
 const {g,h,m,tick}=arena(id);
 assert.equal(MugenStyles.get(h).cards.length,19);
 h.hp-=36;
 const before=h.hp;
 tick(1,{j:true});tick(40);
 assert(m.hp<m.maxHp,id);
 if(system==='blade'){
  assert(h.hp>before,id);
  assert.equal(h.style.blood,1,id);
 }else assert.equal(h.style.force,1,id);
}
{
 const {g,h,m,hit,tick}=arena('pan','bloodWard','bloodWell');
 const b=g.spawn(0,275,h.y);
 b.hp=5000;
 hit();
 assert.equal(h.style.ward,3);
 assert.equal(h.style.blood,1);
 // Repeated contacts during one swing spend the same attack token.
 h.action={key:'J',coreHit:h.style.swing};
 g.strike(h,h.x,h.y-26,140,60,10);h.action=null;
 assert.equal(h.style.ward,3);
 hit();hit();
 assert.equal(h.style.blood,0);
 assert.equal(h.style.ward,9);
 assert.equal(m.hp,5000-40-28);
 tick();assert(m.vx<0&&b.vx<0);
 tick(15);
 assert.equal(m.hp,5000-40-28-45);
 assert.equal(h.style.blood,0);
 g.hurt(h,4,m.x);
 assert.equal(h.hp,h.maxHp);
 assert.equal(h.stun,0);
 assert.equal(h.style.ward,3);
 h.inv=0;g.hurt(h,8,m.x);
 assert.equal(h.hp,h.maxHp-9);
 assert.equal(h.style.ward,0);
}
{
 const {g,h,m,hit}=arena('yang','bloodOath');
 h.hp=20;
 hit();
 assert.equal(m.maxHp-m.hp,20);
 assert.equal(h.hp,32);
 const hp=h.hp;
 for(const opt of [{channel:'blade',kind:'arrow'},{channel:'gun'},{channel:'blade',proc:true},{dot:true},{environment:true}])
  g.damage(h,m,10,opt);
 assert.equal(h.hp,hp);
 assert.equal(m.maxHp-m.hp,70);
 h.action={key:'J'};m.x=h.x+160;
 g.damage(h,m,10,{channel:'skill'});
 assert.equal(h.hp,hp);
}
{
 const {g,h,m,hit,tick}=arena('pan','bloodEcho');
 h.hp=50;
 hit('K');
 assert.equal(h.hp,46);
 tick(9);assert.equal(m.hp,4990);
 tick();assert.equal(m.hp,4925);
 h.hp=7;hit('K');
 assert.equal(h.hp,10);
 tick(12);assert.equal(m.hp,4915);
 assert(!h.style.echo);
}
{
 const {g,h,m,hit,tick}=arena('pan','bloodDash');
 h.hp-=20;
 m.hp=23;
 hit();hit();
 tick(1,{dash:true});
 assert.equal(h.hp,h.maxHp-9);
 assert.equal(m.hp,0);
 assert.equal(g.kills,1);
 assert.equal(h.style.blood,0);
}
{
 const {g,h,m,hit,tick}=arena('james','ironEcho','ironBreak');
 hit();hit();hit();
 h.dashCD=38;
 hit('L');
 assert.equal(h.style.force,0);
 assert.equal(h.dashCD,0);
 assert.equal(m.hp,5000-40-54-65);
 tick(18);
 assert.equal(m.hp,5000-40-54-65-54);
}
{
 const {g,h,m,tick}=arena('lee','ironGuard');
 tick(1,{k:true});
 g.hurt(h,45,m.x);
 assert.equal(h.hp,h.maxHp);
 assert.equal(h.style.force,3);
 assert.equal(h.stun,0);
 h.inv=0;
 g.hurt(h,5,m.x);
 assert(h.hp<h.maxHp);
}
{
 const {g,h,m,tick}=arena('river','ironCounter');
 for(let i=0;i<5;i++)g.enemyShot(m,h.x+26,h.y-30,-6,0,12);
 g.enemyShot(m,h.x+177,h.y-30,-6,0,12);
 tick(1,{dash:true});
 assert.equal(g.shots.length,1);
 assert.equal(m.hp,5000-54);
 assert.equal(h.style.force,2);
}
{
 const {g,h,m,tick}=arena('james','ironQuake');
 h.y=288;h.vy=8;h.ground=false;
 g.enemyShot(m,h.x+75,h.y,-3,0,12);
 tick(8);
 assert.equal(g.shots.length,0);
 assert.equal(h.style.force,1);
 assert.equal(m.hp,5000-38);
}
{
 const {g,h,m,hit}=arena('pan','bloodOath','bloodWard');
 hit();hit();m.hp=22;hit();
 assert.equal(g.kills,1);
 assert.equal(m.hp,0);
 assert.equal(h.style.ward,9);
 const saved=new MugenRun(g.ids,g.snapshot());
 assert.deepEqual([...saved.player.traits],[...h.traits]);
 assert.equal(saved.player.style.ward,0);
}
console.log('Eight melee fighters, all ten keywords, burst caps, projectile exclusions and save restoration passed.');
