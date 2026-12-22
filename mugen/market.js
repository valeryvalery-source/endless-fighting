// Shared squad stock. Inspecting an offer never spends the wallet.
(()=>{
'use strict';
const {pick}=I18n;
const cast=h=>I18n.cast.find(c=>c.id===h.id);
const labels={
 weapons:['武器','Guns'],ammo:['弹药','Ammo'],items:['道具','Items'],potions:['药水','Potions'],
 equipment:['装备','Gear'],armor:['护甲','Armor'],tech:['战术','Cards'],eternal:['永恒','Eternal']
};
const payout=n=>n?' +$'+n*200+'  +'+(n===3?1.2:.4)+' ◆':'';
const money=n=>'<i class="mk-coin"></i>'+n;
const art=id=>'<canvas width="112" height="56" data-ink="'+id+'"></canvas>';
const btn=(id,text,cls='',disabled=false)=>'<button type="button" data-shop="'+id+'" class="'+cls+'"'+(disabled?' disabled':'')+'>'+text+'</button>';
class Market {
 constructor(cab,opt={}){
   this.cab=cab;this.g=cab.run;this.d=this.g.depot;this.l=this.g.locker;
   this.i=this.g.coop?.side??this.d.gift?.i??this.g.slot;
   this.sel=0;this.msg='';this.station=opt.shop||this.g.stop;this.mood='idle';this.elapsed=0;this.chatter=0;
   const isHall=this.station==='arcade'||this.d.gift||this.d.receipt;
   this.wizard=this.station==='mystery';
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
     this.sel=Math.max(0,this.list.findIndex(o=>!this.info(o.id).capped&&!o.sold));
     this.say('talk',this.wizard?pick('星尘未散，你来得正好。','A visitor among the stars!'):pick('欢迎登舰！带点什么上路？','Welcome! What are you after?'));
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
   const party=this.cab.net?.party;
   const report=stars=>{
     if(!party)return d.finish(stars);
     // The games emit a result before Continue, but a confirmed skip
     // may emit only Finish. Both paths share the same ticket.
     if(this.localStars!=null||this.closed)return;
     this.localStars=stars;
     const how=this.el.querySelector('.arc-how,.cy-how');
     if(how){
       how.textContent=pick('个人成绩 ','Your score ')+stars+' ★ · '+pick('全队解锁卡牌，个人星数结算','Team card, personal payout');
       for(const row of this.el.querySelectorAll('.cy-info,.cy-fee'))row.textContent='';
       this.el.querySelector('[data-arc=claim],[data-cipher=claim]').textContent=pick('继续','Continue');
     }
     party.arcade(stars,(teamStars,allStars)=>{
       if(this.closed||d.ticket!==ticket)return;
       this.scores=allStars;
       d.finish(teamStars,this.localStars);
       if(!this.arcade)this.render(true);
     });
   };
   this.arcade=new Cart(this.el,{...ticket,level:Math.max(6,this.g.level+5),faction:this.cab.faction,
     theme:this.g.room.theme,reduce:this.cab.io.reduce,
     reward:s=>party?pick('全队解锁卡牌，个人星数结算','Team card, personal payout'):payout(s),
     onResult:report,
     onFinish:stars=>{
       if(d.ticket)report(stars);
       this.arcade=null;this.sel=0;
       if(party||d.gift)this.render(true);else this.cab.closeMarket();
     }});
   return true;
 }
 get waiting(){return this.localStars!=null&&!!this.d.ticket}
 // A pack opened at the counter returns its last selected recipient.
 // Keep online purchases bound to the local pilot on that path as well.
 get i(){return this.g.coop?.side??this.recipient}
 set i(index){this.recipient=index}
 get h(){return this.g.heroes[this.i]}
 get list(){
   if(this.d.gift)return this.d.gift.options.map(id=>({id}));
   return this.l.store.offers;
 }
 info(id){return this.d.gift?this.d.info(this.i,id):this.l.info(this.i,id)}
 statline(id){
   const s=this.d.weapon(this.i,id),mul=s.pellets>1?'×'+s.pellets:'';
   return '<div class="mk-stats">'+[
    [pick('轻击','Light'),s.light+mul],[pick('满蓄','Heavy'),s.heavy+mul],
    [pick('射程','Reach'),s.range],[pick('次/秒','Hits/s'),s.rate]
   ].map(([k,n])=>'<div><span>'+k+'</span><b>'+n+'</b></div>').join('')+'</div>';
 }
 cost(o){return this.l.priceFor(this.i,o)}
 price(o){
   const cost=this.cost(o);
   return o.currency==='coins'?money(cost):'$'+cost;
 }
 ammo(){
   const a=this.h.armory,cap=MugenGear.limits(this.h);
   const buttons=[['ammo','rounds','子弹','Rounds'],['coil','coils','线圈','Coils'],['arrow','arrows','箭矢','Arrows']];
   return '<div class="mk-refill">'+buttons.map(([id,key,z,e])=>btn('load-'+id,
     pick(z,e)+' <b>'+a[key]+'/'+cap[key]+'</b>',this.list[this.sel].id===id?'here':'')).join('')+'</div>';
 }
 say(mood,line){
   this.mood=mood;this.elapsed=0;this.msg=line;
 }
 talk(){
   const script=this.wizard?[
    ['限购品能议价，每次停靠只谈一件。','Haggle on one limited item per stop.'],
    ['永恒藏品会陪你走过下一次轮回。','Eternal relics last across runs.'],
    ['元素核心十枚金币，概不赊账。','Elemental cores cost ten gold.']
   ]:[
    this.g.coop?['现金、金币各自保管，只能为自己购买。','Your cash and gold pay for your own gear.']:
      ['货架全队共享，买之前选好队员。','Pick the recipient first. Stock is shared.'],
    ['八格橱窗，只有右下角的弹药常备。','Eight slots. Only ammo is guaranteed.'],
    ['备用弹、线圈和箭都得分开备。','Bullets, coils and arrows travel separately.'],
    ['挑件限购品，咱们谈谈价钱。','One limited item per stop. Name your price.']
   ];
   this.say('talk',pick(...script[this.chatter++%script.length]));
 }
 offer(o,j){
   const {id,sold,group}=o,c=this.info(id),gift=this.d.gift;
   const marked=this.sel===j;
   const reduced=!gift&&this.l.store.haggle?.id===id;
   const key='pick'+j;
   const badge=gift?'★':group==='ammo'?pick('常备','Refill'):['weapons','armor'].includes(group)&&!reduced?pick('稀有','Rare'):reduced?'−'+this.l.store.haggle.rate+'%':c.max===3?'Lv.'+(sold?c.current:c.level):'';
   return btn(key,(badge?'<em>'+badge+'</em>':'')+art(id)+'<b>'+c.name+'</b>'+
    '<strong>'+(sold?pick('已售','Sold'):gift?pick('任选','Free'):this.price(o))+'</strong>',
    'mk-card mk-t'+c.tier+(marked?' marked':'')+(sold?' sold':'')+(reduced?' reduced':''));
 }
 detail(){
   const o=this.list[this.sel],{id,sold}=o,c=this.info(id),gift=this.d.gift;
   const gun=!!MugenDepot.models[id];
   const reason=gift?'':sold?pick('已售出','Sold'):c.capped?c.reason||pick('已拥有或已满','Owned / full'):this.d[o.currency]<this.cost(o)?(o.currency==='coins'?pick('金币不足','Need gold'):pick('现金不足','Need cash')):'';
   const text=gift?pick('领取','Claim'):reason||pick('购买 ','Buy ');
   const h=this.h,k=this.l.kits[this.i],group=o.group;
   const extra=gun?this.statline(id):
     group==='ammo'?this.ammo():
     group==='armor'||group==='equipment'?pick('空位自动穿戴，可在背包更换。','Equips in a free slot. Swap in your pack.'):
     ['items','potions'].includes(group)?pick('持有 ','Owned ')+(k.stacks[id]||0)+pick('　背包可装配使用。','  Assign in pack.'):
     c.now?pick('当前 · ','Now · ')+c.now:'';
   const tag=gift?cast(h).name:pick(...labels[group])+' · '+(o.unlimited?pick('常备','Refill'):pick('限购 1','Stock 1'));
   const buy=btn('buy',text+(gift||reason?'':this.price(o)),'mk-pay',!!reason||!!this.bidding);
   const deal=!gift&&!this.l.store.haggle&&o.currency==='cash'&&!o.unlimited&&!sold&&!c.capped;
   const bargain=deal?btn('bid',this.bidding?pick('拍板！','Deal!'):pick('议价 ×1','Haggle ×1'),'mk-bid'):'';
   return '<section class="mk-detail mk-t'+c.tier+'">'+
    '<div class="mk-offer">'+art(id)+'</div><div class="mk-details"><h3>'+c.name+'<small>'+tag+'</small></h3>'+
    '<p>'+(gift&&c.capped?pick('已满，换取 $50。','Full. Redeem for $50.'):sold&&c.now?c.now:c.description)+'</p>'+
    (extra?'<div class="mk-extra">'+extra+'</div>':'')+'</div>'+
    '<div class="mk-checkout">'+(this.bidding?'<div class="mk-gauge"><i></i></div>':'')+bargain+buy+'</div></section>';
 }
 heading(sign,title){
   return '<header class="mk-head"><div><small>'+sign+'</small><h2>'+title+'</h2></div>'+
    '<b><span>$'+this.d.cash+'</span>'+money(this.d.coins)+'</b>'+
    (this.d.gift?'':btn('leave',pick('返回星图','Map')+' →','mk-leave'))+'</header>';
 }
 store(){
   const greeting=this.msg||pick('要听听我的建议吗？','Need a tip?');
   const actor=btn('talk','<canvas width="160" height="126" data-ink="dealer"></canvas>'+
     '<span class="mk-bubble" aria-live="polite">'+greeting+'</span>','mk-trader '+this.mood);
   const team=this.g.heroes.map((h,n)=>btn('hero'+n,this.cab.io.portrait(cast(h).i)+
    '<span>'+cast(h).name+'</span>',n===this.i?'here':'',this.g.coop&&n!==this.i)).join('');
   return this.heading((this.g.coop?'P'+(this.i+1)+pick(' 个人钱包',' Wallet'):'MUGEN')+'　/　'+pick('第 '+this.g.level+' 阶段','STAGE '+this.g.level),this.title)+
     '<div class="mk-floor"><aside>'+actor+'</aside><div class="mk-counter">'+
     this.list.map((o,j)=>this.offer(o,j)).join('')+'</div></div>'+
     '<div class="mk-line"><div class="mk-heroes">'+team+'</div><nav>'+
     btn('bag',pick('背包','Pack'))+btn('roll',pick('换一批','Refresh')+' ↻')+'</nav></div>'+this.detail();
 }
 prize(){
   if(this.waiting)return '<section class="mk-ended" aria-live="polite"><h3>'+
     pick('等待队友完成挑战','Waiting for teammates')+'</h3><p>'+
     pick('个人成绩 ','Your score ')+this.localStars+' ★　·　'+pick('全员完成后发放奖励','Rewards unlock when everyone finishes')+'</p>'+
     btn('hangar',pick('退出联机','Leave co-op'),'mk-leave')+'</section>';
   const gift=this.d.gift,r=this.d.receipt;
   const scores=this.scores?'<p>'+this.scores.map((s,i)=>'P'+(i+1)+'　'+Number(s)+' ★').join('　·　')+'</p>':'';
   if(!gift)return this.heading(scores?pick('全队 0 ★','Team 0 ★'):'MUGEN',this.title)+'<section class="mk-ended">'+scores+'<p>'+pick('挑战已结束。','Attempt settled.')+
    (r?.penalty?' −$'+r.penalty:'')+(r?.hp?' −10 HP':'')+'</p>'+btn('leave',pick('继续','Continue'),'mk-pay')+'</section>';
   const sign=(scores?pick('全队 ','Team '):'')+'★'.repeat(gift.stars)+payout(gift.personal??gift.stars);
   return this.heading(sign,pick('奖励卡包','Prize pack'))+'<div class="mk-draft">'+
     scores+'<h3>'+cast(this.h).name+' · '+pick('选一张免费卡','Choose a free card')+'</h3>'+
     '<div class="mk-grid">'+this.list.map((o,j)=>this.offer(o,j)).join('')+'</div></div>'+this.detail();
 }
 render(fresh=false,focus=''){
   const hall=this.d.gift||this.station==='arcade'||this.d.receipt;
   const el=this.el;
   el.innerHTML='<div class="mk-board'+(fresh?' dealt':'')+'">'+(hall?this.prize():this.store())+'</div>';
   this.ink=[...el.querySelectorAll('canvas[data-ink]')].map(c=>[c.getContext('2d'),c.dataset.ink]);
   this.last=-1;this.draw(this.frame||0);
   if(fresh)el.scrollTop=0;
   const target=el.querySelector('[data-shop="'+focus+'"]:enabled')||el.querySelector('.marked')||el.querySelector('button');
   target?.focus({preventScroll:true});
   this.gauge=el.querySelector('.mk-gauge i');
 }
 select(j){
   this.sel=j;
   const o=this.list[j],group=o.group;
   const lines={
    weapons:['买好后，进背包装备。','Equip it from your pack.'],
    ammo:['看看携带上限，按需补给。','Check your reserve capacity.'],
    potions:['塞进快捷栏，随时来一口。','Keep it in a quick slot.'],
    items:['道具放进快捷栏，按 1、2、3 使用。','Use quick items with 1, 2, 3.'],
    equipment:['装备有冲突就去背包更换。','Swap occupied slots in your pack.'],
    armor:['重甲能抗，跑起来可费力。','Heavy armour slows you down.'],
    tech:['搭对了招式，能少挨好几拳。','Match these to your fighting style.'],
    eternal:['稀罕货！收藏后永不消失。','A permanent relic. Very rare!']
   };
   this.say('show',o.sold?pick('抱歉，刚卖掉了。','Sorry, just sold it.'):pick(...lines[group]));
 }
 // One quote per visit. Its price belongs to the physical, single-stock
 // offer, so changing the recipient cannot reset the discount.
 haggle(){
   const store=this.l.store,o=this.list[this.sel];
   if(!o||o.sold||o.unlimited||o.currency!=='cash'||store.haggle||this.info(o.id).capped)return;
   if(!this.bidding){
     this.bidding=true;this.needle=0;
     this.say('bid',pick('在金色区拍板，最高七折！','Stop in gold for 30% off!'));
     this.render(false,'bid');sound.play('move');return;
   }
   const error=Math.abs(.5-this.needle),rate=error<=.115?30:error<=.29?20:10;
   this.bidding=false;
   store.haggle={id:o.id,rate};
   const save=Math.round(o.price*rate/100);
   o.price-=save;this.g.bankKit();
   this.say('sale',pick('成交！便宜了 $','Deal! You save $')+save);
   sound.play('charge');this.render(false,'buy');
 }
 action(key){
   sound.unlock();const d=this.d;
   if(this.waiting){
     if(key==='hangar')this.cab.hangar();
     return;
   }
   if(this.g.coop&&key.startsWith('hero'))return;
   if(this.bidding&&key!=='bid'){
     this.bidding=false;this.say('idle',pick('慢慢挑。','Take your time.'));
     if(key==='leave'){this.render();return}
   }
   if(key==='leave'&&!d.gift){sound.play('back');this.cab.closeMarket();return}
   if(this.d.receipt)return;
   if(key.startsWith('pick')){
     const j=Number(key.slice(4));
     if(!this.list[j])return;
     if(d.gift)this.sel=j;
     else this.select(j);
     this.render(false,'pick'+this.sel);sound.play('move');
     this.el.querySelector('.mk-pay')?.scrollIntoView({block:'nearest'});return;
   }
   if(key==='buy'){
     const o=this.list[this.sel],c=this.info(o.id);
     if(d.gift){
       if(d.gift.i===this.i&&d.take(o.id)){sound.play('charge');this.cab.closeMarket()}
       return;
     }
     const ok=this.l.buy(this.i,o);
     this.say(ok?'sale':'idle',ok?'✓ '+cast(this.h).name+' · '+c.name:pick('库存已满','At capacity'));
     sound.play(ok?'charge':'back');this.render(false,'pick'+this.sel);
     this.el.querySelector('.mk-pay')?.scrollIntoView({block:'nearest'});return;
   }
   if(d.gift)return;
   if(key.startsWith('load-')&&this.list[this.sel]?.group==='ammo'){
     if(this.l.chooseAmmo(key.slice(5))){sound.play('move');this.render(false,key)}
     return;
   }
   if(key==='bid'){this.haggle();return}
   if(key==='bag'){
     this.el.hidden=true;this.cab.merchant=this;
     const bag=this.cab.panel=new MugenPack(this.cab);
     bag.i=this.i;bag.render();return;
   }
   if(key==='talk')this.talk();
   else if(key.startsWith('hero')){
     this.i=Number(key.slice(4));
     this.say('talk',cast(this.h).name+pick('，这边请！',', right this way!'));
   }else if(key==='roll'){
     this.l.open(this.station,true);
     this.sel=0;
     this.say('roll',pick('新货上架，来瞧瞧！','Fresh stock, take a look!'));
   }
   sound.play('select');this.render(key==='roll',key);
 }
 key(e){
   if(this.arcade)return this.arcade.key(e);
   const code=e.code;
   if(e.repeat)return true;
   if(this.waiting&&code==='Escape'){this.action('hangar');return true}
   if(['Escape','KeyB','KeyP'].includes(code)){if(!this.d.gift)this.action('leave');return true}
   if(this.bidding&&(code==='Space'||code==='KeyJ')){this.action('bid');return true}
   if(['Enter','Space','NumpadEnter'].includes(code)){if(this.el.contains(document.activeElement))document.activeElement.click();return true}
   if(!this.d.gift&&/^Digit[123]$/.test(code)){this.action('hero'+(Number(code.slice(-1))-1));return true}
   if(!this.d.gift&&code.startsWith('Arrow')&&document.activeElement?.classList.contains('mk-card')){
     const index=Number(document.activeElement.dataset.shop.slice(4));
     const delta={ArrowUp:-4,ArrowDown:4,ArrowLeft:-1,ArrowRight:1}[code];
     this.action('pick'+((index+delta+8)%8));return true;
   }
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
     if(id==='dealer'){
       MugenMerchant.draw(ctx,t,this.wizard,this.mood,this.elapsed);
     }else if(id.startsWith('core-'))MugenPack.element(ctx,id.slice(5),t);
     else MugenPack.drawItem(ctx,id,t);
   }
 }
 tick(t,ms){
   if(this.arcade){this.arcade.tick(t,ms);return}
   this.elapsed+=ms*.06;
   if(this.gauge){
     this.needle=1-Math.abs(1-(this.elapsed/56)%2);
     this.gauge.style.left=this.needle*100+'%';
   }
   const f=this.cab.io.reduce?0:Math.floor(t/80)*5;
   if(f!==this.last){this.last=f;this.frame=f;this.draw(f)}
 }
 destroy(){
   this.closed=true;
   this.arcade?.destroy();this.el.remove();
   for(const node of this.cab.root.children)node.inert=false;
 }
}
window.MugenMarket=Market;
})();
