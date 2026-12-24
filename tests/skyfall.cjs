// Overhead effects are tied to the authored attack, not downward velocity.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function match(id,side,gap){
  const d=side?new Duel('pan',id):new Duel(id,'pan');
  const a=d.fighters[side],b=d.fighters[1-side],log=[];
  a.x=side?555:85;b.x=a.x+a.face*gap;
  a.energy=b.energy=100;
  function tick(keys={},reply={}){
    const frame=side?d.step(reply,keys):d.step(keys,reply);
    log.push(...frame);
    return frame;
  }
  function live(n){
    for(let i=0;i<n;i++){
      while(d.freeze)tick();
      tick();
    }
  }
  return {a,b,tick,live,log};
}

const drops=[
  // id, input, spacing, debuff, qualifying contacts
  ['scarlett7','U',180,'mute',['star','star','star','star','meteor']],
  ['scarlett7','QL',155,'mute',['star']],
  ['sample','U',180,'disarm',Array(4).fill('beacon')],
  ['sample','ruler',44,'daze',['ruler']],
  ['lee','U',180,'daze',['truck']],
  ['yang','U',180,'daze',Array(10).fill('rapier')]
];
const controls=['disarm','mute','daze'];
const random=Math.random;
try{
  Math.random=()=>.99;
  for(const side of [0,1]){
    for(const [id,route,gap,status,expected] of drops)for(const guard of [false,true]){
      const {b,tick,live,log}=match(id,side,gap);
      const duration=status==='daze'?90:180,contacts=[];
      for(let i=0;i<145&&contacts.length<expected.length;i++){
        // Guard only after the setup hits have earned the linked drop.
        const keys=route==='QL'?{parry:!i,special:i===72}:
          route==='ruler'?{switchWeapon:!i,light:[5,15,25].includes(i)}:{ultimate:!i};
        const frame=tick(keys,{guard:guard&&(route==='U'||i>=45)});
        const drop=frame.find(e=>['hit','block'].includes(e.type)&&expected.includes(e.kind)&&
          (e.kind!=='star'||e.effect==='orbit'));
        const applied=frame.filter(e=>controls.includes(e.type)&&e.owner===b.side);
        if(!drop||guard)assert.equal(applied.length,0,id+' '+route);
        if(!drop)continue;
        contacts.push(drop.kind);
        assert.equal(drop.type,guard?'block':'hit');
        if(guard)continue;
        assert.deepEqual(applied.map(e=>[e.type,e.duration]),[[status,duration]]);
        assert.equal(b[status],duration);
        if(status==='daze')assert.equal(b.stun,90);
      }
      assert.deepEqual(contacts,expected,id+' '+route);
      if(guard){
        assert(controls.every(k=>!b[k]));
        continue;
      }
      // Count from the final pulse, ignoring all global hitstop.
      live(duration-1);
      assert.equal(b[status],1);
      live(1);
      assert(controls.every(k=>!b[k]));
      if(id==='yang'){
        live(130);
        const counter=log.find(e=>e.type==='hit'&&e.route==='rapier');
        assert(counter&&!counter.dazed&&counter.stun<90);
        assert.equal(log.filter(e=>e.type==='daze').length,10);
      }
    }

    // The orbital laser takes away J/K only. A meteor takes away L/U,
    // leaving normals available as soon as ordinary hitstun ends.
    for(const id of ['sample','scarlett7'])for(const [button,route] of Object.entries({
      light:'J',heavy:'K',special:'L',ultimate:'U'
    })){
      const {b,tick,live}=match(id,side,180);
      const laser=id==='sample',status=laser?'disarm':'mute';
      for(let i=0;i<100;i++){
        const frame=tick({ultimate:!i},{heavy:laser});
        if(laser&&i===20)assert(b.charging);
        if(frame.some(e=>e.type==='hit'&&e.finisher))break;
      }
      assert.equal(b[status],180);
      assert(!b.charging&&!b.queue.length);
      live(72);
      assert(!b.stun&&b.energy===100);
      tick({},{[button]:true});
      if(laser?'JK'.includes(route):'LU'.includes(route)){
        assert(!b.action&&!b.charging&&!b.queue.length&&b.energy===100);
        live(b[status]);
        assert(!b.action&&!b.charging);
        tick({},{[button]:true});
      }
      assert.equal(b.route,!laser&&'JK'.includes(route)?(route==='J'?'K':'J'):route);
    }

    // A lob, an arcing arrow and a jump slash retain their own effects.
    for(const [id,gap] of [['leoni',220],['jessie',440],['x',44]]){
      const {tick,log}=match(id,side,gap);
      for(let i=0;i<110;i++)tick(id==='x'?{jump:!i,heavy:i>=8&&i<21}:
        id==='jessie'?{special:i<43,aimAngle:-.5*Math.asin(.32*(gap-30)/324)}:{special:!i});
      const hits=log.filter(e=>e.type==='hit');
      assert.deepEqual(hits.map(e=>e.kind||e.variant),id==='x'?['plunge']:
        id==='jessie'?['arrow']:['chicken','salamander']);
      const applied=log.filter(e=>controls.includes(e.type)).map(e=>[e.type,e.duration]);
      assert.deepEqual(applied,id==='x'?[]:id==='jessie'?[['daze',54]]:[['mute',90]]);
    }
  }
}finally{Math.random=random}
console.log('Overhead mute, disarm and daze, guard, recovery and non-overhead exclusions passed.');
