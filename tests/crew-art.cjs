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
 drawImage(){assert.equal(this.globalAlpha,1)},
 scale(){assert.equal(this.globalAlpha,1)},translate(){},fillRect(){}
};
const person={h:{id:'pan',name:'Pan'},x:19,y:82,n:0,look:1,seed:0,pose:'pour'};
const cabin=Object.assign(Object.create(Cabin.prototype),{
 canvas:{getContext:()=>ctx},root:{querySelector:()=>({})},m:{skin:()=>''},
 faction:0,deck:0,cols:3,time:0,people:[person],active:person
});
for(const deck of [0,1]){
 cabin.deck=deck;
 cabin.send(deck?0:4,87);
 for(let i=0;i<60;i++){
  cabin.time+=1/30;
  cabin.step(person,1/30);
  cabin.render();
  assert.equal(ctx.globalAlpha,1);
  assert.equal(stack.length,0);
 }
 assert.equal(person.pose,deck?'cook':'fix');
}
console.log('Deck transfers • clear crew and backdrop after waypoint fade');
