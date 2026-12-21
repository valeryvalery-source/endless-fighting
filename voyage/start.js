// White-hole observatory. Rasterize the distant skyline only when the viewport changes.
(() => {
'use strict';
const {sin,cos,sqrt,floor,round,abs,min,max,PI}=Math;
const {pick}=I18n;
function paint(c){
 const box=(color,x,y,w=1,h=1)=>{c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))};
 const line=(color,x,y,x2,y2,r=1)=>{
  const n=Math.ceil(max(abs(x-x2),abs(y-y2)))||1;
  for(let i=0;i<=n;i++)box(color,x+(x2-x)*i/n,y+(y2-y)*i/n,r,r);
 };
 const disk=(col,x,y,r)=>{
  for(let j=-r;j<=r;j++){const a=round(sqrt(r*r-j*j));box(col,x-a,y+j,a*2+1)}
 };
 return {box,line,disk};
}
const dark='#100e2a',near='#211737';
function sky(w,h){
 const bg=document.createElement('canvas');
 bg.width=w;bg.height=h;
 const c=bg.getContext('2d'),{box,line,disk}=paint(c),stars=[];
 let seed=741;
 const rnd=n=>floor((seed=seed*16807%2147483647)/2147483647*n);
 const mid=w/2,wet=round(h*.743),r=round(h*.19),cx=round(mid-.052*w),cy=round(wet-.41*r);
 // The two halves of the accretion disc are occulted by the planet.
 const gradient=c.createLinearGradient(0,0,0,wet);
 for(const [pos,col] of [[0,'#090625'],[.25,'#211557'],[.52,'#513684'],[.69,'#a54c9b'],[.84,'#ff735e'],[.96,'#ffbc66'],[1,'#feefd0']])gradient.addColorStop(pos,col);
 box(gradient,0,0,w,h);
 for(let i=0;i<w*.86;i++){
  const x=rnd(w),y=rnd(wet*.76);
  box(['#ddc6ff','#8e8ad1','#6d579d','#ffd6d6','#a6ccff'][i%5],x,y);
  if(i%8===0)stars.push([x,y]);
 }
 for(let n=0;n<84;n++){
  const y=round(h*(.31+.39*rnd(100)/100)),x=rnd(w);
  const col=y/h<.51?'#9653ae33':'#ff938263',L=rnd(w*.22)+8;
  for(let j=0;j<23;j++){
   const x2=x+rnd(L)-L/2;
   box(col,x2,y+rnd(5)-abs(x2-x)*.04,rnd(L*.4)+1);
  }
 }
 const halo=c.createRadialGradient(cx,cy,0,cx,cy,r*2.6);
 halo.addColorStop(0,'#fffac5');halo.addColorStop(.35,'#ffd378d9');halo.addColorStop(.58,'#ff843955');halo.addColorStop(1,'#fe323300');
 box(halo,0,0,w,wet);
 const ring=front=>{
  for(let x=0;x<w;x++){
   const a=(x-cx)/r;
   for(let k=0;k<16;k++){
    const z=(k/16)*2+1.02,b=z*z-a*a;
    if(b<0)continue;
    const y=cy-r*(a*.184+(front?-1:1)*.118*sqrt(b));
    const col=['#fee1b1','#fffae8','#ffdb76','#ffc46b','#ff4e6c99','#ffdb95','#ffd989','#ff916d','#ffc079','#ffdfa244','#ff996b66','#fff1bc55','#ffc27044','#ffe0ac22','#ffbba838','#ffb58415'][k];
    box(col,x,y);
   }
  }
 };
 ring(false);
 for(const [d,col] of [[4,'#ffb965'],[3,'#ffdc82'],[2,'#fff0ad'],[1,'#fff9c9'],[0,'#fffbe2']])disk(col,cx,cy,r+d);
 for(let n=0;n<24;n++){
  const y=rnd(r*2)-r,l=round(sqrt(r*r-y*y));
  box('#ffdca177',cx-l,cy+y,rnd(2*l));
 }
 ring(true);
 for(let i=0;i<80;i++){
  const y=rnd(r)+cy-r*.48,x=rnd(w);
  if(abs(x-cx)>r*.5)box('#fa6d6477',x,y,rnd(47)+5,1);
 }
 // Littoral megacity. A few tall spires make gaps in the glowing horizon.
 for(let tier=0;tier<3;tier++){
  const color=['#c35a73','#81406a','#442959'][tier];
  for(let x=0;x<w;){
   const d=abs(x-cx)/mid,b=rnd(6)+2;
   const n=rnd(14)+2+round(d*9)+round((1+cos(x*.117+tier*.4))*d*8);
   const y=wet-n-(rnd(8)===0?rnd(38)*d:0)+tier*5;
   if(d>.07+tier*.06){
    box(color,x,y,b,wet-y);
    if(rnd(3)===0){box(color,x+1,y-4,b/2,6);box(color,x+1,y-9,1,8);box('#ffcb8b',x+1,y-9)}
    for(let j=0;j<n*.34;j++)box(rnd(3)?'#ff866c':'#ffe69e',x+rnd(b-1),y+1+rnd(max(1,wet-y)));
   }
   x+=b+rnd(2);
  }
 }
 for(let j=0;j<5;j++){
  const x=round(w*[.064,.17,.27,.84,.95][j]),y=round(h*[.363,.51,.582,.48,.31][j]),b=4+j%2;
  box('#38204d',x-b,y,2*b,wet-y);
  box('#452252',x-b-3,y+10,2*b+6,6);
  box('#ff9064',x-b+2,y+1,1,wet-y);
  box('#261940',x-1,y-22,2,23);
  box('#ffd088',x-1,y-23,2,2);
  for(let u=y+9;u<wet;u+=9)box('#52305b',x-b-1,u,b*2+2,2);
  if(j===0||j===4)line('#392250',x,y+12,x+(j?-42:42),wet);
 }
 for(let y=wet;y<h;y++){
  box(y>h*.8?'#3a2859':'#7a4073',0,y,w);
  for(let k=0;k<w/6;k++){
   const x=rnd(w),b=abs(x-cx)<rnd(54)+6;
   box(b?['#ffbc66','#f8785f','#ffecaa'][rnd(3)]:['#593361','#b95574','#462956','#432054'][rnd(4)],x,y,1+rnd(11));
  }
 }
 // Abandoned rail yard overlooking the bay.
 const floorY=round(h*.81);
 for(let x=0;x<w;x+=7){
  const dy=round(16+6*sin(x*.044))+rnd(9);
  box(near,x,floorY+dy,9,h);
  box('#70335a',x,floorY+dy,8,2);
  if(!rnd(4))line(dark,x,floorY+dy,x-5,floorY+dy-5-rnd(9),2);
 }
 box(dark,0,floorY+27,w,h);
 const px=round(mid+min(w*.237,h*.325));
 for(let i=-1;i<6;i++){
  const x=px-24+i*30,y=floorY+max(0,abs(i)-1)*3+rnd(2);
  box(dark,x,y,38,37);box('#843751',x+1,y,31,2);box('#e0725b',x+1,y,19);
  box(near,x+2,y+4,20,7);
  box('#452248',x+4,y+4,8);
  if(i===-1)line(dark,x+2,y+3,x+39,y+26,5);
 }
 for(let i=0;i<w;i+=27){
  if(abs(i-mid)<w*.28)continue;
  const y=floorY+rnd(16);
  box(dark,i,y,29,h-y);
  box('#4b2459',i,y+2,24,2);
 }
 return {bg,stars,px,py:floorY+1,wet,cx};
}
function traveler(c,x,y,t){
 const {box,line,disk}=paint(c);
 c.save();c.translate(x,y);
 // Shoulder blade and boots, lit only on the side facing the city.
 for(let k=0;k<7;k++)line(k===0?'#ffb168':dark,-9+k,-26,15+k,-4,2);
 line('#572845',-3,-24,18,-5);
 line('#241831',-8,-31,-16,-38,3);
 line('#ffb56c',-7,-33,-14,-40);
 line(dark,-7,-24,1,-33,3);
 line(dark,-3,-14,-7,-2,5);line(dark,1,-15,6,-2,5);
 box(dark,-10,-1,8,3);box(dark,5,-1,8,3);
 box('#fc8b58',-7,-8,1,6);box('#6e3144',0,-10,3,1);
 box(dark,-6,-27,14,14);box(dark,-8,-27,16,6);box(dark,-8,-19,3,9);
 disk(dark,0,-33,5);box(dark,-5,-34,9,7);box(dark,4,-33,2,6);
 for(let i=0;i<6;i++)line(dark,-6+i*2,-37-i%3,-3+i*2,-34,2);
 box('#ffc568',-6,-35,1,4);box('#de6848',-6,-34,2,1);box('#ee7952',-9,-26,2,7);
 box('#54203e',-6,-16,13,2);box('#6e2c4b',4,-23,3,5);
 for(let i=-5;i<39;i++){
  const z=max(0,i-3)/36,d=round(-29-z*(6+sin(t*4-i*.25)*5));
  box('#8d1738',i,d,1,5-z*4);box('#fa3329',i,d-1,1,3-z);box('#ff9b4d',i,d-1);
 }
 c.restore();
}
window.StarTitle=class StarTitle{
 constructor({root,onExit,onLanguage}){
  this.root=root;this.onExit=onExit;this.onLanguage=onLanguage;
  root.className='star-title';
  root.innerHTML='<canvas class="st-background"></canvas><button class="st-lang" data-start="lang">'+pick('EN','中文')+'</button>'+
   '<h1><canvas width="202" height="42" aria-label="ENDLESS"></canvas><span>'+pick('无　垠','F I G H T I N G')+'</span></h1>'+
   '<button data-start="play" class="st-play"><b>'+pick('开始游戏','PRESS START')+'</b></button>';
  this.el=root.firstChild;
  root.querySelector('h1 canvas').getContext('2d').drawImage(document.getElementById('title'),0,0);
  root.onclick=e=>{if(e.target.closest('.st-lang'))this.key('KeyL');else this.key('KeyJ')};
  this.frame(0);
 }
 key(code){
  if(this.starting)return true;
  if(code==='KeyL'){this.onLanguage();return true}
  if(!['Enter','Space','NumpadEnter','KeyJ'].includes(code))return false;
  if(code!=='KeyJ'&&document.activeElement===this.root.querySelector('.st-lang')){this.onLanguage();return true}
  sound.unlock();sound.play('beacon');this.starting=true;
  this.root.classList.add('st-launch');
  this.timer=setTimeout(()=>this.onExit(),this.reduced?0:480);
  return true;
 }
 leave(){clearTimeout(this.timer)}
 frame(ms){
  const {el}=this,h=270,w=max(1,round(h*el.clientWidth/(el.clientHeight||h)));
  if(!this.stage||el.width!==w){
   el.width=w;el.height=h;this.stage=sky(w,h);
  }else if(ms===this.last||ms-this.last<32)return;
  this.last=ms;this.reduced=!ms&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  const c=el.getContext('2d'),{box,line}=paint(c),t=ms*.001;
  const {bg,stars,px,py,wet,cx}=this.stage;
  c.drawImage(bg,0,0);
  for(const [i,[x,y]] of stars.entries()){
   if(sin(i*11+t*2)>.89){box('#fffbf4',x-1,y,3);box('#fffbf4',x,y-1,1,3)}
  }
  for(let i=0;i<4;i++){
   const x=((t*.072+i*.33)%1)*(w+120)-40,y=(.54-i*.095)*h-x*.14;
   line('#ffdcdd66',x,y,x+29,y-5);
   line('#fff4cb',x,y,x+10,y-2);box('#ffffff',x,y,2,2);
  }
  for(let i=0;i<34;i++)box('#ffe999',cx-31+((i*37+floor(t*7))%58),wet+1+i%12,i%6+1);
  traveler(c,px,py,t);
  for(let i=0;i<36;i++){
   const x=(i*47+t*14)%w,y=py+14-((i*29+t*10)%47)+sin(t*2+i)*3;
   box(i%3?'#ffb063':'#ff763f',x,y,1+i%2);
  }
 }
};
})();
