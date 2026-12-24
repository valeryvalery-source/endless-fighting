// Verify every legal branch, including rails that cross between four and five lanes.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../mugen/atlas.js');
const {make,choices}=MugenAtlas;
let treasures=0,ordinary=0,branches=0;
const counts=new Set(),types=new Set();
for(let seed=0;seed<80;seed++)for(const stage of [1,2,3,10,31,777]){
 const rows=make(seed,stage);
 assert.deepEqual(rows,make(seed,stage));
 assert.notDeepEqual(rows,make(seed+1,stage));
 assert.equal(rows.length,8);
 assert(rows.filter(row=>row.some(n=>!["battle","car","flight","boss"].includes(n.kind))).length<=1);
 assert(rows[3].some(n=>n.kind==="shop"));
 if(stage===1){
   assert.equal(rows[0].length,1);
   assert.equal(rows[0][0].boss,'zhou');
   assert.equal(rows[0][0].kind,'battle');
   assert.equal(rows[0][0].count,3);
 }
 const seen=new Set();
 let prior=[[]];
 for(const [depth,row] of rows.entries()){
   if(depth===7){
     assert.equal(row.length,1);assert.equal(row[0].kind,'boss');
   }else if(stage!==1||depth!==0){
     assert([4,5].includes(row.length));
     const fights=row.filter(n=>n.kind==='battle').length;
     assert(fights>=(depth===3?2:3));
     branches+=row.length;ordinary+=fights;
     treasures+=row.filter(n=>n.kind==='chest').length;
   }
   const reached=new Set(),paths=[];
   for(const path of prior){
     const options=choices(rows,path);
     if(depth===7)assert.equal(options.length,1);
     else{
       if(depth)assert(options.length>=2);
       assert(options.some(n=>n.kind==='battle'));
     }
     for(const n of options){
       assert(row.includes(n));
       assert.equal(n.depth,depth);
       const p=path.concat(n.id);
       if(!reached.has(n.id))paths.push(p);reached.add(n.id);
       if(depth===7)assert.deepEqual(choices(rows,p),[]);
     }
     assert.deepEqual(choices(rows,path.concat('unknown')),[]);
   }
   prior=paths;
   for(const n of row){
     assert(!seen.has(n.id));
     assert(reached.has(n.id));
     seen.add(n.id);
     assert(n.theme>=0&&n.theme<=7);
     assert.equal(n,row[n.lane]);
     types.add(n.kind);
     if(['battle','car','flight'].includes(n.kind)){
       assert(n.kind==='battle'?n.count>=3&&n.count<=7:n.count>=5&&n.count<=10);counts.add(n.count);
     }else assert.equal(n.count,1);
   }
 }
}
assert.deepEqual([...counts].sort((a,b)=>a-b),[3,4,5,6,7,8,9,10]);
assert.deepEqual([...types].sort(),['battle','boss','car','chest','flight','mystery','shop']);
assert(treasures>15&&treasures<95);assert(ordinary/branches>.60);
console.log('Star chart deterministic generation, fixed Zhou start, reachable nodes and eight-crossing paths passed.');
