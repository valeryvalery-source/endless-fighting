// Shared squad stock. Inspecting an offer never spends the wallet.
(()=>{
'use strict';
const {pick}=I18n;
const cast=h=>I18n.cast.find(c=>c.id===h.id);
const labels={
 weapons:['武器','Guns'],ammo:['弹药','Ammo'],items:['道具','Items'],potions:['药水','Potions'],
 equipment:['装备','Gear'],armor:['护甲','Armor'],tech:['战术','Cards'],eternal:['永恒','Eternal']
};
const money=n=>'<i class="mk-coin"></i>'+n;
const price=c=>c.currency==='coins'?money(c.price):'$'+c.price;
const art=id=>'<canvas width="112" height="56" data-ink="'+id+'"></canvas>';
const btn=(id,text,cls='',disabled=false)=>'<button type="button" data-shop="'+id+'" class="'+cls+'"'+(disabled?' disabled':'')+'>'+text+'</button>';
class Market {
 constructor(cab,opt={}){
   this.cab=cab;this.g=cab.run;this.d=this.g.depot;this.l=this.g.locker;
   this.i=this.d.gift?.i??this.g.slot;
   this.sel=0;this.msg='';this.station=opt.shop||this.g.stop;this.page=0;
   const isHall=this.station==='arcade'||this.d.gift||this.d.receipt;
   this.title=isHall?pick('未知信号','Unknown signal'):this.station==='mystery'?pick('神秘商人','Mystery Trader'):pick('山姆叔叔商城','Uncle Sam Mall');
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
       const current=this.list[this.sel]?.id;
       if(current===this.lastItem&&this.lastBuy&&performance.now()-this.lastBuy<300)return;
       this.lastBuy=performance.now();this.lastItem=current;
     }
     this.action(b.dataset.shop);
   });
   if(!isHall){
     this.l.open(this.station);
     this.group=this.l.store.offers[0].group;
   }else if(!this.d.gift&&!this.d.receipt){
     const kind=Number.isInteger(opt.kind)?opt.kind:Math.floor(this.g.rand()*4);
     if(this.play(kind))return;
   }
   this.render(true);
 }
 play(n){
   const d=this.d,ticket=d.ticket||d.start(this.i,n);
   if(!ticket)return false;
   n=ticket.kind;
   const Cart=n===3?MugenBarrage:n===2?MugenCipher:MugenArcade;
   this.arcade=new Cart(this.el,{...ticket,level:Math.max(6,this.g.level+5),faction:this.cab.faction,
     theme:this.g.room.theme,reduce:this.cab.io.reduce,
     reward:s=>'+$'+s*200+'  +'+(s===3?3:1)+' ◆',
     onResult:stars=>d.finish(stars),
     onFinish:stars=>{
       this.arcade=null;if(d.ticket)d.finish(stars);this.sel=0;
       if(d.gift)this.render(true);else this.cab.closeMarket();
     }});
   return true;
 }
 get h(){return this.g.heroes[this.i]}
 get list(){
   if(this.d.gift)return this.d.gift.options.map(id=>({id}));
   return this.l.store.offers.filter(c=>c.group===this.group);
 }
 info(id){return this.d.gift?this.d.info(this.i,id):this.l.info(this.i,id)}
 statline(id){
   const s=this.d.weapon(this.i,id),mul=s.pellets>1?'×'+s.pellets:'';
   const damage=v=>Math.max(1,Math.round(v*this.h.load.attack))+mul;
   return '<div class="mk-stats">'+[
    [pick('轻击','Light'),damage(s.light)],[pick('满蓄','Heavy'),damage(s.heavy)],
    [pick('射程','Reach'),s.range],[pick('次/秒','Hits/s'),s.rate]
   ].map(([k,n])=>'<div><span>'+k+'</span><b>'+n+'</b></div>').join('')+'</div>';
 }
 offer(o,j){
   const {id,sold}=o,c=this.info(id),gift=this.d.gift;
   return btn('pick'+j,
    '<em>'+(gift?'★':o.unlimited?pick('常备','Refill'):pick('限购 1','Stock 1'))+'</em>'+art(id)+'<b>'+c.name+'</b>'+
    '<span><small>'+(c.max===3?'Lv.'+(sold?c.current:c.level):c.tier>=3?'◆':'')+'</small><strong>'+
    (sold?pick('已售','Sold'):gift?pick('任选','Free'):price(o))+'</strong></span>',
    'mk-card mk-t'+c.tier+(this.sel===j?' marked':'')+(sold?' sold':''));
 }
 detail(){
   const o=this.list[this.sel],{id,sold}=o,c=this.info(id),gift=this.d.gift;
   const gun=!!MugenDepot.models[id];
   const reason=gift?'':sold?pick('已售出','Sold'):c.capped?pick('已拥有或已满','Owned / full'):this.d[o.currency]<o.price?(o.currency==='coins'?pick('金币不足','Need gold'):pick('现金不足','Need cash')):'';
   const text=gift?pick('领取','Claim'):reason||pick('购买 ','Buy ');
   const h=this.h,k=this.l.kits[this.i],a=h.armory,group=o.group;
   const extras=gun?pick('购入后在背包装入武器栏。','Equip from your pack after purchase.'):
     group==='ammo'?pick('备用弹 ','Rounds ')+a.rounds+pick('　线圈 ','  Coils ')+a.coils+pick('　箭 ','  Arrows ')+a.arrows:
     group==='armor'||group==='equipment'?pick('空位自动穿戴，可在背包更换。','Auto-equip in free slots. Swap in pack.'):
     ['items','potions'].includes(group)?pick('持有 ','Owned ')+(k.stacks[id]||0)+pick('　背包可装配使用。','  Assign in pack.'):
     c.now?pick('当前 · ','Now · ')+c.now:'';
   return '<section class="mk-detail mk-t'+c.tier+'">'+
    '<div class="mk-kicker">'+cast(h).name+'　·　'+(gift?pick('免费卡','Free card'):pick(...labels[group]))+'</div>'+
    '<h3>'+c.name+'</h3><p>'+(gift&&c.capped?pick('已满，换取 $50。','Full. Redeem for $50.'):sold&&c.now?c.now:c.description)+'</p>'+
    (gun?this.statline(id):'')+'<small>'+extras+'</small>'+
    '<div class="mk-feedback" aria-live="polite">'+this.msg+'</div>'+
    btn('buy',text+(gift||reason?'':price(o)),'mk-pay',!!reason)+'</section>';
 }
 shelf(){
   const gift=this.d.gift,list=this.list,start=6*this.page;
   const tabs=gift?'':'<nav class="mk-tabs">'+Object.keys(labels).filter(k=>this.l.store.offers.some(a=>a.group===k)).map(k=>
     btn('tab-'+k,pick(...labels[k]),k===this.group?'here':'')).join('')+'</nav>';
   return tabs+'<div class="mk-floor'+(gift?' mk-draft':'')+'"><div class="mk-goods">'+
   (gift?'<h3>'+cast(this.h).name+' · '+pick('选一张免费卡','Choose a free card')+'</h3>':'')+
   '<div class="mk-grid">'+list.slice(start,start+6).map((o,j)=>this.offer(o,j+start)).join('')+'</div>'+
   (list.length>6?btn('flip',(this.page?'◀ ':'')+(this.page+1)+' / '+Math.ceil(list.length/6)+'　'+
     (this.page?pick('上一页','Previous'):pick('下一页 ▶','Next ▶')),'mk-more'):'')+'</div>'+this.detail()+'</div>';
 }
 render(fresh=false,focus=''){
   const {d,el}=this,gift=d.gift,hall=this.station==='arcade';
   const title=gift?pick('奖励卡包','Prize pack'):this.title;
   const sign=gift?'★'.repeat(gift.stars)+'　+$'+gift.credit+' +'+(gift.stars===3?3:1)+' ◆':pick('第 '+this.g.level+' 阶段','STAGE '+this.g.level);
   const menu=gift||hall?'':'<div class="mk-line"><nav>'+btn('bag',pick('装备背包','Pack'))+btn('roll',pick('换一批','Refresh')+' ↻')+'</nav>'+
     '<div class="mk-heroes">'+this.g.heroes.map((h,n)=>btn('hero'+n,this.cab.io.portrait(cast(h).i)+
     '<span>'+cast(h).name+'</span>',n===this.i?'here':'')).join('')+'</div></div>';
   const receipt=d.receipt;
   el.innerHTML='<div class="mk-board'+(fresh?' dealt':'')+'">'+
    '<div class="mk-head"><canvas width="500" height="112" data-ink="stall"></canvas>'+
    '<div><small>MUGEN　/　'+sign+'</small><h2>'+title+'</h2><b><span>$'+d.cash+'</span>'+money(d.coins)+'</b></div>'+
     (gift?'':btn('leave','<span>'+pick('返回星图','Map')+'</span> →','mk-leave'))+'</div>'+menu+
    '<div class="mk-body">'+(gift||hall?'':('<div class="mk-brief"><span>'+pick('全队共享库存','Shared stock')+'</span><span>'+
     pick('备弹 ','Rounds ')+this.h.armory.rounds+pick('　线圈 ','  Coils ')+this.h.armory.coils+pick('　箭 ','  Arrows ')+this.h.armory.arrows+'</span></div>'))+
    (hall&&!gift?'<section class="mk-draft"><p>'+pick('挑战已结束。','Attempt settled.')+
     (receipt?.penalty?' −$'+receipt.penalty:'')+(receipt?.hp?' −10 HP':'')+'</p>'+btn('leave',pick('继续','Continue'),'mk-pay')+'</section>':this.shelf())+'</div></div>';
   el.querySelector('.mk-leave')?.setAttribute('aria-label',pick('返回星图','Map'));
   this.ink=[...el.querySelectorAll('canvas[data-ink]')].map(c=>[c.getContext('2d'),c.dataset.ink]);
   this.last=-1;this.draw(this.frame||0);
   if(fresh)el.scrollTop=0;
   (el.querySelector('[data-shop="'+focus+'"]:enabled')||el.querySelector('.marked')||el.querySelector('button'))?.focus({preventScroll:true});
 }
 action(key){
   sound.unlock();const d=this.d;
   this.msg='';
   if(key==='leave'&&!d.gift){sound.play('back');this.cab.closeMarket();return}
   if(this.d.receipt)return;
   if(key.startsWith('pick')){
     this.sel=Number(key.slice(4));this.render(false,key);sound.play('move');
     this.el.querySelector('.mk-pay')?.scrollIntoView({block:'nearest'});return;
   }
   if(key==='buy'){
     const o=this.list[this.sel],c=this.info(o.id);
     if(d.gift){
       if(d.take(o.id)){sound.play('charge');this.cab.closeMarket()}
       return;
     }
     const ok=this.l.buy(this.i,o);
     this.msg=ok?'✓ '+cast(this.h).name+' · '+c.name:pick('库存已满','At capacity');
     sound.play(ok?'charge':'back');this.render(false,'pick'+this.sel);
     this.el.querySelector('.mk-pay')?.scrollIntoView({block:'nearest'});return;
   }
   if(d.gift)return;
   if(key==='bag'){
     this.el.hidden=true;this.cab.merchant=this;this.page=0;
     const bag=this.cab.panel=new MugenPack(this.cab);
     bag.i=this.i;bag.render();return;
   }
   if(key.startsWith('hero'))this.i=Number(key.slice(4));
   else{
     if(key==='roll'){
       this.l.open(this.station,true);
       if(!this.list.length)this.group=this.l.store.offers[0].group;
     }
     else if(key.startsWith('tab-'))this.group=key.slice(4);
     else if(key==='flip')this.page=1-this.page;
     if(key!=='flip')this.page=0;
     this.sel=this.page*6;
   }
   sound.play('select');this.render(key==='roll',key);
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
     else MugenPack.drawItem(ctx,id,t);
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
