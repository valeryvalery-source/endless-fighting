// Local three-on-three relay. Each bout gets a clean Duel, including both
// sets of input buffers, hitboxes, assists, clocks and stage interactions.
(() => {
'use strict';
const {pick}=I18n;
class Teams{
 constructor(teams,cpu){
  if(teams.length!==2||teams.some(t=>t.length!==3||new Set(t).size!==3))throw Error('Invalid relay lineup');
  this.sides=teams.map(t=>t.slice());
  this.cpu=cpu;
  this.reset();
 }
 reset(){this.slot=[0,0];this.carry=[null,null]}
 get leads(){return this.sides.map(t=>t[0])}
 get current(){return this.sides.map((t,i)=>t[this.slot[i]])}
 advance(winner,fighters){
  this.carry=[null,null];
  if(winner<0)return true; // Replay a tied pair at full strength.
  if(++this.slot[1-winner]===3)return false;
  const {hp,energy}=fighters[winner];
  this.carry[winner]={hp:Math.max(1,hp),energy};
  return true;
 }
 restore(fighters){
  this.carry.forEach((v,p)=>{if(v)Object.assign(fighters[p],v)});
 }
 badges(p,portrait){
  return '<span class="relay-reserve">'+this.sides[p].map((h,i)=>'<span class="'+(i<this.slot[p]?'out':i===this.slot[p]?'live':'')+'" title="'+I18n.cast[h].name+'">'+portrait(h)+'</span>').join('')+'</span>';
 }
}
window.RelayTeams=Teams;

const btn=(id,s,cl='',attr='')=>'<button data-vs="'+id+'" class="'+cl+'" '+attr+'>'+s+'</button>';
function shuffle(a){
 a=a.slice();
 for(let i=a.length-1;i>0;i--){
  const n=Math.floor(Math.random()*(i+1));
  [a[n],a[i]]=[a[i],a[n]];
 }
 return a;
}
function deck(){
 const el=document.createElement('canvas');el.width=640;el.height=154;
 const c=el.getContext('2d');
 let seed=307;
 const rand=n=>((seed=Math.imul(1664525,seed)+1013904223>>>0)%n);
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 for(let y=0;y<116;y++)box(0,y,640,1,['#100e33','#161643','#201c56','#312167','#492673','#7e3777','#ec6574'][Math.floor(y/17)]);
 for(let n=0;n<295;n++)box(rand(640),rand(99),1+rand(2),1,['#969ceb','#6a66cf','#cae1ff'][rand(3)]);
 for(let y=-62;y<=62;y++){
  const r=Math.round(Math.sqrt(62*62-y*y));
  box(320-r,y+78,r*2,1,['#fff7c3','#ffd992','#fea679','#f96778','#cc466f','#972968'][Math.min(5,Math.floor((y+62)/16))]);
  if(y>0&&y%8<2)box(320-r,y+78,r*2,1,'#341a60');
 }
 for(let layer=0;layer<2;layer++){
  for(let x=0;x<640;){
   const h=rand(44)+18-layer*10,w=rand(22)+8,y=120-h;
   const tone=layer?'#11112f':'#2d2159';
   box(x,y,w,h,tone);
   if(rand(2)){box(x+2,y-4,w-6,4,tone);box(x+5,y-15,1,14,tone);box(x+5,y-16,1,2,'#fc756c')}
   for(let b=2;b<w-1;b+=4)for(let a=3;a<h-2;a+=4)if(!rand(3))box(x+b,y+a,2,1,['#f27988','#4e599d','#52c1d9'][rand(3)]);
   x+=w+rand(6);
  }
 }
 box(0,109,640,2,'#474273');box(0,112,640,1,'#403765');
 for(let i=0;i<640;i+=31)box(i,109,2,15,'#38345e');
 box(0,119,640,35,'#181937');
 for(const y of [119,122,130,143,151])box(0,y,640,1,'#414474');
 for(let x=-32;x<720;x+=68)for(let y=0;y<35;y++)box(Math.floor(x+(x-320)*y/125),119+y,2,1,'#0c0b27');
 for(let x=0;x<640;x+=24)box(x,145,19,2,x<320?'#5defff':'#ff6288');
 return el;
}
window.RelayLobby=class RelayLobby{
 constructor(io){
  Object.assign(this,io);
  // The boss is a versus guest. Ownership and campaign access never change.
  this.pool=this.cast.map(h=>h.i);
  this.owned=this.pool.filter(i=>this.has(i));
  this.loans=Math.max(0,3-this.owned.length);
  this.teams=this.existing?.sides.map(t=>t.slice())||[this.fill(),shuffle(this.pool).slice(0,3)];
  this.cpu=this.existing?.cpu??true;
  this.edit=!!this.existing;
  this.side=0;this.slot=0;
  this.canvas=deck();
  this.root.classList.add('relay-lobby');
  this.root.onclick=e=>{
   const key=e.target.closest('[data-vs]')?.dataset.vs;
   if(key){sound.unlock();this.act(key)}
  };
  this.show();
 }
 has(i){return this.cast[i].id==='x'||this.profile.unlocked(this.cast[i].id)}
 fill(){
  return [...shuffle(this.owned),...shuffle(this.pool.filter(i=>!this.has(i)))].slice(0,3);
 }
 act(key){
  sound.play(key==='back'?'back':'select');
  if(key==='back'){
   if(!this.edit){this.onExit();return}
   this.edit=false;
  }
  if(key==='solo'||key==='duo'){
   const cpu=key==='solo';
   if(!this.edit||this.cpu!==cpu)this.teams[1]=cpu?shuffle(this.pool).slice(0,3):this.fill();
   this.side=this.slot=0;this.cpu=cpu;this.edit=true;
  }
  if(key==='random'){
   this.teams[this.cpu?1:this.side]=this.cpu?shuffle(this.pool).slice(0,3):this.fill();
  }
  if(key.startsWith('slot')){
   this.side=+key[4];this.slot=+key[5];
  }
  if(key.startsWith('card')){
   const n=+key.slice(4),t=this.teams[this.side];
   if(!this.pool.includes(n))return;
   const prev=t.indexOf(n);
   if(prev>=0)t[prev]=t[this.slot];
   else if(!this.has(n)&&this.has(t[this.slot])){
    const loan=t.findIndex(i=>!this.has(i));
    if(loan<0){this.toast(pick('尚未招募 · 在商城获得英雄','Recruit this hero in the shop'));return}
    this.slot=loan;
   }
   t[this.slot]=n;
   if(++this.slot>2){this.slot=0;if(!this.cpu)this.side=1-this.side}
  }
  if(key==='ready'){
   if(!this.edit)return;
   this.start(new Teams(this.teams,this.cpu));return;
  }
  this.show();
 }
 show(){
  const {cast,teams,cpu,side,slot}=this;
  const row=p=>'<div class="rl-team t'+p+'"><h3>'+(p?cpu?'CPU':'2P':'1P')+
   '<small>'+(!p?'A · D':cpu?pick('电脑','AUTO'):'← · →')+'</small></h3>'+teams[p].map((i,k)=>{
    const here=side===p&&k===slot;
    const loan=!(cpu&&p)&&!this.has(i);
    return btn('slot'+p+k,'<b>0'+(k+1)+'</b>'+this.portrait(i)+'<span>'+cast[i].name+(loan?'<em>'+pick('借将','Loan')+'</em>':'')+'</span>',here?'selected':'',cpu&&p?'disabled':'');
   }).join('')+'</div>';
  const cards=this.pool.map(i=>{
   const pos=teams[side].indexOf(i);
   const label=cast[i].name;
   const lock=!this.has(i)&&!this.loans;
   return btn('card'+i,this.portrait(i)+(pos>=0?'<b>'+(pos+1)+'</b>':lock?icon('lock'):''),pos===slot?'here':pos>=0?'picked':lock?'locked':'','aria-label="'+label+'" title="'+label+'"');
  }).join('');
  this.root.innerHTML='<section class="rl-wrap '+(this.edit?'editing':'waiting')+'"><header>'+
   btn('back',icon('back')+pick('返回','Back'))+'<h2>'+pick('对战大厅','VS LOBBY')+'</h2><strong>3 × 3</strong></header>'+
   '<div class="rl-scene"><canvas width="640" height="154"></canvas><strong>VS</strong></div>'+
   (this.edit?
    '<div class="rl-lineup">'+row(0)+'<div class="rl-cards t'+side+'">'+cards+'</div>'+row(1)+'</div>'+
    '<div class="rl-note">'+(side?'2P':'1P')+'　'+pick('选择第 '+(slot+1)+' 位出战英雄','Pick fighter '+(slot+1))+'　·　'+(this.loans?pick('缺员可借将，仅本场有效','Loans fill empty slots for one match'):pick('点已入队英雄可交换顺序','Pick a teammate to swap positions'))+'</div>'+
    '<footer>'+btn('random',cpu?pick('重抽对手','Shuffle CPU'):pick('随机编队','Shuffle'))+btn('ready',pick('选择场地 ','Arena ')+icon('next'),'rl-go')+'</footer>':
    '<div class="rl-choice">'+btn('solo','<small>1P　VS　CPU</small>'+pick('单人模式','Solo')+icon('next'),'t0')+btn('duo','<small>1P　VS　2P</small>'+pick('双人对战','Local versus')+icon('next'),'t1')+
    '</div><p>'+pick('三人按顺序出战，胜者保留生命和能量。击败对方全队即可获胜。','Fighters enter in order. Winners keep HP and meter. Defeat all three rivals.')+'</p>')+'</section>';
  this.ctx=this.root.querySelector('canvas').getContext('2d');
  this.actors=teams.map(t=>t.map(i=>new Duel(cast[i].id,'pan').fighters[0]));
  this.tick=-1;this.frame(0);
 }
 frame(t){
  const n=Math.floor(t/41);if(this.tick===n)return;this.tick=n;
  const c=this.ctx;c.imageSmoothingEnabled=false;c.drawImage(this.canvas,0,0);
  for(let p=0;p<2;p++)for(const j of [2,1,0]){
   const actor=this.actors[p][j];
   const active=this.edit&&p===this.side&&j===this.slot;
   c.save();
   const x=230-85*j;
   c.translate(p?640-x:x,137-5*j);
   c.fillStyle='#090727cc';c.beginPath();c.ellipse(0,0,33,5,0,0,7);c.fill();
   if(active){
    c.fillStyle=p?'#ff85b8':'#79ffff';c.fillRect(-28,2,56,2);
    c.fillRect(-28,0,3,2);c.fillRect(25,0,3,2);
   }
   const s=j?1.12:1.32;
   c.scale(p?-s:s,s);
   drawFighter(c,actor.id,'idle',n+9*j+p*13,0,actor);c.restore();
  }
 }
 key(code){
  if(code==='Escape'){this.act('back');return true}
  if(code==='KeyV'){this.act(this.edit&&this.cpu?'duo':'solo');return true}
  const focused=document.activeElement;
  if(['Enter','Space','NumpadEnter'].includes(code)){
   if(focused?.matches('[data-vs]'))focused.click();else this.act(this.edit?'ready':'solo');
   return true;
  }
  if(code==='KeyJ'||code==='Digit1'){
   if(!this.edit)this.act(code==='KeyJ'?'solo':'duo');
   else if(focused?.matches('[data-vs]'))focused.click();
   else this.act('ready');
   return true;
  }
  const d={KeyA:-1,KeyD:1,ArrowLeft:-1,ArrowRight:1,KeyW:-6,KeyS:6,ArrowUp:-6,ArrowDown:6}[code];
  if(!d)return false;
  if(this.edit&&!this.cpu&&this.side!==+code.startsWith('Arrow')){
   this.side=1-this.side;this.show();
  }
  const buttons=[...this.root.querySelectorAll(this.edit?'.rl-cards button':'.rl-choice button')];
  const at=buttons.indexOf(focused);
  buttons[at<0?(d<0?buttons.length-1:0):(at+d+buttons.length)%buttons.length].focus();
  return true;
 }
};
})();
