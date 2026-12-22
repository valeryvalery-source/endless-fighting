// Shoulder camera, projected ground markings, rear-view combat rigs.
(()=>{
'use strict';
const {sin,cos,round,min,max,abs,PI}=Math,tau=PI*2;
const ink='#08091e',sun='#ffd478',ice='#9afffd',white='#fffdeb',danger='#ff4e58';
const pick=(zh,en)=>window.I18n?.en?en:zh;
function px(c,col,x,y,w=2,h=w){
 c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
}
function line(c,col,x,y,u,v,w=1){
 c.beginPath();c.moveTo(round(x),round(y));c.lineTo(round(u),round(v));c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
function text(c,txt,x,y,col,size=12,limit=144){
 c.font=size+'px Pixel, sans-serif';c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
 c.strokeStyle=ink;c.lineWidth=4;c.strokeText(txt,x,y,limit);c.fillStyle=col;c.fillText(txt,x,y,limit);
}
function poly(c,points,color,edge,width=1){
 c.beginPath();
 points.forEach(({x,y},i)=>c[i?'lineTo':'moveTo'](round(x),round(y)));
 c.closePath();
 if(color){c.fillStyle=color;c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function core(c,t){
 const y=round(-22+sin(t*.08)*3);
 for(let i=0;i<8;i++){
   const a=t*.04+i*.785;
   px(c,sun,cos(a)*14,y+sin(a)*14,2,2);
 }
 for(let i=-10;i<=10;i++){
   const w=round((11-abs(i))*.75);
   px(c,ink,-w-1,y+i,w*2+3,1);px(c,sun,-w,y+i,w*2+1,1);
   px(c,'#d46327',0,y+i,w,1);
   if(w>4)px(c,white,-w+4,y+i,w-3,1);
 }
 px(c,sun,-10,-2,21,2);px(c,white,-6,-3,12,1);
}
function armor(c,t){
 for(let i=0;i<12;i++){
   const u=(i*17+t)%62/62;
   px(c,i%2?sun:white,(i%2?1:-1)*(19+7*sin(i*3+u*6)),-u*77,2,8-6*u);
 }
}
function weapon(c,x,y,h){
 const a=h.action;
 const gun=a?a.arm:h.primary;
 const blade=h.knife&&!h.rulerMode&&MugenGear.blades[h.meleeId];
 const cast=a&&['U','L'].includes(a.key);
 const col=blade?.color||h.elementColor||ice;
 if(!blade&&!gun&&!h.rulerMode){
   if(h.system==='fist')return;
   if(h.system==='orbit'){
     px(c,col,x+1,y-9,7,7);px(c,white,x+3,y-8,3,4);return;
   }
   if(h.system==='bow'){
     for(const d of [-1,1]){
       line(c,col,x,y,x+9,y+d*10,3);line(c,col,x+9,y+d*10,x+7,y+d*21,2);
     }
     return;
   }
 }
 c.save();c.translate(x,y);
 const u=a?min(1,a.time/max(a.start,1)):0,v=a?min(1,(a.length-a.time)/9):0;
 const pull=h.charging?h.charge:sin(u*PI),slam=sin(u*1.57)*v;
 const rest=blade?.id==='great'||blade?.id==='axe'?1.12:.56;
 c.rotate(h.rush?1.87:rest-(rest+.34)*pull+slam*(gun?-.65:2.1-rest));
 if(gun||!blade&&h.system==='gun'&&!h.rulerMode){
   px(c,ink,-3,-18,7,24);px(c,'#465580',-2,-15,5,18);px(c,sun,0,-16,2,9);
   if(a&&abs(a.time-a.start)<3)px(c,white,-5,-21,11,6);
 }else{
   const axe=blade?.id==='axe',large=blade?.id==='great',len=large?44:axe?33:blade?.id==='knife'?17:31;
   const w=large?4:2;
   px(c,ink,-2,-len,5,len+8);px(c,'#897894',-1,-len+1,2,len+5);
   if(axe){
     for(let j=0;j<16;j++){
       const v=round(9+4*sin(j*.21));
       px(c,ink,-6,j-len,v+7,1);px(c,'#67668a',-4,j-len,v+2,1);px(c,col,v-3,j-len,4,1);
     }
   }else{
     px(c,ink,-w-1,-len,2*w+3,len-2);px(c,col,-w,-len,2*w+1,len-4);
     px(c,large?'#372359':white,1-w,1-len,large?6:2,len-5);
     px(c,sun,-w-3,-5,2*w+7,2);
   }
   if(slam>.6||cast)for(let j=0;j<17;j++){
     const a=j*.078;
     px(c,j<5?white:col,-sin(a)*len,-cos(a)*len,2,3);
   }
 }
 c.restore();
}
function hero(c,h,t){
 const roll=h.rollT!=null,slide=h.slideT!=null;
 if(!h.hp){px(c,ink,-11,-6,22,6);px(c,ice,-2,-18,4,14);px(c,ice,-7,-14,14,4);return}
 c.save();
 const spin=roll?sin(PI*h.rollT):0;
 if(h.guard){
   c.strokeStyle=ice;c.lineWidth=2;c.beginPath();c.ellipse(0,-22,21,27,0,0,tau);c.stroke();
 }
 if(h.hyper){c.save();c.scale(.79,.66);armor(c,t);c.restore()}
 if(roll){
   c.translate(0,-20+spin*3);c.rotate((Math.sign(h.dodgeSide)||1)*h.rollT*tau);
   c.translate(0,20-9*spin);
 }
 if(h.blink%3===1)c.globalAlpha*=.55;
 MugenStride(c,{x:0,y:-13,hero:h.id,duel:h,weapon,f:h.stride,bank:h.bank||0,
   slide:slide||spin>.42?1:0,land:h.guard||h.rush?3:0,impact:h.stun?7:0},t);
 if(h.charging){px(c,ink,-15,1,30,4);px(c,sun,-14,2,h.charge*28,2)}
 if(h.action?.key==='U'||h.orbitBlade||h.lounge){
   for(let j=0;j<10;j++){
     const a=j*tau/10+t*.095;
     px(c,j%2?white:h.elementColor||ice,cos(a)*24,sin(a)*10-22,3,7);
   }
 }
 c.restore();
}
// Keep authored super effects attached to their world targets while the
// shoulder camera moves. Only the paint coordinates are projected.
function fields(c,h,q,at,t){
 const special=h.action?.key==='U';
 if(!special&&!h.orbitBlade&&!h.beast&&!h.lounge&&!h.steveAssist)return;
 const place=b=>{
   const s=at(b,308-b.y);
   return {...b,x:s.x,y:s.y};
 };
 const cast={...h,x:q.x,y:q.y,face:1};
 if(special){
   const a=h.action;
   cast.action={...a,mark:a.mark&&place(a.mark),targets:a.targets?.map(place),squad:a.squad?.map(place)};
 }
 if(h.lounge)cast.lounge=place(h.lounge);
 c.save();c.translate(q.x,q.y);c.scale(.73,.73);
 MugenSquad.field(c,cast,t);
 if(special)MugenSquad.setPiece(c,cast,t);
 if(h.steveAssist){
   const guest=h.steveAssist,b=at(guest.target||h,24),f=min(1,max(0,(guest.age-15)/12));
   cast.steveAssist={...guest,x:q.x-69,y:q.y,face:1,
    bx:q.x-69+(b.x-q.x+69)*f,by:q.y-34+(b.y-q.y+34)*f-132*f*(1-f)};
   MugenSquad.drawGuest(c,cast);
 }
 c.restore();
}
function stage(c,g,camera,t){
 const a=g.arena;
 // Cache the level's skyline and pan across its layers as the player turns.
 if(!a.sky){
   a.sky=document.createElement('canvas');a.sky.width=640;a.sky.height=360;
   MugenScene.draw(a.sky.getContext('2d'),g.room,128,0);
 }
 const pan=round((1+sin(a.yaw)) * 32);
 c.drawImage(a.sky,pan,4,576,277,0,0,640,168);
 px(c,'#090f3052',0,0,640,168);
 const theme=g.room.theme,lit=['#62ccff','#64e8fa','#ff804a','#78ffc0','#bdfaff','#ffac56','#ff5479','#ba94ff'][theme];
 const {point}=camera;
 px(c,'#131635',0,150,640,210);
 for(let i=0;i<30;i++){
   const f=i*tau/30,x=520+360*cos(f),z=360*sin(f),b=point(x,z);
   if(b.depth<210||b.x< -40||b.x>680)continue;
   const h=b.s*(i%3===0?120:38),w=max(6,round(b.s*17));
   px(c,'#101329',b.x-w,b.y-h,w*2,h);px(c,'#2b3259',b.x-w+3,b.y-h+4,w,h-4);
   px(c,lit,b.x-w,b.y-h,w*2,3);
   if(i%3===0){
     px(c,lit,b.x-2,b.y-h+10,4,h*.53);
     px(c,white,b.x-1,b.y-h,2,8);
   }
 }
 // Textured rings and individually projected spokes rotate with the camera.
 // Near-plane clipping caps long edges when a fighter is against the rail.
 function disk(r,y=0){
   const p=[];
   for(let i=0;i<80;i++){const u=i*tau/80;p.push(point(520+r*cos(u),r*sin(u),y))}
   return p;
 }
 const edge=disk(332);
 poly(c,edge,'#242840',lit,3);
 c.save();c.clip();
 for(let j=0;j<10;j++){
   px(c,'rgba(5,6,29,'+(j*.042)+')',0,150+j*21,640,22);
 }
 for(const radius of [329,317,309,265,192,186,118,65,53]){
   poly(c,disk(radius),null,radius===317?lit:radius===186?'#c49a67':'#515574',radius===317?3:1);
 }
 for(let i=0;i<36;i++){
   const u=i*tau/36;
   const radial=(r,v=0)=>point(520+r*cos(u+v),r*sin(u+v));
   const b=radial(64),e=radial(328);
   line(c,'#10132c',b.x,b.y,e.x,e.y,1);
   if(i%3===0){
     poly(c,[radial(69),radial(137,.044),radial(179),radial(137,-.044)],'#383a56','#64688a');
     poly(c,[radial(268),radial(297,.026),radial(308),radial(297,-.026)],lit);
   }
   const u1=radial(191),v=radial(198+i%2*8);
   line(c,lit,u1.x,u1.y,v.x,v.y,2);
 }
 for(let i=0;i<180;i++){
   const r=(i*73%303),q=point(520+cos(i)*r,sin(i)*r);
   px(c,i%3?'#464767':'#12172e',q.x,q.y,max(1,q.s*4),1);
 }
 c.restore();
 for(let i=0;i<40;i++){
   px(c,i%3?'#ffffff70':lit,(i*233+12*sin(t*.024+i))%640,292-((t*.28+i*45)%180),1,2);
 }
}
function draw(c,g,reduce,compact){
 const {arena:a,player:p,t}=g,motion=reduce?0:t;
 // Look across the weapon shoulder so the telegraph stays in view at point blank.
 const dx=cos(a.yaw-.30),dz=sin(a.yaw-.30),height=101,boom=171,focal=329;
 const point=(x,z=0,alt=0)=>{
   const u=x-p.x,v=z-p.z,depth=boom+u*dx+v*dz;
   const s=focal/max(40,depth);
   return {x:round(364+s*(v*dx-u*dz-79)),y:round(107+s*(height-alt)),s,depth};
 };
 const at=(b,alt=0)=>point(b.x,b.z,alt);
 c.save();c.imageSmoothingEnabled=false;
 if(g.shake>0&&!reduce)c.translate(round(sin(t)*g.shake*.42),round(cos(t)*g.shake*.3));
 stage(c,g,{point},motion);
 function footprint(plan,amount,col){
   const {yaw,width,reach,x,z}=plan;
   const ray=(v,r,side=0)=>point(x+cos(yaw+v)*r-sin(yaw)*side,z+sin(yaw+v)*r+cos(yaw)*side);
   const points=[];
   if(width>PI)points.push(ray(0,0,-width),ray(0,reach*amount,-width),ray(0,reach*amount,width),ray(0,0,width));
   else{
     if(width<PI)points.push(point(x,z));
     for(let i=0;i<=48;i++)points.push(ray(width*(i/24-1),reach*amount));
   }
   poly(c,points,col+'33',col,2);
 }
 for(const m of g.mobs)if(m.plan){
   footprint(m.plan,1,danger);
   footprint(m.plan,1-m.tell/m.wind,m.tell<13?white:sun);
 }
 for(const wave of a.pulses){
   c.save();c.globalAlpha=wave.life/16;footprint(wave,1,'#ffed9b');c.restore();
 }
 for(const h of g.heroes)if(h.rushTrail?.length){
   // A pair of bright tracks in perspective. The target and warning stay
   // visible between the rails even with the camera at point blank.
   c.save();
   for(const [i,v] of h.rushTrail.entries()){
     const next=h.rushTrail[i+1]||h,age=h.age-v.age;
     c.globalAlpha=(1-age/7)*(reduce?.55:1);
     for(const side of [-1,1]){
       const left=side*12,track=o=>point(o.x-dz*left,o.z+dx*left,2);
       const u=track(v),w=track(next);
       if(u.depth<66||w.depth<66)continue;
       line(c,h.rushColor,u.x,u.y,w.x,w.y,3);
       if(!reduce){
         const height=side===1?17:28;
         const b=at(v,height),e=at(next,height);
         line(c,i%2?white:h.rushColor,b.x+side*17*b.s,b.y,e.x+side*17*e.s,e.y,2);
       }
     }
   }
   c.restore();
 }
 const actors=[...g.objects.filter(o=>!o.active),...g.mobs,...g.heroes].map(b=>({b,...at(b)}));
 actors.sort((l,r)=>r.depth-l.depth);
 for(const q of actors){
   const {b,x,y,s}=q;
   if(q.depth<104||x< -90||x>730||y>383)continue;
   c.save();c.translate(x,y);
   const heroUnit=b.kit!=null&&g.heroes.includes(b);
   const radius=(b.boss?37:heroUnit?16:10)*s;
   c.fillStyle='#08091ea6';c.beginPath();c.ellipse(0,0,radius,round(radius*.22),0,0,tau);c.fill();
   if(heroUnit){
     const size=s*(b===p?1.28:1.08);
     if(b!==p&&s>1.65)c.globalAlpha=.53;
     c.scale(size,size);hero(c,b,motion);
   }else if(b.type!=null){
     const size=s*(b.boss?(b.rival?1.17:1.08):1);
     c.save();c.scale(b.face*size,size);
     MugenBeasts.draw(c,b,t);c.restore();
     if(b.boss){
       const y1=-min(60*size,88);
       for(const d of [-1,1])for(const k of [-1,1]){
         px(c,ice,d*31*size,y1+11*k,2,-k*5);
         px(c,ice,d*31*size,y1+11*k,-d*6,2);
       }
       if(b.broken||b.exposed||b.plan){
         const tip=b.broken?pick('破势  ×1.35','STAGGER ×1.35'):b.exposed?pick('反击！','PUNISH'):pick(b.plan.zh,b.plan.en);
         text(c,tip,round(37*size)+27,-19*size,b.plan?sun:ice,compact?17:13);
       }
     }else{px(c,ink,-18,-57*s,36,4);px(c,danger,-17,-57*s,34*b.hp/b.maxHp,3)}
   }else if(b.kind==='valor'){
     c.scale(s,s);core(c,motion);
   }else{
     c.scale(s,s);px(c,ink,-8,-17,16,16);px(c,b.kind==='cell'?ice:'#ff7295',-6,-15,12,12);
     px(c,white,-4,-10,8,2);px(c,white,-1,-13,2,8);
   }
   c.restore();
 }
 for(const h of g.heroes){
   const q=at(h);
   if(q.depth>92)fields(c,h,q,at,t);
 }
 for(const shot of g.shots){
   const q=at(shot,308-shot.y);if(q.depth<60)continue;
   const l=point(shot.x-shot.vx,shot.z-shot.vz,308-shot.y+shot.vy);
   if(MugenSquad.drawShot(c,{...shot,x:q.x,y:q.y,vx:q.x-l.x,vy:q.y-l.y},t))continue;
   line(c,shot.color,q.x,q.y,l.x,l.y,5);px(c,white,q.x-2,q.y-2,4,4);
 }
 for(const item of g.itemEffects){
   const q=item.follow?at(item.h):point(item.x,item.z);
   if(q.depth<100)continue;
   c.save();c.translate(q.x,q.y);c.scale(q.s*.82,q.s*.82);
   MugenItemFX.single(c,item,t,reduce);c.restore();
 }
 for(const e of g.effects){
   const q=at(e,308-e.y);
   if(q.depth<84)continue;
   c.save();c.globalAlpha=min(1,e.life/10);
   if(e.kind==='label')text(c,e.text,q.x,max(105,q.y),e.color,compact?16:13);
   else if(e.kind==='spark')px(c,e.color,q.x,q.y,3,4);
   else if(e.kind==='arc'){
     const dst=point(e.tx,a.lane(e.tx),308-e.ty);
     if(dst.depth>84)line(c,e.color,q.x,q.y,dst.x,dst.y,2);
   }
   else{
     const r=q.s*(e.r||34)*(1-e.life/e.total);
     c.beginPath();c.strokeStyle=e.color;c.lineWidth=2;c.ellipse(q.x,q.y,r,r*.25,0,0,tau);c.stroke();
   }
   c.restore();
 }
 if(!compact)text(c,pick('W S  进退    A D  绕行','W S  MOVE    A D  CIRCLE'),549,303,ice,12,159);
 c.restore();
}
window.MugenArenaView={draw,core,armor};
})();
