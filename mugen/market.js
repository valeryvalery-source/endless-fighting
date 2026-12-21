// Frozen-combat shop. Inventory, random offers and awards live on the run.
// A preview never spends currency. A separate action always confirms the choice.
(() => {
'use strict';
const {pick}=I18n,{models}=MugenDepot;
const cast=h=>I18n.cast.find(c=>c.id===h.id);
const label={
 main:['主武器','Primary'],side:['副武器','Signature'],skill:['技能 L','Skill L'],
 ult:['必杀 U','Super U'],element:['元素','Element'],tech:['战术','Tactic'],item:['补给','Supply']
};
const price=c=>c.currency==='coins'?money(c.price):'$'+c.price;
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
   this.sel=0;this.msg='';this.station=this.g.stop;
   this.title=this.station==='sam'?pick('山姆叔叔商城','Uncle Sam Mall'):this.station==='mystery'?pick('神秘商人','Mystery Trader'):pick('解密游戏厅','Puzzle Arcade');
   const el=this.el=document.createElement('div');
   el.className='mk-shell mk-'+this.station+(cab.io.reduce?' still':'');
   el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
   el.setAttribute('aria-label',this.title);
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
   const cost=sold?pick('已购','Sold'):gift?pick('任选','Free'):price(c);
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
   const reason=sold?pick('本次已购','Sold'):c.capped?pick('已满','Full'):this.d[c.currency]<c.price?(c.currency==='coins'?pick('金币不足','Need gold'):pick('现金不足','Need cash')):'';
   const upgrade=!sold&&!c.capped&&['blade','gun'].includes(id);
   const text=gift?pick('领取','Claim'):reason||(c.max===3?(c.current?pick('升级','Upgrade'):pick('学习','Learn')):pick('购买','Buy'));
   return '<section class="mk-detail mk-t'+c.tier+'">'+
    '<div class="mk-kicker">'+title+'</div><h3>'+c.name+' '+(c.max===3?meter(c.level,3):'')+'</h3>'+
    '<p>'+(gift&&c.capped?pick('已满，换取 $50。','Full. Redeem for $50.'):c.description)+
    (gun&&!sold?pick(' 装备并补 12 发。',' Equip and load 12 rounds.'):'')+'</p>'+
    (main||side?this.statline(main,gun?id:null,upgrade):!sold&&c.current&&c.now?'<small>'+pick('当前 · ','Now · ')+c.now+'</small>':'')+
    '<div class="mk-feedback" aria-live="polite">'+this.msg+'</div>'+
    btn('buy',text+(!gift&&!sold&&!c.capped?price(c):''),'mk-pay',!!(!gift&&reason))+'</section>';
 }
 shelf(){
   const gift=this.d.gift,list=this.list;
   return '<div class="mk-floor'+(gift?' mk-draft':'')+'"><div class="mk-goods">'+
   (gift?'<h3>'+cast(this.h).name+' · '+pick('选一张免费卡','Choose one free card')+'</h3>':'')+
   '<div class="mk-grid">'+list.slice(0,gift?3:-2).map((o,j)=>this.offer(o,j)).join('')+'</div>'+
   (gift?'':'<div class="mk-refill">'+list.slice(-2).map(({id},j)=>{
      const k=list.length-2+j,c=this.d.info(this.i,id);
      return btn('pick'+k,art(id)+'<b>'+(j?'HP +36':pick('弹药 +15','Ammo +15'))+'</b>'+price(c),this.sel===k?'marked':'');
   }).join('')+'</div>')+'</div>'+this.detail()+'</div>';
 }
 games(){
   const d=this.d;
   const games=[
    ['luck',pick('星纹翻牌','Star Pairs'),pick('记住星纹，六次机会配成三对。','Match three pairs in six turns.')],
    ['arcade',pick('星轨捕手','Star Catcher'),pick('飞船躲地雷，15 秒内收集金卡。','Dodge mines and catch cards in 15s.')],
    ['cipher',pick('密钥回路','Cipher Circuit'),pick('限时接通电路。失败或中断扣 $100，不足则扣光并全队 −10 HP。','Link the circuit in time. Fail or quit: lose $100, or all cash and 10 HP each if short.')],
    ['salvo',pick('星港突围','Starport Run'),pick('俯视飞行，穿过三波弹幕。剩余护盾越多，星级越高。','Fly through three waves. Keep shields for more stars.')]
   ];
   const receipt=d.receipt;
   const note=receipt?pick('解密失败 · −$','Cipher failed · −$')+receipt.penalty+(receipt.hp?' · −10 HP':''):this.msg;
   return '<section class="mk-games">'+[3,2,0,1].map(j=>{
     const [id,name,tip]=games[j],spent=d.used[j]===this.g.level;
     return '<article class="mk-t'+[2,1,3,4][j]+'">'+art(id)+'<h3>'+name+'</h3><p>'+tip+'</p>'+
       btn('play'+j,spent?pick('下关再来','Next stage'):pick('开始游戏','Play'),'mk-pay',spent)+'</article>';
   }).join('')+'<p>'+(note?'<b role="status">'+note+'</b>　':'')+
   pick('每台每关一次。每星 +$80，三星再得 1 金币。至少一星可为','One try each per stage. $80 per star, +1 gold at three stars. Win a card for ')+
   '<b> '+cast(this.h).name+' </b>'+pick('选一张卡。','with one star or more.')+'</p></section>';
 }
 render(fresh=false,focus=''){
   const {d,el}=this,gift=d.gift,hall=this.station==='arcade';
   const title=gift?pick('奖励卡包','Prize pack'):this.title;
   const sign=gift?'★'.repeat(gift.stars)+'　+$'+gift.credit+(gift.stars===3?' +1 ◆':''):pick('第 '+this.g.level+' 关','STAGE '+this.g.level);
   el.innerHTML='<div class="mk-board'+(fresh?' dealt':'')+'">'+
    '<div class="mk-head"><canvas width="500" height="112" data-ink="stall"></canvas>'+
    '<div><small>MUGEN　/　'+sign+'</small><h2>'+title+'</h2><b><span>$'+d.cash+'</span>'+money(d.coins)+'</b></div>'+
     (gift?'':btn('leave','<span>'+pick('出发','Deploy')+'</span> →','mk-leave'))+'</div>'+
    (gift?'':'<div class="mk-line"><nav>'+btn('bag',pick('装备背包','Backpack'))+
     (hall?'':btn('roll',pick('换一批','Refresh')+' ↻'))+'</nav>'+
     '<div class="mk-heroes">'+this.g.heroes.map((h,n)=>btn('hero'+n,this.cab.io.portrait(cast(h).i)+
     '<span>'+cast(h).name+'</span>',n===this.i?'here':'')).join('')+'</div></div>')+
    '<div class="mk-body">'+(gift?'':('<div class="mk-brief"><b>'+cast(this.h).name+'</b><span>HP '+Math.ceil(this.h.hp)+'/'+this.h.maxHp+'</span><span>'+modelName(this.h.model)+' '+this.h.ammo+'/'+this.h.maxAmmo+'</span>'+
      '<em>'+(hall?pick('选领奖人','Pick recipient'):this.station==='sam'?pick('现金交易','Cash shop'):pick('核心收金币','Gold for cores'))+'</em></div>'))+
    (gift||!hall?this.shelf():this.games())+'</div></div>';
   el.querySelector('.mk-leave')?.setAttribute('aria-label',pick('出发','Deploy'));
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
     sound.play('back');this.cab.closeMarket();return;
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
     if(gift)this.sel=0;
     sound.play('charge');this.render(!!gift,'pick'+this.sel);return;
   }
   if(gift)return;
   if(key==='bag'){
     this.el.hidden=true;this.cab.merchant=this;
     const bag=this.cab.panel=new MugenPack(this.cab);
     bag.i=this.i;bag.render();return;
   }
   else if(key.startsWith('hero'))this.i=n;
   else if(key==='roll')d.open(this.station);
   else if(key.startsWith('play')){
     const ticket=d.start(this.i,n);
     if(!ticket)return;
     this.el.replaceChildren();this.el.scrollTop=0;
     const Cart=n===3?MugenBarrage:n===2?MugenCipher:MugenArcade;
     this.arcade=new Cart(this.el,{...ticket,level:this.g.level,faction:this.cab.faction,theme:this.g.room.theme,reduce:this.cab.io.reduce,
       // Commit when the result appears. Reloading on a win must not turn
       // that win into a failed attempt before the claim button unlocks.
       onResult:stars=>d.finish(stars),onFinish:stars=>{
       this.arcade=null;if(d.ticket)d.finish(stars);this.sel=0;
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
     if(id==='stall')MugenInk.stall(ctx,t,this.station);
     else if(id.startsWith('core-'))MugenPack.element(ctx,id.slice(5),t);
     else if(id==='salvo'){
       ctx.save();ctx.translate(56,26);ctx.scale(1.85,1.85);
       MugenSquadron.pilot(ctx,this.cab.faction,t,0);ctx.restore();
     }else MugenInk.card(ctx,id,t);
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
