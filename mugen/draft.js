// A run's boss talent draft and read-only loadout viewer share the same panel.
// Card art is generated on a fixed pixel grid, including the skyline and trails.
(() => {
'use strict';
const {pick}=I18n;
const palettes={
 blade:['#ff6a9a','#ffbd9f','#d43362','#5c194c'],
 gun:['#ffae51','#fff5a1','#eb5d35','#652437'],
 orbit:['#c084ff','#98eeff','#824fed','#3b216d'],
 bow:['#55f4db','#c5ffbe','#08adcb','#124760'],
 fist:['#ffcb4c','#fff6a6','#ff7c21','#78353e']
};
const ink='#100f2e',light='#fffde9',blue='#6dedff';
function illustrate(c,system,id,t,family){
 const [a,glow,mid,shade]=palettes[system];
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const line=(x,y,X,Y,col,w=1)=>{
  const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
  for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,col);
 };
 function star(x,y,s,col=glow){
  box(x-s,y,s*2+1,1,col);box(x,y-s,1,s*2+1,col);box(x,y,1,1,light);
 }
 function gem(x,y,r,col){
  for(let j=-r;j<=r;j++){const w=r-Math.abs(j);box(x-w,y+j,2*w+1,1,col)}
 }
 function ring(r,phase,col){
  for(let i=0;i<184;i++){
   const theta=i*Math.PI/92;
   if((i+phase)%46<34)box(48+Math.cos(theta)*r,28+Math.sin(theta)*r,1,1,col);
  }
 }
 c.clearRect(0,0,96,56);
 for(let i=0;i<7;i++)box(0,8*i,96,8,[ink,shade+'60',shade+'95',shade,mid+'70',shade,ink][i]);
 ring(21,t,mid);ring(23,58-t%46,a+'66');
 for(let i=0;i<40;i++){
  const x=i*47%96,y=(i*71)%54;
  if((i*17+t)%74<3)star(x,y,2);
  else box(x,y,1,1,i%2?a:glow);
 }
 for(let x=0;x<96;x+=3){
  const h=5+x*31%9;
  box(x,56-h,3,h,ink);if(x%5===1)box(x,58-h,1,3,a);
 }
 for(let i=0;i<8;i++){
  const x=(97+i*47-t%97)%97;
  line(x,17+i*5,x+5+i%5,16+i*5,a+'66');
 }
 function shield(){
  for(let y=0;y<36;y++){
   const w=y<6?y*2+6:y<19?18:36-y;
   box(48-w,y+10,1+w*2,1,blue);box(50-w,y+10,w*2-3,1,'#283767');
  }
  star(32,16,3);
 }
 function drone(x,y){
  for(const i of [-1,1]){
   line(x,y,x+i*11,y-3,ink,4);
   line(x,y,x+i*11,y-3,blue,2);
   line(x,y,x+i*7,y+2,mid,2);
  }
  gem(x,y,5,ink);gem(x,y,3,a);star(x,y,1);
 }
 function impact(){
  for(let i=0;i<9;i++){
   const u=i*.698,r=21+(t+i)%6;
   line(48+10*Math.cos(u),28+10*Math.sin(u),48+r*Math.cos(u),28+r*Math.sin(u),mid,3);
   line(48+10*Math.cos(u),28+10*Math.sin(u),48+r*Math.cos(u),28+r*Math.sin(u),glow);
  }
 }
 if(['bloodWard','ironGuard'].includes(id))shield();
 if(['ironBreak','bloodOath','lastshot','corePhase','heartmark'].includes(id))impact();
 if(id==='ironEcho'){ring(17,t,a);ring(14,t,glow)}
 c.save();c.translate(0,Math.round(Math.sin(t*.16)));
 if(family&&family!=='signature'){
  // Four families use distinct animated silhouettes and a secondary motif.
  if(family==='sustain'){
   const beat=Math.abs(Math.round(Math.sin(t*.15)*3));
   gem(48,28,18+beat,mid);gem(48,28,16,ink);
   box(44,16,8,24,'#65ffaf');box(36,24,24,8,'#65ffaf');
   box(44,16,8,2,light);box(36,24,8,2,light);star(56,22,2);
   if(id==='reserve'||id==='coreSurge')ring(19,t,light);
   if(id==='fieldAid'||id==='ironHeal')for(let j=0;j<3;j++)star(23+j*21,42-((j*11+t)%31),2);
  }else if(family==='relay'){
   for(const sign of [-1,1]){
    for(let j=0;j<2;j++){
     const x=48+sign*(9+j*10+(t>>2)%4);
     line(x+sign*8,17,x,28,ink,6);line(x,28,x+sign*8,39,ink,6);
     line(x+sign*8,17,x,28,blue,3);line(x,28,x+sign*8,39,blue,3);
    }
   }
   gem(48,29,9,mid);gem(48,29,6,glow);star(48,29,4);
  }else if(id==='pursuit'){
   // Dash, blade contact, then return to the ready pose.
   const f=t%28,x=28+Math.round(24*Math.min(1,f/6,(28-f)/12));
   const hit=f>=6&&f<12;
   gem(75,27,11,ink);gem(75,27,8,hit?light:'#ff5762');gem(75,27,5,shade);
   for(const d of [-1,1]){
    box(74,26+d*10,3,4,light);box(73+d*10,26,5,2,light);
   }
   for(let i=0;i<5;i++){
    const y=21+i*4;
    line(Math.max(2,x-31+(t+7*i)%11),y+2,x-6,y,i%2?glow:mid,2);
   }
   line(x-2,32,x-15,42,ink,5);line(x-1,33,x-14,42,a,2);
   line(x-1,33,x+7,35,ink,6);line(x+7,35,x+4,42,ink,5);
   line(x,34,x+8,36,mid,3);line(x+8,36,x+5,42,a,2);
   line(x-4,30,x+2,22,ink,9);line(x-2,32,x+3,24,a,5);
   box(x+1,16,11,10,ink);box(x+2,17,9,4,a);box(x+6,22,6,2,glow);
   line(x+5,24,x-16,19,mid,3);line(x+3,24,x-12,22,glow);
   line(x+5,27,x+23,26,ink,5);line(x+6,28,x+23,27,light,2);
   box(x+10,25,2,9,a);
   if(hit)star(75,27,13-(f-6)*2,light);
  }else if(family==='chain'){
   for(let j=-1;j<=1;j++){
    const x=47+j*12,y=28-j*5;
    gem(x,y,10,ink);gem(x,y,8,j===0?glow:a);gem(x,y,5,shade);
   }
   line(19,41,76,15,light,2);star(30+t%37,36-(t%37)*.45,4);
  }else{
   impact();gem(48,28,13,ink);gem(48,28,10,a);gem(48,28,7,shade);
   ring(14,t,light);line(48,9,48,47,glow);line(29,28,67,28,glow);star(48,28,3,light);
  }
  if(id==='rebound'||id==='cover'||id==='breacher')shield();
  if(id==='breacher'){
   line(53,9,42,24,ink,4);line(42,24,52,24,ink,4);line(52,24,45,40,ink,4);
   line(54,10,43,25,light,2);line(43,25,53,25,light,2);line(53,25,46,40,light,2);
  }
  if(id==='avenger'||id==='bladeTithe'){
   gem(43,26,10,'#cf2f5a');gem(54,26,10,'#cf2f5a');gem(48,32,10,'#ec4165');
   box(41,22,5,3,'#ffdda8');box(52,22,5,3,'#ffdda8');
   line(25,32,38,32,light,2);line(38,32,47,26,light,2);
   line(47,26,52,33,light,2);line(52,33,70,26,light,2);
  }
  if(id==='ironHeal')for(const s of [-1,1])gem(48+s*14,30,4,glow);
  if(id==='bowSpark'||id==='corePulse'||id==='relayArc'){
   line(55,8,43,27,ink,6);line(43,27,55,27,ink,6);line(55,27,42,44,ink,6);
   line(56,8,44,27,light,3);line(44,27,56,27,light,3);line(56,27,43,44,light,3);
  }
  if(id==='redline'||id==='gunBurst'||id==='runner')for(let j=0;j<4;j++)
   line(17+j*11,33+j*3,31+j*11,9+j*3,a,2);
  if(id==='bladeDraw'||id==='bladeRend'||id==='farShot')line(24,43,71,12,light,3);
  if(id==='ironRoar'||id==='ironRally')ring(19,t*2,blue);
  if(id==='gunStock'||id==='gunStride')drone(30,16);
  if(id==='coreShare'||id==='bowRemedy')for(let j=-1;j<=1;j++)gem(48+j*10,43,3,light);
 }else if(system==='blade'){
  const sword=(x,col)=>{
   line(x-16,43,x+12,15,ink,6);
   line(x-10,37,x+12,15,mid,5);
   line(x-9,36,x+15,12,col,3);
   line(x-10,36,x+14,12,light);
   line(x-15,31,x-4,42,ink,4);
   line(x-14,32,x-3,43,'#ffd46f',2);
   gem(x-8,38,3,ink);star(x-8,38,1);
   gem(x-15,46,2,glow);star(x+15,12,3);
  };
  if(id==='bloodEcho')sword(37,a);
  if(id==='bloodWell'){
   for(let i=0;i<4;i++){
    const k=(t+8*i)%15;
    line(16,31+k,64,26+k,a,2);line(33,31+k,78,26+k,glow);
   }
  }
  if(id==='bloodDash')for(let i=0;i<7;i++)line(11+i,22+i*3,58,18+i*3,i%2?a:light,1);
  sword(48,glow);
  for(let i=0;i<8;i++){const w=Math.min(i,3,7-i);box(35-w,15+i,1+w*2,1,a)}
  star(34,20,1);
 }else if(system==='bow'){
  if(id==='heartmark'){
   gem(65,30,13,mid);gem(65,30,10,ink);gem(65,30,6,a);gem(65,30,4,ink);
   line(65,12,65,48,glow);
  }
  if(id==='downpour')for(let i=0;i<7;i++){
   const x=21+9*i,y=(t*2+i*11)%38;
   line(x,y,x-4,y+11,a,2);gem(x-3,y+11,2,light);
  }
  for(const i of [-1,1]){
   line(37,29+19*i,56,29+9*i,ink,4);line(56,29+9*i,59,29,ink,4);
   line(37,30+19*i,56,30+9*i,glow,2);line(57,30+9*i,59,30,a,2);
   line(37,30+19*i,22,30,light);
  }
  const arrow=(y,v)=>{
   const col=id==='sunpiercer'?'#ffdf50':a;
   line(21,y,72,y+v,ink,4);line(21,y+1,72,y+1+v,col,2);
   for(const s of [-1,1]){
    line(67,y+v+s*5,76,y+v,col,3);line(20,y+s*4,29,y,glow,2);
   }
   line(24,y+1,76,y+1+v,light);star(76,y+1+v,3);
  };
  if(id==='sunpiercer')box(12,26,72,9,'#ffad36');
  if(id==='froststep')for(const [x,y] of [[61,14],[40,36],[70,39]]){gem(x,y,5,mid);star(x,y,5,blue)}
  if(id==='prism'){arrow(26,-8);arrow(33,8)}else arrow(29,0);
 }else if(system==='gun'){
  if(id==='slide'||id==='vent')for(let i=0;i<8;i++){
   const x=6+(t+i*31)%26;
   line(x,18+4*i,x+49,15+4*i,i%3===1?glow:mid,2);
  }
  if(id==='salvo')for(let i=0;i<3;i++){
   const x=34+(i*11+t)%33;
   line(x-9,21,x,12,mid,4);line(x-6,18,x,12,light,2);gem(x+1,13,2,a);
  }
  line(39,31,32,43,ink,8);line(41,34,35,45,mid,4);
  box(47,33,8,11,ink);box(49,34,4,8,glow);
  box(24,22,42,14,ink);box(36,20,16,3,ink);
  box(26,24,36,6,a);box(29,24,33,2,glow);box(45,28,16,5,mid);
  for(let i=0;i<4;i++)box(30+3*i,27,1,4,ink);
  box(61,24,10,8,ink);box(62,26,8,2,light);
  star(72,28,4+t%5);if(id==='wing')drone(45,12);
  if(id==='lastshot'){gem(77,28,5,glow);star(77,28,8)}
  if(id==='vent')star(22,28,6);
 }else if(system==='orbit'){
  for(let i=0;i<3;i++){
   const u=i*2.094+t*.12,x=48+Math.cos(u)*17,y=29+Math.sin(u)*16;
   if(id==='coreLink')line(x,y,48,29,glow,2);
   if(id==='coreCollapse')for(let j=0;j<13;j++)box(47+Math.cos(u-j*.08)*(17-j*.6),28+Math.sin(u-j*.08)*(16-j*.6),3,3,a);
   gem(x,y,4,ink);gem(x,y,3,blue);star(x,y,1);
  }
  gem(48,29,14,ink);gem(48,29,12,mid);gem(48,29,10,a);gem(48,29,8,shade);
  if(id==='coreReflux'){box(46,23,5,13,'#5cfab6');box(42,27,13,5,'#5cfab6')}
  else star(48,29,6);
  if(id==='coreEcho')drone(63,15);
 }else{
  if(id==='ironQuake'||id==='ironEcho')for(let j=0;j<3;j++){
   const k=(t+j*4)%10;
   line(47,44,30-k,34-j*5,a,2);line(51,44,68+k,34-j*5,glow,2);
  }
  if(id==='ironCounter')for(const y of [17,24,31]){box(24,y,10,2,blue);star(24,y,2)}
  box(35,20,24,19,ink);box(37,23,20,14,mid);
  for(let i=0;i<4;i++){
   const x=35+6*i,y=15+Math.abs(i-1)*2;
   box(x,y,8,14,ink);box(x+1,y+1,5,11,a);box(x+1,y+2,5,3,glow);
  }
  box(54,25,11,11,ink);box(56,26,7,8,a);box(56,26,6,3,glow);
  box(37,36,22,10,ink);box(39,37,18,7,mid);box(40,38,16,2,glow);
  star(53,40,2);
 }
 c.restore();
 star(27,11,2);star(71,44,2);
}

const btn=(k,s,attr='')=>'<button type="button" data-draft="'+k+'" '+attr+'>'+s+'</button>';
const actor=h=>I18n.cast.find(q=>q.id===h.id);
const picture='<canvas aria-hidden="true" width="96" height="56"></canvas>';
const text=pair=>pick(...pair);
const branches={chain:['连击','Combo'],relay:['协同','Support'],assault:['强攻','Assault'],sustain:['续航','Sustain']};
const level=(h,c)=>h.talents[c.id]||0;
function describe(h,c,owned){
 const n=level(h,c);
 if(!c.up)return (n?pick('每级 · ','Per level · '):'')+text(c.desc);
 if(!n)return text(c.desc);
 const up=text(c.up);
 if(owned)return text(c.desc)+(n>1?' · '+up+' ×'+(n-1):'');
 return pick('本次升级 · ','Upgrade · ')+up+pick('。','.');
}
window.MugenDraft=class Draft{
 constructor(cab,inspect=false,index=cab.run.coop?.side??cab.run.slot){
  this.cab=cab;
  this.g=cab.run;
  this.s=this.g.styles;
  this.inspect=inspect;
  this.detail=inspect;
  this.i=index;
  if(!this.detail&&!this.s.offers(index).length)this.i=this.g.heroes.findIndex((_,i)=>this.s.offers(i).length);
  this.page=this.sel=0;
  this.el=document.createElement('section');
  this.el.className='dr-shell';
  this.el.setAttribute('aria-label',pick('战斗天赋','Combat talents'));
  this.el.onclick=e=>{
   const b=e.target.closest('[data-draft]');
   if(!b||b.disabled||e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-draft]')!==b)return;
   sound.unlock();this.act(b.dataset.draft);
  };
  cab.root.append(this.el);this.show();
 }
 show(){
  const {el,g,i,detail,inspect,s}=this;
  const hero=g.heroes[i],spec=MugenStyles.get(hero);
  const owned=spec.cards.filter(c=>hero.traits.has(c.id));
  this.pages=Math.max(1,Math.ceil(owned.length/4));
  this.page=Math.min(this.page,this.pages-1);
  this.list=detail?owned.slice(4*this.page,4*this.page+4):s.offers(i);
  this.sel=Math.max(0,Math.min(this.sel,this.list.length-1));
  const empty=!this.list.length;
  el.style.setProperty('--dc',spec.color);
  const title=pick(detail?'天赋一览':'选择天赋',detail?'Talents':'Pick a talent');
  const count=g.heroes.map((h,j)=>{
   const style=MugenStyles.get(h),a=actor(h);
   return btn('hero:'+j,this.cab.io.portrait(a.i)+'<span><b>'+a.name+'</b><small>'+text(style.name)+'　'+'◆'+s.total(j)+'</small></span>',
    (g.coop&&j!==i?'disabled ':'')+'style="--dc:'+style.color+'" aria-pressed="'+(i===j)+'"');
  }).join('');
  const card=(v,j)=>{
   const n=level(hero,v);
   const title=v.family==='signature'?text(spec.name):text(branches[v.family]);
   const next=n?'Lv.'+n+' → '+(n+1):pick('新天赋','New');
   return btn('pick:'+j,'<em>'+title+'</em><i>'+next+'</i>'+picture+'<strong>'+text(v.name)+'</strong><span>'+describe(hero,v,false)+'</span>');
  };
  const pages=this.pages>1?'<div class="dr-pages">'+btn('prev','◀')+'<span>'+(this.page+1)+' / '+this.pages+'</span>'+btn('next','▶')+'</div>':'';
  const shelf=detail?'<div class="dr-owned">'+this.list.map((v,j)=>btn('pick:'+j,'<em>Lv.'+level(hero,v)+'</em>'+text(v.name))).join('')+pages+
   '</div><div class="dr-zoom" aria-live="polite">'+picture+'<strong></strong><span></span></div>':this.list.map(card).join('');
  const close=inspect?pick('返回','Back'):g.coop?pick('退出组队','Leave crew'):pick('保存退出','Save & exit');
  const msg=detail?pick('效果持续至本次挑战结束','Active for this run'):g.coop?pick('各自学习一项天赋 · 全队伤害 +2%','One talent each · +2% squad damage'):pick('换人看天赋 · 每次全队伤害 +2%','Compare heroes · +2% squad damage');
  const none=pick('击败关底首领后可学习天赋','Defeat a route boss to learn a talent');
  const back=detail?inspect?'exit':'back':'owned';
  el.innerHTML='<div class="dr-main"><header><div><small>'+ (detail?'M U G E N':pick('关底首领已击败','BOSS DOWN'))+'　/　'+String(s.rank).padStart(2,'0')+'</small><strong role="heading" aria-level="2">'+title+'</strong></div>'+
   '<span>'+pick('全队伤害','Squad damage')+'<b> ×'+s.growth.toFixed(2)+'</b></span>'+btn('exit',close)+'</header>'+
   '<nav aria-label="'+pick('选择队员','Choose a fighter')+'">'+count+'</nav>'+
   '<div class="dr-rule"><b>'+text(spec.name)+'</b><span>'+text(spec.base)+'</span></div>'+
   '<div class="dr-shelf'+(detail?' details':'')+'">'+(empty?'<div class="dr-empty">'+picture+none+'</div>':shelf)+'</div>'+
   '<footer>'+(!inspect?btn(back,detail?pick('继续选择','Back to draft'):pick('已学天赋','Learned')):'')+
   '<span>'+msg+'</span>'+(detail?inspect?btn('exit',pick('返回背包','Return')):'':btn('apply',pick('学习天赋','Learn'),empty?'disabled':''))+'</footer></div>';
  this.art=[...el.querySelectorAll('canvas')].map(c=>c.getContext('2d'));
  this.mark();
 }
 mark(){
  const b=this.el.querySelectorAll('[data-draft^="pick:"]');
  b.forEach((el,i)=>el.setAttribute('aria-pressed',i===this.sel));
  const v=this.list[this.sel];
  if(this.detail&&v){
   this.el.querySelector('.dr-zoom strong').textContent=text(v.name);
   this.el.querySelector('.dr-zoom span').textContent=describe(this.g.heroes[this.i],v,true);
  }else if(!this.detail&&v){
   const action=this.el.querySelector('[data-draft=apply]');
   action.textContent=level(this.g.heroes[this.i],v)?pick('升级天赋','Upgrade'):pick('学习天赋','Learn');
  }
  this.last=-1;this.tick(performance.now());
 }
 act(key){
  if(this.dead)return;
  const [kind,n]=key.split(':');
  if(kind==='exit'){
   if(this.inspect)this.cab.closeDraft();
   else{this.cab.release();this.cab.hangar()}
   return;
  }
  if(kind==='apply'){
   const v=this.list[this.sel];
   if(v&&!this.detail&&this.s.choose(this.i,v.id))this.cab.closeDraft();
   return;
  }
  if(kind==='hero'){if(this.g.coop)return;this.i=+n;this.page=this.sel=0}
  if(kind==='next'||kind==='prev'){
   this.page=(this.page+(kind==='next'?1:-1)+this.pages)%this.pages;this.sel=0;
  }
  if(kind==='back'||kind==='owned'){this.detail=kind==='owned';this.page=this.sel=0}
  sound.play('move');
  if(kind==='pick'){
   if(!this.list[n])return;
   this.sel=+n;this.mark();
  }else this.show();
 }
 key(e){
  const c=e.code;
  if(c==='Tab')return false;
  if(e.repeat)return true;
  sound.unlock();
  if(c.startsWith('Arrow')||c.startsWith('Digit'))document.activeElement?.blur();
  if(c==='Escape')this.act(this.detail&&!this.inspect?'back':'exit');
  else if(c==='KeyA'||c==='KeyD')this.act('hero:'+(this.i+(c==='KeyA'?2:1))%3);
  else if(c==='KeyT')this.act(this.inspect?'exit':this.detail?'back':'owned');
  else if(c.startsWith('Arrow')&&this.list.length){
   const delta=['ArrowLeft','ArrowUp'].includes(c)?-1:1;
   if(this.detail&&this.pages>1&&(this.sel+delta<0||this.sel+delta>=this.list.length)){
    this.act(delta>0?'next':'prev');
    if(delta<0)this.act('pick:'+(this.list.length-1));
   }else this.act('pick:'+(this.sel+delta+this.list.length)%this.list.length);
  }else if(/^Digit[1-5]$/.test(c))this.act('pick:'+(Number(c.slice(-1))-1));
  else if(['Enter','Space','KeyJ','NumpadEnter'].includes(c)){
   const b=document.activeElement;
   if(c!=='KeyJ'&&this.el.contains(b)&&b.matches('[data-draft]:focus-visible')&&b.dataset.draft!=='pick:'+this.sel)b.click();
   else this.act(this.detail?this.inspect?'exit':'back':'apply');
  }
  return true;
 }
 tick(t){
  const n=this.cab.io.reduce?0:Math.floor(t/65);
  if(n===this.last)return;
  this.last=n;
  this.art.forEach((c,j)=>{
   const v=this.list[this.detail?this.sel:j];
   illustrate(c,this.g.heroes[this.i].system,v?.id,n+j*11,v?.family);
  });
 }
 up(){}
 blur(){}
 destroy(){this.dead=true;this.el.remove()}
};
})();
