// Exercise the whole route lifecycle, with the same dependency order as index.html.
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');require('../combat.js');
for(const id of ['route','bestiary','predators','squad','supply','locker','run','atlas'])require('../mugen/'+id+'.js');
const ids=['pan','jessie','sample'];
const resume=g=>new MugenRun(g.ids,structuredClone(g.entry));
const sim=seed=>{const g=new MugenRun(ids);g.seed=seed;g.checkpoint();return g};
function advance(g){
  const {stop}=g;
  if(!stop){
    assert(!g.objects.some(o=>o.kind==='ammo'||o.kind==='chest'));
    for(const m of g.mobs.slice())g.damage(g.player,m,1e8);
    assert(!g.objects.some(o=>o.kind==='ammo'||o.kind==='chest'));
    g.open=true;g.depart();
  }else g.finishScene(true,390,1100);
  assert.equal(g.state,'transit');g.arrive();
}
const first=sim(11);
assert.equal(first.stop,'atlas');
assert(!first.selectNode(first.chart[1][0]));
assert(first.selectNode(first.chart[0][0]));
assert.equal(first.node.count,3);
assert(!first.selectNode(first.chart[0][0]));
for(let n=0;n<2;n++){
 assert.equal(first.index,n);
 advance(first);
 assert.equal(first.level,1);
 assert.deepEqual(resume(first).node,first.node);
}
const boss=first.mobs[0];
assert(boss.boss);assert.equal(boss.rival,'zhou');assert.equal(boss.hp,Math.round(3*448*MugenBeasts.rival('zhou').hp));
assert.equal(first.node.scenes[1],'breach');
assert.equal(first.stop,'');
advance(first);assert.equal(first.stop,'atlas');
assert.equal(first.path.length,1);assert.equal(first.rooms,3);
const items=new Set(),mysteries=new Set(),scenes=new Set();
for(let seed=1;seed<=120;seed++){
 let g=sim(seed);
 for(let stage=1;stage<=2;stage++){
   for(let depth=0;depth<8;depth++){
     assert.equal(g.stop,'atlas');
     assert.equal(g.level,stage);assert.equal(g.path.length,depth);
     const opt=MugenAtlas.choices(g.chart,g.path),n=opt.find(a=>seed%2===1&&a.kind==='mystery')||opt[(seed+depth)%opt.length];
     assert(g.selectNode(n));
     items.add(n.kind);
     if(n.kind==='mystery'){
       assert.equal(g.stop,'reveal');
       mysteries.add(g.node.boss||g.node.event);
       const old=g.node;g=resume(g);assert.deepEqual(g.node,old);
       g.reveal();
       if(g.node.boss)assert(!ids.includes(g.node.boss));
     }
     if(g.stop==='arcade'){
       const k=g.node.game;
       assert(g.depot.start(1,k));
       assert(!g.leaveStop());
       assert(g.depot.finish(2));
       assert.equal(g.depot.gift.credit,400);
       g=resume(g);
       assert(g.depot.take(g.depot.gift.options[0]));assert(g.leaveStop());
     }else if(g.stop==='chest'||g.stop==='mystery'||g.stop==='sam'){
       if(g.stop==='chest')assert(g.locker.chest(1));
       assert(g.leaveStop());
     }else{
       for(let i=0;i<n.count;i++){
         scenes.add(g.room.scene);
         assert.equal(g.index,i);
         if(g.stop){
           assert.equal(g.stop,g.room.scene);
           if(i===1){
             const held=g.node.id;
             const hp=g.heroes.reduce((s,h)=>s+h.hp,0);
             g.finishScene(false,0,20);
             assert.equal(g.node.id,held);assert.equal(g.index,i);
             assert(g.heroes.reduce((s,h)=>s+h.hp,0)<hp);
           }
         }
         advance(g);
       }
     }
     if(depth<7)assert.equal(g.state,'run');
   }
   assert.equal(g.state,'upgrade');
   g=resume(g);assert.equal(g.state,'upgrade');
   g.choose(g.choices[0]);assert.equal(g.level,stage+1);
   assert.equal(g.record.cleared,stage);assert(!g.path.length);
 }
}
assert.deepEqual([...items].sort(),['battle','boss','car','chest','flight','mystery','shop']);assert.equal(scenes.size,7);assert(scenes.has('breach'));
// Sample a broader range for the new 1% mystery treasure result.
{
 const g=sim(1);
 let caches=0,trials=0;
 for(let i=1;i<=4096;i++){
   g.seed=Math.imul(0x9e3779b1,i)>>>0;const rows=g.chart;
   g.path=[];g.stop='atlas';
   for(let k=0;k<3;k++)g.path.push(MugenAtlas.choices(rows,g.path)[0].id);
   const n=rows[3].find(a=>a.kind==='mystery');
   if(!n)continue;
   assert(g.selectNode(n));trials++;
   if(g.node.event==='chest')caches++;
   mysteries.add(g.node.boss||g.node.event);
 }
 assert(trials>1000&&caches>3&&caches/trials<.025);
}
for(const id of ['zhou','x','shop','chest','arcade'])assert(mysteries.has(id));
assert(mysteries.size>6);
{
 const g=sim(9);g.selectNode(g.chart[0][0]);const h=g.player;
 h.inv=0;g.hurt(h,10,0,{attacker:{style:'lob'}});
 assert(h.poison>0);const hp=h.hp;
 g.mobs=[];g.objects=[];
 for(let i=0;i<45;i++)g.move(h,{});
 assert(h.hp<hp);
 g.hurt(h,10,0,{attacker:{style:'dash'},dizzy:true});
 assert(h.stun>25&&h.dizzy);
 assert.deepEqual(new MugenRun(['x','seer','yang']).ids,['jessie','seer','yang']);
}
console.log('240 stages of connected travel, 7 scene types, rival rolls, status effects, save/load and prizes passed.');
