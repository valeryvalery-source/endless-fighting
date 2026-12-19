// Endless | Fighter sprites. All coordinates are in native arena pixels.
// Limb geometry is rasterized into a reusable, transparent pixel buffer.
(() => {
  'use strict';
  const W = 208, H = 172, X = 92, Y = 152;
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
  const black = ramp('101027 171931 242842 394064 565f87 8997b7');
  const steel = ramp('171731 28324b 425473 687d9f 92acc7 c7dfeb');
  const silver = ramp('374462 647c9b 99b4cc c2d6dd e0edf0 fffff3');
  const blue = ramp('0f1733 182749 224267 366799 619cc3 8ad9fa');
  const aqua = ramp('003d67 08689a 129ed5 27dce7 7ffdfd dafffb');
  const red = ramp('4a1236 841638 be203e f4423b ff8150 ffd585');
  const purple = ramp('1f143d 342054 512d7d 7d4eb2 ac85da d7bef9');
  const pink = ramp('5c1457 9f196e dc2a9d fc58ca ff99ec ffe1ff');
  const gold = ramp('542337 90402d cc6c27 f3a626 ffda55 fff0a1');
  const sand = ramp('612639 a6413a c56b50 ed9871 f4c08f ffdfac');
  const skin = ramp('632843 a14459 d6746e f6ad91 ffd3ad fff1cc');
  const teal = ramp('0d2240 133950 126578 169e9d 54dbbc a4fff0');
  const coral = ramp('611d46 b83049 ec4d35 ff812e ffbc51 ffe593');
  const ash = ramp('181530 30223e 523d54 715774 947a87 d1a694');
  const wood = ramp('371a2f 69312b a85637 cc7945 e8a35e fddb8b');
  const flame = ramp('8d1644 cf1c34 f94022 ff8420 ffd63d ffffc4');
  const ghost = ramp('132859 1b4b94 2981e2 52c8ff 8bffff e4ffff');
  const lavender=ramp('403059 67558b 9585b3 b4acd0 dbd5f1 fdf7ff');
  const turquoise=ramp('073a58 006077 0ca59f 32e3d6 60fff0 deffff');
  const pale=ramp('6c4551 a57070 e49586 ffd0ac ffeacb fff6e9');
  const brown=ramp('26152b 452534 703635 a35a42 cb8465 fdb47c');
  const umber=ramp('361933 58232c 873e35 b16a48 dc935f ffc989');
  const willow=ramp('103039 0c534c 18896d 2cca88 8ef7b8 e0ffdf');
  const ivory=ramp('4a3d64 7c6b8d af9eb4 d7c7cd fff1e5 fffffb');
  // The pivot and cadence are specific to each style of movement.
  // Hands: forward x/y, rear x/y (relative to collar), angle of weapon.
  const rigs={
    pan:{ hips:36, width:8, arm:5, thigh:6, shin:5, shirt:steel, trim:steel, glow:aqua,
      pace:22, breath:63, stride:19, lean:3, ready:[3,19,21,7,32], win:[-14,-20,16,22,-131], reach:[52,63,69] },
    zoe:{ hips:40, width:6, arm:4, thigh:5, shin:4, shirt:black, trim:purple, glow:pink,
      pace:23, breath:83, stride:14, lean:-1, ready:[5,21,24,10,0], win:[19,-13,-9,21,0], reach:[44,52,46] },
    x:{ hips:40, width:8, arm:5, thigh:5, shin:5, shirt:black, trim:steel, glow:ghost,
      pace:26, breath:89, stride:16, lean:1, ready:[-1,21,20,12,27], win:[14,0,15,23,-63], reach:[49,60,59] },
    river:{ hips:36, width:9, arm:6, thigh:6, shin:6, shirt:black, trim:silver, glow:gold,
      pace:21, breath:48, stride:20, lean:2, ready:[3,15,22,6,0], win:[-11,-21,14,2,0], reach:[45,52,57] },
    lee:{ hips:36, width:9, arm:5, thigh:6, shin:5, shirt:silver, trim:silver, glow:turquoise,
      pace:19, breath:36, stride:20, lean:6, ready:[6,6,19,-1,0], win:[13,-17,-9,-18,0], reach:[45,51,57] },
    sample:{ hips:37, width:6, arm:4, thigh:5, shin:4, shirt:silver, trim:lavender, glow:lavender,
      pace:20, breath:64, stride:16, lean:2, ready:[6,15,22,8,-16], win:[18,-13,12,22,-66], reach:[43,46,45] },
    scarlett7:{ hips:40, width:6, arm:4, thigh:5, shin:4, shirt:ivory, trim:ivory, glow:aqua,
      pace:27, breath:85, stride:13, lean:-1, ready:[15,14,-8,19,0], win:[22,-13,-12,5,0], reach:[46,53,59] },
    jessie:{ hips:32, width:6, arm:4, thigh:5, shin:4, shirt:black, trim:black, glow:ghost,
      pace:18, breath:51, stride:15, lean:2, ready:[8,12,23,14,16], win:[10,15,18,-9,-22], reach:[45,51,49] },
    nikolaos:{ hips:37, width:8, arm:5, thigh:6, shin:5, shirt:black, trim:steel, glow:willow,
      pace:24, breath:72, stride:19, lean:1, ready:[5,17,18,13,-6], win:[-8,-11,19,10,-121], reach:[46,48,47] }
  };

  let ox,oy;
  function at(x,y) { ox = X+round(x); oy = Y+round(y); }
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

  function leg(id,rig,back,hx,hy,kx,ky,fx,fy,kick) {
    const joint = back ? -4 : 4;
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
      tile(red[2],6,-10,2);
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

  function face(id,t,wind,hurt) {
    if(id==='pan') return doberman(hurt);
    if(id==='river') return soldier(hurt);
    if(id==='x') return walker(hurt,t,wind);
    const scarlet=id==='scarlett7', sample=id==='sample', medic=id==='nikolaos';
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
    } else if(sample) {
      const l=lavender;
      poly(l[1],-13,4,-13,-11,-10,-18,-5,-21,3,-21,9,-16,10,-11,6,-13,4,-11,2,-15,0,-11,-2,-13,-3,3,-7,6);
      poly(l[3],-12,3,-12,-11,-9,-17,-4,-20,3,-20,8,-16,9,-13,5,-15,3,-12,1,-16,-2,-12,-5,-2,-7,5);
      path(l[5],-12,-12,-9,-17,-5,-20,1,-20);
      path(l[4],-11,1,-10,-11,-6,-17,-1,-19);
      path(l[2],-8,3,-7,-9,-4,-15);
      rect(l[1],-7,-13,2,5);line(l[4],-6,-12,-6,-10);
      line(l[1],-4,-10,10,-10);
      for(const u of [10,4]){
        tile(l[0],u,-9,4);tile(pale[5],u,-9,3);
        rect(l[1],u-2,-10,5,1);
        if(!hurt){rect(l[0],u,-9,2,2);dot(l[4],u,-9);}
      }
      line(purple[2],2,-5,3,-3);line(purple[2],5,-5,5,-4);
      line(l[1],7,-3,9,-3);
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
      for(const x of [-7,10]) for(let i=0;i<5;i++) {
        const u=x-round(i*wind)-i%2+round(i*sin(t*2)*.35);
        tile(brown[1],u,-6+i*3,2);
        line(brown[3],u-1,-5+i*3,u+1,-7+i*3);
        if(i===4)rect(black[0],u-2,6,5,2);
      }
      tile(steel[1],5,-9,5);tile(steel[3],5,-9,4);
      path(steel[5],1,-10,3,-13,7,-12);
      tile(ghost[1],5,-9,3);
      if(!hurt){tile(ghost[3],5,-9,2);tile(white,6,-9,1);}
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

  // Loose cloth is anchored to the hip. Separate panels fall in front of and
  // behind the legs. The hem trails changes of speed and direction.
  function tails(id,rig,hx,hy,cx,cy,t,wind,front) {
    const scar=id==='scarlett7', short=id==='pan'||id==='lee'||id==='nikolaos';
    if(id==='river') return;
    const p=id==='zoe'?purple:rig.shirt;
    const edge=scar?gold:id==='zoe'?pink:id==='x'?ghost:id==='sample'?lavender:p;
    const drag=round(10*wind+sin(t*1.3)*3), v=round(sin(t)*2-7*wind);
    const length=min(-hy-2,short?13:scar?-hy-2:id==='sample'?23:26);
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
    const {shirt:p,width:w,glow:g}=rig;
    const scar=id==='scarlett7', uniform=id==='lee'||id==='sample', zoe=id==='zoe';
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
      if(id==='sample') {
        poly(white,-9,-3,10,-1,7,15,-7,13);
        path(lavender[2],-11,-6,1,2,4,13);
        path(lavender[3],10,-3,7,0,5,6);
        rect(lavender[2],6,9,2,2);
      } else for(let i=0;i<3;i++) rect(gold[3],7,5+i*4,2,2);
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

  function armSegment(id,rig,sx,sy,ex,ey,x,y,far,cast,glint) {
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
      } else if(id==='sample'||id==='nikolaos') {
        tile(steel[1],-1,0,4,4,2);
        tile(id==='sample'?steel[3]:silver[4],-1,0,3,3,1);
        if(id==='sample')rect(red[3],-3,-1,4,3);
        else {rect(willow[2],-2,-2,2,5);rect(willow[2],-3,0,5,1);}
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
    if(id==='lee'||id==='sample'||grace) {
      a(id==='sample'?lavender[2]:gold[2],d-7,-r,d-4,-r,d-2,r,d-5,r);
      a(id==='sample'?lavender[4]:gold[5],d-6,-r,d-5,-r,d-3,r,d-4,r);
    }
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

  function saber(id,x,y,angle,charge,t) {
    at(x,y);
    const curved=id==='x';
    const length=curved?26:35;
    const a=axis(0,0,cos(angle),sin(angle));
    const g=curved?ghost:aqua;
    if(!curved) {
      a(ink,-9,-2,9,-2,9,2,-9,2);
      a(steel[2],-8,-1,8,-1,8,1,-8,1);
      a(ink,2,-7,6,-6,8,-3,8,4,3,7,1,6);
      a(steel[3],3,-6,6,-5,6,4,2,6);
      a(g[4],3,-5,4,-3,4,4,3,5);
    } else {
      // The spatial blade crystallises out of the guard, with floating shards.
      for(let i=0;i<3;i++) {
        const u=6+i*6,v=round(5+sin(3*t+i)*1.7);
        a(g[i+2],u,-v,u+4,-v-2,u+2,2-v);
      }
    }
    const d=length+round(charge*2),end=curved?-5:0;
    a(g[1],4,-4,d-8,-4,d,end-3,d,end+3,4,4);
    a(g[3],5,-3,d-9,-3,d,end-3,d,end+2,5,3);
    a(g[5],6,-2,d-7,-2,d-1,end-2,d-1,end+1,6,1);
    a(g[3],6,-2,12,0,6,0);
    a(white,8,-1,d-4,end-1,8,0);
    const shine=round(8+(d-12)*(.5+.5*sin(t*3)));
    if(!curved) a(ice,shine,-5,shine+1,0,shine,5,shine-1,0);
  }
  function firearm(id,x,y,angle,t,fire,ammo,capacity,reload) {
    at(x,y);
    const pan=id==='pan', tb=id==='nikolaos';
    const p=tb?steel:pan?blue:silver,g=rigs[id].glow;
    const a=axis(0,0,cos(angle),sin(angle));
    const l=tb?23:pan?29:26, back=pan?-14:tb?-6:-10;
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
  function energyBow(x,y,angle,t,pull,released) {
    at(x,y);
    const a=axis(0,0,cos(angle),sin(angle));
    const back=round(6+21*pull);
    for(const f of [-1,1]) {
      a(ink,-8,f*27,-6,f*16,3,f*8,3,0,9,0,9,f*12);
      a(steel[2],-8,f*26,-4,f*16,4,f*8,4,0,8,0,8,f*12);
      a(ghost[3],-8,f*26,-3,f*15,8,f*6,8,f*13,1,f*18);
      a(ghost[5],-7,f*25,7,f*10,7,f*13);
      a(ghost[3],-8,f*27,-back-1,0,-back,0);
      line(pull>.45?ice:ghost[3],-8*cos(angle)-f*26*sin(angle),-8*sin(angle)+f*26*cos(angle),-back*cos(angle),-back*sin(angle));
      a(ghost[1],3,f*11,12,f*18,6,f*17);
      a(ghost[4],4,f*13,10,f*17,6,f*16);
      const d=round(13+sin(t*3+f)*2);
      a(ghost[4],-5,f*26,-4,f*28,-7,f*28);
      if(pull>.3)a(ice,-back+1,f,1,f*d*.15,1,f);
    }
    if(!released) {
      a(ice,-back,-1,17,-1,17,0,-back,0);
      a(ghost[3],10,-4,21,0,10,4,13,0);
      a(white,13,-2,20,0,13,1);
      for(const f of [-1,1])a(ghost[3],-back,f*4,5-back,f,1-back,0);
    } else {
      a(ghost[4],-1,-20,2,-15,5,-1,0,18,-1,19,1,0);
    }
    tile(ghost[3],4,0,4);tile(white,5,0,2);
  }

  const strikes=['light','heavy','special','ultimate'];
  const controls={
    pan:['drive','shot'],zoe:['cast','cast'],river:['drive','rising'],x:['sweep','cast'],
    lee:['drive','drive'],sample:['shot','cast'],jessie:['shot','cast'],
    scarlett7:['cast','rising'],nikolaos:['shot','cast']
  };
  function timing(id,stage,p,variant,def) {
    // Anticipation and follow-through have separate envelopes. Strikes
    // arrive at the relevant combat window, then recover on a longer curve.
    if(stage<0) return [0,0,0];
    const heavy=stage===1, superMove=stage===3;
    const fallback=variant==='rapid' ? .23:stage===0 ? .29:heavy ? .35:
      superMove?({pan:.22,river:.28,scarlett7:.26,lee:.37}[id]||.31):
      ({sample:.26,nikolaos:.27,lee:.37}[id]||.34);
    const salvo=(id==='sample'||id==='nikolaos'||id==='pan')&&variant==='shot';
    const cues=def?[...def.hits,...def.shots].map(move=>move.start/(def.length-1)):[];
    const start=cues.length?max(.10,min(...cues)):fallback;
    const end=max(variant==='rapid'||salvo ? .70:superMove ? .61:stage===2 ? .57:.5,...cues);
    const coil=ease(p/(start*.56))*(1-ease((p-.54*start)/(.46*start)));
    const extend=ease((p-start*.53)/(start*.47))*(1-ease((p-end)/(1-end)));
    const release=ease((p-start)/.32)*(1-ease((p-.67)/.33));
    return [coil,extend,release];
  }
  function drawRig(id,pose,tick,p,f) {
    const rig=rigs[id], {hips,width,lean,stride,breath,pace,ready,win,glow}=rig;
    const stage=strikes.indexOf(pose), active=stage>=0, light=stage===0, heavy=stage===1;
    const special=stage===2, ultimate=stage===3;
    const zoe=id==='zoe',scar=id==='scarlett7',lee=id==='lee',river=id==='river';
    const pan=id==='pan',x=id==='x',bow=id==='jessie',sample=id==='sample',medic=id==='nikolaos';
    const gun=sample||medic||pan&&ultimate;
    const walk=pose==='walk',jump=pose==='jump',hurt=pose==='hurt',down=pose==='ko';
    const guard=pose==='guard',fall=down?ease(p/.65):0, triumph=pose==='win'?ease(p/.5):0;
    const variant=f.variant||(stage>=2?controls[id][stage-2]:light?'jab':heavy&&(bow||gun)?'shot':'');
    const parry=guard&&variant==='parry', rising=active&&variant==='rising';
    const sweep=active&&variant==='sweep',drive=active&&variant==='drive';
    const cross=active&&variant==='cross', jab=active&&variant==='jab';
    const air=active&&variant==='air', rapid=active&&variant==='rapid';
    const shot=active&&variant==='shot', cast=active&&variant==='cast';
    const def=f.action?.def, elapsed=f.action?.time||0;
    const shots=def?.shots||[],hits=def?.hits||[];
    const nextShot=shots.find(s=>s.start>=elapsed);
    const lastShot=shots.filter(s=>s.start<=elapsed).pop();
    const firstHit=hits[0];
    const nextHit=hits.find(h=>h.start>elapsed);
    const prevHit=hits.filter(h=>h.start<=elapsed).pop();
    const beatIndex=max(0,hits.indexOf(prevHit));
    const gap=prevHit&&nextHit?(elapsed-prevHit.start)/(nextHit.start-prevHit.start):0;
    const withdraw=sin(PI*gap);
    const reload=(sample||medic)&&!active&&!guard&&!hurt&&!down&&!triumph?f.reload||0:0;
    const finisher=active&&f.route&&f.route.length>=3;
    const holding=bow&&heavy&&variant==='draw';
    const release=bow&&shot;
    const pull=holding?clamp(f.charge||0):0;
    let [prep,strike,follow]=timing(id,stage,p,variant,bow&&f.route==='K'?null:def);
    if(holding){prep=0;strike=1;follow=0;}
    if(release&&f.route==='K') {prep=0;strike=1-ease((p-.64)/.36);}
    const blade=(pan&&!ultimate)||(x&&(light||heavy||special));
    const double=ultimate&&(scar||river);
    const swing2=double?ease((p-.35)/.14):0;
    const retract=double?sin(PI*ease((p-.31)/.19)):withdraw;
    const hookKick=river&&f.route==='JKL'&&p>.31;
    const kick=active&&(river&&(ultimate||sweep||air||hookKick)||lee&&air);
    const salvo=shot&&((special&&gun)||ultimate||shots.length>1);
    const muzzle=salvo?(pan ? .22:sample ? .26:.27):.35;
    const fire=def?lastShot&&elapsed-lastShot.start<3:
      shot&&p>=muzzle-.026&&p<(salvo ? .72:muzzle+.12)&&(!salvo||cos(p*PI*(pan?36:14))>.02);
    const returnFire=salvo?sin(p*PI*(pan?36:14)):fire?1:0;
    const hit=hurt?1-ease(p):down?1-fall:0;
    const t=tick*PI*2/breath, walkPhase=tick*PI*2/pace;
    const stridePhase=walk?sin(walkPhase):0, up=walk?cos(walkPhase):0;
    const bob=sin(t),sway=cos(t+.3),beat=sin(t*2);
    const run=walk?abs(stridePhase):0;
    const wind=min(1,walk ? .63:jump ? .58:.05+strike*.9+fall*.9);
    // Fighters change level before a hit and shift weight through their hips.
    const driveX=shot?2:cast?1:kick?12:light?5:drive?12:8;
    const low=sweep?8:drive?5:shot?2:cast?-2:light?1:4;
    const lift=rising?(river&&ultimate?-2:7):0;
    const dip=guard?(parry?3:8):jump?-1:walk?run*3:bob*(lee?2:1.25);
    const hx=round((walk?up*1.2:sway)+strike*driveX-prep*(rising?7:4)-hit*5+parry*3);
    const hy=round(-hips+dip+prep*(rising?11:5)+strike*(low-lift)-triumph*2+retract*3);
    const leanX=kick?-24:bow&&(shot||holding)?-6:shot?2:cast?ultimate?-6:2:light?5:drive?9:7;
    const cx=hx+round(lean+(walk?5:jump?3:guard?-4:0)-prep*7+strike*leanX-hit*11-fall*2-triumph*4+parry*8);
    const cy=hy-(lee||medic||pan?23:21)+round(bob+strike*(kick?10:air?6:light?1:2)+prep*3+hit*5);
    const headX=cx+round((pan||river?6:4)+strike*2-hit*5-triumph*2);
    const headY=cy-1+round((guard?3:0)+hit*3-triumph*2+prep*2);
    const extension=finisher?7:0;
    const target=(prevHit||firstHit)?.reach||rig.reach[min(2,max(0,stage))]+extension;
    let fx=walk?round(stride*stridePhase):stride-4, fy=walk?round(-5-10*max(0,up)):-5;
    let bx=walk?round(-stride*stridePhase):-stride, by=walk?round(-5-10*max(0,-up)):-5;
    let kx=round((walk?10+11*stridePhase:stride)+hx*.85+(guard?2:0));
    let ky=round((hy+fy)*.5-3-abs(fx-13)*.16);
    let rx=round((walk?9-11*stridePhase:-stride*.54)+hx*.65), ry=round((hy+by)*.5+1-run);
    if(jump||air) {
      fx=5+lean; fy=-16-round(beat*2); kx=stride+6; ky=-hips+2;
      bx=-stride;by=-10;rx=lean-4;ry=-17;
    }
    if(active) {
      fx+=round(strike*(drive?10:6)-prep*2);
      bx-=round(prep*4);
      if(kick) {
        const legReach=ultimate?55+6*swing2:target-6;
        const arc=ultimate?-35-26*swing2:sweep?-13:air?-22:-42;
        fx=round(mix(fx,legReach-retract*24,strike));
        fy=round(mix(fy,arc+retract*10,strike));
        if(strike>.45)fy=min(-11,fy);
        kx=round(mix(kx,34-retract*6,strike));
        ky=round(mix(ky,(arc-43)*.5-retract*6,strike));
        bx+=round(strike*19);rx+=round(strike*5);
      }
    }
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
    const bowPull=holding?pull:release?
      (nextShot?(.45+.55*(nextShot.charge||0))*clamp(1-(nextShot.start-elapsed)/8):
      def?0:1-ease((p-.34)/.08)):0;
    const bowOut=holding||release;
    const rapidFist=rapid&&(lee||river);
    const farJab=rapidFist?(beatIndex+(gap>.5?1:0))%2===0:jab&&!blade&&!scar&&!bow&&!gun&&!zoe;
    const aimX=29+round(bowPull*4),aimY=-42;
    let bowPose;
    function arm(far) {
      const side=far?1:-1;
      const roll=farJab||blade||kick||gun||bow?0:9;
      const sx=cx+round((width-1)*side+strike*(far?0:roll)),sy=cy+2;
      const index=far?2:0;
      const idleSwing=sin(t+side*.9);
      let u=cx+ready[index]+round(side*(1.6*sway+beat*.6)-stridePhase*side*(gun?4:9));
      let v=cy+ready[index+1]+round(idleSwing*(lee?3:2)+run*3);
      let angle=ready[4]+sway*4+stridePhase*9;
      const swings=far?farJab:!farJab;
      if(guard) {
        u=cx+(far?17:13)+(parry?11:0);
        v=cy+(far?2:-7)+(parry?4:0);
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
        u=cx+(far?12:6); v=cy+(far?22+motion*5:11);
        angle=-38+8*motion;
      }
      if(active) {
        const windUp=blade&&!light&&!sweep&&!rising;
        const back=far?16:windUp?-14:-18;
        u=mix(u,cx+back,prep);
        v=mix(v,cy+(far?4:windUp?-16:rising?25:16),prep);
        angle=mix(angle,gun?-40:bow?12:windUp?-118:49,prep);
        let tx,ty,endAngle=0;
        if(kick) {
          tx=cx+(far?23:-18);ty=cy+(far?7:25);
        } else if(gun&&shot) {
          const barrel=pan?29:medic?23:26;
          tx=41-barrel+2-(fire?2:0)+(far?15:0);
          ty=-42+(far?3:0)+returnFire*1.3;
          endAngle=(fire?-6:0)+(salvo?returnFire*5:0);
        } else if(bowOut) {
          tx=far?aimX:aimX-6-bowPull*21;
          ty=aimY+(far?0:1);
          endAngle=release&&p>.35?-6:0;
        } else if(cast&&(!heavy||shots.length)) {
          const high=ultimate;
          if(gun||bow) {
            tx=far?34:cx-8;ty=far?-64:-31;
            endAngle=bow?28:37;
          } else {
            tx=far?cx+(high?22:11):high?31:39;
            ty=far?cy+(high?-9:18):high?(x?-41:-67):-42;
          }
        } else if(!swings) {
          tx=cx+(far?(cross?5:13):1);
          ty=cy+(far?11:9);
          if(gun||bow)endAngle=21;
        } else {
          const tip=blade?(pan?35:26):gun?(medic?21:25):bow?8:rig.arm;
          tx=target-tip;
          ty=light?-46:-41;
          if(jab)ty=-50;
          if(cross)ty=-38;
          if(drive)ty=lee?-37:-43;
          if(air)ty=-25;
          if(rising) {
            ty=-32-32*ease((p-.20)/.29);
            tx-=8*ease((p-.35)/.3);
          }
          if(sweep)ty=-34;
          if(sweep&&scar)ty=-63+follow*38;
          if(lee&&sweep)ty=-36+follow*15;
          if(rapidFist)ty=far?-49:-38;
          if(lee&&f.route==='JJK') {tx-=8;ty=-41;}
          if(!kick&&!double)tx-=withdraw*13;
          if(ultimate&&lee) {
            tx=54;ty=-31+follow*6;
          }
          if(ultimate&&scar) {
            tx=43-22*retract+8*swing2;
            ty=-34-30*swing2;
          }
          if(blade) {
            // Different cuts cross the attack line in different directions.
            const spin=ease((p-.24)/.39);
            endAngle=sweep?24-spin*38:rising?15-spin*76:light?18-spin*43:-23+spin*66;
            if(drive)endAngle=-5+spin*12+(f.route==='JKL'?sin((p-.2)*PI*6)*27:0);
            if(rapid)endAngle=35*sin((p-.15)*PI*7);
            if(air)endAngle=36;
          }
        }
        u=mix(u,tx,strike);v=mix(v,ty,strike);
        angle=mix(angle,endAngle,strike);
        if(blade&&!shot&&!cast)angle+=max(0,follow-.45)*(light?-39:32);
      }
      u=round(u);v=round(v);
      if(bow&&far)v=min(-29,v);
      const dx=u-sx,dy=v-sy,len=hypot(dx,dy)||1;
      const radius=bow?13:15;
      const arc=Math.sqrt(max(0,radius*radius-len*len*.25));
      const dir=triumph>.5&&!far&&win[0]<0?-1:1;
      const ex=round((sx+u)*.5-dir*dy*arc/len),ey=round((sy+v)*.5+dir*dx*arc/len);
      const showPower=active&&swings&&!kick&&!shot&&!holding&&!cast;
      const flash=showPower&&(river||lee)?strike:parry ? .6:0;
      const palm=(zoe||scar||x||cast)&&!hurt&&!down;
      armSegment(id,rig,sx,sy,ex,ey,u,v,far,palm,flash);
      if(down)return;
      const rad=angle*PI/180;
      if(!far&&blade) saber(id,u,v,min(rad,Math.asin(clamp((-v-4)/38))),strike,t);
      if(!far&&gun) firearm(id,u,v,min(rad,Math.asin(clamp((-v-6)/31))),t,fire&&!cast,f.ammo,f.mag,reload);
      if(far&&bow) bowPose=[u,v,rad,t,bowPull,release&&(def?!!lastShot&&!nextShot:p>.35&&p<.76)];
      if(!hurt&&scar&&(!far||ultimate)) atom(u+5,v-10,t+(far?1:0),strike);
      if(!hurt&&zoe&&((!active&&!triumph&&far)||((active||triumph)&&!far))) pulse(u+5,v-9,t,strike);
      if(!hurt&&cast&&(gun||bow)&&far&&strike>.1) {
        at(u,v);
        tile(glow[2],4,-6,5);tile(glow[4],4,-6,4);tile(white,4,-6,2);
      }
    }
    arm(true);
    torso(id,rig,hx,hy,cx,cy);
    at(headX,headY);
    face(id,t,wind,hurt||down);
    arm(false);
    if(bowPose)energyBow(...bowPose);
  }
  // Dark one-pixel silhouette is applied after all layers have been composed.
  function expose(fall) {
    const a=cos(fall*PI*.5), b=sin(fall*PI*.5);
    let floorY=-Infinity;
    pixels.fill(0);
    for(let i=W;i<pixels.length-W;i++) {
      const c=base[i];
      if(c) pixels[i]=c;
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
  // A cache per character also allows animated menu previews and match
  // fighters to share the same native pixel renderer without sharing clocks.
  window.drawFighter = function drawFighter(ctx,id,pose='idle',tick=0,progress=0,f={}) {
    if(!Object.hasOwn(rigs,id)||!Number.isFinite(tick)||!Number.isFinite(progress))return;
    let cache=surfaces.get(id);
    if(!cache) {
      const layer=document.createElement('canvas');
      layer.width=W;
      layer.height=H;
      cache={layer,paint:layer.getContext('2d')};
      surfaces.set(id,cache);
    }
    const frame=pose==='idle'?floor(tick/2)*2:tick;
    const key=[frame,pose,progress,f.variant,f.route,f.charge,f.ammo,f.mag,f.reload,f.action?.time].join('/');
    if(cache.key!==key) {
      base.fill(0);
      drawRig(id,pose,frame,clamp(progress),f);
      expose(pose==='ko'?ease(progress/.68):0);
      cache.paint.putImageData(buffer,0,0);
      cache.key=key;
    }
    const smoothing=ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cache.layer,-X,-Y-1);
    ctx.imageSmoothingEnabled=smoothing;
  };
})();
