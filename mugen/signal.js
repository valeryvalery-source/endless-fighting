// A mystery is rolled at departure. Picking a team member only determines
// who receives a chest, never what the next visit will reveal.
(()=>{
'use strict';
const {pick}=I18n;
class Signal{
 constructor(parent,g,reduce,leave){
   this.g=g;this.leave=leave;this.reduce=reduce;this.t=0;
   this.who=g.coop?.side??g.slot;
   const n=g.node,kind=n.event;
   const chest=g.stop==='chest';
   const fight=kind==='duel',enemy=fight?MugenBeasts.rival(n.boss):null;
   const games=[['星纹翻牌','Star Pairs'],['星轨捕手','Star Catcher'],['密钥回路','Cipher Circuit'],['星港突围','Starport Run']];
   const title=fight?pick(enemy.zh,enemy.en):kind==='chest'?pick('失落货箱','Lost cargo'):kind==='shop'?pick('神秘商人','Mystery trader'):pick(...games[n.game]);
   const hint=fight?n.boss==='x'?pick('浅蓝色的剑光穿透舰桥。雷达上没有生命信号。','An icy blade crosses the bridge. The scanner reads no life signs.'):
     pick('对方切入了航线。击败拦截者，额外获得 $240 和 0.8 枚金币。','Hostile intercept. Defeat the rival for $240 and 0.8 bonus gold.'):
     chest&&g.coop?pick('每位队员开启自己的补给箱。','Each pilot opens a personal supply crate.'):
     kind==='arcade'&&g.coop?pick('全队星数合计，最高三星。全队通关各选一张卡，现金、金币和信用点按个人星数结算。','Team stars unlock a card each. Cash, gold and credits depend on your own stars.'):
     chest?pick('选择收货队员，现金由全队共享。','Choose a recipient. The crew shares the cash.'):
     kind==='arcade'?pick('挑战只限一次。每星 $200，成功还可选卡。','One attempt. Win $200 per star and choose a card.'):
     kind==='shop'?pick('有客人想在边境做一笔交易。','A trader is waiting at the frontier.'):pick('探测到漂流货物。','A cargo unit has drifted into range.');
   const e=this.el=document.createElement('div');
   e.className='mg-signal';
   e.innerHTML=`<section role="dialog" aria-modal="true" aria-label="${title}">
    <small>${pick('航线','ROUTE')} 0${g.path.length+1}　/　0${g.routeLength||8}　 ◆　${chest?pick('货舱','CARGO'):pick('未知信号','SIGNAL')}</small>
    <canvas width="264" height="106"></canvas>
    <h2>${title}</h2><p>${g.node.loot||hint}</p>
    <nav></nav><button data-signal="go"></button></section>`;
   parent.append(e);
   this.c=e.querySelector('canvas').getContext('2d');
   const nav=e.querySelector('nav'),go=e.querySelector('[data-signal=go]');
   if(chest&&!g.coop){
     nav.innerHTML=g.ids.map((id,i)=>'<button data-member="'+i+'">'+I18n.cast.find(a=>a.id===id).name+'</button>').join('');
   }
   this.paint=()=>{
     nav.hidden=!!g.coop||!chest||!!n.loot;
     nav.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===this.who));
     go.textContent=chest&&!n.loot?pick('开启货箱','Open cargo'):fight?pick('迎战','Engage'):pick('继续','Continue');
     if(n.loot)e.querySelector('p').textContent=n.loot;
   };
   e.onclick=ev=>{
     const b=ev.target.closest('button');
     if(!b)return;
     if(b===go)this.press();
     else {this.who=+b.dataset.member;this.paint();sound.play('move')}
   };
   this.paint();go.focus({preventScroll:true});
   this.tick(0,0);sound.play(fight?'chargeStart':'beacon');
 }
 press(){
   const {g}=this;
   if(g.stop==='chest'&&!g.node.loot){
     g.node.loot=g.locker.chest(this.who);
     g.checkpoint();this.paint();sound.play('charge');return;
   }
   this.leave();
 }
 key(e){
   if(e.repeat)return true;
   if(['Enter','Space','KeyJ'].includes(e.code))this.press();
   else if(!this.g.coop&&['ArrowRight','ArrowLeft','Tab'].includes(e.code)){
     this.who=(this.who+(e.code==='ArrowLeft'?2:1))%3;
     this.paint();
   }
   return true;
 }
 tick(time,ms){
   if(!this.reduce)this.t+=ms*.06;
   const c=this.c,n=this.g.node,t=Math.floor(this.t);
   MugenFlyover.draw(c,264,106,t,n.theme,this.reduce);
   c.save();c.translate(132,94);
   c.fillStyle='#050b24aa';c.fillRect(-132,-94,264,106);
   const color=n.boss==='x'?'#58e4ff':n.event==='duel'?'#ff748e':'#ffdb59';
   c.fillStyle=color;
   for(let i=0;i<38;i++)c.fillRect(i*73%230-115,-((i*41+t/2)%88|0),1,2);
   for(const i of [-1,1])for(let j=0;j<6;j++){
     c.fillRect(i*(88+j+Math.round(Math.sin(t/16)*5)),-48+j,2,1);
     c.fillRect(i*(88+j+Math.round(Math.sin(t/16)*5)),-48-j,2,1);
   }
   if(n.event==='duel')MugenBeasts.draw(c,{...MugenBeasts.rival(n.boss),type:32+n.theme,age:t},t);
   else if(n.event==='chest'){
     c.scale(2,2);MugenDevices.draw(c,{kind:'chest',active:!!n.loot,pulse:0},t);
   }else{
     c.translate(0,-42+Math.round(Math.sin(t/15)*3));c.scale(1.75,1.75);c.translate(-56,-28);
     MugenInk.card(c,n.event==='arcade'?['luck','arcade','cipher','arcade'][n.game]:'command',t);
   }
   c.restore();
 }
 up(){}
 blur(){}
 destroy(){this.el.remove()}
}
window.MugenSignal=Signal;
})();
