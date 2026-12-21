'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../mugen/sortie.js');

const party=['pan','lee','jessie'];
const maze=(seed=22,squad=party,stage=1)=>MugenSortie.make({kind:'maze',hero:'lee',seed,squad,stage,index:1});
const wait=(g,n)=>{for(let i=0;i<n&&!g.done;i++)g.step()};
function walk(g,tile){
 const d=tile-g.cell;
 assert(g.grid[tile]&&[1,17].includes(Math.abs(d)));
 g.step(Math.abs(d)===1?{dx:d}:{dy:Math.sign(d)});
 wait(g,9);
}
function advance(g){
 const tile=g.trail()[1];
 const trap=g.traps.find(t=>t.cell===tile);
 if(trap&&(g.hazard(trap)<44||g.hazard(trap)>118)){g.step();return}
 walk(g,tile);
}

{
 const g=maze();wait(g,6*60);
 assert.equal(g.warning,3);
 assert(g.scan>0&&g.path.length>1);
 const start=g.cell,next=g.path[1];
 walk(g,next);
 assert(!g.warning&&!g.rescue);
 // Repeatedly visiting the same tile cannot reset the signal.
 while(!g.rescue&&!g.done)walk(g,g.cell===start?next:start);
 assert(g.rescue&&!g.done);
 assert.equal(g.rescue.cell,next);
 assert.equal(g.hero,'pan');
 const r=g.rescue;
 // Backtracking to the service hatch must not count as advancing the route.
 walk(g,r.route[1]);walk(g,r.route[0]);
 assert.equal(r.next,2);assert.equal(r.lit,0);
 assert.equal(g.trail()[1],r.route[1]);
 wait(g,18*60);
 assert(g.done&&!g.won&&g.hp>0);
}
for(const squad of [['lee'],[]]){
 const g=maze(33,squad);
 wait(g,38*60);
 assert(!g.rescue&&!g.reunited&&g.done&&!g.won);
}
for(const stage of [1,16])for(let seed=0;seed<48;seed++){
 const squad=seed%2?party:['lee','jessie'];
 const g=maze(seed,squad,stage);
 // Allow the radio to drop at the entry, the first cell or the second.
 while(g.keys.length>2-seed%3&&!g.done)advance(g);
 const lost=g.cell,keys=g.keys.slice(),score=g.score;
 wait(g,9*60);
 const r=g.rescue;
 assert(r&&!g.done);
 assert.deepEqual([r.cell,r.lost,g.hero],[lost,'lee',g.responders[0]]);
 assert.equal(g.limit-g.f,18*60);
 assert.equal(r.route[0],g.cell);
 assert.equal(r.route.at(-1),lost);
 assert.equal(new Set(r.route).size,r.route.length);
 assert(r.relays[0]>0&&r.relays[0]<r.relays[1]&&r.relays[1]<r.route.length-1);
 assert(r.relays.every(i=>!g.traps.some(trap=>trap.cell===r.route[i])));
 const leaders=new Set();
 while(g.rescue&&!g.done){
   assert.deepEqual(g.keys,keys);assert.equal(g.score,score);
   assert.equal(g.hero,g.responders[r.lit%g.responders.length]);
   leaders.add(g.hero);
   assert.equal(g.path[1],r.route[r.next]);
   advance(g);
 }
 assert.equal(r.lit,2);
 assert.deepEqual([...leaders],g.responders);
 assert(g.reunited&&!g.done&&g.hero==='lee');
 assert.equal(g.limit-g.f,r.remaining);
 assert.deepEqual(g.keys,keys);assert.equal(g.score,score);
 while(!g.done)advance(g);
 assert(g.won&&g.hp===g.maxHp&&g.cell===g.exit);
}
console.log('Maze radio loss, rescue relay, solo fallback, timeout and 96 squad routes passed.');
