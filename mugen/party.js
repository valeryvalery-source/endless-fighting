// Each scene runs on a shared 60 Hz clock. A new epoch discards inputs
// sampled just past a doorway without throwing away the next pilot's taps.
(()=>{
'use strict';
const {pick}=I18n;
const fields='left right jump drop guard dash rush j k l u use weapon reload dirPress jPress skip pack'.split(' ');
const encode=p=>fields.reduce((a,k,i)=>p[k]?a|(1<<i):a,0)|((p.item+1||0)<<18)|((p.weaponSlot+1||0)<<20);
function decode(n){
 const pad={};
 fields.forEach((k,i)=>pad[k]=!!(n&(1<<i)));
 pad.dir=Number(pad.right)-Number(pad.left);
 if(n>>18&3)pad.item=(n>>18&3)-1;
 if(n>>20&3)pad.weaponSlot=(n>>20&3)-1;
 return pad;
}
function safe(obj,depth=0){
 if(depth>7)return false;
 if(obj===null||typeof obj==='boolean')return true;
 if(typeof obj==='number')return Number.isFinite(obj)&&Math.abs(obj)<1e10;
 if(typeof obj==='string')return /^[\w.-]{0,60}$/.test(obj)&&!(obj in Object.prototype)&&obj!=='prototype';
 return typeof obj==='object'&&Object.keys(obj).length<=150&&Object.entries(obj).every(([k,v])=>safe(k,depth+1)&&safe(v,depth+1));
}
const group=n=>Array.from({length:n},()=>[]);
class Party{
 constructor(net,coop){
  this.net=net;this.cab=net.cab;this.coop=coop;this.side=coop.side;this.count=coop.names.length;
  this.round=0;this.epoch=0;this.ticks=0;this.barriers=new Map();
  this.frames=group(this.count);this.next=group(this.count);
  this.ballot=0;this.arcades=0;this.acc=0;this.stalled=0;this.prepared=false;
 }
 get active(){return this.cab.mode==='game'||this.cab.panel?.netStep&&this.cab.panel.mode==='play'}
 accept(i,msg){
  if(!Array.isArray(msg)||msg.length!==3)return false;
  const [kind,id,x]=msg;
  if(!Number.isSafeInteger(id)||id<0)return false;
  if(kind==='f'){
   if(id<this.epoch)return true;
   const list=(id===this.epoch?this.frames:this.next)[i];
   if(id>this.epoch+1||list.length>240)return false;
   list.push(x);return true;
  }
  if(!['kit','go','bonus','stars'].includes(kind)||this.barriers.size>12)return false;
  if(kind==='go'&&(i!==0||!safe(x)))return false;
  if(kind==='kit'&&(!safe(x)||!x?.kit||!x.gear||!Array.isArray(x.style?.traits)||
     !Array.isArray(x.kit.owned)||!Array.isArray(x.gear.quick)||!x.vital))return false;
  if((kind==='bonus'||kind==='stars')&&(!Number.isInteger(x)||x<0||x>(kind==='stars'?3:12)))return false;
  const key=kind+id;
  if(!this.barriers.has(key))this.barriers.set(key,Array(this.count).fill(null));
  this.barriers.get(key)[i]=x;return true;
 }
 publish(...command){
  if(!this.accept(this.side,command)){this.net.fail('sync');return}
  this.net.send(command);
 }
 // Shop wallets and inventory rights stay local. Load only the sender's
 // own kit, using the game's save validators for magazines, armour and perks.
 kit(){
  const g=this.cab.run,i=this.side;
  return JSON.parse(JSON.stringify({
   kit:g.depot.snapshot().kits[i],gear:g.locker.snapshot().kits[i],
   style:g.styles.snapshot().slots[i],vital:g.party()[i]
  }));
 }
 apply(kits){
  const g=this.cab.run,bag=g.depot.snapshot(),locker=g.locker.snapshot(),styles=g.styles.snapshot();
  kits.forEach((k,i)=>{
   bag.kits[i]=k.kit;locker.kits[i]=k.gear;styles.slots[i]=k.style;
  });
  g.depot=new MugenDepot(g,bag);
  g.locker=new MugenLocker(g,locker);
  const chart=g.stop==='atlas';
  if(chart)g.styles=new MugenStyles(g,styles);
  kits.forEach(({vital},i)=>{
   const h=g.heroes[i];
   for(const [key,max] of [['hp',h.maxHp],['energy',100],['cd',3600]]){
    if(!Number.isFinite(vital[key]))throw Error('bad party state');
    h[key]=Math.max(0,Math.min(max,vital[key]));
   }
  });
  g.heroes.forEach((h,i)=>g.depot.bind(h,i));
  g.locker.bind();
  if(chart)g.styles.bind();
 }
 wait(kind,title){
  const cab=this.cab;
  this.waiting=kind;this.lastReady='';
  cab.sheet('sync',title,'<div class="mg-online-rows"></div><p>'+pick('全员就绪后继续','Continuing when everyone is ready')+'</p>',
    '<button data-m="dock">'+pick('退出组队','Leave crew')+'</button>');
  this.updateWait();
 }
 updateWait(){
  const rows=this.barriers.get(this.waiting);
  if(!rows)return;
  const stamp=rows.map(v=>v===null?0:1).join('');
  if(this.lastReady===stamp)return;
  this.lastReady=stamp;
  this.cab.root.querySelector('.mg-online-rows').innerHTML=this.coop.names.map((name,i)=>
    '<p>'+name+'　<b>'+(rows[i]===null?pick('等待中…','Waiting…'):pick('✓ 就绪','✓ Ready'))+'</b></p>').join('');
 }
 preparedKit(){
  this.publish('kit',this.round,this.kit());
  if(this.net.live)this.wait('kit'+this.round,pick('队伍整备','Crew loadouts'));
 }
 launch(node){
  if(!this.side)this.publish('go',this.round,node.id);
 }
 vote(i){
  if(!this.cab.run.choices.includes(i)||this.waiting)return;
  this.publish('bonus',this.ballot,i);this.wait('bonus'+this.ballot,pick('全队强化投票','Squad bonus vote'));
 }
 arcade(stars,callback){
  if(this.afterArcade)return;
  this.afterArcade=callback;this.publish('stars',this.arcades,stars);
 }
 settle(){
  const cab=this.cab,g=cab.run;
  if(this.afterArcade){
   const key='stars'+this.arcades,all=this.barriers.get(key);
   if(all?.every(x=>x!==null)){
    const cb=this.afterArcade;this.afterArcade=null;this.arcades++;
    this.barriers.delete(key);cb(Math.min(3,all.reduce((a,b)=>a+b,0)),all);
   }
  }
  if(this.waiting){
   this.updateWait();
   const key=this.waiting,rows=this.barriers.get(key);
   if(rows.includes(null))return;
   this.waiting=null;this.barriers.delete(key);
   if(key.startsWith('kit')){
    this.round++;this.apply(rows);this.prepared=g.stop==='atlas';
   }else{
    this.ballot++;
    const votes=i=>rows.filter(x=>x===i).length;
    g.choose(rows.reduce((a,b)=>votes(a)>=votes(b)?a:b));
   }
   cab.resume();
  }
  if(cab.mode==='atlas'){
   const key='go'+this.round,id=this.barriers.get(key)?.[0];
   if(id!=null){
    this.barriers.delete(key);
    if(!g.selectNode({id})){this.net.fail('sync');return}
    this.prepared=false;cab.release();cab.resume();
   }
  }
 }
 advance(){
  this.frames=this.next;this.next=group(this.count);this.epoch++;this.ticks=this.acc=0;
  this.notice?.remove();this.notice=null;this.stalled=0;
 }
 read(panel){
  if(panel)return panel.netInput();
  const pad=this.cab.sample();
  pad.pack=this.openPack;this.openPack=false;
  return encode(pad);
 }
 step(panel){
  const cab=this.cab,g=cab.run;
  const pads=this.frames.map(a=>a.shift());
  this.ticks++;
  if(panel){
   if(!pads.every(p=>Array.isArray(p)&&panel.netValid(p))){this.net.fail('sync');return false}
   cab.sceneClock++;
   panel.netStep(pads);
   if(panel.mode!=='play'){this.advance();return false}
  }else{
   if(!pads.every(x=>Number.isInteger(x)&&x>=0&&x<1<<22)){this.net.fail('sync');return false}
   const controls=pads.map(decode),before=g.state;
   if(before==='run'&&controls.some(p=>p.pack)){
    this.advance();cab.pack(true);return false;
   }
   g.step(...controls);
   if(g.state==='over'){this.advance();return false}
   if(g.stop||g.styles.pending||g.state==='upgrade'){
    this.advance();cab.resume();return false;
   }
   if(before!==g.state){
    cab.clear();cab.root.classList.toggle('ride',g.state==='transit');
   }
  }
  return true;
 }
 tick(t,ms){
  if(!this.active){
   if(this.notice){this.notice.remove();this.notice=null}
   try{this.settle()}catch(e){console.error(e);this.net.fail('sync');return}
   if(!this.net.live)return;
   this.cab.panel?.tick(t,ms);
   return;
  }
  const cab=this.cab,panel=cab.panel,start=this.ticks;
  this.acc+=Math.min(100,ms)*.06;
  while(this.acc>=1){
   this.acc--;
   const mine=this.frames[this.side];
   // Avoid pre-recording a long string of idle frames while teammates
   // read a briefing or wait at the start of a special encounter.
   const lead=this.ticks===0?4:this.net.fast?12:Math.min(42,Math.ceil(this.net.rtt*.06)+10);
   if(mine.length<lead){
    const value=this.read(panel);
    this.publish('f',this.epoch,value);
    if(!this.net.live)return;
   }
   const ready=()=>Math.min(...this.frames.map(a=>a.length));
   // Recover smoothly from jitter. Never advance on a predicted item use.
   if(ready()&&!this.step(panel))return;
   if(ready()>1&&!this.step(panel))return;
  }
  this.stalled=start===this.ticks?this.stalled+ms:0;
  if(this.stalled>800){
   if(!this.notice){
    this.notice=document.createElement('div');this.notice.className='mg-net-wait';
    cab.root.append(this.notice);
   }
   this.notice.textContent=pick('等待队友 · ','Waiting · ')+this.coop.names.filter((_,i)=>i!==this.side&&!this.frames[i].length).join(' / ');
  }else if(this.notice){this.notice.remove();this.notice=null}
  if(!panel&&this.net.live){
   cab.paint();
   const status=cab.root.querySelector('.mg-pad [data-key=tag]');
   const lane=this.net.lanes,region=lane?.best;
   const label=this.net.direct?pick('直连','P2P'):this.net.fast?pick('转发','Via'):
    region?region.label+' '+region.ms:(lane?.streaming?'WS ':'')+this.net.rtt+'ms';
   const readout=cab.root.querySelector('.mg-belt .mg-net-hud');
   const route=this.net.fast?('P'+(this.side+1)):region?.label||(lane?.streaming?'WS':pick('中继','Relay'));
   const stat=this.net.fast?label:(region?.ms||this.net.rtt)+'ms';
   if(readout&&readout.textContent!==route+stat){
    readout.replaceChildren();
    const badge=readout.appendChild(document.createElement('kbd'));
    badge.textContent=route;
    readout.append(stat);
   }
   if(status&&status.textContent!==label)status.textContent=label;
  }
 }
}
window.MugenParty=Object.assign(Party,{encode,decode});
})();
