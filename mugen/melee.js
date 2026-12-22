// Each attack can have several contact boxes. A single swing builds at most
// one pip, even when it hits an entire group or traps a boss for many frames.
(() => {
'use strict';
const blood='#ff507a',amber='#ffc447',white='#fff4cf';
const T=(zh,en)=>window.I18n?.en?en:zh;
const center=m=>m.y-(m.boss?43:25);
function contact(h,m,opt){
 return h.hp>0&&!opt.proc&&!opt.environment&&!opt.kind&&!opt.dot&&
  ['blade','knife','skill','ult'].includes(opt.channel)&&
  Math.abs(h.x-m.x)<=120&&Math.abs(h.y-m.y)<87;
}
function first(h,opt){
 const token=opt.coreHit||h.action||opt;
 if(h.style.swing===token)return false;
 h.style.swing=token;
 return true;
}
function pulse(g,h,x,y,r,n,color,extra={}){
 g.ring(x,y,color,r);g.ring(x,y,white,r*.61);
 g.burst(x,y,color,12);
 if(g.controlled(h))g.shake=Math.max(g.shake,5);
 let count=0;
 for(const m of g.mobs){
  if(!m.hp||Math.hypot(m.x-x,(center(m)-y)*1.35)>r)continue;
  g.damage(h,m,n,{color,stun:16,push:4,super:true,proc:true,...extra});
  count++;
 }
 return count;
}
function absorb(g,h,n){
 const s=h.style;
 if(h.traits.has('bloodWard')&&h.hp+n>h.maxHp){
  const before=s.ward;
  s.ward=Math.min(30+4*h.extra('bloodWard'),before+h.hp+n-h.maxHp);
  if(s.ward>before){
   g.ring(h.x,h.y-29,blood,34);
   if(g.controlled(h))g.label(h.x,h.y-61,T('血甲 ','WARD ')+s.ward,blood);
  }
 }
 g.heal(h,n);
}
function desperate(h){
 return h.traits.has('bloodOath')&&2*h.hp<=h.maxHp;
}
function siphon(g,h,n){
 const s=h.style;
 absorb(g,h,n);
 if(++s.blood<3)return;
 s.blood=0;
 const x=h.x,y=h.y-27;
 const well=h.traits.has('bloodWell');
 pulse(g,h,x,y,well?152:122,28,blood,{pull:well});
 g.fx('crosscut',x,y,blood,15,{dir:h.face});
 g.sfx('laserCut');
 if(well)s.well={x,y,due:g.t+16};
}
MugenStyles.register('blade',{
 name:['血刃','Bloodblade'],color:blood,
 base:['近战吸取伤害的 30%，每招最多 6 点。每三招命中释放血环，伤害 28。','Melee drains 30% damage, up to 6 HP per move. Every third hit releases a 28-damage nova.'],
 cards:[
  {id:'bloodWard',name:['血甲','Blood ward'],desc:['溢出的吸血转为护盾，最多 30 点。完全挡住的一击不会打断你。','Excess drain becomes a shield, up to 30 HP. Fully absorbed hits cannot interrupt you.']},
  {id:'bloodOath',name:['绝境','Last stand'],desc:['半血及以下，近战伤害翻倍，吸血升至 60%，每招最多 12 点。','At half HP or less, melee deals double damage and drains 60%, up to 12 HP per move.']},
  {id:'bloodDash',name:['血影步','Scarlet dash'],desc:['闪避时沿途斩击，伤害 22。命中回复 5 点生命，计入血环连击。','Dash through enemies for 22. Hitting one heals 5 HP and counts towards the nova.']},
  {id:'bloodWell',name:['赤潮','Undertow'],desc:['血环扩大并拉回小怪。0.27 秒后在原地再爆发一次，伤害 45。','A wider nova pulls normal enemies inward, then detonates again for 45 after 0.27s.']},
  {id:'bloodEcho',name:['祭刃','Blood price'],desc:['半蓄以上重斩命中献祭 7 点生命，追加 65 伤害的十字斩。生命不足时停用。','Land a half-charged or stronger heavy to spend 7 HP for a 65-damage crosscut. Needs over 7 HP.']}
 ],
 init(g,h){Object.assign(h.style,{blood:0,ward:0})},
 power(g,h,m,opt){
  if(desperate(h)&&contact(h,m,opt))return 2;
 },
 hit(g,h,m,opt,dealt){
  if(!contact(h,m,opt)||!first(h,opt))return;
  const s=h.style,rage=desperate(h)?2:1;
  const drain=Math.max(1,Math.min(6*rage,Math.round(dealt*.3*rage)));
  if(h.traits.has('bloodEcho')&&h.action?.key==='K'&&h.charge>=.5&&h.hp>7){
   h.hp-=7;g.label(h.x,h.y-81,'−7',blood);
   s.echo={x:m.x,y:center(m),due:g.t+10};
  }
  g.fx('arc',m.x,center(m),blood,8,{tx:h.x,ty:h.y-33});
  siphon(g,h,drain);
 },
 hurt(g,h,n){
  const s=h.style;
  if(!s.ward)return n;
  const block=Math.min(s.ward,n);
  s.ward-=block;
  g.ring(h.x,h.y-27,blood,46);
  g.label(h.x,h.y-77,T('血甲 ','WARD ')+s.ward,blood);
  g.sfx('block');
  return n-block;
 },
 dash(g,h){
  if(!h.traits.has('bloodDash'))return;
  const x=Math.max(0,Math.min(g.room.width,h.x+h.face*51)),y=h.y-27;
  g.fx('crosscut',x,y,blood,13,{dir:h.face});
  g.sfx('blade');
  if(pulse(g,h,x,y,77,22+4*h.extra('bloodDash'),blood,{push:0}))siphon(g,h,5);
 },
 tick(g,h){
  const s=h.style;
  if(s.ward&&g.t%15===0)g.ring(h.x,h.y-29,blood,35);
  // Keep pulling during the warning ring. Later targets of the same wide
  // swing might otherwise overwrite the first inward impulse with knockback.
  if(s.well&&s.well.due>g.t){
   const {x,y}=s.well;
   for(const m of g.mobs){
    if(!m.hp||m.boss||Math.hypot(m.x-x,(center(m)-y)*1.35)>158)continue;
    m.stun=Math.max(m.stun,2);
    m.vx=Math.max(-5,Math.min(5,(x-m.x)*.14));
   }
   if(g.t%2===0){
    const a=(s.well.due-g.t)*.38;
    for(const sign of [-1,1]){
     const dx=sign*108*Math.cos(a),dy=sign*74*Math.sin(a);
     g.fx('spark',x+dx,y+dy,blood,12,{vx:-dx/12,vy:-dy/12});
    }
   }
  }
  for(const k of ['well','echo']){
   const p=s[k];
   if(!p||g.t<p.due)continue;
   s[k]=null;
   g.fx('crosscut',p.x,p.y,blood,20,{dir:-h.face});
   pulse(g,h,p.x,p.y,k==='well'?140:100,k==='well'?45+6*h.extra('bloodWell'):65+8*h.extra('bloodEcho'),blood);
   g.sfx('cleave');
  }
 },
 hud(g,h){
  const {blood:n,ward}=h.style;
  return (desperate(h)?T('绝境 ','RAGE '):T('血环 ','DRAIN '))+n+'/3'+(ward?' +'+ward:'');
 }
});

function wind(g,h){
 const s=h.style;
 if(s.force===3)return;
 if(++s.force===3){
  g.ring(h.x,h.y-29,amber,37);
  if(g.controlled(h)){g.label(h.x,h.y-69,T('满劲','READY'),amber);g.sfx('charge')}
 }
}
function erase(g,h,r,reflect){
 // Disarm on the movement tick, before projectiles step. Limiting ripostes
 // to one per dash keeps a shotgun volley from multiplying the retaliation.
 let struck=false;
 const y=h.y-28;
 g.shots=g.shots.filter(p=>{
  if(!p.m||p.life<=0||Math.hypot(p.x-h.x,p.y-y)>r+p.r)return true;
  g.burst(p.x,p.y,amber,5);
  if(reflect&&!struck&&p.m.hp){
   g.fx('arc',p.x,p.y,amber,14,{tx:p.m.x,ty:center(p.m)});
   g.damage(h,p.m,54+6*h.extra('ironCounter'),{proc:true,color:amber,stun:28,super:true});
   wind(g,h);
   g.sfx('parry');struck=true;
  }
  return false;
 });
 return struck;
}
MugenStyles.register('fist',{
 name:['蓄劲','Impact'],color:amber,
 base:['轻拳和闪避攒劲，最多三层。重拳或技能释放冲击波，每层伤害 18。','Light punches and dashes build up to 3 force. Heavies and skills release 18 damage per stack.'],
 cards:[
  {id:'ironGuard',name:['铁布衫','Iron shirt'],desc:['蓄力中挡住第一击并立刻满劲，冷却 3 秒。','Guard one hit while charging a heavy and instantly gain full force. 3s cooldown.']},
  {id:'ironCounter',name:['斗转','Deflection'],desc:['闪避消除沿途弹幕，反击首个发射者，伤害 54，额外攒一层劲。','Dash to clear bullets along your path. Counter the first shooter for 54 and gain an extra stack.']},
  {id:'ironEcho',name:['余震','Aftershock'],desc:['冲击波会在 0.3 秒后原地重击一次，伤害相同。','Each wave hits the same spot a second time after 0.3s for full damage.']},
  {id:'ironQuake',name:['山崩','Quake'],desc:['从空中重落地时震地，伤害 38，震散周围敌弹并攒一层劲。','Land hard after a jump to deal 38, clear nearby bullets and gain one stack.']},
  {id:'ironBreak',name:['破军','Breaker'],desc:['满劲释放冲击波，追加 65 伤害的升龙拳并立刻刷新闪避。','A full-force wave adds a 65-damage uppercut and resets your dash.']}
 ],
 init(g,h){Object.assign(h.style,{force:0,guardAt:0})},
 hit(g,h,m,opt){
  if(!contact(h,m,opt)||opt.channel==='knife'||!first(h,opt))return;
  const s=h.style,key=h.action?.key;
  if(key==='J'){wind(g,h);return}
  if(!s.force||key!=='K'&&key!=='L')return;
  const n=s.force,x=m.x,y=center(m);
  s.force=0;
  pulse(g,h,x,y,114,18*n,amber);
  g.sfx('smash');
  if(h.traits.has('ironEcho'))s.echo={x,y,n,due:g.t+18};
  if(n===3&&h.traits.has('ironBreak')){
   h.dashCD=0;
   g.fx('arc',x-12*h.face,y+17,white,15,{tx:x+21*h.face,ty:y-82});
   g.burst(x,y-27,amber,16);
   if(m.hp)g.damage(h,m,65+8*h.extra('ironBreak'),{proc:true,color:amber,super:true,stun:36,push:8});
   if(g.controlled(h))g.label(x,y-57,T('破军','BREAK'),amber);
  }
 },
 hurt(g,h,n){
  const s=h.style;
  if(!h.traits.has('ironGuard')||!h.charging||h.primary||h.knife||g.t<s.guardAt)return n;
  s.guardAt=g.t+180;s.force=2;wind(g,h);
  if(h.extra('ironGuard'))g.heal(h,3*h.extra('ironGuard'));
  g.ring(h.x,h.y-23,amber,63);
  g.sfx('parry');
  return 0;
 },
 dash(g,h){
  wind(g,h);
  if(h.traits.has('ironCounter')){
   h.style.reflected=erase(g,h,60,true);
   g.ring(h.x,h.y-28,amber,60);
  }
 },
 tick(g,h){
  const s=h.style;
  if(h.dash&&h.traits.has('ironCounter')&&erase(g,h,58,!s.reflected))s.reflected=true;
  if(h.traits.has('ironQuake')){
   if(!h.ground&&h.vy>=6)s.falling=true;
   if(h.ground&&s.falling){
    s.falling=false;
    erase(g,h,138,false);
    pulse(g,h,h.x,h.y-14,138,38+5*h.extra('ironQuake'),amber);
    wind(g,h);g.sfx('sunquake');
   }
  }
  if(s.echo&&g.t>=s.echo.due){
   const {x,y,n}=s.echo;
   s.echo=null;
   pulse(g,h,x,y,114,18*n+5*h.extra('ironEcho'),amber);
   g.sfx('heavy');
  }
 },
 hud(g,h){
  const s=h.style;
  return T('劲 ','FORCE ')+s.force+'/3'+(h.traits.has('ironGuard')&&g.t>=s.guardAt?T(' · 铁衣','+ARMOR'):'');
 }
});
})();
