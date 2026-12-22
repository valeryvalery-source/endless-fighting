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
// A native weapon is shown whenever the hero uses a personal skill, even
// when they started that move with a purchased weapon in their hand.
function pose(h,t){
 const a=h.action,id=h.id,key=a?.key;
 const heavy=key==='K'||h.charging,skill=key==='U'||key==='L';
 const side=skill||!h.knife&&!h.primary;
 const rifle=side?null:h.primary?h.model:null;
 const tool=side?null:h.rulerMode?'ruler':!rifle?h.meleeId:null;
 const nativeGun=h.system==='gun'&&(!heavy||id==='sample')||id==='fei'&&key==='U';
 const gun=side?(nativeGun?({sample:'command',fei:'nova',nikolaos:'rail'})[id]||'court':null):rifle;
 const bow=side&&h.system==='bow'&&(key==='L'||key==='U'||id==='jessie'&&heavy);
 const fist=side&&!gun&&(h.system==='fist'||h.system==='gun');
 const orb=side&&h.system==='orbit',twirl=id==='zenith'&&side&&!heavy&&key!=='L';
 const color=MugenGear.blades[tool]?.color||MugenSquad.stats(id).color;
 const charge=heavy?h.charge:0;
 // Authored time can run faster than the number of simulation ticks.
 // Use contact frames, including secondary shots, to time each impulse.
 const tick=a?.time||0,end=(a?.def?.length||1)-1;
 let hit=a?.start||0,next=end,prev=0;
 if(a){
   const beats=[hit,...(a.def?.shots||[]).map(s=>s.start),...(a.def?.hits||[]).map(s=>s.start)];
   if(a.arm==='command')beats.push(hit+5);
   if(key==='U'&&beats.length===1&&end-hit>32)for(let n=hit+13;n<end-7;n+=13)beats.push(n);
   for(const n of beats)if(abs(n-tick)<abs(hit-tick))hit=n;
   for(const n of beats){
     if(n<hit)prev=max(prev,(hit+n)/2);
     if(n>hit)next=min(next,(hit+n)/2);
   }
 }
 const unit=k=>max(0,min(1,k)),ease=k=>unit(k)**2*(3-2*unit(k));
 const strike=tick-hit,age=tick/max(1,end);
 const ready=ease((tick-prev)/max(1,(hit-prev)*.63));
 const resolve=ease((tick-hit)/max(1,next-hit));
 const snap=ease((strike+min(hit,5)+1)/(min(hit,5)+1));
 const pull=h.charging?.28+.72*charge:a?(charge+(1-charge)*ready)*(1-snap):0;
 const drive=a?snap*(1-resolve):0;
 const kick=gun&&a&&!a.butt&&strike>=0?max(0,1-strike/5):0;
 const fire=gun&&a&&!a.butt;
 const brace=gun||bow?max(h.charging?min(1,charge*4):0,a?max(ready,charge*.7)*unit((end-tick)/5):0):0;
 const reload=h.reload?sin(PI*h.reload/h.reloadLength):0;
 const reverse=a?.reverse||h.route==='JJ',mass=tool==='great'||tool==='axe';
 const impact=h.stun?min(1,h.stun/6):0;
 const rush=h.rush?1:0,block=h.guard?1:0;
 const kickback=kick*(gun==='nova'?1.8:1);
 const twist=-pull*2.7+drive*(mass?5:3.2)+rush*3-kickback*1.4-impact*4+block;
 const drop=round(block*4+pull*(mass?4:2)+drive*(mass?5:2)+rush*6+impact*2);
 const breathing=sin(t*.105+id.length*2);
 return {charge,color,side,tool,gun,bow,orb,fist,twirl,heavy,reverse,skill,age,fire,kickback,
   reload,brace,mass,drive,pull,impact,twist,drop,block,rush,breathing,t,strike};
}
// Rotate a small local weapon lattice in integer sprite space. The rods use
// the same rasterizer as the hand and cuff, even on a subpixel camera pan.
function weapon(x,y,h,p,art,d){
 const {rod,box,cut,dot}=art;
 const {id,action:a}=h;
 const {tool,gun,bow,orb,heavy,reverse,drive,pull,rush,charge,block,mass,brace,twirl,kickback,reload,color,t}=p;
 const staff=twirl||id==='zenith'&&p.side&&a?.key!=='L';
 const axe=tool==='axe',great=tool==='great',knife=tool==='knife';
 const thrust=heavy&&(knife||tool==='plasma'||staff);
 const spark=block?ice:color;
 const ready=mass?1.06:staff?.87:knife?.95:.63;
 let angle=ready-(ready+.35)*pull+(2.1-ready)*drive;
 if(reverse&&!mass)angle=ready+1.52*pull-(ready+.34)*drive;
 if(thrust)angle=.64+.56*pull-.44*drive;
 if(staff&&a&&!heavy)angle=ready+p.age*tau;
 if(great&&heavy)angle=ready-1.17*pull+.81*drive;
 if(axe)angle=ready-1.1*pull+.66*drive;
 if(great&&!heavy&&!reverse)angle=ready-1.25*pull+.82*drive;
 if(gun)angle=.89-.44*brace-.19*kickback-1.03*reload;
 if(orb)angle=.58-.2*drive+.18*pull;
 if(bow)angle=.13+.13*pull-.15*drive;
 if(block)angle=.15;
 if(rush)angle=gun?.22:mass?1.7:1.93;
 // The tips foreshorten in depth while moving through the floor plane.
 const project=(staff||great||axe)?min(1,max(0,-y-3)/max(1,-cos(angle)*(great?41:axe?39:30))):1;
 const sn=sin(angle),cs=cos(angle);
 // u runs along the shaft, v across it.
 const X=(u,v=0)=>x+d*(sn*u+cs*v),Y=(u,v=0)=>y-cs*u*project+sn*v;
 const bar=(u,v,z,w,col,n=1)=>rod(X(u,v),Y(u,v),X(z,w),Y(z,w),col,n);
 const tip=(u,v,col,n=1)=>bar(u,v,u,v,col,n);
 const shaft=(u,v,w,col,lit=white)=>{
   bar(u,0,v,0,ink,w+2);bar(u,0,v,0,col,w);bar(u,-(w>>1),v,-(w>>1),lit);
 };
 const shine=(u,v,col)=>{
   const i=X(u,v),j=Y(u,v);
   box(i-3,j,7,1,col);box(i,j-4,1,9,col);box(i-1,j-1,3,3,white);
 };
 if(gun){
   const pistol=gun==='tb7'||gun==='command',wide=gun==='nova';
   const len=pistol?14:wide?20:23;
   const stripe={nova:sun,tb7:'#7fffb8',court:'#ffd762',command:'#ff83e8',rail:ice}[gun];
   shaft(-4,len,wide?7:5,'#414b73','#94b0de');
   bar(3,1,len-3,1,ink,3);bar(3,1,len-3,1,stripe);
   bar(len-3,-2,len-3,2,ink,3);bar(len-2,-2,len-2,2,'#bac8df');
   if(!pistol){
     bar(4,2,7,5,ink,5);bar(4,2,7,5,'#7785b0',3);
     bar(6,-4,12,-4,ink,4);bar(6,-4,11,-4,'#546399',2);tip(12,-4,stripe,2);
     if(wide)bar(8,3,len-4,3,'#ca693c',2);
   }
   for(let j=4;j<10;j+=2)tip(j,-1,white);
   if(p.fire&&kickback){
     bar(len,0,len+7*kickback,0,stripe,4);
     shine(len+3,0,white);
     for(const v of [-1,1])bar(len+3,0,len+8,5*v,sun);
     tip(8,5+9*(1-kickback),sun,2);
   }
   return;
 }
 if(p.fist){
   if(drive>.4){
     for(const v of [-1,1])bar(3,v*4,8+6*drive,v*6,spark,2);
     shine(9+drive*3,0,spark);
   }
   return;
 }
 if(bow){
   const v=5+round(charge*5);
   for(const k of [-1,1]){
     bar(0,0,k*11,6,ink,5);bar(k*10,6,k*21,3,ink,4);
     bar(0,0,k*11,6,spark,3);bar(k*10,6,k*21,3,spark,2);
     bar(0,-v,k*21,3,white);
     bar(k*13,6,k*16,5,sun,2);
   }
   if(!a||p.strike<0){
     for(let j=0;j<(heavy?1+Math.floor(charge*2.99):1);j++){
       const u=j*4-3;bar(u,-v,u,12,white);tip(u,12,spark,3);
     }
   }else if(drive>.65)shine(0,8,spark);
   return;
 }
 if(orb){
   if(id==='steve'){
     shaft(1,13,5,'#4d5881');shaft(6,11,7,'#91bed0');
     bar(9,-3,9,3,spark,2);shaft(12,16,3,'#80dcff');tip(17,0,white);
     if(drive>.42)for(let j=0;j<7;j++)tip(19+j%3*3,(j-3)*1.6,j%2?spark:white,2);
   }else{
     const u=9+drive*5+sin(t*.18),r=7+charge*4;
     const a=t*.09;
     for(let j=0;j<8;j++)tip(u+cos(j*PI/4+a)*r,sin(j*PI/4+a)*r*.83,j%3?spark:white,j%3?1:2);
     for(let i=-5;i<=5;i++)bar(u+i,-5+abs(i),u+i,5-abs(i),spark,2);
     shine(u,0,white);
   }
   return;
 }
 const len=great?39:axe?31:knife?15+round(charge*12):staff?28+round(10*drive):id==='jessie'&&p.side?18:tool==='ruler'?25:31+round(charge*6);
 // A fading, tapered arc trails a cut. Thrust weapons leave parallel streaks.
 if(drive>.16&&a){
   for(let j=0;j<24;j++){
     const v=j/24;
     if(thrust){
       for(const s of [-1,1])tip(len*(1-v),s*(4+v*4),j<8?white:spark,1);
     }else{
       const theta=angle-(reverse?-1:1)*v*drive*1.8;
       const u=len*(1-v*.55);
       box(x+d*sin(theta)*u,min(0,y-cos(theta)*u*project),j<13?3:2,2,j<5?white:spark);
       if(j%3===0)dot(x+d*sin(theta)*(u+4),min(0,y-cos(theta)*(u+4)*project),white);
     }
   }
 }
 if(staff){
   shaft(-12,len,3,'#6c3427','#d88a56');bar(-11,0,1,0,'#ffba4f',3);tip(len,0,'#ffdca1',2);
 }else if(p.side&&id==='fei'){
   shaft(-5,17,3,'#4f5c85');bar(8,-1,14,-1,sun,2);
   const hook=[[16,0],[23,0],[26,4],[25,10],[20,13],[16,10],[19,8]];
   for(const [col,n] of [[ink,5],['#84a3c8',3],[white,1]])for(let i=1;i<hook.length;i++)bar(...hook[i-1],...hook[i],col,n);
 }else if(axe){
   shaft(-7,len,3,'#655581');
   for(let i=-7;i<=9;i++){
     const u=len-5+i,w=round(12+3*cos(i*.36));
     bar(u,-5,u,w,ink,3);bar(u,-4,u,w-1,'#7a5369');bar(u,w-4,u,w,spark);
     tip(u,w,white);if(abs(i)<5)tip(u,2,sun);
   }
   bar(len-11,0,len+1,0,sun,2);
 }else if(tool==='ruler'){
   shaft(-3,len,5,'#9aa9c5');for(let j=5;j<len;j+=2)tip(j,1,j%4===1?ink:white,2);
 }else if(p.side&&id==='jessie'){
   shaft(-3,len,4,'#237aaa');for(let j=8;j<=len;j+=4)bar(j,-2,j,2,white);
   for(let j=1;j<=4;j++)bar(len-j*2,2,len-j*2+1,4+(j%2)*2,ice);
 }else if(p.side&&id==='yang'){
   shaft(-6,len,2,'#b9cee7');bar(3,-7,3,7,ink,4);bar(3,-7,3,7,'#dad4ff',2);
   for(let j=0;j<=12;j++)tip(3-8*sin(j*PI/12),7*cos(j*PI/12),'#dad4ff',2);
   tip(4,0,spark,3);
 }else{
   shaft(-5,6,3,'#79789a');
   const w=great?9:knife?3:5;
   shaft(5,len-3,w,spark);
   if(great){
     bar(7,0,len-3,0,'#351f52',6);
     for(let i=9;i<len-6;i+=5)tip(i,0,spark,2);
   }else bar(7,0,len-3,0,white,2);
   bar(4,-w*.77,4,w*.77,ink,4);bar(4,-w*.77,4,w*.77,sun,2);
   tip(len-1,0,white,2);
 }
 if((h.charging&&charge>.4)||drive>.85)shine(len-1,0,spark);
}
function hero(c,h,t){
 const roll=h.rollT!=null,slide=h.slideT!=null;
 if(!h.hp){px(c,ink,-11,-6,22,6);px(c,ice,-2,-18,4,14);px(c,ice,-7,-14,14,4);return}
 c.save();
 const spin=roll?sin(PI*h.rollT):0;
 const p=pose(h,t),dir=Math.sign(h.dodgeSide)||1;
 if(h.guard){
   // The opening parry window has a white edge. The dimmer outer plates
   // remain visible throughout the held guard without covering the caster.
   const perfect=h.guardAge<=9,r=perfect?25:22;
   const hull=[[-1,-.44],[-.52,-.89],[0,-1],[.52,-.89],[1,-.44],[.91,.41],[.48,.74],[0,.91],[-.48,.74],[-.91,.41]];
   poly(c,hull.map(([x,y])=>({x:r*x,y:-21+r*y})),perfect?'#74ffff55':'#296ea440',perfect?white:ice,1);
   for(const d of [-1,1]){
     px(c,ice,d*r-1,-29,2,12);
     px(c,white,d*r-1,round(-25+sin(t*.2)*4),2,3);
     if(perfect)px(c,sun,d*(r+2)-1,-28,2,7);
   }
 }
 if(h.hyper){c.save();c.scale(.79,.66);armor(c,t);c.restore()}
 if(roll||slide){
   const progress=roll?h.rollT:h.slideT;
   const side=Math.sign(h.dodgeSide)||1;
   for(let i=0;i<6;i++){
     const f=(i*.16+progress)%1;
     px(c,i%2?ice:white,-side*(12+f*17),-1-round(6*sin(PI*f)+i*.3),1+round((1-f)*5),1);
   }
   if(roll){
     // Plant, tuck the shoulders beneath the hips and open out into a
     // crouched landing. Rotation eases at entry and exit.
     p.tuck=spin;
     const turn=progress*progress*(3-2*progress);
     c.translate(0,-21+spin*3);
     c.rotate(dir*turn*tau);
     c.translate(0,21-9*spin);
     for(let i=0;i<12&&spin>.4;i++){
       const a=-dir*i*.1,r=16+3*spin;
       px(c,i<4?white:p.color,cos(a)*r,-12+sin(a)*r,i<4?2:1,1);
     }
   }else if(dir<0)c.scale(-1,1);
 }
 if(h.blink%3===1)c.globalAlpha*=.55;
 MugenStride(c,{x:0,y:-13,hero:h.id,duel:h,pose:p,weapon,f:h.stride,bank:h.bank||0,
   slide:slide||spin>.72?1:0,land:h.guard||h.rush?3:0,impact:h.stun?7:0},t);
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
// Keep the floor seals in world space while the player circles the boss.
function drawRifts(c,call,point,t){
 if(!call)return;
 const progress=1-call.left/call.duration;
 const tint='#f096ff',hot=call.left<16?white:tint;
 for(const {x,z} of call.pads){
   const q=point(x,z);
   if(q.depth<135||q.x<14||q.x>626){
     const d=q.x<320?-1:1;
     c.save();c.translate(d<0?24:616,183);c.scale(d,1);
     for(let i=0;i<2;i++){
       line(c,hot,-10*i,-7,7-10*i,0,3);
       line(c,hot,-10*i,7,7-10*i,0,3);
     }
     c.restore();continue;
   }
   const ring=(r,h=1)=>Array.from({length:24},(_,i)=>{
     const u=t*.025+tau*i/24;
     return point(x+cos(u)*r,z+sin(u)*r,h);
   });
   poly(c,ring(35),'#310b4ac9','#9d47e9',3);
   poly(c,ring(32-progress*23),'#bf54f54d',hot,2);
   const rim=ring(31),tips=ring(43);
   for(let i=0;i<24;i+=4){
     poly(c,[rim[i],tips[i+1],rim[i+2]],tint);
     const b=rim[i],rise=1+(t?(t*1.35+i*4)%50:27);
     px(c,i%8?tint:white,b.x,b.y-rise*q.s,2,max(2,q.s*5));
   }
   const y=q.y-(34+progress*13)*q.s;
   for(let i=0;i<2;i++){
     const v=y+i*7;
     line(c,hot,q.x-8,v,q.x,v+5,3);
     line(c,hot,q.x+8,v,q.x,v+5,3);
   }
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
 drawRifts(c,a.call,point,motion);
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
 let marker;
 if(p.hp){
   const q=at(p);
   marker=MugenView.leader(c,q.x,g.prompt?139:q.y-55*q.s*1.28,motion,g.prompt?1:1.35);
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
   if(e.kind==='label')text(c,e.text,q.x,max(105,MugenView.labelY(marker,q.x,q.y)),e.color,compact?16:13);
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
