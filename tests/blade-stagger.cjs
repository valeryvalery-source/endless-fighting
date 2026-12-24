// Run with node tests/blade-stagger.cjs. All contacts use actual player input.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function match(id,side=0,foe='pan') {
  const d=side?new Duel(foe,id):new Duel(id,foe);
  const a=d.fighters[side],b=d.fighters[1-side];
  a.energy=100;
  b.x=a.x+44*a.face;
  const step=(keys={},defense={})=>side?d.step(defense,keys):d.step(keys,defense);
  function attack(key,frames=1,defense=()=>({})) {
    for(let tick=0;tick<100;tick++) {
      const contact=step({[key]:tick<frames},defense(tick))
        .find(e=>['hit','block','parry'].includes(e.type));
      if(contact)return contact;
    }
    assert.fail(id+' missed '+key);
  }
  return {a,b,d,step,attack};
}

const blades=['pan','yang','x','leoni','fei','zenith'];
const guard={guard:true};
const random=Math.random;
try {
  Math.random=()=>.99;
  // Check the real recovery window, including hitstop, on both sides.
  for(const id of blades)for(const side of [0,1]) {
    const heavyStun=({x:27,fei:23,zenith:24})[id]??25;
    for(const [key,held,base,extra] of [
      ['light',1,id==='x'?25:22,4],
      ['heavy',1,heavyStun,6],
      ['heavy',43,heavyStun,6]
    ]) {
      const {b,d,attack,step}=match(id,side);
      const e=attack(key,held);
      assert.equal(e.type,'hit');
      assert.equal(e.charge,held===43?1:0);
      assert.equal(e.bladeStagger,extra);
      assert.equal(e.stun,base+extra);
      assert.equal(b.stunMax,e.stun);
      while(d.freeze)step();
      for(let left=e.stun;left>0;left--) {
        assert.equal(b.stun,left);
        assert.equal(b.pose,'hurt');
        step({},guard);
      }
      assert.equal(b.stun,0);
      const launch=id==='pan' && held===43;
      if(launch){
        // The charged saber launches above ordinary recovery height.
        assert.equal(b.pose,'jump');
        for(let n=0;n<16&&b.pose!=='guard';n++)step({},guard);
      }
      assert.equal(b.pose,'guard');
      const block=match(id,side).attack(key,held,()=>guard);
      if(launch){
        assert.equal(block.type,'hit');
        assert(block.guardBreak && block.bladeStagger===extra);
        continue;
      }
      assert.equal(block.type,'block');
      assert.equal(block.bladeStagger,0);
      assert.equal(block.stun,0);
    }
    // Worst case for a loop: gun recovery penalty at the wall. After
    // the first hit the defender must be able to block the next string.
    for(const key of ['light','heavy']) {
      const {a,b,step}=match(id,side,'sample');
      b.x=side?22:618;
      a.x=b.x-44*a.face;
      b.dazeCD=300;
      const hits=[];
      let blocked=false;
      for(let i=0;i<150 && !blocked;i++) {
        const keys={[key]:key==='light'||i%2===0,[side?'left':'right']:true};
        for(const e of step(keys,hits.length?guard:{})) {
          if(e.type==='hit')hits.push(e);
          if(e.type==='block')blocked=true;
        }
      }
      assert(blocked && hits.length>0);
      assert(hits.length<=(key==='light'?3:2));
      assert.equal(hits[0].bladeStagger,key==='light'?4:6);
      assert(hits.slice(1).every(e=>!e.bladeStagger));
    }
  }

  function hits(id,key,swap=false) {
    const {step}=match(id);
    if(swap)step({switchWeapon:true});
    const events=[];
    for(let i=0;i<135;i++)events.push(...step({[key]:i===0}));
    const contacts=events.filter(e=>e.type==='hit');
    assert(contacts.length>0);
    return contacts;
  }
  const bonus=e=>e.bladeStagger;
  assert.deepEqual(hits('yang','special').map(bonus),[4,0]);
  assert.deepEqual(hits('pan','special').map(bonus),[4]);
  assert.deepEqual(hits('leoni','special').map(bonus),[0,0]);
  for(const id of blades) {
    assert(hits(id,'ultimate').every(e=>!e.bladeStagger));
    assert(hits(id,'interact').every(e=>e.route==='G' && !e.bladeStagger));
  }
  for(const key of ['light','heavy']) {
    assert(hits('x',key,true).every(e=>e.kind==='bullet' && !e.bladeStagger));
    assert(hits('sample',key,true).every(e=>e.rulerMode && !e.bladeStagger));
  }
  for(const swap of [false,true]) {
    const [cut]=hits('x','special',swap);
    assert(cut.greatsword && cut.bladeStagger===4);
  }
  const punch=match('lee').attack('light');
  assert.equal(punch.stun,22);
  assert.equal(punch.bladeStagger,0);

  const air=match('pan');
  for(let i=0;i<38;i++)air.step({jump:i===0});
  assert(air.a.y<303);
  assert.equal(air.attack('light').bladeStagger,0);
  assert.equal(air.a.y,303); // Jump attack landed before the active frame.
  const armor=match('pan',0,'river').attack('light',1,t=>({special:t===0}));
  assert.equal(armor.stun,0);
  assert.equal(armor.bladeStagger,0);
  const counter=match('pan');
  assert.equal(counter.attack('light',1,t=>({parry:t===1})).type,'parry');
  assert.equal(counter.a.daze,30);
  assert.equal(counter.b.stun,0);
  const third=match('pan');
  third.b.dazeHits=2;
  third.b.dazeWindow=70;
  assert.equal(third.attack('light').bladeStagger,0);
  assert.equal(third.b.daze,34);
  const ko=match('pan');
  ko.b.hp=1;
  assert.equal(ko.attack('light').bladeStagger,0);

  Math.random=()=>0;
  const broken=match('x').attack('heavy',1,()=>guard);
  assert(broken.guardBreak && broken.dazed);
  assert.equal(broken.stun,30);
  assert.equal(broken.bladeStagger,0);
} finally {
  Math.random=random;
}
console.log('Blade opener hitstun, defense, charge, weapon swaps and corner recovery passed.');
