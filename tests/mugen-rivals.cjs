// Isolate boss movement and hit attribution from the shop, atlas and rendering.
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../mugen/bestiary.js');
require('../mugen/predators.js');
const ids=['zhou',...endlessCast.filter(h=>!h.versusOnly).map(h=>h.id)];
assert.equal(MugenBeasts.list.length,40);
assert.equal(MugenBeasts.rival('zhou').zh,'周姐');
assert.equal(MugenBeasts.rival('x').en,'Phantom X');
for(const id of ids){
  const m={...MugenBeasts.rival(id),type:32,boss:true,x:395,y:308,vx:0,vy:0,
    face:-1,hp:900,maxHp:900,tell:0,swing:0,age:0};
  const h={x:248,y:308,vx:0,vy:0,inv:0,hp:100};
  const sounds=[],shots=[],hits=[];
  const g={room:{width:640},heat:0,rand:()=>.45,ground:()=>308,cam:0,heroes:[h],player:h,
    ring(){},burst(){},label(){},sfx(k){sounds.push(k)},
    hurt(target,power,x,options){
      assert.equal(target,h);assert.equal(options.attacker,m);
      assert(Number.isFinite(power+x));hits.push(m.skill);
      return true;
    },
    enemyShot(owner,x,y,vx,vy,power){
      assert.equal(owner,m);assert(Number.isFinite(x+y+vx+vy+power));
      shots.push(m.skill);
    }};
  for(const phase of [false,true]){
    const rotation=[];
    m.hp=phase?440:900;
    for(let i=0;i<550;i++){
      m.age++;
      MugenAI.tick(g,m);
      if(m.tell===m.wind)rotation.push(m.skill);
      assert.equal(m.enraged,phase);
      assert(m.x>=40&&m.x<=600&&m.y>0&&m.y<=308,id+' movement');
    }
    assert(new Set(rotation).size>=3,id+' attack variety');
    if(id==='zhou')assert.equal(rotation[0],phase?'pull':'leap');
    if(id==='x')assert.equal(rotation[0],phase?'drop':'dash');
  }
  assert(hits.length+shots.length>0,id+' contact');
  if(id==='zhou'){
    assert.equal(sounds.filter(s=>s==='zhouLaugh').length,1);
    assert(sounds.includes('zhouDrop')&&sounds.includes('zhouHit'));
    assert(hits.includes('leap')&&shots.includes('leap'));
  }
  if(id==='x')assert(hits.includes('dash')&&hits.includes('beam'));
}
console.log(ids.length+' Mugen rivals: both rotations, melee and projectile ownership, Zhou and X passed');
