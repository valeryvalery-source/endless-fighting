// Stage entrances and exhibition loops run on the combat clock.
(() => {
'use strict';
function stop(){sound.hush()}
function speak(id,muted){
 if(!muted)sound.phrase(I18n.cast.find(h=>h.id===id));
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
function entranceTrail(c,id,col,t,u,v){
 const fade=1-v;
 c.save();
 c.globalAlpha=fade;
 if(id==='leo'){
  // The royal standard unfolds as the regent brings his rifle up.
  const spread=round(46*sin(v*PI));
  for(const s of [-1,1])for(let j=0;j<5;j++){
   const reach=spread-4*j;
   if(reach<=0)break;
   for(let i=0;i<reach;i++)speck(c,s*(8+i),-87+j*4-i*.3,2,2,j===0?'#fff5b1':col);
  }
  if(spread>8)for(let i=-6;i<=6;i++)speck(c,i,-87+Math.abs(i)*.55,1,8-Math.abs(i),col);
 }else if(id==='tony'){
  // One heartbeat sweeps across the scan.
  for(let i=0;i<92;i++){
   const x=(t*5-i+280)%160-80;
   const y=-44+Math.max(0,5-Math.abs(x+17))*.9-Math.max(0,8-Math.abs(x+6))*3+Math.max(0,5-Math.abs(x-7))*2;
   c.globalAlpha=fade*(1-i/92);
   speck(c,x,y,2,4,col);speck(c,x,y+1,2,1,'#fff');
  }
 }else if(id==='seer'){
  const r=22+38*sin(u*PI);
  for(let i=0;i<42;i++){
   const a=i*.15+t*.036;
   const x=r*cos(a),y=-44+sin(a)*r*.66;
   speck(c,x,y,3,4,'#e42e27');speck(c,x+1,y,2,2,'#ffe391');
  }
  for(let i=0;i<16;i++){
   const age=(13*i+t)%24;
   speck(c,sin(17*i)*(17+age),-age*3,2,6-age*.19,i%2?col:'#ff4b35');
  }
 }else if(id==='leoni'){
  for(let i=0;i<20;i++){
   const x=-((i*53+t*7)%122);
   speck(c,x,-6-(i*37)%74,10+(i%4)*9,1,i%3?col:'#f9fcff');
  }
 }else if(id==='lily'){
  for(let i=0;i<21;i++){
   const age=(t+17*i)%42;
   const x=-age*(1-u)*3+sin(.2*t+i*3)*24,y=-age*.9-4;
   c.globalAlpha=fade*(1-age/42);
   const r=1+i%4;
   for(let j=0;j<12;j++)speck(c,x+r*cos(j*TAU/12),y+r*sin(j*TAU/12),1,1,j<7?col:'#dcfffc');
  }
 }else if(id==='james'&&v>0){
  for(const s of [-1,1])for(let j=0;j<15;j++){
   const x=s*(14+v*(52+j*7)),y=-sin(v*PI)*(4+((31*j)%40));
   speck(c,x,y,6,4,'#371d2f');speck(c,x,y,5,2,j%2?'#ca7636':col);
  }
  ring(c,112*Math.sqrt(v),-4,t*.08,0,col,94);
 }
 c.restore();
}
// The cable stays anchored above the stage. Retract its last links as
// the sailor lands and reclaims his hook.
function rappel(c,k,x,y,tilt){
 const {x:h,y:v}=feiHook(k,true);
 const handX=h*cos(tilt)-v*sin(tilt),handY=h*sin(tilt)+v*cos(tilt);
 const dx=72-x-handX,dy=-318-y-handY;
 const length=Math.hypot(dx,dy)*(1-clamp((k-16)/4));
 c.save();c.translate(handX,handY);c.rotate(Math.atan2(dy,dx));
 for(let j=0;j<length;j+=7){
  speck(c,j,-2,8,4,'#131636');
  speck(c,j,-1,7,2,'#7896b9');
  speck(c,j,-1,4,1,'#d6faff');
 }
 for(let i=0;i<5;i++){
  const r=9+i*3;
  speck(c,r,-3,2,6,i%2?'#764021':'#ffc943');
 }
 c.restore();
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
 case 'yang': x=-105*a*a;y=-74*a-32*b;pose='jump';tilt=.13*b;break;
 case 'leo': x=-133*a;pose='walk';landing='heavy';break;
 case 'tony': x=-98*a*a;y=-29*b;pose='guard';landing='special';break;
 case 'seer': x=-52*a;y=-101*a*a-18*b;pose='win';landing='special';break;
 case 'leoni': x=-229*a*a;pose='walk';ghost=true;landing='light';tilt=.2*b;break;
 case 'lily': x=-157*a;y=-89*b;pose='jump';tilt=-.26*b;landing='heavy';break;
 case 'james': x=-69*a;y=-224*(1-u*u);pose='jump';landing='guard';tilt=.19*b;break;
 case 'fei':
   x=-211*cos(u*PI*.5);y=Math.sqrt(276**2-(45-x)**2)-Math.sqrt(276**2-45**2);
   pose='special';tilt=.48*a;break;
 case 'zenith':x=-182*a;y=-78*b;pose='jump';tilt=.28*b;landing='light';ghost=true;break;
 case 'steve':x=-198*a*a;y=-9*b;pose=landing='ultimate';break;
 case 'jiahui':x=-202*a*a;y=-77*a-21*b;tilt=-.13*b;landing='heavy';break;
 }
 if(u===1){pose=v<1?landing:'idle';p=v}
 const burst=sin(v*PI);
 c.save();c.translate(round(f.x+f.face*x),round(f.y+y));c.scale(f.face,1);
 if(f.side&&f.mirror)c.filter='hue-rotate(140deg)';
 if(h.recruitTile!=null)entranceTrail(c,id,color,t,u,v);
 let state;
 if(id==='fei'&&v<1){
  const time=round(9+6*u+18*v);
  state={route:'L',variant:'hook',action:{time,tether:true}};
  if(time<20)rappel(c,time,x,y,tilt);
  if(v>0){
   c.globalAlpha=1-v;ring(c,83*Math.sqrt(v),-2,t*.04,0,color,54);c.globalAlpha=1;
  }
 }else if(id==='zenith'&&u===1&&v<1){
  const time=round(32*v);
  state={pose,route:'J',variant:'twirl',action:{time,def:{length:33,hits:[{start:11,reach:76}]}}};
  // The afterimage follows the hand-drawn weapon tip, including its
  // change in radius as the staff is drawn back.
  let prev;
  for(let i=Math.min(time,6);i>=0;i--){
   const [tip]=staffTips(state,time-i);
   if(!tip)continue;
   if(prev){
    const n=13-2*i;
    c.globalAlpha=1-i*.15;
    c.beginPath();c.moveTo(prev.x,prev.y);c.lineTo(tip.x,tip.y);
    c.strokeStyle='#8c143f';c.lineWidth=n*.6;c.stroke();
    c.strokeStyle=i?'#ff626a':'#fff6c4';c.lineWidth=n*.32;c.stroke();
   }
   prev=tip;
  }
  c.globalAlpha=1;
 }else if(id==='steve'&&v<1){
  // Let the shaker coast free between his throw and catch. The
  // turquoise drops follow in an arc and fall back into the pour.
  const time=round((u*38+v*33)*99/71);
  state={pose,route:'U',variant:'cocktails',action:{time}};
  if(time>=24&&time<83){
   const k=(time-24)/59;
   for(let i=0;i<9;i++){
    const q=k-.018*i;
    if(q<=0)continue;
    const spray=(i%3-1)*sin(PI*q)*7;
    speck(c,24-2*q+165*q*(1-q)+spray,-87+27*q-238*q*(1-q)-spray,3,3,i%2?color:'#fff');
   }
   drawShaker(c,24-2*k+165*k*(1-k),-87+27*k-238*k*(1-k),TAU*3*k-PI/2,t);
  }
 }else if(id==='jiahui'&&v<1){
  // The thrusters leave small broken rings as the hovering disc brakes.
  for(let i=0;i<3;i++){
   const age=(t+7*i)%21;
   c.globalAlpha=(1-age/21)*(1-v);
   ring(c,16+age,-13+age*.74,t*.08,tilt,i===1?color:'#77faff',30);
  }
  c.globalAlpha=1;
 }else if(id==='scarlett7'||id==='zoe'){
  for(const n of [-1,1])ring(c,48+burst*21,-49,t*.046*n,(id==='zoe'?0.25:1.04)*n,color);
 }else if(id==='jessie'||id==='x'){
  c.globalAlpha=clamp((1-v)*1.6);
  ring(c,57,-43,t*.1,id==='x'?1.55:1.17,color,80);
  ring(c,51,-43,-t*.1,id==='x'?1.55:1.17,'#f5ffff',56);
  c.globalAlpha=1;
 }else if(id==='sample'){
  for(let i=0;i<3;i++)speck(c,36+i*4,-47-i*5,13+i*12,1,i===1?'white':color);
 }else if(id==='yang'){
  // Two threads separate on landing, leaving falling rose petals behind.
  c.globalAlpha=1-v;
  for(const s of [-1,1])ring(c,45+34*burst,-42,s*.05*t,s*(.64+v),s<0?'#ff446b':color,64);
  for(let i=0;i<16;i++){
   const dx=sin(i*4.72+t*.06)*57,dy=(i*47+t*1.7)%108-108;
   speck(c,dx,dy,3,2,i%3?'#d51f55':color);
   speck(c,dx+1,dy-1,2,1,i%3?'#ff9cac':'#fff');
  }
  c.globalAlpha=1;
 }
 if(ghost&&u<1)for(let i=3;i>=1;i--){
  c.save();c.translate(-12*i,0);c.globalAlpha=.13*(4-i)*b;drawFighter(c,id,pose,t-i*2,p);c.restore();
 }
 if((id==='x'||id==='leoni')&&u<.69)c.globalAlpha=clamp(Math.abs(u-.46)*4);
 c.save();c.rotate(tilt);
 drawFighter(c,id,pose,t,p,state);c.restore();
 if(burst>0){
  const count=id==='nikolaos'||id==='james'?38:18;
  for(let i=0;i<count;i++){
   const q=i*7.91+h.i,dx=sin(q)*(11+v*64),dy=-(7+(i%7)*6)*burst;
   c.globalAlpha=1-v;
   speck(c,dx,dy,i%3+2,i%2+2,i%4?color:'#fff');
  }
  if(id==='river'||id==='lee'||id==='lily')ring(c,52*burst,-4,t*.06,0,color);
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
  const other=opts.link?'pan':h.id==='pan'?'x':'pan';
  const d=this.duel=new Duel(h.id,other,0);
  const [a,b]=d.fighters;
  if((opts.ruler||this.showRuler)&&h.id==='sample')a.rulerMode=true;
  a.x=218;b.x=a.x+(opts.combo?44:opts.gap||91);a.energy=100;
  if(opts.link){
    b.x=a.x+LinkReplays[h.id][0];
    if(h.id==='nikolaos')a.ammo-=4;
    if(h.id==='tony')a.hp-=30;
    this.linked=false;
  }
  this.fx=new BattleFX([h.color,'#819bff']);this.t=-1;
 }
 render(tick){
  const {opts,canvas,context:c,h}=this;
  const w=canvas.width,H=canvas.height;
  const period=opts.period||178;
  tick=Math.max(0,Math.floor(tick));
  const ruler=!!(opts.alternate&&Math.floor(tick/period)%2);
  tick%=period;
  if(tick===this.t&&ruler===this.showRuler)return;
  if(this.t<0||tick<this.t||ruler!==this.showRuler){
   this.showRuler=ruler;
   this.reset();
  }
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
   const events=opts.link?d.step(...linkInputs(h.id,n-17)):d.step(inputs,{});
   if(opts.link&&events.some(e=>e.type==='link'))this.linked=true;
   this.fx.update(d,events);
  }
  c.clearRect(0,0,w,H);c.save();
  c.imageSmoothingEnabled=false;
  if(opts.flip){c.translate(w,0);c.scale(-1,1)}
  // Frame the launch apex and the knockback together, even on the 292 px pad.
  const center=combo?(a.x+b.x)/2:a.x;
  const y=H-(combo?13:9);
  // Leave room above the shoulders for the entire two-handed wind-up.
  const height=h.id==='x'?166:101;
  const scale=combo?Math.min(1,y/(303-a.y+height),y/(303-b.y+101),w/(Math.abs(a.x-b.x)+112)):Math.min(1,y/height);
  c.translate(round(w*(combo?.5:(opts.center||.375))-scale*center),round(y-303*scale));
  c.scale(scale,scale);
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
window.opening={entry,speak,stop};
})();
