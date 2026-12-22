// One three-slot loadout per fighter, one wallet per pilot. Attack effects
// are stamped on contact volumes at launch, before a possible weapon swap.
(() => {
'use strict';
const pick=(a,b)=>window.I18n?.en?b:a;
const models={tb7:['TB-7 手枪','TB-7 pistol'],nova:['新星霰弹枪','Nova shotgun'],rail:['线圈步枪','Coil rifle'],
 command:['指令手枪','Command pistol'],court:['王庭突击步枪','Royal rifle']};
const entries=[
 // ID, channel, credit cost, tier, cap, name, cumulative effect at level n
 ['nova','main',105,3,1,'新星霰弹枪','Nova shotgun',()=>['近距五弹齐发，共用 1 发。','Five pellets for one round.']],
 ['rail','main',120,3,1,'线圈步枪','Coil rifle',()=>['持续扫射，按 R 替换烧毁的线圈。','Hold to sweep. R replaces burnt coils.']],
 ['command','main',112,3,1,'指令手枪','Command pistol',()=>['山姆波尔的双点射，每次点燃 1 秒。','Samplè’s two-shot burst ignites for 1s.']],
 ['court','main',110,3,1,'王庭突击步枪','Royal rifle',()=>['里奥的速射步枪。重击可强力击退。','Leo’s rapid rifle. Heavy fire knocks back.']],
 ['gun','main',55,1,3,'增压枪管','Overbore',n=>['枪械伤害 +'+n*14+'%','Gun damage +'+n*14+'%']],
 ['expand','main',42,1,3,'双排弹匣','Long magazine',n=>['装填时间缩短 '+n*12+'%，备弹及携带上限各 +8。','Reload '+n*12+'% faster. +8 rounds and capacity.']],
 ['burn','main',70,2,3,'曳光弹','Tracer',n=>['枪械点燃 '+n+' 秒，专属武器可引爆。','Ignite for '+n+'s. Signature hits detonate.']],
 ['pierce','main',75,2,3,'穿甲芯','Penetrator',n=>['枪械贯穿，命中护盾时伤害 +'+n*30+'%。','Pierce targets. +'+n*30+'% vs shields.']],
 ['blade','side',55,1,3,'武器专精','Mastery',n=>['专属武器轻重击伤害 +'+n*18+'%','Signature damage +'+n*18+'%']],
 ['ice','side',68,2,3,'零度重击','Cold snap',n=>['专属武器重击冰冻 '+(.4*n).toFixed(1)+' 秒。','Signature heavy freezes for '+(.4*n).toFixed(1)+'s.']],
 ['chain','side',82,3,3,'电弧跳跃','Arc link',n=>['专属武器命中弹射 '+n*6+' 伤害，间隔 0.6 秒。','Chain '+n*6+' damage every 0.6s.']],
 ['blood','side',70,2,3,'虹吸','Siphon',n=>['专属武器击杀回复 '+n*3+' 点生命。','Heal '+n*3+' on signature kills.']],
 ['panCut','side',88,3,3,'潘 · 方刃','Pan · Slash',n=>['枪械命中后，下一次专属武器命中追加 '+n*13+' 点范围斩。','Hit with your gun, then your signature for a '+n*13+' DMG slash.']],
 ['jessieBolt','side',82,2,3,'杰西卡 · 雷箭','Jess · Bolt',n=>['专属武器每命中 3 招，发射贯穿雷箭，造成 '+n*14+' 伤害。','Every third signature hit fires a piercing bolt for '+n*14+'.']],
 ['yangRapier','side',94,3,3,'羊 · 三剑','Yang · Rain',n=>['专属武器重击命中落下 3 把刺剑，每把 '+n*4+' 伤害。','Signature heavy calls down 3 rapiers, '+n*4+' DMG each.']],
 ['skill','skill',60,1,3,'技能强化','L boost',n=>['L 技能伤害 +'+n*20+'%','L damage +'+n*20+'%']],
 ['focus','skill',60,2,3,'加速回路','Quick loop',n=>['L 冷却 −'+n*12+'%','L cooldown −'+n*12+'%']],
 ['echo','skill',90,3,3,'脉冲回响','Aftershock',n=>['L 首次命中追加 '+n*12+' 点范围伤害。','First L hit deals '+n*12+' area damage.']],
 ['ult','ult',80,2,3,'极限突破','Limit break',n=>['必杀伤害 +'+n*15+'%，施放回复 '+n*5+' 生命。','Super +'+n*15+'%. Heal '+n*5+' on cast.']],
 ['relay','tech',56,1,3,'接力上膛','Hot swap',n=>['切入战场装填 '+n*2+' 发，间隔 6 秒。','Tag in to load '+n*2+' rounds every 6s.']],
 ['shock','tech',68,2,3,'回避震波','Evasive burst',n=>['翻滚或滑步时对周围造成 '+n*8+' 伤害。','Dodge deals '+n*8+' area damage.']],
 ['shield','tech',72,2,3,'反应装甲','Reactive plate',n=>['每区首次受击减免 '+n*30+'% 伤害。','First hit each room deals '+n*30+'% less.']],
 ['luck','tech',46,1,3,'赏金猎人','Bounty',n=>['该角色击杀额外获得 '+n*2+' 现金。','Earn $'+n*2+' extra per kill.']],
 ['ammo','item',20,1,0,'弹药包','Ammo pack',()=>['增加 15 发备弹。','Add 15 spare rounds.']],
 ['med','item',34,1,0,'急救针','Med shot',()=>['立即回复 36 点生命。','Restore 36 HP.']]
];
const cards=Object.fromEntries(entries.map(([id,type,cost,tier,max,zh,en,effect])=>[id,{id,type,cost,tier,max,zh,en,effect}]));
const levels=Object.keys(cards).filter(k=>cards[k].max===3);
const clamp=(v,min,max)=>Math.min(max,Math.max(min,Number.isFinite(v)?Math.floor(v):0));
const amount=(set,k)=>set[k]||0;
const round=n=>Math.round(n*100)/100;
const retail=(base,ammo=false)=>base*(ammo?10:5);
const classes={
 blade:['tb7','fire','#ff8969','剑士','Swordsman','近战兵器伤害 +25%','Melee armament damage +25%'],
 fist:['nova','void','#ffcf60','拳斗家','Brawler','翻滚与滑步冷却 −20%','Roll and quickstep cooldown −20%'],
 gun:['court','volt','#5cecff','枪炮手','Gunner','射速加快 · 备弹 24 发','Faster fire · 24 spare rounds'],
 bow:['rail','toxin','#a4ef7d','弓箭手','Archer','初始 9 支箭 · 每次 L 耗一支','9 arrows · L uses one'],
 orbit:['command','ice','#dd9eff','异能者','Psion','技能冷却 −15%','Skill cooldown −15%']
};
const elements={
 fire:['#ff7459','火焰','Fire','每 3 招点燃目标 2 秒。','Every third hit burns for 2s.'],
 ice:['#8eefff','寒霜','Frost','每 3 招冰冻目标 0.7 秒。','Every third hit freezes for 0.7s.'],
 volt:['#ffe557','雷电','Shock','每 3 招连锁电击附近敌人，造成 12 伤害。','Every third hit arcs for 12 damage nearby.'],
 toxin:['#a5fb67','剧毒','Venom','每 3 招施毒 4 秒，全队对目标伤害 +25%。','Every third hit exposes the target for 4s (+25% damage).'],
 void:['#ca90ff','虚空','Void','每 3 招吸取 4 点生命并拉近目标。','Every third hit pulls the target and drains 4 HP.']
};
// A hero owns a magazine for each firearm, shared loose rounds, spare
// coils and a separate quiver. Empty holsters are never selected.
const sizes={tb7:8,nova:2,rail:100,command:6,court:12};
const second=id=>({pan:'tb7',sample:'ruler',fei:'nova'})[id]||'knife';
// Pan's old light sword and Leoni's short blade duplicated the adjustable
// melee slot. Their chosen blade now carries their signature upgrades.
const signatureBlade=h=>h.id==='pan'||h.id==='leoni';
const bladeBoost=(h,preview=0)=>(h.system==='blade'?1.25:1)*
 (signatureBlade(h)?1+((h.book?.blade||0)+preview)*.18:1);
const nativeGun=h=>h.system==='gun'?'side':h.id==='fei'?'nova':h.id==='pan'?'tb7':null;
const capacity=(h,id)=>id==='side'?(h.system==='gun'?h.s.mag:0):
 id==='nova'&&h.id==='fei'?9:sizes[id]||0;
const blades=MugenSquad.blades;
const names={ruler:['长钢尺','Steel ruler'],...models};
const current=h=>h.primary?h.model:h.rulerMode?'ruler':h.knife?'knife':'side';
const usesAmmo=(h,id=current(h))=>capacity(h,id)>0;
function weaponName(h,id){
 if(id==='knife'){
   const b=blades[h.meleeId]||blades.knife;
   return pick(b.zh,b.en);
 }
 if(id==='side'){
   if(h.system==='orbit')return pick('核心','Core');
   if(h.system==='fist')return pick('手套','Gloves');
   if(h.id==='sample')return pick(...models.command);
   if(h.id==='fei')return pick('登船钩','Boarding hook');
   const cast=window.I18n?.cast||window.endlessCast;
   return cast?.find(a=>a.id===h.id)?.weapon||h.id;
 }
 return names[id]?pick(...names[id]):id;
}
// Loose ammunition is shared across a hero's guns. Loaded magazines stay
// with each weapon. Apply the same limits when restoring an older save.
const resource={ammo:'rounds',coil:'coils',arrow:'arrows'};
function limits(h,book=h.book){
 return {rounds:(h.system==='gun'?72:36)+8*clamp(book?.expand,0,3),
   coils:3,arrows:h.system==='bow'?27:0};
}
function allocation(h,id,n){
 const key=resource[id],a=h.armory,cap=limits(h)[key],value=a[key];
 const compatible=id==='ammo'?Object.keys(a.mags).some(k=>k!=='rail'):
   id==='coil'?a.mags.rail!=null:h.system==='bow';
 const count=compatible?Math.min(n,Math.max(0,cap-value)):0;
 return {cap,value,count,compatible};
}
function armory(h,owned,save,held,book){
 const limit=limits(h,book);
 const mags={};
 for(const id of owned){
   const cap=capacity(h,id);
   if(cap)mags[id]=clamp(save?.mags?.[id]??cap,0,cap);
 }
 const supplied=!!Object.keys(mags).length;
 return {mags,held,
   rounds:clamp(save?.rounds??(supplied?(h.system==='gun'?24:12):0),0,limit.rounds),
   coils:clamp(save?.coils??0,0,limit.coils),
   arrows:clamp(save?.arrows??(h.system==='bow'?9:0),0,limit.arrows)};
}
function read(h,id=current(h)){
 const a=h.armory;
 const gun=usesAmmo(h,id),coil=id==='rail',active=id===current(h);
 // When wielding a blade, keep the next consumable skill supply visible.
 const src=gun?id:nativeGun(h);
 const arrows=a?.arrows||0,arrow=h.system==='bow'&&!gun;
 const max=arrow?Math.max(9,arrows):capacity(h,src),ammo=arrow?arrows:a?.mags[src]||0;
 const reserve=coil?a?.coils||0:src?a?.rounds||0:0;
 const loading=!!(h.reload&&(h.reloadID===id||active));
 const progress=loading?1-h.reload/h.reloadLength:0;
 const label=coil?ammo+'% ×'+reserve:arrow?'↗'+arrows:
   src?ammo+'/'+max+' +'+reserve:'∞';
 return {name:weaponName(h,id),slot:(h.slots||[]).indexOf(id)+1,gun,coil,
   ammo,max,reserve,arrows,progress,loading,label};
}
function sync(h){
 const a=h.armory,id=current(h);
 const src=usesAmmo(h,id)?id:nativeGun(h);
 h.ammo=src?(a.mags[src]||0):h.system==='bow'?a.arrows:0;
 h.maxAmmo=src?capacity(h,src):h.system==='bow'?Math.max(9,a.arrows):0;
}
function canReload(h,id=current(h)){
 const a=h.armory;
 return !!a&&(id==='rail'?!a.mags.rail&&a.coils>0:
   a.rounds>0&&a.mags[id]<capacity(h,id));
}
const usable=(h,id=current(h))=>id!=='empty'&&(!usesAmmo(h,id)||!!h.armory?.mags[id]||canReload(h,id));
function refill(h,id,limit=Infinity){
 if(!canReload(h,id))return false;
 const a=h.armory;
 if(id==='rail'){a.mags.rail=capacity(h,id);a.coils--}
 else{
   const count=Math.min(limit,a.rounds,capacity(h,id)-a.mags[id]);
   a.mags[id]+=count;a.rounds-=count;
 }
 sync(h);
 return true;
}
function relay(h,amount){
 const id=[current(h),...h.slots,nativeGun(h)].find(k=>k!=='rail'&&canReload(h,k));
 return !!id&&refill(h,id,amount);
}
function wield(h,id){
 if(id==='empty'||!h.slots.includes(id))return false;
 h.armory.held=id;
 h.primary=!!models[id];h.rulerMode=id==='ruler';h.knife=id==='knife'||h.rulerMode;
 if(h.primary)h.model=id;
 if(h.reload)h.busy=false;
 h.swapPending=false;h.swapTarget=null;h.reload=0;h.reloadPending=false;h.autoMagazine=null;
 sync(h);return true;
}
function nextId(h,cpu=false){
 const start=h.slots.indexOf(current(h));
 for(let d=1;d<h.slots.length;d++){
   const id=h.slots[(start+d)%h.slots.length];
   if(id!=='empty'&&(!cpu||usable(h,id)))return id;
 }
}
function next(h,cpu=false){
 const id=nextId(h,cpu);
 return !!id&&wield(h,id);
}
function standard(h){
 const first=signatureBlade(h)?'knife':'side',holster=second(h.id);
 h.meleeId=h.id==='pan'?'plasma':'knife';
 h.slots=[first,holster===first?'empty':holster,'empty'];
 h.armory=armory(h,h.slots,null,first);
 wield(h,first);
 return h;
}
window.MugenGear={blades,signatureBlade,bladeBoost,limits,allocation,capacity,current,usesAmmo,wield,next,nextId,classes,elements,read,canReload,refill,usable,relay,standard,sync,nativeGun};
for(const [id,[color,zh,en,desc,english]] of Object.entries(elements)){
 const k='core-'+id;
 cards[k]={id:k,core:id,type:'element',cost:2,tier:3,max:1,zh:zh+'核心',en:en+' core',effect:()=>[desc,english]};
}
function buildKit(id,saved){
 const book={};
 for(const k of Object.keys(cards))if(saved?.book?.[k]&&cards[k].max)
   book[k]=clamp(saved.book[k],0,cards[k].max);
 const h=MugenSquad.make(id),system=h.system,[start,core]=classes[system];
 // Restore purchases from the older three-slot backpack, where the first
 // two firearms came with the class and were not recorded in its book.
 const legacy=saved&&!saved.armory;
 const owned=new Set([...h.slots,'knife']);
 owned.delete('empty');
 if(Array.isArray(saved?.owned))for(const m of saved.owned)if(models[m])owned.add(m);
 if(legacy)for(const m of [start,start==='tb7'?'command':'tb7',saved.model])
   if(models[m])owned.add(m);
 for(const k of Object.keys(models))
   if(book[k]||saved?.owned?.includes(k))owned.add(k);
 const model=models[saved?.model]?saved.model:models[second(id)]?second(id):start;
 const old=Array.isArray(saved?.slots)?saved.slots.slice():[];
 let active=saved?.armory?.held;
 let meleeId=Object.hasOwn(blades,saved?.meleeId)?saved.meleeId:h.meleeId;
 if(signatureBlade(h)&&old.includes('side')){
   // Collapse old duplicates without shifting a player's assigned gun keys.
   // An unequipped generic knife was in Pan's reserve even in untouched saves.
   const prev=old.indexOf('side'),blade=old.indexOf('knife');
   if(blade<0&&meleeId==='knife')meleeId=h.meleeId;
   if(blade<0||active==='side'||(h.id==='leoni'&&prev===0&&blade===1&&old[2]==='empty')){
     if(blade>=0)old[blade]='empty';
     old[prev]='knife';
   }else old[prev]='empty';
   if(active==='side')active='knife';
 }
 const fitted=old.filter(k=>owned.has(k));
 const valid=!legacy&&[2,3].includes(old.length)&&fitted.length>0&&
   new Set(fitted).size===fitted.length&&old.every(k=>owned.has(k)||k==='empty');
 const slots=valid?old:h.slots.slice();
 if(legacy&&owned.has(model))slots[1]=model;
 if(slots.length===2)slots.push('empty');
 const held=slots.includes(active)&&active!=='empty'?active:slots.find(k=>k!=='empty');
 const element=elements[saved?.element]&&book['core-'+saved.element]?saved.element:core;
 return {system,book,model,slots,element,meleeId,bladeLocked:!!saved?.bladeLocked,owned:[...owned],armory:armory(h,owned,saved?.armory,held,book)};
}
function owns(kit,k){
 return !!kit.book[k]||kit.owned.includes(k)||k==='core-'+classes[kit.system][1];
}
class Depot {
 constructor(g,data={}){
   this.g=g;
   // Legacy budgets were tracked in coins, with the value of today's cash.
   this.cash=clamp(data.cash??((data.coins??0)+360),0,1e9);
   this.coins=data.cash==null?0:data.coins??0;
   this.kits=g.ids.map((id,i)=>buildKit(id,data.kits?.[i]));
   // Old active runs keep their chosen weapon, including custom slot orders.
   if(g.node||g.path?.length)this.sealBlades();
   this.shop=data.shop||'sam';
   this.receipt=data.receipt||null;
   this.seed=data.seed||Math.floor(Math.random()*0x7ffffffe)+1;
   this.visit=data.visit||0;
   this.used=data.used||[0,0,0,0];
   this.gift=data.gift||null;
   this.paid=new Set(data.paid||[]);
   this.stock=data.stock||[];this.ticket=data.ticket||null;
 }
 snapshot(){
   return {cash:this.cash,coins:this.coins,shop:this.shop,receipt:this.receipt,ticket:this.ticket,
    stock:this.stock.map(row=>row.map(o=>({...o}))),
    kits:this.kits.map(k=>({model:k.model,meleeId:k.meleeId,bladeLocked:k.bladeLocked,slots:k.slots.slice(),element:k.element,book:{...k.book},
      owned:k.owned.slice(),armory:{...k.armory,mags:{...k.armory.mags}}})),
    seed:this.seed,visit:this.visit,used:[...this.used],gift:this.gift,paid:[...this.paid]};
 }
 bind(h,i){
   const kit=this.kits[i];
   h.kit=i;h.book=kit.book;h.model=kit.model;h.armory=kit.armory;
   h.slots=kit.slots;h.element=kit.element;h.meleeId=kit.meleeId;
   h.elementColor=elements[kit.element][0];h.elementName=pick(...elements[kit.element].slice(1,3));
   wield(h,kit.armory.held);
   h.cdMax=Math.round(MugenSquad.stats(h.id).cool*(h.system==='orbit'?.85:1)*(1-.12*(h.book.focus||0)));
   h.cd=Math.min(h.cd,h.cdMax);
   return h;
 }
 // Store tenths so fractional rewards survive spending and reloading.
 get coins(){return this.goldTenths/10}
 set coins(n){this.goldTenths=clamp(Math.round(n*10),0,1e9)}
 awardGold(base){this.goldTenths+=base*4}
 // Each peer has exactly one local wallet. Only ownerless awards (clears,
 // convoy victories) pay everyone. A solo pilot controls the entire squad.
 ownsWallet(i){return Number.isInteger(i)&&!!this.kits[i]&&(!this.g.coop||i===this.g.coop.side)}
 credit(key,n,gold=0,i){
   if((i!==undefined&&!this.ownsWallet(i))||this.paid.has(key)||n+gold<=0)return;
   this.paid.add(key);this.cash+=n;this.awardGold(gold);return true;
 }
 info(i,k){
   const h=this.g.heroes[i],c=cards[k],n=amount(h.book,k);
   const level=Math.min(n+1,c.max);
   const currency=this.shop==='mystery'&&c.type!=='item'?'coins':'cash';
   const base=currency==='coins'?(c.tier===3?2:1):c.cost+(c.max?n*(c.tier*6+6):0);
   const price=retail(base,k==='ammo');
   if(k==='ammo'){
     const {count,value,cap}=allocation(h,k,15);
     return {...c,name:pick(c.zh,c.en),level,current:n,currency,price:Math.ceil(price*(count||15)/15),
       capped:!count,description:pick('备弹','Reserve')+' '+value+'/'+cap+' (+'+count+')',now:''};
   }
   const capped=c.max?(n>=c.max||c.max===1&&owns(this.kits[i],k)):!h.hp||h.hp>=h.maxHp;
   const show=rank=>pick(...c.effect(rank));
   return {...c,name:pick(c.zh,c.en),level,current:n,currency,price,capped:!!capped,description:show(level),now:n?show(n):''};
 }
 deal(i,rng,reward=false){
   const available=levels.filter(k=>!this.info(i,k).capped);
   const picks=[];
   const draw=pool=>{
     const options=pool.filter(k=>!picks.includes(k));
     if(options.length)picks.push(options[Math.floor(rng()*options.length)]);
   };
   if(reward){
     draw(available.filter(k=>cards[k].tier>=2));
     while(picks.length<3&&picks.length<available.length)draw(available);
   }else if(this.shop==='mystery'){
     const cores=Object.keys(elements).map(k=>'core-'+k).filter(k=>!owns(this.kits[i],k));
     const rare=available.filter(k=>cards[k].tier>1);
     for(let i=0;i<3;i++)draw(cores);
     while(picks.length<6&&picks.length<cores.length+rare.length)draw([...rare,...cores]);
     for(const k of available)if(picks.length<6)draw([k]);
   }else{
     const guns=Object.keys(models).filter(k=>k!=='tb7'&&!this.info(i,k).capped);
     draw(guns);
     for(const family of [['main'],['side'],['skill','ult'],['tech']])
       draw(available.filter(k=>family.includes(cards[k].type)));
     while(picks.length<6&&picks.length<available.length+guns.length)draw([...available,...guns]);
   }
   for(const k of ['ammo','med'])if(picks.length<(reward?3:6))picks.push(k);
   for(let i=picks.length-1;i>0;i--){
     const j=Math.floor(rng()*(i+1));[picks[i],picks[j]]=[picks[j],picks[i]];
   }
   return picks.map(id=>({id,sold:false}));
 }
 open(shop='sam',save=true){
   this.shop=shop;
   const rng=MugenRoute.random(this.seed+Math.imul(++this.visit,19937));
   this.stock=this.kits.map((_,i)=>{
     const a=this.deal(i,rng);
     if(a.length>1&&a.every(({id},j)=>id===this.stock[i]?.[j]?.id))a.push(a.shift());
     return a;
   });
   // Entering a merchant checkpoints the room transition and the offers
   // together. A manual restock only needs to update the wallet snapshot.
   if(save)this.g.bankKit();
 }
 buy(i,j){
   const offer=this.stock[i]?.[j];
   if(!this.ownsWallet(i)||!offer||offer.sold||this.gift||this.ticket)return false;
   const c=this.info(i,offer.id);
   if(c.capped||this[c.currency]<c.price)return false;
   this[c.currency]-=c.price;offer.sold=true;
   this.install(i,offer.id);return true;
 }
 supplies(i,id){
   if(!this.ownsWallet(i)||!['ammo','med'].includes(id)||this.gift||this.ticket)return false;
   const c=this.info(i,id);
   if(c.capped||this[c.currency]<c.price)return false;
   this[c.currency]-=c.price;this.install(i,id);return true;
 }
 // The caller owns pricing and settlement. A gun brings its first loaded
 // magazine; spare rounds, replacement coils and arrows are separate goods.
 give(i,id,n=1){
   const kit=this.kits[i],h=this.g.heroes[i];
   if(!kit||!h||!Number.isInteger(n)||n<=0)return false;
   const a=kit.armory;
   if(models[id]){
     if(kit.owned.includes(id))return false;
     kit.owned.push(id);a.mags[id]=capacity(h,id);
   }else{
     const key=resource[id];
     if(!key||a[key]+n>limits(h)[key])return false;
     a[key]+=n;
   }
   sync(h);return true;
 }
 install(i,k){
   const g=this.g,h=g.heroes[i],book=h.book;
   if(cards[k].max)book[k]=(book[k]||0)+1;
   if(models[k]){
     this.give(i,k);
     const slots=this.kits[i].slots,empty=slots.indexOf('empty');
     if(!slots.includes(k))this.move(i,k,empty<0?1:empty,false);
     wield(h,k);
   }
   if(cards[k].core)this.kits[i].element=cards[k].core;
   if(k==='ammo'||k==='expand')this.give(i,'ammo',k==='ammo'?allocation(h,k,15).count:8);
   this.bind(h,i);
   if(k==='med')for(const target of [h,g.entry.party[i]])
     if(target.hp>0)target.hp=Math.min(h.maxHp,target.hp+36);
   g.bankKit();
 }
 pack(i){
   const h=this.g.heroes[i],kit=this.kits[i];
   const [,,color,zh,en,perk,perkEn]=classes[h.system];
   return {role:pick(zh,en),perk:pick(perk,perkEn),color,current:current(h),slots:kit.slots.slice(),
     reserve:kit.owned.filter(k=>!kit.slots.includes(k)),element:kit.element,
     elements:Object.entries(elements).map(([id,[color,z,e,desc,other]])=>
       ({id,name:pick(z,e),description:pick(desc,other),color,owned:owns(kit,'core-'+id)}))};
 }
 weapon(i,id){
   const h=this.g.heroes[i],name=weaponName(h,id);
   if(id==='knife'||id==='ruler'){
     const ruler=id==='ruler',s=ruler?MugenSquad.ruler:blades[h.meleeId];
     return {...this.damageStats(h,s,ruler?1:bladeBoost(h)),name,
       description:ruler?pick('挥动钢尺横扫前方，蓄力劈砍可击退。','Sweep the steel ruler. Charge for knockback.'):
       pick(...s.note)};
   }
   if(id==='side')return {...this.stats(i,false),name,
     description:usesAmmo(h,id)?pick('空匣自动装填，按 R 提前换弹。','Reloads on empty. Press R for an early reload.'):
       h.system==='bow'?pick('L 每次消耗一支箭。','L consumes one arrow.'):
       pick('英雄专属，保留原有招式。','Your hero’s signature attacks.')};
   return {...this.stats(i,true,id),name,
     description:id==='rail'?pick('按住轻击扫射。耗尽自动更换备用线圈。','Hold light to sweep. Auto-replaces a spent coil.'):
       cards[id]?pick(...cards[id].effect(1)):pick('可靠的制式手枪。','Reliable service pistol.')};
 }
 move(i,id,to,save=true){
   const kit=this.kits[i],h=this.g.heroes[i];
   if(!kit||![0,1,2].includes(to)||!kit.owned.includes(id))return false;
   const from=kit.slots.indexOf(id),old=kit.slots[to];
   if(old===id)return false;
   if(from!==-1)kit.slots[from]=old;
   kit.slots[to]=id;
   if(from===-1&&current(h)===old)wield(h,id);
   if(save)this.g.bankKit();
   return true;
 }
 draw(i,id){
   const kit=this.kits[i],h=this.g.heroes[i];
   if(!kit||!kit.owned.includes(id))return false;
   if(!kit.slots.includes(id)){
     const empty=kit.slots.indexOf('empty');
     this.move(i,id,empty<0?1:empty,false);
   }
   if(!wield(h,id))return false;
   this.g.bankKit();return true;
 }
 // Lock a single blade per teammate. Reorder or draw that same blade
 // freely, even if a purchased firearm moved it into reserve.
 sealBlades(){
   for(const kit of this.kits)kit.bladeLocked=true;
 }
 armBlade(i,id,to=-1){
   const kit=this.kits[i],h=this.g.heroes[i];
   if(!h||!kit||!Object.hasOwn(blades,id)||kit.bladeLocked&&kit.meleeId!==id)return false;
   if(![-1,0,1,2].includes(to))return false;
   if(to>=0)this.move(i,'knife',to,false);
   kit.bladeLocked=true;
   if(h.charging)MugenSquad.cancelCharge(h);
   kit.meleeId=h.meleeId=id;
   h.chain=h.chainLeft=0;
   return this.draw(i,'knife');
 }
 attune(i,id){
   const kit=this.kits[i];
   if(!kit||!elements[id]||!owns(kit,'core-'+id))return false;
   kit.element=id;
   this.bind(this.g.heroes[i],i);
   this.g.bankKit();return true;
 }
 equip(i,k){return !this.gift&&!this.ticket&&!!models[k]&&this.draw(i,k)}

 start(i,kind){
   if(this.ticket||this.gift||!this.ownsWallet(i)||![0,1,2,3].includes(kind)||this.used[kind]===this.g.level)return null;
   this.receipt=null;this.used[kind]=this.g.level;
   this.ticket={kind,i,seed:(this.seed+this.g.level*13217+kind*97531)>>>0};
   this.g.bankKit();return this.ticket;
 }
 finish(stars,personal=stars){
   if(!this.ticket||!this.ownsWallet(this.ticket.i))return false;
   const {i,seed,kind}=this.ticket;
   this.ticket=null;
   stars=clamp(stars,0,3);
   personal=clamp(personal,0,stars);
   if(stars){
     // The team still unlocks a card for everyone, even a pilot with no stars.
     const credit=personal*200;
     this.cash+=credit;
     this.awardGold(personal===3?3:personal?1:0);
     const options=this.deal(i,MugenRoute.random(seed+79),true).map(o=>o.id);
     this.gift={i,stars,personal,credit,options};
     if(personal)this.g.events?.credits?.(personal*100);
   }else if(kind===2){
     const penalty=Math.min(100,this.cash);
     this.cash-=penalty;
     const hp=penalty<100?10:0;
     const targets=this.g.coop?[this.g.heroes[i],this.g.entry.party[i]]:[...this.g.heroes,...this.g.entry.party];
     for(const target of targets)
       if(target.hp)target.hp=Math.max(1,target.hp-hp);
     this.receipt={penalty,hp};
   }else this.receipt={penalty:0,hp:0};
   this.g.bankKit();return true;
 }
 take(k){
   if(!this.gift||!this.ownsWallet(this.gift.i)||!this.gift.options.includes(k))return false;
   const {i}=this.gift;
   this.gift=null;
   if(this.info(i,k).capped){this.cash+=50;this.g.bankKit()}
   else this.install(i,k);
   return true;
 }
 // Preview a neutral hit. Apply the same growth, gear and upgrades as combat
 // before rounding each projectile. A five-pellet spread still shows ×5.
 damageStats(h,s,boost){
   const total=(n,hits=1)=>hits*Math.max(1,Math.round(n/hits*(this.g.styles?.growth??1)*
     (h.load?.attack??1)*boost*(1+.15*this.g.perks[0])));
   return {...s,light:total(s.light,s.lightHits),heavy:total(s.heavy,s.heavyHits),rate:round(60/s.interval)};
 }
 stats(i,main,model,preview=0){
   const h=this.g.heroes[i],blade=!main&&signatureBlade(h);
   const s=main?MugenSquad.arms(h,model||h.model):MugenSquad.signature(h);
   const key=main?'gun':'blade',boost=blade?bladeBoost(h,preview):1+(amount(h.book,key)+preview)*(main?.14:.18);
   return this.damageStats(h,s,boost);
 }
}
function stamp(h,opt){
 if(!h.book||opt.environment||opt.proc)return opt;
 const k=h.action?.key;
 const channel=opt.knife?(signatureBlade(h)?'blade':'knife'):opt.primary?'gun':opt.super||k==='U'?'ult':k==='L'?'skill':k==='J'||k==='K'?'blade':'';
 if(!channel)return opt;
 const book=h.book,rank=amount(book,channel);
 const out={...opt,channel,boost:opt.knife?bladeBoost(h):1+rank*({gun:.14,blade:.18,ult:.15,skill:.20})[channel]};
 if(h.element&&h.action)out.coreHit=h.action.coreHit??={used:false,element:h.element};
 if(channel==='gun'){
   if(book.burn){out.burn=(opt.burn||0)+60*book.burn;out.color='#ff914c'}
   if(book.pierce){out.pierce=true;out.vsShield=1+.3*book.pierce}
 }else if(channel==='blade'){
   if(k==='K'&&book.ice){
     out.freeze=Math.max(out.freeze||0,24*book.ice);out.color='#64edff';
   }
   // One token per swing. Every pellet and target shares it, even after a tag.
   if(book.panCut||book.jessieBolt||book.yangRapier)
     out.link=h.action.link??={used:false,heavy:k==='K'};
 }else if(channel==='skill'&&book.echo){
   out.echo=h.action.echo??={level:book.echo,used:false};
 }
 return out;
}
// Count moves, not pellets. Secondary effects cannot feed the counter.
function activate(g,h,m,id){
 const [color,zh,en]=elements[id],y=m.y-(m.boss?44:24);
 g.ring(m.x,y,color,38);g.burst(m.x,y,color,7);
 if(g.controlled(h))g.label(m.x,y-39,pick(zh,en),color);
 switch(id){
   case 'fire':m.burn=Math.max(m.burn,120);m.burner=h;m.noBurnMeter=g.noMeter;break;
   case 'ice':m.freeze=Math.max(m.freeze,m.boss?7:42);break;
   case 'toxin':m.venom=240;break;
   case 'void':g.heal(h,4);if(!m.boss)m.vx=Math.sign(h.x-m.x)*6;break;
   case 'volt':
     for(const b of g.mobs)if(b!==m&&b.hp&&Math.hypot(m.x-b.x,m.y-b.y)<148){
       g.fx('arc',m.x,y,color,12,{tx:b.x,ty:b.y-26});
       g.damage(h,b,12,{color,stun:12});
     }
     break;
 }
}
function hit(g,h,m,opt){
 const book=h.book,side=opt.channel==='blade',y=m.y-25;
 if(opt.art==='knife'&&h.id==='zenith'&&!h.steveAssist){
   MugenSquad.callSteve(g,h,m);
 }
 if(opt.coreHit&&!opt.coreHit.used){
   opt.coreHit.used=true;
   h.elementHits=((h.elementHits||0)+1)%3;
   if(!h.elementHits)activate(g,h,m,opt.coreHit.element);
 }
 if(opt.channel==='gun'&&book.panCut)h.cutReady=true;
 if(opt.link&&!opt.link.used){
   opt.link.used=true;
   const dir=m.x<h.x?-1:1;
   if(h.cutReady){
     h.cutReady=false;
     g.fx('crosscut',m.x,y,'#5cfcff',17,{dir});
     g.sfx('laserCut');
     g.strike(h,m.x,y,138,78,13*book.panCut,{color:'#69eeff',environment:true});
   }
   if(book.jessieBolt){
     h.boltHits=((h.boltHits||0)+1)%3;
     if(!h.boltHits){
       g.sfx('railBow');
       g.shoot(h,m.x-dir*13,y,dir*13,0,14*book.jessieBolt,
         {kind:'arrow',r:9,life:23,color:'#fff256',pierce:true,stun:20,environment:true});
       g.fx('arc',m.x,y,'#ffef60',12,{tx:m.x+dir*116,ty:y});
     }
   }
   if(book.yangRapier&&opt.link.heavy){
     g.sfx('snip');
     for(let i=0;i<3;i++){
       g.shoot(h,m.x+dir*(i-1)*10,y-86-i*34,0,13,4*book.yangRapier,
         {art:'rapier',r:11,life:16,color:'#ff8bbb',stun:8,environment:true});
     }
   }
 }
 if(side&&m.burn&&book.burn){
   m.burn=0;g.ring(m.x,y,'#ff8037',55);
   g.label(m.x,y-34,pick('引爆','IGNITE'),'#ffa843');
   g.strike(h,m.x,y,110,100,10+4*book.burn,{color:'#ff8733',environment:true});
 }
 if(side&&book.chain&&!(h.arcCD>g.t)){
   let target=null,range=173;
   for(const b of g.mobs)if(m!==b&&b.hp>0){
     const d=Math.hypot(b.x-m.x,b.y-m.y);
     if(d<range){target=b;range=d}
   }
   if(target){
     h.arcCD=g.t+36;
     g.fx('arc',m.x,y,'#64f6ff',15,{tx:target.x,ty:target.y-25});
     g.damage(h,target,book.chain*6,{color:'#75f3ff'});
   }
 }
 if(opt.echo&&!opt.echo.used){
   opt.echo.used=true;
   g.ring(m.x,y,'#fe80ff',79);
   g.strike(h,m.x,y,153,120,opt.echo.level*12,{color:'#ff77f1',environment:true});
 }
}
window.MugenDepot=Object.assign(Depot,{models,cards,stamp,hit,retail});
})();
