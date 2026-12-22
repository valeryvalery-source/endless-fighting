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
// Mantles use the same shoulder and hip joints as the armor. The hem
// trails the stride, while the fasteners stay on the shoulder.
function mantle(a,lean,neck,hip){
  const tip=round(-21+wave*3-walk*4),edge=hip+11;
  poly(a[0],lean,neck-1,tip,edge,tip+8,edge-2,-8,edge+4,7,edge,8,neck+4);
  poly(a[2],lean-4,neck,tip,edge,tip+8,edge-4,-7,edge+1,1,edge-1,6,neck+4);
  poly(a[1],lean-3,neck+6,tip+6,edge-3,tip+10,edge-5,-6,edge+2,1,edge-1);
  poly(a[3],lean-6,neck+3,tip,edge-1,tip+4,edge-5,-8,hip+3);
  path(a[4],tip,edge,lean-7,neck+4,lean-5,neck);
  path(a[3],tip+4,edge-4,tip+8,edge-6,-8,edge-1,-5,edge-2);
  if(id===20||id===22){
    const y=neck-4+wave*4;
    poly(red[1],lean-3,neck-2,tip-11,y-2,tip-7,y+2,tip-12,y+4,tip+5,y+5,lean-4,neck+3);
    path(red[3],tip-10,y-1,tip+3,y+2,lean-4,neck-2);
    line(red[4],tip+1,y+1,tip+6,y+1);
  }
}
function soldier(){
  const guard=id===3||id===29,cult=id===24||id===25||id===27,scout=id===17,ronin=id===20,ace=id===22,voided=id>=28;
  const suit=voided?ivory:cult?red:scout?ice:ace?rust:ronin?jet:steel;
  const barrel=guard||cult||voided||ronin?0:scout?27:ace?18:19;
  const lean=round(1+snap*6-press*4+walk*2-jolt),crouch=round(1+abs(stride)*2+press*3+down+wave*.75);
  const hip=-19+crouch,neck=hip-14;
  if(cult||ronin||ace||voided||scout){
    const a=id===25?violet:id===27?ivory:cult?red:scout?ivory:ronin?red:ace?rust:violet;
    mantle(a,lean,neck,hip);
  }
  for(const side of [1,-1]){
    const x=side*7+side*stride*9,y=-1+min(0,side*cos(age*.32))*6*walk;
    const knee=side*4+3+side*stride*6;
    pipe(jet,side*4,hip,knee,y-9,3);
    const mail=side<0?suit:jet;
    boot(mail,x,y,3);
    box(mail[1],x-3,y-4,3,4);box(mail[2],x,y-1,7);
    box(ink,x+2,y-3,1,2);box(mail[4],x-4,y-6,5);
    ball(mail,knee,y-10,3);
    if(side<0)path(mail[1],knee-2,y-9,knee,y-8,knee+3,y-10);
  }
  if(cult||voided){
    const cloth=voided?violet:id===25?jet:id===27?ivory:red;
    const x=round(wave*2-stride*4);
    poly(ink,-7,hip,5,hip,9+x,-3,-1+x,-6,-14+x,-2);
    poly(cloth[2],-6,hip,4,hip,7+x,-5,x,-8,-12+x,-4);
    poly(cloth[1],-1,hip,4,hip,6+x,-6,x,-8);
    path(cloth[3],-11+x,-5,-6,hip,-7+x,-6,1,hip);
    path(sun[3],-12+x,-6,x,-10,6+x,-7);
  }
  poly(ink,-7,hip+2,lean-9,neck+1,lean+6,neck-2,lean+10,neck+3,7,hip+3);
  poly(suit[2],-6,hip+1,lean-8,neck+2,lean+7,neck,lean+8,neck+6,6,hip+2);
  poly(suit[3],lean+1,neck+2,lean+6,neck,lean+7,neck+5,4,hip-2);
  path(p[4],lean-6,neck+3,3,neck+7,lean+8,neck+2);
  box(ink,-6,hip-1,14,4);box(sun[3],1,hip-1,4,3);
  box(steel[3],-5,hip,4);box(ink,2,hip,2);
  path(suit[1],lean-2,neck+6,lean+2,neck+9,lean+6,neck+7);
  if(guard||id===1){
    const x=lean-(guard?15:13),y=neck-4;
    box(ink,x-1,y-1,9,18);box(suit[1],x,y,7,16);
    box(suit[3],x,y,6,4);box(suit[4],x,y,5);
    for(let j=0;j<3;j++)box(jet[3],x,y+8+j*3,5);
    if(guard)shard(p,x+3,y+1,x+1,y-9,3);
  }
  if(cult||ace||voided){
    hood(ace?jet:voided?steel:id===25?violet:id===27?ivory:red,q,lean+2,neck-8,voided||id===24||id===27);
    if(ace){
      hat(rust,lean+2,neck-12);
      path(red[2],lean,neck-6,lean+10,neck-4,lean+3,neck+2,lean,neck-6);
      line(red[4],lean+2,neck-5,lean+8,neck-4);
      pin(sun,lean-2,neck-15);
    }else{
      const x=lean+2,y=neck-8;
      const cloth=id===25?violet:voided?steel:id===27?ivory:red;
      path(cloth[2],x-8,y+2,x-6,y-4,x-1,y-9);
      path(cloth[4],x-7,y-4,x-4,y-8,x-1,y-10);
      if(id===24){
        for(const k of [-1,1]){
          shard(rust,x+k*6,y-6,x+k*12,y-14,3);
          box(sun[3],x+k*7-1,y-8,3);
        }
        for(let i=0;i<3;i++)box(steel[3],x+2+i*2,y+3,1,3-i%2);
      }
      if(voided){
        path(violet[2],x-1,y+2,x+4,y+5,x+8,y+2);
        box(q[3],x+1,y,3);dot(q[4],x+7,y);
      }
    }
    if(id===27){
      halo(sun,lean+1,neck-18,13,6,age*.045);
      shard(red,lean+1,neck-15,lean+1,neck-25,5);
      lens(red,lean+5,neck-8,4);
    }else if(id===25||voided){
      const crown=voided?ivory:violet;
      if(id===31){
        for(const k of [-1,1])shard(violet,lean+1+k*6,neck-13,lean-7+k*10,neck-21+2*k,4);
      }else for(let k=-1;k<=1;k++)shard(crown,lean+1+k*5,neck-14,lean+1+k*8,neck-24+abs(k)*3,3);
      pin(p,lean+1,neck-15);
    }
  }else{
    const x=lean+2,y=neck-9;
    ball(suit,x,y,8,8);box(ink,x-6,y,15,8);box(suit[1],x-4,y+1,13,5);
    visor(q,x,y,9);pin(p,x-5,y);
    path(suit[3],x-2,y+3,x+3,y+6,x+8,y+5);
    for(let j=0;j<3;j++)box(steel[2],x+3+j*2,y+3,1,2);
    if(ronin){
      poly(rust[1],x-15,y,x-1,y-10,x+14,y-2,x+9,y+1,x-12,y+2);
      shard(sun,x-6,y-2,x,y-10,4);path(sun[4],x-15,y,x-1,y-10,x+13,y-2);
      for(let k=-1;k<=2;k++)line(rust[3],x-1,y-9,x+k*5,y);
      line(ivory[4],x-14,y+1,x+12,y-1);
      path(red[3],x-4,y+4,x+3,y+7,x+9,y+5);
      box(red[4],x+4,y+2,5);
    }else{
      box(p[3],x-6,y-5,15,3);box(p[5],x-2,y-5,10);
      box(p[2],x-8,y-2,19,2);box(white,x+2,y-2,9);
      if(scout){
        for(let i=0;i<4;i++)ball(ivory,x-9+2*i,y-4+i*3,3);
        lens(red,x+5,y+1,3);
      }else{
        pipe(jet,x-7,y-2,x-8,y-10,1);
        box(p[4],x-9,y-11,3,2);
        if(guard){
          poly(steel[2],x-8,y-6,x-7,y-12,x+3,y-12,x+9,y-5);
          path(steel[4],x-8,y-6,x-7,y-12,x+3,y-12,x+9,y-5);
          path(blue[3],x-5,y-10,x+2,y-7,x+4,y-9);
        }
      }
    }
  }
  const staff=id===25||id===27;
  const arm=round(lean+(staff?19:11)+snap*(scout?4:8)-press*(staff?1:4)),hand=neck+6-round(press*4);
  pipe(jet,lean+4,neck+4,arm+1,hand,2);
  if(barrel){
    gun(scout?steel:ace?rust:jet,p,arm-1,hand-2,barrel);
    if(scout)gun(ice,red,arm+3,hand-8,10,2);
    if(ace){
      ball(steel,arm+4,hand,4);pin(sun,arm+4,hand);
      line(sun[4],arm+8,hand-4,arm+13,hand-4);
    }else{
      poly(ink,arm+1,hand+1,arm+7,hand+1,arm+10,hand+8,arm+4,hand+8);
      box(steel[2],arm+4,hand+2,4,5);box(p[3],arm+4,hand+5,5);
      box(steel[3],arm+barrel-8,hand-6,3,2);
      box(steel[4],arm+barrel-6,hand-4,1,4);
    }
  }else if(guard){
    const x=arm+4;
    shield(suit,p,x,hand,9);
    for(const k of [-1,1]){
      path(suit[1],x+8*k,hand-11,x+6*k,hand-7,x+7*k,hand+1);
      box(suit[5],x+7*k,hand-12,2,2);box(suit[4],x+7*k,hand+8,2);
    }
    if(voided)shard(cyan,x,hand-10,x,hand-24,4);
    else path(blue[3],x-5,hand-12,x,hand-15,x+5,hand-12);
  }
  else if(id===24){
    for(let k=0;k<6;k++){
      const x=arm+k*3,y=hand+sin(k*.62)*6-k*press;
      oval(ink,x,y,3,2);oval(steel[4],x,y,2,k%2?1:2);box(steel[1],x-1,y,3);
    }
    const rx=arm+18,ry=hand-6*press;
    ball(jet,rx,ry,6);for(let k=0;k<4;k++)shard(steel,rx,ry,rx+cos(k*1.57)*11,ry+sin(k*1.57)*11,3);
    lens(red,rx,ry,3);
  }else if(ronin||id===31){
    const x=arm+24-round(press*21),y=max(-49,hand-15-round(press*12)+round(snap*20));
    pipe(jet,arm-6,hand+6,arm+2,hand-2,1);shard(id===31?violet:ivory,arm,hand,x,y,3);
    pipe(sun,arm-3,hand-3,arm+4,hand+3,1);
    if(id===31){
      poly(violet[1],x+2,y+2,x-3,y-9,x-15,y-13,x-8,y-6,x-5,y+3);
      shard(violet,x-2,y-3,x-15,y-13,5);pin(ice,x-1,y-1);
    }else{
      line(sun[4],arm+3,hand,x,y);box(red[4],arm-5,hand+6,2,4);
    }
  }else{
    pipe(sun,arm,hip+15,arm+1,neck-12,1);ball(sun,arm+1,neck-13,6);
    for(const side of [-1,1])shard(id===25?ivory:sun,arm+1+side*5,neck-11,arm+1+side*8,neck-19,2);
    box(rust[2],arm-1,hip+5,3,6);box(sun[4],arm-1,hip+11,3);
    lens(p,arm+1,neck-13,4);shard(p,arm+1,neck-17,arm+1,neck-24,3);
  }
  const elbow=lean-6+stride*2,ey=neck+12;
  pipe(suit,lean-6,neck+3,elbow,ey,3);pipe(suit,elbow,ey,barrel?arm:arm-5,hand+4,2);
  ball(jet,barrel?arm:arm-5,hand+4,3);ball(guard?steel:p,lean-6,neck+3,guard?7:5,5);
  const sx=lean-6,sy=neck+3;
  path(cult||voided?sun[3]:suit[1],sx-5,sy+2,sx,sy+4,sx+5,sy+2);
  if(cult||voided)pin(sun,sx,sy);
  if(guard||id===1)path(p[4],sx-3,sy,sx,sy+2,sx+3,sy);
  if(ronin)for(let j=0;j<2;j++)box(rust[j+2],sx-5,sy+1+j*2,9);
}
function paws(span,hip,suit,width=3){
  for(let side of [1,-1])for(let k of [-1,1]){
    const x=k*span+side*stride*7*k+side*3,y=-1+min(0,side*cos(age*.32)*k)*5*walk;
    const u=k*span+k*side*stride*2-4,v=(hip+y)*.5;
    const a=side===1?jet:suit;
    pipe(a,k*span,hip,u,v,width);pipe(a,u,v,x,y-3,width-1);
    box(a[1],x-width,y-4,width*2+5,5);box(a[3],x-width,y-4,width*2+4,3);
    box(a[5],x+2,y-4,width);
    if(id<32){
      box(a[2],x-width,y-2,width*2+3);
      box(ink,x+1,y-2,1,2);
      if(side<0){
        pin(a,u,v);
        for(let n=0;n<2;n++)line(a[4],x+2+n*2,y-3,x+3+n*2,y-1);
      }
    }
  }
}
function beast(){
  const ram=id===16,mole=id===7;
  const h=round((ram?-22:-19)+abs(stride)*2+press*4+down);
  const u=round(2+snap*8-press*4-jolt);
  paws(10,h,ram?ice:steel);
  local(u,h,1,()=>{
    if(mole){
      path(rust[1],-12,-5,-23,-2,-25,2);
      path(rust[3],-12,-6,-23,-3,-25,1);
    }else if(ram){
      ball(ivory,-15,-7,5);
      for(let i=0;i<4;i++)ball(ice,-9+6*i,-10-i%2*2,5);
    }else{
      shard(p,-10,-3,-25,-17+wave*5,3);
      shard(p,-22,-14+wave*5,-30,-8+wave*3,2);
      if(cast)path(white,-29,-8+wave*3,-34,-14,-33,-9,-39,-12);
    }
    ball(ram?ice:mole?rust:jet,0,-4,15,9);
    for(let k=0;k<3;k++)shard(p,-10+5*k,-9,-18+k*6,-17-k*2,3);
    line(p[4],-9,-2,5,0);line(p[3],-8,0,4,3);
    if(!ram){
      path(steel[1],-13,-7,-10,-5,-6,1,-1,2);
      ball(steel,-8,-3,4);pin(mole?sun:red,-8,-3);
      for(let i=0;i<3;i++)line(steel[1],-4+i*3,-7,-2+i*3,-4);
    }else{
      for(let i=-1;i<2;i++)shard(ivory,-5+6*i,-4,-7+5*i,4-i*i,4);
    }
    if(mole){
      ball(rust,-6,-15,8,8);
      for(let i=-1;i<2;i++)pipe(red,-8+i*5,-11,-10+i*5,-23,1);
      box(steel[1],-17,-17,19,4);
      box(steel[3],-17,-17,19);pin(sun,-9,-16);
      path(jet[3],-15,-24,-9,-27,-4,-24);
      cross(amber,-9+wave*2,-27,4+round(wave));
    }
    const a=ram?ivory:mole?rust:jet,y=-11+wave*2-snap*4;
    ball(a,12,y,mole?11:9,9);
    shard(a,10,y-5,2,y-16,4);
    if(!mole)shard(a,16,y-5,15,y-17,4);
    poly(a[3],12,y+1,25,y+2,23,y+7,11,y+8);
    path(ink,24,y+6,16,y+5,12,y+4);box(ink,22,y+2,4,3);
    box(a[4],22,y+2,3);
    if(!ram){
      const gap=round(snap*5);
      poly(a[1],10,y+5,21,y+7+gap,19,y+9+gap,12,y+8);
      for(let j=0;j<3;j++)shard(ivory,14+j*3,y+5,15+j*3,y+8+(j===2?2:0),1);
    }else shard(ivory,16,y+7,14,y+16,4);
    visor(mole?amber:p,14,y-3,7);
    if(ram){
      ball(ice,7,y-3,9);ball(steel,8,y-2,6);
      path(ice[4],0,y-4,3,y-10,10,y-11,15,y-6);
      path(ink,12,y+1,7,y+3,4,y,5,y-5,9,y-6,11,y-3,9,y-1);
      path(ice[3],5,y,6,y-4,9,y-5,10,y-3);
      shard(ice,4,y-9,-1,y-20,3);
      box(ink,17,y-4,4,3);box(ice[4],18,y-3,3);
    }else if(mole){
      ball(sun,12,y-6,11,6);box(sun[3],3,y-4,23,3);
      box(rust[1],2,y-2,25);box(sun[4],3,y-4,23);
      path(rust[2],6,y-5,7,y-9,10,y-11,14,y-11);
      lens(amber,17,y-8,4);pin(rust,5,y+2);
      box(ink,14,y,9,2);box(sun[4],17,y,3);
      ball(red,25,y+4,3);
    }else{
      pin(red,5,y+2);
      path(steel[3],7,y+3,11,y+6,13,y+6);
      line(red[3],9,y-4,12,y-2);box(white,18,y-3,2);
    }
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
function chassis(a){
  box(steel[1],-17,5,33,5);
  for(let i=-1;i<=1;i++){
    const x=i*12;
    box(jet[1],x-3,6,7,4);
    box(a[3],x-3,6,7);box(steel[3],x-1,7,3,4);
  }
}
function machine(){
  const bore=id===4,train=id===21,mag=id===11;
  const h=-20+round(wave+press*3+down);
  if(mag)paws(8,h,steel);
  else wheels(steel,-6);
  local(round(-jolt+snap*3),h,1,()=>{
    if(!mag)chassis(p);
    ball(p,0,-1,17,9);
    box(ink,-17,3,33,5);box(steel[3],-15,3,28,3);
    for(let i=-3;i<3;i++)line(jet[0],i*5,5,i*5+2,3);
    if(bore){
      for(let i=0;i<3;i++)ball(i===2?sun:rust,-12+8*i,-6,7,9+i*2);
      const x=11+snap*5;
      shard(steel,x,-6,x+21,-6,8);
      for(let i=0;i<4;i++)line(jet[1],x+3+i*4,-12+i*2,x+i*4,-1-i);
      for(let k=0;k<2;k++){
        const x=-16+k*8;
        path(rust[1],x,-12,x+4,-9,x+4,-3,x+7,1);
        box(sun[4],x,-13,3);pin(steel,x+3,-5);
      }
      const turn=round(2*wave);
      line(steel[4],x+2,-7+turn,x+16,-6);
      box(steel[5],x+7,-7+turn,2);
      box(jet[1],0,-1,8,3);box(sun[4],1,-1,5);
      lens(red,6,-10,4);
      path(rust[1],-1,-15,6,-13,10,-14);
    }else if(mag){
      pipe(jet,-9,-4,-3,-26,4);pipe(p,-4,-26,17,-23,3);
      pin(amber,-4,-26);line(steel[4],-11,-3,-5,-20);
      const x=17+snap*9,y=-10-press*5;
      pipe(jet,17,-23,x,y-5,1);
      ball(red,x,y,8);box(ink,x-3,y,7,10);box(steel[4],x-7,y+5,4,5);box(steel[4],x+4,y+5,4,5);
      pin(steel,16,-23);
      for(let j=0;j<3;j++)line(jet[1],j*4,-24,j*4+3,-28+j);
      path(steel[3],-11,-15,-11,-21,-1,-28);
      box(jet[1],x-5,y-4,11,3);box(red[4],x-4,y-5,8);
      for(let k of [-1,1]){
        box(steel[2],x+k*6-1,y+5,3,6);
        box(steel[4],x+k*6-1,y+6,3);
        box(white,x+k*6-1,y+9,2);
      }
      if(cast)path(cyan[4],x-5,y+10,x-2,y+7,x+1,y+12,x+5,y+9);
      visor(cyan,-11,-4,11);
      for(let k=0;k<3;k++)box(rust[1],-9+k*4,0,2,2);
    }else{
      ball(train?jet:rust,-4,-12,12,8);
      if(train){
        box(ink,-15,-23,14,16);box(sun[2],-13,-21,10,12);box(cyan[3],-11,-19,8,6);
        box(steel[4],-16,-24,17,2);
        box(rust[1],-15,-22,15);box(white,-10,-19,5);
        line(cyan[1],-9,-14,-5,-18);box(jet[0],-8,-19,1,6);
        box(jet[1],1,-29,6,15);box(steel[3],2,-28,2,12);
        box(ink,-1,-30,10,4);box(rust[3],0,-29,8,2);
        for(let j=0;j<3;j++)ball(steel,-2-j*6+wave*2,-32-j*2+wave,2+j);
        pin(rust,-16,-7);
        for(let j=0;j<2;j++)gun(steel,amber,4-j*2,-7-j*7,15,2);
        poly(ink,4,-2,16,-3,25,10,8,10);
        for(let i=0;i<3;i++)pipe(rust,15-i*4,0,22-i*4,9,1);
        box(sun[3],7,9,18,2);box(sun[5],9,9,12);pin(amber,-10,-4);
        box(rust[1],-6,-3,10,4);box(sun[3],-5,-3,8);
      }else{
        box(ink,-12,-25,16,6);box(rust[1],-10,-24,14,4);box(rust[4],-10,-24,13);
        box(steel[1],-19,-16,6,11);box(steel[3],-19,-16,5,3);box(white,-18,-16,3);
        gun(jet,amber,4,-13,20,4);ball(steel,-5,-12,6);lens(red,-4,-12,4);
        box(steel[3],12,-17,2,8);box(white,12,-17,2);
        box(rust[1],16,-17,2,8);
        for(let i=0;i<3;i++)box(rust[4],8+i*3,-4,2,3);
        box(rust[1],-12,-8,9,3);box(sun[4],-10,-8,6);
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
    if(owl||id===23)wing(p,0,0,22,height*.7);
    if(moth){
      for(const k of [1,-1])for(const h of [1,-1]){
        const x=k*14+1+round(3*k*flap),y=h*10-5,tip=x+k*13;
        shard(violet,1,-4,tip,y+h*14,8);
        ball(violet,x,y,h<0?9:7,9+round(2*flap));
        shard(pink,x+k*4,y+h*5,tip,y+h*15,4);
        ball(pink,x,y,6);
        path(violet[1],x-4*k,y,x,y-4,x+5*k,y,x,y+4,x-4*k,y);
        lens(cyan,x,y,3);
        box(violet[0],x,y-2,2,5);dot(white,x+1,y-1);
        box(ivory[5],x+k*6,y-4*h,2,2);dot(pink[4],x+4*k,y-6*h);
      }
      ball(steel,0,1,6,10);ball(ivory,1,-4,7);visor(violet,0,-4,7);
      for(let j=0;j<3;j++)box(violet[3],-3+j,3+j*3,7-2*j);
      for(const k of [-1,1]){
        path(white,1,-7,k*6,-16,k*10,-18);
        box(pink[4],k*10,-19,2,2);
      }
    }else if(ray){
      path(blue[2],-8,4,-21,10,-33,wave*5+9,-41,wave*6+3);
      path(cyan[3],-8,3,-21,9,-33,wave*5+8,-41,wave*6+2);
      shard(cyan,-38,wave*6+4,-47,wave*6-3,2);
      ball(blue,0,0,19,8);shard(cyan,12,-1,27,2,6);
      for(const k of [-1,1]){
        poly(blue[1],-19,0,-26,height*k,4,4*k,-6,0);
        shard(blue,-4,0,-26,height*k,7);shard(cyan,-1,2*k,-26,height*k,4);
        path(blue[2],-18,k*height*.55,-12,k*height*.42,-10,k*5);
        for(let j=0;j<3;j++)box(cyan[4],-21+j*3,k*(height*(.7-j*.12)),2,1);
        path(blue[4],-21,height*k*.6,-16,height*k*.49,-14,height*k*.25);
      }
      path(blue[4],5,6,12,5,19,3,24,3);
      box(blue[1],16,1,7);
      lens(p,9,1,5);
      oval(blue[1],11,1,2,3);dot(white,12,-1);
      for(let k=0;k<3;k++)line(p[4],-10+4*k,-4,-8+4*k,1);
    }else if(wasp){
      shard(steel,-13,1,-31,-2,3);ball(sun,-8,0,12,8);
      for(let i=-2;i<=0;i++)pipe(jet,i*5-6,-6,i*5-10,5,1);
      for(let j=0;j<2;j++){
        const x=-24+j*15,y=-height-1-j*2;
        shard(j?cyan:ice,0,-3,x,y,7-j*2);
        path(ice[2],x+4,y+3,x*.5-2,y*.5,x*.5+1,y*.5-3);
        dot(white,x*.5,y*.5-2);
      }
      path(steel[4],-20,1,-17,4,-13,5,-9,4);
      dot(sun[5],-17,1);
      for(let i=0;i<3;i++){
        const x=-6+i*4,y=16+wave*2-i;
        path(steel[3],i*4,4,x,10,x+4,y);
        box(sun[3],x+4,y,2);
      }
      ball(jet,9,-1,8);
      for(let j=0;j<2;j++){
        const x=13+6*j,y=-15+wave*2+3*j;
        path(steel[3],8+4*j,-6,x-2,y,x+1,y-1);
        box(sun[4],x,y-2,2,2);
      }
      lens(amber,13,-2,5);
      path(sun[4],5,-6,9,-8,14,-7,18,-4);
      box(steel[3],4,-4,2,5);box(amber[4],5,-4,2);
      gun(jet,amber,6,7,14,2);
      for(let j=0;j<3;j++)box(steel[3],11+2*j,5,1,4);
      shard(cyan,23,7,27+wave*2+press*5,7,2);
    }else{
      for(let k=-1;k<=1;k++)shard(a,-11,4,-25+k*4,16-k*7,4);
      ball(a,0,2,10,12);ball(owl?ice:red,4,6,6,8);
      const wingShade=owl?steel:rust;
      for(let j=0;j<5;j++){
        const x=-14-j*5,y=8-j*3-height*j/4;
        shard(wingShade,-3-j,2-j*2,x,y,4);
        line(p[4],-4-j,2-j*2,x,y);
      }
      poly(p[1],-1,0,-24,-height*.72,-20,-3,-13,4,-6,6);
      for(let j=0;j<4;j++){
        const x=-12-j*4,y=4-j*3-height*j/5;
        shard(p,-4-j,1-j,x,y,3);
      }
      path(p[2],-3,-1,-9,1,-12,-2,-15,-1,-19,-6);
      for(let j=0;j<2;j++)path(owl?steel[2]:rust[1],0,4+j*4,4,6+j*4,8,4+j*4);
      for(let i=0;i<2;i++)path(sun[4],i*6,10,i*6,15,i*6+3,17);
      const h=owl?ice:ivory;
      if(owl){
        ball(h,10,-7,9,9);shard(a,5,-11,0,-21,3);shard(a,14,-11,18,-20,3);
        for(let k=0;k<2;k++){
          const x=7+k*10;
          ball(ice,x,-8,5);lens(sun,x,-8,3);
          oval(sun[4],x,-8,3);box(ink,x+1,-10,2,5);dot(white,x+1,-10);
          line(ice[5],x-5,-13,x+3,-11);
        }
        shard(sun,12,-6,13,0,2);
      }else{
        for(let j=0;j<3;j++)ball(ivory,6+j*4,-3+j,4);
        ball(ivory,12,-10,8,7);
        shard(red,10,-15,0,-23+wave*3,4);
        poly(sun[1],14,-9,23,-8,26,-4,23,1,21,-3,14,-4);
        path(sun[4],16,-8,22,-8,25,-5,24,-3);
        line(sun[3],16,-6,23,-5);
        visor(red,11,-12,7);
        path(ivory[2],7,-16,11,-15,17,-15);
        ball(jet,2,14,7);lens(amber,4,14,4);
        path(steel[3],-3,10,2,8,7,10);
        box(sun[4],-2,14,2);box(rust[3],7,14,2);
      }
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
      line(p[2],x+k*2,h+1,x+k*4+f*2,h*.55);
      dot(p[4],x+k*4+f*2,h*.55);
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
      path(mint[2],-15,-5,-11,-6,-8,-2,-4,-5,-1,-4);
      path(mint[3],-13,0,-10,-1,-7,2,-3,-1);
      ball(steel,7,0,9,7);
      for(let j=0;j<2;j++){
        const x=6+j*7;
        lens(mint,x,-1,3);
        box(ink,x+1,-2,1,3);box(mint[4],x+1,-6,2,2);
      }
      path(steel[4],0,-6,7,-4,10,-6);
      shard(steel,12,3,17,12,3);shard(steel,6,4,10,10,2);
    }else if(mantis){
      shard(mint,-3,-2,-23,-11+wave*3,6);
      for(let j=0;j<3;j++)line(leaf[3],-9-j*4,-4-j,-8-j*4,-7-j);
      pipe(mint,-6,3,3,-13,3);ball(leaf,5,-15,8,6);
      path(leaf[4],6,-19,-1,-29,-5,-30);path(leaf[4],9,-19,9,-29,13,-32);
      visor(red,4,-16,9);
      lens(amber,2,-17,3);
      path(mint[1],3,-11,7,-9,10,-11);
      box(leaf[3],-5,-31,2,2);box(leaf[3],12,-32,2,2);
      for(let k=1;k>=0;k--){
        const x=20-k*21+snap*13,y=-8+8*k;
        pipe(mint,1,-6,x,y,2);pipe(leaf,x,y,x+8,y-9,2);
        const tx=x+15+snap*5,ty=y+6-press*8;
        path(ink,x+4,y-9,x+6,y,tx,ty+1,x+13,y-12);
        shard(leaf,x+8,y-10,tx,ty,4);
        path(leaf[4],x+7,y-8,x+6,y-1,tx,ty);
        pin(mint,x+8,y-10);
      }
    }else if(cap){
      ball(ivory,0,3,9,13);
      oval(mint[1],0,-8,17,12);oval(mint[2],0,-10,16,11);oval(mint[3],0,-12,14,9);
      for(let j=-1;j<=1;j++){
        const x=j*10,h=-16+4*j*j;
        oval(mint[2],x,h+1,4,2);oval(white,x,h,3,2);
        box(mint[4],x-2,h+1,5);
      }
      for(const k of [-1,1]){
        box(mint[4],k*6,-17,2,2);
        box(mint[4],k*5,-11,2,2);
        path(mint[1],k*16,-6,k*18,-3,k*18,3+wave*2);
        oval(mint[3],k*18,3+wave*2,2,3);dot(mint[5],k*18-1,2+wave*2);
      }
      box(mint[4],-17,-7,35,3);box(ink,-6,-1,14,7);lens(mint,3,2,3);
      for(let j=-3;j<=3;j++)line(mint[2],j*5,-4,j*4,-2);
      box(mint[5],-12,-7,17);box(mint[2],-7,2,3,2);
      box(ivory[4],-5,6,10,6);box(red[3],-1,6,2,6);box(red[3],-3,8,6,2);
    }else{
      pipe(mint,0,15,3,-13,4);
      for(let k=0;k<6;k++){
        const u=k*TAU/6+wave*.18;
        const petal=k%2?pink:red,x=3+11*cos(u),y=-10+11*sin(u);
        shard(petal,x,y,3+23*cos(u),-10+23*sin(u),6);
        ball(petal,x,y,7);
        line(petal[2],x,y,x+5*cos(u),y+5*sin(u));
        dot(petal[5],x+5*cos(u),y+5*sin(u));
      }
      ball(jet,3,-10,11,10);lens(amber,5,-12,6);
      oval(ink,7,-12,2,4);box(white,6,-15,2,2);
      path(pink[2],-5,-17,1,-20,6,-19,11,-17);
      for(let i=0;i<4;i++)shard(ivory,-2+i*4,-5,i*4,-1,2);
      shard(leaf,-1,12,-19,0,6);shard(mint,1,12,17,2,6);
      for(let j=0;j<2;j++){
        line(leaf[1],-6-4*j,9-3*j,-12-4*j,9-3*j);
        line(mint[2],6+4*j,10-3*j,10+4*j,10-3*j);
      }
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
      for(let k of [-1,1]){
        shard(violet,0,1,0,k*26,12);
        path(pink[2],-9,k*6,0,k*13,9,k*6);
        path(violet[4],-7,k*8,0,k*15,7,k*8);
        for(let j=0;j<3;j++)dot(white,k*(3+j*2),k*(14-j*4));
      }
      for(let k=0;k<3;k++){
        const u=TAU*k/3+age*.06;
        shard(pink,cos(u)*19,8*sin(u),cos(u)*21,8*sin(u)-11,4);
      }
      lens(pink,2,0,7);
      poly(violet[0],-3,0,3,-6,9,0,3,6);
      shard(violet,3,-2,3,4,3);
      cross(pink,4,0,2+round(press*3));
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
      if(blub){
        for(let k=-1;k<=1;k++){
          const x=k*11+wave*2,h=15+abs(k);
          oval(blue[1],x,h,6,5);
          oval(ice[2],x,h-1,6,5);
          oval(ice[3],x-1,h-3,5,4);
          box(ice[4],x-4,h-5,5,2);
        }
        for(const k of [-1,1]){
          oval(ice[4],k*13,3+wave*3,2);dot(white,k*13-1,2+wave*3);
          dot(ice[4],k*10,5+wave*3);
        }
        path(blue[2],-9,4,-4,6,3,4,8,6,13,4);
      }
      if(coal){
        const x=6+round(wave*3);
        pipe(steel,-4,-10,-5,-16,2);
        path(rust[1],-5,-15,1,-19,x,-18);
        path(sun[3],-5,-16,1,-20,x,-19);
        shard(amber,x,-19,x+wave*5,-29+wave*2,4);cross(amber,x,-19,4);
        path(jet[1],-14,-1,-11,-4,-5,-7,7,-7,14,-3);
        path(steel[3],-13,7,-8,11,5,13,10,11);
        path(amber[3],-11,-2,-9,2,-11,4,-7,7);
        box(rust[2],-3,5,14,4);box(jet[1],-3,6,14,3);
        for(let i=0;i<3;i++)line(sun[4],-2+i*5,8,i*5,6);
        pin(steel,-13,1);
      }
      if(leech){
        for(let i=0;i<3;i++){
          const x=-11+i*4,h=-2+i*3;
          path(violet[1],x,h-2,x-6,h+3,x-14,h+2,x-18,h-3+wave*6);
          path(violet[3],x,h,x-6,h+4,x-14,h+3,x-18,h-2+wave*6);
          box(pink[4],x-18,h-2+wave*6,2,2);
        }
        path(violet[1],-10,-7,-3,-10,8,-9,14,-5);
        for(let k=0;k<3;k++){
          const x=-4+k*6,y=-5+(k-1)**2;
          box(violet[0],x-1,y-2,4,5);box(pink[4],x,y-1,2,3);dot(white,x,y-1);
        }
        oval(ink,5,6,12,11);
        for(let k=0;k<8;k++){
          const u=TAU*k/8+age*.12;
          shard(ivory,5+10*cos(u),6+10*sin(u),5+4*cos(u+.3),6+4*sin(u+.3),3);
        }
        lens(violet,6,5,3);
      }else{
        visor(blub?cyan:amber,-5,-1,17);
        if(blub){
          shard(blue,4,6,4,15,5);cross(cyan,4,8,3);
        }else{
          path(ink,-4,-4,1,-1,6,-1,12,-4);
          box(amber[4],4,0,3);
        }
      }
    }else if(lamp){
      for(let k of [-1,1]){
        const lift=wave*4;
        for(let j=0;j<3;j++){
          const x=k*(16+j*3),y=-22+lift+j*8;
          shard(sun,k*9,-7+j*2,x,y,4);
          line(rust[2],10*k,-6+j*2,x,y);
        }
        path(sun[3],k*14,-5,k*16,1,k*15,8+lift);
        pin(sun,k*15,8+lift);
      }
      ball(sun,0,-3,12,11);lens(red,0,-3,8);
      oval(red[1],0,-3,4,7);
      shard(amber,0,-3,wave*3,-12,4);cross(amber,0,-1,5);
      for(const k of [-1,1])path(sun[4],k*4,-12,k*8,-5,k*6,5);
      for(let k=-1;k<=1;k++)shard(red,k*6,8,k*7+wave*3,20-abs(k)*4,3);
      box(rust[1],-11,4,23,4);box(amber[4],-11,6,23,2);
      pin(sun,0,7);
      halo(sun,0,-20,10,3,age*.04);
    }else{
      halo(cyan,0,0,19,19,age*.04);
      for(let k=0;k<3;k++){
        const u=k*TAU/3-age*.07;
        const x=14*cos(u),y=14*sin(u),tx=27*cos(u+.4),ty=25*sin(u+.4);
        shard(steel,x,y,tx,ty,6);
        line(cyan[3],x,y,tx,ty);
        pin(cyan,x,y);
      }
      ball(steel,0,0,13,11);
      lens(cyan,3,0,9);
      for(let k=0;k<12;k++){
        const u=k*TAU/12+age*.04;
        line(cyan[k%3?2:5],5+5*cos(u),6*sin(u),5+7*cos(u),8*sin(u));
      }
      const pupil=6+round(wave*1.5);
      oval(ink,pupil,0,3,6);
      box(white,pupil-2,-4,2,2);dot(cyan[4],pupil+1,4);
      for(const k of [-1,1]){
        path(steel[2],-11,k*4,-2,k*10,6,k*10,14,k*4);
        path(steel[4],-11,k*4,-2,k*11,6,k*11,14,k*4);
      }
    }
  });
}

// Warden rigs. Each has moving outer parts, a readable silhouette and
// a high-contrast energy source centered near the actual impact target.
function whale(){
  local(3*snap-jolt,-44+wave*3+down,1,()=>{
    const tail=wave*8;
    // A forked turbine tail, with overlapping transverse hull plates.
    for(const k of [-1,1])local(-48,tail,1,()=>{
      poly(jet[2],6,-4*k,-4,-8*k,-16,-24*k,-14,-8*k,-17,-2*k,2,3*k);
      poly(blue[3],3,-4*k,-5,-7*k,-15,-22*k,-12,-8*k,-16,-2*k,-4,-k);
      path(ice[4],3,-4*k,-5,-8*k,-16,-24*k);
      path(blue[1],-9,-3*k,-8,-7*k,-13,-16*k);
      line(cyan[3],-1,-4*k,-10,-9*k);
    });
    pipe(jet,-51,tail,-22,0,6);
    for(let i=0;i<3;i++)plate(steel,-46+i*6,tail*(1-i*.26),4,6+i,3);
    poly(blue[1],-22,-12,-23,-24,-29,-35,-18,-31,1,-13);
    poly(blue[3],-20,-15,-22,-26,-27,-33,-17,-29,-4,-15);
    path(ice[4],-27,-34,-17,-30,-3,-16);
    path(cyan[2],-16,-16,-21,-27,-11,-18);
    for(let j=0;j<3;j++)shard(cyan,-12+7*j,14,-19+j*7,25+wave*4+snap*6,3);
    oval(jet[1],1,0,40,20);oval(steel[2],2,0,39,18);oval(steel[3],2,0,37,17);
    for(let i=0;i<7;i++)line(jet[2],-4+i*5,6,1+i*4,18-i*.7);
    poly(blue[1],-40,-6,-30,-14,-12,-20,21,-20,36,-14,44,-4,43,5,17,10,-13,9,-33,2);
    poly(blue[3],-37,-6,-28,-13,-11,-19,20,-19,35,-13,42,-4,28,0,12,-4,-24,0);
    path(ice[3],-38,-6,-29,-13,-11,-19,21,-19,34,-14);
    path(ice[4],-29,-12,-12,-18,2,-18);
    path(blue[1],-20,-14,4,-14,12,-8,23,-8);
    poly(jet[1],-28,-6,-9,-8,6,-4,22,-1,43,-4,40,6,22,10,-13,7);
    for(let j=0;j<5;j++){
      line(blue[1],-14+4*j,-13,-17+4*j,-8);
      line(cyan[3],-13+4*j,-13,-16+4*j,-8);
      line(ice[4],3+4*j,0,5+4*j,5);
    }
    // Bridge windows and retracting dorsal gun.
    plate(jet,7,-22,12,5,3);
    for(let j=0;j<4;j++)box(cyan[4],j*4,-24,3,2);
    pipe(steel,4,-25,4,-35,1);box(sun[3],3,-36,3,2);
    gun(steel,cyan,8-snap*4,-28,17,2);
    plate(steel,6,-28,4,4,2);pin(blue,7,-28);
    path(ink,11,-12,21,-7,38,-11);
    poly(ink,13,-12,27,-9,39,-11,34,-5,24,-4);
    path(cyan[3],17,-10,26,-7,37,-9);
    box(q[4],24,-8,7,2);box(white,26,-8,3);
    gun(jet,cyan,20-4*snap,11,24,4);pin(steel,21-4*snap,11);
    for(let i=0;i<3;i++)line(sun[3],28+i*3-4*snap,8,26+i*3-4*snap,12);
    plume(blue,-7,5,-38,28+tail*.5,8,-3);
    plume(steel,-11,9,-29,28+tail*.5,3,-2);
    turbine(steel,q,-13,4,11);
  });
}
// Chamfered armor, layered flight feathers and illuminated mechanisms.
// Highlights follow the outer bevel while the underside stays in shadow.
function plate(a,x,y,w,h,c){
  local(x,y,1,()=>{
    poly(ink,-w,-h+c,-w+c,-h,w-c,-h,w,-h+c,w,h-c,w-c,h+1,c-w,h+1,-w,h-c);
    poly(a[1],1-w,c-h,c-w,1-h,w-c,1-h,w-1,c-h,w-1,h-c,w-c,h,c-w,h,1-w,h-c);
    poly(a[2],1-w,c-h,c-w,1-h,w-c,1-h,w-1,c-h,w-2,h-c-1,w-c-1,h-2,c-w,h-2,1-w,h-c-1);
    poly(a[3],1-w,c-h,c-w,1-h,w-c,1-h,w-2,c-h,-w+2,1);
    path(a[4],1-w,c-h,c-w,1-h,w-c,1-h);
    line(a[3],w-1,c-h,w-1,h-c);dot(a[5],c-w,1-h);
  });
}
function plume(a,x,y,u,v,r,bend){
  const d=Math.hypot(u-x,v-y)||1,dx=(v-y)/d,dy=(x-u)/d;
  const at=(t,s)=>[x+(u-x)*t+dx*s,y+(v-y)*t+dy*s];
  const l=at(.44,bend+r),m=at(.58,bend),b=at(.49,bend-r),tip=[u,v];
  poly(a[1],...at(0,r*.6),...l,...tip,...b,...at(0,-r*.6));
  poly(a[2],x,y,...at(.44,bend+r-1),...tip,...at(.52,bend-r*.78));
  poly(a[3],x,y,...at(.36,bend+r*.8),...tip,...m);
  path(a[4],...at(.06,r*.6),...l,...tip);
  path(a[0],...at(.05,-r*.6),...b,...tip);
  path(a[4],...at(.23,bend*.52),...m,...at(.86,bend*.32));
  line(a[5],...l,...at(.65,(bend+r)*.63));
}
function turbine(a,b,x,y,r){
  oval(ink,x,y,r+1);oval(a[1],x,y,r);oval(a[3],x,y-1,r-1);
  oval(ink,x,y,r-2);oval(b[2],x,y,r-4);
  for(let i=0;i<8;i++){
    const u=TAU*i/8;
    line(a[4],x+(r-1)*cos(u),y+(r-1)*sin(u),x+(r-3)*cos(u),y+(r-3)*sin(u));
    const spin=u+age*.08;
    line(b[4],x+(r-4)*cos(spin),y+(r-4)*sin(spin),x+(r-6)*cos(spin+.4),y+(r-6)*sin(spin+.4));
  }
  oval(b[3],x,y,r-6);cross(b,x,y,r-5);
}
function crusher(){
  for(const k of [-1,1])for(let i=0;i<3;i++){
    const sway=sin(age*.32+i*2)*walk*k,x=k*(18+11*i)+sway*5,y=-24+i*3+sway*3;
    pipe(jet,k*9,-30,x,y,4);pipe(steel,k*11,-33,x,y-2,2);
    plume(violet,x,y,x+k*8,-1+min(0,sway)*6,4,k*3);
    plate(rust,x,y,5,5,3);pin(amber,x,y);
  }
  local(snap*3-jolt,-38+wave*2+down+press*4,1,()=>{
    // Intergrown amethyst facets, lit from beneath.
    for(let k=-2;k<=2;k++){
      const x=11*k,h=-53+abs(k)*7-press*5;
      poly(violet[1],7*k-6,-9,x-6,h+9,x,h,x+6,h+8,7*k+6,-9);
      poly(violet[3],x-6,h+9,x,h,x+3,h+11,8*k,-11);
      poly(violet[2],x+4,h+10,x+6,h+9,7*k+5,-10,8*k,-11);
      path(violet[4],x-6,h+9,x-1,h+13,x+5,h+8);
      path(violet[5],x-5,h+9,x,h,x+2,h+4);
    }
    plate(violet,0,-6,28,14,10);plate(jet,1,3,24,13,8);
    for(let k=0;k<5;k++)line(steel[3],k*4-8,10,k*4-6,14);
    for(let k=-1;k<=1;k++){
      lens(amber,k*11+1,2-abs(k)*2,5);
      line(ink,k*11-4,-4-abs(k)*2,k*11+6,-3*abs(k));
      box(ink,k*11+3,1-abs(k)*2,1,4);
    }
    for(const k of [1,-1]){
      shard(ivory,k*13,8,k*8,20-press*3,4);
      local(k*(36+snap*5),-5+k*wave*4-press*10,k,()=>{
        pipe(steel,-18,7,0,0,4);
        // Split, toothed pincers open to vent and close on release.
        for(const jaw of [-1,1]){
          const lift=press*6-snap*7;
          poly(rust[1],-7,3*jaw,-6,12*jaw,5,(17+lift)*jaw,18,(17+lift)*jaw,26,(8+lift)*jaw,16,(10+lift)*jaw,4,3*jaw);
          poly(rust[3],-5,5*jaw,-4,12*jaw,5,(16+lift)*jaw,17,(16+lift)*jaw,24,(10+lift)*jaw,13,(13+lift)*jaw,4,6*jaw);
          path(rust[4],-5,12*jaw,5,(17+lift)*jaw,17,(17+lift)*jaw,26,(8+lift)*jaw);
          shard(ivory,11,(9+lift)*jaw,16,(5+lift)*jaw,3);
          path(rust[5],6,(15+lift)*jaw,14,(15+lift)*jaw,17,(14+lift)*jaw);
        }
        plate(rust,0,0,10,11,6);turbine(rust,amber,0,0,8);
      });
    }
    shard(pink,1,-13,1,-33,6);turbine(violet,cast?amber:pink,1,-15,9);
    if(snap)cross(pink,1,-15,13);
  });
}
function bootsHeavy(a){
  for(const k of [1,-1]){
    const x=k*(12+stride*8),y=-1+min(0,cos(age*.32)*walk*k)*7;
    pipe(jet,k*8,-35,x-3,y-14,6);boot(a,x,y,6);
    plate(a,x-2,y-13,7,7,4);pin(sun,x-2,y-13);
    box(a[1],x-4,y-9,9,2);box(a[4],x-4,y-7,9);
    box(ink,x-5,y-1,14,2);
    for(let i=0;i<3;i++)box(steel[3],x-4+i*5,y-1,3);
  }
}
function furnace(){
  bootsHeavy(rust);
  local(snap*4-jolt,-45+wave*2+down+abs(stride)*3+press*4,1,()=>{
    for(const k of [-1,1])local(k*19,-34,k,()=>{
      plate(jet,0,3,6,13,3);
      for(let i=-1;i<=1;i++){
        const h=16+sin(age*.32+i*2+k)*4+press*8+snap*4;
        plume(i===0?amber:rust,3*i,-8,5*i+wave*3,-h,3,-2);
      }
      plate(steel,0,-8,7,4,2);box(amber[3],-5,-9,10,2);
      for(let j=0;j<3;j++)box(steel[3],-5,-3+j*3,10);
    });
    // Blackened iron firebox and exposed heat grating.
    plate(rust,0,-1,21,24,9);
    plate(jet,0,0,17,18,7);
    oval(rust[2],0,0,14,14);oval(amber[2],0,1,13);
    for(let i=-2;i<=2;i++){
      const x=i*5,y=-7+round(sin(age*.32+i)*3-press*3);
      box(amber[3],x-1,y,3,10-y);
      box(amber[4],x-1,y+5,3,7-y);box(amber[5],x,y+6,1,6-y);
      line(ink,x+2,-9,x+2,10);
      line(jet[2],x+3,-9,x+3,10);
    }
    for(const k of [-1,1]){box(ink,-13,k*9,27,2);box(rust[3],-13,k*9-1,27)}
    plate(jet,0,-24,12,11,6);
    plate(rust,0,-28,14,7,5);box(rust[4],-15,-24,31);
    for(const k of [-1,1]){
      box(rust[1],k*6,-32,2,7);box(rust[4],k*6+2,-32,1,7);
      box(rust[4],k*10,-29,2,2);
    }
    visor(amber,-5,-22,15);
    for(let j=-1;j<=1;j++)box(steel[3],j*3,-18,2,4);
    for(const k of [-1,1]){
      const x=k*30+(k>0?snap*21-press*7:snap*5),y=13+wave*3*k-press*12-snap*(k>0?13:3);
      pipe(steel,k*23,-10,x,y,8);pipe(jet,k*23,-9,x,y,4);
      plate(rust,k*24,-12,13,11,6);
      for(let j=-1;j<=1;j++)line(jet[1],k*24+j*6-2,-7,k*24+j*6+1,-12);
      box(rust[4],k*24-11,-6,23);pin(sun,k*24,-17);
      local(x,y,k,()=>{
        plate(jet,0,1,11,11,5);
        if(k>0&&snap){
          for(const t of [-1,1])plume(steel,4,t*6,17,t*2,3,-4*t);
        }else for(let i=-1;i<=1;i++){
          plate(steel,i*6,8,3,6,2);
          line(ink,i*6-2,10,i*6+2,10);
        }
        plate(rust,0,-2,11,7,4);
        // Stamped VII unit number.
        path(ink,-7*k,-5,-5*k,0,-4*k,0,-2*k,-5);
        for(const j of [1,5])box(ink,j*k,-5,2,6);
        box(rust[4],-8,2,16);
      });
    }
  });
}
function queen(){
  const sway=wave*4+snap*5-jolt,h=-56+press*6+down-snap*4;
  for(const k of [-1,1])local(0,0,k,()=>{
    for(let j=1;j>=0;j--){
      const x=26+j*14+wave*4*k,y=-21+j*7+wave*3;
      pipe(mint,0,-10,x*.6,y-5,4);pipe(mint,x*.6,y-5,x,y,3);
      plume(mint,x-2,y-1,x+10,-1,5,3);
      ball(mint,x-1,y-1,4);dot(leaf[4],x-1,y-3);
      shard(leaf,x*.7,y-3,x*.7+4,y-12,3);
    }
    plume(mint,3,-15,43,-46+wave*6,8,-7);
    plume(leaf,4,-10,43,-30+wave*6,6,-6);
  });
  pipe(mint,0,-7,sway,h,7);
  for(let i=0;i<3;i++){
    const k=2*(i%2)-1,y=-6-i*8;
    plume(leaf,0,y,27*k+sway,y-13,6,3*k);
    plume(mint,0,y,-23*k+sway,y-11,5,-4*k);
  }
  local(sway,h,1,()=>{
    // Petals flare out around a hinged maw. Pollen bulbs sit on each stem.
    for(let i=0;i<10;i++){
      const u=(i+.5)*TAU/10+wave*.14,x=cos(u),y=sin(u),r=36+(i%2)*5-press*4+snap*4;
      const a=i%2?red:pink;
      plume(a,10*x,10*y,x*r,y*r,10,4);
      line(a[4],x*23,y*23,x*29,y*29);
      ball(a,x*20,y*20,5);
      dot(a[5],x*26,y*26);
    }
    const gap=round(press*5+2+wave*2-snap*3);
    oval(ivory[1],1,2,19,14+gap);
    oval(ivory[3],1,2,18,13+gap);
    oval(ink,1,2,17,12+gap);
    oval(red[1],1,4,11,7+gap);oval(ink,1,3,8,6+gap);
    for(const k of [-1,1])for(let j=-2;j<=2;j++){
      const x=2+j*6,y=k*(11-abs(j)*1.6+gap)+2;
      shard(ivory,x,y,x-j*1.5,y-k*(j%2?10:6),3);
    }
    for(let j=-1;j<=1;j++)plume(sun,j*6,-10,j*13,-30+5*abs(j),4,j*2);
    for(const k of [-1,1]){
      const y=-3-gap;
      shard(ivory,1+k*13,y,1+k*10,y+11,3);
    }
    lens(amber,2,-11,8);
    oval(ink,4,-11,2,6);box(white,4,-14,2,2);
    path(red[1],-9,-18,3,-21,14,-16);
    if(cast)cross(sun,4,-11,6);
  });
}
function mammoth(){
  const y=-36+wave*2+press*4+abs(stride)*3+down;
  for(const side of [1,-1])for(const k of [-1,1]){
    const x=k*18+side*(6+k*stride*7),h=-3+min(0,cos(age*.32)*walk*side*k)*6;
    const a=side===1?jet:ice;
    pipe(a,k*18,y,x,h-6,6);plate(a,x+1,h-4,8,6,3);
    if(side<0){
      for(let j=0;j<3;j++)box(ice[4],x-2+4*j,h-3,3,4);
      path(ice[1],x-6,h-11,x+1,h-8,x+7,h-9);
      line(ice[4],x-4,h-14,x+3,h-12);
    }
  }
  local(snap*6-jolt,y,1,()=>{
    plume(ice,-26,-5,-47,-24+wave*7,4,-3);
    oval(blue[1],-6,-8,29,23);oval(ice[2],-8,-11,26,20);
    for(let j=0;j<5;j++){
      const x=-28+j*8,h=-44-(j%3)*5;
      plume(ice,x,-18,x-9,h,6,-3);
      plume(j%2?steel:ice,x,-4,x-7,13+j%3*4,6,-3);
      path(blue[1],x-1,-16,x+3,-12,x,-6);
      path(ice[3],x-2,-16,x+2,-12,x-1,-7);
    }
    local(0,press*6-snap*3,1,()=>{
      // Far tusk, segmented trunk, then the near sabre, in depth order.
      plume(ivory,29,1,61,-12-snap*9,5,-11);
      const tip=11-snap*21-press*5-wave*3;
      pipe(ice,32,-8,39,15,5);pipe(ice,39,15,51,17,4);pipe(ice,51,17,55,tip,4);
      for(let j=0;j<4;j++)line(ice[1],33+j,1+j*4,40+j,4*j-2);
      plate(ice,56,tip,5,4,2);box(jet[1],54,tip-1,5,2);
      oval(ice[1],17,-11,22,21);oval(ice[3],20,-16,20,18);
      for(let i=0;i<4;i++)plume(ice,13+i*6,-21,7+9*i,-41+abs(2-i)*4,5,2);
      for(let i=0;i<4;i++)plume(i%2?blue:ice,12+i*5,-9,5+i*6,15+i%2*3,5,-4);
      poly(ink,19,-18,30,-15,41,-16,37,-10,24,-10);
      path(ice[4],19,-19,29,-16,40,-17);
      path(q[3],24,-15,30,-13,38,-14);
      box(ice[5],30,-14,5,2);box(ink,34,-14,1,3);
      plume(blue,16,-19,-14,-29,13,6);plume(blue,12,-7,-6,6,9,-3);
      turbine(ice,q,3,-12,11);
      // Curved ivory against dark fur.
      poly(ivory[1],11,-6,22,6,32,9,48,7,62,-3-snap*9,53,11,38,16,20,14,9,3);
      poly(ivory[3],11,-6,22,6,32,9,48,7,62,-3-snap*9,50,11,37,14,20,12,10,2);
      path(white,12,-6,23,5,32,8,48,6,62,-3-snap*9);
      line(ivory[4],21,8,34,10);line(ivory[2],23,5,19,13);
      plate(steel,13,0,5,6,3);pin(ice,13,0);
    });
  });
}
function conductor(){
  bootsHeavy(jet);
  local(snap*4-jolt,-47+wave*2+down,1,()=>{
    // Wind catches the coat lining and scarf on different beats.
    poly(jet[1],-12,-14,12,-14,10,14,22,28,6,26,0,19,-24,32,-33,25,-16,11);
    poly(red[1],-12,10,-5,17,-24,29,-31,25);
    path(sun[3],-15,14,-31,25,-24,29,-3,16);
    plume(red,-8,-11,-44,-26+wave*6,5,-4);
    plume(rust,-8,-10,-49,-8+sin(age*.32)*7,4,4);
    plate(jet,0,1,13,17,6);
    for(const k of [1,-1])local(k*3,-5,k,()=>{
      poly(steel[2],-3,8,4,-11,11,-5,7,-2,9,0);
      path(sun[4],7,-8,10,-5,6,-2,8,0,-3,8);
      for(let i=0;i<2;i++)pin(sun,2,i*5+8);
    });
    plate(rust,0,15,13,4,2);pin(sun,1,14);
    plate(jet,3,-24,12,11,6);
    // A brass railway cap and raven's beak.
    poly(steel[2],-3,-28,12,-30,15,-22,9,-15,2,-16);
    poly(ink,0,-26,13,-29,15,-23,8,-21,4,-21);
    path(amber[4],4,-25,9,-23,13,-25);box(white,8,-24,3);
    poly(sun[2],10,-22,15,-23,23,-18,20,-13,18,-17,9,-17);
    path(sun[4],10,-22,15,-23,23,-18,20,-13);
    line(ink,12,-19,19,-18);pin(sun,-4,-23);
    for(let j=0;j<3;j++)plume(jet,-4,-25,-14-j*3,-18+j*4,3,1);
    poly(jet[3],-11,-35,-6,-41,10,-44,18,-40,15,-32,-7,-28);
    poly(jet[2],-10,-34,11,-41,17,-40,14,-33,-6,-28);
    path(steel[4],-10,-36,-6,-40,10,-43,17,-40);
    path(sun[3],-8,-32,6,-34,16,-36);
    poly(ink,-6,-31,15,-34,23,-29,4,-28);
    path(sun[4],-5,-30,4,-28,22,-29);
    shard(sun,4,-34,4,-41,4);pin(sun,4,-34);
    plume(red,-8,-16,12,-12,4,-3);line(red[4],-4,-13,8,-11);
    for(const k of [1,-1]){
      const x=25+4*k-snap*(5+k*2)+press*4,y=5-k*8+wave*2-press*3-snap*3;
      const sx=k*13,u=sx+k*5;
      pipe(jet,sx,-7,u,y+5,5);pipe(steel,u,y+5,x,y,4);
      pipe(jet,u,y+5,x,y,3);
      plate(jet,x-4,y+1,5,6,3);box(sun[3],x-7,y-1,2,6);
      plate(jet,sx,-8,8,7,4);box(sun[3],sx-7,-5,14,2);pin(sun,sx,-9);
      pipe(rust,x+3,y-3,x,y+6,2);
      gun(k>0?sun:steel,amber,x,y-4,24,3);
      plate(sun,x+5,y-5,7,5,3);pin(rust,x+6,y-5);
      for(let j=0;j<3;j++)box(jet[1],x+10+j*3,y-6,2,3);
      box(rust[4],x+20,y-10,3,2);
      if(snap>.5)shard(amber,x+27,y-4,x+35,y-4-5*k,2);
    }
  });
}
function seraph(){
  local(snap*3-jolt,-46+wave*3+down,1,()=>{
    halo(sun,1,-22,19,19,age*.04);
    for(const k of [-1,1])local(7*k,-9,k,()=>{
      // Splayed, overlapping primaries; raise the fan during windup.
      for(let j=0;j<7;j++){
        const x=50-j*3,y=-38+j*10+wave*(7-j*.6)-press*9+snap*8;
        plume(j%3===1?red:ivory,0,0,x,y,6,6);
      }
      for(let j=0;j<4;j++)plume(red,0,2,35-j*5,-26+j*12+wave*3-press*5,6,3);
      plume(sun,-2,3,25,-17+wave*3,4,-3);
      for(let j=0;j<3;j++)pin(sun,10+j*4,-2-j*3);
    });
    for(let j=-2;j<=2;j++){
      const x=j*10+wave*5,h=41-abs(j)*5;
      plume(j%2?red:jet,j*3,1,x,h,7,j*2);
      line(sun[3],x-2,h-5,x,h);
    }
    plate(red,0,0,12,18,8);turbine(sun,amber,1,-2,9);
    hood(ivory,1,-22,true);
    for(let j=-1;j<=1;j++)plume(sun,1+j*6,-28,1+j*13,-44+abs(j)*4,4,j*2);
    poly(ink,-6,-25,2,-30,11,-25,9,-18,3,-12,-4,-17);
    poly(ivory[3],-4,-25,3,-28,10,-25,8,-18,3,-13,-3,-19);
    path(white,-4,-25,3,-28,10,-25,7,-18);
    poly(ink,-4,-24,2,-21,9,-24,7,-20,3,-19,-2,-20);
    path(ink,-3,-22,2,-20,8,-23);
    box(amber[3],0,-21,2);box(amber[3],6,-22,2);
    for(let j=0;j<3;j++)box(ivory[1],1+j*2,-18,1,3);
    pin(red,3,-28);
    const x=25+snap*9-press*7;
    pipe(ivory,-11,-7,1,11,4);plate(ivory,-10,-8,6,7,3);pin(red,-10,-8);
    pipe(red,1,11,x,3,3);pipe(sun,x-5,34,x+4,-34,2);
    plate(jet,x,3,5,5,3);
    for(let i=-1;i<=1;i++)line(ivory[3],x-3,3+i*2,x+3,2+i*2);
    shard(red,x-4,29,x-6,39,4);
    plume(red,x+4,-32,x-13,-39,5,-3);
    plume(red,x+4,-32,x+24,-16,7,4);
    plume(ivory,x+21,-21,x+18,12,5,5);
    turbine(sun,cast?amber:red,x+4,-31,8);
    if(snap)cross(amber,x+4,-31,11);
  });
}
function ark(){
  local(-jolt+snap*4,-50+wave*3+down,1,()=>{
    const phase=age*(walk ? .32 : .16),ring=40-press*5+snap*4;
    halo(violet,0,0,ring+2,ring+2,phase*.5);
    halo(q,0,0,ring-1,ring-1,-phase*.5);
    for(let k=0;k<8;k++){
      const u=k*TAU/8+phase/8,x=ring*cos(u),y=ring*sin(u);
      const v=u+1.2+sin(phase+u)*.42+press*.7-snap*.9;
      const z=x+10*cos(v),h=y+5*sin(v);
      pipe(jet,14*cos(u),14*sin(u),x,y,4);
      line(violet[3],21*cos(u),21*sin(u),x,y);
      pipe(steel,x,y,z,h,2);plate(steel,x,y,5,5,3);pin(q,x,y);
      plume(violet,z,h,z+17*cos(v+.4),h+7*sin(v+.4),5,2);
      pin(ice,z,h);
    }
    oval(ink,0,0,30);oval(jet[2],0,0,28);oval(jet[1],0,0,25);
    halo(q,0,0,24,24,-phase*.5);
    for(let j=0;j<4;j++){
      const u=PI/2*j-phase*.25;
      plume(ice,19*cos(u),19*sin(u),35*cos(u+.34),35*sin(u+.34),7,2);
      pin(jet,23*cos(u),23*sin(u));
    }
    // A contracting pupil inside an independently turning radial iris.
    oval(ink,0,0,19);oval(q[2],0,0,17);oval(q[3],1,0,15);
    for(let i=0;i<24;i++){
      const u=TAU*i/24-phase*.5,t=i%3?13:10;
      line(q[i%2?4:2],16*cos(u),16*sin(u),t*cos(u+.2),t*sin(u+.2));
    }
    const cx=3+wave*2,rx=5-round(press*3)+round(snap*3);
    oval(q[4],cx,0,rx+2,14);oval(jet[0],cx,0,rx,13);
    oval(violet[2],cx+1,0,max(1,rx-2),7);
    line(ink,cx+1,-5,cx+1,6);cross(ice,cx+2,-6,4);
    if(snap)cross(ice,cx,0,13);
  });
}

const poses=[
  beast,soldier,flight,soldier, machine,orbit,botany,beast,
  orbit,machine,flight,machine, botany,botany,flight,botany,
  beast,soldier,flight,orbit, soldier,machine,soldier,flight,
  soldier,soldier,orbit,soldier, orbit,soldier,orbit,soldier,
  whale,crusher,furnace,queen,mammoth,conductor,seraph,ark
];
// Anatomy, habitat pigments and behavior are inherited independently. A
// mutation trades one strength for another; map difficulty stays in Run.
//                                      HP  pace  poise  power  near   far
const morphs=[
 ['棘冠','Spined',  1.02,1.03,.91,1.07,'bomb','lob'],
 ['甲壳','Plated',  1.17,.84,1.32,.93,'shield','pull'],
 ['风翼','Finned',   .88,1.20,.87,1.03,'bite','dash'],
 ['晶脊','Crystal',  .94,.95,1.08,1.12,'nova','beam'],
 ['浮核','Orbital', 1.04,.94,.96,1.04,'fan','drop'],
 ['链尾','Tether',   .96,1.08,1.04,.99,'pull','shell']
];
const dyes=[cyan,violet,amber,mint,ice,sun,red,pink];
const pigment=['#42ecf5','#c28afa','#ff9942','#49eed0','#a6e5ff','#ffd742','#ff536a','#fa8add'];
const climates=[[2,5],[1,3],[0,1],[0,4],[1,3],[2,5],[0,5],[3,4]];
function adapt(m,room,waveIndex){
  if(m.boss||m.rival||m.type>=32||m.genome)return m;
  // Summons have serials too. Combat and loot randomness never enter here.
  const seed=room.seed^Math.imul(waveIndex,0x1d78e7)^Math.imul(m.serial,0x41c64e6d)^Math.imul(m.type+1,0x537bd31);
  const roll=MugenRoute.random(seed),pick=a=>a[Math.floor(roll()*a.length)];
  const native=Math.floor(m.type/4),zone=room.cabin==='plane'?0:room.cabin==='train'?5:room.theme;
  const family=poses[m.type]===flight?[2,4]:poses[m.type]===soldier?[1,5]:
    poses[m.type]===machine?[1,3]:poses[m.type]===beast?[0,2]:poses[m.type]===botany?[0,5]:[3,4];
  const favored=roll()<.5?climates[zone]:family;
  const form=roll()<.72?pick(favored):Math.floor(roll()*morphs.length);
  const tone=pick([zone,zone,native,Math.floor(roll()*8)]);
  const growth=Math.floor(roll()*3),period=m.elite?2:2+Math.floor(roll()*2);
  const [zh,en,hp,speed,poise,power,near,far]=morphs[form];
  const high=m.fly||m.y<215;
  const short=m.fly&&form===1?'nova':near;
  const long=m.fly&&form===2?'fan':high&&form===0?'drop':far;
  m.genome={form,tone,growth,period,near:short===m.style?(short==='nova'?'shield':'nova'):short,
    far:long===m.style?'gun':long,reach:65+growth*13};
  m.baseHp=m.maxHp;
  m.hp=m.maxHp=round(m.baseHp*hp*(.96+growth*.04));
  m.poise=m.maxPoise=round(m.maxPoise*poise);
  m.speed*=speed*(1.04-growth*.04);
  m.attackScale=(m.attackScale||1)*power;
  m.color=pigment[tone];
  m.zh=zh+'·'+m.zh;m.en=en+' '+m.en;
  return m;
}
// New moving limbs mount behind the body's actual shoulder and recoil with
// the base pose, so the silhouette is legible without covering a weapon.
function appendage(gene){
  const a=cast?amber:dyes[gene.tone],k=gene.growth;
  const height=poses[id]===soldier?32:poses[id]===beast?19:poses[id]===flight?26:23;
  const broad=poses[id]===flight||poses[id]===machine||id===12||id===20;
  const x=round(snap*5-press*3-jolt-(broad?7:0)),y=round(-height+down+wave*1.5+press*2-(broad?3:0));
  local(x,y,1,()=>{
    switch(gene.form){
      case 0:
        for(let i=0;i<3+k;i++){
          const u=i*4-14;
          shard(a,u,-4,u-13+wave*2,-14-i*2-k*2-press*4,5);
        }
        break;
      case 1:
        for(let j=0;j<3;j++){
          const u=-21+j*3-k,v=5-j*7;
          ball(steel,u,v,8,6);pipe(a,u-5,v-3,u+4,v-1,1);pin(a,u-4,v+2);
        }
        break;
      case 2:
        wing(a,-3,-3,23+k*4,13+wave*7+press*5);
        for(let i=0;i<=k;i++)shard(a,-12,-1,-26-3*i,6+i*3+wave*3,2);
        break;
      case 3:
        for(let i=0;i<=k+1;i++){
          const xx=-7-i*5;
          shard(a,xx,0,xx-i*3,-27+4*i+wave*2-press*3,5);
        }
        cross(a,-7,-27+wave*2-press*3,3);
        break;
      case 4:
        for(let i=0;i<2+k;i++){
          const angle=age*.16+i*TAU/(2+k);
          const u=round(-10+18*cos(angle)),v=round(-5+14*sin(angle));
          line(a[1],-8,0,u,v);ball(a,u,v,4);cross(a,u,v,2+round(press*2));
        }
        break;
      case 5:{
        let u=-8,v=1;
        for(let i=1;i<=4+k;i++){
          const tx=u-5,ty=round(sin(age*.32-i*.64)*6-i*1.4-press*i);
          pipe(steel,u,v,tx,ty,1);pin(a,tx,ty);u=tx;v=ty;
        }
        lens(a,u,v,4);break;
      }
    }
  });
}
const cache=new Map();
const lit=new Map();
for(const bank of [steel,jet,ivory,sun,rust,red,pink,violet,blue,ice,cyan,mint,leaf,amber])
  for(let j=0;j<6;j++)lit.set(bank[j],j<2?ivory[3]:j===2?ivory[4]:white);
// Visitors occupy a guardian slot without extending the 40-creature spawn
// pool. Their names and animation rigs follow the same IDs as the squad.
function rival(id){
  const hero=window.endlessCast?.find(h=>h.id===id);
  const z=id==='zhou',x=id==='x';
  return {rival:id,zh:z?'周姐':x?'X 的幻影':hero?.name||id,
    en:z?'Zhou':x?'Phantom X':hero?.en||id,
    style:z?'leap':'dash',color:z?'#d88aff':x?'#82f5ff':hero?.color||'#ff643d',
    hp:z?1.5:1,attackScale:z?1.5:1,speed:z?1.04:x?1.13:1,fly:false};
}
function drawRival(ctx,m,t){
  const id=m.rival,age=m.age??t;
  ctx.save();
  if(m.flash>2)ctx.globalAlpha*=.73;
  if(id==='zhou'){
    window.ZhouArt.boss(ctx,m);
  }else{
    const w=m.tell>0,hit=m.swing>0||m.travel>0,x=id==='x';
    const heavy=['shield','bomb','nova','drop','leap'].includes(m.skill);
    const pose=w||hit?heavy?'heavy':'light':abs(m.vx)>.22?'walk':'idle';
    const mid=heavy?18:10,length=heavy?40:27;
    const k=w?round(mid*(1-m.tell/m.wind)):m.travel?mid:
      hit?mid+round((length-mid-1)*(1-m.swing/16)):0;
    const actor={id,pose,y:308,face:m.face,vx:m.vx,progress:k/(length-1),mag:8,ammo:6,
      variant:x?heavy?'cleave':'thrust':'',route:heavy?'K':'J',phantom:x,
      action:w||hit?{time:k,def:{length,hits:[{start:mid,reach:heavy?101:91}]}}:null};
    if(x){
      for(let i=0;i<8;i++){
        const u=(age+i*11)%91;
        ctx.fillStyle=i%2?'#bcffff':'#69d3ff';
        ctx.fillRect(round(-8+sin(age*.045+i)*31),-u,1,1+i%4);
      }
      if(m.travel){
        for(let j=2;j>=1;j--){
          ctx.save();ctx.translate(-28*j,0);ctx.globalAlpha*=.36/j;
          window.drawFighter(ctx,id,pose,age,actor.progress,actor);ctx.restore();
        }
      }
      ctx.globalAlpha*=.85;
    }
    window.drawFighter(ctx,id,pose,age,actor.progress,actor);
  }
  if(m.flash>0){
    ctx.fillStyle='#ffffdc';
    for(let i=-1;i<=1;i+=2){
      ctx.fillRect(i*14-6,-48,13,2);ctx.fillRect(i*14,-54,2,14);
    }
  }
  ctx.restore();
}
function draw(ctx,m,t=0){
  if(m.rival){drawRival(ctx,m,t);return}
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
  const gene=m.genome;
  const key=[id,frame,walk,press,snap,flash,jolt,cast,!!m.enraged,gene?.form,gene?.tone,gene?.growth].join('/');
  let canvas=cache.get(key);
  const w=boss?W:132,h=boss?H:80;
  if(canvas){
    cache.delete(key);
  }else{
    age=frame*(walk?TAU/.32/8:TAU/.32/6);
    wave=sin(TAU*frame/(walk?8:12));
    stride=walk*wave;
    p=gene?dyes[gene.tone]:palettes[id];q=cast||m.enraged?amber:p===sun||p===rust?cyan:p;
    buf.fill(0);ox=X;oy=Y;flip=1;
    if(gene)appendage(gene);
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
window.MugenBeasts={list,draw,rival,adapt};
})();
