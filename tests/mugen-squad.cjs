// Run with node tests/mugen-squad.cjs. Use the actual room damage and shot rules.
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','run'])require('../mugen/'+name+'.js');

assert.equal(endlessCast.filter(h=>!h.versusOnly).length,19);
for(const {id,faction} of endlessCast.filter(h=>!h.versusOnly&&h.id!=='x')) {
  const allies=endlessCast.filter(a=>!a.versusOnly&&a.faction===faction&&a.id!==id);
  if(faction==='异星')allies.push(endlessCast.find(h=>h.id==='jessie'));
  const party=[id,allies[0].id,allies[1].id];
  // Pin a durable target at point-blank or normal reach, including height
  // differences. A projectile must not skip a monster inside its muzzle.
  for(const dx of [0,50])for(const dy of [-35,0,35])for(const key of ['j','k','l','u']){
    const where=[id,key,dx,dy].join(' ');
    const g=new MugenRun(party),h=g.player;
    h.x=250;h.y=228;h.energy=100;h.primary=false;
    g.mobs=[];g.objects=[];
    const m=g.spawn(0,h.x+dx,h.y+dy);
    m.hp=m.maxHp=10000;m.awake=true;
    // Include post-ultimate auto reload (Fei needs 45 more frames).
    for(let i=0;i<150;i++){
      MugenSquad.tick(g,h,{[key]:key==='k'?i<38:i===0||id==='lee'&&key==='l'&&i===38});
      h.x+=h.drive*h.face;
      g.missiles();
      if(key==='k'&&i===37){
        assert(h.charging&&h.charge===1,where);
        assert.equal(m.hp,m.maxHp,where);
      }
    }
    if(id==='seer'&&key==='l')assert(h.grimoire?.left>0&&m.hp===m.maxHp,where);
    else assert(m.hp>0&&m.hp<m.maxHp,where);
    assert(!h.busy&&!h.charging&&!h.action,where);
    assert.equal(h.cd>0,key==='l',where);
    assert.equal(h.energy,key==='u'?0:100,where+' meter');
  }
}

// Switch by cycle and by slot. A failed swap during cooldown must not
// restart the timer, and a fallen leader must cede control immediately.
{
  const g=new MugenRun(['pan','jessie','sample']);
  const [a,b,c]=g.heroes;
  g.step({tag:true});
  assert.equal(g.player,b);
  const cd=g.tagCD;
  g.step({slot:2});
  assert.equal(g.player,b);
  assert(g.tagCD<cd);
  for(let n=0;n<cd;n++)g.step();
  g.step({slot:2});
  assert.equal(g.player,c);
  c.hp=0;
  g.step();
  assert.equal(g.player,a);
  assert.equal(g.tagCD,0);
}

// One party per faction clears the real opening patrol. The player only
// supplies inputs for the leader. Close to mid-range before opening fire so
// both companions can engage even when the leader starts with a pistol.
for(const ids of [['pan','jessie','sample'],['leo','river','zoe'],['lily','nikolaos','steve'],
                   ['jessie','seer','yang'],['leoni','fei','james']]){
  const g=new MugenRun(ids),active=new Set();
  for(let t=0;t<2300&&!g.open&&g.state==='run';t++){
    const h=g.player,m=g.nearest(h),dx=m?m.x-h.x:Infinity;
    g.step({dir:Math.abs(dx)>44?Math.sign(dx):0,j:Math.abs(dx)<125,l:Math.abs(dx)<111,u:Math.abs(dx)<177,
      jump:!!m&&m.y<h.y-50&&t%60===0});
    for(const f of g.heroes)if(f.action)active.add(f.id);
  }
  assert(g.open&&g.kills>0&&!g.mobs.length,ids.join(' '));
  assert.deepEqual(active,new Set(ids));
}
console.log('Mugen: 18 playable move sets, 432 attack contacts, tag controls and five faction patrols passed.');
