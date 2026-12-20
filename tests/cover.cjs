// Run a complete title-screen exchange at two aspect ratios, with no game state.
const assert=require('node:assert/strict');
global.window=global;
let compact=false,resize;
global.ResizeObserver=class{constructor(f){resize=f}observe(){}};
global.matchMedia=()=>({matches:compact});
global.Image=class{naturalWidth=640};
const surface={clientWidth:1280,clientHeight:720,getContext:()=>ctx,getBoundingClientRect:()=>({top:0})};
const ctx={
 canvas:surface,save(){},restore(){},scale(){},translate(){},drawImage(){},
 fillRect(x,y,w,h){assert.ok(Number.isFinite(x+y+w+h))}
};
global.document={
 getElementById:id=>id==='clash'?surface:{getBoundingClientRect:()=>({top:300})},
 querySelector:()=>({getBoundingClientRect:()=>({bottom:260})})
};
const poses=new Set(),drawn=[];
global.drawFighter=(_,id,pose,tick,p)=>{
 assert.ok(p>=0&&p<=1&&Number.isFinite(tick));
 poses.add(id+'-'+pose);
 drawn.push(id);
};
require('../cover.js');
let now=0;
for(compact of [false,true]){
 if(compact){surface.clientWidth=390;surface.clientHeight=219;resize()}
 poses.clear();
 for(let i=0;i<150;i++){
  drawn.length=0;
  coverFrame(now+=40);
  assert.deepEqual(drawn,['pan','zoe']);
 }
 assert.deepEqual(poses,new Set(['pan-light','zoe-special','pan-idle','zoe-idle']));
}
console.log('Pan vs Zoe cover passed in landscape and portrait');
