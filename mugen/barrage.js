// A fixed-step air corridor. World units are native pixels, including the 2px core.
// The two cabinet modes and solo Arcade share the flight, not their rewards.
(()=>{
'use strict';
const limit=(x,a,b)=>Math.max(a,Math.min(b,x)),tau=Math.PI*2;
const duration=24*60, cooldown=108;
const cyan='#5cfbff',amber='#ffcb48',pink='#ff4876';
class Flight {
 constructor({level=1,seed=0},portrait=false){
   this.f=0;this.hp=3;this.graze=0;this.done=false;
   this.phase=(seed%113+level*7)*tau/113;
   this.heat=Math.min(6,Math.max(0,level-1));
   this.intro=level<3;
   this.shots=[];this.aid=[];this.fx=[];this.gates=[];this.drones=[];
   this.ship={x:200,y:207,lean:0,inv:0,dash:0,cd:0,vx:0,vy:0};
   this.w=400;this.h=264;this.resize(portrait);
   this.formation();
 }
 resize(portrait){
   const w=portrait?288:400,h=portrait?344:264;
   if(w===this.w)return;
   const sx=w/this.w,sy=h/this.h;
   for(const a of [this.ship,...this.shots,...this.fx,...this.aid]){
     a.x*=sx;a.y*=sy;
     a.vx*=sx;a.vy*=sy;
   }
   for(const g of this.gates)g.center*=sx;
   this.w=w;this.h=h;
 }
 // Three eight-second movements: interceptors, spiral, then closing shutters.
 formation(){
   const {w,f,phase}=this,t=f%480,p=Math.floor(f/480);
   const y=38-Math.max(0,36-t,t-444)*2;
   const drone=(type,u,v,i,cycle,offset)=>{
     const next=(cycle-(t+offset)%cycle)%cycle;
     this.drones.push({type,x:u*w,y:v,i,fire:!next&&t>=36&&t<430,
      charge:t<24||t>=430?0:next<24?1-next/24:0});
   };
   this.drones.length=0;
   if(p!==1){
     for(const i of [-1,1]){
       const u=.5+i*(.258+.116*Math.cos(t*.019+phase));
       drone(0,u,y+9*Math.sin(i*2+.03*t),i,(p===0?67:91)-this.heat*2+(this.intro?16:0),i===1?29:0);
     }
   }
   if(p)drone(p===1?2:1,.5+.19*Math.sin(t*.015+phase),y,0,(p===1?18:54)-this.heat*(p===1?1:2)+(this.intro?5:0),0);
 }
 shot(x,y,angle,speed,type=0){
   this.shots.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,r:type===2?4:3,type});
 }
 release(d){
   const {x,y,i}=d,p=Math.floor(this.f/480),v=(1.43+this.heat*.06)*(this.h/264)**.6*(this.intro?.85:1);
   if(i){
     const a=Math.atan2(this.ship.y-y,this.ship.x-x);
     const arc=this.intro?2:3;
     for(let n=-arc;n<=arc;n++)this.shot(x,y,a+n*(this.intro?.27:.21),v,0);
   }else if(p===1){
     const a=this.f*.012+this.phase;
     const arms=this.intro?8:10;
     for(let n=0;n<arms;n++)this.shot(x,y,a+n*tau/arms,v*.86,n%2);
   }else{
     for(let n=0;n<=10;n++)this.shot(x,y,.22+n*.27,v*.89,1);
   }
   this.burst(d,4,amber);this.cue?.('move');
 }
 burst(o,n,color){
   for(let i=0;i<n;i++){
     const a=tau*i/n+this.f,v=.65+i%5*.56;
     this.fx.push({x:o.x,y:o.y,vx:v*Math.cos(a),vy:v*Math.sin(a),life:11+i%9,color});
   }
 }
 step(dx=0,dy=0,focus=false,dodge=false){
   if(this.done)return;
   const s=this.ship,frame=++this.f,{w,h}=this;
   for(const k of ['cd','dash','inv'])if(s[k])s[k]--;
   const length=Math.hypot(dx,dy),speed=focus?1.28:2.76;
   if(dodge&&!s.cd){
     s.cd=cooldown;s.inv=24;s.dash=8;
     s.vx=length?dx/length*5:0;s.vy=length?dy/length*5:0;
     this.cue?.('blink');this.burst(s,16,cyan);
   }
   s.x=limit(s.x+(s.dash?s.vx:dx/Math.max(1,length)*speed),8,w-8);
   s.y=limit(s.y+(s.dash?s.vy:dy/Math.max(1,length)*speed),12,h-10);
   s.lean+=(limit(dx,-1,1)-s.lean)*.22;
   this.formation();
   for(const d of this.drones)if(d.fire)this.release(d);
   // Give the player a full second of warning. Both marked lanes and
   // unmarked spaces between consecutive shots can be flown through.
   if([212,411,829,1051,1215,1343].includes(frame)){
     this.gates.push({center:w*(.5+.29*Math.sin(frame+this.phase)),timer:61});
     this.cue?.('chargeStart');
   }
   this.gates=this.gates.filter(g=>{
     if(--g.timer)return true;
     for(let x=5;x<w;x+=12)if(Math.abs(x-g.center)>32)this.shot(x,0,Math.PI/2,h/115,2);
     return false;
   });
   if(this.intro?[328,746,1125].includes(frame):frame===440||frame===922)this.aid.push({x:w*(s.x<w*.5?.65:.35),y:-6,vx:0,vy:h/202});
   this.aid=this.aid.filter(a=>{
     a.y+=a.vy;
     if(Math.hypot(s.x-a.x,s.y-a.y)>16)return a.y<h+9;
     s.hpFlash=30;this.hp=Math.min(3,this.hp+1);s.inv=Math.max(s.inv,55);
     this.burst(s,20,'#6affae');this.cue?.('charge');return false;
   });
   if(s.hpFlash)s.hpFlash--;
   this.fx=this.fx.filter(a=>{a.x+=a.vx;a.y+=a.vy;return --a.life});
   let hit=false;
   this.shots=this.shots.filter(a=>{
     a.x+=a.vx;a.y+=a.vy;
     if(a.x< -6||a.x>w+6||a.y< -6||a.y>h+6)return false;
     const dist=Math.hypot(s.x-a.x,s.y-a.y)-a.r;
     if(dist<=2&&!s.inv){
       this.hp--;s.inv=this.intro?132:96;hit=true;this.burst(s,26,pink);this.cue?.('hit');return false;
     }
     if(dist<=11&&!a.near&&!s.inv){
       a.near=true;this.graze++;this.flash=15;this.burst(a,3,cyan);
     }
     return !(s.dash&&dist<13);
   });
   if(hit)this.shots=this.shots.filter(a=>Math.hypot(a.x-s.x,a.y-s.y)>48);
   if(this.flash)this.flash--;
   this.done=!this.hp||frame>=duration;
 }
}


function paint(c,g,opt,t,wait){
 const {w,h,ship:s,f}=g;
 const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),a,b)};
 const drawAt=(obj,fn)=>{
   c.save();c.translate(Math.round(obj.x),Math.round(obj.y));fn();c.restore();
 };
 MugenFlyover.draw(c,w,h,t,opt.theme||0,opt.reduce);
 if(wait){
   // Fly in formation while awaiting takeoff.
   for(const i of [-1,1]){
     c.save();c.translate(w/2+i*w*.39,h*.55+(opt.reduce?0:Math.sin(t/25)*6));c.scale(1.55,1.55);
     MugenSquadron.pilot(c,opt.faction,t,0);c.restore();
   }
 }
 for(const d of g.drones)drawAt(d,()=>MugenSquadron.drone(c,d.type,t,d.charge));
 for(const {center,timer} of g.gates){
   for(let x=0;x<w;x+=6){
     const gap=Math.abs(x-center)<32;
     rect(x,0,5,4,gap?cyan:pink);
     if(!gap)rect(x,5,5,h,timer%16<9?'#f2296223':'#f2296213');
   }
   for(const i of [-1,1]){
     const edge=center+32*i;
     for(let y=0;y<h;y+=13)rect(edge,y+t%13,1,6,cyan);
     for(let y=0;y<6;y++)rect(edge-i*(10-Math.abs(y-3)),12+y,3,1,'#fff');
   }
 }
 for(const a of g.aid){
   const {x,y}=a;
   for(let j=-9;j<=9;j++){
     const r=9-Math.abs(j);
     rect(x-r,y+j,2*r+1,1,Math.abs(j)>7?'#adfff0':'#062d36');
     rect(x-r,y+j,1,1,cyan);rect(x+r,y+j,1,1,cyan);
   }
   rect(x-5,y-1,11,3,'#67ffb2');rect(x-1,y-5,3,11,'#67ffb2');
 }
 for(const a of g.fx)rect(a.x,a.y,a.life>10?3:1,2,a.color);
 if(s.inv){
   const r=14+(s.inv%8)*.5;
   for(let i=0;i<22;i++){
     const a=i*tau/22+f/18;
     rect(s.x+Math.sin(a)*r-1,s.y+Math.cos(a)*r-1,2,2,s.hpFlash?'#67ffb2':cyan);
   }
 }
 c.globalAlpha=s.inv&&s.inv%10<5?.52:1;
 drawAt(s,()=>MugenSquadron.pilot(c,opt.faction,t,s.lean));
 c.globalAlpha=1;
 for(const a of g.shots){
   const {x,y,r,type}=a;
   const outer=['#b30952','#d94204','#921298'][type],inner=[pink,amber,'#fa6dff'][type];
   rect(x-r-1,y-r-1,r*2+3,r*2+3,'#2009287d');
   rect(x-r,y-r+1,r*2+1,r*2-1,outer);rect(x-r+1,y-r,r*2-1,r*2+1,outer);
   rect(x-r+1,y-r+1,r*2-1,r*2-1,inner);
   rect(x-1,y-2,3,5,'#fffdd9');rect(x-2,y-1,5,3,'#fffdd9');
 }
 drawAt(s,()=>{
   rect(-4,-2,9,5,'#090c2b');rect(-2,-4,5,9,'#090c2b');
   rect(-2,-1,5,3,cyan);rect(-1,-2,3,5,cyan);rect(-1,-1,3,3,'white');
 });
 if(s.inv>(g.intro?112:76)&&!opt.reduce)for(const y of [0,h-3])rect(0,y,w,3,pink);
}
class Barrage{
 constructor(parent,opt){
   this.opt=opt;
   const {pick}=I18n,el=this.el=document.createElement('div');
   this.g=new Flight(opt,innerWidth<innerHeight);
   this.g.cue=name=>sound.play(name);
   this.mode='ready';this.keys=new Set();this.time=0;this.acc=0;
   el.className='air-corridor';
   el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
   el.setAttribute('aria-label',pick('星港突围','Starport Run'));
   el.innerHTML=`<div class="air-board">
    <header><b></b><strong></strong><span></span><button type="button" data-air="pause" aria-label="${pick('暂停','Pause')}">Ⅱ</button></header>
    <div class="air-map"><canvas></canvas><div class="air-track"><div></div></div></div>
    <footer><span>${pick('拖动飞行','Drag to fly')}<small>WASD</small></span>
     <button data-air="focus">${pick('慢行','Focus')}<small>SHIFT</small></button>
     <button data-air="dash">${pick('闪避','Dash')}<small>J</small></button>
    </footer></div><div class="air-shade"></div>`;
   parent.append(el);
   const q=k=>el.querySelector(k);
   this.canvas=q('canvas');this.c=this.canvas.getContext('2d');
   this.shade=q('.air-shade');this.hp=q('b');this.timer=q('strong');this.count=q('header span');
   this.bar=q('.air-track div');this.boost=q('[data-air=dash]');
   this.resize();
   el.oncontextmenu=e=>e.preventDefault();
   el.onclick=e=>{
     const key=e.target.closest('[data-air]')?.dataset.air;
     if(key==='pause'&&this.mode==='play')this.pause();
     else if(key==='quit'&&['ready','pause'].includes(this.mode))this.close();
     else if(key==='go')this.play();
   };
   el.onpointerdown=e=>{
     if(this.mode!=='play'||e.button!==0)return;
     const b=e.target.closest('button')?.dataset.air;
     if(b==='dash')this.dodge=true;
     else if(b==='focus')this.slow=e.pointerId;
     else if(b||this.drag)return;
     else this.drag={id:e.pointerId,x:e.clientX,y:e.clientY};
     el.setPointerCapture(e.pointerId);e.preventDefault();
   };
   el.onpointermove=e=>{
     const a=this.drag;
     if(a?.id!==e.pointerId)return;
     const k=this.g.w/this.canvas.getBoundingClientRect().width*1.28;
     this.dx=(this.dx||0)+(e.clientX-a.x)*k;this.dy=(this.dy||0)+(e.clientY-a.y)*k;
     a.x=e.clientX;a.y=e.clientY;
   };
   el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{
     if(this.drag?.id===e.pointerId){
       this.drag=null;
       if(e.type==='pointercancel')this.dx=this.dy=0;
     }
     if(this.slow===e.pointerId)this.slow=null;
   };
   this.panel();this.render();
 }
 resize(){
   const {el,g,canvas}=this;
   const portrait=innerWidth<innerHeight;
   g.resize(portrait);
   el.classList.toggle('air-tall',portrait);
   canvas.width=g.w;canvas.height=g.h;
   this.portrait=portrait;this.dx=this.dy=0;
 }
 panel(){
   const {pick}=I18n,{g,mode,opt,shade}=this;
   const ready=mode==='ready',end=mode==='result',win=end&&g.hp>0;
   shade.hidden=false;
   const title=ready?pick('星港突围','STARPORT RUN'):end?win?pick('成功突围','ALL CLEAR'):pick('护盾耗尽','SHIP DOWN'):pick('飞行暂停','PAUSED');
   const detail=end?(win?opt.reward?.(g.hp,g.graze)||pick('已穿越封锁区','Blockade cleared'):pick('未能穿越封锁区','Blockade intact')):
    pick('保护机身白点，坚持 24 秒。拾取绿十字可修复护盾。','Survive 24s. Only the white core takes hits. Green crosses repair shields.');
   shade.innerHTML=`<section>
    <small>${end?'★'.repeat(g.hp)+'☆'.repeat(3-g.hp):'S T A R P O R T　//　'+String(opt.level).padStart(2,'0')}</small>
    <h2>${title}</h2><p>${detail}</p>
    <div>${end?pick('擦弹 ','Graze ')+g.graze+'　·　'+(g.f/60).toFixed(1)+' s':pick('拖动或 WASD 移动　·　J 闪避','Drag or WASD to fly  ·  J to dash')}</div>
    <nav>${end?'':`<button data-air="quit">${pick('撤离','Retreat')}</button>`}
     <button data-air="go">${end?pick('继续','Continue'):ready?pick('起飞','Launch'):pick('继续飞行','Resume')} ▶</button></nav>
   </section>`;
   shade.querySelector('[data-air=go]').focus({preventScroll:true});
 }
 play(){
   if(this.mode==='result'){this.close();return}
   if(this.mode==='play')return;
   sound.play(this.mode==='ready'?'launch':'select');
   this.shade.hidden=true;this.mode='play';this.acc=0;
 }
 pause(){
   if(this.mode!=='play')return;
   this.keys.clear();this.slow=this.drag=null;this.dodge=false;this.dx=this.dy=0;
   this.mode='pause';this.panel();
 }
 close(){
   if(this.closed)return;
   const {g,opt}=this,stars=g.done?g.hp:0;
   this.destroy();
   if(!g.done)opt.onResult?.(0,g.graze);
   opt.onFinish(stars,g.graze);
 }
 destroy(){this.closed=true;this.el.remove()}
 blur(){this.pause()}
 key(e){
   const {code}=e;
   if(e.repeat)return true;
   if(code==='Escape'||code==='KeyP'){
     if(this.mode==='play')this.pause();
     else if(this.mode==='pause')this.play();
     else this.close();
   }else if(this.mode==='play'){
     this.keys.add(code);
     if(code==='KeyJ'||code==='Space')this.dodge=true;
   }else if(['Enter','NumpadEnter','Space','KeyJ'].includes(code)){
     if(document.activeElement===this.shade.querySelector('[data-air=quit]'))this.close();
     else this.play();
   }else if(['Tab','ArrowLeft','ArrowRight'].includes(code)){
     const q=this.shade.querySelector('[data-air=quit]');
     (q&&q!==document.activeElement?q:this.shade.querySelector('[data-air=go]')).focus();
   }
   return true;
 }
 up(code){this.keys.delete(code)}
 step(){
   const k=(a,b)=>this.keys.has(a)||this.keys.has(b);
   let x=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),y=k('KeyS','ArrowDown')-k('KeyW','ArrowUp');
   const slow=this.slow!=null||k('ShiftLeft','ShiftRight');
   if(this.dx||this.dy){
     const step=slow?1.28:2.76,scale=Math.max(step,Math.hypot(this.dx,this.dy));
     x=this.dx/scale;y=this.dy/scale;
     this.dx=scale===step?0:limit(this.dx-x*step,-26,26);
     this.dy=scale===step?0:limit(this.dy-y*step,-26,26);
   }
   this.g.step(x,y,slow,this.dodge);
   this.dodge=false;
   if(this.g.done){
     this.mode='result';
     sound.play(this.g.hp?'win':'lose');
     this.opt.onResult?.(this.g.hp,this.g.graze);this.panel();
   }
 }
 render(){
   const {g}=this;
   paint(this.c,g,this.opt,this.mode==='ready'?Math.floor(this.time):g.f,this.mode==='ready');
   this.hp.textContent='◆'.repeat(g.hp)+'◇'.repeat(3-g.hp);
   this.timer.textContent='0'+Math.min(3,Math.floor(g.f/480)+1)+'/03  '+((duration-g.f)/60).toFixed(1)+'s';
   this.count.textContent=I18n.pick('擦弹 ','GRAZE ')+g.graze;
   this.count.style.color=g.flash?'#fff':'';
   this.bar.style.width=g.f*100/duration+'%';
   this.boost.style.setProperty('--boost',(1-g.ship.cd/cooldown)*100+'%');
   this.boost.classList.toggle('cooling',!!g.ship.cd);
 }
 tick(t,ms){
   if(this.closed)return;
   const resize=this.portrait!==(innerWidth<innerHeight);
   if(resize){this.resize();this.pause()}
   if(this.mode==='play'){
     this.acc+=Math.min(ms,100)*.06;
     while(this.acc>=1&&this.mode==='play'){this.acc--;this.step()}
   }else if(this.mode==='ready')this.time+=ms*.06;
   else if(!resize)return;
   this.render();
 }
}
Barrage.Flight=Flight;
window.MugenBarrage=Barrage;
})();
