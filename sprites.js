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
  const rigs = {
    // hip height, shoulder width, arm, thigh, shin, head offset, armor, trim, energy
    pan:   [35, 8, 5, 6, 5, 6, steel, steel, aqua],
    zoe:   [39, 6, 4, 5, 4, 4, black, purple, pink],
    evan:  [33,10, 7, 7, 7, 4, steel, gold, red],
    lily:  [34, 6, 4, 5, 4, 5, teal, blue, coral],
    river: [36, 9, 6, 6, 6, 5, black, silver, silver],
    james: [34,12, 9, 7, 6, 9, ash, purple, gold],
    xuan:  [37, 6, 4, 5, 4, 4, silver, gold, flame],
    x:     [39, 7, 5, 5, 5, 4, black, steel, ghost]
  };

  let ox,oy;
  function at(x,y) { ox = X+round(x); oy = Y+round(y); }
  function dot(c,x,y) { base[(y+oy)*W + x+ox] = c; }
  function rect(c,x,y,w,h) {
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
    const w=rig[3], r=rig[4], tech=id==='river'||id==='evan';
    const cloth=id==='xuan', ape=id==='james', fish=id==='lily';
    const custom=profiles[id];
    const pal=custom?rig[6]:tech?steel:cloth?red:ape?ash:id==='pan'?steel:fish?teal:black;
    const boot=custom?(custom.dress==='machine'||custom.dress==='armor'?rig[7]:rig[6]):tech?(id==='river'?black:gold):cloth?silver:ape?ash:id==='pan'?steel:fish?teal:id==='zoe'?purple:black;
    const trim=rig[8], k=back?0:1;
    at(0,0);
    limb(hx+joint,hy,kx,ky,w+1,w-1,pal,back,tech||id==='pan');
    if (id==='zoe'||fish) {
      const y=round(mix(hy,ky,.54));
      const x=round(mix(hx+joint,kx,.54));
      span(ink,x-w,y+1,x+w,y-1,2);
      line(boot[k+2],x-w+2,y+1,x+w,y-1);
      rect(trim[k+2],x+w-2,y-2,2,2);
    }
    limb(kx,ky,fx,fy,r+1,min(4,r-1),boot,back,!ape);
    tile(ink,kx+2,ky,r-1,r-1);
    tile((tech?steel:boot)[k+1],kx+2,ky,r-2,r-2);
    line(boot[k+3],kx+1,ky-r+2,kx+r-1,ky-r+2);
    if (tech || fish || id==='pan') {
      rect(trim[k+2],kx+r-2,ky-1,2,2);
      line(boot[k+3],kx+r-2,ky+5,fx+r-2,fy-3);
    }
    if(kick) {
      tile(ink,fx+2,fy,5,10);
      tile(steel[2],fx+2,fy,4,9);
      rect(silver[3],fx+3,fy-7,2,14);
      return;
    }
    at(fx,fy);
    const t=back?7:10;
    poly(ink,-r,-3, r-1,-4, r+1,-1, t,1,t+1,5,-r,5);
    poly(boot[k],1-r,-2,r-1,-3,r,0,t,2,t,3,1-r,3);
    poly(boot[k+1],-1,-2,r-1,-3,r,0,t,2,1,2,-2,0);
    line(boot[k+3],r,0,t-1,1);
    rect(ape?ash[3]:black[3],2-r,4,t+r-4,1);
    if(!ape) rect(boot[k+3],2-r,1,2,1);
    if(tech) {
      rect(black[0],1-r,0,2*r,2);
      rect(steel[3],2-r,0,r,1);
      rect(steel[5],r-2,0,2,1);
      line(steel[2],r+2,3,t+1,3);
    }
  }

  function longcoat(id,hx,hy,t,flow,front) {
    const pure=id==='xuan', zoe=id==='zoe', dark=id==='x';
    const pal=pure?silver:zoe?purple:dark?black:id==='evan'?gold:purple;
    const bright=pure?gold:zoe?pink:dark?ghost:gold;
    const dy=round(sin(t*.75)*2)-round(flow*8);
    const dx=round(3*cos(t*.75))+round(flow*9);
    at(hx,hy);
    if(!front) {
      poly(ink,-6,-13,6,-10,17,12,27,21+dy,11,26+dy,-7,22+dy,-29-dx,26+dy,-22-dx,19+dy,-35-dx,18+dy,-22,10);
      poly(pal[0],-6,-9,6,-8,16,13,24,20+dy,8,24+dy,-7,19+dy,-25-dx,23+dy,-15,12,-27-dx,16+dy);
      poly(pal[1],6,-4,16,14,24,20+dy,14,22+dy,5,12);
      line(pal[3],19,17+dy,24,20+dy);
    } else {
      const tail=dark||zoe ? 24 : 21;
      poly(ink,-9,-7,1,-2,-3,10,-14,tail,-32-dx,tail+dy,-22-dx,18+dy,-37-dx,17+dy,-26-dx,11+dy,-15,5);
      poly(pal[1],-8,-7,0,-1,-5,10,-15,tail-1,-29-dx,tail+dy-1,-17-dx,16+dy,-34-dx,16+dy,-20,10);
      poly(pal[2],-7,-6,-2,-3,-9,10,-20,18+dy,-33-dx,16+dy,-16,9);
      poly(pal[pure?4:3],-8,-5,-5,-4,-13,8,-25-dx,15+dy,-33-dx,16+dy,-18,8);
      path(bright[pure?3:2],0,-1,-7,12,-17,tail-2,-27-dx,tail+dy-1);
      if (pure) {
        poly(silver[4],0,0,6,-2,10,11,17,23,6,28,2,16);
        path(gold[3],1,0,4,15,8,26,16,22);
        poly(gold[2],10,15,14,20,11,23,8,18);
      }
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
  function robot(hurt,t) {
    tile(ink,0,-10,11,10,6);
    tile(gold[1],0,-10,10,9,5);
    poly(gold[2],-10,-11,-5,-18,2,-19,9,-15,10,-10);
    poly(gold[3],-6,-17,1,-19,6,-17,9,-13,3,-13,0,-16);
    path(gold[5],-6,-18,-1,-20,4,-19,8,-16);
    path(ink,-5,-18,0,-16,3,-11);
    path(gold[4],-2,-18,1,-16,4,-12);
    poly(ink,-5,-12,10,-11,11,-7,9,-1,6,1,0,1,-5,-3);
    poly(steel[3],-4,-9,8,-8,9,-2,6,0,1,0,-4,-4);
    poly(steel[5],0,-8,4,-7,6,-5,7,-2,4,-1,3,-4,0,-6);
    path(ink,0,-9,1,-5,-1,-3,1,0);
    rect(gold[2],-3,-4,3,4);
    tile(ink,-8,-8,4,5);
    tile(gold[2],-8,-8,3,4);
    tile(black[2],-9,-8,2,3);
    line(gold[4],-10,-12,-7,-12);
    tile(ink,7,-10,5);
    tile(red[1],7,-10,4);
    rect(red[3],-3,-11,14,1);
    tile(red[3],7,-10,3);
    if (!hurt) {
      tile(red[5],7,-10,2);
      tile(white,7,-10,1);
      if(sin(t)>0) rect(red[4],10,-10,6,1);
    }
  }
  function gorilla(hurt) {
    const f=black;
    poly(f[1],-17,-10,-11,-17,-13,-17,-7,-20,2,-20,8,-16,12,-10,16,-5,15,0,10,5,1,5,-4,3,-9,6,-8,2,-16,2,-12,-3,-18,-1,-14,-7);
    poly(f[2],-15,-11,-7,-19,4,-18,9,-13,-3,-14,-14,-6,-9,-11);
    path(purple[3],-17,-11,-10,-17,-4,-20,3,-20,7,-17);
    path(f[4],-8,-16,-4,-18,1,-18);
    tile(ink,-6,-10,4);
    tile(ash[3],-6,-10,3);
    tile(ash[1],-5,-10,2);
    poly(ash[3],-2,-13,7,-15,11,-10,14,-7,16,-4,14,0,10,1,3,-1,-2,-6);
    poly(ash[4],3,-7,11,-10,15,-6,15,-3,7,-4);
    poly(ink,-2,-15,3,-16,11,-12,9,-10,4,-10);
    poly(ash[3],0,-15,4,-17,11,-13,11,-12,4,-14);
    if (!hurt) { rect(red[4],6,-12,2,2); dot(white,7,-12); }
    tile(black[1],11,-9,4,2);
    line(ash[4],11,-11,14,-9);
    path(ink,5,-4,8,-5,15,-4);
    line(ash[5],7,-3,13,-3);
    path(ash[2],-2,-2,4,2,10,3,15,-1);
    line(red[1],3,-10,0,-7);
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
  function blaze(x,y,size,t) {
    const f=round(2*sin(t*4+x));
    const a=axis(x,y,x+size,y);
    a(flame[2],-size,0,-size-1,-size-2,-2,-size+f,-4,-size*2-2,2,-size-1,size,-size*2+f,size,0,0,3);
    a(flame[4],-size+1,-1,-1,-size,-2,-size*2,3,-size+1,size,-size-1,size-1,0,0,2);
    a(flame[5],-2,0,0,-size-2,2,0);
    dot(flame[3],x+f-1,y-size*2-5+f);
  }
  // Three agile fighters share a side profile, each has a unique silhouette.
  function profile(id,hurt,t,flow) {
    const sea=id==='lily', fire=id==='xuan';
    const face=sea?teal:fire?red:skin;
    const gleam=sea||fire?gold:pink;
    const m=round(sin(t)*2)-round(flow*6);
    if(sea) {
      poly(coral[1],-6,-4,-20,m,-12,-8,-22,-5+m,-16,-12,-9,-14,-20,-15+m,-12,-21,-3,-23,5,-20,9,-15,3,-6);
      poly(coral[2],-21,-6+m,-14,-12,-4,-14,-13,-9,-17,-4+m,-11,-6,-15,-2+m,-8,-4,3,-9,6,-15,-3,-19,-17,-16+m,-8,-21,1,-22,6,-20,9,-16,-2,-9);
      path(coral[4],-18,-17+m,-12,-20,-5,-21,-1,-19);
      path(aqua[3],-21,-6+m,-15,-12,-6,-14);
      line(coral[3],-13,-11,-5,-12);
    } else if (fire) {
      poly(silver[1],4,-18,-5,-20,-12,-12,-16,0,-26,10+m,-10,8+m,-1,2);
      poly(silver[4],3,-18,-6,-18,-11,-12,-15,2,-23,9+m,-13,6+m,-3,-5);
      path(gold[2],-20,6+m,-13,0,-9,-11,0,-19);
      path(gold[4],-18,6+m,-11,0,-7,-11,-1,-17);
      for(let i=-1;i<3;i++) {
        const y=-13+i*4;
        poly(gold[3],-10,y,-17,y-3,-11,y-2);
      }
      for(let i=0;i<4;i++) blaze(-7+4*i,-14+(i-1)*(i-1),4,t+i);
    } else {
      poly(black[1],7,-12,8,-17,3,-20,-6,-19,-13,-14,-23,-14+m,-17,-11+m,-9,-11,-24,-7+m,-16,-5+m,-28,3+m,-17,2+m,-6,-2,-14,5+m,0,1);
      poly(black[3],-23,-8+m,-10,-12,-19,-13+m,-10,-15,-6,-18,3,-17,-7,-11,-16,-5+m,-23,m,-13,-6+m);
      path(purple[3],-20,-12+m,-10,-15,-5,-19,1,-20,6,-18);
      path(pink[3],-23,-7+m,-14,-8+m,-9,-11);
      path(purple[4],-24,1+m,-15,-3+m,-8,-8);
    }
    poly(face[2],-4,-12,3,-17,8,-14,8,-10,11,-7,9,-6,8,-1,6,0,1,-2,1,3,-5,1);
    poly(face[sea?4:3],-2,-10,4,-14,7,-12,8,-9,11,-7,9,-6,8,-2,6,-1,3,-2,-1,-6);
    if(!sea) poly(face[4],1,-10,6,-13,8,-9,10,-7,6,-7,3,-5);
    path(ink,0,-12,3,-12,7,-10);
    line(ink,1,-10,7,-9);
    if(!hurt) {
      rect(white,3,-9,4,2);
      rect(gleam[1],5,-9,2,2);
      dot(gleam[4],5,-9);
      dot(ink,7,-9);
    }
    line(sea?teal[0]:red[1],6,-4,8,-4);
    if(sea) {
      poly(teal[2],-1,-8,-7,-12,-16,-13,-9,-8,-12,-5,-5,-6,-7,-3,-3,-4);
      path(teal[5],-14,-13,-6,-11,-2,-9);
      poly(coral[3],-12,-12,-5,-10,-8,-9);
      path(black[1],-9,-12,-5,-15,5,-18,10,-15);
      for(let i=1;i<12;i+=8) {
        tile(ink,i,-16,5,4); tile(gold[3],i,-16,4,3);
        tile(blue[1],i,-16,3,2); rect(aqua[3],i-1,-16,4,2); dot(ice,i-1,-17);
      }
    } else if (fire) {
      blaze(-6,-9,4,t);
      poly(gold[3],-4,-16,4,-20,9,-16,6,-13,5,-16,1,-16);
      tile(red[3],5,-16,1);
      path(gold[5],-8,-14,-4,-18,2,-20,6,-19);
      line(red[5],-2,-6,0,-5);
    } else {
      poly(black[1],-8,-5,-4,-14,1,-19,8,-18,11,-13,12,-8,8,-13,6,-16,2,-13,-3,-4,-2,-11);
      path(purple[3],-6,-9,-3,-14,4,-18);
      path(black[4],5,-18,9,-15,11,-10);
      path(black[2],6,-16,5,-12,2,-10);
    }
    tile(gleam[1],-4,-6,1,2);
    rect(gleam[3],-4,-5,1,5);
    rect(gleam[5],-4,-4,1,2);
  }

  function extras(id,cx,cy,hx,hy,t,flow) {
    if (id==='pan') {
      at(cx,cy);
      // Upright jacket collar, folded back in the wind.
      poly(steel[1],-9,6,-16,-8,-4,-5,5,0);
      path(steel[4],-15,-8,-8,-7,-2,-4);
    } else if (id==='lily') {
      at(hx,hy);
      const h=round(sin(t)*5)-round(flow*7);
      poly(teal[0],-1,-7,-12,5,-22,8+h,-30,3+h,-35,6+h,-30,11+h,-24,13+h,-12,12,-2,8);
      poly(teal[3],-2,-4,-12,6,-22,9+h,-31,4+h,-32,7+h,-23,11+h,-14,10);
      poly(coral[2],-28,5+h,-33,-4+h,-44,-6+h,-40,1+h,-33,5+h,-43,7+h,-35,10+h,-30,9+h);
      path(teal[4],-41,-6+h,-32,-4+h,-29,2+h);
      path(coral[4],-40,-4+h,-34,0+h,-31,5+h);
    }
  }
  function trunk(id,rig,hx,hy,cx,cy) {
    const [ ,w,,,,,pal,trim,energy ]=rig;
    const bot=id==='evan', ape=id==='james', pure=id==='xuan', hound=id==='pan', girl=id==='zoe', man=id==='river', sea=id==='lily';
    const core=ape?black:pal;
    at(0,0);
    limb(hx,hy-1,cx,cy+4,7,w+2,core,false);
    at(hx,hy);
    tile(ink,0,-1,9,5,2);
    tile(core[1],0,-1,8,4,2);
    rect(ink,-9,-6,18,5);
    rect(steel[2],-8,-5,16,2);
    tile(ink,4,-4,3,2);
    rect(trim[3],2,-5,5,3);
    rect(energy[4],4,-5,2,2);
    rect(black[1],-7,-4,5,5);
    rect(steel[3],-6,-4,4,2);
    if(bot||ape) {
      poly(ink,-7,-5,7,-4,9,12,3,15,-6,12);
      poly(trim[1],-6,-4,6,-3,8,12,3,14,-5,11);
      poly(trim[2],-3,-2,6,-2,7,9,1,11);
      path(gold[3],-4,-2,-3,10,3,12,7,10);
      rect(gold[3],2,1,1,8); rect(gold[4],0,4,5,1);
    }
    at(cx,cy);
    tile(ink,0,4,w+3,9,4);
    tile(core[1],0,4,w+2,8,3);
    poly(core[2],-w,-1,w,-2,w+2,6,4,11,-5,8);
    if(bot) {
      const panel=gold;
      poly(ink,-8,-3,8,-3,w+3,4,w,10,3,13,-7,10,-11,2);
      poly(panel[1],-8,-2,7,-2,w+2,3,w-1,9,2,11,-7,8);
      poly(panel[2],-7,-2,8,-2,w+2,3,4,8,-6,6);
      path(panel[4],-5,-1,7,-2,w+1,2);
      poly(ink,-2,2,3,5,w+1,3,6,8,0,8);
      path(energy[3],1,5,4,6,8,5);
      rect(energy[5],3,6,3,1);
      path(black[0],-2,11,5,13,8,11);
      path(core[3],-3,12,4,14,8,12);
    } else {
      poly(trim[1],-8,-9,-1,-6,4,-2,11,-7,10,1,5,11,-3,9);
      poly(core[pure?4:2],-4,-3,7,0,10,6,7,11,2,10,-3,5);
      path(core[pure?5:3],1,7,7,8,10,5);
      path(trim[3],-8,-9,-6,-3,2,5,5,10);
      path(energy[3],-6,-6,-2,0,3,6);
      line(trim[3],7,1,11,-5);
      if(id==='x'||girl) {
        poly(core[0],-10,-9,1,-5,5,3,-3,-1,-4,2,-9,-1);
        path(energy[girl?3:2],-10,-9,-2,-7,1,-4);
        path(core[4],-7,-3,1,5,5,12);
        rect(gold[2],4,9,2,2);
        rect(gold[3],4,13,2,2);
      }
    }
    if(ape) {
      rect(black[0],-7,-3,18,9);
      rect(silver[4],5,2,4,4);
      for(const x of [-5,11]) {
        poly(purple[1],x-4,-2,x+1,0,x+2,16,x-2,16);
        line(gold[3],x,1,x+1,15);
        rect(gold[4],x-2,7,4,1);
      }
    }
    if(hound||man) {
      const p=hound?steel:black;
      poly(man?steel[3]:black[1],-7,-2,9,-2,8,14,-3,13);
      poly(p[2],-11,-10,-2,-7,4,13,-7,14);
      poly(p[3],-11,-10,-2,-6,2,7,-5,1);
      poly(p[2],9,-5,14,-9,7,16,5,15);
      path(p[4],-10,-9,-4,-5,4,12);
      line(p[4],10,-3,6,11);
      if(man) {
        rect(silver[4],-3,2,2,2);rect(silver[5],8,7,2,2);
        line(black[0],2,12,4,16);
      }
    }
    if(sea) {
      const p=blue;
      poly(p[0],-10,-7,9,-5,13,0,10,5,2,4,-8,0);
      poly(p[2],-9,-6,9,-5,12,0,6,3,-5,-1);
      path(p[4],-9,-5,2,-3,11,-1);
      path(p[1],-3,-1,4,0,10,3);
    }
    if(bot) {
      for (let i=0;i<5;i++) {
        const x=i*5-10,y=round(4+sin(i*.8)*4);
        tile(ink,x,y,3);
        tile(ash[1],x,y,2);
        line(gold[2],x-1,y-2,x-2,y);
        dot(gold[4],x-1,y-1);
      }
    }
  }

  function shoulder(id,rig,x,y) {
    const iron=id==='evan'||id==='river';
    const ape=id==='james', pure=id==='xuan', sea=id==='lily';
    const armor=iron||id==='pan';
    const r=rig[2]+(armor?3:2);
    const pal=id==='river'?silver:iron?gold:ape?ash:pure?silver:sea?teal:id==='x'?black:rig[7];
    at(x,y);
    tile(ink,0,1,r,r-1);
    tile(pal[1],0,1,r-1,r-2);
    poly(pal[2],-r+1,2,-r+3,-r+5,0,-r+3,r-2,-2,r-2,2,-2,5);
    poly(pal[3],-r+2,1,4-r,4-r,1,3-r,r-3,-2,-1,-2);
    path(pal[4],2-r,0,4-r,4-r,1,3-r,r-3,-2);
    if(id==='pan') {
      poly(red[2],-8,-4,3,-8,5,-4,-7,0);
      for(let i=0;i<4;i++) line(gold[4],-7+i*3,-4-i,-6+i*3,-i);
    } else if(id==='river') {
      tile(silver[4],0,0,6);
      path(steel[1],-6,0,-1,-4,5,0);
      path(steel[1],-5,2,-1,-1,4,2);
      path(white,-7,-2,-5,-6,1,-7);
    } else if (armor) {
      path(ink,1-r,4,1,2,r-2,-1);
      tile(ink,1-r,3,2);
      tile(steel[2],1-r,3,1);
      dot(ice,1-r,2);
      line(rig[8][3],-3,0,2,-2);
      line(rig[8][5],-3,1,2,-1);
      rect(pal[4],-1,4,4,1);
    } else if (ape) {
      poly(black[2],-13,2,-8,-7,-1,-9,7,-4,4,1,-4,-2);
      path(purple[3],-12,2,-6,-6,0,-6,5,-4);
      path(gold[3],-10,3,-5,-3,0,-3,5,-1);
    } else {
      line((pure||sea||id==='x'?gold:pink)[3],-3,0,2,-2);
      rect(pal[5],-2,-2,2,1);
    }
  }
  function gauntlet(id,rig,ex,ey,x,y,far,casting,t,rest) {
    const iron=id==='river'||id==='evan', pure=id==='xuan', ape=id==='james';
    const lit=id==='zoe'||id==='x';
    const arm=id==='river'?(far?pale:silver):iron?gold:pure?silver:ape?ash:id==='lily'?teal:rig[7];
    const hand=id==='river'?(far?pale:silver):iron?gold:pure?red:ape?ash:id==='lily'?teal:black;
    const glow=rig[8], k=far?0:1;
    const r=rig[2]+(lit||iron?1:0)-(far?1:0);
    const d=hypot(x-ex,y-ey);
    at(0,0);
    limb(ex,ey,x,y,r,r-1,arm,far,!ape);
    if(lit||iron&&id!=='river') {
      const a=axis(ex,ey,x,y);
      a(ink,2,1-r,d-1,2-r,d-4,0,6,0);
      a(glow[k+2],4,2-r,d-2,3-r,d-5,-1,7,-1);
      a(glow[k+4],5,2-r,d-3,3-r,7,3-r);
    }
    at(x,y);
    tile(ink,0,0,r,r);
    tile(hand[k+1],0,0,r-1,r-1);
    poly(hand[k+2],2-r,1-r,1,1-r,r-1,-1,1,0,2-r,0);
    for(let n=0;n<3;n++) {
      const v=(n-1)*round(r*.53);
      line(hand[k],2,v,r-1,v);
      dot(hand[k+3],r-2,v-1);
    }
    if(lit||iron&&id!=='river') {
      tile(ink,-1,0,r-2);
      tile(iron?steel[2]:glow[2],-1,0,r-3);
      tile(glow[4],-1,0,r-4);
      dot(ice,0,0);
    }
    if(casting && (lit||pure)) {
      for(let i=-1;i<=1;i++) {
        line(ink,0,i*3,r+3,i*5);
        line(hand[4],1,i*3-1,r+2,i*5-1);
      }
      tile(glow[2],r+2,0,4);
      tile(glow[4],r+2,0,3);
      tile(ice,r+2,0,2);
      for(let i=0;i<5;i++) {
        const ang=t*3+i*PI*.4;
        const dx=r+round(9*cos(ang)),dy=round(10*sin(ang));
        rect(glow[3],dx,dy,2,2);
      }
    }
    if(ape) {
      path(ash[4],-5,-5,-1,-6,4,-6,6,-4);
      path(ash[1],-6,0,-2,-2,0,0,1,3);
      line(ash[2],-3,3,3,4);
      line(ash[3],-6,-3,-4,-4);
    }
    if(pure&&!rest) blaze(2,-4,4,t);
    if(id==='zoe'&&far&&!casting&&!rest) {
      const y=round(sin(t)*2)-10;
      tile(pink[1],0,y,4);
      tile(pink[3],0,y,3);
      tile(pink[5],0,y,2);
      line(pink[3],-6,y+1,6,y-1);
    }
  }

  function weapon(kind,x,y,angle,t,firing) {
    at(0,0);
    const a=axis(x,y,x+cos(angle),y+sin(angle));
    if(kind==='pan'||kind==='lily'||kind==='x') {
      const knife=kind==='lily', g=knife?coral:kind==='x'?ghost:aqua;
      const d=knife?16:35;
      a(ink,-9,-2,9,-2,9,2,-9,2);
      a(steel[2],-8,-1,8,-1,8,1,-8,1);
      a(ink,2,-7,6,-6,8,-3,8,4,3,7,1,6);
      a(steel[3],3,-6,6,-5,6,4,2,6);
      a(g[1],6,-4,d,-3,d,3,6,4);
      a(g[3],6,-3,knife?d-6:d,-3,d,knife?-3:2,6,3);
      a(g[5],7,-2,d-1,-2,d-1,knife?-2:1,7,1);
      a(g[3],7,-2,12,0,7,0);
      a(white,8,-1,d-2,-1,8,0);
      a(g[4],3,-5,4,-3,4,4,3,5);
    } else if(kind==='oar') {
      a(ink,-17,-2,39,-2,42,-5,51,-5,54,0,51,5,42,5,39,2,-17,2);
      a(wood[2],-16,-1,39,-1,42,-4,51,-4,53,0,51,4,42,4,38,1,-16,1);
      a(wood[4],-16,-1,39,-1,43,-4,50,-4,52,-1,41,0,-16,0);
      a(wood[1],41,1,51,0,48,3,43,3);
      a(gold[3],36,-2,39,-2,39,2,36,2);
      a(gold[5],48,-4,50,-4,50,4,48,4);
    } else if(kind==='gun') {
      a(ink,-12,-6,0,-6,2,-10,11,-10,11,-6,18,-6,18,-3,26,-3,26,3,13,3,15,11,7,11,6,4,-12,4);
      a(blue[2],-11,-5,17,-5,17,1,5,2,-11,0);
      a(steel[3],-11,-5,17,-5,14,-2,-11,-2);
      a(steel[2],6,1,11,1,14,10,9,10);
      a(aqua[3],2,-9,10,-9,10,-7,2,-7);
      a(steel[3],17,-2,25,-2,25,1,17,1);
      a(aqua[4],2,-3,12,-3,12,-2,2,-2);
      a(steel[4],4,5,11,5,12,7,5,7);
      for(let i=0;i<4;i++) a(ink,i*3-4,0,i*3-3,0,i*3-3,3,i*3-4,3);
    } else {
      a(ink,-11,-10,7,-10,10,-7,20,-7,20,7,10,7,7,10,-11,10);
      for(let j=-1;j<=1;j++) {
        const y=4*j;
        a(steel[2],6,y-1,19,y-1,19,y+1,6,y+1);
        a(steel[4],6,y-1,19,y-1,19,y,6,y);
        a(red[3],18,y-1,19,y-1,19,y,18,y);
      }
      a(black[1],-10,-9,7,-9,9,-5,9,5,7,9,-10,9);
      a(gold[2],-10,-8,3,-8,6,-4,6,0,-10,3);
      a(gold[4],-10,-8,3,-8,4,-6,-10,-4);
      a(red[3],-9,2,3,0,3,2,-9,4);
      a(black[0],-9,4,2,3,6,4,2,7,-9,7);
      a(steel[2],-9,5,4,4,0,6,-9,6);
      a(steel[2],-9,-7,-5,-7,-5,8,-9,8);
      a(steel[4],-9,-6,-6,-6,-6,-4,-9,-4);
      a(gold[5],-4,-7,2,-7,3,-5,-4,-5);
      for(let i=0;i<3;i++) a(black[1],i*3-3,-3,i*3-2,-3,i*3-3,-1,i*3-4,-1);
      a(steel[1],12,-8,15,-8,15,8,12,8);
      a(steel[4],12,-7,15,-7,15,-4,12,-4);
    }
    if(firing) {
      const d=kind==='gun'?26:20;
      const h=round(7+4*sin(t*7));
      a(flame[3],d,-3,d+6,-h,d+5,-3,d+9+h,0,d+5,3,d+6,h,d,3);
      a(lemon,d,-2,d+6+h,0,d,2);
    }
  }

  // Attack anticipation, contact, recovery. Ranges are in arena coordinates.
  const reach = {
    pan:[52,63,69,49], zoe:[44,52,46,46], evan:[47,54,48,48],
    lily:[47,56,61,61], river:[45,52,57,68], james:[53,66,58,90],
    xuan:[42,48,44,44], x:[46,53,59,50]
  };
  const poses=['light','heavy','special','ultimate'];
  function fighter(id,pose,tick,p) {
    if(profiles[id]) return castFighter(profiles[id],pose,tick,p);
    const rig=rigs[id], [height,w,arm,,,neck]=rig;
    const t=floor(tick/4)*.36, phase=floor(tick/3)*.70;
    const walk=pose==='walk', jump=pose==='jump', guard=pose==='guard', hurt=pose==='hurt';
    const down=pose==='ko', fallen=down?ease(p/.65):0, win=pose==='win'?ease(p/.5):0;
    const stage=poses.indexOf(pose), active=stage>=0, light=stage===0, power=stage>=2, ultra=stage===3;
    const heavy=stage===1;
    const ape=id==='james', bot=id==='evan', pan=id==='pan', sea=id==='lily', man=id==='river';
    const coat=id==='zoe'||id==='x'||id==='xuan';
    const fireGun=power&&(bot||pan&&ultra);
    const kick=man&&ultra;
    const spin=sea&&power;
    const start=(fireGun||spin) ? .24 : light ? .30 : power ? .37 : .34;
    const end=fireGun ? .70 : spin ? .65 : power ? .59 : .54;
    const prep=active ? ease(p/(start*.5))*(1-ease((p-start*.52)/(start*.48))) : 0;
    const strike=active ? ease((p-start*.48)/(start*.52))*(1-ease((p-end)/(1-end))) : 0;
    const follow=active ? ease((p-start)/.4)*(1-ease((p-.7)/.3)) : 0;
    const hit=hurt?1-ease(p):down?1-fallen:0;
    const step=walk?sin(phase):0;
    const wave=walk?cos(phase):0;
    const breathe=round(sin(t)*1.25);
    const flow=min(1,(walk ? .75 : jump ? .55 : 0)+strike+fallen);
    const crouch=guard?8:jump?1:walk?round(abs(step)*3):breathe;
    const drive=kick?13:fireGun?3:light?4:power?9:7;
    const hx=round(strike*drive-prep*5-hit*4);
    const hy=round(-height+crouch+prep*5+strike*(kick?0:light?1:4)-win*2);
    const lean=walk?5:jump?4:guard?-2:ape?4:1;
    const cx=hx+round(lean-prep*6+(kick?-22:fireGun?2:light?5:9)*strike-hit*10-fallen*2-win*3);
    const cy=hy-(ape||bot?25:21)+round((walk||jump?1:0)+breathe*.5+strike*(light?1:3)+prep*2+hit*4);
    const chinX=cx+round(neck+strike*2-hit*4-win*2);
    const chinY=cy-1+round((guard?4:0)+hit*3-win*2);
    const stride=ape||bot?3:0;
    const moving=abs(step);
    const recoil=fireGun?round(2*strike*sin(tick*1.5)):0;
    let fx=walk?round(18*step):13+stride, fy=walk?round(-5-9*max(0,wave)):-5;
    let bx=walk?round(-18*step):-18-stride, by=walk?round(-5-9*max(0,-wave)):-5;
    let kx=round((walk?10+10*step:17+stride)+hx*.9+(guard?2:0));
    let ky=round((hy+fy)*.5-3-abs(fx-13)*.16);
    let rx=round((walk?9-10*step:-9-stride)+hx*.65), ry=round((hy+by)*.5+1-moving);
    if (jump) {
      fx=7; fy=-17; kx=20; ky=-34;
      bx=-18; by=-11; rx=-3; ry=-17;
    }
    if(active) {
      fx+=round(strike*(kick?47:6)-prep*2);
      bx-=round(prep*3);
      if(kick) {
        const arc=sin((p-.29)*PI*9);
        fx=round(mix(12,61-5*arc,strike));
        fy=round(mix(-5,-47+17*arc,strike));
        kx=round(mix(kx,35,strike));
        ky=round(mix(ky,-45+4*arc,strike));
        bx+=round(19*strike);
        rx+=round(7*strike);
      }
    }
    if(down) {
      bx=round(mix(-12,2,fallen)); by=-5; rx=1; ry=-20;
      fx=round(mix(13,6,fallen)); fy=-8; kx=10; ky=-24;
    }
    extras(id,cx,cy,hx,hy,t,flow);
    if(coat) longcoat(id,hx,hy,t,flow,false);
    if(down||!walk||step>0) {
      leg(id,rig,true,hx,hy,rx,ry,bx,by);
      leg(id,rig,false,hx,hy,kx,ky,fx,fy,kick&&strike>.4);
    } else {
      leg(id,rig,true,hx,hy,kx,ky,fx,fy);
      leg(id,rig,false,hx,hy,rx,ry,bx,by);
    }
    if(coat) longcoat(id,hx,hy,t,flow,true);

    function armPose(far) {
      const side=far?1:-1;
      // Torso rotates through the blow, bringing the punching shoulder forward.
      const sx=cx+round((w-1)*side+strike*(far||ape||pan&&!ultra?0:9));
      const sy=cy+(far?1:2);
      let x=cx+(far?20+stride:2)-round(step*side*9);
      let y=cy+(far?8:20)+round(cos(t)*1.7)+(walk?4:0);
      if(!far&&ape) {x+=4; y+=1;}
      if(!far&&bot) {x+=4; y-=2;}
      if(far&&id==='zoe') {x+=3; y+=3;}
      if(guard) {
        x=cx+(far?18:11);
        y=cy+(far?0:-7);
      }
      if(jump) {
        x=cx+(far?18:-14);
        y=cy+(far?-4:19);
      }
      if(hurt||down) {
        x=cx+round(mix(far?17:-13,far?10:1,fallen));
        y=cy+round(mix(far?10:22,far?25:31,fallen));
      }
      if(win) {
        x=round(mix(x,cx+(far?17:-16),win));
        y=round(mix(y,cy+(far?23:-20),win));
      }
      if(active) {
        const isSwing=!far&&!fireGun&&!kick;
        const lifted=isSwing&&(heavy&&(ape||pan||sea)||power&&ape);
        x=round(mix(x,cx+(far?15:lifted?-12:-20),prep));
        y=round(mix(y,cy+(far?4:lifted?-12:12),prep));
        let tx,ty;
        if(kick) {
          tx=cx+(far?17:-19); ty=cy+(far?6:27);
        } else if(ape&&light) {
          // Jab with the free hand, keeping the paddle low at the hip.
          tx=far?reach.james[0]-8:-3;
          ty=far?-44:-27;
        } else if(fireGun) {
          tx=bot?(far?24:28):(far?30:21);
          ty=bot?-42:-43;
          tx+=recoil;
        } else if(far) {
          tx=cx+(light?14:9);
          ty=cy+(light?8:19);
          if(spin) { tx=38; ty=-43+16*cos((p-.25)*PI*(ultra?17:9)); }
        } else {
          const tip=pan?34:sea?16:bot?20:ape?power&&!ultra?38:53:id==='x'&&power&&!ultra?35:arm+1;
          tx=reach[id][stage]-tip;
          ty=light?-50:heavy?-41:-42;
          if(pan) ty=light?-43:-39;
          if(bot&&light) ty=-45;
          if(ape) ty=power&&!ultra?-40:-36;
          if(spin) ty=-43-16*cos((p-.25)*PI*(ultra?17:9));
          if(power&&id==='xuan') ty=ultra?-65:-39;
          if(id==='zoe'&&ultra) ty=-61;
          if((heavy||power)&&man) ty-=round(follow*9);
        }
        x=round(mix(x,tx,strike));
        y=round(mix(y,ty,strike));
      }
      // Elbow bends in an arc, straightening as wrist approaches full reach.
      const dx=x-sx, dy=y-sy, len=hypot(dx,dy)||1;
      const arc=sqrtSafe(15*15-len*len*.25);
      const dir=win>.4&&!far?-1:1;
      const ex=round((sx+x)/2-dir*dy*arc/len);
      const ey=round((sy+y)/2+dir*dx*arc/len);
      at(0,0);
      limb(sx,sy,ex,ey,arm+1,arm-1,man?(far?pale:silver):rig[6],far,man||bot);
      if(!far) shoulder(id,rig,sx,sy);
      let angle;
      if((pan&&!far&&!ultra)||sea||(id==='x'&&!far&&power&&!ultra)) {
        angle=far?-.85:.55;
        if(walk) angle=far?-.72:.39;
        if(guard) angle=-1.35;
        if(jump) angle=far?-.8:1;
        angle=mix(angle,-2.18,win);
        if(active) {
          angle=mix(angle,light?1.45:-1.4,prep);
          angle=mix(angle,spin?(far?-1:1)*cos((p-.25)*PI*(ultra?17:9))*.56:light?-.2:.02,strike);
          angle+=(light?-1:1)*max(0,follow-.4)*.9;
        }
        if(!down) weapon(id,x,y,angle,t,false);
      }
      if(ape&&!far&&!down) {
        angle=guard ? -1.38 : jump ? .17 : walk ? .36 : .42;
        angle=mix(angle,-2.29,win);
        if(active) {
          angle=mix(angle,light ? .35 : -1.64,prep);
          angle=mix(angle,light ? .18 : power&&!ultra ? .76 : -.07,strike);
          if(!light) angle+=max(0,follow-.5)*.68;
        }
        angle=min(angle,Math.asin(clamp((-y-4)/54)));
        weapon('oar',x,y,angle,t,false);
      }
      gauntlet(id,rig,ex,ey,x,y,far,power&&!far&&strike>.3,t,hurt||down||active);
      if(!far&&!down&&(bot||pan&&ultra)) {
        angle=guard?-.7:win?-1:fireGun?0:.08;
        weapon(bot?'cannon':'gun',x,y,angle,t,fireGun&&strike>.9&&tick%4<2);
      }
    }

    armPose(true);
    trunk(id,rig,hx,hy,cx,cy);
    at(chinX,chinY);
    if(pan) doberman(hurt||down);
    else if(bot) robot(hurt||down,t);
    else if(ape) gorilla(hurt||down);
    else if(man) soldier(hurt||down);
    else if(id==='x') walker(hurt||down,t,flow);
    else profile(id,hurt||down,t,flow);
    armPose(false);
  }
  const sqrtSafe = x => Math.sqrt(max(0,x));


  // Extended cast ─ each silhouette has its own wardrobe and motion score.
  const lavender=ramp('403059 67558b 9585b3 b4acd0 dbd5f1 fdf7ff');
  const turquoise=ramp('073a58 006077 0ca59f 32e3d6 60fff0 deffff');
  const pale=ramp('6c4551 a57070 e49586 ffd0ac ffeacb fff6e9');
  const jade=ramp('102031 15443e 24775c 43b572 8be68d e4ffc2');
  const moss=ramp('142832 293737 495844 758250 a8ae62 f8df96');
  const plum=ramp('361433 581643 84365e c6507c f1879a ffc2b6');
  const umber=ramp('361933 58232c 873e35 b16a48 dc935f ffc989');
  const sky=ramp('211c53 303a89 4363c5 668deb 92baff e3faff');
  const lime=ramp('14444c 317043 76a438 aed452 dbf592 f4ffda');

  // Species, hair/headgear, hair colour, suit, secondary, costume,
  // detail, bespoke item and stance build.
  const looks={
    sample:['pale','bob',lavender,silver,lavender,'lab','spectacles','carbine','lean'],
    lee:['pale','split',turquoise,silver,silver,'uniform','officer','knuckle','soldier'],
    jujube:['man','curl',wood,silver,teal,'lab','goggles','bubble','lean'],
    gemini:['man','split',black,moss,jade,'pilot','echo','smg','soldier'],
    leonie:['man','spikes',coral,red,gold,'sash','bandana','cutlass','lean'],
    ning:['scales','hood',black,black,red,'mantle','horn','probe','lean'],
    painter:['larPurple','beret',teal,purple,teal,'coat','paint','brush','tall'],
    cathy:['monkey','crest',blue,blue,coral,'sash','tail','talon','nimble'],

    singer:['elfRed','long',silver,red,gold,'robe','eyes','lyre','small'],
    martin:['elder','fringe',silver,steel,silver,'lab','monocle','sensor','tall'],
    sam:['elfGreen','cowboy',wood,wood,gold,'poncho','sheriff','revolver','small'],
    marris:['boy','page',gold,red,gold,'royal','prince','sceptre','youth'],
    scarlett7:['pale','long',wood,silver,silver,'gown','earring','rapier','lean'],
    leo:['elder','slick',steel,gold,black,'coat','goatee','lion','soldier'],
    jessie:['elfGrey','bun',umber,black,black,'coat','cyber','astrolabe','small'],
    darb:['indigo','fire',aqua,blue,silver,'robe','horn','tome','tall'],
    arnold:['man','crest',coral,steel,wood,'armor','braids','greatAxe','wide'],
    nikolaos:['man','split',black,black,steel,'military','veteran','pistol','soldier'],
    iasonas:['elder','beret',jade,moss,silver,'uniform','moustache','pike','tall'],
    ivy:['lady','braid',silver,teal,steel,'mantle','patch','crescent','lean'],
    werner:['bot','sprout',jade,gold,jade,'machine','vine','garden','mech'],
    current:['grey','hood',red,red,black,'mantle','halo','void','lean'],
    erve:['fish','fin',aqua,purple,aqua,'sash','fins','coral','nimble'],
    gong:['girl','hood',jade,jade,wood,'poncho','fringe','stiletto','youth'],

    kllis:['larTeal','fringe',silver,teal,silver,'robe','scholar','trident','tall'],
    rru:['elfRose','bun',gold,plum,gold,'robe','pin','silk','small'],
    maggie:['woman','mitre',silver,red,silver,'bishop','halo','gospel','lean'],
    copra:['man','mane',gold,gold,red,'royal','lion','battleAxe','wide'],
    boboshen:['broad','page',purple,purple,gold,'royal','king','maul','round'],
    scarlett3:['woman','ponytail',gold,red,gold,'uniform','cap','lance','soldier'],
    kong:['tan','bun',black,silver,black,'sash','beard','palm','wide'],
    jenny:['woman','helm',silver,blue,silver,'pilot','shield','laser','nimble'],
    wallinator:['tan','turban',gold,wood,moss,'poncho','beard','shotgun','soldier'],
    obrien:['elfGreen','curl',coral,jade,gold,'coat','whiskers','mallet','stout'],
    yasmine:['dark','mohawk',silver,black,steel,'armor','studs','shackle','soldier'],
    pigeon:['eagle','feather',silver,steel,gold,'armor','wings','eagle','tall'],
    parpatti:['elfPurple','slick',purple,purple,gold,'armor','visor','plasma','stout'],
    samsr:['elfBlue','cowboy',red,blue,red,'coat','sideburns','musket','small'],
    alpheus:['elder','bald',silver,silver,steel,'lab','lenses','beetle','lean'],
    hsu:['man','split',black,silver,black,'coat','lens','katana','lean'],

    vold:['man','shag',black,black,blue,'mantle','glasses','dirk','lean'],
    zshan:['scales','fire',flame,coral,gold,'bishop','horn','sun','tall'],
    hirst:['tiger','mane',coral,wood,coral,'armor','stripe','tiger','wide'],
    glis:['elfGold','hat',purple,purple,plum,'coat','diamond','merchant','small'],
    eaves:['grey','hood',teal,teal,aqua,'poncho','quiver','energy','lean'],
    fat:['grey','bald',steel,steel,blue,'armor','plate','crusher','round'],
    sean:['larRed','crest',red,red,wood,'sash','wrap','glaive','tall'],
    ben:['larGreen','cap',jade,jade,steel,'military','ammo','gatling','wide'],
    stephen:['larBlue','headdress',gold,blue,gold,'bishop','halo','codex','tall'],
    brain:['bot','dome',pink,black,purple,'machine','cables','satellite','mech'],
    ib777:['bot','pilot',silver,silver,red,'machine','jets','blaster','soldier'],
    tok:['bot','blade',gold,black,gold,'machine','blades','pulse','nimble'],
    eegg:['bot','box',red,red,steel,'machine','smoke','howitzer','mech'],
    george:['man','wave',wood,sky,gold,'royal','king','regalia','soldier'],
    joseph:['elder','wave',steel,steel,jade,'uniform','scientist','prism','lean'],
    brown:['tan','beret',wood,wood,gold,'military','cigar','rocket','wide']
  };

  // The resting hand (x,y) and weapon angle determine the guard line.
  // Followed by backswing, strike inclination, win pose (x,y,angle),
  // tempo, foot spread, sidestep and breathing offset. Angles are degrees.
  const score={
    sample:    [ 6,14,-19,-67, -6, 15,-18,-71, 39,14, 4,1],
    lee:       [ 3,14,  0,-19, 12,-17,-24,-58, 57,21, 2,3],
    jujube:    [11,22, -3,-86,-12, 21, -7, -3, 72,15,-2,2],
    gemini:    [10,16,  9,-58,  4,-18,-18,-96, 47,17, 4,0],
    leonie:    [ 5,18, 25,-98, -9, 16,-17,-44, 41,18, 5,2],
    ning:      [ 7,21, -8,-33, 18, 20,  8, 35, 66,14,-1,4],
    painter:   [ 4,20,-54, 47,-13, -8,-19,-147,59,19, 1,2],
    cathy:     [ 5,23, 18,-78, 17, 16,-22,-41, 34,20, 7,4],
    singer:    [ 9,18,-10,-38,-11, 21, -5,-24, 68,11,-1,2],
    martin:    [11,23, 21,-67, 20, 17,  4, -3, 77,15, 0,1],
    sam:       [ 4,22,-29,-90, -9, -6,-16,-81, 44,17, 3,5],
    marris:    [10,17,-71,-103,10, 17,-17,-49, 52,12,-2,2],
    scarlett7: [ 1,24,-14, 53, -7,-18,  6,-147,49,20, 2,3],
    leo:       [14,15, 74,-95,  9, 12,  6, 68, 74,13,-2,1],
    jessie:    [13,17,  0,-73, 12, 17,-14, 38, 58,13, 1,4],
    darb:      [11,16,-13,-69,  6, 21, -9,-14, 64,16,-1,2],
    arnold:    [ 2,14, 23,-119,15,-15,-16,-128,56,22, 5,3],
    nikolaos:  [ 8,17,-11,-47,  7,-13,-14,-121,48,21, 3,1],
    iasonas:   [ 3,19,-49, 26, -3, 16, -9,-61, 63,18, 0,2],
    ivy:       [ 5,21, 17,-109, 8, 13, 10,-68, 67,16,-1,1],
    werner:    [ 4,17,  9,-77, 19,-16,-20,-78, 43,22, 4,4],
    current:   [ 9,21, 16,-57,-14, 20,-16,  0, 80,12,-3,5],
    erve:      [12,17, -9,-58, -8, 21, -6,-29, 40,18, 6,3],
    gong:      [ 3,16, 49,-87,-12,-15,-21,-104,35,15, 5,1],
    kllis:     [10,18,-66, 19, -8, 17,  3,-70, 85,16, 2,2],
    rru:       [15,15, -9,-88, 21, 16,-13,-55, 70,11,-3,4],
    maggie:    [10,14,-18,-46,-11, 17,-19,-11, 75,15,-2,2],
    copra:     [-1,19, 19,-127,11,-17,-11,-112,62,23, 4,1],
    boboshen:  [ 8,23, 17,-103,19, 16, -8,-71, 79,24, 3,4],
    scarlett3: [ 1,17,-29, 54, -5, -8,-15,-127,46,20, 2,2],
    kong:      [11,20,  0,-18,-17,  5,  5,  0, 86,22, 0,3],
    jenny:     [ 7,16,-23,-78,-10, 17,-15,-50, 43,18, 5,2],
    wallinator:[ 5,16,  8,-42,  3, 14, -8,-56, 54,19, 4,3],
    obrien:    [ 3,20, 24,-117,11, -8,-22,-113,42,20, 6,5],
    yasmine:   [ 5,15,  9,-80,-17, 12, -9,  4, 60,21, 5,2],
    pigeon:    [ 9,22, -7, 59,-24, -8,-24,-92, 44,18, 7,3],
    parpatti:  [ 7,19,  6,-41, 13, 15,-19,-50, 53,21, 1,2],
    samsr:     [ 4,18, -4,-66,  1, -8,-12,-105,66,17, 2,1],
    alpheus:   [ 4,23,-25,-90, 13, 17,  9,  5, 82,14, 4,2],
    hsu:       [-1,19, -9,-98,  6,-13,-14,-113,51,19,-1,4],
    vold:      [ 8,19, 33, 87, -8, 14, -8,-53, 48,15, 4,1],
    zshan:     [15,19,-18,-121,16, 17,-16,-38, 63,14,-1,5],
    hirst:     [ 8,22, 11,-54,-18,-15,-21,-72, 39,23, 7,3],
    glis:      [15,24, 78, 13,  4, 16, 10, 74, 75,13,-2,2],
    eaves:     [12,18, 11,-41,  9,-10,-16,-96, 67,18, 3,2],
    fat:       [ 7,20,  7,-92, 13,-19, -8,-129,76,23, 2,5],
    sean:      [-2,20, 19,-87,  9,  7,-21,-73, 55,19, 4,2],
    ben:       [ 3,19, -3,-64,  4,-10,-11,-113,52,22, 6,3],
    stephen:   [13,17, -6,-68,-16, 16, -7,  0, 79,17,-2,1],
    brain:     [ 8,21, -7,-44, 17, 16,-17,-17, 61,20, 0,4],
    ib777:     [ 6,16,  6,-26,  1,-18,-16,-109,42,19, 3,1],
    tok:       [ 4,20, 29,-141, 2, 17,  3,-69, 37,22, 6,2],
    eegg:      [ 9,17, -4,-53, 18, 15,-12,-57, 69,22, 3,3],
    george:    [ 6,16,-23, 38, -5, 14,-16,-62, 57,18, 1,4],
    joseph:    [ 7,15,  9,-72,  3, 22,  6, -9, 72,16, 3,1],
    brown:     [ 8,18, -9,-63,  4, -4,-15,-113,64,20, 2,2]
  };
  const profiles={};
  const build={
    small:[31,6,4,5,4,4], youth:[30,6,4,5,4,4],
    stout:[32,9,6,6,5,5], lean:[39,6,4,5,4,4],
    nimble:[36,6,4,5,4,5], soldier:[37,8,5,6,5,5],
    tall:[40,8,5,6,5,6], wide:[36,10,7,7,6,6],
    round:[33,12,7,7,6,5], mech:[35,10,7,7,6,4]
  };
  function luminous(hex) {
    const rgb=(hex||'').replace('#','').match(/[A-F\da-f]{2}/g);
    if(!rgb||rgb.length<3) return aqua;
    return [.24,.52,.79,1,1.5,1.93].map(k=>rgba(rgb.slice(0,3).map((s,i)=>{
      const c=parseInt(s,16);
      return round(k<=1?mix([17,8,30][i],c,k):mix(c,255,k-1)).toString(16).padStart(2,'0');
    }).join('')));
  }
  for(const row of window.extraHeroes||[]) {
    const id=row[0];
    if(!looks[id]) continue;
    const [race,hair,hairColor,suit,trim,dress,detail,gear,body]=looks[id];
    const [color,baseId,special,ultimate,item]=row.slice(10);
    const glow=luminous(color);
    rigs[id]=[...build[body],suit,trim,glow];
    profiles[id]={id,race,hair,hairColor,suit,trim,dress,detail,gear,body,glow,baseId,special,ultimate,item};
  }

  function machineHead(c,t,rest) {
    const {id,suit,trim,glow}=c;
    const blink=rest?0:round(.5+.5*cos(3*t));
    const lens=(x,y,w,pal)=>{
      tile(ink,x,y,w+1); tile(pal[1],x,y,w);
      if(!rest){ tile(pal[3+blink],x,y,w-1); dot(ice,x,y-1); }
    };
    tile(ink,0,-10,10,10,5);
    tile(steel[1],1,-9,8,9,4);
    poly(steel[3],-6,-12,8,-11,9,-3,6,-1,-1,-4);
    rect(black[1],4,-4,6,2);
    rect(trim[3],7,-4,2,2);
    if(id==='brain') {
      tile(aqua[2],0,-14,12,10,6);
      tile(blue[1],0,-14,11,9,5);
      for(let i=0;i<5;i++) {
        const y=round(-15-3*sin(.77*i)+cos(t*2)*1.5);
        tile(plum[1],4*i-8,y,3,5);
        tile(plum[3],4*i-8,y-1,3);
        path(pink[4],4*i-10,y-2,4*i-8,y-3,4*i-6,y-1);
        line(red[2],4*i-9,y+1,4*i-8,y-1);
      }
      path(aqua[4],-11,-16,-8,-21,-3,-23,5,-23,9,-20);
      rect(black[2],-14,-10,28,4);
      rect(purple[3],-12,-9,25,2);
      lens(6,-8,3,pink);
      return;
    }
    if(id==='eegg') {
      rect(ink,-10,-20,21,17);
      rect(red[1],-10,-19,20,15);
      rect(red[3],-9,-19,19,5);
      rect(red[4],-8,-19,17,1);
      rect(ink,-4,-15,15,8);
      for(let i=0;i<3;i++) lens(-2+5*i,-11,2,silver);
      rect(steel[3],-12,-13,5,7);
      rect(steel[1],-11,-11,4,3);
      for(let i=0;i<4;i++) rect(black[1],-8+3*i,-17,1,2);
      line(steel[4],-10,-18,-13,-25);
      tile(red[3+blink],-13,-25,1);
      return;
    }
    if(id==='werner') {
      tile(gold[2],-1,-12,11,9);
      poly(gold[3],-10,-13,-6,-19,2,-21,8,-16,-1,-16);
      tile(steel[1],-8,-10,4);
      tile(jade[2],-8,-10,3);
      rect(black[0],-2,-17,12,11);
      lens(5,-12,5,aqua);
      const j=round(sin(t*2)*2);
      path(jade[3],-4,-19,-4+j,-25,-1+j,-28);
      poly(jade[2],-4+j,-24,-13,-25,-16,-30+j,-7,-29);
      line(lime[3],-10,-28,-4+j,-24);
      poly(jade[4],-2+j,-27,2,-31,8,-31-j,4,-26);
      return;
    }
    if(id==='tok') {
      poly(black[0],-15,-23,-3,-18,2,-21,10,-16,11,-9,8,-1,1,-3,-8,-8);
      poly(black[3],-12,-19,-3,-17,2,-20,9,-16,-4,-13);
      path(gold[3],-14,-23,-3,-17,1,-19);
      poly(gold[rest?1:3],-4,-15,6,-10,11,-15,9,-9,6,-6);
      line(lemon,1,-11,5,-8);
      path(steel[2],-3,-9,3,-4,9,-3);
      poly(steel[2],-5,-7,-17,-10,-11,-13,-5,-12);
    } else {
      poly(suit[2],-10,-8,-11,-15,-6,-20,3,-21,11,-16,11,-12,-2,-12,-5,-6);
      poly(suit[4],-6,-17,-2,-20,4,-20,9,-17);
      path(white,-8,-18,-5,-20,0,-21);
      rect(black[0],-3,-14,15,6);
      rect(red[rest?1:3+blink],-2,-13,14,2);
      rect(red[5],6,-13,5,1);
      tile(steel[1],-7,-10,4);
      tile(silver[2],-7,-10,3);
      rect(trim[2],-8,-11,3,2);
      line(steel[4],-10,-11,-13,-23);
      dot(glow[4],-13,-24);
    }
  }

  function animalHead(c,t,hurt) {
    const {race}=c;
    if(race==='eagle') {
      poly(steel[1],-14,1,-9,-6,-18,-4,-11,-12,-18,-12,-8,-18,2,-20,10,-14,7,-7,4,-3,2,2,-2,-2);
      poly(silver[2],-11,-6,-5,-13,-15,-11,-5,-18,5,-18,11,-13,6,-7,-2,-7,-6,-1,-5,-6);
      poly(silver[4],-10,-12,-1,-19,6,-18,11,-13,2,-15,-4,-12,0,-15);
      poly(ink,-1,-14,10,-12,6,-8,2,-9);
      if(!hurt) rect(gold[4],5,-11,2,2);
      poly(gold[1],2,-7,10,-11,16,-7,15,-3,11,-6,6,-3);
      poly(gold[3],3,-7,9,-11,15,-8,16,-5,11,-7);
      line(gold[5],9,-11,14,-9);
      line(ink,4,-6,10,-7);
      return;
    }
    if(race==='tiger') {
      tile(coral[0],-7,-17,4);
      tile(coral[3],-7,-17,3);
      tile(black[0],-7,-17,2);
      tile(coral[2],0,-10,11,10,6);
      poly(coral[3],-6,-15,1,-20,10,-14,11,-9,-3,-4,-9,-8);
      poly(silver[4],-10,-6,2,-8,8,-9,14,-7,13,-1,7,1,0,0,2,3,-7,1,-11,-2,-5,-2);
      poly(ink,-2,-14,10,-11,5,-9,2,-10);
      for(let i=0;i<3;i++) {
        poly(ink,-10,-14+4*i,-3,-11+4*i,-10,-10+4*i);
        poly(ink,-2+i*4,-19+i,-1+i*4,-14+i,1+i*4,-18+i);
      }
      if(!hurt) rect(gold[4],5,-11,3,2);
      tile(black[0],12,-7,2,1);
      path(ink,4,-4,11,-3,13,-4);
      dot(ash[3],9,-6);
      return;
    }
    // Cathy's distinct curled ears, pale muzzle and burning crest.
    tile(blue[2],0,-10,10,10,6);
    tile(blue[3],-9,-11,5);
    tile(sand[2],-9,-11,3);
    tile(sand[1],-9,-11,2);
    poly(sand[3],-5,-12,0,-15,3,-12,8,-15,9,-10,13,-6,10,-2,4,-1,-3,-5);
    poly(sand[4],4,-7,10,-8,12,-5,8,-4,3,-4);
    path(ink,-1,-13,5,-10,9,-12);
    if(!hurt) rect(white,5,-10,2,2);
    line(ink,6,-4,10,-5);
    for(let i=0;i<3;i++) blaze(-6+5*i,-15-i%2*2,4,t+i);
  }

  function headgear(c,t,m) {
    const {hair,hairColor:h,trim,id,glow}=c;
    switch(hair) {
      case 'bald': case 'fin': case 'hood': return;
      case 'fire':
        for(let i=0;i<4;i++) {
          const u=-6+4*i,y=-17+round(sin(t*2+i)*2);
          if(id==='zshan') blaze(u,y,4,t+i);
          else {
            poly(sky[2],u-4,-14,u-5,y-8,u,y-4,u+3,y-11,u+4,-15);
            poly(aqua[3],u-2,-15,u,y-7,u+1,y-3,u+4,y-6,u+1,-14);
            line(ice,u,-15,u+1,y-4);
          }
        }
        return;
      case 'mitre':
        poly(red[1],-9,-13,-10,-22,-2,-31,6,-26,10,-14);
        poly(red[3],-6,-17,-5,-26,-2,-31,5,-25,7,-17);
        path(gold[3],-9,-14,2,-17,10,-14);
        path(gold[4],-8,-23,-2,-31,6,-26);
        rect(gold[4],0,-27,2,10);rect(gold[5],-2,-24,6,2);
        return;
      case 'headdress':
        for(let i=-2;i<=2;i++) {
          const y=-28+abs(i)*3;
          poly(gold[2],-3+i*4,-14,i*6,y,2+i*4,-14);
          line(gold[5],i*6,y,1+i*4,-17);
        }
        rect(gold[3],-9,-17,18,3);
        tile(aqua[4],4,-16,2); return;
      case 'cowboy': case 'hat': case 'cap':
        poly(h[1],-10,-14,-8,-23,-2,-21,5,-23,9,-15,15,-14,7,-12,-12,-13,-16,-18);
        poly(h[3],-8,-17,-7,-22,-3,-22,-1,-20,5,-22,7,-17);
        rect(trim[2],-8,-17,16,2);
        path(h[4],-14,-16,-9,-14,12,-15,15,-14);
        tile(gold[4],3,-16,1);
        if(hair==='hat') {
          rect(h[2],-7,-27,14,10);
          rect(h[4],-6,-27,11,2);rect(trim[4],-7,-20,14,2);
        }
        return;
      case 'turban':
        tile(gold[2],-1,-14,11,8);
        poly(gold[3],-10,-17,-3,-22,6,-20,9,-16,1,-12);
        path(gold[5],-9,-17,-2,-21,8,-18);
        path(gold[1],-10,-14,1,-12,9,-16);
        tile(jade[4],5,-15,2);return;
      case 'helm':
        tile(steel[2],-3,-14,10,9);
        poly(silver[3],-12,-15,-6,-22,4,-21,12,-15,3,-15,-3,-11,-6,-6,-12,-10);
        poly(blue[3],-12,-17,-5,-23,2,-22,-4,-18);
        path(ice,-9,-19,-5,-22,2,-22,9,-18);
        tile(steel[1],-7,-9,4);tile(aqua[3],-7,-9,2);
        return;
      case 'beret':
        poly(h[1],-14,-12,-10,-19,-2,-23,8,-20,10,-15,4,-14,-6,-15);
        poly(h[3],-13,-13,-9,-19,-2,-22,6,-20,9,-17,-3,-18);
        path(h[4],-10,-18,-4,-22,4,-21);
        rect(black[0],-5,-16,14,2);tile(gold[4],4,-18,2);
        return;
      case 'curl':
        for(let i=0;i<7;i++) {
          const u=-9+i*3,v=round(-14-sin(i*.59)*6);
          tile(h[1],u,v,4,4,2);
          tile(h[3],u,v-1,3,2,1);
          dot(h[5],u-1,v-2);
        }
        return;
      case 'mohawk': case 'crest':
        poly(h[1],-12,-11,-15,-20,-9,-19,-6,-25,1,-24,2,-27,9,-21,7,-14);
        poly(h[3],-13,-19,-8,-18,-6,-24,-1,-22,2,-26,8,-19,4,-17);
        path(h[5],-5,-23,0,-21,3,-25,8,-21);
        line(h[2],-7,-11,-4,-15);return;
      case 'bun':
        tile(h[1],-5,-22,6,5);
        tile(h[3],-5,-23,5,3);
        line(h[5],-8,-25,-4,-26);
        rect(gold[3],-9,-20,8,2); break;
      case 'fringe':
        poly(h[2],-8,-4,-15,-12,-10,-11,-14,-18,-7,-16,-3,-20,-4,-12);
        path(h[5],-14,-18,-8,-15,-5,-20); return;
      case 'crew':
        poly(h[2],-9,-9,-10,-18,-5,-21,7,-20,9,-15,1,-16,-5,-11);
        line(h[4],-6,-20,6,-20);return;
      case 'bob':
        poly(h[1],-12,-2,-12,-15,-7,-20,4,-20,9,-15,10,-11,6,-13,4,-10,3,-14,-3,-11,-3,-3,-7,0);
        poly(h[3],-11,-4,-10,-15,-5,-19,4,-19,9,-14,4,-15,-2,-13,-8,-4);
        path(h[5],-11,-12,-6,-16,2,-17);
        line(h[4],-7,-10,-8,-4);return;
      case 'slick':
        poly(h[2],-8,-5,-14,-19,-3,-18,7,-20,9,-15,5,-16,-2,-12);
        path(h[4],-13,-19,-4,-17,5,-20,8,-18);
        line(h[5],-8,-15,5,-18);return;
      case 'spikes': case 'mane':
        poly(h[1],-8,-7,-16,-9,-10,-14,-16,-18,-8,-17,-10,-23,0,-20,1,-24,7,-19,12,-20,7,-14);
        poly(h[3],-13,-16,-7,-16,-9,-22,2,-19,2,-23,6,-18,11,-20,6,-15,-7,-12);
        path(h[5],-6,-20,2,-18,3,-21,6,-17); return;
    }
    poly(h[1],-10,-7,-11,-16,-6,-20,3,-21,9,-17,10,-11,6,-16,-1,-12,-5,-8,-3,-14);
    poly(h[3],-10,-11,-9,-17,-5,-19,4,-20,8,-17,3,-17,-3,-15);
    path(h[4],-9,-16,-5,-19,1,-20);
    if(hair==='shag'||hair==='split') {
      poly(h[2],-12,-6,-5,-17,5,-19,1,-13,-1,-10,0,-14);
      line(h[4],1,-17,-8,-11);
    }
    if(hair==='page') {
      poly(h[3],-11,-4,-8,-15,8,-16,8,-12,4,-13,3,-10,-3,-13,-6,-6);
      line(h[5],-8,-15,6,-15);
    }
    if(hair==='wave') {
      tile(h[2],4,-18,5,3); tile(h[4],4,-19,3,2);
      line(h[1],-7,-14,2,-19);
    }
  }

  const faceColor={
    elfGrey:silver,pale,elfBlue:aqua,elfViolet:purple,elfGreen:jade,elfRed:red,elfRose:plum,
    elfPurple:purple,elfGold:gold,fish:purple,scales:red,indigo:sky,
    larRed:red,larBlue:sky,larPurple:purple,larGreen:jade,larTeal:teal,
    man:sand,elder:sand,lady:skin,grey:silver,tan:umber,dark:wood,broad:sand
  };
  function newHead(c,t,flow,rest) {
    const {race,hair,hairColor:h,trim,detail,id,suit,glow}=c;
    const m=round(2*sin(t*1.3)-5*flow);
    if(race==='bot') return machineHead(c,t,rest);
    if(['monkey','tiger','eagle'].includes(race)) return animalHead(c,t,rest);
    const elf=race.startsWith('elf'), lar=race.startsWith('lar'), grey=race==='grey';
    const skinPal=faceColor[race]||skin;
    const female=['lady','woman','girl','fish'].includes(race)||['scarlett7','sample','singer','rru','jessie','ning','maggie','yasmine'].includes(id);
    const s=skinPal, tired=race==='elder'||race==='lady';
    if(hair==='hood') {
      poly(h[0],-16,-3,-11,-17,-2,-23,8,-20,12,-15,9,-10,4,0,2,4,-11,3);
      poly(h[2],-14,-4,-9,-18,1,-22,9,-19,11,-14,6,-17,-3,-14,-9,0);
      path(h[4],-11,-16,-2,-22,6,-21,10,-17);
    }
    if(['long','ponytail','mane','mitre','turban'].includes(hair)) {
      const y=hair==='ponytail'?-13:-3;
      poly(h[1],-6,-17,-15,-13,-16,y-2,-23,y+9+m,-15,y+6+m,-17,y+13+m,-7,y+7,-2,-7);
      poly(h[2],-8,-14,-14,-11,-17,y+2,-22,y+8+m,-14,y+4,-9,-2);
      path(h[4],-10,-14,-15,-10,-16,y-2,-21,y+6+m);
      if(hair==='ponytail') tile(gold[3],-10,-15,2);
    }
    if(hair==='braid') {
      for(let i=0;i<6;i++) {
        const x=-6-3*i,y=-12+4*i+round(m*i/5);
        tile(h[1],x,y,4);tile(h[4],x-1,y-1,3);line(h[5],x-2,y,x+1,y-2);
      }
      rect(teal[4],-22,8+m,4,3);
    }
    if(grey) {
      tile(silver[1],-1,-12,11,11,6);
      tile(silver[3],0,-14,10,8,5);
      tile(silver[4],2,-17,7,5,4);
      poly(silver[3],-7,-10,9,-11,10,-5,6,0,1,0);
      poly(ink,-3,-12,3,-11,6,-6,2,-6,-1,-8);
      poly(black[1],8,-7,10,-12,11,-9,10,-7);
      if(!rest) {rect(glow[4],1,-10,2,2);dot(ice,1,-10);}
      line(steel[2],5,-3,8,-3);
      if(hair==='hood') {
        poly(h[2],-12,1,-13,-13,-6,-22,3,-25,10,-21,11,-15,4,-20,-4,-16,-7,-8,-3,-2);
        path(h[4],-10,0,-5,-14,3,-21,10,-18);
      }
      if(detail==='plate') {
        tile(steel[1],-9,-9,4);tile(steel[3],-9,-9,3);
        line(blue[4],-7,-13,3,-16);
      }
      return;
    }
    const wide=race==='broad'?3:0;
    tile(s[1],0,-10,9+wide,9,5);
    poly(s[2],-6,-12,3,-17,8,-14,9,-9,12,-6,10,-5,9,-1,6,1,-1,-2,-2,2,-6,2);
    poly(s[3],-2,-12,6,-16,9,-10,11,-7,9,-6,8,-1,5,-1,-2,-6);
    poly(s[4],0,-12,5,-15,8,-11,10,-7,5,-7,2,-6);
    if(tired) {
      line(s[1],0,-7,4,-6);line(s[2],4,-5,2,-3);
      line(s[2],1,-14,6,-14);
    }
    tile(s[2],-5,-8,2,3);
    line(s[1],-6,-10,-5,-7);
    path(black[0],0,-13,3,-12,8,-11);
    path(ink,1,-11,4,-10,8,-10);
    if(!rest) {
      rect(white,4,-9,4,2);rect(h[0],6,-9,2,2);
      dot(glow[4],7,-9);
      if(detail==='eyes'){dot(aqua[3],6,-8);rect(gold[4],9,-10,1,2);}
    }
    line(female?red[1]:s[0],6,-4,9,-4);
    if(race==='scales'||race==='indigo') {
      for(let j=0;j<5;j++) {
        const x=-4+j%3*2,y=-12+j*2;
        rect(s[1],x,y,2,1);dot(s[4],x+1,y+1);
      }
    }
    if(hair==='hood') {
      poly(h[1],-11,-2,-11,-13,0,-21,9,-18,11,-14,5,-16,-1,-12,-3,-4,3,2,-6,2);
      path(h[4],-8,-2,-5,-11,4,-18,10,-16);
      if(detail==='fringe') poly(wood[2],-4,-13,4,-17,9,-14,5,-14,3,-10,2,-13,-2,-8);
    } else headgear(c,t,m);
    if(elf) {
      poly(s[1],-3,-5,-12,-8,-18,-16,-7,-13,-2,-9);
      poly(s[3],-4,-6,-11,-9,-17,-16,-5,-12);
      path(s[4],-17,-16,-9,-13,-4,-12);
      line(s[1],-12,-12,-6,-9);
      tile(gold[4],-6,-6,1);
    }
    if(race==='fish') {
      poly(aqua[2],-5,-6,-16,-9,-10,-13,-20,-16,-6,-17,-13,-23,0,-22,9,-17,2,-16);
      path(aqua[4],-15,-10,-7,-12,-17,-16,-7,-16);
      path(ice,-12,-23,1,-22,9,-17);
      tile(gold[3],-6,-6,2);
    }
    if(lar) {
      for(let i=0;i<5;i++) {
        const u=i*3-3, v=round(6+sin(i+t)*3), w=round(sin(.75*i+2*t)*3);
        path(ink,u,-5,u+2,1,u+w,v,u+w-2,v+1);
        span(s[1],u,-5,u+1,0,2);
        span(s[2],u+1,-1,u+w,v,2,1);
        path(s[4],u,-5,u+1,0,u+w-1,v,u+w-3,v+1);
        dot(s[5],u+w,v-1);
      }
    }
    if(['braids','veteran','lion','beard','whiskers'].includes(detail)) {
      const b=detail==='beard'?black:h;
      poly(b[1],-5,-9,-1,-7,1,-4,6,-2,10,-3,9,3,3,7,0,4,-4,3);
      path(b[3],-3,-7,1,-1,5,1,9,-1);
      line(b[4],2,0,4,4);
      if(detail==='braids') for(let j=0;j<3;j++) {
        const x=1+4*j;
        for(let k=0;k<3;k++) {
          const a=x+round(sin(k+t)*2);
          tile(coral[1],a,3+3*k,2);
          line(coral[4],a-1,4+3*k,a+1,2+3*k);
        }
        rect(gold[4],x-1,11,3,1);
      }
    }
    if(detail==='goatee') poly(ash[2],3,-1,10,-2,6,5);
    if(detail==='moustache'||detail==='cigar') {
      poly(silver[3],1,-1,4,-6,9,-6,12,-2,7,-4,4,-3);
      if(detail==='cigar') {
        rect(wood[1],9,-3,9,2);rect(coral[4],17,-3,2,2);
        path(silver[2],19,-5,21,-8,19+m,-11);
      }
    }
    if(detail==='horn') {
      poly(gold[1],-9,-13,-14,-19,-11,-29,-9,-21,-3,-17);
      path(gold[4],-12,-19,-11,-28,-10,-20,-5,-17);
      poly(gold[2],5,-18,10,-23,9,-18,7,-16);
    }
    if(['king','prince','lion'].includes(detail)) {
      poly(gold[1],-8,-16,-11,-24,-5,-21,-2,-27,3,-21,8,-25,8,-15);
      poly(gold[3],-7,-17,-10,-23,-5,-20,-2,-26,1,-21,7,-24,7,-17);
      rect(gold[5],-7,-18,15,1);
      tile(red[3],2,-20,2);dot(white,2,-21);
    }
    if(['sideburns','scientist'].includes(detail)) {
      poly(silver[2],-7,-12,-2,-13,-2,-8,1,-3,-5,-5);
      line(silver[4],-4,-11,-4,-6);
    }
    if(['lenses','goggles','specs','scientist','glasses'].includes(detail)) {
      const p=detail==='scientist'?jade:detail==='glasses'?aqua:trim;
      line(black[0],-6,-11,10,-11);
      for(const u of [10,4]) {
        tile(black[1],u,-10,4,3,1);
        tile(p[3],u,-10,3,2,1);
        line(ice,u-1,-11,u-2,-10);
        dot(p[1],u+1,-9);
      }

    }
    if(detail==='patch') {
      path(ink,-5,-15,5,-10,7,-10);tile(black[1],5,-10,3);
      rect(steel[3],3,-11,2,1);
    }
    if(detail==='spectacles') {
      poly(lavender[3],-11,-12,-4,-10,-4,1,-7,6,-12,3);
      path(lavender[5],-10,-10,-11,-3,-10,3);
      path(purple[2],-7,-10,-7,-15,-5,-14,-5,-11);
      line(lavender[1],-4,-10,10,-10);
      for(const x of [10,4]) {
        tile(lavender[0],x,-10,4);
        tile(pale[4],x,-10,3);
        rect(lavender[1],x-2,-11,5,1);
        rect(lavender[0],x,-10,2,2);dot(white,x,-10);
      }
      line(purple[2],3,-6,4,-3);line(purple[2],5,-6,5,-4);
      line(lavender[1],7,-4,9,-4);
    }
    if(detail==='cyber') {
      for(const x of [-6,10]) for(let i=0;i<5;i++) {
        const u=x-round(i*flow)-i%2;
        tile(umber[1],u,-6+i*3,2);
        line(umber[3],u-1,-5+i*3,u+1,-7+i*3);
      }
      tile(steel[1],5,-10,5);
      tile(steel[3],5,-10,4);
      tile(ghost[2],5,-10,3);
      tile(ghost[4],5,-10,2);
      dot(white,5,-10);
    }
    if(detail==='veteran') {
      line(wood[2],3,-14,4,-10);line(wood[1],4,-8,3,-4);
      poly(black[1],-4,-7,0,-3,9,-2,8,1,4,2,-3,0);
      line(ink,4,-5,10,-5);
    }
    if(detail==='officer') {
      path(aqua[4],-10,-14,-8,-19,0,-21,4,-19,8,-20);
      path(aqua[3],4,-18,6,-14,6,-12);
      line(aqua[2],2,-13,7,-12);
      line(teal[3],0,-13,4,-13);
    }
    if(detail==='headset') {
      path(steel[1],-9,-7,-9,-15,-5,-20,0,-21);
      tile(black[1],-6,-9,4);tile(pink[3],-6,-9,2);
      path(ink,-5,-7,0,-4,4,-4);tile(steel[2],4,-4,1);
    }
    if(detail==='cap') {
      poly(red[1],-11,-16,-9,-23,8,-22,11,-15);
      rect(red[3],-10,-21,18,4);
      rect(black[0],-4,-16,18,3);
      rect(gold[4],0,-16,14,1);tile(gold[3],4,-19,2);
    }
    if(['monocle','lens'].includes(detail)) {
      line(black[0],-5,-11,6,-11);
      tile(steel[1],5,-10,4);tile(detail==='lens'?red[3]:aqua[3],5,-10,3);tile(ice,5,-10,1);
      rect(gold[3],2,-7,1,5);
    }
    if(detail==='visor'||detail==='shield') {
      const p=detail==='visor'?gold:aqua;
      rect(black[0],-5,-13,17,5);rect(p[3],-3,-12,15,3);line(p[5],3,-10,5,-12);
    }
    if(detail==='bandana') {
      rect(gold[3],-10,-16,19,3);
      poly(gold[2],-9,-16,-22,-12+m,-14,-11,-9,-13);
    }
    if(detail==='pin') {
      line(gold[4],-16,-20,1,-17);tile(red[3],-15,-20,2);
    }
    if(detail==='earring'||detail==='studs') {
      rect(gold[4],-4,-7,1,5);tile(gold[3],-4,-2,1);
      if(id==='scarlett7') {
        path(gold[4],0,-14,5,-13,8,-15);
        path(wood[4],-10,-14,-12,-8,-11,-4,-16,1+m,-17,7+m);
        path(wood[3],-9,-12,-10,-7,-9,-4,-14,1+m,-15,6+m);
      }
    }
  }

  function trailing(c,cx,cy,hx,hy,t,flow) {
    const {id,dress,detail,suit:s,trim:h,glow:g}=c;
    const v=round(3*sin(t*1.3)-flow*8), w=round(8*flow+3*cos(t));
    at(cx,cy);
    if(detail==='halo') {
      for(let i=0;i<17;i++) {
        const a=t*.55+i*PI*2/17;
        const x=round(16*cos(a)),y=-14+round(16*sin(a));
        tile(id==='current'?g[3]:gold[3],x,y,i%4?1:2);dot(white,x,y);
      }
    }
    if(detail==='echo') {
      // Cathy's projected second profile follows Shawn half a beat behind.
      const x=-17-w,y=-12+v;
      poly(ghost[1],x+6,y+11,x+1,y+4,x-8,y+5,x-17,y+14,x-10,y+13,x-15,y+23,x+3,y+27);
      tile(ghost[2],x,y,8);
      poly(ghost[4],x-7,y-7,x+2,y-7,x+8,y-1,x+5,y+5,x+1,y+7,x-4,y+4);
      poly(ghost[2],x-20,y+6,x-11,y-7,x-3,y-10,x+7,y-5,x+2,y-4,x-3,y+1,x-7,y+10,x-8,y+2);
      path(ghost[4],x-19,y+5,x-7,y-8,x-1,y-10,x+6,y-7);
      rect(ghost[1],x+2,y,4,1);
      line(ghost[3],x-16,y+11,x-4,y+7);
      for(let i=0;i<6;i++) rect(blue[2],x-15-i,y+5+i*3,8+i*2,1);
    }
    if(detail==='cables'||detail==='vine') {
      for(let i=0;i<3;i++) {
        const a=-17-i*6, b=9+round(6*sin(t+i));
        const p=detail==='vine'?jade:purple;
        path(ink,-6,2,a,7,a-2,b+10,a+7,b+25);
        path(p[3],-6,3,a+1,7,a-1,b+10,a+8,b+25);
        if(detail==='vine') poly(jade[3],a,b+8,a-6,b-2,a+1,b+1);
        else tile(g[3],a+7,b+25,2);
      }
    }
    if(detail==='wings') {
      for(let i=4;i>=0;i--) {
        const y=-19+i*10+v,x=-44-w+i*3;
        poly(steel[0],-6,2,-19,-5+i*3,x,y,x+10,y+9,-7,17);
        poly(silver[2],-7,3,-19,-4+i*3,x+1,y+1,x+14,y+9,-9,11);
        line(silver[5],x+2,y+2,-18,1+i*3);
      }
      line(gold[2],-25,-1,-16,16);
    }
    if(detail==='quiver'||detail==='jets'||detail==='smoke'||detail==='ammo') {
      tile(black[0],-14,3,6,15,3);
      tile(steel[2],-15,3,4,14,2);
      rect(steel[3],-17,-7,4,7);
      if(detail==='jets') {
        poly(aqua[3],-18,17,-13,17,-14,32+v);
        rect(ice,-17,17,3,5);
      } else if(detail==='quiver') {
        for(let i=0;i<3;i++) {
          line(h[4],-13-2*i,-9,-17-4*i,-18);
          tile(h[2],-17-4*i,-18,2);
        }
      } else if(detail==='smoke') {
        for(let i=0;i<4;i++) tile(steel[4-i],-17-i-w,-12-i*5+v,3-i);
      } else for(let i=0;i<5;i++) rect(gold[3],-19+2*i,-4,1,6);
    }
    if(['royal','mantle','bishop','lab','coat','gown'].includes(dress)) {
      const p=dress==='royal'?red:s;
      const length=dress==='royal'||dress==='mantle'||dress==='gown'?29:18;
      const x=-29-w, y=min(-hy-2,length+v);
      at(hx,hy);
      poly(ink,4,-13,-9,-17,x,3+v,x-8,y,x+8,y-2,-4,y+1,10,12);
      poly(p[1],3,-11,-9,-15,x,5+v,x-6,y-1,x+8,y-3,-4,y,9,12);
      poly(p[2],-2,-11,-9,-15,x,5+v,x-6,y-1,x+8,y-3,-8,7);
      poly(p[3],-9,-12,x+6,8+v,x-5,y-1,x+2,y-5);
      path(dress==='royal'?gold[4]:p[4],-10,-13,x+3,6+v,x-5,y-1);
      if(dress==='royal') {
        at(cx,cy);
        const tip=min(-cy-2,29+v);
        poly(red[2],-8,-5,-20,5,-30-w,tip-1,-14,20);
        path(gold[3],-7,-5,-21,5,-30-w,tip);
      }
    }
    if(detail==='tail'||detail==='stripe'||detail==='fins') {
      at(hx,hy);
      let x=0,y=0;
      for(let i=0;i<14;i++) {
        const u=round(-4-i*3+max(0,i-10)*4), z=round(10*sin(.37*i)+v*i/12);
        span(ink,x,y,u,z,3);
        span(detail==='stripe'?(i%2?coral[3]:black[1]):s[2],x,y,u,z,2);
        line(s[4],x,y-1,u,z-1);
        x=u;y=z;
      }
      if(detail==='tail') blaze(x,y,4,t);
      else if(detail==='fins') poly(aqua[3],x,y,x-10,y-9,x-6,y,x-13,y+5);
    }
  }

  function costume(c,rig,cx,cy,hx,hy,t,flow) {
    const {id,suit:s,trim:h,dress,detail,glow:g}=c;
    const w=rig[1], v=round(sin(t)*2-7*flow);
    trunk(id,rig,hx,hy,cx,cy);
    at(hx,hy);
    if(['gown','robe','bishop','royal','lab','coat','military'].includes(dress)) {
      const len=dress==='gown'?-hy-3:['royal','robe','bishop'].includes(dress)?23:16;
      const x=-21-round(flow*8),y=min(-hy-3,len+v);
      poly(s[0],-9,-6,x-6,y,-4,len,10,len-3,6,-5);
      poly(s[2],-8,-6,x-5,y-1,-4,len-2,3,3);
      poly(s[3],-8,-5,x-4,y-1,x+6,y-6,3,-3);
      poly(s[4],-4,-4,x+9,y-2,-4,len-6,7,0);
      path(h[3],6,-6,10,len-3,3,len-2);
      if(dress==='gown') {
        poly(silver[4],-5,-9,x-12,y-1,-5,len,11,0);
        path(white,7,-3,-4,12,x-8,y-2);
        path(silver[2],-5,5,x+7,18,-13,17);
      }
      rect(ink,-8,-6,16,4);
      rect(h[3],-7,-6,15,2);
      rect(h[5],4,-6,3,3);
    }
    if(dress==='sash'||detail==='wrap'||detail==='sheriff') {
      poly(h[1],-7,-6,-24,4+v,-37,2+v,-19,10+v,5,-4);
      path(h[4],-7,-6,-21,4+v,-35,3+v);
      rect(h[2],-8,-5,17,4);
      line(h[4],-8,-3,7,-5);
    }
    if(c.body==='round') {
      at(hx,hy-7);
      tile(ink,5,0,13,10,5);
      tile(s[2],5,0,12,9,5);
      tile(s[3],9,-3,8,4);
      path(h[3],-7,4,5,7,17,4);
      rect(h[5],10,4,2,3);
    }
    at(cx,cy);
    if(['armor','machine','pilot','uniform','military'].includes(dress)) {
      poly(s[0],-w,-3,6,-5,w+2,3,w,11,4,14,-w,8);
      poly(s[2],-w,-2,5,-4,w+2,4,w,8,4,12,-w,7);
      poly(s[3],-w,0,5,-4,w+1,3,4,6);
      path(h[4],-w,-2,6,-3,w+2,3);
      path(s[1],-8,4,3,8,w+1,5);
      rect(g[3],0,7,6,2);rect(g[5],2,7,4,1);
      if(dress==='machine') {
        for(let i=0;i<3;i++) rect(steel[2],-4,12+3*i,12,1);
        tile(ink,4,2,5);tile(g[2],4,2,3);tile(g[5],4,2,2);
      }
      if(dress==='uniform'||dress==='military') {
        line(h[4],2,0,4,14);
        for(let i=0;i<3;i++) rect(gold[3],6,4+4*i,2,2);
      }
      if(detail==='veteran') {
        poly(silver[3],-6,0,10,-1,9,13,-4,14);
        span(black[0],-8,-4,9,15,2);
        span(black[1],-6,15,9,-2,1);
        poly(steel[1],-11,-10,-1,-5,3,1,-10,-1);
      }
    }
    if(dress==='poncho'||dress==='royal'||dress==='bishop') {
      poly(h[1],-14,-2,-3,-6,9,-3,13,6,6,12,-6,8,-22,13+v);
      poly(h[2],-14,-2,1,-5,10,-1,11,4,6,9,-4,5,-20,10+v);
      path(h[4],-17,6+v,-4,2,6,6,11,2);
      tile(gold[1],5,6,3);tile(g[4],5,6,2);
    }
    if(detail==='officer'||detail==='spectacles') {
      poly(black[1],-7,-5,7,-6,10,7,5,16);
      poly(silver[4],-12,-12,-2,-5,5,14,-8,8);
      poly(silver[4],9,-6,14,-9,7,10);
      path(white,-11,-11,-5,-7,5,14);
      if(detail==='spectacles') {
        poly(white,-9,-3,10,-1,7,15,-7,13);
        path(lavender[2],-11,-6,1,2,4,13);
      }
    }
    if(dress==='gown') {
      poly(pale[4],-5,-4,9,-4,10,6,-6,5);
      poly(white,-8,4,10,3,8,8,5,15,-5,12);
      path(gold[2],-6,-1,3,3,10,-2);
      dot(gold[4],3,4);
    }
    if(detail==='paint') {
      for(let i=0;i<5;i++) tile([red,teal,gold,plum,jade][i][4],3+i%3*2,i*3,1);
    }
  }

  // Weapon shapes are local to the hand. Ranged recoil pivots around the wrist.
  const itemLength={gun:23,cannon:26,bow:15,saber:35,spear:47,cane:32,
    staff:40,axe:35,hammer:38,dagger:16,fan:18,claw:14,harp:15,
    book:11,orb:10,chain:45,fist:6,drone:8};
  function equipment(c,x,y,angle,t,draw,fire,rest) {
    const {gear:k,item,suit:s,trim:h,glow:g}=c;
    const co=cos(angle),si=sin(angle);
    at(x,y);
    const a=axis(0,0,co,si);
    const ring=(d,u,r,pal)=>{
      const xx=round(d*co-u*si),yy=round(d*si+u*co);
      tile(ink,xx,yy,r);tile(pal[2],xx,yy,r-1);
      tile(pal[4],xx,yy,r-2);dot(white,xx,yy-1);
    };
    const d=itemLength[item]||10;
    if(item==='gun'||item==='cannon') {
      const big=item==='cannon', short=['revolver','pistol'].includes(k);
      const v=big?9:short?4:6;
      const butt=short?-4:big?-14:-11;
      const muzzle=short?16:d;
      a(ink,butt,-v,muzzle,-v+1,muzzle,v-1,5,v-1,2,v+5,-3,v+5,-2,v,butt,v);
      a(steel[1],butt+1,-v+1,muzzle-1,-v+2,muzzle-1,v-2,butt+1,v-1);
      if(!short) {
        a(s[2],butt+1,-v+1,10,-v+1,6,v-2,butt+1,v-2);
        a(h[3],butt+1,-v+1,9,-v+1,6,-2,butt+1,-2);
        for(let i=0;i<3;i++) a(ink,-6+i*4,-v+2,-4+i*4,-v+2,-5+i*4,-2,-7+i*4,-2);
      }
      a(steel[3],6,-v+2,muzzle-2,-v+2,muzzle-2,-1,6,-1);
      a(g[3],2,0,muzzle-2,0,muzzle-2,2,2,2);
      a(ice,4,0,11,0,11,1,4,1);
      a(ink,muzzle-4,-v,muzzle+1,-v,muzzle+1,v,muzzle-4,v);
      a(h[3],muzzle-3,-v+1,muzzle-1,-v+1,muzzle-1,v-1,muzzle-3,v-1);
      if(['laser','carbine','musket'].includes(k)) {
        a(ink,-1,-10,10,-10,10,-5,-1,-5);
        a(h[3],0,-9,9,-9,9,-7,0,-7);
        a(g[4],8,-9,10,-9,10,-6,8,-6);
      }
      if(['smg','blaster','shotgun'].includes(k)) {
        a(black[0],6,4,12,4,15,12,9,12);
        a(h[3],8,4,10,4,13,9,10,9);
      }
      if(k==='revolver') ring(5,-1,5,gold);
      if(!big) {
        a(steel[3],-1,4,3,4,1,v+4,-2,v+4);
        a(ink,muzzle-3,-2,muzzle+5,-2,muzzle+5,2,muzzle-3,2);
        a(steel[3],muzzle-3,-2,muzzle+4,-2,muzzle+4,-1,muzzle-3,-1);
        a(g[4],muzzle+2,-2,muzzle+3,-2,muzzle+3,1,muzzle+2,1);
      }
      if(k==='rocket'||k==='plasma') {
        a(black[0],-15,-11,16,-11,17,-6,-15,-6);
        a(h[3],-14,-10,15,-10,14,-8,-14,-7);
        ring(3,0,6,g);
      }
      if(k==='howitzer'||k==='gatling') {
        for(let j=-1;j<=1;j++) {
          a(black[1],12,j*5-1,27,j*5-1,27,j*5+2,12,j*5+2);
          a(g[3],22,j*5,28,j*5,28,j*5+1,22,j*5+1);
        }
        ring(-7,-1,6,s);
      }
      if(fire) {
        const n=round(9+4*cos(t*3));
        a(g[3],muzzle,-3,muzzle+6,-n,muzzle+6,-4,muzzle+n+11,0,muzzle+5,4,muzzle+9,n,muzzle,3);
        a(white,muzzle,-2,muzzle+12,0,muzzle,2);
      }
      return;
    }
    if(item==='bow') {
      const back=round(6+12*draw);
      for(const f of [-1,1]) {
        a(ink,-8,f*25,-6,f*15,3,f*7,3,0,8,0,7,f*13);
        a(h[3],-8,f*24,-4,f*15,5,f*8,4,0,7,0,6,f*12);
        a(g[4],-6,f*20,5,f*9,3,f*8);
        a(g[3],-8,f*25,-back-1,0,-back,0);
        if(k==='coral') a(purple[3],3,f*11,11,f*19,1,f*14);
      }
      a(ice,-back,-1,17,-1,17,0,-back,0);
      a(g[4],12,-3,21,0,12,3);
      if(fire) ring(20,0,4,g);
      return;
    }
    if(['saber','dagger','claw'].includes(item)) {
      if(item==='claw') {
        for(let i=-1;i<=1;i++) {
          a(ink,0,i*4-2,9,i*5-2,17,i*6-4,12,i*5+1,0,i*4+2);
          a(h[3],1,i*4-1,9,i*5-1,16,i*6-3,11,i*5+1,0,i*4+1);
          a(g[5],3,i*4,16,i*6-3,9,i*5);
        }
        if(k==='talon'&&fire) blaze(13,-4,4,t);
      } else {
        const w=k==='rapier'||k==='stiletto'?2:k==='pulse'?5:3;
        const bend=k==='crescent'||k==='cutlass'?7:0;
        a(black[0],-8,-2,8,-2,8,2,-8,2);
        a(h[3],3,-7,8,-6,6,6,3,8);
        a(g[1],6,-w-1,d-6,-w-1,d,-bend-w,d-2,2-bend,6,w+1);
        a(g[3],6,-w,d-6,-w,d,-bend-w,d-4,1-bend,6,w);
        a(g[5],7,1-w,d-5,1-w,d-2,-bend-w,d-6,0,7,w-1);
        if(k==='regalia') ring(5,0,4,gold);
        if(k==='katana') a(black[0],7,-3,d-5,-3,d,-4,d-4,-2,7,-2);
      }
      return;
    }
    if(item==='chain') {
      const n=round(13+draw*30),a0=sin(t*2);
      let u=0,v=0;
      for(let i=1;i<=9;i++) {
        const dx=round(n*i/9),dy=min(-y-8,round((1-draw)*(i*2+a0*i)+sin(t+i*.6)*4));
        span(ink,u,v,dx,dy,2);span(i%2?silver[3]:g[3],u,v,dx,dy,1);
        u=dx;v=dy;
      }
      tile(ink,u,v,7);tile(steel[3],u,v,6);tile(g[3],u,v,4);tile(black[1],u,v,2);
      return;
    }
    if(['spear','staff','hammer','axe','cane'].includes(item)) {
      const head=d-8;
      const p=['brush','lion','merchant','mallet'].includes(k)?wood:steel;
      const end=item==='spear'||item==='staff'?-21:-11;
      a(ink,end,-2,d,-2,d,2,end,2);
      a(p[2],end+1,-1,d,-1,d,1,end+1,1);
      a(p[4],end+1,-1,d,-1,d,0,end+1,0);
      a(gold[3],head-6,-3,head,-3,head,3,head-6,3);
      if(item==='spear'||k==='trident') {
        a(ink,head-4,-5,d+2,0,head-4,5);
        a(h[3],head-2,-4,d,0,head-2,4);
        a(g[4],head-1,-3,d,0,head-1,0);
        if(k!=='pike') for(const v of [1,-1]) a(g[3],head-7,0,head-3,v*7,d-1,v*8,head-2,v*4);
      } else if(item==='axe'||item==='hammer') {
        if(item==='axe') {
          for(let i=-1;i<=1;i+=2) {
            if(k==='greatAxe'&&i<0) continue;
            a(ink,head-8,i*4,head-2,0,d-1,i*2,d+3,i*12,head,i*14,head-11,i*11);
            a(h[3],head-7,i*4,head,0,d-2,i*3,d+2,i*11,head,i*13,head-10,i*10);
            a(g[5],head-10,i*10,head,i*11,d+2,i*10,head,i*13);
          }
        } else {
          a(ink,head-8,-12,d,-12,d,12,head-8,12);
          a(h[2],head-7,-11,d-1,-11,d-1,11,head-7,11);
          for(const v of [-1,1]) {
            a(s[3],head-9,v*8,d+1,v*8,d+1,v*13,head-9,v*13);
            a(h[4],head-8,v*9,d,v*9,d,v*10,head-8,v*10);
          }
        }
        ring(head,0,5,g);
      } else if(k==='brush') {
        a(silver[3],head-4,-5,d,-2,d+5,0,d,3,head-4,5);
        a(g[3],head+1,-3,d+6,0,head,4); ring(head-2,0,3,gold);
      } else if(item==='staff') {
        ring(head+2,0,8,gold);ring(head+2,0,5,g);
        a(gold[4],head,-5,d,-12,head+5,0,d,12,head,5);
      } else {
        ring(-10,0,4,gold);ring(d-1,0,3,g);
      }
      return;
    }
    if(item==='fan') {
      const p=k==='silk'?plum:coral;
      for(let i=-3;i<=3;i++) {
        const ang=i*(.27+draw*.11);
        const u=round(19*cos(ang)),v=round(19*sin(ang));
        a(p[3-(i&1)],0,0,u,v-4,u,v+4);
        a(gold[4],0,0,u,v,u,v+1);ring(u,v,2,g);
      }
    } else if(item==='book') {
      a(h[2],-8,-12,1,-9,10,-12,12,-2,1,1,-9,-1);
      a(silver[4],-8,-13,1,-10,10,-13,10,-5,1,-3,-8,-5);
      a(gold[3],-8,-6,1,-3,11,-6,11,-4,1,-1,-8,-4);
      for(let i=0;i<3;i++) a(s[2],-6,-11+2*i,-1,-9+2*i,-1,-8+2*i,-6,-10+2*i);
      ring(2,-18+round(sin(t)*2),4,g);
    } else if(item==='harp') {
      a(gold[2],-1,0,1,-21,16,-17,8,0);
      a(s[1],2,-3,3,-18,13,-16,7,-3);
      for(let i=0;i<4;i++) a(g[4],2+i*3,-17,3+i*3,-17,4+i,-4,3+i,-4);
      ring(14,-17,3,gold);
    } else if(item==='orb'||item==='drone'&&draw>.4) {
      const y=-12+round(sin(t*2)*2);
      ring(3,y,7,g);
      if(k==='prism') poly(g[4],-4,y,3,y-10,11,y,3,y+8);
      if(k==='void') tile(ink,3,y,4);
      for(let i=0;i<4;i++) {
        const x=round(3+10*cos(t*2+i*PI*.5));
        const z=round(y+7*sin(t*2+i*PI*.5));
        tile(g[4],x,z,1);
      }
    }
  }

  function drone(c,cx,cy,t,amount,fire) {
    const {gear,suit:s,trim:h,glow:g}=c;
    at(round(mix(cx-26+sin(t)*5,34,amount)),round(mix(cy-10+4*cos(t),-42,amount)));
    if(gear==='satellite') {
      for(let i=0;i<3;i++) {
        const a=i*2*PI/3+t;
        const x=round(14*cos(a)),y=round(11*sin(a));
        tile(ink,x,y,5);
        tile(h[3],x,y,4);tile(g[4],x,y,2);
      }
    }
    if(gear==='beetle'||gear==='probe') {
      const y=round(-9+sin(t*3)*4);
      poly(h[2],-8,-3,-14,y,-4,-7,5,-8,9,y+3,6,-2);
      path(h[5],-12,y+1,-4,-6,5,-7);
    }
    tile(ink,0,0,10,7,4);
    tile(h[1],0,0,9,6,4);
    rect(s[3],-7,-4,11,5);
    tile(steel[1],4,0,6);
    tile(g[3],5,0,4);
    tile(white,5,0,2);
    if(gear==='sensor') {
      line(silver[4],-5,-3,-8,-12);
      tile(red[3],-8,-13,1);
    }
    if(fire) poly(g[4],9,-2,23,-7,17,0,23,7,9,3);
    else poly(g[3],-6,6,-1,6,-4,11+round(sin(t*3)*2));
  }

  const itemRange={
    spear:[64,78],staff:[54,69],saber:[53,65],cane:[48,58],
    chain:[58,80],hammer:[51,66],axe:[51,66],dagger:[46,56],
    claw:[45,53],fan:[45,53],gun:[45,0],cannon:[45,0],bow:[45,0]
  };
  function castFighter(c,pose,tick,p) {
    const {id,item,special,ultimate,detail,glow:g,suit:s,trim:h,body}=c;
    const rig=rigs[id], [height,w,arm,,,neck]=rig;
    const [ax,ay,restAngle,swing,tilt,wx,wy,wa,rate,spread,lean,offset]=score[id];
    const deg=PI/180;
    const t=2*PI*floor(tick/4)*4/rate;
    const stage=poses.indexOf(pose), active=stage>=0, light=stage===0, heavy=stage===1;
    const power=stage>=2, ultra=stage===3;
    const walk=pose==='walk', jump=pose==='jump', guard=pose==='guard';
    const down=pose==='ko', hurt=pose==='hurt', fallen=down?ease(p/.65):0;
    const win=pose==='win'?ease(p/.62):0;
    const code=ultra?ultimate:special;
    const ranged=['gun','bow','cannon'].includes(item);
    const shots=heavy&&ranged||power&&(ultra?['pan','zoe','evan','xuan','x']:['zoe','evan','james','xuan']).includes(code);
    const spin=power&&code==='lily';
    const salvo=power&&shots&&(code==='evan'||ultra&&code==='pan');
    const start=spin||salvo ? .25:light ? .30:power ? .37:.34;
    const end=salvo ? .72:spin ? .65:power ? .58:.50;
    const prep=active?ease(p/(start*.51))*(1-ease((p-start*.51)/(start*.49))):0;
    const strike=active?ease((p-start*.5)/(start*.5))*(1-ease((p-end)/(1-end))):0;
    const follow=active?ease((p-start)/.38)*(1-ease((p-.68)/.32)):0;
    const hit=hurt?1-ease(p):down?1-fallen:0;
    const beat=sin(t),bob=cos(t+offset*.31), twist=sin(t*.5+offset);
    const phase=floor(tick/3)*(1.06-rate*.006);
    const step=walk?sin(phase):0, wave=walk?cos(phase):0;
    const flow=min(1,(walk ? .68:jump ? .56:0)+strike+fallen);
    const sway=round(beat*min(2,offset*.5));
    const reachShift=shots?2:light?4:power?10:7;
    const hx=round(reachShift*strike-prep*(3+offset*.6)-hit*5+sway);
    const crouch=shots?(ultra?7:heavy?1:4):light?1:3;
    const hy=round(-height+(guard?7:jump?-1:walk?abs(step)*3:bob*1.35)+prep*(3+abs(tilt)*.12)+strike*crouch-win*3);
    const leanStrike=shots?(ultra?-6:heavy?1:4):light?4:7;
    const cx=hx+round(lean+(walk?5:jump?3:guard?-3:0)-prep*(4+offset)+leanStrike*strike-hit*11-fallen*2-win*4);
    const cy=hy-(body==='wide'||body==='tall'||body==='mech'?24:21)+round(bob+strike*(light?1:2)+prep*2+hit*4);
    const headX=cx+round(neck+strike*2-hit*5-win*2);
    const headY=cy-1+round((guard?4:0)+hit*3-win*2);
    const attackHeight=light?-46:-42;
    const fire=shots&&p>=start-.04&&p<(salvo ? .73:start+.17)&&(!salvo||tick%4<2);
    const roll=spin?sin((p-.29)*PI*(ultra?18:9)):0;
    const aim=ultra&&['xuan','zoe'].includes(code)&&!ranged;
    let fx=walk?round(spread*step):spread-3, fy=walk?round(-5-(5+offset)*max(0,wave)):-5;
    let bx=walk?round(-spread*step):-spread, by=walk?round(-5-(7+offset)*max(0,-wave)):-5;
    let kx=round((walk?10+10*step:spread)+hx*.7+(guard?2:0));
    let ky=round((hy+fy)*.5-3-abs(fx-13)*.16);
    let rx=round((walk?9-10*step:-spread*.6)+hx*.65),ry=round((hy+by)*.5+1-abs(step));
    if(jump) {
      fx=4+lean;fy=-14-offset;kx=spread+5;ky=-height+3;
      bx=-spread-2;by=-9-offset;rx=lean-4;ry=-17;
    }
    if(active) {
      fx+=round(strike*(3+offset)-prep*3);
      bx-=round(prep*3);
      ky-=round(roll*6*strike);
    }
    if(down) { bx=round(mix(-12,2,fallen));by=-5;rx=1;ry=-20;fx=6;fy=-7;kx=10;ky=-24; }
    trailing(c,cx,cy,hx,hy,t,flow);
    if(item==='drone'&&!down) drone(c,cx,cy,t,power?strike:0,fire);
    if(!walk||step>0) {
      leg(id,rig,true,hx,hy,rx,ry,bx,by);
      leg(id,rig,false,hx,hy,kx,ky,fx,fy);
    } else {
      leg(id,rig,true,hx,hy,kx,ky,fx,fy);
      leg(id,rig,false,hx,hy,rx,ry,bx,by);
    }
    function swingArm(far) {
      const side=far?1:-1;
      const sx=cx+round(side*(w-1)+(far||itemLength[item]>30?0:8)*strike),sy=cy+2;
      const both=item==='claw'||item==='dagger'&&id==='gong';
      let x=cx+round((far?18+offset:ax)-step*side*8+side*bob*(offset*.45));
      let y=cy+round((far?6+offset:ay)+beat*(1+offset*.5)+(walk?4:0));
      let angle=far?-37+tilt:restAngle+twist*(4+abs(tilt)*.31)+step*12;
      if(guard) {
        x=cx+(far?15:12)+round(offset*.7);y=cy+(far?0:-6);
        angle=item==='cane'||item==='bow'?-4:-72+tilt;
      }
      if(jump) {x=cx+(far?19:-10); y=cy+(far?-7:18); angle=far?-61:28+tilt;}
      if(hurt||down) {
        x=cx+round(mix(far?17:-13,far?10:1,fallen));
        y=cy+round(mix(far?12:24,far?24:32,fallen));
        angle=restAngle*.55;
      }
      if(win) {
        x=round(mix(x,cx+(far?16:wx),win));
        y=round(mix(y,cy+(far?17+offset:wy),win));
        angle=mix(angle,wa,win);
      }
      if(active) {
        const windHigh=!far&&swing<-75&&!light;
        x=mix(x,cx+(far?16:windHigh?-13:-14-offset),prep);
        y=mix(y,cy+(far?6:windHigh?-13:16),prep);
        angle=mix(angle,light?swing*.55:swing,prep);
        let tx,ty,endAngle;
        if(far&&!both) {
          tx=cx+(light?13:10);
          ty=cy+(light?9:17);
          if(shots&&ranged){tx=item==='bow'?10:26;ty=-42;}
        } else if(shots&&ranged) {
          tx=item==='bow'?25:item==='cannon'?15:18;
          if(c.gear==='pistol'||c.gear==='revolver')tx=23;
          const kickback=item==='bow'?0:item==='cannon'?6:3;
          ty=-42+(salvo?round(sin(tick*.9)*3):0);
          endAngle=(fire?-kickback:0)+(salvo?sin(tick*.9)*5:0);
          tx-=fire?kickback:0;
        } else {
          const ranges=itemRange[item]||[42,50];
          const hitReach=power?({pan:69,lily:61,river:ultra?68:57,james:90,x:59}[code]||51):ranges[stage];
          const length=itemLength[item]||8;
          tx=min(50,max(12,hitReach-length));
          if(c.gear==='pistol'||c.gear==='revolver')tx+=6;
          if(shots)tx=length>30?22:35;
          ty=attackHeight-tilt*.36;
          if(aim) ty=-62;
          if(spin){ty+=roll*side*15;tx-=far?4:0;}
          if(ultra&&code==='james')ty=-35;
          endAngle=tilt*(light?-.34:.57)+roll*side*26;
          if(shots&&item==='staff')endAngle=-25;
          if(aim) endAngle=-34;
          if(far&&!spin){tx-=18;ty+=9;}
        }
        x=round(mix(x,tx,strike)); y=round(mix(y,ty,strike));
        angle=mix(angle,endAngle||0,strike);
        if(!shots&&!ranged) angle+=max(0,follow-.33)*(swing<0?45:-38);
      }
      const dx=x-sx,dy=y-sy,len=hypot(dx,dy)||1;
      const radius=body==='small'||body==='youth'?12:15;
      const arc=sqrtSafe(radius*radius-len*len*.25);
      const dir=win>.5&&!far&&wx<0?-1:1;
      const ex=round((sx+x)*.5-dir*dy*arc/len),ey=round((sy+y)*.5+dir*dx*arc/len);
      at(0,0);
      const sleeve=c.dress==='gown'?pale:s;
      limb(sx,sy,ex,ey,arm+1,arm-1,sleeve,far,c.dress==='machine');
      if(!far) {
        shoulder(id,rig,sx,sy);
        at(sx,sy);
        if(detail==='officer'||c.dress==='royal'||c.dress==='uniform'){
          rect(gold[2],-7,-5,12,4);rect(gold[5],-6,-5,10,2);
          for(let i=0;i<5;i++)rect(gold[4],-7+i*2,-3,1,5);
        }
        if(detail==='spectacles'){rect(steel[2],-4,-2,6,5);rect(red[3],-3,-1,4,3);}
        if(c.dress==='gown'){tile(pale[4],0,0,5);line(gold[3],-4,1,4,1);}
      }
      gauntlet(id,rig,ex,ey,x,y,far,false,t,hurt||down);
      if(!down&&(!far||both)) {
        const weight=item==='axe'||item==='hammer'?14:item==='bow'?25:5;
        if(item==='bow') y=min(-25,y);
        const limit=Math.asin(clamp((-y-weight)/(itemLength[item]+3)));
        equipment(c,x,y,min(angle*deg,limit),t,strike,fire,hurt);
        if(item==='fist') {
          at(x,y);
          tile(h[2],0,0,arm);
          tile(h[4],1,-1,arm-2);
          for(let i=0;i<3;i++) line(h[1],1,2*i-1,arm,2*i-1);
          if(strike>.4) {
            tile(g[3],arm,0,4);tile(white,arm,0,2);
          }
        }
      }
    }
    swingArm(true);
    costume(c,rig,cx,cy,hx,hy,t,flow);
    at(headX,headY);
    newHead(c,t,flow,down||hurt);
    swingArm(false);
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
  // Keep the most recent frame for each fighter. Breathing and cloth update
  // at 15 fps, while active moves advance on every simulation tick.
  window.drawFighter = function drawFighter(ctx,id,pose='idle',tick=0,progress=0) {
    if(!Array.isArray(rigs[id]) || !Number.isFinite(tick) || !Number.isFinite(progress)) return;
    let cache=surfaces.get(id);
    if(!cache) {
      const layer=document.createElement('canvas');
      layer.width=W;
      layer.height=H;
      cache={layer, paint:layer.getContext('2d')};
      surfaces.set(id,cache);
    }
    const simple=pose==='idle'||pose==='guard'||pose==='jump';
    const frame=simple?floor(tick/4):tick;
    if(cache.frame!==frame || cache.pose!==pose || (!simple&&cache.progress!==progress)) {
      base.fill(0);
      fighter(id,pose,tick,progress);
      expose(pose==='ko'?ease(progress/.68):0);
      cache.paint.putImageData(buffer,0,0);
      cache.frame=frame;
      cache.pose=pose;
      cache.progress=progress;
    }
    const smoothing=ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cache.layer,-X,-Y-1);
    ctx.imageSmoothingEnabled=smoothing;
  };
})();
