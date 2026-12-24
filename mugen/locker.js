// Equipment, quick items and the shelf. Each co-op pilot shops locally.
(()=>{
'use strict';
const T=(z,e)=>window.I18n?.en?e:z;
const {cards,models}=MugenDepot;
const relicKey='endless.mugen.relics';
const parts=[
 ['head','头盔','Helm',2],['body','胸甲','Vest',4],['legs','腿甲','Greaves',3],
 ['arms','臂甲','Bracers',2],['feet','战靴','Boots',1]
];
const stock={};
function add(id,group,price,tier,color,z,e,desc,english,extra={}){
 stock[id]={id,group,price,tier,color,z,e,desc,english,...extra};
}
add('ammo','ammo',24,1,'#ffe25b','通用弹 ×18','Rounds ×18','空匣自动装填，按 R 提前换弹。','Reloads on empty. Press R for an early reload.',{count:18});
add('coil','ammo',45,2,'#65eaff','替换线圈','Spare coil','线圈耗尽后自动更换。','Auto-replaces a spent coil.',{count:1});
add('arrow','ammo',26,1,'#9effab','箭袋 ×9','Arrows ×9','弓箭手的 L 每次消耗一支。','L consumes one arrow.',{count:9});
add('grenade','items',35,1,'#f7b451','破片手雷','Frag grenade','炸伤最近敌人及周围目标，威力 85。','Blast the nearest target and nearby enemies for 85 base damage.');
add('cryo','items',42,2,'#83ebff','冰爆弹','Cryo bomb','最近一群敌人受到 42 点伤害并冰冻 3 秒。','Hit a group for 42 damage. Freeze for 3s.');
add('flare','items',49,2,'#ff7759','燃烧弹','Firebomb','最近一群敌人受到 55 点伤害并燃烧 5 秒。','Hit a group for 55 damage. Burn for 5s.');
add('dart','items',26,1,'#c2ef74','贯穿箭','Piercing dart','朝最近敌人射出贯穿箭。威力 72，全职业可用。','Launch a 72 damage piercing dart. Any hero can use it.');
add('tonic','potions',30,1,'#ff676f','红莓露','Berry tonic','立即恢复 50 点生命。','Recover 50 HP.');
add('antidote','potions',22,1,'#88ffb2','薄荷解毒剂','Mint antidote','解除中毒和眩晕，恢复 20 点生命。','Cure poison and stun. Recover 20 HP.');
add('fury','potions',55,2,'#ff9e59','烈阳酒','Solar cordial','攻击提高 60%，持续 20 秒。','+60% damage for 20s.',{duration:1200});
add('haste','potions',38,2,'#7df8ff','疾风汽水','Jet fizz','移动速度提高 35%，持续 25 秒。','+35% speed for 25s.',{duration:1500});
add('iron','potions',52,2,'#b2a3ff','水银护剂','Mercury serum','减伤和抗硬直各提高 35 个百分点，持续 20 秒。','Add 35 points of damage and stagger resistance for 20s.',{duration:1200});
add('focusDrink','potions',46,2,'#ff7bce','星光咖啡','Star coffee','能量 +50，立刻冷却 L 技能。','Gain 50 meter. Reset L cooldown.');
add('rescue','potions',115,3,'#ffe465','不死鸟之泪','Phoenix tears','选中倒地成员使用，恢复一半生命。','Select a fallen teammate to revive at half HP.');
add('lens','equipment',118,2,'#f6a443','红点瞄镜','Reflex sight','装备后所有攻击伤害提高 18%。','+18% damage while equipped.');
add('servo','equipment',99,2,'#60eeff','腿部伺服器','Leg servo','装备后移动速度提高 15%。','+15% speed while equipped.');
add('brace','equipment',124,2,'#76f999','磁力骨架','Magnetic frame','装备后抗硬直提高 24 个百分点。','Add 24 points of stagger resistance.');
add('aegis','equipment',135,3,'#c398ff','护盾发生器','Aegis unit','装备后减伤提高 12 个百分点。','Add 12 points of damage resistance.');
add('seal','eternal',420,4,'#ffd253','永恒 · 港务金印','Harbour seal','弦月港最后一枚通关印。本机永久收藏。','The final free-port stamp. Kept on this device across runs.');
add('clock','eternal',470,4,'#a1edff','永恒 · 旧日星钟','Ark clock','方舟驶入白洞时停摆的怀表。本机永久收藏。','This watch stopped at the white hole. Saved on this device across runs.');
add('knot','eternal',500,4,'#ff9ec9','永恒 · 航海结','Vostok knot','东方号领航员留下的手编航海结。本机永久收藏。','Handwoven by a Vostok pilot. Kept on this device across runs.');
for(const [id,z,e,w] of parts){
 for(const heavy of [false,true]){
  const weight=w*(heavy?2:1);
  add(id+(heavy?'H':'L'),'armor',Math.round(28+weight*15),heavy?2:1,heavy?'#ffb461':'#82dfff',
    (heavy?'重型':'轻型')+z,(heavy?'Heavy ':'Light ')+e,
    '负重 +'+weight+'，减伤 +'+(2*weight)+'%，抗硬直 +'+(3*weight)+'%。'+(heavy?'穿戴后无法疾跑。':''),
    '+'+weight+' weight, +'+(2*weight)+'% defense, +'+(3*weight)+'% stagger resistance.'+(heavy?' Disables sprinting.':''),{part:id,weight,heavy});
 }
}
const ids=Object.keys(stock);
const items=ids.filter(k=>['potions','items'].includes(stock[k].group));
const gear=ids.filter(k=>['armor','equipment'].includes(stock[k].group));
const relics=ids.filter(k=>stock[k].group==='eternal');
const skillIds=Object.keys(cards).filter(k=>cards[k].max===3);
const cores=Object.keys(cards).filter(k=>cards[k].core);
const ammunition=ids.filter(id=>stock[id].group==='ammo');
const armor=gear.filter(id=>stock[id].group==='armor');
const regular=[...items,...gear.filter(id=>stock[id].group==='equipment'),...skillIds,...cores];
function quote(id,shop){
 const c=stock[id],card=cards[id],group=c?.group||(models[id]?'weapons':'tech');
 const currency=card?.core?'coins':'cash';
 const unlimited=['ammo','potions','items'].includes(group);
 // Scale the original merchant's rounded list price before bargaining.
 const base=currency==='coins'?2:Math.round((c?.price??card?.cost??70)*(shop==='mystery'?.82:1));
 return {id,group,price:MugenDepot.retail(base,group==='ammo'),currency,sold:false,unlimited};
}
const validItems=(v,list)=>[...new Set((Array.isArray(v)?v:[]).filter(id=>list.includes(id)))];
const int=(v,max=999)=>Math.min(max,Math.max(0,Math.floor(+v)||0));
const choice=(list,r)=>list[Math.floor(r()*list.length)];
function shuffled(arr,r){
 const a=arr.slice();
 for(let i=a.length-1;i>0;i--){
   const j=Math.floor(r()*(i+1));
   [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
function kit(saved){
 const owned=validItems(saved?.owned,gear);
 const worn={};
 for(const id of Object.values(saved?.worn||{})){
   if(owned.includes(id))worn[stock[id].part||'equipment']=id;
 }
 const stacks={},buffs={};
 for(const id of items){
   const n=int(saved?.stacks?.[id],1);
   if(n)stacks[id]=n;
   const time=int(saved?.buffs?.[id],stock[id].duration||0);
   if(time)buffs[id]=time;
 }
 if(!saved){stacks.tonic=1;stacks.grenade=1}
 const quick=saved?.quick||['tonic','grenade',null];
 return {rank:int(saved?.rank,12),owned,worn,stacks,buffs,
   quick:[0,1,2].map(j=>stacks[quick[j]]&&quick.indexOf(quick[j])===j?quick[j]:null)};
}
class Locker {
 constructor(g,saved={}){
   this.g=g;this.d=g.depot;
   this.kits=g.ids.map((_,i)=>kit(saved?.kits?.[i]));
   // A legacy stack becomes one carried item and the rest goes back to
   // the merchant. The next checkpoint writes the reduced counts and cash together.
   for(const i of this.kits.keys())for(const id of items){
     const n=int(saved?.kits?.[i]?.stacks?.[id],99);
     if(n>1&&!g.coop)this.d.cash+=(n-1)*stock[id].price;
   }
   let permanent=[];
   try{permanent=validItems(JSON.parse(localStorage.getItem(relicKey)),relics)}catch{}
   this.collection=validItems([...validItems(saved?.collection,relics),...permanent],relics);
   this.store=saved?.store?JSON.parse(JSON.stringify(saved.store)):null;
   this.visit=int(saved?.visit,1e8);
 }
 snapshot(){
   return structuredClone({kits:this.kits,store:this.store,collection:this.collection,visit:this.visit});
 }
 bind(){this.g.heroes.forEach((h,i)=>this.refresh(i))}
 refresh(i){
   const h=this.g.heroes[i],{rank,worn,buffs}=this.kits[i],gear=worn.equipment;
   const weight=Object.values(worn).reduce((n,id)=>n+(stock[id]?.weight||0),0);
   const factor=this.g.buffFactor??1,iron=buffs.iron?.35*factor:0;
   const attack=(.5+.2*rank)*(gear==='lens'?1.18:1)*(buffs.fury?1+.6*factor:1);
   const speed=(1-weight*.015)*(gear==='servo'?1.15:1)*(buffs.haste?1+.35*factor:1);
   const defense=Math.min(.78,weight*.02+(gear==='aegis'?.12:0)+iron);
   const poise=Math.min(.9,weight*.03+(gear==='brace'?.24:0)+iron);
   h.worn=worn;
   const heavy=Object.values(worn).some(id=>stock[id]?.heavy);
   if(heavy){h.tapDir=h.sprintDir=0;h.sprinting=false}
   h.load={attack,speed,defense,poise,weight,heavy};
 }
 tick(h){
   const i=h.kit,buffs=this.kits[i].buffs;
   for(const k in buffs)if(--buffs[k]<=0){delete buffs[k];this.refresh(i)}
 }
 price(i){
   const n=this.kits[i].rank;
   return n<12?40+18*n+3*n*n:null;
 }
 upgrade(i){
   if(!this.d.ownsWallet(i))return false;
   const cost=this.price(i);
   if(cost==null||cost>this.d.cash)return false;
   this.d.cash-=cost;this.kits[i].rank++;
   this.refresh(i);this.g.bankKit();return true;
 }
 // Seven distinct finds plus a refill drawer. The seed, visit number,
 // purchases and one available discount are shared across all recipients.
 open(shop='sam',reroll=false){
   const key=[shop,this.g.level,this.g.path?.length||0,this.g.rooms].join('.');
   const prior=this.store?.key===key?this.store:null;
   if(!reroll&&prior?.edition===2&&prior.offers?.length===8)return;
   const rnd=MugenRoute.random(this.d.seed+Math.imul(++this.visit,25561));
   const available=id=>this.kits.some((_,i)=>this.d.ownsWallet(i)&&!this.info(i,id).capped);
   const rare=[];
   const draw=(pool,chance)=>{
     if(rnd()>=chance)return;
     const id=choice(pool.filter(available),rnd);
     if(id)rare.push(id);
   };
   draw(Object.keys(models),.15);
   // Reserve one slot for an equippable plate while any are still missing.
   draw(armor,1);
   draw(relics,shop==='mystery'?.045:.009);
   const pool=shuffled(regular,rnd),finds=pool.filter(available);
   // A fully upgraded squad can still inspect all eight slots.
   if(finds.length<7)for(const id of pool)if(!finds.includes(id))finds.push(id);
   const list=shuffled([...rare,...finds.slice(0,7-rare.length)],rnd);
   if(prior&&list.every((id,i)=>prior.offers[i]?.id===id))list.push(list.shift());
   const offers=[...list,'ammo'].map(id=>quote(id,shop));
   this.store={offers,key,shop,edition:2};
   if(prior?.haggle)this.store.haggle={spent:true};
   this.g.bankKit();
 }
 chooseAmmo(id){
   if(!this.store||!ammunition.includes(id))return false;
   const drawer=this.store.offers.findIndex(o=>o.group==='ammo');
   if(drawer<0)return false;
   if(this.store.offers[drawer].id!==id){
     this.store.offers[drawer]=quote(id,this.store.shop);
     this.g.bankKit();
   }
   return true;
 }
 info(i,id){
   const c=stock[id],k=this.kits[i];
   if(!c){
     if(id==='tb7')return {id,name:T(...models.tb7),description:T('8 发制式手枪。','Standard service pistol.'),tier:1,
         capped:[...this.d.pack(i).slots,...this.d.pack(i).reserve].includes(id)};
     return this.d.info(i,id);
   }
   if(c.group==='ammo'){
     const {count,value,cap,compatible}=MugenGear.allocation(this.g.heroes[i],id,c.count);
     const reason=count?'':compatible?T('已满','Full'):id==='ammo'?T('需枪械','Needs gun'):
       id==='coil'?T('需线圈步枪','Needs coil rifle'):T('仅弓手','Archer only');
     const name=T(c.z,c.e).replace('×'+c.count,'×'+(count||c.count));
     const description=(compatible?T('携带','Stock')+' '+value+'/'+cap:reason)+' · '+T(c.desc,c.english);
     return {...c,name,count,capped:!count,description,reason};
   }
   const capped=gear.includes(id)?k.owned.includes(id):relics.includes(id)?this.collection.includes(id):
     items.includes(id)&&!!k.stacks[id];
   const base=T(c.desc,c.english),factor=this.g.buffFactor??1;
   const description=c.duration&&factor<1?
     base.replace(/60|35/,n=>String(Math.round(Number(n)*factor*10)/10)):base;
   return {...c,name:T(c.z,c.e),description,capped,
     reason:capped&&items.includes(id)?T('已携带 · 每人限一件','Carried · 1 per hero'):''};
 }
 // A partly filled pouch buys only the units that fit. The shared
 // shelf retains its original price for the other squad members.
 priceFor(i,offer){
   const c=stock[offer.id];
   if(c?.group!=='ammo')return offer.price;
   const {count}=this.info(i,offer.id);
   return count?Math.ceil(offer.price*count/c.count):offer.price;
 }
 grant(i,id){
   const c=stock[id],k=this.kits[i];
   if(!k)return false;
   const info=this.info(i,id);
   if(info.capped)return false;
   if(models[id]||c?.group==='ammo')return this.d.give(i,id,info.count??1);
   if(!c){this.d.install(i,id);return true}
   if(items.includes(id)){
     k.stacks[id]=1;
     const idx=k.quick.indexOf(null);
     if(idx>=0&&!k.quick.includes(id))k.quick[idx]=id;
   }else if(gear.includes(id)){
     k.owned.push(id);
     const slot=c.part||'equipment';
     if(!k.worn[slot])k.worn[slot]=id;
     this.refresh(i);
   }else if(relics.includes(id)){
     this.collection.push(id);
     try{localStorage.setItem(relicKey,JSON.stringify(this.collection))}catch{}
   }else return false;
   return true;
 }
 buy(i,offer){
   if(!this.d.ownsWallet(i)||!this.store?.offers.includes(offer)||offer.sold||this.d.gift||this.d.ticket)return false;
   const {id,currency}=offer,price=this.priceFor(i,offer);
   if(this.d[currency]<price||this.info(i,id).capped)return false;
   this.d[currency]-=price;offer.sold=!offer.unlimited;
   if(!this.grant(i,id)){
     this.d[currency]+=price;offer.sold=false;return false;
   }
   this.g.bankKit();return true;
 }
 chest(i=this.g.localSlot){
   if(!this.d.ownsWallet(i))return false;
   const rnd=MugenRoute.random(this.d.seed+this.g.rooms*997+this.visit++ + this.g.level*8191);
   const rare=relics.filter(k=>!this.collection.includes(k));
   const pool=rare.length&&rnd()<.02?rare:[...items.filter(k=>!this.info(i,k).capped),...gear.filter(k=>!this.kits[i].owned.includes(k))];
   if(!pool.length){this.d.cash+=350;this.g.bankKit();return '+$350'}
   const id=choice(pool,rnd),cash=140+Math.floor(rnd()*161);
   this.d.cash+=cash;this.grant(i,id);this.g.bankKit();
   return '+$'+cash+'　'+this.info(i,id).name;
 }
 wear(i,id){
   const k=this.kits[i];
   if(!k?.owned.includes(id))return false;
   const slot=stock[id].part||'equipment';
   if(k.worn[slot]===id)delete k.worn[slot];
   else k.worn[slot]=id;
   this.refresh(i);this.g.bankKit();return true;
 }
 assign(i,id,n){
   const k=this.kits[i];
   if(!k?.stacks[id]||![0,1,2].includes(n))return false;
   const at=k.quick.indexOf(id);
   if(at===n)k.quick[n]=null;
   else{
     if(at>=0)k.quick[at]=k.quick[n];
     k.quick[n]=id;
   }
   this.g.bankKit();return true;
 }
 usable(i,id){
   const h=this.g.heroes[i];
   if(!h||!this.kits[i].stacks[id])return false;
   if(id==='rescue')return !h.hp;
   if(!h.hp)return false;
   if(id==='tonic')return h.hp<h.maxHp;
   if(id==='antidote')return !!(h.poison||h.stun||h.hp<h.maxHp);
   if(id==='focusDrink')return h.energy<100||h.cd;
   if(stock[id].group==='items')return !this.g.stop&&this.g.state==='run'&&this.g.mobs.some(m=>m.hp>0&&m.awake);
   return true;
 }
 use(i,slot){
   const k=this.kits[i],h=this.g.heroes[i],g=this.g;
   const id=k?.quick[slot];
   if(!id||!this.usable(i,id))return false;
   const c=stock[id];
   let target=h;
   if(c.group==='items'){
     const m=g.nearest(h);if(!m)return false;
     target=m;
     if(id==='dart'){
       const x=m.x-h.x,y=m.y-h.y+(m.boss?-15:4),v=13/Math.max(1,Math.hypot(x,y));
       g.shoot(h,h.x,h.y-29,x*v,y*v,72,{kind:'arrow',color:c.color,pierce:true,life:60,r:7,stun:18,environment:true});
       g.sfx('railBow');
     }else{
       const x=m.x,y=m.y-(m.boss?45:24);
       g.ring(x,y,c.color,88);g.burst(x,y,c.color,21);
       g.strike(h,x,y,184,116,id==='grenade'?85:id==='cryo'?42:55,
         {color:c.color,stun:24,push:5,environment:true,burn:id==='flare'?300:0,freeze:id==='cryo'?180:0});
       g.shake=7;g.sfx('detonate');
     }
   }else if(id==='rescue'){h.hp=Math.ceil(h.maxHp*.5);h.inv=96;h.stun=h.dizzy=h.poison=0}
   else if(id==='tonic')g.heal(h,50);
   else if(id==='antidote'){h.stun=h.dizzy=h.poison=0;g.heal(h,20)}
   else if(id==='focusDrink'){g.gain(h,50);h.cd=0}
   else{k.buffs[id]=c.duration;this.refresh(i)}
   if(c.group==='potions'){
     g.ring(h.x,h.y-28,c.color,43);g.sfx('charge');
     if(g.stop&&g.entry?.party[i])Object.assign(g.entry.party[i],{hp:h.hp,energy:h.energy,cd:h.cd});
   }
   g.label(h.x,h.y-73,T(c.z,c.e),c.color);
   // Long-lived item animations use a separate budget from the hit sparks.
   const duration=id==='flare'?300:id==='cryo'?180:150;
   g.itemEffects.push({id,h,x:target.x,y:target.y,z:target.z,fromX:h.x,fromY:h.y,
     color:c.color,start:g.t,duration,follow:target===h});
   if(g.itemEffects.length>9)g.itemEffects.shift();
   delete k.stacks[id];k.quick[slot]=null;
   g.bankKit();return true;
 }
}
window.MugenLocker=Object.assign(Locker,{stock,gear,parts,ammunition,items,relics});
})();
