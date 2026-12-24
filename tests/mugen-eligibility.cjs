// node tests/mugen-eligibility.cjs
// Reproduce a fixed-seat draft, including the third card's upgrade bias.
const assert=require('node:assert/strict');
global.window=global;
global.I18n={pick:(zh,en)=>zh};
require('../roster.js');require('../combat.js');
for(const file of ['route','bestiary','predators','squad','supply','locker','styles','melee','ranged','core','arena','run','atlas','party'])
 require('../mugen/'+file+'.js');

const team=['pan','lee','jessie'];
function fight(id){
 const g=new MugenRun([id,...team.filter(v=>v!==id).slice(0,2)]);
 g.stop='';g.mobs=[];g.objects=[];g.room.platforms=[];
 Object.assign(g.player,{x:99,y:308,inv:0});
 const m=g.spawn(0,135,308);m.hp=m.maxHp=1000;
 return g;
}
function counter(id,slot,rank,ticks){
 const g=fight(id),h=g.player,m=g.mobs[0];
 assert(MugenGear.wield(h,slot));
 if(rank){h.talents.rebound=rank;h.traits.add('rebound')}
 for(let i=0;i<ticks;i++)g.move(h,{guard:true});
 assert.equal(h.guardAge,ticks);
 g.hurt(h,5,m.x);
 assert.equal(h.hp,h.maxHp);
 return m.maxHp-m.hp;
}
// MUGEN has its own guard. Test each signature weapon and starting alternate,
// rather than assuming that the duel's parry restrictions carry over.
const cast=endlessCast.filter(h=>!h.versusOnly&&h.id!=='x');
let loadouts=0;
for(const {id} of cast){
 const g=fight(id),h=g.player;
 for(const slot of h.slots.filter(k=>k!=='empty')){
   const normal=counter(id,slot,0,9);
   assert(normal>0&&counter(id,slot,1,9)>normal,id+' '+slot);
   assert.equal(counter(id,slot,1,10),0);
   loadouts++;
 }
 assert.equal(h.traits.size,0);
 for(let i=0;i<36;i++)g.move(h,{k:true});
 assert(h.charging&&h.charge===1,id);
 g.move(h,{});
 assert.equal(h.action.key,'K');
}
// An optional charge effect actually depends on the equipped weapon.
for(const slot of ['side','knife']){
 const g=fight('lee'),h=g.player;
 h.traits.add('ironGuard');h.talents.ironGuard=1;
 assert(MugenGear.wield(h,slot));
 g.move(h,{k:true});assert(h.charging);
 g.hurt(h,5,g.mobs[0].x);
 assert.equal(h.hp===h.maxHp,slot==='side');
}

const cards=(g,i)=>g.styles.offers(i).map(c=>c.id);
const solo=['relayArc','bladeDraw','cover'];
function start(){
 const g=new MugenRun(team);
 g.seed=123;g.styles.roomSeed=14;g.styles.queue=1;
 return g;
}
{
 const g=start();
 // Original mixed hand on seed 123 / room 14 included both AI and tag.
 assert(cards(g,0).includes('cover')&&cards(g,0).includes('relayArc'));
 g.styles.roomSeed=6;
 assert(g.styles.choose(0,'bladeDraw'));
 g.swap(1);g.tagCD=0;g.swap(0);
 assert(g.player.style.draw);
}
for(const n of [2,3]){
 const g=start(),names=['a','b','c'].slice(0,n);
 const saved=g.snapshot();
 // Old ranks must survive load and kit exchange without becoming new picks.
 saved.styles.slots[0]={id:'pan',traits:solo,levels:{relayArc:2,cover:3,bladeDraw:1}};
 const peers=names.map((_,side)=>{
   const run=new MugenRun(team,structuredClone(saved));
   run.coop={names,side};
   return new MugenParty({cab:{run}},run.coop);
 });
 const a=peers[0].cab.run;
 for(let seed=1;seed<=150;seed++){
   for(const p of peers)p.cab.run.styles.roomSeed=seed;
   for(let i=0;i<n;i++){
     const list=cards(a,i);
     assert.equal(new Set(list).size,3);
     assert(list.every(id=>!solo.includes(id)),list);
     for(const p of peers)assert.deepEqual(cards(p.cab.run,i),list);
   }
 }
 if(n===2)assert.deepEqual(cards(a,2),[]); // no independent CPU draft
 for(const p of peers){
   const run=p.cab.run,i=p.side,remote=(i+1)%n;
   for(const id of solo)assert(!run.styles.choose(i,id));
   assert(!run.styles.choose(remote,cards(run,remote)[0]));
   assert(run.styles.pending&&run.styles.rank===0);
   const choice=cards(run,i)[0];
   assert(run.styles.choose(i,choice));
   assert(!run.styles.choose(i,choice));
   assert.equal(run.heroes[i].talents[choice],1);
 }
 const kits=peers.map(p=>p.kit());
 for(const p of peers){
   p.apply(kits);
   const run=p.cab.run;
   assert.deepEqual(run.styles.snapshot(),a.styles.snapshot());
   for(const id of solo)assert.equal(run.heroes[0].talents[id],saved.styles.slots[0].levels[id]);
   assert.equal(run.styles.growth,1.02);
   assert.equal(run.styles.total(2),+(n===3));
 }
}
// Equal distances along the arena's lateral and depth axes give equal bonuses.
for(const axis of ['x','z']){
 const g=fight('pan'),h=g.player,m=g.mobs[0];
 h.hp=20;h.z=0;h.talents.bloodOath=2;h.traits.add('bloodOath');
 h.talents.bladeDraw=1;h.style.draw=true;
 const position=n=>{m.x=h.x;m.z=0;m[axis]+=n};
 position(121);
 assert.equal(g.styles.bonus(h,m,{}),0);
 assert(!g.styles.on(h,'power',m,{channel:'blade'}));
 g.styles.proc(h,m,{});assert(h.style.draw);
 position(120);
 assert.equal(g.styles.bonus(h,m,{}),3);
 assert.equal(g.styles.on(h,'power',m,{channel:'blade'}),2);
 g.styles.proc(h,m,{});assert(!h.style.draw);
}
console.log('MUGEN: '+cast.length+' guards and charges, '+loadouts+' weapons, glove charge, fixed-seat drafts, kit sync and arena depth passed.');
