// A single native-pixel scene for the cabinet and its still cover.
// The frame at t=0 holds the parry, so reduced motion shows the duel too.
(() => {
'use strict';
const {round,cos,sin,PI,min,max}=Math;
const clamp=u=>max(0,min(1,u));
const ease=u=>.5-.5*cos(PI*clamp(u));
const mix=(a,b,u)=>a+(b-a)*u;
const cyan=['#146ae2','#18dcff','#94ffff','#f8fffb'];
const rose=['#8c1bd2','#ff23a2','#ff8bef','#fff7ff'];
const period=5160;
window.drawCoverDuel=function(c,ms,compact=false,lane=139){
 const width=c.canvas.width,foot=296;
 const t=(max(0,ms-350)+1890)%period,clock=Math.floor(t*.06);
 const beat=(a,b)=>ease((t-a)/(b-a));
 const gate=(a,b,d,e)=>beat(a,b)-beat(d,e);
 const cast=gate(700,1080,2900,3730);
 const cut=gate(1500,1790,2480,3180);
 const impact=gate(1770,1810,2020,2340);
 const catchOrb=gate(2460,2520,2610,3140);
 const scale=compact?min(2.85,width/640*2.45):min(2.58,width/640*2.3);
 const zScale=compact?scale:scale*.958;
 // Phones have a separate title below the stage. Both players can close
 // the distance there. Wide screens keep both weapons clear of the menu.
 const left=round(width*(compact ? .19 : .133)+cut*scale*(compact?23:0));
 const right=round(width*(compact ? .79 : .802)-cast*zScale*(compact?12:0)+catchOrb*3);
 const bladeX=round(left+53*scale),bladeY=round(foot-51*scale);
 const palmX=round(right-44*zScale),palmY=round(foot-52*zScale);
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(round(x),round(y),w,h)};
 function ray(x,y,u,v,r,col){
  const n=max(1,Math.ceil(max(Math.abs(u-x),Math.abs(v-y))));
  for(let j=0;j<=n;j++)box(mix(x,u,j/n),mix(y,v,j/n),r,r,col);
 }
 function star(x,y,r,col){
  const a=round(r);
  box(x-a,y,2*a+1,2,col);box(x,y-a,2,2*a+1,col);box(x-1,y-1,4,4,col);
 }
 function disc(x,y,r,col){
  for(let j=-r;j<=r;j++){
   const w=Math.floor(Math.sqrt(r*r-j*j));box(x-w,y+j,w*2+1,1,col);
  }
 }
 function orbit(x,y,r,tilt,pal,rot){
  const dx=cos(tilt),dy=sin(tilt);
  for(let i=0;i<115;i++){
   const a=rot+i*PI/64,u=cos(a)*r,v=sin(a)*r*.47;
   const px=x+dx*u-dy*v,py=y+dy*u+dx*v;
   if(i<3)star(px,py,3,pal[3]);
   else box(px,py,2,2,pal[i<26?2:i<89?1:0]);
  }
 }
 function burst(x,y,pal,age,power){
  if(age<0||age>680)return;
  const u=age/680,s=ease(u*2);
  for(let i=0;i<24;i++){
   const a=i*2.4+.24,dir=cos(a),d=power*(7+(i*37%54+18)*(s*.6+u*.4)),end=d+power*(1-u)*(i%4?8:35);
   const fall=60*u*u;
   c.globalAlpha=1-u*u;
   ray(x+dir*d,y+sin(a)*d+fall,x+dir*end,y+sin(a)*end+fall,i%4?2:3,pal[i%4]);
  }
  c.globalAlpha=1;
  if(u<.43)star(x,y,round(24*(1-u*2)),pal[3]);
 }
 function actor(id,x,s,pose,p){
  const side=id==='pan'?1:-1;
  c.save();
  c.translate(x,foot);
  c.scale(s*side,s);
  drawFighter(c,id,p>0?pose:'idle',clock,p);
  c.restore();
 }
 // Ground contact and pools of reflected light on the launch gantry.
 c.save();
 c.imageSmoothingEnabled=false;
 for(const [x,pal] of [[left,cyan],[right,rose]]){
  for(let j=0;j<7;j++){
   const w=round(scale*(31-j*j*.53));
   box(x-w,foot+j-5,w*2,2,'#08051d');
   if(j>1&&j%2===0)box(x-w+9,foot+j-4,w,1,pal[0]);
  }
 }
 const zp=.18*beat(280,770)+.19*beat(770,1080)+.16*beat(1110,2850)+.47*beat(2850,3730);
 const pp=.17*beat(1130,1530)+.253*beat(1530,1790)+.36*beat(2270,2500)+.217*beat(2500,2890);
 // Air displaced by the blade. The thin bright edge leads the shorter streaks.
 if(t>=1580&&t<=2300){
  c.globalAlpha=gate(1580,1800,1980,2300);
  for(let i=0;i<3;i++){
   const r=(44-i*3)*scale;
   for(let j=0;j<58;j++){
    const a=.04+(j+i*5)*.017;
    const x=bladeX-r*(1-cos(a)),y=bladeY+sin(a)*r;
    box(x,y,1+Math.floor((58-j)/11),3,cyan[i?i-1:2]);
   }
  }
  c.globalAlpha=1;
 }
 actor('pan',left,scale,'light',pp>=1?0:pp);
 actor('zoe',right,zScale,'special',zp>=1?0:zp);
 if(cast>0){
  c.globalAlpha=cast;
  orbit(palmX,palmY,32+catchOrb*17,-.71,rose,t*.005);
  orbit(palmX,palmY,31+catchOrb*12,.79,rose,-t*.004);
  c.globalAlpha=1;
 }
 // Zoe fires, Pan stops the shot at the tip of his saber, Zoe absorbs
 // the faster return. Hold the contact frame briefly before each recoil.
 if(t>=1110&&t<2530){
  const returning=t>=2040;
  const u=returning?clamp((t-2040)/470):clamp((1800-t)/690);
  const pal=returning?cyan:rose;
  // The two flanks are separated by the menu. Bend the shot into the
  // clear strip above the buttons, then loop it down to the other hand.
  function point(q){
   const edge=compact?0:ease(min(q,1-q)*7);
   const x=mix(bladeX+5,palmX,q);
   const path=mix(bladeY,palmY,q)+(returning?12:-12)*sin(PI*q);
   return [x,mix(path,lane,edge),edge];
  }
  const [x,y,edge]=point(u);
  for(let i=0;i<6;i++){
   const offset=i*5%11-5;
   let a=x,b=y+offset;
   for(let j=1;j<=10;j++){
    const q=clamp(u+(returning?-1:1)*j*(i%3+2)*.007);
    const [end,v]=point(q);
    ray(a,b,end,v+offset,1+i%2,pal[i%3]);
    a=end;b=v+offset;
   }
  }
  const r=round(10+impact*4-edge*4);
  disc(x,y,r+2,pal[0]);disc(x,y,r,pal[1]);disc(x-1,y-1,r-3,pal[2]);disc(x,y,r-6,pal[3]);
 }
 burst(bladeX+2,bladeY,cyan,t-1785,1);
 burst(palmX,palmY,rose,t-2500,.82);
 c.restore();
};
})();

// Only the home screen calls this painter. Fall back to the baked frame
// until the unoccupied dock loads, or when reduced motion is enabled.
window.coverFrame=(()=>{
 let surface,gantry,elapsed=0,previous=-Infinity,compact,lane,redraw=true;
 return (time)=>{
  if(!surface){
   surface=document.getElementById('clash');
   gantry=new Image();
   gantry.src='gantry.webp?v=pan1';
   new ResizeObserver(()=>redraw=true).observe(surface);
  }
  if(!gantry.naturalWidth||time-previous<40)return;
  if(redraw){
   const h=surface.clientHeight;
   if(!h)return;
   surface.width=Math.min(1024,Math.round(surface.clientWidth*360/h));
   compact=matchMedia('(max-aspect-ratio:11/10)').matches;
   if(!compact){
    const heading=document.querySelector('#home h1').getBoundingClientRect();
    const buttons=document.getElementById('modes').getBoundingClientRect();
    lane=Math.round(((heading.bottom+buttons.top)/2-surface.getBoundingClientRect().top)*360/h);
   }
   redraw=false;
  }
  // Pausing the menu for a match must not cause a jump in the exchange.
  if(time-previous<200)elapsed+=time-previous;
  previous=time;
  const c=surface.getContext('2d');
  c.imageSmoothingEnabled=false;
  c.drawImage(gantry,0,0,surface.width,360);
  drawCoverDuel(c,elapsed,compact,lane);
 };
})();
