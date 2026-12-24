// Fixed-seat co-op combat on every peer. The HUD, camera and local wallet may vary.
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');require('../combat.js');
for(const file of ['route','bestiary','squad','predators','supply','locker','styles','melee','ranged','core','cabin','arena','run','atlas'])
  require('../mugen/'+file+'.js');
const ids=['pan','sample','lee'];
function start(count=3,side=0,boss=false){
 const g=new MugenRun(ids);
 g.coop={names:['alpha','beta','gamma'].slice(0,count),side};
 g.seed=123456;g.depot.seed=222;
 assert(g.selectNode(g.chart[0][0]));
 if(boss){
   g.index=g.room.count-1;g.enter();g.nextScene();
   assert(g.arena);
 }
 assert.equal(g.localSlot,side);
 assert.equal(g.localPlayer,g.heroes[side]);
 return g;
}
function quiet(...args){
 const g=start(...args);
 g.mobs=[];g.objects=[];g.room.platforms=[];
 const m=g.spawn(0,640,308);
 m.stun=3000;m.awake=true;
 return g;
}
{
 const g=quiet(3,2),[a,b,c]=g.heroes;
 g.step({dir:1,tag:true},{dir:-1},{jump:true,slot:1});
 assert(a.x>160&&b.x<95&&c.y<308);
 assert.equal(g.slot,0);g.swap(2);assert.equal(g.slot,0);
 assert.deepEqual(g.heroes.map(h=>h.age),[1,1,1]);
 g.step({},{dir:1},{dir:1});g.step();g.step({},{dir:1},{dir:1});
 assert(!a.sprinting&&b.sprinting&&c.sprinting);
 // Independent one-shot queues, including a belt tap in slot zero.
 b.hp-=55;c.hp-=55;
 g.freeze=2;
 g.step({weaponSlot:1},{item:0},{weaponSlot:1});
 g.step({},{},{item:0});
 g.step();
 assert.equal(b.hp,b.maxHp-5);assert.equal(c.hp,c.maxHp-5);
 assert.deepEqual(g.heroes.map(h=>MugenGear.current(h)),['tb7','side','knife']);
 assert.deepEqual(g.locker.kits.map(k=>k.quick[0]),['tonic',null,null]);
 const rounds=b.ammo;
 for(let i=0;i<16;i++)g.step({},{j:true},{});
 assert(b.ammo<rounds&&!b.lastSupportShot);
}
{
 const g=quiet(2,1),[a,b,c]=g.heroes;
 assert(!g.controlled(c));
 g.coop.names.push(null);
 g.step({},{},{jump:true});
 assert.equal(c.age,1);
 assert.equal(c.y,308);
 assert.equal(a.x,160);assert.equal(b.x,95);
 const m=g.mobs[0];m.hp=1000;
 const hit=h=>{const hp=m.hp;g.damage(h,m,100,{});return hp-m.hp};
 const normal=hit(a);assert.equal(hit(b),normal);assert.equal(hit(c),Math.round(normal*.58));
 assert.equal(g.relay,3);
}
{
 const g=quiet(3,1),[a,b,c]=g.heroes;
 const o={x:g.room.width-100,y:308,field:true,kind:'mirror',offset:0};
 g.objects=[o];
 b.x=o.x;g.step();
 assert.equal(g.prompt.station,o);
 g.step({},{use:true});assert.equal(o.remaining,239);
 g.step({},{dir:1});assert.equal(o.remaining,238);
 assert.equal(o.cx,b.x);
 assert(g.viewCam>0);assert.equal(g.cam,0);
 const token={kind:'cell',x:510,y:308};
 c.x=510;g.objects.push(token);
 g.step();
 assert(token.active&&c.energy===64&&a.energy===40);
 g.mobs=[];g.wave=g.room.waves.length;
 c.x=g.room.exit;
 g.step({},{},{use:true});
 assert.equal(g.state,'transit');
 for(let n=0;n<18;n++)g.step({},{skip:true});
 assert.equal(g.index,1);assert.equal(g.localSlot,1);
}
for(const boss of [false,true]){
 const g=quiet(3,0,boss),[a,b,c]=g.heroes;
 if(boss)Object.assign(g.mobs[0],{z:0,heading:0});
 Object.assign(c,{x:510,z:0});
 Object.assign(a,{x:410,z:0,hp:1,inv:0});
 Object.assign(b,{x:408,z:0});
 g.hurt(a,10,390);
 g.freeze=0;
 g.step({},{guard:true,use:true});
 assert.equal(g.slot,1);assert(b.guard);
 assert.equal(g.localSlot,0);assert.equal(g.viewer,b);
 for(let i=1;i<75;i++)g.step({dir:-1},{use:true});
 assert(a.hp>0);assert.equal(g.viewer,a);
 const x=a.x;
 g.step(boss?{jump:true}:{dir:1},{tag:true});
 assert(a.x>x);assert.equal(g.slot,1);
 for(const h of g.heroes)h.hp=0;
 g.step();assert.equal(g.state,'over');
}
{
 const g=quiet(3,2,true),[a,b,c]=g.heroes;
 Object.assign(g.mobs[0],{z:0,heading:0});
 g.step({jump:true},{dir:1},{drop:true});
 assert(a.x>352&&b.z>-84&&c.x<378);
 assert(a.viewYaw!==b.viewYaw&&b.viewYaw!==c.viewYaw);
 assert.equal(g.arena.yaw,a.viewYaw);
}
for(const boss of [false,true])for(const n of [2,3]){
 const peers=Array.from({length:n},(_,i)=>start(n,i,boss));
 const combat=g=>{
   const s=g.snapshot();
   delete s.depot.cash;delete s.depot.coins;delete s.depot.paid;
   return s;
 };
 const state=g=>[combat(g),g.t,g.freeze,g.cam,g.arena?.yaw,
   g.heroes.map(h=>[h.x,h.y,h.z,h.cam,h.viewYaw,h.face,h.hp,h.age,h.stamina,h.action?.time,h.guard,h.cd,h.rushCD]),
   g.mobs.map(m=>[m.x,m.y,m.z,m.hp,m.prey?.kit,m.tell,m.stun,m.plan?.kind]),
   g.shots.map(p=>[p.x,p.y,p.z,p.life,p.h?.kit])];
 for(let t=0;t<360;t++){
   const pads=peers.map((_,i)=>({dir:t%90<50?1:-1,j:t%7===i,jump:t%92===i||boss&&i===0,
     dash:t%85===9+i,l:t%171===i,guard:t%120<10,weaponSlot:t===25?1:undefined}));
   for(const g of peers)g.step(...pads);
   if(t%30===29)for(const g of peers.slice(1))assert.deepEqual(state(g),state(peers[0]));
 }
}
console.log('Co-op side view and arena inputs, per-pilot gear, devices, rescue and peer consistency passed.');
