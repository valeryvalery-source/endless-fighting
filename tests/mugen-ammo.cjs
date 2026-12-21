// Limited personal ammunition applies to every fighter, weapon slot and skill.
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','run'])require('../mugen/'+name+'.js');

function scenario(id,rounds,cpu=false){
  const team=endlessCast.filter(a=>a.faction===endlessCast.find(b=>b.id===id).faction&&a.id!==id);
  const g=new MugenRun([id,team[0].id,team[1].id]),h=g.heroes[0];
  if(cpu)g.slot=1;
  g.mobs=[];
  h.energy=100;h.ammo=rounds;
  return {g,h};
}
function press(g,h,key){
  for(let n=0;n<130;n++){
    MugenSquad.tick(g,h,{[key]:n<(key==='k'?38:1)});
    assert(h.ammo>=0&&h.ammo<=h.maxAmmo);
  }
}
const bullets=g=>g.shots.filter(p=>p.opt.kind==='bullet').length;

// CPU and manual cycling must both skip *every* empty gun, including the
// signature slot of a gunner and the default and spare weapons in their pack.
for(const id of ['leo','sample','nikolaos'])for(const cpu of [false,true]){
  for(const weapon of ['side','court','tb7']){
    const {g,h}=scenario(id,1,cpu),d=g.depot;
    assert(d.draw(0,weapon));
    assert(MugenGear.usesAmmo(h));
    press(g,h,'j');
    assert.equal(bullets(g),1);
    assert.deepEqual([h.ammo,MugenGear.current(h)],[0,'knife']);
    for(const model of ['side','court','tb7'])assert(!d.draw(0,model));
    for(let n=0;n<240;n++)MugenSquad.tick(g,h,{weapon:n%20===0,j:true,l:true});
    assert.equal(h.cd,0,'empty L cannot burn the cooldown');
    assert.equal(bullets(g),1,'no more shots after the last one');
    assert.equal(MugenGear.current(h),'knife');
    assert.equal(h.ammo,0);
    const continued=new MugenRun(g.ids,g.snapshot());
    assert(continued.heroes[0].knife);
    assert.equal(continued.heroes[0].ammo,0);
    assert(continued.depot.supplies(0,'ammo'));
    assert(continued.depot.draw(0,'side'));
    press(continued,continued.heroes[0],'j');
    assert.equal(continued.heroes[0].ammo,14);
  }
}

for(const [id,key,count,pellets] of [
  ['leo','l',8,1],['sample','l',3,1],['nikolaos','l',3,1],
  ['pan','u',6,1],['leo','u',7,1],['nikolaos','u',3,1],['fei','u',9,3]
]){
  for(const rounds of [0,1,2,count,count+1])for(const slot of ['primary','side','knife']){
    const {g,h}=scenario(id,rounds);
    if(slot!=='primary'&&rounds)assert(g.depot.draw(0,slot));
    const mixed=key==='u'&&id!=='fei';
    const msg=[id,key,rounds,slot].join(' ');
    press(g,h,key);
    assert.equal(bullets(g),Math.min(count,rounds)*pellets,msg);
    assert.equal(h.ammo,Math.max(0,rounds-count),msg);
    if(!h.ammo)assert(!MugenGear.usesAmmo(h),msg);
    if(key==='u'){
      assert.equal(h.energy,rounds||mixed?0:100,msg);
      assert.equal(g.shots.length-bullets(g),mixed?1:0,msg+' finisher');
    }else assert.equal(h.cd>0,!!rounds,msg);
  }
}

{
  // Charged signature shots, unlike knee and headbutt moves, cost up to two.
  for(const id of ['sample','nikolaos','leo'])for(const n of [1,2,3]){
    const {g,h}=scenario(id,n);
    assert(g.depot.draw(0,'side'));
    press(g,h,'k');
    assert.equal(h.ammo,id==='sample'?Math.max(0,n-2):n,id);
    assert.equal(bullets(g),id==='sample'?1:0,id);
  }
  // Interrupt before a shot, then interrupt after a single muzzle flash.
  const {g,h}=scenario('leo',8);
  MugenSquad.tick(g,h,{l:true});
  assert.equal(h.ammo,8);
  h.stun=1;MugenSquad.tick(g,h);h.stun=h.cd=0;
  assert.equal(h.ammo,8);
  for(let t=0;t<70&&!g.shots.length;t++)MugenSquad.tick(g,h,{l:t===0});
  h.stun=1;MugenSquad.tick(g,h);h.stun=0;
  for(let t=0;t<70;t++)MugenSquad.tick(g,h);
  assert.equal(bullets(g),1);
  assert.equal(h.ammo,7);
}
console.log('Mugen: empty gun lockouts, dry AI, partial L/U volleys, shared ammo, restock and interrupts passed.');
