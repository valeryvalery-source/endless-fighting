// Mugen magazines belong to individual guns. Loose rounds belong to the
// hero. Swapping, saving a kit and entering another room must preserve both.
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','run'])require('../mugen/'+name+'.js');

function scenario(id,rounds,cpu=false){
 const team=endlessCast.filter(a=>!a.versusOnly&&a.faction===endlessCast.find(b=>b.id===id).faction&&a.id!==id);
 const g=new MugenRun([id,team[0].id,team[1].id]),h=g.heroes[0];
 if(cpu)g.slot=1;
 g.mobs=[];g.objects=[];
 if(cpu)g.spawn(0,h.x+h.face*110,h.y);
 h.energy=100;
 if(rounds!=null){
   h.armory.mags[MugenGear.nativeGun(h)]=rounds;MugenGear.sync(h);
 }
 return {g,h,d:g.depot};
}
function press(g,h,key,frames=130){
 for(let n=0;n<frames;n++){
   MugenSquad.tick(g,h,{[key]:n<(key==='k'?38:1)});
   assert(h.ammo>=0&&h.ammo<=h.maxAmmo);
 }
}
const bullets=g=>g.shots.filter(p=>p.opt.kind==='bullet').length;
const restart=g=>new MugenRun(g.ids,structuredClone(g.snapshot()));
for(const id of ['leo','sample','nikolaos'])for(const cpu of [false,true]){
 const {g,h,d}=scenario(id,1,cpu);
 const cap=h.maxAmmo;
 assert.equal(cap,id==='nikolaos'?12:8);
 h.armory.rounds=0;
 press(g,h,'j');
 assert.equal(bullets(g),1);
 assert.equal(h.armory.mags.side,0);
 if(cpu)assert(h.knife);
 else assert.equal(h.ammo,0);
 press(g,h,'l');
 assert.equal(h.cd,0,'empty L cannot burn the cooldown');
 assert.equal(bullets(g),1,'no more shots after the last one');
 const replay=restart(g),hero=replay.heroes[0];
 assert.equal(hero.armory.mags.side,0);
 assert.equal(hero.armory.rounds,0);
 assert(replay.depot.draw(0,'side'));
 assert(replay.depot.supplies(0,'ammo'));
 assert.equal(hero.armory.rounds,15);
 assert.equal(hero.ammo,0);
 press(replay,hero,'reload');
 assert.equal(hero.ammo,cap);
 assert.equal(hero.armory.rounds,15-cap);
 assert.equal(d.pack(0).slots.length,3);
}

for(const [id,key,count,pellets] of [
 ['leo','l',8,1],['sample','l',3,1],['nikolaos','l',3,1],
 ['pan','u',0,1],['leo','u',7,1],['nikolaos','u',3,1],['fei','u',9,3]
]){
 const slots=['court',id==='pan'?'tb7':'side','knife'];
 if(id==='fei')slots.push('nova');
 for(const rounds of [0,1,2,count])for(const slot of slots){
   const {g,h,d}=scenario(id,rounds);
   h.armory.rounds=0; // Isolate partial volleys from automatic reloads.
   if(slot==='court')assert(d.give(0,slot));
   assert(d.draw(0,slot));
   const mixed=key==='u'&&id!=='fei';
   const msg=[id,key,rounds,slot].join(' ');
   const native=MugenGear.nativeGun(h);
   const source=key==='l'?native:MugenGear.usesAmmo(h,slot)?slot:null;
   const available=h.armory.mags[source]||0;
   press(g,h,key);
   assert.equal(bullets(g),Math.min(count,available)*pellets,msg);
   assert.equal(g.shots.filter(p=>p.opt.kind==='edgeWave').length,source?0:count*pellets,msg);
   assert.equal(h.armory.mags[native],source===native?Math.max(0,rounds-count):rounds,msg);
   if(slot==='court')assert.equal(h.ammo,12-(source==='court'?count:0),msg);
   if(key==='u')assert.equal(h.energy,mixed||!source||available?0:100,msg);
   if(key==='l')assert.equal(h.cd>0,rounds>0,msg);
 }
}
// Reload uses only what the magazine lacks. Swapping away, taking a hit or
// charging a heavy attack cannot duplicate a round or consume a partial load.
{
 const {g,h,d}=scenario('sample',3);
 h.armory.rounds=4;
 assert(d.give(0,'court'));assert(d.move(0,'court',1));
 MugenSquad.tick(g,h,{reload:true});
 assert(h.reload>0);assert(MugenGear.read(h).loading);
 h.stun=4;MugenSquad.tick(g,h);h.stun=0;
 assert.equal(h.reload,0);assert.equal(h.ammo,3);assert.equal(h.armory.rounds,4);
 MugenSquad.tick(g,h,{reload:true});
 MugenSquad.tick(g,h,{weapon:true});
 assert.equal(h.ammo,12);assert.equal(h.armory.mags.side,3);assert.equal(h.armory.rounds,4);
 press(g,h,'j');assert.equal(h.ammo,11);
 assert(d.draw(0,'side'));assert.equal(h.ammo,3);
 press(g,h,'reload');
 assert.equal(h.ammo,7);assert.equal(h.armory.rounds,0);
 assert.equal(h.armory.mags.court,11);
 assert(!MugenGear.canReload(h));
 const resumed=restart(g);
 assert.deepEqual(resumed.player.armory,h.armory);
 assert.equal(resumed.player.ammo,7);
 assert(!resumed.depot.give(0,'court'));
 assert(resumed.depot.draw(0,'court'));assert.equal(resumed.player.ammo,11);
 resumed.enter(resumed.party());
 assert.equal(resumed.player.ammo,11);
}
{
 const {g,h}=scenario('leo',1,true);
 const reserve=h.armory.rounds;
 press(g,h,'j');
 assert.equal(h.ammo,8);assert.equal(h.armory.rounds,reserve-8);
}
// Coils burn out; bullets cannot repair them. A spare coil needs a completely spent one.
{
 const {g,h,d}=scenario('steve');
 assert(d.give(0,'rail')&&d.draw(0,'rail'));
 assert(d.give(0,'ammo',30));
 const states=[];
 for(let i=0;i<300;i++){MugenSquad.tick(g,h,{j:true});states.push(h.ammo)}
 assert.equal(h.ammo,0);assert.equal(bullets(g),25);
 assert.equal(h.armory.rounds,30);
 assert(states.every((n,i)=>n>=0&&n<=100&&(!i||n<=states[i-1])));
 assert(new Set(g.shots.map(p=>p.vy)).size>8,'sweep changes pitch');
 assert(!MugenGear.canReload(h));assert(!MugenGear.usable(h));
 press(g,h,'reload');assert.equal(h.ammo,0);
 assert(d.give(0,'coil'));
 assert(MugenGear.canReload(h));assert(MugenGear.usable(h));
 press(g,h,'reload');
 assert.equal(h.armory.coils,0);assert.equal(h.ammo,100);
 press(g,h,'j');assert.equal(h.ammo,96);
 assert(d.give(0,'coil'));press(g,h,'reload');
 assert.equal(h.ammo,96);assert.equal(h.armory.coils,1);
}
for(const id of ['jessie','lily']){
 const {g,h,d}=scenario(id);
 assert.equal(h.armory.arrows,9);
 assert(d.give(0,'command')&&d.draw(0,'command'));
 for(let i=0;i<9;i++){
   h.cd=0;press(g,h,'l');assert.equal(h.armory.arrows,8-i);
 }
 h.cd=0;press(g,h,'l');
 assert(!h.cd);assert.equal(h.ammo,6);
 assert.equal(g.shots.filter(p=>p.kind==='arrow').length,9);
 assert.equal(restart(g).player.armory.arrows,0);
 assert(d.give(0,'arrow',9));
 press(g,h,'l');assert.equal(h.armory.arrows,8);
}
// Neither a signature nor a bought gun can be equipped twice.
{
 const {g,h,d}=scenario('zenith');
 assert(d.give(0,'court')&&d.give(0,'command'));
 assert(d.move(0,'court',0));assert(d.move(0,'command',1));
 assert.deepEqual(d.pack(0).slots,['court','command','empty']);
 assert(d.move(0,'court',1));assert.deepEqual(d.pack(0).slots,['command','court','empty']);
 assert(d.draw(0,'side'));assert.deepEqual(d.pack(0).slots,['command','court','side']);
 assert.equal(MugenGear.read(h).slot,3);
 assert(!d.move(0,'knife',3)&&!d.draw(1,'court'));
 assert.deepEqual(restart(g).depot.pack(0),d.pack(0));
}
console.log('Mugen: individual magazines, partial volleys, reload interruption, AI, coils, arrows and three-slot persistence passed.');
