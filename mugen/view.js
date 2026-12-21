// Pixel field, squad readouts and wayfinding. UI stays at native coordinates
// even while the level camera is easing between squad members.
(() => {
'use strict';
const {pick}=I18n,R=MugenRoute;
const mint='#77ffbe',gold='#ffdb53',cyan='#74f6ff',red='#ff6866',ink='#080922',white='#fffbed',lilac='#b2b5e9';
const image=src=>{const i=new Image();i.src=src;return i};
const atlas=image('portraits.webp'),faces={
 fei:image('fei.webp?v=deck2'),steve:image('steve.webp?v=ucl1'),zenith:image('zenith.webp?v=leather1')};
const clip=(x,a,b)=>Math.min(b,Math.max(a,x)),{round,floor,sin,cos,abs}=Math;
const two=n=>String(n).padStart(2,'0');
const hero=id=>I18n.cast.find(a=>a.id===id);
function face(c,id,x,y,r){
 const i=hero(id).tile,a=faces[id]||atlas;
 if(a.naturalWidth){
   const w=a.naturalWidth/(a===atlas?4:1);
   c.drawImage(a,faces[id]?0:i%4*w,faces[id]?0:floor(i/4)*w,w,w,x,y,r,r);
 }
}
function rect(c,color,x,y,w,h){
 c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
}
function text(c,txt,x,y,size=12,col=white,align='center',max=610,edge=true){
 c.font=size+'px Pixel, sans-serif';c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
 if(edge){c.strokeStyle=ink;c.lineWidth=size>15?4:3;c.strokeText(txt,round(x),round(y),max)}
 c.fillStyle=col;c.fillText(txt,round(x),round(y),max);
}
function plate(c,x,y,w,h,color,trim){
 rect(c,color,x+3,y,w-6,h);rect(c,color,x,y+3,3,h-6);rect(c,color,x+w-3,y+3,3,h-6);
 if(trim)rect(c,trim,x+4,y+h-2,w-8,2);
}
function bar(c,x,y,w,h,v,col){
 rect(c,ink,x-1,y-1,w+2,h+2);rect(c,'#393759',x,y,w,h);
 const length=round(w*clip(v,0,1));
 if(length){
   rect(c,col,x,y,length,h);
   if(h>3)rect(c,'#fff9',x,y,length,1);
 }
}
function pointer(c,x,y,color){
 rect(c,ink,x-6,y-1,13,4);rect(c,ink,x-3,y+2,7,3);
 for(let i=0;i<3;i++)rect(c,color,x-5+i*2,y+i*2,11-i*4,2);
}
function panel(c,g,touch,compact){
 const {room:r,player:p}=g,active=hero(p.id);
 if(!compact){
 for(const [i,h] of g.heroes.entries()){
   const x=9+91*i,a=g.slot===i,col=h.hp?a?cyan:lilac:red;
   plate(c,x,8,89,34,a?'#142245f5':'#0b0c29ec',a?cyan:'#454471');
   face(c,h.id,x+2,8,31);
   text(c,i+1,x+4,33,10,col);
   text(c,h.hp?hero(h.id).name:pick('倒地','DOWN'),x+34,16,10,col,'left',52);
   bar(c,x+34,23,50,5,h.hp/h.maxHp,h.hp<h.maxHp*.26?red:mint);
   bar(c,x+34,31,50,4,h.energy/100,h.energy>=100?gold:'#678bff');
 }
 const title=pick(...R.places[r.theme]);
 plate(c,288,8,196,34,'#090a23eb','#544995');
 text(c,pick(g.rank+'阶  '+two(g.level)+'关','T'+g.rank+'  ST.'+two(g.level)),296,18,12,gold,'left',78);
 text(c,title,476,18,12,white,'right',105);
 for(let i=0;i<r.count;i++){
   const x=297+i*19;
   rect(c,i<r.index?mint:i===r.index?gold:'#4e4c6a',x,30,16,4);
   if(i===r.index)rect(c,'#fff',x,28,16,2);
 }
 text(c,(g.index+1)+' / '+r.count,476,32,11,lilac,'right',41);
 plate(c,489,8,101,34,'#090a23eb','#e49547');
 text(c,'SCORE',499,16,9,lilac,'left');
 text(c,String(g.score).padStart(7,'0'),581,29,15,gold,'right',86);
 }
 if(g.chain>1){
   text(c,g.chain+' HIT',630,65,19,gold,'right',89);
   bar(c,558,79,70,2,g.comboTime/96,gold);
 }
 const b=g.mobs.find(m=>m.boss);
 if(b){
   plate(c,145,47,348,28,'#080925d9');
   text(c,(r.major?pick('阶主  ','GATE  '):'BOSS  ')+pick(b.zh,b.en),319,55,12,b.enraged?red:gold);
   bar(c,155,64,327,6,b.hp/b.maxHp,b.enraged?'#ff5148':'#f34485');
 }else if(!compact){
   const goal=g.objective;
   let target=goal&&!goal.active?goal:g.open?{x:r.exit}:g.nearest(p)||g.mobs[0];
   const count=g.mobs.length;
   let objective=g.open?pick('前往','To ')+pick(...MugenTransit.names[r.gate]):goal&&!goal.active?
    pick(...R.tasks[r.task])+(r.task==='hold'?' '+floor(goal.pulse*100)+'%':''):
    count?pick('清除敌人','Enemies')+' × '+count:pick('增援接近','Incoming');
   if(r.waves.length>1&&!g.open)objective+='   '+g.wave+'/'+r.waves.length;
   if(target&&abs(target.x-p.x)>52)objective=target.x<p.x?'◀  '+objective:objective+'  ▶';
   plate(c,9,46,Math.min(266,21+objective.length*(I18n.en?7:11)),21,'#0a0a26da');
   text(c,objective,18,56,11,g.open?mint:white,'left',245);
 }
 if(g.banner)text(c,g.banner.text,320,90,15,g.banner.color,'center',342);
 if(g.prompt){
   const x=clip(g.prompt.x-g.cam,71,569),y=clip(g.prompt.y,93,282);
   const label=(touch?'':'H  ')+g.prompt.text;
   plate(c,x-63,y-12,126,23,'#07091df5',gold);
   text(c,label,x,y-1,12,gold,'center',117);
 }
 if(compact)return;
 // Keep the lower readout on the non-playable floor, away from the action.
 rect(c,'#06071cea',0,320,640,40);
 rect(c,'#535186',0,320,640,1);
 const hint=touch?pick('轻 · 连打   重 · 蓄力','Light · Hold heavy'):pick('AD 移动  W 二段跳  S 防御  J 连击  K 蓄力','AD Move  W Jump ×2  S Guard  J Strike  K Hold');
 text(c,hint,10,334,11,white,'left',258);
 text(c,touch?pick('点头像换人 · 按住互动救援','Tap face to tag · Hold use to revive'):
  pick('E 换人   Q 闪避   H 互动 / 救援','E Tag   Q Dodge   H Use / Revive'),10,349,11,lilac,'left',264);
 for(const [i,[key,name,v,col,stamp]] of [
   ['Q',pick('闪避','Dash'),1-p.dashCD/44,cyan,''],
   ['L',active.skill,1-p.cd/p.cdMax,mint,p.cd>0?Math.ceil(p.cd/60)+'s':''],
   ['U',active.ult,p.energy/100,gold,floor(p.energy)+'%']
 ].entries()){
   const x=282+111*i;
   text(c,key,x,334,14,v>=1?col:lilac,'left');
   text(c,name,x+15,334,11,v>=1?white:lilac,'left',85);
   bar(c,x,347,stamp?72:97,4,v,col);
   text(c,stamp,x+101,349,10,col,'right',27);
 }
}
function drawField(c,g,touch,reduce,compact=false){
 const r=g.room,t=g.t,cam=round(g.cam);
 c.save();c.imageSmoothingEnabled=false;
 if(g.state==='transit'){
   const u=g.travel/126;
   MugenTransit.draw(c,r.gate,reduce?.6:u,g.heroes.filter(h=>h.hp>0).map(h=>h.id),r,t+g.travel);
   const next=R.make(g.level+Number(r.boss),r.boss?0:r.index+1);
   rect(c,ink,0,0,640,31);rect(c,ink,0,327,640,33);
   text(c,pick(...MugenTransit.names[r.gate]),13,16,15,gold,'left');
   text(c,pick(...R.places[r.theme])+'   ▸   '+pick(...R.places[next.theme]),625,16,13,white,'right');
   text(c,'+'+g.roomPoints+'  '+(r.boss?pick('关卡通过','STAGE CLEAR'):pick('区域通过','ROOM CLEAR')),14,343,13,mint,'left');
   text(c,touch?pick('轻触跳过','Tap to skip'):pick('空格 跳过','Space  Skip'),623,343,12,white,'right');
   if(!reduce)rect(c,'#05071b',0,0,640,round(360*Math.max(0,1-u*16,(u-.94)*17)));
   c.restore();return;
 }
 MugenScene.draw(c,r,cam,reduce?0:t);
 c.save();c.translate(-cam,0);
 if(g.shake>0&&!reduce)c.translate(round(sin(t*2)*g.shake*.58),round(cos(t*3)*g.shake*.39));
 c.save();c.translate(r.exit,308);MugenTransit.gate(c,r.gate,g.open,t);c.restore();
 for(const o of g.objects){
   if(o.x<cam-95||o.x>cam+735||o.active&&['barrel','coin','cell','med'].includes(o.kind))continue;
   c.save();c.translate(round(o.x),o.y);
   MugenDevices.draw(c,o,t);
   if(o.kind==='beacon'&&!o.active){
     rect(c,'#66faff46',-69,-6,138,6);
     bar(c,-32,-64,64,5,o.pulse,mint);
   }
   if(!o.active&&(o.key||o.kind==='beacon'))pointer(c,0,-76+round(sin(t*.13)*2),gold);
   c.restore();
 }
 for(const a of g.charges){
   const u=a.life/a.max;
   if(a.sky){
     rect(c,'#ff36343b',a.x-a.r,38,a.r*2,a.y-38);
     for(const s of [-1,1])rect(c,red,a.x+a.r*s,38,2,a.y-38);
   }
   c.fillStyle='#ff4b4b44';c.strokeStyle=red;c.lineWidth=2;
   c.beginPath();c.arc(a.x,a.y,a.r,0,Math.PI*2);c.fill();c.stroke();
   c.beginPath();c.arc(a.x,a.y,a.r*u,0,Math.PI*2);c.strokeStyle=gold;c.stroke();
   text(c,'!',a.x,a.y-9,20,white);
 }
 for(const m of g.mobs)MugenAI.draw(c,g,m,false);
 for(const m of g.mobs){
   if(m.x<cam-80||m.x>cam+720)continue;
   const x=round(m.x),y=round(m.y);
   c.save();c.translate(x,y);c.scale(m.face,1);
   if(!m.fly)rect(c,'#05081d91',-20,-3,40,4);
   if(m.elite)c.scale(1.17,1.17);
   MugenBeasts.draw(c,m,t);c.restore();
   if(!m.boss){
     const yp=y-(m.elite?80:65);
     bar(c,x-19,yp,38,4,m.hp/m.maxHp,m.elite?gold:'#ff577b');
     if(m.elite||m.burn)text(c,m.elite?pick('精英','ELITE'):'◆',x,yp-9,10,gold);
   }
 }
 for(const h of [...g.heroes.filter(a=>a!==g.player),g.player]){
   const x=round(h.x),y=round(h.y),a=h===g.player;
   if(h.guard){
     c.beginPath();c.arc(x,y-33,36,0,Math.PI*2);c.fillStyle='#3afaff40';c.fill();
     c.strokeStyle=h.guardAge<=10?'#fff':cyan;c.lineWidth=2;c.stroke();
   }
   c.save();c.translate(x,y);
   if(h.ground)rect(c,'#08061cd2',-18,-3,36,4);
   if(h.hp&&h.blink%3===1)c.globalAlpha=.45;
   if(!h.hp)c.globalAlpha=.53;
   c.scale(h.face*.73,.73);
   MugenSquad.draw(c,h,t);c.restore();
   if(!h.hp){
     c.save();c.translate(x,y);MugenDevices.draw(c,{kind:'altar',pulse:h.rescue/75},t);c.restore();
   }else if(a){
     pointer(c,x,y-80,cyan);text(c,'1P',x,y-87,10,cyan);
   }
 }
 for(const m of g.mobs)MugenAI.draw(c,g,m,true);
 for(const p of g.shots){
   if(p.h&&MugenSquad.drawShot(c,p,t))continue;
   const x=round(p.x),y=round(p.y),r=round(p.r);
   if(p.h){
     const sign=p.vx>=0?1:-1;
     if(p.kind==='arrow'){
       rect(c,p.color,x-sign*9,y-1,18*sign,3);
       rect(c,white,x+sign*4,y-2,4*sign,5);
       rect(c,white,x+sign*8,y-1,3*sign,3);
     }else{
       rect(c,p.color,x-r,y-r+1,r*2,r*2-2);rect(c,p.color,x-r+1,y-r,r*2-2,r*2);
       rect(c,white,x-r*.5,y-r*.5,r,r);
     }
     continue;
   }
   for(let i=3;i>=1;i--){
     c.globalAlpha=.55-i*.13;
     const a=r*(1.1-i*.19);
     c.beginPath();c.fillStyle=p.color;c.arc(x-i*p.vx*1.4,y-i*p.vy*1.4,a,0,Math.PI*2);c.fill();
   }
   c.globalAlpha=1;
   for(const [radius,col] of [[r+3,'#ff45175c'],[r+1,'#ff6363'],[r,ink],[r-.8,p.color],[r*.52,'#fffce7']]){
     c.fillStyle=col;
     for(let v=0;v<=radius;v++){
       const w=round(Math.sqrt(radius*radius-v*v));
       c.fillRect(x-w,y+v,2*w+1,1);c.fillRect(x-w,y-v,2*w+1,1);
     }
   }
   rect(c,white,x-round(r*.54),y-round(r*.55),3,2);
 }
 for(const e of g.effects){
   const p=e.life/e.total;
   c.globalAlpha=Math.min(1,p*3);
   if(e.kind==='label')text(c,e.text,e.x,Math.max(69,e.y),p>.93?15:12,e.color,'center',184);
   else if(e.kind==='spark')rect(c,e.color,e.x,e.y,2+abs(e.vx),2);
   else{
     c.beginPath();c.strokeStyle=e.color;c.lineWidth=1+3*p;
     c.ellipse(e.x,e.y,e.r*(1-p*p),e.r*(1-p*p)*.71,0,0,Math.PI*2);c.stroke();
   }
 }
 c.globalAlpha=1;c.restore();
 panel(c,g,touch,compact);c.restore();
}
window.MugenView={draw:drawField};
})();
