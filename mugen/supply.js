// One kit per hero, one wallet per run. Only the weapon type and card levels
// are persistent. Combat procs are stamped on contact volumes at launch.
(() => {
'use strict';
const pick=(a,b)=>window.I18n?.en?b:a;
const models={tb7:['TB-7 手枪','TB-7 pistol'],nova:['新星霰弹枪','Nova shotgun'],rail:['线圈步枪','Coil rifle'],
 command:['指令手枪','Command pistol'],court:['王庭突击步枪','Royal rifle']};
const entries=[
 // ID, channel, credit cost, tier, cap, name, cumulative effect at level n
 ['nova','main',105,3,1,'新星霰弹枪','Nova shotgun',()=>['近距五弹齐发，共用 1 发。','Five pellets for one round.']],
 ['rail','main',120,3,1,'线圈步枪','Coil rifle',()=>['长射程，弹道穿透整排敌人。','Long shots pierce the whole line.']],
 ['command','main',112,3,1,'指令手枪','Command pistol',()=>['山姆波尔的双点射，每次点燃 1 秒。','Samplè’s two-shot burst ignites for 1s.']],
 ['court','main',110,3,1,'王庭突击步枪','Royal rifle',()=>['里奥的速射步枪。重击可强力击退。','Leo’s rapid rifle. Heavy fire knocks back.']],
 ['gun','main',55,1,3,'增压枪管','Overbore',n=>['主武器伤害 +'+n*14+'%','Main damage +'+n*14+'%']],
 ['expand','main',42,1,3,'双排弹匣','Long magazine',n=>['弹量上限 +'+n*8+'，补 8 发。','Capacity +'+n*8+'. Load 8 rounds.']],
 ['burn','main',70,2,3,'曳光弹','Tracer',n=>['主枪点燃 '+n+' 秒，副武器可引爆。','Ignite for '+n+'s. Signature hits detonate.']],
 ['pierce','main',75,2,3,'穿甲芯','Penetrator',n=>['主枪贯穿，命中护盾时伤害 +'+n*30+'%。','Pierce targets. +'+n*30+'% vs shields.']],
 ['blade','side',55,1,3,'武器专精','Mastery',n=>['副武器轻重击伤害 +'+n*18+'%','Signature damage +'+n*18+'%']],
 ['ice','side',68,2,3,'零度重击','Cold snap',n=>['副武器重击冰冻 '+(.4*n).toFixed(1)+' 秒。','Signature heavy freezes for '+(.4*n).toFixed(1)+'s.']],
 ['chain','side',82,3,3,'电弧跳跃','Arc link',n=>['副武器命中弹射 '+n*6+' 伤害，间隔 0.6 秒。','Chain '+n*6+' damage every 0.6s.']],
 ['blood','side',70,2,3,'虹吸','Siphon',n=>['副武器击杀回复 '+n*3+' 点生命。','Heal '+n*3+' on signature kills.']],
 ['panCut','side',88,3,3,'潘 · 方刃','Pan · Slash',n=>['主枪命中后，下一次副武器命中追加 '+n*13+' 点范围斩。','Hit with your gun, then your signature for a '+n*13+' DMG slash.']],
 ['jessieBolt','side',82,2,3,'杰西卡 · 雷箭','Jess · Bolt',n=>['副武器每命中 3 招，发射贯穿雷箭，造成 '+n*14+' 伤害。','Every third signature hit fires a piercing bolt for '+n*14+'.']],
 ['yangRapier','side',94,3,3,'羊 · 三剑','Yang · Rain',n=>['副武器重击命中落下 3 把刺剑，每把 '+n*4+' 伤害。','Signature heavy calls down 3 rapiers, '+n*4+' DMG each.']],
 ['skill','skill',60,1,3,'技能强化','L boost',n=>['L 技能伤害 +'+n*20+'%','L damage +'+n*20+'%']],
 ['focus','skill',60,2,3,'加速回路','Quick loop',n=>['L 冷却 −'+n*12+'%','L cooldown −'+n*12+'%']],
 ['echo','skill',90,3,3,'脉冲回响','Aftershock',n=>['L 首次命中追加 '+n*12+' 点范围伤害。','First L hit deals '+n*12+' area damage.']],
 ['ult','ult',80,2,3,'极限突破','Limit break',n=>['必杀伤害 +'+n*15+'%，施放回复 '+n*5+' 生命。','Super +'+n*15+'%. Heal '+n*5+' on cast.']],
 ['relay','tech',56,1,3,'接力上膛','Hot swap',n=>['切入战场装填 '+n*2+' 发，间隔 6 秒。','Tag in to load '+n*2+' rounds every 6s.']],
 ['shock','tech',68,2,3,'闪步震波','Dash burst',n=>['闪避时对周围造成 '+n*8+' 伤害。','Dodge deals '+n*8+' area damage.']],
 ['shield','tech',72,2,3,'反应装甲','Reactive plate',n=>['每区首次受击减免 '+n*30+'% 伤害。','First hit each room deals '+n*30+'% less.']],
 ['luck','tech',46,1,3,'赏金猎人','Bounty',n=>['该角色击杀额外获得 '+n*2+' 现金。','Earn $'+n*2+' extra per kill.']],
 ['ammo','item',20,1,0,'弹药包','Ammo pack',()=>['立即装填 15 发。','Load 15 rounds.']],
 ['med','item',34,1,0,'急救针','Med shot',()=>['立即回复 36 点生命。','Restore 36 HP.']]
];
const cards=Object.fromEntries(entries.map(([id,type,cost,tier,max,zh,en,effect])=>[id,{id,type,cost,tier,max,zh,en,effect}]));
const levels=Object.keys(cards).filter(k=>cards[k].max===3);
const clamp=(v,min,max)=>Math.min(max,Math.max(min,Number.isFinite(v)?Math.floor(v):0));
const amount=(set,k)=>set[k]||0;
const round=n=>Math.round(n*100)/100;
const classes={
 blade:['tb7','fire','#ff8969','剑士','Swordsman','战术刀伤害 +25%','Knife damage +25%'],
 fist:['nova','void','#ffcf60','拳斗家','Brawler','冲刺闪避冷却 −20%','Dodge cooldown −20%'],
 gun:['court','volt','#5cecff','枪炮手','Gunner','射速加快 · 弹仓 +10','Faster fire · +10 capacity'],
 bow:['rail','toxin','#a4ef7d','弓箭手','Archer','捡到弹药时额外补 4 发','Loot +4 rounds per pickup'],
 orbit:['command','ice','#dd9eff','异能者','Psion','技能冷却 −15%','Skill cooldown −15%']
};
const elements={
 fire:['#ff7459','火焰','Fire','每 3 招点燃目标 2 秒。','Every third hit burns for 2s.'],
 ice:['#8eefff','寒霜','Frost','每 3 招冰冻目标 0.7 秒。','Every third hit freezes for 0.7s.'],
 volt:['#ffe557','雷电','Shock','每 3 招连锁电击附近敌人，造成 12 伤害。','Every third hit arcs for 12 damage nearby.'],
 toxin:['#a5fb67','剧毒','Venom','每 3 招施毒 4 秒，全队对目标伤害 +25%。','Every third hit exposes the target for 4s (+25% damage).'],
 void:['#ca90ff','虚空','Void','每 3 招吸取 4 点生命并拉近目标。','Every third hit pulls the target and drains 4 HP.']
};
const current=h=>h.primary?h.model:h.knife?'knife':'side';
const usesAmmo=(h,id=current(h))=>id==='side'?h.system==='gun':!!models[id];
function wield(h,id){
 if(!['knife','side'].includes(id)&&!models[id])return false;
 if(!h.ammo&&usesAmmo(h,id))return false;
 h.primary=!!models[id];h.knife=id==='knife';
 if(h.primary)h.model=id;
 h.swapPending=false;
 return true;
}
function next(h,cpu=false){
 if(cpu){
   if(!h.ammo)return wield(h,usesAmmo(h,'side')?'knife':'side');
   return wield(h,h.primary?'side':h.model);
 }
 const order=h.slots||[h.model,'side','knife'],pos=order.indexOf(current(h));
 for(let n=1;n<order.length;n++){
   const id=order[(Math.max(pos,0)+n)%order.length];
   if(wield(h,models[id]?h.model:id))return true;
 }
 return false;
}
window.MugenGear={current,usesAmmo,next,classes,elements};
for(const [id,[color,zh,en,desc,english]] of Object.entries(elements)){
 const k='core-'+id;
 cards[k]={id:k,core:id,type:'element',cost:2,tier:3,max:1,zh:zh+'核心',en:en+' core',effect:()=>[desc,english]};
}
function buildKit(id,saved){
 const book={};
 for(const k of Object.keys(cards))if(saved?.book?.[k]&&cards[k].max)
   book[k]=clamp(saved.book[k],0,cards[k].max);
 // Profiles come from the same roster that defines the combat moves.
 const system=MugenSquad.make(id).system,[start,core]=classes[system];
 const owned=[...new Set([start,start==='tb7'?'command':'tb7',...Object.keys(models).filter(k=>book[k])])];
 const model=owned.includes(saved?.model)?saved.model:start;
 const slots=saved?.slots?.length===3&&[model,'side','knife'].every(s=>saved.slots.includes(s))
   ?saved.slots.slice():[model,'side','knife'];
 const element=elements[saved?.element]&&book['core-'+saved.element]?saved.element:core;
 return {system,book,model,slots,element};
}
function owns(kit,k){
 const [start,core]=classes[kit.system];
 return !!kit.book[k]||[start,'core-'+core,start==='tb7'?'command':'tb7'].includes(k);
}
function selectGun(kit,id){
 kit.slots[kit.slots.indexOf(kit.model)]=id;
 kit.model=id;
}
class Depot {
 constructor(g,data={}){
   this.g=g;
   // Legacy budgets were tracked in coins, with the value of today's cash.
   this.cash=clamp(data.cash??((data.coins??0)+360),0,1e9);
   this.coins=clamp(data.cash==null?0:data.coins,0,1e8);
   this.kits=g.ids.map((id,i)=>buildKit(id,data.kits?.[i]));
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
    kits:this.kits.map(k=>({model:k.model,slots:k.slots.slice(),element:k.element,book:{...k.book}})),
    seed:this.seed,visit:this.visit,used:[...this.used],gift:this.gift,paid:[...this.paid]};
 }
 bind(h,i){
   const kit=this.kits[i];
   h.kit=i;h.book=kit.book;h.model=kit.model;
   h.slots=kit.slots;h.element=kit.element;
   h.elementColor=elements[kit.element][0];h.elementName=pick(...elements[kit.element].slice(1,3));
   h.maxAmmo=(h.system==='gun'?40:30)+8*(h.book.expand||0);
   h.ammo=clamp(h.ammo??18,0,h.maxAmmo);
   h.primary=!!(h.ammo&&h.primary!==false);
   h.knife=!h.primary&&(!!h.knife||!h.ammo&&usesAmmo(h,'side'));
   h.cdMax=Math.round(MugenSquad.stats(h.id).cool*(h.system==='orbit'?.85:1)*(1-.12*(h.book.focus||0)));
   h.cd=Math.min(h.cd,h.cdMax);
   return h;
 }
 credit(key,n,gold=0){
   if(this.paid.has(key)||n+gold<=0)return;
   this.paid.add(key);this.cash+=n;this.coins+=gold;return true;
 }
 info(i,k){
   const h=this.g.heroes[i],c=cards[k],n=amount(h.book,k);
   const level=Math.min(n+1,c.max);
   const currency=this.shop==='mystery'&&c.type!=='item'?'coins':'cash';
   const price=currency==='coins'?(c.tier===3?2:1):c.cost+(c.max?n*(c.tier*6+6):0);
   const capped=c.max?(n>=c.max||c.max===1&&owns(this.kits[i],k)):k==='ammo'?h.ammo>=h.maxAmmo:!h.hp||h.hp>=h.maxHp;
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
   if(!offer||offer.sold||this.gift||this.ticket)return false;
   const c=this.info(i,offer.id);
   if(c.capped||this[c.currency]<c.price)return false;
   this[c.currency]-=c.price;offer.sold=true;
   this.install(i,offer.id);return true;
 }
 supplies(i,id){
   if(!['ammo','med'].includes(id)||this.gift||this.ticket)return false;
   const c=this.info(i,id);
   if(c.capped||this[c.currency]<c.price)return false;
   this[c.currency]-=c.price;this.install(i,id);return true;
 }
 install(i,k){
   const g=this.g,h=g.heroes[i],book=h.book;
   if(cards[k].max)book[k]=(book[k]||0)+1;
   if(models[k])selectGun(this.kits[i],k);
   if(cards[k].core)this.kits[i].element=cards[k].core;
   this.bind(h,i);
   const rounds=k==='ammo'?15:k==='expand'?8:models[k]?12:0;
   // Apply supplies to the live fighter and to the entrance save separately.
   for(const target of [h,g.entry.party[i]]){
     if(rounds)target.ammo=Math.min(h.maxAmmo,target.ammo+rounds);
     if(k==='med'&&target.hp>0)target.hp=Math.min(h.maxHp,target.hp+36);
     if(models[k]){target.primary=true;target.knife=false}
   }
   g.bankKit();
 }
 pack(i){
   const h=this.g.heroes[i],kit=this.kits[i];
   const [,,color,zh,en,perk,perkEn]=classes[h.system];
   return {role:pick(zh,en),perk:pick(perk,perkEn),color,current:current(h),slots:kit.slots.slice(),
     reserve:Object.keys(models).filter(k=>k!==kit.model&&owns(kit,k)),element:kit.element,
     elements:Object.entries(elements).map(([id,[color,z,e,desc,other]])=>
       ({id,name:pick(z,e),description:pick(desc,other),color,owned:owns(kit,'core-'+id)}))};
 }
 weapon(i,id){
   const h=this.g.heroes[i],hero=window.I18n?.cast?.find(a=>a.id===h.id);
   if(id==='knife'){
     const s=MugenSquad.knife,scale=(1+this.g.perks[0]*.15)*(h.system==='blade'?1.25:1);
     return {...s,light:Math.round(s.light*scale),heavy:Math.round(s.heavy*scale),rate:round(60/s.interval),
       name:pick('战术短刀','Combat knife'),description:pick('贴身快斩，无需弹药。','Fast close cuts. No ammo required.')};
   }
   if(id==='side')return {...this.stats(i,false),name:hero?.weapon||h.id,
     description:usesAmmo(h,id)?
       pick('与主枪共用弹药，弹尽自动切刀。','Shares main ammo. Switches to knife when empty.'):
       pick('英雄专属，保留原有招式。','Your hero’s signature attacks.')};
   return {...this.stats(i,true,id),name:pick(...models[id]),
     description:cards[id]?pick(...cards[id].effect(1)):pick('可靠的制式手枪。','Reliable service pistol.')};
 }
 move(i,id,to){
   const kit=this.kits[i];
   if(!kit||![0,1,2].includes(to))return false;
   let from=kit.slots.indexOf(id);
   if(from===-1){
     if(!models[id]||!owns(kit,id))return false;
     from=kit.slots.indexOf(kit.model);selectGun(kit,id);
     this.g.heroes[i].model=id;
   }
   [kit.slots[from],kit.slots[to]]=[kit.slots[to],kit.slots[from]];
   this.g.bankKit();return true;
 }
 draw(i,id){
   const kit=this.kits[i],h=this.g.heroes[i];
   if(!kit||!kit.slots.includes(id)&&!(models[id]&&owns(kit,id)))return false;
   if(!wield(h,id))return false;
   if(models[id])selectGun(kit,id);
   const entry=this.g.entry.party[i];
   entry.primary=h.primary;entry.knife=h.knife;
   this.g.bankKit();return true;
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
   if(this.ticket||this.gift||!this.kits[i]||![0,1,2,3].includes(kind)||this.used[kind]===this.g.level)return null;
   this.receipt=null;this.used[kind]=this.g.level;
   this.ticket={kind,i,seed:(this.seed+this.g.level*13217+kind*97531)>>>0};
   this.g.bankKit();return this.ticket;
 }
 finish(stars){
   if(!this.ticket)return false;
   const {i,seed,kind}=this.ticket;
   this.ticket=null;
   stars=clamp(stars,0,3);
   if(stars){
     const credit=stars*80;
     this.cash+=credit;
     if(stars===3)this.coins++;
     const options=this.deal(i,MugenRoute.random(seed+79),true).map(o=>o.id);
     this.gift={i,stars,credit,options};
   }else if(kind===2){
     const penalty=Math.min(100,this.cash);
     this.cash-=penalty;
     const hp=penalty<100?10:0;
     for(const target of [...this.g.heroes,...this.g.entry.party])
       if(target.hp)target.hp=Math.max(1,target.hp-hp);
     this.receipt={penalty,hp};
   }
   this.g.bankKit();return true;
 }
 take(k){
   if(!this.gift||!this.gift.options.includes(k))return false;
   const {i}=this.gift;
   this.gift=null;
   if(this.info(i,k).capped){this.cash+=50;this.g.bankKit()}
   else this.install(i,k);
   return true;
 }
 // Same calculations for the comparison panel and the real hit.
 stats(i,main,model,preview=0){
   const h=this.g.heroes[i],s=main?MugenSquad.arms(h,model||h.model):MugenSquad.signature(h);
   const key=main?'gun':'blade',mul=(1+.15*this.g.perks[0])*(1+(amount(h.book,key)+preview)*(main?.14:.18));
   const total=(n,hits=1)=>hits*Math.round(n/hits*mul);
   return {...s,light:total(s.light,s.lightHits),heavy:total(s.heavy,s.heavyHits),rate:round(60/s.interval)};
 }
}
function stamp(h,opt){
 if(!h.book||opt.environment)return opt;
 const k=h.action?.key;
 const channel=opt.knife?'knife':opt.primary?'gun':opt.super||k==='U'?'ult':k==='L'?'skill':k==='J'||k==='K'?'blade':'';
 if(!channel)return opt;
 const book=h.book,rank=amount(book,channel);
 const out={...opt,channel,boost:channel==='knife'?(h.system==='blade'?1.25:1):1+rank*({gun:.14,blade:.18,ult:.15,skill:.20})[channel]};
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
 if(h===g.player)g.label(m.x,y-39,pick(zh,en),color);
 switch(id){
   case 'fire':m.burn=Math.max(m.burn,120);m.burner=h;break;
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
window.MugenDepot=Object.assign(Depot,{models,cards,stamp,hit});
})();
