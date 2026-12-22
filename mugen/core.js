// Each cast uses a shared token. An entire volley, even from a piercing
// shaker, can charge or discharge the Core only once.
(() => {
'use strict';
const violet='#d59aff',aqua='#72ffdb',rose='#ff87cf';
const T=(zh,en)=>window.I18n?.en?en:zh;
const middle=m=>m.y-(m.boss?43:25);
const distance=(a,b)=>Math.hypot(a.x-b.x,middle(a)-middle(b));
const targets=(g,m,r)=>g.mobs.filter(b=>b!==m&&b.hp&&b.awake&&distance(m,b)<=r)
  .sort((a,b)=>distance(m,a)-distance(m,b));
const beam=(g,x,y,to,color)=>g.fx('arc',x,y,color,10,{tx:to.x,ty:middle(to)});
function drain(g,h,m,damage,color){
  // No free meter, hitstop or recursive element triggers on the pulses.
  g.damage(h,m,damage,{color,proc:true,dot:true,super:true});
}
function fill(g,h,n){
  const s=h.style;
  if(s.cells===3)return;
  s.cells=Math.min(3,s.cells+n);
  if(s.cells===3){
    g.ring(h.x,h.y-31,violet,39);
    if(g.controlled(h)){g.label(h.x,h.y-74,T('核心充满','CORE FULL'),violet);g.sfx('charge')}
  }
}
function end(g,h,m){
  const s=h.style;
  s.left=0;s.target=null;
  if(h.talents.coreShare)for(const a of g.heroes)if(a.hp)g.heal(a,2*h.talents.coreShare);
  if(!h.traits.has('coreCollapse'))return;
  const y=middle(m);
  g.ring(m.x,y,rose,116);g.ring(m.x,y,violet,64);
  g.burst(m.x,y,rose,13);g.sfx('detonate');
  const around=targets(g,m,116);
  if(m.hp)around.push(m);
  for(const b of around){
    beam(g,m.x,y,b,rose);
    g.damage(h,b,30+5*h.extra('coreCollapse'),{color:rose,proc:true,super:true,stun:20});
    if(!b.boss)b.vx=Math.max(-8,Math.min(8,(m.x-b.x)*.1));
  }
}
function pulse(g,h,m){
  const s=h.style;
  const y=middle(m);
  beam(g,h.x,h.y-35,m,violet);
  g.ring(m.x,y,violet,28);
  drain(g,h,m,14+2*(h.talents.corePulse||0),violet);
  g.heal(h,2);
  if(h.traits.has('coreLink')){
    for(const b of targets(g,m,155).slice(0,2)){
      beam(g,m.x,y,b,violet);
      drain(g,h,b,10+2*h.extra('coreLink'),violet);
    }
  }
  if(h.traits.has('coreReflux')){
    const ally=g.heroes.filter(a=>a!==h&&a.hp>0)
      .sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
    h.poison=0;
    if(ally){
      beam(g,h.x,h.y-33,ally,aqua);
      ally.poison=0;g.heal(ally,2+h.extra('coreReflux'));
    }
  }
  if(!--s.left)end(g,h,m);
  else s.delay=30;
}
function sentry(g,h,s){
  const t=s.echo;
  const x=h.x+Math.cos(t*.105)*31,y=h.y-66+Math.sin(t*.105)*10;
  // A small four-point satellite with a short luminous wake.
  for(const d of [-3,3]){
    g.fx('spark',x+d,y,aqua,2);
    g.fx('spark',x,y+d,aqua,2);
  }
  g.fx('spark',x,y,violet,7);
  g.fx('spark',x,y,'#feffdb',2);
  if(t%30===0){
    const m=g.nearest(h);
    if(m&&distance(m,h)<=300){
      beam(g,x,y,m,aqua);drain(g,h,m,10+2*h.extra('coreEcho'),aqua);
    }
  }
  s.echo--;
}
window.MugenStyles.register('orbit',{
  name:['核心虹吸','Core Siphon'],color:violet,
  base:['核心轻击充一格，必杀充满。重击或技能耗尽能量，每格吸血两次。虹吸期间可充能。',
    'Light hits fill a cell, supers fill all three. A heavy or skill spends all cells to drain twice per cell.'],
  cards:[
    {id:'coreLink',name:['扩散','Chain Drain'],
      desc:['每次虹吸额外电击附近两名敌人。','Each pulse arcs to two more enemies near the drain target.']},
    {id:'coreReflux',name:['逆流','Backflow'],
      desc:['每次虹吸也治疗生命比例最低的队友，同时为你和这位队友解毒。','Each pulse also heals your weakest ally and clears poison from both of you.']},
    {id:'coreCollapse',name:['坍缩','Collapse'],
      desc:['虹吸结束时引发内爆，把附近敌人拖向中心，造成伤害和硬直。','The final pulse implodes, pulling in, damaging and staggering nearby enemies.']},
    {id:'corePhase',name:['相移','Phase Break'],
      desc:['虹吸中闪避，立即结算剩余伤害并回充一格。舍弃剩余治疗。','Dash while draining to deal all remaining damage now and refill one cell. Forfeit the remaining healing.']},
    {id:'coreEcho',name:['回响','Echo Satellite'],
      desc:['一次消耗三格，召唤环绕炮台，3 秒内每半秒电击最近的敌人。','Spend three cells at once to call an orbiting sentry. It zaps the nearest foe every half second for 3s.']}
  ],
  init(g,h){
    Object.assign(h.style,{cells:2,left:0,target:null,echo:0});
  },
  begin(g,h,a){
    if(a.key==='U'){fill(g,h,3);return}
    if(!a.knife&&!a.butt&&!a.arm&&['J','K','L'].includes(a.key))
      a.coreCast={key:a.key,used:false};
  },
  shot(g,h,opt){
    if(h.action?.coreCast)opt.coreCast=h.action.coreCast;
  },
  hit(g,h,m,opt){
    const cast=opt.coreCast,s=h.style;
    if(!cast||cast.used||!h.hp)return;
    if(cast.key==='J'){
      if(s.cells===3&&h.talents.coreSurge)g.gain(h,2*h.talents.coreSurge);
      cast.used=true;fill(g,h,1);return
    }
    if(!m.hp||s.left||!s.cells)return;
    cast.used=true;
    s.left=s.cells*2;s.target=m;s.delay=1;
    if(s.cells===3&&h.traits.has('coreEcho'))s.echo=180;
    s.cells=0;
    g.ring(m.x,middle(m),aqua,46);
    if(g.controlled(h))g.sfx('pulse');
  },
  tick(g,h){
    if(!h.hp)return;
    const s=h.style;
    if(s.echo)sentry(g,h,s);
    if(!s.left)return;
    const m=s.target;
    if(!m.hp){
      const next=targets(g,m,155)[0];
      if(!next){end(g,h,m);return}
      beam(g,m.x,middle(m),next,violet);s.target=next;
    }
    if(!--s.delay)pulse(g,h,s.target);
  },
  dash(g,h){
    const s=h.style;
    if(!s.left||!s.target.hp||!h.traits.has('corePhase'))return;
    const m=s.target;
    beam(g,h.x,h.y-32,m,rose);g.ring(m.x,middle(m),rose,62);
    drain(g,h,m,s.left*(14+2*h.extra('corePhase')+2*(h.talents.corePulse||0)),rose);fill(g,h,1);
    end(g,h,m);
  },
  hud(g,h){
    const s=h.style;
    return T('核心 ','CORE ')+s.cells+'/3'+(s.left?' · '+s.left:'');
  }
});
})();
