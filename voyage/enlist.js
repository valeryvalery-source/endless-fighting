// First launch. Previewing a ship never changes the save or rolls its recruit.
(() => {
'use strict';
const {pick}=I18n;
const tint=['#74dfff','#ffd569','#69ffb3','#ff9e63','#ff90db'];
const abbreviations=['Union','Dynasty','Rebels','Brotherhood','Alliance'];
const action=(key,label,attrs='')=>'<button type="button" data-enlist="'+key+'" '+attrs+'>'+label+'</button>';

// The same distant planet frames every ship. Quantised cloud bands and a thin
// sunlit rim are painted once, so resizing never needs a running canvas loop.
function horizon(el){
 const c=el.getContext('2d');
 let seed=741;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(let i=0;i<490;i++){
  const x=Math.floor(rand()*el.width),y=Math.floor(rand()*el.height);
  c.fillStyle=['#283867','#435383','#807edd','#b4eaff','#56629f'][i%5];
  c.fillRect(x,y,1,1);
  if(i%26===1){
   c.fillRect(x-2,y,5,1);c.fillRect(x,y-2,1,5);
   c.fillStyle='#fffde7';c.fillRect(x,y,1,1);
  }
 }
 const {sin,cos,floor,hypot}=Math;
 const sea=['#0b1337','#131d4a','#1a2a5e','#1d3871','#254a8e','#2d61aa','#4185c3','#74bad6','#97ecfa'];
 for(let y=0;y<260;y++){
  for(let x=80;x<360;x++){
   const u=x-346,v=y-246,d=hypot(u,v),rim=244-d;
   if(rim<-15)continue;
   if(rim<0){
    c.fillStyle=rim>-.8?'#a5f5ff':rim>-2?'#4fc9ff':rim>-4?'#377ddd':rim>-7?'#2b599cc2':rim>-10?'#27469382':'#18377b66';
   }else{
    const cloud=(sin(y*.078)+cos(x*.116))*.51+sin((x+y)*.021)*1.4;
    const band=sin(rim*.35+cloud*1.08+cos(y*.1))+.36*sin(rim*1.2+cos(x*.214))+.4*rand();
    const light=6.5-6.5*Math.min(1,rim/86)**.54;
    c.fillStyle=sea[Math.min(8,Math.max(0,floor(light+Math.max(0,band*1.18+cloud*.4))))];
   }
   c.fillRect(x,y,1,1);
  }
 }
}

window.Enlist=class Enlist {
 constructor(options){
  Object.assign(this,options);
  this.m=new VoyageManifest(options);
  this.at=this.m.routeIndex;
  this.root.hidden=false;
  this.root.classList.add('enlist');
  this.root.innerHTML='<canvas class="en-horizon" width="360" height="260" aria-hidden="true"></canvas>'+
   '<section class="en-board"><header>'+
    action('free',icon('flag')+pick('全解锁','All access'),'title="'+pick('体验全部普通英雄，暂停进度','Try all regular fighters with progress paused')+'"')+
    '<canvas class="en-logo" width="202" height="42" aria-label="ENDLESS"></canvas>'+
    action('lang',pick('EN','中文'),'lang="'+pick('en','zh-CN')+'" aria-label="'+pick('Switch to English','切换到中文')+'"')+
   '</header><h2>'+pick('选择初始阵营','Choose a faction')+'</h2>'+
   '<div class="en-columns"><nav aria-label="'+pick('阵营','Factions')+'">'+
    this.m.routes.map((r,i)=>action('f'+i,
     '<canvas width="64" height="64" aria-hidden="true"></canvas><span class="en-full">'+(r.shortName||r.name)+'</span>'+
     '<span class="en-short">'+pick(i===0?'联合体':Factions.names[i],abbreviations[i])+'</span>'+icon('next'),
     'style="--mark:'+tint[i]+'" aria-label="'+r.name+'"')).join('')+
   '</nav><div class="en-crew" aria-live="polite"></div></div>'+
   '<footer>'+action('join',pick('随机招募一人','Recruit one at random')+icon('next'),'class="en-confirm"')+
   '<p>'+pick('<span>随机获得一位本阵营英雄。</span><span>抽到其他阵营英雄即可开启新航线。</span>','Start with one random fighter. Recruit from other factions to open their routes.')+'</p></footer></section>';
  this.$=selector=>this.root.querySelector(selector);
  this.$('.en-logo').getContext('2d').drawImage(document.getElementById('title'),0,0);
  horizon(this.$('.en-horizon'));
  this.root.onclick=e=>{
   const btn=e.target.closest('[data-enlist]');
   if(btn){sound.unlock();this.act(btn.dataset.enlist)}
  };
  this.select(this.at);
 }
 select(i){
  this.at=i;
  const route=this.m.routes[i];
  const options=route.members.filter(id=>!this.m.unlocked(id));
  const heroes=(options.length?options:route.members).map(id=>this.m.hero(id));
  this.root.style.setProperty('--en-hue',tint[i]);
  this.root.querySelectorAll('nav button').forEach((btn,j)=>{
   btn.setAttribute('aria-pressed',i===j);
   Factions.draw(btn.querySelector('canvas').getContext('2d'),j,0,i===j);
  });
  this.$('.en-crew').innerHTML=
   '<div class="en-flight"><div class="en-ship" style="background-position:'+(i*25)+'% center"></div></div>'+
   '<h3>'+route.name+'<span> / </span>'+route.ship+'</h3><p>'+route.mission+'</p>'+
   '<div class="en-pool">'+heroes.map(h=>'<div style="--glow:'+h.color+'" title="'+h.weapon+'">'+
    this.portrait(h.i)+'<span>'+h.name+'</span></div>').join('')+'</div>';
 }
 show(hero){
  this.hero=hero;
  const route=this.m.routes[this.at];
  this.put('fighter',hero.id);
  this.$('.en-board').innerHTML='<h2>'+pick('英雄报到','Fighter ready')+'</h2>'+
   '<div class="en-arrival" style="--glow:'+hero.color+'" aria-live="polite"><div class="en-dossier">'+
   '<p>'+route.name+' · '+route.ship+'</p>'+this.portrait(hero.i)+'<h3>'+hero.name+'</h3><span>'+hero.weapon+
   '</span></div><p>“'+hero.line+'”</p></div>'+
   action('go',pick('开始游戏','Start game')+icon('next'),'class="en-confirm"');
  this.$('[data-enlist=go]').focus({preventScroll:true});
  sound.play('beacon');
 }
 exit(){
  this.root.onclick=null;
  this.root.classList.remove('enlist');
  this.root.style.removeProperty('--en-hue');
  this.root.hidden=true;
  this.root.replaceChildren();
  this.onExit(this.hero);
 }
 act(k){
  if(this.hero){if(k==='go')this.exit();return}
  if(k==='lang'){this.onLanguage();return}
  if(k==='free'){this.m.toggleFree();this.exit();return}
  if(k==='join'){
   const hero=this.m.startFaction(this.at);
   if(hero)this.show(hero);
   else this.exit();
   return;
  }
  if(/^f[0-4]$/.test(k)){this.select(+k[1]);sound.play('select')}
 }
 key(code){
  if(['Enter','Space','NumpadEnter','KeyJ'].includes(code)){
   sound.unlock();
   const focus=document.activeElement;
   const targeted=code!=='KeyJ'&&this.root.contains(focus)&&focus.matches('button:focus-visible')&&focus.dataset.enlist;
   if(this.hero)this.act('go');
   else if(targeted&&targeted!=='f'+this.at)this.act(targeted);
   else this.act('join');
   return true;
  }
  if(this.hero)return false;
  const d=['ArrowLeft','KeyA','ArrowUp','KeyW'].includes(code)?-1:['ArrowRight','KeyD','ArrowDown','KeyS'].includes(code)?1:0;
  if(!d&&!/^Digit[1-5]$/.test(code))return false;
  sound.unlock();
  this.act('f'+(d?(this.at+d+5)%5:+code[5]-1));
  this.$('[data-enlist=f'+this.at+']').focus({preventScroll:true});
  return true;
 }
};
})();
