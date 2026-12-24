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

(() => {
'use strict';
// The sprite and the long-range rope share the same shoulder follow-through.
// The far hand feeds slack. The near hand catches the braid on the backswing.
function dartPose(f,k,v) {
  const hit=f.action?.def?.hits?.[0], hook=v==='lasso'||f.lassoTime>0||f.lassoPull>0;
  if(!hook&&v!=='dartJab'&&v!=='dartHeavy')return null;
  const heavy=v==='dartHeavy',beat=hit?.start??(heavy||hook?9:5);
  const ramp=n=>Math.min(1,Math.max(0,n));
  const held=f.lassoTime>0||f.lassoPull>0;
  const back=held?0:Math.sin(Math.PI*ramp(k/(beat-1)));
  const draw=ramp((k-beat-1)/(heavy||hook?11:8));
  const reach=held?1:Math.sin(Math.PI*.5*ramp((k-beat+4)/4))*Math.cos(draw*Math.PI*.5);
  const pull=held?(f.lassoPull>0?1:.32):0;
  const x=9+21*reach-back*18-pull*28, y=-43-back*14-reach*2+pull*9;
  return {x,y,back,draw,reach,heavy,hook,held,length:hit?.reach??(hook?235:heavy?134:98)};
}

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
    const end=(def?.length??(swap?20:up?stand?110:54:light?18:spec?stand?31:34:28))-1;
    const k=a?.time??round(p*end),t=tick*.112,step=tick*.29;
    const band=(s,b,c,r)=>ease((k-s)/(b-s))*(1-ease((k-c)/(r-c)));
    const foot=swap?ease(((v==='dismount'?k:19-k)-4)/11):+stand;
    const vanish=swap?ease(((v==='dismount'?k:19-k)-5)/6):+stand;
    const flip=swap?sin(PI*clamp(k/19)):0;
    const fist=stand&&!swap&&(light||heavy||spec);
    const dart=dartPose(f,k,v), cannon=v==='discCannon';
    const prayer=v==='buddhaSpin'||!stand&&up,wheel=prayer||v==='wheelJab'||v==='wheelHeavy';
    const command=v==='detectives'||stand&&up;
    const seated=!stand&&!swap;
    const barrage=seated&&(v==='salvo'||spec&&route!=='P'&&!v);
    const gunStrike=seated&&v==='armBash';
    const charge=heavy&&v==='charge'?clamp(f.charge||0):0;
    const shot=seated&&(cannon||barrage||heavy&&!v||v==='shot');
    const punch=seated&&!shot&&!wheel&&(gunStrike||light||v==='armJab'||def?.hits?.length||spec);
    const burstFrames=prayer?[12,18,24]:barrage?[9,14,19]:[9];
    const shots=def?.shots?.length?def.shots.map(x=>x.start):burstFrames;
    const release=shots[0],last=shots.at(-1);
    const first=def?.hits?.[0]?.start??(heavy?gunStrike?9:10:route==='JJJ'?7:5);
    const wind=charge||dart?.back||((fist||punch)&&!dart?band(-1,max(1,first-3),first-2,first):0);
    const beats=def?.hits?.length?def.hits:[{start:first}];
    const thrust=h=>band(h.start-3,h.start,h.start+1,h.start+(beats.length>1?4:8));
    const extend=dart?dart.reach*.67:v!=='charge'&&(punch||fist)?max(...beats.map(thrust)):0;
    const stretch=shot?band(-1,max(1,release-2),last+1,end):0;
    const commandLock=command?band(4,12,25,38):0;
    const blast=(side)=>{
      if(!shot)return [0,0];
      let recoil=0,flame=0;
      shots.forEach((s,i)=>{
        if(barrage&&i%2!==side)return;
        recoil=max(recoil,band(s,s+2,s+2,s+6));
        if(k>=s)flame=max(flame,1-clamp((k-s)*.5));
      });
      return [recoil,flame];
    };
    const [b0,r0]=blast(0),[b1,r1]=blast(1),kick=max(b0,b1);
    const bob=sin(t)*2.3+sin(t*.5)*.65,run=walk?sin(step):0;
    const lean=pain?-9:guard?-4:win?-3:walk?4:0;
    const seal=wheel?band(-1,max(1,release-4),release-3,release+1):0;
    const cast=wheel?max(...shots.map(s=>band(s-4,s,s+1,s+7))):0;
    const haul=dart?.held?(f.lassoPull>0?1:.35):0;
    const stagger=pain?2+4*sin(p*PI):0;
    const dip=round((bob+3*wind+6*stagger*.1-4*seal)* (1-foot));
    const spring=round(-flip*16);
    const hx=round(2*run+4*extend-3*wind-2*kick+cast*3-haul*7);
    const hy=round(mix(-30+dip,-33+abs(run)*3+5*wind+stagger+haul*5+sin(t),foot)+spring);
    const cx=round(hx+lean+7*extend-4*wind-2*kick+cast*6-haul*12);
    const cy=round(hy-20+2*abs(run)+2*stagger*.5+haul*2-sin(t));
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
      }else if(wheel){
        const side=far?1:-1;
        x+=side*(9*seal+6*cast);y-=seal*15+cast*(far?4:12);
        aim=mix(aim,far?-1.1:-2,seal);open=cast;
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
      }else if(cannon){
        x=mix(x,32-12*recoil,stretch);
        y=mix(y,-43+(far?-6:6)-2*recoil,stretch);
        aim=mix(aim,0,stretch);open=stretch;
      }else if(shot&&(far||barrage)){
        const lane=barrage?(far?-8:8):0;
        x=mix(x,19-7*recoil,stretch);
        y=mix(y,-43+lane-3*recoil,stretch);
        aim=mix(aim,-.14*recoil,stretch);open=stretch;
      }else if(win){
        y-=13;x+=far?4:-4;aim=-1.5;open=.4;
      }else if(f.reload>0||v==='reload'){
        x+=far?-5:8;y+=7;aim=far?1.4:1.7;
      }
      if(!far&&shot&&!barrage&&!cannon){x-=6*stretch;y-=6*stretch}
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
      const stride=walk?s*18*run:jump?s*-7:s*(13+4*extend+6*haul);
      const lift=jump?(far?17:8):walk?max(0,s*cos(step))*11:0;
      const px=mix(hx-s*9,hx+stride,phase);
      const py=mix(hy+7,-6-lift+spring,phase);
      const kx=mix(hx+s*15,hx+stride*.5+7+7*haul,phase);
      const ky=mix(hy+1,(hy+py)*.5-3-lift*.45,phase);
      leg(hx+s*3,hy,round(kx),round(ky),round(px),round(py),far);
    };
    if(foot>.58){legs(true);legs(false)}
    robe(hx,hy,cx,cy,t,walk?1:extend+haul);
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
      }else if(dart){
        x=far?cx+24-dart.reach*9-haul*7:dart.x;
        y=far?cy+dart.back*10+haul*8:dart.y;
      }else if(wheel){
        x=mix(x,cx+9+q*3,seal);y=mix(y,cy+1,seal);
        x=mix(x,cx+(far?27:14),cast);y=mix(y,cy+(far?3:9),cast);
        palm=true;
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
      if(!far&&stand&&!swap&&!command&&!dart&&!pain&&!win){
        if(walk||pose==='idle'){x+=7;y+=2}
        // Silver lance, silk tassel and the coil stowed on his gauntlet.
        at(round(x),round(y));
        path(ink,0,0,-5,4,-5,12,0,16,4,13,4,6,0,1);
        path(gold[3],0,1,-4,5,-4,12,0,15,3,12,3,7,0,2);
        poly(ink,2,0,3,-6,21,-12,8,0);
        poly(steel[4],3,-2,5,-6,18,-11,7,-2);
        path(aqua[4],4,-3,17,-10);line(gold[4],2,-6,7,0);
        path(red[4],5,0,9,4,7,10);path(red[3],5,1,9,7,10,12);
      }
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

// Large art sits on the stage, independent of the fighter's 1:1 sprite buffer.
window.createJiahuiFX=({box,line,oval,arc,glow,star,shard,diamond,ease,clamp,reduced})=>{
  const {sin,cos,min,max,round,abs,PI}=Math, tau=PI*2;
  const ink='#120e24',shadow='#38162e',terra='#8f3831',red='#d8482d',scarlet='#ff7434';
  const bronze='#bc6126',gold='#ffbc35',lemon='#ffea82',ivory='#fffcec',ice='#65faff';
  let image;
  // Build the statue once at game resolution. Stepped contours, no smoothed
  // curves or resampling. All coordinates relative to the foot of the lotus.
  function statue(){
    const layer=document.createElement('canvas');
    layer.width=216;layer.height=211;
    const c=layer.getContext('2d');
    c.translate(108,210);
    function plate(color,...p){
      const ys=p.filter((_,i)=>i%2);
      for(let y=min(...ys);y<max(...ys);y++){
        const scan=[];
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
          const a=p[j+1],b=p[i+1];
          if((a<=y)!==(b<=y))scan.push(round(p[j]+(p[i]-p[j])*(y-a)/(b-a)));
        }
        scan.sort((a,b)=>a-b);
        for(let i=0;i<scan.length;i+=2)box(c,scan[i],y,scan[i+1]-scan[i]+1,1,color);
      }
    }
    const edge=(color,...p)=>{
      for(let i=2;i<p.length;i+=2)line(c,p[i-2],p[i-1],p[i],p[i+1],color);
    };
    const socket=(x,y,r)=>{
      oval(c,x,y,r,r,ink);
      arc(c,x,y,r-1,r-1,gold);
      arc(c,x,y,r-3,r-3,bronze);
      diamond(c,x,y,3,ice);
    };
    // The mandorla, its inner rings and the split brass vanes.
    glow(c,0,-140,87,77,gold);
    oval(c,0,-140,53,53,'#5a222cdf');
    for(const r of [52,49,42,40,37,33])arc(c,0,-140,r,r,r===49||r===40?lemon:gold);
    for(let i=0;i<56;i++){
      const a=tau*i/56,d=cos(a),h=sin(a);
      line(c,43*d,-140+43*h,(i%2?45:48)*d,-140+(i%2?45:48)*h,gold);
      if(!(i%4)){
        const x=round(d*52),y=round(-140+h*52);
        line(c,x,y,d*63,-140+h*63,bronze,3);line(c,x,y,d*64,-140+h*64,lemon);
        diamond(c,x,y,4,terra,gold);
      }
    }
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      plate(ink,0,-127,30,-114,54,-112,73,-92,60,-62,82,-51,60,-27,0,-33);
      plate(shadow,0,-122,26,-112,54,-110,69,-91,58,-54,0,-47);
      plate(terra,0,-120,28,-104,53,-101,42,-70,7,-54);
      // Lamellar pauldrons with inlaid conduits.
      plate(ink,27,-108,44,-116,62,-109,78,-87,59,-84,45,-77,39,-100);
      plate(bronze,30,-108,44,-114,62,-107,74,-90,54,-85,46,-82,43,-99);
      plate(gold,31,-107,45,-113,60,-107,70,-95,50,-102,43,-99);
      plate(lemon,34,-108,45,-113,60,-107,50,-108,45,-110);
      edge(ivory,39,-111,45,-113,61,-107,73,-91);
      edge(ink,52,-111,62,-101,65,-89);
      edge(ink,45,-104,49,-96,66,-96);
      socket(53,-90,8);
      edge(ice,59,-80,55,-68,45,-63);
      edge(gold,23,-103,40,-101,44,-85,37,-70);
      // Trailing loops of monk's beads.
      for(let i=0;i<8;i++){
        const x=round(27-i*3.2),y=round(-115+Math.sin(i*.19)*27);
        oval(c,x,y,4,4,ink);oval(c,x,y,3,3,bronze);
        oval(c,x,y-1,2,2,gold);box(c,x,y-2,2,1,lemon);
      }
      plate(ink,0,-34,39,-59,66,-61,83,-50,77,-31,48,-18,0,-17);
      plate(terra,0,-33,39,-56,65,-59,79,-50,75,-33,52,-21,0,-21);
      plate(red,17,-39,56,-57,65,-57,75,-50,51,-47,27,-33);
      edge(gold,22,-33,48,-47,65,-51,77,-49);
      edge(scarlet,28,-30,48,-41,70,-46);
      edge(ink,74,-49,67,-35,54,-30,44,-23);
      c.restore();
    }
    // Kasaya folds cross the chest diagonally into a divided waist plate.
    plate(red,16,-111,35,-101,26,-79,-24,-49,-40,-79,0,-96);
    plate(shadow,34,-102,39,-86,9,-59,-37,-47,-43,-64,8,-83);
    plate(scarlet,27,-110,32,-105,7,-90,-26,-73,-39,-73,4,-94);
    edge(lemon,26,-109,22,-103,-16,-82,-34,-78);
    edge(gold,33,-103,12,-87,-21,-71,-39,-69);
    edge(terra,36,-86,16,-70,-22,-58);
    socket(1,-87,10);
    // Long ears, lacquered curls and the domed ushnisha.
    oval(c,0,-173,11,10,ink);oval(c,0,-174,9,9,bronze);
    oval(c,0,-150,25,28,ink);
    for(let y=0;y<5;y++){
      const n=[1,2,3,4,4][y];
      for(let i=-n;i<=n;i++){
        const x=i*5,v=-179+y*6+round(i*i*.44);
        oval(c,x,v,4,4,ink);oval(c,x,v,3,3,'#492636');
        arc(c,x,v,2,2,y%2?bronze:gold,3.4,2.3);
        box(c,x,v,1,1,bronze);
      }
    }
    diamond(c,0,-185,5,gold,lemon);star(c,0,-186,1,4,ivory);
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      plate(ink,17,-148,28,-149,30,-143,26,-134,25,-119,20,-116,16,-121);
      plate(gold,20,-146,27,-147,28,-143,23,-133,23,-121,21,-119,18,-122);
      edge(terra,21,-142,25,-144,20,-132,21,-124);
      socket(22,-118,5);
      plate(ink,0,-159,16,-156,21,-151,19,-131,13,-118,5,-113,0,-112);
      plate(bronze,0,-157,14,-155,19,-150,17,-131,12,-120,5,-115,0,-114);
      plate(gold,0,-157,14,-154,16,-151,14,-133,8,-122,0,-117);
      plate(lemon,0,-157,11,-154,4,-143,0,-141);
      plate(lemon,5,-135,13,-136,8,-130);
      edge(terra,4,-143,9,-146,16,-145);
      edge(ink,3,-139,9,-138,15,-141);
      edge(ivory,5,-140,9,-140,14,-142);
      edge(terra,14,-132,12,-128,13,-123);
      edge(ink,16,-130,13,-128,13,-125);
      c.restore();
    }
    diamond(c,0,-148,3,terra,ivory);
    edge(terra,1,-139,3,-132,0,-130,-3,-131);
    edge(lemon,-1,-137,-2,-132,1,-132);
    edge(terra,-6,-126,-1,-125,2,-125,6,-126);
    edge(lemon,-3,-123,3,-123);
    // Palm raised in abhaya; the other hand rests palm-up in the lap.
    plate(ink,-62,-80,-54,-82,-32,-67,-11,-62,11,-63,21,-58,15,-49,-15,-47,-56,-54,-66,-65);
    plate(bronze,-60,-78,-54,-79,-28,-65,-13,-61,13,-61,18,-57,13,-51,-17,-50,-54,-56,-64,-66);
    edge(lemon,-59,-76,-42,-70,-32,-65,-16,-61);
    socket(-55,-70,10);
    for(let i=0;i<4;i++){
      const x=-43+i*6,y=-67+i*2;
      line(c,x,y,x-4,y+11,ink,2);line(c,x+1,y,x-2,y+9,gold,2);
      line(c,x+2,y,x+1,y+3,lemon);
      line(c,-14+i*2,-61+i*3,9+i*2,-61+i*2,gold,2);
    }
    plate(ink,29,-81,49,-85,63,-67,58,-59,37,-58,28,-69);
    plate(bronze,31,-81,47,-83,60,-66,57,-61,38,-60,30,-69);
    edge(gold,31,-81,34,-69,45,-65,58,-66);
    for(let i=0;i<4;i++){
      const x=28+5*i,y=[-116,-122,-120,-115][i];
      line(c,x,-98,x-1,y,ink,6);line(c,x,-99,x-1,y+1,gold,4);
      line(c,x,-100,x-1,y+1,lemon);
      for(let j=0;j<2;j++)box(c,x-3,y+4+j*6,5,1,terra);
    }
    plate(ink,23,-103,48,-103,47,-83,42,-78,29,-77,18,-89,13,-99,18,-102,24,-96);
    plate(bronze,25,-101,46,-101,45,-84,41,-80,30,-79,19,-91,15,-99,18,-100,26,-93);
    edge(lemon,45,-100,44,-84,39,-81,31,-81,20,-91,15,-99);
    socket(35,-91,9);socket(50,-70,7);
    // Lotus pedestal with gold enamel edges and interleaved crimson petals.
    for(let j=0;j<2;j++)for(let i=4;i>=0;i--)for(const s of i?[-1,1]:[1]){
      c.save();c.scale(s,1);c.translate(i*15,-11-j*8+i);
      const h=j?25:20,d=i*6;
      plate(ink,-14,-12,d,-h-5,12,-14,16,-6,7,1,-7,1,-15,-5);
      plate(j?terra:red,-12,-11,d,-h-3,10,-14,14,-6,6,0,-6,0,-13,-5);
      edge(gold,-12,-10,d,-h-3,12,-12,14,-6);
      edge(scarlet,0,-3,d,-h,5,-11);
      line(c,0,-5,d,-h+4,lemon);
      c.restore();
    }
    arc(c,0,-15,66,10,gold,0,PI,2);arc(c,0,-12,60,10,lemon,0,PI);
    return layer;
  }

  function buddha(c,f,k) {
    const appear=ease((k+1)/13),spin=reduced?0:k*.037;
    const fade=f.goldSlam?clamp((54-k)/14)*.78+.22*clamp((73-k)/18):clamp((54-k)/14);
    const x=max(88,min(552,round(f.x-50*f.face)));
    const y=max(270,round(f.y)-14)+(reduced?0:round((1-appear)*40-4*sin(k*.14)));
    c.save();c.translate(x,y);c.scale(f.face,1);c.globalAlpha*=appear*fade;
    const r=54+appear*12;
    for(let i=0;i<16;i++){
      const a=i*PI/8+spin,d=cos(a),v=sin(a);
      arc(c,0,-140,r,r,i%2?gold:lemon,a,.24,2);
      if(!reduced){
        const w=13+7*sin(i*2+k*.2);
        shard(c,d*r,-140+v*r,d*w,v*w,3,bronze);
        diamond(c,d*r,-140+v*r,3,gold);
      }
    }
    image??=statue();
    c.drawImage(image,-108,-210);
    const flash=1-clamp(abs(k-12)/8);
    glow(c,0,-148,17+22*flash,13,lemon);
    star(c,0,-148,3+24*flash,3+flash*11,ivory);
    const releasing=k>9&&k<30;
    glow(c,35,-91,releasing?22:12,15,ice);
    star(c,35,-91,releasing?13:4,5,ivory);
    // Floating votive lights rise with the statue, never over the fighters.
    if(!reduced)for(let i=0;i<36;i++){
      const n=(k*(1+i%3)+i*43)%136,v=(i%2?1:-1)*(25+i*13%78);
      if(n>122)continue;
      box(c,v,-n-11,1,3+i%6,'#ffd36190');
      if(i%3===0)diamond(c,v,-n-11,2,gold);
    }
    c.restore();
  }
  // The warning's two pointed uprights are the actual limits of the hit.
  // Only the near lip of the seal is drawn above the character sprites.
  function slamSeal(c,k,front){
    const locked=k>=18,side=front?0:PI,impact=k>=24;
    const rim=impact?ivory:locked?lemon:gold;
    arc(c,0,-2,42,9,shadow,side,PI,3);
    arc(c,0,-2,42,9,rim,side,PI,locked?2:1);
    arc(c,0,-2,37,6,locked?scarlet:bronze,side,PI);
    const progress=clamp((k+1)/18);
    arc(c,0,-2,40,8,locked?ivory:scarlet,side,PI*progress,2);
    for(const s of [-1,1]){
      const x=s*42;
      if(front){
        diamond(c,x,-2,4,shadow,rim);
        if(locked)star(c,x,-2,4,2,ivory);
      }else{
        const h=locked?25:8+round(progress*7);
        shard(c,x,-1,0,-h,4,terra);shard(c,x,-1,0,-h,2,rim);
        if(locked){
          line(c,x,-h+3,x+s*4,-h-1,gold);
          line(c,x,-h+3,x-s*4,-h-1,gold);
        }
      }
    }
  }
  function slamCrown(c,y,k,wave,final){
    const rotation=reduced?0:(wave%2?-1:1)*k*.078;
    const lock=ease((k-13)/5),r=round(16+13*ease(k/12)-8*lock)+(final?9:0);
    const count=final?12:8;
    c.save();c.translate(0,y);
    glow(c,0,0,r+22,20,gold);
    oval(c,0,0,r,8,shadow);
    for(let i=0;i<count;i++){
      const a=rotation+i*tau/count,x=r*cos(a),v=8*sin(a);
      const h=(i%2?10:18)+(final?5:0);
      shard(c,x,v,x*.28,-h,5,bronze);
      shard(c,x,v,x*.28,-h,3,gold);
      line(c,x,v,x*1.28,v-h,lemon);
      arc(c,0,0,r+5,10,lemon,a,.65*tau/count,2);
      if(final)diamond(c,x*1.3,v-h,2,scarlet);
    }
    arc(c,0,0,r,8,gold,0,tau,2);
    arc(c,0,0,r-3,6,lemon);
    arc(c,0,0,r+2,9,ivory,rotation,PI*.73);
    // Five lamps are spent one by one. The current lamp burns white.
    for(let i=0;i<5;i++){
      const x=(i-2)*9;
      diamond(c,x,-14,4,ink,bronze);
      diamond(c,x,-14,3,i<wave?terra:gold,i<wave?shadow:i===wave?ivory:scarlet);
    }
    const length=k<18?7+9*lock:23;
    shard(c,0,0,0,length,12,scarlet);
    shard(c,0,0,0,length,7,lemon);
    star(c,0,0,k>=18?26:11,8,ivory);
    c.restore();
  }
  function slamLight(c,top,k,final){
    // Six frames from lock to impact. The head accelerates downwards,
    // leaving a solid ivory core and thinner amber side shafts.
    const drop=clamp((k-18)/6),hit=k>=24;
    const y=round(top*(1-drop*drop)),power=hit?clamp((34-k)/7):drop;
    const width=round((final?27:18)*(hit?power:.3+.7*power));
    const height=y-top;
    if(height>0){
      box(c,-width-9,top,2*width+19,height,'#ff8f2729');
      box(c,-width,top,2*width+1,height,'#ff912f96');
      const w=round(width*.6);
      box(c,-w,top,2*w+1,height,gold);
      box(c,-round(w*.56),top,2*round(w*.56)+1,height,ivory);
      for(const s of [-1,1]){
        box(c,s*(width+3),top,2,height,lemon);
        for(let i=0;i<(final?5:3);i++){
          const x=s*(width+8+i*4),v=round((k*11+i*43)%height);
          box(c,x,top+v,1,min(height-v,18+i*7),i%2?gold:ivory);
        }
      }
      // A pair of ribbon-like helices travel down the column. Break the
      // ribbons on the rear arc so the white centre stays luminous.
      const steps=final?4:3;
      for(let j=0;j<steps;j++){
        const phase=(j+(reduced?.5:k*.082)%1)/steps;
        const v=round(top+phase*height);
        if(v>y-11||v<top+11)continue;
        const w=width+6+3*sin(k*.54+j);
        const tilt=final&&j%2?.23:-.19;
        arc(c,0,v,w+1,5,bronze,0,PI,2,tilt);
        arc(c,0,v-1,w,5,lemon,0,PI,2,tilt);
        const s=j%2?1:-1;
        diamond(c,s*w,v+tilt*s*w,3,gold,ivory);
      }
    }
    if(!hit){
      arc(c,0,y,width+8,6,lemon,0,tau,2);
      star(c,0,y,17,9,ivory);
      for(const s of [-1,1])shard(c,0,y,s*(width+5),-15,4,gold);
    }
  }
  function slamBloom(c,k,final){
    const age=k-24,p=ease((age+1)/10),r=round((final?89:65)*p);
    const rays=final?14:8;
    glow(c,0,-5,r+18,final?30:20,gold);
    oval(c,0,-3,round(41*(1-age/14)),5,lemon);
    for(let j=0;j<rays;j++){
      const a=PI*(j+.5)/rays,u=cos(a),v=sin(a),length=r*(j%2?.96:1.24);
      const x=u*length,y=-v*length*.82;
      // Gold facets open like the petals under the statue.
      shard(c,u*13,-5,x,y,final?12:8,red);
      shard(c,u*13,-5,x,y,final?8:5,gold);
      shard(c,u*13,-5,x*.97,y*.97,2,ivory);
      if(!reduced){
        const d=age*(final?8:6)+28,px=u*d,py=-v*d*(1.6+j%3*.14)+age*age*.42;
        diamond(c,px,py-5,j%3===0?4:2,j%2?scarlet:gold);
        if(final&&j%3===0)star(c,px,py-5,6,4,ivory);
      }
    }
    for(const s of [-1,1]){
      shard(c,s*21,-3,s*r,-6,6,gold);
      shard(c,s*21,-3,s*r,-6,3,ivory);
    }
    arc(c,0,-2,r,round(r*.18),lemon,0,tau,2);
    if(final){
      arc(c,0,-3,r+10,round(r*.22),gold,0,tau,2);
      for(let i=0;i<3;i++)arc(c,0,-10,r*.81,r*.81,lemon,PI+i*PI/3,.76);
    }
  }
  function goldenSlam(c,slam,front){
    const {age,x,y}=slam,k=age%36,wave=Math.floor(age/36),final=wave===4;
    const top=-max(26,min(173,round(y)-108));
    c.save();c.translate(round(x),round(y));
    c.globalAlpha*=min(clamp((k+2)/5),clamp((36-k)/6));
    if(!front){
      if(k<24){
        const w=round(42-30*ease(k/18));
        for(const s of [-1,1]){
          box(c,s*w,top,1,-top,k>=18?lemon:'#ffd5667a');
          if(!reduced)for(let j=0;j<5;j++){
            const v=(12*j*j+k*4)%(-top);
            box(c,s*(w+7+j*3),top+v,1,min(-top-v,5+j),j%2?gold:lemon);
          }
        }
      }
      if(k>=18)slamLight(c,top,k,final);
      if(k>=24)slamBloom(c,k,final);
      if(top<=-56)slamCrown(c,top,k,wave,final);
    }
    slamSeal(c,k,front);
    c.restore();
  }
  function wheel(c,r,t,back){
    const h=back?-1:1;
    glow(c,0,0,r+9,r+9,gold);
    arc(c,0,0,r-2,r-2,terra,0,tau,5);
    arc(c,0,0,r-1,r-1,gold,0,tau,3);
    arc(c,0,0,r,r,lemon);
    for(let i=0;i<6;i++){
      const a=i*PI/3+h*t,b=a+h*.42;
      const x=cos(a)*(r-2),y=sin(a)*(r-2);
      const u=cos(b)*(r+3),v=sin(b)*(r+3);
      line(c,0,0,x,y,bronze,3);line(c,0,0,x,y,lemon);
      shard(c,x,y,u-x,v-y,4,gold);shard(c,x,y,u-x,v-y,2,ivory);
      arc(c,0,0,r+3,r+3,i%2?gold:ivory,b,-h*.45);
    }
    diamond(c,0,0,6,lemon,red);diamond(c,0,0,3,back?ice:gold);
    star(c,cos(t)*(r-1),sin(t)*(r-1),4,3,ivory);
  }
  function missile(c,p,t){
    if(p.kind!=='goldWheel'&&p.effect!=='discCannon')return false;
    const r=p.r||14;
    c.save();c.translate(round(p.x),round(p.y));
    c.scale(Math.sign(p.vx)||p.face||1,1);
    if(p.kind==='goldWheel'){
      if(!reduced){
        const bend=clamp(abs(p.vy||0)/14)*Math.sign(p.vy||0);
        for(let i=-1;i<=1;i++){
          const d=i*.82*r,v=d+sin(t*.31+i)*4;
          shard(c,-4,d,-33,-35*bend+v-d,4,'#ff862558');
          shard(c,-4,d,-27,-28*bend+v-d,1,i?'#ffda72aa':lemon);
        }
      }
      wheel(c,r,(reduced?.09:.31)*t+(p.item?.index??p.index??0),p.returning);
    }else{
      glow(c,0,0,r*2,r*1.5,ice);
      for(let i=-2;i<=2;i++){
        const d=58-abs(i)*8+4*cos(i*2+t*.5);
        shard(c,-4,i*r*.36,-d,0,9,red);
        shard(c,-5,i*r*.36,-d+4,0,6,gold);
        shard(c,-5,i*r*.36,-d+8,0,3,ivory);
      }
      oval(c,0,0,r,r,scarlet);oval(c,0,0,r-2,r-2,lemon);
      oval(c,1,0,r-5,r-5,ivory);
      for(let j=0;j<3;j++)arc(c,-17*j,0,5,r+3+j*2,j?gold:ice,-1.8,3.6,2);
      star(c,r-3,0,14,8,ivory);
    }
    c.restore();
    return true;
  }
  function cable(c,f,d,t){
    const {x,y,reach,back,draw,hook,held}=d;
    const dir=f.route==='JJ'?-1:1;
    const farX=held?(f.lassoX-f.x)*f.face:x+(d.length-x-8)*reach+(10+back*9)*(1-reach);
    const farY=held?f.lassoY-f.y:y+dir*(19*back-24*sin(draw*PI))+3;
    const dx=farX-x,dy=farY-y;
    const n=16,bow=(1-reach)*16+4;
    let u=x,w=y;
    for(let i=1;i<=n;i++){
      const q=i/n,v=x+q*dx,z=y+q*dy+sin(q*PI)*(held?(f.lassoPull?0:3):bow*dir*cos(q*4+t*.15));
      line(c,u,w,v,z,ink,4);line(c,u,w,v,z,terra,3);
      line(c,u,w,v,z,i%3===0?scarlet:lemon);
      u=v;w=z;
    }
    if(held||hook){
      const size=held?21:6+reach*16;
      for(const o of [-1,1]){
        arc(c,u,w+o*3,size,8,terra,0,tau,3,o*.24);
        arc(c,u,w+o*3,size,8,gold,0,tau,1,o*.24);
        diamond(c,u+size*cos(t*.23+o*PI),w+o*3+sin(t*.23+o*PI)*7,2,lemon);
      }
      if(held)return;
    }
    const tip=Math.atan2(dy,dx);
    c.save();c.translate(round(u),round(w));c.rotate(tip);
    if(reach>.25)for(const s of [-1,1]){
      shard(c,-10,s*5,-reach*37,3*s,2,s>0?gold:ice);
      shard(c,-16,s*3,-reach*22,6*s,3,red);
    }
    shard(c,-11,0,20,0,6,ink);shard(c,-11,0,19,0,4,ice);
    line(c,-12,-1,8,0,ivory);box(c,-15,-4,3,9,gold);
    if(reach>.87)star(c,7,0,8,5,ivory);
    c.restore();
  }
  function flashTitle(c,f){
    const k=75-f.dartFlash;
    const y=round(f.y)-121-(reduced?0:round(9*ease(k/20)));
    c.save();c.translate(max(76,min(564,round(f.x))),y);
    c.globalAlpha*=clamp((k+1)/6)*clamp(f.dartFlash/15);
    for(const s of [-1,1]){
      shard(c,0,0,s*79,-s*4,15,ink);shard(c,0,1,s*71,-s*3,11,terra);
      line(c,s*14,-13,s*55,-13,gold);line(c,s*20,12,s*48,12,gold);
      diamond(c,s*62,0,4,gold);
    }
    c.font='bold 17px Pixel, sans-serif';c.textBaseline='middle';c.textAlign='center';
    c.lineJoin='round';c.lineWidth=3;c.strokeStyle=ink;
    const title=window.I18n?.en?'LAY DOWN ARMS':'《放下屠刀》';
    c.strokeText(title,0,0,110);c.fillStyle=lemon;c.fillText(title,0,0,110);
    if(!reduced&&k<23)star(c,-55+5*k,-12,8,5,ivory);
    c.restore();
  }
  function action(c,f,t,front){
    if(f.pose==='ko')return;
    const k=f.action?.time||0,v=f.variant;
    if(!front&&v==='buddhaSpin')buddha(c,f,k);
    else if(!front&&f.goldSlam&&f.goldSlam.age<73)buddha(c,f,f.goldSlam.age);
    if(f.goldSlam)goldenSlam(c,f.goldSlam,front);
    if(front&&f.dartFlash>0)flashTitle(c,f);
    c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
    if(f.wheelTime>0){
      c.save();c.globalAlpha*=clamp(f.wheelTime/18);
      const r=40+sin(t*.13)*3;
      arc(c,0,-14,r,9,gold,front?0:PI,PI);
      arc(c,0,-17,r+4,9,'#fff792b2',front?0:PI,PI);
      for(let i=0;i<5;i++){
        const a=i*tau/5+t*.061;
        if((sin(a)>0)===front)diamond(c,r*cos(a),-14+9*sin(a),3,gold);
      }
      c.restore();
    }
    if(front){
      const d=dartPose(f,k,v);
      if(d)cable(c,f,d,t);
      if(f.action&&(v==='buddhaSpin'||v==='wheelJab'||v==='wheelHeavy')){
        for(const p of f.action.def.shots){
          if(k>=p.start)continue;
          const rise=ease(1-(p.start-k)/15);
          c.save();c.translate(round(32+rise*8),-43+(p.lane||0));
          c.globalAlpha*=rise;
          wheel(c,7+round(rise*4),k*.3,false);c.restore();
        }
      }
      if(v==='discCannon'&&k<18){
        const open=ease(k/6),flash=clamp((k-8)/2),r=4+open*10;
        c.save();c.translate(43,-43);c.globalAlpha*=clamp((18-k)/6);
        glow(c,0,0,r*2,r*2,gold);
        for(let i=0;i<4;i++)arc(c,flash*24,0,7,r+flash*13,gold,i*PI/2+k*.21,1.16,2);
        star(c,0,0,r+flash*17,6+r,ivory);c.restore();
      }
    }
    c.restore();
  }
  // Holmes' cold, pin-point deduction gives way to Watson's heated
  // boxing flurry. Broken anger marks follow the attacker's silhouette.
  function recoil(c,t){
    const doc=t>=34,finish=t>=76;
    if(t<25||t>89)return;
    const age=finish?t-76:doc?(t-34)%6:t-25;
    const phase=clamp(age/(finish?14:doc?6:9));
    const color=doc?gold:ice,s=doc?-1:1;
    c.save();
    c.globalAlpha*=1-phase*phase;
    const x=s*(doc?61:49),y=-91+(finish?-22:0)-round(6*phase);
    for(let j=0;j<4;j++){
      const a=j*PI/2;
      const dx=cos(a),dy=sin(a),u=x+dx*3,v=y+dy*3;
      for(const [w,col] of [[4,ink],[2,doc?'#ff4923':ice]]){
        line(c,u-dy*9,v+dx*9,u+dx*2-dy*5,v+dy*2+dx*5,col,w);
        line(c,u+dx*2-dy*5,v+dy*2+dx*5,u+dx*6-dy*3,v+dy*6+dx*3,col,w);
      }
    }
    // A pinched expression in a small comic puff reads even at sprite scale.
    if(!doc||finish){
      const px=x-s*22,py=y-9-round(phase*5);
      for(let i=0;i<3;i++){
        const a=phase*2+i*1.8;
        arc(c,px+s*(13+3*i+phase*8),py-8-i*3,3+i,3+i,color,a,3.9,1);
      }
      oval(c,px,py,13,10,ink);
      oval(c,px,py,12,9,doc?lemon:ice);
      for(const dx of [-1,1]){
        line(c,px+dx*8,py-4,px+dx*2,py-1,ink,2);
        box(c,px+dx*5-1,py,2,2,ink);
      }
      line(c,px-5,py+5,px-3,py+3,ink,2);
      line(c,px-3,py+3,px+5,py+5,ink,2);
      for(let i=0;i<3;i++)box(c,px-8+3*i,py-9,1,4-i,'#67408e');
    }
    const u=doc?-10:9,v=finish?-54:doc?-35-((t-age)%16):-44;
    const r=(finish?44:doc?22:28)*ease(phase+.18);
    if(!doc){
      for(let j=0;j<4;j++){
        const a=PI*.5*j+phase;
        arc(c,u,v,r,r,color,a,.93,2);
        line(c,u+cos(a)*r*.64,v+sin(a)*r*.64,u+cos(a)*(r+8),v+sin(a)*(r+8),ivory);
      }
      arc(c,u,v,r-5,r-5,ice,0,tau);
    }else{
      for(let i=0;i<(finish?11:6);i++){
        const a=i*2.4+(t-age)*.85,d=r*(1+(i%2)*.52),h=finish?1.34:.8;
        const dx=cos(a),dy=sin(a);
        shard(c,u+dx*6,v+dy*6,dx*d,dy*d*h,4,red);
        shard(c,u+dx*6,v+dy*6,dx*d*.82,dy*d*h*.82,2,lemon);
      }
      arc(c,u,v,r,r*.63,color,-1,2,2,-.4);
    }
    star(c,u,v,10,8,ivory);
    c.restore();
  }
  return {action,missile,recoil};
};
})();
