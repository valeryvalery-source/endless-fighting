// The phantom encounter keeps the expedition's packet clock and exit rules.
// Each pilot owns a Duel contact context (0 vs 1). The same side-1 fighter is
// shared by every context. It gets ONE decision, movement and attack per tick.
(()=>{
'use strict';
const pick=(zh,en)=>window.I18n?.en?en:zh;
const cast=id=>(window.I18n?.cast||window.endlessCast).find(h=>h.id===id);
const tones=['#7cf4ff','#ffce70','#9bff94'],red='#ff6996',white='#fff8de',ink='#0c0a20';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)*.45;
const controls=k=>({
  left:!!k.left||k.dir<0,right:!!k.right||k.dir>0,jump:!!k.jump,guard:!!k.drop||!!k.guard,
  down:!!k.drop,light:!!k.j,heavy:!!k.k,special:!!k.l,ultimate:!!k.u,parry:!!k.dash,
  switchWeapon:!!k.weapon,aim:!!k.reload,interact:!!k.use
});
const pilot=(g,i)=>g.coop?g.coop.names[i]:'1P';
function label(c,s,x,y,size,color=white,align='center',width=600){
  c.font='bold '+size+'px "Microsoft YaHei",system-ui,sans-serif';
  c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
  c.strokeStyle=ink;c.lineWidth=size>20?6:3;c.strokeText(s,x,y,width);
  c.fillStyle=color;c.fillText(s,x,y,width);
}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),h)}
function bar(c,x,y,w,h,k,color){
  rect(c,x,y,w,h,ink);rect(c,x+2,y+2,w-4,h-4,'#39284a');
  const fill=(w-4)*clamp(k,0,1);
  rect(c,x+2,y+2,fill,h-4,color);rect(c,x+2,y+2,fill,1,'#fffbeaaf');
}
class Phantom {
  constructor(g){
    this.g=g;
    this.random=MugenRoute.random((g.seed^g.room.seed^0x58445545)>>>0);
    this.age=this.freeze=this.end=0;
    this.winner=null;
    this.foe=g.mobs.find(m=>m.rival==='x');
    g.mobs=[this.foe];g.objects=[];g.shots=[];g.banner=null;
  }
  // Keep FX, UI and the expedition's own stream outside seeded Duel code.
  roll(fn){
    const old=Math.random;
    Math.random=this.random;
    try{return fn()}finally{Math.random=old}
  }
  setup(){
    if(this.team)return;
    const g=this.g;
    this.roll(()=>{
      this.team=g.heroes.flatMap((h,i)=>{
        if(g.coop&&!g.coop.names[i])return [];
        const d=new Duel(h.id,'x',Math.min(6,2+Math.floor((g.level-1)/2)));
        const f=d.fighters[0];
        if(!this.x){
          this.x=d.fighters[1];this.brain=d.cpu;
          this.x.x=493;this.x.phantom=true;
        }
        d.fighters[1]=this.x;
        f.hp=h.hp?Math.max(1,Math.round(h.hp/h.maxHp*f.maxHp)):0;f.energy=h.energy;f.cd=h.cd;
        f.x=g.coop?95+i*81:176;
        if(!f.hp)f.pose='ko';
        return [{d,f,h,i}];
      });
      const count=g.coop?this.team.length:1;
      this.x.hp=this.x.maxHp=Math.round(this.x.maxHp*[0,1.4,2.25,3.1][count]);
      this.foe.maxHp=this.foe.hp=this.x.maxHp;
    });
    for(const p of this.team)if(window.BattleFX)p.fx=new BattleFX([cast(p.f.id).color,red]);
  }
  field(){
    const g=this.g;
    return this.team.filter(p=>p.f.hp>0&&(g.coop||p.i===g.slot));
  }
  tag(i,forced=false){
    const g=this.g,from=this.team.find(p=>p.i===g.slot),to=this.team.find(p=>p.i===i);
    if(g.coop||!to?.f.hp||from===to)return false;
    const a=from.f,b=to.f;
    if(!forced&&(g.tagCD||this.freeze||a.stun||a.action||a.grabbed||a.carry||a.hauled||
      a.mindLift||a.backToss||a.charging||a.frozen||a.y!==303||this.x.carry||this.x.grabbed))return false;
    // X's bullets remain live against a replacement, not an offstage reserve.
    to.d.projectiles=from.d.projectiles.filter(p=>p.owner===1);
    from.d.projectiles=[];from.d.cancelCharge(a);
    a.queue=[];a.previous={};a.held={};a.pose=a.hp?'idle':'ko';
    b.x=clamp(a.x,46,594);b.y=303;b.face=this.x.x>b.x?1:-1;
    g.slot=i;g.tagCD=42;this.focus=to;g.sfx('switch');
    return true;
  }
  step(pads){
    this.setup();
    const g=this.g,x=this.x;
    g.t++;g.elapsed++;
    if(this.winner!==null){
      for(const f of [x,...this.team.map(p=>p.f)]){
        f.progress=Math.min(1,f.progress+1/36);f.y=Math.min(303,f.y+5);
      }
      if(++this.end>=84||this.end>=30&&pads.some(k=>k.skip||k.use)){
        if(this.winner===0)g.depart();
        else {g.state='over';g.events.end?.(g.record)}
      }
      return;
    }
    if(++this.age<=92){
      if(this.age===1)g.sfx('round');
      if(this.age===61)g.sfx('fight');
      if(pads.some(k=>k.skip))this.age=92;
      return;
    }
    if(g.tagCD)g.tagCD--;
    if(!g.coop){
      const k=pads[0];
      if(k.tag)this.tag((g.slot+(g.heroes[(g.slot+1)%3].hp?1:2))%3);
      else if(k.slot!=null)this.tag(k.slot);
    }
    const live=this.field();
    if(!live.length){this.resolve();return}
    this.roll(()=>this.play(live,pads));
    for(const p of live){
      p.fx?.update(p.d,p.d.events);
      for(const e of p.d.events){
        if(e.type==='hit'){g.sfx('hit');if(e.owner===1)g.roomHits++}
        if(e.type==='attack'&&e.route==='U')g.sfx('ultimate');
        if(['jump','parry','block','blink','reload'].includes(e.type))g.sfx(e.type);
      }
      p.h.hp=p.f.hp?Math.max(1,Math.round(p.f.hp/p.f.maxHp*p.h.maxHp)):0;
      p.h.energy=p.f.energy;p.h.cd=p.f.cd;
      g.bestCombo=Math.max(g.bestCombo,p.f.combo||0);
    }
    this.foe.hp=x.hp;
    if(!x.hp||live.some(p=>!p.f.hp)||this.team.some(p=>!p.f.hp&&p.h.hp))this.resolve();
  }
  play(live,pads){
    const x=this.x;
    // Hold a target through a move. Changing local viewpoint never retargets X.
    if(!live.includes(this.focus)||!(x.action||x.carry||x.grabbed||x.hauled||x.mindLift||x.backToss||x.charging)){
      this.focus=live.reduce((a,b)=>distance(a.f,x)<=distance(b.f,x)?a:b);
    }
    const focus=this.focus,d=focus.d,hero=focus.f;
    for(const p of live){
      p.d.events=[];p.d.freeze=this.freeze;
      if(!this.freeze&&p.f.bar)p.d.lounge(p.f,x,true);
      p.d.input(p.f,controls(pads[this.g.coop?p.i:0]||{}));
    }
    if(this.freeze){this.freeze--;return}
    d.input(x,this.brain.read(d));
    for(const p of live){
      if(p!==focus&&p.f.interactTap&&x.interactTap)p.f.interactTap=null;
      if(p.f.interactTap||p===focus&&x.interactTap)p.d.interactions();
      p.oldX=p.f.x;
      p.d.control(p.f,x);
      if(p.f.bar)p.d.lounge(p.f,x,false);
    }
    const x0=x.x;
    d.control(x,hero);
    for(const p of live){
      const {f,d}=p;
      d.resolveSupers(f,x);
      if(f.mindLift)d.lift(f,x);
      if(f.backToss)d.toss(f,x);
      if(f.carry||f.grabbed||f.hauled)this.focus=p;
    }
    if(x.mindLift)this.focus.d.lift(x,this.focus.f);
    if(x.backToss)this.focus.d.toss(x,this.focus.f);
    // Preserve trades and projectile ownership without advancing X per seat.
    const pending=[];
    for(const p of live){
      const {d,f}=p,contacts=[];
      if(f.carry)d.hold(f,x,contacts);
      if(p===focus&&x.carry)d.hold(x,f,contacts);
      d.separate(f,x);
      d.attack(f,x,contacts);
      if(p===focus)d.attack(x,f,contacts);
      d.projectiles=d.projectiles.filter(shot=>d.flight(shot,contacts));
      pending.push({p,contacts});
    }
    for(const {p,contacts} of pending)for(const hit of contacts){
      if(!hit.target.hp)continue;
      p.d.impact(hit);
      if(hit.target===x){
        if(!x.hp)this.finisher=p;
        if(x.mindLift||x.backToss||x.grabbed||x.hauled)this.focus=p;
      }
    }
    for(const p of live){
      p.d.projectiles=p.d.projectiles.filter(shot=>!shot.dead);
      p.d.separate(p.f,x);
      this.pose(p.d,p.f,p.oldX);
      this.freeze=Math.max(this.freeze,p.d.freeze);
    }
    this.pose(d,x,x0);
  }
  pose(d,f,old){
    if(f.beast&&f.hp===1)d.setBeast(f,false,'empty');
    const dx=f.x-old,dir=Number(!!f.held.right)-Number(!!f.held.left);
    f.chargeWalking=!!(f.charging&&f.y===303&&!f.bind&&dir*dx>.01);
    f.chargeStep=f.chargeWalking?f.chargeStep+dx*f.face*Math.PI/19:0;
    Duel.refreshMeter(f);
  }
  resolve(){
    const g=this.g,x=this.x;
    for(const p of this.team)if(!p.f.hp){
      p.h.hp=0;
      p.f.pose='ko';p.f.action=null;p.f.variant='';p.f.progress=1;p.d.projectiles=[];
    }
    const next=this.team.find(p=>p.f.hp>0);
    if(next&&!g.player.hp){
      if(g.coop)g.slot=next.i;else this.tag(next.i,true);
    }
    if(x.hp&&next)return;
    this.winner=!x.hp&&next?0:1;
    for(const p of this.team){
      p.d.finish(this.winner);
      if(!p.f.hp)p.f.pose='ko';
    }
    if(this.winner===0){
      const h=this.finisher?.h||g.player;
      g.kills++;g.bossDown=g.open=true;g.score+=1500;
      g.depot.credit('k'+this.foe.serial,75+2*(h.book.luck||0),1,h.kit);
      g.sfx('win');
    }else g.sfx('lose');
  }
  draw(c,reduce){
    this.setup();
    const g=this.g,x=this.x,t=reduce?0:g.t,art=window.FightingStageArt;
    const stage=g.room.seed%6;
    if(art?.naturalWidth)c.drawImage(art,stage%2*640,Math.floor(stage/2)*360,640,360,0,0,640,360);
    else MugenScene.draw(c,g.room,0,t);
    const team=this.team.filter(p=>g.coop||p.i===g.slot);
    const live=team.filter(p=>p.f.hp);
    const target=this.focus||live[0]||team[0];
    const actors=[...team.map(p=>p.f),x];
    for(const f of actors){
      c.fillStyle='#08071c9d';c.beginPath();c.ellipse(f.x,304,24,5,0,0,Math.PI*2);c.fill();
    }
    for(const p of team)p.fx?.draw(c,p.d,false);
    for(const f of actors)if(f.supports.length)window.SupportFX?.draw(c,f,f===x?target.f:x,reduce);
    for(const f of actors){
      c.save();c.translate(Math.round(f.x),Math.round(f.y));c.scale(f.face,1);
      drawFighter(c,f.id,f.pose,g.t,f.progress,f);
      c.restore();
    }
    for(const p of team)p.fx?.draw(c,p.d,true);
    // Offset crowded nameplates without changing the combat coordinates.
    const placed=[];
    for(const {i,f} of team)if(f.hp&&this.age>92&&this.winner===null){
      const px=clamp(f.x,21,619);
      let py=Math.max(90,f.y-106);
      while(placed.some(([x,y])=>Math.abs(x-px)<40&&Math.abs(y-py)<17))py-=17;
      placed.push([px,py]);
      label(c,g.coop?(i+1)+'P':'1P',px,py,12,tones[i]);
      rect(c,px-3,py+8,6,2,tones[i]);
    }
    rect(c,0,0,640,68,'#0c0922d9');
    const width=Math.floor(353/team.length);
    team.forEach(({i,f},order)=>{
      const u=8+order*width,col=tones[i],name=cast(f.id).name;
      label(c,pilot(g,i)+' '+name,u,13,12,f.hp?col:'#aaa','left',width-10);
      bar(c,u,23,width-7,13,f.hp/f.maxHp,col);
      bar(c,u,36,width-7,7,f.energy/100,'#ffc947');
      const ready=f.barbell?pick('投掷','Throw'):f.cd?Math.ceil(f.cd/60)+'s':pick('就绪','OK');
      label(c,'L '+ready+'  U '+Math.floor(f.energy)+'%',u,55,11,white,'left',width-8);
    });
    label(c,'VS',378,33,24,'#ffe365');
    label(c,pick('X 的幻影','PHANTOM X'),407,13,13,red,'left');
    bar(c,407,23,191,13,x.hp/x.maxHp,red);
    bar(c,407,36,191,7,x.energy/100,'#ffc947');
    label(c,x.hp+' / '+x.maxHp,407,55,11,white,'left');
    label(c,pick('幻影格斗','PHANTOM DUEL'),598,55,11,'#84ecff','right');
    rect(c,0,322,640,38,'#090921ea');
    const keys=pick('A / D 移动   W 跳   S 防   J 轻   K 重   L 技   U 必杀   Q 武器动作   E 换武   H 抓取',
                    'A/D MOVE   W JUMP   S GUARD   J LIGHT   K HEAVY   L SKILL   U SUPER   Q ACTION   E SWAP   H GRAB');
    label(c,keys,320,333,12,white);
    const note=g.coop?pick('同屏合击 · 各自控制自己的角色','CO-OP  ·  ONE FIGHTER PER PLAYER'):
      pick('Tab 换人','TAB TAG')+'   '+this.team.map(p=>cast(p.f.id).name+' '+p.h.hp).join('    ');
    label(c,note,320,350,11,'#80e5ff');
    if(this.age<=92||this.winner!==null){
      const over=this.winner!==null;
      const msg=over?(this.winner===0?'K.O.':'DEFEAT'):this.age<=60?'ROUND ONE':'FIGHT!';
      const col=over&&this.winner!==0?red:'#ffe86f';
      rect(c,0,122,640,89,'#080720ce');rect(c,0,122,640,2,col);rect(c,0,209,640,2,col);
      label(c,msg,320,155,41,col);
      const line=over?this.winner===0?pick('幻影击破 · 返回路线','PHANTOM DOWN  ·  RETURN TO ROUTE'):pick('小队倒下','SQUAD DOWN'):
        pick('临时切换为格斗操作 · 使用角色本职武器','DUEL CONTROLS  ·  SIGNATURE WEAPONS ONLY');
      label(c,line,320,192,14);
    }
  }
}
window.MugenPhantom=Phantom;
})();
