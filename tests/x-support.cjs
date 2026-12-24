// Exercise X's pistol assists through both players' actual input buffers.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function match(side,foe='pan',gap=44){
  const d=side?new Duel(foe,'x'):new Duel('x',foe);
  const a=d.fighters[side],b=d.fighters[1-side],log=[];
  a.x=320-230*a.face;
  b.x=a.x+a.face*gap;
  function tick(input={},reply={}){
    const frame=side?d.step(reply,input):d.step(input,reply);
    log.push(...frame);
    return frame;
  }
  function live(count){
    while(count-->0){
      while(d.freeze)tick();
      tick();
    }
  }
  const events=type=>log.filter(e=>e.type===type);
  // Wait through recovery unless an assist has just arrived. This lets
  // callers count a visit from its very first frame, excluding hitstop.
  function shot(key,defense=''){
    for(let i=0;i<52;i++){
      const frame=tick({[key]:i===0},{
        guard:defense==='guard',jump:defense==='miss'&&i===0,
        parry:defense==='parry'&&i===(key==='light'?4:8)
      });
      if(frame.some(e=>e.type==='xAssist'))break;
    }
  }
  tick({switchWeapon:true});
  assert(a.gunMode);
  assert.equal(a.gunHits,0);
  return {a,b,tick,shot,events,live};
}

const random=Math.random;
try{
  for(const side of [0,1]){
    // Misses, guarded shots and bullets returned by the opponent all
    // spend ammunition, but none contributes to the three-hit counter.
    for(const defense of ['guard','parry','miss']){
      const {a,b,shot,events}=match(side,'pan',defense==='miss'?378:44);
      for(const key of ['light','heavy','light'])shot(key,defense);
      assert.equal(events('fire').length,7);
      assert.equal(a.ammo,a.mag-3);
      assert.equal(b.hp,b.maxHp);
      if(defense==='guard')assert.equal(events('block').length,7);
      if(defense==='parry')assert.equal(events('parry').length,3);
      if(defense==='miss')assert.equal(events('hit').length,0);
      assert.equal(a.gunHits,0);
      assert.equal(events('xAssist').length,0);
      assert(!a.redRush&&!a.rushWait);
      assert(!events('attack').some(e=>e.route==='R'));
    }

    // A free X can switch to the sword on either ally's arrival. Choose
    // Zoe for guard tests, because Fei's pull interrupts a held guard.
    for(const [roll,guard] of [[.499,false],[.5,false],[.74999,true],[.75,true]]){
      Math.random=()=>roll;
      const {a,b,tick,live,shot,events}=match(side);
      const from=a.x,facing=a.face;
      shot('light');shot('heavy');
      assert.equal(a.gunHits,2);assert(!a.redRush);
      shot('light');
      assert.equal(a.gunHits,0);assert.equal(a.hp,a.maxHp);
      assert.equal(a.supports[0].kind,roll<.5?'fei':'zoe');
      live(17);assert(a.gunMode&&!a.redRush);
      live(1);assert(a.redRush&&a.rushWait);
      const impacts=[];
      for(let j=0;j<125;j++){
        const frame=tick({},{guard});
        if(a.variant==='redRush'){
          assert(!a.gunMode&&a.redRush);
          assert.equal(a.route,'R');assert(a.action.def.greatsword);
          assert.equal(a.action.def.length,62);
        }
        for(const e of frame)if(e.route==='R'&&(e.type==='hit'||e.type==='block')){
          assert(e.greatsword&&e.owner===side);
          impacts.push([a.action.time,e.type,!!e.guardBreak]);
        }
      }
      assert.equal(events('attack').filter(e=>e.route==='R').length,1);
      assert.equal(events('xAssist').length,1);
      assert.equal(events('fire').length,7);
      assert((a.x-from)*facing>0&&b.hp<b.maxHp);
      assert(!a.gunMode&&!a.redRush&&!a.rushWait);
      const crack=guard&&roll<.75;
      assert.equal(events('guardBreak').length,Number(crack));
      assert.deepEqual(impacts,[23,31,40,51].map((t,j)=>[
        t,guard&&!(j===3&&crack)?'block':'hit',j===3&&crack
      ]));
    }

    // An existing bind can prevent the dash. In this case the original
    // unassisted ally trajectory, control durations and timings still apply.
    for(const [roll,hero] of [[.499,'fei'],[.5,'zoe']]){
      Math.random=()=>roll;
      const {a,b,tick,shot,events,live}=match(side);
      shot('light');
      assert.equal(a.gunHits,1);
      shot('heavy');
      assert.equal(events('hit').filter(e=>e.route==='K').length,5);
      assert.equal(a.gunHits,2);
      assert.equal(a.supports.length,0);
      shot('light');
      assert.equal(a.gunHits,0);
      assert.deepEqual(events('xAssist').map(e=>[e.owner,e.hero]),[[side,hero]]);
      assert.equal(a.supports.length,1);
      const guest=a.supports[0],start=b.x;
      a.bind=85;
      assert.equal(guest.kind,hero);
      assert.equal(guest.age,0);
      live(17);
      assert.equal(guest.age,17);
      assert(!b.bind&&!b.stun&&!b.daze&&b.x===start);
      live(1);
      if(hero==='zoe'){
        assert.equal(b.bind,120);
        // Immobilized opponents can still attack and guard.
        tick({},{jump:true,left:true});
        assert(b.x===start&&b.y===303);
        tick({},{light:true});
        assert.equal(b.route,'J');
        live(30);
        tick({},{guard:true});
        assert.equal(b.pose,'guard');
        live(86);
        assert.equal(b.bind,1);
        live(1);
        assert.equal(b.bind,0);
        live(15);
        assert.equal(guest.age,153);
        assert.equal(events('xGrunt').length,0);
      }else{
        assert(b.stun>0&&!b.daze);
        live(8);
        assert((b.x-a.x)*a.face>48&&Math.abs(b.x-a.x)<Math.abs(start-a.x));
        live(8);
        assert.equal(guest.age,34);
        assert.equal((b.x-a.x)*a.face,48);
        live(1);
        assert.equal(b.daze,0);
        live(1);
        assert.equal(b.daze,30);
        assert.equal(b.stun,30);
        assert.equal(events('hit').filter(e=>e.kind==='zhou').length,1);
        live(29);
        assert.equal(b.daze,1);
        assert.equal(events('xGrunt').length,0);
        live(1);
        assert.equal(b.daze,0);
        assert.equal(events('xGrunt').length,1);
        const hp=b.hp;
        live(165);
        assert.equal(guest.age,231);
        assert.equal(b.hp,hp);
        assert.equal(events('xGrunt').length,1);
      }
      assert(a.supports.includes(guest));
      live(1);
      assert.equal(a.supports.length,0);
      assert.equal(events('xAssist').length,1);
      assert(!events('attack').some(e=>e.route==='R'));
      assert(!a.redRush&&!a.rushWait&&a.gunMode);
      assert.equal(a.gunHits,0);
    }

    // Fei has already called Zhou via a real combo. A Fei roll on X's
    // third shot must choose Zoe instead of duplicating Zhou on screen.
    {
      Math.random=()=>0;
      const {a,b,tick,shot,events}=match(side,'fei');
      for(let i=0;i<101;i++)tick({},{light:i<36});
      assert(b.zhou);
      for(const key of ['light','heavy','light'])shot(key);
      assert(b.zhou);
      assert.equal(events('zhouCall').length,1);
      assert.deepEqual(events('xAssist').map(e=>e.hero),['zoe']);
      assert.deepEqual(a.supports.map(s=>s.kind),['zoe']);
    }
    // The same exclusion works in reverse. Check both a second assist
    // from X and a completed combo by the opposing Fei during this visit.
    for(const repeat of [false,true]){
      Math.random=()=>0;
      const {a,b,tick,live,shot,events}=match(side,'fei');
      for(const key of ['light','light','heavy'])shot(key);
      assert.equal(events('hit').filter(e=>e.route==='K').length,5);
      assert.equal(a.gunHits,0);
      assert.deepEqual(a.supports.map(g=>g.kind),['fei']);
      // Keep the original gun and guest exclusion scenario in isolation.
      a.bind=85;
      live(93);
      if(repeat){
        for(let i=0;i<3;i++)shot('light');
        assert.deepEqual(events('xAssist').map(e=>e.hero),['fei','zoe']);
        assert.deepEqual(a.supports.map(g=>g.kind),['fei','zoe']);
      }else{
        for(let i=0;i<69;i++)tick({},{light:i<36});
        assert(events('hit').some(e=>e.owner===b.side&&e.route==='JJJ'));
        assert.equal(events('zhouCall').length,0);
        assert(!b.zhou&&!b.zhouCD);
        assert.equal(a.supports.length,1);
      }
    }
  }
}finally{Math.random=random}
console.log('X pistol assists, guard, parry, pull, bind, Zhou exclusion, automatic rush and final-only 75% guard break passed.');
