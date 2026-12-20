// Endless | Fighter sprites. All coordinates are in native arena pixels.
// Limb geometry is rasterized into a reusable, transparent pixel buffer.
(() => {
  'use strict';
  const W = 224, H = 196, X = 104, Y = 152;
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
    yang:{glow:steel},
    pan:{ hips:34, width:9, arm:6, thigh:7, shin:6, shirt:steel, trim:steel, glow:aqua,
      pace:22, breath:63, stride:22, lean:6, ready:[-4,20,20,6,22], win:[-14,-20,16,22,-131], reach:[52,63,69] },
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

  function leg(id,rig,back,hx,hy,kx,ky,fx,fy,kick) {
    const joint = back ? -4 : 4;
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
  function face(id,t,wind,hurt) {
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
  function equipment(id,cx,cy,hx,hy,t,wind,holster) {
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

  function armSegment(id,rig,sx,sy,ex,ey,x,y,far,cast,glint) {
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
    tile(ghost[3],4*cos(angle),4*sin(angle),4);
    tile(white,5*cos(angle),5*sin(angle),2);
  }


  // Independent key poses at combat's 60 Hz. Each row is:
  // frame, pelvis x/y, collar x/y, lead wrist x/y, off wrist x/y,
  // weapon degrees, forward step and fabric lift.
  const finales={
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
      [5,1,-34,8,-55,-7,-43,19,-43,0,2,.5],
      [10,-6,-37,-12,-58,-3,-44,5,-51,0,-2,1],
      [14,6,-34,15,-55,39,-44,21,-39,0,7,1.2],
      [19,3,-38,4,-60,30,-54,9,-41,0,7,1],
      [25,-2,-42,-7,-65,18,-82,-21,-49,0,4,.9],
      [34,-4,-44,-10,-66,3,-95,-28,-50,0,4,1.4],
      [40,-6,-43,-12,-66,-18,-93,7,-80,0,4,1.7],
      [43,2,-39,10,-60,31,-75,7,-37,0,6,1.9],
      [46,11,-25,26,-42,40,-21,-1,-39,0,11,1.8],
      [50,12,-22,27,-39,43,-15,2,-45,0,12,1.3],
      [57,7,-31,13,-52,29,-30,1,-35,0,7,.7],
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
    x:[70,[
      [4,-4,-33,-11,-53,9,-40,8,-65,36,0,.8],
      [8,-6,-24,-12,-44,-27,-57,4,-34,-124,-2,1.3],
      [11,13,-27,26,-46,38,-42,14,-32,0,14,2],
      [14,12,-23,24,-39,27,-22,9,-26,34,11,1.6],
      [17,-2,-25,-7,-45,-11,-26,17,-56,72,3,1.5],
      [19,10,-33,20,-53,36,-42,11,-34,-6,12,2],
      [22,7,-37,13,-59,23,-79,21,-40,-66,9,1.6],
      [25,-5,-28,-12,-48,-21,-68,4,-32,-106,-2,1.3],
      [27,13,-25,26,-42,43,-38,14,-29,-4,16,2],
      [31,10,-22,26,-37,18,-22,37,-22,14,15,1.4],
      [36,0,-39,0,-61,13,-57,15,-41,-32,6,1],
      [41,-3,-43,-7,-65,15,-56,16,-54,-71,5,1.6],
      [43,5,-37,12,-58,33,-80,34,-32,-38,10,2],
      [48,8,-34,17,-54,25,-84,28,-23,-62,12,1.8],
      [55,4,-36,10,-58,23,-74,27,-32,-73,8,1],
      [63,-2,-40,-3,-62,11,-55,14,-43,0,3,.6]
    ]]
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

  // Each motion input has a separate crouch, contact and vertical follow-through.
  const launchers={
    pan:[10,[
      [4,-4,-24,-10,-44,-24,-32,8,-42,19,-3,.9],
      [8,8,-21,21,-40,11,-23,14,-35,18,8,1.4],
      [10,13,-28,24,-47,36,-38,9,-32,-8,11,1.6],
      [13,11,-37,19,-57,36,-64,8,-39,-63,11,1.8],
      [17,6,-41,4,-62,12,-82,-7,-39,-104,8,1.3],
      [23,4,-31,6,-54,18,-38,17,-41,-16,5,.6]
    ]],
    x:[9,[
      [4,-7,-24,-13,-44,-24,-44,9,-47,39,-4,1.3],
      [6,6,-21,16,-39,7,-25,24,-36,31,6,1.6],
      [9,13,-27,24,-43,35,-37,14,-29,-8,12,1.9],
      [12,9,-36,17,-54,35,-64,-1,-38,-49,11,1.8],
      [16,0,-42,-6,-64,-17,-79,12,-48,-156,6,1.4],
      [21,-3,-38,-7,-59,-19,-54,13,-42,-219,3,.9]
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
    pan:[[16,-54,22,-41,5,-31,-12,23],[23,-43,31,-37,8,-40,31,12]],
    x:[[22,-51,31,-42,8,-48,-7,16],[18,-46,37,-35,13,-67,26,26]],
    zoe:[[11,-57,37,-46,2,-37,0,25],[17,-49,43,-29,32,-36,0,17]],
    scarlett7:[[4,-59,33,-49,-9,-43,0,19],[9,-53,39,-29,21,-50,0,27]],
    river:[[16,-51,45,-41,19,-33,0,22],[-12,-47,-22,-25,4,-38,0,31]],
    lee:[[14,-53,21,-39,46,-48,0,23],[21,-45,53,-28,46,-32,0,10]],
    sample:[[14,-56,32,-43,9,-38,-57,18],[21,-47,42,-33,7,-31,19,26]],
    nikolaos:[[16,-53,29,-42,35,-39,-9,21],[24,-44,36,-36,44,-28,33,15]],
    jessie:[[14,-52,18,-43,34,-41,-41,25],[20,-45,30,-36,42,-31,81,13]]
  };
  function technique(id,k,route,rig,def) {
    const {stride,lean,hips,ready}=rig;
    const air=route==='AJ'||route==='AK',heavy=route==='AK',dash=route==='Q',parry=route==='parry';
    const [timing,keys]=launchers[id];
    const start=def?.hits?.[0]?.start??(air?(heavy?6:5):timing);
    const end=def?.length??(air?(heavy?22:17):timing+18);
    const band=(a,b,c,d)=>ease((k-a)/(b-a))*(1-ease((k-c)/(d-c)));
    const power=band(0,start,start+4,end-1),t=k*.23;
    const pan=id==='pan',rift=id==='x',river=id==='river',lee=id==='lee';
    const scar=id==='scarlett7',zoe=id==='zoe',bow=id==='jessie';
    const medic=id==='nikolaos',sample=id==='sample';
    let bx=-stride,by=-5,fx=stride-4,fy=-5,rx,ry,kx,ky,kick=false,flash=power;
    let pose;
    if(parry) {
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
      const tilt=pan||rift||bow||medic||sample;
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
    equipment(id,cx,cy,hx,hy,t,wind,true);
    tails(id,rig,hx,hy,cx,cy,t,wind,false);
    leg(id,rig,true,hx,hy,rx??round((bx+hx)*.5+6),ry??round((by+hy)*.5+1),bx,by);
    leg(id,rig,false,hx,hy,kx??round((fx+hx)*.5+11),ky??round((fy+hy)*.5-3),fx,fy,kick);
    tails(id,rig,hx,hy,cx,cy,t,wind,true);
    const hand=(far,a,b)=>{
      const sx=cx+(far?rig.width:-rig.width),sy=cy+2;
      const dx=a-sx,dy=b-sy,d=hypot(dx,dy)||1;
      const arc=Math.sqrt(max(0,225-.25*d*d))*(dx<0?-1:1);
      const ex=round((sx+a)*.5-arc*dy/d),ey=round((sy+b)*.5+arc*dx/d);
      armSegment(id,rig,sx,sy,ex,ey,a,b,far,scar||zoe||rift,flash);
    };
    hand(true,u,v);torso(id,rig,hx,hy,cx,cy);
    at(cx+4+round(wind),cy-1);face(id,t,wind,false);
    hand(false,x,y);
    if(pan||rift) {
      saber(id,x,y,min(rad,Math.asin(clamp((-y-5)/38))),flash,t);
      if(parry&&flash>.2) {
        at(x,y);
        const a=axis(0,0,cos(rad),sin(rad));
        const n=pan?35:26;
        a(rig.glow[3],2,6,n+2,6,n-8,10,7,8);
        a(white,8,7,n-4,6,17,8);
        if(rift)saber(id,u,v,.73,flash,t);
      }
    } else if(zoe||scar) {
      const orb=zoe?pulse:atom;
      orb(x+5,y-7,t,power);
      if(!air&&power>.25)orb(u+5,v-8,t+1,power*.7);
    } else if(bow) {
      energyBow(u,min(v,-31),angle,t,0,true);
    } else if(sample||medic) {
      firearm(id,x,y,angle,t,sample&&!air&&k>=start&&k<start+3,5,6,0);
    } else if(kick) {
      at(fx,fy);
      path(gold[3],-9,-10,4,-11,9,-7,9,7,5,10,-6,9);
      line(lemon,7,-8,7,8);
    }
  }

  function finale(id,p,f) {
    const rig=rigs[id],{lean,hips,width,stride,ready,glow:g}=rig;
    const [duration,keys]=finales[id];
    const k=round(f.action?.time??p*(duration-1)), t=k*.16;
    // The instant of the smoke step depends on where the ball made contact.
    const blink=id==='river'&&f.variant==='guard'&&f.action?.smokeAt<=k;
    const pose=blink?keyPose(rig,duration,[
      [f.action.smokeAt,8,-22,23,-37,38,-39,19,-42,0,10,1.9],
      [f.action.smokeAt+4,4,-27,13,-46,20,-40,32,-52,0,7,1.1],
      [max(58,f.action.smokeAt+6),1,-32,6,-53,13,-49,27,-54,0,4,.4]
    ],k):keyPose(rig,duration,keys,k);
    let [,hx,hy,cx,cy,x,y,u,v,degrees,step,wind]=pose;
    const band=(a,b,c,d)=>ease((k-a)/(b-a))*(1-ease((k-c)/(d-c)));
    const flash=band(0,10,duration-16,duration-4);
    const pan=id==='pan', medic=id==='nikolaos', river=id==='river', lee=id==='lee', scar=id==='scarlett7';
    const bow=id==='jessie', sample=id==='sample', zoe=id==='zoe', rift=id==='x';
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
    equipment(id,cx,cy,hx,hy,t,wind,k<5||k>32);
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
      const hand=zoe||scar||rift&&k>31||(medic||sample)&&far&&k<25;
      armSegment(id,rig,sx,sy,ex,ey,a,b,far,hand,flash);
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
    face(id,t,wind,false);
    arm(false,x,y);
    if(pan) {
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
      if(k<8||k>58)pulse(u+6,v-9,t,flash);
      if(k>=7&&k<58) {
        const mass=band(13,38,45,53);
        nova(x+4,y-6,pink,mass,t);
        if(mass>.2) {
          at(x+4,y-6);
          for(let j=0;j<3;j++) {
            const a=t*2+j*2.1;
            const l=round(22*cos(a)),h=round(9*sin(a)+l*.4);
            tile(pink[3],l,h,3);tile(white,l,h,1);
          }
        }
      }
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
      const release=f.action?.def?.shots?.some(s=>k>=s.start&&k<s.start+3)??
        [12,17,22,27,32,47].some(n=>k>=n&&k<n+3);
      const giant=band(32,42,49,59);
      energyBow(u,v,rad,t,clamp((bowBack-6)/21),release);
      if(giant>.02) {
        at(u,v);
        const a=axis(0,0,cos(rad),sin(rad));
        const point=(l,r)=>[l*cos(rad)-r*sin(rad),l*sin(rad)+r*cos(rad)];
        for(const d of [-1,1]) {
          // Fold the lower wing just enough to clear the ground.
          const h=min(round(25+17*giant),d<0?42:floor((-v-3+19*sin(rad))/cos(rad)));
          a(ghost[2],8,0,16,d*14,-20,d*h,-9,d*19);
          a(ghost[3],11,d*5,13,d*15,-17,d*h,-4,d*22);
          path(ice,...point(7,0),...point(11,d*14),...point(-19,d*h));
          if(k<47)line(white,...point(-19,d*h),x-u,y-v);
          const ribs=d<0?1:min(1,(-v-4)/36);
          for(let j=0;j<3;j++)line(ghost[4],...point(8-j*6,d*(24+j*6)*ribs),...point(16-j*6,d*(15+j*6)*ribs));
        }
        if(k<=48) {
          const p=k>=47?5:-bowBack;
          a(ghost[3],p,-3,18,-3,12,-9,36,0,12,9,18,3,p,3);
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
    } else if(rift) {
      if(k<33||k>=59)saber(id,x,y,rad,flash,t);
      if(k>=8&&k<31)saber(id,u,v,PI+rad*.65,flash,t+1);
      if(k>=33&&k<59) {
        at(0,0);
        span(ghost[2],x,y,u,v,5,3);
        span(ink,x,y,u,v,3,1);line(ice,x-2,y,u-2,v);
        nova(x,y,ghost,.33,t);nova(u,v,ghost,.33,-t);
        if(k>=43) {
          saber(id,x,y,-.8,1,t);
          saber(id,u,v,.77,1,t);
        }
      }
    }
  }
  const strikes=['light','heavy','special'];
  const controls={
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
  }

  function yangArm(cx,cy,x,y,far) {
    at(0,0);
    const sx=cx+(far?7:-7),sy=cy+3,dx=x-sx,dy=y-sy;
    const d=hypot(dx,dy)||1, arc=Math.sqrt(max(0,14*14-d*d*.25));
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
  }

  // Both blades turn about one rivet. The handles are on the extensions
  // of the same axes, so the two hands can track them through every cut.
  function shearBlade(x,y,angle,side,flash) {
    at(x,y);
    const a=axis(0,0,cos(angle),sin(angle)),s=side,p=silk;
    const point=(l,r)=>[l*cos(angle)-r*sin(angle),l*sin(angle)+r*cos(angle)];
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
    ultimate:[
      [5,-6,-33,-4,9,-35,-87,1,-3],
      [9,-4,-28,0,10,-27,-46,38,-2],
      [12,9,-34,9,23,-43,4,0,10],
      [16,6,-28,8,22,-23,2,23,8],
      [19,7,-39,4,26,-42,-15,0,11],
      [22,0,-43,-4,16,-56,-73,26,5],
      [26,10,-27,11,27,-40,11,0,11],
      [30,5,-25,5,18,-24,3,21,9],
      [33,9,-37,7,30,-40,-14,0,13],
      [37,1,-45,-4,14,-60,-91,2,5],
      [43,-5,-32,-6,9,-35,-21,42,-3],
      [46,4,-30,8,19,-38,1,41,9],
      [48,13,-31,11,38,-39,0,0,17],
      [54,13,-31,11,38,-39,0,0,17],
      [61,5,-35,5,24,-34,15,4,8],
      [65,0,-38,1,13,-41,-25,10,2]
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
    if(pose==='ultimate')return shearPose(ready,shearMoves.ultimate,69*p,69);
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
  function dazedHead(id,x,y,t,wind,tilt) {
    pixels.set(base);
    base.fill(0);
    if(id==='yang')yangFace(0,0,t,wind,true);
    else {at(0,0);face(id,t,wind,true);}
    const a=cos(tilt), b=sin(tilt);
    for(let j=-34;j<=20;j++)for(let i=-34;i<=34;i++) {
      const c=base[(Y+round(a*j-b*i))*W+X+round(a*i+b*j)];
      if(c)pixels[(Y+y+j)*W+X+x+i]=c;
    }
    base.set(pixels);
  }

  function drawYang(pose,tick,p,f) {
    const t=tick*PI/38,bob=sin(t),walk=pose==='walk',fall=pose==='ko',hurt=pose==='hurt';
    const air=pose==='jump'||(strikes.includes(pose)&&(f.variant==='air'||f.route==='AJ'||f.route==='AK'));
    const gait=walk?tick*PI/11:0,step=sin(gait),lift=walk?cos(gait):0;
    const ready=[0,cos(t),-39+bob+abs(step)*2,1+step*3,14+step*3,-40+2*bob,-48+3*cos(t)+5*step,12+2*sin(t+.4),0];
    const daze=pose==='daze'&&dazeMotion(p);
    let frame=yangMove(pose,p,f,ready);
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
    const hands=[-1,1].map(s=>{
      const a=rad+s*gap*PI/180;
      return [round(px-14*cos(a)+s*5*sin(a)),round(py-14*sin(a)-s*5*cos(a))];
    });
    const rear=air?[-15,-14,4]:walk?[-16*step,-5-11*max(0,-lift),0]:[fall?-4:-9,-5,0];
    const front=air?[7,-18,15]:walk?[16*step,-5-11*max(0,lift),0]:[8+stride,-5,0];
    yangLeg(hx-3,hy,...rear,true);
    yangLeg(hx+3,hy,...front,false);
    yangArm(cx,cy,...hands[0],true);
    yangDress(hx,hy,cx,cy,t,wind,air?14:0);
    if(daze)dazedHead('yang',cx+2,cy-1+round(3*daze.drop),t,wind,daze.tilt);
    else yangFace(cx+2,cy-1,t,wind,hurt||fall);
    yangArm(cx,cy,...hands[1],false);
    const flash=(strikes.includes(pose)||pose==='ultimate')&&gap<=1;
    shearBlade(px,py,rad-gap*PI/180,-1,flash);
    shearBlade(px,py,rad+gap*PI/180,1,flash);
    at(px,py);
    tile(ink,0,0,3);tile(gold[3],0,0,2);tile(rose[2],0,0,1);dot(white,-1,-1);
    for(const [u,v] of hands) {
      at(u,v);tile(ink,0,0,3);tile(silk[3],0,0,2);
      rect(silk[5],-1,-2,3,3);line(silk[6],-1,-2,1,-2);
    }
  }

  function drawRig(id,pose,tick,p,f) {
    if(id==='yang')return drawYang(pose,tick,p,f);
    if(pose==='ultimate')return finale(id,p,f);
    if(pose==='guard'&&f.variant==='parry'&&(id==='pan'||id==='x'))
      return technique(id,9-(f.parry||5),'parry',rigs[id]);
    if(strikes.includes(pose)&&['M','Q','AJ','AK'].includes(f.route)) {
      const end=f.action?.def?.length??(f.route==='Q'?15:f.route==='AJ'?17:f.route==='AK'?22:launchers[id][0]+18);
      return technique(id,f.action?.time??round(p*(end-1)),f.route,rigs[id],f.action?.def);
    }
    const rig=rigs[id], {hips,width,lean,stride,breath,pace,ready,win,glow}=rig;
    const stage=strikes.indexOf(pose), active=stage>=0, light=stage===0, heavy=stage===1;
    const special=stage===2;
    const zoe=id==='zoe',scar=id==='scarlett7',lee=id==='lee',river=id==='river';
    const pan=id==='pan',x=id==='x',bow=id==='jessie',sample=id==='sample',medic=id==='nikolaos';
    const handgun=x&&f.gunMode&&!special;
    const gun=sample||medic||handgun;
    const walk=pose==='walk',jump=pose==='jump',hurt=pose==='hurt',down=pose==='ko';
    const daze=pose==='daze'&&dazeMotion(p);
    const switching=x&&!active&&!hurt&&!down&&!daze&&f.switchCD>10?ease((f.switchCD-10)/10):0;
    const guard=pose==='guard',fall=down?ease(p/.65):0, triumph=pose==='win'?ease(p/.5):0;
    const variant=f.variant||(special?controls[id]:light?'jab':heavy&&(bow||gun)?'shot':'');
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
    const reload=gun&&!active&&!guard&&!hurt&&!down&&!daze&&!triumph?f.reload||0:0;
    const tracking=f.aiming&&!reload&&!switching&&(pose==='idle'||walk||jump);
    const aim=(active||tracking)&&Number.isFinite(f.aim)?f.aim:0;
    const aimDegrees=aim*180/PI;
    const finisher=active&&f.route&&f.route.length>=3;
    const holding=bow&&heavy&&variant==='draw';
    const release=bow&&shot;
    const pull=holding?clamp(f.charge||0):0;
    let [prep,strike,follow]=timing(id,stage,p,variant,bow&&f.route==='K'?null:def);
    if(holding){prep=0;strike=1;follow=0;}
    if(release&&f.route==='K') {prep=0;strike=1-ease((p-.64)/.36);}
    const blade=pan||(x&&!handgun&&(active||guard||!hurt&&!down));
    const hookKick=river&&f.route==='JKL'&&p>.31;
    const kick=active&&(river&&(sweep||air||hookKick)||lee&&air);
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
    const wind=min(1,walk ? .63:jump ? .58:.05+strike*.9+fall*.9);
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
    const leanX=kick?-24:bow&&(shot||holding)?-6:shot?2:cast?2:light?5:drive?9:7;
    const sight=sin(aim)*(tracking?1:strike);
    const leanBody=daze?mix(lean,3+8*daze.sway,daze.weight):lean+sight*(sight<0?10:4);
    const cx=hx+round(leanBody+(walk?5:jump?3:guard?-4:0)-prep*7+strike*leanX-hit*11-fall*2-triumph*4+parry*8);
    const cy=hy-(lee||medic||pan?23:21)+round(bob+strike*(kick?10:air?6:light?1:2)+prep*3+hit*5+(daze?3*daze.drop:0));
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
        const arc=sweep?-13:air?-22:-42;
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
    equipment(id,cx,cy,hx,hy,t,wind,true);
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
      bowPull=f.route==='K'?strength:(.45+.55*strength)*clamp(1-(nextShot.start-elapsed)/8);
    } else if(release&&!def)bowPull=1-ease((p-.34)/.08);
    const bowOut=holding||release;
    const rapidFist=rapid&&(lee||river);
    const farJab=rapidFist?(beatIndex+(gap>.5?1:0))%2===0:jab&&!blade&&!scar&&!bow&&!gun&&!zoe;
    const aimX=30,aimY=-42;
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
        if(kick) {
          tx=cx+(far?23:-18);ty=cy+(far?7:25);
        } else if(gun&&shot) {
          if(sample||handgun) {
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
          tx=far?aimX:aimX-6-round(bowPull*21);
          ty=aimY;
        } else if(cast&&(!heavy||shots.length)) {
          if(gun||bow) {
            tx=far?34:cx-8;ty=far?-64:-31;
            endAngle=bow?28:37;
          } else {
            tx=far?cx+11:39;
            ty=far?cy+18:-42;
          }
        } else if(!swings) {
          tx=cx+(far?(cross?5:13):1);
          ty=cy+(far?11:9);
          if(gun||bow)endAngle=21;
        } else {
          const tip=blade?(pan?35:26):gun?(medic?21:15):bow?8:rig.arm;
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
      }
      u=round(u);v=round(v);
      if(bow&&far)v=min(-29,v);
      const dx=u-sx,dy=v-sy,len=hypot(dx,dy)||1;
      const radius=bow?13:sample?16:15;
      const arc=Math.sqrt(max(0,radius*radius-len*len*.25));
      const dir=triumph>.5&&!far&&win[0]<0?-1:1;
      const ex=round((sx+u)*.5-dir*dy*arc/len),ey=round((sy+v)*.5+dir*dx*arc/len);
      const showPower=active&&swings&&!kick&&!shot&&!holding&&!cast;
      const flash=showPower&&(river||lee)?strike:parry ? .6:0;
      const palm=(zoe||scar||x||cast)&&!hurt&&!down&&!daze;
      armSegment(id,rig,sx,sy,ex,ey,u,v,far,palm,flash);
      if(down)return;
      const rad=angle*PI/180;
      if(!far&&blade) saber(id,u,v,min(rad,Math.asin(clamp((-v-4)/38))),strike,t);
      if(!far&&switching) {
        at(u,v);
        for(let n=0;n<6;n++) {
          const phase=t*6+n*PI/3,r=round(switching*17);
          tile(ghost[n%2?4:2],cos(phase)*r,sin(phase)*r,1);
        }
      }
      if(!far&&handgun)sidearm(u,v,rad,t,fire,f.ammo,f.mag,reload,true,heavy);
      else if(!far&&gun) firearm(id,u,v,min(rad,Math.asin(clamp((-v-6)/31))),t,fire&&!cast,f.ammo,f.mag,reload);
      if(far&&bow) bowPose=[u,v,rad,t,loose?0:bowPull,loose];
      if(!hurt&&!daze&&scar&&!far) atom(u+5,v-10,t,strike);
      if(!hurt&&!daze&&zoe&&((!active&&!triumph&&far)||((active||triumph)&&!far))) pulse(u+5,v-9,t,strike);
      if(!hurt&&cast&&(gun||bow)&&far&&strike>.1) {
        at(u,v);
        tile(glow[2],4,-6,5);tile(glow[4],4,-6,4);tile(white,4,-6,2);
      }
    }
    arm(true);
    torso(id,rig,hx,hy,cx,cy);
    if(daze)dazedHead(id,headX,headY+round(3*daze.drop),t,wind,daze.tilt);
    else {at(headX,headY);face(id,t,wind,hurt||down);}
    arm(false);
    if(bowPose)energyBow(...bowPose);
  }
  // Dark one-pixel silhouette is applied after all layers have been composed.
  function expose(fall,id) {
    const rim=rigs[id].glow;
    const a=cos(fall*PI*.5), b=sin(fall*PI*.5);
    let floorY=-Infinity;
    pixels.fill(0);
    for(let i=W;i<pixels.length-W;i++) {
      const c=base[i];
      if(c) {
        const edge=!base[i-W]&&!base[i-W+1];
        if(edge&&base[i+W]&&base[i+W*2])pixels[i]=rim[4];
        else if(!base[i-1]&&base[i+1]&&base[i+2]&&base[i-W])pixels[i]=rim[2];
        else pixels[i]=c;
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
    const key=[frame,pose,progress,f.variant,f.route,f.gunMode,f.switchCD,f.parry,f.charge,f.ammo,f.mag,f.reload,f.action?.time,f.aim,f.aiming].join('/');
    if(cache.key!==key) {
      base.fill(0);
      drawRig(id,pose,frame,clamp(progress),f);
      expose(pose==='ko'?ease(progress/.68):0,id);
      cache.paint.putImageData(buffer,0,0);
      cache.key=key;
    }
    const smoothing=ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cache.layer,-X,-Y-1);
    ctx.imageSmoothingEnabled=smoothing;
  };
})();
