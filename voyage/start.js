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
const stopIcon='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 2h4v12H3zm6 0h4v12H9z"/></svg>';
const replayIcon='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M6 2h6v2h2v2h1v5h-2v2h-2v1H5v-2H3v-2h3v1h5V9h1V6h-2V5H6v2H4V6H3V5H1V4h2V3h1V2h2z"/></svg>';
const playIcon='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 2v12h2v-1h2v-2h2v-1h2V9h2V7h-2V6h-2V5H8V3H6V2z"/></svg>';
window.StarTitle=class StarTitle{
 constructor({root,onExit,onLanguage,get,titleState}){
  this.root=root;this.onExit=onExit;this.onLanguage=onLanguage;
  this.reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  this.gameAudio=get('muted','0')!=='1';
  this.audio=titleState?.audio??false;
  this.running=titleState?.running??!this.reduced;
  this.elapsed=titleState?.elapsed??0;
  this.last=null;this.paintFrame=-1;
  root.className='star-title';
  root.innerHTML='<div class="st-frame"><canvas width="640" height="360" aria-hidden="true" class="st-background"></canvas>'+
   '<h1><canvas width="202" height="42" aria-label="ENDLESS"></canvas><span>'+pick('无　垠','F I G H T I N G')+'</span></h1></div>'+
   '<div class="st-tools"><button data-start="audio"></button><button data-start="reel"></button>'+
   '<button class="st-lang" data-start="lang" title="'+pick('Switch to English','切换为中文')+'">'+pick('EN','中文')+'</button></div>'+
   '<button data-start="play" class="st-play"><b>'+pick('开始游戏','PRESS START')+'</b></button>'+
   '<div class="st-progress" aria-hidden="true"></div>';
  this.ctx=root.querySelector('.st-background').getContext('2d');
  this.bar=root.querySelector('.st-progress');
  this.stage=sky(640,360).bg;
  root.querySelector('h1 canvas').getContext('2d').drawImage(document.getElementById('title'),0,0);
  root.onclick=e=>this.activate(e.target.closest('[data-start]')?.dataset.start||'play');
  this.visibility=()=>{this.last=null;this.mix()};
  document.addEventListener('visibilitychange',this.visibility);
  this.tools();this.mix();this.frame(0);
 }
 snapshot(){return {running:this.running,audio:this.audio,elapsed:this.elapsed}}
 tools(){
  const label=(name,content,title)=>{
   const el=this.root.querySelector('[data-start='+name+']');
   el.innerHTML=content;el.setAttribute('aria-label',title);el.title=title;
  };
  const done=this.elapsed>=EndlessTrailer.duration;
  label('reel',done?replayIcon:this.running?stopIcon:playIcon,done?pick('重播宣传片','Replay trailer'):
    this.running?pick('暂停宣传片','Pause trailer'):pick('播放宣传片','Play trailer'));
  label('audio',icon(this.audio?'sound':'mute'),this.audio?pick('关闭声音','Mute trailer'):pick('开启声音','Unmute trailer'));
 }
 mix(){
  if(this.starting)return;
  if(this.audio&&this.running&&!document.hidden){
   sound.enable(true);sound.unlock();sound.scene('menu');
  }else sound.scene('off');
 }
 key(code){
  if(this.starting)return true;
  if(code==='KeyL')this.activate('lang');
  else if(code==='KeyM')this.activate('audio');
  else if(code==='KeyP')this.activate('reel');
  else if(code==='KeyJ')this.activate('play');
  else if(['Enter','Space','NumpadEnter'].includes(code)){
   const focus=document.activeElement;
   this.activate(this.root.contains(focus)&&focus.dataset.start||'play');
  }else return false;
  return true;
 }
 activate(action){
  if(this.starting)return;
  if(action==='lang'){this.onLanguage();return}
  if(action==='reel'||action==='audio'){
   if(action==='audio')this.audio=!this.audio;
   else{
    if(this.elapsed>=EndlessTrailer.duration){this.elapsed=0;EndlessTrailer.reset()}
    this.running=!this.running;this.last=null;
   }
   this.tools();this.mix();return;
  }
  this.starting=true;
  sound.enable(this.gameAudio);sound.unlock();sound.play('beacon');
  this.root.classList.add('st-launch');
  this.timer=setTimeout(()=>this.onExit(),this.reduced?0:410);
 }
 leave(){
  clearTimeout(this.timer);
  document.removeEventListener('visibilitychange',this.visibility);
  this.root.onclick=null;EndlessTrailer.reset();
  sound.enable(this.gameAudio);sound.scene('menu');
 }
 frame(ms){
  if(document.hidden||this.starting)return;
  if(!ms&&this.reduced&&this.running)ms=performance.now();
  const reel=EndlessTrailer;
  // A cold cache must not consume the opening shot. A failed image still
  // leaves the logo, the controls and the playable game available.
  const ready=reel.assets.every(img=>img.complete);
  if(!ready&&reel.assets[0].complete&&!this.artReady){this.artReady=true;this.paintFrame=-1}
  if(this.ready!==ready){this.ready=ready;this.paintFrame=-1;this.last=null}
  if(this.running&&ready&&ms){
   if(this.last!==null)this.elapsed=min(reel.duration,this.elapsed+max(0,ms-this.last)*.06);
   this.last=ms;
   if(this.elapsed>=reel.duration-1e-6){
    this.elapsed=reel.duration;this.running=false;this.tools();this.mix();
   }
  }
  const f=floor(this.elapsed+1e-6);
  if(this.paintFrame===f)return;
  const old=this.paintFrame;this.paintFrame=f;
  try{
   const shot=reel.draw(this.ctx,f,this.stage,this.audio&&this.running);
   this.root.classList.toggle('st-action',shot.id!=='title');
   if(this.audio&&this.running&&old>=0&&f>old&&f-old<8){
    if(shot.frame<f-old)sound.play('move');
    else if(shot.id==='flight'&&[181,191,202].some(k=>shot.frame>=k&&shot.frame-k<f-old)||
            shot.id==='tank'&&[27,68].some(k=>shot.frame>=k&&shot.frame-k<f-old))sound.play('hit');
   }
  }catch(err){
   // An optional reel must never trap the user ahead of recruitment.
   console.error('Endless title reel',err);
   this.elapsed=reel.duration;this.running=false;
   this.root.classList.remove('st-action');
   this.ctx.setTransform(1,0,0,1,0,0);this.ctx.drawImage(this.stage,0,0);
   this.paintFrame=reel.duration;this.tools();this.mix();
  }
  this.bar.style.transform='scaleX('+this.elapsed/reel.duration+')';
 }
};
})();
