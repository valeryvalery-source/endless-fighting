// Inspect the native RGBA frames without requiring a browser or a canvas library.
const assert=require('node:assert/strict');
global.window=global;
global.document={
  createElement(){
    const layer={};
    layer.getContext=()=>({
      createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
      // Zenith clears the extended staff area, outside the native frame.
      clearRect(x,y,w,h){
        assert.equal(x+w,layer.width);
        assert.equal(x*h*4,layer.frame.length);
      },
      putImageData:({data})=>{layer.frame=Buffer.from(data)}
    });
    return layer;
  }
};
require('../roster.js');
require('../sprites.js');

function draw(id,pose='idle',state={},p=.4){
  const ctx={save(){},restore(){},rotate(){},translate(){},drawImage(layer){this.frame=layer.frame}};
  drawFighter(ctx,id,pose,18,p,state);
  assert.ok(ctx.frame?.some(Boolean),id+' '+pose+' is empty');
  return ctx.frame;
}

for(const {id} of endlessCast){
  const normal=draw(id),escort=draw(id,'idle',{escort:true});
  if(id!=='x'&&id!=='leo'){
    assert.ok(escort.equals(normal),id+' should keep the original skin');
    continue;
  }
  assert.ok(!normal.equals(escort));
  // In a mirror match both sides may be on exactly the same animation frame.
  assert.strictEqual(draw(id),normal);
  assert.strictEqual(draw(id,'idle',{escort:true}),escort);
  for(const [pose,extra] of [
    ['walk'],['jump'],['guard'],['light'],['heavy'],['special'],['ultimate'],
    ['idle',{gunMode:true,aiming:true,aim:-.4}],['light',{gunMode:true,variant:'shot'}],
    ['heavy',{route:'AK'}],['hurt'],['daze'],['ko'],['win'],['grab'],['grabbed'],
    ['carry',{carry:{kind:'crate',time:10,walk:true}}],['throw',{throwPitch:-1}],
    ['hurt',{thrown:6}],['grabbed',{haulFrame:37}]
  ]){
    const robot=draw(id,pose,{...extra,escort:true});
    const fighter=draw(id,pose,extra);
    assert.ok(!robot.equals(fighter),id+' lost its armour during '+pose);
  }
}
console.log('Escort armour, weapon poses and mirror-match caches passed');

// Applying a cosmetic while the sprite cache is warm must preserve special rigs.
require('../voyage/skins.js');
const sync=key=>Skins.sync({cast:endlessCast,skin:id=>key});
const phantom=draw('x','idle',{phantom:true});
const escort=draw('leo','idle',{escort:true});
sync('dawn');
for(const {id} of endlessCast) {
  const dawn=draw(id),dusk=draw(id,'idle',{costume:'dusk'}),base=draw(id,'idle',{costume:''});
  assert.ok(!dawn.equals(dusk)&&!dawn.equals(base)&&!dusk.equals(base),id+' missing skin');
  assert.ok(draw(id).equals(dawn),id+' leaked preview');
  const worn={arms:'armsH',body:'bodyH',feet:'feetL',head:'headL',legs:'legsL'};
  assert.ok(!draw(id,'idle',{worn}).equals(dawn),id+' hidden armor');
  for(const pose of ['walk','jump','daze','guard','light','heavy','special','ultimate','hurt','ko','win']){
   assert.ok(!draw(id,pose).equals(draw(id,pose,{costume:'dusk'})),id+' lost palette on '+pose);
  }
}
assert.ok(draw('x','idle',{phantom:true}).equals(phantom));
assert.ok(draw('leo','idle',{escort:true}).equals(escort));
sync('');
for(const {id} of endlessCast)assert.ok(draw(id).equals(draw(id,'idle',{costume:''})));
console.log('All 38 skins, live equipment, combat poses and preview isolation passed');
