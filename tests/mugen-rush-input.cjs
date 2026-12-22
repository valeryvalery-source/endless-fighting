// node tests/mugen-rush-input.cjs
const assert=require('node:assert/strict');
global.window=global;
global.MugenRoute={};
global.sound={unlock(){}};
global.I18n={pick:(z,e)=>I18n.en?e:z};
global.Image=class {};
require('../mugen/cabinet.js');
require('../mugen/view.js');

const pad=Object.assign(Object.create(MugenCabinet.prototype),{
 mode:'game',keys:new Set(),points:new Map(),taps:new Set(),pressed(){}
});
const key=(code,repeat=false)=>assert(pad.key({code,repeat}));
key('KeyG');
assert(pad.sample().rush);
key('KeyG',true);
assert(!pad.sample().rush);
pad.up('KeyG');
key('KeyG');pad.up('KeyG');
assert(pad.sample().rush,'a short tap between frames must register');
assert(!pad.sample().rush);

key('KeyJ');
const light=pad.sample();
assert(light.j&&light.jPress);
const held=pad.sample();
assert(held.j&&!held.jPress,'holding a combo must not retrigger Pursuit');
pad.up('KeyJ');

pad.point(1,'left');
pad.point(2,'rush');
const pressed=pad.sample();
assert(pressed.dir===-1&&pressed.rush&&!pressed.weapon);
pad.point(2,null);
assert.equal(pad.sample().dir,-1);
pad.point(2,'rush');pad.point(2,null,true);
assert(!pad.sample().rush,'discard a canceled touch');
pad.point(1,null);
key('KeyF');key('KeyR');key('KeyQ');
const cycle=pad.sample();
assert(cycle.weapon&&cycle.reload&&cycle.dash&&!cycle.rush);

const g={player:{rushCD:1,rushMax:120,stamina:0},rushCost:()=>40};
assert.equal(MugenView.rushStatus(g).label,'0.1s');
g.player.rushCD=0;g.player.stamina=20;
assert.deepEqual(MugenView.rushStatus(g),{label:'回气',low:true,fill:.5});
I18n.en=true;
assert.equal(MugenView.rushStatus(g).label,'Rest');
g.player.stamina=40;
assert.deepEqual(MugenView.rushStatus(g),{label:'',fill:1});
console.log('MUGEN rush inputs, held attacks, multitouch and cooldown cues passed.');
