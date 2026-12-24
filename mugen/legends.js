// A replay has its own Run, heroes, random stream and gear. It cannot spend
// real ammo or send a checkpoint to the active challenge.
(()=>{
'use strict';
const pick=(zh,en)=>window.I18n?.en?en:zh;
const cast=()=>(window.I18n?.cast||window.endlessCast).filter(h=>!h.versusOnly);
const button=(id,text,extra='')=>'<button type="button" data-demo="'+id+'" '+extra+'>'+text+'</button>';
class Rehearsal{
 constructor(id,move){
   this.id=id;this.move=move;this.reset();
 }
 reset(){
   const {id,move}=this,phantom=id==='x';
   const main=phantom?'pan':id;
   const allies=cast().filter(a=>a.id!==main&&a.faction===cast().find(a=>a.id===main).faction).map(a=>a.id);
   const ids=[...new Set([main,...allies,'jessie','pan'])].slice(0,3);
   const g=this.g=new MugenRun(ids);
   this.frame=0;this.hits=0;this.elapsed=0;
   this.length=phantom?330:move==='u'?({sample:530,pan:344,steve:679,zenith:470,james:290,leoni:210,yang:228}[id]||176):move==='l'&&id==='zenith'?243:131;
   if(id==='seer'&&move==='l')this.length=220;
   if(id==='zoe'&&move==='k')this.length=160;
   g.seed=512;g.rand=MugenRoute.random(7815);
   g.stop='';g.cabin=null;g.banner=null;g.preview=true;
   g.room.theme=cast().find(a=>a.id===main).i%8;
   g.room.platforms=[];g.objects=[];g.shots=[];g.mobs=[];g.room.shift=0;
   g.follow=()=>({dir:0});
   if(phantom){
     g.room.rival='x';g.room.boss=true;
     g.spawn(32,625,308);
     if(window.MugenPhantom)g.phantom=new MugenPhantom(g);
     else g.arena=new MugenArena(g);
     for(const h of g.heroes)h.hp=h.maxHp;
     return;
   }
   const h=g.player,healer=['sample','pan','lee','james','steve','tony','nikolaos','zoe'].includes(id);
   Object.assign(h,{x:298,y:308,ground:true,inv:0,energy:100,face:1});
   g.heroes.slice(1).forEach((a,i)=>Object.assign(a,{x:healer&&!i?235:-500,y:308,ground:true,inv:0,hp:45,face:1}));
   const ranged=['seer','tony','sample'].includes(id)||id==='zoe'&&move!=='j'||id==='scarlett7'&&move!=='l'||
     (move!=='j'&&['jessie','lily'].includes(id))||id==='nikolaos'&&move!=='k'||
     move==='l'&&['fei','zenith','steve','leo'].includes(id);
   for(const [i,dx] of [ranged?113:51,ranged?176:105,205].entries()){
     const m=g.spawn([0,4,29][i],h.x+dx,308);
     Object.assign(m,{hp:9999,maxHp:9999,awake:true,stun:0,wait:9999,rest:9999});
   }
   this.damage=0;
 }
 step(){
   if(this.frame>=this.length)this.reset();
   const {g,frame,move}=this;
   const key={dir:0};
   if(g.phantom){key.dir=frame<138?1:0;key.j=frame>=138&&frame<196;key.l=frame===206}
   if(this.id!=='x'){
     if(move==='j')key.j=frame>=10&&frame<85;
     else if(move==='k')key.k=frame>=10&&frame<60;
     else key[move]=frame>=10&&frame<15;
     if(this.id==='lee'&&move==='l'&&frame===68)key.l=true;
     if(this.id==='zoe'&&move==='k'&&frame===103){
       g.mobs[0].x=g.player.x+48;key.k=true;
     }
     if(this.id==='seer'&&move==='l'&&[29,87,143].includes(frame)){
       const m=g.mobs[0];
       g.enemyShot(m,m.x,m.y-27,-4,0,5);
     }
   }
   g.step(key);
   if(!g.arena&&!g.phantom){
     g.cam=0;g.banner=null;
     this.hits=g.bestCombo;
     this.damage=g.mobs.reduce((n,m)=>n+m.maxHp-m.hp,0);
   }
   this.frame++;
 }
}
class Legends{
 constructor(cab,id,move='l'){
   this.cab=cab;this.parent=cab.panel;this.previous=document.activeElement;
   this.crew=cast().filter(a=>a.id==='x'||window.FightGuide[a.id]);
   this.frozen=[...cab.root.children].filter(n=>!n.inert);
   this.frozen.forEach(n=>n.inert=true);
   this.el=document.createElement('div');
   this.el.className='mg-legends';this.el.setAttribute('role','dialog');
   this.el.setAttribute('aria-modal','true');this.el.setAttribute('aria-label',pick('传奇档案','Legends'));
   this.el.innerHTML=`<div class="lg-deck">
     <header><b>${pick('传奇档案','LEGENDS')}</b><small>MUGEN　 /　${String(this.crew.length).padStart(2,'0')}</small>
     ${button('close',pick('返回','Back')+'　×')}</header>
     <nav>${this.crew.map(a=>button('id-'+a.id,cab.io.portrait(a.i),'aria-label="'+a.name+'" title="'+a.name+'"')).join('')}</nav>
     <section>
       <div class="lg-head"></div>
       <div class="lg-stage">
         <canvas width="452" height="216"></canvas><span class="lg-counter"></span>
         <span class="lg-flag"></span><i></i>
       </div>
       <div class="lg-keys"></div><article></article>
     </section>
    </div>`;
   cab.root.append(this.el);
   this.canvas=this.el.querySelector('.lg-stage canvas');
   this.off=document.createElement('canvas');this.off.width=640;this.off.height=360;
   this.ctx=this.canvas.getContext('2d');this.ctx.imageSmoothingEnabled=false;
   this.el.onclick=e=>{const b=e.target.closest('[data-demo]');if(b){e.stopPropagation();this.act(b.dataset.demo)}};
   this.select(id,move);
   this.el.querySelector('[data-demo=close]').focus({preventScroll:true});
 }
 select(id,move){
   const hero=this.hero=this.crew.find(a=>a.id===id);
   this.sim=new Rehearsal(id,move);
   this.profile=false;this.time=0;this.paused=false;
   const root=this.el,x=id==='x',kit=x?null:MugenSquad.kit(id);
   root.style.setProperty('--accent',hero.color);
   for(const b of root.querySelectorAll('nav button'))b.setAttribute('aria-pressed',String(b.dataset.demo==='id-'+id));
   const fac=x?'BOSS':I18n.t(Factions.fullNames[Factions.names.indexOf(hero.faction)]||hero.faction);
   root.querySelector('.lg-head').innerHTML='<strong>'+hero.name+'</strong><span>'+fac+'　/　'+(kit?.role||pick('幻影','Phantom'))+'</span>';
   root.querySelector('.lg-flag').textContent=x?pick('首领观察','BOSS STUDY'):pick('技能预览','SKILL PREVIEW');
   const keys=x?[]:[['j',pick('轻击','Light')],['k',pick('重击','Heavy')],['l',kit.skill],['u',kit.ult]];
   root.querySelector('.lg-keys').innerHTML=keys.map(([k,title])=>button(k,'<b>'+k.toUpperCase()+'</b>'+title,'aria-pressed="'+(k===move)+'"')).join('')+
     button('pause','Ⅱ','aria-label="'+pick('暂停或播放','Pause or play')+'"')+button('replay','↻','aria-label="'+pick('重播','Replay')+'"');
   const a=this.sim.g.player;
   this.description=x?pick('未知信号触发 X 幻影时，所有真人进入同屏格斗，共同挑战 X。单人可用 Tab 换人。','A Phantom X signal takes all pilots to a shared fighting stage. Tag with Tab in solo play.'):
     ({j:id==='zoe'?pick('重力手套近身快拳，可连按 J、J、K 接转身上勾拳。','Quick glove strikes. Chain J, J, K into a spinning uppercut.'):
         pick('连续轻击，观察有效距离和连段。','Watch the reach and timing of repeated light attacks.'),
       k:id==='zoe'?pick('远距离可按住 K 蓄力，松开发射异能球。近身改为转身上勾拳击飞。','Hold and release K at range to shoot an orb. Up close, spin into a launching uppercut.'):
         pick('轻点 K 重击，长按蓄力后松开。附加效果取决于武器和天赋。','Tap K for Heavy or hold and release to charge. Bonus effects depend on your weapon and talents.'),
       l:kit.skillInfo+'　'+pick('冷却 ','Cooldown ')+(a.cdMax/60).toFixed(1)+'s',u:kit.ultInfo})[move]+
     (a.system==='orbit'&&id!=='zoe'&&['j','k'].includes(move)?pick('　命中击退。','　Hits repel.'):'');
   this.text();this.draw();
 }
 text(){
   const a=this.hero;
   this.el.querySelector('article').innerHTML=button('bio',this.profile?pick('看招式','Moves'):pick('看档案','Profile'))+
     '<div>'+(this.profile?'<strong>“'+a.line+'”</strong><br>'+a.bio:this.description)+'</div>';
 }
 act(key){
   const s=this.sim;
   if(key==='close'){
     const parent=this.parent;
     this.parent=null;this.destroy();this.cab.panel=parent;
     this.previous?.focus({preventScroll:true});sound.play('back');return;
   }
   if(key==='pause'){this.paused=!this.paused;this.el.querySelector('[data-demo=pause]').textContent=this.paused?'▶':'Ⅱ';return}
   if(key==='bio'){this.profile=!this.profile;this.text();return}
   if(key==='replay'){this.select(s.id,s.move);return}
   if(key.startsWith('id-'))this.select(key.slice(3),s.move);
   else if(s.id!=='x')this.select(s.id,key);
   sound.play('select');
 }
 draw(){
   const s=this.sim,g=s.g;
   MugenView.draw(this.off.getContext('2d'),g,false,this.cab.io.reduce,true);
   if(g.arena||g.phantom)this.ctx.drawImage(this.off,0,g.phantom?0:34,640,g.phantom?320:306,0,0,452,216);
   else this.ctx.drawImage(this.off,144,113,452,216,0,0,452,216);
   const count=this.el.querySelector('.lg-counter');
   count.textContent=g.arena||g.phantom?'X':s.hits+' HIT　'+s.damage+' DMG';
   this.el.querySelector('.lg-stage i').style.transform='scaleX('+s.frame/s.length+')';
 }
 tick(t,ms){
   if(this.paused)return;
   this.time+=Math.min(100,ms||16.67)*.06;
   while(this.time>=1){
     this.sim.step();this.time--;
     if(this.cab.io.reduce&&this.sim.frame===this.sim.length){this.act('pause');break}
   }
   this.draw();
 }
 key(e){
   if(e.repeat)return true;
   const cmd={KeyJ:'j',KeyK:'k',KeyL:'l',KeyU:'u',Escape:'close',KeyB:'close',Space:'pause',KeyR:'replay'}[e.code];
   if(cmd)this.act(cmd);
   else if(e.code==='Tab')return false;
   else if(e.code==='Enter')this.el.contains(document.activeElement)&&document.activeElement.click();
   else if(e.code.startsWith('Arrow')){
     const i=this.crew.indexOf(this.hero),d=['ArrowUp','ArrowLeft'].includes(e.code)?-1:1;
     const id=this.crew[(i+d+this.crew.length)%this.crew.length].id;
     this.act('id-'+id);this.el.querySelector('[data-demo="id-'+id+'"]').focus();
   }
   return true;
 }
 blur(){}
 up(){}
 destroy(){
   this.el.remove();this.frozen.forEach(n=>n.inert=false);
   this.parent?.destroy();
 }
}
window.MugenLegends=Object.assign(Legends,{Rehearsal});
})();
