// Real signature volleys and Steve's melee shaker exercise a shared Core.
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','locker','styles','core','run'])
  require('../mugen/'+name+'.js');
function run(id='zoe'){
 const g=new MugenRun([id,'pan','jessie']);
 g.mobs=[];g.objects=[];g.room.shift=0;
 const h=g.player;h.hp-=40;h.x=250;h.y=308;
 const m=dummy(g,h.x+40);
 return {g,h,m,s:h.style};
}
function dummy(g,x){
 const m=g.spawn(0,x,308);
 m.hp=m.maxHp=10000;m.awake=true;return m;
}
function play(g,input={},frames=1){
 for(let i=0;i<frames;i++){
   g.t++;
   g.move(g.player,i===0?input:{});
   g.missiles();
 }
}
for(const id of ['zoe','seer','tony','scarlett7','steve']){
 const {g,h,m,s}=run(id);
 const before=h.hp;
 assert.equal(MugenGear.read(h).name,'核心');
 assert.equal(g.depot.weapon(0,'side').name,'核心');
 assert.match(MugenStyles.get(h).hud(g,h),/2\/3/);
 s.cells=0;
 play(g,{j:true},45);
 assert.equal(s.cells,1,id+' charges by cast, not pellet');
 play(g,{k:true},46);
 assert.equal(s.cells,0);
 assert.equal(h.hp,before+4,id+' spends one cell on two pulses');
 const last=m.hp;
 play(g,{k:true},46);
 assert(m.hp<last,id+' still attacks when dry');
 assert.equal(h.hp,before+4);
 h.energy=100;
 play(g,{u:true},125);
 assert.equal(s.cells,3);
 const hp=h.hp;
 h.lounge=null; // Isolate the L cast from ongoing healing by Steve’s ultimate.
 if(id==='seer'){
   play(g,{l:true},20);
   g.hurt(h,5,m.x,{attacker:m});
   play(g,{},180);
 }else play(g,{l:true},200);
 const aid=id==='tony'||id==='steve'?6:0;
 assert.equal(h.hp,Math.min(h.maxHp,hp+12+aid),id+' L spends all cells once, including return hits');
 assert.equal(s.left,0);
 assert.equal(s.cells,0);
 assert.equal(s.target,null);
 MugenGear.next(h);
 play(g,{j:true},40);
 assert.equal(s.cells,0,'knife cannot recharge a Core');
}
{
 const {g,h,m,s}=run();
 const [a,b,c]=[80,114,147].map(dx=>dummy(g,h.x+dx));
 for(const id of ['coreLink','coreReflux','coreEcho','corePhase','coreCollapse'])h.traits.add(id);
 s.cells=3;
 const ally=g.heroes[2];
 ally.hp=30;h.poison=ally.poison=120;
 play(g,{k:true});
 for(let n=0;!s.left&&n<50;n++)play(g);
 assert.equal(s.left,6);
 const prevHP=h.hp;
 play(g);
 assert.equal(s.left,5);
 assert.equal(h.hp,prevHP+2);
 assert.equal(ally.hp,32);assert.equal(h.poison+ally.poison,0);
 assert(a.hp<a.maxHp&&b.hp<b.maxHp);
 assert.equal(c.hp,c.maxHp);
 assert(s.echo>0);
 for(let n=0;h.busy&&n<50;n++)play(g);
 const before=m.hp;
 play(g,{dash:true});
 assert.equal(h.hp,prevHP+2,'a phase break forfeits outstanding healing');
 assert.equal(s.left,0);
 assert.equal(s.cells,1);
 assert(m.hp<before-40);
 assert(c.hp<c.maxHp&&c.stun>0&&c.vx<0,'collapse pulls the third foe');
 const pool=()=>g.mobs.reduce((v,b)=>v+b.hp,0);
 const remaining=pool();
 play(g,{},180);
 assert.equal(s.echo,0);
 assert(pool()<remaining,'sentry keeps firing after a phase break');
}
{
 const {g,h,m,s}=run('steve');
 h.traits.add('coreEcho');
 play(g,{k:true},25);
 assert(s.left>0);
 const next=dummy(g,m.x+110);
 m.hp=0;play(g);
 assert.equal(s.target,next);
 const old=next.hp;
 play(g,{},120);
 assert(next.hp<old);
 assert.equal(s.echo,0);
 const fresh=new MugenRun(g.ids,g.snapshot()).player;
 assert.equal(fresh.style.cells,2);
 assert.equal(fresh.style.target,null);
 assert(fresh.traits.has('coreEcho'));
}
console.log('Mugen Core: 5 psions, charge accounting, 5 keystones, retargeting, weapon swaps and restart passed.');
