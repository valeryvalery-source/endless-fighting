// Exercise the real pixel rig without depending on a browser or a GPU.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
let depth=0,images,body,motif;
const pen={
 save(){depth++},restore(){assert(depth>0);depth--},
 beginPath(){},closePath(){},fill(){},clearRect(){},
 createRadialGradient(){return {addColorStop(){}}},
 createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},
 putImageData({data}){
  body=1;
  for(const pixel of new Uint32Array(data.buffer)){
   if(pixel)body=Math.imul(body^pixel,16777619);
  }
 },
 drawImage(){images++},
 fillRect(x,y,w,h){
  assert([x,y,w,h].every(Number.isFinite));
  motif=Math.imul(motif^((x*251+y)*227+w*11+h),16777619);
 }
};
for(const op of ['translate','rotate','scale','moveTo','lineTo'])
 pen[op]=(...a)=>assert(a.every(Number.isFinite));
global.document={createElement(){return {getContext(){return pen}}}};
require('../roster.js');
require('../sprites.js');
require('../voyage/summon-art.js');
function portrait(hero,time){
 images=0;body=0;motif=1;
 SummonArt.draw(pen,hero,180,310,200,time);
 assert.equal(depth,0);
 assert.equal(images,2,hero.id+' needs a rig and a portrait layer');
 assert(body&&body!==1,hero.id+' has no pixels');
 return {body,motif};
}
const props=new Set(),cast=new Set();
// The original 19 portraits remain available. The free duel-only hero has
// a separate HUD portrait and must never masquerade as a recruit card.
const recruits=endlessCast.filter(h=>!h.versusOnly);
assert.equal(recruits.length,19);
assert.deepEqual(endlessCast.filter(h=>h.versusOnly).map(h=>h.id),['jiahui']);
images=body=0;
SummonArt.draw(pen,endlessCast.find(h=>h.id==='jiahui'),180,310,200,2);
assert.equal(images,0);assert.equal(body,0);assert.equal(depth,0);
for(const hero of recruits){
 const drop=portrait(hero,.2),land=portrait(hero,.52),pose=portrait(hero,2);
 assert.equal(new Set([drop.body,land.body,pose.body]).size,3,hero.id);
 assert.notEqual(pose.motif,portrait(hero,2.5).motif,hero.id+' static signature');
 props.add(pose.motif);cast.add(pose.body);
}
assert.equal(props.size,recruits.length);
assert.equal(cast.size,recruits.length);
console.log(recruits.length+' recruit portraits with distinct rigs, landings and animated signatures');
