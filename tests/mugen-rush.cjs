// node tests/mugen-rush.cjs
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');require('../combat.js');
for(const id of ['route','bestiary','predators','squad','supply','locker','styles','melee','ranged','core','arena','run','atlas'])
  require('../mugen/'+id+'.js');

function fight(id='pan',blade=null){
 const g=new MugenRun([id,...['pan','lee','zoe'].filter(k=>k!==id).slice(0,2)]);
 const h=g.player;
 g.stop='';g.objects=[];g.mobs=[];g.room.platforms=[];
 if(blade==='ruler')assert(g.depot.draw(0,'ruler'));
 else if(blade)assert(g.depot.armBlade(0,blade));
 Object.assign(h,{x:321,y:308,inv:0});
 const add=(dx,dy=0)=>{
   const m=g.spawn(0,h.x+dx,h.y+dy);
   m.hp=m.maxHp=600;m.awake=true;return m;
 };
 const m=add(180);
 return {g,h,m,add};
}
function finish(g,h,n=20){
 while(h.rush&&n-->0)g.move(h,{});
 assert(!h.rush,'approach must terminate');
}
function contact(g,h,m){
 finish(g,h);
 assert(h.action,'attack should start on arrival');
 for(let i=0;i<40&&m.hp===m.maxHp;i++)g.move(h,{});
 assert(m.hp<m.maxHp,h.id+' strike missed');
}
const times={};
for(const {id} of endlessCast.filter(h=>!h.versusOnly&&h.id!=='x')){
 for(const blade of Object.keys(MugenGear.blades)){
   const {g,h,m}=fight(id,blade),budget=g.rushCost(h);
   const start=h.x;
   g.move(h,{rush:true});
   assert(g.canRush(h)&&h.rush&&h.rushCD===120);
   assert.equal(h.stamina,88);
   assert(!h.inv&&!h.dash&&!h.dashCD);
   assert(h.x>start&&h.x<start+30);
   finish(g,h);
   assert.equal(h.action.key,'J');
   assert.equal(h.action.meleeId,blade);
   assert.equal(h.stamina,100-budget);
   assert(m.x>h.x&&m.x-h.x<=56);
   assert.equal(h.stamina,100-12-MugenGear.blades[blade].cost);
   times[blade]=h.age;
   contact(g,h,m);
   assert.equal(h.rushTrail.length<=7,true);
 }
 const {g,h,m}=fight(id);
 const ranged=['sample','scarlett7','tony','seer'].includes(id);
 assert.equal(g.canRush(h),!ranged,id);
 const ammo=h.ammo;g.move(h,{rush:true});
 if(ranged){
   assert(!h.rush&&!h.action&&!h.rushCD);
   assert.equal(h.stamina,100);
 }else{
   contact(g,h,m);
   assert.equal(h.action.key,['nikolaos','leo'].includes(id)?'K':'J');
 }
 assert.equal(h.ammo,ammo,id);
}
assert(times.knife<times.great);
{
 const {g,h,m}=fight('sample','ruler');
 g.move(h,{rush:true});contact(g,h,m);
 assert(h.action.ruler);
}
{
 const {g,h,add,m}=fight();
 add(-105);add(70,-75);
 g.move(h,{rush:true,dir:1});
 assert.equal(h.rush.target,m);
 g.move(h,{dash:true,dir:-1});
 assert(!h.rush&&h.rollT!=null&&h.inv===14);
}
{
 const {g,h,add}=fight('river');
 const left=add(-109);
 g.move(h,{rush:true});
 assert.equal(h.rush.target,left);
 contact(g,h,left);assert(h.face<0);
}
{
 const {g,h,m}=fight('pan','great');
 h.stamina=g.rushCost(h)-1;h.rest=5;
 g.move(h,{rush:true});
 assert(!h.rush&&!h.rushCD&&h.stamina===39);
 h.stamina=100;g.move(h,{});g.move(h,{rush:true});
 assert(!h.inv);const x=h.x;
 g.hurt(h,2,m.x);
 assert(!h.rush&&h.stun);
 for(let i=0;i<32;i++)g.move(h,{});
 assert(!h.action&&h.x<=x&&m.hp===m.maxHp);
}
{
 const {g,h,m}=fight('pan','axe');
 g.move(h,{rush:true});m.hp=0;g.move(h,{});
 assert(!h.rush&&!h.action);
 m.hp=500;
 for(let i=0;i<118;i++)g.move(h,{});
 assert.equal(h.rushCD,1);
 g.move(h,{rush:true});assert(h.rush);
 assert(!g.depot.armBlade(0,'great'));assert(g.depot.draw(0,'tb7'));g.move(h,{});
 assert(!h.rush&&!h.action,'do not lead with an unequipped weapon');
}
{
 const {g,h,m}=fight('pan','knife');
 m.x=h.x+265;
 g.move(h,{rush:true});
 assert(!h.rush&&!h.rushCD&&h.stamina===100);
 h.talents.pursuit=1;
 g.move(h,{j:true});
 assert(h.rush&&h.rushCD);
 contact(g,h,m);
 assert(h.x>=321+229&&h.x<=321+240);
}
{
 const {g,h,m}=fight('pan','knife');
 m.x=h.x+276;
 h.talents.pursuit=1;
 g.move(h,{rush:true});assert(!h.rush);
 h.talents.pursuit=2;g.move(h,{j:true});
 assert(h.rush&&g.rushDistance(h)===252);
 contact(g,h,m);
}
{
 const {g,h,m}=fight('lee');
 h.talents.pursuit=1;
 m.x=h.x+44;g.move(h,{j:true});
 assert(!h.rush&&!h.rushCD&&h.action);
 m.x=h.x+175;
 for(let i=0;i<180;i++)g.move(h,{j:true});
 assert(!h.rushCD,'holding light must not spend a pursuit');
}
{
 const {g,h}=fight('pan');
 assert(g.depot.draw(0,'tb7'));
 h.talents.pursuit=3;g.move(h,{j:true,jPress:true});
 assert(h.action.arm==='tb7'&&!h.rush);
}
{
 const {g,h}=fight('pan','axe');
 g.freeze=2;g.step({rush:true});g.step();g.step();
 assert(h.rush&&h.rushCD===120);
}
for(const sign of [-1,1]){
 const g=new MugenRun(['pan','jessie','sample']);
 g.depot.armBlade(0,'plasma');g.selectNode(g.chart[0][0]);g.index=g.room.count-1;
 g.enter();g.nextScene();
 const p=g.player,b=g.mobs[0],a=g.arena;
 const minion=g.spawn(0,p.x+52,308);
 Object.assign(minion,{z:0,awake:true});
 b.x=p.x;b.z=sign*187;
 const x=p.x,before=b.hp;
 a.fighter(p,{rush:true,strafe:1});
 assert.equal(p.rush.target,b);
 for(let i=0;i<30;i++)a.fighter(p,{});
 assert(Math.abs(p.x-x)<.01&&p.z*sign>120&&p.z*sign<146);
 assert(b.hp<before,'rear-view depth attack should connect');
 assert.equal(minion.hp,minion.maxHp);
}
console.log('MUGEN: all weapons and signatures, reach, pursuit rank, cooldown, interruptions and boss lock passed.');
