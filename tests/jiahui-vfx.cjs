// Run with node tests/jiahui-vfx.cjs. Record native brush coordinates without
// a DOM so both render layers can be checked for every tick of the super.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../jiahui.js');

const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>1-(1-clamp(n))**3;
const calls=[];
function brush(ctx,...args){
  for(const value of args)if(typeof value==='number')assert(Number.isFinite(value));
  calls.push({x:ctx.x,y:ctx.y,args});
}
const stack=[];
const ctx={
  x:0,y:0,globalAlpha:1,
  save(){stack.push([this.x,this.y,this.globalAlpha])},
  restore(){[this.x,this.y,this.globalAlpha]=stack.pop()},
  translate(x,y){this.x+=x;this.y+=y},
  scale(){},drawImage(){}
};
global.document={createElement:()=>({getContext:()=>({...ctx,fillRect(){}})})};
for(const reduced of [false,true]){
  const fx=createJiahuiFX({box:brush,line:brush,oval:brush,arc:brush,glow:brush,
    star:brush,shard:brush,diamond:brush,ease,clamp,reduced});
  const f={x:120,y:303,face:1,pose:'idle',wheelTime:360};
  const draw=front=>{
    calls.length=0;
    fx.action(ctx,f,0,front);
    assert.deepEqual([ctx.x,ctx.y,ctx.globalAlpha,stack.length],[0,0,1,0]);
    return calls.filter(p=>p.x===f.goldSlam?.x&&p.y===f.goldSlam?.y).map(p=>p.args);
  };
  const spikes=[];
  let landing=false;
  for(let age=0;age<180;age++){
    // Vary the target's height and horizontal position independently of the
    // caster and keep the centre fixed during the six-frame lock window.
    f.goldSlam={age,x:310+Math.min(18,age%36)*3,y:age<72?303:age<144?185:274};
    f.wheelTime=360-age;
    const back=draw(false),front=draw(true);
    for(const layer of [back,front]){
      assert(layer.some(([x,y,w,h])=>x===0&&y===-2&&w===42&&h===9));
    }
    assert(front.every(([,y])=>y>=-25),'the foreground must leave the fighter visible');
    const onFloor=back.some(([x,y,w,h])=>x===0&&y===-3&&h===5&&w>0);
    if(onFloor&&!landing)spikes.push(age);
    landing=onFloor;
  }
  assert.deepEqual(spikes,[24,60,96,132,168]);
  f.goldSlam=null;
  draw(false);
  assert(!calls.some(({args:[x,y,w,h]})=>x===0&&y===-2&&w===42&&h===9));
}
console.log('Jiahui gold slam passed on both render layers with normal and reduced motion.');
