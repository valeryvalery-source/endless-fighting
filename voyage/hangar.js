// A shipboard hiring hall. The manifest is the only owner of currency, cards and outfits.
(() => {
'use strict';
const {pick:p}=I18n;
const tones=['#84baff','#ffc965','#6affb0','#ffa073','#ff96cf','#8affff'];
const price=n=>n.toLocaleString('en-US')+' CR';
const button=(action,label,cls='',disabled=false)=>'<button data-hangar="'+action+'" class="'+cls+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
const seal=i=>'<canvas data-emblem="'+i+'" width="64" height="64" aria-hidden="true"></canvas>';
const pack=i=>'<canvas data-foil="'+i+'" width="96" height="120" aria-hidden="true"></canvas>';
const stripe=key=>'<i class="h-stripe h-'+key+'"></i>';
const skinKeys=['','dawn','dusk'];

// Compose a low-resolution observation deck on the same grid as the fighter.
// Each ship has its own planet, bay lights and status strips.
function deck(canvas,i){
 const c=canvas.getContext('2d'),t=tones[i],ink='#070b22';
 const box=(col,x,y,w=1,h=1)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const oval=(color,x,y,w,h)=>{
  for(let k=-h;k<=h;k++){
   const half=Math.round(w*Math.sqrt(1-(k/h)**2));
   box(color,x-half,y+k,2*half+1);
  }
 };
 const side=(color,x,y,w,h)=>{box(color,x,y,w,h);box(color,288-x-w,y,w,h)};
 let seed=42+i*356;
 const rand=n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n);
 box('#101334',0,0,288,180);
 for(let k=0;k<14;k++){
  const x=rand(270),y=rand(100);
  oval(k%2?'#201f4e':'#232055',x,y,rand(34)+14,rand(5)+2);
 }
 for(let k=0;k<190;k++)box(['#9694d5','#6867af','#ffffff','#454c8b'][k%4],rand(288),rand(130));
 const planet=69+i*27;
 for(const [r,col] of [[58,t+'40'],[56,t+'66'],[54,t],[53,'#eaffff'],[52,t],[50,'#5d67b0'],[49,'#444e94']])oval(col,planet,93,r,r);
 for(let y=-48;y<46;y++){
  const w=Math.floor(Math.sqrt(2401-y*y)),x=planet-w;
  if(rand(4)===0)box(t+'40',x+rand(w),y+93,rand(w));
  if(y>-40){
   const h=Math.min(w,Math.round((y+40)*1.7));
   box('#282759',planet-h,y+93,h+w);
   if(rand(3))box('#31326c',planet+rand(w)-h,y+93,rand(w));
  }
 }
 for(let y=0;y<7;y++)box('#141935'+(60+5*y),0,100+y*4,288,4);
 // Recessed girders, floor perspective and circular landing pad.
 for(let k=0;k<6;k++)side(ink,0,k*4,52-k*5,4);
 for(const [width,height,col] of [[24,126,ink],[20,125,'#2f365d'],[16,124,'#1c2144'],[8,122,'#37416b']])side(col,0,0,width,height);
 for(let k=0;k<6;k++){
  side('#13142f',3,19*k,16,5);
  side('#51658c',4,19*k+1,15,1);
  side(t,14,19*k+7,2,8);
 }
 box(ink,0,0,288,7);box('#46547e',38,4,212,2);
 side('#696899',44,7,12,2);side(t,60,7,42,2);
 box('#303456',0,124,288,56);
 for(const [y,col,h] of [[114,ink,10],[115,'#546596',2],[119,t,1],[125,'#6b77a2',1],[132,ink,1],[148,ink,1],[166,ink,1],[167,'#434c75',1]])box(col,0,y,288,h);
 for(let y=0;y<55;y++)for(let j=1;j<5;j++)side(ink,144-Math.floor((29+y*.55)*j),125+y,2,1);
 for(const [w,h,col] of [[108,17,ink],[99,16,'#48507f'],[97,15,'#292449'],[93,13,t],[87,12,'#232747'],[78,10,'#373e64']])oval(col,144,153,w,h);
 oval('#10142e',144,151,37,5);
 for(let k=0;k<13;k++)side('#ffc657',4+k*3,170-k%3,2,4);
 for(let k=0;k<4;k++){
  side(ink,0,95+k*5,30+k*5,5);
  side('#3f4b76',0,96+k*5,29+k*5,3);
  side(k%2?t:'#686d91',3,96+k*5,23,1);
 }
}

window.Hangar=class Hangar{
 constructor(options){
  Object.assign(this,options);
  this.m=new VoyageManifest(options);
  this.root.classList.add('h-room');
  this.root.onclick=e=>{
   const b=e.target.closest('[data-hangar]')||e.target.closest('.h-stock article')?.querySelector('button');
   if(!b||b.disabled||this.sheet&&!b.closest('.h-dialog'))return;
   sound.unlock();sound.play('move');
   this.act(b.dataset.hangar);
  };
  this.select(this.m.lit(this.m.routeIndex)?this.m.routeIndex:Math.max(0,this.m.routes.findIndex((_,j)=>this.m.lit(j))));
  this.shop=!!options.shop;this.lounge=!this.shop;
  this.draw();
  if(options.shop==='choice'&&this.m.choices&&!this.m.all)this.officers(true);
 }
 select(i,id){
  const m=this.m;
  this.index=i;
  this.id=i===5?'x':id||m.records[i].owned[0]||m.routes[i].members[0];
  this.skin=m.skin(this.id);
 }
 leave(){
  cancelAnimationFrame(this.anim);
  this.root.classList.remove('h-room');
  this.root.onclick=null;
  this.root.replaceChildren();
 }
 // Buttons and values on the navigation rail never depend on expedition selection.
 frame(t){this.living?.frame(t)}
 draw(){
  const m=this.m;
  this.sheet=false;
  cancelAnimationFrame(this.anim);
  this.living=null;
  if(this.lounge){
   this.living=new Cabin(this);
   return;
  }
  this.root.innerHTML='<div class="h-console">'+
   '<header>'+button('exit',icon('back')+p('主菜单','Home'),'h-exit')+
   '<nav>'+button('crew',p('舰员舱','Crew deck'),this.shop?'':'h-now')+
   button('store',p('信用商店','Credit shop')+(!m.all&&m.packs+m.choices>0?'<sup>'+(m.packs+m.choices)+'</sup>':''),this.shop?'h-now':'')+
   '</nav>'+button('wallet','<small>'+(m.creditID||p('默认钱包','Default wallet'))+' ▾</small><b>'+price(m.credits)+'</b>','h-wallet')+'</header>'+
   (this.shop?this.market():this.cabin())+
   (m.all?'<div class="h-practice">'+p('试抽免费，不消耗卡包。回到正式档后可永久招募。','Free previews use no packs. Return to career for permanent recruits.')+'</div>':'')+'</div>';
  this.paint(this.root);
  if(!this.shop){
   const preview=this.root.querySelector('.h-fighter'),hero=m.hero(this.id),key=this.skin;
   deck(this.root.querySelector('.h-window'),this.index);
   let last=-100;
   const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
   const show=now=>{
    if(!preview.isConnected)return;
    if(now-last>=75){Skins.preview(preview,hero,key,Math.floor(now*.06));last=now}
    if(!reduce)this.anim=requestAnimationFrame(show);
   };
   show(0);
  }
 }
 paint(root){
  for(const canvas of root.querySelectorAll('[data-emblem]'))Factions.draw(canvas.getContext('2d'),Number(canvas.dataset.emblem));
  for(const canvas of root.querySelectorAll('[data-foil]'))RelicArt.pack(canvas,Number(canvas.dataset.foil));
 }
 cabin(){
  const m=this.m,i=this.index,h=m.hero(this.id),x=i===5,owned=m.unlocked(this.id),r=m.routes[i];
  const ships=m.routes.map((route,j)=>button('ship:'+j,
   seal(j)+'<span>'+route.ship+'<small>'+(m.lit(j)?(route.shortName||route.name):icon('lock')+p('未点亮','Offline'))+'</small></span>',
   (!m.lit(j)?'h-dim ':'')+(j===i?'h-active':''))).join('')+
   button('ship:5',this.portrait(m.hero('x').i)+'<span>BOSS<small>'+(!m.unlocked('x')?icon('lock'):'')+' X</small></span>',(!m.unlocked('x')?'h-dim ':'')+(x?'h-active':''));
  const line=(x?['x']:r.members).map(id=>{
   const unit=m.hero(id);
   return button('unit:'+id,this.portrait(unit.i)+'<span>'+(!m.unlocked(id)?icon('lock'):'')+unit.name+'</span>',(!m.unlocked(id)?'h-dim ':'')+(id===h.id?'h-active':''));
  }).join('');
  const outfits=skinKeys.map(key=>button('skin:'+key,stripe(key)+'<span>'+Skins.name(key)+'<small>'+
   (!owned?p('预览','Preview'):m.skin(h.id)===key?p('已装备','Equipped'):m.ownsSkin(h.id,key)?p('已拥有','Owned'):price(6000))+
   '</small></span>',this.skin===key?'h-active':'')).join('');
  let action='';
  if(!owned){
   if(x)action=button('x',this.xLabel(),'h-gold',!m.xReady||m.all);
   else if(m.choices)action=button('redeem:'+h.id,p('使用指定英雄卡包','Use choice pack'),'h-gold',m.all);
   else action=button('target:'+h.id,p('指定招募','Recruit')+'　'+price(50000),'h-gold',m.all);
  }else if(this.skin===m.skin(h.id)){
   action=button('store',p('获取更多英雄','Recruit fighters')+' ›','h-steel');
  }else if(m.ownsSkin(h.id,this.skin)){
   action=button('wear',p('装备皮肤','Equip skin'),'h-gold',m.all);
  }else action=button('outfit',p('购买并装备','Buy & equip')+'　'+price(6000),'h-gold',m.all);
  return '<div class="h-cabin" style="--h-tint:'+tones[i]+'"><div class="h-nav">'+ships+'</div>'+
   '<div class="h-profile">'+
   '<div class="h-deck'+(!owned?' h-locked':'')+'"><canvas class="h-window" width="288" height="180"></canvas><canvas class="h-fighter" width="220" height="180"></canvas>'+
    '<small>'+(owned?(x?'BOSS':r.ship):icon('lock')+p('未招募','Locked'))+'</small>'+
    '<span>'+h.line+'</span></div>'+
   '<div class="h-file"><div><strong>'+h.name+'</strong>'+button('bio',p('档案','Bio')+' ›')+'</div>'+
   '<p>'+h.weapon+'</p><p class="h-moves"><span><b>L</b> '+h.skill+'</span><span><b>U</b> '+h.ult+'</span></p>'+
   '<div class="h-paints">'+outfits+'</div>'+action+'</div></div>'+
   '<div class="h-line">'+line+'</div></div>';
 }
 xLabel(){
  const m=this.m,n=m.routes.filter((route,i)=>m.records[i].wins>=route.stops.length).length;
  if(m.all&&!m.xOwned)return p('全解锁期间可直接使用','Available during All Access');
  return m.unlocked('x')?p('已招募','Recruited'):m.xReady?p('招募 X','Recruit X')+'　'+price(100000):p('通关全部远征航线','Complete all routes')+'　'+n+' / '+m.routes.length;
 }
 market(){
  const m=this.m,can=m.all||m.pool.length>0;
  const card=(a,title,n,desc,art,color,disabled)=>'<article style="--h-tint:'+color+'"><div class="h-goods h-'+a+'">'+art+
   '</div><strong>'+title+'</strong><p>'+desc+'</p>'+button(a,a==='x'&&m.unlocked('x')?p('已解锁','Unlocked'):m.all?p('免费试抽','Try free'):price(n),'h-gold',disabled)+'</article>';
  return '<div class="h-market">'+
   '<div class="h-stock">'+
    card('random',p('随机卡包','Random pack'),10000,p('从五个阵营中随机招募一名新英雄。','Recruit a random new fighter from any faction.'),pack(0)+pack(2)+pack(3),'#ff936b',!can)+
    card('faction',p('指定阵营','Faction pack'),30000,p('选择任一阵营，随机获得一名新成员。','Choose a faction for one random new member.'),pack(0),'#86ccff',!can)+
    card('hero',p('指定英雄','Choose a fighter'),50000,p('亲自挑选一名新英雄，点亮所属阵营。','Pick a new fighter and light up their faction.'),pack(4),'#f79ad6',!can)+
    card('x','X　·　BOSS',100000,m.xReady&&!m.unlocked('x')?p('自由对战可直接使用。购买后解锁修炼和生活舱。','Free in VS. Buy to unlock training and the lounge.'):this.xLabel(),this.portrait(m.hero('x').i),'#85fff2',m.all||!m.xReady||m.unlocked('x'))+
   '</div>'+
   '<div class="h-perks">'+button('open',pack(1)+'<span>'+p('远征奖励','Boss rewards')+' × '+m.packs+'<small>'+(m.all?p('免费试抽','Try free'):can?p('开启随机卡包','Open random pack'):p('领取皮肤','Claim skin'))+'</small></span>','',!m.all&&!m.packs)+
   button('choice',pack(4)+'<span>'+p('教学奖励','Tutorial rewards')+' × '+m.choices+'<small>'+(m.all?p('免费试抽','Try free'):can?p('指定一名英雄','Pick a fighter'):p('指定英雄领皮肤','Pick for skin'))+'</small></span>','',!m.all&&!m.choices)+
   button('costumes',stripe('dusk')+'<span>'+p('英雄皮肤','Fighter skins')+'<small>'+p('试穿','Preview')+' · '+price(6000)+'</small></span>')+'</div>'+
   '<div class="h-test">'+button('testCR',p('测试CR按钮','Test CR')+'<span>+99,999,999 CR</span>')+'</div>'+
   '<p>'+(m.all?p('全解锁试抽不含 X。','Practice rolls exclude X.'):m.pool.length?p('卡包不重复，不包含 X。每条远征航线的两位首领，首次击败各送一包。','Packs exclude duplicates and X. Each route has two bosses. Beat each for one free pack.'):p('全员到齐。奖励包可开新皮肤，皮肤已齐则返还 6,000 CR。','Crew complete. Open reward packs for skins, or 6,000 CR if complete.'))+'</p></div>';
 }

 popup(title,content,kind=''){
  const old=this.root.querySelector('.h-sheet');
  if(!old)this.restoreFocus=document.activeElement?.dataset.hangar;
  old?.remove();
  this.sheet=true;
  this.root.querySelector('.h-console').inert=true;
  this.root.insertAdjacentHTML('beforeend','<div class="h-sheet"><div class="h-dialog '+kind+'" role="dialog" aria-modal="true" aria-label="'+title+'">'+
   '<div class="h-heading">'+title+button('close','×')+'</div>'+content+'</div></div>');
  const el=this.root.querySelector('.h-dialog');
  this.paint(el);
  (el.querySelector('.h-gold:enabled')||el.querySelector('button')).focus({preventScroll:true});
 }
 close(){
  this.sheet=false;
  this.root.querySelector('.h-console').inert=false;
  this.root.querySelector('.h-sheet')?.remove();
  this.focus(this.restoreFocus);
 }
 focus(key){
  const el=this.root.querySelector('[data-hangar="'+key+'"]:enabled');
  if(el)el.focus({preventScroll:true});
 }
 confirm(label,total,accept){
  const can=total<=this.m.credits;
  this.accept=accept;
  this.popup(total?p('确认购买','Confirm purchase'):p('确认招募','Confirm recruit'),
   '<p>'+label+'</p><p class="h-total">'+(total?price(total):(this.m.pool.length?p('使用教学奖励的指定英雄卡包','Use your tutorial choice pack'):p('使用教学卡包，领取所选英雄的新皮肤或 6,000 CR','Use choice pack for a skin or 6,000 CR')))+'</p>'+
   (total?'<p>'+(can?p('购买后余额 ','Remaining ')+price(this.m.credits-total):p('还差 ','Short by ')+price(total-this.m.credits))+'</p>':'')+
   '<div class="h-split">'+button('close',p('取消','Cancel'),'h-steel')+
   button('confirm',total?p('确认购买','Purchase'):p('确认使用','Redeem'),'h-gold',!can)+'</div>');
 }
 officers(free){
  const m=this.m;
  this.popup(m.all?p('指定试抽','Preview a fighter'):free?p('指定英雄卡包','Tutorial choice pack'):p('指定招募','Choose a fighter')+'　'+price(50000),
   '<div class="h-candidates">'+m.routes.map((route,i)=>{
    const members=route.members.filter(id=>m.all||free&&!m.pool.length||!m.unlocked(id));
    return !members.length?'':'<div><div>'+seal(i)+'<small>'+(route.shortName||route.name)+'</small></div>'+
    members.map(id=>{
     const h=m.hero(id);
     return button((free?'redeem:':'target:')+id,this.portrait(h.i)+'<span>'+h.name+'</span>');
    }).join('')+'</div>';
   }).join('')+'</div>','h-recruit');
 }
 reveal(card){
  if(card)this.select(card.index<0?5:card.index,card.hero.id);
  this.draw();
  if(!card)return this.toast(p('交易未完成，请查看余额和招募状态。','Check your balance and collection.'));
  Summon.show(card.hero,()=>{
   if(card.bonus)this.toast(card.bonus==='credits'?'+6,000 CR':card.hero.name+' · '+Skins.name(card.bonus));
   this.focus(this.shop?'crew':'bio');
  });
 }
 dress(success){
  Skins.sync(this.m);
  this.draw();
  this.focus('skin:'+this.skin);
  if(success)sound.play('beacon');
  if(!success)this.toast(p('无法更换皮肤','Skin unavailable'));
 }
 act(key){
  const [op,value]=key.split(':'),m=this.m;
  const i=Number(value);
  switch(op){
   case 'exit':this.leave();this.onExit();return;
   case 'close':this.close();return;
   case 'crew':this.shop=false;this.lounge=true;break;
   case 'light':case 'next':case 'prev':case 'wave':
    this.living?.action(op);this.night=this.living?.night;return;
   case 'files':{
    const hero=this.living.active.h;
    this.select(hero.id==='x'?5:m.routes.findIndex(r=>r.members.includes(hero.id)),hero.id);
    this.shop=false;this.lounge=false;break;
   }
   case 'store':this.lounge=false;this.shop=true;break;
   case 'wallet':{
    this.popup(p('切换信用点钱包','Switch credit wallet'),
     '<p>'+p('输入本机玩家 ID。联机组队使用同一 ID 时，奖励会存入这个钱包。原有余额保留在默认钱包。','Enter a local ID. Use the same ID in co-op to earn credits here. Existing credits stay in the default wallet.')+'</p>'+
     '<input class="h-wallet-id" aria-label="'+p('玩家 ID','Player ID')+'" placeholder="'+p('1–12 个汉字、字母、数字、_ 或 -','1–12 letters, numbers, Han, _ or -')+'" autocomplete="off" autocapitalize="off" spellcheck="false">'+
     '<p>'+p('仅在本浏览器保存，不验证身份。英雄、皮肤和进度仍共用。','Local to this browser. No sign-in required. Heroes, skins and progress remain shared.')+'</p>'+
     '<div class="h-split">'+button('defaultWallet',p('默认钱包','Default wallet'),'h-steel')+
     button('useWallet',p('使用此 ID','Use ID'),'h-gold')+'</div>');
    const input=this.root.querySelector('.h-wallet-id');
    input.value=m.creditID;input.focus();input.select();return;
   }
   case 'useWallet':case 'defaultWallet':{
    const input=this.root.querySelector('.h-wallet-id');
    if(!input)return;
    const id=input.value.trim();
    if((op==='useWallet'&&!id)||!VoyageManifest.useWallet(op==='useWallet'?id:'')){
     input.focus();this.toast(input.placeholder);return;
    }
    this.m=new VoyageManifest({cast:this.cast,get:this.get,put:this.put});
    this.draw();this.focus('wallet');return;
   }
   case 'testCR':
    if(!this.shop||!m.grantTestCredits())return;
    this.root.querySelector('.h-wallet b').textContent=price(m.credits);
    sound.play('beacon');this.toast('+99,999,999 CR');return;
   case 'costumes':
    this.shop=false;
    if(!m.unlocked(this.id))this.select(m.routeIndex);
    this.skin=m.skin(this.id)==='dawn'?'dusk':'dawn';break;
   case 'ship':
    this.select(i);break;
   case 'unit':this.select(this.index,value);break;
   case 'skin':this.skin=value;break;
   case 'bio':this.popup(m.hero(this.id).name,'<p class="h-bio">'+m.hero(this.id).bio+'</p>');return;
   case 'wear':this.dress(m.equipSkin(this.id,this.skin));return;
   case 'outfit':
    this.confirm(m.hero(this.id).name+' · '+Skins.name(this.skin),6000,()=>this.dress(m.buySkin(this.id,this.skin)));return;
   case 'open':this.reveal(m.all?m.previewPack():m.openPack());return;
   case 'random':
    if(m.all){this.reveal(m.previewPack());return}
    this.confirm(p('随机卡包','Random pack')+' · '+p('每人概率 ','Odds each ')+'1 / '+m.pool.length,10000,()=>this.reveal(m.buyRandom()));return;
   case 'faction':
    this.popup(p('指定阵营','Faction pack')+'　'+(m.all?p('免费试抽','Try free'):price(30000)),'<div class="h-choose">'+m.routes.map((r,j)=>{
     const n=r.members.length-(m.all?0:m.records[j].owned.length);
     return button('draw:'+j,seal(j)+(r.shortName||r.name)+'<small>'+(m.all?p('试抽','Preview'):n?p('未招募 ','Available ')+n:p('已集齐','Full'))+'</small>','',!n);
    }).join('')+'</div>');return;
   case 'draw':
    if(m.all){this.reveal(m.previewPack(i));return}
    this.confirm(m.routes[i].name+' · '+p('每人概率 ','Odds each ')+'1 / '+(m.routes[i].members.length-m.records[i].owned.length),30000,()=>this.reveal(m.buyRandom(i)));return;
   case 'hero':case 'choice':this.officers(op==='choice');return;
   case 'target':case 'redeem':
    if(m.all){this.reveal(m.previewPack(null,value));return}
    this.confirm(m.hero(value).name,op==='redeem'?0:50000,()=>this.reveal(op==='redeem'?m.redeem(value):m.buyHero(value)));return;
   case 'x':this.confirm('X · BOSS',100000,()=>this.reveal(m.buyHero('x')));return;
   case 'confirm':this.accept();return;
   default:return;
  }
  this.draw();this.focus(key);
 }
 key(code){
  if(document.activeElement?.classList.contains('h-wallet-id')&&code!=='Escape'){
   if(code==='Enter'||code==='NumpadEnter'){this.act('useWallet');return true}
   return false;
  }
  if(code==='Escape'||code==='Backspace'){this.act(this.sheet?'close':'exit');return true}
  if(this.living){
   if(this.living.key(code))return true;
   const op={ArrowLeft:'prev',KeyA:'prev',ArrowRight:'next',KeyD:'next',KeyJ:'wave'}[code];
   if(op){this.act(op);return true}
   if(code==='Space'||code==='Enter'){
    if(!this.root.contains(document.activeElement))this.act('wave');
    else document.activeElement.click();
    return true;
   }
   return false;
  }
  const root=this.root.querySelector(this.sheet?'.h-dialog':'.h-console');
  if(!root)return;
  const buttons=[...root.querySelectorAll('button:enabled')],a=document.activeElement;
  const current=buttons.includes(a)?a:root.querySelector('.h-active,.h-now')||buttons[0];
  if(['KeyJ','Enter','Space'].includes(code)){current.click();return true}
  const dir={ArrowRight:[1,0],KeyD:[1,0],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowDown:[0,1],KeyS:[0,1],ArrowUp:[0,-1],KeyW:[0,-1]}[code];
  if(!dir)return;
  const center=el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};
  const [cx,cy]=center(current);
  let next=current,best=Infinity;
  for(const b of buttons){
   const [x,y]=center(b),dx=x-cx,dy=y-cy;
   const ahead=dx*dir[0]+dy*dir[1],across=Math.abs(dx*dir[1]-dy*dir[0]);
   const score=ahead+across*2;
   if(ahead>2&&score<best){next=b;best=score}
  }
  next.focus();return true;
 }
};
})();
