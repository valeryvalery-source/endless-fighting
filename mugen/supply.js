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
 ['luck','tech',46,1,3,'赏金猎人','Bounty',n=>['该角色击杀额外获得 '+n*2+' 金币。','Earn '+n*2+' extra coins per kill.']],
 ['ammo','item',20,1,0,'弹药包','Ammo pack',()=>['立即装填 15 发。','Load 15 rounds.']],
 ['med','item',34,1,0,'急救针','Med shot',()=>['立即回复 36 点生命。','Restore 36 HP.']]
];
const cards=Object.fromEntries(entries.map(([id,type,cost,tier,max,zh,en,effect])=>[id,{id,type,cost,tier,max,zh,en,effect}]));
const levels=Object.keys(cards).filter(k=>cards[k].max===3);
const clamp=(v,min,max)=>Math.min(max,Math.max(min,Number.isFinite(v)?Math.floor(v):0));
const amount=(set,k)=>set[k]||0;
const round=n=>Math.round(n*100)/100;
class Depot {
 constructor(g,data={}){
   this.g=g;
   this.coins=clamp(data.coins??145,0,1e9);
   this.kits=g.ids.map((_,i)=>{
     const saved=data.kits?.[i]||{},book={};
     for(const k of Object.keys(cards))if(saved.book?.[k]&&cards[k].max)
       book[k]=clamp(saved.book[k],0,cards[k].max);
     return {book,model:models[saved.model]&&book[saved.model]?saved.model:'tb7'};
   });
   this.seed=data.seed||Math.floor(Math.random()*0x7ffffffe)+1;
   this.visit=data.visit||0;
   this.used=data.used||[0,0];
   this.gift=data.gift||null;
   this.paid=new Set(data.paid||[]);
   this.stock=[];this.ticket=null;
 }
 snapshot(){
   return {coins:this.coins,kits:this.kits.map(k=>({model:k.model,book:{...k.book}})),
    seed:this.seed,visit:this.visit,used:[...this.used],gift:this.gift,paid:[...this.paid]};
 }
 bind(h,i){
   const kit=this.kits[i];
   h.kit=i;h.book=kit.book;h.model=kit.model;
   h.maxAmmo=30+8*(h.book.expand||0);
   h.ammo=clamp(h.ammo??18,0,h.maxAmmo);
   h.primary=!!(h.ammo&&h.primary!==false);
   h.cdMax=Math.round(MugenSquad.stats(h.id).cool*(1-.12*(h.book.focus||0)));
   h.cd=Math.min(h.cd,h.cdMax);
   return h;
 }
 credit(key,n){
   if(this.paid.has(key)||n<=0)return;
   this.paid.add(key);this.coins+=n;
 }
 info(i,k){
   const h=this.g.heroes[i],c=cards[k],n=amount(h.book,k);
   const level=Math.min(n+1,c.max);
   const price=c.cost+(c.max?n*(c.tier*6+6):0);
   const capped=c.max?n>=c.max:k==='ammo'?h.ammo>=h.maxAmmo:!h.hp||h.hp>=h.maxHp;
   const show=rank=>pick(...c.effect(rank));
   return {...c,name:pick(c.zh,c.en),level,current:n,price,capped:!!capped,description:show(level),now:n?show(n):''};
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
 open(){
   const rng=MugenRoute.random(this.seed+Math.imul(++this.visit,19937));
   this.stock=this.kits.map((_,i)=>{
     const a=this.deal(i,rng);
     if(a.length>1&&a.every(({id},j)=>id===this.stock[i]?.[j]?.id))a.push(a.shift());
     return a;
   });
   this.g.bankKit();
 }
 buy(i,j){
   const offer=this.stock[i]?.[j];
   if(!offer||offer.sold||this.gift||this.ticket)return false;
   const c=this.info(i,offer.id);
   if(c.capped||this.coins<c.price)return false;
   this.coins-=c.price;offer.sold=true;
   this.install(i,offer.id);return true;
 }
 supplies(i,id){
   if(!['ammo','med'].includes(id)||this.gift||this.ticket)return false;
   const c=this.info(i,id);
   if(c.capped||this.coins<c.price)return false;
   this.coins-=c.price;this.install(i,id);return true;
 }
 install(i,k){
   const g=this.g,h=g.heroes[i],book=h.book;
   if(cards[k].max)book[k]=(book[k]||0)+1;
   if(models[k])this.kits[i].model=k;
   this.bind(h,i);
   const rounds=k==='ammo'?15:k==='expand'?8:models[k]?12:0;
   // Apply supplies to the live fighter and to the entrance save separately.
   for(const target of [h,g.entry.party[i]]){
     if(rounds)target.ammo=Math.min(h.maxAmmo,target.ammo+rounds);
     if(k==='med'&&target.hp>0)target.hp=Math.min(h.maxHp,target.hp+36);
     if(models[k])target.primary=true;
   }
   g.bankKit();
 }
 equip(i,k){
   const h=this.g.heroes[i];
   if(this.gift||this.ticket||!h||!(k==='tb7'||(models[k]&&h.book[k])))return false;
   h.model=this.kits[i].model=k;
   for(const target of [h,this.g.entry.party[i]])target.primary=target.ammo>0;
   this.g.bankKit();return true;
 }
 start(i,kind){
   if(this.ticket||this.gift||!this.kits[i]||![0,1].includes(kind)||this.used[kind]===this.g.level)return null;
   this.used[kind]=this.g.level;
   this.ticket={kind,i,seed:(this.seed+this.g.level*13217+kind*97531)>>>0};
   this.g.bankKit();return this.ticket;
 }
 finish(stars){
   if(!this.ticket)return false;
   const {i,seed}=this.ticket;
   this.ticket=null;
   stars=clamp(stars,0,3);
   if(stars){
     const credit=stars*20;
     this.coins+=credit;
     const options=this.deal(i,MugenRoute.random(seed+79),true).map(o=>o.id);
     this.gift={i,stars,credit,options};
   }
   this.g.bankKit();return true;
 }
 take(k){
   if(!this.gift||!this.gift.options.includes(k))return false;
   const {i}=this.gift;
   this.gift=null;
   if(this.info(i,k).capped){this.coins+=20;this.g.bankKit()}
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
 const channel=opt.primary?'gun':opt.super||k==='U'?'ult':k==='L'?'skill':k==='J'||k==='K'?'blade':'';
 if(!channel)return opt;
 const book=h.book,rank=amount(book,channel);
 const out={...opt,channel,boost:1+rank*({gun:.14,blade:.18,ult:.15,skill:.20})[channel]};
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
function hit(g,h,m,opt){
 const book=h.book,side=opt.channel==='blade',y=m.y-25;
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
