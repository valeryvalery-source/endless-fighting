// A ship travels in chart coordinates. Reflow the same course vertically on phones.
(() => {
'use strict';
const {pick}=I18n;
const pad=i=>String(i+1).padStart(2,'0');
const clamp=(a,x,b)=>Math.min(b,Math.max(a,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const hues=['#ff9180','#ffcb68','#55efad','#ffa172','#ff95db'];
const start=-.88, last=6;
const assets={};
const assetNames=['sky','ships','ports','grounds'];
function load(){
 for(const name of assetNames){
  if(assets[name]&&(!assets[name].complete||assets[name].naturalWidth))continue;
  const image=assets[name]=new Image();
  image.src=window.shipAssets?.[name]||'voyage/'+name+'.png?v=2';
 }
}
function frame(c,atlas,i,w,h,x,y,size=w){
 const a=assets[atlas];
 if(a?.naturalWidth){
  const n=a.naturalWidth/w;
  c.drawImage(a,i%n*w,Math.floor(i/n)*h,w,h,Math.round(x),Math.round(y),Math.round(size),Math.round(size*h/w));
 }
}
// Local coordinates match the two booster bells on Vostok’s 64 × 48 sprite.
function sideJets(c,thrust,t){
 for(const y of [-13,13]){
  const len=Math.round(5+thrust*16+2*Math.sin(t*35+y));
  c.fillStyle='#ff482368';c.fillRect(-24-len,y-2,len,5);
  c.fillStyle='#ff732b';c.fillRect(-24-Math.round(len*.76),y-1,Math.round(len*.76),3);
  c.fillStyle='#fff4af';c.fillRect(-24-Math.round(len*.47),y,Math.round(len*.47),1);
 }
}
function crop(canvas,atlas,index,w,h){
 const c=canvas.getContext('2d');
 c.imageSmoothingEnabled=false;c.clearRect(0,0,canvas.width,canvas.height);
 frame(c,atlas,index,w,h,0,0,canvas.width);
}
const text=(el,str)=>{if(el.textContent!==str)el.textContent=str};
const btn=(key,word,cls='')=>'<button class="'+cls+'" data-fly="'+key+'">'+word+'</button>';
const canvas=(w,h,cls)=>'<canvas class="'+cls+'" width="'+w+'" height="'+h+'" aria-hidden="true"></canvas>';
const valid=value=>Number.isInteger(value)&&value>=0;
const vector={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0],ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
class Voyage {
 constructor({root,cast,get,put,portrait,toast,reduce,onDock}){
  Object.assign(this,{root,cast,get,put,portrait,toast,reduce,onDock},VoyageLog());
  this.$=s=>root.querySelector(s);
  this.inputs=new Set();
  this.t=0;
  this.stars=Array.from({length:116},()=>[Math.random(),Math.random(),Math.random()]);
  this.routeIndex=0;
  let save;
  try{save=JSON.parse(get('voyage','{}'))}catch{}
  if(valid(save?.route)&&save.route<this.routes.length)this.routeIndex=save.route;
  this.saves=this.routes.map((r,i)=>{
   const slot=save?.records?.[i];
   const crew=Array.isArray(slot?.crew)?[...new Set(slot.crew.filter(id=>this.hero(id)))].slice(0,3):[];
   return {wins:valid(slot?.wins)?Math.min(7,slot.wins):0,crew:crew.length?crew:r.crew.slice()};
  });
  load();
  this.setCourse(this.routeIndex);
 }
 hero(id){return this.cast.find(h=>h.id===id)}
 get route(){return this.routes[this.routeIndex]}
 get save(){return this.saves[this.routeIndex]}
 get port(){return this.ports[this.route.stops[this.target]]}
 get at(){return this.route.stops[this.target]}
 get active(){return this.save.crew[this.pilot]}
 persist(){this.put('voyage',JSON.stringify({route:this.routeIndex,records:this.saves}))}
 setCourse(i){
  this.routeIndex=(i+this.routes.length)%this.routes.length;
  this.target=Math.min(last,this.save.wins);
  this.pilot=0;this.bonus=false;this.resetPosition=true;
 }
 release(){
  this.inputs.clear();this.pointer=null;this.goal=null;this.auto=false;
  this.vx=0;this.vy=0;
  if(this.ctx)this.feedback();
 }
 leave(){this.root.classList.remove('docking');this.release();this.root.replaceChildren();this.ctx=null;this.docking=0;this.editing=false}
 mount(){
  this.leave();this.resetPosition=true;
  this.root.innerHTML=`
    <canvas class="sector" role="img"></canvas>
    <div class="v-hud">
     <div class="v-switch">${btn('prev','◀','v-arrow')}
      ${btn('select','<strong></strong><small></small>','v-title')}${btn('next','▶','v-arrow')}
     </div>
     <div class="v-line">
       <div class="v-squad"></div>
       <div class="v-chapters"></div>
     </div>
     <div class="v-bottom">
       <div class="v-tip"><span></span><span></span></div>
       <div class="v-mission">
        ${canvas(320,180,'v-scene')}
        <div class="v-report"><small></small><strong></strong><div></div></div>
        ${btn('engage','','v-go')}
       </div>
     </div>
    </div>
    <div class="v-chooser" hidden></div>
    <canvas class="v-landing" hidden></canvas>`;
  this.canvas=this.$('.sector');
  this.ctx=this.canvas.getContext('2d',{alpha:false});
  this.canvas.setAttribute('aria-label',pick('驾驶飞船靠近金色信标，按回车靠港','Fly to the gold beacon and press Enter to dock'));
  for(const [n,label] of [['prev',pick('上一队','Previous crew')],['next',pick('下一队','Next crew')],['select',pick('五条航线','All five routes')]]){
   const button=this.$('[data-fly='+n+']');
   button.title=label;button.setAttribute('aria-label',label);
  }
  this.canvas.onpointerdown=e=>this.point(e,true);
  this.canvas.onpointermove=e=>{if(this.pointer===e.pointerId)this.point(e,false)};
  this.canvas.onpointerup=this.canvas.onlostpointercapture=e=>{if(this.pointer===e.pointerId)this.pointer=null};
  this.canvas.onpointercancel=()=>this.release();
  this.root.onclick=e=>{
   const key=e.target.closest('[data-fly]')?.dataset.fly;
   if(key){sound.unlock();this.action(key)}
  };
  this.ready=false;
  this.updateUI();
  this.tick(performance.now(),0);
  sound.play('flightLaunch');
 }
 updateUI(){
  const r=this.route,rec=this.save,p=this.port;
  this.root.style.setProperty('--tint',hues[this.routeIndex]);
  text(this.$('.v-title strong'),r.name+' · '+r.ship);
  text(this.$('.v-title small'),pad(this.routeIndex)+' / 05　'+r.title+' ▾');
  this.$('.v-squad').innerHTML=btn('crew',rec.crew.map(id=>this.portrait(this.hero(id).i)).join('')+'<b>'+pick('编队','Crew')+' ＋</b>');
  this.$('.v-chapters').innerHTML=r.stops.map((k,i)=>{
   const label=pad(i)+' '+this.ports[k].name;
   return '<button data-fly="nav'+i+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+(this.target===i)+'" class="'+(i<rec.wins?'v-won':'')+'" '+(i>rec.wins?'disabled':'')+'>'+pad(i)+'</button>';
  }).join('');
  text(this.$('.v-report small'),pad(this.target)+' / 07　'+p.area);
  text(this.$('.v-report strong'),p.name);
  text(this.$('.v-report div'),r.notes[this.target]);
  crop(this.$('.v-scene'),'grounds',this.at,320,180);
  this.inRange=false;
  this.feedback();
 }
 feedback(){
  const near=this.inRange;
  this.root.classList.toggle('near',near);
  const touch=matchMedia('(pointer:coarse)').matches;
  const manual=touch?pick('拖动驾驶','Drag to fly'):pick('WASD / 方向键驾驶','WASD / Arrows');
  const hint=near?(touch?pick('已进入停泊范围','In docking range'):pick('空格靠港','Space to dock')):this.auto?pick('自动巡航中 · 移动接管','Cruising · Steer to take over'):manual+pick('　点按设定航向','　Tap to steer');
  text(this.$('.v-tip span'),hint);
  text(this.$('.v-tip span:last-child'),this.bonus?pick('◆ 已充能 +15','◆ Charged +15'):pick('◇ 途经晶体可充能','◇ Collect the crystal'));
  text(this.$('.v-go'),near?pick('确认靠港  ▶','Dock  ▶'):this.auto?pick('停止巡航  ▪','Stop  ▪'):pick('飞向信标  »','Cruise  »'));
 }
 choose(kind){
  this.release();this.editing=kind;
  const el=this.$('.v-chooser');
  el.hidden=false;
  this.$('.v-hud').inert=true;
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  this.temp=this.save.crew.slice();
  const crew=kind==='crew';
  el.innerHTML='<div class="v-window"><header><strong>'+(crew?pick('编队','Crew'):pick('选择航线','Choose a route'))+'</strong>'+btn('cancel','×')+'</header>'+
  (crew?'<p>'+pick('按选择顺序出战。点击队员可移除，最多三人。','Pick up to three fighters in relay order. Tap again to remove.')+'</p><div class="v-roster"></div><div class="v-order"></div><div class="v-edit-actions">'+btn('reset',pick('推荐队伍','Preset'))+btn('confirm',pick('确认编队','Confirm'),'v-go')+'</div>':
   '<div class="v-routes">'+this.routes.map((r,i)=>
    btn('course'+i,canvas(64,48,'')+'<span>'+r.name+' · '+r.ship+'<small>'+r.title+'</small></span><em>'+this.saves[i].wins+' / 7</em>',i===this.routeIndex?'current':'')).join('')+'</div>')+'</div>';
  if(crew)this.crewGrid();
  else this.paintShips();
  el.setAttribute('aria-label',el.querySelector('header strong').textContent);
  el.querySelector('header button').setAttribute('aria-label',pick('关闭','Close'));
  el.querySelector(crew?'.v-edit-actions .v-go':'.current').focus({preventScroll:true});
 }
 paintShips(){this.root.querySelectorAll('.v-routes canvas').forEach((el,i)=>crop(el,'ships',i,64,48))}
 crewGrid(){
  const grid=this.$('.v-roster');
  const active=document.activeElement?.dataset.fly;
  grid.innerHTML=this.cast.map(h=>{
   const i=this.temp.indexOf(h.id);
   return '<button data-fly="add'+h.i+'" title="'+h.name+'" aria-label="'+h.name+'" aria-pressed="'+(i>=0)+'" '+(i<0&&this.temp.length>=3?'disabled':'')+'>'+this.portrait(h.i)+(i>=0?'<b>'+(i+1)+'</b>':'')+'</button>';
  }).join('');
  if(active)grid.querySelector('[data-fly="'+active+'"]')?.focus({preventScroll:true});
  text(this.$('.v-order'),this.temp.map(id=>this.hero(id).name).join('  ›  ')||pick('请选择首发成员','Select the first fighter'));
  this.$('[data-fly=confirm]').disabled=!this.temp.length;
 }
 cancel(){
  this.$('.v-chooser').hidden=true;this.$('.v-chooser').replaceChildren();
  this.$('.v-hud').inert=false;
  this.editing=false;
 }
 action(key){
  if(this.docking)return;
  if(key==='crew'||key==='select'){sound.play('select');this.choose(key);return}
  if(key==='cancel'){this.cancel();this.feedback();return}
  if(key==='reset'){this.temp=this.route.crew.slice();this.crewGrid();return}
  if(key==='confirm'){
   if(this.temp.length){this.save.crew=this.temp.slice();this.pilot=0;this.persist();this.cancel();this.updateUI();sound.play('select')}
   return;
  }
  if(key.startsWith('add')){
   const id=this.cast[+key.slice(3)].id,j=this.temp.indexOf(id);
   if(j>=0)this.temp.splice(j,1);else if(this.temp.length<3)this.temp.push(id);
   sound.play('move');this.crewGrid();return;
  }
  if(key==='prev'||key==='next'||key.startsWith('course')){
   this.cancel();this.release();
   this.setCourse(key.startsWith('course')?+key.slice(6):this.routeIndex+(key==='next'?1:-1));
   this.persist();this.updateUI();sound.play('flightLaunch');return;
  }
  if(key.startsWith('nav')){this.navigate(+key.slice(3));return}
  if(key==='engage'){
   if(this.inRange){this.land();return}
   if(this.auto)this.release();else this.navigate(this.target);
   this.feedback();
  }
 }
 navigate(i){
  if(i>this.save.wins){this.toast(pick('先完成上一站','Clear the previous stop first'));return}
  this.release();
  if(i!==this.target){this.target=i;this.bonus=false;this.updateUI()}
  this.auto=true;this.goal=this.nodes[i];this.feedback();sound.play('flightThrust');
 }
 point(e,down){
  if(this.docking||this.editing||e.button>0||!e.isPrimary)return;
  const {left,top,width,height}=this.canvas.getBoundingClientRect();
  const pos={x:(e.clientX-left)*this.w/width+this.cx,y:(e.clientY-top)*this.h/height+this.cy};
  if(down){
   sound.unlock();this.canvas.setPointerCapture(e.pointerId);this.pointer=e.pointerId;
   const hit=dist(pos,this.ship)<this.radius*.58?-1:this.nodes.findIndex((v,i)=>
    this.visible(i)&&dist(v,pos)<this.radius*(i===this.target?1:.76));
   if(hit>=0){
    if(hit===this.target&&this.inRange)this.land();
    else this.navigate(hit);
    return;
   }
   sound.play('flightThrust');
  }
  this.inputs.clear();this.auto=false;this.goal=this.bound(pos);this.feedback();
 }
 key(e){
  const code=e.code;
  if(this.editing){
   if(code==='Escape'){this.cancel();this.feedback();return true}
   if(code==='Tab'||code==='Enter'||code==='Space')return false;
   if(code.startsWith('Arrow')){
    const opts=[...this.$('.v-window').querySelectorAll('button:not(:disabled)')];
    const n=code==='ArrowLeft'||code==='ArrowUp'?-1:1;
    opts[(opts.indexOf(document.activeElement)+opts.length+n)%opts.length].focus();
    return true;
   }
   return false;
  }
  if(this.docking)return code!=='Escape';
  if(vector[code]){
   this.goal=null;this.auto=false;
   if(!this.inputs.size)sound.play('flightThrust');
   this.inputs.add(code);this.feedback();return true;
  }
  if(['Space','Enter','NumpadEnter'].includes(code)){
   if(code!=='Space'&&document.activeElement.matches('button:focus-visible'))return false;
   this.action('engage');return true;
  }
  const key={KeyQ:'prev',KeyE:'next',KeyC:'crew',KeyR:'select'}[code];
  if(key){this.action(key);return true}
  return false;
 }
 land(){
  if(!this.ready){load();this.toast(pick('正在接收星图，请稍候再试','Loading charts. Try again shortly.'));return}
  this.release();this.docking=1;this.pilot=0;
  this.$('.v-landing').hidden=false;
  this.root.classList.add('docking');
  sound.play('dock');
 }
 finish(){
  this.save.wins=Math.max(this.save.wins,this.target+1);this.persist();
 }
 advance(){this.target=Math.min(last,this.target+1);this.pilot=0;this.bonus=false}
 // Cruise and manual flight share the same limits and acceleration.
 resize(){
  const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
  const tall=h>w*.91;
  const scale=Math.max(.85,Math.min(w/(tall?312:640),h/(tall?530:354)));
  const a=Math.round(w/scale),b=Math.round(h/scale);
  if(a===this.w&&b===this.h&&!this.resetPosition)return;
  const was=this.vertical,oldStep=this.step,oldSpan=this.span;
  const oldU=was?-this.ship?.y:this.ship?.x,oldV=was?this.ship?.x:this.ship?.y;
  this.release();this.vertical=tall;
  this.w=this.canvas.width=a;this.h=this.canvas.height=b;
  this.ctx.imageSmoothingEnabled=false;
  const top=this.$('.v-line').getBoundingClientRect().bottom-this.canvas.getBoundingClientRect().top;
  const bottom=this.$('.v-bottom').getBoundingClientRect().top-this.canvas.getBoundingClientRect().top;
  this.upper=Math.round(top/scale);this.lower=Math.round(bottom/scale);
  const field=this.lower-this.upper;
  this.mid=(this.upper+this.lower)/2;
  this.span=tall?a:field;
  this.step=tall?field*.37:a*.342;
  this.radius=Math.min(52,this.step*.29,this.span*.184);
  this.factor=this.radius/48;
  this.toPoint=(u,v)=>tall?{x:v,y:-u}:{x:u,y:v};
  this.nodes=(tall?[.64,.22,.74,.29,.72,.24,.69]:[.51,.35,.61,.37,.63,.35,.53]).map((f,i)=>this.toPoint(i*this.step,this.span*f));
  if(this.resetPosition||!oldStep){
   const n=this.target;
   const v=tall?(n?this.nodes[n-1].x:.27*this.span):(n?this.nodes[n-1].y:this.nodes[0].y);
   this.ship=this.toPoint((n+start)*this.step,v);
  }else this.ship=this.toPoint(oldU/oldStep*this.step,oldV/oldSpan*this.span);
  this.resetPosition=false;
  this.cam=(tall?-this.ship.y:this.ship.x)/this.step+.8;
  this.face=1;this.bank=tall?-.6:0;
  this.camera(1);
 }
 camera(f){
  const u=(this.vertical?-this.ship.y:this.ship.x)/this.step;
  const next=clamp(this.vertical?0:-.1,u+(this.vertical ? .48 : .57),last+.08);
  this.cam+=(next-this.cam)*f;
  this.cx=this.vertical?0:this.cam*this.step-this.w*.47;
  this.cy=this.vertical?-this.cam*this.step-this.mid:-this.upper;
 }
 crystal(i){
  const a=this.nodes[i],b=this.nodes[i-1]||this.toPoint(-this.step,(this.vertical ? .27 : .51)*this.span);
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2};
 }
 // A previously visited port can sit directly under the launch point.
 // A hidden marker must never capture a drag meant for the ship.
 visible(i){
  const v=this.nodes[i],r=this.radius,y=v.y-this.cy;
  return i===this.target||(
   y-r*.72>=this.upper&&y+r*.72<=this.lower&&dist(v,this.ship)>=r*1.62);
 }
 bound(s){
  const edge=this.radius*.66;
  const min=-1.18*this.step,max=(Math.min(last,this.save.wins+1)+.52)*this.step;
  s.x=clamp(this.vertical?edge:min,s.x,this.vertical?this.span-edge:max);
  s.y=clamp(this.vertical?-max:edge,s.y,this.vertical?-min:this.span-edge);
  return s;
 }
 fly(dt){
  const s=this.ship,target=this.nodes[this.target];
  let dx=0,dy=0,amount=0;
  for(const code of this.inputs){dx+=vector[code][0];dy+=vector[code][1]}
  const maxV=Math.min(242,this.step*(this.auto ? .93 : this.inRange ? .33 : .76));
  const pickup=this.crystal(this.target);
  if(this.goal){
   const approaching=this.auto&&!this.bonus&&dist(s,target)>.5*this.step&&dist(s,pickup)<dist(s,target);
   const aim=approaching?pickup:this.goal;
   dx=aim.x-s.x;dy=aim.y-s.y;
   amount=Math.min(maxV,Math.hypot(dx,dy)*6);
   if(!approaching&&Math.hypot(dx,dy)<2){this.goal=null;this.auto=false;this.feedback()}
  }else if(dx||dy)amount=maxV;
  const speed=Math.hypot(dx,dy)||1,k=1-Math.exp(-dt*12);
  this.vx+=(dx*amount/speed-this.vx)*k;this.vy+=(dy*amount/speed-this.vy)*k;
  s.x+=this.vx*dt;s.y+=this.vy*dt;
  this.bound(s);
  if(Math.abs(this.vx)>9)this.face=Math.sign(this.vx);
  const bank=clamp(-1,this.vy/maxV,1)*.72;
  this.bank+=(bank-this.bank)*k;
  if(!this.bonus&&dist(s,pickup)<this.radius*.54){
   this.bonus=true;this.pickTime=this.t;sound.play('select');this.feedback();
  }
  const near=dist(s,target)<=this.radius*1.19;
  if(near!==this.inRange){
   this.inRange=near;
   if(near){
    this.vx*=.35;this.vy*=.35;
    sound.play('beacon');
    if(this.auto){this.goal=null;this.auto=false;this.vx=0;this.vy=0}
   }
   this.feedback();
  }
  this.camera(this.reduce?1:1-Math.exp(-dt*6));
 }
 tick(t,ms){
  if(!this.ctx)return;
  const dt=Math.min(60,ms)/1000;
  this.resize();
  if(!this.ready&&assetNames.every(k=>assets[k].naturalWidth)){
   this.ready=true;this.paintShips();crop(this.$('.v-scene'),'grounds',this.at,320,180);
  }
  if(this.editing){this.draw();return}
  this.t+=dt;
  if(this.docking){
   this.docking+=dt*1000;
   const p=this.docking/(this.reduce?180:2050);
   this.arrival(Math.min(1,p));
   if(p>=1)this.onDock();
  }else{
   this.fly(dt);this.draw();
  }
 }
 draw(){
  const c=this.ctx,w=this.w,h=this.h,s=this.ship;
  const t=this.reduce?0:this.t,r=this.radius,k=this.factor;
  const a=this.nodes[this.target];
  const sx=Math.round(s.x-this.cx),sy=Math.round(s.y-this.cy);
  c.fillStyle='#0a1026';c.fillRect(0,0,w,h);
  if(assets.sky?.naturalWidth){
   const scale=Math.max(w/608,h/348),dw=scale*640,dh=scale*360;
   const shift=(this.cam+1)/9;
   c.drawImage(assets.sky,Math.round(-(dw-w)*(this.vertical ? .096 : shift)),Math.round(-(dh-h)*(.92-shift*.8)),dw,dh);
  }
  const box=(x,y,dx,dy,col)=>{
   c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(dx),Math.round(dy));
  };
  const label=(txt,x,y,color,size)=>{
   c.textAlign='center';c.lineWidth=3;c.strokeStyle='#080e26';c.lineJoin='round';
   c.font=Math.round(size)+'px Pixel, sans-serif';
   x=Math.round(x);y=Math.round(y);
   c.strokeText(txt,x,y);c.fillStyle=color;c.fillText(txt,x,y);
  };
  for(const [u,v,depth] of this.stars){
   const px=(w+u*w-((this.cx*.24+t*4)*depth)%w)%w;
   const py=(h+v*h-(this.cy*.27*depth)%h)%h;
   const twinkle=Math.sin(t*2.3+u*124);
   const col=twinkle>.87?'#e8ffff':depth<.36?'#235288':'#7c87bc';
   box(px,py,1,1,col);
   if(twinkle>.78&&depth>.69){
    box(px-1,py,3,1,'#77b2f4');box(px,py-1,1,3,'#eaf7ff');
   }
  }
  const screen=p=>({x:p.x-this.cx,y:p.y-this.cy});
  const trail=(u,v,lit)=>{
   const steps=Math.ceil(dist(u,v)/6);
   for(let i=0;i<steps;i++){
    const f=i/steps;
    const hot=lit&&(steps+i-Math.floor(t*13))%11<2;
    box(u.x+(v.x-u.x)*f,u.y+(v.y-u.y)*f,hot?4:2,2,hot?'#fff7ae':lit?'#d59946':'#435482');
   }
  };
  const ring=(x,y,rad,color,segments=1,fill=1,rot=0,width=1)=>{
   for(let i=0;i<360;i++){
    if((i*segments)%360>=fill*360)continue;
    let deg=i*Math.PI/180+rot;
    box(x+Math.cos(deg)*rad,y+Math.sin(deg)*rad,width,width,color);
   }
  };
  c.save();
  c.beginPath();c.rect(0,this.upper+1,w,this.lower-this.upper-2);c.clip();
  const crystal=screen(this.crystal(this.target));
  const shipPos={x:sx,y:sy};
  for(let i=1;i<this.nodes.length;i++){
   trail(screen(this.nodes[i-1]),screen(this.nodes[i]),false);
  }
  const dest=screen(a);
  if(!this.bonus&&dist(s,a)>this.step*.59&&dist(shipPos,crystal)<dist(s,a)){
   trail(shipPos,crystal,true);trail(crystal,dest,true);
  }else if(!this.inRange)trail(shipPos,dest,true);
  if(this.goal&&!this.auto){
   const p=screen(this.goal);
   ring(p.x,p.y,8,'#7cfaff',4,.68,t);
   box(p.x-2,p.y,5,1,'#bcfcff');box(p.x,p.y-2,1,5,'#bcfcff');
  }
  for(const [i,node] of this.nodes.entries()){
   const {x,y}=screen(node);
   if(x<-r-10||x>w+r+10||y<-r-10||y>h+r+10)continue;
   if(!this.visible(i))continue;
   const active=i===this.target,done=i<this.save.wins,locked=i>this.save.wins;
   const R=active?r:r*.76,size=active?r*1.9:r*1.32;
   const col=active?(this.inRange?'#75ffdd':'#ffd366'):done?'#73ebd7':'#8294c1';
   if(active){
    const glow=c.createRadialGradient(x,y,1,x,y,R*1.6);
    glow.addColorStop(0,'#6373c187');glow.addColorStop(.66,'#4a78ff35');glow.addColorStop(1,'#5266cc00');
    box(x-R*1.6,y-R*1.6,R*3.2,R*3.2,glow);
    ring(x,y,R+2,'#3a4772');
    ring(x,y,R+2,col,4,.44,t*.34,2);
    ring(x,y,R+7,col,24,.08,-t*.16);
    const py=y-R-15+Math.sin(t*4)*2;
    for(let z=0;z<4;z++)box(x-6+z*2,py+z*2,14-z*4,2,col);
   }else{
    ring(x,y,R,locked?'#343e65':'#31959a',12,.68,.3);
   }
   if(locked)c.globalAlpha=.57;
   frame(c,'ports',this.route.stops[i],64,56,x-size/2,y-size*7/16+Math.round(Math.sin(t*2+i)*1.5),size);
   c.globalAlpha=1;
   const ly=Math.min(this.lower-6,y+R+Math.max(15,21*k));
   if(locked){
    box(x+R-9,y-R+3,8,7,'#adbedc');box(x+R-7,y-R+5,4,4,'#1c2547');
    box(x+R-11,y-R+8,12,9,'#adbedc');box(x+R-6,y-R+11,2,4,'#1c2547');
   }
   const short=this.ports[this.route.stops[i]].name;
   const font=Math.max(10,(active?15:12)*k);
   const caption=(done?'✓ ':pad(i)+' ')+short;
   c.font=Math.round(font)+'px Pixel, sans-serif';
   const half=c.measureText(caption).width/2+4;
   if(active||x>=half&&x<=w-half)label(caption,clamp(half,x,w-half),ly,col,font);
  }
  if(!this.bonus){
   const x=crystal.x,y=crystal.y+Math.sin(4*t)*2;
   ring(x,y,14,'#296487',4,.51,t);
   for(let j=-9;j<=9;j++){
    const d=Math.floor((9-Math.abs(j))*.72);
    box(x-d,y+j,d+1,1,j<0?'#ceffff':'#46e6ff');
    box(x+1,y+j,d,1,j<0?'#66efff':'#2686df');
   }
  }else if(this.t-this.pickTime<.9){
   const f=(this.t-this.pickTime)/.9;
   label('+15',sx,sy-25-15*f,'#9dfaff',15);
  }
  const speed=Math.hypot(this.vx,this.vy);
  const boosting=speed>15;
  c.save();c.translate(sx,sy+Math.round(Math.sin(t*3)*1.5));
  c.scale(this.face,1);c.rotate(this.bank);c.scale(k,k);
  const tint=hues[this.routeIndex];
  for(let i=0;i<4;i++){
   const len=(boosting?40:14)*(1-i*.21)+Math.floor(4*Math.sin(t*38+2*i));
   box(-28-len,-5+i,len+8,11-2*i,[tint+'48',tint+'99',tint,'#ffffdd'][i]);
  }
  if(boosting)for(let i=0;i<10;i++){
   const f=(t*3+i*.31)%1;
   box(-38-f*65,(i%2?-1:1)*(4+f*i),6-f*4,1,tint);
  }
  if(this.routeIndex===0)sideJets(c,Math.min(1,speed/115),t);
  frame(c,'ships',this.routeIndex,64,48,-32,-24);
  c.restore();
  if(!this.inRange&&dist(s,a)>r*1.6)label('1P',sx,sy-r*.61,tint,Math.max(10,12*k));
  c.restore();
  if(dest.x<0||dest.x>w||dest.y<this.upper||dest.y>this.lower){
   const x=clamp(30,dest.x,w-30),y=clamp(this.upper+17,dest.y,this.lower-18);
   label((dest.x<0?'◀ ':dest.y<this.upper?'▲ ':'')+pad(this.target)+(dest.x>w?' ▶':dest.y>this.lower?' ▼':''),x,y,'#ffda64',15);
  }
 }
 arrival(p){
  const el=this.$('.v-landing');
  const w=this.w,h=this.h;
  if(el.width!==w||el.height!==h){el.width=w;el.height=h}
  const c=el.getContext('2d');
  c.imageSmoothingEnabled=false;
  c.fillStyle='#060918';c.fillRect(0,0,w,h);
  if(!this.reduce&&p<.33){
   const t=p/.33,x=w/2,y=h/2;
   c.globalAlpha=1-t;c.drawImage(this.canvas,0,0);c.globalAlpha=1;
   for(const [angle,d,v] of this.stars){
    const a=angle*Math.PI*2,b=(d+t*1.5)%1;
    const r=b*b*Math.max(w,h)*.75;
    c.strokeStyle=v>.6?'#a3ebff':'#5b76cf';
    c.beginPath();c.moveTo(x+r*Math.cos(a),y+r*Math.sin(a));
    c.lineTo(x+r*(1+t)*Math.cos(a),y+r*(1+t)*Math.sin(a));c.stroke();
   }
   c.save();
   const f=(1-t)**2;
   c.translate(x+(this.ship.x-this.cx-x)*f,y+(this.ship.y-this.cy-y)*f);
   c.scale(1-t*.86,1-t*.86);
   frame(c,'ships',this.routeIndex,64,48,-48,-36,96);c.restore();
  }else{
   // Match the arena dimensions and fighter anchor, even after a rotation.
   const f=this.reduce?1:(p-.33)/.67;
   const z=Math.min(w/640,h/360);
   c.save();c.translate((w-640*z)/2,(h-360*z)/2);c.scale(z,z);
   c.globalAlpha=Math.min(1,7*f);
   frame(c,'grounds',this.at,320,180,0,0,640);
   c.globalAlpha=1;
   const ease=x=>clamp(0,x,1);
   const approach=1-ease(f/.34),lift=ease((f-.78)/.22);
   const x=Math.round(198-300*approach**2+540*lift**2);
   const y=Math.round(94-58*approach**2-138*lift**2);
   const drop=ease((f-.32)/.42);
   const color=hues[this.routeIndex];
   if(drop>0){
    c.fillStyle='#08051b9c';c.fillRect(171,302,54,4);
    c.save();
    c.translate(198,Math.round(163+140*drop*drop));
    c.globalAlpha=ease(drop*3);
    drawFighter(c,this.active,drop<1?'jump':'idle',Math.floor(f*80),drop,{face:1});
    c.restore();
   }
   if(f>.24&&f<.83){
    const glow=Math.min(1,(f-.24)*14,(.83-f)*8);
    c.fillStyle=color;c.globalAlpha=glow*.32;
    for(let j=0;j<168;j+=3){
     const width=Math.floor(9+j*.15);
     c.fillRect(198-width,134+j,2*width,3);
    }
    c.globalAlpha=glow;
    for(let i=0;i<32;i++)c.fillRect(176+(i*17)%46,145+Math.floor((i*41+f*346)%153),2,5);
    c.fillStyle='#eeffff';c.fillRect(166,300,65,3);
    c.globalAlpha=1;
   }
   if(lift<1){
    const tail=12+Math.floor(approach*76+lift*105+4*Math.sin(93*f));
    c.fillStyle=color;c.fillRect(x-60-tail,y-6,tail+4,12);
    c.fillStyle='#fff';c.fillRect(x-56-tail*.68,y-3,Math.ceil(tail*.68)+4,6);
    if(this.routeIndex===0){
     c.save();c.translate(x,y);c.scale(2,2);sideJets(c,approach+lift,f*1.37);c.restore();
    }
    frame(c,'ships',this.routeIndex,64,48,x-64,y-48,128);
   }
   c.fillStyle='#060a22df';c.fillRect(0,321,640,39);
   c.textAlign='center';c.font='18px Pixel';
   c.fillStyle='#ffdd80';c.fillText(this.port.area+' · '+this.port.name,320,347,606);
   c.restore();
  }
 }
 // Reflect the two outer edge strips to cover camera pan and hit shake.
 backdrop(c,shift){
  c.save();c.translate(shift,0);
  frame(c,'grounds',this.at,320,180,0,0,640);
  for(const x of [0,640]){
   c.save();c.translate(x*2,0);c.scale(-1,1);
   frame(c,'grounds',this.at,320,180,0,0,640);c.restore();
  }
  for(const y of [0,360]){
   c.save();c.translate(0,y*2);c.scale(1,-1);
   frame(c,'grounds',this.at,320,180,0,0,640);c.restore();
  }
  c.restore();
 }
}
window.Voyage=Voyage;
})();
