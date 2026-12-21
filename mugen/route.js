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
 hunt:['猎杀精英','Hunt the elite'], cache:['开启补给箱','Open the cache'],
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
 [[.25,230,200],[.42,154,230],[.62,154,170],[.76,230,170]]
];
const base=[0,1,2,3,4,5,6,7];
// Each district leads to an adjacent location with an appropriate vehicle.
function make(level,index){
 const rank=1+Math.floor((level-1)/10),major=level%10===0;
 const seed=(Math.imul(level,79997)+index*1087+119)>>>0,rand=random(seed);
 const pick=a=>a[Math.floor(rand()*a.length)];
 const count=6+Number(level%2===0||level%5===0),boss=index===count-1;
 const start=(level-1)*3+Math.floor((level-1)/8);
 const theme=base[(start+index)%8];
 const gate=boss?5:[level%2?1:0,3,0,2,4,4,5,2][theme];
 const order=['relay','rush','hold','hunt','cache'];
 const task=boss?'boss':!index?'sweep':order[(index-1+(level-1)*2)%5];
 const width=boss?1040:task==='rush'?1152:task==='hold'?1240:level===1&&!index?1260:1320+Math.floor(rand()*7)*80;
 const platforms=[],objects=[],waves=[];
 const put=(kind,x,y=308,props={})=>{const o={kind,x:Math.round(x),y,active:false,pulse:0,dir:1,...props};objects.push(o);return o};
 const platform=(cx,y,w)=>{const a={x:Math.round(cx-w/2),y,w};platforms.push(a);return a};
 if(boss){
   platform(220,226,172);platform(width-220,226,172);
 }else{
   const pattern=!index&&level===1?layouts[0]:pick(layouts);
   for(const [f,y,w] of pattern)platform(width*f,y,Math.min(w,Math.floor(width*.136)));
 }
 const atop=(p,kind)=>put(kind,p.x+p.w/2,p.y);
 const high=platforms.filter(p=>p.y<195);
 if(task==='relay'||task==='cache'){
   const target=high.pop();
   atop(target,task==='relay'?'switch':'chest').key=true;
 }
 if(task==='hold')put('beacon',width/2);
 if(high.length)atop(high[0],task==='cache'?'coin':'chest');
 if(high.length>1)atop(high[1],'coin');
 const low=platforms.filter(p=>p.y>=195);
 atop(low[0],boss?'med':pick(['cell','cell','med']));
 if(boss)atop(low[1],'cell');
 if(!boss&&level+index>1){
   const pad=high[0]||platforms.find(p=>p.y<195);
   put('pad',pad.x-26);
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
 const slots=task==='rush'?[3,3,2]:task==='hold'?[3,2]:[boss?1:!index&&level===1?4:5];
 for(let wave=0;wave<slots.length;wave++){
   const group=[];
   let amount=slots[wave]+(boss?Number(major)*2:Math.min(3,Math.floor(level/4)));
   for(let i=0;i<amount;i++){
     const leader=boss&&!i,elite=!leader&&((task==='hunt'&&i===2)||major&&i===1);
     const type=leader?32+theme:(i%4===3&&level>1?pick(base)*4:theme*4)+(i+wave+level-1)%4;
     const fraction=.32+(.56*i)/Math.max(1,amount-1);
     const x=leader?width*.68:boss?width*(.4+i*.15):wave?(i%2?.83:.18)*width+i*13:width*fraction;
     const p=platforms.find(p=>x>=p.x+14&&x<=p.x+p.w-14);
     group.push({type,x:Math.round(x),y:!boss&&p&&i%2?p.y:308,elite});
   }
   waves.push(group);
 }
 const shift=rank<2?0:1+((level*7+index+rank)%4);
 return {level,index,count,seed,rank,major,shift,width,theme,task,boss,gate,platforms,objects,waves,exit:width-76};
}
window.MugenRoute={make,random,places,tasks,traits,deal,shifts};
})();
