// Mugen · hand-drafted arcade panoramas at the native 640×360 resolution.
// Four independent depth planes. Only the current room stays in memory.
(() => {
'use strict';
const {PI,sin,cos,sqrt,abs,round,floor,ceil,min,max}=Math;
const tau=PI*2,mod=(a,n)=>(a%n+n)%n;
const accent=['59fff4','d78aff','ffc146','97ff9c','bcfaff','ffcc76','ff777c','90dcff'];
const rim=['2765af','8051b8','c85129','267666','4986bc','af6360','9a3548','536ee3'];
const dark=['1c2449','30234a','3a1c2a','0b3539','1c3457','37243b','37182d','1a254c'];
const ink='07091c';
function palette(i){
  return [ink,dark[i],rim[i],accent[i]];
}
function random(seed) {
  let n=(seed|0)^0x57a60;
  return (max,min=0)=>{
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    return min+floor((max-min)*n/4294967296);
  };
}
function tint(a,b,t){
  let value=0;
  for(let i=0;i<6;i+=2) value=256*value+round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t);
  return value.toString(16).padStart(6,'0');
}
// Scanline primitives. Keep every diagonal on the same pixel grid.
function pen(c){
  const r=(s,x,y,w=1,h=1)=>{
    c.fillStyle='#'+s;
    c.fillRect(round(x),round(y),round(w),round(h));
  };
  function line(s,x,y,a,b,k=1){
    const n=max(1,abs(a-x),abs(b-y));
    c.fillStyle='#'+s;
    for(let i=0;i<=n;i++)c.fillRect(round(x+(a-x)*i/n),round(y+(b-y)*i/n),k,k);
  }
  function poly(s,...points){
    const ys=points.filter((_,i)=>i%2);
    const hi=min(360,ceil(max(...ys)));
    c.fillStyle='#'+s;
    for(let y=max(0,ceil(min(...ys)));y<hi;y++){
      const edges=[];
      for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
        const a=points[i+1],b=points[j+1];
        if((a<=y)!==(b<=y))edges.push(round(points[i]+(points[j]-points[i])*(y-a)/(b-a)));
      }
      edges.sort((a,b)=>a-b);
      for(let i=0;i<edges.length;i+=2)c.fillRect(edges[i],y,edges[i+1]-edges[i],1);
    }
  }
  function oval(s,x,y,w,h=w,hole=0){
    c.fillStyle='#'+s;
    for(let i=-floor(h);i<=h;i++){
      const v=round(w*sqrt(1-i*i/(h*h)));
      if(hole&&abs(i)<h-hole){
        const a=round((w-hole)*sqrt(1-i*i/((h-hole)*(h-hole))));
        c.fillRect(round(x)-v,round(y)+i,v-a,1);
        c.fillRect(round(x)+a,round(y)+i,v-a+1,1);
      } else c.fillRect(round(x)-v,round(y)+i,v*2+1,1);
    }
  }
  function halo(s,x,y,k){
    const g=c.createRadialGradient(x,y,0,x,y,k);
    g.addColorStop(0,'#'+s);g.addColorStop(1,'#'+s.slice(0,6)+'00');
    c.fillStyle=g;c.fillRect(x-k,y-k,k*2,k*2);
  }
  function cable(s,x,y,X,Y,sag,k=1){
    c.fillStyle='#'+s;
    for(let i=x;i<=X;i++){
      const n=(i-x)/(X-x);
      c.fillRect(round(i),round(y+n*(Y-y)+4*sag*n*(1-n)),1,k);
    }
  }
  function fade(y,Y,...colors){
    for(let k=0;k<colors.length-1;k++){
      const n=(Y-y)/(colors.length-1);
      for(let j=0;j<n;j+=3)
        r(tint(colors[k],colors[k+1],j/n),0,y+k*n+j,c.canvas.width,3);
    }
  }
  return {r,line,poly,oval,halo,cable,fade};
}
function paint(c,room,layer,seed,lights){
  const {r,line,poly,oval,halo,cable,fade}=pen(c);
  const R=random(seed+layer*1397),W=c.canvas.width,i=room.theme;
  const [k,d,u,l]=palette(i),variant=mod(seed,3);
  const moonX= [360,185,436][variant]+40;
  const choose=a=>a[R(a.length)];
  function light(s,x,y,radius){
    halo(s+'77',x,y,radius);r(s,x-1,y,3);r('fffce2',x,y);
  }
  function stars(count,height){
    for(let j=0;j<count;j++){
      const x=R(W),y=R(height);
      if(j%19===0){
        r('89baff85',x-2,y,5);r('89baff85',x,y-2,1,5);r('fffaff',x,y);halo('4d86f873',x,y,9);
      }else r(choose(['c9ecffcc','7793ebb3','715f99']),x,y);
    }
  }
  function cloud(x,y,w,a,b){
    for(let m=0;m<8;m++){
      const px=x+R(w),py=y-R(6),h=R(12,2);
      oval(a,px,py,R(40,10),h);
      r(a,px-36,py,74,y-py+2);
    }
    for(let j=0;j<9;j++)r(j%4?a:b,x+R(w+5,-22),y+R(7),R(62,10),R(3,1));
  }
  function antenna(s,x,y,h){
    r(s,x,y-h,1,h);r(s,x-1,y-h*.45,3,h*.45);r(s,x-3,y-h*.75,7);
    light('ff5976',x,y-h,5);
    lights.push([x,y-h]);
  }
  function city(base,dist,sun=false){
    const h=dist?68:123;
    let x=-10;
    const pal=sun?(dist?['bb555f','dc6762','ee9c68']:['593151','8b3849','ef6c55']):
      (dist?['423376','65488c','e882b0']:['141639','2e336a','7356b4']);
    while(x<W){
      const w=R(dist?25:55,14);
      const low=abs(x-moonX)<103;
      const y=base-R(low?h*.6:h,16)-(!low&&R(8)===1?38:0);
      const [a,b,z]=pal,q=R(12,3);
      r(a,x,y,w,base-y);
      r(b,x,y,q,base-y);
      r(z,x,y,w);
      if(R(3))r(a,x+4,y-6,w-9,6);
      if(!R(2))antenna(a,x+6,y-4,R(30,13));
      for(let py=y+6;py<base-1;py+=dist?5:7){
        if(R(9)===1){r(b,x,py,w,2);continue}
        for(let px=x+q+1;px<x+w-3;px+=4)
          if(!R(3))r(!R(4)?z:b,px,py,2,R(4,1));
      }
      if(!dist){
        if(!R(2)){
          const s=sun?'ff9c66':choose(['ff499e','65ccfb','d4a2ff']);
          r(s,x+q,y,2,R(60,12));r(s,x+q+4,y,1,8);
          light(s,x+q,y,10);
        }
        for(let py=y+4;py<base-5;py+=13)r(a,x,py,q,2);
      }
      x+=w+R(6,-4);
    }
  }
  function gantry(x,y,w,s){
    r(s,x,y,w,3);r(s,x,y+15,w,2);
    for(let j=x+4;j<x+w-12;j+=24){line(s,j,y+15,j+12,y);line(s,j+12,y,j+24,y+15)}
  }
  function pillar(x,y,w,h,side,bright){
    r(k,x,y,w,h);r(side,x+1,y,w*.27,h);r(bright,x+w-2,y,2,h);
    for(let j=y+12;j<y+h;j+=53){
      r(k,x-3,j,w+6,9);r(side,x-1,j+1,w+3,2);
      r(bright,x+w-5,j+4,4,2);r(side,x+3,j+4,2,2);
    }
  }
  function crystal(x,y,w,h,lean,green=false){
    const X=x+lean,Y=y-h;
    const [a,b,e,f,g]=green?['0e3b4e','106375','27b9ca','7bf8e6','d2fffc']:
      ['28194e','553188','9b56cb','ec96ff','ffe1ff'];
    if(w>8)lights.push([X,Y]);
    halo(e+'38',X,Y+15,47);
    poly(a,x-w,y,X-w,Y+h*.29,X,Y,X+w,Y+h*.25,x+w,y);
    poly(b,x-w,y,X-w,Y+h*.29,X+2,Y+h*.38,x+3,y);
    poly(e,X-w,Y+h*.29,X,Y,X+2,Y+h*.38);
    poly(f,X-w,Y+h*.29,X,Y,X-4,Y+h*.23);
    poly(e+'a8',X+2,Y+h*.38,X+w,Y+h*.25,X,Y);
    line(e,X+w,Y+h*.25,x+w,y);
    line(g,X,Y,X-3,Y+h*.1);
    line(f,X+2,Y+h*.38,x+2,y);
    line(e+'a6',X-w+1,Y+h*.29,x-w+1,y);
    for(let j=0;j<4;j++)r(f,x+R(w,-w),Y+R(h*.7,h*.32),R(3,1));
  }
  function shards(x,y,w){
    for(let j=0;j<4;j++)crystal(x+R(30,-30),y,w,R(w*5,w*3),R(48,-25),!!R(3));
    for(let j=0;j<4;j++)crystal(x+R(35,-35),y,w*.6,R(w*3,w),R(25,-15),!R(3));
  }
  function port(){
    if(!layer){
      fade(0,308,'090e37','1d2760','713990','ff7194','49366c');
      stars(78,138);
      const x=moonX,y=115;
      halo('6586ffb8',x,y,150);halo('5de8ff7c',x,y,99);
      oval('73beeb',x,y,64);oval('addefa',x-1,y-1,63);
      oval('d8f8ff',x-4,y-3,59);
      for(let j=0;j<102;j++){
        const a=R(63)/10,D=R(54,16),w=R(9,2);
        oval('71a4da3b',x+D*cos(a),y+D*sin(a),w,R(7,1));
      }
      oval('f2ffff',x,y,64,64,1);
      for(const [dx,dy] of [[-78,28],[4,-24],[-118,-8]]){
        for(let j=0;j<8;j++)r('a49cd778',x+dx+R(22,-18),y+dy+R(6),R(102,29),R(3,1));
      }
      for(let j=0;j<8;j++)cloud(R(W)-70,R(190,103),R(126,48),'533482','d35ca5');
      city(211,true);
      fade(207,310,'653275','2a2868','101c39');
      for(let j=0;j<360;j++){
        const z=R(W);
        r(abs(z-x)<52?'93cffa95':'9775cd75',z,R(257,207),R(26,3));
      }
    } else if(layer===1){
      city(217,false);
      // Beacons on the radar crowns of two landmark arcologies.
      for(let x=R(85,36);x<W+129;x+=477) {
        const y=R(107,65);
        const s=x<238?'ff60ab':'68deff';
        poly('16183d',x-26,215,x-18,y+5,x-10,y,x+16,y-6,x+19,y+5,x+24,215);
        r('312a63',x-19,y+18,5,119);
        r('454080',x+19,y+25,2,95);
        r('5d58a0',x-21,y+28,6,1);r('291e4f',x-8,y-6,24,10);
        r('392c64',x-4,y-13,8,9);
        antenna('1c153c',x,y-9,26);
        for(let j=0;j<3;j++){
          const py=y+9*j;
          r('161432',x-21,py,43,6);
          r('443974',x-22,py,44);
          r(s,x-19,py+1,39);
          r('cde2fc',x+8,py+1,4);
        }
        for(let n=0;n<25;n++)for(let j=0;j<5;j++){
          const v=x-9+j*5,b=y+29+n*4;
          if(R(7))r(R(5)?'373c7e':'928bdc',v,b,3,2);
        }
        r(s,x-16,y+21,2,60);r(s,x-21,y+39,1,46);
        halo(s+'66',x+4,y,53);
        for(let j=0;j<5;j++)r('e663b5',x-23,y+93+4*j,6);
      }
      // The towers and suspended decks of the tidal barrage.
      for(let n=0;n<=W+280;n+=300){
        const x=n+52,y=126;
        r('232054',x,y,10,66);
        r('474892',x+1,y,2,66);r('7895e0',x+9,y,1,66);
        r('191837',x-4,y+5,19,4);r('f260a3',x-3,y+5,17);
        antenna('151547',x+4,y,R(33,15));
        cable('352251',x-295,y+6,x+5,y+6,52,2);
        for(let j=0;j<300;j+=15){
          const a=j/300;
          const yy=y+8+52*4*a*(1-a);
          r('2b295c',x-j+5,yy,1,max(1,189-yy));
          r('e088cc',x-j+5,yy);
        }
      }
      gantry(0,188,W,'161638');
      r('be4489',0,189,W);r('3d5689',0,193,W);
      // Coloured light broken into short horizontal wavelets in the harbour.
      r('251946',0,217,W,3);
      for(let x=0;x<W;x+=31){
        const z=choose(['e85697','9486fa','81cafa']);
        r(z,x,214,16);
        for(let j=0;j<16;j++)r(z+'88',x+R(10,-8),R(270,221),R(20,2));
      }
    } else {
      for(let j=-180;j<W+200;j+=465){
        const x=j+R(114),y=R(100,74);
        cable('15112e',x-433,y,x+20,y,R(28,16),2);
        cable('15112e',x-433,y,x+20,y+2,39);
        r('12122b',x-33,y+22,104,213);
        for(let m=0;m<6;m++){
          const a=x+R(96,-50),b=y+R(78,39);
          r('131332',a,b,42,302-b);
          r('344474',a,b,42,3);
          for(let u=0;u<24;u+=5)r('2d3469',a+u+3,b+7,2,45);
        }
        pillar(x+16,y-48,14,220,'26345d','694077');
        antenna('120c29',x+22,y-48,21);
        for(let m=0;m<7;m++) {
          const px=x-21+m*14;
          r('343259',px,y+79,12,31);
          r('161433',px+1,y+81,9,27);
          for(let q=0;q<6;q++)r(q%3?'283666':'773f79',px+3,y+82+4*q,6,2);
        }
        r('090d26',x-26,y-8,98,57);
        r('1b2a52',x-23,y-6,91,52);
        r('fe4c98',x-21,y-4,87);r('fe4c98',x-21,y-4,1,46);r('fe4c98',x-21,y+42,87);
        r('fe4c98',x+65,y-4,1,46);
        for(let m=0;m<10;m++)r('161236',x-19,y+m*4+1,83);
        // Neon whale, bubble strip and bow wave.
        halo('256ffb77',x+21,y+22,52);
        const a='58daf7',b='98f8ff';
        poly(a,x-8,y+19,x+3,y+11,x+17,y+9,x+40,y+19,x+47,y+17,x+46,y+8,x+57,y+6,x+55,y+18,x+44,y+25,x+20,y+31,x+6,y+30,x-9,y+24);
        poly(b,x-8,y+23,x+9,y+27,x+25,y+24,x+43,y+24,x+19,y+31,x+2,y+29);
        poly('4077bf',x+15,y+23,x+30,y+20,x+32,y+31);
        r('122650',x+1,y+18,3,3);
        for(let m=0;m<4;m++)oval('ffb0d6',x+R(23,0),y+R(10,1),R(3,1));
        for(let m=0;m<62;m+=3)r(a,x-6+m,y+35+sin(m*.31),3);
        for(let m=0;m<3;m++)light('ff5499',x+1+m*17,y+47,8);
        halo('4ec8fd5c',x+36,y+18,60);
        halo('ff2b8451',x-18,y+28,28);
      }
      for(let x=8;x<W;x+=191) {
        const y=268;
        r('0b1130',x,y,68,38);r('222755',x,y+2,68);
        for(let j=0;j<12;j++) r('1b2244',x+j*5+5,y+6,1,32);
        r('543469',x+6,y+9,14,7);
        for(let j=0;j<5;j++)r('c0587d',x+6+3*j,y+11,2);
        r('0b1031',x-9,y-23,2,47);r('172655',x-9,y-21,31,2);
        r('81e1f8',x+15,y-19,6,2);halo('3db7c478',x+18,y-14,14);
      }
      for(let x=-4;x<W;x+=108){
        r('0c1030',x,258,8,58);r('31447d',x+1,258,6,2);
        cable('11102c',x+3,265,x+111,265,13,3);
        light('40beea',x+3,258,12);
      }
    }
  }

  function rockRoof(depth,pigment,edge){
    let last=depth;
    for(let x=-16;x<W;){
      const step=R(58,12),v=depth+R(47,-18);
      poly(pigment,x,-1,x+step,-1,x+step,v,x,last);
      const w=R(18,4),a=x+step;
      poly(pigment,a-w,v-14,a,v-10,a-4,v+R(38));
      poly(edge,x,last,a-4,v-12,a,v);
      for(let j=0;j<6;j++)r(pigment,a+R(14,-14),v+R(8),R(8,1),R(10,2));
      x+=step;last=v;
    }
  }
  function mine(){
    if(!layer){
      fade(0,308,'0d0729','2f1c5d','5544a4','c061b8','433977');
      for(let j=0;j<11;j++){
        const x=R(W),y=R(198,70);
        poly('3b277174',x,y,x+R(72,35),y+45,x+74,308,x-22,308);
        poly('d4acff16',x,y,x+18,y+29,x+31,298,x,298);
      }
      for(let x=0;x<W;x+=174){
        pillar(x,0,16,180,'352259','513785');
        gantry(x-2,133,176,'311952');
        r('9f81db',x,134,105);
        for(let m=0;m<6;m++)light('ffb959',x+30*m,150,8);
      }
      rockRoof(30,'1b103b','392265');
      for(let n=0;n<W;n+=249){
        for(let j=0;j<8;j++){
          const x=n+R(55),y=R(70,18);
          poly('74aaf529',x,y,x+21,y,x+39,205,x-43,234);
        }
      }
    } else if(layer===1) {
      for(let x=0;x<W;x+=151){
        const y=R(106,32);
        r('24183e',x-38,y,61,261);
        poly('42326f',x-14,y,x+45,y+27,x+23,y+197,x-13,y+188);
        for(let j=0;j<7;j++)r('392461',x+R(22,-15),y+R(153),R(8,2),R(52));
        const h=R(301,245);
        poly('171336',x-71,304,x-59,h-12,x+14,h-22,x+66,h-12,x+88,304);
        shards(x+14,h,R(21,14));
        for(let j=-48;j<58;j+=16){
          const z=h+R(3,-7);
          poly('191338',x+j,h,x+j+16,z,x+j+26,z+21,x+j,h+19);
          line('553980',x+j,h,x+j+14,z);
        }
      }
      rockRoof(4,'151136','251e4b');
      for(let x=0;x<W+120;x+=300){
        const a=x+R(110);
        r('201335',a,0,2,171);r('201335',a+14,0,2,171);
        r('100f28',a-13,131,43,6);r('100f28',a-14,169,45,7);
        r('332754',a-13,137,43,32);
        for(let j=0;j<7;j++)r('161029',a-10+j*6,137,3,32);
        line('201831',a-13,131,a+3,111,3);
        line('201831',a+27,131,a+13,111,3);
        light('ff9638',a+8,137,16);
      }
    } else {
      for(let x=-28;x<W+160;x+=250){
        const y=R(80,36);
        pillar(x,-12,23,328,'201534','49306a');
        gantry(x-12,y,260,'100e28');
        line('0a0922',x+5,135,x+57,y+15,7);
        cable('090822',x+10,y,x+260,y,57,2);
        for(let j=0;j<4;j++){
          const px=x+48+j*48;
          const a=(px-x-10)/250,py=y+4*a*(1-a)*57;
          r('100d2c',px-4,py-4,9,8);
          r('e79065',px-1,py+3,4,7);light('ffe7ab',px+1,py+6,16);
        }
        r(k,x-70,285,160,28);
        shards(x+R(66,-20),304,R(10,7));
      }
    }
  }
  function chain(x,y,Y,s,w=6){
    for(let j=y;j<Y;j+=15){
      r(s,x,j,w,2);r(s,x,j,2,10);r(s,x+w-2,j,2,10);r(s,x,j+9,w,2);
      r(s,x+w/2-1,j+7,2,10);
    }
  }
  function furnace(){
    if(!layer){
      fade(0,308,'180d24','482737','ae3846','ff6227','ffd685');
      for(let x=0;x<W;x+=88){
        const y=R(150,23);
        r('502336',x,y,43,274-y);
        for(let j=0;j<7;j++){
          r('652937',x+1,y+7+17*j,42,8);
          r('9c3841',x+17,y+11+17*j,17);
        }
        gantry(x,y+44,96,'652537');
        r('ffc171',x+2,y,34,3);
        halo('ff704998',x+23,y,49);
        line('6c2933',x+7,y+55,x+17,207,9);
      }
      for(let x=-132;x<W+125;x+=264){
        halo('ff8a4957',x,226,108);
        r('d14a37',x,0,87,230);
        r('4d2033',x+5,0,79,234);
        r('702438',x+19,0,66,230);
        for(let j=0;j<4;j++)r('421529',x+20,0+j*65,67,44);
        r('eca151',x+85,0,5,237);
        for(let j=0;j<21;j++)r('ffd86e',x+24+(j%7)*8,49+floor(j/7)*65,3,9);
        gantry(x,160,266,'61213a');
        for(let j=0;j<4;j++)light('ff8347',x+j*66,160,13);
      }
      for(let j=0;j<180;j++)r('ffc58584',R(W),R(300,241),R(33));
    } else if(layer===1) {
      for(let x=36;x<W+180;x+=281){
        const a=x+R(80,-23),y=R(124,64);
        for(let j=0;j<3;j++)r('20122b',a-56+j*25,0,2,y+1);
        poly('270f22',a-71,y+15,a-11,y-15,a+25,y+11,a-20,y+55,a-39,y+55);
        poly('521631',a-66,y+19,a-19,y-4,a-6,y+24,a-27,y+47,a-38,y+47);
        line('903542',a-70,y+18,a-25,y+4,5);
        line('2c1027',a-67,y+28,a-14,y+9,6);
        oval('171227',a-42,y+13,11);oval('af4551',a-42,y+13,5);
        r('311223',a-44,y-2,5,15);
        // Ladle lip and incandescent bands.
        line('ff6f36',a+9,y+4,a+29,y+21,7);
        poly('fd5727',a+18,y+13,a+29,y+15,a+41,259,a+23,259);
        line('ffc047',a+20,y+13,a+25,259,5);
        line('fff0ac',a+21,y+14,a+26,259,2);
        line('ff9d32',a+26,y+15,a+40,y+101,3);
        halo('ff8d3c80',a+28,y+21,61);
        halo('ff6500bc',a+35,232,58);
        lights.push([a+26,y+28]);
        r('421d2c',a-65,228,185,76);
        r('ff9542',a-68,228,190,3);
        gantry(a-67,239,280,'1c101f');
      }
    } else {
      for(let x=-20;x<W;x+=296){
        pillar(x,-16,32,335,'331728','8c3332');
        chain(x+56,-4,214,k);chain(x+76,-8,134,'150f24');
        r('100c1b',x+43,193,33,22);
        oval('231126',x+60,217,14);oval('84363b',x+60,217,5);
        line(k,x+29,110,x+119,3,12);
        line('863731',x+38,111,x+126,5,2);
        r('181220',x-32,272,303,48);
        for(let j=0;j<7;j++){
          r('b64223',x+j*43-29,278,34,4);
          r('ff8b34',x+j*43-28,278,26);
        }
      }
    }
  }
  function vines(x,y,length){
    for(let j=1;j<length;j++){
      const x1=x+sin(j*.06)*4;
      r('0b1e31',x1,y+j,2);
      if(j%7===0){
        const s=R(2)?1:-1;
        line('14504c',x1,y+j,x1+s*4,y+j-4,3);
        if(!R(5))light('6be7a0',x1+2,y+j,8);
      }
    }
  }
  function leaves(x,y,w,shade,tip){
    for(let n=0;n<35;n++){
      const px=x+R(w,-w),py=y+R(11,-10)-9*(1-abs(x-px)/w);
      oval(shade,px,py,R(16,6),R(8,3));
      for(let j=0;j<5;j++)r(tip,px+R(10,-7),py+R(5,-9),R(5,1),R(3,1));
    }
  }
  function grove(){
    if(!layer){
      fade(0,308,'101839','256266','5cb68e','b1c892','275975');
      for(let x=0;x<W;x+=52){
        const v=R(34,5),w=R(30,9),q='15355960';
        poly(q,x+v,0,x+w+v,0,x+w,250,x,250);
        poly(q,x+9,118,x+4,101,x-33,69,x-62,65,x-19,80);
      }
      for(let x=0;x<W;x+=80)leaves(x,55,41,'1b3e52','336459');
      for(let j=0;j<17;j++){
        const x=R(W);
        poly('e1ff861d',x,0,x+R(43,11),0,x-70,221,x-145,244);
      }
      for(let x=0;x<W;x+=135)leaves(x,235,76,'185154','278a6c');
    } else if(layer===1) {
      // Broken floodgates reclaimed by the wetland.
      for(let x=80;x<W+100;x+=358){
        const y=R(173,139);
        oval('123245',x,y,79,79,13);
        oval('396464',x,y,78,78,4);
        oval('123245',x,y,55,55,5);
        for(let j=0;j<18;j++){
          const a=j*tau/18;
          line('153a4c',x+51*cos(a),y+51*sin(a),x+82*cos(a),y+82*sin(a),3);
          if(j%3)light('89e6ae',x+71*cos(a),y+71*sin(a),6);
        }
        const z=x+118;
        r('112b3f',z-42,92,83,184);
        for(let j=0;j<14;j++){
          const m=j%2?8:0;
          for(let v=0;v<4;v++){
            const px=z-44+20*v+m,py=102+j*12;
            if(R(6))r(R(3)?'1d4952':'21595a',px,py,18,11);
          }
        }
        leaves(z,90,55,'103742','458b62');vines(z+39,80,158);
        for(let j=0;j<24;j++)r('84fff8c2',x+R(34,-38),y+R(28,-35),R(3,1));
        halo('75f2966c',x,y,50);
        lights.push([x,y]);
      }
      fade(242,308,'23727f','0b1936');
      for(let j=0;j<290;j++)r('85efcb57',R(W),R(296,242),R(26,3));
    } else {
      for(let x=44;x<W+164;x+=302){
        const v=x+R(102);
        poly('09192e',v-7,0,v+47,0,v+36,119,v+53,245,v+100,300,v-73,300,v+1,210,v+13,121);
        poly('143949',v+45,15,v+36,126,v+61,251,v+48,262,v+29,126);
        poly('0a1a32',v+27,166,v-59,91,v-132,81,v-56,104,v+6,195);
        for(let j=0;j<5;j++)vines(v+R(204,-81),11,R(185,58));
        leaves(v-70,81,45,'102338','1c594e');
        leaves(v-38,28,143,'0b1732','204745');
        leaves(v,302,164,'081829','13464c');
        for(let j=0;j<12;j++){
          const px=v+R(54,-72),py=R(301,246),w=R(10,3),s=j%4?'52ebdb':'be77fa';
          r('317580',px,py,2,305-py);
          oval('1b4650',px,py,w,w/2);r(s,px-w+1,py,w*2);
          halo(s+'5c',px,py,17);r(s,px-2,py-1,5);
        }
      }
    }
  }

  function mountains(y,depth,scale){
    const [a,b,f]=depth===0?['48669c','649ccc','b3fcf5']:['1b335c','325588','76bbdf'];

    for(let x=-58;x<W;){
      const w=R(143,53),z=y-R(scale,34),m=x+w*R(7,3)/10;
      poly(a,x-14,y,m,z,x+w,y-11,x+w+8,300,x-7,300);
      poly(b,m,z,m+w*.13,y-23,x+w*.34,y-34,x+w,y+10,x+w,y-11);
      poly(f,m,z,m+w*.03,z+15,m-w*.05,z+11,m-w*.09,z+24,m-w*.06,z+37,m-w*.15,z+26,m-w*.23,z+41,x-14,y);
      poly(f,m,z,m+w*.1,z+21,m+w*.04,z+12,m+w*.14,z+38,m,z+12);
      for(let j=0;j<4;j++) {
        const v=R(40),p=m+w*v/173;
        line(f+'85',p,z+v,p+8,z+v+16);
      }
      x+=w-4;
    }
  }
  function polar(){
    if(!layer){
      fade(0,308,'050f32','1b3966','4d94bf','aacfe7','3a66a8');
      stars(119,140);
      for(let n=0;n<2;n++)for(let x=0;x<W;x++) {
        const m=(n+1)*17+x*.034;
        const y=48+n*17+24*sin(x*.014)+12*sin(m*.7)+sin(m+3)*12;
        const h=26+R(10)+13*sin(m*1.47);
        for(let j=0;j<9;j++)r(n?'3efec51b':'a37aec16',x,y-h*j/9,1,h*j/9+1);
        r(n?'97fdcd4c':'d3afff33',x,y-4,1,4-R(3));
      }
      mountains(194,0,103);
    } else if(layer===1){
      mountains(257,1,117);
      for(let x=0;x<W+138;x+=275){
        const a=x+R(89,32),y=R(159,103);
        // Concave phased-array dish pointed at the aurora.
        line('222f50',a-9,223,a+6,y+18,12);
        line('1b2d4e',a+45,245,a+13,y+15,8);
        line('213051',a+20,214,a+4,y+15,11);
        r('263151',a-32,205,77,21);r('598bc8',a-32,204,78,4);
        r('a2e5f4',a-37,202,81,3);
        r('173252',a-27,213,34,7);r('e9aa48',a-21,215,18,3);
        for(let j=-48;j<48;j++) {
          const b=y+.5*j-((j/48)**2)*25;
          r('182c51',a+j,b,2,4);
          r(j%9<1&&j>0?'5480b0':'284575',a+j,b-5,2,6);
          r('81cce9',a+j,b-6,2,2);
        }
        line('1b2844',a-48,y-54,a+29,y-45,2);
        line('20355b',a+47,y-6,a+29,y-45,2);
        line('284775',a+4,y-8,a+29,y-45,4);
        r('24355d',a+25,y-51,12,8);light('ff755a',a+33,y-51,9);
        oval('253159',a+7,y+8,12);oval('496fa2',a+7,y+8,7);oval('16274c',a+7,y+8,5);
        antenna('20335a',a-76,y+100,78);
      }
      fade(224,308,'7197cb','2b618a','26426b');
      for(let j=0;j<203;j++)r('cffaf865',R(W),R(270,224),R(31));
    } else {
      for(let x=-24;x<W+238;x+=243){
        const a=x+R(50),y=R(233,146);
        r('101a37',a,y,10,175);r('23365e',a-10,y,32,4);r('77c3ce',a-11,y,32);
        r('101a37',a,y-7,5,7);
        cable('101a37',a+7,y+2,a+252,y,65,2);
        light('ffe2ad',a+3,y-7,13);lights.push([a+3,y-7]);
        for(let j=0;j<13;j++){
          const px=x+j*20,py=R(299,255);
          poly('101a3d',px-20,306,px,py,px+23,py-4,px+37,300,px+45,320,px-18,320);
          poly('326198',px,py,px+23,py-4,px+18,py+21);
          line('5c9ec9',px-3,py+1,px+22,py-5,2);
        }
      }
    }
  }
  function viaduct(){
    if(!layer){
      fade(0,308,'282157','9a3870','fd7054','ffb968','fac95b','671c49');
      const x=moonX,y=133;
      halo('ffb35593',x,y,127);
      oval('ffea84',x,y,66);
      oval('fffdbc',x,y-8,59);
      for(let j=0;j<8;j++)r('fe994f',x-79,y+j*8-3,149,round(1+j/2));
      for(let n=0;n<19;n++){
        const a=R(W)-86,b=R(126,13);
        cloud(a,b,R(147,43),'853866','ef6563');
        r('ff9d66',a+2,b+6,R(130,62));
      }
      city(207,true,true);
    } else if(layer===1){
      city(246,false,true);
      for(let x=-20;x<W+32;x+=223){
        const a=x+R(76);
        // Needle masts, water tower and solar blade arrays.
        r('512144',a,92,6,153);
        line('512144',a-22,224,a+3,84,4);
        line('512144',a+26,224,a+3,84,4);
        for(let j=0;j<6;j++)r('512144',a-7-j*2,116+19*j,19+j*4,3);
        r('512144',a-5,107,16,3);
        r('843454',a+1,62,3,36);light('ffeb6b',a+2,61,6);
        poly('442041',a+65,168,a+92,154,a+119,168,a+117,201,a+67,201);
        r('c95551',a+113,168,3,31);
        r('36183b',a+68,170,50,2);
        r('36183b',a+65,199,56,7);
        r('36183b',a+68,205,5,31);r('36183b',a+112,205,5,31);
      }
      gantry(0,248,W,'231632');r('ffa256',0,248,W);
      r('200f2c',0,265,W,44);
    } else {
      for(let x=-36;x<W+190;x+=276){
        pillar(x,21,17,288,'281931','7d3440');
        line('1c132d',x+4,108,x+80,45,7);
        r('1e0f23',x-25,43,111,6);
        for(let j=0;j<4;j++)r('371632',x+12+14*j,38,6,7);
        cable('130b23',x+3,77,x+279,47,30,2);
        cable('190d2b',x+3,52,x+279,47,39);
        line('251127',x+8,96,x+6,260,3);
        for(let j=0;j<7;j++){
          const v=x+22+j*16;
          line('301c34',v,273,v-29,302,4);
        }
        r('1f0f27',x-4,271,279,6);
        r('a83844',x,271,276);
      }
    }
  }
  function rose(x,y,R){
    const a='230923',b='752342',e='eb5960';
    halo('ed426692',x,y,R*1.65);
    oval(a,x,y,R);
    oval(b,x,y,R-3);oval(a,x,y,R-7);oval('932445',x,y,R-10);
    for(let j=0;j<16;j++){
      const t=j*tau/16;
      const pt=(f,delta=0)=>[x+R*f*cos(t+delta),y+R*f*sin(t+delta)];
      poly(j%2?'ff8059':'c83a59',...pt(.23),...pt(.56,-.17),...pt(.82),...pt(.54,.17));
      poly(j%2?'ffbb6c':'ec5d55',...pt(.39),...pt(.57,-.07),...pt(.73),...pt(.56,.08));
      line(a,...pt(.02,.2),...pt(.99,.2),2);
      oval(b,...pt(.85),6);
      oval(e,...pt(.85),4);
    }
    oval(a,x,y,R*.75,R*.75,2);oval(e,x,y,R*.7,R*.7,1);
    oval(a,x,y,R*.43,R*.43,3);
    oval(a,x,y,R*.28);oval('fa785c',x,y,R*.24);oval('f8c575',x,y,R*.16);
    r(a,x-2,y-R*.26,5,R*.52);
    r(a,x-R*.23,y-5,R*.46,4);
  }
  function abbey(){
    if(!layer){
      fade(0,308,'0c0a25','4a1538','7c1c41','31132c');
      for(let x=-154+R(139);x<W+140;x+=343){
        rose(x,130,81);
        for(const p of [x-129,x+126]){
          poly('300925',p-25,243,p-25,110,p,55,p+25,110,p+25,243);
          poly('b3344d',p-21,243,p-21,110,p,65,p+21,110,p+21,243);
          poly('ff9767',p-14,232,p-14,127,p,87,p+14,127,p+14,232);
          for(let j=0;j<7;j++){
            r('550d2b',p-20,119+18*j,40,3);
            line('9a2540',p-13,117+18*j,p+11,140+18*j,2);
            line('9a2540',p+14,117+18*j,p-11,140+18*j,2);
          }
          r('400924',p-2,84,5,164);
        }
      }
      for(let x=0;x<W;x+=89)poly('e9755f22',x,119,x+37,97,x+111,318,x+35,318);
      fade(236,309,'6c1e33','280e26');
    } else if(layer===1){
      for(let x=-58;x<W+210;x+=307){
        for(let j=0;j<155;j++){
          const y=round(175-146*sqrt(j/154));
          for(const s of [-1,1]){
            r('160f2a',x+s*j,0,1,y);
            r('57213c',x+s*j,y-10,1,3);
            r('91304d',x+s*j,y,1,2);
          }
        }
        pillar(x-14,119,31,187,'3a1431','761e3b');
        r('170e22',x-22,151,46,16);r('783344',x-21,156,44,3);
        for(const p of [x-41,x+41]){
          poly('5e1127',p-14,50,p+14,50,p+14,178,p,194,p-14,178);
          r('c3503b',p-12,85,1,91);r('c3503b',p+11,85,1,91);
          r('c85745',p-1,101,3,46);
          r('e3764e',p-7,116,15,3);
          oval('db6a43',p,120,9,12,1);
        }
      }
    } else {
      r('120c22',0,282,W,28);r('50142b',0,281,W);
      for(let x=0;x<W+50;x+=65){
        r('1b112b',x,245,19,41);r('69243c',x+2,245,16);r('280d26',x-3,251,26,6);
        r('430f26',x-2,254,23);
        for(let j=0;j<3;j++){
          const px=x+3+j*6,y=R(239,221);
          r('bd6b53',px,y,3,245-y);
          r('ff7841',px+1,y-6,2,6);
          light('ffbb62',px+1,y-3,10);lights.push([px+1,y-3]);
        }
      }
      for(let x=0;x<W+300;x+=301){
        const y=R(89,51);
        cable('0c0818',x,y,x+301,y,32,3);
        chain(x+11,0,276,k);chain(x+21,0,206,'2b0f29',4);
      }
    }
  }
  function ark(){
    if(!layer){
      fade(0,308,'040828','141042','382275','162354');
      stars(442,289);
      const x=moonX,y=153;
      halo('4b7eff99',x,y,236);
      for(let j=0;j<1640;j++){
        const a=R(W),b=y+(x-a)*.154+R(39,-39)+R(23,-23);
        r(j%6?'7961c265':'a1f3f97b',a,b,R(6,1));
      }
      // Twin curved jets and a thin edge-on disc.
      for(let a=-140;a<169;a++){
        const w=max(2,round(abs(a)*.1));
        r('adbbff23',x+a*.38-w,y+a,2*w);
        r('8bfbff98',x+a*.38-1,y+a,3);
      }
      for(let j=0;j<15;j++){
        oval(j%2?'879bff44':'bce7ff38',x,y,93+j*j*.55,71+j*2,1);
      }
      halo('bedcffe0',x,y,123);
      oval('656ef1',x,y,73);
      oval('a3d8fe',x,y,67);
      oval('f6ffff',x,y,63);
      oval('bdeefa',x,y,57);oval('f6ffff',x,y,56);
      for(let j=0;j<66;j++){
        const px=x+R(65,-65),py=y+R(8,-8),w=R(365,88);
        line(j%3?'8ebffe63':'ffffff8f',px-w,py+w*.164,px+w,py-w*.164,R(3,1));
      }
      halo('ffffff',x,y,60);oval('f3ffff',x,y,43);
      for(let j=0;j<50;j++){
        const px=R(W),py=R(273,51),w=R(6,1);
        if(abs(px-x)>74)poly('18174b',px,py,px+w,py+1,px+2,py+w*1.4,px-w,py-w);
      }
    } else if(layer===1) {
      for(let x=-37;x<W+280;x+=409){
        // Fragments of the concentric colony wheel.
        const y=R(181,111);
        for(let j=0;j<52;j++){
          if(j%9<3)continue;
          const a=-.38+PI*j/44;
          const pt=(f,v=0)=>[x+f*cos(a+v),y-f*sin(a+v)];
          poly('161438',...pt(130),...pt(169),...pt(169,.066),...pt(130,.066));
          line('4e57a5',...pt(131),...pt(131,.066),2);
          line('373573',...pt(153),...pt(153,.071),3);
          if(j%5)line('78bcee',...pt(142),...pt(142,.033));
          if(j%3===0)line('293777',...pt(130),...pt(117),3);
          lights.push(pt(143));
        }
      }
      for(let x=0;x<W;x+=49){
        const y=R(287,192);
        r('16183b',x,y,47,312-y);r('475fa8',x,y,47,4);
        for(let j=0;j<4;j++)r('262c65',x+R(41),y+5,R(10,2),R(50,11));
      }
    } else {
      for(let x=-17;x<W+205;x+=448){
        const y=R(81,26);
        pillar(x,-10,22,320,'111939','353672');
        poly('131339',x,y,x+67,y-62,x+194,y-62,x+194,y-38,x+103,y-38,x+13,y+39);
        line('354691',x+18,y+7,x+79,y-51,4);
        line('6fe0ff',x+16,y+3,x+37,y-17,2);
        for(let j=0;j<5;j++){
          r('101437',x+47*j,275,28,31);
          r('383665',x+47*j,275,28);
          r('85ccff',x+47*j,277,11,2);
        }
      }
    }
  }

  function decks(){
    const stone=i===3||i===6;
    const mid=tint(d,u,.43),shine=tint(u,l,.47);
    // A continuous hard edge marks the only solid floor.
    r(k,0,308,W,52);r(u,0,308,W,4);
    for(let x=0;x<W;x+=74){
      r(shine,x,308,72,2);r(d,x+1,312,70,7);
      r(mid,x,313,70);r(mid,x,319,70);
      r(k,x+4,315,2,2);r(k,x+63,315,2,2);
      if(stone){
        for(let px=x;px<x+73;px+=36){
          const y=R(322,321);
          r(d,px+1,y,34,14);
          r(mid,px+1,y,34);r(mid,px+1,y,1,9);
          r(d,px-17,y+15,34,9);r(mid,px-17,y+15,34);
        }
      }else{
        poly(d,x+8,321,x+64,321,x+52,346,x+21,346);
        line(mid,x+9,321,x+21,343,2);
        line(mid,x+60,321,x+51,339);
        r(ink,x+23,325,27,12);
        for(let j=0;j<3;j++)r(mid,x+24,326+j*4,25,2);
      }
      if(i===0||i===4)for(let j=0;j<6;j++)r(R(3)?u:l,x+R(70),R(316,309),R(13,3));
    }
    for(let x=16;x<W;x+=148){
      r(k,x-2,310,46,10);r(u,x,311,42,7);r(k,x+1,312,40,5);
      if(i===2||i===5){
        for(let j=0;j<6;j++)line(l,x+2+j*6,315,x+5+j*6,312,2);
      }else {
        r(l,x+4,313,33,2);
        halo(l+'25',x+20,313,20);
      }
    }
    fade(345,360,tint(d,k,.46),k);
    for(const p of room.platforms) {
      const {x,y,w}=p;
      // Open truss ends, dark silhouettes, left and right running lights.
      for(const j of [x+11,x+w-24]){
        poly(k,j-6,y+6,j+16,y+6,j+9,y+16,j+2,y+16);
        r(mid,j,y+7,10,6);r(l,j+2,y+10,6,2);
        halo(l+'2a',j+5,y+9,13);
      }
      r(k,x-1,y-1,w+2,11);r(u,x,y,w,4);r(l,x,y,w,2);
      r(d,x+1,y+5,w-2,3);
      for(let j=x+4;j<x+w-4;j+=24)r(k,j,y+2,2,6);
      if(stone){
        for(let j=0;j<9;j++){
          const px=x+R(w),h=R(14,4);
          r(d,px,y+5,3,h);r(mid,px,y+6,1,h);
          if(i===3)r('37a874',px,y+8,2,h/2);
        }
      } else {
        for(let j=x+29;j<x+w-31;j+=14)r(mid,j,y+6,6);
      }
      r('fffbdc',x,y,8,2);r('fffbdc',x+w-8,y,8,2);
      r(shine,x+1,y+2,2,4);r(shine,x+w-3,y+2,2,4);
    }
  }
  if(layer===3)decks();
  else {
    [port,mine,furnace,grove,polar,viaduct,abbey,ark][i]();
    if(layer===2){
      // Recess the background behind the fighters' silhouettes.
      const g=c.createLinearGradient(0,123,0,306);
      g.addColorStop(0,'#0c062200');g.addColorStop(1,'#07061980');
      c.fillStyle=g;c.fillRect(0,123,W,185);
      r('07071c20',0,0,W,308);
    }
  }
}
// Light sources live in the coordinate space of their parent plane.
function pulse(c,i,lights,offset,t){
  for(const [a,y] of lights){
    const x=a-offset;
    if(x< -84||x>724)continue;
    const m=mod(t+round(a),110);
    if(i===2){
      c.fillStyle='#ffec83';
      for(let j=0;j<3;j++){
        const py=y+mod(t*2+j*54,229-y);
        c.fillRect(x+j*2,floor(py),2,5);
      }
      for(let j=0;j<10;j++){
        const n=mod(j*13+t,26);
        c.fillStyle=j%3?'#f9d654':'#ff763b';
        c.fillRect(round(x+n*(j%2?1:-1)),round(226-n*(25-n)*.16),2,1);
      }
    }else if(i===3){
      for(let j=0;j<3;j++){
        const a=floor(t/14)*tau/18+j*tau/3;
        c.fillStyle='#cefabbac';
        c.fillRect(round(x+71*cos(a)),round(y+71*sin(a)),3,2);
      }
    }else if(i===6){
      c.fillStyle=m%3?'#ffba79':'#ff886a';
      c.fillRect(x+(m%8>5?1:0),y-3-floor(m%7*.33),1,5);
      c.fillStyle='#ffe184';
      c.fillRect(x,y-2,1,3);
    }else if(i===7){
      if(mod(round(t*.1)+round(a*.11),17)>2)continue;
      c.fillStyle='#9fdaf7';c.fillRect(round(x),round(y),2,2);
    }else if(m<12){
      const r=1+floor((6-abs(6-m))*.42);
      c.fillStyle=i===1?'#7fffffa2':'#ff92a4ae';
      c.fillRect(x-r,y,r*2+1,1);
      c.fillRect(x,y-r,1,r*2+1);
      c.fillStyle='#fffbcd';c.fillRect(x,y,1,1);
    }
  }
}
function air(c,i,cam,t,seed){
  const {r,oval}=pen(c);
  const x=mod(t*.52-cam*.32+seed,854)-110;
  if(i===0) {
    const y=round(84+14*sin(t*.013));
    r('120f32',x,y,33,6);r('251b49',x-4,y-2,19,6);r('170f28',x+14,y-5,11,5);
    r('ac79be',x+16,y-4,6);r('51aff4',x+23,y-2,4,2);
    r('ffa6fc',x+31,y+3,3);r('4e9af8',x-8,y+1,6,2);
    r('81e4fa',x-10,y+1,5);r('ff297a',x+2,y+5,3,2);
    for(let j=1;j<76;j++){
      const y=mod(83*j+t*(3+(j%4)*.9),305);
      const px=mod(j*193-y*.28-cam*.75,646)-3;
      r('afdbfa47',px,y,1,5);r('afdbfa35',px-1,y+4,1,3);
      if(j%8===0&&mod(j*19+t,36)<5)r('8bbfff8c',px,306,3,1);
    }
  } else if(i===5) {
    // Express crossing the gap between the suspended walkways.
    const a=round(mod(t*2.32-cam*.26+467,1600))-150;
    for(let j=0;j<5;j++){
      const px=a-116*j;
      r('190f2d',px,216,113,26);r('ff8754',px+1,216,109);
      r('352342',px+1,217,111,16);
      for(let n=0;n<7;n++)r('f7a259',px+10+n*14,220,10,7);
      r('c23e4d',px,232,113,2);r('160f2b',px+7,242,98,6);
      r('150e23',px-3,229,4,8);
      if(!j)r('ffe3a6',px+110,233,5,2);
    }
  } else {
    const s=accent[i];
    if(i===7){
      const n=mod(t+seed,200);
      if(n<60){
        for(let j=0;j<24;j++)r(j>5?'69dff688':'e4f6ff',mod(n*13-cam*.12,855)-j*3,46+mod(seed,93)+n*1.33-j*.3,3);
      }
    }
    for(let j=0;j<(i===4?84:42);j++){
      const x=mod(261*j+sin(t*.014+j)*14-cam*(j%5+4)*.091,641);
      const y=mod(79*j+(i===4?1:-1)*t*(.12+j%5*.089),307);
      if(i===4)r('e6f5ffd6',x,y,1+j%2,1+j%2);
      else if(i===3&&j%4===0){
        oval('91ff9c29',x,y,4);
        r(s,x-1,y,3);r('fffcbd',x,y);
      } else {
        r((j%4?s:'fff1b3')+(sin(j+t*.07)>0?'b8':'52'),x,y,1,i===2?j%4+1:1);
      }
    }
  }
}
let cache=null;
const ratios=[.083,.28,.62,1];
function layers(room,key){
  const distance=max(0,room.width-640);
  const planes=ratios.map((ratio,index)=>{
    const surface=document.createElement('canvas');
    surface.width=ceil(640+distance*ratio);surface.height=360;
    const lights=[];
    paint(surface.getContext('2d'),room,index,room.seed,lights);
    return {surface,lights};
  });
  return {key,planes};
}
const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw(c,room,cam=0,t=0){
  if(still)t=0;
  const key=room.theme+' '+room.seed+' '+room.width;
  if(!cache||key!==cache.key)cache=layers(room,key);
  c.save();c.imageSmoothingEnabled=false;
  for(let index=0;index<4;index++){
    const x=round(cam*ratios[index]);
    const plane=cache.planes[index];
    c.drawImage(plane.surface,-x,0);
    if(plane.lights.length)pulse(c,room.theme,plane.lights,x,t);
    if(index===(room.theme===5?1:2))air(c,room.theme,cam,t,room.seed%455);
  }
  c.restore();
}
window.MugenScene={draw};
})();
