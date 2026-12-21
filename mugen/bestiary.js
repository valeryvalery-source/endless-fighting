// Mugen bestiary. Four inhabitants per district, then their eight wardens.
// Local anchor at the feet. All geometry is drawn on the game's pixel grid.
(() => {
'use strict';
const list = [
  ['电弧猎犬','Arc Hound','bite','ff6575',.82,1.30],
  ['港区缉私兵','Quay Patrol','gun','ffbe47',.93,1],
  ['潮鳐','Tide Ray','fan','38eaff',.72,1.12,true],
  ['破浪重卫','Breakwater','shield','68a5ff',1.52,.70],

  ['盾构甲虫','Tunnel Bore','dash','ffb845',1.18,1.10],
  ['紫晶脉冲体','Prism Wisp','beam','e879ff',.84,.85,true],
  ['裂壳跳蛛','Rift Spider','leap','56ffe7',.90,1.22],
  ['爆破鼹','Fuse Mole','lob','ff784c',1.06,.90],

  ['自燃煤球','Cinder Mine','bomb','ffa132',.60,1.35],
  ['铆钉坦克','Rivet Tank','shell','ff8835',1.40,.70],
  ['焊枪蜂','Welder Wasp','beam','ffd340',.74,1.24,true],
  ['磁力吊臂','Load Lifter','pull','ff7069',1.15,.93],

  ['夜光药菇','Glowcap','heal','62ffad',.84,.89],
  ['断叶螳螂','Shear Mantis','leap','e1ff43',1.05,1.22],
  ['月眼蛾','Moon Moth','nova','ed86ff',.80,1,true],
  ['荆巢花','Briar Nest','summon','ff6997',1.15,.65],

  ['霜角兽','Frost Ram','dash','acfaff',1.28,1.14],
  ['永冻哨兵','Polar Scout','sniper','7fd5ff',.96,.93],
  ['雪鸮','Snow Owl','drop','effcff',.86,1.20,true],
  ['冰核凝胶','Cold Snap','nova','729fff',1.12,.84],

  ['巡轨刀客','Rail Ronin','dash','ff6b42',1.08,1.32],
  ['道岔机车','Switch Engine','fan','ffce62',1.28,.83],
  ['荒原快枪','Badlands Ace','sniper','ffe28a',.82,1.22],
  ['纵火秃鹫','Fire Vulture','bomb','ff6244',.72,1.35,true],

  ['缚誓修士','Chain Warden','pull','ff5375',1.24,.87],
  ['颂骨司祭','Bone Cantor','summon','e0baff',1.08,.85],
  ['浮灯执事','Lamp Deacon','heal','ffd666',.84,.89,true],
  ['镜面主教','Mirror Bishop','beam','ff84a1',1.05,.96],

  ['吞星幼体','Star Leech','bite','b98bff',.91,1.33],
  ['棱镜守门人','Prism Guard','shield','fff49e',1.60,.74],
  ['天顶之眼','Zenith Eye','drop','5dfffc',.85,1.01,true],
  ['断层刽子手','Fault Reaper','leap','cd8cff',1.19,1.10],

  ['封港令 · 铁鲸','Iron Whale','fan','68eeff',1,.78,true],
  ['矿脉之心 · 螯王','Seamcrusher','shell','ca84ff',1.13,.80],
  ['七号高炉 · 赫兹','Blast Furnace VII','pull','ff9939',1.18,.78],
  ['温室女王 · 绯蕊','Queen Calyx','summon','ff679b',.98,.85],
  ['极光长牙 · 芬里','Aurora Tusk','dash','98edff',1.07,.99],
  ['末班车长 · 铁鸦','The Last Conductor','gun','ffbe47',.95,1.15],
  ['猩红圣像 · 坠天使','Fallen Seraph','beam','ff536a',.94,1,true],
  ['方舟之主 · 零','Ark Sovereign Zero','nova','88ffed',1.10,.88,true]
].map(([zh,en,style,tint,hp,speed,fly=false])=>Object.freeze({zh,en,style,color:'#'+tint,hp,speed,fly}));

const {PI,sin,cos,round,min,max,abs,sqrt}=Math;
const TAU=PI*2;
const rgba=s=>Number.parseInt('ff'+s.slice(4)+s.slice(2,4)+s.slice(0,2),16);
const ramp=s=>s.split(' ').map(rgba);
const [ink,white]=ramp('080619 fff9f1');
const steel=ramp('12102e 252049 424879 7888ba b7d6eb efffff'),
  jet=ramp('0b0820 171332 2c284f 485479 808ebd c3eefc'),
  ivory=ramp('251334 543664 966887 dca6a2 fff3d7 fffff6'),
  sun=ramp('351124 812237 e55919 ffa126 ffe967 fffcdc'),
  rust=ramp('2c1124 602337 a03930 ec7030 ffb04c fff297'),
  red=ramp('310f2d 710f3b cc154a ff3e53 ff9886 fff4b6'),
  pink=ramp('281037 670659 c81581 ff4ebe ffa8e2 fff9e0'),
  violet=ramp('201139 471277 7622bd ae60fb f5acff fff5ff'),
  blue=ramp('110c44 2b2476 3444c1 467eff 98cdff e2fffb'),
  ice=ramp('110b41 233476 2869aa 51c5e9 bcffff ffffff'),
  cyan=ramp('092343 034072 0466b3 00caf4 45fffc eaffff'),
  mint=ramp('0c1736 0a4153 09876c 24e69b 9bffbe f9ffe2'),
  leaf=ramp('0c1830 1a4f49 419c4d 8fe332 d2ff72 ffffc5'),
  amber=ramp('3c0824 920927 f33413 ff8405 ffe42c ffffe9');
const palettes=[red,sun,cyan,blue,sun,violet,mint,rust,amber,rust,sun,red,mint,leaf,violet,pink,
  ice,ice,ice,blue,rust,sun,sun,red,red,violet,sun,red,violet,sun,cyan,violet,
  cyan,violet,amber,pink,ice,sun,red,cyan];

// Build a crisp silhouette in one pass after assembling moving parts.
// Keep the module DOM-free until the first draw, including in simulation tests.
const W=168,H=132,X=84,Y=117;
const buf=new Uint32Array(W*H);
const cuts=[];
let ox=X,oy=Y,flip=1;
function dot(c,x,y){buf[(oy+round(y))*W+ox+flip*round(x)]=c}
function box(c,x,y,w=1,h=1){
  const i=ox+flip*round(x)-(flip<0?w-1:0)+(oy+round(y))*W;
  for(let j=i;j<i+h*W;j+=W)buf.fill(c,j,j+w);
}
function line(c,x,y,u,v){
  const n=max(abs(u-x),abs(v-y)),s=Math.ceil(n);
  if(!s){dot(c,x,y);return}
  for(let i=0;i<=s;i++)dot(c,x+(u-x)*i/s,y+(v-y)*i/s);
}
function path(c,...p){for(let i=2;i<p.length;i+=2)line(c,p[i-2],p[i-1],p[i],p[i+1])}
function poly(c,...p){
  let hi=-200,lo=200;
  for(let i=1;i<p.length;i+=2){hi=max(hi,p[i]);lo=min(lo,p[i])}
  for(let y=round(lo);y<hi;y++){
    cuts.length=0;
    const z=y+.3;
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      if((p[i+1]>z)===(p[j+1]>z))continue;
      const x=ox+flip*round(p[i]+(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1]));
      let k=cuts.length;
      while(k&&cuts[k-1]>x){cuts[k]=cuts[k-1];k--}
      cuts[k]=x;
    }
    const a=(oy+y)*W;
    for(let i=0;i+1<cuts.length;i+=2)buf.fill(c,a+cuts[i],a+cuts[i+1]+1);
  }
}
function oval(c,x,y,w,h=w){
  const a=round(x),b=round(y);
  for(let i=-h;i<=h;i++){
    const l=round(w*sqrt(1-i*i/(h*h)));
    box(c,a-l,b+i,l*2+1);
  }
}
function local(x,y,sign,fn){
  const a=ox,b=oy;
  ox+=flip*round(x);oy+=round(y);flip*=sign;fn();
  ox=a;oy=b;flip*=sign;
}
function ball(p,x,y,w,h=w){
  oval(ink,x,y,w+1,h+1);oval(p[1],x,y,w,h);
  oval(p[2],x,y-1,w,h-1);oval(p[3],x-1,y-h*.3,max(1,w-2),max(1,h-3));
  box(p[4],x-w*.48,y-h*.57,max(1,round(w*.52)),2);dot(p[5],x-w*.55,y-h*.54);
}
function pin(p,x,y){
  box(ink,x-2,y-2,5,5);box(p[2],x-1,y-1,3,3);
  box(p[4],x-1,y-1,2,2);dot(p[5],x-1,y-1);
}
function cross(p,x,y,n=4){
  box(p[3],x-n,y,2*n+1);box(p[3],x,y-n,1,2*n+1);
  box(p[4],x-1,y-1,3,3);dot(white,x,y);
}
// Jointed bar, lit along its upper or outer edge.
function pipe(p,x,y,u,v,r=2){
  const steep=abs(u-x)<abs(v-y),dx=steep?1:0,dy=steep?0:1;
  for(let j=-r-1;j<=r+1;j++){
    const col=abs(j)>r?ink:p[j===-r?4:j===r?1:j<0?3:2];
    line(col,x+dx*j,y+dy*j,u+dx*j,v+dy*j);
  }
}
function shard(p,x,y,u,v,r){
  const d=Math.hypot(u-x,v-y)||1,a=(v-y)*r/d,b=(x-u)*r/d;
  const left=[x+a,y+b],right=[x-a,y-b];
  poly(p[1],...left,u,v,...right,x-(u-x)*.2,y-(v-y)*.2);
  poly(p[3],...left,u,v,x,y);
  poly(p[2],...right,u,v,x,y);
  line(p[5],...left,u,v);line(p[4],x,y,u,v);line(p[0],...right,u,v);
}
function wing(p,x,y,w,h){
  poly(p[1],x,y,x-w*1.15,y-h,x-w*.88,y-1,x-w*.58,y+6,x-6,y+7);
  for(let j=0;j<4;j++)shard(p,x-j*3,y-j*2,x-w*(.55+.16*j),y-h*(.26+.24*j)+5-j*2,4);
}
function lens(p,x,y,r){
  oval(ink,x,y,r+2,r+2);oval(p[1],x,y,r,r);
  oval(p[3],x+1,y,r-1);oval(p[4],x+2,y-1,max(1,r-2));dot(white,x+2,y-2);
}
function visor(p,x,y,w){
  box(ink,x-2,y-2,w+4,6);box(p[2],x-1,y-1,w+2,4);
  box(p[3],x,y,w,2);box(p[5],x+2,y,w-3,1);
  line(ink,x-1,y-2,x+3,y);dot(p[5],x+w,y-1);
}

// Movement, anticipation and recoil are sampled once and shared by child joints.
let id,p,q,age,wave,stride,press,snap,walk,cast,jolt,down;
function boot(a,x,y,s){
  pipe(a,x-3,y-10,x,y-4,s);
  box(ink,x-s-1,y-5,s*2+6,6);box(a[2],x-s,y-5,s*2+2,5);
  box(a[3],x-s+1,y-4,s*2+4,3);box(a[4],x+1,y-3,s+3);dot(white,x+s+3,y-3);
}
function gun(a,b,x,y,len,s=3){
  box(ink,x-4,y-s-1,len+7,s*2+4);box(jet[2],x,y-s,len,s*2+1);
  box(steel[4],x-1,y-s,len);box(a[2],x-3,y-s+1,len-7,s+1);
  box(a[4],x,y-s+2,len-9);box(jet[0],x+len-6,y-1,7,2);
  box(ink,x+len-4,y-s-2,6,s*2+5);box(a[3],x+len-3,y-s,5,s*2-2);
  box(white,x+len-2,y-s,4);box(b[4],x+len-1,y,4,2);
  for(let k=0;k<3;k++)box(b[4],x+1+k*3,y+1,2,1);
  if(cast)cross(b,x+len+3,y,3+round(wave));
  if(snap>.4)shard(b,x+len+3,y,x+len+13,y,3);
}
function shield(a,b,x,y,r){
  local(x,y,1,()=>{
    poly(ink,-r,-14,1,-21,r+2,-17,r+3,9,0,20,-r,13);
    poly(a[2],-r+1,-13,1,-20,r,-16,r+2,8,0,18,-r+1,12);
    poly(a[3],-1,-18,1,-20,r,-16,r+1,8,0,15);
    path(a[5],-r+1,-13,1,-20,r,-16);path(a[4],-1,-17,0,16);
    path(ink,-r+1,6,0,12,r,4);path(b[3],-r+1,4,0,10,r,2);
    path(b[5],-r+1,3,0,9,r,1);
    shard(b,0,-10,0,6,r-2);lens(b,0,-4,3);pin(a,0,14);
  });
}
function hood(a,b,x,y,dark){
  ball(a,x,y,9,9);
  poly(a[3],x-9,y-1,x-1,y-12,x+8,y-6,x+11,y-2);
  poly(ink,x-3,y-4,x+4,y-7,x+10,y-2,x+7,y+8,x+1,y+7,x-2,y+3);
  path(a[4],x-6,y+6,x-3,y-4,x+4,y-7,x+9,y-3);
  if(!dark){
    poly(ivory[3],x-2,y-3,x+4,y-6,x+9,y-1,x+8,y+4,x+6,y+4,x+6,y+7,x+1,y+6,x-1,y+2);
    path(white,x,y-3,x+4,y-5,x+7,y-2);
    box(ink,x,y-1,4,4);box(ink,x+6,y-1,3,3);
    box(ink,x+4,y+3,2);box(ink,x+2,y+5,1,2);dot(ink,x+4,y+6);
  }
  path(b[4],x+1,y-1,x+3,y);box(b[4],x+7,y-1,2);dot(white,x+3,y);
}
function hat(a,x,y){
  poly(ink,x-17,y,x-10,y+1,x-7,y-9,x+5,y-8,x+9,y,x+15,y-3,x+12,y+3,x-12,y+4);
  poly(a[2],x-9,y+1,x-6,y-8,x+4,y-7,x+8,y,x+14,y-2,x+11,y+2,x-10,y+3,x-15,y);
  line(a[4],x-6,y-8,x+4,y-7);line(rust[4],x-8,y-2,x+6,y-3);
  path(a[5],x-15,y,x-8,y+2,x+9,y+1,x+14,y-2);
}
function soldier(){
  const guard=id===3||id===29,cult=id===24||id===25||id===27,scout=id===17,ronin=id===20,ace=id===22,voided=id>=28;
  const suit=voided?ivory:cult?red:scout?ice:ace?rust:ronin?jet:steel;
  const barrel=guard||cult||voided||ronin?0:scout?27:ace?18:19;
  const lean=round(1+snap*6-press*4+walk*2-jolt),crouch=round(1+abs(stride)*2+press*3+down+wave*.75);
  const hip=-19+crouch,neck=hip-14;
  if(cult||ronin||ace||voided||scout){
    const a=id===25?violet:id===27?ivory:cult?red:scout?ivory:ronin?red:ace?rust:violet;
    const tip=-20+wave*3-walk*3;
    poly(a[0],lean,neck-1,tip,hip+11,tip+8,hip+9,-8,hip+15,8,hip+11,8,neck+4);
    poly(a[2],lean-4,neck,tip,hip+11,tip+8,hip+7,-7,hip+12,1,hip+10,6,neck+4);
    path(a[4],tip,hip+11,lean-7,neck+4,lean-5,neck);
    if(ronin||ace)shard(red,lean-4,neck,tip-9,neck-5+wave*4,3);
  }
  for(const side of [1,-1]){
    const x=side*7+side*stride*9,y=-1+min(0,side*cos(age*.32))*6*walk;
    const knee=side*4+3+side*stride*6;
    pipe(jet,side*4,hip,knee,y-9,3);
    boot(side<0?suit:jet,x,y,3);ball(side<0?suit:jet,knee,y-10,3);
  }
  poly(ink,-7,hip+2,lean-9,neck+1,lean+6,neck-2,lean+10,neck+3,7,hip+3);
  poly(suit[2],-6,hip+1,lean-8,neck+2,lean+7,neck,lean+8,neck+6,6,hip+2);
  poly(suit[3],lean+1,neck+2,lean+6,neck,lean+7,neck+5,4,hip-2);
  path(p[4],lean-6,neck+3,3,neck+7,lean+8,neck+2);
  box(ink,-6,hip-1,14,4);box(sun[3],1,hip-1,4,3);
  if(guard)box(suit[1],lean-13,neck-3,7,15);
  if(cult||ace||voided){
    hood(ace?jet:voided?steel:id===25?violet:id===27?ivory:red,q,lean+2,neck-8,voided||id===24||id===27);
    if(ace)hat(rust,lean+2,neck-12);
    if(id===27){
      halo(sun,lean+1,neck-18,13,6,age*.045);
      shard(red,lean+1,neck-15,lean+1,neck-25,5);
      lens(red,lean+5,neck-8,4);
    }else if(id===25||voided){
      const crown=voided?ivory:violet;
      for(let k=-1;k<=1;k++)shard(crown,lean+1+k*5,neck-14,lean+1+k*8,neck-24+abs(k)*3,3);
      pin(p,lean+1,neck-15);
    }
  }else{
    const x=lean+2,y=neck-9;
    ball(suit,x,y,8,8);box(ink,x-6,y,15,8);box(suit[1],x-4,y+1,13,5);
    visor(q,x,y,9);pin(p,x-5,y);
    if(ronin){
      poly(rust[1],x-15,y,x-1,y-10,x+14,y-2,x+9,y+1,x-12,y+2);
      shard(sun,x-6,y-2,x,y-10,4);path(sun[4],x-15,y,x-1,y-10,x+13,y-2);
      line(ivory[4],x-14,y+1,x+12,y-1);
    }else{
      box(p[3],x-6,y-5,15,3);box(p[5],x-2,y-5,10);
      box(p[2],x-8,y-2,19,2);box(white,x+2,y-2,9);
      if(scout)lens(red,x+5,y+1,3);
      else pipe(jet,x-7,y-2,x-8,y-10,1);
    }
  }
  const arm=round(lean+11+snap*8-press*4),hand=neck+6-round(press*4);
  pipe(jet,lean+4,neck+4,arm+1,hand,2);
  if(barrel){
    gun(scout?steel:ace?rust:jet,p,arm-1,hand-2,barrel);
    if(scout)gun(ice,red,arm+3,hand-8,10,2);
    if(ace)pin(sun,arm+4,hand);
  }else if(guard)shield(suit,p,arm+4,hand,9);
  else if(id===24){
    for(let k=0;k<6;k++)pin(steel,arm+k*3,hand+sin(k*.62)*6-k*press);
    const rx=arm+18,ry=hand-6*press;
    ball(jet,rx,ry,6);for(let k=0;k<4;k++)shard(steel,rx,ry,rx+cos(k*1.57)*11,ry+sin(k*1.57)*11,3);
    lens(red,rx,ry,3);
  }else if(ronin||id===31){
    const x=arm+24-round(press*21),y=hand-15-round(press*12)+round(snap*20);
    pipe(jet,arm-6,hand+6,arm+2,hand-2,1);shard(id===31?violet:ivory,arm,hand,x,y,3);
    pipe(sun,arm-3,hand-3,arm+4,hand+3,1);
    if(id===31)shard(violet,x,y,x-10,y-11,5);
  }else{
    pipe(sun,arm,hip+15,arm+1,neck-12,1);ball(sun,arm+1,neck-13,6);
    lens(p,arm+1,neck-13,4);shard(p,arm+1,neck-17,arm+1,neck-24,3);
  }
  const elbow=lean-6+stride*2,ey=neck+12;
  pipe(suit,lean-6,neck+3,elbow,ey,3);pipe(suit,elbow,ey,barrel?arm:arm-5,hand+4,2);
  ball(jet,barrel?arm:arm-5,hand+4,3);ball(guard?steel:p,lean-6,neck+3,guard?7:5,5);
  if(cult||voided)pin(sun,lean-6,neck+3);
}
function paws(span,hip,suit,width=3){
  for(let side of [1,-1])for(let k of [-1,1]){
    const x=k*span+side*stride*7*k+side*3,y=-1+min(0,side*cos(age*.32)*k)*5*walk;
    const u=k*span+k*side*stride*2-4,v=(hip+y)*.5;
    const a=side===1?jet:suit;
    pipe(a,k*span,hip,u,v,width);pipe(a,u,v,x,y-3,width-1);
    box(a[1],x-width,y-4,width*2+5,5);box(a[3],x-width,y-4,width*2+4,3);
    box(a[5],x+2,y-4,width);
  }
}
function beast(){
  const ram=id===16,mole=id===7;
  const h=round((ram?-22:-19)+abs(stride)*2+press*4+down);
  const u=round(2+snap*8-press*4-jolt);
  paws(10,h,ram?ice:steel);
  local(u,h,1,()=>{
    shard(p,-10,-3,-25,-17+wave*5,3);
    if(!mole)shard(p,-22,-14+wave*5,-30,-8+wave*3,2);
    ball(ram?ice:mole?rust:jet,0,-4,15,9);
    for(let k=0;k<3;k++)shard(p,-10+5*k,-9,-18+k*6,-17-k*2,3);
    line(p[4],-9,-2,5,0);line(p[3],-8,0,4,3);
    if(mole){
      ball(rust,-6,-15,8,8);
      for(let i=-1;i<2;i++)pipe(red,-8+i*5,-11,-10+i*5,-23,1);
      cross(amber,-9,-27);
    }
    const a=ram?ivory:mole?rust:jet,y=-11+wave*2-snap*4;
    ball(a,12,y,mole?11:9,9);
    shard(a,10,y-5,2,y-16,4);
    if(!mole)shard(a,16,y-5,15,y-17,4);
    poly(a[3],12,y+1,25,y+2,23,y+7,11,y+8);
    path(ink,24,y+6,16,y+5,12,y+4);box(ink,22,y+2,4,3);
    for(let j=0;j<3;j++)shard(ivory,14+j*3,y+5,15+j*3,y+8+snap*3,1);
    visor(mole?amber:p,14,y-3,7);
    if(ram){ball(ice,8,y-3,8);ball(steel,9,y-2,5);shard(ice,6,y-6,0,y-20,4)}
    if(mole){ball(sun,12,y-6,11,6);box(sun[3],3,y-4,23,3);lens(amber,17,y-8,4)}
    pin(p,5,y+2);
  });
}
function wheels(a,y){
  box(ink,-19,y-5,39,12);box(jet[2],-19,y-4,38,8);
  for(let i=-1;i<=1;i++){
    const x=12*i;
    ball(jet,x,y,5);ball(a,x,y,3);line(a[1],x,y,x+3*cos(walk*age*.45),y+3*sin(walk*age*.45));
  }
  for(let i=-3;i<4;i++)box(steel[3],i*5+round(age*walk*.75)%5-3,y+5,3);
}
function machine(){
  const bore=id===4,train=id===21,mag=id===11;
  const h=-20+round(wave+press*3+down);
  if(mag)paws(8,h,steel);
  else wheels(jet,-6);
  local(round(-jolt+snap*3),h,1,()=>{
    ball(p,0,-1,17,9);
    box(ink,-17,3,33,5);box(steel[3],-15,3,28,3);
    for(let i=-3;i<3;i++)line(jet[0],i*5,5,i*5+2,3);
    if(bore){
      for(let i=0;i<3;i++)ball(i===2?sun:rust,-12+8*i,-6,7,9+i*2);
      const x=11+snap*5;
      shard(steel,x,-6,x+21,-6,8);
      for(let i=0;i<4;i++)line(jet[1],x+3+i*4,-12+i*2,x+i*4,-1-i);
      lens(red,6,-10,4);
    }else if(mag){
      pipe(jet,-9,-4,-3,-26,4);pipe(p,-4,-26,17,-23,3);
      pin(amber,-4,-26);line(steel[4],-11,-3,-5,-20);
      const x=17+snap*9,y=-10-press*5;
      pipe(jet,17,-23,x,y-5,1);
      ball(red,x,y,8);box(ink,x-3,y,7,10);box(steel[4],x-7,y+5,4,5);box(steel[4],x+4,y+5,4,5);
      visor(cyan,-11,-4,11);
    }else{
      ball(train?jet:rust,-4,-12,12,8);
      if(train){
        box(ink,-15,-23,14,16);box(sun[2],-13,-21,10,12);box(cyan[3],-11,-19,8,6);
        box(steel[4],-16,-24,17,2);
        for(let j=0;j<2;j++)gun(steel,amber,4-j*2,-7-j*7,15,2);
        for(let i=0;i<3;i++)line(sun[3],15-i*4,0,22-i*4,9);
      }else{
        gun(jet,amber,4,-13,20,4);ball(steel,-5,-12,6);lens(red,-4,-12,4);
        box(sun[3],-12,-4,18,3);for(let i=0;i<3;i++)line(jet[0],-10+i*5,-2,-8+i*5,-4);
      }
    }
  });
}
function flight(){
  const ray=id===2,wasp=id===10,moth=id===14,owl=id===18;
  const a=ray?blue:wasp?sun:moth?pink:owl?ivory:jet;
  const flap=sin(age*.32),height=round(flap*10+18-press*8);
  local(snap*9-jolt,-25+wave*2+down,1,()=>{
    wing(p,0,0,22,height*.7);
    if(moth){
      for(const k of [1,-1])for(const h of [1,-1]){
        const x=k*14+1,y=h*10-5;
        ball(violet,x,y,h<0?9:7,9+round(2*flap));
        ball(pink,x,y,6,6);lens(cyan,x,y,3);
        shard(pink,x,y,x+k*9,y+h*16,3);
      }
      ball(steel,0,1,6,10);ball(ivory,1,-4,7);visor(violet,0,-4,7);
      for(const k of [-1,1])path(white,1,-7,k*6,-16,k*10,-18);
    }else if(ray){
      path(cyan[3],-8,3,-21,9,-33,wave*5+8,-41,wave*6+2);
      ball(blue,0,0,19,8);shard(cyan,12,-1,27,2,6);
      shard(blue,-4,-1,-26,height,7);shard(cyan,-1,2,-26,height,4);
      shard(cyan,-6,-4,-21,-height,5);
      lens(p,9,1,5);for(let k=0;k<3;k++)line(p[4],-10+4*k,-4,-8+4*k,1);
    }else if(wasp){
      shard(steel,-13,1,-31,-2,3);ball(sun,-8,0,12,8);
      for(let i=-2;i<=0;i++)pipe(jet,i*5-6,-6,i*5-10,5,1);
      shard(ice,0,-3,-24,-height-1,7);shard(cyan,0,-3,-9,-height-3,5);
      for(let i=0;i<3;i++)path(steel[2],i*4,4,-6+i*4,10,-2+i*4,17);
      ball(jet,9,-1,8);lens(amber,13,-2,5);
      gun(jet,amber,6,7,14,2);
    }else{
      for(let k=-1;k<=1;k++)shard(a,-11,4,-25+k*4,16-k*7,4);
      ball(a,0,2,10,12);ball(owl?ice:red,4,6,6,8);
      wing(p,-1,1,27,height+1);
      for(let i=0;i<2;i++)path(sun[4],i*6,10,i*6,15,i*6+3,17);
      const h=owl?ice:ivory;
      ball(h,10,-7,9,9);shard(a,5,-11,0,-21,3);shard(a,14,-11,18,-20,3);
      shard(sun,15,-6,22,-2,4);visor(owl?cyan:red,7,-9,11);
      if(!owl){ball(jet,2,14,7);lens(amber,4,14,4)}
    }
  });
}
function botany(){
  const spider=id===6,mantis=id===13,cap=id===12;
  const y=-21+wave*1.3+press*4+down;
  if(spider||mantis){
    const v=mantis?-22:-17;
    for(let k of [-1,1])for(let n=0;n<3;n++){
      const f=sin(age*.32+n*2)*walk*k;
      const x=k*(12+n*5)+stride*6,h=v-4-n*3+f*5;
      pipe(jet,0,v,x,h,2);shard(mantis?mint:steel,x,h,x+k*7+f*4,-1+min(0,f*5),3);
      pin(p,x,h);
    }
  }else{
    for(let k of [-1,1]){
      const x=k*11+stride*5;
      shard(mint,0,y+5,x+4*k,-1,5);shard(leaf,0,y+9,x*1.5,-10-wave*4,4);
    }
  }
  local(snap*7-jolt,y,1,()=>{
    if(spider){
      ball(jet,-6,-2,10,11);
      for(let i=-1;i<2;i++)shard(mint,-5+i*5,-8,-8+i*9,-22+i*2,4);
      ball(steel,7,0,9,7);visor(mint,6,-2,10);
      shard(steel,12,3,17,12,3);shard(steel,6,4,10,10,2);
    }else if(mantis){
      pipe(mint,-6,3,3,-13,3);ball(leaf,5,-15,8,6);
      path(leaf[4],6,-19,-1,-29,-5,-30);path(leaf[4],9,-19,9,-29,13,-32);
      visor(red,4,-16,9);
      for(let k=1;k>=0;k--){
        const x=8-k*10+snap*13,y=-4+8*k;
        pipe(mint,1,-6,x,y,2);pipe(leaf,x,y,x+8,y-9,2);
        shard(leaf,x+8,y-10,x+15+snap*5,y+6-press*8,4);
      }
    }else if(cap){
      ball(ivory,0,3,9,13);
      oval(mint[1],0,-8,17,12);oval(mint[2],0,-10,16,11);oval(mint[3],0,-12,14,9);
      for(let j=-1;j<=1;j++)oval(white,j*10,-16+4*j*j,3,2);
      box(mint[4],-17,-7,35,3);box(ink,-6,-1,14,7);lens(mint,3,2,3);
      box(ivory[4],-5,6,10,6);box(red[3],-1,6,2,6);box(red[3],-3,8,6,2);
    }else{
      pipe(mint,0,15,3,-13,4);
      for(let k=0;k<6;k++){
        const u=k*TAU/6+wave*.18;
        ball(k%2?pink:red,3+11*cos(u),-10+11*sin(u),7);
      }
      ball(jet,3,-10,11,10);lens(amber,5,-12,6);
      for(let i=0;i<4;i++)shard(ivory,-2+i*4,-5,i*4,-1,2);
      shard(leaf,-1,12,-19,0,6);shard(mint,1,12,17,2,6);
    }
  });
}
function halo(a,x,y,w,h,phase){
  for(let j=0;j<48;j++){
    const u=TAU*j/48+phase;
    if(j%8===7)continue;
    line(a[j%8<3?4:3],x+w*cos(u),y+h*sin(u),x+w*cos(u+TAU/48),y+h*sin(u+TAU/48));
    if(!(j%8))pin(a,x+w*cos(u),y+h*sin(u));
  }
}
function orbit(){
  const geode=id===5,coal=id===8,blub=id===19,lamp=id===26,leech=id===28;
  if(coal||leech){
    for(let k of [-1,1])boot(coal?steel:violet,k*7+k*stride*6,-1+min(0,cos(age*.32)*walk*k)*5,3);
  }
  local(snap*6-jolt,-23+wave*2.2+min(2,down),1,()=>{
    if(geode){
      halo(violet,0,0,22,9,age*.04);
      for(let k of [-1,1])shard(violet,0,1,0,k*22,10);
      for(let k=0;k<3;k++){
        const u=TAU*k/3+age*.06;
        shard(pink,cos(u)*19,8*sin(u),cos(u)*21,8*sin(u)-11,4);
      }
      lens(pink,2,0,7);
    }else if(coal||blub||leech){
      for(let k=0;k<8;k++){
        const u=TAU*k/8+wave*.23;
        shard(p,8*cos(u),8*sin(u),21*cos(u),20*sin(u),3);
      }
      ball(coal?jet:blub?blue:violet,0,3,16,14);
      if(blub){
        oval(blue[2],1,13,18,8);oval(ice[3],1,10,16,7);
        for(let k=-1;k<2;k++)shard(ice,k*6,-6,k*11,-19+abs(k)*6,4);
      }
      if(blub)for(let k=-1;k<=1;k++)box(ice[4],-3+k*9,10+abs(k),5,2);
      if(coal){pipe(steel,-4,-10,-5,-16,2);path(sun[3],-5,-16,1,-20,6,-19);cross(amber,6,-19,5)}
      if(leech){
        oval(ink,5,6,12,11);
        for(let k=0;k<8;k++){
          const u=TAU*k/8+age*.12;
          shard(ivory,5+10*cos(u),6+10*sin(u),5+4*cos(u+.3),6+4*sin(u+.3),3);
        }
        lens(violet,6,5,3);
      }else{visor(blub?cyan:amber,-5,-1,17);pin(p,4,8)}
    }else if(lamp){
      for(let k of [-1,1])wing(sun,0,-9,k*16,14-wave*4);
      ball(sun,0,-3,12,11);lens(red,0,-3,8);cross(amber,2,-3,5);
      for(let k=-1;k<=1;k++)shard(red,k*6,8,k*7+wave*3,20-abs(k)*4,3);
      box(amber[4],-11,6,22,2);halo(sun,0,-18,10,3,age*.04);
    }else{
      halo(cyan,0,0,19,19,age*.04);
      for(let k=0;k<3;k++){
        const u=k*TAU/3-age*.07;
        shard(steel,13*cos(u),13*sin(u),24*cos(u+.4),24*sin(u+.4),5);
      }
      ball(steel,0,0,13,11);lens(cyan,3,0,9);oval(ink,6,0,3,6);dot(white,7,-4);
    }
  });
}

// Warden rigs. Each has moving outer parts, a readable silhouette and
// a high-contrast energy source centered near the actual impact target.
function whale(){
  const h=round(-43+wave*3+down);
  local(snap*7-jolt,h,1,()=>{
    const tail=round(sin(age*.16)*9);
    shard(blue,-23,0,-61,tail,10);
    for(let k of [1,-1])shard(steel,-51,tail,-70,tail+22*k,8);
    shard(blue,-8,-9,-24,-35,11);shard(cyan,-8,-13,-22,-33,5);
    ball(steel,0,0,39,19);ball(blue,5,-3,37,16);
    path(ice[4],-23,-10,-11,-15,7,-16,14,-13,36,-12);
    path(blue[1],-26,-7,-12,-13,6,-14,14,-10,34,-10);
    for(let j=-3;j<=3;j++)line(cyan[3],-4+j*4,-11,-5+j*4,-7);
    poly(jet[1],-33,-5,-6,0,21,-3,43,-4,39,7,20,12,-17,9);
    path(steel[3],-33,-5,-6,0,21,-3,42,-4);
    for(let i=0;i<10;i++)line(ice[3],-9+i*5,4,-8+i*5,8);
    for(let j=0;j<2;j++)gun(steel,cyan,-6+j*11,-19-j*5,17,2);
    lens(cyan,21,-5,8);visor(cyan,26,-7,13);
    gun(jet,cyan,19,10,24,4);
    shard(steel,-5,5,-36,27+tail*.5,10);
    shard(blue,-5,6,-35,27+tail*.5,7);
    ball(jet,-14,4,12,12);lens(cyan,-14,4,8);cross(ice,-14,4,7);
    for(let i=0;i<3;i++)shard(cyan,-10+7*i,15,-14+i*7,26+wave*4,3);
  });
}
function crusher(){
  for(let k of [-1,1])for(let i=0;i<3;i++){
    const x=k*(19+10*i)+stride*5,h=-27+i*4+walk*4*sin(age*.32+i*2);
    pipe(jet,0,-32,x,h,4);shard(violet,x,h,x+k*9,-1+min(0,stride*5*k),6);
    ball(rust,x,h,5);
  }
  local(snap*4-jolt,-36+wave*2+down,1,()=>{
    for(let k=-2;k<=2;k++)shard(violet,k*7,-10,10*k,-51+abs(k)*5,8);
    ball(violet,0,-2,26,19);ball(jet,3,1,25,14);
    for(let k=0;k<5;k++)line(steel[2],k*4-4,11,k*4-2,6);
    for(let k=0;k<3;k++)lens(amber,k*10-6,1,4);
    for(let k of [1,-1])local(k*(36+snap*7),-6+k*(wave*5+press*6),k,()=>{
      pipe(steel,-20,8,1,0,5);
      ball(rust,2,0,11);
      shard(rust,4,-5,23,-21+press*6,8);shard(rust,8,4,25,10-press*8,8);
      shard(amber,9,-7,15,-10,4);shard(ivory,8,2,15,3,4);
      pin(sun,-3,1);line(amber[4],5,-8,12,-16);
    });
    shard(pink,3,-15,2,-36,6);lens(pink,3,-14,6);
  });
}
function bootsHeavy(a){
  for(let k of [1,-1]){
    const x=k*12+stride*8*k;
    pipe(jet,k*7,-34,x,-13,6);boot(a,x,-1+min(0,cos(age*.32)*walk*k)*7,6);
    ball(a,x,-14,7,6);pin(sun,x,-14);
  }
}
function furnace(){
  bootsHeavy(rust);
  local(snap*7-jolt,-45+wave*2+down+abs(stride)*3,1,()=>{
    for(let k of [-1,1]){
      box(ink,k*17-6,-33,12,31);box(jet[2],k*17-4,-34,8,29);box(amber[3],k*17-5,-31,10,2);
      box(steel[4],k*17-5,-34,10,2);
      for(let j=0;j<2;j++)shard(amber,k*17+j*4,-35,k*16-4+j*6,-43+j*5+wave*4,2);
    }
    ball(rust,0,-1,21,23);ball(jet,2,-1,18,17);
    lens(amber,2,0,14);
    for(let i=-2;i<=2;i++)pipe(jet,2+i*5,-10,2+i*5,10,1);
    for(let i=-2;i<2;i++)box(amber[3+Number(i===1)],4+i*5,-9,2,18);
    box(amber[4],-8,-6,20);box(amber[3],-8,3,20);
    ball(jet,5,-23,11);visor(amber,0,-24,14);
    for(let k of [1,-1]){
      const x=k*27+snap*10,y=11+wave*4*k-press*6;
      ball(rust,k*22,-11,13);pin(sun,k*23,-15);
      pipe(steel,k*21,-9,x,y,7);
      ball(jet,x,y,11,12);ball(rust,x,y,10,7);
      for(let i=-1;i<=1;i++)pipe(jet,x+i*5,y+3,x+i*5+3,y+10,2);
      line(amber[4],x-7,y-1,x+7,y-1);
    }
  });
}
function queen(){
  for(let k of [-1,1])for(let j=0;j<2;j++){
    const x=k*(26+j*18+wave*5),y=-23+j*13+wave*4;
    pipe(mint,0,-15,x*.4,y,5);
    pipe(mint,k*14,-19,x,y,3);shard(leaf,x,y,x+9*k,-1,5);
    shard(mint,k*19,-17,x+6*k,-39+wave*4,6);
  }
  const x=snap*10+wave*4-jolt,y=-56+press*6+down;
  pipe(mint,0,-7,x,y,8);
  for(let k=0;k<3;k++){
    shard(leaf,2,-9-k*10,26+wave*4,-18-k*11,6);
    shard(mint,-2,-9-k*10,-27+wave*4,-30-k*9,6);
  }
  local(x,y,1,()=>{
    for(let i=0;i<9;i++){
      const u=i*TAU/9+wave*.28;
      shard(i%2?red:pink,cos(u)*13,sin(u)*13,cos(u)*38,sin(u)*36,10);
      ball(i%2?pink:red,cos(u)*17,sin(u)*16,8);
    }
    ball(ivory,2,0,18,15);ball(jet,2,2,16,13);
    for(let j=-2;j<=2;j++)for(let k of [-1,1])
      shard(ivory,2+5*j,k*9+2,2+j*4,k*(5+press*4)+2,2);
    for(let j=-1;j<=1;j++)shard(sun,j*8,-9,j*13,-26+4*abs(j),5);
    lens(amber,3,-9,7);cross(sun,3,-9,5);
  });
}
function mammoth(){
  const y=-35+wave*2+press*4+abs(stride)*3+down;
  paws(19,y,ice,7);
  local(snap*8-jolt,y,1,()=>{
    shard(ice,-24,-8,-44,-27+wave*5,5);
    ball(blue,-5,-9,29,23);
    for(let i=0;i<4;i++){
      const x=-25+i*6;
      path(ice[3],x,-16,x+2,-12,x,-8);
      path(ice[2],x+1,-16,x+4,-12,x+1,-8);
    }
    for(let i=0;i<5;i++){
      shard(ice,-25+i*8,-23,-33+i*10,-45-(i%3)*5,7);
      shard(ice,i*8-27,-3,i*8-30,14+(i%3)*4,5);
    }
    ball(steel,17,-12,22,22);ball(ice,22,-13,20,21);
    ball(blue,5,-13,13,15);lens(cyan,4,-13,7);
    visor(jet,23,-16,16);visor(cyan,27,-15,12);
    for(let i=0;i<3;i++)shard(ice,17+i*6,-26,9+i*9,-43,4);
    pipe(ice,36,-11,40,15,5);pipe(ice,40,15,51,8-snap*14,4);
    for(let j of [1,-1]){
      const x=24+9*j,h=-2+4*j;
      pipe(ivory,x,h,33+9*j,h+10,3);pipe(ivory,33+9*j,h+10,47+9*j,h+6,3);
      shard(ivory,47+9*j,h+6,53+9*j,h-11,4);
    }
    for(let k=-1;k<=1;k++)line(white,37,k*5,45,k*5-1);
  });
}
function conductor(){
  bootsHeavy(jet);
  local(snap*7-jolt,-48+wave*2+down,1,()=>{
    for(let k=0;k<5;k++){
      const x=-13-k*4+wave*4;
      shard(k%2?red:rust,-6,-12,x-18,26-k*9,9);
    }
    poly(jet[1],-11,-13,13,-13,9,19,25,36,10,31,-3,21,-19,35,-25,28);
    poly(rust[3],-10,-17,12,-10,1,10);
    for(let i=0;i<3;i++)pipe(sun,-8,-6+i*6,9,-2+i*6,1);
    box(ink,-11,11,23,6);pin(sun,2,13);
    hood(jet,3,-24,false);
    poly(jet[3],-9,-31,5,-35,13,-31,13,-17,6,-13,-6,-20);
    poly(ivory[3],0,-31,12,-30,13,-20,11,-20,10,-14,5,-15,1,-19);
    box(ink,4,-19,8,2);box(jet[1],7,-18,1,4);
    hat(jet,3,-30);pin(sun,1,-32);
    visor(amber,5,-25,7);
    shard(red,-3,-13,-44,-19+wave*6,6);
    for(let k of [1,-1]){
      const x=24+snap*10-press*4,y=1-k*8+wave*2;
      const sx=k*12;
      pipe(rust,sx,-7,sx-5,y+10,5);pipe(steel,sx-5,y+10,x,y,4);
      ball(jet,x,y,6);gun(k>0?sun:steel,amber,x,y-4,26,4);
      box(sun[3],x+2,y-13,11,4);box(sun[4],x+1,y-13,10,2);pin(rust,x+5,y-3);
      ball(rust,sx,-9,8);pin(sun,sx,-9);
    }
  });
}
function seraph(){
  local(snap*4-jolt,-45+wave*3+down,1,()=>{
    halo(sun,2,-19,18,18,age*.04);
    for(let k of [-1,1]){
      local(8*k,-5,-k,()=>{
        for(let j=0;j<3;j++)wing(j===1?red:ivory,0,j*6,43-j*6,30-j*19+wave*8);
        for(let j=0;j<4;j++)pin(amber,-7-j*6,-7+j*3+wave*2);
      });
    }
    for(let i=-2;i<=2;i++)shard(i%2?red:jet,i*4,-1,i*10+wave*5,41-abs(i)*4,7);
    ball(red,1,-3,12,18);hood(ivory,2,-20,true);
    for(let j=-1;j<=1;j++)shard(sun,j*6,-25,j*11,-38+abs(j)*4,3);
    pin(red,2,-25);
    lens(amber,2,-2,7);
    shard(ivory,3,-19,5,-9,6);visor(amber,2,-21,7);
    const x=25+snap*10-press*6;
    pipe(ivory,-10,-7,5,12,4);pipe(red,5,12,x,3,3);
    pipe(sun,x-4,35,x+4,-35,2);ball(jet,x,3,5);
    shard(red,x+3,-31,x+23,-16,6);shard(ivory,x+23,-16,x+21,10,5);
    shard(red,x+3,-31,x-15,-39,5);lens(amber,x+4,-31,5);
  });
}
function ark(){
  local(-jolt+snap*4,-50+wave*3+down,1,()=>{
    halo(violet,0,0,42,42,age*.03);halo(cyan,0,0,39,39,-age*.03);
    for(let k=0;k<8;k++){
      const u=k*TAU/8+age*.017,x=40*cos(u),y=38*sin(u);
      const v=u+1.3+sin(age*.12+k)*.8;
      const z=x+18*cos(v),h=y+11*sin(v);
      pipe(jet,14*cos(u),14*sin(u),x,y,4);pipe(steel,x,y,z,h,2);
      pin(cyan,x,y);shard(violet,z,h,z+15*cos(v+.3),h+9*sin(v+.3),5);
      pin(ice,z,h);
    }
    ball(jet,0,0,29,28);halo(cyan,0,0,24,24,-age*.05);
    for(let j=0;j<4;j++){
      const u=PI/2*j-age*.035;shard(ice,22*cos(u),22*sin(u),36*cos(u+.22),36*sin(u+.22),7);
    }
    lens(cyan,1,0,17);oval(jet[0],4,0,5,12);cross(ice,5,-5,4);
  });
}

const poses=[
  beast,soldier,flight,soldier, machine,orbit,botany,beast,
  orbit,machine,flight,machine, botany,botany,flight,botany,
  beast,soldier,flight,orbit, soldier,machine,soldier,flight,
  soldier,soldier,orbit,soldier, orbit,soldier,orbit,soldier,
  whale,crusher,furnace,queen,mammoth,conductor,seraph,ark
];
const cache=new Map();
const lit=new Map();
for(const bank of [steel,jet,ivory,sun,rust,red,pink,violet,blue,ice,cyan,mint,leaf,amber])
  for(let j=0;j<6;j++)lit.set(bank[j],j<2?ivory[3]:j===2?ivory[4]:white);
function draw(ctx,m,t=0){
  id=m.type;
  const boss=id>=32,a=list[id],fly=a.fly;
  // Eight running poses, twelve idle poses per rig. Reuse animation cells
  // across identical foes while bounding memory for an endless run.
  walk=+(abs(m.vx)>.22&&!m.stun&&!m.tell);
  cast=!!m.tell;
  press=cast?min(1,.35+.25*Math.floor((1-m.tell/(m.wind||50))*4)):0;
  snap=m.swing?min(1,Math.ceil(m.swing/2)/4):0;
  const flash=m.flash>0;
  jolt=m.stun||flash?3:0;down=jolt*1.3;
  const frame=Math.floor((m.age??t)/(walk||fly||cast?3:5))%(walk?8:12);
  const key=[id,frame,walk,press,snap,flash,jolt,cast,!!m.enraged].join('/');
  let canvas=cache.get(key);
  const w=boss?W:132,h=boss?H:80;
  if(canvas){
    cache.delete(key);
  }else{
    age=frame*(walk?TAU/.32/8:TAU/.32/6);
    wave=sin(TAU*frame/(walk?8:12));
    stride=walk*wave;
    p=palettes[id];q=cast||m.enraged?amber:p===sun||p===rust?cyan:p;
    buf.fill(0);ox=X;oy=Y;flip=1;
    poses[id]();
    if(cast&&frame%3!==0)cross(amber,boss?17:11,boss?-42:-24,3+round(press*4));
    if(cache.size>=144){
      const oldest=cache.keys().next().value;
      canvas=cache.get(oldest);cache.delete(oldest);
    }else canvas=document.createElement('canvas');
    if(canvas.width!==w){canvas.width=w;canvas.height=h}
    const g=canvas.getContext('2d'),im=g.createImageData(w,h),data=new Uint32Array(im.data.buffer);
    const start=(H-h)*W+(W-w)/2;
    for(let y=0;y<h;y++){
      let i=start+y*W;
      for(let x=0,j=y*w;x<w;x++,i++,j++){
        const c=buf[i];
        if(c)data[j]=flash?(lit.get(c)||c):c;
        else if(buf[i-1]||buf[i+1]||buf[i-W]||buf[i+W])
          data[j]=cast?red[3]:m.enraged?red[2]:ink;
      }
    }
    g.putImageData(im,0,0);
  }
  cache.set(key,canvas);
  ctx.drawImage(canvas,-w/2,H-Y-h);
}
window.MugenBeasts={list,draw};
})();
