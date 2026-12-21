// Frozen-combat shop. Inventory, random offers and awards live on the run.
// A preview never spends currency. A separate action always confirms the choice.
(() => {
'use strict';
const {pick}=I18n,{models}=MugenDepot;
const cast=h=>I18n.cast.find(c=>c.id===h.id);
const label={
 main:['主武器','Primary'],side:['副武器','Signature'],skill:['技能 L','Skill L'],
 ult:['必杀 U','Super U'],tech:['战术','Tactic'],item:['补给','Supply']
};
const tabs=[['随机商店','Shop'],['装备与技能','Loadout'],['游戏厅','Arcade']];
const money=n=>'<i class="mk-coin"></i>'+n;
const art=id=>'<canvas width="112" height="56" data-ink="'+id+'"></canvas>';
const btn=(id,text,cls='',disabled=false)=>'<button type="button" data-shop="'+id+'" class="'+cls+'"'+(disabled?' disabled':'')+'>'+text+'</button>';
const rank=c=>c.max===3?'Lv.'+c.level:pick(...label[c.type]);
const modelName=k=>pick(...models[k]);
const meter=(n,max)=>'<i class="mk-meter">'+[1,2,3].slice(0,max).map(i=>'<i class="'+(n>=i?'lit':'')+'"></i>').join('')+'</i>';
class Market {
 constructor(cab){
   this.cab=cab;this.g=cab.run;this.d=this.g.depot;
   this.i=this.d.gift?.i??this.g.slot;
   this.tab=0;this.sel=0;this.msg='';
   this.d.open();
   const el=this.el=document.createElement('div');
   el.className='mk-shell'+(cab.io.reduce?' still':'');
   el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
   el.setAttribute('aria-label',pick('星港补给站','Starport Supply'));
   for(const node of cab.root.children)node.inert=true;
   cab.root.append(el);
   el.addEventListener('click',e=>{
     const b=e.target.closest('[data-shop]');
     if(!b||b.disabled||this.arcade)return;
     if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-shop]')!==b)return;
     if(b.dataset.shop==='buy'&&e.pointerType==='touch'){
       if(this.lastBuy&&performance.now()-this.lastBuy<380)return;
       this.lastBuy=performance.now();
     }
     this.action(b.dataset.shop);
   });
   this.render(true);
 }
 get h(){return this.g.heroes[this.i]}
 get list(){
   if(this.d.gift)return this.d.gift.options.map(id=>({id}));
   return this.d.stock[this.i].concat([{id:'ammo'},{id:'med'}]);
 }
 statline(main,model,upgrade=false){
   const s=this.d.stats(this.i,main,model,Number(upgrade));
   const current=this.d.stats(this.i,main);
   const dmg=(v,key)=>{
     const diff=v*s.pellets-current[key]*current.pellets;
     return v+mul+(diff>0?'<i class="plus">▲</i>':diff<0?'<i class="minus">▼</i>':'');
   };
   const mul=s.pellets>1?'×'+s.pellets:'';
   return '<div class="mk-stats">'+[
    [pick('轻击','Light'),dmg(s.light,'light')],[pick('满蓄','Heavy'),dmg(s.heavy,'heavy')],
    [pick('射程','Reach'),s.range],[pick('次/秒','Hits/s'),s.rate]
   ].map(([k,n])=>'<div><span>'+k+'</span><b>'+n+'</b></div>').join('')+'</div>';
 }
 offer({id,sold},j){
   const c=this.d.info(this.i,id),gift=this.d.gift;
   if(sold)c.level=c.current;
   const cost=sold?pick('已购','Sold'):gift?pick('任选','Free'):money(c.price);
   return btn('pick'+j,
    '<em>'+pick(...label[c.type])+'</em>'+art(id)+'<b>'+c.name+'</b>'+
    '<span><small>'+(c.max===3?rank(c):c.max?'◆':'')+'</small><strong>'+cost+'</strong></span>',
    'mk-card mk-t'+c.tier+(this.sel===j?' marked':'')+(sold?' sold':''));
 }
 detail(){
   const {id,sold}=this.list[this.sel],c=this.d.info(this.i,id),a=cast(this.h);
   if(sold&&c.current){c.level=c.current;c.description=c.now}
   const gun=!!models[id],main=c.type==='main',side=c.type==='side',gift=this.d.gift;
   const context=main?modelName(this.h.model):side?a.weapon:c.type==='skill'?'L · '+a.skill:c.type==='ult'?'U · '+a.ult:a.name;
   const title=gun&&!sold?modelName(this.h.model)+' → '+c.name:context;
   const reason=sold?pick('本次已购','Sold'):c.capped?pick('已满','Full'):this.d.coins<c.price?pick('金币不足','Not enough coins'):'';
   const upgrade=!sold&&!c.capped&&['blade','gun'].includes(id);
   const text=gift?pick('领取','Claim'):reason||(c.max===3?(c.current?pick('升级','Upgrade'):pick('学习','Learn')):pick('购买','Buy'));
   return '<section class="mk-detail mk-t'+c.tier+'">'+
    '<div class="mk-kicker">'+title+'</div><h3>'+c.name+' '+(c.max===3?meter(c.level,3):'')+'</h3>'+
    '<p>'+(gift&&c.capped?pick('已满，换取 20 金币。','Full. Redeem for 20 coins.'):c.description)+
    (gun&&!sold?pick(' 装备并补 12 发。',' Equip and load 12 rounds.'):'')+'</p>'+
    (main||side?this.statline(main,gun?id:null,upgrade):!sold&&c.current&&c.now?'<small>'+pick('当前 · ','Now · ')+c.now+'</small>':'')+
    '<div class="mk-feedback" aria-live="polite">'+this.msg+'</div>'+
    btn('buy',text+(!gift&&!sold&&!c.capped?money(c.price):''),'mk-pay',!!(!gift&&reason))+'</section>';
 }
 shelf(){
   const gift=this.d.gift,list=this.list;
   return '<div class="mk-floor'+(gift?' mk-draft':'')+'"><div class="mk-goods">'+
   (gift?'<h3>'+cast(this.h).name+' · '+pick('选一张免费卡','Choose one free card')+'</h3>':'')+
   '<div class="mk-grid">'+list.slice(0,gift?3:-2).map((o,j)=>this.offer(o,j)).join('')+'</div>'+
   (gift?'':'<div class="mk-refill">'+list.slice(-2).map(({id},j)=>{
      const k=list.length-2+j,c=this.d.info(this.i,id);
      return btn('pick'+k,art(id)+'<b>'+(j?'HP +36':pick('弹药 +15','Ammo +15'))+'</b>'+money(c.price),this.sel===k?'marked':'');
   }).join('')+'</div>')+'</div>'+this.detail()+'</div>';
 }
 loadout(){
   const h=this.h,a=cast(h),d=this.d,i=this.i;
   const weapons=[h.model,h.id].map((k,j)=>
     '<article><div class="mk-weapon">'+art(k)+'<div><span>'+pick(...(j?label.side:label.main))+
     (j===Number(!h.primary)?pick(' · 手持',' · In hand'):'')+'</span><h3>'+(j?a.weapon:modelName(k))+'</h3></div></div>'+
     this.statline(!j)+'</article>').join('');
   const skills=[['L',a.skill,'skill',(h.cdMax/60).toFixed(1)+'s'],['U',a.ult,'ult',Math.floor(h.energy)+'%']].map(([key,name,k,v])=>
     '<div><em>'+key+'</em>'+name+' '+meter(h.book[k]||0,3)+'<b>'+v+'</b></div>').join('');
   const learned=Object.keys(h.book).filter(k=>h.book[k]&&!models[k]).map(k=>d.info(i,k));
   return '<div class="mk-load"><section><div class="mk-arms">'+weapons+'</div>'+
     '<div class="mk-rack">'+Object.keys(models).filter(k=>k==='tb7'||h.book[k]).map(k=>btn('arm-'+k,modelName(k),h.model===k?'marked':'')).join('')+'</div>'+
     '<div class="mk-skills">'+skills+'</div><small>'+pick('F 切换主副武器。主枪轻击耗 1 发，重击耗 2 发，最后 1 发也能蓄力。伤害显示单发 × 弹数。','F to swap. J costs 1, K costs 2 or the last round. Damage per shot × count.')+'</small></section>'+
     '<section class="mk-learn"><h3>'+pick('已学卡牌','Learned')+' · '+learned.length+'</h3>'+
     (learned.length?learned.map(c=>'<div>'+art(c.id)+'<div>'+c.name+' <b>Lv.'+c.current+'</b><p>'+c.now+'</p></div></div>').join(''):
     '<p>'+pick('去商店学习技能，或在游戏厅赢取免费卡牌。同一卡牌可升到 3 级。','Buy skills or win cards in the arcade. Learn a card up to three times.')+'</p>')+
     '</section></div>';
 }
 games(){
   return '<section class="mk-games">'+[
    ['luck',pick('星纹翻牌','Star Pairs'),pick('六次机会，找出三对相同的星纹。','Match three pairs in six turns.')],
    ['arcade',pick('星轨捕手','Star Catcher'),pick('驾驶飞船躲开地雷，15 秒内接住星星。','Dodge mines and collect stars for 15 seconds.')]
   ].map(([id,name,tip],j)=>{
     const spent=this.d.used[j]===this.g.level;
     return '<article class="mk-t'+(j+2)+'">'+art(id)+'<h3>'+name+'</h3><p>'+tip+'</p>'+
       btn('play'+j,spent?pick('下关再来','Next stage'):pick('开始游戏','Play'),'mk-pay',spent)+'</article>';
   }).join('')+'<p>'+pick('每关各玩一次。每颗星奖励 20 金币，至少一星可为','Once per game per stage. Earn 20 coins per star and win a card for ')+
   '<b> '+cast(this.h).name+' </b>'+pick('选择一张卡牌。','with one star or more.')+'</p></section>';
 }
 render(fresh=false,focus=''){
   const {d,el}=this,gift=d.gift;
   const title=gift?pick('奖励卡包','Prize pack'):pick('星港补给站','Starport Supply');
   const sign=gift?'★'.repeat(gift.stars)+'　+'+gift.credit:pick('第 '+this.g.level+' 关','STAGE '+this.g.level);
   el.innerHTML='<div class="mk-board'+(fresh?' dealt':'')+'">'+
    '<div class="mk-head"><canvas width="500" height="112" data-ink="stall"></canvas>'+
    '<div><small>MUGEN　/　'+sign+'</small><h2>'+title+'</h2><b>'+money(d.coins)+'</b></div>'+
     (gift?'':btn('leave','<span>'+pick('返回战场','Return')+'</span> ×','mk-leave'))+'</div>'+
    (gift?'':'<div class="mk-line"><nav>'+tabs.map((t,n)=>btn('tab'+n,pick(...t),n===this.tab?'here':'')).join('')+'</nav>'+
     '<div class="mk-heroes">'+this.g.heroes.map((h,n)=>btn('hero'+n,this.cab.io.portrait(cast(h).i)+
     '<span>'+cast(h).name+'</span>',n===this.i?'here':'')).join('')+'</div></div>')+
    '<div class="mk-body">'+(gift?'':('<div class="mk-brief"><b>'+cast(this.h).name+'</b><span>HP '+Math.ceil(this.h.hp)+'/'+this.h.maxHp+'</span><span>'+modelName(this.h.model)+' '+this.h.ammo+'/'+this.h.maxAmmo+'</span>'+
      (this.tab===0?btn('roll',pick('换一批','Refresh')+' ↻'):'')+'</div>'))+
    (gift||!this.tab?this.shelf():this.tab===1?this.loadout():this.games())+'</div></div>';
   el.querySelector('.mk-leave')?.setAttribute('aria-label',pick('返回战场','Return to combat'));
   this.ink=[...el.querySelectorAll('canvas[data-ink]')].map(c=>[c.getContext('2d'),c.dataset.ink]);
   this.last=-1;this.draw(this.frame||0);
   if(fresh)el.scrollTop=0;
   (el.querySelector('[data-shop="'+focus+'"]:enabled')||el.querySelector('.marked,.mk-games button:enabled')||el.querySelector('button'))?.focus({preventScroll:true});
 }
 action(key){
   sound.unlock();
   const d=this.d,n=Number(key.slice(-1)),gift=d.gift;
   this.msg='';
   if(key==='leave'&&!gift){
     sound.play('back');this.destroy();this.cab.market=null;this.cab.resume();return;
   }
   if(key.startsWith('pick')){
     this.sel=Number(key.slice(4));this.render(false,key);sound.play('move');
     this.el.querySelector('.mk-pay')?.scrollIntoView({block:'nearest'});return;
   }
   if(key==='buy'){
     const {id}=this.list[this.sel],c=d.info(this.i,id);
     const ok=gift?d.take(id):this.sel>=d.stock[this.i].length?d.supplies(this.i,id):d.buy(this.i,this.sel);
     if(!ok)return;
     this.msg='✓ '+c.name+(c.max===3?' Lv.'+c.level:'');
     if(gift){this.tab=0;this.sel=0}
     sound.play('charge');this.render(!!gift,'pick'+this.sel);return;
   }
   if(gift)return;
   if(key.startsWith('tab'))this.tab=n;
   else if(key.startsWith('hero'))this.i=n;
   else if(key.startsWith('arm-'))d.equip(this.i,key.slice(4));
   else if(key==='roll')d.open();
   else if(key.startsWith('play')){
     const ticket=d.start(this.i,n);
     if(!ticket)return;
     this.el.replaceChildren();
     this.arcade=new MugenArcade(this.el,{...ticket,reduce:this.cab.io.reduce,onFinish:stars=>{
       this.arcade=null;d.finish(stars);this.sel=0;
       this.render(true);
     }});
     return;
   }
   this.sel=0;sound.play('select');this.render(true,key);
 }
 key(e){
   if(this.arcade)return this.arcade.key(e);
   const code=e.code;
   if(e.repeat)return true;
   if(['Escape','KeyB','KeyP'].includes(code)){if(!this.d.gift)this.action('leave');return true}
   if(['Enter','Space','NumpadEnter'].includes(code)){if(this.el.contains(document.activeElement))document.activeElement.click();return true}
   if(!this.d.gift&&/^Digit[123]$/.test(code)){this.action('hero'+(Number(code.slice(-1))-1));return true}
   if(code==='Tab'||code.startsWith('Arrow')){
     const buttons=[...this.el.querySelectorAll('button:not(:disabled)')],idx=buttons.indexOf(document.activeElement);
     const step=e.shiftKey||code==='ArrowUp'||code==='ArrowLeft'?-1:1;
     buttons[(idx+step+buttons.length)%buttons.length]?.focus();return true;
   }
   return true;
 }
 up(code){this.arcade?.up(code)}
 blur(){this.arcade?.blur()}
 draw(t){
   for(const [ctx,id] of this.ink){
     ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
     if(id==='stall')MugenInk.stall(ctx,t);
     else MugenInk.card(ctx,id,t);
   }
 }
 tick(t,ms){
   if(this.arcade){this.arcade.tick(t,ms);return}
   const f=this.cab.io.reduce?0:Math.floor(t/80)*5;
   if(f!==this.last){this.last=f;this.frame=f;this.draw(f)}
 }
 destroy(){
   this.arcade?.destroy();this.el.remove();
   for(const node of this.cab.root.children)node.inert=false;
 }
}
window.MugenMarket=Market;
})();
