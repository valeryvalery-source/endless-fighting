// Endless | Master Jiahui. The illustrated head is drawn once, at native scale.
(() => {
  'use strict';
  const {abs,round,floor,max,min,sin,cos,hypot,PI}=Math;
  let portrait;
  function portraitLayer(){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=96;
    const g=canvas.getContext('2d');
    const box=(c,x,y,w=1,h=1)=>{g.fillStyle='#'+c;g.fillRect(round(x),round(y),w,h)};
    const stroke=(c,...q)=>{
      for(let i=2;i<q.length;i+=2){
        const x=q[i-2],y=q[i-1],dx=q[i]-x,dy=q[i+1]-y,n=max(abs(dx),abs(dy))||1;
        for(let t=0;t<=n;t++)box(c,x+dx*t/n,y+dy*t/n);
      }
    };
    const fill=(c,...q)=>{
      for(let y=0;y<96;y++){
        const row=[];
        for(let i=0,j=q.length-2;i<q.length;j=i,i+=2){
          const a=q[i+1],b=q[j+1];
          if((a>y)!==(b>y))row.push(round(q[i]+(q[j]-q[i])*(y-a)/(b-a)));
        }
        row.sort((a,b)=>a-b);
        for(let k=1;k<row.length;k+=2)box(c,row[k-1],y,row[k]-row[k-1]+1,1);
      }
    };
    const disk=(c,x,y,r)=>{for(let i=-r;i<=r;i++){
      const w=round(Math.sqrt(r*r-i*i));box(c,x-w,y+i,1+w*2,1);
    }};
    const i='0b0a21',b='20173d',d='441535',m='871739',r='c82641',v='ff4b44',
      a='ff9363',o='eb703c',y='ffbe53',l='fff39b',z='e7ffff',u='54ffff',n='1999de';
    // Lacquer red pressure collar, pack harness and the folded hood.
    fill(i,0,96,0,90,11,81,24,78,19,52,25,32,54,23,84,40,80,70,76,80,88,84,96,93,96,96);
    fill(d,1,96,2,90,12,84,32,79,70,78,86,85,95,94,95,96);
    fill(r,0,96,6,88,17,84,12,96);
    fill(v,1,96,7,88,14,86,8,91,5,96);
    stroke(a,1,94,6,88,15,84);
    fill('363058',12,96,17,85,30,79,21,96);
    stroke('666698',14,95,18,85,27,81);stroke(u,19,85,22,84);
    fill(r,93,96,85,87,77,84,80,96);stroke(a,90,93,84,86,78,84);
    fill(m,22,48,30,32,70,29,83,40,80,66,74,81,40,91,24,74);
    fill(v,21,44,28,38,30,62,35,77,26,71);stroke(a,23,53,24,63,28,71);
    fill(i,26,49,35,31,68,31,80,44,78,62,70,76,50,82,31,74);
    // A shallow brow under the knit cap, round cheek line, asymmetric smile.
    fill('a75256',29,41,42,31,67,34,76,42,75,60,73,67,69,73,60,79,48,79,38,74,31,65);
    fill('ec987a',32,43,41,35,66,35,74,45,74,62,71,68,65,74,59,77,50,77,42,74,35,69,32,62);
    fill('ffc69d',36,45,48,37,63,37,73,45,73,58,70,66,64,73,59,75,51,75,44,71,40,64);
    fill('ffddb3',57,55,66,53,72,58,71,64,63,68,57,67);
    fill('dd785f',49,62,52,54,55,53,54,59,58,63,56,65,51,65);
    stroke('ffdcaa',53,56,53,61,56,62);stroke('b86057',50,63,52,64,55,64);box('af5450',57,63);
    fill('da755e',39,64,47,61,52,65,51,67,42,67);
    stroke('ff9b80',37,63,43,64,46,63);stroke('ff9873',63,64,68,62);
    stroke('99333e',45,68,49,69,54,69,59,69,62,68);
    stroke('b5474d',48,70,51,71,56,71,59,70);box('ff9979',51,70,6);box('ffe3bc',51,73,6);
    stroke('722c3c',34,46,40,44,47,45);stroke('722c3c',58,45,66,43,70,44);
    // Thin round black rims, midnight glass, city-light reflections and HUD.
    for(const x of [39,66]){
      const cy=x===39?55:54;
      disk('a35859',x,cy+1,12);disk(i,x,cy,12);disk('493a74',x,cy,11);disk('140f32',x,cy,10);
      for(let j=-10;j<=10;j++){
        const w=round(Math.sqrt(100-j*j));
        for(let k=-w;k<=w;k++){
          const s=k+j;
          let c=j<=-6?'414797':j<=-3?'223677':j<1?'1d1a4f':j<5?'17102e':'261942';
          if(j===-3)c='268acc';
          if(j>0&&j<5&&abs(k)%5<2)c='10122e';
          if(s>=-9&&s<=-6)c=j<-2?'63dffa':j<=1?'237ec6':'3e3265';
          if(s===-3&&j<6)c='4650aa';
          if(j>=8&&k>-4)c='632968';
          box(c,x+k,cy+j);
        }
      }
      stroke(u,x-9,cy-7,x-6,cy-10,x-3,cy-11,x+2,cy-11);
      stroke('e891b6',x+11,cy+3,x+9,cy+7,x+6,cy+10);
      box(z,x-6,cy-7,3);box(u,x-7,cy-6,2);
      stroke('e44f91',x-7,cy+4,x-6,cy+6,x-3,cy+7);
      box(u,x+4,cy+2,3);box(n,x+5,cy+1);box(n,x+5,cy+3);
    }
    stroke(i,50,54,52,52,54,52,55,53);stroke(i,50,53,51,52,54,51);
    box('796791',51,51,3);box(i,24,51,4,3);box(y,25,52,2);box(y,78,51,2);
    // Grey ribbed band and a slanted brass-edged spellcaster's hat.
    fill(i,22,53,24,33,53,22,81,31,81,52,67,42,56,39,47,40,34,45);
    fill('4b4363',23,51,25,35,52,26,77,34,80,49,67,40,56,37,46,38,33,44);
    fill('898698',28,45,31,36,49,33,62,33,75,38,78,45,66,39,55,36,47,37,35,42);
    stroke('b4b2bc',36,41,45,37,55,35,65,37,71,40);
    for(let x=30;x<78;x+=4){const t=36+round(abs(54-x)*.39);stroke('635d79',x,t,x+1,t-5)}
    fill(i,1,43,13,35,24,30,30,15,41,5,60,0,77,4,66,10,70,21,94,29,95,35,82,42,62,34,47,35,27,43,7,47);
    fill(d,18,35,27,29,32,16,44,6,60,1,73,4,63,9,69,24,88,30,89,34,66,32,43,32);
    fill(r,23,32,31,19,42,8,60,2,69,4,59,7,51,13,55,23);
    fill(v,31,22,36,15,44,8,57,4,46,10,42,19);
    stroke(a,29,25,33,16,42,8,60,2,67,3);
    fill(m,54,14,59,9,63,9,66,20);
    fill(i,24,30,31,21,47,17,66,16,70,24,50,22);
    stroke(o,29,24,46,19,64,17);stroke(y,32,22,44,19,53,18);
    fill(b,2,42,18,33,34,28,53,22,69,22,92,30,93,34,83,39,65,32,52,31,36,34,21,41,7,45);
    fill(m,4,42,22,33,45,26,59,23,75,25,90,30,64,28,45,30,27,35,10,43);
    fill(v,7,41,26,32,50,25,63,23,72,24,48,27,26,34);
    stroke(y,3,42,19,35,39,29,55,26,73,26,91,31);
    stroke(l,9,39,19,35,38,29,52,27);stroke('8e6997',8,45,23,41,39,34,53,32);
    stroke(u,70,29,79,31,86,34);stroke(n,67,29,70,29);
    fill(i,41,24,52,10,64,21,53,32);
    fill(o,43,24,52,12,62,21,53,30);fill(y,43,24,52,12,53,21,62,21,53,30);
    fill(b,47,23,52,15,59,21,53,28);fill(n,49,22,52,17,57,21,53,26);
    stroke(z,50,22,52,18,54,20);box(u,52,21,3,3);
    box(l,44,23,2);stroke(y,17,40,18,52,15,58);disk(i,15,59,4);disk(o,15,59,3);box(l,13,58,2,2);
    fill(o,14,62,17,62,20,74,13,77);stroke(y,15,63,15,73);stroke(a,17,64,18,72);
    // Raised collar with zip channel, armoured tabs and a luminous pull.
    fill(i,21,68,34,70,47,76,60,77,74,71,80,68,77,86,83,96,20,96,26,81);
    fill(m,23,70,36,73,49,78,52,81,52,96,23,96,28,82);
    fill(r,24,71,36,73,49,79,50,87,37,82,32,85);
    fill(v,25,72,39,75,48,79,33,78);stroke(a,24,71,36,74,47,78);
    fill(r,32,88,44,85,49,91,50,96,29,96);stroke(v,33,89,41,87);
    fill(m,57,80,75,73,79,70,74,85,81,96,57,96);
    fill(r,58,80,74,74,78,71,72,85,62,91);stroke(v,60,80,72,75,76,74);
    fill(v,59,81,74,75,70,80,60,85);
    stroke(y,30,79,34,87,44,93);stroke(o,31,79,35,87,43,91);
    box(b,52,79,5,17);for(let k=80;k<96;k+=3)box('675778',53,k,2);
    box(i,52,81,6,8);box(y,53,82,4,5);box(l,53,82,3);box(d,54,84,2,2);
    box(i,70,82,4,10);box(o,71,83,2,3);box(u,71,88,2);
    return canvas;
  }
  window.drawJiahuiPortrait=(ctx,x,y,w=96,h=w)=>{
    portrait??=portraitLayer();
    const smooth=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;
    ctx.drawImage(portrait,x,y,w,h);ctx.imageSmoothingEnabled=smooth;
  };
})();

// The game owns the native pixel buffer, lighting and costume pass. Bind
// to its brushes once so the seated and standing forms share those passes.
window.createJiahuiSprite = ({
  at,dot,line,path,rect,tile,poly,axis,limb,span,fitting,greaves,
  ink,white,black,steel,red,skin,gold,aqua,ease,mix,clamp
})=>{
  const {abs,min,max,round,sin,cos,hypot,PI}=Math;
  function head(x,y,t,lock,pain,win){
    at(x,y);
    // Hood, cheeks, the grey watch cap and oversized circular sun lenses.
    tile(ink,0,0,10,10,4);tile(red[1],0,0,9,9,4);
    path(red[3],-8,2,-7,5,-5,7);tile(skin[2],2,1,7,7,3);
    tile(skin[3],3,1,6,6,3);tile(skin[4],5,0,4,5,2);
    line(skin[5],4,2,5,3);line(skin[1],3,3,4,3);
    line(skin[0],1,5,5,5);if(!pain)dot(skin[0],6,win?3:4);
    if(win){rect(white,2,5,4,1);rect(red[1],2,6,3,1)}
    poly(black[2],-9,-1,-8,-9,-1,-13,8,-9,10,-3,4,-6,-1,-5);
    path(steel[3],-8,-3,-3,-6,3,-7,8,-6);
    path(steel[4],-7,-4,-3,-7,3,-8);
    for(let i=-5;i<9;i+=3)line(steel[2],i,-7,i,-5);
    rect(ink,-8,-1,17,1);
    for(const u of [-2,7]){
      tile(ink,u,0,4,4,2);tile(black[1],u,0,3,3,2);
      tile(black[2],u,-1,3,2,2);
      path(aqua[2],u-3,-1,u-1,-3,u+1,-3);
      line(aqua[3],u-2,0,u+2,-2);dot(white,u-2,-1);
      line(steel[3],u+1,3,u+3,1);
      if(pain)path(red[3],u-1,-1,u+1,0,u-1,1);
      else if(lock>.05){
        line(aqua[4],u-2,0,u+2,0);line(aqua[4],u,-2,u,2);
        dot(white,u,0);line(aqua[2],u-1,1,u+1,1);
      }else if(sin(t*1.8)>.42)dot(aqua[4],u+1,1);
    }
    // Hinged tip and a bead counterweight trailing the hat's movement.
    const tip=5+round(1.7*cos(t)),bead=-13-round(sin(t)*2);
    poly(ink,-11,-8,-8,-16,-2,-20,tip,-21,tip+7,-18,tip,-16,9,-10,17,-7,15,-4,4,-6,-4,-5,-15,-1,-18,-3);
    poly(red[2],-10,-8,-6,-16,-1,-19,tip,-20,tip+4,-18,tip-2,-16,8,-10);
    poly(red[3],-9,-9,-6,-15,0,-19,tip,-19,-1,-16,-2,-12);
    path(red[4],-7,-14,-2,-18,tip,-20);line(gold[4],-5,-16,-1,-18);
    poly(black[2],-10,-8,-6,-12,4,-14,8,-10);
    path(gold[3],-8,-10,-5,-12,5,-13);
    poly(red[3],-17,-3,-6,-9,4,-11,10,-10,16,-7,8,-8,-2,-7,-14,-2);
    path(gold[3],-16,-3,-6,-8,3,-10,10,-9,15,-7);
    line(gold[5],-13,-4,-6,-7);line(aqua[3],7,-7,11,-6);
    tile(ink,2,-11,4,4,4);tile(gold[3],2,-11,3,3,3);
    tile(aqua[1],2,-11,2,2,2);line(aqua[4],2,-12,2,-10);dot(white,2,-12);
    line(gold[2],-12,-2,bead,4);tile(ink,bead,4,2);tile(gold[3],bead,4,1);dot(gold[5],bead,3);
    line(red[3],bead,6,bead-1,9);
    fitting('head',-2,0);
  }

  function disc(cx,cy,t,spread,heat){
    if(spread<.08)return;
    at(cx,cy);
    const r=round(26*spread),h=max(1,round(6*spread)),edge=round(.7*r);
    // Vented bell, concentric gyros and a rotating segmented rim.
    tile(ink,0,h,edge,5,4);tile(red[1],0,h,edge-1,4,3);
    tile(black[2],0,h+2,max(1,edge-4),3,2);
    line(aqua[3],4-edge,h+3,edge-4,h+3);
    for(let j=-1;j<=1;j++){
      const x=round(j*r*.39),l=round((3+heat*2+1.4*sin(3*t+j))*spread);
      line(aqua[2],x-1,h+4,x,h+4+l);line(aqua[5],x,h+4,x,h+3+l);
      dot(aqua[2],x,h+6+l);
    }
    for(let j=-h;j<=h;j++){
      const w=round(r*Math.sqrt(1-(j/(h+.4))**2));
      rect(ink,-w,j-2,w*2+1,5);
      rect(j<0?red[2]:gold[2],-w,j-1,2*w+1,3);
      line(gold[4],-w,j-1,w,j-1);
    }
    tile(ink,0,-1,edge+2,h-1,3);tile(red[1],0,0,edge,h,4);
    line(red[4],-edge+1,h-2,edge-1,h-2);
    for(let j=0;j<12;j++){
      const a=2*PI*j/12+t*.5;
      if(sin(a)<0)continue;
      const x=round(cos(a)*(r-2)),y=round(h*sin(a));
      tile(ink,x,y,2);tile(gold[3],x,y,1);dot(j%3?gold[5]:aqua[4],x,y);
    }
    tile(ink,0,h,5,4,3);tile(gold[3],0,h,4,3,2);
    tile(red[1],0,h,2,2,2);dot(white,0,h-1);line(aqua[4],-1,h,1,h);
  }

  function hinge(x,y,r,hot){
    tile(ink,x,y,r,r,2);tile(steel[2],x,y,r-1,r-1,2);
    tile(black[1],x,y,r-2);line(steel[4],x-2,y-r+1,x+1,y-r+1);
    tile(hot?gold[3]:aqua[3],x,y,1);dot(white,x,y-1);
  }
  function piston(x,y,u,v,far){
    const len=hypot(u-x,v-y),draw=axis(x,y,u,v);
    span(ink,x,y,u,v,4);span(steel[2],x,y,u,v,3);
    draw(steel[4],0,-2,len,-2,len,-1,0,-1);
    draw(black[1],0,1,len,1,len,2,0,2);
    const d=len*.62;
    draw(ink,0,-5,d-2,-5,d,-3,d,4,0,5);
    draw(far?red[1]:red[2],0,-4,d-3,-4,d-1,-2,d-1,3,0,4);
    draw(red[3],0,-4,d-3,-4,d-4,-2,0,-1);
    draw(gold[3],d-5,-4,d-3,-4,d-2,3,d-4,3);
    draw(steel[1],2,0,d-6,0,d-7,2,2,2);
    draw(aqua[3],2,0,d-7,0,d-7,1,2,1);
  }
  // Wrist opens into a barrel. The fingers fold over it for each punch.
  function gun(x,y,a,open,flare){
    const dx=cos(a),dy=sin(a),b=axis(x,y,x+dx,y+dy);
    const l=round(5+open*9);
    if(open>.05){
      b(ink,2,-4,l,-4,l,4,2,4);b(steel[2],2,-3,l-1,-3,l-1,3,2,3);
      b(steel[4],2,-3,l-1,-3,l-1,-2,2,-2);
      b(ink,l-3,-4,l+1,-4,l+1,4,l-3,4);
      b(gold[3],l-2,-3,l,-3,l,3,l-2,3);
      b(aqua[4],l,-2,l+1,-2,l+1,2,l,2);
    }
    b(ink,-9,-4,-4,-7,4,-7,7,-4,7,4,3,7,-8,5);
    b(steel[2],-8,-3,-4,-6,4,-6,6,-3,6,4,-5,5);
    b(red[2],-8,-2,-5,-6,1,-6,3,-3,1,3,-6,4);
    b(red[4],-6,-4,-4,-6,2,-6,3,-5,-3,-4);
    b(gold[3],-6,-2,1,-2,0,0,-6,0);
    b(ink,-4,1,1,1,1,3,-4,3);
    for(const j of [-4,-1,2]){
      b(ink,2,j-1,7,j-1,7,j+2,2,j+2);
      b(steel[3],3,j,6,j,6,j+2,3,j+2);
      b(steel[5],4,j,6,j,6,j+1,4,j+1);
    }
    if(flare){
      const range=12*flare;
      b(gold[2],l,-3,l+range,-7,l+5,-1,l+range+6,0,l+4,2,l+range,7,l,3);
      b(gold[5],l,-2,l+range+3,0,l,2);
    }
  }
  function machine(sx,sy,x,y,bend,aim,open,flare,far){
    at(0,0);
    // A shoulder mounted on the backpack drives two telescopic pistons.
    const dx=x-sx,dy=y-sy,d=hypot(dx,dy)||1;
    const reach=24,fold=Math.sqrt(max(16,reach*reach-d*d*.25))*bend;
    const ex=round((sx+x)*.5-fold*dy/d),ey=round((sy+y)*.5+fold*dx/d);
    piston(sx,sy,ex,ey,far);piston(ex,ey,x,y,far);
    hinge(sx,sy,5,false);hinge(ex,ey,5,!!flare);gun(x,y,aim,open,flare);
  }
  function robe(hx,hy,cx,cy,t,wind){
    at(0,0);
    const trail=round(5*sin(t)-wind*8);
    poly(ink,hx-9,hy-10,hx+8,hy-8,hx+11,hy+9,hx,hy+6,hx-7,hy+7,hx-21+trail,hy+10);
    poly(red[1],hx-8,hy-8,hx+7,hy-7,hx+9,hy+7,hx-1,hy+4,hx-8,hy+5,hx-18+trail,hy+8);
    path(gold[3],hx-13+trail,hy+6,hx-8,hy+3,hx-4,hy+2);
    span(ink,hx,hy,cx,cy,10,12);span(red[1],hx,hy,cx,cy,9,11);
    span(red[3],hx+4,hy-3,cx+4,cy,5,6);
    line(red[4],cx+8,cy+3,hx+7,hy-5);
    span(ink,hx+2,hy,cx+3,cy,2);
    line(gold[3],cx+4,cy+2,hx+3,hy-1);
    span(black[1],cx-6,cy+1,hx+6,hy-6,2);
    line(steel[3],cx-6,cy+3,hx+5,hy-5);
    at(hx,hy);rect(ink,-9,-4,19,5);rect(steel[2],-8,-3,17,2);
    tile(gold[3],3,-2,3,2,1);tile(ink,3,-2,2,1);dot(aqua[4],3,-2);
    fitting('body',0,-9);
  }
  function sleeve(cx,cy,x,y,far,open){
    at(0,0);
    const sx=cx+(far?7:-7),sy=cy+2,dx=x-sx,dy=y-sy,d=hypot(dx,dy)||1;
    const bend=Math.sqrt(max(0,14*14-d*d*.25))*(dx<0?-1:1);
    const ex=round((x+sx)*.5-bend*dy/d),ey=round((y+sy)*.5+bend*dx/d);
    limb(sx,sy,ex,ey,5,4,red,far);limb(ex,ey,x,y,5,4,red,far,true);
    fitting('arms',sx,sy,far?-1:1);
    const b=axis(x,y,ex,ey);
    b(ink,1,-4,5,-4,5,4,1,4);b(gold[3],3,-3,4,-3,4,3,3,3);
    tile(ink,x,y,4,4,2);tile(black[2],x,y,3,3,1);
    tile(steel[3],x+1,y-1,2,1);line(gold[4],x-1,y-2,x+2,y-2);
    if(open){
      for(let i=0;i<3;i++){
        const u=x+i*2-1,v=y-7+abs(i-1);line(ink,u,y-3,u,v);
        line(skin[3],u,y-3,u,v+1);
      }
      dot(skin[5],x+1,y-6);
    }else{for(let i=0;i<3;i++)line(steel[1],x+i*2-2,y,x+i*2-2,y+2)}
  }
  function leg(hx,hy,kx,ky,x,y,far){
    at(0,0);
    limb(hx,hy,kx,ky,6,5,black,far);limb(kx,ky,x,y,5,4,steel,far,true);
    tile(ink,x+2,y+1,6,4,2);tile(black[2],x+2,y,5,3,2);
    line(red[3],x-1,y+3,x+6,y+3);line(gold[3],x-1,y-2,x+3,y-2);
    greaves(kx,ky,x,y);
  }

  return function jiahui(pose,tick,p,f){
    const a=f.action,def=a?.def,route=f.route,v=f.variant||def?.variant;
    const up=pose==='ultimate',light=pose==='light',heavy=pose==='heavy',
      spec=pose==='special',guard=pose==='guard',win=pose==='win',
      pain=['hurt','grabbed','daze','ko'].includes(pose),jump=pose==='jump',
      walk=pose==='walk'||pose==='run',swap=v==='dismount'||v==='mount';
    const stand=!!f.onFoot;
    const end=(def?.length??(swap?20:up?stand?110:78:light?18:spec?stand?56:34:28))-1;
    const k=a?.time??round(p*end),t=tick*.112,step=tick*.29;
    const band=(s,b,c,r)=>ease((k-s)/(b-s))*(1-ease((k-c)/(r-c)));
    const foot=swap?ease(((v==='dismount'?k:19-k)-4)/11):+stand;
    const vanish=swap?ease(((v==='dismount'?k:19-k)-5)/6):+stand;
    const flip=swap?sin(PI*clamp(k/19)):0;
    const fist=stand&&!swap&&(light||heavy||spec);
    const wing=v==='wingChun'||stand&&spec&&!v;
    const command=v==='detectives'||stand&&up,artillery=v==='discBarrage'||!stand&&up;
    const seated=!stand&&!swap;
    const barrage=seated&&(v==='salvo'||artillery||spec&&route!=='P'&&!v);
    const gunStrike=seated&&v==='armBash';
    const charge=heavy&&v==='charge'?clamp(f.charge||0):0;
    const shot=seated&&(barrage||heavy&&!v||v==='shot');
    const punch=seated&&!shot&&(gunStrike||light||v==='armJab'||def?.hits?.length||spec);
    const burstFrames=artillery?[12,17,22,27,32,37,42,47,52,65]:barrage?[9,14,19]:[9];
    const shots=def?.shots?.length?def.shots.map(x=>x.start):burstFrames;
    const release=shots[0],last=shots.at(-1);
    const first=def?.hits?.[0]?.start??(heavy?gunStrike?9:10:route==='JJJ'?7:5);
    const wind=charge||((fist||punch)&&!wing?band(-1,max(1,first-3),first-2,first):0);
    const beats=def?.hits?.length?def.hits:[{start:first}];
    const thrust=h=>band(h.start-3,h.start,h.start+1,h.start+(beats.length>1?4:8));
    const extend=v!=='charge'&&(punch||fist&&!wing)?max(...beats.map(thrust)):0;
    const stretch=shot?band(-1,max(1,release-2),last+1,end):0;
    const finale=artillery?band(55,64,66,73):0;
    const commandLock=command?band(4,12,25,38):0;
    const blast=(side)=>{
      if(!shot)return [0,0];
      let recoil=0,flame=0;
      shots.forEach((s,i)=>{
        if(barrage&&i%2!==side&&s!==65)return;
        recoil=max(recoil,band(s,s+2,s+2,s+6));
        if(k>=s)flame=max(flame,1-clamp((k-s)*.5));
      });
      return [recoil,flame];
    };
    const [b0,r0]=blast(0),[b1,r1]=blast(1),kick=max(b0,b1);
    const bob=sin(t)*2.3+sin(t*.5)*.65,run=walk?sin(step):0;
    const lean=pain?-9:guard?-4:win?-3:walk?4:0;
    const turn=wing?band(29,36,38,43):0,slam=wing?band(37,43,46,54):0;
    const tripod=wing?band(0,5,31,41):0;
    const yaw=tripod*sin((k-5)*PI/4);
    const stagger=pain?2+4*sin(p*PI):0;
    const dip=round((bob+3*wind+6*stagger*.1-5*finale)* (1-foot));
    const spring=round(-flip*16);
    const hx=round(2*run+4*extend-3*wind-2*kick+5*tripod+6*slam);
    const hy=round(mix(-30+dip,-33+abs(run)*3+5*wind+stagger+4*tripod+10*slam+sin(t),foot)+spring);
    const cx=round(hx+lean+7*extend-4*wind-2*kick+4*tripod+2*yaw-9*turn-21*slam);
    const cy=round(hy-20+2*abs(run)+2*stagger*.5+4*slam-sin(t));
    const dy=round(-18+dip+3*vanish),dx=round(-3*run-8*vanish);
    if(vanish<1&&pose!=='ko')disc(dx,dy,t,1-vanish,shot?stretch:walk?.7:0);

    // The backpack retracts with the disc. Arms are independent so one
    // barrel can recoil while the other is still tracking the target.
    const mech=(far)=>{
      if(vanish>=1||pose==='ko')return;
      const hot=far?r0:r1,recoil=far?b0:b1;
      const hit=beats.reduce((a,h)=>thrust(h)>thrust(a)?h:a);
      const active=punch&&(beats.length>1?far===(beats.indexOf(hit)%2===0):
        far?route!=='JJ'&&!gunStrike:route==='JJ'||gunStrike||route==='JJJ');
      const reach=hit?.reach??(gunStrike?62:route==='JJJ'?78:route==='JJ'?65:60);
      let x=far?22:-19,y=cy+(far?-2:15)+sin(t*1.2+(far?0:2))*3,aim=far?-.5:.64;
      let open=0;
      if(guard){
        x=far?22:18;y=far?cy-4:cy+14;aim=far?-1.4:1.3;
      }else if(charge){
        x-=8*charge;y-=6*charge;open=charge*.75;aim-=charge*.3;
      }else if(active){
        const bash=gunStrike?band(0,first-2,first+3,end):0;
        const strike=route==='JJJ'&&!far?extend*.82:extend;
        const rise=route==='JJK'||v==='rising'?band(first,first+3,first+5,first+9):0;
        x=mix(x-8*wind,reach-(gunStrike?14:7),strike);
        y=mix(y+(gunStrike?-22:5)*wind,(far?-48:-40)+2*strike,strike);
        x-=rise*18;y-=rise*38;
        aim=mix(aim-(gunStrike?1:0)*wind,gunStrike?.17:0,strike)-rise*1.3;open=bash;
      }else if(shot&&(far||barrage)){
        const lane=barrage?(far?-8:8)*(1-finale):0;
        x=mix(x,19+4*finale-7*recoil,stretch);
        y=mix(y,-43+lane-3*recoil,stretch);
        aim=mix(aim,-.14*recoil,stretch);open=stretch;
      }else if(win){
        y-=13;x+=far?4:-4;aim=-1.5;open=.4;
      }else if(f.reload>0||v==='reload'){
        x+=far?-5:8;y+=7;aim=far?1.4:1.7;
      }
      if(!far&&shot&&!barrage){x-=6*stretch;y-=6*stretch}
      const anchorX=cx+(far?-5:-10),anchorY=cy+6;
      machine(round(mix(anchorX,dx,vanish)),round(mix(anchorY,dy,vanish)),
        round(mix(x,dx+4,vanish)),round(mix(y,dy+2,vanish)),
        (far?-1:1)*(1-vanish),aim,open,hot,far);
    };
    mech(true);
    // Both ankles cross the midline on the cushion. The rear leg plants
    // first on dismount and springs off last during the return.
    const legs=far=>{
      const s=far?1:-1,phase=clamp(foot+(far?-.18:.18)*sin(PI*foot));
      const stride=walk?s*18*run:jump?s*-7:s*(13+4*extend+3*tripod);
      const lift=jump?(far?17:8):walk?max(0,s*cos(step))*11:0;
      const px=mix(hx-s*9,hx+stride,phase);
      const py=mix(hy+7,-6-lift+spring,phase);
      const kx=mix(hx+s*15,hx+stride*.5+7+6*slam,phase);
      const ky=mix(hy+1,(hy+py)*.5-3-lift*.45,phase);
      leg(hx+s*3,hy,round(kx),round(ky),round(px),round(py),far);
    };
    if(foot>.58){legs(true);legs(false)}
    robe(hx,hy,cx,cy,t,walk?1:extend+slam);
    if(foot<=.58){legs(true);legs(false)}
    const human=far=>{
      const q=far?1:-1;
      let x=mix(cx+q*16,cx+(far?23:7),foot),y=cy+mix(16+sin(t+q),far?2:7,foot);
      let palm=!stand;
      if(swap){x+=13*flip*q;y-=20*flip;palm=true}
      else if(pain){x=cx+q*22;y=cy+12-q*5}
      else if(guard){x=cx+(far?18:7);y=cy+(far?2:-6)}
      else if(win){x=cx+q*21;y=cy-11+3*sin(t+q);palm=true}
      else if(command){
        const signal=far?band(14,25,37,53):band(31,44,56,68);
        const throwDown=band(63,73,82,100);
        x=mix(x,cx+(far?6:-1),commandLock);
        y=mix(y,cy-13,commandLock);
        x=mix(x,cx+q*20,signal);y=mix(y,cy-18,signal);
        x=mix(x,cx+(far?29:16),throwDown);
        y=mix(y,cy+16,throwDown);palm=true;
      }else if(wing){
        // Six vertical-fist punches at four-frame intervals, then both
        // hands capture the sleeve and haul it up across the shoulder.
        const cues=far?[7,15,23]:[11,19,30];
        let drive=0;
        for(const beat of cues)drive=max(drive,1-clamp(abs(k-beat)/3));
        x=mix(x,far?46:44,drive);y=mix(y,far?-46:-41,drive);
        const catchArm=band(29,31,44,54),swing=band(37,43,45,54);
        const graspX=mix(mix(35,0,ease((k-31)/6)),-41,swing);
        const graspY=mix(mix(-40,-87,ease((k-31)/6)),-33,swing);
        x=mix(x,graspX+q*6,catchArm);y=mix(y,graspY,catchArm);palm=k>=42;
      }else if(charge){
        x-=charge*(far?4:20);y+=charge*(far?-4:9);
      }else if(fist){
        const rising=v==='rising'||route==='JJK';
        let drive=0,reach=46;
        beats.forEach((hit,index)=>{
          const lead=beats.length>1?index%2===0:!(heavy||route==='JJ');
          if(lead===far&&thrust(hit)>drive){
            reach=hit.reach??46;drive=thrust(hit);
          }
        });
        const rise=rising?band(first,first+4,first+6,first+10):0;
        x=mix(x-wind*8,min(51,reach)-4-rise*17,drive);
        y=mix(y+wind*9,-45-rise*29,drive);
      }else if(stretch||punch){
        const push=max(stretch,extend);
        x=mix(x,cx+(far?20:0),push);y=mix(y,cy+(far?-5:5),push);palm=true;
      }else if(walk&&stand){x+=14*run*q;y+=abs(run)*4}
      sleeve(cx,cy,round(x),round(y),far,palm);
    };
    human(true);
    head(cx+3,cy-12,t+flip*2,commandLock,pain,win);
    at(cx,cy);
    poly(ink,-11,-8,-5,-5,4,-3,13,-7,11,3,2,7,-9,4);
    poly(red[2],-10,-6,-3,-3,4,-2,12,-5,10,2,2,6,-8,3);
    path(red[4],-9,-5,-3,-2,5,-1,10,-4);
    path(gold[3],-6,1,-2,4,3,5);rect(ink,3,0,3,6);rect(gold[4],4,1,1,3);
    human(false);
    mech(false);
  };
};
