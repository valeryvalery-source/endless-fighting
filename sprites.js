// Endless | Fighter sprites. All coordinates are in native arena pixels.
// Limb geometry is rasterized into a reusable, transparent pixel buffer.
(() => {
  'use strict';
  const W = 236, H = 218, X = 108, Y = 174;
  const surfaces = new Map();
  const buffer = document.createElement('canvas').getContext('2d').createImageData(W,H);
  const pixels = new Uint32Array(buffer.data.buffer);
  const base = new Uint32Array(pixels.length);
  const {abs,min,max,round,floor,cos,sin,PI,hypot} = Math;
  const clamp = x => min(max(x,0),1);
  const mix = (a,b,t) => a + (b-a)*t;
  const ease = x => (1 - cos(clamp(x)*PI))*.5;
  const rgba = hex => parseInt('ff'+hex.slice(4)+hex.slice(2,4)+hex.slice(0,2),16);
  const ramp = str => str.split(' ').map(rgba);

  // Each local palette runs from its deepest shadow to its specular edge.
  const [ink,white,ice,lemon] = ramp('080a1b fffbf1 d5ffff fff3ac');
  const black=ramp('09051b 0d0a27 211a42 424774 7d8eb8 bad8ff');
  const steel=ramp('090820 161635 39385a 6a76a4 a6cdff e0f9ff');
  const silver=ramp('211633 473f75 919ace d9d8f6 fffcff ffffff');
  const blue=ramp('090623 191136 212967 395aca 47bbfa 8afbff');
  const aqua=ramp('092658 0644a3 0078eb 00e8fc 60ffff eaffff');
  const red=ramp('300f30 600432 b80738 ff203f ff7443 ffd67b');
  const purple=ramp('0e0522 210e44 511572 9728ca d674ff f6cdff');
  const pink=ramp('3a073e 810660 c80087 ff1cab ff7ce3 ffe1ff');
  const gold=ramp('381031 83202b ea5314 ffad08 ffe53d fff6b4');
  const sand = ramp('612639 a6413a c56b50 ed9871 f4c08f ffdfac');
  const skin = ramp('632843 a14459 d6746e f6ad91 ffd3ad fff1cc');
  const teal = ramp('0d2240 133950 126578 169e9d 54dbbc a4fff0');
  const coral = ramp('611d46 b83049 ec4d35 ff812e ffbc51 ffe593');
  const ash = ramp('181530 30223e 523d54 715774 947a87 d1a694');
  const wood=ramp('280e2a 701333 b83628 ef6034 ff9850 fffcaa');
  const flame = ramp('8d1644 cf1c34 f94022 ff8420 ffd63d ffffc4');
  const ghost=ramp('11153c 1532af 216aff 44caff 8bffff f1ffff');
  const lavender=ramp('251040 573174 966bb9 c39aff ebdcff fffaff');
  const turquoise=ramp('041032 004276 00888d 08eada 56fff2 e2ffff');
  const pale=ramp('6c4551 a57070 e49586 ffd0ac ffeacb fff6e9');
  const brown=ramp('1c0d25 4d1330 96232c d94a28 f57939 fdb47c');
  const umber=ramp('361933 58232c 873e35 b16a48 dc935f ffc989');
  const willow=ramp('101430 004246 008e76 00f597 81ffd8 e0ffef');
  const ivory=ramp('28123f 583260 b67d9d efbecc fff0dc fffffb');
  // The pivot and cadence are specific to each style of movement.
  // Hands: forward x/y, rear x/y (relative to collar), angle of weapon.
  const rigs={
    jiahui:{ hips:33, width:8, stride:15, lean:2, breath:60, glow:gold },
    steve:{ hips:38, width:8, stride:16, lean:2, breath:66, glow:ramp('07283a 114661 168786 15cebe 82f7eb edffff') },
    zenith:{ hips:38, width:7, stride:16, lean:2, breath:68, glow:ramp('350b24 721036 bd1932 ef3549 ff8180 ffffdd') },
    fei:{ hips:38, width:8, stride:17, lean:2, breath:61, glow:ramp('261128 8e3838 cd692a ffc344 ffe89e fffff2') },
    leo:{ recruit:true,hips:37, width:10, arm:6, thigh:7, shin:6, shirt:black, trim:steel, glow:gold,
      pace:24, breath:67, stride:20, lean:2, ready:[7,16,24,14,-11], win:[23,-4,9,18,-66], reach:[48,55,66] },
    tony:{ recruit:true,hips:36, width:8, arm:5, thigh:5, shin:5, shirt:silver, trim:red, glow:red,
      pace:24, breath:72, stride:16, lean:-2, ready:[-6,24,21,10,0], win:[17,-7,-6,22,0], reach:[45,53,58] },
    seer:{ recruit:true,hips:39, width:8, arm:5, thigh:6, shin:5, shirt:black, trim:flame, glow:flame,
      pace:26, breath:89, stride:15, lean:-3, ready:[-9,17,25,7,0], win:[19,-12,1,9,0], reach:[45,54,57] },
    leoni:{ recruit:true,hips:35, width:7, arm:5, thigh:6, shin:5, shirt:black, trim:blue, glow:ghost,
      pace:17, breath:51, stride:23, lean:8, ready:[-15,19,20,4,26], win:[12,-13,-6,18,-148], reach:[48,58,64] },
    lily:{ recruit:true,hips:38, width:7, arm:4, thigh:5, shin:4, shirt:teal, trim:turquoise, glow:willow,
      pace:21, breath:76, stride:16, lean:0, ready:[4,10,25,16,9], win:[-19,-17,26,-7,-36], reach:[44,53,45] },
    james:{ recruit:true,hips:30, width:14, arm:9, thigh:9, shin:7, shirt:umber, trim:ash, glow:gold,
      pace:26, breath:47, stride:25, lean:10, ready:[-12,31,24,21,0], win:[-21,-24,25,-24,0], reach:[52,62,66] },
    yang:{glow:steel},
    pan:{ hips:34, width:9, arm:6, thigh:7, shin:6, shirt:steel, trim:steel, glow:aqua,
      pace:22, breath:63, stride:22, lean:6, ready:[-4,20,20,6,22], win:[-14,-20,16,22,-131], reach:[66,77,83] },
    zoe:{ hips:40, width:7, arm:5, thigh:6, shin:5, shirt:black, trim:purple, glow:pink,
      pace:23, breath:83, stride:17, lean:-3, ready:[-6,20,27,8,0], win:[19,-13,-9,21,0], reach:[44,52,46] },
    x:{ hips:40, width:9, arm:6, thigh:6, shin:6, shirt:black, trim:steel, glow:ghost,
      pace:26, breath:89, stride:17, lean:3, ready:[-7,23,22,14,27], win:[14,0,15,23,-63], reach:[49,60,59] },
    river:{ hips:35, width:10, arm:7, thigh:7, shin:7, shirt:black, trim:silver, glow:gold,
      pace:21, breath:48, stride:22, lean:4, ready:[4,13,24,4,0], win:[-11,-21,14,2,0], reach:[45,52,57] },
    lee:{ hips:35, width:10, arm:6, thigh:7, shin:6, shirt:silver, trim:silver, glow:turquoise,
      pace:19, breath:36, stride:21, lean:7, ready:[4,6,22,0,0], win:[13,-17,-9,-18,0], reach:[45,51,57] },
    sample:{ hips:42, width:7, arm:4, thigh:5, shin:4, shirt:silver, trim:silver, glow:lavender,
      pace:20, breath:72, stride:15, lean:-1, ready:[22,9,8,17,-56], win:[25,-5,8,18,-92], reach:[43,46,45] },
    scarlett7:{ hips:40, width:6, arm:4, thigh:5, shin:4, shirt:ivory, trim:ivory, glow:aqua,
      pace:27, breath:85, stride:15, lean:-3, ready:[20,16,-8,20,0], win:[22,-13,-12,5,0], reach:[46,53,59] },
    jessie:{ hips:32, width:7, arm:5, thigh:6, shin:5, shirt:black, trim:black, glow:ghost,
      pace:18, breath:51, stride:17, lean:2, ready:[7,11,27,14,-12], win:[10,15,18,-9,-22], reach:[45,51,49] },
    nikolaos:{ hips:36, width:9, arm:6, thigh:7, shin:6, shirt:black, trim:steel, glow:willow,
      pace:24, breath:72, stride:22, lean:5, ready:[6,15,22,8,-12], win:[-8,-11,19,10,-121], reach:[46,48,47] }
  };

  // The escort keeps the weapon and motion data of its combat rig. Separate
  // rig objects also keep its cached sprite independent in a mirror match.
  const escortRigs={
    x:{...rigs.x,escort:true},
    leo:{...rigs.leo,escort:true}
  };
  let ox,oy;
  function at(x,y) { ox = X+round(x); oy = Y+round(y); }
  // Mugen gear is painted on the same joint pivots as the underlying
  // costume. Restore the local origin before drawing the next limb.
  let worn,costume,barAngle;
  // Solid cutwork follows the active shoulder and gets covered by Mugen
  // pauldrons. The two shapes remain readable at a native 1x scale.
  function epaulet(x,y) {
    const ax=ox,ay=oy,{jewel:j,coat:q,ribbon:r}=costume;
    at(x,y);
    if(costume.key==='dawn'){
      poly(ink,-5,4,-11,1,-8,0,-12,-6,-6,-4,-5,-9,-2,-6,2,-7,5,-2,3,3);
      poly(j[3],-8,1,-5,0,-10,-5,-5,-2,-4,-7,0,-4,3,-5,2,0,-3,3);
      path(j[6],-8,-4,-5,-2,-4,-6,-1,-3,2,-5);
      tile(q[1],0,-1,5,4,2);tile(j[4],0,-1,4,3,2);
      tile(r[2],0,-1,2);tile(r[5],0,-1,1);dot(j[7],-1,-2);
    } else {
      poly(ink,4,-5,4,1,-1,5,-8,8,-6,4,-12,6,-8,0,-12,-3,-7,-7,0,-8);
      poly(q[2],2,-3,3,1,-6,6,-4,2,-10,4,-6,0,-10,-3,-6,-6,0,-7);
      path(q[5],-10,-3,-6,-6,0,-7,3,-4);
      path(j[4],-8,3,-4,0,0,0,-5,5);
      tile(q[0],-1,-2,4,4,2);
      path(j[5],1,-5,-1,-5,-4,-3,-4,-1,-2,1,1,1,3,-1);
      path(j[6],-2,-4,-3,-2,-2,0,1,1);
      dot(j[7],1,-3);dot(j[6],-8,-3);
    }
    ox=ax;oy=ay;
  }
  const frostKit=ramp('0a1436 182f60 256395 2cdbe2 caffff');
  const forgeKit=ramp('28122e 622344 ba5834 ffab29 fff5ad');
  function fitting(slot,x,y,side=1){
    if(costume&&slot==='arms'&&!worn?.arms)epaulet(x,y);
    if(!worn?.[slot])return;
    const ax=ox,ay=oy,heavy=worn[slot].endsWith('H'),q=heavy?forgeKit:frostKit;
    at(x,y);
    if(slot==='head'){
      // Side guard, headset and blue/gold visor rail leave the eyes clear.
      const s=side;
      if(heavy){
        poly(ink,-12*s,-6,-9*s,-10,4*s,-10,8*s,-7,0,-6,-7*s,-5,-7*s,4,-12*s,2);
        path(q[2],-11*s,-5,-8*s,-9,4*s,-9,6*s,-8);
        path(q[3],-9*s,-6,-7*s,-8,0,-8);
      }
      tile(ink,-9*s,-2,4,5,2);
      tile(q[1],-9*s,-2,3,4,2);
      line(q[4],-11*s,-4,-9*s,-5);
      rect(q[2],-9*s-2,-3,5,4);rect(q[3],-9*s-1,-2,3,2);
      dot(q[4],-9*s,-2);
    }else if(slot==='arms'){
      const r=heavy?8:6;
      tile(ink,0,0,r,r-2,2);tile(q[1],0,0,r-1,r-3);
      poly(q[2],1-r,-1,3-r,3-r,r-4,3-r,r-2,-1,0,1);
      path(q[3],2-r,-1,4-r,3-r,r-4,3-r,r-2,-1);
      rect(q[4],3-r,4-r,4,1);
      path(q[3],4-r,1,0,3,r-4,1);
      if(heavy){path(q[2],-6,4,0,6,6,4);dot(q[4],0,2)}
    }else if(slot==='body'){
      const r=heavy?10:8;
      poly(ink,-r,-6,r,-6,r-2,3,1,7,-r+2,4);
      poly(q[1],1-r,-5,r-1,-5,r-3,2,1,6,3-r,3);
      poly(q[2],2-r,-4,0,-3,r-2,-5,r-3,0,2,3,-2,2);
      path(q[3],2-r,-5,1,-2,r-2,-5);
      line(q[4],1,-2,4,-3);
      tile(q[0],2,1,2);rect(q[3],1,0,3,2);dot(q[4],2,0);
      if(heavy)path(q[3],-6,3,1,5,6,2);
    }else if(slot==='legs'){
      tile(ink,0,0,heavy?6:5,5,2);
      tile(q[1],0,0,heavy?5:4,4,2);
      tile(q[2],1,-1,3,3);line(q[4],0,-3,2,-3);
      path(q[3],-3,0,0,2,3,0);
      if(heavy)rect(q[3],-3,4,7,1);
    }else{
      rect(ink,-5,-5,11,6);rect(q[1],-4,-4,9,5);
      rect(q[2],-4,-4,9,2);rect(q[3],-3,-4,6,1);
      rect(q[4],-3,-4,2,1);rect(q[3],-4,-2,2,4);
      if(heavy)path(q[2],-4,2,2,2,5,0);
    }
    ox=ax;oy=ay;
  }
  function greaves(kx,ky,fx,fy){
    fitting('legs',kx,ky);fitting('feet',fx,fy);
  }
  function dot(c,x,y) { base[(y+oy)*W + x+ox] = c; }
  function rect(c,x,y,w,h) {
    x=round(x);y=round(y);
    const end = (y+oy+h)*W;
    for(let i=(y+oy)*W+x+ox; i<end; i+=W) base.fill(c,i,i+w);
  }
  function line(c,x,y,u,v) {
    x=round(x); y=round(y); u=round(u); v=round(v);
    const dx=abs(u-x), dy=-abs(v-y), sx=x<u?1:-1, sy=y<v?1:-1;
    let err=dx+dy;
    for(;;) {
      dot(c,x,y);
      if(x===u && y===v) break;
      const e=err*2;
      if(e>=dy) {err+=dy; x+=sx;}
      if(e<=dx) {err+=dx; y+=sy;}
    }
  }
  function path(c,...a) {
    for(let i=2;i<a.length;i+=2) line(c,a[i-2],a[i-1],a[i],a[i+1]);
  }
  const cuts=[];
  function poly(c,...a) {
    let top=Infinity,bottom=-Infinity;
    for(let i=1;i<a.length;i+=2) {top=min(top,a[i]);bottom=max(bottom,a[i]);}
    for(let y=round(top);y<bottom;y++) {
      const scan = y+0.25;
      cuts.length=0;
      for(let i=0,j=a.length-2;i<a.length;j=i,i+=2) {
        const y0=a[j+1], y1=a[i+1];
        if((scan>y0)===(scan>y1)) continue;
        const x=round(a[j]+(scan-y0)*(a[i]-a[j])/(y1-y0));
        let k=cuts.length;
        while(k && cuts[k-1]>x) {cuts[k]=cuts[k-1];k--;}
        cuts[k]=x;
      }
      const start=(oy+y)*W+ox;
      for(let i=0;i+1<cuts.length;i+=2) base.fill(c,start+cuts[i],start+cuts[i+1]+1);
    }
  }
  function tile(c,x,y,rx,ry=rx,cut=round(min(rx,ry)*.5)) {
    x=round(x);y=round(y);
    for(let j=-ry;j<=ry;j++) {
      const edge=max(0,abs(j)-ry+cut);
      const i=(oy+y+j)*W+ox+x;
      base.fill(c,i-rx+edge,i+rx+1-edge);
    }
  }
  // Local axes along a limb or weapon. The top face catches the key light.
  function axis(x,y,u,v) {
    const d=hypot(u-x,v-y)||1, a=(u-x)/d, b=(v-y)/d;
    return (c,...points) => {
      for(let i=0;i<points.length;i+=2) {
        const l=points[i], t=points[i+1];
        points[i]=x+a*l-b*t; points[i+1]=y+b*l+a*t;
      }
      poly(c,...points);
    };
  }
  function span(c,x,y,u,v,r,s=r) {
    const d=hypot(u-x,v-y)||1, a=(u-x)/d,b=(v-y)/d;
    poly(c,x+b*r,y-a*r,u+b*s,v-a*s,u-b*s,v+a*s,x-b*r,y+a*r);
  }
  function limb(x,y,u,v,w,r,pal,far,plate=false) {
    const d=hypot(u-x,v-y)||1;
    const a=axis(x,y,u,v);
    const k=far?0:1;
    tile(ink,x,y,w,w);
    tile(ink,u,v,r,r);
    span(ink,x,y,u,v,w,r);
    a(pal[k],-w+1,-2,0,-w+1,d,-r+1,d+r-1,-1,d+.5,r-1,0,w-1,-w+1,1);
    a(pal[k+1],-w+2,-1,0,-w+1,d,-r+1,d+1,0,d-4,1,2,w*.4);
    a(pal[k+2],1,-w+1,d-2,1-r,d-5,0,4,0);
    if(plate) {
      a(ink,1,-w,4,-w-1,7,w-1,4,w);
      a(pal[k+2],2,-w,4,-w,6,w-1,5,w-1);
      a(pal[k+3],4,-w,9,1-w,7,3-w,5,3-w);
      a(pal[k],d-4,-r,d-1,-r,d+1,r-1,d-1,r-1);
    }
  }

  // The carrier's stamped casing, black flexible joints and red transit seals.
  const alloy=ramp('090e1b 1b2637 414f63 788798 b5c6d1 ecf6ff');
  const lens=ramp('360c23 710d29 c81832 ff3046 ff8a75 ffe9bb');
  function escortHead(t,hurt) {
    const m=alloy;
    // Short neck, armoured skull, rear hinge and split jaw vents.
    rect(ink,-6,-9,11,13);
    for(let i=0;i<3;i++)rect(m[2],-5,-4+i*3,8,1);
    poly(ink,-12,-15,-7,-22,6,-22,12,-16,12,-7,9,0,3,1,-7,-4,-12,-7);
    poly(m[2],-11,-15,-6,-21,5,-21,11,-16,9,-7,2,-6,-10,-9);
    poly(m[3],-9,-15,-5,-21,5,-21,11,-16,3,-14);
    poly(m[4],-6,-17,-4,-21,5,-21,12,-15,3,-15);
    path(m[5],-7,-18,-4,-21,5,-21,10,-16);
    path(m[2],-6,-19,0,-19,4,-15);
    line(m[5],0,-20,4,-20);
    for(let i=0;i<3;i++)line(m[1],-8+i*2,-17,-7+i*2,-16);
    poly(m[1],-7,-10,10,-10,9,-4,8,-1,4,-1,-2,-4);
    poly(m[3],-5,-8,0,-7,4,-2,2,-2,-4,-5);
    path(m[4],-3,-7,1,-5,4,-1,8,-1);
    for(let i=4;i<=8;i+=2)line(m[3],i,-6,i,-3);
    tile(ink,-9,-10,5,6,3);
    tile(m[3],-9,-10,4,5,2);
    tile(m[1],-9,-10,3,4,2);
    tile(m[2],-9,-10,2);rect(m[4],-11,-12,3,1);
    // A single moving aperture inside a recessed visor. On impact the
    // blast shutter closes, leaving just a narrow strip of red light.
    tile(ink,4,-11,9,5,3);
    path(m[5],-3,-15,10,-15,12,-14);
    path(m[3],-3,-7,0,-6,10,-6);
    rect(lens[0],-3,-12,15,3);
    const eye=6+round(1.6*sin(2*t));
    if(hurt){
      rect(lens[1],-2,-11,13,1);rect(lens[3],eye-2,-11,5,1);
      path(m[2],-2,-14,2,-13,10,-13);
    }else{
      tile(lens[1],eye,-11,5,4,2);tile(lens[2],eye,-11,4,4,2);
      tile(lens[3],eye,-11,3,3,1);line(lens[3],0,-11,11,-11);
      tile(lens[4],eye,-11,2);tile(lens[5],eye,-11,1,1,0);
      dot(white,eye+1,-12);dot(white,eye-2,-13);
    }
  }

  function escortPack(cx,cy,hx,hy) {
    // Rigid equipment rack behind the near shoulder and a jointed feed.
    at(0,0);
    span(ink,cx-20,cy+4,hx-12,hy,4,3);
    span(alloy[2],cx-20,cy+4,hx-12,hy,2,1);
    at(cx,cy);
    tile(ink,-17,0,7,16,4);
    tile(alloy[1],-17,0,6,15,3);
    rect(alloy[3],-22,-12,3,21);
    rect(alloy[4],-22,-12,1,9);
    rect(alloy[2],-19,-14,6,4);
    rect(lens[2],-21,-12,9,2);
    rect(lens[4],-20,-12,4,1);
    for(let i=0;i<3;i++)rect(alloy[1],-23,1+i*3,5,1);
    line(alloy[3],-21,11,-17,14);
  }

  function escortTorso(hx,hy,cx,cy) {
    const m=alloy;
    at(0,0);
    limb(hx,hy-1,cx,cy+4,8,11,m,true);
    for(let i=0;i<3;i++){
      const t=.25+i*.14;
      at(mix(hx,cx,t),mix(hy,cy,t));
      path(ink,-7,-1,1,1,8,0);line(m[3],2,0,7,-1);
    }
    at(hx,hy);
    tile(ink,0,-1,11,5,3);tile(m[2],0,-1,10,4,2);
    rect(m[1],-10,-4,20,3);rect(m[3],-8,-4,7,2);
    tile(ink,5,-2,4,3,1);rect(m[4],3,-4,5,4);rect(m[1],4,-3,3,2);
    at(cx,cy);
    tile(ink,1,5,13,9,5);
    poly(m[2],-11,3,-5,-3,10,-3,14,2,12,10,6,14,-4,12,-10,8);
    poly(m[4],-10,2,-5,-3,8,-2,13,1,5,8,-5,6);
    poly(m[3],-5,6,5,8,13,1,12,6,6,11,-2,9);
    path(m[5],-8,0,-4,-2,6,0,11,-1);
    path(m[1],-4,3,4,7,11,4);
    // Three ports above the red receipt plate.
    for(let i=0;i<3;i++)tile(ink,2+i*3,3,1);
    tile(ink,5,10,5,3,1);rect(lens[2],1,8,9,4);
    rect(lens[3],2,8,7,2);rect(lens[5],2,8,4,1);
  }

  function escortPivot(x,y,far){
    const k=far?0:1;
    tile(ink,x,y,5,5,3);tile(alloy[k+1],x,y,4,4,2);
    line(alloy[k+3],x-2,y-3,x+2,y-3);
    tile(alloy[0],x,y,3,3,2);tile(alloy[k+2],x,y,1,1,0);
    dot(alloy[k+4],x-1,y-1);
  }

  function escortLeg(far,hx,hy,kx,ky,x,y) {
    const m=alloy,k=far?0:1;
    at(0,0);
    limb(hx,hy,kx,ky,8,5,m,far,true);
    limb(kx,ky,x,y,7,5,m,far,true);
    const shin=axis(kx,ky,x,y),d=hypot(x-kx,y-ky);
    shin(m[k+2],3,-6,d-4,-5,d-2,-3,d-5,0,6,1);
    shin(m[k+3],5,-5,d-6,-5,d-4,-3,7,-2);
    shin(m[0],6,2,d-2,1,d-4,4,6,4);
    escortPivot(kx+1,ky,far);
    at(x,y);
    poly(ink,-6,-5,4,-6,7,-2,11,0,12,5,-6,5);
    poly(m[k],-5,-4,3,-5,6,-1,10,1,11,4,-5,4);
    poly(m[k+2],-4,-4,3,-5,5,-1,10,1,4,2,-4,0);
    path(m[k+3],3,-4,6,-1,9,0);
    rect(ink,-4,1,6,3);rect(lens[k+1],-3,2,4,1);
    rect(m[k+2],4,3,6,1);
  }

  function escortArm(sx,sy,ex,ey,x,y,far,open) {
    const m=alloy,k=far?0:1;
    at(0,0);
    limb(sx,sy,ex,ey,7,5,m,true);
    at(sx,sy);
    tile(ink,-1,0,10,9,4);tile(m[k],-1,0,9,8,3);
    poly(m[k+1],-10,4,-9,-5,-3,-8,5,-6,8,-2,7,3,-2,7);
    poly(m[k+2],-10,1,-8,-5,-3,-8,5,-6,8,-2,2,-2);
    poly(m[k+3],-8,-5,-3,-8,5,-6,7,-4,0,-5);
    path(m[k+4],-9,-4,-4,-8,2,-7);
    path(ink,-9,3,2,0,7,1);
    for(let j=0;j<3;j++)line(lens[k+2],-7+j*4,4-j,-5+j*4,2-j);
    at(0,0);
    limb(ex,ey,x,y,7,5,m,far,true);
    const cuff=axis(ex,ey,x,y),d=hypot(x-ex,y-ey);
    cuff(m[k+3],4,-5,d-5,-4,d-3,-2,6,0);
    cuff(m[0],4,1,d-3,0,d-3,3,7,4);
    cuff(lens[k+1],6,1,d-4,1,d-5,2,7,3);
    escortPivot(ex,ey,far);
    at(x,y);
    tile(ink,0,0,5,5,2);tile(m[k+1],0,0,4,4,1);
    rect(m[k+3],-3,-4,6,2);
    for(let j=-1;j<=1;j++){
      const u=open?8:4,v=j*(open?5:2);
      line(ink,0,j*2+1,u,v+1);line(m[k+2],1,j*2,u,v);
      rect(m[k+3],u-1,v,2,1);
    }
  }

  const headGorilla=ramp('09091b 18172b 302f47 555672 8b90a3 b9b8c4');
  const headAmber=ramp('4f121c 952026 cf3716 ff6d0d ffa52c ffd16a');
  const headCitron=ramp('174734 388124 74bc16 b9eb20 e2fc4c ffff9a');
  const headTeal=ramp('071735 063754 056771 04a98a 27d7ac a7ffdc');
  const headGraphite=ramp('0b0a1b 202036 3b3952 62647d a4a6bb d7d8e5');

  // Chiselled jaw, brow and cheek planes shared by the three officers.
  function headProfile(s) {
    poly(s[0],-10,-11,-8,-18,2,-20,9,-16,10,-9,12,-6,10,-4,9,0,4,1,-4,-3,-5,3,-9,2);
    poly(s[2],-9,-12,-7,-16,3,-19,8,-16,9,-8,11,-6,9,-4,8,0,3,-1,-3,-6,-5,1,-8,-2);
    poly(s[3],-6,-14,3,-18,8,-16,9,-8,11,-6,8,-5,8,0,4,-1,-2,-5,-3,-10);
    poly(s[4],-3,-15,5,-17,8,-14,8,-8,4,-6,0,-8,1,-11);
    tile(s[1],-6,-8,3,4);tile(s[3],-6,-8,2,3);
    path(s[1],-7,-9,-6,-10,-5,-9,-6,-7);
    path(s[1],7,-6,9,-5,11,-6);
    line(s[4],5,-1,8,-1);
  }

  function headRegent(t,hurt) {
    const h=headGraphite;
    headProfile(sand);
    // Short double wave with trimmed temples and a high side part.
    poly(h[0],-11,-4,-12,-14,-10,-18,-11,-21,-6,-20,-2,-23,5,-22,7,-20,10,-20,12,-16,10,-12,8,-14,6,-17,1,-16,-3,-13,-3,-7,-5,-11,-8,-11);
    poly(h[1],-11,-10,-11,-16,-9,-18,-10,-20,-4,-20,1,-22,6,-20,3,-18,-3,-17,-7,-13,-6,-16);
    path(h[2],-10,-14,-7,-17,2,-20,5,-20);
    path(h[3],-9,-18,-7,-19,-3,-19);
    path(h[2],6,-19,9,-19,11,-16,10,-15);
    line(h[3],-10,-12,-8,-14);
    path(h[0],5,-20,1,-18,-2,-12);
    path(h[2],4,-21,1,-20,-1,-17,-2,-14);
    path(h[0],0,-13,3,-13,6,-12);line(h[0],8,-12,10,-13);
    rect(sand[4],0,-11,6,3);rect(sand[4],8,-11,3,3);
    if(!hurt) {
      line(white,1,-10,5,-10);dot(sand[0],4,-10);
      dot(white,9,-10);dot(sand[0],10,-10);
    } else {line(sand[1],1,-9,5,-10);line(sand[1],8,-10,10,-9);}
    line(ink,-6,-12,12,-12);
    path(ink,-1,-12,0,-8,1,-7,5,-7,6,-8,6,-11,8,-11,8,-8,10,-7,12,-8,12,-12);
    dot(steel[4],0,-11);dot(ice,1,-11);dot(steel[4],11,-11);
    path(sand[1],0,-6,2,-4,2,-3);
    path(sand[0],3,hurt?-2:-4,5,-3,9,-3);
    dot(sand[4],6,-2);dot(sand[3],1,-5);dot(sand[3],1,-4);
  }

  function headDoctor(t,hurt) {
    const h=headGraphite;
    headProfile(pale);
    // A rigid, squared pompadour, with a hard white streak at the crest.
    poly(h[0],-10,-6,-12,-20,-14,-27,-8,-26,-6,-29,10,-29,13,-27,12,-17,8,-15,-3,-15,-4,-10);
    poly(h[1],-10,-12,-11,-21,-13,-26,-8,-25,-5,-28,10,-28,6,-22,-7,-19);
    poly(h[2],-10,-23,-6,-27,10,-28,7,-26,0,-25,-5,-23);
    path(h[4],-9,-24,-6,-26,-3,-26,-1,-27,7,-27);
    path(h[2],6,-20,10,-24,11,-26,10,-20,7,-18);
    line(h[3],-9,-18,-6,-19);line(h[3],-9,-16,-6,-17);
    for(const x of [2,10]){
      poly(rose[0],x-4,-11,x+2,-10,x+1,-7,x-1,-5,x,-3,x-3,-5);
      poly(rose[4],x-3,-10,x+1,-9,x,-7,x-2,-6);
      path(rose[5],x-3,-9,x-2,-7,x-1,-7);
      if(!hurt) {
        rect(red[2],x-3,-11,6,3);line(rose[3],x-2,-10,x+2,-10);
        rect(white,x,-10,2,1);dot(red[4],x+1,-9);
      } else line(ink,x-3,-10,x+2,-9);
    }
    poly(h[0],-3,-14,2,-14,6,-12,6,-11,1,-12);
    poly(h[0],7,-12,11,-14,12,-12,7,-10);
    path(rose[0],2,hurt?-2:-5,5,-3,9,-3);
    if(!hurt) {
      path(rose[0],2,-5,4,-3,7,-2,9,-4);line(white,4,-4,8,-4);
      dot(red[3],2,-10);dot(red[3],9,-10);
    }
    tile(ink,-7,-9,4,5);tile(gold[2],-7,-9,3,4);
    tile(gold[4],-7,-10,3,3);tile(black[2],-7,-10,2);
    tile(gold[3],-7,-10,1);dot(lemon,-7,-11);
    const x=-7+round(sin(t*1.8));
    line(gold[4],-7,-5,x,-3);tile(aqua[1],x,-2,1,2);line(ice,x,-3,x,-2);
  }

  function headOracle(t,wind,hurt) {
    const s=headAmber;
    for(const x of [-8,-2,4,10]) {
      const outer=x===-8||x===10,side=x>0?1:-1,y=outer?-27:-24;
      poly(s[0],x-3,-17,x-1,y+3,x+side*2,y,x+3,-17);
      poly(s[3],x-2,-16,x,y+3,x+side*2,y,x+2,-17);
      line(s[5],x,y+3,x+1,-20);
      if(!outer)continue;
      const end=x+side*2,tip=end-round(2*wind+sin(t*4+x*.46)*1.5);
      poly(red[3],end-3,y,end-4,y-4,tip,y-3,tip+1,y-7,end+3,y-2,end+2,y+1);
      poly(gold[3],end-2,y,end-2,y-3,end,y-2,tip+1,y-5,end+2,y);
      line(lemon,end,y,end,y-2);
    }
    headProfile(s);
    tile(s[2],0,-14,11,7);tile(s[4],1,-14,9,6);
    poly(s[0],-6,-11,-19,-15,-14,-6,-8,-3,-4,-5);
    poly(s[3],-5,-10,-17,-14,-13,-7,-8,-4,-5,-5);
    path(s[1],-15,-12,-9,-9,-10,-6,-6,-7);
    path(s[5],-17,-14,-9,-12,-6,-10);
    poly(blue[1],-11,-18,-3,-21,11,-20,12,-14,0,-15,-11,-12);
    poly(blue[3],-10,-17,-3,-20,10,-19,11,-15,0,-16,-10,-13);
    path(ghost[4],-9,-17,-3,-19,9,-19);
    for(const x of [-7,3,10]){
      const y=x<0?-16:-18,r=x===3?3:2;
      tile(gold[4],x,y,r,r, r);
      tile(red[2],x,y,r-1,r-1,r-1);dot(rose[5],x,y-1);
    }
    poly(ink,-4,-13,1,-14,7,-11,6,-10,0,-11);
    poly(ink,8,-11,12,-14,12,-12,9,-10);
    if(!hurt) {
      path(ink,0,-11,2,-9,4,-8,6,-9);
      path(lemon,0,-11,2,-10,6,-10);line(gold[4],2,-9,5,-9);
      line(ink,4,-10,4,-9);line(lemon,9,-10,11,-11);
    }
    poly(s[0],-2,-7,3,-6,9,-6,7,-2,4,-2,0,-4);
    if(!hurt) {
      poly(white,-1,-7,3,-6,9,-6,7,-3,3,-3);
      for(const x of [2,4,6])dot(ash[4],x,-5);
      line(white,3,-3,6,-3);
      path(s[1],-4,-3,-3,-6,-2,-7);
    }
  }

  function headLeoni(t,wind,hurt) {
    const h=headGraphite,flow=round(5*wind+2*sin(t));
    poly(h[1],-10,-18,8,-20,13,-13,13,-1,9,-7,-9,4,-16-flow,1,-12-flow,-1,-18-flow,-5);
    path(h[3],-12,-12,-14-flow,-6,-10-flow,-5,-15-flow,0);
    headProfile(skin);
    poly(h[0],-14,-4,-13,-15,-9,-22,-2,-24,4,-22,8,-23,13,-18,14,-10,8,-13,5,-18,2,-14,-4,-13,-3,-6,-7,-9,-7,-4,-10,-8);
    poly(h[2],-14,-6,-12,-16,-9,-21,-2,-23,4,-22,-2,-18,-7,-9,-7,-15,-10,-11);
    poly(h[3],-13,-13,-9,-21,-3,-23,2,-22,-5,-19,-8,-16);
    path(h[4],-11,-16,-7,-21,-4,-22,1,-22);
    path(h[4],-9,-13,-4,-19,-1,-20);
    poly(h[3],5,-21,9,-22,12,-18,13,-12,10,-17);
    path(h[5],7,-21,10,-20,12,-17);
    // Navy respirator, under the curved sight.
    poly(ink,-6,-8,7,-11,12,-6,10,0,6,2,-1,-1);
    poly(blue[2],-4,-7,6,-10,11,-6,7,-4,6,1,1,-1);
    path(steel[3],-4,-7,3,-8,7,-4,6,0);
    for(let i=0;i<3;i++)line(ink,0,-6+2*i,4,-4+2*i);
    rect(ink,-6,-13,20,3);
    for(const x of [10,2]){
      tile(ink,x,-10,5,4,2);tile(steel[2],x,-10,4,3,1);
      tile(hurt?blue[1]:ghost[2],x,-10,3,3,1);
      if(hurt)continue;
      poly(ghost[3],x-3,-10,x,-13,x+3,-12,x+2,-10,x-2,-8);
      line(ice,x-2,-11,x,-13);
      if(x===10) {
        const u=x+round(sin(2*t));
        line(pink[4],u-2,-10,u+2,-10);line(pink[4],u,-12,u,-8);dot(white,u,-10);
      } else line(red[4],x,-12,x+2,-12);
    }
    path(h[2],4,-21,0,-18,-3,-12,-6,-8);
    path(h[3],4,-21,5,-18,2,-14,-1,-13);
  }

  function headLily(t,wind,hurt) {
    const h=headTeal,s=headCitron;
    const x=-22-round(6*wind+2*sin(t)),y=6-round(11*wind+3*sin(1.3*t));
    // Curved ponytail and four independent coral feelers.
    poly(h[0],-6,-16,-14,-20,-20,-17,x-1,y-5,x-4,y,x+5,y-4,x+1,y+3,x+11,y-7,-10,-11);
    poly(h[2],-9,-16,-14,-19,-19,-16,x,y-5,x-2,y-2,x+6,y-6,x+4,y,x+9,y-7,-11,-13);
    poly(h[3],-10,-16,-15,-18,-18,-16,x+1,y-6,x+6,y-10,-15,-13);
    path(h[4],-12,-17,-16,-17,-18,-13,x+2,y-7);
    tile(gold[4],-10,-15,2,4);
    for(let j=0;j<4;j++){
      const v=-17+8*j-round(wind*4+sin(t*2+j)),u=-26-j*2;
      path(rose[0],-10+j*6,-17,v+5,u+3,v+2,u+1,v-1,u);
      path(rose[3],-10+j*6,-18,v+5,u+2,v+2,u,v-1,u-1);
      tile(rose[3],v-1,u,1);dot(rose[5],v-1,u-1);
    }
    poly(h[1],-11,-13,-5,-21,8,-19,12,-14,14,3,9,-1,10,6,3,0,-9,4);
    poly(s[1],-7,-13,7,-16,10,-9,11,-6,8,-1,5,1,-3,-2,-5,3,-7,1);
    poly(s[5],-5,-13,8,-14,9,-9,10,-6,8,-2,5,0,0,-2,-4,-7);
    poly(s[3],-5,-9,3,-3,5,0,0,-2,-5,-4);
    path(h[1],0,-13,4,-14,7,-13);
    path(h[0],-1,-11,1,-10,6,-11,7,-10);
    if(!hurt){
      rect(white,2,-9,5,2);rect(h[0],4,-10,3,3);
      line(h[3],5,-8,5,-7);dot(white,4,-9);line(h[0],1,-9,3,-8);
      line(h[0],8,-10,10,-11);dot(h[2],9,-9);
    }
    path(h[2],4,hurt?-2:-4,6,-3,8,-3);
    for(const [u,v] of [[-3,-7],[0,-6],[2,-5],[-2,-4],[0,-3],[-4,0],[-5,-2]])dot(ghost[2],u,v);
    tile(ghost[2],-2,-6,1);
    poly(h[1],-9,-1,-12,-11,-10,-18,-4,-23,5,-23,10,-20,13,-15,12,-9,7,-16,1,-12,-4,-10,-5,0,-7,-5);
    poly(h[3],-10,-5,-11,-13,-9,-18,-4,-22,5,-22,9,-19,11,-14,7,-18,2,-14,-6,-11,-6,-4,-7,-10);
    poly(h[4],-10,-12,-7,-19,-3,-21,5,-21,0,-17,-7,-14);
    path(h[5],-8,-17,-4,-20,1,-21);
    path(h[2],-6,-13,0,-16,5,-20);
    path(h[4],9,-18,11,-14,12,-10);
    poly(rose[0],-6,-9,-18,-13,-15,-8,-17,-6,-12,-5,-12,-2,-7,-3);
    poly(rose[3],-7,-9,-17,-12,-13,-8,-16,-6,-11,-5,-11,-3,-7,-4);
    line(rose[5],-15,-11,-9,-9);line(rose[1],-12,-7,-8,-6);
    tile(gold[4],-8,-3,1);dot(lemon,-8,-4);line(gold[3],-8,-2,-8,0);dot(white,-8,0);
  }

  function headJames(t,hurt) {
    const h=headGorilla;
    poly(h[0],-18,3,-13,-8,-17,-7,-12,-18,-7,-24,5,-24,13,-18,15,-10,16,0,9,5,-5,5);
    poly(h[2],-16,1,-11,-8,-14,-9,-10,-18,-6,-23,4,-23,12,-18,13,-9,9,0,0,4,-7,2,-4,-1);
    path(h[3],-13,-4,-10,-9,-12,-9,-8,-17);
    poly(h[0],-13,-13,-14,-21,-8,-25,6,-26,11,-24,14,-19,10,-20,9,-18,7,-20,6,-18,4,-20,3,-18,0,-20,-1,-17,-3,-19,-7,-14);
    path(h[2],-12,-21,-8,-24,-2,-24,5,-25,10,-23);
    poly(h[3],-4,-14,-2,-17,3,-17,7,-17,12,-18,14,-13);
    path(h[0],-3,-16,4,-15,6,-16);
    tile(h[0],-7,-10,5,6);tile(h[3],-7,-10,4,4);tile(h[1],-6,-10,2,3);
    tile(gold[3],-8,-6,2);rect(lemon,-9,-7,3,2);dot(gold[1],-8,-6);
    // Broad grey muzzle, curled lower lip and single tooth.
    poly(h[0],-3,-6,2,-12,11,-13,17,-8,19,-3,17,3,11,5,1,2,-3,-1);
    poly(h[3],-2,-6,4,-11,13,-10,18,-5,17,2,11,4,2,1,-2,-2);
    poly(h[4],-1,-5,5,-10,13,-9,17,-6,18,-3,10,-4,3,-2,1,-1);
    poly(h[2],5,-8,8,-12,14,-12,17,-9,14,-6,9,-6);
    tile(ink,10,-8,2,1);tile(ink,15,-8,1);
    path(ink,3,-2,8,-4,15,-4,18,-2);
    path(ash[5],4,-2,9,-3,14,-3,16,-2);
    line(blush[2],7,-2,15,-2);
    if(!hurt)poly(white,5,-3,7,-1,8,-3);
    path(h[5],8,1,14,1,16,0);
    // Visor wraps behind the ears and follows the slope of the brow.
    rect(ink,-11,-14,12,3);rect(ink,-3,-15,20,8);rect(blue[2],-2,-14,18,6);
    for(let i=0;i<3;i++) {
      const y=-13+i*2;
      line(hurt?h[2]:red[3],-1,y,15,y-1);
      if(!hurt)line(rose[4],2,y,5,y);
    }
  }

  function extraHead(id,t,wind,hurt) {
    switch(id) {
      case 'leo':return headRegent(t,hurt);
      case 'tony':return headDoctor(t,hurt);
      case 'seer':return headOracle(t,wind,hurt);
      case 'leoni':return headLeoni(t,wind,hurt);
      case 'lily':return headLily(t,wind,hurt);
      case 'james':return headJames(t,hurt);
    }
  }

  // Cloth separates into layers around the gait. Ribbons, the fish fins
  // and the regent's cape lag behind the pelvis as the fighter accelerates.
  const bodyNavy=ramp('080d25 101838 182959 334484 5e77be a0c6ff');
  const bodyBrass=ramp('321630 794132 b97a3c e6a94e ffe180 fffaca');
  const bodyArmor=ramp('0b1426 162437 294352 49706f 80aa9f c3dbcb');
  const bodySun=ramp('2e152a 532333 813e30 ad643a d79c53 fcd889');
  const bodyReef=ramp('111338 132f55 116765 1bad92 60f1c7 dffff1');
  const bodyCoat=ramp('100e2c 42345d 6f6a94 adb1d7 e1eafe fffffe');

  function extraEquipment(id,cx,cy,hx,hy,t,wind,holster) {
    at(cx,cy);
    const sway=round(3*sin(t)),drag=round(8*wind);
    if(id==='leo') {
      // The lining of the mantle stays behind the legs.
      const n=bodyNavy,g=bodyBrass;
      const x=hx-cx-33-drag,y=min(-cy-4,hy-cy+26-drag+sway);
      poly(ink,-4,-6,-16,0,x+10,y-17,x-6,y-4,x,y,7,y-8,10,5);
      poly(n[2],-5,-5,-15,0,x+11,y-16,x-4,y-4,x,y-1,6,y-9,9,5);
      poly(n[3],-6,-4,x+3,y-3,5,y-10,8,8);
      poly(n[1],-7,5,-16,y-11,x+8,y-4);
      path(g[3],x-2,y-4,x+1,y-2,2,y-9);
      path(g[5],x+2,y-3,x+9,y-5);
    } else if(id==='tony') {
      // Twin injection cells on his lower back.
      at(hx-10,hy-8);
      tile(ink,0,0,5,6,2);rect(steel[2],-4,-5,7,9);
      for(const x of [-4,0]){
        rect(steel[4],x,-7,3,3);rect(silver[5],x,-6,1,2);
        rect(red[2],x,-4,3,6);rect(red[4],x,-3,1,4);
        rect(steel[3],x,2,3,2);
      }
    } else if(id==='seer') {
      // Twin silk ties from the sapphire circlet.
      const x=-33-drag,y=5+sway-drag;
      poly(ink,1,-10,-13,-10,x+6,y-10,x-3,y-1,x+11,y-5,-8,-3,0,-6);
      poly(blue[2],0,-9,-12,-9,x+6,y-9,x,y-3,x+11,y-6,-8,-4);
      path(blue[4],-8,-9,x+7,y-8,x+3,y-6);
      path(red[3],x+3,y-4,x+10,y-5);
      poly(ink,-5,-7,-17,4,x,y+4,x+10,y+9,-10,5,1,-6);
      poly(blue[3],-4,-7,-16,5,x+3,y+4,x+10,y+8,-11,4);
      line(blue[5],x+7,y+5,-17,5);
    } else if(id==='leoni') {
      // Radio comms pack, whip aerial and paired cloth ties.
      const m=bodyArmor;
      at(cx-13,cy+7);
      path(ink,-4,-5,-8,-19,-8,-21);rect(ghost[4],-9,-22,2,2);
      tile(ink,0,0,6,10,2);tile(m[2],0,0,5,9,2);
      rect(m[1],-4,-4,7,8);rect(m[4],-4,-8,6,2);
      for(let i=0;i<3;i++)rect(m[3],-4,-3+i*2,4,1);
      rect(ghost[3],-5,6,4,1);
      at(cx,cy);
      const x=-33-drag,y=7+sway-drag;
      poly(ink,-3,-5,-15,-6,x,y-6,x+5,y-2,x-2,y,-2,0);
      poly(m[3],-7,-4,-15,-5,x+4,y-5,x+9,y-2,x+4,y-1,-5,-1);
      path(m[4],-15,-5,x+4,y-5);
      path(ghost[3],x+7,y-3,-15,-3);
    } else if(id==='lily') {
      const m=bodyReef;
      // Split coral fletchings and an ivory-rimmed conch quiver.
      for(let i=0;i<3;i++){
        const x=-26+i*4, y=-7-i*3;
        line(m[1],-2,16,x,y);line(m[4],-1,16,x+1,y);
        poly(red[1],x-3,y-5,x+2,y-3,x+5,y+4,x+1,y+3);
        path(red[4],x-2,y-4,x+1,y-1,x+5,y+4);
        line(ivory[4],x+3,y+2,x+3,y-2);
      }
      span(m[0],-16,0,-3,17,6,3);
      span(m[2],-16,1,-4,16,5,2);
      line(bodyBrass[4],-21,2,-12,-5);
      line(m[4],-19,4,-10,-3);
    } else if(id==='james') {
      // The empty cowl folds down in a pointed hood behind the neck.
      poly(ink,-29,12,-25,-3,-15,-12,-2,-6,17,-8,14,6,-12,11,-22,16);
      poly(bodySun[1],-27,11,-23,-2,-15,-11,-2,-5,16,-7,12,5,-13,8,-21,14);
      poly(bodySun[2],-27,10,-23,-1,-15,-10,-3,-5,-17,3,-22,12);
      path(bodySun[4],-26,7,-22,-2,-15,-9,-6,-6);
      path(bodySun[3],-24,8,-21,0,-13,-4);
    }
  }

  function extraTails(id,rig,hx,hy,cx,cy,t,wind,front) {
    at(hx,hy);
    const drag=round(9*wind),sway=round(2*sin(t*1.2));
    const x=-27-drag+sway,y=min(-hy-5,25-drag+round(2*cos(t)));
    if(id==='leo'&&front) {
      const n=bodyNavy,g=bodyBrass;
      const a=cx-hx-10,b=cy-hy;
      poly(ink,a+3,b-5,a-6,b-2,x+9,y-14,x-12,y-6,x+1,y+3,x+17,y-3,-5,3);
      poly(n[1],a+2,b-4,a-5,b-2,x+10,y-13,x-10,y-6,x+1,y+2,x+16,y-4,-5,1);
      poly(n[2],a,b-3,a-4,b-2,x+11,y-13,x-7,y-6,x+3,y-4,-9,-1);
      poly(n[3],a-3,b-2,x+12,y-14,x-6,y-6,x+5,y-7);
      path(n[4],a-4,b-2,x+10,y-13,x-8,y-6);
      path(g[3],x-10,y-6,x+1,y+2,x+15,y-4);
      path(g[4],x-7,y-6,x+1,y,x+10,y-4);
      line(g[5],x+1,y,x+5,y-2);
      // Paired gold braid running down the back of the cape.
      line(g[2],a-2,b+3,x+1,y-9);
      line(g[4],a-3,b+2,x,y-9);
      poly(n[1],-9,-6,8,-4,12,5,5,4,2,8,-10,7);
      path(n[3],-9,5,1,6,4,2,10,4);
    }
    if(id==='tony'){
      const m=bodyCoat;
      if(!front) {
        poly(ink,-7,-8,7,-6,15,y-3,5,y-5,-3,7,-16,y-3);
        poly(m[2],-6,-7,6,-5,14,y-4,6,y-6,-3,5,-15,y-5);
        poly(m[3],6,-4,14,y-5,9,y-7,4,2);
        return;
      }
      poly(ink,-7,-10,7,-5,11,11,5,15,1,8,-6,14,x+1,y+3,x+6,y-7);
      poly(m[3],-7,-8,6,-5,10,11,5,13,1,6,-7,14,x+2,y+1,x+7,y-6);
      poly(m[5],-7,-8,-1,-4,-11,10,x+12,y-4,x+2,y+1,x+7,y-6);
      poly(m[4],0,-7,7,-5,10,11,4,8,2,1,-11,13);
      poly(m[2],-6,-2,-5,4,-15,12);
      path(m[1],2,0,-4,9,-11,15,x+3,y+1);
      line(m[5],5,0,9,11);
      path(red[2],x+5,y-1,-12,14,-7,9);
      rect(red[3],-10,2,5,2);rect(red[3],-9,1,2,5);
      line(m[1],0,2,-6,10);
    }
    if(id==='seer'){
      const m=black;
      if(!front) {
        poly(ink,-10,-6,10,-8,14,y,3,y-4,-7,y-2,x-1,y-1);
        poly(m[1],-9,-5,9,-7,13,y-2,2,y-6,-8,y-4,x,y-2);
        path(flame[1],x+2,y-2,0,y-5,12,y-2);
        return;
      }
      poly(ink,-9,-7,x+7,y-13,x-6,y,x+5,y-2,x+4,y+3,-6,y-3,4,4,9,8,10,2,8,-7);
      poly(m[2],-8,-6,x+8,y-12,x-4,y-1,x+8,y-3,x+6,y+2,-6,y-4,4,2,8,6,8,-5);
      poly(m[1],-6,-3,x+9,y-7,x+4,y-3,-10,y-9,0,4);
      path(flame[2],x-3,y-2,x+9,y-4,x+8,y+1,-7,y-4,-3,9);
      path(flame[4],x+11,y-1,x+18,y-4,x+16,y-2,-9,y-4);
      path(m[3],-8,-5,x+8,y-12,x-3,y-2);
      poly(blue[2],0,-3,6,-4,2,9,3,17,-3,12,-2,5);
      line(blue[4],-1,2,-2,10);line(gold[3],-2,10,2,13);
    }
    if(id==='leoni'&&front) {
      // Flared faulds and a thigh-mounted backup power cell.
      const m=bodyArmor;
      for(const s of [-1,1]){
        poly(ink,5*s,-6,9*s,-7,15*s,3,14*s,9,6*s,6);
        poly(m[2],6*s,-5,9*s,-5,14*s,3,13*s,7,7*s,5);
        line(m[4],9*s,-3,13*s,4);
      }
      tile(ink,-9,4,4,6,2);rect(m[2],-12,0,6,8);
      rect(ghost[2],-11,1,2,5);rect(ghost[4],-11,2,1,3);
    }
    if(id==='lily'){
      const m=bodyReef;
      // Frilled fins fan in two layers, with ribs set in the membrane.
      if(!front) {
        const u=x-8,v=y-3;
        poly(m[0],-4,-10,u+9,v-17,u-4,v-17,u+2,v-10,u-7,v-5,u+4,v-4,u+2,v+3,2,3);
        poly(m[2],-4,-9,u+9,v-16,u-2,v-16,u+4,v-9,u-4,v-6,u+6,v-5,u+4,v+1,0,2);
        poly(m[3],-8,-6,u+1,v-15,u+9,v-9,u,v-6,u+10,v-7,u+4,v+1);
        for(const [px,py] of [[u-2,v-16],[u-5,v-6],[u+3,v+1]])line(m[4],-5,-5,px,py);
        path(coral[3],u-3,v-17,u+9,v-17,u+15,v-15);
        return;
      }
      poly(m[0],-8,-7,7,-6,13,6,4,5,0,12,-8,7,x+8,y-5,-14,5);
      poly(m[3],-7,-6,6,-5,11,5,3,3,0,10,-8,6,x+10,y-7,-13,5);
      poly(m[2],-3,-3,3,2,-1,9,-4,5,-8,5,x+11,y-8,-10,3);
      path(m[4],-8,-3,-11,6,x+10,y-6);
      path(bodyBrass[4],-12,5,-9,2,0,9,4,3,11,5);
      path(m[5],-9,2,-6,4,-4,3);
      poly(red[2],-6,-4,-10,5,x+13,y-15,-8,2);
      line(coral[4],-5,-3,-10,4);
    }
    if(id==='james'&&front){
      const s=bodySun;
      // Split habit and a hanging scapular over the knees.
      const hem=-23-round(8*wind);
      poly(ink,-12,-9,12,-9,17,10,9,7,6,14,-6,10,hem,12,-17,2);
      poly(s[1],-11,-8,11,-8,15,8,8,5,5,13,-5,8,hem+2,11,-15,2);
      poly(s[2],-11,-6,10,-5,13,5,6,1,3,10,-7,5,hem+4,8,-11,0);
      poly(s[3],-6,-4,4,-3,1,6,-6,4,-15,6);
      path(s[4],hem+3,10,-6,7,5,11,8,4,14,7);
      path(s[1],-10,4,-6,-2,-4,5);
    }
  }

  // Deform the fitted panels between the clavicle and waist. Keep the
  // fastenings and insignia on the pixel grid as the torso leans.
  function extraTorso(id,rig,hx,hy,cx,cy) {
    at(0,0);
    const w=rig.width+2,h=id==='james'?12:id==='lily'?7:8;
    const m=id==='leo'?bodyNavy:id==='tony'?bodyCoat:id==='seer'?black:
            id==='leoni'?bodyArmor:id==='lily'?bodyReef:bodySun;
    const g=bodyBrass;
    function point(x,y) {
      const v=clamp(y/20);
      return [round(x+mix(cx,hx,v)),round(mix(cy,hy,v)+(y<0?y:y>20?y-20:0))];
    }
    function panel(color,...points) {
      for(let i=0;i<points.length;i+=2)[points[i],points[i+1]]=point(points[i],points[i+1]);
      poly(color,...points);
    }
    function seam(color,...points) {
      for(let i=0;i<points.length;i+=2)[points[i],points[i+1]]=point(points[i],points[i+1]);
      path(color,...points);
    }
    function button(color,x,y,r=1) {tile(color,...point(x,y),r)}
    panel(ink,-w,-1,-4,-4,6,-3,w,0,w+1,7,h+1,16,h+2,21,-h-2,21,-h-1,15,-w-1,6);
    panel(m[1],1-w,0,-4,-3,6,-2,w-1,0,w,7,h,16,h+1,20,-h-1,20,-h,15,-w,6);
    panel(m[2],1-w,0,-3,-2,w-1,0,w,7,h-1,17,-h+3,17,-w+4,6);
    panel(m[3],-3,1,6,-1,w-1,1,w,6,6,9,-3,7);
    panel(m[3],8,9,h-1,16,3,15,-1,11);
    if(id==='leo') {
      // Double-breasted naval dress, satin necktie and aiguillette.
      panel(bodyCoat[3],-4,0,8,-2,5,12);
      panel(white,-2,1,7,0,4,8);
      panel(steel[2],1,1,6,1,5,3,6,10,4,12,3,5);
      panel(ghost[3],3,2,5,2,4,4,5,10,4,9);
      seam(ice,3,2,4,2);
      panel(m[1],-w,-3,-6,-4,5,12,-6,7,-4,3,-10,5);
      panel(m[3],-10,-3,-5,-2,3,10,-5,6,-3,2,-9,4);
      seam(g[3],-11,-2,-7,-2,-4,1,-9,4,-5,4,-6,7,5,13);
      seam(g[4],-6,6,5,12,10,3,10,0);
      seam(g[5],7,8,9,4);
      seam(g[2],-10,5,-5,10,0,8);
      seam(g[4],-10,6,-6,12,-3,11,0,8);
      button(g[5],-1,7,2);button(teal[2],-1,7);
      for(const x of [2,6])button(silver[4],x,14);
    } else if(id==='tony') {
      // Splayed ivory collar, crystal sternum implant, lab ID tag.
      panel(m[4],1-w,1,-3,-2,w-1,0,w-1,9,6,16,-3,16,-8,9);
      panel(m[5],0,2,7,0,w-1,3,7,13,4,15);
      panel(ink,-3,0,8,-2,3,11);
      panel(pale[3],-1,-1,7,-2,3,6);
      seam(m[2],-7,-3,-2,5,-6,5,2,13,3,16);
      seam(m[2],10,-4,8,2,9,4,4,13);
      panel(m[5],-10,-6,-4,-4,1,7,-4,3,-9,5);
      panel(m[5],11,-4,6,0,4,7,8,3,10,4);
      seam(m[3],-10,-5,-4,-3,1,7);
      button(red[2],3,7);button(ink,3,12,0);
      panel(steel[1],5,6,10,6,9,11,5,11);
      panel(white,5,7,10,7,9,10,5,10);
      seam(red[3],5,7,9,7);
      button(ink,6,8,0);
      seam(steel[2],8,9,9,9);
    } else if(id==='seer') {
      panel(m[1],-8,-2,9,0,6,16,-3,17);
      panel(flame[1],-7,-4,10,-3,4,9);
      panel(coral[2],-5,-4,8,-3,5,6);
      panel(coral[3],0,-2,8,-2,5,5);
      seam(g[2],-4,-1,1,5,4,6,10,1);
      seam(g[5],-2,1,2,5,4,5,9,1);
      // A yellow eye inside a gold square suspended on one point.
      button(ink,4,7,3);button(g[4],4,7,2);
      button(flame[2],4,7);
      seam(ink,4,6,4,8);
      seam(teal[2],4,11,4,15);
      button(aqua[4],4,12,0);
      panel(blue[1],7,6,11,5,10,8,7,9);
      seam(aqua[3],8,7,10,6);
      seam(flame[2],-8,-1,-5,5,-5,12);
    } else if(id==='leoni') {
      // Matte overlapping ceramic plates and a transmission light.
      panel(m[1],-9,-2,8,-2,12,3,9,9,2,12,-8,8);
      panel(m[3],-7,0,1,1,3,8,-6,6);
      panel(m[3],3,1,9,-1,11,3,8,7,4,8);
      seam(m[4],-6,1,1,2,2,5);
      seam(m[5],4,1,9,0);
      seam(m[2],-5,11,2,14,9,10);
      seam(m[4],-6,10,2,12,8,10);
      panel(m[0],-7,-3,-3,0,-2,17,-5,17);
      seam(m[4],-6,-2,-4,13);
      for(const y of [2,6,10])button(red[3],-4,y,0);
      button(ink,6,5,2);button(ghost[3],6,5);
      seam(ice,5,5,7,5);
      panel(m[1],-12,-7,-3,-3,8,-2,7,4,-5,1);
      seam(m[3],-11,-6,-4,-2,3,1);
    } else if(id==='lily') {
      // Scaled cuirass with a narrow coral gorget and pearl clasp.
      panel(m[2],-6,0,9,0,11,6,5,15,-6,14);
      panel(m[3],-4,2,9,2,10,6,6,10,0,6);
      panel(m[4],3,3,8,2,10,5,5,6);
      panel(m[1],-9,-2,-4,-4,8,-4,9,0,4,6,-3,2);
      seam(m[4],-8,-2,-3,1,4,5,9,0);
      seam(coral[2],-8,-3,-2,0,4,4,9,-1);
      seam(coral[4],-6,-3,-2,-1,3,3);
      for(let j=0;j<3;j++) {
        const y=6+j*3,x=4-j%2;
        seam(m[1],-7,y-2,-2,y+1,x,y-1,x+2,y+1,9,y-1);
        seam(m[j?3:4],x-3,y-1,x,y-2,x+2,y,8,y-2);
      }
      button(g[3],4,5,2);button(ice,4,5);
    } else {
      // Folded cowl, clerical collar and the Brotherhood solar badge.
      panel(m[4],-13,0,-4,0,-7,4,-15,3);
      panel(m[4],7,1,14,0,16,3,11,3);
      panel(ash[0],-7,-4,11,-2,7,6,2,12,-7,2);
      panel(ash[2],-4,-2,10,-2,7,4,3,7,-3,2);
      panel(m[4],-10,-4,-6,-3,3,8,-7,5,-8,1);
      panel(m[4],12,-4,7,3,3,8,11,5);
      seam(m[1],3,7,2,16);
      seam(m[4],4,8,3,15);
      panel(white,-2,1,7,1,4,5,1,5);
      seam(ink,-9,0,2,9,11,1);
      for(const s of [-1,1])for(let i=1;i<=4;i++) {
        const x=2+s*(11-i*2),y=i*2;
        button(ink,x,y);button(g[i%2?3:4],x,y,0);
      }
      reliquary(...point(2,11),false);
      const u=9,v=8;
      seam(g[2],u-3,v-3,u+3,v+3);
      seam(g[3],u+3,v-3,u-3,v+3);
      seam(g[4],u-4,v,u+4,v);
      seam(g[4],u,v-4,u,v+4);
      button(g[4],u,v,2);button(g[5],u,v);
      button(m[2],u,v,0);
    }
    // Waist seam and buckle are anchored to the pelvic pivot.
    at(hx,hy);
    const band=id==='leo'?umber:id==='seer'?blue:id==='lily'?bodyReef:steel;
    rect(ink,-h-1,-5,h*2+3,5);
    rect(band[1],-h,-4,h*2+1,3);
    rect(band[3],-h,-4,h*2+1,1);
    if(id==='tony') {
      tile(m[2],-6,-3,4,3,1);rect(m[4],-9,-5,6,4);
      rect(red[2],-8,-4,4,2);
      tile(steel[2],3,-3,3,2);rect(red[3],2,-4,3,2);
    } else if(id==='james') {
      cincture(hx,hy,12,0);
    } else if(id==='lily'){
      path(g[4],-7,-5,2,-1,8,-4);
      tile(m[0],2,-2,2);tile(coral[3],2,-2,1);dot(white,2,-3);
    } else {
      const metal=id==='leo'||id==='seer'?g:steel;
      rect(metal[3],1,-5,6,5);rect(metal[0],2,-4,4,3);rect(metal[5],2,-5,3,1);
      rect(rig.glow[3],3,-3,2,1);
      if(id==='leo'){
        path(umber[1],-9,-2,-5,0,7,4);
        line(umber[3],-7,-2,8,3);
        tile(metal[4],-3,0,1);
      } else if(id==='leoni'){
        tile(ink,-7,-2,4,4,1);rect(m[1],-10,-5,7,6);
        rect(m[3],-10,-5,7,2);rect(steel[4],-8,-4,2,2);
      }
    }
  }

  function extraShoulder(id,sx,sy) {
    at(sx,sy);
    const g=bodyBrass;
    if(id==='leo') {
      // Lion epaulette: bronze mane above a row of gold bullion fringe.
      tile(ink,-2,-4,6,5,3);
      tile(g[2],-2,-4,5,4,3);
      path(g[5],-6,-5,-4,-8,0,-8,2,-6);
      path(g[3],-7,-4,-5,-6,-4,-4,-6,-1);
      poly(g[4],-4,-6,-3,-8,0,-6,3,-7,3,-4,5,-3,4,-2,1,-2,0,0,-3,-2);
      line(g[1],-2,-6,1,-5);dot(ink,1,-5);
      rect(g[0],4,-4,2,1);rect(g[5],2,-3,2,1);
      line(g[5],-4,-5,-5,-2);
      poly(ink,-9,1,3,-2,5,1,-8,6);
      for(let i=0;i<5;i++){
        const x=-8+i*2,y=2-round(i*.5);
        rect(g[2],x,y,2,4);rect(g[4],x,y,1,4);
      }
      line(g[3],-9,2,3,-1);line(g[5],-9,1,3,-2);
    } else if(id==='james'){
      tile(ink,-2,-2,7,8,4);tile(bodySun[1],-2,-2,6,7,3);
      path(g[3],-8,-5,-5,-9,1,-9,4,-5,4,1,-2,5,-8,1,-8,-5);
      reliquary(-2,-3,false);
    }
  }

  const moss=ramp('071427 142632 2b473f 57766a 8faa84 e2eee1');
  const officer=ramp('0d0a24 1e1d41 27386b 4465a4 8aa3cc c6e5ff');
  // Differentiate footwear and joint silhouettes on both sides of a crossing stride.
  function recruitLeg(id,rig,back,hx,hy,kx,ky,fx,fy) {
    const ape=id==='james',reef=id==='lily',spy=id==='leoni',royal=id==='leo';
    const trousers=ape?umber:reef?headCitron:spy?moss:royal?officer:black;
    const boot=ape?headGorilla:reef?teal:spy?moss:black;
    const g=rig.glow,k=back?0:1,w=rig.thigh,r=rig.shin;
    at(0,0);
    limb(hx,hy,kx,ky,w+1,w-1,trousers,back,spy);
    if(!back&&(royal||spy||reef)) {
      const d=hypot(kx-hx,ky-hy),thigh=axis(hx,hy,kx,ky);
      thigh(royal?gold[3]:reef?teal[3]:black[1],5,1-w,d-2,2-w,d-3,4-w,5,3-w);
      if(reef) {
        tile(blue[2],kx-2,ky-5,1);dot(turquoise[2],round(kx),round(ky-7));
      }
    }
    limb(kx,ky,fx,fy,r,r-2,boot,back,spy||royal);
    const d=hypot(kx-fx,ky-fy),sock=axis(kx,ky,fx,fy);
    sock(g[k+1],2,-r,5,-r,7,r,4,r);
    sock(g[k+3],2,-r,3,-r,5,r-1,4,r-1);
    sock(boot[k+3],6,1-r,d-1,3-r,d-4,5-r,6,3-r);
    if(reef) {
      sock(coral[2],3,3,0,9,6,6,5,10,11,3);
      sock(coral[4],2,6,5,4,6,5);
    }
    if(spy||royal) {
      tile(ink,kx+2,ky,r-1,r,2);
      tile(steel[k+1],kx+2,ky,r-2,r-1,2);
      line(g[k+3],kx,ky-1,kx+4,ky-2);
    }
    at(fx,fy);
    const toe=ape?13:back?7:10;
    poly(ink,-r,-2,3,-4,5,-1,toe+1,1,toe+1,5,-r,5);
    poly(boot[k+1],1-r,-2,3,-3,4,0,toe,2,toe,4,1-r,4);
    poly(boot[k+2],1,-3,5,0,toe,2,4,2,0,0);
    path(boot[k+3],1,-3,4,-1,toe-1,1);
    line(black[1],2-r,4,toe,4);
    if(ape)for(let i=0;i<3;i++) {
      tile(ink,toe-4*i,2,2,2,1);tile(boot[k+2],toe-4*i,2,1,1,0);
      line(boot[k+3],toe-4*i,1,toe-4*i+1,1);
    }
    else if(reef||spy)line(g[k+2],3,3,toe,3);
    else rect(g[k+2],2-r,-1,3,2);
  }

  function recruitArm(id,rig,sx,sy,ex,ey,x,y,far,cast,flash) {
    at(0,0);
    const ape=id==='james',reef=id==='lily',spy=id==='leoni',royal=id==='leo',seer=id==='seer',doctor=id==='tony';
    const cloth=ape?umber:royal?officer:spy?moss:reef?headCitron:rig.shirt;
    const skinTone=ape?headGorilla:reef?headCitron:royal?(far?steel:sand):seer?headAmber:doctor?pearl:black;
    const glove=spy?moss:doctor?red:skinTone;
    const k=far?0:1,r=rig.arm, g=rig.glow;
    const d=hypot(ex-sx,ey-sy),n=hypot(x-ex,y-ey);
    const sleeve=axis(sx,sy,ex,ey),cuff=axis(ex,ey,x,y);
    limb(sx,sy,ex,ey,r+1,r-1,cloth,far,spy||doctor);
    if(ape) {
      sleeve(silver[k+2],4,-r,10,1-r,14,r,8,r);
      sleeve(silver[k+4],5,-r,8,-r,12,r,9,r);
      sleeve(steel[2],8,-r,9,-r,13,r,12,r);
    } else if(!reef) {
      sleeve(seer?teal[3]:g[2],d-6,-r,d-4,1-r,d-2,r,d-4,r);
      sleeve(seer?teal[5]:g[4],d-6,-r,d-5,1-r,d-3,r,d-4,r);
    }
    limb(ex,ey,x,y,ape?r+1:r,r-1,skinTone,far,spy||royal&&far);
    if(royal||doctor||spy||seer) {
      cuff(glove[k+1],n-9,-r,n-1,1-r,n+1,r-1,n-7,r);
      cuff(glove[k+2],n-8,1-r,n,2-r,n,0,n-7,1);
      cuff(g[3],n-9,-r,n-8,-r,n-6,r,n-7,r);
      if(spy||doctor) {
        const mx=mix(ex,x,.6),my=mix(ey,y,.6);
        tile(ink,mx,my,4,3);tile(steel[2],mx,my,3,2);
        if(spy) {rect(ghost[3],mx-2,my-1,5,3);line(ice,mx-1,my,mx+1,my);}
        else {rect(white,mx-2,my,5,1);rect(white,mx,my-2,1,5);}
      }
    } else if(reef) {
      cuff(coral[2],n-4,-r,n-2,1-r,n,r,n-2,r);
      for(let j=0;j<3;j++)tile(teal[k+1],mix(ex,x,j*.24),mix(ey,y,j*.24),1);
    }
    if(!far&&(ape||royal))extraShoulder(id,sx,sy);
    at(x,y);
    const w=ape?10:r;
    tile(ink,0,0,w,w,ape?4:2);tile(glove[k+1],0,0,w-1,w-1);
    poly(glove[k+2],1-w,0,3-w,1-w,w-2,1-w,w-1,0,2,2);
    if(cast&&!ape) {
      for(let i=-1;i<=1;i++) {
        line(ink,1,i*2,w+4,i*5);line(glove[k+3],1,i*2-1,w+3,i*5-1);
      }
    } else {
      for(let j=-1;j<=1;j++) {
        const b=j*round(w*.55);
        line(ink,2,b+1,w-1,b+1);
        line(reef?coral[3]:glove[k+3],1,b-1,w-2,b-1);
      }
    }
    if(ape) {
      tile(headGorilla[k+2],-3,-4,4,4,2);
      path(headGorilla[k+3],-6,-4,-4,-7,0,-6,1,-4);
      if(flash>.25)path(g[4],-6,-9,6,-9,10,-5,10,4,6,8);
    }
  }

  function regentRifle(x,y,angle,t,fire,ammo,capacity,reload) {
    at(x,y);
    const a=axis(0,0,cos(angle),sin(angle));
    const shift=reload?round(13*sin(PI*clamp(reload/24))):0;
    // Skeleton stock, receiver, barrel and stepped muzzle.
    a(ink,-17,-6,8,-6,21,-5,22,-3,32,-3,32,2,17,2,14,5,0,4,-3,1,-11,1,-16,5);
    a(steel[2],-16,-5,-4,-5,-4,-2,-13,0,-16,3);
    a(steel[1],-4,-6,16,-6,20,-3,16,3,1,3,-4,0);
    a(steel[3],-4,-6,17,-6,19,-4,-4,-4);
    a(steel[4],-4,-6,13,-6,13,-5,-4,-5);
    a(steel[3],18,-2,31,-2,31,0,18,0);
    a(ink,28,-4,33,-4,33,2,28,2);
    a(gold[3],29,-3,30,-3,30,1,29,1);
    a(ink,-1,-7,1,-10,9,-10,11,-6);
    a(steel[3],1,-9,8,-9,8,-8,1,-8);
    a(gold[4],7,-9,9,-9,9,-7,7,-7);
    const lights=reload?0:capacity?Math.ceil(ammo*6/capacity):6;
    for(let j=0;j<6;j++) {
      const l=1+j*3;
      a(j<lights?gold[3]:steel[2],l,-3,l+1,-3,l+1,-1,l,-1);
    }
    a(ink,4,3+shift,11,3+shift,16,11+shift,8,12+shift);
    a(steel[2],5,3+shift,10,3+shift,14,10+shift,9,11+shift);
    a(gold[3],9,9+shift,13,8+shift,14,10+shift,10,11+shift);
    if(fire) {
      const r=round(12+5*cos(t*2));
      a(flame[3],33,-3,42,-10,40,-4,33+r,-1,40,1,42,6,33,1);
      a(lemon,33,-2,45,-1,33,0);
      a(gold[4],-4,-13,-1,-15,0,-13,-3,-11);
    }
  }

  function stealthKnife(x,y,angle,flash,t,length=28) {
    at(x,y);
    const a=axis(0,0,cos(angle),sin(angle));
    a(ink,-7,-2,8,-2,8,3,-7,3);
    a(steel[3],-6,-1,7,-1,7,1,-6,1);
    a(ink,3,-7,8,-6,7,5,3,7);
    a(moss[4],4,-6,6,-5,6,4,4,5);
    const extra=length-28;
    a(blue[2],6,-4,20+extra,-3,length,0,17+extra,4,6,3);
    a(ghost[3],7,-3,18+extra,-2,length-1,0,18+extra,3,7,2);
    a(ghost[5],7,-3,18+extra,-2,length-2,0,17+extra,0,8,-1);
    a(ghost[2],8,0,19+extra,0,16+extra,2,8,2);
    if(flash>.4) {
      const h=round(5+2*sin(t));
      a(ice,16+extra,0,19+extra,-h,19+extra,-1,25+extra,0,20+extra,1,18+extra,h,18+extra,1);
    }
  }

  function focusPalm(id,x,y,t,power) {
    at(x,y);
    const r=round(4+power*4);
    if(id==='tony') {
      for(let i=0;i<3;i++) {
        const q=i*PI*2/3+t;
        const u=cos(q),v=sin(q),w=5*sin(3*t+i);
        path(rose[3],0,0,r*u-v*w,r*v+u*w,(r+3)*u,(r+3)*v,(r+6)*u+v*w,(r+6)*v-u*w);
        line(white,r*u-v*w,r*v+u*w,(r+3)*u,(r+3)*v);
      }
      tile(rose[2],0,0,r);tile(rose[4],0,0,r-2);
      rect(white,-1,1-r,2,2*r-2);rect(white,1-r,-1,2*r-2,2);
    } else {
      for(let i=-1;i<=1;i++) {
        const h=round(r*(1.6+.65*cos(t*4+i*1.9)));
        poly(flame[2],-r,r,i*r*.65,-h,i*r+3,-5,r,r);
      }
      tile(flame[3],0,0,r);tile(gold[4],0,1,r-1,r-2);
      path(white,1-r,0,0,-3,r-1,0,0,3,1-r,0);
      line(flame[0],0,-2,0,2);
    }
  }

  function commandLeg(back,hx,hy,kx,ky,fx,fy) {
    at(0,0);
    const p=pearl, a=amethyst, k=back?0:1;
    const thigh=axis(hx,hy,kx,ky),d=hypot(kx-hx,ky-hy);
    limb(hx,hy,kx,ky,5,3,black,back);
    thigh(p[k+1],2,-4,d-2,-2,d-5,0,4,1);
    thigh(ink,7,-4,10,-4,12,4,9,4);
    thigh(a[k+2],8,-4,9,-4,11,4,10,4);
    // Tall tapered boots with a faceted kneecap and a light heel.
    limb(kx,ky,fx,fy,4,2,black,back);
    const boot=axis(kx,ky,fx,fy), n=hypot(fx-kx,fy-ky);
    boot(p[k],-3,0,4,-4,10,-3,n,-2,n,2,8,3,3,3);
    boot(p[k+1],1,0,4,-4,10,-3,n-2,-2,8,0);
    boot(lilac[k+2],4,-4,6,-4,n-2,-1,n-3,0);
    boot(p[k+3],2,-3,4,-4,6,-3,3,-2);
    tile(ink,kx+1,ky,3,4,2);
    tile(p[k],kx+1,ky,2,3,1);
    path(p[k+3],kx-1,ky-1,kx+1,ky-3,kx+3,ky-1);
    tile(a[k+2],kx+2,ky,1);dot(a[k+4],kx+2,ky-1);
    at(fx,fy);
    const toe=back?7:9;
    poly(ink,-4,-3,3,-4,5,0,toe+1,2,toe+1,5,3,5,-1,2,-2,5,-4,5);
    poly(p[k],-3,-3,2,-3,4,0,toe,2,toe,4,4,4,-2,1,-3,4);
    poly(p[k+1],-2,-3,1,-3,5,1,toe,2,toe,3,5,3);
    path(p[k+3],1,-2,4,0,toe-1,2);
    line(lilac[k+2],4,4,toe,4);
    rect(a[k+2],-3,0,2,2);
  }

  // A short shuffle underneath the held upper-body pose. Each foot plants
  // for 19 arena pixels while the other lifts. Reversing the signed phase
  // reverses the motion without swapping feet or turning the weapon around.
  function chargeFoot(f,back,stance=12){
    const phase=(f.chargeStep||0)+(back?PI:0);
    const step=19*Math.asin(sin(phase))/PI;
    const lift=round(max(0,cos(phase))*8);
    return [round((back?-stance:stance)+step),-5-lift,lift];
  }
  function leg(id,rig,back,hx,hy,kx,ky,fx,fy,kick) {
    const joint = back ? -4 : 4;
    if(rig.chargeWalking){
      const [x,y,lift]=chargeFoot(rig,back,round(rig.stride*.66));
      fx=x;fy=y;
      kx=round((hx+joint+x)/2+(back?2:8)+lift*.64);
      ky=round((hy+y)/2-(back?1:4)-lift*.4);
    }
    legBase(id,rig,back,hx,hy,kx,ky,fx,fy,kick,joint);
    if(worn)greaves(kx,ky,fx,fy);
  }
  function legBase(id,rig,back,hx,hy,kx,ky,fx,fy,kick,joint) {
    if(rig.escort)return escortLeg(back,hx+joint,hy,kx,ky,fx,fy);
    if(rig.recruit)return recruitLeg(id,rig,back,hx+joint,hy,kx,ky,fx,fy);
    if(id==='sample')return commandLeg(back,hx+joint,hy,kx,ky,fx,fy);
    const w=rig.thigh, r=rig.shin, tech=id==='river';
    const pal=id==='scarlett7'?pale:id==='pan'||tech?steel:rig.shirt;
    const boot=id==='scarlett7'?pale:id==='zoe'?purple:id==='pan'?steel:id==='lee'?silver:black;
    const trim=rig.glow, k=back?0:1;
    at(0,0);
    limb(hx+joint,hy,kx,ky,w+1,w-1,pal,back,tech||id==='pan');
    if (id==='zoe'||id==='nikolaos') {
      const y=round(mix(hy,ky,.54));
      const x=round(mix(hx+joint,kx,.54));
      span(ink,x-w,y+1,x+w,y-1,2);
      line(boot[k+2],x-w+2,y+1,x+w,y-1);
      rect(trim[k+2],x+w-2,y-2,2,2);
    }
    limb(kx,ky,fx,fy,r+1,min(4,r-1),boot,back,id!=='scarlett7');
    tile(ink,kx+2,ky,r-1,r-1);
    tile((tech?steel:boot)[k+1],kx+2,ky,r-2,r-2);
    line(boot[k+3],kx+1,ky-r+2,kx+r-1,ky-r+2);
    if (tech || id==='lee' || id==='pan') {
      rect(trim[k+2],kx+r-2,ky-1,2,2);
      line(boot[k+3],kx+r-2,ky+5,fx+r-2,fy-3);
    }
    if(kick) {
      tile(ink,fx+2,fy,5,10);
      tile(boot[2],fx+2,fy,4,9);
      rect(black[1],fx+1,fy-8,2,16);
      line(boot[4],fx-1,fy-7,fx+4,fy-7);
      rect(silver[3],fx+3,fy-7,2,14);
      return;
    }
    at(fx,fy);
    const t=back?7:10;
    if(id==='scarlett7') {
      poly(ink,-4,-3,3,-4,5,0,t+1,4,t,5,5,5,-1,1,-2,5,-4,5);
      poly(gold[k+1],-3,-3,3,-3,4,0,t,4,5,4,-2,0,-3,4);
      line(gold[5],-2,-2,4,0);line(gold[4],5,4,t,4);
      return;
    }
    poly(ink,-r,-3, r-1,-4, r+1,-1, t,1,t+1,5,-r,5);
    poly(boot[k],1-r,-2,r-1,-3,r,0,t,2,t,3,1-r,3);
    poly(boot[k+1],-1,-2,r-1,-3,r,0,t,2,1,2,-2,0);
    line(boot[k+3],r,0,t-1,1);
    rect(black[3],2-r,4,t+r-4,1);
    if(id!=='scarlett7') rect(boot[k+3],2-r,1,2,1);
    if(tech) {
      rect(black[0],1-r,0,2*r,2);
      rect(steel[3],2-r,0,r,1);
      rect(steel[5],r-2,0,2,1);
      line(steel[2],r+2,3,t+1,3);
    }
  }

  function doberman(hurt) {
    // Swept, close-cropped black fur, rust points and two long upright ears.
    poly(black[1],2,-16,8,-27,11,-20,9,-10);
    poly(ash[3],6,-16,8,-25,9,-18);
    poly(black[0],-8,4,-10,-11,-6,-18,2,-19,8,-16,12,-9,16,-7,14,0,6,1,3,5);
    poly(black[2],-8,3,-9,-12,-3,-18,5,-17,9,-11,4,-5,0,3);
    poly(black[3],-6,-14,-2,-18,3,-18,8,-14,0,-16);
    poly(black[0],-9,-12,-11,-19,-8,-29,-2,-20,0,-12);
    poly(black[2],-9,-13,-10,-19,-8,-27,-3,-18);
    poly(ash[3],-10,-16,-8,-26,-6,-17,-7,-13);
    line(ash[5],-10,-17,-8,-25);
    path(steel[4],-6,-24,-3,-19,2,-19);
    poly(ink,0,-14,9,-11,8,-8,3,-8);
    if(!hurt) {
      tile(red[2],6,-10,2);line(red[3],3,-10,8,-11);
      rect(red[3],5,-10,3,2);dot(red[5],6,-11);
    }
    poly(umber[2],-5,-6,1,-8,5,-4,14,-6,15,-1,10,1,4,-1,2,3,-1,0);
    poly(umber[3],1,-6,5,-4,14,-6,15,-2,7,-2,3,0);
    poly(black[1],5,-8,10,-10,17,-7,14,-4,7,-4);
    poly(black[3],8,-8,11,-9,15,-7,9,-7);
    tile(ink,16,-6,2);
    dot(steel[3],16,-7);
    path(red[3],-4,-8,-1,-4,3,-5,2,-1);
    line(red[2],-2,-8,0,-1);
    line(black[0],6,-2,13,-2);
    line(umber[4],8,-1,13,-1);
  }
  function soldier(hurt) {
    tile(pale[2],0,-10,9,10,5);
    poly(pale[3],-5,-12,6,-16,9,-9,12,-6,10,-5,9,-2,6,1,-2,-2,-2,3,-6,1);
    poly(pale[4],-1,-14,6,-16,8,-11,11,-7,7,-7,3,-6);
    // Short golden curtain fringe and amber glasses worn low.
    poly(gold[2],-9,-7,-10,-17,-6,-21,1,-23,7,-21,10,-16,8,-12,6,-16,3,-12,1,-15,-4,-9,-5,-13);
    poly(gold[4],-9,-12,-9,-17,-5,-21,1,-22,7,-21,9,-16,8,-14,6,-17,4,-13,1,-16,-3,-12,-4,-15);
    path(gold[5],-8,-16,-5,-20,1,-22,6,-21);
    path(gold[3],1,-21,2,-19,2,-15);
    tile(pale[3],-6,-8,2);
    path(black[0],1,-12,4,-12,7,-11);
    path(gold[3],-7,-14,-5,-17,-1,-19,-2,-13);
    path(gold[5],4,-20,6,-19,8,-16);
    if(!hurt){ rect(white,4,-10,4,1);dot(ink,6,-10); }
    line(black[1],-4,-9,10,-9);
    for(const x of [10,4]){
      tile(wood[0],x,-7,3,2,1);
      tile(gold[3],x,-7,2,1);
      line(gold[5],x-1,-7,x,-8);
    }
    dot(wood[2],4,-4);dot(wood[2],6,-4);dot(wood[2],8,-4);
    line(red[1],5,-3,9,-3);
  }
  function walker(hurt,t,flow) {
    const m=round(sin(t)*2)-round(flow*5);
    poly(black[1],-6,2,-16,2+m,-11,-3,-21,-2+m,-14,-8,-18,-11+m,-12,-13,-5,-19,4,-20,8,-16,6,-2);
    poly(black[3],-18,-3+m,-9,-9,-17,-9+m,-4,-17,1,-17,-7,-6);
    path(ghost[2],-19,-11+m,-12,-13,-5,-19,3,-20);
    path(ghost[3],-17,-7+m,-11,-9,-5,-15);
    tile(ink,3,-9,9,10);
    tile(black[2],4,-9,8,9);
    rect(steel[3],-7,-13,11,3);
    rect(black[0],-7,-12,11,1);
    tile(sand[2],-5,-9,2,3);
    tile(black[2],-5,-9,1,2);
    tile(ink,11,-8,3,4);
    tile(ghost[3],11,-8,2,3);
    tile(ink,4,-10,6,6);
    tile(steel[2],4,-10,5);
    tile(ghost[1],4,-10,4);
    if(!hurt) {
      tile(ghost[3],5,-10,3);
      tile(ghost[5],5,-10,2);
      dot(white,3,-12);
    }
    path(steel[5],0,-13,2,-15,5,-15);
    tile(ink,10,-3,5,4);
    tile(steel[2],10,-3,4,3);
    rect(black[0],8,-4,7,4);
    for(let i=9;i<=13;i+=2) rect(steel[3],i,-4,1,3);
    tile(ink,0,-3,4,4);
    tile(steel[3],0,-3,3);
    tile(black[0],0,-3,2);
    rect(steel[2],0,-4,1,3);
  }


  // Pale cold profile, blunt lavender fringe and fine lower-rim glasses.
  // Samplè's bangs and glasses are drawn pixel by pixel. The fringe stays
  // registered to the eyes while the hair behind her moves with the coat.
  const lilac=ramp('201134 46215e 723791 9955bb c78bf3 e3bcff f9e8ff ffffff');
  const pearl=ramp('191433 39305d 696197 9e96cf d5d2ff f1efff ffffff');
  const amethyst=ramp('190d30 3e175a 7427b9 b853ff ed95ff fff5ff');
  const blush=ramp('592041 9f4262 dd7891 fda6ac ffd0bb ffe4d1 fff4e5');
  const sampleInk={
    ...lilac, a:blush[0], b:blush[1], c:blush[2], d:blush[3],
    e:blush[4], f:blush[5], g:blush[6], w:white, v:amethyst[3], p:amethyst[2]
  };
  const sampleHead=[
    '..........555555........',
    '.......566776655554.....',
    '......67555445554555....',
    '.....6655443455444555...',
    '....765444354454435545..',
    '...76543445445445445546.',
    '...65334554556555454555.',
    '..765226777676676655656.',
    '..6500154565455545444556',
    '.665vp034454355344543455',
    '.6500034454354d344533454',
    '.650vp04453d3ee3434d3d45',
    '6540034453caabe3d33bad35',
    '654344354000000befb00004',
    '543344354edw0w0fegfw0vd3',
    '543453454eew0pvfegfepvd3',
    '543543454d3eded43gfeee43',
    '534543354ed56653egcf553.',
    '534532354edpepffggffd3..',
    '534431245decedfffeef3...',
    '.34221354cdeefbaaed3....',
    '.33211345abdeefcde......',
    '..22112345aabdeeef.......',
    '...1110234....abb........'
  ].map(row=>Array.from(row,c=>sampleInk[c]));
  function commander(t,wind,hurt) {
    const h=lilac, sweep=round(4*wind+sin(t*1.4));
    // Bob, turned under at the ends.
    poly(h[0],-8,-16,-11,-12,-14-sweep,-4,-13-sweep,1,-6,2,1,-2,10,-2,12,-10,8,-15);
    poly(h[2],-9,-16,-12-sweep,-8,-14-sweep,-3,-10-sweep,1,-6,-5);
    path(h[4],-9,-15,-12-sweep,-6,-12-sweep,-3,-10-sweep,-1);
    path(h[3],-7,-10,-8-sweep,-3,-6,1);
    path(h[5],-9,-14,-12-sweep,-7,-13-sweep,-4);
    for(let j=0;j<sampleHead.length;j++) {
      const row=sampleHead[j];
      for(let i=0;i<row.length;i++)if(row[i])dot(row[i],i-12,j-23);
    }
    if(hurt) {
      rect(blush[4],-2,-10,7,3);rect(blush[4],7,-10,3,3);
      path(h[0],-2,-9,0,-8,4,-9);line(h[0],7,-9,9,-8);
      line(blush[0],3,-3,6,-4);
    } else if(sin(t*.5)>.94) {
      // A short reflection moves along the lower rim of her glasses.
      const shine=round(1-8*cos(t*.5));
      line(h[7],shine,-6,shine+1,-7);
    }
  }
  function face(id,rig,t,wind,hurt) {
    const x=ox-X,y=oy-Y;
    faceBase(id,rig,t,wind,hurt);
    if(worn)fitting('head',x,y-6);
  }
  function faceBase(id,rig,t,wind,hurt) {
    if(rig.escort)return escortHead(t,hurt);
    if(rig.recruit)return extraHead(id,t,wind,hurt);
    if(id==='sample') return commander(t,wind,hurt);
    if(id==='pan') return doberman(hurt);
    if(id==='river') return soldier(hurt);
    if(id==='x') return walker(hurt,t,wind);
    const scarlet=id==='scarlett7', medic=id==='nikolaos';
    const lee=id==='lee', elf=id==='jessie', zoe=id==='zoe';
    const skinTone=elf?silver:medic?sand:zoe?skin:pale;
    const f=skinTone, m=round(1.7*sin(t*1.4)-wind*7);
    if(zoe) {
      poly(black[1],7,-12,8,-17,3,-20,-6,-19,-13,-14,-23,-14+m,-17,-11+m,-9,-11,-24,-7+m,-16,-5+m,-28,3+m,-17,2+m,-6,-2,-14,5+m,0,1);
      poly(black[3],-23,-8+m,-10,-12,-19,-13+m,-10,-15,-6,-18,3,-17,-7,-11,-16,-5+m,-23,m,-13,-6+m);
      path(purple[3],-20,-12+m,-10,-15,-5,-19,1,-20,6,-18);
      path(pink[3],-23,-7+m,-14,-8+m,-9,-11);
      path(purple[4],-24,1+m,-15,-3+m,-8,-8);
    }
    tile(f[1],0,-10,9,9,5);
    poly(f[2],-7,-11,3,-17,8,-14,9,-9,11,-7,10,-5,9,-1,6,0,-1,-2,-2,2,-6,2);
    poly(f[3],-2,-12,6,-16,9,-10,11,-7,9,-6,8,-1,5,-1,-2,-6);
    poly(f[4],0,-12,5,-15,8,-11,10,-7,5,-7,2,-6);
    tile(f[2],-5,-8,2,3); line(f[1],-6,-10,-5,-7);
    path(lee?turquoise[2]:black[0],0,-13,3,-12,8,-11);
    path(ink,1,-11,4,-10,8,-10);
    if(!hurt) {
      rect(white,4,-9,4,2);rect(black[1],6,-9,2,2);
      dot(zoe?pink[3]:lee?turquoise[3]:ash[4],7,-9);
    }
    line(medic||lee?f[1]:red[1],6,-4,9,-4);
    if(scarlet) {
      poly(brown[1],-12,-1,-14,-6,-11,-16,-6,-21,4,-21,10,-16,12,-10,8,-13,6,-17,1,-14,-4,-10,-3,-4,-8,3,-9,8,-17,14+m,-13,6);
      poly(wood[2],-15,11+m,-11,4,-12,-6,-9,-15,-5,-20,4,-20,8,-16,4,-18,-3,-11,-6,-3,-10,3);
      path(wood[4],-11,-2,-10,-12,-6,-18,-1,-21,6,-19);
      path(wood[3],-17,12+m,-12,4,-12,-2,-8,-6,-7,-12,-1,-17);
      path(gold[4],0,-14,5,-13,8,-15);
      tile(gold[2],-4,-7,2);dot(lemon,-4,-8);
      path(gold[4],-4,-6,-3,-3,-4,-2,-5,-3,-4,-4);
      tile(gold[3],-4,0,1);dot(ice,-4,0);
    } else if(elf) {
      poly(silver[1],-3,-5,-12,-8,-18,-16,-7,-13,-2,-9);
      poly(silver[3],-4,-6,-11,-9,-17,-16,-5,-12);
      path(silver[5],-17,-16,-9,-13,-4,-12);
      line(ash[2],-12,-12,-6,-9);
      tile(brown[1],-5,-22,5,5);tile(brown[2],-5,-23,4,3);
      path(brown[4],-8,-25,-4,-26,-2,-24);
      rect(brown[0],-9,-20,9,2);
      poly(brown[1],-11,-10,-10,-15,-6,-19,3,-20,8,-17,10,-11,4,-14,3,-9,-1,-13,-6,-10,-8,-6);
      path(brown[3],-10,-12,-6,-17,0,-19,6,-17,9,-13);
      path(brown[4],-6,-14,-2,-17,3,-16);
      for(const x of [-8,10]) for(let i=0;i<7;i++) {
        const u=x-round(i*wind*.8)-i%2+round(i*sin(t*2)*.35);
        tile(brown[1],u,-6+i*3,2);
        line(brown[3],u-1,-5+i*3,u+1,-7+i*3);
        dot(brown[4],u,-7+i*3);
        if(i===6)rect(ghost[3],u-2,12,5,2);
      }
      tile(steel[1],5,-9,5);tile(steel[3],5,-9,4);
      path(steel[5],1,-10,3,-13,7,-12);
      tile(ghost[1],5,-9,3);
      if(!hurt){tile(ghost[3],5,-9,2);tile(white,6,-9,1);line(ghost[3],8,-9,14,-10);}
    } else if(lee) {
      const l=turquoise;
      poly(l[1],-9,-6,-11,-14,-9,-18,-3,-21,3,-20,8,-22,11,-17,9,-12,7,-16,7,-12,4,-15,3,-18,1,-12,0,-16,-3,-10,-6,-10);
      poly(l[3],-9,-9,-10,-14,-8,-18,-3,-21,3,-19,8,-21,10,-16,9,-13,7,-17,5,-14,3,-18,-2,-15,-3,-12);
      path(l[4],-10,-13,-7,-18,-2,-20,4,-18,8,-20);
      path(l[5],-5,-19,-2,-20,1,-19);
      path(l[2],-6,-13,-2,-16,3,-17,5,-13);
      line(l[3],6,-15,6,-12);
      rect(l[3],2,-13,2,1);rect(white,6,-5,3,1);
    } else if(medic) {
      poly(black[1],-10,-6,-11,-14,-7,-20,2,-21,8,-18,10,-13,6,-16,2,-16,-4,-11,-6,-12);
      poly(black[3],-9,-13,-5,-18,1,-20,8,-17,3,-18,-3,-14);
      path(steel[3],-8,-16,-4,-19,0,-20,4,-19);
      line(wood[1],3,-14,4,-10);line(red[0],4,-8,3,-4);
      poly(black[1],-5,-8,-1,-4,3,-2,9,-2,8,1,4,2,-3,0);
      path(ash[2],-4,-6,0,-2,6,0);
      path(ink,3,-4,5,-5,10,-5);
    } else {
      poly(black[1],-8,-5,-4,-14,1,-19,8,-18,11,-13,12,-8,8,-13,6,-16,2,-13,-3,-4,-2,-11);
      path(purple[3],-6,-9,-3,-14,4,-18);
      path(black[4],5,-18,9,-15,11,-10);
      path(black[2],6,-16,5,-12,2,-10);
      tile(pink[1],-4,-6,1,2);
      rect(pink[3],-4,-5,1,5);rect(pink[5],-4,-4,1,2);
    }
  }


  // Character silhouettes: hardware rides the shoulders, while ribbons and
  // braids have a slower clock and respond to the acceleration of the pose.
  function equipment(id,rig,cx,cy,hx,hy,t,wind,holster) {
    if(rig.escort)return escortPack(cx,cy,hx,hy);
    if(rig.recruit)return extraEquipment(id,cx,cy,hx,hy,t,wind,holster);
    at(cx,cy);
    const trail=round(9*wind), lift=round(5*wind+3*sin(t*1.5));
    if(id==='pan') {
      // The barrel of the stowed R-99 pokes up behind the left shoulder.
      if(holster) {
        at(cx-3,cy-4);
        const a=axis(0,0,-.85,-1);
        a(ink,-22,-14,9,-14,9,-12,22,-12,22,-6,-22,-6);
        a(black[2],-22,-13,8,-13,8,-11,16,-11,16,-7,-22,-7);
        a(steel[3],1,-13,8,-13,8,-11,16,-11,16,-10,1,-10);
        a(steel[2],15,-11,21,-11,21,-7,15,-7);
        a(aqua[3],17,-12,19,-12,19,-6,17,-6);
        a(steel[4],6,-13,13,-13,13,-11,6,-11);
      }
      at(hx,hy);
      tile(black[0],-10,0,6,6,1);tile(steel[2],-11,-1,4,4,1);
      rect(red[3],-15,-3,9,2);rect(steel[4],-13,-4,4,1);
      path(gold[3],-14,1,-7,5,0,3);
    } else if(id==='x') {
      // Split duster with loose icy piping and a high, stiff hood.
      poly(black[0],-4,4,-19,-14,-18,-1,-28,-7,-21,9,-9,17);
      path(ghost[3],-19,-14,-15,-9,-5,-5);
      poly(black[2],-24,-3,-11,1,-5,10,-16,8);
      line(steel[3],-21,2,-10,6);
      at(hx,hy);
      const y=min(-hy-5,15-lift),x=-43-trail;
      poly(black[0],-1,-12,-23,-8,x,y-12,x+9,y-12,x-8,y,x+12,y-2,x+4,y+4,-4,3);
      poly(black[2],-13,-9,x+2,y-12,x+14,y-13,x-2,y-1,-17,y-5);
      path(ghost[3],-13,-9,-20,-8,x+1,y-12);
      path(ghost[2],x+10,y-9,x-4,y,x+9,y-4);
      poly(ghost[3],x-8,y-10,x-3,y-12,x-5,y-9);
    } else if(id==='jessie') {
      // Three light shafts and split fletchings are visible over the shoulder.
      for(let j=0;j<3;j++) {
        const x=-25+j*5,y=-13-j*4;
        line(steel[2],-4,15,x,y);line(ghost[3],-3,15,x+1,y);
        poly(ghost[2],x-3,y-3,x+3,y-1,x+5,y+7,x-2,y+3);
        path(ghost[4],x-2,y-2,x,y+2,x+4,y+5);
      }
      span(black[1],-17,-4,-3,21,6);
      line(steel[4],-22,-1,-13,-7);line(ghost[2],-21,1,-12,-5);
    } else if(id==='zoe') {
      const x=-37-trail,y=-9-lift;
      poly(black[1],0,-15,-14,-11,x+9,y-4,x,y-1,x+9,y+1,x-5,y+6,x+15,y+4,-17,1,-8,-3);
      poly(purple[2],-15,-10,x+8,y-3,x+1,y-1,x+18,y+1,-8,-7);
      path(pink[3],-12,-10,x+11,y-4,x+3,y-2);
      path(purple[4],-10,-6,x+5,y+4,x-6,y+7);
      at(hx,hy);
      const h=min(13-lift,-hy-7);
      poly(black[1],-6,-14,-25,-6,x-8,h-3,x,h-4,x-11,h+3,x+6,h+3,-7,2);
      path(pink[3],-8,-12,-22,-6,x-8,h-3);
      path(purple[4],x-9,h+2,x+1,h-2,x+11,h-4);
    } else if(id==='nikolaos') {
      // Locking field pack, twin green ampoules and white cross.
      at(cx-17,cy+6);
      tile(black[0],0,0,8,13,3);
      tile(steel[2],0,0,7,12,2);
      rect(steel[1],-7,-9,10,18);
      rect(steel[3],-4,-12,6,2);
      rect(steel[0],-7,3,12,3);
      rect(willow[3],-6,4,7,1);
      rect(willow[4],-4,-7,2,7);rect(white,-6,-5,6,2);
      rect(black[0],-10,-3,4,12);rect(willow[3],-9,-2,2,8);
      rect(steel[4],-9,6,2,2);
    } else if(id==='lee') {
      poly(silver[2],-5,-8,-16,-14,-17,-8,-10,-4,-17,2,0,3);
      poly(white,-6,-8,-15,-12,-15,-9,-6,-4);
      at(hx,hy);
      const x=-32-trail,y=6-lift;
      poly(black[1],0,-10,-13,-9,x,y-5,x+8,y+4,-5,6);
      poly(silver[3],-7,-6,x+1,y-4,x+8,y+2,-5,3);
      path(gold[3],-10,-7,x+2,y-5,x+7,y);
      path(turquoise[3],-13,-4,x+7,y-3,x+10,y);
    } else if(id==='sample') {
      // Two silk tabs of the command collar ripple with different phases.
      const u=-27-round(trail*.9),v=7-lift+round(sin(t+.4)*3);
      const q=-18-round(trail*.6),r=6-round(wind*6+sin(t*1.4));
      poly(lilac[0],-7,-5,q,r-3,u+3,v-2,u-4,v-4,u+1,v+2,q+1,r+2,-6,0);
      poly(amethyst[2],-7,-4,q,r-2,u+3,v-1,u-2,v-3,u+2,v+1,q,r+1,-7,-1);
      path(lilac[4],-8,-4,q,r-2,u+3,v-1,u-1,v-3);
      path(lilac[5],q,r-2,q-3,r-2);
      poly(lilac[1],-7,-4,q+2,r+6,u-3,v+11,q+3,r+10,-4,0);
      path(amethyst[3],-7,-3,q+2,r+7,u-1,v+10);
      path(lilac[5],q-2,r+8,u+2,v+9);
    } else if(id==='scarlett7') {
      const x=-39-trail,y=17-lift;
      // Layered curls and a loose gold sash behind the train.
      poly(brown[1],-3,-20,-15,-15,-18,-5,-27,-5-lift,-28,3-lift,x,y-8,x+5,y-5,x-4,y,x+7,y-1,-13,12,0,4);
      poly(wood[2],-6,-19,-15,-11,-19,-3,-26,-4-lift,-26,5-lift,x+1,y-7,x+6,y-2,-17,5);
      path(wood[4],-6,-18,-15,-10,-18,-4,-24,-3-lift,-28,6-lift,x+3,y-7);
      path(wood[3],x-5,y,x+9,y-3,x+13,y-8,-18,0);
      path(gold[3],-11,-13,-20,-7-lift,-26,1-lift,-31,-1-lift);
      tile(gold[5],-26,1-lift,1);
    } else if(id==='river') {
      poly(black[0],-4,-5,-17,-14,-18,-5,-15,1,-20,4,-12,12,-9,15,-1,8);
      poly(steel[2],-6,-6,-15,-12,-13,-3);
      path(steel[5],-15,-12,-10,-9,-7,-9);
      tile(gold[3],-13,-7,1);
      at(hx,hy);
      tile(ink,-8,-1,6,5);rect(steel[2],-12,-4,8,5);
      rect(gold[3],-12,-4,8,2);rect(lemon,-10,-4,4,1);
    }
  }
  // Loose cloth is anchored to the hip. Separate panels fall in front of and
  // behind the legs. The hem trails changes of speed and direction.
  // A split swallowtail coat. The lining swings behind both legs and
  // the shorter, pearly panel nearest the camera follows a beat later.
  function commandCoat(hx,hy,t,wind,front) {
    at(hx,hy);
    const l=lilac, p=pearl, a=amethyst;
    const draft=min(1.5,wind), lift=round(10*draft);
    const x=-29-round(10*draft+2*sin(t*1.3));
    const y=min(-hy-4,28-lift+round(2*sin(t*1.6)));
    if(!front) {
      poly(ink,-6,-6,7,-6,14,9,9,y-4,-5,y-9,x+1,y+2,x+9,y-7);
      poly(a[0],-6,-5,7,-5,13,8,8,y-5,-6,y-10,x+3,y+1,x+10,y-7);
      poly(l[1],3,0,12,9,8,y-7,3,y-11);
      poly(l[2],7,3,13,8,9,y-8);
      poly(a[1],-4,3,1,y-9,x+4,y+1,x+12,y-7);
      path(a[3],x+4,y,-9,y-11,1,y-11,8,y-6);
      return;
    }
    const u=x-5+round(2*sin(t+.5)),v=y-7-round(2*sin(t*1.6-.8));
    // Turned-up outer seam and an inset stripe of violet satin.
    poly(ink,-7,-8,-13,3,u+9,v-3,u-3,v,u+4,v+2,u,v+6,-10,v+1,3,3,5,-4);
    poly(l[1],-7,-7,-13,4,u+9,v-2,u,v,u+7,v+1,u+2,v+5,-10,v,2,3,4,-4);
    poly(p[3],-7,-6,-12,4,u+9,v-2,u,v,u+11,v+2,-7,10,0,-3);
    poly(p[5],-7,-5,-12,5,u+9,v-1,u+2,v,u+14,v+1,-8,8);
    path(p[6],-8,-4,-12,4,u+9,v-2,u+1,v);
    poly(p[2],-4,0,-11,12,u+5,v+4,-11,v-2,1,5);
    path(l[4],u+5,v+4,-11,v-1,1,4);
    path(a[3],u+10,v+2,-13,v-2,-8,10);
    // Short tunic, dark piping and side vent.
    poly(ink,-7,-6,7,-6,11,4,12,8,4,7,2,5,0,8,-13,11);
    poly(p[3],-7,-5,7,-5,11,7,5,6,2,2,-1,7,-12,10);
    poly(p[5],-6,-4,3,-4,-3,6,-10,8);
    poly(p[6],4,-4,7,-4,10,6,5,5);
    path(l[2],-11,8,-2,5,2,-1);
    line(p[6],-10,9,-1,7);
  }

  function commandUniform(hx,hy,cx,cy) {
    const p=pearl, a=amethyst;
    at(0,0);
    // Fitted jacket. Pin the hem to the pelvis as the shoulders turn.
    poly(ink,hx-8,hy-3,hx-7,hy-10,cx-10,cy+3,cx-6,cy-3,cx+7,cy-3,cx+12,cy+6,cx+10,cy+10,hx+7,hy-8,hx+9,hy-3);
    poly(p[2],hx-7,hy-5,hx-6,hy-10,cx-9,cy+3,cx-5,cy-2,cx+7,cy-2,cx+11,cy+6,cx+9,cy+10,hx+6,hy-8,hx+8,hy-4);
    poly(p[4],hx-4,hy-5,cx-5,cy+2,cx+6,cy-1,cx+11,cy+6,cx+9,cy+9,hx+5,hy-7,hx+6,hy-5);
    poly(p[6],cx-2,cy+4,cx+8,cy+2,cx+11,cy+6,cx+9,cy+8,cx+4,cy+9,hx+5,hy-6,hx,hy-6);
    path(p[2],cx+6,cy+6,cx+4,cy+10,hx+2,hy-6);
    at(hx,hy);
    poly(ink,-8,-7,7,-6,8,-2,-8,-3);
    line(p[1],-7,-6,7,-5);
    rect(p[3],1,-6,6,4);rect(a[1],2,-5,4,2);rect(a[4],3,-5,2,1);
    rect(p[6],1,-6,3,1);
    tile(ink,-6,-3,3,4,1);rect(p[1],-8,-5,5,5);rect(p[3],-8,-6,5,2);
    rect(a[3],-7,-4,2,1);
    at(cx,cy);
    // Stand collar with a ruby service pin and dark cravat.
    poly(p[0],-4,-7,7,-6,11,-1,5,10,-4,3);
    poly(a[2],0,0,8,0,5,8);
    poly(lilac[4],3,1,6,2,5,6);
    dot(p[6],5,3);
    poly(p[1],-13,-7,-6,-4,4,8,-7,4);
    poly(p[5],-12,-6,-6,-3,2,6,-8,2);
    poly(p[1],7,1,13,-4,10,3,6,7);
    poly(p[6],8,1,12,-2,10,2,7,5);
    rect(red[2],9,1,2,2);dot(red[4],10,1);
  }

  function tails(id,rig,hx,hy,cx,cy,t,wind,front) {
    if(rig.escort)return;
    if(rig.recruit)return extraTails(id,rig,hx,hy,cx,cy,t,wind,front);
    if(id==='sample')return commandCoat(hx,hy,t,wind,front);
    const scar=id==='scarlett7', short=id==='pan'||id==='lee'||id==='nikolaos';
    if(id==='river') return;
    const p=id==='zoe'?purple:rig.shirt;
    const edge=scar?gold:id==='zoe'?pink:id==='x'?ghost:p;
    const drag=round(10*wind+sin(t*1.3)*3), v=round(sin(t)*2-7*wind);
    const length=min(-hy-2,short?13:scar?-hy-2:26);
    const x=(short?-18:scar?-32:-27)-drag, y=min(-hy-2,length+v);
    if(!front) {
      if(scar) {
        at(cx,cy);
        poly(brown[1],-5,-14,-12,-17,-18,-7,-16,0,-26,10+v,-25,14+v,-34,21+v,-23,20+v,-12,12,-6,16);
        poly(wood[2],-8,-15,-15,-9,-14,-2,-24,10+v,-22,14+v,-28,19+v,-16,13,-8,6);
        path(wood[4],-14,-8,-13,-1,-18,5,-21,13+v,-25,16+v);
        path(wood[3],-17,-7,-18,0,-24,4+v,-27,13+v,-31,19+v);
      }
      at(hx,hy);
      poly(ink,-8,-15,6,-6,12,5,21,y-4,10,y,-6,y-1,x-5,y,x+2,y-9);
      poly(p[1],-7,-11,5,-6,10,5,20,y-5,11,y-1,-9,y-3,x-3,y-1,x+5,y-9);
      poly(p[2],6,-1,14,10,19,y-6,10,y-3,3,y-7);
      path(p[3],16,y-9,19,y-5,13,y-4);
    } else {
      at(hx,hy);
      poly(ink,-9,-11,x+7,y-14,x-7,y-4,x+5,y-3,x-2,y,-8,length,2,10,6,-2);
      poly(p[1],-8,-9,x+8,y-13,x-5,y-5,x+9,y-5,x+1,y-1,-8,length-1,2,9,5,-2);
      poly(p[2],-7,-7,x+9,y-13,x-5,y-5,x+8,y-5,-5,6);
      poly(p[3],-7,-7,x+5,y-8,x-3,y-5,x+6,y-6,-9,6);
      path(p[4],-10,0,x+6,y-10,x-4,y-5);
      path(edge[3],5,-2,-4,11,x+6,y-1);
      if(scar) {
        poly(ivory[3],-6,-7,x-6,y,-3,length-1,10,1);
        poly(ivory[4],-5,-6,x+3,y-2,x+10,y-1,8,5);
        poly(ivory[5],3,-5,-17,22,-2,11,10,3);
        path(ivory[2],8,5,-6,12,-17,23,-9,22);
        path(white,9,0,-4,11,-26,y-6);
        path(gold[3],-9,-4,x+10,y-9,x-4,y-3);
        path(gold[4],-8,-4,x+11,y-8,x-2,y-3);
        path(ivory[5],0,3,-10,14,x+2,y-3);
        path(ivory[3],-2,6,-8,8,-11,13);
        tile(gold[3],-14,19,1);
      } else if(id==='jessie') {
        const hem=min(-hy-1,23);
        poly(black[2],-9,-3,-16,16,-9,hem,10,hem-2,5,9);
        path(black[4],-13,16,-10,hem-2,7,hem-3);
      }
    }
  }

  function torso(id,rig,hx,hy,cx,cy) {
    torsoBase(id,rig,hx,hy,cx,cy);
    if(worn)fitting('body',mix(cx,hx,.4),mix(cy,hy,.4));
  }
  function torsoBase(id,rig,hx,hy,cx,cy) {
    if(rig.escort)return escortTorso(hx,hy,cx,cy);
    if(rig.recruit)return extraTorso(id,rig,hx,hy,cx,cy);
    if(id==='sample')return commandUniform(hx,hy,cx,cy);
    const {shirt:p,width:w,glow:g}=rig;
    const scar=id==='scarlett7', uniform=id==='lee', zoe=id==='zoe';
    at(0,0);
    limb(hx,hy-1,cx,cy+4,7,w+2,p,false);
    at(hx,hy);
    tile(ink,0,-2,9,4);tile(p[2],0,-2,8,3);
    rect(black[0],-9,-6,18,4);
    rect(scar?gold[3]:steel[2],-8,-6,16,2);
    rect(ink,2,-6,6,4);rect(scar?gold[4]:g[3],3,-6,4,3);
    dot(white,5,-6);
    at(cx,cy);
    tile(ink,0,4,w+3,9,4);
    tile(p[1],0,4,w+2,8,3);
    poly(p[2],-w,-1,w,-2,w+2,6,4,11,-5,8);
    if(scar) {
      poly(pale[3],-8,-5,9,-3,11,6,-6,8);
      poly(pale[4],-3,-4,8,-3,10,4,3,6);
      poly(ivory[4],-8,4,10,2,9,9,6,15,-6,14);
      poly(white,-4,7,10,4,9,8,2,11);
      path(gold[2],-5,-2,4,4,10,-1);
      path(gold[3],-6,-3,4,2,9,-2);
      path(gold[4],1,0,5,3,9,0);
      rect(white,0,-3,8,2);
      at(hx,hy);
      poly(ivory[3],-8,-9,6,-9,10,3,-9,9);
      path(gold[2],-8,-5,6,-7,9,-6);
      line(gold[4],-6,-4,7,-6);
      return;
    }
    if(id==='nikolaos') {
      poly(silver[2],-8,0,10,-1,9,14,-4,14);
      poly(silver[4],-5,0,9,0,7,7,-2,6);
      span(black[0],-8,-4,9,15,2);
      span(black[1],-6,15,9,-2,1);
      poly(steel[1],-13,-10,-1,-5,3,1,-10,-1);
      line(steel[4],-13,-10,-3,-6);
      tile(steel[3],6,11,2);dot(white,6,10);
      return;
    }
    if(uniform) {
      poly(black[1],-7,-5,7,-6,10,7,5,16);
      poly(silver[4],-14,-13,-2,-5,5,14,-8,8);
      poly(silver[4],9,-6,14,-9,7,10);
      poly(steel[3],-12,-10,-6,-7,-2,1,-6,-2);
      path(white,-14,-13,-4,-8,5,14);
      for(let i=0;i<3;i++) rect(gold[3],7,5+i*4,2,2);
      return;
    }
    if(id==='jessie') {
      poly(black[0],-9,-4,8,-4,9,10,-7,11);
      path(black[3],-3,-3,-2,5,3,13);
      for(let i=0;i<3;i++)dot(steel[3],5,3+i*4);
      return;
    }
    const lapel=zoe?purple:p;
    poly(id==='river'?steel[3]:black[1],-7,-2,9,-2,8,14,-3,13);
    poly(lapel[2],-14,-10,-2,-7,4,13,-7,14);
    poly(lapel[3],-13,-10,-2,-6,2,7,-5,1);
    poly(lapel[2],9,-5,14,-9,7,16,5,15);
    path(lapel[4],-13,-9,-4,-5,4,12);
    line(lapel[4],10,-3,6,11);
    if(id==='river') {
      rect(silver[4],-3,2,2,2);rect(silver[5],8,7,2,2);
      line(black[0],2,12,4,16);
    } else if(id==='pan') {
      line(steel[5],-4,-3,3,11);
      rect(gold[3],7,6,3,2);
    } else {
      path(g[3],-13,-10,-6,-8,-1,-5,1,1);
      line(steel[4],2,8,5,15);
      for(let i=0;i<3;i++)rect(zoe?pink[4]:gold[3],6,5+i*4,2,2);
    }
  }

  function commandSleeve(sx,sy,ex,ey,x,y,far,cast) {
    at(0,0);
    const p=pearl, a=amethyst, k=far?0:1;
    limb(sx,sy,ex,ey,4,3,p,far);
    const upper=axis(sx,sy,ex,ey), reach=hypot(ex-sx,ey-sy);
    upper(p[k+3],0,-3,reach-2,-2,reach,1,4,2);
    upper(p[k+5],0,-3,reach-3,-2,reach-5,-1,3,0);
    if(!far) {
      // Tapered shoulder flap with a violet chevron and service pin.
      at(sx,sy);
      poly(p[0],-6,3,-5,-2,-2,-5,4,-4,5,1,1,5);
      poly(p[4],-5,3,-4,-2,-2,-4,3,-3,4,0,1,4);
      poly(p[6],-5,1,-4,-2,-2,-4,3,-3,3,0,-1,2);
      path(p[1],-5,1,-1,3,4,0);
      path(a[3],-4,2,-1,4,3,2);
      tile(p[1],-1,-1,2,1,1);rect(red[2],-2,-1,3,1);dot(red[4],0,-2);
    }
    at(0,0);
    limb(ex,ey,x,y,3,2,black,far);
    const cuff=axis(ex,ey,x,y),d=hypot(x-ex,y-ey);
    cuff(p[k+1],-2,-2,4,-4,d-5,-2,d-6,3,1,3);
    cuff(p[k+3],-2,-2,4,-3,d-6,-2,d-8,1,0,2);
    cuff(p[k+5],0,-2,5,-3,d-7,-1,2,0);
    cuff(a[k+2],d-7,-3,d-5,-3,d-6,3,d-8,3);
    tile(ink,x,y,3);tile(p[k],x,y,2);
    line(p[k+2],x-1,y-2,x+1,y-2);
    if(cast)for(let i=-1;i<=1;i++) {
      line(ink,x,y+i*2,x+6,y+i*4);
      line(p[3],x+1,y+i*2-1,x+5,y+i*4-1);
    }
  }

  // X's repaired arm. Both filaments leave the same shoulder socket and
  // carry pulses back from separate viewpoints on the river.
  const filament=ramp('141747 304990 6990e6 9ed8ff d8f9ff ffffff');
  function riverArm(sx,sy,ex,ey,x,y,tick,still,fallen=false) {
    const phase=still?0:tick*PI/52, g=filament;
    at(sx,sy);
    if(!fallen) for(let i=0;i<2;i++) {
      const a=phase+i*2.4, n=round(49+i*11+3*cos(a));
      const end=round(-9+i*20+3*sin(a)), pulse=(phase/(2*PI)+.43*i)%1;
      // A shallow S curve changes its bow as the two tips drift apart.
      for(let j=4;j<n;j++) {
        const p=j/n;
        const bow=sin(PI*p)*(5+2*i+3*sin(a-5*p))+3*sin(2*PI*p);
        const v=round(mix(1,end,ease(p))+bow)+1;
        const d=abs(1-p-pulse);
        dot(g[1],-j,v+1);
        dot(g[d<.09?5:i?3:4],-j,v);
        if(d<.027)dot(ice,-j,v-1);
        if(d<.011)dot(g[3],-j,v-2);
      }
      // The iris opens as a pulse leaves. Cool silver rims enclose a slit
      // of light so both eyes read against the sword and the night sky.
      const u=-n,v=end+1;
      const h=round(3.6+.8*cos(a));
      tile(ink,u,v,6,h,3);
      for(const side of [-1,1]) {
        path(g[side>0?3:5],u-7,v,u-1,v+side*h,u+1,v+side*h,u+7,v);
        dot(g[2],u+side*8,v);
      }
      tile(ghost[2],u,v,2,min(2,h-1),1);
      line(g[5],u,v+1-h,u,v+h-1);
      dot(ice,u-1,v-1);
      if(h===4) {
        dot(g[4],u,v-6);
        dot(g[3],u,v+6);
      }
    }
    // Wrap the visible half of each coil around the actual limb axes.
    // Reserving the last five pixels leaves the sword grip and pistol free.
    at(0,0);
    function coils(a,b,u,v,start,stop) {
      const length=hypot(u-a,v-b);
      if(length<=start+stop+2)return;
      const dx=(u-a)/length,dy=(v-b)/length;
      const loops=max(1,round((length-start-stop)/5));
      for(let i=0;i<loops;i++) {
        const offset=start+(length-start-stop)*(i+.5)/loops;
        const shine=cos(phase*2-offset*.33);
        const u=a+offset*dx,v=b+offset*dy;
        if(u>sx+3&&v<sy-4)continue;
        const bx=dx*2.6-dy*5,by=dy*2.6+dx*5;
        line(g[1],u-bx+dx,v-by+dy,u+bx+dx,v+by+dy);
        line(g[3],u-bx,v-by,u+bx,v+by);
        line(g[shine>.1?5:4],u-.64*bx,v-.64*by,u+.64*bx,v+.64*by);
        if(shine>.62)tile(g[5],u,v,1);
      }
    }
    coils(sx,sy,ex,ey,5,1);
    coils(ex,ey,x,y,0,5);
    at(sx,sy);
    path(g[3],-8,2,-5,-2,0,-5,5,-4);
    path(g[2],-7,3,-4,5,0,5,5,1);
    tile(g[0],-1,1,4,3,2);
    path(g[4],-6,1,-1,-2,4,1,-1,4,-6,1);
    line(g[5],-1,0,-1,2);
    dot(g[3],0,0);
  }

  // Use the same steel shaft and paired Olympic plates on falling,
  // hand-held and thrown bars. Angles are local to Lee's facing.
  function barbell(x,y,angle){
    at(0,0);
    const ux=cos(angle),uy=sin(angle);
    const axisBar=axis(x,y,x+ux,y+uy);
    const slab=(c,l,t,r,b)=>axisBar(c,l,t,r,t,r,b,l,b);
    slab(ink,-32,-3,32,3);slab(steel[3],-31,-2,31,2);
    slab(white,-31,-2,31,-1);slab(black[1],-15,1,15,2);
    for(let i=-14;i<=14;i+=4)slab(steel[1],i,-1,i+1,1);
    for(const s of [-1,1]){
      const block=(c,l,t,r,b)=>slab(c,s*l,t,s*r,b);
      block(ink,16,-11,24,11);block(ink,24,-8,29,8);
      block(steel[2],17,-10,23,10);block(blue[2],18,-9,22,9);
      block(steel[4],17,-10,23,-8);block(steel[3],25,-7,28,7);
      block(steel[5],25,-7,28,-5);block(steel[1],25,3,28,7);
      block(gold[3],18,-10,20,10);block(gold[5],18,-9,20,-4);
      block(gold[2],18,6,20,10);block(gold[4],25,-3,27,3);
      block(ink,13,-5,16,5);block(turquoise[3],14,-4,15,4);
    }
  }
  let weightLayer;
  window.drawBarbell=(ctx,x,y,angle=0)=>{
    if(!weightLayer){
      base.fill(0);barbell(0,0,0);expose(0,rigs.lee);
      weightLayer=document.createElement('canvas');
      weightLayer.width=70;weightLayer.height=26;
      weightLayer.getContext('2d').putImageData(buffer,35-X,13-Y);
    }
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.translate(round(x),round(y));ctx.rotate(angle);
    ctx.drawImage(weightLayer,-35,-13);
    ctx.restore();
  };
  // The gravity drive sits on the wrist, behind three separate knuckle
  // plates. Its vanes slide apart when the pilot opens the hand to cast.
  function gravityGlove(ex,ey,x,y,far,open,power) {
    at(x,y);
    const ux=x-ex,uy=y-ey,len=hypot(ux,uy)||1;
    const plate=axis(0,0,ux,uy),k=far?0:1;
    const back=min(14,round(len)),slide=open?2:0;
    const lit=power>.45?white:pink[4],edge=power>.8?pink[5]:purple[k+3];
    plate(ink,-back,-5,-back+3,-7,1,-7,6,-4,6,4,1,7,-back+2,6,-back,4);
    plate(steel[k],-back+1,-4,-back+4,-6,1,-6,5,-3,5,4,-back+2,5);
    plate(purple[k+1],-back+1,-4,-back+4,-6,0,-6,3,-3,-back+1,2);
    plate(edge,-back+3,-6,1,-6,3,-4,-back+5,-5);
    plate(pink[3],-back+2,2,-back+6,-2,-back+4,3,-back+1,4);
    plate(purple[k+2],-back+5,5,2,4,1,6,-back+3,6);
    // Move the finger segments in the local axes of the forearm.
    for(let i=-1;i<=1;i++){
      const b=i*3,j=b+i*slide,end=8+(open?2:0)-abs(i);
      plate(ink,2,b-2,end,j-2,end+1,j,end,j+2,2,b+2);
      plate(steel[k+1],3,b-1,end,j-1,end,j+1,3,b+1);
      plate(lit,end-2,j-1,end,j-1,end-1,j+1);
    }
    const a=round(-2*ux/len),b=round(-2*uy/len);
    tile(ink,a,b,6);tile(purple[k+2],a,b,5);tile(ink,a,b,4);
    path(lit,a-4,b,a-2,b-3,a+2,b-3,a+4,b);
    path(pink[3],a-3,b+2,a-1,b+4,a+2,b+3,a+3,b+2);
    tile(pink[3],a,b,2);tile(power>.35?white:pink[5],a,b,1);
    if(power>.25){
      const r=round(3+power*5);
      line(white,a-r,b,a+r,b);line(pink[5],a,b-r+1,a,b+r-1);
    }
  }
  function armSegment(id,rig,sx,sy,ex,ey,x,y,far,cast,glint,glove=false) {
    armSegmentBase(id,rig,sx,sy,ex,ey,x,y,far,cast&&!glove,glove?0:glint);
    if(glove)gravityGlove(ex,ey,x,y,far,cast,glint);
    if((worn||costume)&&!far)fitting('arms',sx,sy);
  }
  function armSegmentBase(id,rig,sx,sy,ex,ey,x,y,far,cast,glint) {
    if(rig.escort)return escortArm(sx,sy,ex,ey,x,y,far,cast);
    if(rig.recruit)return recruitArm(id,rig,sx,sy,ex,ey,x,y,far,cast,glint);
    if(id==='sample')return commandSleeve(sx,sy,ex,ey,x,y,far,cast);
    const mech=id==='river'&&!far, grace=id==='scarlett7';
    const p=id==='river'?(mech?silver:pale):grace?pale:rig.shirt;
    const t=id==='river'?p:rig.trim;
    const r=rig.arm, g=rig.glow;
    at(0,0);
    limb(sx,sy,ex,ey,r+1,r-1,p,far,mech||id==='nikolaos');
    if(!far) {
      at(sx,sy);
      const w=r+2;
      tile(ink,0,1,w,w-1);
      tile(p[1],0,1,w-1,w-2);
      poly(p[2],-w+1,2,-w+3,-w+5,0,-w+3,w-2,-2,w-2,2,-2,5);
      poly(p[3],-w+2,1,4-w,4-w,1,3-w,w-3,-2,-1,-2);
      path(p[4],2-w,0,4-w,4-w,1,3-w,w-3,-2);
      if(id==='pan'||id==='lee') {
        poly(id==='pan'?red[2]:gold[2],-9,-3,3,-8,5,-4,-7,1);
        for(let i=0;i<4;i++) {
          line(gold[4],-7+i*3,-4-i,-6+i*3,-i);
          if(id==='lee')rect(gold[3],-7+i*3,-i,2,4);
        }
        line(gold[5],-8,-4,3,-8);
        if(id==='pan')rect(steel[5],-4,3,4,1);
      } else if(id==='nikolaos') {
        tile(steel[1],-1,0,4,4,2);tile(silver[4],-1,0,3,3,1);
        rect(willow[2],-2,-2,2,5);rect(willow[2],-3,0,5,1);
      } else if(mech) {
        tile(silver[4],0,0,6);
        path(steel[1],-6,0,-1,-4,5,0);
        path(steel[1],-5,2,-1,-1,4,2);
        path(white,-7,-2,-5,-6,1,-7);
        tile(steel[1],-1,3,2);dot(silver[5],-1,2);
      } else if(grace) {
        tile(pale[4],0,0,5);
        line(gold[3],-4,1,4,1);
        rect(white,-5,3,10,3);
      } else if(id==='zoe'||id==='x') {
        line(id==='x'?gold[3]:pink[3],-4,0,2,-2);
        rect(g[5],-2,-2,2,1);
      }
    }
    at(0,0);
    const armored=mech||id==='zoe'||id==='nikolaos';
    limb(ex,ey,x,y,r+(armored?1:0),r-1,t,far,!grace);
    const d=hypot(x-ex,y-ey);
    const a=axis(ex,ey,x,y);
    if(mech) {
      a(ink,-2,2-r,d-2,-r+2,d-3,-r+4,3,-r+4);
      a(silver[5],2,-2,d-3,-2,d-7,2,4,3);
      a(steel[1],d-4,-r+1,d-3,-r+1,d-1,r,d-3,r);
      tile(black[0],ex,ey,4);tile(steel[3],ex,ey,3);tile(gold[4],ex,ey,1);
    }
    if(id==='zoe'||id==='x') {
      a(ink,2,1-r,d-1,2-r,d-4,0,6,0);
      a(g[3],4,2-r,d-2,3-r,d-5,-1,7,-1);
      a(g[5],5,2-r,d-3,3-r,7,3-r);
    }
    if(id==='lee'||grace) {
      a(gold[2],d-7,-r,d-4,-r,d-2,r,d-5,r);
      a(gold[5],d-6,-r,d-5,-r,d-3,r,d-4,r);
    }
    if(id==='lee'&&!far&&barAngle!=null)barbell(x,y,barAngle);
    at(x,y);
    const hand=mech?silver:id==='river'?pale:grace?ivory:id==='lee'?steel:black;
    const k=far?0:1;
    tile(ink,0,0,r);
    tile(hand[k+1],0,0,r-1);
    poly(hand[k+2],2-r,1-r,1,1-r,r-1,-1,1,0,2-r,0);
    for(let n=-1;n<=1;n++) {
      const v=n*round(r*.52);
      line(hand[k],2,v,r-1,v);dot(hand[k+3],r-2,v-1);
    }
    if(mech){
      for(let i=0;i<3;i++) {rect(steel[1],-2,-4+i*4,8,2);rect(white,-1,-5+i*4,6,1);}
      rect(gold[3],-5,-4,2,8);
    }
    if(id==='zoe'||id==='x'||id==='lee') {
      tile(ink,-1,0,r-1);tile(g[2],-1,0,r-2);
      tile(g[4],-1,0,r-3);dot(white,-1,-1);
    }
    if(cast) {
      for(let i=-1;i<=1;i++){
        line(ink,0,i*3,r+3,i*5);
        line(hand[4],1,i*3-1,r+2,i*5-1);
      }
    }
    if(glint>0) {
      const c=round(2+glint*3);
      path(g[4],-r-2,-c,1,-c-1,r+2,-2,r+2,1,r-1,c,-3,c);
      line(g[3],-r-7,1,-r-1,1);
      line(g[5],0,-c,r-1,-c+1);
      rect(white,r,0,2,1);
    }
  }
  function atom(x,y,t,power) {
    at(x,y);
    const size=8+round(power*6);
    for(let i=0;i<2;i++){
      const p=i?gold:aqua;
      for(let j=0;j<26;j++) {
        const phase=t*(i?-2.5:2.3)-j*.18;
        const u=round(size*cos(phase)),v=round((i ? .58:-.58)*u+4*sin(phase));
        if(!j) {tile(p[4],u,v,2);dot(white,u,v);}
        else if(j<16||j%2)dot(p[j<8?4:2],u,v);
      }
    }
    tile(aqua[3],0,0,4+round(power));
    tile(ice,0,0,2+round(power));
    dot(white,-1,-2);
  }
  function pulse(x,y,t,power) {
    at(x,y);
    const r=4+round(power*4);
    tile(pink[1],0,0,r);tile(pink[3],0,0,r-1);tile(pink[5],0,0,r-2);
    line(pink[3],-r-3,1,r+3,-1);
    rect(white,-1,-1,3,2);
    for(let i=0;i<4;i++) {
      const a=t*2.8+i*PI*.5;
      dot(pink[4],round(cos(a)*(r+3)),round(sin(a)*(r+3)));
    }
  }

  // A split-spine plasma greatsword. The rear grip is a separate contact
  // point, seventeen pixels behind the leading fist on the same rigid axis.
  const slab=ramp('080d20 101c34 263758 426387 7298be bcdcf7 efffff');
  const core=ramp('061952 003d9f 0065e2 008fff 00d4fc 87f9ff ffffff');
  const edgeLength=76,ruleLength=40;
  const rageSlab=ramp('130d20 39102c 621738 9a213a dc3147 ff8271 fff1a7');
  const rageCore=ramp('610524 b41330 f62629 ff4f25 ff9e3f ffd181 ffffff');
  function greatsword(x,y,angle,t,load,rage) {
    at(x,y);
    const a=axis(0,0,cos(angle),sin(angle)),m=rage?rageSlab:slab,g=rage?rageCore:core;
    // Braided black grip and an octagonal counterweight with a blue stud.
    a(ink,-29,-2,-24,-5,-18,-3,10,-3,10,3,-18,3,-24,5,-29,2);
    a(m[3],-28,-1,-24,-4,-21,-3,-20,3,-24,4,-28,2);
    a(g[2],-27,-1,-24,-3,-22,-2,-22,2,-24,3,-27,1);
    a(ice,-25,-1,-22,-1,-24,1);
    for(let i=-21;i<=2;i+=4) {
      a(m[2],i,-2,i+3,-2,i+5,2,i+2,2);
      a(m[4],i,-2,i+2,-2,i+3,0,i+2,1);
    }
    // The angled tip and deep notches distinguish the two parallel rails.
    a(ink,5,-8,13,-15,28,-15,32,-12,53,-12,56,-14,65,-14,76,-3,75,3,64,12,19,12,12,9,6,9);
    a(m[2],7,-7,14,-14,27,-14,31,-11,54,-11,57,-13,65,-13,75,-2,74,2,63,11,20,11,12,8,7,8);
    a(m[1],14,-8,28,-9,34,-6,62,-7,73,-1,61,6,25,6,19,2,16,2);
    a(m[4],13,-13,27,-14,30,-11,18,-11,14,-7,9,-7);
    a(m[5],31,-11,54,-11,51,-10,33,-10);
    a(m[3],31,-10,53,-10,49,-7,36,-7);
    a(m[4],55,-10,57,-13,65,-13,74,-3,68,-6,64,-10,60,-10,55,-7);
    a(m[6],58,-13,65,-13,70,-8,64,-11,58,-12);
    for(let i=0;i<4;i++)a(m[0],18+i*3,-10,20+i*3,-10,17+i*3,-6,15+i*3,-6);
    a(m[4],33,-5,58,-6,56,-5,36,-4);
    a(m[5],61,-9,64,-9,64,-7,61,-7);
    a(m[0],62,-9,64,-9,64,-8,62,-8);
    // A bright continuous channel is enclosed by dark steel on both sides.
    a(g[1],12,-4,62,-4,73,-1,62,3,24,3,20,1,13,1);
    a(g[3],13,-3,61,-3,71,-1,61,2,25,2,21,0,13,0);
    a(g[4],15,-2,62,-2,70,-1,61,1,28,1,23,0,15,0);
    a(g[6],18,-1,63,-1,59,0,21,0);
    const p=23+round((sin(t*3)*.5+.5)*33);
    a(g[5],p-3,-3,p,-4,p+7,-1,p,1,p-5,0);
    a(white,p-2,-2,p+3,-1,p,1);
    // Wide cutting bevel with a clipped heel and three wear facets.
    a(m[3],15,2,22,5,61,5,74,0,63,11,20,11,15,8);
    a(m[5],18,6,60,6,73,2,62,10,23,11);
    a(m[6],20,9,61,9,75,1,64,11,22,11);
    a(m[4],31,6,38,6,33,10,26,10);
    a(m[4],48,6,51,6,47,10,44,10);
    a(white,57,8,65,5,60,10,55,10);
    // Canted guard. The power cell seats between the two forks.
    a(ink,3,-12,9,-18,19,-18,12,-11,9,-7,12,4,18,12,15,16,7,12,3,4);
    a(m[3],4,-11,9,-17,16,-17,8,-9,8,3,16,12,14,14,8,11,4,3);
    a(m[5],4,-10,9,-17,15,-17,8,-13,5,-6);
    a(m[1],7,-5,12,-7,19,-5,23,-2,19,3,14,5,8,3);
    a(m[4],9,-5,15,-7,21,-4,18,-4,14,-5,10,-3);
    a(g[3],10,-1,14,-5,19,-1,15,3);
    a(white,12,-1,14,-3,17,-1,15,1);
    a(g[4],6,4,9,5,14,10,11,9);
    if(load>.3) {
      a(ice,17,-2,61,-3,69,-1,61,0,18,0);
      a(white,30,-2,60,-2,57,0,33,0);
      chargeGlint(x+59*cos(angle),y+59*sin(angle),t,g,load);
    }
  }

  // The same graduated instrument is used in hand and for falling rulers.
  function steelRuler(x,y,angle,paint=0,load=0,t=0) {
    at(x,y);
    const a=axis(0,0,cos(angle),sin(angle)),m=steel;
    a(ink,-14,-3,-13,-5,39,-5,40,-4,40,4,39,5,-13,5,-14,3);
    a(m[3],-13,-4,39,-4,39,4,-13,4);
    a(m[5],-12,-4,39,-4,39,2,-12,2);
    a(silver[4],8,-4,16,-4,10,3,2,3);
    a(white,16,-4,22,-4,15,3,11,3);
    a(silver[4],29,-4,33,-4,26,3,22,3);
    a(m[2],-13,3,39,3,39,4,-13,4);
    for(let i=-12;i<40;i+=2) {
      const h=(i-4)%10===0?1:(i-4)%4===0?-1:-2;
      a(m[0],i,-4,i+1,-4,i+1,h,i,h);
    }
    for(let i=4;i<39;i+=10) {
      a(red[2],i,-4,i+1,-4,i+1,2,i,2);
      a(m[2],i+3,0,i+5,0,i+5,2,i+3,2);
      a(white,i+4,0,i+5,0,i+5,1,i+4,1);
    }
    // Brass-lined hanging hole and two enamel inlays for stored pigments.
    a(ink,-12,-2,-9,-2,-9,2,-12,2);a(gold[4],-12,-2,-10,-2,-10,0,-12,0);
    a(lavender[1],-7,-4,4,-4,4,4,-7,4);
    for(let n=0;n<2;n++){
      const k=-7+4*n;
      a(n<paint?(n?rose[3]:aqua[3]):silver[3],k,-4,k+2,-4,k+2,4,k,4);
    }
    a(white,37,-4,39,-4,39,4,37,1);
    if(load>.25)chargeGlint(x+37*cos(angle),y+37*sin(angle),t,lavender,load);
  }
  let fallingRuler;
  window.drawSteelRuler=function(ctx,x,y,angle=PI*.5) {
    if(!fallingRuler) {
      base.fill(0);steelRuler(0,0,0);expose(0,rigs.sample);
      fallingRuler=document.createElement('canvas');
      fallingRuler.width=58;fallingRuler.height=14;
      fallingRuler.getContext('2d').putImageData(buffer,16-X,7-Y);
    }
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.translate(round(x),round(y));ctx.rotate(angle);
    ctx.drawImage(fallingRuler,-56,-7);ctx.restore();
  };

  // Hip, shoulder, leading wrist, blade angle, step and fabric drag.
  // Interpolate angles before projecting the tip, including sub-frame times
  // sampled by the effects renderer. A cut always follows a circular arc.
  const swordReady=[0,-40,3,-62,10,-45,-140,0,.13];
  const rulerReady=[0,-42,-1,-63,19,-47,-53,0,.08];
  const overhead=[-6,-35,-9,-59,8,-83,-134,-4,.58];
  const rulerOverhead=[-4,-37,-7,-59,-18,-76,-126,-3,.4];
  const blendPose=(a,b,k)=>a.map((n,i)=>mix(n,b[i],k));
  function steelFrames(keys,time) {
    let i=0;
    while(i+1<keys.length&&time>keys[i+1][0])i++;
    const [k,first]=keys[i],[end,last]=keys[i+1]||keys[i];
    if(end===k)return first.slice();
    const d=clamp((time-k)/(end-k));
    return blendPose(first,last,mix(d,ease(d),.62));
  }

  // The free jump cut follows the point of contact in the combat data. AJ → AK
  // keeps its own airborne chase keys, including when both use the heavy pose.
  const diveSpan={pan:49,leoni:28,x:edgeLength,sample:ruleLength,fei:26,yang:47,zenith:56};
  const divePose=(id,f)=>f.variant==='plunge'||(f.variant==='charge'&&f.y<303&&!f.platform&&
    id in diveSpan&&(id!=='x'||!f.gunMode)&&(id!=='sample'||f.rulerMode));
  const aboveFloor=f=>f.action?.landedAt==null;
  function plungePose(id,f,k) {
    const def=f.action?.def,hit=def?.hits?.[0],base=diveSpan[id],at=hit?.start??6;
    const reach=hit?.reach??(base+29),extend=def?.laser||id==='zenith';
    const angle=base<45&&!extend?47:base<50&&!extend?38:id==='zenith'?26:21;
    const span=extend?(reach-31)/cos(angle*PI/180):base;
    const hand=reach-span*cos(angle*PI/180);
    const endY=-max(29,span*sin(angle*PI/180)+8);
    const settle=f.action?.landedAt;
    const ready=[-1,-39,4,-60,14,-49,id==='x'?-137:-49,0,.22,base];
    const high=[-6,-41,-11,-64,-12,-75,-143,-3,.94,base];
    const held=blendPose(ready,high,.7+.3*ease((f.charge||0)*3));
    if(f.variant==='charge')return held;
    const slam=[9,-33,20,-51,hand,endY,angle,8,1.42,span];
    const follow=[11,-30,23,-46,hand,endY+3,angle,12,1.28,span];
    if(settle!=null&&k>=settle){
      const brace=[11,-23,24,-41,hand,endY+3,angle,12,.9,span];
      return steelFrames([[0,follow],[2,brace],[5,[7,-28,16,-48,20,-32,13,10,.6,base]],[10,ready]],k-settle);
    }
    return steelFrames([[0,held],[at*.37,high],[at-2,[0,-41,3,-63,11,-78,-87,0,1.1,base]],
      [at-1,[6,-36,16,-56,30,-63,-28,5,1.4,mix(base,span,.48)]],
      [at,slam],[at+3,follow]],k);
  }
  window.plungeTip=(f,k)=>{
    const [,,,,gripX,gripY,degrees,,,length]=plungePose(f.id,f,k);
    const angle=degrees*PI/180;
    return {x:gripX+length*cos(angle),y:gripY+length*sin(angle),angle,gripX,gripY};
  };
  function bladeStrike(sword,f,k,stage) {
    const id=sword?'x':'sample';
    if(divePose(id,f))return plungePose(id,f,k);
    const def=f.action?.def,route=f.route,variant=f.variant||def?.variant;
    if(sword&&variant==='redRush'){
      // Keep each blade sweep in the same timeline as its sampled FX tip.
      // Lift the last swing high enough to clear the helm on the downswing.
      const lead=i=>min(35,max(10,(def?.hits?.[i]?.reach??102)-edgeLength));
      return steelFrames([
        [0,swordReady],[4,[-5,-28,-7,-49,-11,-37,-163,-3,.65]],
        [9,[5,-25,19,-42,-3,-28,-182,7,1.8]],
        [16,[7,-25,21,-41,0,-32,-177,8,2]],
        [20,[4,-28,12,-48,11,-52,-115,10,1.8]],
        [22,[8,-31,16,-52,23,-55,-40,15,1.5]],
        [23,[10,-30,20,-49,lead(0),-49,0,17,1.7]],
        [26,[10,-24,18,-42,23,-30,15,15,1.1]],
        [29,[2,-28,-2,-48,9,-32,19,7,.54]],
        [31,[8,-34,14,-54,lead(1),-42,-2,12,1.37]],
        [33,[6,-36,11,-58,16,-62,-53,8,1.6]],
        [36,[-6,-26,-8,-47,1,-33,7,0,.4]],
        [38,[2,-21,6,-42,12,-24,13,7,1.1]],
        [40,[9,-31,16,-52,lead(2),-39,-5,13,1.7]],
        [42,[7,-42,11,-63,21,-73,-74,8,1.7]],
        [45,[-2,-42,-6,-66,7,-84,-130,4,1.2]],
        [47,[-6,-37,-11,-61,-4,-82,-151,0,1]],
        [49,[0,-43,1,-68,12,-86,-100,7,1.5]],
        [50,[8,-36,15,-59,25,-73,-47,14,1.7]],
        [51,[11,-27,23,-48,lead(3),-46,0,19,2]],
        [54,[14,-19,26,-38,33,-29,13,21,2]],
        [57,[7,-27,12,-48,24,-38,-8,13,.9]],
        [61,swordReady]
      ],k);
    }
    const ready=sword?swordReady:rulerReady;
    const poke=sword?(variant==='thrust'||!variant&&stage===0):variant==='jab';
    const chop=sword&&(variant==='cleave'||!variant&&stage===1);
    const hold=blendPose(ready,sword?overhead:rulerOverhead,ease((f.charge||0)*1.32));
    if(variant==='charge')return hold;
    const hits=def?.hits||[];
    const at=hits[0]?.start??(poke?10:chop?18:stage===0?5:10);
    const end=(def?.length??(poke?27:chop?40:31))-1;
    if(sword&&poke) {
      const reach=(hits[0]?.reach||91)-edgeLength;
      const level=route==='JJ'?-39:route==='JJJ'?-53:-47;
      return steelFrames([
        [0,ready],[at*.32,[-4,-36,-3,-60,12,-51,-109,-1,.46]],
        [at*.58,[-7,-31,-9,-52,-7,level-6,-27,-4,.6]],
        [at*.77,[-12,-29,-11,-49,-18,level,0,-3,.7]],
        [at,[4,-31,6,-51,reach,level,0,14,1.7]],
        [at+4,[7,-30,9,-50,reach+2,level+1,0,15,1.4]],
        [at+7,[2,-28,7,-47,13,-36,11,9,.86]],
        [end-4,[-2,-34,-3,-55,18,-46,-85,3,.57]],[end,ready]
      ],k);
    }
    if(chop) {
      const reach=(hits[0]?.reach||107)-edgeLength;
      return steelFrames([
        [0,hold],[at*.43,overhead],
        [at-5,[-9,-39,-15,-66,-6,-84,-157,-5,.75]],
        [at-3,[-3,-44,-9,-69,1,-87,-122,0,.97]],
        [at-2,[1,-42,2,-67,16,-82,-76,5,1.2]],
        [at-1,[7,-35,13,-59,26,-68,-34,12,1.56]],
        [at,[12,-29,20,-49,reach,-46,-2,17,1.95]],
        [at+3,[15,-24,26,-41,reach-1,-32,16,20,2]],
        [at+6,[13,-23,25,-40,reach-4,-29,15,19,1.7]],
        [end-6,[0,-34,5,-57,22,-43,-41,6,.7]],[end,ready]
      ],k);
    }
    const rise=variant==='rising'||route==='M',air=route==='AK'||route==='AJ'||variant==='air';
    const strikes=hits.length?hits:def?.shots?.length?def.shots:[{start:at}];
    let i=0;
    while(i+1<strikes.length&&k>=strikes[i+1].start)i++;
    const cue=strikes[i].start,last=i===strikes.length-1;
    // Air pursuit extends the point to 120px. A short contact instead
    // lands on the flat of the blade, with the grip still in front.
    const contact=beat=>sword?max(10,(beat.reach??86)-edgeLength):(beat.reach??76)-ruleLength;
    const reach=contact(strikes[i]);
    const up=rise||i%2===1&&route!=='U';
    const top=sword?[1,-37,2,-61,12,-74,-99,3,1]:[-3,-39,-7,-60,-18,-74,-122,0,.8];
    const low=[-2,-28,4,-48,10,-29,sword?12:34,0,.7];
    const prep=up?low:poke?[-6,-37,-9,-57,3,-49,-5,-4,.4]:top;
    const strike=poke?[6,-38,9,-59,reach,-50,0,9,.78]:
      [10,-31,18,-51,reach,air?-31:-46,up?-13:0,14,1.52];
    if(k<cue) {
      const start=route==='K'?hold:ready;
      return steelFrames([[0,start],[cue*.48,prep],[cue,strike]],k);
    }
    if(!last) {
      const next=strikes[i+1],distance=contact(next);
      return steelFrames([[cue,strike],[(cue+next.start)*.5,up?top:low],
        [next.start,[10,-31,18,-51,distance,air?-31:-46,up||route==='U'?0:-13,14,1.52]]],k);
    }
    const finish=up?[5,-43,8,-67,20,-77,-83,10,1.5]:poke?[7,-37,11,-58,reach+1,-48,4,9,.7]:
      [14,-23,23,-42,26,-31,sword?15:32,16,1.6];
    if(route==='U')return steelFrames([[cue,strike],[31,finish],[38,overhead],
      [42,[0,-42,3,-65,18,-82,-80,2,1.4]],[44,[13,-25,25,-44,28,-42,10,14,2]],
      [51,[14,-23,23,-39,25,-33,16,15,1.4]],[end,ready]],k);
    return steelFrames([[cue,strike],[cue+3,finish],[end,ready]],k);
  }
  function projectBlade(sword,pose) {
    const [,,,,gripX,gripY,degrees]=pose;
    const length=sword?edgeLength:ruleLength,angle=degrees*PI/180;
    return {x:gripX+length*cos(angle),y:gripY+length*sin(angle),angle,gripX,gripY};
  }
  window.greatswordTip=(f,time)=>projectBlade(true,bladeStrike(true,f,time,strikes.indexOf(f.pose)));
  window.rulerTip=(f,time)=>projectBlade(false,bladeStrike(false,f,time,strikes.indexOf(f.pose)));

  // The same wrist keys place the die and vial. Release on 5 and 20.
  window.xDieHand=(k,vial)=>steelFrames([
    [0,[20,-43]],[3,[24,-34]],[5,[32,-64]],[8,[25,-78]],[12,[31,-60]],
    [15,[34,-54]],[17,[24,-47]],...(vial?[
      [18,[14,-66]],[20,[41,-58]],[23,[36,-49]],[30,[24,-43]],[41,[19,-45]]
    ]:[[22,[27,-38]],[26,[19,-44]]])
  ],k);

  // The free knee folds against the floor while the planted hand absorbs
  // the impact. Leave the tip buried and let the shoulders keep breathing.
  function apparitionPose(k){
    const breath=sin((k-20)*.15);
    return steelFrames([
      [0,[-4,-39,-8,-62,-10,-74,-135,0,.9]],
      [8,[-4,-40,-7,-63,-7,-78,-123,0,1.1]],
      [11,[1,-39,6,-60,18,-81,-73,6,1.3]],
      [13,[5,-36,11,-55,32,-61,-16,9,1.6]],
      [15,[3,-29,10,-49,35,-53,47,11,1.9]],
      [16,[1,-22,8,-44,32,-51,78,10,1.9]],
      [19,[-1,-19,10,-38,30,-46,88,8,1.4]],
      [26,[-2,-23,5,-44+breath,29,-52,88,7,.24]],
      [76,[-2,-23,5,-44+breath,29,-52,88,7,.24]]
    ],k);
  }

  // One half turn every eight ticks. The blade crosses the horizontal
  // diameter exactly on the five damaging beats of the event horizon.
  window.xStormAngle=k=>(k-36)*PI/8;
  function stormPose(k){
    const a=window.xStormAngle(k),x=abs(cos(a)),y=sin(a);
    const swing=[-4+7*x,-34+3*y,7*x,-55+4*y,round(15*x),-55+16*y,
      Math.atan2(y,x)*180/PI,9*x,1.7];
    if(k<32)return steelFrames([
      [23,[1,-40,3,-62,-13,-48,-103,0,.3]],
      [27,[-7,-28,-3,-48,-14,-49,-143,2,1.3]],
      [32,[0,-36,1,-57,0,-71,-90,0,1.7]]
    ],k);
    if(k<69)return swing;
    return steelFrames([[68,[3,-34,7,-55,15,-55,0,9,1.7]],
      [72,[6,-30,8,-50,24,-41,20,12,1.2]],[82,swordReady]],k);
  }

  function steelFighter(id,pose,tick,p,f,rig) {
    const sword=id==='x',stage=strikes.indexOf(pose);
    const t=tick*PI*2/rig.breath,step=tick*PI*2/rig.pace;
    const gait=sin(step),bob=round(sin(t)*1.5),walk=pose==='walk';
    const d=pose==='daze'&&dazeMotion(p),hit=pose==='hurt',guard=pose==='guard';
    const parry=guard&&f.variant==='parry',victory=pose==='win';
    const active=stage>=0||pose==='ultimate',charge=f.variant==='charge';
    const jump=divePose(id,f)?aboveFloor(f):pose==='jump'||f.variant==='air'||f.route==='AJ'||f.route==='AK'||
      active&&f.action?.def?.hits?.[0]?.start===14&&f.variant==='cleave';
    const start=sword?swordReady:rulerReady;
    const rush=sword&&(f.variant||f.action?.def?.variant)==='redRush';
    const preview=pose==='ultimate'&&!rush&&!f.action?.def;
    const motion=preview?{route:'U',action:{def:{length:70,hits:[11,19,27].map(start=>({start,reach:64}))}}}:f;
    const k=f.action?.time??p*((motion.action?.def?.length??(rush?62:stage===0?27:stage===1?40:31))-1);
    let [hx,hy,cx,cy,x,y,degrees,shift,wind]=active?bladeStrike(sword,motion,k,stage):start;
    if(walk||pose==='idle') {
      const rise=walk?round(abs(gait)*3):bob;
      hx+=round(walk?2*cos(step):cos(t));hy+=rise;cx+=walk?6:hx;cy+=rise;
      x+=round(walk?5-4*gait:cos(t));y+=rise;
      degrees+=round(walk?gait*8:sin(t)*2);
      if(walk)wind=.75;
    } else if(guard) {
      const lock=parry?sin((f.parry||4)*PI/10):0;
      hx=-3;hy=-32;cx=1;cy=-53;
      x=round(23+9*lock);y=-46;degrees=sword?-86:-79+round(lock*26);
      wind=lock*.9+.15;
    } else if(pose==='jump') {
      hx=-3;hy=-37;cx=4;cy=-60;x=15;y=-55;degrees=sword?-149:-26;wind=.95;
    } else if(hit||d) {
      const recoil=hit?1-ease(p):0;
      hx=round(d?5*d.sway:-8*recoil);hy+=round(d?d.drop*9:0);
      cx=hx+round(d?7*d.sway:-10*recoil);cy=hy-20+round(d?5*d.drop:2);
      x=cx+12;y=cy+20;degrees=sword?9:25;wind=.4+recoil;
    } else if(victory) {
      const win=ease(p/.55);
      [hx,hy,cx,cy,x,y,degrees,shift,wind]=blendPose(start,
        sword?[1,-41,0,-64,22,-66,-62,3,.36]:[2,-43,-1,-65,18,-78,-53,0,.28],win);
    }
    const tossing=sword&&(f.variant==='xDie'||f.variant==='xVial');
    const vial=f.variant==='xVial',kneel=f.variant==='xKneel',storm=f.variant==='xStorm';
    if(kneel||storm){
      [hx,hy,cx,cy,x,y,degrees,shift,wind]=kneel?apparitionPose(k):stormPose(k);
    }else if(tossing){
      [hx,hy,cx,cy,x,y,degrees,shift,wind]=steelFrames([
        [0,[-7,-37,-7,-58,-19,-44,-112,1,.9]],[3,[3,-32,4,-52,-17,-39,-122,2,.8]],
        [6,[1,-43,1,-65,-15,-52,-106,0,.6]],[15,[1,-40,3,-62,-13,-48,-103,0,.3]],
        ...(vial?[[18,[-4,-36,-5,-60,-18,-50,-120,1,.5]],
          [20,[6,-35,13,-54,-7,-43,-128,9,1.1]],[24,[5,-34,11,-54,-9,-42,-120,8,.9]]]:[]),
        [31,[1,-40,3,-62,-13,-48,-103,0,.3]]
      ],k);
    }
    // On weapon change the pommel clears the holster first.
    const swap=!active&&!guard&&!hit&&!d&&!victory?ease(((f.switchCD||0)-10)/10):0;
    if(swap) {
      x=mix(x,-6,swap);y=mix(y,-34,swap);
      degrees=mix(degrees,sword?-102:-124,swap);
    }
    hx=round(hx);hy=round(hy);cx=round(cx);cy=round(cy);
    x=round(x);y=round(y);
    const angle=degrees*PI/180;
    let by=jump?-17:walk?-5-round(10*max(0,-cos(step))):-5;
    let fy=jump?-23:walk?-5-round(10*max(0,cos(step))):-5;
    let bx=walk?-round(rig.stride*gait):jump?-24:-rig.stride;
    let fx=walk?round(rig.stride*gait):jump?10:rig.stride-2+round(shift);
    if(rush&&k<23){
      const speed=ease(k/4)*(1-ease((k-18)/5)),step=k*PI/5;
      bx=round(mix(bx,hx-27*cos(step),speed));fx=round(mix(fx,hx+27*cos(step),speed));
      by-=round(speed*max(0,-17*sin(step)));fy-=round(speed*max(0,17*sin(step)));
    }
    equipment(id,rig,cx,cy,hx,hy,t,wind,true);
    tails(id,rig,hx,hy,cx,cy,t,wind,false);
    if(kneel){
      const [backX,backY,frontX,frontY,kneeX,kneeY,toeX,toeY]=steelFrames([
        [0,[-13,-28,-25,-15,16,-39,11,-18]],[12,[-15,-23,-32,-14,19,-37,18,-19]],
        [16,[-8,-7,-28,-5,21,-25,19,-5]],[19,[-9,-6,-30,-5,20,-22,20,-5]],
        [26,[-8,-6,-29,-5,19,-26,20,-5]]
      ],k).map(round);
      leg(id,rig,true,hx,hy,backX,backY,frontX,frontY);
      leg(id,rig,false,hx,hy,kneeX,kneeY,toeX,toeY);
    }else{
      if(storm&&k>26){
        const u=clamp((k-26)/6),twist=cos(window.xStormAngle(k));
        bx=round(-16-u*9*twist);by=round(-5-u*(15-6*twist));
        fx=round(16+u*7*twist);fy=round(-5-u*(17+8*twist));
      }
      leg(id,rig,true,hx,hy,round((hx+bx)/2+4),round((hy+by)/2),bx,by);
      leg(id,rig,false,hx,hy,round((hx+fx)/2+11),round((hy+fy)/2-4),fx,fy);
    }
    tails(id,rig,hx,hy,cx,cy,t,wind,true);
    function hand(far,u,v,open=false) {
      const sx=cx+(far?rig.width:-rig.width),sy=cy+2;
      const dx=u-sx,dy=v-sy,n=hypot(dx,dy)||1;
      const arc=Math.sqrt(max(0,17*17-n*n*.25))*(dx<0?-1:1);
      const ex=round((sx+u)*.5-arc*dy/n),ey=round((sy+v)*.5+arc*dx/n);
      armSegment(id,rig,sx,sy,ex,ey,u,v,far,open,0);
      if(!far&&id==='x'&&f.riverbound===true&&!f.escort)
        riverArm(sx,sy,ex,ey,u,v,tick,f.stillThreads,pose==='ko');
    }
    if(!sword) {
      const extend=active&&!charge?clamp((x-cx-10)/14):0;
      hand(true,round(cx+(guard?16:hit||d?9:12-36*extend)),round(cy+(guard?12:hit||d?29:8+15*extend)),!guard);
    }
    torso(id,rig,hx,hy,cx,cy);
    const headX=cx+(sword?4:2),headY=cy-1;
    const rearX=round(x-17*cos(angle)),rearY=round(y-17*sin(angle));
    const load=f.route==='K'?heavyCoil(f):0;
    if(sword) {
      if(!tossing)hand(true,x,y);
      greatsword(x,y,angle,t,load,f.redRush||rush);
    }
    const overheadGrip=sword&&y<headY-9;
    if(kneel&&k>=16)tiltedHead(id,rig,headX,headY+4,t,wind,.41+.13*clamp((k-16)/8),false);
    else if(d)tiltedHead(id,rig,headX,headY+round(d.drop*3),t,wind,d.tilt);
    else if(!overheadGrip){at(headX,headY);face(id,rig,t,wind,hit);}
    if(sword) {
      // Curl both hands around the same hilt. The sliver of exposed grip
      // between them stays visible as the rear elbow changes sides.
      if(tossing){
        hand(false,x,y);
        const [u,v]=window.xDieHand(k,vial);
        hand(true,round(u),round(v),true);
      }else hand(false,rearX,rearY);
      at(x,y);tile(ink,0,0,5);tile(steel[2],0,0,4);tile(steel[3],1,-1,3);
      for(let j=-1;j<=1;j++)line(steel[1],-2,j*2,4,j*2);
      rect(aqua[3],-3,-3,2,5);dot(white,-3,-3);
      if(overheadGrip&&!(kneel&&k>=16)){at(headX,headY);face(id,rig,t,wind,false);}
    } else {
      steelRuler(x,y,angle,f.paint,load,t);
      hand(false,x,y);
    }
  }

  function saber(id,x,y,angle,charge,t,extension) {
    if(id==='leoni')return stealthKnife(x,y,angle,charge,t,extension);
    at(x,y);
    const length=49;
    const a=axis(0,0,cos(angle),sin(angle));
    const g=aqua;
    a(ink,-9,-2,9,-2,9,2,-9,2);
    a(steel[2],-8,-1,8,-1,8,1,-8,1);
    a(ink,2,-7,6,-6,8,-3,8,4,3,7,1,6);
    a(steel[3],3,-6,6,-5,6,4,2,6);
    a(g[4],3,-5,4,-3,4,4,3,5);
    const d=extension??length+round(charge*2),end=0;
    a(g[1],4,-4,d-8,-4,d,end-3,d,end+3,4,4);
    a(g[3],5,-3,d-9,-3,d,end-3,d,end+2,5,3);
    a(g[5],6,-2,d-7,-2,d-1,end-2,d-1,end+1,6,1);
    a(g[3],6,-2,12,0,6,0);
    a(white,8,-1,d-4,end-1,8,0);
    const shine=round(8+(d-12)*(.5+.5*sin(t*3)));
    a(ice,shine,-5,shine+1,0,shine,5,shine-1,0);
  }

  // Single service pistol. The slide opens independently of the grip and
  // short magazine. The same model is used in the air and during the super.
  function sidearm(x,y,angle,t,fire,ammo,capacity,reload,rift=false,scatter=false) {
    at(x,y);
    const a=axis(0,0,cos(angle),sin(angle)),g=rift?ghost:lavender;
    const slide=fire?-3:0;
    const mag=reload?round(10*abs(sin(reload*.09))):0;
    // Rear grip, separate trigger guard, magazine plate.
    a(ink,-4,-3,5,-3,3,1,1,8,-6,8,-4,2);
    a(steel[1],-3,-2,2,-2,0,7,-5,7);
    a(steel[3],-3,1,1,1,-1,6,-4,6);
    a(ink,-3,2,0,2,-1,5,-3,5);
    a(g[4],-4,1,-3,1,-4,5,-5,5);
    if(mag>0) {
      a(black[1],-5,7,0,7,0,8+mag,-5,8+mag);
      a(g[3],-4,7,-3,7,-3,7+mag,-4,7+mag);
    }
    a(ink,-6,7+mag,1,7+mag,1,9+mag,-6,9+mag);
    a(steel[3],-5,7+mag,0,7+mag,-1,8+mag,-5,8+mag);
    a(ink,2,2,6,2,7,-2,9,-2,8,3,2,4);
    a(steel[3],4,-1,5,-1,4,2);
    a(ink,-5,-7,16,-7,16,-3,12,-2,10,0,-4,0);
    a(steel[2],-3,-6,15,-6,15,-4,9,-3,8,-1,-2,-2);
    a(g[3],10,-2,15,-3,13,-2,9,-1);
    if(!rift) {
      // Recessed charge strip and ported muzzle on Samplè's pistol.
      const s=slide;
      a(ink,s-5,-8,s+13,-8,s+16,-6,s+16,-3,s-4,-2);
      a(pearl[2],s-4,-7,s+13,-7,s+15,-6,s+15,-4,s-4,-3);
      a(pearl[4],s-4,-7,s+13,-7,s+14,-6,s+11,-5,s-4,-5);
      a(white,s-4,-7,s+12,-7,s+10,-6,s-4,-6);
      a(ink,s+11,-7,s+13,-7,s+12,-3,s+10,-3);
      a(ink,s-3,-6,s+9,-6,s+8,-3,s-4,-3);
      a(capacity&&ammo<=1?red[3]:amethyst[3],s+1,-5,s+8,-5,s+7,-4,s,-4);
      a(amethyst[4],s+12,-9,s+14,-9,s+14,-7,s+12,-7);
      // Gloved fingers curled over the grip.
      a(ink,-5,-2,1,-2,5,-1,4,1,1,1,0,5,-5,4);
      a(pearl[1],-4,-1,0,-1,0,3,-4,3);
      a(pearl[3],-3,-2,4,-2,4,-1,-3,-1);
      for(let j=0;j<=2;j+=2)a(pearl[2],-3,j,0,j,0,j+1,-3,j+1);
    } else {
      a(ink,slide-5,-8,slide+15,-8,slide+15,-3,slide-5,-3);
      a(silver[3],slide-4,-7,slide+14,-7,slide+14,-4,slide-4,-4);
      a(white,slide-4,-7,slide+14,-7,slide+13,-6,slide-4,-6);
      a(black[1],slide+10,-8,slide+12,-8,slide+12,-4,slide+10,-4);
      a(g[3],slide+12,-8,slide+14,-9,slide+14,-7,slide+12,-7);
      for(let j=0;j<3;j++) {
        const z=slide-3+2*j;
        a(steel[2],z,-7,z+1,-7,z,-4,z-1,-4);
      }
      a(capacity&&ammo<=1?red[3]:purple[3],slide+3,-6,slide+9,-6,slide+9,-5,slide+3,-5);
      a(black[2],-4,-7,10,-7,10,-3,-4,-3);
      a(ghost[3],-2,-6,10,-6,10,-5,-2,-5);
      a(ghost[4],10,-8,15,-8,15,-5,10,-5);
      if(scatter) {
        a(steel[2],6,-3,18,-3,18,2,8,2);
        a(ghost[4],12,-3,17,-3,17,0,12,0);
        if(fire) {
          a(ghost[3],16,-6,35,-19,22,-6,36,8);
          a(white,17,-5,29,-13,19,-4,30,5);
        }
      }
    }
    if(fire) {
      const l=round(11+cos(t*3)*4);
      a(g[3],16,-7,20,-12,21,-8,16+l,-5,21,-3,23,1,16,-3);
      a(white,16,-6,24,-5,16,-4);
      a(gold[4],-2,-13,1,-14,2,-12,-1,-11);
    }
  }
  function firearm(id,x,y,angle,t,fire,ammo,capacity,reload) {
    if(id==='leo')return regentRifle(x,y,angle,t,fire,ammo,capacity,reload);
    at(x,y);
    if(id==='sample') return sidearm(x,y,angle,t,fire,ammo,capacity,reload);
    const pan=id==='pan', tb=id==='nikolaos';
    const p=tb?steel:blue,g=rigs[id].glow;
    const a=axis(0,0,cos(angle),sin(angle));
    const l=tb?23:29, back=pan?-14:-6;
    // Barrel, slide, stock, front grip, illuminated remaining-round marks.
    a(ink,back,-7,l-6,-7,l-6,-4,l,-4,l,4,l-6,4,l-6,6,6,6,3,10,-3,10,-3,4,back,4);
    a(steel[2],l-9,-3,l-1,-3,l-1,3,l-9,3);
    a(steel[4],l-8,-3,l-2,-3,l-2,-1,l-8,-1);
    a(black[0],l-4,-4,l-2,-4,l-2,4,l-4,4);
    a(g[3],l-3,-3,l-1,-3,l-1,2,l-3,2);
    a(p[1],back+1,-6,l-7,-6,l-7,5,2,5,back+1,3);
    a(p[3],back+1,-6,l-7,-6,l-7,-2,0,0,back+1,-1);
    a(p[5],back+1,-6,l-7,-6,l-8,-5,back+1,-5);
    a(black[1],-3,-3,l-8,-3,l-8,1,-3,1);
    const lights=capacity?Math.ceil(ammo*5/capacity):5;
    for(let j=0;j<5;j++) {
      const i=j*3;
      a(j<lights?g[4]:steel[2],i,-2,i+1,-2,i+1,0,i,0);
    }
    if(tb) {
      a(silver[3],-3,-9,8,-9,11,-6,0,-6);
      a(willow[3],2,-8,6,-8,6,-7,2,-7);
      a(willow[4],3,-10,5,-10,5,-6,3,-6);
    } else {
      a(ink,-2,-10,10,-10,10,-6,-2,-6);
      a(steel[2],-1,-9,9,-9,9,-7,-1,-7);
      a(g[4],6,-9,9,-9,9,-7,6,-7);
      a(g[3],12,2,l-7,2,l-7,3,12,3);
    }
    const shift=reload?round(8*abs(sin(reload*.09))):0;
    a(ink,5,4+shift,11,4+shift,14,12+shift,7,12+shift);
    a(steel[2],6,4+shift,10,4+shift,13,11+shift,8,11+shift);
    a(g[3],9,6+shift,10,6+shift,11,10+shift,10,10+shift);
    if(fire) {
      const n=round(9+4*cos(t*3));
      a(g[3],l,-3,l+6,-n,l+6,-4,l+n+11,0,l+5,4,l+9,n,l,3);
      a(white,l,-2,l+12,0,l,2);
      a(lemon,0,-14,4,-15,5,-13,2,-12);
    }
  }
  // Coordinates are fighter-local. The combat ray pivots 42 px above
  // the feet, so the same rotation works on either side of the arena.
  function aimPoint(x,y,rad) {
    return [x*cos(rad)-(y+42)*sin(rad),-42+x*sin(rad)+(y+42)*cos(rad)];
  }
  function energyBow(x,y,angle,t,pull,released,reef=false) {
    const light=reef?willow:ghost;
    at(x,y);
    const a=axis(0,0,cos(angle),sin(angle));
    const back=round(6+21*pull);
    for(const f of [-1,1]) {
      a(ink,-8,f*27,-6,f*16,3,f*8,3,0,9,0,9,f*12);
      a(steel[2],-8,f*26,-4,f*16,4,f*8,4,0,8,0,8,f*12);
      a(light[3],-8,f*26,-3,f*15,8,f*6,8,f*13,1,f*18);
      a(light[5],-7,f*25,7,f*10,7,f*13);
      a(light[3],-8,f*27,-back-1,0,-back,0);
      line(pull>.45?ice:light[3],-8*cos(angle)-f*26*sin(angle),-8*sin(angle)+f*26*cos(angle),-back*cos(angle),-back*sin(angle));
      a(light[1],3,f*11,12,f*18,6,f*17);
      a(light[4],4,f*13,10,f*17,6,f*16);
      const d=round(13+sin(t*3+f)*2);
      a(light[4],-5,f*26,-4,f*28,-7,f*28);
      if(reef) {
        // Red coral branches on each limb of the tidal bow.
        a(coral[1],2,f*11,4,f*17,-9,f*26,-11,f*24,-4,f*17);
        a(coral[3],5,f*8,5,f*17,-6,f*23,-3,f*17);
        a(coral[4],1,f*15,6,f*20,10,f*20,7,f*22,2,f*20);
        a(coral[3],4,f*13,12,f*16,14,f*12,14,f*19,4,f*16);
        a(lemon,7,f*14,11,f*16,8,f*16);
      }
      if(pull>.3)a(ice,-back+1,f,1,f*d*.15,1,f);
    }
    if(!released) {
      a(ice,-back,-1,17,-1,17,0,-back,0);
      a(light[3],10,-4,21,0,10,4,13,0);
      a(white,13,-2,20,0,13,1);
      for(const f of [-1,1])a(light[3],-back,f*4,5-back,f,1-back,0);
    } else {
      a(light[4],-1,-20,2,-15,5,-1,0,18,-1,19,1,0);
    }
    tile(light[3],4*cos(angle),4*sin(angle),4);
    tile(white,5*cos(angle),5*sin(angle),2);
  }


  // Independent key poses at combat's 60 Hz. Each row is:
  // frame, pelvis x/y, collar x/y, lead wrist x/y, off wrist x/y,
  // weapon degrees, forward step and fabric lift.
  const finales={
    leo:[70,[
      [6,-4,-31,-8,-53,6,-39,18,-51,-31,-2,.5],
      [11,6,-31,12,-52,14,-42,32,-39,0,8,.8],
      [22,3,-28,9,-49,13,-42,31,-39,0,9,1],
      [36,2,-33,6,-54,14,-42,32,-39,0,10,1.4],
      [41,-6,-32,-12,-53,-2,-46,13,-53,-29,1,.9],
      [46,3,-32,10,-54,12,-42,30,-39,0,7,.8],
      [48,11,-27,21,-48,20,-42,38,-39,0,14,2],
      [50,-5,-29,-12,-50,-2,-44,11,-59,-41,9,1.8],
      [57,-4,-33,-8,-55,10,-55,15,-71,-62,5,1.2],
      [63,-1,-36,-1,-57,14,-49,30,-51,-12,1,.6]
    ]],
    sodaBurst:[90,[
      [4,-4,-35,-7,-56,-21,-42,6,-38,0,-2,.5],
      [9,-8,-26,-12,-48,-12,-28,5,-21,0,-4,.7],
      [13,-2,-29,-5,-51,-4,-35,13,-31,0,5,1.1],
      [17,3,-36,3,-57,1,-51,19,-41,0,9,1.35],
      [18,3,-35,2,-57,2,-51,20,-41,0,10,1.4],
      [21,-4,-29,-6,-50,2,-51,20,-41,0,12,1.9],
      [27,0,-32,-2,-54,2,-51,20,-41,0,12,1.6],
      [50,2,-35,2,-57,2,-51,20,-41,0,14,1.4],
      [63,-2,-31,-5,-53,2,-51,20,-41,0,15,1.8],
      [66,1,-32,0,-54,2,-51,20,-41,0,16,1.7],
      [69,5,-29,13,-48,12,-37,30,-27,0,15,1.4],
      [74,7,-16,20,-33,18,-15,36,-7,0,14,1.2],
      [78,6,-21,12,-40,16,-24,33,-16,0,13,.9],
      [83,1,-34,1,-54,-7,-34,23,-47,0,6,.5]
    ]],
    tony:[70,[
      [4,-2,-35,-4,-56,-16,-33,22,-38,0,0,.4],
      [8,-5,-39,-9,-59,3,-52,-1,-54,0,0,1],
      [12,5,-34,11,-54,31,-41,13,-39,0,7,1],
      [16,0,-32,-4,-52,5,-30,20,-50,0,5,.6],
      [18,4,-36,9,-56,8,-41,36,-51,0,7,1],
      [22,-4,-37,-8,-58,-15,-42,15,-36,0,1,.6],
      [24,7,-32,15,-53,36,-37,16,-47,0,8,1.3],
      [28,-1,-36,-5,-56,4,-36,17,-40,0,6,.7],
      [30,5,-34,10,-55,6,-32,34,-39,0,6,1.5],
      [35,-5,-34,-9,-55,-15,-77,12,-72,0,5,.9],
      [41,-7,-36,-13,-58,-20,-48,5,-54,0,0,1.7],
      [44,12,-26,26,-45,42,-39,43,-49,0,17,2],
      [49,8,-27,21,-45,35,-38,41,-46,0,16,1.6],
      [58,0,-32,4,-52,12,-28,24,-41,0,4,.8]
    ]],
    seer:[70,[
      [6,-2,-37,-7,-58,-16,-52,8,-57,0,-4,.6],
      [12,-6,-32,-14,-52,-24,-38,11,-52,0,0,1],
      [14,6,-32,16,-52,37,-39,35,-51,0,9,1.3],
      [20,2,-41,5,-63,21,-75,29,-66,0,6,1.1],
      [27,-5,-44,-10,-66,-26,-88,14,-82,0,3,1.6],
      [34,-3,-42,-6,-64,-12,-95,9,-90,0,2,1.9],
      [38,6,-33,16,-53,38,-46,28,-64,0,8,1.7],
      [43,9,-25,24,-43,42,-19,33,-25,0,15,2],
      [51,5,-26,17,-45,32,-17,29,-29,0,12,1.4],
      [61,0,-37,-3,-58,-8,-34,26,-46,0,4,.7]
    ]],
    mindLift:[70,[
      [6,-2,-37,-7,-58,-16,-52,8,-57,0,-4,.6],
      [12,-6,-32,-14,-52,-24,-38,11,-52,0,0,1],
      [14,6,-32,16,-52,37,-39,35,-51,0,9,1.3],
      [19,5,-35,12,-56,36,-50,37,-63,0,7,1.1],
      [26,1,-39,2,-61,19,-74,35,-70,0,6,1.4],
      [34,-5,-43,-8,-65,-14,-95,18,-86,0,4,1.8],
      [39,-5,-43,-8,-65,-18,-93,21,-84,0,4,1.6],
      [42,-4,-45,-9,-66,-21,-96,13,-94,0,4,1.9],
      [47,3,-37,8,-57,23,-75,38,-64,0,9,1.9],
      [53,9,-28,22,-46,43,-34,37,-28,0,14,2],
      [56,10,-23,25,-41,40,-16,29,-23,0,16,2],
      [60,8,-25,19,-43,33,-17,26,-28,0,12,1.4],
      [65,1,-34,1,-55,-5,-33,25,-45,0,4,.7]
    ]],
    leoni:[140,[
      [3,-6,-25,-2,-45,-23,-34,5,-44,0,-5,.6],
      [7,5,-19,22,-36,16,-38,36,-46,0,11,1.7],
      [10,12,-27,28,-46,38,-46,46,-53,0,19,1.8],
      [13,5,-33,18,-51,36,-58,40,-56,0,11,.7],
      [18,9,-18,26,-28,34,-22,43,-28,0,14,1.4],
      [88,9,-18,26,-28,34,-22,43,-28,0,14,1.4],
      [90,4,-15,24,-25,33,-18,43,-25,0,10,1.8],
      [94,9,-33,19,-53,37,-70,46,-64,0,10,1.6],
      [97,1,-41,-3,-63,11,-89,26,-87,0,3,1.1],
      [100,-4,-33,-9,-51,-17,-32,17,-57,-190,-1,.8],
      [105,-10,-24,-24,-43,-30,-59,-20,-60,-147,-6,1.3],
      [110,-5,-34,-12,-57,-17,-82,-8,-80,-115,3,.8],
      [114,-3,-39,-4,-63,1,-87,9,-85,-90,9,.4],
      [116,4,-39,9,-61,14,-80,20,-83,-60,12,1.2],
      [119,9,-33,22,-52,25,-59,33,-64,-36,16,1.6],
      [121,12,-27,29,-43,33,-37,41,-41,-17,21,2],
      [123,13,-17,32,-27,37,-20,46,-21,0,22,2],
      [126,10,-18,30,-29,36,-24,44,-25,-4,18,1.7],
      [131,5,-27,16,-43,28,-32,35,-34,-9,11,1],
      [136,2,-33,11,-54,13,-36,30,-43,-27,4,.6]
    ]],
    lily:[70,[
      [5,-5,-33,-8,-51,-19,-29,14,-38,31,-3,.4],
      [10,-2,-39,-8,-60,3,-42,30,-42,0,5,.8],
      [12,3,-37,1,-57,18,-42,32,-42,0,7,1.2],
      [16,-2,-40,-9,-61,2,-42,29,-42,0,3,.8],
      [17,3,-38,1,-58,20,-42,31,-42,0,6,1.1],
      [21,-4,-37,-10,-58,2,-42,28,-42,0,4,.9],
      [22,3,-36,1,-57,16,-42,32,-42,0,7,1.3],
      [26,-4,-34,-10,-54,2,-42,28,-42,0,4,.9],
      [27,4,-34,2,-55,16,-42,32,-42,0,8,1.3],
      [31,-4,-32,-10,-52,2,-42,28,-42,0,4,1],
      [32,4,-32,2,-53,16,-42,32,-42,0,8,1.4],
      [38,-4,-35,-13,-56,-3,-42,22,-42,0,5,1.4],
      [47,-6,-38,-15,-58,-22,-42,27,-42,0,7,2],
      [48,6,-29,2,-50,8,-42,32,-42,0,12,1.9],
      [52,-6,-28,-13,-48,-33,-53,20,-43,-9,10,1.7],
      [61,-3,-34,-7,-55,-19,-38,19,-45,-21,3,.9]
    ]],
    james:[32,[
      // Close both hands over the relic before the shock wave breaks.
      [4,-3,-28,3,-53,-24,-41,38,-43,0,1,.5],
      [8,-4,-24,1,-50,4,-38,20,-39,0,4,.75],
      [12,-3,-19,7,-42,8,-36,23,-35,0,6,.95],
      [13,-2,-18,9,-41,9,-35,24,-34,0,6,1],
      [14,1,-32,7,-66,-48,-43,55,-49,0,6,1.6]
    ]],
    pan:[68,[
      [4,-5,-25,-8,-46,-19,-29,7,-41,-54,-5,.8],
      [8,4,-31,9,-51,10,-45,24,-40,-9,3,.9],
      [10,6,-32,11,-53,15,-42,28,-39,0,5,.9],
      [17,4,-28,7,-50,14,-44,27,-40,-2,6,1],
      [24,6,-31,8,-53,15,-42,26,-39,4,7,.95],
      [30,2,-30,4,-52,14,-44,25,-39,-7,7,1],
      [33,-3,-25,-10,-46,-9,-33,13,-40,-55,-3,.7],
      [38,-6,-24,-13,-44,-24,-62,8,-42,-131,-6,1],
      [41,6,-30,16,-50,9,-72,24,-36,-84,4,1.2],
      [44,14,-27,27,-46,39,-42,13,-34,-2,14,1.4],
      [47,17,-23,31,-39,45,-29,22,-24,29,16,1.6],
      [52,13,-24,25,-42,31,-27,13,-30,19,14,1.3],
      [59,3,-34,6,-56,-4,-38,23,-47,-20,3,.5]
    ]],
    zoe:[68,[
      [4,-3,-35,-6,-56,-29,-44,32,-38,0,2,.5],
      [8,-5,-25,5,-44,11,-20,31,-24,0,7,.8],
      [11,0,-32,8,-53,19,-37,31,-48,0,7,1.2],
      [14,4,-43,7,-66,14,-88,31,-84,0,8,1.8],
      [18,5,-45,9,-68,5,-98,38,-88,0,8,1.3],
      [22,2,-42,3,-65,-13,-92,39,-74,0,7,1.1],
      [26,4,-35,11,-56,31,-61,29,-34,0,9,1.8],
      [32,6,-34,14,-55,33,-58,40,-38,0,10,1.3],
      [39,1,-35,3,-56,19,-47,38,-56,0,9,1.6],
      [46,-4,-31,-9,-52,-19,-30,16,-45,0,7,1.4],
      [50,-7,-29,-13,-50,-35,-36,7,-44,0,7,1.7],
      [56,-3,-33,0,-53,-20,-39,20,-47,0,5,.7],
      [62,1,-39,-1,-60,2,-37,21,-48,0,2,.5]
    ]],
    river:[68,[
      [4,-7,-29,-12,-48,-27,-35,7,-41,0,-5,.6],
      [8,-12,-34,-6,-56,-20,-43,11,-57,0,-10,.7],
      [13,-16,-35,-2,-52,-33,-35,17,-44,0,-13,.8],
      [17,-17,-30,-4,-49,-33,-35,20,-56,0,-10,1.2],
      [20,-16,-32,-15,-51,5,-57,-22,-35,0,-7,1.5],
      [22,-13,-34,-23,-53,7,-49,-42,-38,0,1,1.6],
      [24,-5,-34,-20,-50,-3,-34,-39,-46,0,3,1.6],
      [27,1,-34,-17,-47,-30,-26,-5,-31,0,5,1.3],
      [31,4,-26,16,-42,-6,-29,28,-40,0,5,1.3],
      [36,10,-23,28,-37,4,-22,40,-38,0,13,2],
      [41,8,-23,25,-36,36,-36,-2,-32,0,9,1.9],
      [47,11,-26,31,-37,6,-35,44,-32,0,14,1.8],
      [53,9,-23,24,-38,39,-41,11,-35,0,11,1.6],
      [58,4,-29,9,-50,13,-47,29,-54,0,7,.9],
      [62,1,-36,3,-58,7,-58,26,-56,0,3,.4]
    ]],
    sample:[70,[
      [5,-4,-33,-8,-54,-16,-34,8,-63,35,-2,.35],
      [10,-2,-39,1,-60,-14,-39,20,-70,24,1,.45],
      [17,1,-38,7,-60,-6,-39,33,-62,28,3,.55],
      [24,1,-41,-4,-62,6,-43,15,-85,-16,3,.8],
      [28,-2,-42,-9,-64,17,-73,-19,-42,-54,2,1.3],
      [30,4,-38,12,-59,27,-70,-6,-37,-66,5,1.6],
      [33,1,-31,-6,-53,12,-74,-19,-32,-82,6,1.9],
      [38,-5,-32,-12,-55,3,-74,-27,-31,-86,5,1.4],
      [43,1,-36,6,-57,25,-65,-8,-38,-57,6,1.6],
      [48,9,-24,21,-41,40,-26,5,-28,18,11,1.8],
      [54,7,-26,16,-44,34,-30,7,-25,12,9,1],
      [61,0,-36,2,-57,20,-38,8,-35,3,3,.6]
    ]],
    jessie:[74,[
      [5,-4,-29,-9,-49,-11,-50,11,-40,26,-1,.5],
      [10,0,-33,-5,-53,-1,-50,30,-48,-16,5,.7],
      [12,1,-33,-3,-53,16,-46,32,-46,-12,5,1],
      [16,1,-35,-6,-56,1,-40,29,-40,7,6,.9],
      [19,0,-32,-4,-53,18,-39,34,-39,6,6,1.2],
      [23,-3,-34,-10,-54,0,-52,29,-52,-10,4,.9],
      [26,0,-35,-3,-55,16,-51,32,-51,-8,5,1.2],
      [30,2,-28,-4,-49,-2,-36,28,-36,12,5,.85],
      [32,2,-28,-4,-49,14,-36,31,-36,10,5,1],
      [35,-4,-27,-13,-47,-16,-52,14,-52,-27,1,1.2],
      [41,-4,-32,-15,-52,-20,-44,25,-44,0,3,1.5],
      [46,-5,-32,-17,-53,-24,-42,25,-42,0,5,1.9],
      [47,3,-30,-5,-51,5,-42,33,-42,0,9,1.9],
      [50,0,-28,-12,-48,-33,-50,27,-43,-5,10,1.8],
      [56,-2,-27,-8,-48,-30,-36,20,-45,-18,9,1],
      [65,2,-32,6,-54,1,-32,24,-40,14,2,.5]
    ]],
    lee:[79,[
      [5,1,-30,7,-52,19,-40,25,-47,0,4,.4],
      [9,-3,-25,-4,-46,-12,-29,17,-30,0,6,.5],
      [14,0,-30,0,-51,-28,-49,29,-48,0,7,.6],
      [18,1,-32,1,-52,-24,-69,23,-69,0,8,.8],
      [21,0,-31,0,-51,-22,-73,22,-73,0,8,.9],
      [25,-1,-18,-4,-34,-23,-57,22,-57,0,12,1.3],
      [31,0,-29,-3,-49,-23,-72,23,-72,0,9,.9],
      [36,-2,-42,-5,-64,-23,-87,20,-87,0,8,1.2],
      [38,0,-37,-3,-58,-19,-82,20,-82,0,8,1.3],
      [40,7,-31,12,-50,-10,-73,32,-73,0,12,1.6],
      [43,14,-30,28,-46,47,-61,54,-52,0,16,1.8],
      [46,18,-26,35,-40,58,-46,49,-55,0,19,2],
      [50,15,-20,33,-33,48,-17,53,-24,0,19,1.9],
      [57,12,-24,27,-39,33,-21,45,-35,0,16,1.4],
      [63,4,-30,9,-51,11,-32,27,-41,0,7,.8],
      [70,-1,-37,2,-59,-9,-38,21,-50,0,3,.45]
    ]],
    nikolaos:[74,[
      [4,-3,-32,-4,-54,-18,-37,7,-51,-30,-1,.4],
      [8,0,-37,2,-58,-14,-34,4,-54,29,2,.6],
      [14,0,-41,-4,-64,-17,-42,17,-73,31,1,.8],
      [18,-4,-30,-6,-51,1,-37,21,-36,-8,3,.9],
      [22,6,-32,12,-53,19,-42,33,-39,0,7,1.2],
      [24,3,-31,5,-52,10,-53,26,-40,-19,7,1.3],
      [28,7,-30,13,-51,19,-42,33,-39,0,7,1.1],
      [30,3,-29,4,-51,10,-52,26,-40,-19,7,1.3],
      [34,8,-29,14,-50,19,-42,33,-39,0,8,1.3],
      [38,0,-25,-7,-46,3,-54,20,-46,-39,6,1.1],
      [43,-4,-25,-6,-44,12,-36,22,-35,7,9,.9],
      [48,5,-27,7,-48,18,-42,30,-36,0,13,1.7],
      [49,9,-28,15,-48,22,-42,37,-38,0,13,1.9],
      [52,-5,-23,-13,-43,8,-56,18,-51,-29,13,2],
      [61,-2,-25,3,-45,18,-30,25,-26,14,8,1.1],
      [68,0,-35,5,-57,6,-40,18,-43,-20,3,.6]
    ]],
    scarlett7:[70,[
      [6,-1,-35,-7,-56,7,-44,0,-63,0,3,.6],
      [12,6,-38,13,-60,40,-48,6,-39,0,5,1],
      [15,1,-36,-5,-58,3,-36,13,-65,0,5,.8],
      [18,4,-37,7,-59,0,-37,36,-57,0,5,1.15],
      [21,1,-36,-3,-57,-6,-36,9,-48,0,5,.9],
      [24,5,-35,10,-56,39,-32,20,-68,0,6,1.25],
      [27,1,-40,-4,-62,7,-42,18,-60,0,6,1],
      [30,3,-39,6,-61,19,-71,36,-44,0,5,1.3],
      [35,-2,-43,-9,-64,-22,-84,16,-79,0,3,1.4],
      [41,-5,-44,-11,-66,-7,-95,13,-92,0,4,1.9],
      [44,3,-40,11,-61,34,-71,26,-73,0,6,1.9],
      [46,11,-25,27,-42,40,-17,35,-22,0,11,2],
      [50,9,-24,24,-41,42,-13,28,-20,0,11,1.5],
      [58,5,-30,11,-51,26,-31,10,-26,0,7,.8],
      [65,-1,-40,-4,-62,16,-47,-10,-43,0,1,.4]
    ]],
  };

  // Animated actor props stay attached to the wrist even during hit stop.
  function nova(x,y,colour,power,t) {
    at(x,y);
    const r=round(5+power*10);
    for(let i=0;i<10;i++) {
      const a=i*.6283+t*.7,s=r+2+i%3;
      line(colour[3],cos(a)*s,sin(a)*s,cos(a+.41)*s,sin(a+.41)*s);
    }
    tile(colour[2],0,0,r);tile(colour[4],0,0,r-2);tile(ink,0,0,r-4);
    poly(white,0,-r-3,2,-1,r+8,0,1,1,0,r+3,-2,1,-r-8,0,-2,-1);
  }
  // The FX layer draws the axle exactly where the palms meet the chassis.
  function truckLift(k) {
    const keys=[[21,-78],[25,-62],[31,-77],[36,-92],[38,-87],[40,-78]];
    for(let i=1;i<keys.length;i++) {
      const [start,a]=keys[i-1],[end,b]=keys[i];
      if(k<=end)return round(mix(a,b,ease((k-start)/(end-start))));
    }
    return -78;
  }
  window.truckLift=truckLift;
  function keyPose(rig,duration,keys,k) {
    const {hips,lean,ready}=rig;
    const idle=[0,0,-hips,lean,-hips-22,lean+ready[0],-hips-22+ready[1],lean+ready[2],-hips-22+ready[3],ready[4],0,0];
    let before=idle,after;
    for(const key of keys) {
      if(k<key[0]) {after=key;break;}
      before=key;
    }
    if(!after) {
      after=idle;after[0]=duration-1;
      if(abs(before[9]-after[9])>180)after[9]+=360*Math.sign(before[9]-after[9]);
    }
    const phase=clamp((k-before[0])/(after[0]-before[0]));
    const tween=mix(phase,ease(phase),.72);
    return before.map((a,i)=>i===11?mix(a,after[i],tween):round(mix(a,after[i],tween)));
  }

  // Keep the game clock and the actual joint curves together. keyPose rows
  // carry frame, hips, collar, near fist, far fist, shoulder turn, step, drag.
  const keyedAttacks={
    waterShield:[11,[
      [2,-4,-34,-9,-55,-13,-41,17,-31,0,-4,.7],
      [4,0,-30,3,-51,14,-32,20,-43,4,2,1.15],
      [6,5,-36,10,-57,36,-54,14,-35,7,10,1.5],
      [7,4,-37,9,-59,32,-65,21,-33,5,9,1.25],
      [9,1,-36,2,-56,5,-59,23,-39,1,3,.5]
    ]],
    spiralUpper:[36,[
      [3,-5,-28,-10,-50,-18,-32,15,-48,0,-2,-.3],
      [6,-7,-23,-17,-43,-42,-38,4,-28,4,-7,-1],
      [8,-4,-18,-5,-38,-14,-17,15,-32,13,-8,-.4],
      [9,1,-19,7,-37,21,-15,-15,-32,15,0,1.3],
      [10,6,-25,17,-42,38,-25,-11,-39,14,8,1.7],
      [11,10,-32,18,-53,46,-48,0,-37,14,11,1.9],
      [14,8,-41,14,-63,34,-84,20,-54,9,4,1.5],
      [16,7,-42,12,-64,17,-84,42,-82,2,2,1.1],
      [18,4,-42,6,-65,4,-92,29,-90,0,1,1],
      [20,0,-43,-2,-67,-13,-97,13,-96,0,-2,.7],
      [22,-4,-38,-16,-58,-36,-82,-10,-84,0,-2,.1],
      [23,-6,-34,-19,-54,-44,-69,-19,-71,0,-2,-.2],
      [26,-5,-31,-17,-49,-40,-43,-10,-67,0,-1,-.6],
      [30,0,-25,6,-46,-12,-28,22,-35,0,7,.9]
    ]],
    catchBar:[28,[
      [4,-3,-30,-2,-51,-16,-37,30,-47,0,2,.4],
      [9,-1,-34,2,-56,-15,-72,21,-75,0,4,.7],
      [14,0,-39,2,-62,-1,-90,13,-91,0,4,1.1],
      [16,0,-40,2,-63,-1,-92,12,-92,0,4,1.3],
      [19,2,-21,5,-42,-1,-69,12,-69,0,9,1.7],
      [22,0,-31,3,-53,-1,-80,12,-80,0,7,.8],
      [25,-1,-34,1,-55,-13,-54,25,-49,0,4,.5]
    ]],
    throwBar:[30,[
      [3,-4,-32,-10,-54,-26,-42,20,-50,0,1,.5],
      [6,-7,-30,-14,-51,-37,-62,13,-46,1,1,.8],
      [8,1,-35,5,-58,-16,-80,28,-49,2,6,1.4],
      [9,6,-33,14,-55,13,-62,31,-41,4,8,1.6],
      [10,9,-29,17,-48,33,-42,15,-25,6,11,1.8],
      [13,12,-25,29,-42,55,-38,-3,-35,7,15,2],
      [18,8,-25,20,-43,35,-22,12,-29,3,11,1.4],
      [24,3,-30,7,-52,6,-27,27,-51,0,5,.6]
    ]],
    jab:[14,[
      [2,-2,-36,-6,-57,0,-45,17,-53,0,-1,.45],
      [4,5,-34,12,-54,5,-42,39,-47,1,6,1.1],
      [5,6,-33,13,-53,8,-42,40,-46,1,6,1],
      [8,2,-35,4,-56,-7,-41,22,-50,0,3,.5]
    ]],
    cross:[14,[
      [2,0,-33,2,-54,-14,-36,24,-51,0,3,.8],
      [4,5,-32,12,-51,28,-46,21,-33,5,6,1.2],
      [5,9,-33,16,-52,43,-49,19,-35,9,8,1.4],
      [7,10,-33,17,-52,40,-50,16,-31,9,8,1.2],
      [11,3,-34,4,-55,12,-44,26,-51,2,4,.6]
    ]],
    hook:[20,[
      [2,-3,-30,-4,-50,-13,-47,11,-35,5,-3,-.45],
      [4,5,-30,10,-50,29,-55,3,-33,11,4,1.1],
      [5,9,-32,16,-52,44,-45,2,-35,11,9,1.6],
      [7,10,-32,17,-51,39,-39,-5,-36,12,11,1.6],
      [10,8,-33,13,-53,27,-32,-1,-40,7,8,1.1],
      [14,4,-34,6,-55,5,-37,15,-50,1,5,.5]
    ]],
    upper:[28,[
      [1,-1,-35,-4,-56,-19,-37,13,-50,0,2,.2],
      [3,-6,-28,-12,-48,-32,-39,8,-36,4,-5,-.7],
      [4,-5,-25,-9,-44,-22,-24,11,-40,10,-9,-1],
      [5,-1,-24,1,-43,9,-20,-25,-44,14,-6,.1],
      [6,6,-25,12,-43,32,-25,-12,-32,13,3,1.4],
      [7,10,-31,17,-51,43,-47,4,-33,11,9,1.9],
      [8,11,-37,18,-58,43,-67,3,-32,9,10,2],
      [10,10,-43,13,-66,30,-86,-9,-43,9,9,1.8],
      [12,9,-44,10,-67,22,-94,-10,-41,8,9,1.5],
      [15,6,-42,5,-64,17,-91,-14,-43,6,8,1],
      [19,3,-34,4,-55,24,-61,0,-36,3,6,.8],
      [22,2,-30,5,-50,15,-43,26,-49,0,4,.5]
    ]],
    gate:[29,[
      [3,-4,-32,-10,-53,-23,-43,19,-47,0,1,1],
      [6,1,-26,10,-44,17,-42,26,-33,4,4,1.7],
      [7,4,-27,19,-42,-10,-31,40,-49,2,10,2.2],
      [9,6,-33,17,-52,-8,-42,39,-55,3,10,1.9],
      [11,8,-32,15,-52,29,-42,35,-60,6,9,1.6],
      [14,6,-33,11,-53,25,-41,28,-63,3,8,1.1],
      [18,2,-35,5,-56,16,-45,30,-57,0,7,1],
      [24,1,-37,1,-58,6,-37,26,-54,0,3,.6]
    ]],
    cannon:[30,[
      [4,-3,-35,-9,-56,-7,-35,9,-55,0,1,.5],
      [7,-4,-34,-11,-55,-3,-33,13,-54,1,2,.7],
      [10,8,-31,14,-51,31,-42,27,-55,6,9,1.5],
      [13,2,-32,4,-52,16,-38,21,-57,1,6,1.8],
      [18,5,-35,9,-56,22,-37,28,-54,4,7,1],
      [24,1,-37,1,-58,0,-42,24,-51,0,3,.5]
    ]],
    dive:[36,[
      [3,-6,-25,0,-44,-19,-29,19,-36,0,3,.8],
      [5,1,-40,2,-62,-20,-83,22,-71,0,0,1.4],
      [9,2,-40,6,-61,-10,-84,24,-54,0,1,.55],
      [11,4,-38,9,-58,14,-60,35,-47,2,4,.2],
      [13,8,-33,19,-49,31,-27,43,-35,5,5,.5],
      [16,-3,-37,1,-57,17,-44,26,-52,3,4,-.45],
      [21,-3,-36,5,-56,23,-38,32,-46,3,4,-.55],
      [26,0,-38,3,-59,-11,-39,30,-57,0,4,-.2],
      [31,2,-28,9,-48,25,-34,-6,-27,0,7,.7]
    ]],
    book:[24,[
      [4,-3,-36,-7,-57,8,-49,19,-63,2,-2,.6],
      [6,-5,-34,-11,-55,-5,-33,14,-67,0,-3,1],
      [8,-4,-36,-8,-57,-33,-50,16,-63,0,1,1.2],
      [11,-5,-39,-9,-60,-38,-66,13,-55,0,1,.6],
      [16,-4,-38,-7,-59,-30,-55,16,-46,0,0,.3],
      [20,-2,-38,-5,-59,-20,-42,23,-48,0,0,.2]
    ]],
    channel:[30,[
      [3,-3,-32,-9,-53,-14,-29,8,-69,0,-2,.8],
      [5,2,-35,4,-56,24,-35,23,-59,4,5,1.4],
      [8,1,-36,0,-57,17,-60,25,-33,4,5,1.2],
      [11,6,-35,11,-55,35,-34,30,-52,7,9,1.5],
      [15,4,-37,6,-58,26,-37,18,-60,4,7,.9],
      [21,-1,-39,-4,-60,-6,-53,21,-43,0,3,.4]
    ]],
    decree:[30,[
      [4,-6,-34,-12,-55,-31,-36,13,-69,0,0,.8],
      [7,-4,-39,-8,-60,-13,-85,16,-81,2,0,1],
      [10,7,-30,15,-49,34,-34,33,-53,6,8,1.9],
      [13,1,-34,3,-54,20,-29,28,-59,2,5,1.6],
      [17,4,-38,9,-59,29,-36,33,-62,4,6,1.3],
      [23,1,-37,0,-58,15,-39,23,-56,0,4,.7]
    ]]
  };

  // At the middle of the pivot the back seam, collar and rear hair
  // replace the profile. The coat trails the hips by a quarter turn.
  function glovePivot(hx,hy,cx,cy,k,river) {
    at(0,0);
    limb(hx,hy-1,cx,cy+3,8,12,black,false);
    at(cx,cy);
    poly(ink,-13,-4,-6,-9,12,-7,12,8,0,16,-11,11);
    poly(river?steel[2]:purple[2],-12,-4,-6,-8,11,-6,9,4,1,14,-9,9);
    poly(black[2],-10,-2,6,-3,10,5,1,12,-8,8);
    path(river?gold[3]:pink[3],-9,1,1,11,10,1);
    path(river?steel[4]:purple[4],-6,0,1,6,7,0);
    tile(ink,1,6,3);tile(river?gold[3]:pink[3],1,6,2);dot(white,1,5);
    if(worn)fitting('body',mix(cx,hx,.4),mix(cy,hy,.4));
    const turn=(k-3)*4;
    at(cx+turn,cy-1);
    if(river){
      tile(ink,0,-10,11,12);tile(pale[2],0,-7,9,9);
      tile(gold[2],0,-14,10,9);tile(gold[4],-1,-16,9,7);
      for(let i=-8;i<9;i+=4)line(gold[5],i,-16,i+2,-21+abs(i)/3);
      path(ink,-9,-10,-12,-9,-11,-7);
      if(worn)fitting('head',cx+turn,cy-7);
      return;
    }
    tile(ink,0,-10,11,12);
    tile(black[2],0,-10,10,11);
    poly(black[3],-9,-12,-4,-20,5,-19,10,-13,1,-5);
    const h=round((k-4)*2);
    poly(black[1],-8,-14,1,-20,9,-18,28,-18+h,20,-13+h,31,-7+h,10,-8,25,1+h,1,-4,-5,2);
    path(purple[4],-9,-15,-4,-20,6,-20,16,-17,27,-17+h);
    path(pink[3],-8,-12,-5,-15,5,-16,16,-12,25,-9+h);
    path(purple[3],-7,-9,2,-12,10,-9,19,-5+h);
    if(worn)fitting('head',cx+turn,cy-7);
  }

  function keyedStrike(id,rig,f,p,tick,kind) {
    const [duration,keys]=keyedAttacks[kind],a=f.action;
    const hold=f.variant==='charge',load=clamp(f.charge||a?.charge||0);
    const k=hold?0:(a?.time??round(p*(duration-1)));
    const zoe=id==='zoe',upper=kind==='upper',dive=kind==='dive',river=kind==='spiralUpper';
    const jab=kind==='jab'||kind==='cross'||kind==='hook',channel=kind==='channel';
    const clock=hold?tick*.17:k*.22;
    const band=(l,b,c,r)=>ease((k-l)/(b-l))*(1-ease((k-c)/(r-c)));
    const charge=hold||kind==='cannon'||kind==='decree'||upper;
    // A release uses the same first pose as the held frame. Distance
    // can change while charging, so both K branches start at that pivot.
    const pivot=charge?ease(load*4)*(1-ease(k/(upper?3:6))):0;
    const lead=channel?(a?.def?.shots?.[0]?.start??5)-5:0;
    const pose=keyPose(rig,a?.def?.length||duration,keys,max(0,k-lead));
    if(pivot){
      const focus=zoe?[-5,-33,-11,-54,-8,-33,12,-53,0,1,.6]:
        [-5,-38,-9,-59,-21,-78,15,-79,0,0,.7];
      for(let i=1;i<=11;i++)pose[i]=mix(pose[i],focus[i-1],pivot);
    }
    const [,hx,hy,cx,cy,x,y,u,v,turn,step,wind]=pose.map((n,i)=>i===11?n:round(n));
    const back=upper&&k>=3&&k<=5||river&&k>=5&&k<=9;
    const heel=upper?band(1,4,4,7):river?band(3,7,7,11):0,rise=upper?band(6,11,14,20):0;
    const air=dive?band(3,8,22,30):river?band(10,16,23,30):0;
    let bx=-rig.stride,by=-5,fx=rig.stride-4+step,fy=-5;
    if(upper||river){
      // Pivot around the planted boot, then unfurl the rear leg as
      // the striking hip turns towards the camera.
      bx+=round(23*heel+13*rise);
      by-=round(12*heel+8*rise);
      fx-=round(17*heel);
    }
    if(dive||river){
      bx=round(mix(bx,-25,air));by-=round(18*air);
      fx=round(mix(fx,3,air));fy-=round(12*air);
    }
    const rx=round((hx+bx)/2+4-7*heel),ry=round((hy+by)/2+2-3*rise);
    const kx=round((hx+fx)/2+10-16*heel+7*air),ky=round((hy+fy)/2-3-10*air);
    equipment(id,rig,cx,cy,hx,hy,clock,wind,true);
    tails(id,rig,hx,hy,cx,cy,clock,wind,false);
    leg(id,rig,true,hx,hy,rx,ry,bx,by);
    leg(id,rig,false,hx,hy,kx,ky,fx,fy);
    tails(id,rig,hx,hy,cx,cy,clock,wind,true);
    const power=hold?load:upper?band(4,7,10,18):river?band(8,11,14,17):jab?band(2,4,6,10):
      dive?band(8,13,15,20):kind==='book'?band(4,8,11,18):band(4,10,13,21);
    const arm=(far,tx,ty)=>{
      const sx=cx+(far?rig.width-turn:turn-rig.width),sy=cy+2;
      const dx=tx-sx,dy=ty-sy,d=hypot(dx,dy)||1;
      const arc=Math.sqrt(max(0,225-d*d*.25))*(dx<0?-1:1);
      const ex=round((sx+tx)*.5-arc*dy/d),ey=round((sy+ty)*.5+arc*dx/d);
      const open=river?k>=15&&k<=24:id==='lee'?kind==='catchBar'?k<16:k>=10:(!upper&&!jab)||hold||k>18;
      armSegment(id,rig,sx,sy,ex,ey,tx,ty,far,open,power,zoe);
    };
    arm(true,u,v);
    if(back)glovePivot(hx,hy,cx,cy,river?round((k+1)/2):k,river);
    else{
      torso(id,rig,hx,hy,cx,cy);
      at(cx+4+round(wind),cy-1+round(3*air));face(id,rig,clock,wind,false);
    }
    arm(false,x,y);
    if(pivot>.1){
      const lx=zoe?2:-3,ly=zoe?-43:-91;
      nova(lx,ly,zoe?pink:gold,pivot*(.25+load*.5),clock);
    }else if(kind==='waterShield'&&k>=3&&k<=8){
      const amt=band(2,5,6,10);
      chargeGlint(x+3,y-3,clock,aqua,amt);
      at(x,y);
      for(let j=0;j<4;j++){
        const h=round((6-j*3)*amt),w=round(10*amt*sin(j*1.8+clock));
        tile(aqua[3],w,h,2);tile(aqua[1],w,h,1);dot(white,w,h-1);
      }
    }else if(dive&&k>=7&&k<=13)atom(x+7,y+8,clock,power);
    else if(kind==='book'&&k>4&&k<16)focusPalm(id,x-6,y-3,clock,power*.65);
    else if(channel||kind==='decree'){
      for(const [b,h] of [[x,y],[u,v]])chargeGlint(b,h,clock,gold,power);
    }
  }

  // The fish and both palms follow the same rig even during hitstop.
  window.leoniFish=k=>{
    const [duration,keys]=finales.leoni;
    const frame=keyPose(rigs.leoni,duration,keys,clamp(k/(duration-1))*(duration-1));
    return {x:frame[5],y:frame[6],angle:frame[9]*PI/180,
      size:ease((k-99)/10)*(1-ease((k-129)/8))};
  };

  // Each motion input has a separate crouch, contact and vertical follow-through.
  const launchers={
    leo:[10,[
      [4,-7,-28,-11,-47,3,-41,16,-35,23,-3,.6],
      [8,4,-24,16,-43,14,-32,30,-27,13,6,1],
      [10,9,-27,21,-48,24,-39,40,-40,-10,11,1.5],
      [13,1,-36,6,-58,22,-58,32,-67,-46,10,1.7],
      [17,-5,-40,-8,-62,13,-70,18,-83,-81,5,1.3],
      [22,-4,-37,-7,-58,8,-43,23,-51,-37,1,.7]
    ]],
    tony:[11,[
      [4,-4,-34,-12,-55,-16,-49,15,-42,0,-1,.5],
      [8,-4,-25,-5,-45,1,-16,28,-21,0,2,1],
      [11,11,-28,24,-47,44,-35,36,-36,0,13,1.4],
      [15,5,-37,12,-58,29,-71,20,-51,0,10,1.5],
      [18,2,-41,3,-62,14,-83,20,-44,0,8,1],
      [25,-1,-36,0,-56,12,-44,24,-46,0,2,.7]
    ]],
    seer:[12,[
      [5,-4,-35,-12,-56,-24,-43,16,-63,0,-4,.7],
      [10,-1,-29,7,-49,12,-19,30,-22,0,2,.8],
      [12,7,-34,18,-53,37,-32,44,-36,0,9,1.3],
      [16,2,-42,-1,-63,29,-74,23,-81,0,8,1.7],
      [22,-5,-43,-10,-64,-18,-88,13,-75,0,2,1.1],
      [26,0,-39,-3,-59,8,-44,24,-46,0,1,.6]
    ]],
    leoni:[9,[
      [3,-8,-21,-7,-40,-29,-35,7,-24,104,-1,.8],
      [7,3,-20,18,-35,19,-19,26,-40,32,6,1.1],
      [9,14,-24,30,-41,44,-36,13,-30,-16,14,1.6],
      [12,12,-35,20,-54,33,-77,5,-42,-73,10,1.8],
      [17,-3,-41,-7,-60,-20,-82,12,-46,-146,7,1.2],
      [22,-4,-32,3,-52,-23,-42,17,-47,-228,4,.8]
    ]],
    lily:[10,[
      [4,-6,-34,-13,-56,-21,-43,10,-32,57,-5,.6],
      [8,4,-24,14,-42,20,-26,32,-27,78,6,1],
      [10,11,-28,23,-46,31,-40,43,-38,85,13,1.4],
      [14,6,-38,11,-57,15,-63,34,-68,141,9,1.7],
      [18,-3,-42,-7,-62,3,-78,12,-84,223,5,1.4],
      [23,-2,-36,-1,-56,3,-40,21,-45,318,1,.7]
    ]],
    james:[13,[
      [5,-8,-21,-3,-42,-23,-14,19,-33,0,-7,.6],
      [11,4,-16,18,-34,9,-11,38,-31,0,8,1.1],
      [13,13,-24,28,-44,49,-34,28,-22,0,15,1.5],
      [16,8,-34,21,-56,38,-76,26,-29,0,12,1.7],
      [20,0,-38,4,-62,13,-95,23,-46,0,8,1.4],
      [26,-3,-26,8,-46,4,-17,30,-32,0,2,.7]
    ]],
    pan:[10,[
      [4,-4,-24,-10,-44,-24,-32,8,-42,19,-3,.9],
      [8,8,-21,21,-40,11,-23,14,-35,18,8,1.4],
      [10,13,-28,24,-47,36,-38,9,-32,-8,11,1.6],
      [13,11,-37,19,-57,36,-64,8,-39,-63,11,1.8],
      [17,6,-41,4,-62,12,-82,-7,-39,-104,8,1.3],
      [23,4,-31,6,-54,18,-38,17,-41,-16,5,.6]
    ]],
    zoe:[12,[
      [5,-4,-35,-9,-56,-16,-46,14,-43,0,-4,.6],
      [9,1,-22,13,-39,24,-12,30,-19,0,5,.8],
      [12,7,-29,17,-48,44,-34,36,-37,0,9,1.1],
      [16,4,-41,2,-63,25,-78,33,-67,0,8,1.6],
      [20,-2,-44,-10,-66,3,-90,-23,-49,0,5,1.5],
      [25,-1,-41,-6,-63,12,-60,10,-38,0,3,.7]
    ]],
    scarlett7:[10,[
      [4,-4,-37,-8,-59,-13,-78,13,-43,0,-3,.8],
      [7,4,-24,17,-40,20,-17,-2,-30,0,7,1.7],
      [10,8,-28,19,-46,45,-37,13,-31,0,9,1.9],
      [13,6,-36,13,-57,38,-72,24,-45,0,9,1.5],
      [18,0,-43,-6,-65,-7,-91,15,-84,0,4,1.1],
      [23,0,-40,-4,-62,15,-49,-8,-48,0,2,.6]
    ]],
    river:[11,[
      [5,-2,-23,11,-40,28,-43,-8,-30,0,-3,.6],
      [9,7,-29,-6,-46,18,-51,-18,-35,0,6,1.1],
      [11,12,-36,-7,-48,-16,-30,-24,-39,0,8,1.4],
      [15,9,-41,-12,-40,-27,-12,-23,-22,0,11,1.8],
      [18,5,-35,-14,-39,-30,-12,-27,-25,0,10,1.4],
      [22,8,-23,21,-39,30,-12,27,-36,0,11,.8]
    ]],
    lee:[14,[
      [6,-4,-29,-10,-49,-18,-28,16,-49,0,-1,.4],
      [10,-2,-20,-2,-38,-16,-16,21,-36,0,5,1],
      [12,8,-18,23,-33,21,-15,37,-39,0,12,1.4],
      [14,14,-29,28,-45,54,-43,19,-31,0,15,1.6],
      [17,12,-37,20,-57,39,-77,10,-36,0,14,1.7],
      [20,8,-42,10,-64,15,-92,-8,-42,0,11,1.5],
      [26,3,-33,10,-54,19,-51,28,-42,0,4,.7]
    ]],
    sample:[9,[
      [4,0,-27,4,-47,-2,-29,19,-43,24,2,.6],
      [7,7,-24,18,-42,27,-22,4,-28,-4,8,1.1],
      [9,10,-29,21,-47,44,-33,7,-30,-27,10,1.5],
      [11,8,-32,17,-52,37,-54,2,-30,-52,9,1.7],
      [14,3,-38,4,-59,23,-74,-12,-41,-84,6,1.2],
      [19,0,-41,-5,-62,12,-73,-14,-38,-107,3,.7],
      [22,0,-37,1,-57,19,-50,3,-36,-53,2,.4]
    ]],
    nikolaos:[13,[
      [6,-6,-26,-12,-47,-11,-30,3,-37,14,-3,.8],
      [10,1,-21,13,-38,13,-23,25,-21,3,7,1],
      [13,14,-29,26,-47,42,-36,47,-32,-13,14,1.6],
      [16,10,-37,18,-55,33,-61,42,-66,-48,11,1.6],
      [20,1,-40,0,-60,15,-75,24,-78,-57,8,1],
      [26,0,-35,5,-55,11,-41,24,-35,-8,3,.5]
    ]],
    jessie:[10,[
      [4,-6,-27,-12,-46,-18,-33,6,-31,55,-4,.5],
      [7,4,-22,12,-39,19,-27,25,-27,62,7,.9],
      [10,11,-28,23,-46,29,-39,41,-38,69,11,1.4],
      [14,6,-36,11,-55,28,-56,36,-64,140,8,1.5],
      [17,1,-39,-4,-59,9,-73,15,-79,202,6,1.1],
      [22,0,-30,6,-51,8,-36,25,-42,302,3,.8]
    ]]
  };

  // AJ and AK are a linked aerial jab and slam. Each profile sets the collar,
  // the two hand targets, weapon pitch and the raised knee at contact.
  const pursuit={
    leo:[[14,-56,25,-39,40,-44,-24,20],[19,-48,26,-38,41,-33,27,19]],
    tony:[[10,-56,37,-47,12,-36,0,24],[12,-48,42,-32,23,-56,0,14]],
    seer:[[7,-58,36,-50,24,-43,0,25],[16,-49,39,-35,29,-31,0,18]],
    leoni:[[14,-56,31,-44,3,-31,-13,27],[21,-48,34,-37,1,-53,53,17]],
    lily:[[15,-56,26,-46,37,-42,-30,23],[19,-48,22,-34,40,-34,77,17]],
    james:[[16,-56,40,-42,11,-27,0,20],[21,-47,44,-34,40,-32,0,13]],
    pan:[[16,-54,22,-41,5,-31,-12,23],[23,-43,31,-37,8,-40,31,12]],

    zoe:[[11,-57,37,-46,2,-37,0,25],[17,-49,43,-29,32,-36,0,17]],
    scarlett7:[[4,-59,33,-49,-9,-43,0,19],[9,-53,39,-29,21,-50,0,27]],
    river:[[16,-51,45,-41,19,-33,0,22],[-12,-47,-22,-25,4,-38,0,31]],
    lee:[[14,-53,21,-39,46,-48,0,23],[21,-45,53,-28,46,-32,0,10]],
    sample:[[14,-56,32,-43,9,-38,-57,18],[21,-47,42,-33,7,-31,19,26]],
    nikolaos:[[16,-53,29,-42,35,-39,-9,21],[24,-44,36,-36,44,-28,33,15]],
    jessie:[[14,-52,18,-43,34,-41,-41,25],[20,-45,30,-36,42,-31,81,13]]
  };
  // The heavy knee plants the support foot before the hip drives forward.
  // Upper and lower body share a clock. The shin folds back on the way up.
  const kneeBody=[
    [2,-4,-31,0,-52,-13,-43,17,-54,0,0,.4],
    [4,-6,-25,4,-43,-12,-27,25,-58,0,0,.8],
    [5,0,-27,9,-46,-18,-36,33,-62,0,0,1.3],
    [7,17,-40,13,-63,-14,-46,36,-65,0,0,1.9],
    [9,19,-44,10,-66,-18,-56,30,-58,0,0,2],
    [11,18,-44,9,-65,-19,-52,28,-52,0,0,1.6],
    [15,11,-37,16,-58,-8,-42,34,-48,0,0,1.1],
    [18,6,-29,15,-48,3,-29,27,-38,0,0,.6],
    [21,1,-35,6,-57,11,-37,27,-43,0,0,.2]
  ];
  // Frame, knee, ankle, supporting knee, supporting heel.
  const kneeLeg=[
    [0,16,-23,12,-5,-8,-20,-16,-5],
    [4,9,-17,-2,-6,-10,-14,-16,-5],
    [5,21,-19,3,-8,-6,-15,-10,-5],
    [7,48,-42,28,-24,13,-22,1,-5],
    [9,45,-53,26,-37,16,-23,4,-5],
    [11,45,-51,26,-34,16,-23,4,-5],
    [15,37,-30,16,-14,10,-19,-1,-5],
    [18,28,-20,22,-5,2,-16,-10,-5],
    [23,16,-23,12,-5,-8,-20,-16,-5]
  ];
  function medicKnee(k,aim,rig=rigs.nikolaos) {
    const id='nikolaos',t=k*.24;
    const [,hx,hy,cx,cy,x,y,u,v,,,wind]=keyPose(rig,24,kneeBody,k);
    const [,a,b,ax,ay,rx,ry,bx,by]=keyPose(rig,25,kneeLeg,k);
    const push=ease((k-4)/3)*(1-ease((k-11)/7));
    const pitch=aim*push,lift=sin(pitch);
    // A steep rising knee follows through less to avoid folding into the chin.
    const [kx,ky]=aimPoint(a,-42+(b+42)*cos(pitch)**3,pitch).map(round);
    const fx=round(kx+ax-a-6*lift),fy=min(-5,round(ky+ay-b-6*lift));
    const hip=hx+round(8*(cos(pitch)-1)),waist=hy+round(14*lift);
    const shoulder=cx+round(15*lift),neck=cy+round(12*lift);
    // Fold the cannon against the pack and free both hands for balance.
    at(shoulder-19,neck+5);
    const stock=axis(0,0,-.3-push*.3,-1);
    stock(ink,-19,-4,20,-4,20,4,-19,4);
    stock(steel[2],-18,-3,19,-3,19,2,-18,3);
    stock(steel[4],-13,-3,18,-3,18,-2,-13,-2);
    stock(willow[3],15,-3,17,-3,17,3,15,3);
    equipment(id,rig,shoulder,neck,hip,waist,t,wind,true);
    leg(id,rig,true,hip,waist,rx,ry+round(7*lift),bx,by);
    armSegment(id,rig,shoulder+9,neck+2,u-4,v+round(16-6*push),u,v,true,false,0);
    torso(id,rig,hip,waist,shoulder,neck);
    at(shoulder+5+round(wind),neck);face(id,rig,t,wind,false);
    armSegment(id,rig,shoulder-9,neck+2,shoulder-round(16+10*push),neck+15,
      x+round(10*lift),y+round(12*lift),false,false,0);
    leg(id,rig,false,hip,waist,kx,ky,fx,fy);
    if(push>.04) {
      at(kx,ky);
      const r=pitch-.45;
      const plate=axis(0,0,cos(r),sin(r));
      plate(ink,-2,-8,5,-8,9,-4,9,4,3,7,-5,5);
      plate(steel[2],-1,-7,5,-7,8,-4,8,3,3,6,-4,4);
      plate(steel[4],-1,-7,4,-7,8,-4,3,-4,-3,-1);
      plate(willow[2],2,-3,7,-2,7,2,1,1);
      plate(willow[4],3,-3,7,-2,7,0,2,-1);
      if(k>=6&&k<=10) {
        const reach=k<9?19:10;
        plate(white,3,-7,8,-5,10,4,7,0,6,-4);
        plate(willow[3],8,4,6,10,-reach,17,2,8);
        plate(ice,7,4,4,9,-reach,16);
      }
    }
  }

  // P is the combat route for each orbit fighter's independent Q power.
  // The release poses use the same hand heights as the projectile lanes.
  const orbitGestures={
    zoe:[31,[
      [4,-4,-33,-6,-54,-19,-33,23,-42,0,1,.5],
      [8,-6,-37,-11,-58,-22,-82,6,-36,0,2,1.1],
      [10,0,-39,3,-61,5,-90,22,-33,0,5,1.4],
      [12,7,-35,14,-56,26,-68,32,-36,0,8,1.7],
      [15,9,-33,16,-53,38,-55,18,-31,0,8,1.4],
      [20,3,-35,3,-55,16,-48,23,-37,0,6,1.1],
      [25,-3,-37,-8,-59,-21,-42,14,-51,0,2,.6]
    ]],
    scarlett7:[38,[
      [4,-2,-34,-5,-55,-24,-46,18,-40,0,-2,.6],
      [8,1,-44,0,-66,-15,-91,15,-91,0,2,1.4],
      [10,6,-36,11,-57,29,-37,24,-73,0,7,1.9],
      [13,0,-38,-6,-59,-2,-33,8,-73,0,4,1.2],
      [16,4,-39,9,-60,-15,-52,29,-44,0,8,1.6],
      [19,-4,-34,-12,-55,-24,-47,9,-36,0,3,1.3],
      [22,8,-30,17,-48,29,-31,31,-43,0,11,2],
      [26,9,-29,17,-47,35,-30,33,-42,0,12,1.6],
      [32,0,-37,-4,-58,15,-54,-6,-31,0,4,.8]
    ]],
    tony:[32,[
      [4,-4,-31,-7,-52,-26,-43,20,-37,0,-3,.6],
      [7,-6,-36,-9,-56,-22,-72,19,-62,0,-3,1.1],
      [10,2,-33,4,-54,8,-46,15,-52,0,4,1.7],
      [11,1,-30,6,-51,9,-45,16,-53,0,5,1.9],
      [14,6,-40,1,-62,-33,-68,36,-61,0,9,2],
      [17,5,-40,1,-61,-32,-61,38,-54,0,10,1.7],
      [22,3,-32,8,-53,-19,-36,33,-34,0,6,1.2],
      [27,-2,-35,-5,-56,5,-47,21,-39,0,1,.6]
    ]],
    seer:[29,[
      [3,-3,-39,-7,-61,-6,-40,20,-39,0,-2,.5],
      [5,-4,-41,-10,-63,1,-56,16,-38,0,-2,1],
      [7,-4,-40,-10,-62,1,-55,11,-36,0,-2,1.1],
      [9,5,-36,10,-57,29,-36,18,-33,0,7,1.8],
      [12,7,-34,14,-54,36,-38,22,-32,0,8,1.9],
      [16,3,-37,3,-59,29,-53,10,-31,0,6,1.3],
      [21,-3,-39,-9,-61,6,-51,17,-39,0,2,.7],
      [25,-2,-40,-7,-62,-11,-43,22,-48,0,1,.3]
    ]]
  };
  function orbitGestureLight(id,k,x,y,u,v,t,power) {
    if(id==='zoe') {
      if(k>=5&&k<13)nova(x,y-11,pink,power*.45,t);
      if(k>=13&&k<22)chargeGlint(x+6,y-3,t,purple,power);
    } else if(id==='scarlett7') {
      const far=k>=13&&k<19;
      if(k>=5&&k<=9) {
        at(0,-96);
        for(let i=-1;i<=1;i++) {
          const h=i?1:6;
          tile(gold[3],i*12,-h,3);tile(white,i*12,-h,1);
        }
        path(gold[4],-12,-1,-9,5,9,5,12,-1,5,2,0,-6,-5,2,-12,-1);
      }
      atom((far?u:x)+5,(far?v:y)-5,t,power);
    } else if(id==='tony') {
      if(k>=4&&k<20) {
        at(0,0);
        for(const s of [-1,1]) {
          const mid=(x+u)*.5,h=(y+v)*.5;
          path(s>0?rose[4]:white,x,y,mid-7,h+4*s,mid+1,h-6*s,mid+7,h+2*s,u,v);
        }
      }
      if(k>=9&&k<=12) {
        at(12,-49);
        tile(rose[2],0,0,11);tile(rose[4],0,0,9);
        rect(white,-2,-8,5,17);rect(white,-8,-2,17,5);
      } else {
        if(k>=3&&k<24)focusPalm(id,x,y-5,t,power*.65);
        focusPalm(id,u+4,v-6,t+1,power*.65);
      }
    } else if(k>=4&&k<=7) {
      at(x+3,y);
      rect(ink,-2,-14,5,12);rect(headAmber[3],-1,-13,3,12);
      line(gold[5],1,-12,1,-5);
      path(flame[4],6,-8,8,-10,11,-8,14,-10,17,-8);
      line(white,10,-11,14,-7);
      line(white,14,-11,10,-7);
    } else if(k>=8&&k<22)focusPalm(id,x+5,y-6,t,power);
    else focusPalm(id,u+4,v-7,t,power);
  }

  function technique(id,k,route,rig,def,diver) {
    const {stride,lean,hips,ready}=rig;
    const air=route==='AJ'||route==='AK',heavy=route==='AK',dash=route==='Q',parry=route==='parry';
    const gesture=route==='P'&&orbitGestures[id];
    const [timing,keys]=launchers[id];
    const start=gesture?(def?.hits?.[0]?.start??def?.shots?.[0]?.start??10):
      (def?.hits?.[0]?.start??(air?(heavy?6:5):timing));
    const end=def?.length??(air?(heavy?22:17):timing+18);
    const band=(a,b,c,d)=>ease((k-a)/(b-a))*(1-ease((k-c)/(d-c)));
    const power=band(0,start,start+4,end-1),t=k*.23;
    const pan=id==='pan',river=id==='river',lee=id==='lee';
    const scar=id==='scarlett7',zoe=id==='zoe',bow=id==='jessie'||id==='lily';
    const medic=id==='nikolaos',sample=id==='sample';
    let bx=-stride,by=-5,fx=stride-4,fy=-5,rx,ry,kx,ky,kick=false,flash=power;
    let pose;
    let extension;
    if(diver){
      const [hx,hy,cx,cy,x,y,angle,step,wind,length]=plungePose(id,diver,k);
      extension=round(length);
      pose=[k,...[hx,hy,cx,cy,x,y,cx-15,cy+13,angle,step].map(round),wind];
      if(aboveFloor(diver)){
        bx=-26;by=-20;fx=10;fy=-16;rx=-9;ry=-20;kx=18;ky=-34;
      }else{
        bx=-17;fx+=round(step);
      }
      flash=diver.variant==='charge'?diver.charge:power;
    } else if(gesture) {
      pose=keyPose(rig,gesture[0],gesture[1],k);
      fx+=pose[10];
      flash=0;
    } else if(parry) {
      // Snap up into a vertical blade lock and push away on recoil.
      const block=pan?[
        [2,2,-29,5,-49,22,-31,21,-40,-61,3,.4],
        [4,6,-26,11,-44,29,-32,25,-29,-85,6,1.2],
        [6,9,-30,14,-47,37,-37,32,-33,-58,9,.9],
        [8,3,-29,5,-47,22,-31,17,-28,-72,3,.4]
      ]:[
        [2,-4,-34,-7,-54,12,-39,17,-46,-110,3,.7],
        [4,3,-32,11,-51,28,-33,22,-52,-76,6,1.3],
        [6,7,-34,15,-53,33,-39,6,-49,-31,9,1.1],
        [8,2,-32,6,-51,20,-37,14,-52,-65,5,.5]
      ];
      pose=keyPose(rig,10,block,k);
      flash=band(0,3,6,9);
    } else if(river&&def?.variant==='carVault'&&k>=def.jumpAt-2) {
      // Extend through take-off, lead with one knee over the bonnet, then
      // open the stance before the boots meet the floor (or moving deck).
      const rise=def.jumpAt,landing=def.landingAt??rise+35;
      const s=k-rise,drop=landing-rise;
      const tuck=band(rise,rise+9,landing-15,landing-2);
      const leanOut=band(rise+7,rise+15,landing-7,landing);
      pose=keyPose(rig,drop+10,[
        [1,5,-22,21,-38,-2,-39,34,-44,0,8,1.2],
        [4,4,-38,13,-58,-10,-35,29,-75,0,6,1.5],
        [10,1,-38,10,-58,-17,-44,25,-74,0,0,1.6],
        [18,-3,-36,5,-54,21,-44,26,-61,0,0,1.4],
        [drop-2,-2,-35,1,-56,13,-49,30,-35,0,3,.7],
        [drop+3,8,-21,23,-37,33,-24,13,-47,0,5,1.2],
        [drop+6,3,-29,10,-50,16,-40,29,-44,0,3,.5]
      ],s+2);
      bx=round(mix(-stride,-31,tuck));by-=round(21*tuck);
      fx=round(mix(stride-4,8+23*leanOut,tuck));fy-=round(28*tuck);
      kx=round(mix(18,27,tuck));ky=round(mix(-20,-48,tuck));
      rx=round(mix(-7,-13,tuck));ry=round(mix(-17,-24,tuck));
      flash=tuck*.65;
    } else if(dash&&def?.retreat) {
      // Push off the lead foot. Keep the gloves up to screen the face.
      const skip=band(0,5,8,14);
      pose=keyPose(rig,15,[
        [2,4,-24,13,-43,3,-38,29,-48,0,5,.4],
        [5,-5,-33,-14,-52,1,-53,17,-40,0,5,-.8],
        [8,-9,-36,-18,-57,-4,-57,10,-49,0,-3,-1.1],
        [11,-6,-24,-9,-44,6,-43,16,-33,0,-6,-.3]
      ],k);
      bx-=round(8*skip);by-=round(10*skip);
      fx+=round(12*skip);fy-=round(6*band(4,9,11,14));
      flash=skip*.55;
    } else if(dash) {
      const z=k*.57,run=band(0,3,10,14);
      pose=keyPose(rig,15,river?[
        [2,-3,-22,8,-39,19,-46,-6,-29,0,3,.7],
        [5,7,-19,30,-32,1,-29,43,-35,0,17,1.9],
        [8,10,-21,32,-33,44,-36,7,-29,0,13,2],
        [11,8,-26,25,-41,15,-34,39,-44,0,9,1.5]
      ]:[
        [2,-1,-21,8,-39,21,-42,17,-35,0,4,.6],
        [5,9,-22,30,-36,43,-42,34,-39,0,12,1.9],
        [8,10,-19,32,-31,41,-32,45,-39,0,17,2],
        [11,7,-26,23,-43,32,-42,39,-49,0,8,1.3]
      ],k);
      fx=round(mix(fx,6-31*cos(z),run));bx=round(mix(bx,6+31*cos(z),run));
      fy-=round(12*max(0,sin(z))*run);by-=round(12*max(0,-sin(z))*run);
      flash=run;
    } else if(air) {
      const [a,b,x,y,u,v,deg,n]=pursuit[id][heavy?1:0];
      const reach=end-1;
      const tilt=pan||bow||medic||sample||id==='leo'||id==='leoni';
      const pull=heavy?-20:8;
      pose=keyPose(rig,end,[
        [1,0,-34,lean,-54,-5,-37,19,-48,ready[4],0,.8],
        [start-2,-1,-35,heavy?-9:0,-55,pull,heavy?-78:-29,17,heavy?-68:-39,tilt?(heavy?-117:41):0,0,1],
        [start,7,-35,a,b,x,y,u,v,deg,0,1.5],
        [start+3,10,-34,a+4,b+3,x+4,y+(heavy?8:1),u+2,v+4,deg+(tilt?(heavy?23:-16):0),0,1.3],
        [reach-4,4,-32,6,-51,-3,-35,24,-40,ready[4],0,.7]
      ],k);
      const curl=band(0,3,reach-5,reach),slam=heavy?power:0;
      fx=round(mix(fx,3+n*.3,curl));
      fy-=round((10+7*power)*curl);
      bx=round(mix(bx,-29-7*slam,curl));
      by-=round((13+8*slam)*curl);
      kx=round(mix(stride,n+4,curl));ky=round(mix(-18,-39+slam*10,curl));
      rx=round(mix(-9,-8-slam*8,curl));ry=round(mix(-17,-19-12*slam,curl));
      if(river&&heavy) {
        fx=round(mix(fx,53,slam));fy=round(mix(fy,-33+10*ease((k-start)/4),slam));
        kx=round(mix(kx,31,slam));ky=round(mix(ky,-38,slam));kick=slam>.45;
      }
    } else {
      pose=keyPose(rig,end,keys,k);
      fx+=pose[10];
      if(river) {
        const swing=band(6,11,16,23), apex=band(11,16,17,21);
        fx=round(mix(fx,55-36*apex,swing));fy=round(mix(fy,-39-41*apex,swing));
        kx=round(mix(stride,34-15*apex,swing));ky=round(mix(-17,-46-17*apex,swing));
        bx=round(mix(bx,11,swing));kick=swing>.4;
      }
      if(lee||pan)by-=round(7*band(start,start+4,start+5,start+10));
    }
    const [,hx,hy,cx,cy,x,y,u,v,degrees,step,wind]=pose;
    if(parry)fx+=step;
    const rad=degrees*PI/180;
    const angle=rad>PI?rad-2*PI:rad;
    equipment(id,rig,cx,cy,hx,hy,t,wind,true);
    tails(id,rig,hx,hy,cx,cy,t,wind,false);
    leg(id,rig,true,hx,hy,rx??round((bx+hx)*.5+6),ry??round((by+hy)*.5+1),bx,by);
    leg(id,rig,false,hx,hy,kx??round((fx+hx)*.5+11),ky??round((fy+hy)*.5-3),fx,fy,kick);
    tails(id,rig,hx,hy,cx,cy,t,wind,true);
    const hand=(far,a,b)=>{
      const sx=cx+(far?rig.width:-rig.width),sy=cy+2;
      const dx=a-sx,dy=b-sy,d=hypot(dx,dy)||1;
      const arc=Math.sqrt(max(0,225-.25*d*d))*(dx<0?-1:1);
      const ex=round((sx+a)*.5-arc*dy/d),ey=round((sy+b)*.5+arc*dx/d);
      armSegment(id,rig,sx,sy,ex,ey,a,b,far,scar||zoe,flash,zoe);
    };
    hand(true,u,v);torso(id,rig,hx,hy,cx,cy);
    at(cx+4+round(wind),cy-1);face(id,rig,t,wind,false);
    hand(false,x,y);
    if(gesture) {
      orbitGestureLight(id,k,x,y,u,v,t,power);
    } else if(id==='leo') {
      firearm(id,x,y,angle,t,!air&&k>=start&&k<start+3,15,18,0);
    } else if(id==='seer'||id==='tony') {
      focusPalm(id,x+5,y-6,t,power);
      if(!air)focusPalm(id,u+5,v-6,t+1,power*.65);
    } else if(pan||id==='leoni') {
      saber(id,x,y,diver?rad:min(rad,Math.asin(clamp((-y-5)/(pan?51:38)))),flash,t,extension);
      if(diver&&flash>.15)chargeGlint(x+extension*cos(rad),y+extension*sin(rad),t,rig.glow,flash);
      if(parry&&flash>.2) {
        at(x,y);
        const a=axis(0,0,cos(rad),sin(rad));
        const n=pan?49:26;
        a(rig.glow[3],2,6,n+2,6,n-8,10,7,8);
        a(white,8,7,n-4,6,17,8);
      }
    } else if(zoe||scar) {
      const orb=zoe?pulse:atom;
      orb(x+5,y-7,t,power);
      if(!air&&power>.25)orb(u+5,v-8,t+1,power*.7);
    } else if(bow) {
      energyBow(u,min(v,-31),angle,t,0,true,id==='lily');
    } else if(sample||medic) {
      firearm(id,x,y,angle,t,sample&&!air&&k>=start&&k<start+3,5,6,0);
    } else if(kick) {
      at(fx,fy);
      path(gold[3],-9,-10,4,-11,9,-7,9,7,5,10,-6,9);
      line(lemon,7,-8,7,8);
    }
  }

  // A short pressurised tank, brass bands and a cutaway liquid gauge.
  // Its valve stays at (45,-50) while the nozzle is feeding projectiles.
  function sodaTank(x,y,k){
    if(k<7||k>81)return;
    const parked=k>=74;
    at(parked?18:x,parked?-15:y);
    const w=round(15*min(ease((k-6)/7),1-ease((k-77)/5)));
    if(w<2)return;
    const mid=17,lip=min(w,9);
    tile(ink,mid,1,w+3,w,4);
    tile(steel[2],mid,1,w+2,w-1,3);tile(aqua[1],mid,1,w,w-2,2);
    rect(aqua[2],mid-w,3,w*2,w-1);
    for(let h=1-w;h<w;h++){
      const level=round(3*sin(h*.46+k*.33));
      rect(aqua[3],mid+h,1+level,1,max(1,w-level-3));
      dot(aqua[5],mid+h,level);
    }
    if(w>=9){
      for(let j=0;j<9;j++){
        const dx=round(8*sin(j*3.4+.15*k)),dy=round(11-(k+3*j)%20);
        tile(aqua[4],mid+dx,dy,1);dot(white,mid+dx,dy-1);
      }
      rect(steel[5],mid-6,3-w,13,1);
      tile(ink,mid,1,7,7,4);tile(rose[2],mid,1,6,6,3);
      rect(white,mid-1,-3,3,9);rect(white,mid-4,0,9,3);
    }
    for(const s of [-1,1]){
      const z=mid+s*(w-1);
      tile(ink,z,1,4,w+1,2);tile(gold[2],z,1,3,w,2);
      tile(gold[3],z-1,1,1,w,1);rect(gold[5],z-2,1-lip,4,3);
      for(const h of [1-lip,1+lip]){tile(steel[1],z,h,1);dot(white,z,h)}
    }
    if(w>=8){
      const z=mid+w;
      tile(ink,z+5,1,6,7,2);rect(steel[3],z,1-5,10,11);
      rect(steel[5],z,-3,10,2);rect(steel[1],z,3,10,2);
      tile(ink,z+10,1,2,7,1);rect(aqua[k>=17&&k<=66?4:2],z+10,-4,2,11);
      tile(ink,mid,-w,5,3,2);rect(red[3],mid-4,-w-2,9,3);rect(white,mid-3,-w-2,4,1);
    }
  }

  function finale(id,p,f,rig) {
    const {lean,hips,width,stride,ready,glow:g}=rig;
    const lift=id==='seer'&&(f.variant||f.action?.def?.variant)==='mindLift';
    const soda=id==='tony'&&(f.variant||f.action?.def?.variant)==='sodaBurst';
    const [duration,keys]=lift?finales.mindLift:soda?finales.sodaBurst:finales[id];
    const k=round(f.action?.time??p*(duration-1)), t=k*.16;
    // The instant of the smoke step depends on where the ball made contact.
    const blink=id==='river'&&f.variant==='guard'&&f.action?.smokeAt<=k;
    const pose=blink?keyPose(rig,duration,[
      [f.action.smokeAt,8,-22,23,-37,38,-39,19,-42,0,10,1.9],
      [f.action.smokeAt+4,4,-27,13,-46,20,-40,32,-52,0,7,1.1],
      [max(58,f.action.smokeAt+6),1,-32,6,-53,13,-49,27,-54,0,4,.4]
    ],k):keyPose(rig,duration,keys,k);
    let [,hx,hy,cx,cy,x,y,u,v,degrees,step,wind]=pose;
    const leoni=id==='leoni';
    if(leoni&&f.variant==='miss') {
      [,hx,hy,cx,cy,x,y,u,v,degrees,step,wind]=keyPose(rig,29,[
        keys[2],[15,14,-17,35,-29,51,-17,53,-25,0,19,2],
        [22,2,-29,16,-48,12,-35,30,-44,0,7,.9]
      ],k);
    }
    const band=(a,b,c,d)=>ease((k-a)/(b-a))*(1-ease((k-c)/(d-c)));
    const flash=band(0,10,duration-16,duration-4);
    if(soda&&k>=18&&k<=66) {
      const recoil=round(2*sin((k-18)*PI/3));
      cx-=recoil;hx-=recoil;cy+=round(recoil*.6);v-=recoil;
    }
    const pan=id==='pan', medic=id==='nikolaos', river=id==='river', lee=id==='lee', scar=id==='scarlett7';
    const bow=id==='jessie'||id==='lily', sample=id==='sample', zoe=id==='zoe';
    const royalBurst=id==='leo'&&k>=12&&k<39&&(k-12)%4<2;
    if(royalBurst){x-=3;y--;u-=3;v-=2;degrees-=4;cx-=2;}
    const burst=pan&&k>=10&&k<=31;
    if(burst&&k%3===0) {x-=3;y-=2;degrees-=7;cx-=2;}
    const bowBack=u-x;
    if(bow&&Number.isFinite(f.aim)) {
      // Retain the keyed draw distances and recoil, but direct each
      // volley through the hand grip on the locked firing line.
      const weight=band(0,10,49,65);
      const [gripX,gripY]=aimPoint(30,-42,f.aim);
      const [pullX,pullY]=aimPoint(30-bowBack,-42,f.aim);
      x=round(mix(x,pullX,weight));y=round(mix(y,pullY,weight));
      u=round(mix(u,gripX,weight));v=round(mix(v,gripY,weight));
      degrees=mix(degrees,f.aim*180/PI,weight);
    }
    const rad=degrees*PI/180;
    let bx=-stride, by=-5, fx=stride-4+step, fy=-5;
    let kx=round((fx+hx)*.5+9),ky=round((hy+fy)*.5-2);
    let rx=round((hx+bx)*.5+6),ry=round((hy+by)*.5+2);
    let kick=false;
    if(leoni&&k>=18&&k<90&&f.variant!=='miss') {
      // Plant a foot to brake at each end, then reverse the stride while
      // keeping the hands on the collar through all six strokes.
      const speed=abs(sin(PI*(k-18)/12));
      const dir=(f.action?.haul?.travel||1)*(f.face||1);
      const stridePhase=(k-18)*PI/3;
      const shift=round(6*dir*speed),rise=round(speed*(5+3*abs(sin(stridePhase))));
      hx+=shift;hy-=rise;
      cx+=round(shift*.5);cy-=round(rise*.7);
      bx=round(mix(-26,hx-27*cos(stridePhase),speed));
      fx=round(mix(32,hx+27*cos(stridePhase),speed));
      by-=round(16*speed*max(0,dir*sin(stridePhase)));
      fy-=round(16*speed*max(0,-dir*sin(stridePhase)));
      kx=round((fx+hx)*.5+15);ky=round((hy+fy)*.5-5);
      rx=round((hx+bx)*.5+9);ry=round((hy+by)*.5-1);
      wind=dir*speed*1.8;
    }
    if(river&&!blink) {
      // Plant the support foot, wind the ankle behind the hip and then
      // follow the ball with the instep, preserving the full swing arc.
      const plant=band(2,9,27,35);
      const ankle=[[0,18,-5,21,-22],[5,-4,-6,6,-23],
        [11,-34,-15,-11,-21],[17,-48,-30,-29,-17],
        [20,-27,-11,-8,-21],[22,6,-27,3,-37],
        [24,39,-34,17,-40],[27,45,-52,23,-48],
        [30,25,-23,24,-39],[34,30,-5,24,-23]];
      if(k<34) {
        const n=ankle.findIndex(a=>a[0]>k),a=ankle[n-1],b=ankle[n];
        const q=ease((k-a[0])/(b[0]-a[0]));
        [,fx,fy,kx,ky]=a.map((z,i)=>round(mix(z,b[i],q)));
        bx=round(mix(bx,-9,plant));rx=round(mix(rx,-4,plant));
        kick=k>=21&&k<=30;
      }
      if(k>=34&&k<55) {
        const sprint=band(34,37,51,55),z=(k-34)*.48;
        fx=round(mix(fx,hx+30*cos(z),sprint));
        bx=round(mix(bx,hx-30*cos(z),sprint));
        fy-=round(max(0,15*sin(z))*sprint);by-=round(max(0,-15*sin(z))*sprint);
        kx=round((hx+fx)*.5+11);rx=round((hx+bx)*.5+8);
        ky=round((hy+fy)*.5-4);ry=round((hy+by)*.5-4);
      }
    }
    if(lee&&k>=21&&k<=40) {
      y=v=truckLift(k)+5;
      // The support knees flex outward as the suspension compresses.
      const bend=band(21,25,26,35);
      kx+=round(5*bend);rx-=round(10*bend);
      ry-=round(4*bend);
    }
    equipment(id,rig,cx,cy,hx,hy,t,wind,k<5||k>32);
    tails(id,rig,hx,hy,cx,cy,t,wind,false);
    leg(id,rig,true,hx,hy,rx,ry,bx,by);
    leg(id,rig,false,hx,hy,kx,ky,fx,fy,kick);
    if(kick) {
      at(fx,fy);
      poly(gold[2],-17,1,-5,-8,6,-12,10,1,6,11,-10,6,2,6,3,-5);
      rect(steel[3],1,-7,4,15);rect(gold[4],5,-8,2,15);
      path(lemon,-12,-7,5,-10,8,-2,6,8,-6,8);
    }
    tails(id,rig,hx,hy,cx,cy,t,wind,true);
    function arm(far,a,b) {
      const sx=cx+(far?width:-width),sy=cy+2;
      const dx=a-sx,dy=b-sy,d=hypot(dx,dy)||1;
      const arc=Math.sqrt(max(0,225-.25*d*d))*(dx<0?-1:1);
      const ex=round((sx+a)*.5-arc*dy/d),ey=round((sy+b)*.5+arc*dx/d);
      const hand=zoe||scar||id==='tony'||id==='seer'||(medic||sample)&&far&&k<25||
        (leoni&&(k<11||k>=94&&k<100||f.variant==='miss'));
      armSegment(id,rig,sx,sy,ex,ey,a,b,far,hand,flash,zoe);
      if(lee&&k>=17&&k<=43) {
        at(a,b);
        tile(steel[1],0,-2,8,3,2);
        rect(turquoise[3],-8,-5,17,2);
        rect(white,-7,-5,14,1);
        for(let j=0;j<3;j++)rect(steel[4],-7+j*3,-3,2,2);
      }
    }
    arm(true,u,v);
    torso(id,rig,hx,hy,cx,cy);
    at(cx+4+round(wind),cy-1);
    face(id,rig,t,wind,false);
    if(soda)sodaTank(x,y,k);
    arm(false,x,y);
    if(id==='leo') {
      const fire=royalBurst||k>=48&&k<51;
      firearm(id,x,y,rad,t,fire,18-floor(k/4),18,0);
      if(k>=40&&k<51)nova(x+30*cos(rad),y+30*sin(rad),gold,band(40,47,48,51),t);
    } else if(soda){
      if(k>=12&&k<=70)chargeGlint(x+43,y+1,t,aqua,band(12,18,66,70));
    } else if(id==='tony'||id==='seer') {
      focusPalm(id,x+5,y-6,t,flash);
      focusPalm(id,u+5,v-6,t+.8,flash);
      const power=id==='tony'?band(31,42,44,50):lift?band(17,32,42,48):band(17,32,35,41);
      if(power>0)nova((x+u)*.5,(y+v)*.5-11,g,power,t);
    } else if(id==='leoni') {
      if(k<5||k>=136)stealthKnife(x,y,rad,0,t);
      if(k>=10&&k<=94&&f.action?.haul) {
        at(x,y);
        span(ghost[2],0,0,u-x,v-y,3);
        line(ghost[4],0,0,u-x,v-y);
        tile(white,1,0,2);
      }
    } else if(pan) {
      if(k>=5&&k<=32) {
        firearm(id,x,y,rad,t,burst&&k%3!==0,32-k,27,0);
        if(burst) {
          at(x,y);
          for(let i=0;i<3;i++) {
            const q=(k+4*i)%11;
            line(gold[4],-3*q,-13-q*(9-q),2-3*q,-14-q*(9-q));
          }
        }
      } else {
        saber(id,x,y,rad,flash,t);
        if(k>=40&&k<=49) {
          at(x,y);
          const a=axis(0,0,cos(rad),sin(rad));
          for(const d of [-1,1]) {
            a(aqua[3],4,d*7,31,d*6,42,d*2,24,d*9);
            a(white,12,d*7,35,d*5,29,d*7);
          }
        }
      }
    } else if(zoe) {
      // Lift one seed from the palms. The detached field has its own
      // world-space clock after frame 14, including if Zoe gets hit.
      if(k>=4&&k<14)nova((x+u)/2,(y+v)/2-12,pink,.65*ease((k-4)/10),t);
      const grip=band(13,16,24,29)+band(36,48,50,55);
      if(grip>.32)for(const [a,b] of [[x,y],[u,v]])chargeGlint(a,b,t,pink,grip);
    } else if(sample) {
      const call=band(4,10,23,27);
      if(call>.05) {
        at(u,v-6);
        const d=round(6+call*7);
        path(lavender[4],0,-d,d,0,0,d,-d,0,0,-d);
        rect(g[3],-d-4,-1,d*2+9,2);
        line(white,0,-d-7,0,d+7);tile(white,0,0,3);
      }
      sidearm(x,y,rad,t,k>=30&&k<42,5,5,0);
      if(k>=29&&k<=43) {
        at(x,y);
        const a=axis(0,0,cos(rad),sin(rad));
        a(g[3],16,-8,53,-7,61,-5,53,-3,16,-2);
        a(white,16,-6,65,-5,16,-4);
      }
    } else if(bow) {
      const reef=id==='lily',light=reef?willow:ghost,finalShot=reef?48:47;
      const release=f.action?.def?.shots?.some(s=>k>=s.start&&k<s.start+3)??
        [12,17,22,27,32,finalShot].some(n=>k>=n&&k<n+3);
      const giant=band(32,42,49,59);
      energyBow(u,v,rad,t,clamp((bowBack-6)/21),release,reef);
      if(giant>.02) {
        at(u,v);
        const a=axis(0,0,cos(rad),sin(rad));
        const point=(l,r)=>[l*cos(rad)-r*sin(rad),l*sin(rad)+r*cos(rad)];
        for(const d of [-1,1]) {
          // Fold the lower wing just enough to clear the ground.
          const h=min(round(25+17*giant),d<0?42:floor((-v-3+19*sin(rad))/cos(rad)));
          a(light[2],8,0,16,d*14,-20,d*h,-9,d*19);
          a(light[3],11,d*5,13,d*15,-17,d*h,-4,d*22);
          path(ice,...point(7,0),...point(11,d*14),...point(-19,d*h));
          if(k<finalShot)line(white,...point(-19,d*h),x-u,y-v);
          const ribs=d<0?1:min(1,(-v-4)/36);
          for(let j=0;j<3;j++)line(light[4],...point(8-j*6,d*(24+j*6)*ribs),...point(16-j*6,d*(15+j*6)*ribs));
        }
        if(k<=finalShot+1) {
          const p=k>=finalShot?5:-bowBack;
          a(light[3],p,-3,18,-3,12,-9,36,0,12,9,18,3,p,3);
          a(white,p,-1,22,-2,18,-5,32,0,18,5,22,2,p,1);
        }
      }
    } else if(medic) {
      if(k>=5&&k<19) {
        at(u,v-6);
        tile(willow[1],0,0,9);tile(willow[3],0,0,8);
        rect(white,-2,-6,5,13);rect(white,-6,-2,13,5);
      }
      firearm(id,x,y,rad,t,[22,23,28,29,34,35,49,50,51].includes(k),60-k,60,0);
      if(k>=37&&k<58) {
        at(x,y);
        const a=axis(0,0,cos(rad),sin(rad));
        const h=round(5+band(37,47,50,58)*6);
        for(const d of [-1,1]) {
          a(steel[1],-8,d*5,0,d*h,29,d*h,34,d*4,4,d*4);
          a(silver[3],-5,d*5,0,d*h,27,d*h,22,d*7);
          a(willow[3],1,d*5,27,d*5,22,d*7,3,d*7);
          a(white,12,d*5,25,d*5,25,d*6,12,d*6);
        }
      }
    } else if(lee) {
      if(k>=20&&k<48) {
        for(const [a,b] of [[x,y],[u,v]]) {
          at(a,b);
          const h=round(6+6*abs(sin(k*.67)));
          path(turquoise[3],-7,-4,-12,h,-9,h+6);
          path(turquoise[4],7,-4,11,3,9,h,12,h+3);
          if(k>38)line(white,-6,1,-13,h+2);
        }
      }
    } else if(scar) {
      if(k<33||k>=55) {
        atom(x+5,y-9,t,flash);
        if(k>=10&&k<33)atom(u+4,v-8,t+1,flash);
      } else {
        const power=band(32,41,45,52);
        const tx=round((x+u)/2),ty=round((y+v)/2)-6;
        nova(tx,ty,gold,power,t);atom(tx,ty,t,1);
        at(tx,ty);
        for(let i=0;i<6;i++) {
          const a=i*PI/3+t;
          span(gold[4],cos(a)*8,sin(a)*8,cos(a)*23,sin(a)*23,3,0);
        }
      }
    }
  }
  // A reef-metal cutlass. The coral hand guard and the pearl at the
  // pommel repeat the colours of the bow on Lily's opposite wrist.
  function reefBlade(x,y,angle,t,sheen) {
    at(x,y);
    const a=axis(0,0,cos(angle),sin(angle));
    a(ink,-9,-2,6,-2,6,2,-9,2);
    a(bodyBrass[3],-8,-1,5,-1,5,1,-8,1);
    a(ink,4,-6,13,-6,16,-4,22,-3,31,-7,27,0,20,5,9,6,4,3);
    a(teal[2],5,-4,13,-5,16,-2,22,-2,30,-6,20,4,8,4);
    a(turquoise[3],5,-1,12,-4,19,-1,24,-2,29,-5,21,3,13,5,6,3);
    a(willow[5],8,2,16,2,24,-1,30,-6,26,0,20,4,12,5);
    a(bodyReef[1],6,-2,14,-1,20,0,10,1,7,0);
    a(willow[4],9,-3,11,-3,13,-1,11,0);
    a(ink,3,-11,9,-7,7,-1,11,7,3,10,5,4,3,0,5,-4);
    a(coral[2],4,-9,9,-6,6,-1,10,6,4,9,6,4,4,0,6,-4);
    a(coral[4],5,-8,8,-6,6,-2,7,-6);
    a(coral[4],5,2,8,4,8,6,6,7);
    a(gold[4],3,0,6,-3,8,0,6,2);
    a(white,4,0,6,-2,6,0);
    a(teal[4],-10,0,-8,-3,-6,0,-8,2);
    if(sheen>.3) {
      const u=round(16+6*sin(t*2));
      a(ice,u-5,2,u-1,1,u,-4,u+1,1,u+5,2,u+1,3,u,8,u-1,3);
    }
  }

  // Jessica carries the bow across her quiver until she draws. Its
  // resting transform is also the first pose of her horizontal shot.
  function fieldBow(cx,cy,t,wind) {
    return [round(cx-21-wind*3),round(cy+8+sin(t)),2.84+.07*sin(t)-.11*wind];
  }
  function shoulderBow(cx,cy,t,wind) {
    energyBow(...fieldBow(cx,cy,t,wind),t,0,true);
  }

  // Insulated grip, copper winding and a pair of live electrodes.
  // The tip of the arc is 29 pixels forward from the gripping hand.
  function teslaRod(x,y,a,tick,power=0) {
    at(x,y);
    const c=cos(a),s=sin(a),part=axis(0,0,c,s);
    part(ink,-10,-2,4,-2,7,-5,10,-5,12,-3,25,-3,27,0,25,3,12,3,10,5,7,5,4,2,-10,2);
    part(steel[2],-9,-1,7,-1,6,1,-9,1);
    part(gold[3],-10,-2,-7,-2,-7,2,-10,2);
    part(steel[4],6,-4,9,-4,9,4,6,4);
    part(ghost[3],9,-4,11,-4,11,4,9,4);
    part(steel[3],11,-2,25,-2,25,2,11,2);
    part(ice,11,-2,23,-2,24,-1,11,-1);
    for(let i=12;i<23;i+=4){
      part(gold[2],i,-3,i+2,-3,i+3,3,i+1,3);
      part(gold[4],i,-3,i+1,-3,i+2,0,i+1,0);
    }
    for(const dir of [-1,1]){
      part(ink,22,dir*2,25,dir*6,31,dir*5,31,dir*2,28,dir*2,24,0);
      part(steel[4],23,dir*2,26,dir*5,30,dir*4,29,dir*3,26,dir*3);
      part(gold[3],27,dir*3,30,dir*2,30,dir*5,27,dir*5);
      part(white,28,dir*2,30,dir*2,30,dir*4);
      const z=sin(.78*tick+dir*2),b=round(4+z+power*3);
      part(ghost[2],10,dir*3,16,dir*b,19,dir*3,25,dir*5,20,dir,15,dir*(b-2));
      part(aqua[4],10,dir*3,16,dir*b,19,dir*3,26,dir*4,19,dir*2,16,dir*(b-1));
      if(power>.25) {
        const reach=30+power*(4+3*z);
        part(ghost[3],26,dir*2,reach,dir*b,reach-2,dir*3,reach+4,dir*6,reach,dir,reach-1,dir*3);
      }
    }
    at(x+29*c,y+29*s);
    tile(ghost[3],0,0,2);
    const j=sin(tick*.89)>.1?1:-1;
    path(white,round(s*4),-round(c*4),j,0,-j,1,-round(s*4),round(c*4));
    if(power>.5){line(ice,-4,0,4,0);line(white,0,-5,0,5);}
    at(x,y);
    tile(ink,0,0,4,4,2);tile(black[2],0,0,3);
    for(const d of [-2,0,2])line(steel[3],0,d,3,d);
    line(black[4],-2,-3,1,-3);
  }

  const rodReady=[0,0,-32,2,-54,9,-42,21,-45,-45,0,.08];
  function teslaPose(f,time) {
    const def=f.action?.def,h=def?.hits?.[0],route=f.route;
    const lift=route==='JJ'||route==='KJ'||route==='JKJ'||f.variant==='rising';
    const smash=route==='JJJ'||route==='AK';
    const straight=route==='JK'||route==='KJJ';
    const start=h?.start??(smash||straight?7:5),end=(def?.length??start+14)-1;
    const reach=h?.reach??(smash||straight?58:52);
    const air=f.variant==='air'||route==='AJ'||route==='AK'||(f.y<303&&!f.platform);
    const k=time<start?10*time/start:10+18*(time-start)/max(1,end-start);
    const wrist=reach-29,height=air?-33:lift?-38:smash?-45:-42;
    const ready=lift||smash||straight?[0,4,-31,10,-52,17,-42,9,-36,-11,6,.49]:rodReady;
    const keys=lift?[
      [5,-5,-26,-6,-45,-8,-26,19,-46,32,0,.48],
      [8,2,-28,7,-46,10,-29,9,-42,19,5,1.06],
      [10,7,-31,13,-51,wrist,height,5,-38,0,11,1.3],
      [14,9,-38,16,-59,wrist+9,-52,-2,-39,-56,11,1.28],
      [18,6,-37,10,-59,23,-59,7,-41,-101,9,.99],
      [23,2,-34,5,-55,17,-45,16,-39,-58,3,.35]
    ]:smash?[
      [4,-5,-34,-7,-57,-19,-62,18,-43,-138,1,.65],
      [7,-2,-37,1,-59,-6,-82,23,-47,-76,6,1.05],
      [9,5,-33,12,-53,21,-66,14,-39,-37,10,1.28],
      [10,9,-30,17,-47,wrist,height,3,-35,0,13,1.6],
      [13,12,-25,24,-41,32,-29,1,-36,48,14,1.76],
      [18,10,-27,18,-45,23,-26,7,-36,29,13,1.08],
      [23,4,-31,6,-52,11,-36,18,-46,-12,5,.38]
    ]:straight?[
      [4,-5,-32,-7,-52,-14,-39,18,-47,-15,0,.61],
      [8,1,-30,6,-50,4,-40,18,-38,-4,5,.93],
      [10,10,-29,19,-47,wrist,height,10,-37,0,13,1.33],
      [13,11,-28,20,-46,wrist+1,height+1,9,-37,3,13,1.48],
      [19,4,-32,9,-53,10,-37,17,-39,12,9,.78]
    ]:[
      [4,-4,-32,-5,-53,-13,-53,17,-43,-113,-2,.65],
      [7,0,-33,4,-54,4,-63,16,-39,-65,4,1.08],
      [10,6,-30,11,-49,wrist,height,5,-39,0,9,1.24],
      [13,8,-29,15,-47,24,-35,3,-41,33,9,1.32],
      [19,5,-31,9,-50,19,-36,13,-42,15,6,.61]
    ];
    return shearPose(ready,[...keys,[28,...rodReady.slice(1)]],k,28);
  }
  window.teslaTip=(f,k=f.action?.time??0)=>{
    const pose=teslaPose(f,k),x0=round(pose[5]),y0=round(pose[6]),angle=pose[9]*PI/180;
    return {x0,y0,angle,x:round(x0+29*cos(angle)),y:round(y0+29*sin(angle))};
  };
  // The release always uses the horizontal ray through (30, -42).
  // The off hand takes the bow over her shoulder, then the near palm
  // draws the nock to her cheek. An angled L still uses manual aim.
  function railStance(f,k,t) {
    const a=f.action,d=a?.def,holding=f.variant==='charge';
    const charge=clamp(a?.charge??f.charge??0);
    const tier=d?.tier??(charge>=2/3?3:charge>=1/3?2:1);
    const start=d?.shots?.[0]?.start??7,end=(d?.length??29)-1;
    const fired=!holding&&k>=start;
    const recoil=fired?sin(clamp((k-start)/6)*PI):0;
    const lower=fired?ease((k-start-5)/max(end-start-5,1)):0;
    const raise=ease(charge*5+(holding?0:k/5))*(1-lower);
    const pull=(.26+.74*charge)*raise;
    const wind=.09+raise*(.33+charge*.23+recoil*.72);
    const hx=round(-3*raise-3*recoil),hy=round(-32+3*pull+recoil);
    const cx=round(hx+2-3*raise-3*recoil),cy=hy-22;
    const [bx,by,br]=fieldBow(cx,cy,t,wind);
    const aBow=shearPose([0,bx,by,br],[
      [.22,bx-1,cy-11,2.51],[.48,cx+1,cy-26,1.52],[.73,22,cy-11,.53],
      [1,30-3*recoil,-42-3*recoil,-.14*recoil]
    ],raise,1);
    const [,fx,fy,alpha]=aBow;
    const nock=round(6+21*pull);
    const x=round(fired?mix(fx-nock,fx-6,ease((k-start-2)/5)):fx-nock);
    const y=round(fy+2*recoil);
    const lead=shearPose([0,9,-42],[
      [.22,bx+3,cy-7],[.48,cx-7,cy-16],[.73,6,-45],[1,x,y]
    ],raise,1);
    const palm=shearPose([0,22,-44],[
      [.22,15,-41],[.48,14,-58],[.73,fx,fy],[1,fx,fy]
    ],raise,1);
    return {frame:[0,hx,hy,cx,cy,lead[1],lead[2],palm[1],palm[2],0,6*raise,wind],
      bx:round(fx),by:round(fy),alpha,raise,pull,nock,tier,fired,charge};
  }
  function chargedBow(bow,t) {
    const {bx,by,alpha,raise,pull,nock,tier,fired,charge}=bow;
    energyBow(bx,by,alpha,t,fired?0:pull,true);
    if(fired||raise<.9)return;
    at(bx,by);
    const a=axis(0,0,cos(alpha),sin(alpha));
    for(let i=0;i<tier;i++){
      const h=(i-(tier-1)/2)*10;
      const light=tier===3?ice:aqua[4];
      a(ghost[1],-nock,h-1,14,h-1,14,h+2,-nock,h+2);
      a(ghost[3],-nock,h-1,14,h-1,14,h+1,-nock,h+1);
      a(white,-nock,h,16,h,16,h+1,-nock,h+1);
      a(ghost[2],10,h-4,22,h,10,h+5,13,h);
      a(light,13,h-3,21,h,13,h+3,15,h);
      a(white,14,h-1,22,h,14,h+1);
      for(const s of [-1,1])a(light,-nock,h+s*4,-nock+5,h,-nock+1,h);
    }
    chargeGlint(bx+19,by,t,ghost,charge);
  }
  function jessieWeaponRig(pose,tick,p,f,rig,rail) {
    const d=f.action?.def,t=tick*PI*2/rig.breath;
    const time=f.action?.time??round(p*((d?.length??(rail?29:18))-1));
    const bow=rail&&railStance(f,time,t);
    const frame=bow?bow.frame:teslaPose(f,time);
    const [,hx,hy,cx,cy,x,y,u,v,,step]=frame.map(round),wind=frame[11];
    const air=f.variant==='air'||f.route==='AJ'||f.route==='AK'||(f.y<303&&!f.platform);
    const hit=d?.hits?.[0]?.start??5,power=rail?0:1-ease(abs(time-hit)/6);
    const trail=air?-24:-rig.stride,lead=air?10:rig.stride-4+step;
    const id='jessie';
    if(!rail)shoulderBow(cx,cy,t,wind);
    equipment(id,rig,cx,cy,hx,hy,t,wind,true);
    if(bow&&bow.raise<.69)chargedBow(bow,t);
    tails(id,rig,hx,hy,cx,cy,t,wind,false);
    leg(id,rig,true,hx,hy,round((trail+hx)/2+3),round(hy*.5-(air?10:1)),trail,air?-16:-5);
    leg(id,rig,false,hx,hy,round((lead+hx)/2+(air?16:9)),round(hy*.5-(air?15:5)),lead,air?-17:-5);
    tails(id,rig,hx,hy,cx,cy,t,wind,true);
    const arm=(far,a,b)=>{
      const sx=cx+(far?rig.width:-rig.width)+round(power*(far?-4:5)),sy=cy+2;
      const dx=a-sx,dy=b-sy,dist=max(1,hypot(dx,dy));
      const bend=2*ease((dx+dy*(far?-.55:.65)+8)/16)-1;
      const radius=Math.sqrt(max(0,196-dist*dist*.25));
      const ex=round((sx+a)*.5-radius*dy*bend/dist);
      const ey=round((sy+b)*.5+radius*(dx*bend/dist+.55*(1-abs(bend))));
      armSegment(id,rig,sx,sy,ex,ey,a,b,far,false,0);
    };
    arm(true,u,v);
    torso(id,rig,hx,hy,cx,cy);
    const high=y<cy-2;
    if(high)arm(false,x,y);
    at(cx+4,cy-1);face(id,rig,t,wind,false);
    if(!high)arm(false,x,y);
    if(bow) {
      if(bow.raise>=.69)chargedBow(bow,t);
    } else teslaRod(x,y,frame[9]*PI/180,tick,power);
  }

  // Wrist and collar keys for close combat. Frame 5 is the loaded pose,
  // 10 is the live contact. Coordinates are aligned to the actual hitbox.
  function closeStrike(id,pose,tick,p,f,rig) {
    const leo=id==='leo',lily=id==='lily',heavy=pose==='heavy';
    const def=f.action?.def,hit=def?.hits?.[0],reach=hit?.reach??rig.reach[heavy?1:0];
    const start=hit?.start??(leo?9:heavy?10:5),end=(def?.length??(leo?27:heavy?30:19))-1;
    const time=f.action?.time??p*end,held=f.variant==='charge';
    const load=ease((f.charge||0)*4);
    const k=held?5*load:time<start?max(load*5,10*time/start):10+18*(time-start)/(end-start);
    const t=tick*2*PI/rig.breath;
    const reverse=f.variant==='cross'||f.variant==='rising';
    const air=f.variant==='air'||f.route==='AJ'||f.route==='AK'||f.y<303&&!f.platform;
    const power=ease(k/8)*(1-ease((k-14)/14));
    let keys;
    if(leo) {
      // Tighten the stance, tuck the rifle at the hip and throw the
      // weight into the forehead. The heels catch up after contact.
      const front=reach-25;
      keys=[
        [5,-6,-30,-10,-49,-9,-33,15,-37,24,-2,.5],
        [7,0,-31,8,-52,-6,-30,24,-34,30,6,1],
        [10,14,-28,front,-40,-4,-31,front+3,-21,10,15,1.6],
        [13,17,-27,front,-40,1,-29,front+4,-22,11,16,1.3],
        [17,10,-30,17,-50,7,-33,33,-39,7,13,.9],
        [22,3,-34,7,-56,11,-39,28,-40,-17,5,.3]
      ];
    } else if(lily) {
      // Draw the bow arm back to clear a broad cut with the near hand.
      const u=reach-30;
      keys=heavy?[
        [5,-4,-34,-9,-56,-28,-69,9,-40,-128,-3,.5],
        [8,2,-39,9,-61,5,-82,8,-37,-44,5,1.2],
        [10,9,-32,19,-50,u,-40,1,-36,7,12,1.7],
        [14,13,-29,21,-46,u+1,-33,0,-34,54,14,1.4],
        [19,8,-32,16,-50,21,-35,8,-31,42,10,.85],
        [24,3,-36,5,-56,12,-45,23,-38,4,4,.35]
      ]:[
        [5,-3,-35,-4,-56,-14,reverse?-69:-34,13,-37,reverse?-64:42,-1,.4],
        [10,6,-35,13,-55,u,-42,3,-35,reverse?17:-5,7,1.25],
        [14,8,-34,17,-54,u+10,reverse?-36:-49,-1,-34,reverse?46:-44,10,1.05],
        [20,4,-37,10,-57,16,reverse?-41:-49,13,-35,reverse?22:-31,6,.6]
      ];
    } else {
      const u=reach-28;
      // The KJK finisher still strikes with the bow held in both hands.
      keys=heavy?[
        [5,-4,-35,-3,-59,-10,-81,18,-84,68,-3,.6],
        [8,0,-35,6,-58,16,-72,27,-77,86,5,1.25],
        [10,9,-28,16,-46,u-10,-36,u,-39,102,11,1.7],
        [14,11,-26,19,-44,u-8,-29,u,-32,148,13,1.4],
        [20,6,-28,12,-49,16,-35,28,-33,62,8,.65],
        [24,2,-31,6,-52,12,-41,29,-36,10,4,.35]
      ]:reverse?[
        [5,-3,-29,-4,-49,6,-31,15,-33,-19,0,.45],
        [10,5,-33,12,-53,u-6,-39,u,-39,-91,6,1.1],
        [14,7,-35,14,-56,u+1,-51,u+8,-53,-119,8,1.3],
        [21,3,-33,7,-54,11,-44,29,-44,-40,5,.45]
      ]:[
        [5,-3,-30,-4,-51,-3,-35,18,-36,13,0,.45],
        [10,6,-30,12,-50,reach-22,-36,reach-10,-43,0,7,1.15],
        [14,8,-30,15,-50,reach-18,-39,reach-9,-45,9,10,1.25],
        [20,4,-31,8,-52,14,-39,31,-39,17,5,.45]
      ];
    }
    const [,hx,hy,cx,cy,x,y,u,v,angle,step,wind]=keyPose(rig,29,keys,k);
    const pitch=angle*PI/180,feet=rig.stride;
    const land=air?power:0,front=feet-4+step,back=-feet+round(power*4);
    equipment(id,rig,cx,cy,hx,hy,t,wind,true);
    tails(id,rig,hx,hy,cx,cy,t,wind,false);
    leg(id,rig,true,hx,hy,round((back+hx)*.5+5),round(hy*.5-2),back,-5-round(land*14));
    leg(id,rig,false,hx,hy,round((front+hx)*.5+9),round(hy*.5-6-land*10),front,-5-round(land*9));
    tails(id,rig,hx,hy,cx,cy,t,wind,true);
    function hand(far,a,b) {
      const sx=cx+(far?rig.width:-rig.width),sy=cy+2;
      const dx=a-sx,dy=b-sy,d=hypot(dx,dy)||1;
      const bend=Math.sqrt(max(0,196-.25*d*d))*(dx<0?-1:1);
      armSegment(id,rig,sx,sy,round((sx+a)*.5-bend*dy/d),round((sy+b)*.5+bend*dx/d),a,b,far,false,0);
    }
    hand(true,u,v);
    if(lily)energyBow(u,v,-power*.9,t,0,true,true);
    torso(id,rig,hx,hy,cx,cy);
    if(id==='jessie')energyBow(u,v,pitch,t,0,true);
    const lean=ease((k-5)/5)*(1-ease((k-13)/8));
    if(leo)tiltedHead(id,rig,cx+4,cy-1,t,wind,lean*.97-.16*ease(k/5)*(1-lean)*(1-ease((k-12)/10)),false);
    else {at(cx+4,cy-1);face(id,rig,t,wind,false);}
    hand(false,x,y);
    const shine=heavy?heavyCoil(f):0;
    if(leo) {
      regentRifle(x,y,pitch,t,false,f.ammo,f.mag,0);
      chargeGlint(cx+13,cy-21,t,gold,shine);
    } else if(lily) {
      reefBlade(x,y,pitch,t,power);
      chargeGlint(x+29*cos(pitch),y+29*sin(pitch),t,willow,shine);
    } else {
      chargeGlint(u-8*cos(pitch)+27*sin(pitch),v-8*sin(pitch)-27*cos(pitch),t,ghost,shine);
    }
  }

  const strikes=['light','heavy','special'];
  const controls={
    leo:'shot',tony:'cast',seer:'cast',leoni:'drive',lily:'shot',james:'drive',
    pan:'drive',zoe:'cast',river:'drive',x:'sweep',lee:'drive',sample:'shot',
    jessie:'shot',scarlett7:'cast',nikolaos:'shot'
  };
  function timing(id,stage,p,variant,def) {
    // Anticipation and follow-through have separate envelopes. Strikes
    // arrive at the relevant combat window, then recover on a longer curve.
    if(stage<0) return [0,0,0];
    const heavy=stage===1;
    const fallback=variant==='rapid' ? .23:stage===0 ? .29:heavy ? .35:
      ({sample:.26,nikolaos:.27,lee:.37}[id]||.34);
    const salvo=(id==='sample'||id==='nikolaos')&&variant==='shot';
    const cues=def?[...(def.hits||[]),...(def.shots||[])].map(move=>move.start/(def.length-1)):[];
    const start=cues.length?max(.10,min(...cues)):fallback;
    const end=max(variant==='rapid'||salvo ? .70:stage===2 ? .57:.5,...cues);
    const coil=ease(p/(start*.56))*(1-ease((p-.54*start)/(.46*start)));
    const extend=ease((p-start*.53)/(start*.47))*(1-ease((p-end)/(1-end)));
    const release=ease((p-start)/.32)*(1-ease((p-.67)/.33));
    return [coil,extend,release];
  }
  // Hold the loaded stance into the first frames of the released strike.
  // Derive the hand-off from the move so short shots never miss their cue.
  function heavyCoil(f) {
    if(f.route!=='K'||!f.charge)return 0;
    const hold=ease(f.charge*4)*(.73+.27*f.charge);
    if(f.variant==='charge')return hold;
    if(!f.action?.charge)return 0;
    const {time,def}=f.action,at=def.hits?.[0]?.start??def.shots?.[0]?.start??7;
    return hold*(1-ease(time/at));
  }

  function chargeGlint(x,y,t,pal,amount) {
    if(amount<.32)return;
    at(x,y);
    const a=round(amount*4),r=round(4+amount*4);
    for(let j=0;j<3;j++){
      const p=t*2.5+j*PI*2/3;
      line(pal[3],round(r*cos(p)),round(r*sin(p)),round((r+a)*cos(p)),round((r+a)*sin(p)));
      dot(white,round(r*cos(p)),round(r*sin(p)));
    }
    line(pal[4],-a,0,a,0);line(white,0,-a,0,a);
    if(amount>.95)tile(white,0,0,1);
  }
  // Yang Shiyuan. The dress, ribbons and shears share the arena pixel grid.
  const night=ramp('09081d 151235 282058 443487 6857bc 9786f8 c4bbff');
  const silk=ramp('151239 3b3879 6467ac 959ddf bbcaff e2f4ff ffffff');
  const rose=ramp('370831 7b113f c41445 f33359 ff788c ffc4b3');
  const doll=ramp('4b234d 8a4770 c77790 f3a3ac ffcaba ffe4d8 fff3e4');
  const yangInk={
    ...night,a:doll[0],b:doll[1],c:doll[2],d:doll[3],e:doll[4],f:doll[5],g:doll[6],
    r:rose[2],R:rose[3],s:rose[4],v:night[5],w:white,A:silk[2],B:silk[3],C:silk[4],D:silk[5],E:silk[6]
  };
  const yangHead=[
    '.........DD..DDD..........',
    '......DDEECDDEECDDD.......',
    '....DEECDECBEEDBEDBCDD....',
    '...DEDDCDECBDDDBDDACDCB...',
    '..EDDCDACCCBBBBBCCAABCCB..',
    '..EDCAABBCDDDDDDDDBAABCB..',
    '.DEDAACDDCBA22222ACDBACDB.',
    '.DCABCDB211000000112ABCDB.',
    '.DBACB1000121000000112ABA.',
    '..BCB110012100001001112A..',
    '...B11001231000100001221..',
    '...210012320001100b001311.',
    '..210012401001110BCC01231.',
    '..11203404102211dBBrB0111.',
    '..12212502103210eCCBC0112.',
    '...1210211012101edcbb0112.',
    'dca012101101101dcbbd01121.',
    '.edb01100000110ee0000012..',
    '..cce011ew0w001efw0v0112..',
    '...ba101dw0R011gef41e112..',
    '....11012dRRde012fdd021...',
    '...2121102ddefe11gfe01....',
    '..21001110eeeffffeff1.....',
    '....011210abdeffaaef1.....',
    '...1210121aabbeeeef1.......',
    '.....10.10....aaaa........'
  ].map(row=>Array.from(row,c=>yangInk[c]));
  function yangFace(cx,cy,t,wind,hurt) {
    at(cx,cy);
    const flutter=round(2*sin(t*1.6)+5*wind);
    // Short side tails, narrow wired ribbon loops and a cross earring.
    for(const side of [-1,1]) {
      const x=side*10,y=-14;
      const tip=x+side*7-flutter, end=-6-round(4*wind+sin(t+side));
      poly(night[0],x,y-3,x+side*5,y,x+side*4,end-2,tip,end,x,end-1,x-side*3,end+1);
      path(night[3],x,y-2,x+side*4,y,x+side*4,end-3,tip,end);
      path(rose[1],x,y,x+side*7,y-2,x+side*5,y+4,x,y);
      path(rose[3],x,y,x+side*6,y-2,x+side*5,y+1);
      path(rose[2],x,y,tip,end-1,tip-side*2,end+4);
      tile(rose[2],x,y,2);dot(rose[4],x,y-1);
    }
    for(let j=0;j<yangHead.length;j++) {
      const row=yangHead[j];
      for(let i=0;i<row.length;i++)if(row[i])dot(row[i],i-13,j-25);
    }
    line(night[4],-9,-15,-6,-12);line(night[4],-9,-12,-6,-15);
    dot(night[6],-9,-15);dot(night[6],-6,-15);
    line(silk[2],-12,-7,-12,-1);line(silk[4],-14,-4,-10,-4);dot(white,-12,-6);
    if(hurt) {
      rect(doll[4],-5,-8,4,3);rect(doll[4],5,-8,3,3);
      line(ink,-5,-7,-2,-6);line(ink,5,-6,7,-7);rect(doll[4],-4,-5,3,1);
    }
    if(worn)fitting('head',cx,cy-7);
  }

  function yangLeg(hx,hy,fx,fy,lift,back) {
    at(0,0);
    const x=round((hx+fx)*.5+4+lift*.7),y=round((hy+fy)*.5-lift*.5);
    const k=back?0:1;
    limb(hx,hy,x,y,5,3,night,back);
    limb(x,y,fx,fy,4,3,silk,back);
    const d=hypot(fx-x,fy-y),boot=axis(x,y,fx,fy);
    boot(silk[k+3],1,-3,d,-2,d,1,6,3);
    boot(silk[k+5],2,-2,d-1,-2,d-3,0,4,0);
    if(!back) {
      boot(night[2],2,3,4,3,d,-2,d-2,-2);
      boot(night[2],2,-3,4,-3,d,2,d-2,2);
      tile(rose[2],x,y+2,2);dot(rose[4],x,y+1);
    }
    at(fx,fy);
    poly(ink,-4,-2,3,-3,5,0,9,1,10,5,-4,5);
    poly(night[k+1],-3,-1,2,-2,4,1,8,2,8,3,-3,3);
    path(gold[k+2],-2,-1,1,-2,4,1);
    line(silk[k+3],5,1,8,2);
    if(worn)greaves(x,y,fx,fy);
  }

  function yangDress(hx,hy,cx,cy,t,wind,lift) {
    const p=silk, m=night;
    at(hx,hy);
    const x=-21-round(14*wind+2*sin(t)),y=18-round(11*wind+2*sin(t*1.4));
    const edge=19+round(lift*.5), hem=min(-hy-4,19-round(lift*.7+wind*4));
    // Plum overskirt and scalloped ivory apron.
    poly(ink,-7,-6,7,-6,edge,hem-3,edge-2,hem+1,6,hem+4,-10,hem+4,x,y+2,x+3,y-7);
    poly(m[3],-7,-5,7,-5,edge-1,hem-2,edge-3,hem,-2,hem+3,x+1,y+1,x+5,y-7);
    poly(m[4],-7,-4,-1,-1,-9,hem+1,x+2,y,x+9,y-9);
    poly(m[2],-5,-3,x+10,y-4,x+3,y+1,-5,hem+2,4,8);
    path(m[5],-8,-2,x+7,y-8,x+2,y);
    path(ivory[2],x+2,y+1,-7,hem+2,5,hem+2,edge-2,hem);
    const left=round(x*.66), h=hem-2;
    poly(m[1],-4,-3,7,-4,edge,h-2,4,h+2,left,h,-7,5);
    poly(p[3],-3,-3,7,-4,edge-1,h-3,6,h+1,left+1,h-1);
    poly(p[5],2,-3,7,-3,edge-2,h-4,9,h-1,0,h-1);
    poly(p[4],1,-3,-1,h-1,left+2,h-2);
    poly(p[6],5,0,10,h-2,5,h-1);
    for(let j=0;j<7;j++) {
      const xx=round(mix(left+2,edge-3,j/6)),yy=h-round(2*(j/3-1)**2);
      tile(p[2],xx,yy,2,2);tile(p[5],xx,yy-1,2,1);dot(p[6],xx,yy+1);
      if(j%2){line(m[4],xx-1,yy-2,xx+1,yy);line(m[4],xx-1,yy,xx+1,yy-2);}
    }
    path(m[1],0,-2,-1,h-9,-3,h-5);
    for(let i=1;i<h-5;i+=3)tile(rose[i%2+1],-round(i*.16),i,1,2);
    tile(rose[2],-3,h-5,1,2);dot(rose[4],-3,h-6);
    tile(rose[1],11,h-6,2);tile(rose[3],11,h-7,1);line(teal[2],9,h-4,13,h-5);
    at(0,0);
    limb(hx,hy-3,cx,cy+2,6,8,m,false);
    span(m[1],hx+1,hy-4,cx+4,cy+2,5,6);
    span(rose[1],hx+2,hy-7,cx+4,cy+3,1,2);
    line(rose[3],hx+2,hy-8,cx+4,cy+4);
    at(hx,hy);
    rect(m[0],-7,-6,15,4);line(ivory[2],-7,-3,7,-3);
    tile(gold[3],1,-4,2);tile(rose[2],1,-4,1);dot(lemon,1,-5);
    at(cx,cy);
    for(const s of [-1,1]) {
      for(let j=0;j<3;j++) {
        const x=s*(9-j*2),y=j*4;
        tile(p[2],x,y,3,4);tile(p[4],x,y-1,3,3);
        path(p[6],x-2,y,x,y-3,x+2,y-2);
      }
    }
    poly(m[0],-4,0,4,2,10,-1,9,6,4,4,-3,6);
    tile(rose[2],4,3,1);dot(lemon,4,2);
    if(worn)fitting('body',mix(cx,hx,.4),mix(cy,hy,.4));
  }

  function yangArm(cx,cy,x,y,far,bend=1) {
    at(0,0);
    const sx=cx+(far?7:-7),sy=cy+3,dx=x-sx,dy=y-sy;
    const d=hypot(dx,dy)||1, arc=bend*Math.sqrt(max(0,14*14-d*d*.25));
    const ex=round((sx+x)/2-arc*dy/d),ey=round((sy+y)/2+arc*dx/d);
    limb(sx,sy,ex,ey,4,3,night,far);
    const band=axis(sx,sy,ex,ey);
    band(rose[1],4,-4,7,-4,9,4,6,4);
    band(ivory[2],4,-4,5,-4,7,4,6,4);
    if(!far) {
      tile(silk[3],sx,sy-2,4,3);tile(silk[5],sx,sy-3,4,2);
      line(ink,sx-1,sy-4,sx+1,sy-2);line(ink,sx+1,sy-4,sx-1,sy-2);
    }
    limb(ex,ey,x,y,4,2,silk,far);
    const glove=axis(ex,ey,x,y),n=hypot(x-ex,y-ey);
    glove(silk[far?3:5],0,-3,n-3,-2,n-3,2,0,2);
    glove(silk[far?4:6],0,-3,n-5,-2,n-4,-1,1,-1);
    glove(night[2],n-6,-3,n-3,-3,n-3,3,n-6,3);
    if((worn||costume)&&!far)fitting('arms',sx,sy);
  }

  // Both blades turn about one rivet. The handles are on the extensions
  // of the same axes, so the two hands can track them through every cut.
  function shearBlade(x,y,angle,side,flash,size=1) {
    at(x,y);
    const blade=axis(0,0,cos(angle),sin(angle)),s=side,p=silk;
    const a=size===1?blade:(c,...v)=>blade(c,...v.map(n=>n*size));
    const point=(l,r)=>[size*(l*cos(angle)-r*sin(angle)),size*(l*sin(angle)+r*cos(angle))];
    const loop=[point(0,0),point(-8,-7*s),point(-14,-9*s),point(-19,-6*s),
      point(-18,-2*s),point(-14,0),point(-7,0),point(0,0)].flat();
    for(let i=2;i<loop.length;i+=2)span(ink,loop[i-2],loop[i-1],loop[i],loop[i+1],1.3);
    path(p[3],...loop);
    path(gold[4],...loop.slice(4,10));
    a(ink,-1,1*s,4,7*s,16,8*s,27,6*s,37,0,12,-2*s,2,-2*s);
    a(p[2],0,0,5,6*s,16,7*s,27,5*s,35,0,12,-s,2,-s);
    a(p[s<0?4:3],2,0,7,5*s,16,6*s,26,4*s,35,0,14,s);
    a(p[s<0?5:4],2,0,8,4*s,18,5*s,33,0,14,s);
    a(p[6],3,0,12,-s,36,0,12,s);
    a(p[6],8,4*s,12,5*s,19,s,16,s);
    a(p[5],18,5*s,20,5*s,25,s,23,s);
    if(flash) {
      a(ice,1,0,6,4*s,25,4*s,39,0,10,-s);
      a(white,3,0,13,2*s,40,0,13,-s);
    }
  }

  // Keyframes: frame, hips x/y, forward lean, grip x/y, blade pitch,
  // half opening angle, step. Close the cutting edges on the hit frames.
  const shearMoves={
    special:[
      [5,-5,-32,-3,4,-31,-74,28,-3],
      [9,6,-34,6,19,-45,6,0,8],
      [13,3,-30,1,10,-29,-11,34,5],
      [17,9,-35,8,25,-41,-5,0,13],
      [22,10,-31,8,26,-37,12,2,12],
      [27,3,-37,1,16,-44,-29,8,5]
    ],
    launcher:[
      [5,-6,-27,-4,3,-24,7,19,-3],
      [8,2,-25,7,18,-22,1,24,7],
      [10,8,-31,10,26,-32,-12,0,10],
      [13,6,-42,7,22,-56,-62,1,9],
      [16,2,-44,-4,13,-67,-92,8,6],
      [21,-2,-40,-2,14,-51,-64,12,3]
    ],
    // Close the blades and fold the rivet into the stone at her waist.
    stow:[
      [3,-2,-36,0,10,-37,-16,0,2],
      [7,-3,-35,-2,-13,-39,0,0,4],
      [87,-3,-35,-2,-13,-39,0,0,4],
      [91,0,-37,3,13,-39,-19,0,2]
    ],
    win:[
      [7,1,-34,5,17,-32,13,3,4],
      [14,-1,-41,-3,20,-54,-63,20,0],
      [22,-2,-39,-2,19,-39,-85,0,-6],
      [30,1,-34,6,14,-30,-69,0,-6],
      [36,1,-34,6,14,-30,-69,0,-6]
    ]
  };
  function shearPose(ready,keys,k,end) {
    let from=ready;
    for(const to of keys) {
      if(k<to[0])return shearTween(from,to,(k-from[0])/(to[0]-from[0]));
      from=to;
    }
    return from[0]===end?from:shearTween(from,ready,(k-from[0])/(end-from[0]));
  }
  function shearTween(a,b,u) {
    const v=mix(clamp(u),ease(u),.75);
    return a.map((x,i)=>mix(x,b[i],v));
  }

  function yangMove(pose,p,f,ready) {
    const def=f.action?.def, route=f.route, variant=f.variant;
    if(pose==='win')return shearPose(ready,shearMoves.win,36*p,36);
    if(pose==='guard') {
      const lock=f.parry?sin((9-f.parry)*PI/9):0;
      return [0,-3+6*lock,-32,0,18+8*lock,-33,-80+25*lock,5+15*lock,3];
    }
    if(pose==='ko')return shearTween([0,-3,-32,-7,9,-28,13,4,0],[0,0,-36,-2,1,-31,89,0,-6],p*2);
    if(pose==='hurt')return shearTween([0,-5,-32,-8,6,-29,13,10,0],ready,p);
    if(pose==='jump')return [0,0,-39,4,13,-44,-22,10,0];
    if(!strikes.includes(pose))return ready;
    if(route==='M')return shearPose(ready,shearMoves.launcher,p*27,27);
    if(route==='L'||(pose==='special'&&!route))return shearPose(ready,shearMoves.special,p*33,33);

    // Follow the actual hit list for cancels, counterattacks and multi-cuts.
    const heavy=pose==='heavy',end=(def?.length??(heavy?30:19))-1,k=p*end;
    const hits=def?.hits||[{start:heavy?10:5,reach:heavy?65:53}];
    const rising=variant==='rising',air=variant==='air'||route==='AJ'||route==='AK';
    const sweep=variant==='sweep'||(!variant&&heavy);
    const keys=[];
    for(let i=0;i<hits.length;i++) {
      const {start,reach}=hits[i], reverse=!!(i%2)||variant==='cross';
      const windup=i?(hits[i-1].start+start)*.5:start*.58;
      const pitch=rising?-18:air?(route==='AK'?26:-7):reverse?-9:sweep?10:0;
      const grip=reach-46, y=rising?-32:air?-42:reverse?-31:sweep?-40:-39;
      keys.push([windup,i?2:-3,rising?-26:-36,-2,9,rising?-24:reverse?-32:-48,
        rising?10:reverse?0:sweep?-78:-32,rising?15:25,i?4:-2]);
      keys.push([start,grip*.33,rising?-35:sweep?-30:-37,6,grip,y,pitch,0,grip*.4]);
    }
    const last=keys.at(-1);
    keys.push([last[0]+4,5,rising?-43:-32,rising?-2:8,rising?16:last[4]+2,
      rising?-60:air?-33:-34,rising?-80:air?29:sweep?25:-10,2,7]);
    return shearPose(ready,keys,k,end);
  }

  // Recoil, buckle, then sway on planted feet. Wrists and head lag behind
  // the shoulders. Use stun progress so hitstop also freezes the stagger.
  function dazeMotion(p) {
    const phase=3*PI*p, weight=1-ease((p-.8)/.2);
    const sway=-cos(phase), drag=-cos(phase-.85);
    const sink=(.25+.75*ease(p/.2))*(.8-.2*cos(phase*2));
    return {weight,sway,drag,sink,drop:sink*weight,tilt:weight*(.23*sink+.24*drag)};
  }

  // Tilt only the head around the neck, keeping a crisp native-pixel grid.
  // The output buffer is free until expose() outlines the finished pose.
  function tiltedHead(id,rig,x,y,t,wind,tilt,hurt=true) {
    pixels.set(base);
    base.fill(0);
    if(id==='yang')yangFace(0,0,t,wind,true);
    else {at(0,0);face(id,rig,t,wind,hurt);}
    const a=cos(tilt), b=sin(tilt);
    for(let j=-39;j<=20;j++)for(let i=-41;i<=35;i++) {
      const c=base[(Y+round(a*j-b*i))*W+X+round(a*i+b*j)];
      if(c)pixels[(Y+y+j)*W+X+x+i]=c;
    }
    base.set(pixels);
  }

  // Moon Court. Hands are relative to the collar so the seated weight
  // shifts do not stretch the sleeves. Each cut has its own downbeat.
  // Tick, hips x/y, lean, far wrist x/y and pitch, near wrist x/y and pitch.
  const moonCourt=[
    [7,-3,-35,-2, 3,17,-5, 3,15,-10],
    [10,-4,-37,-4, 24,14,-39, -27,15,-164],
    [14,-2,-41,-3, 19,-22,-71, -20,-22,-114],
    [18,1,-38,4, 35,1,8, -24,-18,-124],
    [21,0,-36,1, 26,13,-26, -25,-13,-151],
    [24,-2,-40,-2, 28,-16,-52, -35,1,-177],
    [27,-2,-38,-1, 21,-20,-80, -13,19,-63],
    [30,2,-36,5, 16,-22,-104, 21,7,8],
    [33,1,-37,3, 27,-10,-27, 13,16,41],
    [36,3,-34,6, 31,16,35, 1,18,-15],
    [39,0,-37,0, 27,7,-20, 6,6,-42],
    [42,2,-39,5, 35,-5,-14, 20,10,4],
    [45,1,-37,1, 19,14,-48, -4,19,-20],
    [48,-3,-41,-5, 27,-16,-54, -34,-5,-166],
    [51,-4,-39,-3, 18,-19,-86, -29,15,-205],
    [54,1,-36,4, 34,9,16, -20,20,-131],
    [57,0,-37,2, 29,16,52, 2,18,-43],
    [60,3,-38,5, 22,19,24, 20,-4,-16],
    [63,0,-37,1, 31,4,-35, 1,15,-49],
    [66,-3,-41,-4, 19,-22,-76, -21,-22,-112],
    [71,-4,-34,-6, 15,-16,-91, -19,-15,-106],
    [74,-2,-37,-1, 26,-15,-32, 10,11,-30],
    [76,4,-33,8, 34,9,17, 20,13,19],
    [80,4,-34,7, 34,10,22, 20,14,29],
    [84,1,-37,2, 24,16,53, 9,18,65],
    [87,-3,-35,-2, 3,17,0, 3,15,-10]
  ];
  const courtHits=[18,24,30,36,42,48,54,60,66,76];

  function courtStar(x,y,r,edge) {
    at(x,y);
    line(edge,-r,0,r,0);
    line(edge,0,-r-1,0,r+1);
    if(r>=3)tile(silk[5],0,0,1,1);
    dot(white,0,0);
  }

  function courtHand(x,y,degrees,far,open,power) {
    const a=degrees*PI/180;
    at(x,y);
    const point=(l,r)=>[round(l*cos(a)-r*sin(a)),round(l*sin(a)+r*cos(a))];
    const shade=far?3:4;
    tile(ink,0,0,3,3);
    tile(silk[shade],0,0,2,2);
    line(silk[6],...point(-1,-1),...point(2,-1));
    line(silk[4],...point(1,-1),...point(3,-4));
    // A fan of open fingers closes into a two-finger sword sign.
    line(silk[6],...point(1,-1),...point(8,-1-open));
    line(silk[shade+1],...point(2,1),...point(7,1));
    line(silk[shade],...point(1,2),...point(3+2*open,2+2*open));
    tile(rose[2],-1,0,1);dot(rose[5],-1,-1);
    if(power>.1) {
      const [u,v]=point(11+4*power,-1);
      courtStar(x+u,y+v,round(2*power),power>.8?ghost[4]:night[5]);
    }
  }

  function summonYang(k) {
    const [,hx,hy,lean,fx,fy,tilt,x,y,angle]=shearPose(moonCourt[0],moonCourt,k,87).map(round);
    const cx=hx+lean,cy=hy-20+round(abs(lean)*.23),t=k*.16;
    const lift=ease((k-7)/7)*(1-ease((k-80)/7));
    let beat=0,power=0;
    for(let i=0;i<courtHits.length;i++) {
      const hit=courtHits[i];
      const weight=ease(1-abs(k-hit)/(hit===76?5:3));
      if(weight>power){power=weight;beat=i}
    }
    const finish=ease((k-70)/6)*(1-ease((k-77)/8));
    const wind=.36+lift*(.45+.19*sin(k*.39)+.2*power+.36*finish);
    const open=lift*(1-power);
    const near=beat===2||beat===7;
    const both=beat===5||beat>=8;
    // The belt streamers lift first, then the skirt and hair catch up.
    at(hx,hy);
    for(const side of [-1,1]) {
      let u=-3,v=-4;
      for(let j=1;j<=6;j++) {
        const m=j/6;
        const a=round(-3-m*(12+30*wind+side*5));
        const b=round(-4+m*(17-24*wind+side*7)+m*4*sin(k*.36-j*.9+side));
        span(rose[1],u,v,a,b,2,1.5);
        line(rose[side<0?3:4],u,v-1,a,b-1);
        u=a;v=b;
      }
    }
    yangLeg(hx-3,hy,-9,-5-round(3*finish),finish*3,true);
    yangLeg(hx+3,hy,12+round(5*lift),-5,0,false);
    yangArm(cx,cy,cx+fx,cy+fy,true);
    courtHand(cx+fx,cy+fy,tilt,true,open,near?0:power);
    yangDress(hx,hy,cx,cy,t,wind,2*lift);
    yangFace(cx+2,cy-1,t,wind,false);
    // A quiet moment before the first command and again before the last.
    at(cx+2,cy-1);
    if(k<=13||k>=69&&k<=72) {
      rect(doll[4],-5,-8,4,4);rect(doll[4],4,-8,4,3);
      path(night[1],-5,-7,-4,-6,-2,-6);
      path(night[1],4,-6,6,-6,8,-7);
    } else if(power>.55) {
      dot(rose[5],-3,-7);dot(silk[5],6,-7);
      dot(rose[4],5,-12);dot(white,6,-13);
    }
    yangArm(cx,cy,cx+x,cy+y,false,2*clamp((x+13)/12)-1);
    courtHand(cx+x,cy+y,angle,false,open,near||both?power:0);
    // Keep the light small and local, with the largest glint on the tenth.
    const glow=.4*lift+.4*power+.4*finish;
    if(glow>.2) {
      courtStar(hx+1,hy-4,round(2*glow),rose[4]);
      for(let i=0;i<4;i++) {
        const a=k*.1+i*PI*.5;
        const r=18+6*sin(a*3)+8*finish;
        const sx=hx+round(r*cos(a)),sy=hy+round(7*sin(a)-5*glow);
        const radius=round(glow*(1+cos(a*2+i)));
        if(radius) courtStar(sx,sy,radius,i%2?night[5]:rose[4]);
      }
    }
  }

  // The point is 66 pixels from the knuckles. Alternate the high and low
  // lines by rotating the torso and straightening the wrist at each beat.
  function fencingPose(f,ready) {
    const a=f.action;
    const level=[0,-5,-32,-3,6,-45,0,0,-2];
    if(f.charging)return level;
    if(f.pose==='guard')return [0,-2,-35,2,15,-35,-73,0,1];
    if(!a)return ready;
    const flurry=a.def.variant==='flurry',keys=[];
    let previous=0;
    for(const [i,{start,reach}] of a.def.hits.entries()){
      const side=a.hand*(i%2?-1:1);
      const final=flurry&&i===a.def.hits.length-1;
      const windup=(previous+start)*.5;
      const lunge=final?14:flurry?9:6;
      keys.push([windup,i?2:-4,-34,-2,6,-43-side*10,side*13,0,1]);
      keys.push([start,lunge,-34+side*2,final?11:7,reach-66,-42+side*7,-5*side,0,lunge+3]);
      previous=start;
    }
    keys.push([previous+3,6,-33,7,keys.at(-1)[4]-2,-44,0,0,7]);
    keys.push([previous+7,-1,-38,-2,12,-42,-44,0,2]);
    return shearPose(flurry?level:ready,keys,a.time,a.def.length-1);
  }
  function courtRapier(x,y,rad,t,load){
    at(x,y);
    const u=cos(rad),v=sin(rad),bar=axis(0,0,u,v);
    bar(ink,-12,-2,9,-2,9,2,-12,2);
    bar(silk[4],-11,-1,7,-1,7,1,-11,1);
    bar(ink,6,-4,46,-2,67,0,46,2,6,4);
    bar(silk[3],8,-3,51,-1,65,0,35,2,8,3);
    bar(white,8,-2,66,0,8,0);
    bar(rose[4],11,0,38,1,11,2);
    // Basket, winged silver quillons, garnet and scroll pommel.
    for(const d of [-1,1]){
      bar(night[1],-10,0,-4,d*8,9,d*9,13,d*4,7,0,2,d*5,-4,d*5);
      bar(silk[4],-9,0,-4,d*7,8,d*8,12,d*4,8,0,3,d*6,-4,d*6);
      bar(white,7,0,8,d*11,4,d*13,6,d*9,3,d*3);
      bar(gold[4],6,d*4,13,d*8,16,d*5,12,d*6);
    }
    tile(gold[4],7*u,7*v,4);tile(rose[2],7*u,7*v,3);
    dot(white,round(7*u)-1,round(7*v)-1);
    tile(silk[3],-11*u,-11*v,3);tile(silk[5],-11*u,-11*v,1);
    if(load)chargeGlint(x+65*u,y+65*v,t,silk,load);
  }

  function drawYang(pose,tick,p,f) {
    const cast=pose==='ultimate',k=cast?(f.action?.time??round(95*p)):0;
    if(cast&&k>7&&k<87)return summonYang(k);
    const t=tick*PI/38,bob=sin(t),walk=pose==='walk',fall=pose==='ko',hurt=pose==='hurt';
    const dive=!f.ground&&divePose('yang',f);
    const air=dive?aboveFloor(f):pose==='jump'||(strikes.includes(pose)&&(f.variant==='air'||f.route==='AJ'||f.route==='AK'));
    const gait=walk?tick*PI/11:0,step=sin(gait),lift=walk?cos(gait):0;
    const ready=[0,cos(t),-39+bob+abs(step)*2,1+step*3,14+step*3,-40+2*bob,-48+3*cos(t)+5*step,12+2*sin(t+.4),0];
    const daze=pose==='daze'&&dazeMotion(p);
    const load=pose==='heavy'?heavyCoil(f):0;
    const fencing=!dive&&!cast&&!hurt&&!fall&&!daze&&(f.action?f.action.def.fencing:window.YangRapier?.active(f));
    if(fencing){ready[4]=16;ready[6]=-25+4*bob;ready[7]=0}
    let frame=fencing?fencingPose(f,ready):cast?shearPose(ready,shearMoves.stow,k,95):f.variant==='charge'?ready:yangMove(pose,p,f,ready);
    if(dive){
      const [hx,hy,cx,,x,y,angle,stride]=plungePose('yang',f,f.action?.time??0);
      const open=clamp((-angle-14)/120);
      frame=[0,hx,hy,cx-hx,x,y,angle,3+14*open,stride];
    }else if(load&&!fencing)frame=shearTween(frame,[0,-4,-33,-3,11,-44,-46,31,-3],load);
    if(daze) {
      const {sway,sink,drag,weight}=daze;
      // Keep both hands on the loops and let the closed shears hang low.
      frame=shearTween(ready,[0,3*sway,-39+9*sink,3+8*sway,
        14+11*sway+4*drag,-35+8*sink,21+5*drag,2,0],weight);
    }
    if(f.aiming || (f.aim && strikes.includes(pose))) {
      // Turn the shared handle pivot. Keep an open blade above the floor.
      if(f.aiming)frame=[0,frame[1],frame[2],frame[3],16,-42,0,10,0];
      const pitch=f.aim||0;
      [frame[4],frame[5]]=aimPoint(frame[4],frame[5],pitch);
      frame[6]+=pitch*180/PI;
      const lower=frame[6]+frame[7];
      frame[5]=min(frame[5],-3-11*sin(frame[6]*PI/180)-37*sin(lower*PI/180));
    }
    const [,hx,hy,lean,x,y,angle,gap,stride]=frame.map(round);
    const cx=hx+lean,cy=hy-20+round(abs(lean)*.23);
    const gust=air?.72:walk?.55:min(1,abs(stride)/11);
    const wind=fall?0:gust;
    const rad=angle*PI/180;
    const px=round(x+11*cos(rad)),py=round(y+11*sin(rad));
    // The two hand targets follow opposite sides of the handle.
    const size=cast?1-ease((k-3)/4)+ease((k-87)/4):1;
    const hands=[-1,1].map(s=>{
      const a=rad+s*gap*PI/180;
      return [round(px+size*(-14*cos(a)+s*5*sin(a))),round(py+size*(-14*sin(a)-s*5*cos(a)))];
    });
    const farGrip=fencing&&f.variant==='flick'&&f.action.hand===1;
    if(fencing){
      const grip=farGrip?0:1;
      hands[grip]=[x,y];
      hands[1-grip]=f.charging?[x+17,y+5]:[cx-15-stride,cy+10-stride];
    }
    const rear=f.chargeWalking?chargeFoot(f,true,9):air?[-15,-14,4]:walk?[-16*step,-5-11*max(0,-lift),0]:[fall?-4:-9,-5,0];
    const front=f.chargeWalking?chargeFoot(f,false,9):air?[7,-18,15]:walk?[16*step,-5-11*max(0,lift),0]:[8+stride,-5,0];
    yangLeg(hx-3,hy,...rear,true);
    yangLeg(hx+3,hy,...front,false);
    yangArm(cx,cy,...hands[0],true);
    yangDress(hx,hy,cx,cy,t,wind,air?14:0);
    if(daze)tiltedHead('yang',rigs.yang,cx+2,cy-1+round(3*daze.drop),t,wind,daze.tilt);
    else yangFace(cx+2,cy-1,t,wind,hurt||fall);
    yangArm(cx,cy,...hands[1],false);
    if(fencing){
      courtRapier(x,y,rad,t,load);
      courtHand(...hands[farGrip?1:0],-34,!farGrip,true,0);
      courtHand(x,y,angle,farGrip,false,0);
      return;
    }
    const flash=strikes.includes(pose)&&gap<=1;
    if(size>0) {
      shearBlade(px,py,rad-gap*PI/180,-1,flash,size);
      shearBlade(px,py,rad+gap*PI/180,1,flash,size);
    }
    at(px,py);
    tile(ink,0,0,3);tile(gold[3],0,0,2);tile(rose[2],0,0,1);dot(white,-1,-1);
    for(const [u,v] of hands) {
      at(u,v);tile(ink,0,0,3);tile(silk[3],0,0,2);
      rect(silk[5],-1,-2,3,3);line(silk[6],-1,-2,1,-2);
    }
    if(size<1)courtStar(px,py,round((1-size)*4),night[6]);
    if(load)chargeGlint(px,py,t,silk,load);
  }

  // Brother Gorilla's silverback form. His head, knuckles and chest each
  // have their own silhouette and articulation, even at the native 1x size.
  const mantle=ramp('0a0820 19122f 33204c 594272 8e7cb0 d9cfee fff1db');
  const hide=ramp('100d24 241b34 48364c 755563 9e7b83 cfacac ffe0ca');
  const habit=ramp('2a0b24 601333 9c2036 cd3738 ff6e42 ffc473');
  function reliquary(x,y,large) {
    const g=bodyBrass;
    if(!large) {
      rect(ink,x-1,y-3,3,9);rect(ink,x-3,y-1,7,3);
      rect(g[4],x,y-2,1,7);rect(g[5],x-2,y,5,1);dot(white,x,y-1);
      return;
    }
    rect(ink,x-2,y-5,5,15);rect(ink,x-6,y-2,13,5);
    rect(g[2],x-1,y-4,3,13);rect(g[3],x-5,y-1,11,3);
    rect(g[4],x-1,y-4,2,12);line(g[5],x-5,y-1,x+5,y-1);
    tile(g[4],x,y,3,3,3);tile(red[1],x,y,2,2,2);tile(red[3],x,y,1);dot(white,x,y-1);
    path(g[5],x-1,y+3,x-1,y+6,x,y+7);
    for(const s of [-1,1])tile(g[5],x+s*5,y,1);
  }
  function cincture(x,y,w,sway) {
    at(x,y);
    const g=bodyBrass;
    path(ink,-w,-3,-3,-1,w,-4);
    for(let i=-w;i<w;i+=3) {
      const h=-4-round(2*abs(i/w));
      line(g[2],i,h,i+2,h+4);
      line(g[4],i,h,i+2,h+3);
      line(g[5],i+1,h,i+2,h+1);
    }
    for(const s of [-1,1]) {
      const k=-6+s*3+sway,l=s>0?8:12;
      line(ink,-6,-2,k,l);line(g[3],-5,-2,k+1,l);
      for(let j=0;j<2;j++)tile(g[4],k+1,l-j*3,1);
      line(g[5],k,l,k,l+3);
    }
    tile(g[1],-6,-2,3,3,2);tile(g[3],-6,-2,2);
    path(g[5],-8,-2,-6,-4,-4,-2);
  }
  function silverHead(roar,hurt,breeze) {
    const m=mantle,h=hide, jaw=round(roar*6),g=bodyBrass;
    // High crest, flared sideburns and a bright silver widow's peak.
    poly(ink,-10,2,-26,2,-20,-6,-29,-4,-21,-17,-25,-18,-18,-26,-21,-28,-10,-31,-6,-36,7,-36,15,-32,18,-20,19,-9,16,2,5,8);
    poly(m[2],-13,1,-23,0,-16,-9,-26,-6,-17,-18,-22,-18,-14,-26,-5,-29,12,-25,13,-10,4,4);
    poly(m[3],-23,-8,-17,-20,-20,-18,-14,-26,-5,-28,-14,-16,-11,-18,-15,-14);
    poly(m[4],-17,-13,-12,-23,-20,-19,-15,-26,-7,-26,-8,-21,-11,-21);
    poly(m[5],-20,-20,-12,-27,-5,-27,-13,-24);
    path(m[3],-19,-3,-13,-10,-14,-5,-9,-8);
    poly(m[0],-16,-20,-16,-28,-21-breeze,-31,-11,-32,-14,-35,-5,-34,1,-39,1,-36,9,-38,8,-35,16,-33,18,-27,15,-25,9,-28,8,-26,3,-28,-5,-25,-7,-22,-9,-24);
    poly(m[2],-16,-30,-6,-31,-5,-34,1,-36,-1,-33,9,-35,14,-32,4,-32,5,-30,-2,-31,-7,-28,-7,-30,-13,-28);
    path(m[4],-15,-31,-8,-32,-2,-35,0,-35);
    path(m[4],5,-35,11,-34,14,-32);
    tile(ink,-11,-13,6,7);tile(h[3],-11,-13,5,5);tile(h[1],-10,-12,3,4);
    path(h[4],-14,-12,-14,-15,-11,-16,-8,-15);
    tile(g[2],-12,-7,3);tile(g[5],-12,-7,2);tile(g[1],-12,-7,1);
    poly(h[2],-7,-19,-1,-26,13,-27,16,-21,14,-12,4,-6,-5,-11);
    path(h[4],-3,-22,2,-24,10,-24,14,-26);
    path(h[1],1,-23,6,-22,10,-24);
    // Wraparound triple red visor with a blue separator and gold hinge.
    poly(ink,-14,-19,-8,-21,9,-21,18,-24,20,-13,8,-9,-5,-12,-7,-16,-13,-16);
    poly(blue[2],-6,-20,9,-19,17,-22,18,-14,9,-11,-4,-13);
    for(let i=0;i<3;i++) {
      const y=-19+3*i;
      path(hurt?red[2]:red[3],-5,y,9,y+1,17,y-2);
      if(!hurt) {
        line(rose[4],-1,y,6,y+1);line(white,1,y,3,y);
        line(rose[5],14,y-1,16,y-2);
      }
    }
    tile(g[2],-8,-18,2);line(g[5],-9,-19,-7,-19);
    // Layered silver muzzle; the lower jaw opens independently on a roar.
    const a=6+jaw;
    poly(ink,-6,-8,0,-14,15,-14,22,-10,25,-4,23,2,20,a,16,a+2,5,a+2,-2,a-2,-5,-2);
    poly(h[3],-5,-7,0,-12,17,-12,21,-8,23,-4,20,a-1,16,a+1,5,a,-1,a-3,-3,-2);
    poly(h[5],-3,-6,4,-10,15,-10,22,-6,21,-3,15,-5,6,-4,1,0);
    poly(h[1],4,-9,8,-14,16,-14,21,-10,18,-7,12,-6,7,-7);
    poly(h[3],6,-11,9,-14,16,-13,19,-11,16,-11,12,-9);
    tile(ink,10,-9,2,1);tile(ink,17,-9,1,1);
    path(h[6],1,-7,4,-9,6,-9);
    poly(ink,0,-1,5,-5,17,-5,23,-3,19,a-2,6,a-2);
    if(jaw) {
      poly(rose[1],3,-1,8,-3,19,-3,17,a-3,8,a-3);
      poly(rose[3],7,a-3,11,a-6,16,a-5,18,a-3);
    } else {
      poly(h[3],3,1,8,-1,18,-1,22,0,17,4,6,4);
      path(h[5],6,1,10,0,18,0);
    }
    poly(white,5,-4,17,-4,20,-3,14,-2,9,-2);
    for(const i of [4,18]) {
      poly(h[6],i-2,-3,i+2,-4,i+1,2+jaw*.5);
      line(white,i,-3,i+1,1);
    }
    path(h[5],4,a-2,9,a,16,a,19,a-2);
    path(h[2],-4,-5,-2,-3,0,-5);
  }

  function silverLeg(back,hx,hy,x,y) {
    at(0,0);
    const m=mantle,h=hide,k=back?0:1;
    const kneeX=round((hx+x)*.5+(back?-3:16)),kneeY=round((hy+y)*.5-5);
    limb(hx+(back?-8:7),hy,kneeX,kneeY,12,10,m,back);
    limb(kneeX,kneeY,x,y,9,7,m,back);
    at(kneeX,kneeY);
    poly(m[k+1],-10,-3,-15,3,-9,2,-13,9,-6,6,-3,8,3,5,7,2,7,-6);
    poly(m[k+3],-5,-5,0,-10,6,-7,8,-2,3,-5,-2,-2);
    path(m[k+2],-8,3,-3,1,-5,5,0,3,-1,7);
    path(m[k],-4,-5,1,-3,4,-5);
    at(x,y);
    path(habit[k+1],-7,-8,-1,-6,6,-8);
    path(bodyBrass[k+2],-7,-7,-1,-5,6,-7);
    poly(ink,-9,5,-7,-6,3,-8,11,-3,16,-1,16,5);
    poly(h[k+1],-8,4,-6,-5,5,-6,12,-1,12,4);
    for(let j=0;j<4;j++) {
      const l=3+j*4,t=-1+abs(j-1);
      tile(ink,l,t,3,3);tile(h[k+2],l,t,2);
      line(h[k+3],l-1,t-2,l+1,t-2);dot(h[5],l+1,t+1);
    }
  }
  function silverArm(far,cx,cy,x,y,open,flash,roll) {
    const m=mantle,h=hide,k=far?0:1,g=bodyBrass;
    const sx=cx+(far?17:-18)+(!far?roll:0),sy=cy+1;
    const dx=x-sx,dy=y-sy,len=hypot(dx,dy)||1;
    // A low, bowed elbow carries the weight until the joint locks out.
    const arc=Math.sqrt(max(0,29*29-len*len*.25))*(dx<0&&abs(dx)>abs(dy)?-1:1);
    const ex=round((sx+x)*.5-arc*dy/len),ey=min(-14,round((sy+y)*.5+arc*dx/len));
    at(0,0);
    limb(sx,sy,ex,ey,15,11,m,far);
    const b=axis(sx,sy,ex,ey),d=hypot(sx-ex,sy-ey);
    b(m[k+1],-4,-12,d*.5,-15,d+5,-8,d+3,5,d-3,11,d*.5,13,4,9);
    b(m[k+2],1,-11,d*.5,-14,d,-8,d-4,0,d-11,2,5,-2);
    b(m[k+3],4,-11,d*.5,-13,d-3,-9,d-9,-9,9,-6);
    b(m[k],5,4,d-7,3,d-1,-3,d-4,6,d-9,9);
    at(sx,sy);
    tile(m[0],-1,-1,16,15,7);tile(m[k+1],-2,-3,15,12,6);
    poly(m[k+2],-17,2,-16,-8,-10,-14,-3,-17,8,-13,14,-6,4,-9,7,-5,1,-7,-8,-3,-8,-6);
    poly(m[k+3],-18,-4,-14,-12,-6,-18,2,-17,9,-12,3,-13,-5,-11,-3,-9,-11,-8);
    path(m[k+4],-14,-11,-8,-16,-2,-17,4,-15);
    poly(m[k+1],-11,-8,-20,2,-15,1,-20,9,-11,5,-13,12,-3,7,6,9,10,3);
    path(m[k+3],-16,3,-11,-2,-6,-4,-9,0,2,-4);
    path(m[k],-10,8,-1,5,4,0,3,6,10,3);
    at(0,0);
    limb(ex,ey,x,y,13,10,m,far);
    const a=axis(ex,ey,x,y),n=hypot(x-ex,y-ey);
    a(m[k+2],-9,-3,-3,-11,6,-13,n-5,-9,n-10,-2,5,0,8,-4,0,0,1,-3);
    a(m[k+3],-9,-5,-4,-11,4,-12,12,-9,2,-8,3,-6,-2,-7);
    a(m[k+1],-10,-4,-14,1,-9,0,-13,6,-5,5,-8,10,2,7,7,8);
    a(m[k+2],-14,-5,-7,-10,-10,-11,-3,-11,4,-9,-4,-6,-5,-8);
    a(m[k+3],-13,2,-7,-4,-5,-3,2,-5,-3,-1,-5,-2);
    a(m[k],-8,7,0,3,-3,7,5,4,0,9);
    // Carmine wrist wraps and the gold knot at the end of the cord.
    a(ink,n-21,-12,n-9,-12,n-6,12,n-18,12);
    a(habit[k+1],n-20,-11,n-10,-11,n-7,11,n-17,11);
    for(const offset of [19,14]) {
      a(g[3],n-offset,-11,n-offset+2,-11,n-offset+5,11,n-offset+3,11);
      a(g[5],n-offset,-11,n-offset+2,-11,n-offset+3,-4,n-offset+1,-4);
    }
    at(x,y);
    tile(ink,0,0,14,13,6);
    tile(h[k+1],0,0,13,12,6);
    poly(h[k+2],-11,1,-12,-5,-4,-12,6,-11,12,-6,6,0,-2,-2,-7,4);
    for(let i=0;i<4;i++) {
      const l=8+(i===1||i===2?2:0),o=i*6-9;
      const tip=open?l+7:l;
      if(open) {span(ink,l-3,o,tip,o*1.4,4,3);span(h[k+2],l-3,o,tip,o*1.4,3,2);}
      const j=open?round(o*1.4):o;
      tile(ink,tip,j,4,3,2);tile(h[k+2],tip,j,3,2,1);
      line(h[k+3],tip-2,j-2,tip+1,j-2);line(h[k+1],tip-2,j+1,tip-1,j+1);
      if(flash>.25)line(g[5],tip+3,j-1,tip+3,j+1);
    }
    poly(ink,-10,-4,-6,-11,2,-12,9,-8,8,-4,2,-4,-1,-5,-5,-1);
    poly(h[k+3],-9,-5,-5,-10,1,-11,7,-8,7,-6,2,-6,0,-7,-6,-3);
    path(h[k+4],-7,-7,-4,-10,1,-10,5,-8);
    if(flash>.25)path(g[4],-7,-11,-3,-13,8,-13,13,-9,15,-3);
  }
  function silverTorso(hx,hy,cx,cy,t,wind) {
    const m=mantle,h=hide,g=bodyBrass;
    at(0,0);
    span(ink,cx,cy,hx,hy,23,15);span(h[1],cx,cy,hx,hy,22,14);
    for(let j=1;j<=3;j++) {
      const x=round(mix(cx,hx,j*.23)),y=round(mix(cy,hy,j*.23));
      tile(h[2],x+4,y,10,5,3);tile(h[3],x+6,y-2,8,3,2);
      line(h[1],x+5,y-3,x+5,y+2);
    }
    at(cx,cy);
    poly(ink,-24,0,-20,-15,-6,-21,11,-18,22,-11,27,1,21,14,10,20,-13,16);
    poly(m[2],-24,0,-21,-12,-7,-21,8,-17,23,-9,25,0,19,12,10,17,-12,15);
    poly(m[4],-25,-7,-19,-17,-13,-16,-11,-21,0,-19,12,-13,-7,-13,-6,-10,-16,-13);
    // Obliques under two separated pectorals.
    poly(h[1],-16,6,-8,-5,16,-5,24,0,24,10,17,16,8,14,4,17,-10,16);
    poly(h[2],-15,4,-8,-6,11,-4,24,1,23,10,17,14,9,12,6,15,-8,13);
    poly(h[3],-12,4,-8,-4,4,-3,8,7,5,12,-6,11);
    poly(h[3],10,6,15,-2,21,0,23,6,19,10,12,11);
    path(h[4],-9,6,-5,2,2,3,5,7);
    path(h[4],15,3,19,2,21,6);
    path(h[1],5,1,8,5,9,11,7,15);
    // Polished amber rosary sways across the chest.
    const sway=round(2*sin(t)-wind*3);
    for(const s of [-1,1])for(let i=0;i<=5;i++) {
      const x=round(5+s*(6-i)*(s>0?2.7:3.4)+sway*i/5),y=round(-3+i*3.3);
      tile(ink,x,y,2);tile(i%3?g[3]:habit[3],x,y,1);dot(g[5],x-1,y-1);
    }
    reliquary(5+sway,16,true);
    at(hx,hy);
    const flap=round(wind*11+sin(t)*2);
    // Torn, gold-edged half habit, with an intact knotted cord.
    poly(ink,-18,-9,15,-7,20,12,9,9,7,15,-8,9,-17,12,-15,7,-30-flap,9,-22,2,-40-flap,3);
    poly(habit[1],-17,-8,14,-6,19,10,8,7,6,13,-8,7,-16,10,-13,5,-27-flap,8,-20,1,-35-flap,3);
    poly(habit[2],-17,-8,14,-6,13,4,8,3,3,9,-4,4,-6,0,-15,4,-21,3,-15,0,-31-flap,2);
    poly(habit[3],-12,-4,4,-6,-1,1,-7,2,-4,-2,-15,3,-11,-2,-27-flap,1);
    path(habit[4],-33-flap,2,-18,-4,-7,-6,13,-7);
    path(g[3],-11,7,-6,6,5,11,8,6,16,8);
    path(g[4],-16,-7,-7,-4,13,-7);
    cincture(hx,hy,16,-round(wind*5));
  }

  const emergence=[
    [14,1,-32,7,-66,-48,-43,55,-49,0,6,1.6],
    [17,-2,-44,-6,-85,-61,-93,56,-93,0,9,1.9],
    [20,-1,-43,-5,-84,-57,-99,54,-98,0,8,1.6],
    [24,3,-30,16,-60,-24,-14,55,-15,0,11,1.9],
    [27,1,-31,14,-61,-25,-14,54,-17,0,8,1.3],
    [31,0,-37,8,-69,-23,-17,49,-44,0,5,.5]
  ];
  function silverback(pose,tick,p,f,grip) {
    const t=tick*PI/18,phase=tick*PI/10;
    const nod=round(2*sin(t)),step=pose==='walk'?sin(phase):0;
    const walk=pose==='walk',jump=pose==='jump',hurt=pose==='hurt'||pose==='grabbed'||pose==='daze'||pose==='ko';
    const k=f.action?.time??round(p*31),def=f.action?.def;
    const route=f.route,vary=f.variant,stage=strikes.indexOf(pose);
    let hx=round(cos(t)),hy=-37+nod,cx=8+round(cos(t)),cy=-69+nod;
    let bx=-29,by=-6,fx=26,fy=-6,x=-24+nod,y=-17+nod,u=49+nod,v=-44-nod;
    let wind=.24,roar=0,roll=0,open=false,glint=0;
    if(grip) {
      ({hx,hy,cx,cy,bx,by,fx,fy,x,y,u,v,wind,open}=grip);
      hy-=5;cy-=10;bx-=5;fx+=5;
      if(pose==='carry'&&f.carry?.kind==='crate') {x-=5;y=min(-14,y+4);u+=3;}
    } else if(pose==='ultimate') {
      // The last keyed pose is the beast's stance, so place the helper's
      // automatic return to human idle one tick beyond the action.
      const frame=keyPose(rigs.james,33,emergence,max(k,14));
      [,hx,hy,cx,cy,x,y,u,v,,,wind]=frame;
      fx+=frame[10]-5;
      roar=1-ease((k-22)/7);glint=roar;
      } else if(stage>=0&&def?.retreat){
        const spring=ease(k/4)*(1-ease((k-9)/5)),sink=sin(k*PI/7)**2;
        hx-=round(10*spring);hy+=round(12*sink);
        cx=hx+8-round(21*spring);cy=hy-30;
        bx-=round(11*spring);by-=round(13*spring);fx+=round(14*spring);
        x=cx+16;y=cy+11;u=cx+35;v=cy+5;
        wind=-spring;roar=spring;
      } else if(stage>=0) {
      const [coil,hit,follow]=timing('james',stage,p,vary,def);
      const hits=def?.hits||[],rising=vary==='rising'||route==='M',air=vary==='air'||route==='AJ'||route==='AK';
      const drive=vary==='drive'&&(stage===2||route==='Q'),sweep=vary==='sweep';
      let i=0;
      while(i+1<hits.length&&hits[i+1].start<=k)i++;
      const start=hits[i]?.start??0,next=hits[i+1]?.start;
      const withdraw=next?sin(PI*clamp((k-start)/(next-start))):0;
      const far=vary==='rapid'?((i+(next&&k>(start+next)*.5?1:0))%2===0):vary==='jab'||route==='J';
      const power=hit*(1-withdraw*.78);
      const reach=(hits[i]?.reach??rigs.james.reach[stage])-4;
      hx=round(-6*coil+hit*(drive?13:7));
      hy+=round(coil*9+hit*(rising?-6:drive||sweep?10:3));
      cx=hx+round(8-8*coil+(drive?16:7)*hit);cy=hy-32+round(6*coil+3*hit);
      fx+=round(10*hit);bx-=round(5*coil);
      const impactY=rising?-41-42*follow:sweep?-32:air?-18:drive?-44:-48;
      x=round(mix(cx-34-8*coil,far?-8:reach,power));
      y=round(mix(cy+42+6*coil,far?-41:impactY,power));
      u=round(mix(cx+40-(far?29:12)*coil,far?reach:cx+15,power));
      v=round(mix(cy+23+(far?6:-9)*coil,far?impactY:-33,power));
      if(drive&&i===0) {
        // Tuck the fists behind a rolling shoulder on the armored charge.
        x=round(mix(x,18,power));y=round(mix(y,-28,power));
        roll=round(35*power);
      } else if(!far)roll=round(15*power);
      if(air||sweep||route==='JJK'||drive&&i) {
        u=round(mix(u,reach-4,power));v=round(mix(v,impactY-10,power));
      }
      if(air) {by=-19;fy=-17;fx=14;}
      wind=hit*1.4;roar=power;glint=power;
      if(stage===1){
        const load=heavyCoil(f);
        if(load){
          const bend=(v,target)=>round(mix(v,target,load));
          hx=bend(hx,-7);hy=bend(hy,-27+nod);cx=bend(cx,-5);cy=bend(cy,-54+nod);
          x=bend(x,-46);y=bend(y,-31+nod);u=bend(u,35);v=bend(v,-55+nod);
          bx=bend(bx,-36);fx=bend(fx,24);roar=glint=load;wind=load;
        }
      }
    } else if(walk) {
      const gait=round(27*step);
      bx=-gait;fx=gait;
      by-=round(12*max(0,-cos(phase)));fy-=round(12*max(0,cos(phase)));
      cx+=5;cy+=round(6*abs(step));hy+=round(5*abs(step));
      x-=round(15*step);u+=round(9*step);
      y-=round(14*max(0,cos(phase)));v+=round(14*cos(phase));wind=1;
    } else if(jump) {
      hy=-35;cx+=4;cy=-65;fx=18;fy=-27;by=-17;
      x=-36;y=-57+2*nod;u=53;v=-79+nod;wind=1;open=true;
    } else if(pose==='guard') {
      cx=4;hy+=7;cy+=9;x=31;y=-60;u=39;v=-41;roll=11;
    } else if(pose==='daze') {
      const d=dazeMotion(p);cx+=round(12*d.sway);cy+=round(14*d.drop);
      hy+=round(7*d.drop);x=-28+cx;y=-16;u=35+cx;v=-19;open=true;
    } else if(hurt) {
      const recoil=1-ease(p);cx-=round(21*recoil);cy+=round(6*recoil);
      x=-39;y=-44;u=27;v=-26;open=true;
    } else if(pose==='win') {
      cy-=8;cx-=6;roar=1;x=-46;y=-96;u=51;v=-100;
    }
    if(f.chargeWalking){
      [bx,by]=chargeFoot(f,true,19);
      [fx,fy]=chargeFoot(f,false,19);
    }
    silverLeg(true,hx,hy,bx,by);
    silverLeg(false,hx,hy,fx,fy);
    silverArm(true,cx,cy,u,min(open?-18:-14,v),open,glint,0);
    silverTorso(hx,hy,cx,cy,t,wind);
    at(cx+8,cy-3-round(roar*3));
    silverHead(roar,hurt,round(wind*2));
    silverArm(false,cx,cy,x,min(open?-18:-14,y),open,glint,roll);
  }

  // Fei, navigator of the Brotherhood. The same ink and cloth are used
  // on the sleeve, on the flaring panels and on the hood seen from behind.
  const parka=ramp('23192f 544254 957174 d0a88c ffe3bd fff9e0');
  const rigging=ramp('140f23 321e29 643936 a66841 dc9f62 ffda92');
  const sea=ramp('08091d 141632 232b50 405481 6295bf 9ae5f3');
  const hookSteel=ramp('09122e 103373 1766af 33b5e7 8dfaff f9ffff');
  // Salt wind kicks up the fringe on the side with the brass ear stud.
  const knots=ramp('0b0b25 0e1755 142886 214bce 4286ff 89daff');
  const feiInk={
    0:ink,1:headGraphite[1],2:headGraphite[2],3:knots[3],4:knots[4],
    a:sand[0],b:sand[1],c:sand[2],d:sand[3],e:sand[4],f:sand[5],w:white
  };
  const feiFace=[
    '.........00....0........',
    '.....00...120.00..00....',
    '......01201221101210....',
    '...0010022121011011100..',
    '....011101101101002210..',
    '..011100111000110001000.',
    '...00013110010001000010.',
    '.000133001310000d001000.',
    '..00100131000a0dfd00110.',
    '.01000110010cdfefed0000.',
    '.0000110010cedfeeffd00..',
    '..01000010cddeeeeeed0...',
    '..000cb00c0000eee0000...',
    '...0cec0ccdeee00dedc0...',
    '...0daccdcdww00deeff0...',
    '...0cdc0ccdeddeedeeda...',
    '....0bcccddeeeeeddefa...',
    '....0acccdddeeeedcba....',
    '.....abccddeeedeedd0....',
    '.....abcdddeeeeecaa0....',
    '.....accbddeaaaaae0.....',
    '....abcccbdeeeedda......',
    '....acddcabcdeeea.......',
    '.....acdcbabccda........',
    '.......aba.aaaa.........'
  ].map(row=>Array.from(row,c=>feiInk[c]));
  function sailorFace(x,y,hurt,side=1,back=false,blink=false,cheer=false) {
    at(x,y);
    if(back) {
      tile(sand[2],0,-8,8,7);
      tile(ink,0,-12,10,10);
      tile(headGraphite[1],0,-14,9,8);
      for(let j=0;j<9;j++)for(let i=0;i<24;i++)
        if(feiFace[j][i])dot(j<6?feiFace[j][i]:ink,side*(i-12),j-24);
      poly(ink,-10,-12,9,-15,7,-4,4,-6,4,-3,-2,-5,-4,-3,-8,-5);
      const h=headGraphite;
      poly(h[1],-9,-15,3,-18,9,-15,6,-9,3,-10,-3,-8,-1,-10,-7,-8);
      path(h[2],-8,-9,-5,-13,-3,-13);line(h[2],6,-11,9,-16);
      tile(sand[2],-9*side,-8,1,2);
      path(knots[3],-9,-15,-3,-18,4,-17,7,-14);
      return;
    }
    for(let j=0;j<feiFace.length;j++)for(let i=0;i<24;i++) {
      const c=feiFace[j][i];
      if(c)dot(c,side*(i-12),j-24);
    }
    dot(gold[4],-6*side,-7);dot(white,-6*side,-8);
    if(hurt||blink||cheer) {
      line(sand[3],0,-10,4*side,-10);line(sand[3],7*side,-10,8*side,-10);
      line(ink,0,-10,4*side,-11);line(ink,7*side,-11,8*side,-11);
    }
    if(hurt) {
      rect(sand[3],side>0?0:-7,-5,8,3);line(sand[0],side,-4,7*side,-5);
    }else if(cheer){
      poly(ink,0,-5,8*side,-6,6*side,-2,3*side,-2);
      line(white,side,-5,7*side,-6);line(coral[3],3*side,-3,6*side,-3);
    }
    if(worn)fitting('head',x,y-7,side);
  }
  function windScarf(cx,cy,t,wind,dir=1,spin=0) {
    at(cx-7*dir,cy);
    const end=-dir*round(30+wind*7+spin*6),wave=round(sin(t*2)*3+5*wind);
    const a=end*.55;
    for(const i of [1,0]){
      const h=3+9*i-wave-6*spin,m=h*.55+3*sin(t*2+i*PI);
      poly(ink,3*dir,-1,a,m-5,end,h-3,end+3*dir,h,end-3*dir,h+4,a,m+3,2*dir,6);
      poly(knots[i?2:3],dir,0,a,m-4,end+3*dir,h-2,end+5*dir,h,end+dir,h+2,a,m+2,dir,5);
      path(knots[4-i],0,0,a,m-4,end+3*dir,h-2);
      poly(knots[1],0,4,a,m+1,end+dir,h+2,a,m+3);
    }
  }
  function seaCollar(cx,cy,dir=1) {
    at(cx,cy);
    const x=dir;
    poly(ink,-14*x,-5,3*x,-1,10*x,-3,9*x,4,1*x,9,-10*x,5);
    poly(knots[2],-12*x,-4,2*x,1,9*x,-2,7*x,4,1*x,7,-9*x,4);
    path(knots[4],-11*x,-3,-2*x,1,3*x,1,8*x,-1);
    path(knots[1],-7*x,1,1*x,4,7*x,2);
    line(knots[3],-6*x,3,0,6);line(knots[4],x,5,6*x,3);
    tile(alloy[2],0,8,2,1,0);dot(ice,x,8);
  }

  // A round gold sun with eight rays on a navy embroidered patch.
  function sunPatch(x,y) {
    at(x,y);
    tile(ink,0,0,6,6,4);tile(sea[3],0,0,5,5,3);tile(sea[1],0,0,4,4,2);
    for(const i of [-1,1]) {
      line(gold[3],0,3*i,0,4*i);line(gold[3],3*i,0,4*i,0);
      for(const j of [-1,1])line(gold[3],i*2,j*2,i*3,j*3);
    }
    tile(gold[2],0,0,2,2,2);tile(gold[4],0,0,1,1,0);dot(lemon,0,-1);
  }
  function seaBoot(far,hx,hy,fx,fy,kneeX,kneeY,dir=1) {
    at(0,0);
    const k=far?0:1,d=hypot(fx-kneeX,fy-kneeY);
    limb(hx,hy,kneeX,kneeY,8,5,sea,far);
    limb(kneeX,kneeY,fx,fy,6,5,headGraphite,far);
    const shin=axis(kneeX,kneeY,fx,fy);
    shin(rigging[k+1],2,6,2,-6,6,-5,6,6);
    shin(parka[k+2],2,6,2,-5,3,-5,3,6);
    for(let i=7;i<d;i+=3)shin(sea[k+2],i,-4,i+1,-4,i+2,1,i+1,1);
    tile(ink,kneeX+dir*2,kneeY,4,4);tile(sea[k+1],kneeX+dir*2,kneeY,3,3);
    line(alloy[k+2],kneeX,kneeY-3,kneeX+dir*4,kneeY-3);
    at(fx,fy);
    poly(ink,-5*dir,-3,4*dir,-4,6*dir,-1,11*dir,0,12*dir,5,-5*dir,5);
    poly(headGraphite[k],-4*dir,-1,3*dir,-3,6*dir,0,10*dir,1,11*dir,3,-4*dir,3);
    path(alloy[k+2],1*dir,-3,6*dir,0,9*dir,0);
    line(rigging[k+1],-3*dir,3,10*dir,3);
    line(rigging[k+3],5*dir,3,9*dir,3);
    if(worn)greaves(kneeX,kneeY,fx,fy);
  }

  // Open coat panels trail the pelvis, with a deep blue quilted lining.
  // As the body turns the outer panel passes behind the trailing knee.
  function seaCoat(hx,hy,t,wind,front,turn=0,spin=0) {
    at(hx,hy);
    const lag=round(13*wind+sin(2*t)*2),lift=round(7*wind);
    const reach=min(-hy-4,29-lift);
    const flare=round(12*spin),side=cos(turn);
    const left=round(-23-lag-flare+4*side),right=round(15-lag*.46+flare);
    const y=round(reach-6*spin+sin(t)*1.5),z=y+round(5*spin*sin(turn));
    if(!front) {
      poly(ink,-11,-7,10,-6,right,z-4,right-4,z-2,left+8,y+1,left-2,y-3);
      poly(sea[1],-10,-5,9,-4,right-1,z-5,right-5,z-3,left+9,y,left,y-4);
      poly(sea[3],-10,-5,3,6,left+5,y-1,left,y-4);
      line(sea[3],left+10,y-2,right-5,z-5);
      path(parka[2],7,-5,12-lag*.12,6,right-1,z-5,right-4,z-4);
      return;
    }
    const a=round((1-side)*.5*(right-left-10)),edge=left+10+a;
    poly(ink,-12,-6,round(-7+8*(1-side)),-6,edge,y-1,left+5,y-1,left-3,y-4,left+1,y-8);
    poly(parka[2],-11,-5,round(-8+8*(1-side)),-5,edge-2,y-2,left+5,y-2,left-2,y-4,left+2,y-8);
    poly(parka[4],-10,-3,round(-10+7*(1-side)),-4,edge-3,y-4,left+6,y-3);
    path(parka[5],-10,2,round((left-3)/2),y*.55,left+6,y-4);
    if(side<0) {
      poly(parka[3],-2,-4,8,-5,edge-5,y-8,edge-12,y-4,0,5);
      const seam=round(8*sin(turn));
      line(parka[2],0,2,edge-10,y-6);
      poly(parka[3],0,0,seam-10,y-3,seam-4,y-7,seam,y-4);
      poly(parka[2],0,0,seam-4,y-3,seam+2,y-1,seam+8,y-3);
      poly(sea[1],seam-3,y-2,seam,y-10,seam+7,y);
      path(parka[5],-2,1,seam-6,y-6,left+7,y-5);
      line(parka[3],edge-13,y-7,edge-6,y-10);
    }
    line(parka[1],left+4,y-4,edge-2,y-4);
    rect(rigging[3],left+6,y-7,2,2);
  }
  function seaHarness(hx,hy,cx,cy,back=false,width=10) {
    const r=width;
    at(0,0);
    limb(hx,hy-3,cx,cy+4,10,r+2,back?parka:sea,false);
    for(const s of [-1,1]) {
      const x=cx+r*s,y=cy+1,u=hx+s*8;
      span(ink,x,y,u,hy,4);
      span(parka[2],x,y,u,hy,3);
      span(parka[4],x-s,y,u-s,hy-2,2);
      line(parka[5],x-2*s,y,u-2*s,hy-8);
      span(ink,x-s*3,y,u-s*4,hy-5,2);
      span(rigging[2],x-s*3,y,u-s*4,hy-5,1);
      line(rigging[4],x-s*3,y+3,u-s*4,hy-5);
      tile(ink,x-s*4,y+9,2,2,0);rect(rigging[4],x-1-s*4,y+8,3,3);rect(ink,x-1-s*4,y+9,3,1);
    }
    at(hx,hy);
    rect(ink,-11,-6,23,6);rect(rigging[2],-10,-5,21,4);
    for(const i of [-9,-4,5,9])rect(rigging[3],i,-5,2,4);
    rect(ink,0,-6,6,6);rect(alloy[4],1,-5,4,4);rect(alloy[1],2,-4,2,2);
    tile(ink,-7,-1,5,5,1);tile(rigging[2],-7,-1,4,4,1);rect(rigging[3],-10,-4,7,3);
    rect(rigging[4],-10,-4,6,1);rect(sea[0],-8,-3,2,6);rect(alloy[4],-8,-1,2,1);
    at(cx,cy);
    if(back) {
      tile(ink,0,10,8,7,2);tile(rigging[2],0,10,7,6,1);
      tile(parka[3],0,9,6,6,1);rect(parka[2],-5,8,11,5);rect(parka[4],-5,9,11,4);
      rect(rigging[1],-2,9,4,5);rect(alloy[4],-1,10,2,1);
      tile(ink,0,0,13,6,4);tile(parka[3],0,0,12,5,3);
      poly(parka[5],-10,-4,7,-5,11,-3,6,0,-4,2,-9,-1);
    } else {
      tile(ink,0,1,8,5);tile(sea[2],0,1,7,4);
      path(sea[4],-6,0,0,2,6,1);
      poly(ink,-15,-6,-11,-8,-7,-5,-3,9,-13,3);
      poly(parka[4],-14,-5,-11,-7,-8,-5,-4,7,-12,2);
      poly(sea[3],-12,-6,-9,-5,-6,3,-11,-1);
      line(parka[5],-14,-5,-11,1);
      line(rigging[3],-4,11,4,11);rect(alloy[1],-2,8,5,6);rect(alloy[3],-1,9,3,3);
      dot(ice,0,10);dot(aqua[3],1,10);
    }
    if(worn)fitting('body',mix(cx,hx,.4),mix(cy,hy,.4));
  }

  function seaArm(sx,sy,x,y,far,open,bend=1,badge=true) {
    const dx=x-sx,dy=y-sy,d=hypot(dx,dy)||1;
    const arc=Math.sqrt(max(0,225-.25*d*d))*bend;
    const ex=round((sx+x)*.5-arc*dy/d),ey=round((sy+y)*.5+arc*dx/d),k=far?0:1;
    at(0,0);
    limb(sx,sy,ex,ey,7,5,parka,far);
    const arm=axis(sx,sy,ex,ey),n=hypot(sx-ex,sy-ey);
    arm(parka[k+3],-5,-3,1,-6,n-3,-4,n-7,3,0,5,-4,3);
    arm(parka[k+4],-4,-3,1,-6,n-3,-4,4,-3,-3,3);
    if(!far&&badge)sunPatch(mix(sx,ex,.24),mix(sy,ey,.24));
    at(0,0);
    limb(ex,ey,x,y,5,4,parka,far);
    const sleeve=axis(ex,ey,x,y),m=hypot(x-ex,y-ey);
    sleeve(parka[k+3],-3,-3,0,-4,m-4,-3,m-6,3,3,2);
    sleeve(parka[k+4],-3,-3,0,-4,m-4,-3,m-6,0,2,-1);
    sleeve(parka[k+1],0,4,3,0,3,3,6,0,5,4);
    sleeve(ink,m-9,-5,m-4,-5,m-4,5,m-9,5);
    sleeve(rigging[k+1],m-8,-4,m-5,-4,m-5,4,m-8,4);
    sleeve(rigging[k+3],m-8,-4,m-7,-4,m-7,3,m-8,3);
    at(x,y);
    tile(ink,0,0,5,5,2);tile(sea[k],0,0,4,4,2);
    tile(sea[k+1],0,-1,3,2,1);line(alloy[k+2],-1,-3,2,-3);
    for(let i=-1;i<=1;i++) {
      line(ink,1,i*2,open?8:4,i*(open?4:2));
      line(sea[k+2],2,i*2-1,open?8:4,i*(open?4:2)-1);
    }
    if((worn||costume)&&!far)fitting('arms',sx,sy);
  }

  // Double-fluked boarding hook. The ferrule, edge glint and the trailing
  // streak in fx.js share a single point on the end of the shank.
  const fluke=26;
  function handHook(x,y,angle,shine,t) {
    const u=cos(angle),v=sin(angle);
    at(0,0);
    const a=axis(x,y,x+u,y+v);
    a(ink,-10,-3,-3,-3,-3,3,-10,3);
    a(rigging[3],-9,-2,-4,-2,-4,2,-9,2);
    a(gold[4],-9,-2,-7,-2,-7,2,-9,2);
    a(ink,4,-3,21,-3,27,0,21,3,4,3);
    a(hookSteel[2],5,-2,21,-2,25,0,21,2,5,2);
    a(hookSteel[4],5,-2,21,-2,25,0,5,0);
    for(const s of [-1,1]) {
      a(ink,18,0,16,s*5,11,s*6,8,s*4,10,s*9,15,s*11,22,s*8,26,0);
      a(hookSteel[2],19,0,17,s*5,12,s*7,9,s*5,12,s*9,15,s*10,21,s*7,25,0);
      a(hookSteel[4],22,0,18,s*6,12,s*8,16,s*9,21,s*7,25,0);
      a(white,21,s*4,21,s*7,14,s*9,19,s*6);
      a(hookSteel[3],20,s*2,14,s*5,15,s*2);
    }
    a(gold[2],6,-4,10,-4,10,4,6,4);
    a(gold[4],7,-4,9,-4,9,3,7,3);
    a(gold[4],20,-2,26,0,20,2);
    line(white,x+10*u,y+10*v,x+25*u,y+25*v);
    chargeGlint(x+fluke*u,y+fluke*v,t,gold,shine);
  }

  // A single pump shotgun. The receiver, fore-end, muzzle flash and
  // ejector share this projection, from the sling all the way through U.
  function deckGun(x,y,dx,dy,z=null,slide=0) {
    const len=hypot(dx,dy)||1;
    const nx=z===null?-dy/len:0,ny=z===null?dx/len:1;
    const point=(l,w)=>[round(x+dx*l+nx*w),round(y+dy*l+ny*w)];
    return {point,dx,dy,z,slide};
  }
  function slungGun(cx,cy,wind) {
    const a=-2.03-.08*wind;
    return deckGun(cx-10,cy+12,cos(a),sin(a));
  }
  function shotgun({point,slide,z}) {
    at(0,0);
    const paint=(color,...p)=>{
      for(let i=0;i<p.length;i+=2)[p[i],p[i+1]]=point(p[i],p[i+1]);
      poly(color,...p);
    };
    const box=(color,l,t,r,b)=>paint(color,l,t,r,t,r,b,l,b);
    const rail=(color,l,t,r,b)=>line(color,...point(l,t),...point(r,b));
    // Walnut stock, steel heel plate and grip.
    paint(ink,-18,-9,-5,-9,1,-6,3,0,-5,0,-16,5,-18,5);
    paint(rigging[2],-16,-8,-6,-8,0,-4,-5,-1,-16,3);
    paint(rigging[3],-15,-7,-6,-7,-3,-5,-8,-5,-15,0);
    rail(rigging[5],-15,-7,-7,-7);
    box(sea[3],-18,-8,-17,4);
    paint(ink,-3,-3,4,-2,0,7,-6,7);
    paint(rigging[3],-2,-2,2,0,0,6,-4,6);
    // Barrel and magazine tube read as two separate steel cylinders.
    box(ink,8,-9,42,-2);box(ink,8,-4,38,1);
    box(alloy[2],10,-8,41,-4);rail(alloy[5],11,-8,41,-8);
    rail(sea[3],12,-6,41,-6);
    box(alloy[2],12,-3,37,0);rail(alloy[4],16,-3,37,-3);
    box(ink,37,-11,40,-8);rail(coral[4],38,-10,39,-10);
    box(ink,30,-10,35,2);box(gold[2],31,-9,34,1);
    box(gold[3],31,-9,34,-4);rail(lemon,31,-8,34,-8);
    // The action cycles in the recoil between two successive reports.
    box(ink,15-slide,-6,29-slide,3);
    box(rigging[2],16-slide,-5,28-slide,2);
    for(let i=17;i<=27;i+=3)rail(rigging[4],i-slide,-5,i-slide,0);
    rail(rigging[5],16-slide,-5,27-slide,-5);
    paint(ink,-5,-10,13,-10,16,-7,13,1,0,1,-6,-3);
    box(sea[2],-4,-9,13,-1);box(alloy[3],-4,-9,13,-6);
    rail(white,-4,-9,12,-9);box(ink,3,-8,11,-4);
    rail(rigging[4],4,-6,10,-6);rail(lemon,5,-7,8,-7);
    for(const i of [-2,1])rail(gold[3],i,-7,i,-3);
    if(z>.65){
      const [x,y]=point(42,-6),r=round(z*4);
      tile(ink,x,y,r,r);tile(alloy[4],x,y,r-1,r-1);tile(ink,x,y,r-2,r-2);
      tile(sea[1],x,y+5,2,2);dot(gold[4],x,y+4);
    }
  }
  function broadside(k) {
    const draw=ease((k-3)/5)*(1-ease((k-60)/10));
    const beat=min(48,max(0,k-8)),turn=beat*PI/6;
    const c=cos(turn),s=sin(turn),dir=c<0?-1:1;
    const kick=k>=8&&k<60?max(0,1-abs(((k-8)%6)-1)/2):0;
    const cycle=k>=8&&k<60?sin(((k-8)%6)*PI/6):0;
    const hx=round(-3*s),hy=round(-38+draw*(3+2*s*s));
    const cx=round(hx+3*draw*c*(1-kick)),cy=round(hy-23-kick);
    let gun;
    if(k>=8&&k<=60){
      // Each half-turn brings the same barrel to bear on the other side.
      // Frame 8 + 6n aligns with the playable shot at (±54, -48).
      const recoil=(k-8)%6===0?0:kick;
      gun=deckGun((12-recoil*5)*c-3*s,-41+3*s-recoil,
        c,.205*s-.085*recoil,abs(s)<.001?0:s,round(cycle*5));
    }else{
      const a=-2.07*(1-draw);
      gun=deckGun(mix(cx-10,12,draw)-9*sin(draw*PI),mix(cy+12,-41,draw)+14*sin(draw*PI),cos(a),sin(a));
    }
    return {hx,hy,cx,cy,draw,turn,c,s,dir,gun};
  }
  window.feiGuns=k=>{
    const {gun}=broadside(k),{point,dx,dy,z}=gun;
    const [x,y]=point(42,-6),[portX,portY]=point(7,-6);
    return [{x,y:y-1,dx,dy,z,portX,portY:portY-1}];
  };
  function seaSpin(k,t) {
    const {hx,hy,cx,cy,draw,turn,c,s,dir,gun}=broadside(k);
    const stride=round(16-6*abs(s)),back=s<-.35;
    const w=round(7+3*abs(s));
    const [x,y]=gun.point(0,0),[u,v]=gun.point(22-gun.slide,1);
    const sling=k<5||k>66;
    const left=mix(20,u,draw),up=mix(-45,v,draw);
    seaCoat(hx,hy,t,.22*draw,false,turn,draw);
    seaBoot(true,hx-4,hy,-stride,-5-8*max(0,s),-stride+4*dir,hy*.55,-1);
    seaBoot(false,hx+4,hy,stride,-5+8*min(0,s),stride+4*dir,hy*.6,1);
    seaCoat(hx,hy,t,.22*draw,true,turn,draw);
    windScarf(cx,cy,t,.5,c,draw);
    if(back||sling)shotgun(gun);
    if(back)seaArm(cx-7*dir,cy+2,x,y,true,false,dir*.8);
    if(!back)seaArm(cx+8*dir,cy+2,left,up,true,false,dir*.74);
    seaHarness(hx,hy,cx,cy,back,w);
    seaCollar(cx,cy,dir);
    sailorFace(cx+round(c*3),cy-1,false,dir,back);
    if(s>.8){
      // One frame facing the audience between each pair of profiles.
      at(cx,cy-1);
      tile(sand[3],0,-10,8,6,3);
      poly(sand[4],-6,-14,6,-14,7,-8,3,-2,-2,-2,-6,-6);
      for(const side of [-1,1]){
        line(ink,2*side,-11,6*side,-12);line(sand[0],2*side,-10,5*side,-10);
        dot(ink,3*side,-10);dot(white,4*side,-10);
      }
      line(sand[2],0,-9,1,-7);line(sand[0],-2,-5,3,-5);
      poly(ink,-8,-17,-4,-14,-5,-12,-1,-15,2,-13,2,-16,8,-14,8,-18);
    }
    if(!sling&&!back)shotgun(gun);
    if(back)seaArm(cx+7*dir,cy+2,left,up,false,false,dir*.76);
    else seaArm(cx-8*dir,cy+2,x,y,false,false,dir*.77);
    if(!sling&&!back) {
      at(left,up);
      tile(ink,0,0,4,3);tile(sea[2],0,0,3,2);
      for(let i=-2;i<=2;i+=2)line(alloy[3],i,-2,i,0);
      if(s>.94){
        const [mx,my]=gun.point(42,-6);
        at(mx,my);tile(ink,0,0,5);tile(alloy[4],0,0,4);tile(ink,0,0,3);
        tile(sea[1],0,6,3);tile(gold[4],0,6,1);
      }
    }
  }

  const deckStance=[0,0,-38,2,-60,-7,-35,25,-50,-28,0,.06];
  // Tick, hips, collar, hook hand, free hand, hook angle, step and coat lift.
  const castLine=[
    [2,-5,-34,-9,-54,-22,-60,15,-44,-95,-1,.2],
    [4,0,-35,5,-56,21,-54,10,-30,-27,4,.75],
    [7,7,-34,16,-52,37,-45,4,-30,-2,8,1],
    [9,8,-35,17,-52,40,-43,-1,-31,0,10,1.08],
    [12,2,-30,9,-50,28,-41,19,-40,-5,6,1.2],
    [16,4,-32,16,-52,23,-42,12,-41,-6,9,1.6],
    [19,6,-32,14,-53,16,-36,8,-36,-10,7,.95],
    [21,8,-35,17,-54,29,-41,6,-36,-3,11,1.32],
    [24,7,-38,12,-59,25,-51,3,-36,-42,10,1.15],
    [29,2,-36,7,-57,9,-40,20,-43,-19,3,.54]
  ];
  const slackLine=[
    [9,8,-35,17,-52,40,-43,-1,-31,0,10,1.08],
    [13,3,-35,9,-54,28,-39,6,-36,0,7,.86],
    [18,-4,-34,-5,-55,2,-33,18,-44,-12,-1,.51],
    [22,-6,-35,-9,-55,-19,-34,16,-46,-32,-2,.29]
  ];
  function deckCast(k,miss) {
    return shearPose(deckStance,miss&&k>9?slackLine:castLine,k,33);
  }
  window.feiHook=(k,tether)=>{
    const [,,,,,x,y]=deckCast(k,tether===false);
    return {x:round(x),y:round(y)-1};
  };

  function boardingStrike(f,k,heavy) {
    if(divePose('fei',f)){
      const [hx,hy,cx,cy,x,y,angle,step,wind]=plungePose('fei',f,k);
      return [k,hx,hy,cx,cy,x,y,cx-16,cy+12,angle,step,wind];
    }
    if(f.variant==='hook'||f.route==='L')return deckCast(k,!f.action?.tether);
    const def=f.action?.def,hit=def?.hits?.[0];
    const d=(def?.length??(heavy?31:18))-1;
    const air=f.variant==='air'||f.route==='AK'||f.route==='AJ';
    const rising=f.route==='M'||f.variant==='rising';
    const sweep=f.variant==='sweep'||f.route==='JK'||f.route==='JJJ';
    const back=f.variant==='cross'||f.route==='JJ';
    const strike=hit?.start??(heavy?11:5),reach=(hit?.reach??(heavy?62:51))-fluke;
    // In the two-hit routes the second hand path has to hit its own
    // target after the first sweep has already cancelled.
    const follow=def?.hits?.[1];
    if(follow) {
      const second=follow.start,r=follow.reach-fluke;
      const reverse=f.route==='JKL';
      const pair=[
        [strike*.56,-4,-34,-5,-54,-18,reverse?-57:-28,17,-42,reverse?-65:38,-2,.5],
        [strike,8,-33,17,-51,reach,reverse?-45:-34,3,-34,0,9,1],
        [(strike+second)*.5,2,-36,4,-56,reverse?0:-9,reverse?-31:-68,16,-36,reverse?49:-109,5,1.25],
        [second,10,-30,21,-47,r,-41,0,-33,0,13,1.5],
        [second+4,9,-34,18,-50,r+1,reverse?-51:-32,0,-37,reverse?-44:52,13,1.35],
        [second+9,3,-36,8,-56,14,-36,18,-37,-10,6,.6]
      ];
      return shearPose(deckStance,pair,k,d);
    }
    const u=k<strike?10*k/strike:10+(k-strike)*20/(d-strike);
    const load=5*ease((f.charge||0)*4);
    const t=f.variant==='charge'?load:max(u,heavy?load:0);
    const line=air?[
      [5,-3,-39,-7,-60,-21,-72,15,-42,-134,-3,.7],
      [8,1,-38,8,-58,11,-75,1,-39,-39,6,1.05],
      [10,8,-34,17,-51,reach+3,-42,0,-40,25,11,1.35],
      [15,6,-35,18,-50,reach,-34,2,-30,49,8,1.35],
      [22,2,-37,11,-56,18,-36,18,-36,23,4,.82]
    ]:rising||back?[
      [5,-3,-27,-2,-47,-20,-26,22,-46,47,-2,.75],
      [8,0,-34,10,-54,13,-26,13,-35,27,5,1],
      [10,6,-36,15,-55,reach+1,-36,2,-33,-13,9,1.35],
      [15,8,-43,12,-63,33,-62,0,-38,-51,11,1.45],
      [20,4,-39,6,-60,29,-60,16,-39,-68,7,.75]
    ]:f.variant==='drive'?[
      [5,-3,-31,-9,-50,-30,-34,9,-44,33,-1,.72],
      [8,5,-28,17,-46,2,-34,15,-32,25,8,1.23],
      [10,13,-30,25,-48,reach,-42,2,-37,0,13,1.54],
      [15,13,-34,24,-51,reach,-52,3,-32,-38,12,1.21],
      [21,7,-35,14,-54,18,-42,17,-34,-17,8,.87]
    ]:heavy||sweep?[
      [5,-5,-34,-11,-54,-32,-65,14,-39,-123,-4,.65],
      [7,-3,-39,-3,-61,-14,-86,13,-36,-88,1,.89],
      [8,2,-41,8,-63,17,-83,6,-41,-48,6,1.24],
      [10,9,-31,21,-49,reach,-42,-1,-37,4,13,1.52],
      [13,11,-27,24,-44,reach,-33,-1,-35,47,14,1.4],
      [17,8,-29,17,-46,23,-30,3,-31,63,11,1.1],
      [23,3,-34,9,-54,11,-36,21,-37,9,5,.48]
    ]:[
      [5,-4,-35,-5,-56,-21,-36,19,-51,-17,-3,.22],
      [8,1,-34,7,-54,12,-43,9,-34,-17,5,.82],
      [10,6,-34,15,-54,reach,-40,1,-37,0,9,1.08],
      [14,7,-35,15,-55,reach+2,-41,2,-35,3,9,.92],
      [20,4,-36,9,-57,14,-40,17,-41,-8,5,.45]
    ];
    return shearPose(deckStance,line,t,30);
  }
  window.feiTip=(f,k)=>{
    if(f.route==='L'&&(!f.action?.tether||k<20))return null;
    const [,,,,,x,y,,,deg]=boardingStrike(f,k,f.route?.endsWith('K')||f.variant==='hookHeavy');
    const a=deg*PI/180;
    return {x:round(x+fluke*cos(a)),y:round(y+fluke*sin(a))-1,angle:a};
  };

  function drawFei(pose,tick,p,f,grip) {
    const active=strikes.includes(pose),air=divePose('fei',f)?aboveFloor(f):
      pose==='jump'||active&&(f.variant==='air'||f.route==='AJ'||f.route==='AK');
    const walk=pose==='walk',guard=pose==='guard',hurt=pose==='hurt',fall=pose==='ko';
    const daze=pose==='daze'&&dazeMotion(p);
    const t=tick*2*PI/61,bob=sin(t),sway=cos(t),step=walk?sin(tick*PI/10):0,lift=walk?cos(tick*PI/10):0;
    const def=f.action?.def,k=f.action?.time??round(p*((def?.length??(pose==='ultimate'?76:pose==='special'?34:pose==='heavy'?31:18))-1));
    const cast=pose==='special'&&(f.route==='L'||!f.route);
    const ready=[0,sway,-40+bob+abs(step)*3,2+sway+(walk?6:0),-63+2*bob+abs(step)*3,
      -6+step*10,-36+2*bob,-9*step+24,-53+2*bob+3*step,-5+6*sway+17*step,0,walk?.78:.06];
    let frame=ready;
    if(grip) {
      const {hx,hy,cx,cy,x,y,u,v,wind}=grip;
      frame=[0,hx,hy,cx,cy,x,y,u,v,0,0,wind];
    } else if(pose==='ultimate') {
      if(k>=3&&k<=70)return seaSpin(k,t);
      frame=shearPose(deckStance,[[3,0,-38,0,-61,-10,-49,20,-45,138,0,.5],
        [70,0,-38,0,-61,-10,-49,20,-45,138,0,.5]],k,75);
    } else if(cast)frame=deckCast(k,f.action&&!f.action.tether);
    else if(active)frame=boardingStrike(f,k,pose==='heavy');
    else if(guard) {
      const lock=f.parry?sin((9-f.parry)*PI/9):0;
      frame=[0,-3+4*lock,-32,0,-52,19+9*lock,-39,18,-50,-71+19*lock,-3,.45];
    } else if(daze) {
      const {sway,drag,sink,weight}=daze;
      frame=shearTween(ready,[0,sway*3,-38+9*sink,sway*9+3,-60+11*sink,
        -11+13*drag,-30+7*sink,17+sway*11,-34+8*sink,40+9*sway,0,.16],weight);
    } else if(hurt||fall) {
      frame=shearTween([0,-6,-31,-16,-48,-31,-27,11,-33,21,-2,.66],fall?
        [0,0,-35,-1,-56,-5,-30,10,-29,0,-7,0]:ready,fall?p*2:p);
    } else if(air)frame=[0,0,-39,9,-60,-17,-42,31,-50,9,0,.98];
    else if(pose==='win')frame=shearPose(ready,[
      [7,-4,-35,-6,-55,-21,-42,14,-38,-75,-2,.5],
      [17,3,-41,3,-63,-20,-81,14,-40,-113,-4,1],
      [24,1,-39,3,-62,-14,-80,15,-37,-98,-5,.7],
      [35,0,-39,1,-62,-18,-77,14,-38,-109,-5,.26]
    ],p*35,35);
    const [,hx,hy,cx,cy,x,y,u,v,angle,stride]=frame.map(round),wind=frame[11];
    const reel=cast&&f.action?.tether?ease((k-10)/3)*(1-ease((k-17)/3)):0;
    const bx=grip?grip.bx:walk?-16*step:air?-19:-17+stride*.15-7*reel;
    const by=grip?grip.by:air?-18:-5-11*max(0,-lift)-6*reel;
    const fx=grip?grip.fx:walk?16*step:air?9:13+stride;
    const fy=grip?grip.fy:air?-17:-5-11*max(0,lift);
    seaCoat(hx,hy,t,wind,false);
    if(f.chargeWalking){
      for(const far of [true,false]){
        const [px,py,rise]=chargeFoot(f,far);
        seaBoot(far,hx+(far?-4:4),hy,px,py,(hx+px)/2+(far?3:9)+rise*.6,(hy+py)/2-3-rise*.4);
      }
    }else{
      seaBoot(true,hx-4,hy,bx,by,(hx+bx)/2+(walk||air?7:0),(hy+by)/2);
      seaBoot(false,hx+4,hy,fx,fy,(hx+fx)/2+(air?17:10),(hy+fy)/2-(air?14:4));
    }
    seaCoat(hx,hy,t,wind,true);
    if(!fall)shotgun(slungGun(cx,cy,wind));
    windScarf(cx,cy,t,wind,f.haulFrame ? .72 : 1);
    seaArm(cx+8,cy+2,u,v,true,grip?.open,u<cx?-1:1);
    seaHarness(hx,hy,cx,cy,false,11);
    seaCollar(cx,cy);
    sailorFace(cx+(hurt?0:3),cy-1+round(daze?3*daze.drop:guard?2:0),
      hurt||fall||!!daze||grip?.victim,1,false,sin(t*.5)>.996,pose==='win');
    const launched=cast&&k>=4&&k<(f.action?.tether?20:18);
    seaArm(cx-8,cy+2,x,y,false,grip?.open||launched,1);
    if(!grip&&!launched&&!fall)handHook(x,y,angle*PI/180,pose==='heavy'?heavyCoil(f):0,t);
  }
  // Zenith. Straight hair, ivory cloth and a wide satin bow.
  const raven=ramp('0d091b 1d1127 382039 5d3642 976151 d19568');
  const armour=ramp('080918 16152d 2c2948 4c486b 9185a2 d0c6d5');
  const scarlet=ramp('3c1128 771132 ba123d fc344c ff7471 ffe8ba');
  const cocoa=ramp('241124 3f1c23 612b26 89412f ac6347 e89a6a');
  const biscuit=ramp('431c1d 924522 ca7a30 f7b954 ffdd82 fff1b6');
  const ferrule=ramp('301323 883023 c45d22 ffba18 ffd746 fff7a5');

  function zenHair(x,y,t,wind,side) {
    at(x,y);
    const g=round(1.5*sin(t)+wind*17),h=round(1.6*cos(t)+wind*12);
    const a=(color,...pts)=>poly(color,...pts.map((n,i)=>i%2?n:n*side));
    const p=(color,...pts)=>path(color,...pts.map((n,i)=>i%2?n:n*side));
    a(raven[0],-8,-15,9,-15,11-g,17-h,6-g,21-h,4-g,15-h,1-g,22-h,
      -6-g,18-h,-11-g,25-h,-13-g,21-h,-17-g,25-h,-10,-6);
    a(raven[1],-8,-14,8,-13,9-g,17-h,4-g,15-h,1-g,19-h,-2-g,14-h,
      -8-g,20-h,-9-g,17-h,-12-g,22-h,-14-g,19-h,-10,-4);
    a(raven[2],-11,-8,-7,-6,-14-g,20-h,-13-g,8-h,-15-g,15-h);
    p(raven[3],-10,-9,-13-g,16-h);
    p(raven[2],-5,-10,-10-g,18-h);
    p(raven[2],7,-10,8-g,16-h);
  }
  const faceCloth=ramp('422139 8b605d c88d73 ebd1b6 fff2d8 fffff4');
  function zenMask(x,y,hurt,side,back) {
    at(x,y);
    const a=(color,...pts)=>poly(color,...pts.map((n,i)=>i%2?n:n*side));
    const p=(color,...pts)=>path(color,...pts.map((n,i)=>i%2?n:n*side));
    const m=faceCloth;
    tile(raven[0],-side,-10,9,10,5);
    tile(raven[1],-side,-11,8,9,4);
    a(raven[2],-10,-11,-8,-17,-4,-20,2,-20,7,-17,-1,-17,-6,-15);
    p(raven[3],-7,-17,-4,-19,2,-19,5,-17);
    if(back) {
      a(raven[1],-8,-10,7,-12,9,5,4,3,1,6,-6,4,-8,7);
      p(raven[3],-5,-10,-6,3);p(raven[2],2,-10,4,3);
    } else {
      // Soft cloth, a pair of narrow eye slits and a gold nose stud.
      a(m[0],-5,-12,7,-13,9,-10,9,-4,6,1,3,2,0,1,-4,-4);
      a(m[3],-4,-12,7,-12,8,-8,8,-4,6,0,3,1,-1,-2,-4,-6);
      a(m[4],-2,-12,7,-12,8,-8,7,-3,5,0,2,-1,-2,-6);
      a(m[5],-1,-11,6,-11,8,-9,7,-6,4,-4,0,-5);
      p(m[2],-2,-8,2,-7);p(m[2],5,-7,8,-8);
      p(raven[1],-2,-8,2,-8);p(raven[1],5,-8,7,-8);
      if(!hurt) {
        dot(raven[2],side,-7);dot(raven[2],side*6,-7);
      }
      dot(gold[3],4*side,-5);dot(gold[4],5*side,-5);
      p(rose[2],3,-2,5,-2);dot(m[3],6*side,-2);
      a(raven[1],-9,-14,-5,-14,-4,-4,-3,6,-5,4,-6,10,-9,6);
      p(raven[3],-7,-10,-8,-1,-6,5);p(raven[2],-5,-6,-5,4);
    }
    a(ink,-10,-15,-5,-18,4,-18,8,-16,9,-11,2,-11,-5,-10,-10,-9);
    p(armour[2],-7,-15,-3,-16,5,-16,7,-15);
    p(armour[1],-6,-12,2,-13,8,-13);
    if(back)return;
    for(const s of [-1,1]) {
      const u=(-7+4*s)*side,v=-14-s;
      tile(ink,u,v,4,4,2);tile(scarlet[2],u,v,3,3,1);
      tile(scarlet[3],u,v-1,3,2,1);tile(scarlet[4],u,v-2,1);
      p(scarlet[1],-7,-14,-7+5*s,v+2);
      p(scarlet[4],-7,-15,-7+3*s,v-1);
    }
    tile(scarlet[1],-7*side,-14,2,2,1);tile(scarlet[3],-7*side,-14,1);dot(scarlet[5],-7*side,-15);
    if(worn)fitting('head',x,y-6,side);
  }
  const chestnut=ramp('200f1a 41202a 64312c 884333 ae5c3e d28252 ffb674 ffe1af');
  function zenSuit(hx,hy,cx,cy,side,back) {
    at(0,0);
    const c=chestnut;
    // A short leather shell; the diagonal zip follows the ribcage
    // while the waist band remains anchored to the hips.
    limb(hx,hy-4,cx,cy+4,8,10,c,false);
    span(c[3],cx,cy+1,hx,hy-4,11,8);
    span(c[4],cx-1,cy,hx-2,hy-5,7,4);
    for(const s of [-1,1]) {
      line(c[1],cx+s*10,cy+4,hx+s*8,hy-4);
      line(c[5],cx+s*9,cy+3,hx+s*7,hy-6);
      line(c[1],hx+s*8,hy-9,hx+s*4,hy-6);
      line(c[5],hx+s*7,hy-9,hx+s*4,hy-7);
    }
    if(back) {
      at(cx,cy);
      poly(c[1],-11,0,10,0,9,6,0,9,-10,6);
      poly(c[4],-9,0,9,0,8,5,0,8,-9,5);
      path(c[6],-8,1,-3,0,5,0,9,2);
      path(c[5],-8,6,0,9,8,6);
      line(c[3],0,10,hx-cx,hy-cy-5);
      tile(ink,0,0,7,2,1);
    } else {
      span(ink,cx+side,cy,hx+4*side,hy-4,7,2);
      at(cx,cy);
      const a=(color,...pts)=>poly(color,...pts.map((n,i)=>i%2?n:n*side));
      const p=(color,...pts)=>path(color,...pts.map((n,i)=>i%2?n:n*side));
      tile(ink,side,-1,6,5,2);
      p(armour[3],-3,0,-1,2,3,2,6,0);
      // Asymmetric notched lapels with nickel snaps.
      a(ink,-11,2,-7,-5,-4,-5,4,13,-7,7,-9,5,-6,4);
      a(c[2],-10,1,-7,-4,-5,-3,3,12,-8,6,-5,4);
      a(c[4],-10,1,-6,-4,0,8,-5,4);
      a(c[5],-7,5,-4,4,2,11);
      p(c[6],-9,1,-6,-3,-3,2);
      p(c[7],-8,1,-6,-1);
      a(ink,6,-5,9,-4,12,2,9,3,11,5,4,12,6,3);
      a(c[3],7,-4,9,-3,11,2,8,2,10,5,5,10);
      a(c[5],8,-3,10,1,7,3);
      p(c[6],8,-3,10,0);p(c[4],6,8,9,5);
      for(const [x,y] of [[-5,6],[9,4]]) {
        tile(c[1],x*side,y,1);dot(white,x*side,y);
      }
      at(0,0);
      const x=cx-5*side,u=hx+5*side;
      line(ink,x,cy+4,u,hy-3);
      line(alloy[3],x+side,cy+4,u+side,hy-3);
      for(let i=0;i<5;i++)dot(white,round(mix(x,u,i/5)),round(mix(cy+4,hy-3,i/5)));
      tile(alloy[2],u,hy-6,1);line(white,u,hy-6,u,hy-4);
    }
    at(hx,hy);
    tile(ink,0,0,9,5,4);tile(armour[1],0,1,8,4,3);
    path(armour[2],-7,2,-2,4,6,1);
    rect(ink,-10,-6,21,7);rect(c[2],-9,-5,19,3);
    line(c[5],-8,-5,8,-5);
    for(const s of [-1,1])rect(c[4],7*s,-5,2,5);
    tile(ink,side*2,-2,3,2,1);rect(alloy[4],side*2-2,-4,5,4);
    rect(ink,side*2-1,-3,3,2);line(white,side*2-2,-4,side*2+1,-4);
    if(worn)fitting('body',mix(cx,hx,.4),mix(cy,hy,.4));
  }
  function zenLeg(far,hx,hy,x,y,lift,dir=1) {
    at(0,0);
    const k=far?0:1,u=round((hx+x)/2+(far?2:8)*dir+lift*.6),v=round((hy+y)/2-3-lift);
    limb(hx,hy,u,v,6,4,armour,far);
    const band=axis(hx,hy,u,v);
    band(ink,5,-6,9,-6,11,5,7,5);band(scarlet[k+1],6,-5,7,-5,9,5,8,5);
    limb(u,v,x,y,5,4,armour,far,true);
    line(scarlet[k+2],u+3*dir,v+2,x+2*dir,y-4);
    tile(ink,u,v,4,4,2);tile(armour[k+1],u,v,3,3);
    line(alloy[k+2],u-2,v-2,u+2,v-2);rect(scarlet[k+2],u-2,v,5,1);
    at(x,y);
    poly(ink,-4*dir,-4,3*dir,-4,5*dir,-1,10*dir,1,10*dir,5,-4*dir,5);
    poly(armour[k+1],-3*dir,-3,3*dir,-3,4*dir,0,9*dir,2,8*dir,3,-3*dir,3);
    line(armour[k+3],2*dir,-2,7*dir,1);line(scarlet[k+2],-2*dir,3,8*dir,3);
    if(worn)greaves(u,v,x,y);
  }
  function zenArm(far,sx,sy,x,y,side,pole) {
    at(0,0);
    const dx=x-sx,dy=y-sy,d=hypot(dx,dy)||1,k=far?0:1;
    const elbow=side*Math.sqrt(max(0,196-d*d*.25));
    const ex=round(pole?pole[1]:(x+sx)/2-elbow*dy/d),ey=round(pole?pole[2]:(y+sy)/2+elbow*dx/d);
    const c=chestnut;
    limb(sx,sy,ex,ey,6,5,c,far);
    const sleeve=axis(sx,sy,ex,ey),n=hypot(ex-sx,ey-sy);
    sleeve(c[k+2],-4,-3,0,-5,n,-4,n-3,4,0,4,-4,2);
    sleeve(c[k+3],-3,-3,1,-5,n-2,-4,n-6,2,-2,2);
    sleeve(c[k+4],-3,-3,1,-5,n-3,-4,n-5,-3,1,-1);
    sleeve(c[k+5],-2,-3,1,-5,4,-4,1,-3);
    sleeve(c[k+1],n-6,4,n-4,-1,n-4,2,n-2,-2,n,4);
    if(!far) {
      line(c[1],sx-4,sy-3,sx+3,sy-2);line(c[6],sx-3,sy-4,sx+3,sy-3);
      tile(c[1],sx+2,sy-2,1);dot(white,sx+2,sy-2);
    }
    limb(ex,ey,x,y,5,4,c,far);
    const a=axis(x,y,ex,ey);
    const d2=hypot(x-ex,y-ey);
    a(c[k+2],4,-3,d2,-4,d2+3,0,d2-1,3,5,3);
    a(c[k+3],6,-3,d2,-4,d2+1,-1,7,0);
    a(c[k+5],8,-3,d2,-4,d2-2,-3,9,-2);
    a(ink,3,-5,8,-5,8,5,3,5);
    a(armour[k+1],4,-4,7,-4,7,4,4,4);
    a(alloy[k+3],5,-3,7,-3,7,0,5,0);
    if((worn||costume)&&!far)fitting('arms',sx,sy);
  }
  function zenHand(x,y,open) {
    at(x,y);
    tile(ink,0,0,4,4);tile(armour[2],0,0,3,3);line(armour[4],-1,-3,2,-3);
    for(let i=-1;i<=1;i++)line(armour[3],1,i*2,open?7:3,open?4*i:2*i);
  }

  // Tick, hips, collar, front wrist / pitch / length, rear wrist / pitch /
  // length, step and hair lift. A zero rear length means a two-handed grip.
  const poleReady=[0,-2,-40,2,-64,1,-38,-45,56,21,-58,0,0,0,.16];
  const pairedReady=[0,-2,-40,2,-64,-9,-40,-137,44,24,-53,-64,44,0,.2];
  function staffStorm(f,k) {
    const a=f.action,caught=a?.staffCatch,miss=f.variant==='miss'||(a&&!caught&&k>=14);
    const start=[
      [5,-6,-34,-10,-56,-19,-39,-12,49,6,-45,0,0,-3,.6],
      [9,-3,-31,-3,-53,-9,-40,0,61,14,-40,0,0,3,.76],
      [12,8,-31,17,-49,17,-42,0,223,37,-42,0,0,11,1.55]
    ];
    if(k<12)return shearPose(poleReady,start,k,111);
    if(miss)return shearPose(poleReady,[...start,
      [16,5,-32,11,-52,8,-42,0,96,29,-42,0,0,6,1],
      [20,-1,-34,1,-56,1,-36,-9,48,21,-39,0,0,2,.45]
    ],k,25);
    if(k<=24) {
      const h=a?.haul,u=clamp((k-12)/12),easeOut=u*(2-u);
      const distance=h?(h.tx-h.fx)*h.face:240;
      const tip=mix(distance,56,easeOut),x=mix(17,-7,easeOut),y=mix(-42,-30,easeOut);
      return [k,8-14*easeOut,-31,17-26*easeOut,-49,x,y,0,max(12,tip-x),
        min(x+20,tip-4),y,0,0,11-8*easeOut,1.55-easeOut];
    }
    const beats=[
      [24,-6,-31,-9,-49,-7,-30,0,63,13,-30,0,0,3,.55],
      [27,-4,-35,-4,-58,-14,-59,-71,52,13,-36,0,0,1,.7],
      [30,1,-41,4,-64,-8,-85,-124,46,23,-49,-16,43,5,1]
    ];
    // Alternate the driving wrist every eight ticks. The other baton
    // travels overhead during the rebound, ready for the next downbeat.
    for(let i=0;i<6;i++) {
      const far=i%2,at=33+8*i;
      const down=far?[36,-33,50,32]:[30,-33,39,35];
      const up=far?[-6,-57,-139,44]:[18,-68,-98,45];
      beats.push([at,11,-26,26,-42,...far?up:down,...far?down:up,17,1.64]);
      beats.push([at+1,12,-24,27,-39,...far?[-8,-56,-144,44]:[34,-27,49,33],
        ...far?[38,-27,53,31]:[16,-67,-102,45],17,1.86]);
      beats.push([at+5,1,-41,2,-65,...far?[-12,-86,-121,43]:[21,-46,-15,40],
        ...far?[32,-48,-20,39]:[19,-89,-79,45],11,.78]);
    }
    beats.push(
      [81,-2,-25,2,-44,-14,-21,12,46,21,-56,-83,43,4,.62],
      [83,7,-29,16,-48,23,-24,14,35,30,-53,-64,41,10,1.2],
      [88,8,-43,11,-63,28,-63,-29,41,21,-62,-110,43,12,1.54],
      [92,1,-36,1,-58,-14,-70,-117,45,20,-71,-39,45,5,.8],
      [95,8,-44,17,-64,34,-69,-55,41,40,-71,-43,37,12,1.6],
      [99,9,-41,17,-61,30,-62,-28,48,35,-57,-20,45,14,1.25],
      [105,4,-33,11,-54,14,-33,13,42,24,-46,-62,42,8,.6]
    );
    return shearPose(pairedReady,beats,k,111);
  }

  // The far hand takes the staff as the near hand reaches for the knife.
  // Wrist pitch uses slot 7 while the blade is drawn. On frame 13 its
  // centre is (31 + 13, -47), exactly where combat takes over the flight.
  const knifeCast=[
    [0,-2,-40,2,-64,1,-38,-45,0,21,-58,-45,28,0,.16],
    [2,-4,-36,0,-59,-6,-38,-152,0,24,-54,-21,42,0,.28],
    [4,-6,-36,-6,-59,-21,-43,-147,0,24,-52,-4,49,0,.42],
    [7,-9,-36,-14,-60,-34,-58,-132,0,16,-50,23,51,2,.79],
    [9,-8,-35,-13,-58,-33,-71,-104,0,15,-52,39,49,6,.93],
    [10,-5,-37,-6,-62,-21,-81,-86,0,14,-53,64,46,10,1.04],
    [11,0,-39,3,-63,-1,-89,-57,0,10,-51,102,45,13,1.2],
    [12,5,-36,12,-57,27,-65,-23,0,3,-47,136,49,14,1.49],
    [13,9,-32,20,-50,31,-47,0,0,-5,-46,158,51,14,1.71],
    [15,12,-28,24,-45,49,-42,7,0,-8,-47,173,53,14,1.8],
    [18,11,-29,22,-47,46,-37,10,0,-9,-44,183,53,14,1.51],
    [22,8,-33,16,-53,35,-35,8,0,-8,-37,194,51,14,1.08],
    [26,2,-36,7,-58,19,-40,0,0,4,-34,229,48,10,.82],
    [30,-3,-37,0,-60,4,-36,-23,0,15,-45,276,41,3,.49],
    [34,-4,-38,0,-62,2,-38,-45,0,21,-57,315,29,0,.25],
    [39,-2,-40,2,-64,1,-38,-45,0,21,-58,315,28,0,.16]
  ];
  const knifeElbow=[
    [0,-16,-47],[3,-20,-46],[6,-28,-44],[9,-35,-56],[10,-29,-69],
    [11,-17,-78],[12,10,-73],[13,24,-52],[15,35,-45],[18,34,-39],
    [22,25,-36],[26,6,-38],[30,-11,-42],[34,-16,-47],[39,-16,-47]
  ];
  function zenAttack(f,k,pose) {
    if(divePose('zenith',f)){
      const [hx,hy,cx,cy,x,y,angle,stride,wind,length]=plungePose('zenith',f,k);
      const a=angle*PI/180;
      return [k,hx,hy,cx,cy,x,y,angle,length,x-14*cos(a),y-14*sin(a),0,0,stride,wind];
    }
    const a=f.action,d=a?.def,v=f.variant||d?.variant;
    const variant=v||(pose==='heavy'?'poleThrust':pose==='special'?'laserKnife':'twirl');
    if(pose==='ultimate'||f.route==='U'||variant==='staffStorm')return staffStorm(f,k);
    if(variant==='laserKnife')return shearPose(knifeCast[0],knifeCast,k,39);
    if(variant==='twinSpin')return shearPose(pairedReady,[
      [2,-4,-34,-5,-55,-13,-54,-114,43,22,-39,-34,46,-2,.72],
      [4,6,-32,13,-53,26,-43,0,50,16,-37,47,44,8,1.32],
      [7,5,-34,6,-55,-13,-56,173,47,23,-39,149,40,7,1.3],
      [10,10,-31,18,-50,26,-40,294,45,36,-45,360,46,13,1.5],
      [14,6,-35,13,-57,22,-44,378,46,28,-53,446,44,9,1.05],
      [18,-1,-37,4,-60,-7,-42,270,45,20,-55,260,45,3,.45],
      [20,-2,-40,2,-64,-9,-40,223,44,24,-53,296,44,0,.2]
    ],k,20);
    const hits=d?.hits,duration=(d?.length??(pose==='heavy'?32:pose==='special'?40:20))-1;
    const hit=hits?.[0],contact=hit?.start??6;
    const reach=hit?.reach??76;
    if(variant==='poleThrust'||variant==='charge') {
      const up=f.route==='KJJL'?-56:-42;
      const limit=hit?.reach??98+38*(f.charge||0);
      const prep=6*ease((f.charge||0)*4);
      const time=variant==='charge'?prep:max(k,prep);
      return shearPose(poleReady,[
        [6,-6,-31,-9,-53,-23,-40,-8,55,0,-43,0,0,-4,.7],
        [9,0,-33,6,-54,-9,up,0,65,15,up,0,0,2,.9],
        [12,9,-31,21,-49,17,up,0,limit-17,38,up,0,0,14,1.6],
        [16,9,-30,21,-48,16,up,0,limit-16,37,up,0,0,14,1.4],
        [21,6,-32,10,-53,4,-39,0,63,25,-39,0,0,8,.86],
        [26,3,-34,6,-56,1,-43,-27,48,23,-54,0,0,4,.37]
      ],time,duration);
    }
    if(hits?.length>1) {
      const beats=hits;
      const keys=[];
      for(let i=0;i<beats.length;i++) {
        const {start,reach:r}=beats[i],reverse=i%2;
        const before=i?(beats[i-1].start+start)/2:start*.52;
        keys.push([before,-2,-34,-2,-54,-14,reverse?-33:-53,reverse?145:-132,54,12,-39,0,0,3,.83]);
        keys.push([start,9,-31,19,-49,31,reverse?-34:-46,0,r-31,10,-37,0,0,12,1.43]);
      }
      const last=beats.at(-1).start;
      keys.push([last+4,8,-31,17,-50,25,-39,beats.length%2?38:-69,51,8,-37,0,0,10,.93]);
      keys.push([last+8,3,-35,8,-55,14,-40,-17,49,21,-44,0,0,5,.44]);
      return shearPose(poleReady,keys,k,duration);
    }
    const reverse=variant==='rising'||f.route==='JJ'||f.route==='M';
    const air=variant==='air'||f.route==='AJ'||f.route==='AK';
    const end=reverse?-360:360;
    const turn=k<contact?10*k/contact:10+20*(k-contact)/(duration-contact);
    return shearPose(poleReady,[
      [4,-6,-34,-10,-57,-22,reverse?-29:-69,reverse?135:-145,49,18,-42,0,0,-2,.72],
      [7,1,-38,5,-60,1,reverse?-31:-83,reverse?47:-75,50,24,-42,0,0,7,1.16],
      [10,10,-31,22,-49,34,reverse?-30:-42,air?15:0,reach-34,6,-39,0,0,17,1.62],
      [13,11,-29,23,-47,32,reverse?-62:-31,reverse?-53:46,53,7,-39,0,0,17,1.56],
      [17,5,-36,12,-58,8,reverse?-78:-32,reverse?-103:116,52,-11,-52,0,0,12,1.2],
      [20,0,-42,-5,-66,-22,-56,reverse?-182:183,51,20,-61,0,0,5,1.2],
      [24,-4,-40,-2,-61,1,reverse?-37:-80,reverse?-281:258,49,27,-48,0,0,6,.94],
      [30,-2,-40,2,-64,1,-38,end-45,56,21,-58,0,0,0,.16]
    ],turn,30);
  }
  function polePosition(frame,i) {
    const j=5+i*4;
    const x0=round(frame[j]),y0=round(frame[j+1]),angle=frame[j+2]*PI/180;
    if(frame[j+3]<2)return null;
    const l=min(frame[j+3],sin(angle)>.01?(-3-y0)/sin(angle):Infinity);
    return {x0,y0,angle,l,x:round(x0+l*cos(angle)),y:round(y0+l*sin(angle))};
  }
  window.staffTips=(f,k)=>{
    const frame=zenAttack(f,k,f.pose);
    return [polePosition(frame,0),polePosition(frame,1)].filter(Boolean);
  };

  function zenStaff({x0,y0,angle,l},twin) {
    at(0,0);
    const tail=twin?-12:-19;
    const a=axis(x0,y0,x0+cos(angle),y0+sin(angle));
    const bar=(c,x,u,y,v)=>a(c,x,y,u,y,u,v,x,v);
    const r=min(l,117-x0),grip=min(twin?6:8,r-4);
    a(biscuit[0],tail,-1,tail+1,-2,grip+1,-2,grip+1,2,tail+1,2,tail,1);
    bar(biscuit[3],tail+1,grip,-1.6,1.6);
    bar(biscuit[4],tail+2,grip,-1.5,.55);
    bar(biscuit[5],tail+2,grip-1,-1.5,-.5);
    for(let n=tail+3;n<grip-1;n+=5)bar(biscuit[2],n,n+1,.15,1.2);
    a(cocoa[1],grip-1,-1,grip,-3,r-2,-3,r,-1,r,1,r-2,3,grip,3,grip-1,1);
    a(cocoa[2],grip,-1,grip+1,-2,r-2,-2,r-1,-1,r-1,1,r-2,2,grip,2);
    bar(cocoa[3],grip+1,r-2,-2,.3);
    bar(cocoa[4],grip+2,r-3,-2,-1);
    if(r-grip>10)bar(cocoa[5],r-8,r-4,-2,-1);
  }
  // Extend only the horizontal thrust on this fighter's own cached
  // surface. The other fighters can keep their original working buffer.
  function poleExtension(ctx,tip) {
    const edge=X+115,end=X+tip.x,h=Y+tip.y;
    for(const [dy,col] of ['#080a1b','#3f1c23','#ac6347','#89412f','#612b26','#612b26','#3f1c23','#080a1b'].entries()){
      const cut=max(0,abs(dy-3.5)-1.5);
      ctx.fillStyle=col;ctx.fillRect(edge,h-4+dy,end-edge+1-cut,1);
      ctx.fillStyle='#080a1b';ctx.fillRect(end-cut,h-4+dy,1,1);
    }
    ctx.fillStyle='#e89a6a';ctx.fillRect(end-8,h-2,4,1);
  }

  const laserEdge=ramp('661333 e51069 ff315a ff6932 ffba65 ffffb9 ffffff');
  function zenKnife(cx,cy,angle,t) {
    at(0,0);
    const a=axis(cx,cy,cx+cos(angle),cy+sin(angle)),r=laserEdge;
    // Black grip, gold pommel and hooked guard.
    a(ink,-20,-2,-18,-4,-15,-2,-8,-2,-6,-6,-3,-5,-4,0,-3,5,-6,6,-8,2,-16,2,-19,4,-20,2);
    a(ferrule[3],-19,-2,-17,-3,-16,0,-17,3,-19,2);
    a(ferrule[5],-19,-2,-17,-2,-18,0,-19,0);
    a(armour[3],-16,-1,-8,-1,-8,0,-16,0);
    for(const n of [-15,-11])a(ferrule[2],n,-2,n+1,-2,n+2,2,n+1,2);
    a(ferrule[3],-8,0,-6,-5,-4,-5,-6,0,-4,5,-6,5);
    a(ferrule[5],-7,-2,-6,-5,-4,-5,-6,-2);
    a(r[1],-7,-2,-4,-5,10,-4,20,0,9,4,-4,5,-7,2);
    a(r[2],-6,-2,-4,-4,8,-4,18,0,3,4,-4,4);
    a(r[3],-5,-2,2,-4,13,-2,20,0,5,3,-4,3);
    a(r[4],-5,-1,1,-3,14,-1,20,0,3,2,-5,2);
    a(r[6],-5,0,-2,-2,9,-1,20,0,5,2,-1,2);
    a(r[5],-4,1,17,0,4,2,-4,2);
    a(white,-5,0,-3,-1,20,0,-2,1);
    if(t!==undefined) {
      const s=knifeStar(t);
      at(cx+s.x*cos(angle)+2*sin(angle),cy+s.x*sin(angle)-2*cos(angle));
      line(r[4],-s.n,0,s.n,0);line(white,0,-s.n-4,0,s.n+2);
      line(white,-1,-2,1,-2);
      line(white,-1,0,1,0);
    }
  }
  const knifeStar=t=>({x:round(5+8*sin(t*.58)),n:round(2+1.5*cos(t*1.31))});
  let knifeLayer;
  window.drawLaserKnife=(c,x,y,angle=0,t=0)=>{
    if(!knifeLayer) {
      base.fill(0);
      zenKnife(0,0,0);
      expose(0,rigs.zenith);
      knifeLayer=document.createElement('canvas');
      knifeLayer.width=46;knifeLayer.height=18;
      knifeLayer.getContext('2d').putImageData(buffer,23-X,9-Y);
    }
    const s=knifeStar(t);
    c.save();c.imageSmoothingEnabled=false;
    c.translate(round(x),round(y));c.rotate(angle);
    c.drawImage(knifeLayer,-23,-9);
    c.fillStyle='#ffba65';c.fillRect(s.x-s.n,-2,s.n*2+1,1);
    c.fillStyle='#ffffff';c.fillRect(s.x,-s.n-4,1,s.n*2+5);c.fillRect(s.x-1,-2,3,1);
    c.restore();
  };

  function drawZenith(pose,tick,p,f,grip) {
    const t=tick*PI/34,bob=sin(t),walk=pose==='walk',fall=pose==='ko';
    const hurt=pose==='hurt'||fall||grip?.victim;
    const stride=walk?sin(tick*PI/11):0,lift=walk?cos(tick*PI/11):0;
    const active=strikes.includes(pose)||pose==='ultimate';
    const air=divePose('zenith',f)?aboveFloor(f):pose==='jump'||active&&(f.variant==='air'||f.route==='AJ'||f.route==='AK');
    const twin=f.twinStaff>0;
    const end=(f.action?.def?.length??(pose==='ultimate'?112:pose==='special'?40:pose==='heavy'?32:20))-1;
    const k=f.action?.time??round(p*end);
    const stance=twin?pairedReady:poleReady;
    const daze=pose==='daze'&&dazeMotion(p);
    let frame=[0,-2+cos(t),-40+bob+2*abs(stride),2+1.3*cos(t)+(walk?6:0),-64+bob*2+2*abs(stride),
      stance[5]+stride*4,stance[6]+bob*2,stance[7]+stride*13+cos(t)*3,stance[8],stance[9]+stride*2,
      stance[10]+bob*2+stride*3,stance[11]-stride*27,stance[12],0,walk?.94:.1];
    if(grip)frame=[0,grip.hx,grip.hy,grip.cx,grip.cy,grip.x,grip.y,0,0,grip.u,grip.v,0,0,0,grip.wind];
    else if(active)frame=zenAttack(f,k,pose);
    else if(hurt)frame=shearTween([0,-5,-31,-16,-49,-21,-30,15,44,9,-40,-31,twin?42:0,-1,.82],
      fall?[0,1,-37,0,-57,5,-34,0,0,9,-38,0,0,-5,0]:stance,fall?p*2:p);
    else if(daze) {
      const {sway,sink,weight}=daze;
      frame=shearTween(stance,[0,sway*4,-38+9*sink,9*sway,-57+10*sink,
        7*sway,-31+7*sink,19,49,16+sway*8,-36+7*sink,38,twin?39:0,-2,.24],weight);
    } else if(pose==='guard') {
      const push=f.parry?sin(PI*(9-f.parry)/9)*8:0;
      frame=[0,-2+push*.5,-32,1,-54,17+push,-36,-79+push,46,20+push,-52,-107,twin?44:0,-2,.4];
    } else if(air)frame=[0,1,-38,8,-58,-10,-39,17,56,26,-47,-62,twin?42:0,0,.8];
    else if(pose==='win')frame=shearPose(stance,[
      [6,-2,-33,-6,-54,-17,-42,-143,51,19,-47,0,twin?45:0,2,.3],
      [15,3,-41,3,-63,17,-68,-348,55,14,-45,113,twin?47:0,4,1],
      [23,0,-40,1,-63,18,-44,-432,56,12,-39,221,twin?46:0,-3,.76],
      [32,0,-39,1,-61,20,-39,-451,61,11,-40,231,twin?43:0,-5,.26]
    ],p*32,32);
    const [,hx,hy,cx,cy,x,y,,,u,v,,,step]=frame.map(round),wind=frame[14];
    const kind=f.variant||f.action?.def?.variant;
    const knife=!grip&&pose==='special'&&(kind||'laserKnife')==='laserKnife';
    const spin=kind==='twirl'&&!air&&pose==='light';
    const contact=f.action?.def?.hits?.[0]?.start??6;
    const phase=kind==='twinSpin'?(k-4)/8:spin?((k-contact)/(end-contact)-.2)/.6:0;
    const turn=2*PI*clamp(phase),side=sin(turn)>.13?-1:1;
    const back=cos(turn)<-.29;
    const bx=grip?grip.bx:walk?-16*stride:air?-15:knife?-19:-19-step*.26;
    const by=grip?grip.by:air?-14:-5-11*max(0,-lift)-6*max(0,sin(turn));
    const fx=grip?grip.fx:walk?16*stride:air?10:14+step;
    const fy=grip?grip.fy:air?-20:-5-11*max(0,lift)+5*min(0,sin(turn));
    const a=!grip&&!fall&&polePosition(frame,0),b=!grip&&!fall&&polePosition(frame,1);
    const tuck=knife?sin(PI*step/14):0;
    const drive=knife?ease((k-9)/5)*(1-ease((k-20)/10)):0;
    const gust=grip?.victim?min(wind,.35):air?wind+.46:wind;
    zenHair(cx,cy,t,gust,side);
    if(f.chargeWalking){
      zenLeg(true,hx-4,hy,...chargeFoot(f,true),side);
      zenLeg(false,hx+4,hy,...chargeFoot(f,false),side);
    }else{
      zenLeg(true,hx-4,hy,bx,by,air?4:0,side);
      zenLeg(false,hx+4,hy,fx,fy-8*tuck,air?10:5*tuck,side);
    }
    zenArm(true,cx+7*side-11*drive,cy+2,u,v,side);
    if(b)zenStaff(b,!knife);
    zenHand(u,v,grip?.open);
    zenSuit(hx,hy,cx,cy,side,back);
    // Keep the lead elbow outside the silhouette as the staff winds up.
    const raised=y<cy&&(x-cx)*side<0;
    const elbow=knife?shearPose(knifeElbow[0],knifeElbow,k,39):null;
    const high=knife&&k>=10&&k<=14;
    if(high)zenArm(false,cx-7*side+11*drive,cy+2,x,y,side,elbow);
    zenMask(cx+2*side+round((cx-hx)*.15),cy-3+(daze?round(3*daze.drop):0),hurt||daze||sin(t*.5)>.995,side,back);
    if(!high)zenArm(false,cx-7*side+11*drive,cy+2,x,y,raised?-side:side,elbow);
    if(a) {
      zenStaff(a,!!b);
      if(pose==='heavy'&&a.x<114)chargeGlint(a.x,a.y,t,scarlet,heavyCoil(f));
      if(!b&&abs((u-x)*sin(a.angle)-(v-y)*cos(a.angle))<4)zenHand(u,v);
    }
    if(knife&&k>=2&&k<13) {
      const angle=frame[7]*PI/180;
      zenKnife(x+13*cos(angle),y+13*sin(angle),angle,k);
    }
    zenHand(x,y,grip?.open||knife&&k>=13&&k<25);
    if(a&&a.x>117)return {extension:a};
  }
  // Steve. His shaker is shared by hand animation, projectile art and
  // the drinks overhead. Its cap is always 16 px ahead of its centre.
  const chrome=ramp('0b1730 243765 4a6e98 89a9cf badeee ecfcff');
  const tonic=ramp('092b36 0e4656 008a91 16d9c6 7cfdeb e1fff1');
  const canvasVest=ramp('080916 14162b 262946 414469 626e91 b1c0d3');
  const capBlack=ramp('04050c 0d0d1a 1c1b2e 303048 545779 9397ba');
  const stormShell=ramp('07091b 101129 1c2044 303967 474f88 646bbc a6aff7');
  const piping=ramp('04327c 0077c7 00bee3 26f3fb a5faff');
  const toggles=ramp('712338 c5421e ff681c ff9b27 ffd58b');
  const bartender=ramp('552133 9e3932 cf6946 f39465 ffba88 ffd9ae fff4da');
  const tuxedo=ramp('070719 101326 1d2643 37415e 606c87 b1afbc');
  const steveInk={
    0:capBlack[0],1:capBlack[1],2:capBlack[2],3:capBlack[3],
    a:bartender[0],b:bartender[1],c:bartender[2],d:bartender[3],
    e:bartender[4],f:bartender[5],h:bartender[6]
  };
  // A lean jaw under the visor. The cheek mark stays in place as he blinks.
  const steveFace=[
    '.0111100000000000..',
    '.01011bcdddddcccb..',
    '.0110bcdeeeddddcb..',
    '.0101c001dddec100..',
    '.0c10cdd00ded10db..',
    '..ec0cdccddeedccb..',
    '..cd1ceh00efeh00b..',
    '..bcbddeeeefeddeb..',
    '...abdeeeefffeeeb..',
    '....bd1eeeedfeedb..',
    '....bcdeeedcaddc...',
    '.....cdeeeeddddc...',
    '.....bcdeecbbbdb...',
    '......bcddeedec....',
    '.......bcdeeedb....',
    '........bcdeec.....',
    '.........bccc......'
  ].map(row=>Array.from(row,c=>steveInk[c]));
  function steveHead(x,y,t,wind,hurt,lean) {
    at(x,y);
    const blink=hurt||sin(t*.47)>.994;
    for(let j=0;j<steveFace.length;j++){
      const shift=round((16-j)*lean/22);
      for(let i=0;i<steveFace[j].length;i++) {
        let c=steveFace[j][i];
        if(!c)continue;
        if(blink&&j===6&&(i>=7&&i<=9||i>=13&&i<=15))c=bartender[1];
        if(hurt&&j===12&&i>=9&&i<=14)c=bartender[3];
        dot(c,i-9+shift,j-16);
      }
    }
    // Plain six-panel cap, a curved peak and a dark underside.
    at(x+round(lean*.77),y);
    const h=capBlack,dip=round(min(1,wind));
    poly(h[0],-10,-12,-10,-17,-8,-21,-4,-23,3,-23,7,-20,9,-15,7,-14,-4,-14);
    poly(h[2],-9,-14,-9,-18,-7,-21,-4,-22,2,-22,6,-20,8,-15,0,-16);
    poly(h[1],-6,-14,-4,-20,0,-22,3,-21,6,-20,8,-15,1,-16);
    path(h[3],-9,-18,-7,-20,-4,-21,-1,-21);
    path(h[3],1,-21,3,-19,4,-16);
    line(h[4],-8,-20,-6,-21);line(h[3],-1,-23,1,-23);
    dot(h[0],-6,-18);dot(h[0],0,-19);
    poly(h[0],-6,-15,4,-18,10,-18,15,-15,16,-12+dip,14,-11+dip,8,-14,4,-15,-5,-13);
    poly(h[3],-5,-15,5,-18,11,-17,15,-14+dip,8,-16);
    path(h[4],-3,-15,5,-18,10,-18,14,-15,15,-13+dip);
    path(h[5],2,-17,6,-18,8,-18);
    line(h[1],-1,-15,5,-16);
    if(worn)fitting('head',x,y-7);
  }
  function silverShaker(x,y,angle,t,part=0) {
    at(0,0);
    const u=cos(angle),v=sin(angle),a=axis(x,y,x+u,y+v);
    if(part<=0) {
      a(ink,-13,-5,2,-7,5,-7,5,7,2,7,-13,5);
      a(chrome[1],-12,-4,3,-6,4,-5,4,5,3,6,-12,4);
      a(chrome[3],-11,-4,2,-6,5,-5,4,3,-11,2);
      a(chrome[4],-10,-3,3,-5,3,-2,-10,-1);
      a(white,-10,-3,3,-5,3,-4,-10,-2);
      a(chrome[2],-10,1,3,0,3,2,-10,2);
      a(chrome[4],-11,3,3,4,3,5,-11,4);
      a(chrome[4],-12,-3,-10,-3,-10,4,-12,4);
      if(part<0) {
        a(tonic[4],2,-6,4,-6,4,6,2,6);
        return;
      }
    }
    a(ink,2,-7,6,-7,8,-5,11,-4,17,0,11,4,8,5,6,7,2,7);
    a(chrome[1],3,-6,7,-5,15,0,7,5,3,6);
    a(tonic[1],2,-6,6,-6,6,6,2,6);
    a(tonic[3],3,-6,5,-6,5,5,3,5);
    a(white,3,-5,5,-5,5,-2,3,-2);
    a(chrome[3],6,-5,8,-4,16,0,6,4);
    a(white,7,-4,15,0,9,-1,7,1);
    a(ferrule[4],9,-3,11,-3,11,2,9,3);
    line(white,x+12*u,y+12*v,x+16*u,y+16*v);
    if(sin(t*2.5)>.52) {
      at(x+14*u,y+14*v);
      line(tonic[4],-3,0,3,0);line(white,0,-4,0,4);tile(white,0,0,1);
    }
  }
  let shakerLayer;
  window.drawShaker=(ctx,x,y,angle=0,t=0)=>{
    if(!shakerLayer) {
      base.fill(0);
      silverShaker(0,0,0,0);
      expose(0,rigs.steve);
      shakerLayer=document.createElement('canvas');
      shakerLayer.width=35;shakerLayer.height=19;
      shakerLayer.getContext('2d').putImageData(buffer,15-X,9-Y);
    }
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.translate(round(x),round(y));ctx.rotate(angle);
    ctx.drawImage(shakerLayer,-15,-9);
    if(sin(t*.32)>.55) {
      ctx.fillStyle='#f1ffff';ctx.fillRect(11,0,7,1);ctx.fillRect(14,-4,1,9);
    }
    ctx.restore();
  };

  function fieldVest(hx,hy,cx,cy) {
    at(0,0);
    const c=stormShell;
    limb(hx,hy-3,cx,cy+5,8,11,tuxedo,false);
    span(tuxedo[0],cx+1,cy-3,hx+2,hy-4,8,5);
    for(const s of [-1,1]) {
      const x=cx+11*s,u=hx+9*s,m=round(mix(hx,cx,.45))+2;
      // Open bomber shell. The side folds meet the cropped waist band.
      poly(ink,x+5*s,cy+4,x-s,cy-3,cx+2+5*s,cy+1,m+3*s,hy-7,hx+2+4*s,hy,u+4*s,hy-1,u+6*s,hy-9);
      poly(c[2],x+4*s,cy+4,x-s,cy-2,cx+2+6*s,cy+2,m+4*s,hy-7,hx+2+5*s,hy-2,u+3*s,hy-2,u+5*s,hy-9);
      poly(c[3],x+3*s,cy+3,x-s,cy,cx+2+6*s,cy+4,m+5*s,hy-7,u+2*s,hy-8);
      poly(c[1],u+4*s,hy-12,m+5*s,hy-7,u+5*s,hy-8);
      line(c[4],x-2*s,cy+6,m+4*s,hy-7);
      line(c[4],u+2*s,hy-4,u,hy-3);
      line(c[1],u+2*s,hy-2,hx+2+5*s,hy-2);
      line(c[0],x-3*s,cy+8,x+2*s,cy+8);
      line(c[5],x-3*s,cy+7,x+2*s,cy+7);
      rect(toggles[2],x-s-1,cy+8,3,3);line(toggles[4],x-s-1,cy+8,x-s,cy+8);
    }
    // Silver cable chain hanging to a point on the black roll neck.
    const pendant=round(mix(cx,hx,.68))+2;
    for(const s of [-1,1]) {
      const n=cx+2+5*s;
      line(chrome[3],n,cy+2,pendant,hy-7);
      for(const v of [.15,.4,.66,.88])dot(white,round(mix(n,pendant,v)),round(mix(cy+2,hy-7,v)));
    }
    line(white,pendant,hy-8,pendant,hy-6);
    at(cx,cy);
    tile(ink,2,-1,6,5,2);
    path(tuxedo[2],-2,0,1,1,5,1,7,0);
    // High flared collar, backlit on the upper seam and along the lapels.
    for(const s of [-1,1]) {
      const a=(col,...pts)=>poly(col,...pts.map((v,i)=>i%2?v:v*s+1));
      const p=(col,...pts)=>path(col,...pts.map((v,i)=>i%2?v:v*s+1));
      a(ink,5,-5,14,-9,16,-7,13,1,16,3,7,12,5,7,7,1);
      a(c[3],6,-4,14,-8,12,0,8,7,6,8,8,1);
      a(c[1],6,-4,13,-7,10,-1,8,2);
      a(c[4],13,1,15,3,7,10,7,7);
      p(piping[1],6,-4,14,-8,12,0,8,8);
      p(piping[3],6,-5,14,-9,12,-1,9,5);
      p(piping[4],10,-7,14,-9,13,-6);
      p(piping[2],13,3,9,7);
      p(toggles[2],12,1,15,2);p(toggles[4],13,0,15,1);
    }
    at(hx,hy);
    tile(ink,0,-2,11,3);
    rect(canvasVest[2],-10,-4,21,4);line(canvasVest[4],-10,-4,9,-4);
    rect(ink,1,-5,7,6);rect(toggles[2],2,-4,5,4);rect(ink,3,-3,3,2);dot(toggles[4],3,-4);
    path(chrome[3],5,0,8,4,11,3);
    tile(ink,-8,0,7,7,2);
    for(const [i,pal] of [[0,tonic],[1,gold],[2,rose]]) {
      const x=-13+4*i;
      rect(pal[2],x,-3,3,6);rect(pal[4],x,-3,2,5);
      rect(chrome[4],x+1,-6,1,4);rect(ferrule[3],x,-7,3,1);dot(white,x,-3);
    }
    rect(canvasVest[2],-14,1,13,5);rect(canvasVest[4],-13,1,11,1);rect(toggles[2],-9,2,2,2);
    line(canvasVest[1],-13,5,-3,5);
    if(worn)fitting('body',mix(cx,hx,.4),mix(cy,hy,.4));
  }
  function steveArm(far,sx,sy,x,y,pole) {
    at(0,0);
    // A soft bend pole lets the elbow pass behind the upper arm instead
    // of instantly changing sides when a wrist crosses the shoulder.
    const dx=x-sx,dy=y-sy,d=max(1,hypot(dx,dy));
    const out=far?1:-1,flex=Math.sqrt(max(0,256-.25*d*d));
    const bend=2*ease((dx-.83*out*dy+8)/16)-1,bias=1-abs(bend);
    const elbowX=(sx+x)/2+flex*(out*.48*bias-dy*bend/d);
    const elbowY=(sy+y)/2+flex*(.65*bias+dx*bend/d);
    const ex=round(pole?mix(elbowX,pole[0],pole[2]??1):elbowX);
    const ey=round(pole?mix(elbowY,pole[1],pole[2]??1):elbowY);
    const sleeve=axis(sx,sy,ex,ey),n=hypot(ex-sx,ey-sy),k=far?0:1;
    const c=stormShell;
    limb(sx,sy,ex,ey,7,6,c,far);
    sleeve(c[k+1],-6,-4,1,-7,n-2,-5,n-3,5,-1,5);
    sleeve(c[k+2],-5,-4,1,-6,n-4,-5,n-7,1,1,2,-5,0);
    sleeve(c[k+3],-4,-4,0,-6,7,-5,10,-3,2,-3);
    sleeve(c[k+1],4,4,n-5,-1,n-8,4);
    sleeve(c[k+3],n-8,2,n-3,-3,n-3,-2,n-6,2);
    sleeve(piping[k+1],-2,-6,3,-7,9,-6,7,-5,2,-6,-1,-5);
    if(!far){
      sleeve(ink,0,-3,4,-3,5,3,1,3);
      sleeve(toggles[2],1,-2,3,-2,4,2,2,2);
      sleeve(toggles[4],1,-2,3,-2,3,-1,1,-1);
    }
    const arm=axis(ex,ey,x,y),d2=hypot(x-ex,y-ey);
    limb(ex,ey,x,y,6,4,c,far);
    arm(c[k+2],-3,-4,2,-6,d2-3,-4,d2-5,2,3,3);
    arm(c[k+3],-3,-3,2,-5,d2-5,-4,d2-8,-2,3,-2);
    arm(c[k+1],2,4,6,-3,5,3,10,-2,10,4);
    arm(piping[k+1],3,-5,d2-7,-4,d2-8,-3,2,-4);
    const band=axis(x,y,ex,ey);
    band(ink,2,-5,7,-5,7,5,2,5);
    band(c[k+1],3,-4,5,-4,5,4,3,4);
    band(piping[k+2],5,-4,6,-4,6,2,5,2);
    if((worn||costume)&&!far)fitting('arms',sx,sy);
  }
  function stevePalm(x,y,open,far=false,tilt=0) {
    at(x,y);
    const k=far?0:1,s=bartender;
    tile(ink,0,0,4,4,2);tile(s[k+1],0,0,3);
    tile(s[k+2],0,-1,3,2,1);
    for(const i of [-1,0,1]) {
      const l=open?(i===0?8:6):3,w=i*(open?3:2);
      line(s[k+3],1,i*2,l*cos(tilt)-w*sin(tilt),l*sin(tilt)+w*cos(tilt));
    }
    path(s[k+3],-2,-2,-1,-3,2,-3);
    dot(s[k+4],0,-3);
  }
  function steveLeg(far,hx,hy,x,y,kx,ky,moving=false) {
    at(0,0);
    const k=far?0:1;
    limb(hx,hy,kx,ky,7,5,tuxedo,far);
    const crease=axis(hx,hy,kx,ky),d=hypot(kx-hx,ky-hy);
    crease(tuxedo[k+2],2,-4,d-4,-4,d-7,-2,4,-2);
    crease(tuxedo[k],d-8,4,d-3,-1,d-5,4);
    limb(kx,ky,x,y,5,4,tuxedo,far);
    line(tuxedo[k+2],kx+3,ky-2,kx+4,ky+3);
    path(tuxedo[k+1],kx-3,ky-1,kx+1,ky+2,kx-1,ky+4);
    const boot=axis(x,y,kx,ky);
    boot(ink,-2,-5,9,-5,11,5,0,5);
    boot(canvasVest[k],-1,-4,8,-4,10,4,-1,4);
    boot(canvasVest[k+2],2,-4,8,-4,9,-1,5,-2);
    boot(stormShell[k+1],6,-5,8,-5,10,5,8,5);
    boot(toggles[k+1],6,-4,8,-4,8,-2,6,-2);
    at(x,y);
    const s=far&&!moving?-1:1,r=far?7:11;
    poly(ink,-4*s,-2,4*s,-4,6*s,-1,r*s,0,(r+1)*s,5,-5*s,5);
    poly(canvasVest[k],-4*s,-2,3*s,-3,5*s,0,r*s,1,r*s,3,-4*s,3);
    path(tuxedo[k+3],1*s,-2,5*s,0,(r-1)*s,1);
    line(piping[k],-3*s,3,r*s,3);
    if(worn)greaves(kx,ky,x,y);
  }
  // Tick, hip, collar, shaker wrist, free palm, tilt, projected length,
  // step and loose fringe. Only the cap and upper cone spring forward.
  const barReady=[0,-2,-39,2,-63,-12,-46,23,-51,-103,5,0,.06];
  // Run in, plant the lead boot, wind the hips, then sling the bottle
  // upwards with a low sidearm release. A second step takes him offstage.
  const serviceThrow=[
    [0,0,-34,8,-55,-14,-44,25,-60,-81,2,0,.94],
    [3,-2,-39,5,-61,-12,-47,20,-48,-66,2,0,1.12],
    [6,-3,-34,-1,-56,-18,-47,19,-42,-91,2,0,.98],
    [9,-6,-37,-10,-59,-34,-52,22,-56,-123,2,0,.86],
    [11,-8,-34,-13,-54,-40,-50,19,-54,-112,2,0,.91],
    [12,-6,-31,-7,-51,-31,-38,21,-52,-86,2,0,.94],
    [13,-3,-32,2,-53,-13,-31,18,-46,-59,2,0,1.08],
    [14,3,-34,10,-55,11,-34,9,-41,-38,2,0,1.19],
    [15,8,-35,17,-55,33,-42,1,-45,-22,2,0,1.28],
    [16,11,-35,22,-54,46,-52,-4,-49,-17,2,0,1.41],
    [18,12,-34,24,-54,49,-60,-8,-55,-11,2,0,1.38],
    [21,11,-34,21,-54,42,-59,-7,-52,-7,2,0,1.12],
    [25,5,-37,9,-60,24,-48,2,-40,-19,2,0,.69],
    [29,-1,-36,1,-58,4,-43,23,-54,-28,2,0,.32],
    [32,-3,-36,-5,-58,-9,-46,25,-51,-51,2,0,.65],
    [36,-3,-32,-6,-54,-17,-41,19,-43,-62,2,0,.87],
    [39,-4,-37,-7,-59,-13,-45,22,-55,-67,2,0,1.1],
    [41,-4,-34,-7,-56,-8,-41,25,-57,-68,2,0,1.02]
  ];
  const serviceElbow=[
    [0,-15,-32],[3,-19,-44],[6,-23,-39],[9,-34,-41],[11,-34,-37],
    [12,-28,-33],[13,-17,-36],[14,-4,-38],[15,15,-41],
    [16,30,-46],[18,34,-52],[21,30,-49],[25,14,-41],
    [29,-10,-40],[32,-22,-40],[36,-28,-37],[39,-26,-44],[41,-23,-38]
  ];
  const counterElbow=[
    [0,29,-44],[4,26,-37],[7,21,-36],[10,9,-42],[12,11,-38],
    [14,13,-39],[16,6,-48],[18,6,-56],[21,5,-52],[25,8,-40],
    [29,15,-41],[33,12,-43],[36,9,-37],[41,14,-44]
  ];
  const cocktailPose=[
    [0,0,-38,2,-60,-18,-40,25,-40,-51,4,-2,.17],
    [3,0,-35,3,-56,-19,-39,25,-39,-50,4,-2,.17],
    [6,-4,-26,0,-47,-21,-28,24,-28,-48,4,-1,.4],
    [10,2,-45,3,-68,-23,-70,28,-70,-61,4,4,.93],
    [13,0,-44,2,-66,-21,-85,27,-80,-72,4,5,.6],
    [17,-3,-37,-4,-59,-18,-45,24,-55,-81,6,1,.32],
    [20,-7,-31,-9,-52,-24,-34,22,-47,-93,6,-2,.64],
    [22,-3,-35,-2,-59,-6,-38,15,-41,-52,6,0,.88],
    [23,0,-41,2,-66,12,-57,5,-37,-58,6,4,1.13],
    [24,5,-45,6,-68,22,-81,-9,-39,-75,6,7,1.26],
    [27,6,-46,7,-70,19,-95,-15,-49,-86,6,9,1.34],
    [35,3,-38,6,-61,27,-68,8,-39,-45,6,4,.52],
    [44,-3,-38,-2,-61,1,-46,29,-64,-37,6,1,.28],
    [54,1,-40,2,-64,-16,-49,33,-63,-72,6,2,.7],
    [64,4,-37,9,-61,-11,-57,29,-72,-30,6,2,.5],
    [74,-2,-37,-2,-61,7,-49,19,-50,-49,6,1,.25],
    [81,3,-41,7,-64,24,-70,4,-40,-74,6,3,.39],
    [83,2,-37,6,-60,20,-54,5,-41,-75,6,4,.5],
    [87,5,-30,11,-50,21,-32,4,-33,5,6,8,.68],
    [91,-1,-39,4,-63,-12,-40,20,-52,-28,5,4,.48]
  ];
  window.shakerGlasses=k=>{
    const [,,,,,x,y,u]=shearPose(barReady,cocktailPose,min(10,k),94);
    // A pair of fans above the palms. Leave his face clear at the toss.
    return Array.from({length:8},(_,i)=>{
      const n=i%4,side=i<4?-1:1;
      return {x:round(i<4?x:u)+side*(8*n-6),y:round(y)-(n%2?9:20)};
    });
  };
  function mixPose(f,k,pose=f.pose) {
    const def=f.action?.def,hit=def?.hits?.[0],route=f.route;
    const v=f.variant||def?.variant;
    const cast=route==='U'||pose==='ultimate'||v==='cocktails';
    const end=(def?.length??(cast?95:pose==='special'?49:pose==='heavy'?30:21))-1;
    if(f.assistBottle)return shearPose(serviceThrow[0],serviceThrow,k,41);
    if(cast)return shearPose(barReady,cocktailPose,k,94);
    if(route==='P'||v==='cast')return shearPose(barReady,[
      [5,-3,-34,-6,-54,-14,-40,18,-50,-37,5,-2,.4],
      [10,6,-34,14,-53,34,-44,0,-32,-8,7,12,1.35],
      [14,-4,-38,-9,-59,17,-53,4,-33,-27,5,9,1],
      [21,-6,-34,-10,-54,-8,-36,19,-39,-51,5,4,.6]
    ],k,end);
    if(v==='pour'||v==='charge'||route==='K'||(pose==='heavy'&&!route)) {
      // Drive the whole shaker diagonally across the upper chest. The
      // shoulders follow its momentum and both hands share its axis.
      const holding=v==='charge',load=ease((f.charge||0)*6);
      const time=holding?5*load:max(k,load*5);
      const phase=(f.clock??k)*.77,impulse=sin(phase),lag=cos(phase);
      const pitch=-36-6*lag,angle=pitch*PI/180;
      const cx=-4+1.6*impulse,cy=-55-impulse+.6*lag;
      const travel=7.8*impulse-7;
      const shake=shearPose(barReady,[
        [5,-6+.8*impulse,-33-.7*impulse,cx,cy,
          cx+10+travel*cos(angle),cy+7+travel*sin(angle),16,-51,pitch,7,0,.51+.18*lag],
        [7,-4,-31,-1,-53,-2,-39,12,-50,-44,7,2,.75],
        [8,1,-32,7,-54,9,-43,23,-51,-28,7,7,.96],
        [9,5,-34,13,-54,19,-44,12,-42,-10,6,11,1.08],
        [10,9,-32,20,-51,31,-43,1,-38,0,6,13,1.3],
        [13,11,-30,24,-47,37,-40,-4,-39,9,6,13,1.36],
        [17,7,-34,14,-54,27,-43,4,-37,4,6,13,1.03],
        [22,3,-35,7,-57,11,-39,22,-49,-36,5,9,.46],
        [26,-1,-37,3,-60,-5,-42,23,-50,-78,5,2,.21]
      ],time,end);
      const clasp=ease((time-1)/3)*(1-ease((time-8)/2));
      const a=shake[9]*PI/180;
      shake[7]=mix(shake[7],shake[5]+15*cos(a),clasp);
      shake[8]=mix(shake[8],shake[6]+15*sin(a),clasp);
      return shake;
    }
    // Balance over the planted foot, then throw into the rising opponent.
    if(v==='kickWave')return shearPose(barReady,[
      [3,-4,-32,-9,-53,-18,-46,19,-49,-91,6,0,.56],
      [6,5,-39,-4,-62,-24,-52,11,-54,-110,6,6,1.12],
      [8,4,-38,-6,-60,-23,-76,21,-46,-99,6,5,.93],
      [10,2,-36,8,-56,3,-83,15,-41,-51,6,8,1.05],
      [12,8,-37,16,-59,33,-61,-6,-35,-24,6,13,1.44],
      [16,11,-32,21,-51,45,-53,-4,-40,-17,6,15,1.08],
      [23,2,-36,7,-59,17,-39,18,-48,-15,6,10,.45],
      [34,-3,-37,-3,-60,3,-37,22,-53,-40,6,3,.25],
      [38,2,-35,7,-57,14,-41,10,-36,-28,6,4,.58],
      [end-2,-1,-37,3,-61,-8,-41,22,-51,-82,5,1,.28]
    ],k,end);
    if(v==='shaker'||route==='L'||(pose==='special'&&!route))return shearPose(barReady,[
      [3,-7,-35,-11,-58,-31,-54,22,-52,-119,6,0,.65],
      [5,-6,-37,-9,-60,-32,-74,21,-54,-111,6,1,.85],
      [6,-2,-40,-1,-63,-18,-84,23,-53,-89,6,3,1.01],
      [7,3,-40,8,-63,5,-91,17,-44,-55,6,7,1.15],
      [8,6,-37,15,-59,28,-65,5,-38,-16,6,12,1.24],
      [9,8,-33,20,-51,31,-43,-6,-36,0,6,15,1.33],
      [12,11,-31,24,-49,45,-42,-4,-41,5,6,15,1.48],
      [17,8,-34,18,-54,40,-36,-5,-38,16,6,15,1.02],
      [25,1,-37,6,-60,17,-39,18,-48,-15,6,10,.45],
      [31,-3,-37,-3,-60,3,-37,22,-53,-40,6,3,.25],
      [35,1,-37,6,-59,22,-42,15,-40,-27,6,4,.5],
      [38,2,-35,7,-57,14,-41,10,-36,-28,6,4,.58],
      [end-2,-1,-37,3,-61,-8,-41,22,-51,-82,5,1,.28]
    ],k,end);
    const up=v==='rising'||route==='M',air=v==='air'||route==='AJ'||route==='AK';
    const reverse=route==='JJ'||up,finish=route==='JJJ'||route==='JK'||route==='KJJL';
    const start=hit?.start??(route==='JJJ'?4:route==='J'||route==='JJ'||route==='JK'?3:finish?8:6),reach=hit?.reach??77;
    const time=k<start?10*k/start:10+20*(k-start)/(end-start);
    const loaded=route?.length>1&&route.startsWith('J');
    const ready=loaded?[0,5,-35,11,-56,22,-42,5,-38,-13,6,8,.73]:barReady;
    const keys=[
      [4,-4,reverse?-30:-35,-7,reverse?-52:-57,loaded?1:-18,reverse?-31:finish||air?-60:-43,
        19,-44,reverse?10:finish||air?-73:-45,5,loaded?7:0,.62],
      [7,1,-35,7,-55,11,reverse?-33:air?-57:-44,13,-40,reverse?7:-17,8,6,1.04],
      [10,8,-34,17,-52,34,up?-34:air?-48:-43,4,-35,0,reach-50,11,1.38],
      [12,8,-34,17,-52,35,up?-44:-42,2,-35,up?-19:air?22:0,reach-51,12,1.16],
      [15,7,up?-43:-35,15,up?-64:-55,31,up?-63:-42,2,-35,up?-56:air?24:-13,8,10,.93],
      [20,3,-35,10,-56,19,reverse?-46:-39,15,-37,-32,5,8,.58],
      [25,-1,-37,3,-61,-2,-42,21,-47,-66,5,2,.28],
      [30,...barReady.slice(1)]
    ];
    return shearPose(ready,keys,time,30);
  }
  function shakerPoint(frame) {
    const x0=round(frame[5]),y0=round(frame[6]),angle=frame[9]*PI/180,depth=frame[10];
    const u=cos(angle),v=sin(angle);
    const cx=round(x0+depth*u),cy=round(y0+depth*v);
    return {x0,y0,cx,cy,angle,x:round(cx+16*u),y:round(cy+16*v)};
  }
  window.shakerTip=(f,k)=>shakerPoint(mixPose(f,k));

  // The planted boot travels at stage speed in local space. Twelve
  // ticks of the entrance cover exactly 56 pixels, then run in reverse.
  function barStride(tick,assist,speed) {
    const beat=assist?6:10,d=assist?28:beat*speed;
    const time=assist?min(12,tick,42-tick):((tick%20)+20)%20;
    const lead=time>=beat,q=clamp(time/beat-(lead?1:0));
    const planted=d*(.5-q),swing=d*(ease(q)-.5),lift=sin(q*PI)*(assist?13:9);
    return {
      bx:(lead?planted:swing)-(assist?2:0),by:lead?-5:-5-lift,
      fx:(lead?swing:planted)+(assist?4:0),fy:lead?-5-lift:-5
    };
  }
  function drawSteve(pose,tick,p,f,grip) {
    const active=pose==='ultimate'||strikes.includes(pose);
    const t=tick*PI/38,bob=sin(t),walk=pose==='walk',assist=!!f.assistBottle;
    const dir=((Number(!!f.held?.right)-Number(!!f.held?.left))*f.face)||1;
    const beat=dir*tick*PI/10,step=walk?cos(beat):0,lift=walk?abs(sin(beat)):0;
    const air=pose==='jump'||active&&(f.variant==='air'||f.route==='AJ'||f.route==='AK');
    const fall=pose==='ko',hurt=pose==='hurt'||fall||grip?.victim,daze=pose==='daze'&&dazeMotion(p);
    const cast=pose==='ultimate',def=f.action?.def,v=f.variant||def?.variant;
    const end=(def?.length??(cast?95:pose==='special'?49:pose==='heavy'?30:21))-1;
    const k=f.action?.time??round(p*end);
    const toss=!assist&&active&&(v==='shaker'||f.route==='L'||pose==='special'&&!f.route);
    const released=assist&&k>=15||toss&&k>=(v==='kickWave'?12:9)&&k<38||cast&&k>=24&&k<83;
    const glasses=cast&&k<10;
    let frame=walk?
      [0,-1,-36-3*lift,3+dir*2,-59-3*lift,-12-7*step,-45-4*lift,23+6*step,-49-4*step,
        -92-16*step,5,0,.58+.24*lift]:
      [0,-2+cos(t),-39+bob,2+cos(t),-63+1.6*bob,
        -12+cos(t+.6),-46+1.5*bob,23+sin(t+.6),-51+bob,-103+cos(t)*3,5,0,.09];
    if(grip)frame=[0,grip.hx,grip.hy,grip.cx,grip.cy,grip.x,grip.y,grip.u,grip.v,0,0,0,grip.wind];
    else if(active)frame=mixPose(f,k,pose);
    else if(daze) {
      const {weight,sway,sink}=daze;
      frame=shearTween(frame,[0,sway*4,-38+8*sink,8*sway,-58+10*sink,
        -7+11*sway,-30+6*sink,19+sway*7,-33+9*sink,24+13*sway,5,-1,.3],weight);
    } else if(hurt)frame=shearTween([0,-6,-32,-15,-49,-28,-34,9,-39,25,6,-1,.82],
      fall?[0,0,-38,0,-60,-4,-34,9,-38,0,0,-5,.08]:barReady,fall?p*2:p);
    else if(pose==='guard') {
      const push=f.parry?sin(PI*(9-f.parry)/9)*9:0;
      frame=[0,-2+push,-32,2+push,-53,20+push,-40,21+push,-55,-71,6,-2,.58];
    } else if(air)frame=[0,2,-38,9,-60,-14,-39,32,-47,7,5,0,.94];
    else if(pose==='win')frame=shearPose(barReady,[
      [8,-5,-34,-7,-56,-20,-44,16,-41,-88,5,-1,.42],
      [16,2,-43,4,-65,-17,-81,13,-41,-113,6,5,1.16],
      [24,0,-39,3,-61,21,-57,10,-38,-60,5,2,.5],
      [30,0,-38,2,-61,4,-45,17,-39,-69,5,0,.24],
      [34,...barReady.slice(1)]
    ],p*34,34);
    const [,hx,hy,cx,cy,x,y,u,w,,,stride,wind]=frame;
    const windup=toss?ease(k/4)*(1-ease((k-4)/5)):0;
    const reach=cast?ease((k-22)/3)*(1-ease((k-27)/7)):0;
    let feet=grip||(assist||walk?barStride(assist?k:tick*dir,assist,f.s?.speed||3.11):null);
    if(f.chargeWalking&&!assist){
      const [bx,by]=chargeFoot(f,true),[fx,fy]=chargeFoot(f,false);
      feet={bx,by,fx,fy};
    }
    const bx=feet?feet.bx:air?-19:-16+5*reach;
    const by=feet?feet.by:air?-17:-5-10*reach;
    const advance=clamp(stride/13);
    const heel=v==='kickWave'?ease((k-2)/4)*(1-ease((k-7)/4)):0;
    const fx=mix(feet?feet.fx:air?9:16+12*advance-3*windup,58,heel);
    const fy=mix(feet?feet.fy:air?-18:-5-4*sin(advance*PI)-11*windup,-24-33*ease((k-3)/4),heel);
    const moving=walk||assist||f.chargeWalking;
    const trail=moving?max(0,-5-by):0,raise=moving?max(0,-5-fy):0;
    steveLeg(true,hx-4,hy,bx,by,(hx+bx)/2+(walk||air?5:-1)+.81*trail,(hy+by)/2-.5*trail,walk||assist);
    steveLeg(false,hx+4,hy,fx,fy,(hx+fx)/2+(air?17:8+6*windup+.59*raise),
      (hy+fy)/2-(air?14:3+9*windup+.6*raise+8*heel));
    const torque=grip?0:assist?ease((k-11)/5)*(1-ease((k-21)/9)):
      ease((x-cx+5)/23)*ease((wind+.1)/1.1);
    const drive=cx-11+13*torque;
    const relaxed=!grip&&(walk||pose==='idle');
    const settle=relaxed?1:active?1-ease((hypot(x-cx+14,y-cy-17)-2)/13):0;
    const shake=!grip&&active&&(v==='charge'||v==='pour'||f.route==='K');
    const brace=shake?ease(max(v==='charge'?0:k/5,(f.charge||0)*6))*
      (v==='charge'?1:1-ease((k-8)/2)):0;
    const press=clamp((x-cx+2)/14);
    const counter=assist?shearPose(counterElbow[0],counterElbow,k,41).slice(1):
      brace?[cx+23+5*press,cy+14-9*press,brace]:
      settle?[cx+13+5*step,cy+18+3*step,settle]:null;
    steveArm(true,cx+10-13*torque+6*brace,cy+3-2*brace*press,u,w,counter);
    const braced=glasses||pose==='guard'||shake&&(v==='charge'||k<9);
    if(!braced)stevePalm(u,w,grip?.open||cast||toss&&k<21||assist&&k<23,true,assist&&k>=15?PI:-.4);
    fieldVest(round(hx),round(hy),round(cx),round(cy));
    // The pouring arm passes behind the head at the apex of the toss.
    const overhead=cast&&k>=23&&k<=31||toss&&k>=4&&k<=8;
    const pole=assist?shearPose(serviceElbow[0],serviceElbow,k,41).slice(1):
      brace?[cx-13+9*press,cy+19-8*press,brace]:
      settle?[cx-21-step*5,cy+19-step*2,settle]:null;
    if(overhead)steveArm(false,drive,cy+3,x,y,pole);
    steveHead(cx+2,cy-3+round(daze?daze.drop*3:0),t,wind,hurt||daze,(cx-hx)*.16);
    if(!overhead)steveArm(false,drive,cy+3,x,y,pole);
    if(!grip&&!fall&&!released&&!glasses&&!f.assistBottle&&(!cast||k>=16)) {
      const {cx:sx,cy:sy,angle,x:tipX,y:tipY}=shakerPoint(frame);
      const gap=frame[10]-6;
      if(gap>2) {
        const a=round(x+6*cos(angle)),b=round(y+6*sin(angle));
        for(const sign of [-1,1])line(tonic[3],a,b+sign*2,sx,sy+sign*3);
        silverShaker(a,b,angle,t,-1);
      }
      silverShaker(sx,sy,angle,t,gap>2?1:0);
      if(pose==='heavy')chargeGlint(tipX,tipY,t,tonic,heavyCoil(f));
    }
    if(braced)stevePalm(u,w,glasses,true,brace?PI+frame[9]*PI/180:0);
    const flourish=assist&&k<27||released&&toss&&k<18?frame[9]*PI/180:cast&&released?-.8:0;
    stevePalm(x,y,grip?.open||released&&(!assist||k<=26)||glasses||cast&&k<16,false,flourish);
    if(glasses) {
      // Gold rails under the two racks, released with the toss.
      if(k<9)for(const [px,s] of [[x,-1],[u,1]]) {
        at(px,y);
        line(ink,-8*s,-3,21*s,-3);
        line(chrome[4],-8*s,-4,21*s,-4);
        line(ferrule[3],-7*s,-2,20*s,-2);
      }
      return {glasses:window.shakerGlasses(k)};
    }
  }

  // Empty-hand choreography. Keep the wrist targets in arena coordinates
  // so the same box and collar heights work for the whole cast.
  const tossKeys=[
    // The front hand pitches the roast. The other reaches back to the
    // belt during the follow-through and flicks the salamander underarm.
    [3,-5,-30,-8,-51,-29,-43,14,-37,0,-3,.35],
    [6,-6,-36,-4,-58,-24,-73,19,-49,0,2,.52],
    [8,3,-35,13,-56,18,-47,7,-33,0,10,1],
    [9,7,-33,17,-53,28,-45,-2,-34,0,12,1.4],
    [12,9,-30,21,-48,42,-38,-5,-30,0,13,1.5],
    [16,0,-30,5,-50,19,-33,-14,-33,0,5,.45],
    [20,-7,-27,-5,-47,14,-41,-22,-28,0,-3,.28],
    [23,1,-35,9,-56,-6,-34,16,-40,0,8,1],
    [24,6,-36,14,-56,-10,-34,28,-45,0,11,1.4],
    [27,10,-35,21,-56,-7,-39,47,-58,0,14,1.65],
    [33,5,-30,15,-50,-5,-35,36,-40,0,11,.7],
    [39,0,-35,8,-56,-11,-35,25,-49,0,2,.3]
  ];
  // Mugen replaces only the hand targets. Keep each fighter's costume,
  // reach, walk cycle and both feet in the same pixel layer as the weapon.
  function fieldStride(rig,tick,f) {
    const walk=f.ground&&abs(f.vx)>.15,air=!f.ground;
    const run=walk&&f.sprinting&&!f.charging;
    const stride=(rig.stride||14)+(run?6:0);
    const phase=f.chargeWalking?f.chargeStep:tick*PI*2/(rig.pace||22)*Math.sign(f.vx*f.face)*(run?1.35:1);
    const step=walk?sin(phase):0,bob=sin(tick*PI*2/(rig.breath||72));
    const bx=walk?round(-stride*step):air?-18:-stride,fx=walk?-bx:air?9:stride-3;
    const lift=run?15:9;
    const by=-5-(air?8:walk?round(lift*max(0,-cos(phase))):0);
    const fy=-5-(air?17:walk?round(lift*max(0,cos(phase))):0);
    return {walk,air,run,step,bob,bx,by,fx,fy};
  }

  // The outer camera handles somersault rotation. Contract the shoulders,
  // lift the heels and tuck the hands toward the knees inside that rotation.
  function fieldEvade(id,pose,tick,p,f,rig) {
    const slide=f.slideT!=null&&f.slideT>=0;
    const t=slide?f.slideT:f.rollT;
    const tuck=ease(t/.19)*(1-ease((t-.71)/.29));
    const hips=rig.hips||37,w=rig.stride||15;
    const k=(a,b)=>round(mix(a,b,tuck));
    const a=slide?
      {hx:k(0,-4),hy:k(-hips,-20),cx:k(3,15),cy:k(-hips-19,-34),
       bx:k(-w,-32),by:-5,fx:k(w,25),fy:-5,
       x:k(15,-12),y:k(-40,-27),u:k(22,36),v:k(-49,-29),wind:1.9}:
      {hx:k(0,-11),hy:k(-hips,-31),cx:k(3,5),cy:k(-hips-19,-44),
       bx:k(-w,-13),by:k(-5,-17),fx:k(w,2),fy:k(-5,-13),
       x:k(10,7),y:k(-40,-23),u:k(22,12),v:k(-49,-27),wind:.65};
    unarmed(id,pose,tick,p,f,rig,a);
    if(slide){
      at(a.x,a.y);
      const tip=-29,edge=aqua[3];
      span(ink,-3,0,tip,7,4);span(edge,-3,0,tip,7,2);
      line(white,-4,0,tip,7);line(gold[4],-6,-4,-4,5);
      tile(white,tip,7,2,1);
    }
  }

  // Two-handed grips pivot around a shared axis. The heavy weapons use a
  // longer windup and distinct follow-through before both feet settle.
  function fieldBlade(id,pose,tick,p,f,rig,mode) {
    const {walk,air,run,step,bob,bx,by,fx,fy}=fieldStride(rig,tick,f);
    const beam=mode==='plasma',axe=mode==='axe',great=mode==='great';
    const a=f.action,heavy=a?.key==='K',reverse=a?.reverse;
    const t=a?.time||0,impact=a?.start||1;
    const approach=t/impact,after=(t-impact)/max(1,(a?.length||2)-impact);
    const pull=f.charging?.28+.72*f.charge:a?(heavy?1:ease(approach/.5))*(1-ease((approach-.53)/.47)):0;
    const strike=a?ease((approach-.48)/.52)*(1-ease((after-.06)/.68)):0;
    const finish=a?ease(after/.18)*(1-ease((after-.32)/.61)):0;
    const blocking=pose==='guard',hurt=pose==='hurt';
    const swing=blocking?-1.35:hurt?.26:
      (run?-.18:great?-1.07:axe?-.92:-.67)+.04*bob+
      pull*(beam?(heavy?.43:reverse?.91:-1.22):great?-1.35:-1.19)+
      strike*(beam?(heavy?.6:.58):great?.96:.81)+
      finish*(beam?heavy?.18:reverse?-.75:1.08:axe?1.25:1.19);
    const hx=round(7*strike-5*pull+4*finish),hy=round(-(rig.hips||38)+bob+abs(step)*3+5*finish+(blocking?8:air?4:run?4:0));
    const cx=hx+round((run?12:walk?5:3)+5*strike+8*finish-6*pull-(hurt?11:0));
    const cy=hy-(id==='james'?26:21)+(blocking?3:0);
    // Leave room for the point flare within the native pixel buffer.
    const x=min(great?35:beam?38:51,cx+round(18+step*2+10*strike-9*pull));
    const y=cy+round(16+step*2+finish*7-strike*5-pull*(beam&&heavy?-4:18));
    const tip=beam?63+round(17*strike*f.charge):axe?55:83;
    const clearance=axe?21:beam?6:11;
    const angle=min(swing,Math.asin(clamp((-y-clearance)/tip)));
    const c=cos(angle),s=sin(angle);
    const u=beam?cx+round(15-28*strike+6*pull-step*4):round(x-13*c);
    const v=beam?cy+round(8+15*strike+5*pull):round(y-13*s);
    unarmed(id,pose,tick,p,f,rig,{hx,hy,cx,cy,bx,by,fx:fx+round(strike*7),fy,x,y,u,v,wind:run?1.55:walk?.8:.15});
    at(x,y);
    const b=axis(0,0,c,s),edge=rgba(f.fieldKnife.slice(1));
    const hilt=beam?-11:-22;
    b(ink,hilt,-4,-4,-4,-4,4,hilt,4);
    b(steel[3],hilt+1,-2,-5,-2,-5,2,hilt+1,2);
    b(edge,hilt+1,-3,hilt+3,-3,hilt+3,3,hilt+1,3);
    if(axe){
      b(ink,4,-4,tip+2,-5,tip+2,4,4,4);
      b(steel[3],5,-2,tip,-3,tip,1,5,1);
      b(steel[5],6,-2,tip,-2,tip,-1,6,-1);
      b(edge,11,1,30,1,28,3,11,3);
      b(ink,40,-6,32,-14,38,-16,58,-11,59,-5,51,-3,53,6,66,13,52,22,35,23,24,16,37,10,40,5);
      b(steel[3],42,-5,36,-13,55,-9,57,-6,49,-3,51,7,62,13,52,19,36,21,28,16,39,11,42,5);
      b(steel[1],43,2,48,2,50,10,55,12,47,16,35,15,42,10);
      b(edge,28,16,39,16,53,13,62,11,65,13,52,21,36,22);
      b(white,31,18,44,19,57,15,63,12,59,16,51,20,37,21);
      b(edge,36,-14,54,-10,57,-8,41,-10);
      b(gold[4],41,0,45,-4,49,0,45,4);
      b(white,43,0,45,-2,47,0,45,2);
    }else if(beam){
      b(ink,5,-10,10,-8,13,-5,tip-4,-4,tip+1,0,tip-3,4,13,5,10,8,5,10);
      b(edge,10,-4,tip-4,-3,tip,0,tip-4,3,10,4);
      b(white,12,-1,tip-2,-1,tip-1,1,12,2);
      b(steel[4],4,-10,8,-9,12,0,7,9,4,10,6,0);
      b(edge,7,-3,11,0,7,3,5,0);
      for(let n=0;n<3;n++){
        const v=15+((tick+n*13)%(tip-18));
        b(white,v,-5,v+3,-5,v+2,-4,v,-4);
      }
    }else{
      b(ink,4,-13,11,-15,16,-10,tip-14,-10,tip+1,5,tip-10,11,12,11,5,15);
      b(steel[3],8,-10,tip-17,-9,tip-9,-4,tip-7,4,tip-15,9,10,8);
      b(black[2],11,-7,tip-20,-7,tip-10,2,tip-18,5,11,5);
      b(edge,13,6,tip-12,6,tip-20,-5,tip-13,-8,tip,5,tip-10,10,12,10);
      b(white,15,8,tip-11,8,tip-2,4,tip-10,9,15,9);
      b(steel[5],10,-9,tip-16,-9,tip-20,-7,12,-7);
      b(edge,15,-2,47,-2,54,0,47,2,15,2);
      for(let i=0;i<3;i++){
        const z=13+i*7;
        b(steel[4],z,-8,z+2,-8,z+6,4,z+4,4);
      }
      b(ink,4,-15,10,-16,15,-5,14,9,7,16,3,12);
      b(steel[3],5,-13,9,-14,13,-5,12,8,7,14,5,10);
      b(edge,4,0,9,-5,14,0,9,5);
      b(white,7,0,9,-2,11,0,9,2);
    }
    if(f.charging||strike>.8){
      const z=round(3+3*f.charge+sin(tick*.8));
      const tx=round(tip*c),ty=round(tip*s);
      line(edge,tx-z,ty,tx+z,ty);line(edge,tx,ty-z,tx,ty+z);
      tile(white,tx,ty,1);
    }
  }

  function fieldKnife(id,pose,tick,p,f,rig) {
    const mode=f.action?.meleeId||f.meleeId;
    if(mode&&mode!=='knife')return fieldBlade(id,pose,tick,p,f,rig,mode);
    const {walk,air,run,step,bob,bx,by,fx,fy}=fieldStride(rig,tick,f);
    const k=f.action?.time??0,down=f.action?.reverse,thrust=f.action?.key==='K';
    const block=pose==='guard',hurt=pose==='hurt';
    const draw=f.charging?ease(f.charge*2):thrust?1-ease((k-2)/4):0;
    const strike=!f.action?0:thrust?ease((k-2)/4)*(1-ease((k-9)/10)):
      ease(k/3)*(1-ease((k-4)/6));
    const sweep=!f.action||thrust?0:sin(PI*clamp((k+1)/11))*(down?-1:1);
    const pivot=sweep*clamp((k-3)/3),pull=sweep*clamp((3-k)/3);
    const reach=thrust?16:11,wind=run?1.6:walk?.75:.1;
    const hx=round((thrust?8:4)*strike-4*draw);
    const hy=round(-(rig.hips||38)+bob+abs(step)*3+(block?8:air?4:run?3:0)+draw*5+strike*2);
    const cx=hx+round((run?11:walk?6:3)+strike*(thrust?9:7)-5*draw-(hurt?10:0));
    const cy=hy-(id==='james'?26:22)+(block?4:0);
    const x=min(46,cx+round(15+reach*strike-11*draw+step*3+(block?4:0)));
    const y=cy+round((block?4:run?22:18)+pull*12-pivot*21-strike*5+draw*4);
    const u=cx+round(19-strike*31+draw*11-step*(run?13:4));
    const v=cy+round(6+strike*13+draw*6+abs(step)*6);
    unarmed(id,pose,tick,p,f,rig,{hx,hy,cx,cy,bx,by,fx:fx+round(strike*9),fy,x,y,u,v,wind});

    // Telescoping laser knife. The solid white beam reaches its hitbox on frame six.
    const angle=block?-1.36:hurt?.85:mix(run?.32:-.42,-.04,strike)+pull*.89-pivot*1.18+draw*.18;
    const c=cos(angle),s=sin(angle),edge=rgba(f.fieldKnife.slice(1));
    at(x,y);
    const a=axis(0,0,c,s);
    a(ink,-10,-3,-5,-3,-5,3,-10,3);
    a(steel[3],-9,-2,-6,-2,-6,1,-9,1);
    const tip=34+round(38*f.charge*(thrust?strike:draw*.45));
    a(ink,4,-8,9,-8,12,-5,tip-6,-4,tip+2,0,tip-6,4,11,5,9,8,4,8);
    a(edge,9,-4,tip-6,-3,tip,0,tip-6,3,9,4);
    a(rgba('54efff'),10,-3,tip-5,-2,tip,0,tip-6,2,10,3);
    a(white,10,-1,tip-3,-1,tip-1,0,tip-3,1,10,1);
    for(let i=0;i<3;i++){
      const v=11+((tick+i*11)%(tip-10));
      a(edge,v,-5,v+2,-5,v+1,-4,v,-4);
    }
    a(black[3],5,-7,8,-7,8,7,5,7);
    a(gold[3],6,-6,7,-6,7,6,6,6);
    tile(edge,7,0,2);tile(white,7,0,1);
    if(f.charging||strike>.8){
      const z=round(3+3*f.charge+sin(tick*.8));
      const tipX=round(tip*c),tipY=round(tip*s);
      line(edge,tipX-z,tipY,tipX+z,tipY);
      line(edge,tipX,tipY-z,tipX,tipY+z);
      tile(white,tipX,tipY,1);
    }
  }

  function fieldGunner(id,pose,tick,p,f,rig) {
    const {hips=38}=rig,shot=f.action;
    const model=f.fieldGun,command=model==='command',court=model==='court';
    const long=model!=='tb7'&&!command,rail=model==='rail';
    const age=shot?shot.time-(shot.lastFire??shot.start):-1;
    const aim=f.charging||shot?.sustained?1:shot?ease(1+age/shot.start)*(1-ease((p-.63)/.37)):0;
    const kick=age<0?0:ease(age/2)*(1-ease((age-2)/5))*(1+f.charge*.47);
    const {walk,run,air,step,bob,bx,by,fx,fy}=fieldStride(rig,tick,f);
    const guard=pose==='guard',hurt=pose==='hurt';
    const hx=round(-3*kick),hy=round(-hips+bob+abs(step)*3+(guard?7:air?4:0));
    const cx=hx+round((rig.lean||1)*.5+aim*4-kick*3+(hurt?-8:run?10:walk?5:guard?3:0));
    const cy=hy-(id==='james'?26:22)+(guard?4:0);
    const pitch=f.charging?f.barrelPitch:shot?.pitch;
    const angle=guard?-1.18:hurt?.85:mix(.27+.04*bob,pitch||0,aim)-kick*(long?.16:.27);
    const x=cx+round((long?10:14)+aim*5-kick*4+(guard?8:0));
    const y=cy+round((guard?5:17)-aim*7-kick*2+sin(angle)*9);
    const u=x+round((long?17:7)*cos(angle)),v=y+round(6+(long?17:7)*sin(angle));
    unarmed(id,pose,tick,p,f,rig,{hx,hy,cx,cy,bx,by,fx,fy,x,y,u,v,wind:walk?.74:.1});

    const glow=command?lavender:court?gold:rail?aqua:long?flame:willow;
    const end=command?16:court?33:rail?44:long?37:23;
    const firing=age>=0&&age<3;
    at(x,y);
    const a=axis(0,0,cos(angle),sin(angle));
    if(command||court)firearm(command?'sample':'leo',x,y,angle,tick,firing,f.ammo,f.maxAmmo,0);
    else if(!long)firearm('nikolaos',x,y,angle,tick,false,f.ammo,f.maxAmmo,0);
    else {
      a(ink,-12,-8,end,-6,end,4,21,4,19,7,8,7,6,11,0,11,0,3,-13,-1);
      a(steel[2],-11,-7,16,-7,20,-4,11,4,-11,-2);
      a(steel[4],-11,-7,16,-7,21,-5,-11,-5);
      a(black[1],-3,-4,17,-4,13,2,0,2);
      a(glow[3],0,-3,14,-3,12,0,1,0);
      a(steel[3],16,-5,end-1,-5,end-1,2,16,2);
      a(glow[4],16,-3,end,-3,end,-1,16,-1);
      if(rail) {
        a(ink,0,-12,16,-12,16,-7,0,-7);
        a(steel[3],1,-11,12,-11,12,-9,1,-9);
        a(glow[4],12,-11,15,-11,15,-8,12,-8);
        for(let j=18;j<39;j+=6)a(blue[1],j,-6,j+3,-6,j+3,3,j,3);
      } else {
        a(ink,13,0,29,0,29,6,13,6);
        for(let j=14;j<28;j+=3)a(gold[2],j,1,j+2,1,j+2,5,j,5);
        a(steel[4],30,-6,36,-6,36,-5,30,-5);
      }
    }
    if(f.charging||firing&&!command&&!court) {
      if(command)at(x+5*sin(angle),y-5*cos(angle));
      const r=f.charging?3+round((4+2*sin(tick))*f.charge):round((12+f.charge*5)*(1-age*.26));
      a(glow[3],end,-2,end+3,-r,end+6,-3,end+2*r,0,end+5,3,end+7,r,end,2);
      a(white,end,-2,end+r,0,end,2);
    }
    if(age>=0&&age<10){
      const i=6-age*3,j=round(-9-5*age+.59*age*age);
      span(gold[3],i,j,i+round(5*cos(age)),j+round(5*sin(age)),2);
      rect(lemon,i,j,2,2);
    }
  }

  function unarmed(id,pose,tick,p,f,rig,grip) {
    const yang=id==='yang',ape=id==='james';
    const {hips=39,stride=12,width=7,lean=1}=rig;
    const t=tick*PI*2/(rig.breath||76), bob=sin(t);
    const flung=pose==='hurt', victim=pose==='grabbed'||flung;
    const lift=ease(p);
    let hx=0,hy=-hips,cx=lean,cy=-hips-(ape?26:22);
    let bx=-stride,by=-5,fx=stride-4,fy=-5;
    let x,y,u,v,wind=.08,open=false,prop;
    if(grip) {
      ({hx,hy,cx,cy,bx,by,fx,fy,x,y,u,v,wind}=grip);
    } else if(id==='leoni'&&pose==='special') {
      const k=f.action?.time??round(43*p);
      const frame=keyPose(rig,44,tossKeys,k);
      [,hx,hy,cx,cy,x,y,u,v,,,wind]=frame;
      fx+=frame[10];
      open=(k>=9&&k<14)||(k>=24&&k<30);
      if(k<9)prop={kind:'chicken',x,y:y-6};
      else if(k>=15&&k<24)prop={kind:'salamander',x:u,y:v-6,age:k-8};
    } else if(f.haulFrame) {
      const k=f.haulFrame,air=ease((k-90)/9)*(1-ease((k-115)/8));
      const kick=sin(k*.78),reach=round(17*air);
      hx=-3;hy+=round(2*kick);
      cx=hx-3;cy=hy-20;
      bx=round(-14-5*kick-reach*.55);by-=round(9+7*kick+reach*.5);
      fx=round(6+6*kick+reach);fy-=round(13-8*kick);
      x=round(9+reach);y=round(-40+5*kick);
      u=round(-16-reach);v=round(-35-13*kick-19*air);
      wind=1+kick;open=true;
    } else if(victim) {
      // The captive clutches the gripping wrist, knees kicking out of
      // phase. Impact or release frees both arms to trail the fall.
      const up=flung?1:lift, kick=sin(tick*.42);
      hx=round(-4*up+kick*2);
      hy+=round(2*up);
      cx=hx-round(6*up);
      cy=hy-21+round(2*kick);
      bx=round(-stride+up*(6+6*kick));
      by-=round(up*(8+4*kick));
      fx=round(stride-7*up-5*kick);
      fy-=round(up*(9-6*kick));
      x=flung?19:12; y=flung?-31:-46+round(kick*2);
      u=flung?9:-21; v=flung?-69:-28+round(5*kick);
      wind=flung?1.1:.35;
      open=flung;
    } else if(pose==='grab') {
      const reach=ease(p/.32)*(1-ease((p-.48)/.52));
      hx=round(7*reach);hy+=round(9*reach);
      cx=round(mix(lean,19,reach));cy+=round(11*reach);
      x=round(8+32*reach);y=-36-round(8*reach);
      u=round(18+20*reach);v=-43-round(11*reach);
      fx+=round(8*reach);
      open=reach>.3;wind=reach;
    } else if(pose==='carry') {
      const crate=f.carry?.kind==='crate';
      const walk=f.carry?.walk,phase=(f.carry?.time||0)*PI/15;
      const rock=walk?sin(phase):0;
      if(walk) {
        bx=round(-stride*.8*rock);fx=-bx;
        by-=round(8*max(0,-cos(phase)));
        fy-=round(8*max(0,cos(phase)));
      }
      hx=round(mix(4,-3,lift)+rock);
      hy=round(mix(-23,-hips+2,lift)+abs(rock)*3);
      cx=round(mix(12,crate?-3:1,lift)+bob);
      cy=round(mix(crate?-36:-43,-hips-(ape?24:19),lift)+abs(rock)*2+bob);
      const target=crate?27:36;
      const start=f.carry?.offset==null?target:f.carry.offset*(f.face||1);
      const grip=round(mix(start,target,lift));
      if(crate) {
        // Start at the actual box position, supporting its bottom corners
        // as the load transfers from the floor to shoulder height.
        x=grip-13;y=round(-11-39*lift);
        u=grip+12;v=y-2;
      } else {
        x=grip-7;y=-47-round(16*lift);
        u=grip-3;v=y+7;
      }
      wind=.16+abs(rock)*.32;
    } else {
      const crate=f.thrownKind==='crate',pitch=f.throwPitch||0;
      const push=ease(p/.18)*(1-ease((p-.31)/.69));
      const follow=1-ease((p-.38)/.62);
      hx=round(10*push);hy+=round((6+pitch*4)*push);
      cx=round(mix(lean,21,push));cy+=round((7+pitch*8)*push);
      fx+=round(11*push);by-=round(6*push);
      x=round(4+follow*(crate?10:25)+push*(crate?27:18));
      y=round(-35-follow*(crate?15:28)+push*((crate?3:12)+pitch*23));
      u=round(18+(crate?21:15)*follow+15*push);v=y+round(mix(crate?-2:7,-7,push));
      open=follow>.4;wind=1.45*push;
    }

    if(id==='steve')return drawSteve(pose,tick,p,f,{hx,hy,cx,cy,bx,by,fx,fy,x,y,u,v,wind,open,victim});
    if(id==='zenith')return drawZenith(pose,tick,p,f,{hx,hy,cx,cy,bx,by,fx,fy,x,y,u,v,wind,open,victim});
    if(id==='fei')return drawFei(pose,tick,p,f,{hx,hy,cx,cy,bx,by,fx,fy,x,y,u,v,wind,open,victim});
    if(ape&&f.beast>0)
      return silverback(pose,tick,p,f,{hx,hy,cx,cy,bx,by,fx,fy,x,y,u,v,wind,open});
    // James braces high behind his broad forearms. Keep his visor visible.
    if(ape&&!victim)cy-=4;
    if(yang) {
      yangLeg(hx-3,hy,bx,by,victim?4:0,true);
      yangLeg(hx+3,hy,fx,fy,victim?8:0,false);
    } else {
      if(id==='jessie')shoulderBow(cx,cy,t,wind);
      equipment(id,rig,cx,cy,hx,hy,t,wind,true);
      tails(id,rig,hx,hy,cx,cy,t,wind,false);
      leg(id,rig,true,hx,hy,round((bx+hx)/2+5),round((by+hy)/2),bx,by);
      leg(id,rig,false,hx,hy,round((fx+hx)/2+11),round((fy+hy)/2-3),fx,fy);
      tails(id,rig,hx,hy,cx,cy,t,wind,true);
    }
    function arm(far,a,b) {
      if(yang) {
        yangArm(cx,cy,a,b,far);
        at(a,b);tile(ink,0,0,3);tile(silk[3],0,0,2);rect(silk[5],-1,-2,3,3);
        if(open)for(const n of [-1,0,1])line(silk[5],1,n,6,n*3);
        return;
      }
      const sx=cx+(far?width:-width),sy=cy+2;
      const dx=a-sx,dy=b-sy,d=hypot(dx,dy)||1,r=ape?20:15;
      const arc=Math.sqrt(max(0,r*r-.25*d*d));
      const ex=round((sx+a)*.5-arc*dy/d),ey=round((sy+b)*.5+arc*dx/d);
      armSegment(id,rig,sx,sy,ex,ey,a,b,far,open,0);
      if(!far&&id==='x'&&f.riverbound===true&&!f.escort)
        riverArm(sx,sy,ex,ey,a,b,tick,f.stillThreads,pose==='ko');
      if(ape&&open) {
        at(a,b);
        for(let i=-1;i<=1;i++) {
          span(ink,6,i*4,13,i*6,2);
          span(headGorilla[far?2:3],6,i*4,13,i*6,1);
          line(headGorilla[4],7,i*4-1,12,i*6-1);
        }
      }
    }
    arm(true,u,v);
    if(yang) {
      yangDress(hx,hy,cx,cy,t,wind,victim?6:0);
      yangFace(cx+2,cy-1,t,wind,victim);
    } else {
      torso(id,rig,hx,hy,cx,cy);
      at(cx+(id==='sample'?2:id==='pan'||id==='river'?6:4),cy-1);
      face(id,rig,t,wind,victim);
    }
    arm(false,x,y);
    return prop;
  }

  // The browser loads jiahui.js before this script. Native frame tests and
  // local tools which load sprites.js through CommonJS use the same painter.
  if(!window.createJiahuiSprite&&typeof module!=='undefined'&&module.exports)require('./jiahui.js');
  const drawJiahui=window.createJiahuiSprite?.({
    at,dot,line,path,rect,tile,poly,axis,limb,span,fitting,greaves,
    ink,white,black,steel,red,skin,gold,aqua,ease,mix,clamp
  });
  function drawRig(id,pose,tick,p,f,rig) {
    if(id==='jiahui')return drawJiahui?.(pose,tick,p,f);
    // Keep the phase local to this fighter, even in a mirror match.
    if(f.chargeWalking)rig={...rig,chargeWalking:true,chargeStep:f.chargeStep};
    if(f.hp>0&&((f.rollT!=null&&f.rollT>=0)||(f.slideT!=null&&f.slideT>=0)))
      return fieldEvade(id,pose,tick,p,f,rig);
    if(f.fieldKnife)return fieldKnife(id,pose,tick,p,f,rig);
    if(f.fieldGun)return fieldGunner(id,pose,tick,p,f,rig);
    if(f.haulFrame)return unarmed(id,'grabbed',tick,p,f,rig);
    if(f.backToss)return unarmed(id,'hurt',tick,p,f,rig);
    if(pose==='grab'||pose==='carry'||pose==='grabbed'||pose==='throw'||
       (pose==='hurt'&&f.thrown>0)||(id==='leoni'&&pose==='special'&&f.route==='L'&&f.variant==='toss'))
      return unarmed(id,pose,tick,p,f,rig);
    if(id==='james') {
      const awakened=pose==='ultimate'&&(f.action?.time??round(31*p))>=14;
      if(f.beast>0||awakened&&f.beast==null)return silverback(pose,tick,p,f);
      if(awakened)pose='idle'; // The player can end the form during recovery.
    }
    if(pose!=='ko'&&(
      id==='x'&&(!f.gunMode||f.action?.def?.greatsword||pose==='special'||pose==='ultimate'||
        strikes.includes(pose)&&['M','Q','AJ','AK'].includes(f.route))||
      id==='sample'&&f.rulerMode&&pose!=='ultimate'
    ))return steelFighter(id,pose,tick,p,f,rig);
    if(id==='yang')return drawYang(pose,tick,p,f);
    if(id==='steve')return drawSteve(pose,tick,p,f);
    if(id==='zenith')return drawZenith(pose,tick,p,f);
    if(id==='fei')return drawFei(pose,tick,p,f);
    if(pose==='ultimate')return finale(id,p,f,rig);
    if(strikes.includes(pose)){
      const v=f.variant||f.action?.def?.variant;
      if(id==='zoe'){
        const kind=v==='gloveJab'?(f.route==='JJ'?'cross':f.route==='JJJ'?'hook':'jab'):
          v==='gravityUpper'?'upper':v==='cannon'||v==='charge'?'cannon':
          f.route==='L'&&v==='cast'?'gate':null;
        if(kind)return keyedStrike(id,rig,f,p,tick,kind);
      }
      if(id==='river'&&v==='spiralUpper'||id==='lee'&&(v==='catchBar'||v==='throwBar'))
        return keyedStrike(id,rig,f,p,tick,v);
      if(id==='scarlett7'&&v==='diveCannon')return keyedStrike(id,rig,f,p,tick,'dive');
      if(id==='tony'&&f.route==='P')return keyedStrike(id,rig,f,p,tick,'waterShield');
      if(id==='seer'){
        if(v==='openBook')return keyedStrike(id,rig,f,p,tick,'book');
        if((f.goldTime>0||f.action?.gold)&&(v==='particle'||v==='charge'||v==='cannon'))
          return keyedStrike(id,rig,f,p,tick,v==='particle'?'channel':'decree');
      }
    }
    if(id==='nikolaos'&&pose==='heavy'&&(f.variant==='knee'||f.variant==='charge')){
      const k=f.variant==='charge'?0:f.action?.time??round(23*p);
      return medicKnee(max(k,round(4*heavyCoil(f))),Number.isFinite(f.aim)?f.aim:0,rig);
    }
    if(pose==='special'&&f.route==='P'&&orbitGestures[id])
      return technique(id,f.action?.time??round(p*(orbitGestures[id][0]-1)),'P',rig,f.action?.def);
    if(pose==='guard'&&f.variant==='parry'&&(id==='pan'||id==='leoni'))
      return technique(id,9-(f.parry||5),'parry',rig);
    if((id==='pan'||id==='leoni')&&divePose(id,f))
      return technique(id,f.action?.time??0,'AK',rig,f.action?.def,f);
    if(id==='jessie'&&(pose==='light'||pose==='heavy')) {
      const kind=f.variant||f.action?.def?.variant;
      if(kind==='charge'||kind==='railBow'||!kind&&pose==='heavy'&&!f.route)
        return jessieWeaponRig(pose,tick,p,f,rig,true);
      if(kind==='tesla'||!kind&&pose==='light'&&!f.route||['KJ','KJJ','JKJ','AJ','AK'].includes(f.route))
        return jessieWeaponRig(pose,tick,p,f,rig,false);
    }
    // Keep the separate motion launcher and the arrow combo finishers.
    const melee=(pose==='heavy'||pose==='light')&&f.variant!=='shot'&&f.variant!=='draw'&&f.route!=='M';
    if((id==='leo'&&pose==='heavy'&&(!f.variant||f.variant==='headbutt'||f.variant==='charge'))||
       ((id==='jessie'||id==='lily')&&melee&&!f.action?.def?.shots?.length))
      return closeStrike(id,pose,tick,p,f,rig);
    if(strikes.includes(pose)&&['M','Q','AJ','AK'].includes(f.route)) {
      const end=f.action?.def?.length??(f.route==='Q'?15:f.route==='AJ'?17:f.route==='AK'?22:launchers[id][0]+18);
      return technique(id,f.action?.time??round(p*(end-1)),f.route,rig,f.action?.def);
    }
    const {hips,width,lean,stride,breath,pace,ready,win,glow}=rig;
    const stage=strikes.indexOf(pose), active=stage>=0, light=stage===0, heavy=stage===1;
    const special=stage===2;
    const zoe=id==='zoe',scar=id==='scarlett7',lee=id==='lee',river=id==='river';
    const pan=id==='pan',x=id==='x',bow=id==='jessie'||id==='lily',sample=id==='sample',medic=id==='nikolaos';
    const handgun=x&&f.gunMode&&!special;
    const rifle=id==='leo',psy=id==='seer'||id==='tony',ape=id==='james',spy=id==='leoni';
    const gun=sample||medic||handgun||rifle;
    const walk=pose==='walk',jump=pose==='jump',hurt=pose==='hurt',down=pose==='ko';
    const daze=pose==='daze'&&dazeMotion(p);
    const switching=(x||sample)&&!active&&!hurt&&!down&&!daze&&f.switchCD>10?ease((f.switchCD-10)/10):0;
    const guard=pose==='guard',fall=down?ease(p/.65):0, triumph=pose==='win'?ease(p/.5):0;
    const variant=f.variant||(special?controls[id]:light?'jab':heavy&&(bow||gun)?'shot':'');
    const parry=guard&&variant==='parry', rising=active&&variant==='rising';
    const sweep=active&&variant==='sweep',drive=active&&variant==='drive';
    const cross=active&&variant==='cross', jab=active&&variant==='jab';
    const air=active&&variant==='air', rapid=active&&variant==='rapid';
    const particle=light&&variant==='particle';
    const def=f.action?.def, elapsed=f.action?.time||0;
    const cannon=heavy&&variant==='cannon',kickWave=special&&variant==='kickWave';
    const windKick=kickWave&&elapsed<10,followWave=kickWave&&!windKick;
    const shot=active&&variant==='shot', cast=active&&(variant==='cast'||particle||cannon||followWave);
    const shots=def?.shots||[],hits=def?.hits||[];
    const nextShot=shots.find(s=>s.start>=elapsed);
    const lastShot=shots.filter(s=>s.start<=elapsed).pop();
    const firstHit=hits[0];
    const nextHit=hits.find(h=>h.start>elapsed);
    const prevHit=hits.filter(h=>h.start<=elapsed).pop();
    const beatIndex=max(0,hits.indexOf(prevHit));
    const gap=prevHit&&nextHit?(elapsed-prevHit.start)/(nextHit.start-prevHit.start):0;
    const withdraw=sin(PI*gap);
    const reload=gun&&!active&&!guard&&!hurt&&!down&&!daze&&!triumph?f.reload||0:0;
    const tracking=f.aiming&&!reload&&!switching&&(pose==='idle'||walk||jump);
    const aim=(active||tracking)&&Number.isFinite(f.aim)?f.aim:0;
    const aimDegrees=aim*180/PI;
    const finisher=active&&f.route&&f.route.length>=3;
    const holding=bow&&active&&variant==='draw';
    // Lily's reef counter opens with a shove. Draw the follow-up arrow
    // as soon as the bow arm has made contact.
    const release=bow&&(shot||drive&&elapsed>firstHit?.start&&shots.some(s=>s.kind==='arrow'));
    const shove=id==='lily'&&drive&&!release;
    const shoulder=ape&&drive&&special&&(!f.route||f.route==='L');
    const pull=holding?clamp(f.charge||0):0;
    const blade=pan||spy;
    let [prep,strike,follow]=timing(id,stage,p,variant,def);
    const load=heavy&&!bow?heavyCoil(f):0;
    if(variant==='charge')prep=strike=follow=0;
    if(kickWave){
      // Leg and wrist have separate windups, aligned to contacts at 6 and 12.
      prep=windKick?ease(elapsed/3)*(1-ease((elapsed-3)/3)):1-ease((elapsed-9)/3);
      strike=windKick?ease((elapsed-2)/4)*(1-ease((elapsed-7)/3)):
        ease((elapsed-9)/3)*(1-ease((elapsed-16)/(def.length-16)));
      follow=windKick?0:ease((elapsed-12)/6)*(1-ease((p-.67)/.33));
    }
    if(load)prep=mix(prep,gun ? .08 : blade ? .65 : psy||scar||zoe ? .34 : 1,load);
    // Three distinct flicks. Only the wrist recoils on consecutive shots.
    const flick=particle&&lastShot?sin(clamp((elapsed-lastShot.start)/3)*PI):0;
    if(holding){prep=0;strike=1;follow=0;}
    if(release&&f.route==='L') {prep=0;strike=1-ease((p-.64)/.36);}
    const hookKick=river&&f.route==='JKL'&&p>.31;
    const kick=active&&(windKick||river&&(sweep||air||hookKick)||lee&&air);
    const salvo=shot&&((special&&gun)||shots.length>1);
    const muzzle=salvo?(sample ? .26:.27):.35;
    const fire=def?lastShot&&elapsed-lastShot.start<3:
      shot&&p>=muzzle-.026&&p<(salvo ? .72:muzzle+.12)&&(!salvo||cos(p*PI*14)>.02);
    const returnFire=salvo?sin(p*PI*14):fire?1:0;
    const hit=hurt?1-ease(p):down?1-fall:0;
    const t=tick*PI*2/breath, walkPhase=tick*PI*2/pace;
    const stridePhase=walk?sin(walkPhase):0, up=walk?cos(walkPhase):0;
    const bob=sin(t),sway=cos(t+.3),beat=sin(t*2);
    const run=walk?abs(stridePhase):0;
    const wind=min(1,walk ? .63:jump ? .58:.05+strike*.9+fall*.9+load*.65);
    // Fighters change level before a hit and shift weight through their hips.
    const driveX=shot?2:cast?1:kick?12:light?5:drive?12:8;
    const low=sweep?8:drive?5:shot?2:cast?-2:light?1:4;
    const lift=rising?7:0;
    const dip=guard?(parry?3:8):jump?-1:walk?run*3:bob*(lee?2:1.25);
    let hx=round((walk?up*1.2:sway)+strike*driveX-prep*(rising?7:4)-hit*5+parry*3);
    let hy=round(-hips+dip+prep*(rising?11:5)+strike*(low-lift)-triumph*2+withdraw*3);
    if(daze) {
      hx=round(mix(hx,4*daze.sway,daze.weight));
      hy=round(mix(hy,-hips+9*daze.sink,daze.weight));
    }
    const leanX=kick?-24:shoulder?20:bow&&(shot||holding)?-6:shot?2:cast?2:light?5:drive?9:7;
    const sight=sin(aim)*(tracking?1:strike);
    const leanBody=daze?mix(lean,3+8*daze.sway,daze.weight):lean+sight*(sight<0?10:4);
    const cx=hx+round(leanBody+(walk?5:jump?3:guard?-4:0)-prep*7+strike*leanX-hit*11-fall*2-triumph*4+parry*8);
    const cy=hy-(ape?26:lee||medic||pan?23:21)+round(bob+strike*(kick?10:air?6:light?1:2)+prep*3+hit*5+(daze?3*daze.drop:0));
    const headX=cx+round((pan||river?6:sample?2:4)+strike*2-hit*5-triumph*2+min(sight,0)*4);
    const headY=cy-1+round((guard?3:0)+hit*3-triumph*2+prep*2+sight*3);
    const extension=finisher?7:0;
    const target=(prevHit||firstHit)?.reach||rig.reach[min(2,max(0,stage))]+extension;
    let fx=walk?round(stride*stridePhase):stride-4, fy=walk?round(-5-10*max(0,up)):-5;
    let bx=walk?round(-stride*stridePhase):-stride, by=walk?round(-5-10*max(0,-up)):-5;
    let kx=round((walk?10+11*stridePhase:stride)+hx*.85+(guard?2:0));
    let ky=round((hy+fy)*.5-3-abs(fx-13)*.16);
    let rx=round((walk?9-11*stridePhase:-stride*.54)+hx*.65), ry=round((hy+by)*.5+1-run);
    if(sample&&!walk) {
      kx-=2; rx-=2;
    }
    if(daze) {
      kx+=round(5*daze.drop);
      rx+=round(6*daze.drop);
    }
    if(jump||air) {
      fx=5+lean; fy=-16-round(beat*2); kx=stride+6; ky=-hips+2;
      bx=-stride;by=-10;rx=lean-4;ry=-17;
    }
    if(active) {
      fx+=round(strike*(drive?10:6)-prep*2);
      bx-=round(prep*4);
      if(kick) {
        const legReach=target-6;
        const arc=windKick?-24-33*ease((elapsed-3)/4):sweep?-13:air?-22:-42;
        const foot=legReach-withdraw*24,shin=34-withdraw*6;
        const reach=aim?foot*cos(aim):foot;
        const height=aim?-42+foot*sin(aim):arc;
        fx=round(mix(fx,reach,strike));
        fy=round(mix(fy,height+withdraw*10,strike));
        if(strike>.45)fy=min(-11,fy);
        kx=round(mix(kx,shin*cos(aim),strike));
        ky=round(mix(ky,(height-43)*.5-withdraw*6,strike));
        bx+=round(strike*19);rx+=round(strike*5);
      }
    }
    const stowed=id==='jessie'&&!active&&!tracking;
    if(stowed)shoulderBow(cx,cy,t,wind);
    equipment(id,rig,cx,cy,hx,hy,t,wind,true);
    if(down){bx=round(mix(-12,2,fall));by=-5;rx=1;ry=-20;fx=6;fy=-7;kx=10;ky=-24;}
    tails(id,rig,hx,hy,cx,cy,t,wind,false);
    if(!walk||stridePhase>0) {
      leg(id,rig,true,hx,hy,rx,ry,bx,by);
      leg(id,rig,false,hx,hy,kx,ky,fx,fy,kick&&strike>.45);
    } else {
      leg(id,rig,true,hx,hy,kx,ky,fx,fy);
      leg(id,rig,false,hx,hy,rx,ry,bx,by);
    }
    tails(id,rig,hx,hy,cx,cy,t,wind,true);

    // A single articulated chain per arm. The off hand carries the bow
    // while the leading hand travels along the nock during the draw.
    const loose=release&&(def?lastShot&&(!nextShot||elapsed-lastShot.start<2):p>.35&&p<.76);
    let bowPull=holding?pull:0;
    if(release&&nextShot) {
      const strength=nextShot.charge||0;
      bowPull=f.route==='L'?strength:(.45+.55*strength)*clamp(1-(nextShot.start-elapsed)/8);
    } else if(release&&!def)bowPull=1-ease((p-.34)/.08);
    // The hand stays at the cheek for two ticks after the string snaps.
    const drawBack=loose&&f.route==='L'&&lastShot?
      (8+19*(lastShot.charge||0))*(1-ease((elapsed-lastShot.start-2)/8)):round(bowPull*21);
    const bowOut=holding||release;
    const rapidFist=rapid&&(lee||river||ape);
    const farJab=rapidFist?(beatIndex+(gap>.5?1:0))%2===0:shove||jab&&!blade&&!scar&&!bow&&!gun&&!zoe;
    const aimX=30,aimY=-42;
    let bowPose;
    function arm(far) {
      const side=far?1:-1;
      const roll=shoulder?25:farJab||blade||kick||gun||bow?0:9;
      const sx=cx+round((width-1)*side+strike*(far?0:roll)),sy=cy+2;
      const index=far?2:0;
      const idleSwing=sin(t+side*.9);
      let u=cx+ready[index]+round(side*(1.6*sway+beat*.6)-stridePhase*side*(gun?4:9));
      let v=cy+ready[index+1]+round(idleSwing*(lee?3:2)+run*3);
      let angle=ready[4]+sway*4+stridePhase*9;
      if(stowed) {
        u=cx+(far?19:7)+round(side*sway*1.6-stridePhase*side*6);
        v=cy+(far?9:12)+round(idleSwing*2+run*3);
        angle=-45+sway*5+stridePhase*12;
      }
      if(handgun) {
        u=cx+(far?9:17)+round(sway-stridePhase*5);
        v=cy+(far?24:14)+round(beat+run*3);
        angle=-20+round(beat*2);
      }
      if(!far&&switching) {
        u=mix(u,cx-5,switching);v=mix(v,cy+21,switching);
        angle=mix(angle,handgun?89:-104,switching);
      }
      const swings=far?farJab:!farJab;
      if(guard) {
        u=cx+(far?17:13)+(parry?11:0);
        v=cy+(far?2:-7)+(parry?4:0);
        if(sample&&!far){u+=9;v+=5;}
        angle=gun?-48:bow?0:parry?-38:-77;
      } else if(jump) {
        u=cx+(far?19:-12);v=cy+(far?-4:18);
        angle=gun?30:bow?12:58;
      }
      if(hurt||down) {
        u=cx+round(mix(far?17:-13,far?10:1,fall));
        v=cy+round(mix(far?13:23,far?25:30,fall));
        angle=gun?17:bow?21:35;
      }
      if(triumph) {
        const flourish=sin(PI*ease(p/.62));
        u=mix(u,cx+win[index]+idleSwing*2,triumph);
        v=mix(v,cy+win[index+1]+beat,triumph)-flourish*(far?3:6);
        angle=mix(angle,win[4]+sway*4,triumph)-flourish*(blade?42:13);
      }
      if(reload) {
        const motion=sin(reload*.18);
        u=cx+(far?9+4*motion:12); v=cy+(far?23+motion*6:11);
        angle=-28+10*motion;
        if(rifle){
          const change=sin(PI*clamp(reload/24));
          angle=-16-24*change;
          // Lead hand holds the receiver; the other hand follows the magazine.
          u=cx+10;v=cy+13;
          if(far){
            const rad=angle*PI/180,drop=8+13*change;
            u+=9*cos(rad)-drop*sin(rad);v+=9*sin(rad)+drop*cos(rad);
          }
        }
      }
      if(daze) {
        const grip=far?9:gun||blade?6:0;
        u=mix(u,sx+grip+5*daze.drag,daze.weight);
        v=mix(v,sy+(far||medic?24:27)+2*daze.sink,daze.weight);
        angle=mix(angle,48+12*daze.drag,daze.weight);
      }
      if(tracking) {
        // Present the weapon before firing. The support hand follows
        // the grip while the drawing hand rests on the nock.
        if(bow) {u=far?aimX:aimX-6;v=aimY;angle=0;}
        else if(rifle) {u=far?32:14;v=far?-39:-42;angle=0;}
        else if(gun) {u=medic?(far?33:19):(far?18:25);v=medic?-42:-37;angle=0;}
        else if(blade&&!far) {u=19;v=-42;angle=-10;}
        else if(far) {u=24;v=-43;}
        [u,v]=aimPoint(u,v,aim);
        angle+=aimDegrees;
      }
      if(active) {
        const windUp=blade&&!light&&!sweep&&!rising;
        const back=far?16:windUp?-14:-18;
        u=mix(u,cx+back,prep);
        v=mix(v,cy+(far?4:windUp?-16:rising?25:16),prep);
        angle=mix(angle,gun?-40:bow?12:windUp?-118:49,prep);
        let tx,ty,endAngle=0;
        if(particle) {
          const lane=lastShot&&nextShot?
            mix(lastShot.lane,nextShot.lane,ease((elapsed-lastShot.start)/3)):
            nextShot?.lane??lastShot?.lane??0;
          tx=far?cx-9-7*strike:29-6*flick;
          ty=far?cy+18-4*strike:-33+lane+2*flick;
        } else if(kick) {
          tx=cx+(far?23:-18);ty=cy+(far?7:25);
        } else if(cannon||followWave) {
          const recoil=lastShot?sin(PI*clamp((elapsed-lastShot.start)/7)):0;
          tx=(far?22:33)-8*recoil;
          ty=(followWave?-51:-34)+(far?-11:0)-4*recoil;
          endAngle=(followWave?-27:0)-13*recoil;
        } else if(gun&&shot) {
          if(rifle) {
            tx=(far?32:14)-(fire?2:0);ty=far?-39:-42;
            endAngle=fire?-3:0;
          } else if(sample||handgun) {
            const kickback=fire?clamp((elapsed-(lastShot?.start||0))*.7):0;
            tx=far?cx-8:25-kickback*4;
            ty=far?cy+21:-37-kickback*4;
            endAngle=-kickback*23;
            if(handgun&&heavy) {
              const recoil=clamp((elapsed-9)*.5)*(1-ease((elapsed-12)/6));
              tx=far?17:25-9*recoil;
              ty=far?-35:-37-7*recoil;
              endAngle=-39*recoil;
            }
          } else {
            tx=20-(fire?2:0)+(far?15:0);
            ty=-42+(far?3:0)+returnFire*1.3;
            endAngle=(fire?-6:0)+(salvo?returnFire*5:0);
          }
        } else if(bowOut) {
          tx=far?aimX:aimX-6-drawBack;
          ty=aimY;
        } else if(cast&&(!heavy||shots.length)) {
          if(gun||bow) {
            tx=far?34:cx-8;ty=far?-64:-31;
            endAngle=bow?28:37;
          } else {
            tx=far?cx+11:39;
            ty=far?cy+18:-42;
          }
        } else if(shoulder) {
          // James tucks his fists and leads with the plated shoulder.
          tx=far?17:32;ty=far?-45:-21;
        } else if(!swings) {
          tx=cx+(far?(cross?5:13):1);
          ty=cy+(far?11:9);
          if(gun||bow)endAngle=21;
        } else {
          const tip=blade?(pan?49:26):gun?(rifle?30:medic?21:15):bow?8:rig.arm;
          tx=target-tip;
          ty=light?-46:-41;
          if(jab)ty=-50;
          if(sample){endAngle=light?-65:-18;tx+=light?4:1;ty+=6;}
          if(cross)ty=-38;
          if(drive)ty=lee?-37:-43;
          if(air)ty=-25;
          if(rising) {
            ty=-32-32*ease((p-.20)/.29);
            tx-=8*ease((p-.35)/.3);
          }
          if(sweep)ty=-34;
          if(sweep&&sample){endAngle=43-follow*54;ty=-29;}
          if(sweep&&scar)ty=-63+follow*38;
          if(lee&&sweep)ty=-36+follow*15;
          if(rapidFist)ty=far?-49:-38;
          if(lee&&f.route==='JJK') {tx-=8;ty=-41;}
          if(!kick)tx-=withdraw*13;
          if(blade) {
            // Different cuts cross the attack line in different directions.
            const spin=ease((p-.24)/.39);
            endAngle=sweep?24-spin*38:rising?15-spin*76:light?18-spin*43:-23+spin*66;
            if(drive)endAngle=-5+spin*12+(f.route==='JKL'?sin((p-.2)*PI*6)*27:0);
            if(rapid)endAngle=35*sin((p-.15)*PI*7);
            if(air)endAngle=36;
          }
        }
        if(aim&&!kick) {
          [tx,ty]=aimPoint(tx,ty,aim);
          endAngle+=aimDegrees;
        }
        u=mix(u,tx,strike);v=mix(v,ty,strike);
        angle=mix(angle,endAngle,strike);
        if(blade&&!shot&&!cast)angle+=max(0,follow-.45)*(light?-39:32);
        if(load){
          // Support long barrels, cradle the focusing orb, lift the sword
          // behind the shoulder or pull the striking fist down to the hip.
          const stance=gun?(rifle?[14,-42,32,-39,0]:[25,-37,18,-34,0])
            :blade?[-20,-53,17,-43,-126]
            :psy||zoe||scar?[11,-30,22,-46,0]
            :[cx-16,-26,cx+22,-46,0];
          u=mix(u,stance[index],load);v=mix(v,stance[index+1]+bob,load);
          angle=mix(angle,stance[4],load);
        }
      }
      u=round(u);v=round(v);
      if(bow&&far)v=min(-29,v);
      const dx=u-sx,dy=v-sy,len=hypot(dx,dy)||1;
      const radius=ape?20:bow?13:sample?16:15;
      const arc=Math.sqrt(max(0,radius*radius-len*len*.25));
      const dir=triumph>.5&&!far&&win[0]<0?-1:1;
      const ex=round((sx+u)*.5-dir*dy*arc/len),ey=round((sy+v)*.5+dir*dx*arc/len);
      const showPower=active&&swings&&!kick&&!shot&&!holding&&!cast;
      const flash=showPower&&(river||lee||ape)?max(strike,load):parry ? .6:0;
      const palm=(zoe||scar||x||psy||cast)&&!hurt&&!down&&!daze;
      armSegment(id,rig,sx,sy,ex,ey,u,v,far,palm,flash,zoe);
      if(!far&&id==='x'&&f.riverbound===true&&!f.escort)
        riverArm(sx,sy,ex,ey,u,v,tick,f.stillThreads,pose==='ko');
      if(down)return;
      const rad=angle*PI/180;
      if(!far&&blade) saber(id,u,v,min(rad,Math.asin(clamp((-v-4)/(pan?51:38)))),max(load,strike),t);
      if(!far&&switching) {
        at(u,v);
        for(let n=0;n<6;n++) {
          const phase=t*6+n*PI/3,r=round(switching*17);
          tile(ghost[n%2?4:2],cos(phase)*r,sin(phase)*r,1);
        }
      }
      if(!far&&handgun)sidearm(u,v,rad,t,fire,f.ammo,f.mag,reload,true,heavy);
      else if(!far&&gun) firearm(id,u,v,min(rad,Math.asin(clamp((-v-6)/31))),t,fire&&!cast,f.ammo,f.mag,reload);
      if(stowed&&!far) {
        const pitch=guard ? -.89 : jump ? .22 : hurt||daze ? .16 : rad;
        teslaRod(u,v,pitch,tick,parry ? .85 : 0);
      }
      if(far&&bow&&!stowed) bowPose=[u,v,rad,t,loose?0:bowPull,loose];
      const focus=particle?strike*.45:max(load,strike);
      if(psy&&!hurt&&!daze&&(far?!active||guard:active||triumph))
        focusPalm(id,u+4,v-8,t,focus);
      if(!hurt&&!daze&&scar&&!far) atom(u+5,v-10,t,focus);
      if(!hurt&&!daze&&zoe&&((!active&&!triumph&&far)||((active||triumph)&&!far))) pulse(u+5,v-9,t,focus);
      if(!far&&load&&(gun||blade||lee||river||ape)){
        const tip=blade?(pan?49:24):gun?(rifle?39:17):0;
        chargeGlint(u+tip*cos(rad),v+tip*sin(rad),t,glow,load);
      }
      if(!hurt&&cast&&(gun||bow)&&far&&strike>.1) {
        at(u,v);
        if(rifle) {
          tile(ink,3,-6,6,5,2);tile(gold[2],3,-6,5,4,2);
          rect(steel[1],-1,-8,9,4);rect(red[3],1,-7,5,2);
        } else {tile(glow[2],4,-6,5);tile(glow[4],4,-6,4);tile(white,4,-6,2);}
      }
    }
    arm(true);
    torso(id,rig,hx,hy,cx,cy);
    if(daze)tiltedHead(id,rig,headX,headY+round(3*daze.drop),t,wind,daze.tilt);
    else {at(headX,headY);face(id,rig,t,wind,hurt||down);}
    arm(false);
    if(bowPose)energyBow(...bowPose,id==='lily');
  }
  const materials={
    suit:[black,sea,armour,canvasVest,night,rigging,officer,mantle,tuxedo,moss],
    coat:[bodyNavy,bodyArmor,bodyReef,bodySun,chestnut,stormShell,parka,blue,purple,habit],
    silk:[ivory,pearl,silk,bodyCoat],
    metal:[steel,chrome,slab,hookSteel,ash],
    jewel:[laserEdge,gold,aqua,core,bodyBrass,ghost,tonic,piping,amethyst,ferrule,willow,teal,turquoise],
    ribbon:[pink,red,scarlet,rose,knots,toggles]
  };
  // Dark one-pixel silhouette is applied after all layers have been composed.
  function expose(fall,rig) {
    const rim=costume?.jewel||(rig.escort?alloy:rig.glow);
    const a=cos(fall*PI*.5), b=sin(fall*PI*.5);
    let floorY=-Infinity;
    pixels.fill(0);
    for(let i=W;i<pixels.length-W;i++) {
      const c=base[i];
      if(c) {
        const edge=!base[i-W]&&!base[i-W+1];
        if(edge&&base[i+W]&&base[i+W*2])pixels[i]=rim[4];
        else if(!base[i-1]&&base[i+1]&&base[i+2]&&base[i-W])pixels[i]=rim[2];
        else pixels[i]=costume?.map.get(c)??c;
      }
      else if(base[i-1]||base[i+1]||base[i-W]||base[i+W]) pixels[i]=ink;
      else continue;
      if(fall) floorY=max(floorY,a*(floor(i/W)-Y)-b*(i%W-X));
    }
    if(!fall) return;
    // Re-sample in the native grid to keep the outline crisp while toppling.
    base.set(pixels);
    const lift=round(9*sin(fall*PI));
    // Long fabric and tails settle flat instead of supporting the body.
    const ground=min(floorY,round(3+11*b));
    for(let y=-Y;y<H-Y;y++) {
      const fold=clamp(1+(y+lift)/6);
      const v=y+ground+lift+(floorY-ground)*fold;
      for(let x=-X;x<W-X;x++) {
        const u=x-34*b+fold*(floorY-ground)*.3;
        const sx=X+round(a*u-b*v), sy=Y+round(b*u+a*v);
        pixels[(y+Y)*W+x+X]=sx>=0&&sx<W&&sy>=0&&sy<H?base[sy*W+sx]:0;
      }
    }
  }
  // Rotate about the chest. The victim folds flat on the floor, tumbles
  // once in the air, and comes down beneath the head of the fish.
  window.haulTransform=(ctx,f)=>{
    const k=f.haulFrame;
    const flat=ease((k-10)/8)*(1-ease((k-90)/10))+ease((k-114)/9)*(1-ease((k-123)/8));
    const spin=ease((k-92)/22)*2*PI;
    const rattle=k>=18&&k<=90?2*abs(sin(k*PI/3)):0;
    ctx.translate(round(-25*flat),round(-39+18*flat-rattle));
    ctx.rotate(PI*.5*flat+spin);
    ctx.translate(0,39);
  };

  // Remap the original sword, cloth and face to an emissive blue ramp.
  // One scanline in five has thinner opacity, so the environment remains
  // visible without losing the profile of the sword during the blink.
  const ghostLight=ramp('244485 2a7bbc 45b9f1 72dcff a0faff e2ffff ffffff');
  function phantomInk(frame){
    for(let y=0;y<H;y++){
      const sweep=(y+floor(frame*.6))%76;
      const a=sweep<3?250:sweep%5===0?153:224;
      for(let x=0,i=y*W;x<W;x++,i++){
        const c=pixels[i];
        if(!c)continue;
        const value=(c&255)+2*(c>>8&255)+(c>>16&255);
        const shade=c===ink?base[i]?0:4:sweep<3?5:min(6,value>>7);
        pixels[i]=(ghostLight[shade]&0xffffff)|(a<<24);
      }
    }
  }
  // A captured fighter arches back around their centre of mass. The
  // simulation supplies both the centre and the thrower's original facing.
  window.backTossTransform=(ctx,f)=>{
    const a=f.backToss.age;
    const pitch=mix(.08,1.48,ease(a/5))+.45*ease((a-8)/4);
    ctx.translate(0,-40);ctx.rotate(pitch*f.backToss.face*(f.face||1));ctx.translate(0,40);
  };
  // A cache per character also allows animated menu previews and match
  // fighters to share the same native pixel renderer without sharing clocks.
  window.drawFighter = function drawFighter(ctx,id,pose='idle',tick=0,progress=0,f={}) {
    if(!Object.hasOwn(rigs,id)||!Number.isFinite(tick)||!Number.isFinite(progress))return;
    const rig=f.escort===true&&escortRigs[id]||rigs[id];
    let cache=surfaces.get(rig);
    if(!cache) {
      const layer=document.createElement('canvas');
      layer.width=id==='zenith'?W+144:W;
      layer.height=H;
      cache={layer,paint:layer.getContext('2d')};
      surfaces.set(rig,cache);
    }
    const frame=pose==='idle'?floor(tick/2)*2:tick;
    const kit=f.worn;
    const variant=f.variant||f.action?.def?.variant;
    const catching=id==='lee'&&variant==='catchBar',casting=id==='lee'&&variant==='throwBar';
    const k=f.action?.time??round(progress*(catching?27:29));
    const holding=id==='lee'&&(catching?k>=16:casting?k<10:f.barbell);
    const skinKey=rig.escort||f.phantom?'':window.Skins?.active(id,f.costume);
    const key=[frame,pose,progress,variant,f.route,!!f.phantom,skinKey,
      id==='seer'&&(f.goldTime>0||!!f.action?.gold),
      !!f.action?.def?.retreat,!!holding,!!f.backToss,!!f.onFoot,!!f.redRush,
      kit?.head,kit?.body,kit?.arms,kit?.legs,kit?.feet,
      f.sprinting,f.rollT,f.slideT,f.fieldKnife&&[f.fieldKnife,f.action?.meleeId||f.meleeId,f.ground,Math.sign(f.vx)],
      f.fieldGun&&[f.fieldGun,f.charging?f.barrelPitch:f.action?.pitch,f.action?.sustained,f.ground,Math.sign(f.vx),f.maxAmmo],
      f.gunMode,f.rulerMode,f.paint,f.action?.def?.greatsword,f.switchCD,f.parry,f.charge,f.ammo,f.mag,f.reload,
      f.chargeWalking?f.chargeStep:'',f.action?.def?.tier,f.action?.def?.laser,
      f.action?.landedAt,f.action?.def?.hits?.[0]?.start,f.action?.hand,f.rapiers?.length,
      // Linked bow strikes can have the same timing but a longer reach or draw.
      f.y<303&&!f.platform,!!f.bind,f.action?.def?.hits?.[0]?.reach,f.action?.def?.shots?.[0]?.charge,
      f.action?.time,!!f.assistBottle,!!f.action?.tether,f.twinStaff>0,f.action?.staffCatch,f.action?.haul?.tx,f.action?.haul?.fx,f.haulFrame,f.action?.haul?.travel,f.aim,f.aiming,f.carry?.kind,f.carry?.time,f.carry?.walk,f.carry?.offset,f.face,
      f.thrownKind,f.throwPitch,f.thrown>0,f.riverbound,f.stillThreads,f.beast==null?'':f.beast>0].join('/');
    if(cache.key!==key) {
      base.fill(0);
      worn=kit;
      // At contact the bar follows the near wrist, including non-L moves.
      barAngle=holding?(catching?.34*ease((k-22)/5):casting?.34-.54*ease(k/6)+.2*ease((k-6)/4):.34+.09*sin(frame*.2)):null;
      costume=skinKey?window.Skins.livery(skinKey,materials):null;
      const prop=drawRig(id,pose,frame,clamp(progress),f,rig);
      barAngle=null;
      worn=null;
      expose(pose==='ko'?ease(progress/.68):0,rig);
      costume=null;
      if(f.phantom)phantomInk(frame);
      cache.paint.putImageData(buffer,0,0);
      if(id==='zenith') {
        cache.paint.clearRect(W,0,144,H);
        if(prop?.extension)poleExtension(cache.paint,prop.extension);
      } else if(prop?.glasses) {
        prop.glasses.forEach(({x,y},i)=>window.drawCocktail?.(cache.paint,X+x,Y+y,i,0));
      } else if(prop&&window.drawThrownItem)
        window.drawThrownItem(cache.paint,prop.kind,X+prop.x,Y+prop.y,prop.age);
      cache.key=key;
    }
    const smoothing=ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled=false;
    if(catching&&k<16){
      const d=clamp(k/16);
      window.drawBarbell(ctx,-1,-93-93*(1-d*d),-.35*(1-d));
    }
    if(f.backToss){
      ctx.save();window.backTossTransform(ctx,f);ctx.drawImage(cache.layer,-X,-Y-1);ctx.restore();
    } else if(f.haulFrame) {
      ctx.save();
      window.haulTransform(ctx,f);
      ctx.drawImage(cache.layer,-X,-Y-1);
      ctx.restore();
    } else if(pose==='hurt'&&f.thrown>0) {
      // Rotate around the suspended body's centre, then level at impact.
      const roll=ease(progress/.52)*clamp((303-(f.y??283))/20);
      ctx.save();
      ctx.translate(0,-39);ctx.rotate(-1.9*roll);
      ctx.drawImage(cache.layer,-X,-Y+38);
      ctx.restore();
    } else ctx.drawImage(cache.layer,-X,-Y-1);
    ctx.imageSmoothingEnabled=smoothing;
  };
})();
