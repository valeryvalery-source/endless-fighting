// Mugen · overhead approach to the eight districts. Coordinates are native pixels.
// The deep ground, quays and overhead works scroll at different integral offsets.
(() => {
'use strict';
const {floor,round,ceil,sin,cos,PI,sqrt,abs,max,min}=Math;
const colors=[
  // water/void, glint, bulkhead, roof, rim, strip lights, second light
  '0b1635 132958 162649 254175 3666a0 56bed4 dc7560',
  '110e2e 211c46 24224a 343765 5a5f9f 65a5ec ba81df',
  '1d1027 361838 301d35 513043 7d4a4e f08f56 b34b54',
  '071b2b 0c2c38 112839 234255 246469 64caae a6b757',
  '0d1933 182f52 1d2b4f 344e7d 597cb2 84c6de c97792',
  '170f30 2b1c43 291e44 463463 795075 e99267 f06198',
  '170d26 2e1438 29182e 402044 703853 e15376 be885c',
  '070c23 11183a 16204c 293770 505fa4 86b9fa a074f7'
].map(row=>row.split(' ').map(c=>'#'+c));
const ink='#070c20',shade='#101631',glass='#0c1130';
let current;
function build(w,h,theme){
  const [deep,glint,wall,roof,rim,lamp,hot]=colors[theme];
  const bank=round(w*.17),mid=floor(w/2);
  let seed=193+theme*41,c;
  function rand(n){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return floor(seed*n/4294967296);
  }
  function surface(width,height){
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    c=canvas.getContext('2d');
    return canvas;
  }
  function rect(color,x,y,a=1,b=1){
    c.fillStyle=color;
    c.fillRect(round(x),round(y),a,b);
  }
  function line(color,x,y,u,v){
    const n=max(abs(u-x),abs(v-y),1);
    for(let i=0;i<=n;i++)rect(color,x+i*(u-x)/n,y+i*(v-y)/n);
  }
  function disc(color,x,y,r){
    for(let dy=-r;dy<=r;dy++){
      const half=floor(sqrt(r*r-dy*dy));
      rect(color,x-half,y+dy,half*2+1);
    }
  }
  function plate(color,x,y,a,b,cut=3){
    rect(color,x,y+cut,a,b-cut*2);
    for(let i=0;i<cut;i++){
      rect(color,x+cut-i,y+i,a-2*(cut-i));
      rect(color,x+cut-i,y+b-1-i,a-2*(cut-i));
    }
  }
  function tube(color,x,y,a,b){
    rect(color+'11',x-4,y-4,a+8,b+8);
    rect(color+'28',x-2,y-2,a+4,b+4);
    rect(color+'45',x-1,y-1,a+2,b+2);
    rect(color,x,y,a,b);
  }
  function both(fn){
    fn(0);
    c.save();c.translate(w,0);c.scale(-1,1);fn(1);c.restore();
  }
  // Far below the playable airspace. Sparse, long ripples and a soft central
  // shadow keep the smallest enemy shots distinct from the background.
  const ground=surface(w,max(512,h));
  const gh=ground.height;
  rect(deep,0,0,w,gh);
  for(let i=0;i<w*3;i++){
    const x=rand(w),y=rand(gh);
    rect(rand(3)?glint:ink,x,y,theme===7?1:1+rand(8));
  }
  if(theme===0 || theme===2){
    for(let y=0;y<gh;y+=3){
      const x=mid+sin(y*.037)*10+rand(66)-33;
      rect(glint,x,y,rand(23)+4);
      if(theme===2)rect('#4c2031',x,y,rand(10)+2);
    }
  }else if(theme===5){
    for(let x=mid-44;x<=mid+44;x+=22){
      for(let y=0;y<gh;y+=16)rect(glint,x,y,1,7);
    }
    for(let i=0;i<34;i++){
      const x=mid-37+22*rand(4),y=rand(gh-14);
      plate(ink,x,y,7,14,1);rect(glint,x+1,y+2,5,9);
      rect(ink,x+1,y+3,5,2);rect(roof,x+1,y+12);rect(roof,x+5,y+12);
    }
  }else if(theme===7){
    // Small limb of a distant globe and thin bands of high clouds.
    for(let y=0;y<gh;y++){
      const edge=round(sqrt(max(0,250*250-(y-floor(gh/2))**2)))-250+round(w*.46);
      if(edge<1)continue;
      rect('#162452',0,y,edge);rect('#253660',edge,y,3);rect(rim,edge+3,y);
      if(rand(2))rect(glint,rand(edge),y,rand(17)+2);
    }
  }else if(theme===6){
    for(let y=64;y<gh;y+=128){
      disc(glint,mid,y,48);disc(deep,mid,y,46);
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        disc(glint,mid+23*cos(a),y+23*sin(a),16);
        disc(deep,mid+23*cos(a),y+23*sin(a),14);
      }
      disc(glint,mid,y,10);
    }
  }else{
    for(let i=0;i<185;i++){
      const x=rand(w),y=rand(gh-26),size=4+rand(12);
      if(theme===3){
        disc(ink,x,y+4,size);disc(glint,x,y,size);disc(deep,x+2,y+2,size-1);
      }else{
        plate(glint,x,y,size+5,size,2);plate(deep,x+2,y+1,size+1,size-2,1);
        line(glint,x,y+size,x-7,y+size+5);
      }
    }
  }
  both(()=>{
    // Lights of the lower city reflected in the channel.
    for(let i=0;i<60;i++){
      const x=rand(bank+ceil(w*.125)),y=rand(gh);
      for(let j=0;j<16;j++)rect(glint,x+rand(9),y+j*2,rand(8)+1);
    }
    for(let y=0;y<gh;y+=32){
      const edge=bank+rand(28)+13;
      plate(ink,0,y,edge,32,4);plate(shade,0,y+1,edge-5,26,3);
      for(let i=0;i<6;i++)rect(rand(2)?roof:wall,edge-3,y+5+i*4,2,rand(3)+1);
      rect(wall,edge-18,y+7,10,15);
      for(let i=0;i<4;i++)rect(shade,edge-16,y+9+i*3,6);
    }
  });
  const shadow=c.createLinearGradient(0,0,w,0);
  shadow.addColorStop(0,'#06092100');shadow.addColorStop(.36,'#06092180');
  shadow.addColorStop(.64,'#06092180');shadow.addColorStop(1,'#06092100');
  rect(shadow,0,0,w,gh);

  function turbine(x,y){
    disc(ink,x,y+2,12);disc(rim,x,y,12);disc(roof,x,y,11);disc(ink,x,y,9);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      for(let j=0;j<3;j++)line(j?wall:roof,x,y,x+round(cos(a+j*.14)*8),y+round(sin(a+j*.14)*8));
    }
    disc(rim,x,y,3);disc(wall,x,y,2);rect(lamp,x-1,y-1,2);
  }
  function freight(x,y,tone){
    rect(ink,x-1,y-1,13,26);rect(tone,x,y,11,23);
    rect(wall,x+9,y+1,2,22);
    for(let i=0;i<6;i++)rect(wall,x+1,y+3+i*3,7);
    rect(rim,x+1,y+1,8);rect(ink,x+3,y+9,4,4);
    rect(tone===roof?lamp:hot,x+3,y+10,3);
  }
  function landmark(x,y){
    switch(theme){
      case 0:case 5:
        for(let i=0;i<3;i++)freight(x+13*i-18,y-11,i===1?rim:roof);
        break;
      case 1:case 4:
        for(let i=0;i<8;i++){
          const u=x-14+rand(29),v=y+rand(18),a=5+rand(14);
          for(let q=0;q<a;q++){
            const half=round(min(q*.45,(a-q)*.75));
            rect(rim,u-half,v-a+q,half+1);rect(roof,u,v-a+q,half+1);
          }
          line(lamp,u,v-a,u-3,v-a+7);
        }
        break;
      case 2:
        disc(ink,x,y,16);disc(rim,x,y,14);disc(wall,x,y,12);disc(hot,x,y,9);disc(lamp,x,y,7);
        for(let j=-10;j<=10;j+=4)rect(wall,x+j,y-9,2,19);
        break;
      case 3:
        for(let i=0;i<26;i++){
          const u=x-16+rand(36),v=y-10+rand(21),r=2+rand(5);
          disc(ink,u,v+2,r);disc(roof,u,v,r);disc(rim,u-1,v-1,r-1);
          rect(rand(2)?lamp:hot,u-1,v-r+2,2);
        }
        break;
      case 6:
        for(let j=0;j<8;j++){
          const a=PI*j/4,dx=round(11*cos(a)),dy=round(11*sin(a));
          disc(rim,x+dx,y+dy,5);disc(wall,x+dx,y+dy,4);disc(hot,x+dx,y+dy,2);
        }
        disc(rim,x,y,8);disc(ink,x,y,6);disc(lamp,x,y,3);break;
      case 7:
        for(let i=0;i<3;i++){
          const u=x-19+i*13;
          rect(rim,u,y-14,12,29);rect(glint,u+1,y-13,10,27);
          for(let j=0;j<6;j++)rect(roof,u+1,y-10+j*4,10);
          rect(roof,u+5,y-13,1,27);line(lamp,u+6,y-13,u+1,y-8);
        }
        break;
    }
  }
  // The bridges and the two freight yards are baked into the same strip.
  const quays=surface(w,128*max(5,ceil(h/128)));
  const qh=quays.height;
  for(const y of [65,360]){
    rect('#05082170',0,y+6,w,27);
    rect(ink,0,y,w,17);rect(wall,0,y+1,w,13);
    rect(shade,0,y+3,w,9);
    for(let x=0;x<w;x+=17){
      rect(roof,x,y+7,8);
      if(rand(4)===0){rect(glint,x,y+9,6,2);rect(rim,x,y+9);}
    }
    rect(shadow,0,y,w,17);
  }
  both(side=>{
    rect(ink,0,0,bank-16,qh);rect(wall,0,0,bank-20,qh);
    for(let y=0;y<qh;y+=64){
      const n=y/64+side,edge=bank+rand(16),x=edge-23;
      plate(ink,0,y,edge,64,7);plate(wall,0,y,edge-4,59,7);
      plate(roof,0,y+1,edge-6,54,6);plate(wall,0,y+2,edge-7,52,6);
      for(let j=0;j<7;j++)rect(rand(3)?rim:lamp,edge-3,y+10+j*6,1,3);
      rect(ink,edge-9,y+8,2,38);
      tube(n%2===0?rim:lamp,edge-9,y+8,1,12);
      for(let i=0;i<4;i++)rect(roof,x-17+i*9,y+49,6,2);
      if(n%3===0){
        turbine(x-2,y+20);freight(x-26,y+17,rim);
        rect(roof,x-12,y+37,21,6);rect(ink,x-11,y+38,19,4);
        for(let i=0;i<4;i++)tube(lamp,x-10+i*5,y+39,2,2);
      }else if(n%3===1){
        landmark(x-7,y+26);
        rect(ink,x-27,y+4,28,3);rect(rim,x-27,y+4,27);rect(hot,x-16,y+4,8);
      }else{
        plate(ink,x-29,y+5,41,39,5);plate(roof,x-28,y+6,39,35,4);
        plate(wall,x-26,y+8,35,31,3);
        for(let i=0;i<7;i++)rect(ink,x-23,y+12+i*3,29,2);
        rect(roof,x-12,y+9,4,28);rect(rim,x-12,y+10,1,26);
        tube(lamp,x-19,y+40,19,1);
      }
    }
  });

  const works=surface(w,160*max(3,ceil(h/160)));
  const wh=works.height;
  both(side=>{
    const width=round(bank*.48);
    rect('#05072180',0,0,width+5,wh);
    rect(ink,0,0,width,wh);
    for(let y=0;y<wh;y+=32){
      rect(wall,0,y+1,width-20,30);
      for(let j=1;j<6;j++)rect(shade,0,y+5*j,width-21,2);
      tube(y%64?rim:lamp,width-23,y+5,1,19);
    }
    for(let j=0;j<2;j++){
      const x=width-8-j*10;
      rect(wall,x,0,7,wh);rect(roof,x,0,5,wh);rect(rim,x+1,0,1,wh);
      for(let y=0;y<wh;y+=40){
        rect(ink,x-1,y,9,6);rect(roof,x-1,y,8,4);rect(rim,x-1,y,8);
      }
    }
    for(let i=0;i<wh;i+=160){
      const y=i+28+side*77,end=bank+22;
      rect('#04061b90',0,y+8,end,15);
      rect(ink,0,y,end,12);rect(rim,0,y+1,end);
      rect(roof,0,y+8,end,2);
      for(let j=0;j<end-10;j+=10){
        line(roof,j,y+2,j+5,y+7);line(roof,j+5,y+7,j+10,y+2);
      }
      plate(rim,end-10,y-1,10,14,2);rect(wall,end-8,y+1,7,10);
      tube(hot,end-6,y+3,3,5);
      plate(ink,width-22,y-14,32,42,6);
      plate(roof,width-21,y-13,30,37,6);
      if(i===160){
        const x=width-6;
        disc(ink,x,y+6,12);disc(rim,x,y+4,11);disc(roof,x+1,y+5,10);
        disc(wall,x+2,y+6,8);disc(roof,x+3,y+7,6);
        line(ink,x-8,y+11,x+7,y-3);line(ink,x+6,y+12,x+6,y-3);
        tube(lamp,x+5,y-4,3,3);
      }else turbine(width-6,y+5);
      for(let j=-1;j<=1;j++)rect(lamp,width-8+j*5,y+20,3);
    }
  });
  // A low-altitude barge follows the shoreline, well below the player's ship.
  const barge=surface(29,62);
  plate('#04051b70',1,9,28,53,6);plate(ink,1,0,23,51,7);
  plate(roof,3,1,19,48,6);plate(wall,5,3,15,42,5);
  plate(glass,6,5,13,9,3);rect(rim,8,6,9);rect(lamp,7,9,11);
  freight(7,16,rim);
  for(const x of [0,19]){
    plate(ink,x,28,6,23,2);rect(roof,x+1,30,4,17);rect(rim,x+1,31,1,14);
    tube(lamp,x+2,49,2,2);rect(roof,x+2,51,2,5);
  }
  return {w,h,theme,ground,quays,works,barge,bank};
}
function strip(ctx,canvas,y,h){
  const dy=floor(y)%canvas.height,w=canvas.width,tail=min(dy,h);
  if(dy<h)ctx.drawImage(canvas,0,0,w,h-dy,0,dy,w,h-dy);
  if(tail)ctx.drawImage(canvas,0,canvas.height-dy,w,tail,0,0,w,tail);
}
function draw(ctx,w,h,t,theme=0,reduce=false){
  theme&=7;
  if(!current||current.w!==w||current.h!==h||current.theme!==theme)current=build(w,h,theme);
  const {ground,quays,works,barge,bank}=current;
  const time=reduce?0:max(0,t);
  ctx.save();ctx.imageSmoothingEnabled=false;
  strip(ctx,ground,time*.24,h);
  strip(ctx,quays,time*.52,h);
  const path=h+110,trip=floor(time*1.18/path);
  const x=trip%2?w-bank-35:bank+7,y=h+14-floor(time*1.18%path);
  const start=max(0,-y),rows=min(h-y,barge.height)-start;
  if(rows>0)ctx.drawImage(barge,0,start,barge.width,rows,x,y+start,barge.width,rows);
  strip(ctx,works,time*.88,h);
  ctx.restore();
}
window.MugenFlyover={draw};
})();
