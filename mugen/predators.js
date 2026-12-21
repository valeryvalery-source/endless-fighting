// Mugen. Enemy intent, locomotion and contact volumes share one fixed-step clock.
(() => {
'use strict';
const {abs,min,max,round,cos,sin,hypot,PI}=Math;
const bound=(v,a,b)=>min(b,max(a,v));
const mix=(x,y,u)=>x+(y-x)*u;
const foot=308, danger='#ff533f', hot='#ffd357', white='#fff8cf';
const screen=(g,x)=>x>=g.cam+8 && x<=g.cam+632;
const head=m=>m.y-(m.boss?42:23);
const edge=(g,m,x)=>bound(x,m.boss?40:16,g.room.width-(m.boss?40:16));
// Risk routes raise pressure immediately, including at the late-game heat cap.
// Most of the extra tempo comes from pursuit and recovery, not shorter tells.
const pressure=g=>bound(g.heat,0,1)+(g.risk ? .18 : 0);
const lockTime=m=>max(18,round(m.wind*.42));
const lobLanes=[0],bossLanes=[-58,0,58];

// Trigger distance, telegraph, recovery. Distances don't increase with rank:
// a successful sidestep on floor one still works a hundred floors later.
const moves={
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
function choose(g,m) {
  if(m.boss){
    const sequence=(rivals[m.rival]||patterns[m.type-32])[+m.enraged];
    return sequence[m.cycle%sequence.length];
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
  let target,score=Infinity;
  for(const h of g.heroes)if(h.hp>0){
    // Stay on a moving target through small crossovers. Given two equally
    // close fighters, prefer the one not blocking or blinking through a hit.
    const guarded=h.guard&&(m.x-h.x)*h.face>=0;
    const cover=h.inv>8||h.dash?38:guarded?30:0;
    const cost=abs(h.x-m.x)+abs(h.y-m.y)*.78+(h===g.player?0:20)+(screen(g,h.x)?0:400)
      +(m.prey===h?-14:0)+cover;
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
  const want=melee?min(40,reach*.64):leap?69:reach*.59;
  // Never kite offscreen. Ranged enemies backpedal briefly after shooting.
  const climbing=lane && abs(gap)>40;
  let dir=range>(climbing?4:want)?1:0;
  if(!climbing && !melee && !leap && range<106 && m.wait>10 && m.x>g.cam+72 && m.x<g.cam+568)dir=-.76;
  if(range>1)m.face=d>0?1:-1;
  m.vx=off?Math.sign(g.player.x-m.x)*max(3.65,pace):dir*m.face*pace;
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
  if(m.shield===0 && !m.wait && m.style==='shield' && range<145)m.shield=42;
  if(!off && !m.wait && inRange && (m.fly || !m.vy) && (!lane || aligned))
    prepare(g,m,h,skill);
}

function prepare(g,m,h,skill){
  if(skill==='heal' && !patient(g,m))skill='gun';
  if(skill==='summon' && (m.brood>=3 || g.mobs.filter(b=>b.hp>0).length>=8))skill='fan';
  m.skill=skill;m.aimFace=m.face;m.cycle++;
  m.wind=m.tell=max(17,round(moves[skill][1]*(.96-.12*pressure(g))*(m.enraged?.93:1)));
  m.vx=m.vy=0;m.hitMask=0;
  m.fromX=m.x;m.fromY=m.y;
  m.mx=m.x;m.my=head(m);
  m.tx=h.x;m.ty=h.y-30;
  m.radius=(m.boss?22:0)+({bomb:84,nova:99,leap:46,drop:23,bite:31,shield:43}[skill]||0);
  switch(skill){
    // Lead movement only at the start of a windup. The warning and strike
    // use the same point; stopping or turning can still bait a miss.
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
  return g.hurt(h,damage+(m.boss?2:0),m.mx,{push,stun,attacker:m});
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
function fire(g,m){
  const {mx:x,my:y,tx,ty,boss,skill}=m;
  const heat=pressure(g);
  const direction=Math.atan2(ty-y,tx-x),speed=1.12+.26*heat;
  const wait=moves[skill][2];
  // The last few recovery frames are an actual punish window, even against
  // enraged guardians. A new attack never covers the previous hit animation.
  m.wait=max(17,round((boss?min(wait,40):wait)*(.73-.24*heat)*(m.enraged?.78:1)))+Math.floor(g.rand()*5);
  m.rest=boss?5:8;m.swing=16;m.shield=0;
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
        connect(g,m,h,skill==='pull'?4:skill==='sniper'?9:7,hook?0:4,hook?13:9);
        if(hook && h.hp>0)h.drift=-m.face*min(17,abs(a)*.15);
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
      if(child)child.shield=0;
      m.brood++;
      g.ring(tx,ty-18,m.color,50);g.sfx('blink');break;
    }
  }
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
}
function tick(g,m){
  if(m.hp<=0)return;
  if(m.wait===undefined){
    m.wait=3+Math.floor(g.rand()*10);m.jumpWait=m.rest=m.travel=m.brood=m.cycle=0;
    m.shield=0;m.enraged=false;
    if(m.rival){
      m.wait=33;
      g.ring(m.x,head(m),m.color,72);
      g.sfx(m.rival==='zhou'?'zhouRun':'blink');
    }
  }
  if(m.freeze)return;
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
  if(m.stun && !m.boss){
    if(m.tell || m.travel)m.wait=10;
    m.tell=m.swing=m.travel=m.shield=0;
    m.x=edge(g,m,m.x+m.vx);m.vx*=.78;
    if(!m.fly)fall(g,m);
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
  if(h)walk(g,m,h,choose(g,m));
}

// Telegraphs are anchored to locked world coordinates, not to the camera.
// Low-contrast area fills are behind the cast. The leading edge, reticle
// and final strike are painted above it so melee crowds can't hide them.
function draw(c,g,m,front){
  if(m.hp<=0 || !(m.tell || m.swing || m.shield || m.freeze || m.enraged))return;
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
    const mark=beneficial?'#72ffda':tint;
    const cx=x+(m.boss?32:20)*m.face,cy=y-(m.boss?40:25);
    rect(cx-4,cy-8,9,17,'#23132bcf');
    rect(cx-1,cy-6,3,8,mark);rect(cx-1,cy+4,3,3,white);
    rect(cx-4,cy+9,round(9*u),1,mark);
  }
  if(!ready)c.globalAlpha*=min(1,m.swing/9);
  switch(skill){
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
window.MugenAI={tick,draw};
})();
