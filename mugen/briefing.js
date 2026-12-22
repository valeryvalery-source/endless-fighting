// The radio owns input while open. Its radar clock never advances the fight.
(()=>{
'use strict';
const {pick}=I18n;
function reading(info,weak){
 const close=(info.melee>0)===weak;
 const [,zh,en]=MugenGear.elements[weak?info.weak:info.resist];
 const percent=n=>'<strong>'+(n>0?'+':'−')+Math.abs(n)+'%</strong>';
 return `<div class="mb-reading ${weak?'mb-weak':'mb-resist'}">
   <b>${weak?pick('弱点','Weak'):pick('抗性','Resists')}</b>
   <span>${close?pick('近战','Melee'):pick('远程','Ranged')}${percent(close?info.melee:info.ranged)}</span>
   <span>${pick(zh,en)}${percent(weak?info.bonus:info.penalty)}</span>
 </div>`;
}
class Briefing{
 constructor(cab,quiet){
   const g=cab.run,info=g.intel,place=MugenRoute.places[g.room.theme];
   const review=g.index>0||g.node.briefed;
   const officer=g.heroes.find(h=>h!==g.player&&h.hp>0)||g.player;
   const hero=I18n.cast.find(a=>a.id===officer.id);
   const {type}=g.room.waves[0][0];
   const target=g.mobs.find(m=>m.type===type)||MugenBeasts.list[type];
   this.cab=cab;this.time=0;this.reduce=cab.io.reduce;
   this.sample={type,rival:target.rival,genome:target.genome,age:0,
     x:0,z:0,speed:target.speed,color:target.color,lord:target.lord};
   const pct=value=>Math.round(value*100)+'%';
   this.locked=quiet;
   const el=this.el=document.createElement('div');
   el.className='mg-brief'+(this.reduce?' still':'');
   const shortcut=k=>cab.touch?'':'<kbd>'+k+'</kbd>';
   el.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="mb-title" aria-describedby="mb-line">
    <header><i aria-hidden="true"></i><b id="mb-title">${pick('战前简报','Combat briefing')}</b>
     <span>${pick(...place)}</span><em>0${g.node.depth+1} / 0${g.routeLength||8}</em></header>
    <div class="mb-grid">
     <div class="mb-scan">
      <div class="mb-radar"><canvas width="214" height="176" aria-hidden="true"></canvas></div>
      <div class="mb-target"><b>${pick(target.zh,target.en)}</b><span>${pick(...info.title)}</span></div>
     </div>
     <div class="mb-call">
      <div class="mb-talker">${cab.io.portrait(hero.i)}
       <b>${hero.name}</b><span aria-hidden="true">${[2,5,3,7,4,9,6,3,6,4,2].map((s,i)=>'<i style="--s:'+s+';--i:'+i+'"></i>').join('')}</span></div>
      <p id="mb-line">${pick(...info.line)}</p>
     </div>
     <div class="mb-data">${reading(info,true)}${reading(info,false)}</div>
    </div>
    <p class="mb-note"><span>${pick('敌方出招 ','Enemy tempo ')}${pct(g.attackRate)} · ${pick('伤害 ','Damage ')}${pct(g.threat)}</span><span>${pick('药水增益 ','Buffs ')}${pct(g.buffFactor)} · ${pick('惩罚 ','Penalty ')}${pct(g.penalty)}</span></p>
    <footer>
     <button data-brief="pack">${shortcut('B')}${pick('调整装备','Loadout')}</button>
     <button data-brief="go" class="gold">${shortcut('J')}${review?pick('继续战斗','Resume'):pick('进入战斗','Engage')}<i aria-hidden="true"></i></button>
    </footer>
   </section>`;
   cab.root.append(el);
   this.ctx=el.querySelector('canvas').getContext('2d');
   if(g.coop)el.querySelector('[data-brief=pack]').remove();
   this.buttons=Array.from(el.querySelectorAll('button'));
   el.onclick=e=>{
     const b=e.target.closest('button');
     if(b)this.press(b.dataset.brief);
   };
   this.buttons.at(-1).focus({preventScroll:true});
   this.tick(0,0);
   if(!quiet)sound.play('intelOpen');
 }
 press(action){
   sound.unlock();sound.play('select');
   this.cab.closeBriefing(action==='pack');
 }
 key(e){
   if(e.repeat)return true;
   if(['ArrowLeft','ArrowRight','Tab'].includes(e.code)){
     this.buttons[+(this.buttons.length>1&&document.activeElement===this.buttons[0])].focus({preventScroll:true});
     sound.play('move');
   }else if(e.code==='KeyB'&&!this.cab.net)this.press('pack');
   else if(['Space','Enter'].includes(e.code))this.press(document.activeElement?.dataset.brief||'go');
   else if(e.code==='KeyJ'||e.code==='Escape')this.press('go');
   return true;
 }
 up(){}
 blur(){}
 tick(t,ms){
   this.time+=Math.min(ms,100);
   if(!this.locked&&this.time>=520){this.locked=true;sound.play('intelLock')}
   const age=this.reduce?0:Math.floor(this.time*.06);
   if(age===this.last)return;
   this.last=age;
   const c=this.ctx,m=this.sample;
   c.clearRect(0,0,214,176);
   c.save();c.imageSmoothingEnabled=false;
   if(m.lord!=null){
     c.translate(107,145);m.age=age;m.heading=Math.PI+.46*Math.sin(age*.026);
     const project=(x,z,height)=>({x:z*1.08,y:-height*1.08-x*.15,depth:310+x});
     MugenArenaView.model(c,m,{x:0,y:0},project,age,this.reduce);c.restore();return;
   }
   const scale=m.rival?1.52:m.type>=32?1.13:2.35;
   c.translate(107,m.rival?151:139);c.scale(-scale,scale);
   m.age=age;MugenBeasts.draw(c,m,age);
   c.restore();
 }
 destroy(){this.el.remove()}
}
window.MugenBriefing=Briefing;
})();
