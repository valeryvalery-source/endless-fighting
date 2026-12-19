// Stage entrances and voiced exhibition loops run on the same clock as combat.
(() => {
'use strict';
const files=['round1.wav','round2.wav','round3.wav','fight.wav'];
const lines={
 pan:'line-pan.wav', zoe:'line-zoe.wav', river:'line-river.wav',
 x:'line-x.wav', lee:'line-lee.wav', sample:'line-sample.wav',
 jessie:'line-jessie.wav', scarlett7:'line-scarlett7.wav', nikolaos:'line-nikolaos.wav'
};
const voices=new Map();
let voice=null;
function load(id){
 if(!voices.has(id))voices.set(id,new Audio(typeof id==='number'?files[id]:lines[id]));
 return voices.get(id);
}
function stop(){if(voice){voice.pause();voice=null}}
function speak(id,muted){
 stop();if(muted)return;
 voice=load(id);voice.currentTime=0;voice.volume=typeof id==='number'?.9:.88;
 voice.play().catch(()=>{});
}
const clamp=u=>Math.max(0,Math.min(1,u));
const {sin,cos,PI,round}=Math,TAU=2*PI;
function speck(c,x,y,w,h,color){
 c.fillStyle=color;c.fillRect(round(x),round(y),w,h);
}
function ring(c,r,y,t,angle,color,count=44){
 const co=cos(angle),si=sin(angle);
 for(let i=0;i<count;i++){
  const a=i*TAU/count+t,x=r*cos(a),v=r*.25*sin(a);
  speck(c,x*co-v*si,y+x*si+v*co,i%11?2:4,i%11?1:3,i%11?color:'#fff');
 }
}
// Stunts are in local space, so a mirrored match still enters toward center.
function entry(c,h,f,t) {
 const u=clamp((t-3*f.side)/38),a=1-u,b=sin(u*PI),v=clamp((t-38-3*f.side)/33);
 const {id,color}=h;
 let x=0,y=0,pose='idle',p=u,landing='special',ghost=false,tilt=0;
 switch(id) {
 case 'pan': x=-235*a*a;y=-9*b;pose='walk';ghost=true;break;
 case 'zoe': x=-90*a*a;y=-98*a-13*b;pose='win';landing='ultimate';break;
 case 'river': x=-169*a*a;pose='guard';landing='heavy';tilt=-.19*b;break;
 case 'sample': x=-128*a;y=-55*b;pose='jump';break;
 case 'jessie': x=-100*a*a;y=-80*b;pose='jump';tilt=-.16*b;landing='heavy';break;
 case 'lee': x=-206*a;y=-117*b;pose='jump';tilt=.44*b;landing='light';ghost=true;break;
 case 'nikolaos': y=-220*(1-u*u);x=-19*a;pose='jump';landing='guard';break;
 case 'scarlett7': x=-40*a;y=-118*a*a-15*b;landing='win';break;
 case 'x': x=-145*(1-clamp((u-.38)*5));y=-9*b;ghost=true;break;
 }
 if(u===1){pose=v<1?landing:'idle';p=v}
 const burst=sin(v*PI);
 c.save();c.translate(round(f.x+f.face*x),round(f.y+y));c.scale(f.face,1);
 if(f.side&&f.mirror)c.filter='hue-rotate(140deg)';
 if(id==='scarlett7'||id==='zoe'){
  for(const n of [-1,1])ring(c,48+burst*21,-49,t*.046*n,(id==='zoe'?0.25:1.04)*n,color);
 }else if(id==='jessie'||id==='x'){
  c.globalAlpha=clamp((1-v)*1.6);
  ring(c,57,-43,t*.1,id==='x'?1.55:1.17,color,80);
  ring(c,51,-43,-t*.1,id==='x'?1.55:1.17,'#f5ffff',56);
  c.globalAlpha=1;
 }else if(id==='sample'){
  for(let i=0;i<3;i++)speck(c,36+i*4,-47-i*5,13+i*12,1,i===1?'white':color);
 }
 if(ghost&&u<1)for(let i=3;i>=1;i--){
  c.save();c.translate(-12*i,0);c.globalAlpha=.13*(4-i)*b;drawFighter(c,id,pose,t-i*2,p);c.restore();
 }
 if(id==='x'&&u<.69)c.globalAlpha=clamp(Math.abs(u-.46)*4);
 c.save();c.rotate(tilt);
 drawFighter(c,id,pose,t,p);c.restore();
 if(burst>0){
  const count=id==='nikolaos'?38:18;
  for(let i=0;i<count;i++){
   const q=i*7.91+h.i,dx=sin(q)*(11+v*64),dy=-(7+(i%7)*6)*burst;
   c.globalAlpha=1-v;
   speck(c,dx,dy,i%3+2,i%2+2,i%4?color:'#fff');
  }
  if(id==='river'||id==='lee')ring(c,52*burst,-4,t*.06,0,color);
  if(id==='nikolaos')for(let i=0;i<4;i++)speck(c,-19-14*i,-i*5,9,2,color);
 }
 c.restore();
}

// Run actual duel inputs, never a recorded movie. A sparring partner is
// rendered in the combo lab and hidden for the solo signature displays.
const command={J:'light',K:'heavy',L:'special',U:'ultimate'};
class Exhibition{
 constructor(canvas,h,opts={}){
  this.canvas=canvas;this.h=h;this.opts=opts;
  this.context=canvas.getContext('2d');this.t=-1;
 }
 reset(){
  const {h,opts}=this;
  const other=h.id==='pan'?'x':'pan';
  const d=this.duel=new Duel(h.id,other,0);
  const [a,b]=d.fighters;
  a.x=218;b.x=a.x+(opts.combo?44:opts.gap||91);a.energy=100;
  this.fx=new BattleFX([h.color,'#819bff']);this.t=-1;
 }
 render(tick){
  const {opts,canvas,context:c,h}=this;
  const w=canvas.width,H=canvas.height;
  tick=Math.max(0,Math.floor(tick))%(opts.period||178);
  if(tick===this.t)return;
  if(this.t<0||tick<this.t)this.reset();
  const d=this.duel,[a,b]=d.fighters,combo=opts.combo;
  while(this.t<tick){
   const n=++this.t,inputs={};
   if(opts.commands){
    const key=opts.commands.get(n);
    if(key)inputs[command[key]]=true;
   }else if(combo){
    const idx=(n-17)/10;
    if(Number.isInteger(idx)&&combo[idx])inputs[command[combo[idx]]]=true;
   }else {
    if(n===(opts.at??29))inputs[opts.move||'special']=true;
    if(opts.follow&&n===106)inputs.heavy=true;
   }
   const events=d.step(inputs,{});
   this.fx.update(d,events);
  }
  c.clearRect(0,0,w,H);c.save();
  c.imageSmoothingEnabled=false;
  if(opts.flip){c.translate(w,0);c.scale(-1,1)}
  const center=combo?Math.max(a.x+28,Math.min((a.x+b.x)/2,a.x+w*.21)):a.x;
  const y=H-(combo?16:9);
  c.translate(round(w*(combo?.5:(opts.center||.375))-center),y-303);
  for(const f of combo?[a,b]:[a]){
   const x=round(f.x);
   c.fillStyle='#03051fb0';c.beginPath();c.ellipse(x,304,31,5,0,0,TAU);c.fill();
   if(!combo){
    c.globalAlpha=.56;
    for(let j=0;j<32;j++)speck(c,x+44*cos(j*TAU/32+tick*.022),304+6*sin(j*TAU/32+tick*.022),3,1,h.color);
    c.globalAlpha=1;
   }
  }
  this.fx.draw(c,d,false);
  for(const f of combo?[b,a]:[a]){
    c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
    if(f===b)c.globalAlpha=.58;
    drawFighter(c,f.id,f.pose,tick,f.progress,f);c.restore();
  }
  this.fx.draw(c,d,true);c.restore();
 }
}
window.Exhibition=Exhibition;
window.opening={entry,speak,stop,load,
 pause(){if(voice)voice.pause()},
 resume(){if(voice&&!voice.ended)voice.play().catch(()=>{})}
};
})();