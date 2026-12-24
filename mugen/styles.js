// Boss rewards. Every rank is saved in the run, independent of the room's
// temporary effects. Combat still exposes a Set for checking unlocked moves.
(() => {
'use strict';
const specs=new Map();
const card=(id,zh,en,effect,english,family,up)=>({id,name:[zh,en],desc:[effect,english],family,up});
const shared=[
 card('redline','乘胜追击','Momentum','连击达 5 后，直接攻击伤害 +2。','At 5+ combo, deal 2 more damage per direct hit.','chain'),
 card('breacher','攻坚','Siege','对精英和首领的直接伤害 +2。','Direct hits on elites and bosses deal +2 damage.','assault'),
 card('fieldAid','包扎','Field care','通过一幕时额外恢复 3 点生命。','Heal 3 extra HP after each scene.','sustain'),
 card('reserve','余电','Charge bank','击败敌人后获得 3 点必杀能量。','Gain 3 super energy on a kill.','sustain'),
 card('opening','先发','First strike','直接命中满血敌人，额外造成 6 点伤害。','Deal 6 extra damage to an enemy at full health.','assault'),
 card('avenger','临危反击','Comeback','半血及以下，直接攻击伤害 +3。','Direct hits deal +3 damage at half HP or less.','assault'),
 card('relayArc','接力电弧','Tag spark','主动换上场时放电，周围敌人受到 8 点伤害。','Tag in to zap nearby enemies for 8 damage.','relay'),
 card('cover','交叉掩护','Cover fire','由电脑操控时，直接攻击伤害 +2。','Deal +2 direct damage while fighting as an AI ally.','relay'),
 card('rebound','逆震','Rebuff','所有武器都能正面弹反。防御前 9 帧触发，近身反震基础伤害 +6。','Any weapon can parry. Guard a frontal hit in the first 9 frames for +6 base damage to the close counter.','chain'),
 card('runner','穿风','Slipstream','闪避后 2 秒内，直接攻击伤害 +2。','Direct hits deal +2 damage for 2s after a dash.','chain'),
 card('pursuit','追身','Pursuit','点按近战轻击，自动追上攻击范围外的敌人。突击距离 +60。','Tap a melee light attack to rush out-of-reach foes. Rush range +60.','chain',
   ['突击距离 +12','Rush range +12'])
];
const schools={
 blade:[
  card('bladeRend','割裂','Lacerate','近身命中 3 次，撕裂目标，追加 10 点伤害。','Every third close hit tears the target for 10 damage.','chain'),
  card('bladeTithe','饮血','Blood tithe','近身击杀恢复 4 点生命。','A close-range kill restores 4 HP.','sustain'),
  card('bladeDraw','拔刀','Quickdraw','换上场后，第一次近身命中追加 14 点伤害。','Your first close hit after tagging in adds 14 damage.','relay')],
 fist:[
  card('ironRally','寸劲','One inch','贴身轻击额外造成 2 点伤害。','Close light strikes deal +2 damage.','chain'),
  card('ironHeal','调息','Second wind','正面防御前 9 帧弹反成功，恢复 4 点生命。','Parry a frontal hit in the first 9 guard frames to heal 4 HP.','sustain'),
  card('ironRoar','虎啸','Roar','重击首次命中时震伤附近敌人，造成 7 点伤害。','First heavy hit sends out a 7-damage wave.','assault')],
 orbit:[
  card('corePulse','潮汐','Tides','每次虹吸额外造成 2 点伤害。','Each drain pulse deals 2 extra damage.','chain'),
  card('coreShare','共振','Resonance','虹吸结束时，所有存活队员恢复 2 点生命。','When a drain ends, heal every living ally for 2 HP.','relay'),
  card('coreSurge','满溢','Overflow','核心满格时轻击命中，额外获得 2 点必杀能量。','Light hits at full cells grant 2 super energy.','sustain')],
 bow:[
  card('farShot','鹰眼','Eagle eye','远射命中额外造成 4 点伤害。','Long-range arrows deal 4 extra damage.','assault'),
  card('bowSpark','雷羽','Storm feather','每三次箭矢命中，引雷打击目标周围，伤害 10。','Every third arrow hit calls down a 10-damage lightning burst.','chain'),
  card('bowRemedy','春风','Tailwind','每轮箭首次远射命中恢复 3 点生命。','Heal 3 HP on the first distant hit per volley.','sustain')],
 gun:[
  card('gunStride','奔袭','Run and gun','移动中射出的子弹伤害 +1。','Bullets fired on the move deal +1 damage.','chain'),
  card('gunBurst','火花塞','Igniter','每五发子弹命中引爆目标，范围伤害 9。','Every fifth bullet hit creates a 9-damage blast.','assault'),
  card('gunStock','战术整备','Refit','完成换弹或滑铲装填时，恢复 2 点生命。','Reload or slide-load successfully to recover 2 HP.','sustain')]
};
// Co-op seats are fixed, so human players never tag or hand control to the AI.
// Keep these cards in the catalogue for solo runs and existing save data.
const soloOnly=new Set(['relayArc','cover','bladeDraw']);
// Per-rank additions after learning a signature move. No growing proc counts.
const mastery={
 bloodWard:['护盾上限 +4','Shield limit +4'],bloodOath:['绝境近战伤害 +3','Last stand melee damage +3'],
 bloodDash:['闪避斩伤害 +4','Dash slash damage +4'],bloodWell:['二次爆发伤害 +6','Second blast damage +6'],bloodEcho:['十字斩伤害 +8','Crosscut damage +8'],
 ironGuard:['挡下攻击恢复 3 点生命','Heal 3 HP on absorption'],ironCounter:['反击伤害 +6','Counter damage +6'],ironEcho:['余震伤害 +5','Aftershock damage +5'],
 ironQuake:['落地冲击伤害 +5','Landing damage +5'],ironBreak:['升龙拳伤害 +8','Uppercut damage +8'],
 prism:['每支追击箭伤害 +2','Each seeker deals +2 damage'],downpour:['每支落箭伤害 +2','Each falling arrow deals +2 damage'],
 froststep:['寒冰箭伤害 +4','Frost arrow damage +4'],heartmark:['猎印爆炸伤害 +10','Seal blast damage +10'],sunpiercer:['贯穿光矢伤害 +5','Light arrow damage +5'],
 salvo:['导弹爆炸伤害 +6','Missile damage +6'],vent:['冲击波伤害 +4','Heat wave damage +4'],slide:['滑铲装填获得 3 点必杀能量','Slide reload grants 3 super energy'],
 lastshot:['压轴爆炸伤害 +6','Final blast damage +6'],wing:['僚机伤害 +2','Wingman damage +2'],
 coreLink:['电弧伤害 +2','Arc damage +2'],coreReflux:['队友治疗 +1','Ally healing +1'],coreCollapse:['内爆伤害 +5','Implosion damage +5'],
 corePhase:['每次剩余虹吸伤害 +2','Each unspent pulse deals +2 damage'],coreEcho:['炮台伤害 +2','Sentry damage +2']
};
const valid=n=>Number.isSafeInteger(n)&&n>0?n:0;
function blast(g,h,m,r,n,color){
 const y=m.y-(m.boss?42:24);
 g.ring(m.x,y,color,r);g.burst(m.x,y,color,9);
 for(const other of g.mobs)if(other.hp&&Math.hypot(other.x-m.x,other.y-m.y,(other.z||0)-(m.z||0))<r)
   g.damage(h,other,n,{color,proc:true,super:true,stun:7});
}
class Styles{
 static range(a,b){return Math.hypot(a.x-b.x,(a.z||0)-(b.z||0))}
 static bowTier(origin,m){
   if(origin.frost)return 3;
   const d=Styles.range(origin,m);
   return d>=280?3:d>=180?2:1;
 }
 static register(system,spec){
   for(const c of spec.cards){c.up=mastery[c.id];c.family='signature'}
   spec.cards=spec.cards.concat(schools[system],shared);
   specs.set(system,spec);
 }
 static get(h){return specs.get(h.system)}
 constructor(g,saved={}){
   this.g=g;
   this.rank=valid(saved.rank);
   // Keep learned levels, discard unspent pre-boss (elite) drafts.
   this.queue=saved.bossDraft===true?1:0;
   this.roomSeed=saved.roomSeed;
   this.levels=g.ids.map((id,i)=>{
     const slot=saved.slots?.[i];
     if(slot?.id!==id)return {};
     return Object.fromEntries((slot.traits||[]).map(k=>[k,valid(slot.levels?.[k])||1]));
   });
   this.slots=this.levels.map(a=>new Set(Object.keys(a)));
 }
 get pending(){return this.queue>0}
 snapshot(){
   return {rank:this.rank,bossDraft:this.pending,roomSeed:this.roomSeed,
    slots:this.slots.map((t,i)=>({id:this.g.ids[i],traits:[...t],levels:{...this.levels[i]}}))};
 }
 bind(){
   if(!this.pending)this.roomSeed=this.g.room.seed;
   this.g.heroes.forEach((h,i)=>{
     const spec=Styles.get(h);
     for(const key of this.slots[i])if(!spec?.cards.some(c=>c.id===key)){
       this.slots[i].delete(key);delete this.levels[i][key];
     }
     h.traits=this.slots[i];h.talents=this.levels[i];
     h.extra=id=>Math.max(0,(h.talents[id]||0)-1);
     h.style={};spec?.init?.(this.g,h);
   });
   if(!this.g.heroes.some(h=>Styles.get(h)))this.queue=0;
 }
 get growth(){return 1+this.rank*.02}
 total(i){return Object.values(this.levels[i]).reduce((a,b)=>a+b,0)}
 // Two independent pools: learn another class move or invest in an
 // existing one. A new roll is seeded once per defeated boss and hero.
 offers(i){
   const h=this.g.heroes[i],spec=h&&Styles.get(h);
   if(!spec||!this.pending||this.g.coop&&!this.g.controlled(h))return [];
   const rng=MugenRoute.random(this.g.seed^Math.imul(28411,this.rank+1)^Math.imul(95087,i+1)^this.roomSeed);
   const pick=pool=>pool[Math.floor(rng()*pool.length)];
   // Filter before every draw, including the upgrade-biased third pick.
   // Parry works with every weapon; melee gear can be drawn from reserve.
   const cards=this.g.coop?spec.cards.filter(c=>!soloOnly.has(c.id)):spec.cards;
   const lane=cards.filter(c=>!shared.includes(c));
   const hand=[pick(lane),pick(cards.filter(c=>shared.includes(c)))];
   const pool=cards.filter(c=>!hand.includes(c));
   const upgrades=pool.filter(c=>h.traits.has(c.id));
   hand.push(pick(upgrades.length&&rng()<.45?upgrades:pool));
   for(let n=2;n>0;n--){const j=Math.floor(rng()*(n+1));[hand[n],hand[j]]=[hand[j],hand[n]]}
   return hand;
 }
 bank(){
   const g=this.g;
   if(!g.entry)return;
   g.entry.styles=this.snapshot();g.events.save?.(g.entry);
 }
 // Complete the route and persist the draft in a single checkpoint.
 awardBoss(){
   const g=this.g;
   if(this.pending||!g.bossDown||!g.room.boss||g.state!=='transit'||
      !['battle','car','flight'].includes(g.node?.event)||!g.heroes.some(h=>Styles.get(h)))return false;
   this.roomSeed=g.room.seed;this.queue=1;
   return true;
 }
 choose(i,id){
   if(!Number.isInteger(i)||this.g.coop&&i!==this.g.localSlot)return false;
   if(!this.offers(i).some(c=>c.id===id))return false;
   this.slots[i].add(id);
   this.levels[i][id]=(this.levels[i][id]||0)+1;
   this.rank++;this.queue--;
   this.g.sfx('chargedRelease');
   if(!this.pending){
     for(const h of this.g.heroes)if(h.hp)h.inv=Math.max(35,h.inv);
   }
   this.bank();return true;
 }
 // Direct damage receives flat additions. Secondary hits cannot trigger
 // more talent hits and ranks never multiply the number of projectiles.
 bonus(h,m,o){
   const t=h.talents,range=Styles.range(h,m);
   return (m.boss||m.elite?2*(t.breacher||0):0)+(m.hp===m.maxHp?6*(t.opening||0):0)+
    (this.g.chain>=5?2*(t.redline||0):0)+(!this.g.controlled(h)?2*(t.cover||0):0)+
    (this.g.t<h.style.windUntil?2*(t.runner||0):0)+(2*h.hp<=h.maxHp?3*(t.avenger||0):0)+
    (h.system==='blade'&&2*h.hp<=h.maxHp&&range<=120?3*h.extra('bloodOath'):0)+
    (o.light&&range<=96?2*(t.ironRally||0):0)+(o.stride? t.gunStride||0:0)+
    (o.volley?.sun?5*h.extra('sunpiercer'):0)+(o.volley?.frost?4*h.extra('froststep'):0)+
    (o.volley&&Styles.bowTier(o.volley,m)>1?4*(t.farShot||0):0);
 }
 proc(h,m,o){
   const g=this.g,t=h.talents,s=h.style;
   if(h.system==='blade'&&Styles.range(h,m)<=120){
     if(t.bladeRend&&(s.rend=(s.rend||0)+1)%3===0&&m.hp){
       g.fx('crosscut',m.x,m.y-26,'#ff6d9b',10,{dir:h.face});
       g.damage(h,m,10*t.bladeRend,{proc:true,super:true,color:'#ff6d9b'});
     }
     if(s.draw&&t.bladeDraw&&m.hp){
       s.draw=false;g.damage(h,m,14*t.bladeDraw,{proc:true,super:true,color:'#ffddbd'});
     }
   }
   if(o.volley&&t.bowSpark&&(s.bowHits=(s.bowHits||0)+1)%3===0){
     g.fx('arc',m.x-24,0,'#bdfcff',14,{tx:m.x,ty:m.y-20});
     blast(g,h,m,86,10*t.bowSpark,'#64ebfa');
   }
   if(o.kind==='bullet'&&t.gunBurst&&(s.bullets=(s.bullets||0)+1)%5===0)blast(g,h,m,85,9*t.gunBurst,'#ffaa4d');
   if(o.roar&&!o.roar.used){o.roar.used=true;blast(g,h,m,94,7*t.ironRoar,'#ffd068')}
 }
 on(h,event,...args){
   if(!h?.hp||!h.style)return;
   if(event==='dash')h.style.windUntil=this.g.t+120;
   if(event==='hit')this.proc(h,...args);
   return Styles.get(h)?.[event]?.(this.g,h,...args);
 }
 prepare(h,opt,x,y){
   if(opt.environment||opt.proc||opt.dot)return;
   if(h.action?.key==='J')opt.light=true;
   if(h.action?.key==='K'&&h.talents.ironRoar)opt.roar=h.action.roar??={used:false};
   if(opt.kind==='bullet'&&Math.abs(h.vx)>.2)opt.stride=true;
   this.on(h,'shot',opt,x,y);
 }
}
window.MugenStyles=Styles;
})();
