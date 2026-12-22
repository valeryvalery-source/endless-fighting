// Exercise the same action handlers as the arcade panel on a no-op screen.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.I18n={pick:zh=>zh};
global.sound={play(){}};
const nop=()=>{};
const ctx=new Proxy({},{get:(_,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop:nop}):nop});
const node={
  getContext:()=>ctx,addEventListener:nop,style:{setProperty:nop},dataset:{},contains:()=>false,
  querySelector:()=>node,classList:{toggle:nop,add:nop,remove:nop},replaceChildren:nop,firstElementChild:{}
};
global.document={createElement:()=>node};
require('../mugen/arcade.js');
require('../mugen/cipher.js');
const variants=[new Set(),new Set(),new Set()];
function launch(kind,seed,level=6){
 const Class=kind===2?MugenCipher:MugenArcade;
 const args={kind,seed,level,onResult:n=>g.log.push(n),onFinish:n=>g.log.push('finish'+n)};
 const g=new Class(node,args);g.log=[];g.act('go');
 variants[kind].add(kind===2?g.board.rule:g.rule);
 return g;
}
function claim(g){
 assert.equal(g.mode,'done');
 assert.deepEqual(g.log,[g.stars]);
 g.tick(0,380);
 if(g.step)for(let i=0;i<20;i++)g.step();
 g.act('claim');g.act('claim');
 assert.deepEqual(g.log,[g.stars,'finish'+g.stars]);
}
for(let seed=1;seed<=75;seed++){
 const g=launch(0,seed);assert.deepEqual(g.cards,launch(0,seed).cards);
 for(let i=0;i<62;i++)g.step();
 if(g.rule===0){
  g.key({code:'KeyH'});assert(g.reveal);
  g.flip(1);assert.equal(g.first,-1);
  for(let i=0;i<57;i++)g.step();
  g.key({code:'KeyH'});assert(!g.reveal);
 }
 const play=value=>{
  const pair=g.cards.flatMap((c,i)=>c.value===value?[i]:[]);
  assert.equal(pair.length,2);
  for(const i of pair)g.key({code:'Digit'+(i+1)});
  for(let i=0;i<40;i++)g.step();
 };
 if(g.rule===2){play(g.order[2]);assert.equal(g.score,0)}
 for(const value of g.order){
  const prev=g.cards.map(c=>c.value);
  play(value);
  for(let i=0;i<46;i++)g.step();
  if(g.rule===1&&g.score===1)assert.notDeepEqual(prev,g.cards.map(c=>c.value));
 }
 assert.equal(g.stars,3);claim(g);
}
for(let seed=1;seed<=140;seed++){
 const g=launch(1,seed);
 assert.deepEqual(g.items,launch(1,seed).items);
 // Track one reachable lane per row. Even drifting routes must be solvable
 // without a powerup. Every primary arrival has four empty frames to spare.
 const items=g.items.filter((v,i)=>v.good&&g.items.findIndex(z=>z.row===v.row)===i);
 assert.equal(items.length,12);
 for(const a of items){
   g.to=a.home;
   while(g.frame<=a.at)g.step();
 }
 while(g.mode==='play')g.step();
 assert.equal(g.score,12);assert.equal(g.stars,3);claim(g);
 const d=launch(1,seed);
 d.score=3;d.items=[{home:168+(d.rule===1?58:0),x:0,row:1,at:1,drift:0,offset:0,good:d.rule!==0}];
 d.act('tool');d.step();assert(d.cool&&d.active);assert.equal(d.score,[3,4,5][d.rule]);
 const cool=d.cool;d.act('tool');assert.equal(cool,d.cool);
 d.act('pause');d.step();assert.equal(cool,d.cool);
}
for(const level of [1,6,10])for(let seed=0;seed<130;seed++){
 const g=launch(2,seed,level),b=g.board;
 assert(!b.open);assert.equal(b.marked.length,2);
 assert.deepEqual(b,launch(2,seed,level).board);
 g.tick(0,500);
 if(b.rule===1){
  const original=b.cells[b.marked[1]];
  g.act(String(b.marked[1]));
  assert.equal(b.cells[b.marked[1]],original);
 }
 if(b.rule===2){
  const original=b.cells[b.marked[1]];g.act(String(b.marked[0]));
  assert.notEqual(b.cells[b.marked[1]],original);
 }
 if(seed%5===0)g.act('hint');
 for(const i of b.path){
   for(let n=0;n<4&&!b.open&&b.cells[i]!==b.solution[i];n++)g.act(String(i));
 }
 assert(b.open,'unsolved board '+level+' / '+seed);
 assert.equal(g.stars,3);claim(g);
}
const c=launch(2,8,10),total=c.left;
c.tick(0,500);c.act('pause');c.tick(0,total);
assert.equal(c.left,total-500);c.act('resume');c.tick(0,total);
assert.equal(c.stars,0);claim(c);
for(const seen of variants)assert.equal(seen.size,3);
console.log('All nine seeded arcade rules, reachable gold routes, circuit solutions and single rewards passed.');
