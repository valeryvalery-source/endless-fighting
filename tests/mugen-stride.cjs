'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../mugen/stride.js');
require('../mugen/sortie.js');

// Native sprite geometry and colors can be checked without a browser canvas.
function frame(g){
 const pixels=new Map();
 let anchor;
 const ctx={
   save(){},restore(){},translate(x,y){anchor=[x,y]},
   fillRect(x,y,w,h){
     assert.match(this.fillStyle,/^#[a-f\d]{6}$/i);
     assert([x,y,w,h].every(Number.isInteger));
     assert(w>0&&h>0&&x>=-44&&x+w<=44&&y>=-64&&y+h<=28);
     for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)pixels.set(j*128+i,this.fillStyle);
   }
 };
 MugenStride(ctx,g);
 assert.deepEqual(anchor,[Math.round(g.x),g.y+13]);
 assert(pixels.size>340);
 return Array.from(pixels,([key,col])=>key+col).join('');
}
const styles=new Set();
for(const {id} of endlessCast.filter(h=>!h.versusOnly&&h.id!=='x')){
 const g=MugenSortie.make({kind:'runner',hero:id});
 styles.add(frame(g));
 const motion=new Set();
 for(let i=0;i<12;i++){g.step();motion.add(frame(g))}
 assert(motion.size>=7,id+' needs a moving stride');
 g.step({dx:1});assert(g.bank>0);frame(g);
 g.step({dy:-1});assert(g.air);
 for(let i=0;i<33;i++){g.step();if(i%8===0)frame(g)}
 assert(g.land&&!g.air);
 g.step({dy:1});assert(g.slide);frame(g);
 g.hurt();g.step();frame(g);
}
assert.equal(styles.size,endlessCast.filter(h=>!h.versusOnly).length-1,'unique rear view for each playable hero');

// Exercise key edges in the actual controller, including held down, aliases,
// touch release and changing lanes or jumping during a slide.
const panel=Object.create(MugenSortie.prototype);
const g=MugenSortie.make({kind:'runner',hero:'james'});
Object.assign(panel,{g,mode:'play',runner:true,pending:new Set(),keys:new Set(),touch:new Map(),controls:{}});
const gates=()=>[{at:7,lanes:[1,2,3]},{at:50,lanes:[3,2,1]},{at:70,lanes:[3,1,2]}];
g.rows=gates();
const hold=code=>panel.key({code}),step=n=>{while(n--)panel.step()};
hold('KeyS');step(51);assert(g.slide&&g.score===80&&g.hp===3);
hold('KeyW');step(1);assert(g.air&&!g.slide);
panel.up('KeyS');step(39);assert(!g.air&&g.score===120&&g.hp===3);panel.up('KeyW');
hold('KeyD');step(12);panel.up('KeyD');
hold('KeyA');step(22);panel.up('KeyA');assert.equal(g.lane,0);
for(const [duck,jump] of [['KeyQ','KeyJ'],['ArrowDown','ArrowUp']]){
 hold(duck);step(1);panel.up(duck);assert(g.slide);
 hold(jump);step(1);panel.up(jump);assert(g.air);
 step(35);assert(!g.air&&!g.slide);
}
panel.touch.set(1,{key:'q'});step(60);assert(g.slide);
panel.touch.delete(1);step(1);assert(!g.slide);
panel.pending.add('up');step(3);assert(g.air);
console.log('Runner rear rigs, 18 heroes, held duck, jump, swipes and lane changes passed.');
