// Mugen. Enemy intent, locomotion and contact volumes share one fixed-step clock.
(() => {
'use strict';
const {abs,min,max,round,cos,sin,hypot,PI}=Math;
const bound=(v,a,b)=>min(b,max(a,v));
const mix=(x,y,u)=>x+(y-x)*u;
const foot=308, danger='#ff533f', hot='#ffd357', white='#fff8cf';
const screen=(g,x)=>g.coop?
  g.heroes.some(h=>h.hp&&g.controlled(h)&&x>=h.cam+8&&x<=h.cam+632):
  x>=g.cam+8&&x<=g.cam+632;
const head=m=>m.y-(m.boss?42:23);
const edge=(g,m,x)=>bound(x,m.boss?40:16,g.room.width-(m.boss?40:16));
// Risk routes raise pressure immediately, including at the late-game heat cap.
// Most of the extra tempo comes from pursuit and recovery, not shorter tells.
const pressure=g=>bound(g.heat,0,1)+(g.risk ? .18 : 0);
const lockTime=m=>max(18,round(m.wind*.42));
const lobLanes=[0],bossLanes=[-58,0,58];

// The room seed selects the weapon. A fixed magazine, cadence and aim lock
// make each silhouette a cue the player can read even in a crowded wave.
const guns={
  rifle:{mag:6,reload:78,barrel:31,color:'#ffae45',cue:'rifle',speed:5.9,power:4,r:4,life:62},
  shotgun:{mag:2,reload:86,barrel:26,color:'#ff5e79',cue:'scatter',speed:6.3,power:6,r:4,life:29},
  cannon:{mag:1,reload:98,barrel:32,color:'#ff8654',cue:'heavy',speed:3.55,power:9,r:9,life:106}
};
const firearm=m=>!m.boss&&guns[m.weapon];
const mountY=m=>m.y-(m.fly?19:22)*(m.elite?1.17:1);
const bearing=m=>Math.atan2(m.ty-m.my,m.tx-m.mx);
const cone=.165,burstGap=7;

// Trigger distance, telegraph, recovery. Distances don't increase with rank:
// a successful sidestep on floor one still works a hundred floors later.
const moves={
  rifle:[282,32,75], shotgun:[154,37,82], cannon:[314,48,94],
  bite:[48,20,44], dash:[176,31,59], gun:[234,25,62], fan:[252,34,76],
  shell:[290,37,82], lob:[265,35,80], leap:[175,23,49], beam:[318,46,87],
  heal:[300,39,120], summon:[285,56,161], sniper:[354,53,85], nova:[90,37,70],
  bomb:[65,41,77], pull:[175,39,69], shield:[65,29,71], drop:[302,44,79]
};
// Alternating close / ranged attacks keep each guardian readable. Half health
// opens its second rotation; the first entry is its phase transition.
const patterns=[
  ['fan drop dash beam','drop fan beam leap gun'],
  ['shell shield leap fan','leap nova shell dash shield'],
  ['pull bomb lob dash','bomb dash pull nova shell'],
  ['summon lob pull drop','nova summon drop fan pull'],
  ['dash nova drop leap','drop dash dash nova shell'],
  ['gun dash fan sniper','sniper fan leap gun dash'],
  ['beam leap pull fan','fan beam dash drop beam'],
  ['nova beam drop pull','summon nova sniper drop fan beam']
].map(pair=>pair.map(seq=>seq.split(' ')));
// A visitor keeps the attack vocabulary and warning colours of the sector,
// but aims and strings those moves together according to their own weapon.
const rivals={
 zhou:['leap shield dash bite', 'pull bite leap dash nova'],
 x:['dash beam leap pull', 'drop dash beam dash bomb'],
 pan:['dash bite gun','beam dash shield fan'],
 zoe:['pull nova fan','nova pull drop beam'],
 river:['shield dash leap','pull shield leap gun'],
 sample:['gun drop dash','drop fan shield gun'],
 jessie:['sniper bite fan','fan sniper dash drop'],
 lee:['dash bite shield','pull leap bomb shield'],
 nikolaos:['shell bite gun','shell shield gun drop'],
 scarlett7:['drop fan beam','pull drop nova lob'],
 yang:['leap dash bite','dash drop shield dash'],
 leo:['gun shield shell','gun dash shell shield'],
 tony:['lob nova dash','lob leap pull nova'],
 seer:['pull fan nova','nova beam pull drop'],
 leoni:['lob dash shell','pull lob leap bomb'],
 lily:['fan bite sniper','dash sniper fan lob'],
 james:['leap shield bomb','leap dash bomb shield'],
 fei:['pull dash bite','pull fan nova dash'],
 zenith:['shield sniper leap','pull shield bomb leap'],
 steve:['fan pull lob','pull fan lob nova']
};
for(const k of Object.keys(rivals))rivals[k]=rivals[k].map(a=>a.split(' '));
const closeCombat=style=>['bite','shield','dash','bomb','nova','pull'].includes(style);
const duel=skill=>closeCombat(skill)||skill==='leap';
// One committed close attacker per target. A gunner may cover a partner,
// but two telegraphs of the same kind should never stack on one fighter.
// A broken stance or a freeze releases the attacker's place immediately.
function occupied(g,m,h,melee){
  if(m.boss)return false;
  return g.mobs.some(b=>b!==m&&b.hp>0&&b.prey===h&&!b.stun&&!b.freeze&&
    (b.tell||b.travel||b.gunBurst||b.swing>9)&&duel(b.skill)===melee);
}
function choose(g,m,h) {
  if(m.boss){
    const sequence=(rivals[m.rival]||patterns[m.type-32])[+m.enraged];
    return sequence[m.cycle%sequence.length];
  }
  if(firearm(m))return m.weapon;
  // Keep each species' opening move. Once engaged, adapt the follow-up to
  // the player's actual spacing instead of repeating a long charge point-blank.
  if(m.cycle){
    const gap=abs(m.x-h.x);
    const gene=m.genome;
    if(gene&&m.cycle%gene.period===1){
      // A raised target changes a close follow-up into a ranged punish.
      // Keep firearm magazine/reload logic above this alternating branch.
      return gap<gene.reach&&abs(m.y-h.y)<43?gene.near:gene.far;
    }
    if(gap<54 && m.cycle%2 && ['dash','leap','pull'].includes(m.style))return 'bite';
    if(gap>112 && (m.type===0||m.style==='shield')&&m.cycle%2)return 'dash';
  }
  // Two beasts of the same family have different follow-up patterns.
  if(m.style==='summon' && (m.brood>=2 || g.mobs.filter(b=>b.hp>0).length>=8))return 'lob';
  if(m.type===28 && m.cycle%3===1)return 'pull';  // Star Leech
  if(m.type===29 && m.cycle%2)return 'beam';      // Prism Guard
  if(m.type===20 && m.cycle%2)return 'bite';      // Rail Ronin
  if(m.type===31 && m.cycle%2)return 'dash';      // Fault Reaper
  if(m.type===22 && m.cycle%2)return 'gun';       // Badlands Ace
  if(m.type===27 && m.cycle%2)return 'fan';       // Mirror Bishop
  return m.style;
}
function victim(g,m) {
  const tank=window.MugenSquad?.taunt(g,m);
  if(tank)return m.prey=tank;
  let target,score=Infinity;
  const melee=!firearm(m)&&duel(m.style);
  for(const h of g.heroes)if(h.hp>0){
    // Stay on a moving target through small crossovers. Given two equally
    // close fighters, prefer the one not blocking or blinking through a hit.
    const guarded=h.guard&&(m.x-h.x)*h.face>=0;
    const cover=h.inv>8?38:guarded?30:0;
    const crowded=occupied(g,m,h,melee)?134:0;
    const exposed=h.reload||h.stun||h.stamina<16?21:0;
    const cost=abs(h.x-m.x)+abs(h.y-m.y)*.78+(h===g.player||g.coop&&g.controlled(h)?0:20)+(screen(g,h.x)?0:400)
      +(m.prey===h?-19:0)+cover+crowded-exposed;
    if(cost<score){score=cost;target=h}
  }
  m.prey=target;
  return target;
}
function patient(g,m){
  let pick,ratio=.95;
  for(const ally of g.mobs)if(ally!==m && ally.hp>0 && ally.hp/ally.maxHp<ratio &&
    hypot(ally.x-m.x,ally.y-m.y)<225){
    pick=ally;ratio=ally.hp/ally.maxHp;
  }
  return pick;
}

// Walk through a platform only when descending to a lower target. A jump
// scales to the chase height, including an athlete crossing two decks at once.
function fall(g,m){
  const floor=g.ground(m.x,m.y);
  m.vy=min(m.vy+.46,11);
  if(m.vy>=0 && m.y+m.vy>=floor){m.y=floor;m.vy=0}
  else m.y+=m.vy;
}
function walk(g,m,h,skill){
  const d=h.x-m.x, range=abs(d), gap=m.y-h.y, off=!screen(g,m.x);
  const melee=closeCombat(skill), leap=skill==='leap',lane=melee || skill==='beam';
  const reach=moves[skill][0]+(m.boss?20:0);
  const heat=pressure(g);
  // Commit on approach. Slow down in weapon range so a hound cannot just
  // follow a fighter through a dodge while biting.
  const pace=m.speed*(m.boss?2.1:1.8)*(1+.43*heat)*(range>reach?1.16:1);
  const supporting=skill==='heal'&&!!patient(g,m)||skill==='summon';
  const yielding=!supporting&&occupied(g,m,h,duel(skill));
  const want=yielding?(duel(skill)?92+18*(m.serial%3):reach*.77):
    melee?min(40,reach*.64):leap?69:reach*.59;
  // Never kite offscreen. Ranged enemies backpedal briefly after shooting.
  const climbing=lane && abs(gap)>40;
  let dir=range>(climbing?4:want)?1:0;
  const cam=h.cam??g.cam,canRetreat=d>0?m.x>cam+48:m.x<cam+592;
  if(!climbing && canRetreat){
    if(yielding){
      // Hold the second rank. Step back when the front rank is attacking.
      dir=range<want-16?-.64:range>want+16?.68:0;
    }else if(!melee&&!leap&&range<106&&m.wait>10)dir=-.76;
    else if(!m.boss&&duel(skill)&&m.wait>8&&range<71)dir=-.68;
    // A duelist gets one defensive read per exchange, never during a tell.
    // Baiting the retreat commits it to several steps, leaving room to close.
    if(!m.boss&&!off&&!yielding&&duel(skill)&&!m.rest&&range<94&&
       m.readCycle!==m.cycle&&(h.charging||h.action?.key==='K')){
      m.readCycle=m.cycle;
      m.face=d>0?1:-1;
      m.evade=m.style==='shield'||m.elite?0:12;
      if(!m.evade)m.shield=18;
      m.wait=max(m.wait,14);
    }
    if(m.evade){dir=-1.23;m.evade--}
  }
  if(!canRetreat||off||climbing)m.evade=0;
  if(range>1&&!m.exposed&&!m.evade)m.face=d>0?1:-1;
  m.vx=off?Math.sign(g.coop?d:g.player.x-m.x)*max(3.65,pace):dir*m.face*pace;
  if(m.rest>0 && !off)m.vx=0;
  m.x=edge(g,m,m.x+m.vx);
  if(m.fly){
    // Air units dip into the height of a standing fighter's strike.
    const hover=skill==='beam' || melee?11:26;
    const dest=bound(h.y-hover+7*sin((m.age+m.type*23)*.071),85,foot-3);
    m.vy=bound((dest-m.y)*.15,-4.2,4.2);
    m.y+=m.vy;
  }else{
    if(m.vy===0 && range<190 && m.y===g.ground(m.x,m.y)){
      if(gap>52 && h.vy>=0 && !m.jumpWait) {
        m.vy=-Math.sqrt(.92*(min(204,gap)+20));m.jumpWait=42;
      }else if(gap< -38 && m.y<foot)m.y+=2;
    }
    fall(g,m);
  }
  const aligned=abs(head(m)-(h.y-30))<=(skill==='beam'?23:42);
  const inRange=range<=reach || (m.boss && range<280 && ['dash','leap'].includes(skill));
  if(!firearm(m) && m.shield===0 && !m.wait && m.style==='shield' && range<145)m.shield=42;
  if(m.openingAt && g.t<m.openingAt)return;
  if(!off && !m.wait && !m.exposed && !yielding && inRange && (m.fly || !m.vy) && (!lane || aligned))
    prepare(g,m,h,skill);
}

function prepare(g,m,h,skill){
  if(skill==='heal' && !patient(g,m))skill='gun';
  if(skill==='summon' && (m.brood>=3 || g.mobs.filter(b=>b.hp>0).length>=8))skill='fan';
  m.skill=skill;m.aimFace=m.face;m.cycle++;
  m.wind=m.tell=max(17,round(moves[skill][1]*(.96-.12*pressure(g))*(m.enraged?.93:1)/Math.sqrt(g.attackRate||1)));
  m.heavy=!m.boss&&duel(skill)&&(m.cycle%3===0||h.guard&&h.guardAge>12||m.elite&&m.cycle%2===0);
  if(m.heavy){m.wind+=17;m.tell=m.wind}
  // Let the first hostile tell survive high-stage tempo scaling. Heals
  // and summons must not consume the first readable attack.
  m.openingTell=!!m.openingAt && skill!=='heal' && skill!=='summon';
  if(m.openingTell){
    m.wind=m.tell=max(42,m.wind);
    m.openingAt=0;
  }
  m.connected=false;m.evade=0;
  m.vx=m.vy=0;m.hitMask=0;
  m.fromX=m.x;m.fromY=m.y;
  m.mx=m.x;m.my=firearm(m)?mountY(m):head(m);
  m.tx=h.x;m.ty=h.y-30;
  m.radius=(m.boss?22:0)+({bomb:84,nova:99,leap:46,drop:23,bite:31,shield:43}[skill]||0);
  switch(skill){
    // Lead movement only at the start of a windup. The warning and strike
    // use the same point; stopping or turning can still bait a miss.
    case 'rifle': case 'shotgun': case 'cannon':
    case 'gun': case 'fan': case 'shell': {
      const lead=min(38,abs(h.x-m.x)*.5);
      m.tx=edge(g,m,h.x+bound(h.vx*(8+5*pressure(g)),-lead,lead));
      m.ty=bound(m.ty+bound(h.vy*5,-23,23),65,foot-24);
      break;
    }
    case 'dash':
      m.tx=edge(g,m,m.x+m.face*bound(abs(h.x-m.x)+54,86,m.boss?295:213));
      m.ty=m.my;
      break;
    case 'leap':
      m.tx=edge(g,m,h.x+bound(h.vx*8,-24,24));
      m.ty=g.ground(m.tx,h.y-1);
      break;
    case 'drop':
      // Three distinct marked lanes leave gaps a fighter can stand in.
      m.lanes=m.enraged?[m.tx-118,m.tx,m.tx+118]:m.boss?[m.tx,m.tx+m.face*125]:[m.tx];
      break;
    case 'bite': case 'shield':
      m.tx=m.x+m.face*(m.radius-2);m.ty=m.my;
      if(skill==='shield')m.shield=m.tell;
      break;
    case 'pull': case 'beam':
      m.tx=m.x+m.face*(skill==='pull'?(m.boss?226:194):430);m.ty=m.my;
      break;
    case 'lob':
      m.tx=edge(g,m,h.x+bound(h.vx*(16+8*pressure(g)),-72,72));
      m.ty=g.ground(m.tx,h.y-1)-20;
      break;
    case 'summon':
      m.tx=edge(g,m,m.x+m.face*65);
      m.ty=g.ground(m.tx,m.y-1);
      break;
  }
  if(m.boss || skill==='sniper')g.sfx('chargeStart');
}
function connect(g,m,h,damage,push=3,stun=10){
  const hit=g.hurt(h,m.heavy?round(damage*1.45):damage+(m.boss?2:0),m.mx,
    {push:m.heavy?push+2:push,stun:m.heavy?stun+6:stun,heavy:m.heavy,attacker:m});
  if(hit)m.connected=true;
  return hit;
}
// Recover from the END of a charge or leap. Missing a committed attack
// leaves the flank unprotected for longer than landing it.
function recover(m){
  if(m.boss||!duel(m.skill))return;
  m.exposed=m.rest=(m.heavy?24:13)+(m.connected?0:15);
  m.wait=max(m.wait,m.rest+7);
  m.shield=0;
}
function spread(g,m,n,angle,spacing,speed,power,r=5){
  for(let i=0;i<n;i++){
    const a=angle+(i-(n-1)/2)*spacing;
    g.enemyShot(m,m.mx,m.my,cos(a)*speed,sin(a)*speed,power+(m.boss?1:0),
      {r,color:m.color,life:120});
  }
}
function shock(g,m,x,y,r,damage) {
  g.burst(x,y,m.color,18);g.ring(x,y,m.color,r);
  for(const h of g.heroes)if(h.hp>0 && hypot(h.x-x,h.y-30-y)<=r+9)
    connect(g,m,h,damage,5,12);
}
function discharge(g,m){
  const gun=firearm(m);
  // Do not let a rifle keep shooting from outside the camera after a dash.
  if(!screen(g,m.x)){m.gunBurst=0;m.swing=0;return}
  const a=bearing(m),heat=pressure(g);
  const speed=gun.speed*(1+heat*.16);
  // Pull the hit origin back at point-blank range. An enemy barrel can
  // overlap the fighter without projectiles spawning behind their guard.
  const offset=min(gun.barrel,hypot(m.tx-m.mx,m.ty-m.my)*.48);
  const x=m.mx+offset*cos(a),y=m.my+offset*sin(a);
  const scatter=m.weapon==='shotgun';
  for(let i=scatter?-2:0;i<=(scatter?2:0);i++){
    const angle=a+i*cone;
    g.enemyShot(m,x,y,cos(angle)*speed,sin(angle)*speed,gun.power,{
      firearm:m.weapon,r:gun.r,life:gun.life,color:gun.color,
      stun:scatter?12:m.weapon==='rifle'?5:13,push:scatter?5:3
    });
  }
  g.sfx(gun.cue);
  m.gunFlash=7;m.swing=16;m.gunMag--;
  if(m.gunBurst)m.burstDelay=burstGap;
  if(!m.gunMag)m.gunReload=gun.reload;
}

function fire(g,m){
  const {mx:x,my:y,tx,ty,boss,skill}=m;
  const heat=pressure(g);
  const direction=Math.atan2(ty-y,tx-x),speed=1.12+.26*heat;
  const wait=moves[skill][2];
  // The last few recovery frames are an actual punish window, even against
  // enraged guardians. A new attack never covers the previous hit animation.
  m.wait=max(13,round((boss?min(wait,40):wait)*(.73-.24*heat)*(m.enraged?.78:1)/(g.attackRate||1)))+Math.floor(g.rand()*5);
  m.rest=boss?5:8;m.swing=16;m.shield=0;
  if(firearm(m)){
    m.gunBurst=m.weapon==='rifle'?min(2,m.gunMag-1):0;
    discharge(g,m);
    return;
  }
  switch(skill){
    case 'bite':case 'shield':
      for(const h of g.heroes)if(h.hp>0 && abs(h.x-tx)<=m.radius+9 && abs(h.y-30-ty)<41)
        connect(g,m,h,skill==='shield'?8:5,skill==='shield'?7:3);
      g.sfx(m.rival==='zhou'?'zhouHit':'throw');g.burst(tx,ty,m.color,7);
      break;
    case 'leap': case 'dash':
      m.travel=m.travelTime=skill==='leap'?25:14;
      if(m.rival==='zhou')g.sfx(skill==='leap'?'zhouDrop':'zhouRun');
      else g.sfx(skill==='leap'?'jump':'blink');
      break;
    case 'gun':
      spread(g,m,boss?3:1,direction,.09,4.2*speed,5,4);g.sfx('rifle');break;
    case 'fan':
      spread(g,m,m.enraged?7:boss?5:3,direction,.245,3.25*speed,4);
      g.sfx('fire');break;
    case 'shell':
      spread(g,m,boss?3:1,direction,.32,3.05*speed,8,boss?12:10);
      g.sfx('heavy');break;
    case 'lob': {
      // The indicator and projectile use the same discrete gravity step.
      const frames=42, gravity=.28;
      for(const offset of boss?bossLanes:lobLanes)
        g.enemyShot(m,x,y,(tx+offset-x)/frames,(ty-y)/frames-gravity*(frames-1)/2,7,
          {gravity,r:8,life:frames+7,color:m.color});
      g.sfx('throw');break;
    }
    case 'beam':case 'pull':case 'sniper': {
      const dx=tx-x,dy=ty-y,length=hypot(dx,dy)||1;
      for(const h of g.heroes)if(h.hp>0){
        const a=h.x-x,b=h.y-30-y,along=(a*dx+b*dy)/length;
        if(along< -9 || along>length+9 || abs(a*dy-b*dx)/length>(skill==='pull'?32:24))continue;
        const hook=skill==='pull'&&!h.guard&&!h.inv;
        const hit=connect(g,m,h,skill==='pull'?4:skill==='sniper'?9:7,hook?0:4,hook?13:9);
        if(hit && hook && !h.hyper && h.hp>0)h.drift=-m.face*min(17,abs(a)*.15);
      }
      g.sfx(skill==='pull'?'chain':'laserCut');break;
    }
    case 'bomb':case 'nova':
      shock(g,m,x,y,m.radius,skill==='bomb'?9:6);
      if(skill==='nova')spread(g,m,boss?12:7,-PI,2*PI/(boss?12:7),2.1*speed,4);
      g.sfx('detonate');break;
    case 'drop':
      for(const lane of m.lanes){
        for(const h of g.heroes)if(h.hp>0 && abs(h.x-lane)<=m.radius+7)
          connect(g,m,h,7,3);
        g.burst(lane,foot-2,m.color,12);
      }
      g.sfx('laserLand');break;
    case 'heal': {
      // Other deaths can reorder g.mobs during the cast. Triage by current
      // health each time instead of saving a mutable array index.
      const ally=patient(g,m);
      if(ally){
        ally.hp=min(ally.maxHp,ally.hp+round(ally.maxHp*.24));
        g.ring(ally.x,head(ally),'#53ffad',36);
        g.sfx('heal');
      }
      break;
    }
    case 'summon':{
      // No spawner may create another spawner. Summons have finite stocks.
      const type=m.type===25?24:m.type===39?28:13;
      const child=g.spawn(type,tx,ty);
      if(child){
        child.shield=0;
        if(!g.room.boss&&g.room.scene==='fight')child.openingAt=g.t+24;
      }
      m.brood++;
      g.ring(tx,ty-18,m.color,50);g.sfx('blink');break;
    }
  }
  if(!m.travel)recover(m);
}
function travel(g,m){
  const leap=m.skill==='leap',u=1-(--m.travel)/m.travelTime;
  m.x=mix(m.fromX,m.tx,u);
  if(leap){
    m.y=mix(m.fromY,m.ty,u)-74*4*u*(1-u);
    if(!m.travel){
      shock(g,m,m.x,m.y-18,m.radius,8);
      g.sfx(m.rival==='zhou'?'zhouHit':'smash');
      if(m.rival==='zhou'&&m.enraged){
        // A leaping ground punch throws a low shockwave out in both directions.
        for(const dir of [-1,1])g.enemyShot(m,m.x,m.y-8,dir*3.1,0,4,{r:7,color:m.color,life:82});
      }
    }
  }else{
    for(let i=0;i<g.heroes.length;i++){
      const h=g.heroes[i];
      if(h.hp>0 && !(m.hitMask&(1<<i)) && abs(h.x-m.x)<(m.boss?43:26) && abs(h.y-30-m.my)<37){
        m.hitMask|=1<<i;
        connect(g,m,h,m.type===20?6:8,5);
      }
    }
    if(m.rival==='x'&&m.travel%3===0)g.ring(m.x,m.y-37,m.color,24);
  }
  m.swing=m.travel?15:8;
  if(!m.travel)recover(m);
}
function tick(g,m){
  if(m.hp<=0)return;
  if(m.wait===undefined){
    m.wait=3+Math.floor(g.rand()*10);m.jumpWait=m.rest=m.travel=m.brood=m.cycle=0;
    m.shield=0;m.enraged=false;
    if(firearm(m)){
      m.gunMag=firearm(m).mag;
      m.gunBurst=m.gunReload=m.gunFlash=0;
    }
    if(m.rival){
      m.wait=33;
      g.ring(m.x,head(m),m.color,72);
      g.sfx(m.rival==='zhou'?'zhouRun':'blink');
    }
  }
  if(m.freeze||window.MugenSquad?.inSignal(g,m)&&m.age%5<2)return;
  if(m.exposed)m.exposed--;
  if(m.shield>0)m.shield--;
  if(m.boss && !m.enraged && m.hp<=m.maxHp*.5){
    m.enraged=true;m.cycle=0;m.wait=6;
    m.tell=m.swing=m.travel=0;m.shield=28;
    g.ring(m.x,head(m),hot,90);g.burst(m.x,head(m),danger,25);g.sfx('pulse');
    if(m.rival==='zhou'){
      g.label(m.x,m.y-102,'HAHA!',hot);g.sfx('zhouLaugh');
    }
  }
  if(m.swing>0)m.swing--;
  if(m.gunFlash)m.gunFlash--;
  if(m.stun && !m.boss){
    if(m.tell || m.travel || m.gunBurst)m.wait=10;
    if(firearm(m)){
      m.gunBurst=m.gunFlash=0;
      if(m.gunReload)m.gunReload=firearm(m).reload;
    }
    m.tell=m.swing=m.travel=m.shield=m.evade=0;
    m.x=edge(g,m,m.x+m.vx);m.vx*=.78;
    if(!m.fly)fall(g,m);
    return;
  }
  if(m.gunBurst){
    if(!--m.burstDelay){m.gunBurst--;discharge(g,m)}
    return;
  }
  if(m.gunReload){
    // The shooter is committed to the reload. Knockback makes it start over.
    if(m.gunReload===firearm(m).reload)g.sfx('reload');
    if(!m.fly)fall(g,m);
    if(!--m.gunReload){m.gunMag=firearm(m).mag;m.wait=8;m.rest=0}
    return;
  }
  if(m.travel){travel(g,m);return}
  if(m.tell){
    const lock=lockTime(m);
    if(m.skill==='sniper' && m.tell>lock){
      const h=victim(g,m);
      if(h){m.tx=h.x;m.ty=h.y-30}
    }
    if(m.skill==='sniper' && m.tell===lock){
      const dx=m.tx-m.mx,dy=m.ty-m.my,factor=520/(hypot(dx,dy)||1);
      m.tx=m.mx+dx*factor;m.ty=m.my+dy*factor;
    }
    if(--m.tell===0)fire(g,m);
    return;
  }
  if(m.rest)m.rest--;
  if(m.wait)m.wait--;
  if(m.jumpWait)m.jumpWait--;
  const h=victim(g,m);
  if(h)walk(g,m,h,choose(g,m,h));
}

// Shoulder-mounted weapons use world coordinates, including the clip
// display. The same angle drives the warning ray, barrel and projectile.
function weapon(c,m,t){
  const gun=firearm(m);
  if(!gun||m.hp<=0)return;
  const wind=m.tell?1-m.tell/m.wind:0;
  const recoil=m.gunFlash||0,load=m.gunReload?1-m.gunReload/gun.reload:0;
  const aimed=m.tell||m.swing||m.gunBurst;
  const angle=aimed?Math.atan2(m.ty-m.my,(m.tx-m.mx)*m.face):
    m.stun?.54:m.gunReload?-.67*sin(load*PI):.17+.055*sin(t*.15+m.type);
  const ink='#100f24',metal='#66779b',shine='#c4d8ec',shade='#333551',glow=gun.color;
  const b=(color,x,y,w=1,h=1)=>{
    c.fillStyle=color;c.fillRect(round(x),round(y),w,h);
  };
  c.save();
  c.translate(round(m.x),round(mountY(m)));c.scale(m.face,1);c.rotate(angle);
  // Stock, magazine, gauntlet and the moving foregrip.
  c.translate(-round(recoil*(m.weapon==='cannon'?.76:.43)),0);
  b(ink,-4,-3,12,7);b(metal,-3,-2,10,3);b(shine,-3,-2,4);
  b(ink,3,0,5,9);b(shade,4,3,3,4);
  b(ink,0,1,7,6);b(metal,1,2,5,3);b(shine,2,2,4);
  if(m.weapon==='rifle'){
    b(ink,11,1+7*sin(PI*load),6,8);b(glow,12,2+7*sin(PI*load),4,6);
    b(ink,7,-6,9,5);b('#7eddfa',8,-5,6,2);b(white,13,-5);
    b(ink,13,-2,18,5);b(metal,17,-1,13,2);b(shine,17,-1,13);
    b(ink,6,-4,15,9);b(shade,7,-3,12,6);b(glow,8,-2,10,2);
    for(let i=0;i<3;i++)b(shine,10+i*3,1,2);
    b(ink,27,-3,5,7);b(glow,28,-2,2,5);
  }else if(m.weapon==='shotgun'){
    b(ink,9,-4,18,8);b(shine,10,-3,16,2);b(metal,10,0,16,2);
    b(ink,5,-5,9,10);b(glow,6,-4,7,8);b(white,7,-4,4);
    const slide=round(2*sin(load*PI))+(recoil?2:0);
    b(ink,14-slide,1,9,6);b(shade,15-slide,2,7,4);
    for(let i=0;i<3;i++)b(shine,16-slide+i*2,2,1,3);
    b(ink,23,-4,2,8);
  }else{
    b(ink,4,-7,20,14);b(metal,5,-6,18,11);
    b(shade,6,-4,16,8);b(shine,5,-6,13,2);
    b(ink,20,-5,11,10);b(metal,21,-4,10,8);
    b(shine,21,-3,9,2);b(shade,21,1,9,3);
    for(let i=0;i<3;i++)b(wind>.22*i?hot:glow,8+i*4,-2,2,4);
    b(ink,26,-7,7,14);b(glow,27,-6,3,12);b(white,27,-5,1,9);
  }
  const end=gun.barrel;
  if(m.tell){
    const r=1+round(wind*2);
    b(glow,end,-r,2*r,2*r);
    b(white,end+1,-1,2,2);
  }
  if(recoil){
    const r=m.weapon==='cannon'?9:m.weapon==='shotgun'?7:4;
    const size=round(r*recoil/7);
    b(glow,end,-size,2*size+1,2*size+1);
    b(hot,end+2,-2,3*size+1,5);
    b(white,end+2,-1,2*size+1,3);
    b(white,end+3,-size,2,2*size);
    b(glow,8+recoil,-13+recoil,3,2);
  }
  c.restore();
  // Pips go dark as the clip empties. The green bar exposes a punish window.
  const y=round(m.y)-(m.elite?74:59),x=round(m.x);
  if(m.gunReload){
    b(ink,x-17,y,34,5);b('#79ffc1',x-16,y+1,round(32*load),3);
  }else{
    const w=gun.mag===6?5:10,n=gun.mag;
    b(ink,x-w*n/2-1,y,w*n+1,4);
    for(let j=0;j<n;j++)b(j<(m.gunMag??n)?glow:shade,x-w*n/2+j*w,y+1,w-1,2);
  }
}

// Telegraphs are anchored to locked world coordinates, not to the camera.
// Low-contrast area fills are behind the cast. The leading edge, reticle
// and final strike are painted above it so melee crowds can't hide them.
function draw(c,g,m,front){
  if(m.hp<=0)return;
  if(front&&!m.boss){
    const x=round(m.x),y=round(m.y),ink='#130b29',mint='#64ffce';
    const px=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    // Keep the posture pips clear of the weapon's magazine and the HP bar.
    if(m.maxPoise&&m.poise<m.maxPoise){
      const top=y-(m.elite?75:60)+(m.weapon?6:0);
      px(x-19,top,38,3,ink);
      px(x-18,top+1,round(36*m.poise/m.maxPoise),1,hot);
      for(const n of [-9,0,9])px(x+n,top,1,3,ink);
    }
    if(m.stun&&m.poise===0){
      // Two broken halves of an amber diamond signal a stance break.
      for(const d of [-1,1])for(let i=0;i<5;i++){
        const xx=x+d*(i+2),yy=y-47+abs(i-2)*2;
        px(xx-1,yy-1,4,4,ink);px(xx,yy,2,2,hot);
      }
    }else if(m.exposed&&!m.stun&&!m.freeze){
      // An open flank. Keep this narrow so it never covers the creature.
      const sx=x-23*m.face,sy=y-18+round(2*cos(m.exposed*.27));
      for(let i=-4;i<=4;i++){
        px(sx+i-1,sy-abs(i)-1,4,5,ink);
        px(sx+i,sy-abs(i),2,3,mint);
      }
    }
    if(m.evade){
      for(let i=0;i<3;i++)px(x+m.face*(13+i*3),y-5-i*8,7,1,'#aeedf9');
    }
  }
  if(!(m.tell || m.swing || m.shield || m.freeze || m.enraged))return;
  const {mx:x,my:y,tx,ty,skill,radius:r}=m;
  const tick=g.t, ready=m.tell>0,u=ready?1-m.tell/m.wind:1-m.swing/16;
  const tint=m.tell<9?hot:danger;
  const rect=(a,b,w,h,color)=>{
    c.fillStyle=color;c.fillRect(round(a),round(b),round(w),round(h));
  };
  function line(x,y,tx,ty,color,width=1,gap=0){
    const dx=tx-x,dy=ty-y,n=max(1,Math.ceil(max(abs(dx),abs(dy)))),offset=width>>1;
    c.fillStyle=color;
    for(let i=0;i<=n;i++){
      if(gap && (i+tick)%gap>3)continue;
      c.fillRect(round(x+dx*i/n)-offset,round(y+dy*i/n)-offset,width,width);
    }
  }
  function circle(x,y,r,color,offset=0,width=2){
    const count=round(r*.84)+14;
    for(let i=0;i<count;i++){
      const a=i/count*PI*2+offset;
      rect(x+r*cos(a)-1,y+r*sin(a)-1,width,width,color);
    }
  }
  function reticle(x,y,diam){
    const d=round(diam);
    for(const a of [-1,1])for(const b of [-1,1]){
      const q=x+a*d,k=y+b*d;
      line(q,k,q-a*6,k,tint,2);line(q,k,q,k-b*6,tint,2);
    }
    rect(x-1,y-1,3,3,white);
  }
  c.save();
  if(front && m.shield){
    const px=m.x+m.face*(m.boss?42:24),py=head(m);
    for(let i=-21;i<=21;i++){
      const trim=round(7*(i/21)**2);
      rect(px-m.face*trim-3,py+i,7,1,'#67f7ff54');
      rect(px-m.face*trim,py+i,2,1,i%6?'#9cffff':'#ffffff');
    }
  }
  if(front && m.freeze){
    for(let i=-2;i<=2;i++){
      const h=22+(2-abs(i))*9;
      rect(m.x+i*8-4,m.y-h,8,h,'#53c2ff97');
      rect(m.x+i*8-4,m.y-h,8,2,'#efffff');
    }
  }
  if(front && m.enraged){
    for(let i=0;i<6;i++){
      const v=(tick*2+17*i)%80;
      rect(m.x+(i%2?1:-1)*(25+7*cos(v*.055+i)),m.y-v,2,v<30?6:3,v>52?danger:hot);
    }
  }
  if(!ready && !m.swing){c.restore();return}
  const beneficial=skill==='summon'||skill==='heal';
  if(front && ready){
    const mark=beneficial?'#72ffda':m.heavy?'#ff983e':tint;
    if(m.openingTell){
      // Brackets close on the cast meter, then turn gold on release.
      const top=round(m.y)-(m.elite?102:75),pad=round((1-u)*7);
      rect(x-22,top-2,45,8,'#130c25ee');
      for(let i=0;i<10;i++)rect(x-19+i*4,top,3,4,i<10*u?mark:'#59405c');
      for(const sign of [-1,1]){
        const edge=x+sign*(22+pad);
        rect(edge,top-2,2,8,mark);
        rect(edge-3*sign,top+1,2,2,white);
      }
    }
    const cx=x+(m.boss?32:20)*m.face,cy=y-(m.boss?40:25);
    rect(cx-4,cy-8,9,17,'#23132bcf');
    if(m.heavy){
      for(const v of [-5,1])for(let i=-4;i<=4;i++)
        rect(cx+i,cy+v+abs(i),1,3,m.tell<=9?white:mark);
      // Delayed strikes get a separate, stationary double edge in the last beat.
      if(m.tell<=9)for(const d of [-1,1])rect(cx+d*6,cy-5,2,11,hot);
    }else{
      rect(cx-1,cy-6,3,8,mark);rect(cx-1,cy+4,3,3,white);
    }
    rect(cx-4,cy+9,round(9*u),1,mark);
  }
  if(!ready)c.globalAlpha*=min(1,m.swing/9);
  switch(skill){
    case 'rifle':case 'shotgun':case 'cannon': {
      if(!ready)break;
      const a=bearing(m),gun=firearm(m),shell=skill==='cannon',scatter=skill==='shotgun';
      const reach=scatter?gun.speed*(gun.life-1):max(60,hypot(tx-x,ty-y));
      for(const d of scatter?[-2,0,2]:[0]){
        const angle=a+d*cone,dx=cos(angle),dy=sin(angle);
        const px=x+dx*gun.barrel,py=y+dy*gun.barrel;
        const ex=x+dx*reach,ey=y+dy*reach;
        if(!front)line(px,py,ex,ey,shell?'#ff583310':'#170c2250',shell?12:3);
        else line(px,py,ex,ey,m.tell<9?white:tint,1,m.tell<9?0:10);
      }
      if(front&&!scatter)reticle(tx,ty,(shell?13:9)-4*u);
      break;
    }
    case 'bite':case 'shield':
      if(!front && ready)rect(tx-r,ty-26,r*2,50,'#fb554333');
      if(front)for(let i=0;i<=24;i++){
        const a=(i-12)*.092,dx=(2*r-4)*cos(a)*m.aimFace;
        const span=ready?u:1;
        rect(x+dx*span,y+sin(a)*25,ready?2:4,ready?2:3,ready?tint:i<10?hot:white);
      }
      break;
    case 'dash':case 'pull':case 'beam':case 'sniper': {
      const vertical=skill==='sniper';
      if(ready && !front){
        if(!vertical)rect(min(tx,x),y-9,abs(tx-x),18,'#ff24312b');
        line(x,y,tx,ty,'#200d24ad',3);
      }
      if(front && ready){
        line(x,y,tx,ty,tint,1,m.tell<9?0:8);
        if(vertical && m.tell>lockTime(m))reticle(tx,ty,14-8*u);
        if(skill==='dash'||skill==='pull'){
          const dir=skill==='dash'?m.face:-m.face;
          for(let i=17+(skill==='dash'?tick%32:31-tick%32);i<abs(tx-x);i+=32){
            const px=x+i*m.face;
            for(const s of [-1,1])line(px-dir*4,y+s*4,px,y,tint,2);
          }
        }
      }
      if(front && !ready){
        if(skill==='dash'){
          line(x,y,m.x,m.my,m.color+'8a',4);
          for(let i=0;i<3;i++)line(m.x-m.face*(20+i*10),y-10+i*10,m.x,y-10+i*10,white,2);
        }else if(skill==='pull'){
          const end=tx+(x-tx)*u;
          line(x,y,end,ty,m.color,4,9);line(x,y,end,ty,white);
          circle(end,ty,7,hot);
        }else{
          line(x,y,tx,ty,m.color+'57',10);
          line(x,y,tx,ty,m.color,5);line(x,y,tx,ty,white,2);
        }
      }
      break;
    }
    case 'drop':
      for(const px of m.lanes){
        if(!front)rect(px-r,24,r*2,foot-24,ready?'#ff3b3033':m.color+'65');
        else if(ready){
          for(const s of [-1,1])line(px+s*r,38,px+s*r,foot,tint,1,10);
          const yy=72+round((tick*3)%143);
          line(px-8,yy,px,yy+8,tint,2);line(px+8,yy,px,yy+8,tint,2);
          rect(px-r,foot-3,r*2,3,tint);
        }else{
          rect(px-r*.65,24,r*1.3,foot-24,m.color+'90');
          rect(px-4,24,8,foot-24,white);
        }
      }
      break;
    case 'nova':case 'bomb':
      if(!front && ready){
        c.fillStyle='#ff493026';c.beginPath();c.arc(x,y,r,0,PI*2);c.fill();
      }
      if(front){
        circle(x,y,r,ready?tint:m.color,tick*.01);
        circle(x,y,r*(ready?u:1-u),ready?danger:white,-tick*.01,ready?2:3);
      }
      break;
    case 'leap':case 'lob':
      if(front && (ready||m.travel)){
        const stride=skill==='leap'?74:62;
        for(let i=0;i<=20;i++){
          const k=i/20;
          rect(mix(x,tx,k),mix(y,ty,k)-4*k*(1-k)*stride,2,2,tint);
        }
        const w=skill==='leap'?r:13;
        for(const offset of skill==='lob'&&m.boss?bossLanes:lobLanes){
          reticle(tx+offset,skill==='leap'?ty-14:ty,w*.45);
          rect(tx+offset-w,ty-2,w*2,2,tint);
        }
      }
      break;
    case 'heal': {
      const ally=front && ready && patient(g,m);
      if(ally){
        line(x,y,ally.x,head(ally),'#70ffc5',2,8);
        rect(ally.x-2,ally.y-68,4,12,'#bbffca');rect(ally.x-6,ally.y-64,12,4,'#bbffca');
      }
      break;
    }
    case 'summon':
      if(!front){
        circle(tx,ty-20,ready?12+11*u:24,m.color,tick*.03);
        circle(tx,ty-20,ready?7+9*u:16,white,-tick*.03,1);
      }
      break;
    default:
      if(front && ready){
        const a=Math.atan2(ty-y,tx-x),span=skill==='fan'?.245*(m.enraged?3:m.boss?2:1):
          m.boss?(skill==='shell'?.32:.09):0;
        for(const angle of span?[a-span,a,a+span]:[a])
          line(x,y,x+cos(angle)*(35+45*u),y+sin(angle)*(35+45*u),tint,1,8);
        circle(x,y,4+8*u,hot,tick*.08);
      }
  }
  c.restore();
}
window.MugenAI={tick,draw,weapon};
})();
