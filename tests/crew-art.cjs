// The cabin can draw its sprites without a DOM, texture atlas, or combat clock.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../voyage/crew.js');
const heroes='steve zenith fei leo tony seer leoni lily james yang pan zoe x river lee sample scarlett7 jessie nikolaos'.split(' ');
const poses='idle walk pour drink work water read wave rest fix music cook chop lift jab scope radio drone game feed'.split(' ');
const pixels=new Uint32Array(40*40);
const palette=new Map();
const pen={
 set fillStyle(css){
  if(!palette.has(css)){
   assert.match(css,/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i);
   palette.set(css,palette.size+1);
  }
  this.color=palette.get(css);
 },
 fillRect(x,y,w,h){
  assert(Number.isInteger(x)&&Number.isInteger(y)&&Number.isInteger(w)&&Number.isInteger(h));
  assert(w>0&&h>0&&x>=-18&&x+w<=22&&y>=-40&&y+h<=0,[x,y,w,h].join('/'));
  for(let row=0;row<h;row++){
   const start=(y+40+row)*40+x+18;
   pixels.fill(this.color,start,start+w);
  }
 }
};
function paint(id,pose,t,skin){
 pixels.fill(0);
 CabinCrew.draw(pen,id,pose,t,skin);
 let hash=1,filled=0;
 for(const p of pixels){
  if(p)filled++;
  hash=Math.imul(16777619,hash^p);
 }
 assert(filled>230);
 return hash;
}
const faces=new Set();
for(const id of heroes){
 const first=paint(id,'idle',0,'');
 faces.add(first);
 assert.equal(new Set([first,paint(id,'idle',0,'dawn'),paint(id,'idle',0,'dusk')]).size,3);
 const signatures=new Set();
 for(const pose of poses){
  const loop=[];
  for(let n=0;n<16;n++)loop.push(paint(id,pose,n/6,''));
  assert(new Set(loop).size>1,id+' '+pose+' is frozen');
  signatures.add(loop.join('/'));
 }
 assert.equal(signatures.size,poses.length,id);
 assert.equal(first,paint(id,'idle',0,''));
}
assert.equal(faces.size,heroes.length);
console.log('19 individual cabin sprites • 20 animated poses • 3 outfits • pixel grid and bounds');

// A marker fades to zero after moving to a room. Drawing it must not fade
// the crewmate (or the entire backdrop) on subsequent frames.
global.I18n={pick:zh=>zh};
require('../voyage/cabin.js');
const stack=[],ctx={
 globalAlpha:.1,save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()},
 drawImage(){assert.equal(this.globalAlpha,1)},beginPath(){},rect(){},clip(){},
 scale(){assert.equal(this.globalAlpha,1)},translate(){},fillRect(){}
};
const person={h:{id:'pan',name:'Pan'},look:1,seed:0,n:0,variant:0};
const buddy={h:{id:'lee',name:'Lee'},look:1,seed:1,n:1,variant:1};
const cabin=Object.assign(Object.create(Cabin.prototype),{
 canvas:{getContext:()=>ctx,style:{}},root:{querySelector:()=>({})},backdrop(){},
 m:{skin:()=>'',unlocked:id=>id==='pan'},time:0,people:[person,buddy],active:person
});
const visible=new Set();
for(let faction=0;faction<6;faction++){
 cabin.faction=faction;cabin.marks=null;
 for(const [w,h] of [[1040,538],[312,420],[680,520]]){
  cabin.stage={clientWidth:w,clientHeight:h};cabin.resize();
  assert.equal(cabin.marks.filter(m=>!m.floor).length,12);
  const width=cabin.canvas.width,height=cabin.canvas.height;
  for(const [i,m] of cabin.marks.entries()){
   if(!m.floor)assert(m.x>=0&&m.y>=0&&m.x+m.w<=width&&m.y+m.h<=height);
   assert(m.tx>=22&&m.tx<width-22&&m.ty>=60&&m.ty<=height-9);
   for(let variant=0;variant<4;variant++)visible.add(cabin.pose({n:i,variant}));
  }
  for(const n of [1,8,4,7,10,3,9,0,2,11,6,5,12,13]){
   cabin.send(n);
   assert.equal(person.n,n);
   assert.notEqual(person.n,buddy.n,'occupants must swap marks');
   for(let i=0;i<170;i++){
    const {x,y}=person;
    cabin.time+=1/30;
    for(const a of cabin.people)cabin.step(a,1/30);
    assert(person.y<=height-40||Math.abs(person.x-width/2)>35,'never cross the console');
    assert(Math.hypot(x-person.x,y-person.y)<2.1,'crew should walk, never teleport');
    if(i===0||i===29||i===32||i===169){
     cabin.render();
     assert.equal(ctx.globalAlpha,1);assert.equal(stack.length,0);
    }
   }
   assert.equal(person.pose,cabin.pose(person));
   assert.equal(person.x,cabin.marks[n].tx);assert.equal(person.y,cabin.marks[n].ty);
  }
 }
}
assert.deepEqual([...visible].sort(),poses.filter(x=>x!=='walk'&&x!=='wave').sort());
console.log('Six ships • one connected floor • all activities reachable at three aspect ratios');
