// Combat integration. Actual attack timing, missile travel, physical ammo,
// reload interruption, equipment and opening stat multipliers are retained.
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','locker','styles','ranged','run'])
 require('../mugen/'+name+'.js');
function arena(id,d,...traits){
 const g=new MugenRun([id,'pan','lee']),h=g.player;
 g.mobs=[];g.objects=[];g.room.shift=0;h.x=250;h.element=null;
 const m=g.spawn(0,h.x+d,h.y);
 m.hp=m.maxHp=10000;m.awake=true;
 for(const t of traits)h.traits.add(t);
 function tick(frames=1,k={}){
  for(let i=0;i<frames;i++){g.t++;g.move(h,k);g.missiles()}
 }
 function press(key,n=80){tick(1,{[key]:true});tick(n-1)}
 function heavy(q=36){tick(q,{k:true});tick(68)}
 return {g,h,m,tick,press,heavy,loss:()=>m.maxHp-m.hp};
}
for(const id of ['jessie','lily']){
 const base=id==='jessie'?19:17;
 for(const [distance,scale] of [[130,1],[208,2],[317,3]]){
  const {g,h,m,press,loss}=arena(id,distance);
  assert.equal(MugenStyles.get(h).cards.length,19);
  assert.equal(h.armory.arrows,9);
  press('l');
  assert.equal(loss(),scale*base,id+' '+distance);
  assert.equal(h.armory.arrows,8);
  assert.equal(h.cd,scale===3?0:h.cdMax-79-(scale===2?120:0));
  if(scale===3){
    press('l');assert.equal(h.armory.arrows,7);
    h.armory.arrows=0;press('l');assert.equal(h.armory.arrows,0);
  }
 }
 const standard=arena(id,317);standard.heavy();
 assert(standard.loss()>35,id+' gets a ranged K');
 const bright=arena(id,317,'sunpiercer');bright.heavy();
 assert(bright.loss()>=standard.loss()*1.9);
 assert.equal(bright.h.armory.arrows,9);
 const frost=arena(id,80,'froststep');
 frost.press('dash',25);
 frost.m.x=frost.h.x+80;frost.press('l',38);
 assert.equal(frost.loss(),3*base);
 assert(frost.m.freeze>60);assert.equal(frost.h.cd,0);
 const marked=arena(id,317,'heartmark');
 marked.heavy();marked.heavy();
 assert.equal(marked.loss(),2*standard.loss());
 marked.heavy();
 assert.equal(marked.loss(),3*standard.loss()+43);
 const split=arena(id,317,'prism','downpour');
 split.heavy();
 assert(split.loss()>standard.loss()+12);
 assert.equal(split.g.shots.length,0,'secondary arrows must not recurse');
}
// A single K volley through a line of near-to-far mobs refunds only once,
// even after changing the shooter's position while an arrow is in flight.
{
 const {h,g,m,tick}=arena('jessie',210);h.cd=270;
 const b=g.spawn(0,h.x+238,h.y);b.hp=1000;
 tick(36,{k:true});
 while(!g.shots.length&&g.t<70)tick();
 assert.equal(g.shots.length,3);
 h.x+=170;tick(42);
 assert.equal(h.cd,270-g.t-120);
 assert.equal(m.maxHp-m.hp,33);
 assert.equal(1000-b.hp,33);
}
for(const id of ['leo','nikolaos','sample']){
 const {g,h,tick,press,loss}=arena(id,175);
 assert.equal(MugenStyles.get(h).cards.length,19);
 const n=h.ammo;
 tick(43,{j:true});
 assert.equal(h.ammo,n-4);
 assert(loss()>0);
 const running=arena(id,250,'wing');
 running.tick(15,{j:true,dir:1});assert(running.h.x-250>48);
 running.tick(35);
 assert(running.loss()>=10);
 const dash=arena(id,185,'slide','vent');
 dash.tick(9,{j:true});
 const reserve=dash.h.armory.rounds;
 dash.tick(1,{dash:true});
 assert(dash.h.dash>0);assert.equal(dash.h.ammo,n);
 assert.equal(dash.h.armory.rounds,reserve-1);
 assert.equal(dash.g.shots.filter(p=>p.opt.proc).length,2);
 const salvo=arena(id,175,'salvo');
 salvo.tick(43,{j:true});salvo.tick(50);
 assert.equal(salvo.h.style.salvo,0);
 assert.equal(salvo.loss(),3*3+4+26); // J, J, JJJ, J plus the unchanged 52-damage missile at 50% ATK.
 const finale=arena(id,175,'lastshot');
 finale.h.armory.mags.side=1;finale.h.armory.rounds=0;MugenGear.sync(finale.h);
 finale.press('j');
 assert.equal(finale.h.ammo,0);
 assert(finale.m.burn);assert.equal(finale.loss(),3+24); // Pistol plus the unchanged 48-damage explosion.
}
{
 const {g,h,tick,press}=arena('leo',180,'vent');
 press('j',25);const prev=h.ammo;
 tick(1,{reload:true});assert(h.reload);
 tick(h.reload-1);h.stun=2;tick(3);
 assert.equal(h.ammo,prev);assert.equal(g.shots.length,0);
 tick(1,{reload:true});tick(h.reload+1);
 assert.equal(h.ammo,prev+1);assert.equal(g.shots.filter(p=>p.opt.proc).length,2);
}
// A two-shot pistol, five pellets and a coil use the correct number of shots.
for(const model of ['tb7','command','nova','rail','court']){
 const {g,h,tick,press}=arena('sample',75,'salvo','lastshot');
 g.depot.give(0,model);g.depot.equip(0,model);
 assert.equal(h.model,model);
 const count=h.ammo;let shots=0;
 const shoot=g.shoot.bind(g);
 g.shoot=(h,x,y,vx,vy,n,opt)=>{if(!opt.proc)shots++;shoot(h,x,y,vx,vy,n,opt)};
 press('j',55);
 assert.equal(h.ammo,count-(model==='rail'?4:1));
 assert.equal(h.style.salvo,1);
 assert.equal(shots,MugenSquad.arms(h).pellets);
}
{
 const {g,h,m,tick}=arena('leo',120,'lastshot');
 g.depot.give(0,'nova');g.depot.equip(0,'nova');
 h.armory.mags.nova=1;MugenGear.sync(h);
 tick(6,{j:true});
 assert.equal(g.shots.length,5);
 assert(g.shots.every(p=>p.opt.finale===g.shots[0].opt.finale));
 const fx=g.shots[1].opt.finale;
 g.shots.shift(); // The outer pellet misses.
 tick(22);
 assert(fx.spent);assert(m.burn);
 assert.equal(g.effects.filter(e=>e.kind==='ring'&&e.r===96).length,1);
}
console.log('Ranged paths: bow thresholds, spirit K, ten traits, ammo, charge, dash cancel, reload and volley timing passed');
