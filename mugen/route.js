// One route for every squad. Geometry, drops and waves are seeded separately
// from combat rolls, so taking a hit never changes which room comes next.
(() => {
'use strict';
const places=[
 ['弦月港','Crescent Harbour'],['钴蓝矿井','Cobalt Mine'],['铸星熔炉','Star Foundry'],
 ['荧苔遗迹','Glowmoss Ruins'],['极地阵列','Polar Array'],['落日高架','Sunset Viaduct'],
 ['猩红教廷','Crimson See'],['白洞方舟','White Hole Ark']
];
const tasks={
 sweep:['歼灭巡逻队','Clear the patrol'], relay:['登上高台，开启电闸','Reach the high switch'],
 hold:['守住信标','Capture the beacon'], rush:['截击增援','Repel the waves'],
 hunt:['猎杀精英','Hunt the elite'],
 boss:['击败首领','Defeat the boss']
};
const shifts=[
 ['标准','Normal'],
 ['离子风暴 · 脚下红光引雷','Ion storm · Keep moving'],
 ['残核过载 · 击破后远离','Volatile cores · Step back on KO'],
 ['战地补给 · 回收空投','Resupply · Catch the drops'],
 ['相位增幅 · 换人刷新技能','Phase shift · Tag to refresh L']
];
const traits=[
 ['超频刀锋','Overdrive','全队伤害 +15%','Squad damage +15%'],
 ['共振电池','Capacitor','全队充能 +25%','Meter gain +25%'],
 ['急救协议','Triage','每个场景后全员多回复 5 点','Restore 5 extra HP per room'],
 ['动能护甲','Plating','全队最大生命 +20 并回复 20','+20 max HP and heal 20'],
 ['相位核心','Phase core','闪避冷却降低 18%','Dash cooldown −18%'],
 ['战地手术','Field kit','全队生命回满，救起倒地队友','Revive and fully heal the squad'],
 ['协同准星','Crossfire','电脑队友伤害提升 20%','CPU ally damage +20%'],
 ['余烬','Afterglow','主动切人时周围敌人受伤','Deal area damage on tag']
];
function random(seed){
 let x=seed|0;
 return ()=>{
   x=x+0x6D2B79F5|0;
   let t=Math.imul(x^x>>>15,1|x);
   t=t+Math.imul(t^t>>>7,61|t)^t;
   return ((t^t>>>14)>>>0)/4294967296;
 };
}
function deal(level,perks){
 const caps=[15,6,5,14,4,Infinity,10,8];
 const rand=random(level*15803+201),opts=traits.map((_,i)=>i).filter(i=>perks[i]<caps[i]);
 // A very deep squad can keep improving health and weapon power. Limit
 // utility stacking so recovery and a short dodge never imply invulnerability.
 if(opts.length<3)for(const i of [0,3])if(!opts.includes(i))opts.push(i);
 const offer=[];
 for(let i=0;i<3;i++)offer.push(opts.splice(Math.floor(rand()*opts.length),1)[0]);
 return offer;
}
// Layers use authored silhouettes. The longest traverse is optional. Every
// required device sits on a shelf reachable with ordinary jumps.
const layouts=[
 [[.20,230,198],[.36,155,172],[.50,230,210],[.67,156,160],[.80,230,166]],
 [[.22,232,224],[.38,232,183],[.54,154,212],[.70,232,217],[.82,155,146]],
 [[.17,230,142],[.30,155,154],[.46,230,230],[.62,155,192],[.76,230,189]],
 [[.24,226,158],[.34,153,226],[.52,226,166],[.70,226,172],[.81,153,160]],
 [[.18,233,146],[.31,156,178],[.49,156,180],[.63,233,172],[.78,156,173]],
 [[.25,230,200],[.42,154,230],[.62,154,170],[.76,230,170]],
 [[.16,226,156],[.27,154,208],[.42,233,169],[.57,155,208],[.71,228,178],[.85,157,138]],
 [[.17,231,158],[.30,157,165],[.46,155,160],[.59,229,159],[.78,230,190]],
 [[.18,230,163],[.32,156,155],[.45,227,194],[.61,229,166],[.72,153,195],[.84,230,145]],
 [[.16,228,158],[.30,154,182],[.48,227,202],[.66,156,184],[.79,230,178]]
];
const base=[0,1,2,3,4,5,6,7];
// Draw objectives without replacement, counting only platform rooms.
// Car chases, sorties and the order of combat rolls never consume this bag.
function mission(level,index,node){
 const order=['relay','rush','hold','hunt','sweep'];
 if(!index)return 'sweep';
 if(!node?.scenes)return order[(index-1+(level-1)*2)%5];
 const rand=random(node.seed^0x3329ef),bag=order.slice(0,4);
 for(let j=bag.length-1;j>0;j--){
   const k=Math.floor(rand()*(j+1));
   [bag[j],bag[k]]=[bag[k],bag[j]];
 }
 const n=node.scenes.slice(1,index).filter(s=>s==='fight').length;
 return bag[n%bag.length];
}
// Each port has a preferred pair of machines. Leave the central walk lane
// clear of their footprints, the full saw track and the beacon capture zone.
const fittings=[['mirror','tide'],['gravity','tide'],['tide','beat'],['beat','gravity'],
 ['gravity','mirror'],['tide','mirror'],['beat','mirror'],['gravity','beat']];
const fieldInfo={
 mirror:['折光盾 · 反弹子弹','Reflect shots','#61f4ff'],
 gravity:['引力锚 · 聚怪冰封','Pull + freeze','#c296ff'],
 tide:['热浪 · 点燃敌人','Fire wave','#ff9846'],
 beat:['共鸣台 · 金区回能','Gold +30 U','#ffe975']
};
function fit(objects,width,theme,seed,task){
 const rand=random(seed^0x7b01ea),kind=fittings[theme][rand()<.5?0:1];
 const left=task==='rush'?.25:.18,right=task==='hold'?.69:.54;
 const free=[],clear=x=>objects.every(o=>o.y!==308||Math.abs(x-o.x)>=(
   o.kind==='saw'?146:o.kind==='belt'?116:o.kind==='beacon'?125:87));
 for(let x=240;x<width-155;x+=16)if(clear(x))free.push(x);
 // Dense rooms may fill the lane. Offer the device by the entrance instead.
 if(!free.length)for(let x=239;x>=72;x--)if(clear(x)){free.push(x);break}
 // If the third hazard closes off the entrance as well, omit that hazard.
 if(!free.length){
   if(!objects[objects.length-1]?.origin)return;
   objects.pop();
   return fit(objects,width,theme,seed,task);
 }
 // Keep the oil drum within the reach of a fire wave whenever possible.
 const barrel=kind==='tide'&&objects.find(o=>o.kind==='barrel');
 const near=barrel&&free.filter(x=>Math.abs(barrel.x-x)<=350);
 const area=near?.length?near:free;
 const lane=area.filter(x=>x>=width*left&&x<width*right);
 const choices=lane.length?lane:area;
 const x=choices[Math.floor(rand()*choices.length)];
 objects.push({kind,x,y:308,field:true,active:false,offset:Math.floor(rand()*120),pulse:0});
}
// Each district leads to an adjacent location with an appropriate vehicle.
function make(level,index,node){
 const rank=1+Math.floor((level-1)/10),major=level%10===0;
 const seed=(Math.imul(level,79997)+index*1087+119+(node?.seed||0))>>>0,rand=random(seed);
 const pick=a=>a[Math.floor(rand()*a.length)];
 const count=node?.count??(6+Number(level%2===0||level%5===0)),boss=index===count-1;
 const start=(level-1)*3+Math.floor((level-1)/8);
 const theme=base[((node?.theme??start)+index)%8];
 const gate=boss?5:[level%2?1:0,3,0,2,4,4,5,2][theme];
 const task=boss?'boss':mission(level,index,node);
 const scene=node?.scenes?.[index]||'fight',intro=level===1&&!index&&(!node||node.depth===0);
 const span=boss?1040:task==='rush'?1152:task==='hold'?1240:level===1&&!index?1260:1320+Math.floor(rand()*7)*80;
 // Only side-scrolling fights use this span. Build the platforms, field
 // objectives, hazards, formations and exit in the new coordinate space.
 const width=!boss&&scene==='fight'?Math.round(span*2/3):span;
 const platforms=[],objects=[],waves=[];
 const put=(kind,x,y=308,props={})=>{const o={kind,x:Math.round(x),y,active:false,pulse:0,dir:1,...props};objects.push(o);return o};
 const platform=(cx,y,w)=>{const a={x:Math.round(cx-w/2),y,w};platforms.push(a);return a};
 if(boss){
   platform(220,226,172);platform(width-220,226,172);
 }else{
   const pattern=intro?layouts[0]:pick(layouts),mirror=!intro&&rand()<.5;
   for(const [f,y,w] of pattern)platform(width*(mirror?1-f:f),y,Math.min(w,Math.floor(width*.136)));
   if(mirror)platforms.reverse();
 }
 const atop=(p,kind)=>put(kind,p.x+p.w/2,p.y);
 const high=platforms.filter(p=>p.y<195);
 if(task==='relay'){
   const target=high.pop();
   atop(target,'switch').key=true;
 }
 if(task==='hold')put('beacon',width/2);
 if(high.length)atop(high[0],'coin');
 const low=platforms.filter(p=>p.y>=195);
 atop(low[0],boss?'med':pick(['cell','cell','med']));
 if(boss)atop(low[1],'cell');
 if(!boss&&level+index>1){
   const pad=high[0]||platforms.find(p=>p.y<195);
   // The shortened room still spawns the lead at x=160. Keep all three
   // starting positions clear of the automatic spring trigger (±20 px).
   put('pad',Math.max(190,pad.x-26));
 }
 // Reserve a lane around the beacon and jump pads. Spikes, vents and beams
 // have independent wind-ups, not a frame-perfect mandatory cycle.
 if(!boss){
   const x=[.25,.42,.64].map(f=>Math.round(width*f)).find(px=>
     objects.every(o=>o.y!==308||Math.abs(o.x-px)>=70));
   if(x)put('barrel',x);
 }
 const hazards=['laser','saw','vent','spikes','laser','belt','spikes','laser'];
 const choices=task==='hold'?[.72,.29,.81]:[.58,.76,.44];
 const n=level===1&&index===0?0:boss?Number(level>2):1+Number(level>2)+Number(rank>1);
 for(let i=0;i<n;i++){
   const kind=i?pick(hazards):hazards[theme],x=Math.round(width*choices[i]);
   if(objects.some(o=>o.y===308&&Math.abs(x-o.x)<Math.max(87,(o.w||48)/2+(kind==='belt'?65:32)+4)))continue;
   put(kind,x,308,{origin:x,w:kind==='belt'?130:56,dir:rand()<.5?1:-1,offset:Math.floor(rand()*150)});
 }
 if(!boss&&scene==='fight')fit(objects,width,theme,seed,task);
 const slots=task==='rush'?[3,3,2]:task==='hold'?[3,2]:[boss?1:!index&&level===1?4:5];
 const formation=random(seed^0x1926ba);
 for(let wave=0;wave<slots.length;wave++){
   const group=[];
   const roll=formation(),startType=intro?0:Math.floor(formation()*4);
   const flank=formation()<.5?0:1;
   let amount=slots[wave]+(boss?Number(major)*2:Math.min(3,Math.floor(level/4)));
   for(let i=0;i<amount;i++){
     const leader=boss&&!i,elite=!leader&&((task==='hunt'&&i===2)||major&&i===1);
     const type=leader?32+theme:(i%4===3&&level>1?pick(base)*4:theme*4)+(startType+i+wave+level-1)%4;
     // Stagger the opening line, pair up a vanguard or keep a rear guard.
     const spread=i/Math.max(1,amount-1);
     const fraction=.32+.56*(intro?spread:roll<.33?spread**1.32:roll<.67?spread:spread**.78);
     const fromRight=(i+flank)%2;
     const x=leader?width*.68:boss?width*(.4+i*.15):wave?
       width*(fromRight?.85:.15)+Math.floor(i/2)*39*(fromRight?-1:1):width*fraction;
     const p=platforms.find(p=>x>=p.x+14&&x<=p.x+p.w-14);
     group.push({type,x:Math.round(x),y:!boss&&p&&i%2?p.y:308,elite});
   }
   if(!boss&&scene==='fight'&&wave===slots.length-1&&node?.event==='battle'&&
      !waves.some(w=>w.some(m=>m.elite))&&!group.some(m=>m.elite)){
     // One marked guard in the opening and final side-scrolling rooms.
     // Others still depend on the hunt objective or a seeded reinforcement.
     const lastFight=!node.scenes.slice(index+1,-1).includes('fight');
     if(index===0||lastFight||formation()<.4)group[group.length-1].elite=true;
   }
   waves.push(group);
 }
 const shift=rank<2?0:1+((level*7+index+rank)%4);
 return {level,index,count,seed,rank,major,shift,width,theme,task,boss,gate,platforms,objects,waves,exit:width-76,
   rival:boss&&node?.boss||null,scene,cabin:scene==='fight'&&!boss?node?.cabins?.[index]||null:null};

}
// The interaction consumes a single charge. The timer uses simulation frames,
// so pausing, hit-stop and a reduced motion display all have identical timing.
function field(g,o,k,h=g.player){
 const [zh,en,color]=fieldInfo[o.kind],english=window.I18n?.en;
 if(!o.active){
   o.pulse=((g.t+o.offset)%114)/114;
   o.perfect=o.pulse>=.4&&o.pulse<.66;
   if(Math.abs(h.x-o.x)>48||Math.abs(h.y-o.y)>34||!h.ground)return;
   if(g.heroes.some(a=>!a.hp&&Math.hypot(a.x-h.x,1.35*(a.y-h.y))<49))return;
   g.prompts[h.kit]={text:english?en:zh,x:o.x,y:o.y-83,station:o};
   if(!k.use||h.stun)return;
   g.prompts[h.kit]=null;o.active=true;
   if(g.coop)o.owner=h.kit;
   g.ring(o.x,o.y-24,color,46);g.burst(o.x,o.y-21,color);
   g.sfx('charge');
   if(o.kind==='beat'){
     const full=o.perfect;
     for(const a of g.heroes)if(a.hp){
       g.gain(a,full?30:15);
       if(full)a.cd=0;
       g.ring(a.x,a.y-21,color,38);
     }
     if(full)g.sfx('chargedRelease');
     g.notice(full?(english?'Perfect! Squad U +30 · L ready':'共鸣！全队 U +30 · L 就绪'):
       (english?'Squad U +15':'全队 U +15'),color);
     return;
   }
   o.duration=o.remaining={gravity:96,tide:70,mirror:240}[o.kind];
   o.touched=[];
   if(o.kind==='mirror')g.notice(g.coop?(english?'Reflect · 4s':'折光盾 4 秒'):
     (english?'Reflect · 4s · Follows tags':'折光盾 4 秒 · 换人继承'),color);
 }
 if(!o.remaining)return;
 const end=!--o.remaining;
 if(o.kind==='mirror'){
   // Catch only hostile fire. Returned rounds consume neither ammo nor
   // player weapon procs, and never reflect for a second time.
   o.cx=h.x;o.cy=h.y-31;
   const back=[];
   g.shots=g.shots.filter(p=>{
     if(!p.m||Math.hypot(p.x-o.cx,p.y-o.cy)>64+p.r)return true;
     const dx=p.m.x-p.x,dy=p.m.y-24-p.y;
     const a=Math.atan2(dy,dx);
     back.push([p.x,p.y,Math.cos(a)*8,Math.sin(a)*8,Math.max(12,p.damage*1.5)]);
     return false;
   });
   for(const [x,y,vx,vy,power] of back){
     g.shoot(h,x,y,vx,vy,power,{color,environment:true,r:6});
     g.burst(x,y,color,5);g.sfx('parry');
   }
 }else if(o.kind==='gravity'){
   for(const m of g.mobs){
     if(m.boss||!m.awake||!m.hp||Math.hypot(m.x-o.x,m.y-o.y)>210)continue;
     const dx=o.x-m.x;
     m.x+=Math.sign(dx)*Math.min(Math.abs(dx)*.13,4);
     if(Math.abs(dx)<43)m.stun=Math.max(3,m.stun);
     if(end)g.damage(h,m,18,{environment:true,freeze:78,color});
   }
   if(end){
     g.ring(o.x,o.y-24,color,170);g.burst(o.x,o.y-36,color,18);
     g.sfx('pulse');
   }
 }else if(o.kind==='tide'){
   o.reach=(o.duration-o.remaining)*5;
   const meets=a=>Math.abs(Math.abs(a.x-o.x)-o.reach)<21;
   for(const m of g.mobs)if(m.hp&&meets(m)&&m.y>=o.y-93&&!o.touched.includes(m.serial)){
     o.touched.push(m.serial);
     g.damage(h,m,19,{environment:true,burn:90,push:4,color});
   }
   for(const other of g.objects)if(other.kind==='barrel'&&!other.active&&meets(other))g.explode(other,h);
 }
}
// Each ground route has one defence package, including its last encounter.
// The radio and direct hits use the same values. Never consume combat RNG here.
const defences=[
 [
  ['volt','ice','偏转力场','Deflector field',
   '侦察组确认，敌方力场会偏转远程火力。等第一轮齐射结束，突进到力场内侧。接地回路有缺陷，优先用雷电。','Their field deflects incoming fire. Rush inside it after the first volley. Poor grounding leaves them open to shock.'],
  ['fire','toxin','捕弹纤维','Ballistic weave',
   '巡逻队换装了捕弹纤维。远程对射消耗太大，建议贴身切开接缝。内衬耐热性差，火焰能烧穿它。','Ballistic weave absorbs incoming shots. Close in and cut along the seams. Fire burns through the lining.'],
  ['void','fire','折光屏障','Refraction screen',
   '前方的折光屏障会削弱远程攻击。趁敌人换向时突进，近身连续打击。虚空能量能穿透屏障。','The screen scatters ranged fire. Rush in as they turn and chain close strikes. Void energy cuts through the screen.'],
  ['ice','volt','主动拦截网','Interceptor grid',
   '敌方拦截网能跟踪弹道，但锁不住近身目标。等它开火后再突进。传感器不耐低温，建议装配寒霜。','Their grid tracks projectiles. Rush into its blind spot and fight up close. Its sensors fail in the cold. Equip Frost.'],
  ['toxin','void','反应装甲','Reactive plates',
   '探测到反应装甲，远距离射击效果有限。贴近后攻击甲片连接处。通风口缺少滤网，剧毒有效。','Reactive plates blunt ranged hits. Close in and strike the joints. Unfiltered vents make Venom effective.']
 ],[
  ['ice','fire','缓冲凝胶','Impact gel',
   '敌军护甲填充了缓冲凝胶，近身打击很难奏效。保持距离，用弓箭或枪械集中射击。寒霜能让凝胶变脆。','Impact gel cushions close blows. Keep your distance and focus fire with bows or guns. Frost turns the gel brittle.'],
  ['fire','ice','近防护盾','Contact shield',
   '敌方护盾会吸收近身冲击，但拦不住高速弹丸。拉开距离再开火。散热口暴露，火焰效果最好。','Contact shields absorb melee blows but let fast projectiles through. Step back and fire. Exploit the exposed vents with Fire.'],
  ['toxin','volt','液压外骨骼','Hydraulic frame',
   '液压支架能分散近身冲击。保持射界，用远程火力压制。敌方呼吸管线外露，可以用剧毒。','Hydraulics spread the force of melee hits. Keep a clear line of fire. Their exposed breathing lines are vulnerable to Venom.'],
  ['volt','void','磁力护臂','Magnetic guards',
   '磁力护臂能挡下近身重击，侧面线圈却没有护板。保持间距，用弓箭或枪械压制。雷电最有效。','Magnetic guards blunt melee hits. Hold your distance and use bows or guns. The exposed coils are vulnerable to Shock.'],
  ['void','toxin','重型骨甲','Heavy carapace',
   '目标外层的骨甲能分散近身冲击。拉开距离，集中火力打穿甲片。骨甲对虚空能量的耐受性最低。','Heavy plates spread the force of close blows. Make space and focus ranged fire on the plates. Void is your best element.']
 ]
];
function intel(level,node,runSeed=0){
 if(!node||!['battle','duel'].includes(node.event))return null;
 // Vary the opener by run. Alternate the preferred range across the map.
 const far=(level-1+node.depth+(runSeed&1))&1;
 const group=defences[far],idx=Math.floor(random(node.seed^0x4edf5739)()*group.length);
 const [weak,resist,zh,en,cnLine,enLine]=group[idx];
 return {title:[zh,en],line:[cnLine,enLine],weak,resist,bonus:20,penalty:-10,
   melee:far?-20:35,ranged:far?45:-20};
}
function response(info,h,opt){
 if(!info||!opt.channel||opt.channel==='ult'||opt.proc||opt.dot||opt.super||opt.environment)return 0;
 const element=opt.coreHit?.element||h.element;
 return (opt.projectile||opt.channel==='gun'?info.ranged:info.melee)+
   (element===info.weak?info.bonus:element===info.resist?info.penalty:0);
}
window.MugenRoute={make,random,places,tasks,traits,deal,shifts,field,fieldInfo,intel,response};
})();
