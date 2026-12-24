// Endless. Fixed 60 Hz, x/y at the fighter's feet. Timers are simulation
// frames, so the combat clock stops during impact freeze and pause.
(() => {
  'use strict';
  const FLOOR = 303, LEFT = 22, RIGHT = 618;
  const mindfire={combo:180,super:480,pyre:450};
  const grounded = f => f.y===FLOOR || !!f.platform;
  const reloadLocked = f => f.id==='leo' && f.reload>0;
  const zhouPresent = f => !!f.zhou || f.supports.some(g=>g.kind==='fei');
  const isParryWeapon = f => (f.system==='blade' && !f.gunMode) || (f.id==='sample' && f.rulerMode);
  const over = (f,p) => Math.abs(f.x-p.x)<=p.half;
  const platformX = p => p.home+p.travel*Math.sin(p.phase);
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
  const sign = n => n < 0 ? -1 : 1;
  const roll = chance => Math.random() < chance;
  const buttons = { J: 'light', K: 'heavy', L: 'special', U: 'ultimate' };
  const order = ['U','L','K','J'];
  const chargeFrames=42, heavyBonus=.75;
  const bladeOpeners={J:4,K:6,L:4};

  // Weapon reach is the tip distance, before adding the opponent's hurtbox.
  // Extra percentage points on top of the 20% VS increase.
  const versusBonus = {
    nikolaos:15, leo:15,
    tony:10, lily:10,
    steve:5, scarlett7:5
  };

  const profiles = {
    jiahui:   { system:'gun', hp:159, speed:3.12, jump:10.4, width:14, light:55, heavy:62, windup:5, mag:8, reloadFrames:60 },
    pan:      { system: 'blade', hp: 155, speed: 3.10, jump: 10.1, width: 14, light: 66, heavy: 77, windup: 5 },
    yang:     { system: 'blade', hp: 151, speed: 3.23, jump: 10.5, width: 13, light: 53, heavy: 65, windup: 5 },
    x:        { system: 'blade', hp: 157, speed: 3.17, jump: 10.4, width: 14, light: 91, heavy: 107, windup: 10, mag:8 },
    zoe:      { system: 'orbit', hp: 153, speed: 3.00, jump: 10.4, width: 13, light: 44, heavy: 52, windup: 5 },
    scarlett7:{ system: 'orbit', hp: 151, speed: 3.24, jump: 10.3, width: 13, light: 46, heavy: 53, windup: 5 },
    river:    { system: 'fist',  hp: 164, speed: 3.32, jump: 10.4, width: 14, light: 45, heavy: 52, windup: 5 },
    lee:      { system: 'fist',  hp: 173, speed: 3.02, jump:  9.8, width: 15, light: 45, heavy: 51, windup: 6 },
    sample:   { system: 'gun',   hp: 145, speed: 3.18, jump: 10.3, width: 13, light: 43, heavy: 51, windup: 5, mag: 8 },
    nikolaos: { system: 'gun',   hp: 154, speed: 2.76, jump:  9.5, width: 16, light: 46, heavy: 54, windup: 6, mag: 12 },
    jessie:   { system: 'bow',   hp: 150, speed: 3.26, jump: 10.7, width: 13, light: 45, heavy: 53, windup: 5 },
    leo:      { system: 'gun',   hp: 152, speed: 2.87, jump:  9.8, width: 15, light: 45, heavy: 53, windup: 6, mag: 8, reloadFrames: 24 },
    tony:     { system: 'orbit', hp: 148, speed: 3.12, jump: 10.1, width: 13, light: 44, heavy: 51, windup: 5 },
    seer:     { system: 'orbit', hp: 152, speed: 2.95, jump: 10.3, width: 14, light: 46, heavy: 54, windup: 6 },
    leoni:    { system: 'blade', hp: 147, speed: 3.49, jump: 10.9, width: 13, light: 47, heavy: 57, windup: 4 },
    lily:     { system: 'bow',   hp: 148, speed: 3.30, jump: 10.5, width: 13, light: 46, heavy: 54, windup: 5 },
    steve:    { system: 'orbit', hp: 148, speed: 3.11, jump: 10.1, width: 13, light: 77, heavy: 126, windup: 3 },
    zenith:   { system: 'blade', hp: 150, speed: 3.03, jump: 10.1, width: 13, light: 76, heavy: 98, windup: 6 },
    fei:      { system: 'blade', hp: 144, speed: 3.16, jump: 10.2, width: 13, light: 48, heavy: 59, windup: 5 },
    james:    { system: 'fist',  hp: 181, speed: 2.78, jump:  9.4, width: 17, light: 48, heavy: 55, windup: 7 }
  };

  // Each melee window can connect once. Projectile schedules may coexist
  // with a melee window, e.g. a launcher followed by a traveling blade.
  const hit = (start, reach, damage, push = 1, lift = 0, stun = 16, frames = 4) =>
    ({ start, reach, damage, push, lift, stun, frames });
  const dash = (start, end, speed) => ({ start, end, speed });
  const shot = (start, kind, damage, opts = {}) => ({ start, kind, damage, ...opts });
  const salvo = (start, kind, count, gap, damage, opts = {}) =>
    Array.from({length: count}, (_, i) => shot(start + i * gap, kind, damage, {
      push: i === count - 1 ? 7 : 0.7, lift: i === count - 1 ? 3 : 0,
      stun: i === count - 1 ? 18 : gap + 6, lane: [0,-7,6][i%3], ...opts
    }));
  const move = (variant, length, hits = [], opts = {}) => ({ variant, length, hits, shots: [], ...opts });
  const cast = (length, shots, opts = {}) => move('cast', length, [], { shots, ...opts });
  const fire = (length, shots, opts = {}) => move('shot', length, [], { shots, ...opts });

  // Orbit stacks are spent on release. Extra stars trail the primary attack.
  function orbitMove(h, start, portal = false, vortex = false) {
    const n = h.orbits;
    const main = vortex ? shot(start,'singularity',4,{limit:3,interval:5})
      : portal ? shot(start,'star',13,{r:11,speed:10.5})
      : shot(start,'orb',14,{push:-4,lift:3,stun:22});
    const shots = [main];
    for(let i=1;i<=n;i++) shots.push(shot(start+i*4,'star',3,{
      lane:i%2 ? -12 : 9, push: i===n ? 5 : 0.8, speed: portal ? 10.5 : 5.7, stun:13
    }));
    return cast(start+18+n*3,shots,{spend:n, blinkAt: portal ? start-4 : 0, distance:70});
  }
  const bowWindup=7;
  // A standalone skill carries the nock's payload through banks and parries.
  // Finishers and supers have their own volleys, without per-arrow procs.
  function arrowSkill(f) {
    const n=f.charge;
    return fire(25,[shot(bowWindup,'arrow',9+Math.round(n*9),{
      charge:n,push:5+6*n,stun:13+Math.round(n*9),lift:n>=.9?5:0,
      coating:f.id==='lily'?'venom':'element'
    })]);
  }
  // Parallel lanes share a damage budget and one timed stun. Aiming
  // and gravity only apply to the separate elemental shot on L.
  function railBow(f) {
    const n=f.charge, tier=1+Number(n>=1/3)+Number(n>=2/3);
    return move('railBow',29,[],{tier,shots:Array.from({length:tier},(_,index)=>
      shot(bowWindup,'arrow',(12+tier)/tier,{
        straight:true,tier,index,lane:(index-(tier-1)/2)*10,speed:16+6*n,
        push:1+n*3,lift:0,stun:12+Math.round(36*n)
      }))});
  }
  const pour=(start,count=7)=>Array.from({length:count},(_,i)=>{
    const dir=i-(count-1)/2;
    return shot(start,'splash',2.2,{index:i,vy:dir*1.28,lane:dir*2,life:12,stun:0,push:0,lift:0});
  });
  // Standalone heavies are ranged. Keep the timing of the existing K → J
  // routes, including Steve's seven streams and his two extra link shots.
  function cannon(f,count=7) {
    const speed=15+4*f.charge;
    const shots=f.id==='steve'?pour(10,count).map(s=>({
      ...s,vy:0,lane:s.lane*1.6,effect:'cannon',speed,life:42
    })): [shot(10,'orb',13,{effect:'cannon',r:12+Math.round(f.charge*6),
      speed,life:42,stun:0,lift:0,push:0})];
    return move('cannon',30,[],{shots});
  }
  // Lock the choice on input. The kick has a real startup and the second
  // hit travels from the hand, so a guard, parry or evasive step can answer.
  function kickWave(def) {
    const delay=12-def.shots[0].start;
    const shots=def.shots.map((s,i)=>({...s,start:s.start+delay,
      effect:'kickWave',lane:i?-34-i*10:-18,vy:-2.5,
      speed:i?18:15,r:i?9:16,push:11,lift:i?3:6.5,stun:i?16:25
    }));
    return move('kickWave',def.length+delay,[hit(6,66,4,5,8.8,25,3)],
      {shots,spend:def.spend});
  }
  const footProfile={...profiles.jiahui,system:'fist',speed:3.5,light:98,heavy:134,windup:5};
  const lassoFrames=90, pullFrames=12;
  const lasso=()=>move('lasso',31,[hit(9,235,3,0,0,10,3)]);
  function wheelStrike(route) {
    const hard=route.endsWith('K'),end=route.length>=3&&!branches.jiahui.has(route);
    return move(hard?'wheelHeavy':'wheelJab',hard||end?25:16,[],{shots:[
      shot(hard?9:5,'goldWheel',end?11:hard?10:6,{
        push:end?6:1,lift:end?(route==='JJK'?7:3):0,stun:end?23:16,
        speed:hard?18:15,r:hard?16:12
      })
    ]});
  }
  const specials = {
    jiahui: h => h.onFoot
      ? lasso()
      : move('salvo',34,[],{shots:salvo(9,'shell',3,5,5,{speed:14})}),
    steve: h => move('shaker',49,[],{spend:h.orbits,shots:[
      shot(9,'shaker',11+h.orbits,{stun:14,push:1.25,lift:0,limit:2})
    ]}),
    leo: h => {
      // Spread the original burst damage across all eight rounds.
      const count=h.ammo;
      return fire(34,salvo(10,'bullet',count,2,2.5,{speed:16}),{ammo:count});
    },
    tony: h => cast(30+h.orbits*3,salvo(10,'star',1+h.orbits,5,3,{speed:12}).map((s,i)=>
      i?s:{...s,damage:13,r:13,stun:22}),{spend:h.orbits}),
    seer: () => move('openBook',24,[],{cooldown:420}),
    zenith: () => move('laserKnife',40,[],{cooldown:900,shots:[
      shot(13,'laserKnife',7.5,{push:1,lift:0,stun:16})
    ]}),
    fei: () => move('hook',34,[hit(9,204,4,0,0,15,1),hit(21,55,3,.5,0,16,3)],{grapple:true}),
    leoni: () => move('toss',47,[],{shots:[
      shot(9,'chicken',6,{vy:-3.8,push:1.1,lift:0,stun:20}),
      shot(27,'salamander',9,{vy:-.85,push:7,lift:3,stun:20,mute:90})
    ]}),
    lily: arrowSkill,
    james: () => move('drive',42,[{...hit(14,62,19,13,5,25,10),daze:true}],{armorTo:21,dash:dash(5,24,9)}),
    pan: () => move('drive',31,[hit(10,83,16,9,3.5,22,10)],{dash:dash(3,20,11)}),
    yang: () => move('drive',34,[hit(9,66,6,-1.5),{...hit(17,72,10,9,4,22,6),bind:60}],{dash:dash(3,18,8.5)}),
    x: () => move('sweep',29,[hit(10,61,15,7,3,20,6)],{blinkAt:6}),
    zoe: h => orbitMove(h,11,true),
    scarlett7: h => move('diveCannon',36,[],{jumpAt:4,jumpSpeed:7.6,spend:h.orbits,shots:[
      shot(13,'orb',17+h.orbits,{effect:'diveCannon',r:21,push:12,lift:4,stun:24,speed:16})
    ]}),
    river: () => move('spiralUpper',36,[hit(11,62,8,1,9,29,3)],
      {armorTo:10,dash:dash(2,11,10),jumpAt:10,jumpSpeed:5.2}),
    lee: h => h.barbell ? move('throwBar',30,[],{shots:[
      shot(10,'barbell',18,{effect:'barbell',speed:15,r:20,life:46,push:12,lift:5,stun:28})
    ]}) : move('catchBar',28),
    sample: () => fire(34,salvo(9,'shell',3,5,4,{speed:11})),
    nikolaos: () => fire(40,salvo(11,'shell',3,6,5,{speed:9})),
    jessie: arrowSkill
  };
  // The weapon-action button casts an independent power for orbit users.
  // Route P keeps these casts separate from the fist system's Q sidestep.
  const orbitPeriod=80;
  // Keep all five slots at fixed angles. Depleting one leaves the remaining
  // orbs in place. The painter and the actual shot share this launch point.
  const phiCount=5;
  const phiPoint=window.phiPoint=(f,index)=>{
    const angle=2*Math.PI*((f.phiAge||0)/100+index/phiCount);
    const depth=Math.sin(angle),side=Math.cos(angle);
    return {x:f.x+36*side,y:f.y-45+21*depth+9*side,depth};
  };
  const powers={
    steve:{name:'引杯',desc:'推开前方的对手，使其短暂失衡。',cd:300,
      def:move('cast',30,[hit(10,155,7,10,0,15)])},
    zoe:{name:'引力锁',desc:'在对手身后打开小黑洞，短距离后拉并束缚 1.5 秒。',cd:360,
      def:cast(31,[shot(12,'singularity',9,{effect:'gravityWell',r:74,life:30,limit:1,push:0,lift:0,stun:12,bind:90})])},
    scarlett7:{name:'星轨加冕',desc:'补满三枚星轨，向前连射三颗星弹。',cd:360,
      def:cast(38,salvo(10,'star',3,6,5,{speed:11}),{orbitAt:8})},
    tony:{name:'水花盾',desc:'水花环绕自身 3 秒，每发飞行投射物有 40% 概率被弹回。',cd:420,
      def:move('waterShield',11)},
    seer:{name:'回响念珠',desc:'念珠高速追敌，碰撞后直线弹射，最多命中两次。接回强化轻重击 3 秒。',cd:360,
      def:cast(29,[shot(9,'orb',9,{effect:'mindBall',speed:13,r:12,life:300})])}
  };
  // The same clock drives poses, motion, launch points and hit windows.
  // Only a connected final strike triggers the extended impact freeze.
  const lastHit = (...args) => ({...hit(...args),finisher:true});
  const lastShot = (frame,kind,damage,opts={}) => shot(frame,kind,damage,{
    finisher:true,limit:1,stun:29,push:12,lift:6,...opts
  });
  const beastCost=6;
  const beastProfile={...profiles.james,speed:profiles.james.speed*1.25};
  const rapier=window.YangRapier=Object.freeze({
    hits:Object.freeze([18,24,30,36,42,48,54,60,66,76]),length:96,duration:420,limit:5,threshold:3,
    fence,
    active:f=>f.id==='yang' && f.rapiers?.length>=rapier.threshold,
    add(f,next) {
      if(f.rapiers.length===rapier.limit)f.rapiers.shift();
      f.rapiers.push({life:rapier.duration,next,strike:0});
    },
    age(f) {
      for(const blade of f.rapiers)if(blade.life)blade.life--;
      while(f.rapiers.length&&!f.rapiers[0].life)f.rapiers.shift();
    },
    blockChance:.30,blockCD:45,flash:16,strike:24,impact:12,minDelay:90,maxDelay:150
  });
  const rapierDelay=()=>rapier.minDelay+Math.floor(Math.random()*(rapier.maxDelay-rapier.minDelay+1));
  // Pin stance and hit timing to the attack. A blade may expire mid-lunge.
  function fence(route,charge=0) {
    if(route==='K'){
      const beats=[5,9,13,17,23];
      return move('flurry',38,beats.map((at,i)=>i===4?
        hit(at,101+Math.round(8*charge),6,9,5,24,4):hit(at,88+2*i,2,.15,0,12,2)),
        {dash:dash(1,8,2.25),fencing:true});
    }
    const end=route==='JJJ';
    return move('flick',end?22:15,[hit(end?6:4,end?92:84,end?9:5,end?7:.9,end?3.8:0,end?22:19)],
      {dash:dash(1,4,2),fencing:true});
  }
  const armored=f=>f.wheelTime>0||f.panArmor>0||f.action&&f.action.time<=f.action.def.armorTo;
  // Accumulate fifths of a point so even one-point burns receive the same
  // reduction as a single large hit. Keep health and hit readouts integral.
  function wheelDamage(f,damage) {
    if(!f.wheelTime)return damage;
    const units=damage*2+f.wheelRemainder;
    f.wheelRemainder=units%5;
    return Math.floor(units/5);
  }
  const superReady=f=>!f.barLocked && !(f.bar?.age>=0) && f.energy>=100 && !f.beast && (f.id!=='james'||f.hp>1);
  // Keep the original three-confirmed-trigger assist. Start the rush when
  // the ally lands, once per deployment, with no health-based trigger.
  const redRush=move('redRush',62,[
    hit(23,86,3,.45,0,15),hit(31,87,3,.55,0,16),
    hit(40,90,4,.6,3.9,17),hit(51,103,7,9,4.8,26,5)
  ],{dash:dash(1,21,26)});
  const detectives=move('detectives',110,[],{armorTo:76});
  const ultimateFor=f=>f.id==='jiahui'&&f.onFoot?detectives:supers[f.id];
  const supers = {
    jiahui: move('buddhaSpin',54,[],{shots:[
      shot(12,'goldWheel',8,{index:0,lane:-18,push:.2,lift:0,stun:14}),
      shot(18,'goldWheel',8,{index:1,lane:16,push:.2,lift:0,stun:14}),
      lastShot(24,'goldWheel',9,{index:2,lane:0,push:7,lift:4})
    ]}),
    steve: move('cocktails',95,[],{armorTo:83,barAt:10}),
    leo: fire(70,[
      ...salvo(12,'bullet',7,4,2,{speed:19,push:.25,lift:0,stun:18}),
      lastShot(48,'blast',17,{speed:20,r:19})
    ],{armorTo:48}),
    tony: move('sodaBurst',90,[],{armorTo:66,shots:[
      ...salvo(18,'sodaBubble',8,6,3,{speed:10,push:.35,lift:0,stun:12}),
      lastShot(66,'sodaBubble',8,{speed:11,r:14,push:6,lift:4})
    ]}),
    seer: move('mindLift',70,[],{armorTo:33,shots:[
      shot(14,'singularity',12,{effect:'mindLift',finisher:true,limit:1,life:1,r:48,push:0,lift:0,stun:42})
    ]}),
    zenith: move('staffStorm',112,[hit(12,240,3,0,0,18,1)],{seize:true,armorTo:12}),
    // One shotgun fires once each half-turn. A full spread deals four
    // damage (eight on the last shot) before the outer pellets fan out.
    fei: move('spray',76,[],{armorTo:50,gunMode:true,shots:Array.from({length:9},(_,i)=>
      [0,-4.2,4.2].map(vy=>shot(8+i*6,'shell',(vy?1:2)*(i===8?2:1),{
        effect:'broadside',dir:i%2?-1:1,index:i,speed:15,life:17,r:4,vy,
        push:i===8?6:.22,lift:i===8?3:0,stun:i===8?17:8,finisher:i===8
      }))).flat()}),
    leoni: move('seize',140,[hit(10,62,3,0,0,18,2)],
      {seize:true,armorTo:10,dash:dash(3,10,13)}),
    lily: fire(70,[
      ...[0,-20,16,-10,8].map((lane,i)=>shot(12+i*5,'arrow',3,{
        effect:'portal',lane,charge:.9,push:.3,lift:0,stun:i===4?22:13
      })),
      lastShot(48,'arrow',16,{effect:'giant',speed:22,r:15,charge:1})
    ],{armorTo:48,phases:{35:'draw',48:'shot'}}),
    james: move('drive',32,[lastHit(14,112,18,10,5,23,5)],{armorTo:14,beastAt:14}),
    // Moon Court · Ten Rapiers. Each contact uses the target's current
    // position. Only the last blade sends them flying.
    yang: move('cast',rapier.length,rapier.hits.map((at,index)=>{
      const blade=at===rapier.hits.at(-1)?lastHit(at,RIGHT-LEFT,8,7,6,27,1):hit(at,RIGHT-LEFT,2,0,0,13,1);
      return {...blade,index};
    }),{rapiers:true,armorTo:rapier.hits.at(-1)}),
    pan: fire(68,[
      ...salvo(10,'bullet',6,4,2,{speed:18,push:0.25,lift:0,stun:17}),
      lastShot(44,'rift',16,{effect:'saber',speed:18,r:31})
    ],{armorTo:44,phases:{34:'sweep'}}),
    zoe: cast(68,[shot(14,'gravity',2,{r:128,life:114})],
      {armorTo:24,phases:{24:'rising',40:'sweep'}}),
    river: move('drive',68,[],{armorTo:23,phases:{19:'air'},
      shots:[lastShot(5,'ball',32,{release:22,push:9,lift:7,stun:35})]}),
    sample: cast(70,[
      shot(8,'beacon',4,{pulses:[
        {at:22},{at:28},{at:34},{at:40,finisher:true,damage:14,push:9,lift:6.4,stun:30}
      ]})
    ],{armorTo:23,phases:{29:'shot',49:'cast'}}),
    jessie: fire(74,[
      ...[-34,21,-10,18,-32].map((lane,i)=>shot(12+i*5,'arrow',3,{
        effect:'portal',lane,push:0.3,lift:0,stun:i===4?26:12,charge:.65
      })),
      lastShot(47,'arrow',14,{effect:'giant',speed:21,r:16,charge:1,push:13})
    ],{armorTo:47,phases:{33:'draw',47:'shot'}}),
    lee: move('guard',79,[],{armorTo:41,phases:{14:'rising',36:'drive'},
      shots:[lastShot(1,'truck',33,{release:40,push:14,lift:8,stun:37})]}),
    nikolaos: cast(74,[
      ...salvo(22,'shell',3,6,3,{speed:15,push:.45,lift:0,stun:18}),
      lastShot(49,'blast',12,{speed:16,r:20,lift:6.7,push:10})
    ],{armorTo:49,healAt:8,heal:14,phases:{19:'shot',37:'cast',47:'shot'}}),
    scarlett7: cast(70,[shot(12,'phi',7,{push:0,lift:0,stun:15})],
      {armorTo:33,phases:{34:'rising',42:'sweep'}}),
    x: move('sweep',70,[
      hit(11,60,5,.6),hit(19,63,5,.6),hit(27,64,5,1,0,21)
    ],{armorTo:43,blinks:[8,16,24],phases:{15:'rapid',23:'sweep',32:'cast'},
      shots:[lastShot(43,'rift',16,{effect:'split',r:45,speed:14,push:13})]})
  };

  // The guide and the simulation share these definitions. Each route has a
  // distinct finisher, including its own startup, recovery and hit geometry.
  const armFinisher=(length,hits,opts)=>h=>h.onFoot
    ? move('dartHeavy',length,hits.map(hit=>({...hit,reach:134})),opts)
    : move('armBash',length,hits,opts);
  const combos = {
    jiahui: [
      ['JJK','翻云','双臂或绳镖上挑',armFinisher(26,[hit(6,73,12,5,7,24)],{dash:dash(1,6,3)})],
      ['JKL','连环破','连打三次后击退',armFinisher(30,[hit(5,66,4),hit(10,70,4),hit(16,76,6,8,3,21)],{dash:dash(1,10,3)})],
      ['JKK','摆锤','横摆重砸，将人送远',armFinisher(27,[hit(8,79,13,11,3,23)],{dash:dash(1,7,3)})],
      ['KJL','碎星','突进追身，接交叉打击',armFinisher(28,[hit(5,72,5),hit(11,76,9,7,5,24)],{dash:dash(1,9,5)})],
      ['JKJK','千钧','连续追击后击飞',armFinisher(31,[hit(7,75,13,9,5,26,6)],{dash:dash(1,9,5)})]
    ],
    leo: [
      ['JJK','金狮点射','枪托开路，消耗三发弹药连射',fire(26,salvo(5,'bullet',3,4,4,{speed:16}),{ammo:3})],
      ['JKL','礼炮迎宾','重击后向前轰出爆裂弹',fire(30,[shot(8,'blast',17,{push:11,lift:5})])],
      ['JKK','王杖回旋','反手横扫，命中补充三发子弹',move('sweep',27,[hit(7,61,12,9,3,22)],{dash:dash(1,8,4),refill:3})],
      ['KJL','黄铜军令','枪托挑起对手，接三发穿甲弹',fire(32,salvo(5,'shell',3,5,5,{speed:14}))],
      ['JKJK','加冕刺击','连击后以枪身向前撞飞对手',move('drive',28,[hit(6,66,12,11,4,22)],{dash:dash(1,9,5)})]
    ],
    tony: [
      ['JJK','除颤','掌心放电，将对手挑空并积蓄星轨',move('rising',27,[hit(7,62,13,4,6,26)],{bonusOrbit:1})],
      ['JKL','冲击疗法','消耗星轨，向前连射电针',h=>specials.tony(h)],
      ['JJL','电弧缝合','连续释放两道电流，先拉近再击退',cast(30,[shot(6,'star',7,{push:-3,lift:0}),shot(13,'blast',10,{lift:4})])],
      ['KJK','起搏','追身近打，第二掌将对手再次击飞',move('drive',28,[hit(5,59,5),hit(12,64,9,8,5,24)],{dash:dash(1,12,5)})],
      ['KJJL','生命回路','连击后回复少量生命并发射电脉冲',cast(32,[shot(9,'blast',12,{r:22,push:11})],{healAt:8,heal:5})]
    ],
    seer: [
      ['JJK','窥心','火焰上挑后积蓄一枚星轨',move('rising',28,[hit(8,64,14,4,6,27)],{bonusOrbit:1})],
      ['JKL','心魔缠身','以念力拘束对手，再释放星轨',h=>orbitMove(h,7,false,true)],
      ['JKK','燎原','横扫后点燃地面，放出一道火浪',move('sweep',30,[hit(7,61,7)],{shots:[shot(12,'wave',9)]})],
      ['KJL','逆火','追至对手身前，释放心火与星轨',h=>{
        const fire=orbitMove(h,7,true);
        fire.shots[0]=shot(7,'star',12,{r:12,speed:10.5,push:.5,lift:0});
        return fire;
      }],
      ['JKJL','破妄','接连两掌后引爆一团心火',cast(33,[shot(7,'orb',15,{r:22,speed:9,push:12,lift:6})])]
    ],
    steve: [
      ['JJK','开瓶','用壶盖挑飞对手',move('rising',26,[hit(7,85,14,6,5,22)])],
      ['JJL','回甘','甩出摇酒壶，回程将对手带近',move('shaker',43,[],{shots:[shot(9,'shaker',9,{limit:2,push:.8,lift:0,stun:19})]})],
      ['JKL','满杯','踏步突进，泼出一扇酒液',move('pour',29,[],{shots:pour(10),dash:dash(1,9,4)})],
      ['KJK','碰杯','追身抡壶，击飞对手',move('air',29,[hit(8,81,15,9,4,21)],{jumpAt:2,dash:dash(1,9,5)})],
      ['KJJL','打烊','连击后弹出带电的壶盖',move('snap',27,[hit(8,83,17,9,3,22)],{dash:dash(2,8,5)})]
    ],
    zenith: [
      ['JJK','挑灯','棍尾翻起，挑飞对手',move('rising',28,[hit(7,85,11,5,6,23)])],
      ['JJL','逆水','回身接两记拦腰扫棍',move('sweep',31,[hit(7,86,5,.5),hit(16,92,8,8,3,20)])],
      ['JKL','卷帘','舞出三重棍花，逼退对手',move('rapid',32,[hit(5,80,4),hit(11,83,4),hit(17,88,6,8,3,22)])],
      ['KJK','压顶','跳起追击，抡棍下劈',move('air',29,[hit(8,84,11,7,2,21)],{jumpAt:2,dash:dash(1,8,5)})],
      ['KJJL','穿阵','拉开长棍，直击浮空对手',move('poleThrust',31,[hit(12,108,12,10,4,23)],{dash:dash(1,8,5)})]
    ],
    fei: [
      ['JJK','起锚','钩住腰带，向上挑飞对手',move('rising',27,[hit(7,58,10,5,5,22)],{dash:dash(1,7,3)})],
      ['JJL','双套结','钩回对手，再转身横扫',move('sweep',30,[hit(6,66,4,-1),hit(14,59,8,7,3,20)])],
      ['JKL','抢舷','踏步抢进，左右各钩一次',move('rapid',30,[hit(6,55,5),hit(12,61,7,6,4,19)],{dash:dash(1,10,4)})],
      ['KJK','破浪','追上浮空对手，挥钩砸落',move('air',28,[hit(7,62,10,7,0,20)],{dash:dash(1,8,5),jumpAt:2})],
      ['KJJL','满帆','沉肩突进，反手甩钩击退对手',move('drive',32,[hit(8,67,12,9,3,22)],{dash:dash(1,8,5)})]
    ],
    leoni: [
      ['JJK','夜枭','匕首贴身上挑，送对手升空',move('rising',24,[hit(6,60,13,5,6,24)],{dash:dash(1,7,4)})],
      ['JKL','穿影','闪到对手身后，反手连刺两次',move('rapid',28,[hit(6,54,7),hit(12,61,10,10,4,23)],{blinkAt:3,behind:true,distance:39})],
      ['JJL','弧光','横斩后释放等离子刃',move('sweep',30,[hit(6,60,6)],{shots:[shot(10,'rift',10,{limit:1,speed:12})]})],
      ['KJK','掠空','追击浮空对手，跃起斜刺',move('air',26,[hit(6,63,12,10,4,22)],{dash:dash(1,8,6),jumpAt:2})],
      ['KJJL','双生暗影','两次闪现，从两侧夹击对手',move('drive',31,[hit(5,55,6),hit(14,61,9,11,5,24)],{blinks:[2,11],distance:38})]
    ],
    lily: [
      ['JJK','礁石反击','弓臂推开对手，再射出一箭',move('drive',30,[hit(6,62,6)],{shots:[shot(10,'arrow',8,{charge:.8})]})],
      ['JKL','涌浪','三支箭依次掠过不同高度',fire(35,salvo(6,'arrow',3,5,6,{charge:.75}))],
      ['JJL','回潮','箭流先将对手拉近，再射出满弓一箭',fire(32,[shot(6,'arrow',6,{push:-3,lift:0}),shot(13,'arrow',11,{charge:1,lift:5})])],
      ['KJL','逐浪','滑步追击，向空中对手补射两箭',fire(28,salvo(5,'arrow',2,6,7,{charge:.9}),{dash:dash(1,6,5)})],
      ['JKJK','海燕','挑起对手后凌空横摆弓身',move('air',28,[hit(7,65,12,10,5,25)],{jumpAt:2,dash:dash(1,8,6)})]
    ],
    james: [
      ['JJK','擎天','双臂上抡，重击挑飞对手',move('rising',29,[hit(8,63,15,6,7,28)],{dash:dash(1,8,3)})],
      ['JKL','裂岩','霸体冲撞，接双拳重砸',move('drive',34,[hit(7,61,8),hit(15,65,11,11,4,25)],{dash:dash(1,15,6),armorTo:15})],
      ['JKK','山崩','双拳横扫并震出冲击波',move('sweep',32,[hit(8,60,7)],{shots:[shot(13,'wave',8)]})],
      ['KJL','擂鼓','两拳快打，最后一拳震飞对手',move('rapid',32,[hit(5,58,4),hit(10,61,4),hit(15,65,8,12,4,24)],{dash:dash(1,15,4)})],
      ['KJJK','泰山压顶','起跳后以双拳向下砸落',move('air',30,[hit(8,66,12,11,3,26)],{jumpAt:2,dash:dash(1,9,5)})]
    ],
    yang: [
      ['JJK','裁云','合拢双刃，向上挑飞对手',move('rising',26,[hit(7,70,13,5,6.5,26)],{dash:dash(1,8,3)})],
      ['JKL','碎月三裁','踏步连剪三次，最后一剪击退对手',move('rapid',32,[hit(5,62,4),hit(10,66,5),hit(15,72,8,10,4,22)],{dash:dash(1,16,4)})],
      ['JJL','回针引线','勾回对手，再反手横剪',move('sweep',31,[hit(7,68,6,-4),hit(15,64,10,6,3,23)])],
      ['KJK','飞燕穿花','跃起追击浮空对手，向前剪飞',move('air',28,[hit(7,70,12,12,5,24)],{jumpAt:2,dash:dash(1,9,5)})],
      ['JKJL','银梭断锦','上挑后追身双剪，将对手击飞',move('drive',32,[hit(6,68,5),hit(13,73,9,13,5,25)],{dash:dash(1,14,6)})]
    ],
    pan: [
      ['JJK','月弧挑斩','上挑光剑，击飞对手',move('rising',26,[hit(7,85,14,6,6,26)],{dash:dash(1,7,3)})],
      ['JKL','方阵突围','向前突进，连续斩击两次',move('drive',31,[hit(6,83,8),hit(12,86,10,11,3,24)],{dash:dash(1,13,9)})],
      ['JJL','离刃回波','横扫后放出穿透剑气',move('sweep',30,[hit(6,75,6)],{shots:[shot(10,'rift',4)]})],
      ['KJL','逐光追斩','挑起对手，追身突刺两次',move('drive',31,[hit(5,84,6),hit(12,87,9,13,4,25)],{dash:dash(1,13,7)})],
      ['JKJK','十字落刃','转身接上挑，再劈出交叉斩',move('sweep',29,[hit(6,82,4),hit(10,86,9,10,3,24)])]
    ],
    x: [
      ['JJK','空相逆斩','折跃近身，向上挑飞',move('rising',27,[hit(8,63,13,5,5.7,25)],{blinkAt:4})],
      ['JKL','三重残像','穿过裂隙快速连斩三次',move('rapid',32,[hit(5,57,5),hit(9,62,5),hit(14,69,8,8,4,23)],{blinkAt:2})],
      ['JKK','裂隙放逐','挥出多段光波击退对手',cast(30,[shot(7,'rift',5)])],
      ['KJK','瞬步断空','追至空中对手身前横斩',move('sweep',26,[hit(6,67,11,10,5,22)],{blinkAt:3})],
      ['KJJL','虚空双闪','追斩两次，再折跃劈开裂隙',move('drive',32,[hit(6,64,5)],{blinkAt:3,shots:[shot(11,'rift',3)]})]
    ],
    zoe: [
      ['JJK','反重力场','回身上勾击飞，额外积蓄一枚星轨',move('gravityUpper',28,[hit(7,65,14,4,9,29)],{bonusOrbit:1})],
      ['JKL','轨道爆破','消耗星轨，牵引弹后追射',h=>orbitMove(h,6)],
      ['JJL','零点拘束','原地展开小型引力场，再放出星轨',h=>orbitMove(h,8,false,true)],
      ['KJK','引力投射','浮空追击，抛出牵引球拉回敌人',cast(27,[shot(7,'orb',11,{push:-4,lift:4,effect:'airPull'})])],
      ['JKJL','双极反转','上挑后以星弹和力场推开对手',cast(34,[shot(5,'star',5,{push:0}),shot(12,'orb',10,{push:11,lift:5})])]
    ],
    scarlett7: [
      ['JJK','双星礼炮','两枚星弹依次击退对手',cast(28,salvo(6,'star',2,5,6))],
      ['JKL','星门加冕','闪至敌前，释放全部星轨',h=>orbitMove(h,8,true)],
      ['JKK','王座坠星','向下重击后引发星爆',move('sweep',30,[hit(8,61,8)],{shots:[shot(13,'star',7,{lift:5})]})],
      ['KJL','星环追猎','闪到浮空对手身前，星轨向上追击',h=>{
        const attack=orbitMove(h,6,true);
        attack.variant='rising';
        attack.distance=79;
        attack.shots[0]=shot(6,'star',10,{r:13,lane:-23,push:0,lift:3,stun:19});
        for (const star of attack.shots.slice(1)) star.lane-=29;
        return attack;
      }],
      ['JKJK','加冕重击','近身三连击，星轨爆发击飞',move('rising',30,[hit(7,62,12,7,6,26)],{bonusOrbit:1})]
    ],
    river: [
      ['JJK','流星上勾','机械臂蓄力上勾，击飞对手',move('rising',26,[hit(7,58,14,5,6.4,27)],{dash:dash(1,8,3.2)})],
      ['JKL','引擎过载','霸体冲拳后接腾空重踢',move('drive',32,[hit(6,59,8),hit(13,65,10,10,5,26)],{armorTo:14,dash:dash(1,13,7)})],
      ['JKK','重踏破门','横踢后震出贴地冲击波',move('sweep',31,[hit(7,57,6)],{shots:[shot(12,'wave',8)]})],
      ['KJK','禁区凌空','挑飞后追身侧踢，拉开距离',move('air',29,[hit(7,69,12,14,4,24)],{dash:dash(1,9,5),jumpAt:2})],
      ['JKJL','弧线抽射','翻身接二段腾空踢',move('air',33,[hit(6,65,6,1,3),hit(13,70,10,12,5,26)],{dash:dash(1,13,5),jumpAt:3})]
    ],
    lee: [
      ['JJK','破阵重肘','短距离突进，以肘击打退对手',move('drive',27,[hit(8,59,15,11,3,20)],{dash:dash(1,8,5)})],
      ['JKL','人马连打','四记快拳，最后一拳击飞',move('rapid',35,[hit(5,55,4),hit(9,56,4),hit(13,57,4),hit(17,62,7,9,4,22)],{dash:dash(1,18,3.5)})],
      ['JJL','拉丁镇震拳','勾拳接贴地气浪，逼退远敌',move('sweep',31,[hit(6,59,7)],{shots:[shot(11,'wave',10,{speed:9})]})],
      ['KJL','破城肩撞','重拳挑起，霸体肩撞收尾',move('drive',30,[hit(7,64,15,14,3,26)],{dash:dash(1,11,8),armorTo:9})],
      ['KJJK','营地铁拳','双拳追打后以重拳再度击飞',move('rising',27,[hit(6,62,11,8,6.8,29)],{dash:dash(1,7,5)})]
    ],
    sample: [
      ['JJK','交叉点射','消耗两发弹药贴身连射',fire(25,salvo(5,'bullet',2,4,4),{ammo:2})],
      ['JKL','上城封锁','三枚高速炮弹封住退路',fire(32,salvo(6,'shell',3,5,5,{speed:12}))],
      ['JKK','应急补给','枪托反击，命中补充两发弹药',move('sweep',27,[hit(7,58,12,8,3,20)],{refill:2,dash:dash(1,7,4)})],
      ['KJL','突入掩护','射击后贴身挑打，追加双发炮击',fire(29,salvo(5,'shell',2,6,6,{speed:13}))],
      ['KJJK','枪口转向','近距离射击起手，双击接枪托横扫',move('sweep',27,[hit(6,60,10,11,3,23)],{refill:1,dash:dash(1,8,4)})]
    ],
    nikolaos: [
      ['JJK','前线压制','枪托击退后追加近身射击',move('drive',28,[hit(6,60,7)],{shots:[shot(11,'shell',5)],ammo:1})],
      ['JKL','四重火网','四枚炮弹分批轰击',fire(37,salvo(6,'shell',4,5,4))],
      ['JJL','战壕爆破','先射击，再掀起贴地冲击波',fire(34,[shot(7,'shell',5,{push:1}),shot(14,'wave',9)])],
      ['KJK','前哨突围','膝顶后追打，再把对手挑飞',move('rising',28,[hit(7,65,10,8,5,26)],{dash:dash(1,8,6)})],
      ['KJJL','救援走廊','追打两次，轰出一发破阵弹',fire(31,[shot(8,'shell',12,{r:12,push:12,lift:5})])]
    ],
    jessie: [
      ['JJK','满月穿杨','无需蓄力，直接放出强弓一箭',fire(28,[shot(7,'arrow',16,{charge:1,lift:4})])],
      ['JKL','星门追猎','折跃后连续射出三箭',fire(34,salvo(7,'arrow',3,5,6,{charge:0.55}),{blinkAt:3,distance:66})],
      ['JJL','双羽回响','两支弧线箭连续挑飞对手',fire(31,[shot(6,'arrow',7,{push:1}),shot(13,'arrow',10,{charge:0.8,lift:5})])],
      ['KJK','弓弦回弹','直箭命中后追身抡弓击飞',move('sweep',26,[hit(6,63,12,9,4,24)],{dash:dash(1,8,5)})],
      ['JKJL','跳板连珠','近身挑起后连发两支星门箭',fire(32,[shot(7,'arrow',7,{push:1}),shot(13,'arrow',9,{charge:1,lift:6})],{blinkAt:4,distance:65})]
    ]
  };
  // The ruler uses the same inputs as the pistol. Its finishers make
  // direct contact and never spend or refill the pistol magazine.
  const ruler={
    light:66,heavy:78,windup:5,
    special:move('drive',34,[hit(8,76,6,.7),hit(15,82,10,8,4,21)],{dash:dash(3,15,4)}),
    finishers:{
      JJK:['逆锋','连刺后反手上挑，击飞对手',move('rising',27,[hit(7,76,13,6,6,24)],{dash:dash(1,8,3)})],
      JKL:['速写三连','快步逼近，连续挥尺三次',move('rapid',32,[hit(5,74,4),hit(10,76,5),hit(15,81,8,9,4,22)],{dash:dash(1,15,3)})],
      JKK:['水平截击','尺背重扫，拉开距离',move('sweep',27,[hit(7,78,13,9,3,22)],{dash:dash(1,7,4)})],
      KJL:['交叉断线','上挑后追身斜劈两次',move('drive',31,[hit(6,76,6),hit(12,82,10,10,4,24)],{dash:dash(1,12,5)})],
      KJJK:['回身横尺','近身连击后以长尺横扫收尾',move('sweep',27,[hit(6,80,12,10,4,23)],{dash:dash(1,8,4)})]
    }
  };
  const branches = {};
  for (const [id,routes] of Object.entries(combos)) {
    const prefixes = branches[id] = new Set(['J','JJ']);
    for (const [keys] of routes) {
      for (let i=1;i<keys.length;i++) prefixes.add(keys.slice(0,i));
    }
  }
  const tips = {
    blade: '受击前弹反，令对手眩晕 0.5 秒，投掷物原路返回。成功后按重击追击。',
    orbit: '星轨随时间积蓄，每轮粒子首次命中也会增加一枚，最多三枚。施放技能时一并发射。',
    fist: '重击有 25% 概率击晕，必杀终结击有 50% 概率击晕。三层拳势追加快拳，六层强化重击。',
    gun: '按住重击蓄力，松开射击。按换弹键主动装填，弹匣耗尽后自动装填。',
    bow: '按住 L 拉弓，上下调角，松开发箭，武器键收弓。'
  };
  // Relative numpad inputs. A roll can omit diagonal corners on a keyboard.
  // The dragon-punch motions still require a return stroke after down.
  function launcher(dirs,short,key,name,desc,variant,start,reach,damage,opts) {
    return {guide:{dirs,short,key,name,desc},start,
      def:move(variant,start+18,[hit(start,reach,damage,.28,10.2,46)],opts)};
  }
  const motions={
    jiahui: launcher('236','26','K','破空','踏前上挑，接空中追击','rising',9,75,10,{dash:dash(2,8,4)}),
    leo: launcher('236','26','J','升旗礼','枪托向上猛击','shot',10,68,9,{dash:dash(3,11,5)}),
    tony: launcher('214','24','L','升压电击','以电流击飞对手，积蓄星轨','cast',11,77,10,{bonusOrbit:1}),
    seer: launcher('41236','426','L','焚心柱','召出升腾的心火','cast',12,80,11),
    steve: launcher('236','26','J','起泡','弓步上挑，借壶盖把对手挑空','rising',10,84,11,{dash:dash(2,8,3)}),
    zenith: launcher('236','26','K','破晓棍','用长棍从下向上挑飞对手','rising',11,84,9,{dash:dash(3,9,3)}),
    fei: launcher('236','26','J','升帆钩','滑步向上甩钩，将对手挑空','rising',10,64,8,{dash:dash(3,10,5)}),
    leoni: launcher('623','626','J','潜锋','潜行近身，匕首上挑','rising',9,62,10,{blinkAt:5}),
    lily: launcher('214','24','J','珊瑚钩','滑步后用弓角勾起对手','sweep',10,65,10,{dash:dash(2,10,5)}),
    james: launcher('236','26','K','撼岳拳','扛住攻击后以巨拳挑飞对手','rising',13,63,12,{armorTo:10,dash:dash(5,14,6)}),
    yang: launcher('236','26','K','挑月裁','向前滑步，用剪刃挑起对手','rising',10,72,11,{dash:dash(3,11,6)}),
    pan: launcher('236','26','K','天狼升刃','滑步后光刃上挑','rising',10,86,11,{dash:dash(3,11,7)}),
    x: launcher('214','24','J','裂界反斩','折跃近身劈开裂隙','sweep',9,63,10,{blinkAt:5}),
    zoe: launcher('41236','426','L','逆重力井','近距离反转重力，积蓄星轨','cast',12,87,10,{bonusOrbit:1}),
    scarlett7: launcher('63214','624','L','北冕星门','穿过星门引爆上升星流','cast',10,73,9,{blinkAt:6}),
    river: launcher('623','626','K','倒挂金钩','前冲后踢出上升弧线','drive',11,63,12,{dash:dash(3,12,8)}),
    lee: launcher('421','424','J','铁山拔地','短暂霸体接重拳挑空','rising',14,62,13,{armorTo:9,dash:dash(7,14,8)}),
    sample: launcher('236','26','J','近身跳弹','手枪贴身向上点射','shot',9,70,8,{dash:dash(2,9,5)}),
    nikolaos: launcher('214','24','K','破障升击','以炮身撞击挑起对手','drive',13,66,10,{dash:dash(5,14,9)}),
    jessie: launcher('236','26','L','回弦揽月','翻转弓身勾起对手','sweep',10,67,10,{dash:dash(1,10,5)})
  };
  const rulerLauncher=launcher('236','26','J','钢尺上挑','长尺上挑，将对手打向空中','rising',9,74,8,{dash:dash(2,9,5)});
  const stepIn=move('slip',15,[],{dash:dash(1,14,24)});
  const stepBack=move('slip',15,[],{retreat:true});
  const carLead=16,carSpeed=34,carHalf=70;
  function trafficVault(f,t) {
    // Time the take-off from the projected end of the regular forward
    // slip so the rear bumper clears Cairns around the apex on either side.
    const start=f.face>0?f.x:640-f.x;
    const run=clamp(Math.abs(t.x-f.x)-f.s.width-t.s.width-4,0,312);
    const clear=carLead+Math.ceil((start+run+2*carHalf)/carSpeed);
    const jumpAt=Math.max(8,clear-18);
    return move('carVault',jumpAt+42,[],{dash:stepIn.dash,jumpAt,jumpSpeed:8.2});
  }
  // Standalone inputs, not additional branches of the old J/K strings.
  // Keep the move list and the combat callouts on the same translations.
  const links=window.SkillLinks={
    jiahui:{keys:'J → J → K',name:['翻云','Cloud Break'],desc:[
      '连续两次轻击命中，再用机械臂或绳镖上挑。',
      'Land two light strikes, then launch with the mechanical arms or rope dart.']},
    pan:{keys:'Q → L',name:['返光斩','Prism Riposte'],desc:[
      '弹反成功后 1 秒内按 L，消耗反击机会，突进时向前放出剑气。',
      'Within 1s of a parry, use L to spend your riposte on a dash with a blade wave.']},
    zoe:{keys:'Q → L',name:['引力穿梭','Gravity Gate'],desc:[
      'Q 束缚对手后 1.5 秒内按 L，通过星门贴近并追加星弹。',
      'Use L during the 1.5s bind from Q. Blink close and fire an extra star.']},
    river:{keys:'L → K',name:['补射','Second Chance'],desc:[
      'L 背抛对手后 1.5 秒内松开地面 K，重拳同时踢出贴地足球。',
      'Release grounded K within 1.5s of landing L to send a low football after your punch.']},
    sample:{keys:'K → E → J',name:['双重落笔','Double Stroke'],desc:[
      '手枪 K 命中后换钢尺，1.5 秒内用 J 命中可画两笔，更快召来落尺。',
      'Land pistol K, swap to the ruler and hit J within 1.5s for two paint marks.']},
    jessie:{keys:'K → L',name:['背月穿杨','Mooncross'],desc:[
      '直箭命中后 1.5 秒内点按 L，闪到背后射出满弓元素箭。按住 L 再松手可留在原地瞄准。',
      'Tap L within 1.5s of a straight arrow hit to blink behind and fire a full elemental shot. Hold L to aim in place.']},
    lee:{keys:'J J J → L',name:['举重若轻','Power Lifter'],desc:[
      '攒够三层拳势后按 L，消耗三层拳势，用霸体接住杠铃。',
      'With three flurry stacks, press L to spend them on armor while catching the barbell.']},
    nikolaos:{keys:'K → L',name:['膝顶追炮','Breach Volley'],desc:[
      '地面 K 膝击命中后 1.5 秒内按 L，补三发弹药并追加一枚炮弹。',
      'Use L within 1.5s of landing a grounded knee K to reload three rounds and fire an extra shell.']},
    scarlett7:{keys:'Q → L',name:['星轨交点','Orbital Crossing'],desc:[
      'Q 星弹命中后 1.5 秒内按 L，跃起俯射，另从斜上方召下一颗星。',
      'Use L within 1.5s of a Q star hit to add a falling star to the dive volley.']},
    x:{keys:'E → J → E → K',name:['裂隙追斩','Rift Pursuit'],desc:[
      '手枪 J 命中后换巨剑，1.5 秒内松开地面 K，折跃到对手跟前劈砍。',
      'Land pistol J, switch to the greatsword and release grounded K within 1.5s to blink into cleave range.']},
    yang:{keys:'L → K',name:['断线挑月','Cut the Thread'],desc:[
      'L 第二剪束缚对手 1 秒。趁束缚用地面 K 追上剪断丝线，追加伤害并挑高。',
      'Land grounded K during the 1s bind from the second cut of L. Sever the thread for extra damage and lift.']},
    leo:{keys:'L → K',name:['硫磺引信','Sulfur Fuse'],desc:[
      'L 连射命中后 1.5 秒内松开至少半蓄力的地面 K。头槌命中时在对手脚下埋雷。',
      'Hit with L. Within 1.5s, release grounded K at half charge or higher. Land the headbutt to plant a mine.']},
    tony:{keys:'Q → L',name:['回流电针','Feedback Circuit'],desc:[
      '开启 Q 水花盾后 1.5 秒内按 L。电针命中时，每消耗一枚星轨回复 2 点生命。',
      'Use L within 1.5s of raising the water shield. On hit, heal 2 HP per orbit spent.']},
    seer:{keys:'Q → L',name:['收咒','Recall Hex'],desc:[
      '念珠命中后 2 秒内展开书页，补满星轨并缩短 Q 冷却 1 秒。',
      'Open the book within 2s of a Q hit to fill your orbits and cut 1s off Q cooldown.']},
    steve:{keys:'L → K',name:['加冰','On the Rocks'],desc:[
      'L 回程命中后，1.5 秒内松开 K，水炮额外射出两道酒液。',
      'Hit on the return of L. Release K within 1.5s to add two streams to your water cannon.']},
    zenith:{keys:'L → K',name:['追潮','Undertow'],desc:[
      '飞刀命中后，1.5 秒内在地面松开 K，长棍伸至最大长度追击。',
      'Land the laser knife. Release grounded K within 1.5s for a full-reach thrust.']},
    fei:{keys:'L → K',name:['收缆','Haul In'],desc:[
      '飞索登船两段命中后，1.5 秒内松开地面 K，踏步挥出距离更远的重钩。',
      'Land both hits of Grapple In, then release grounded K within 1.5s to step into a longer hook swing.']},
    leoni:{keys:'L → K',name:['暗巷追刺','Blindside'],desc:[
      'L 的烧鸡和娃娃鱼都命中后，1.5 秒内松开地面 K，闪至背后出刀。',
      'Land both throws of L, then release grounded K within 1.5s to blink behind the foe and slash.']},
    lily:{keys:'L → K',name:['双生潮','Twin Tides'],desc:[
      'L 毒箭命中后 1.5 秒内松开地面 K，向前滑步，以强化刀斩追击。',
      'Release grounded K within 1.5s of landing a venom arrow to slide in with a stronger blade strike.']},
    james:{keys:'U → L',name:['屏息冲锋','Second Wind'],desc:[
      '用 U 变身后，以 L 肩撞命中对手，可暂停生命消耗 1 秒。',
      'While transformed by U, land the shoulder charge L to pause health drain for 1s.']}
  };
  // [initial spacing, [button, first tick, last tick inclusive] ...]
  const replays=window.LinkReplays={
    jiahui:[48,['J',0],['J',10],['K',21]],
    pan:[45,['Q',3],['L',9]],
    zoe:[150,['Q',0],['L',17]],
    river:[84,['L',0],['K',31]],
    sample:[56,['K',0],['E',10],['J',17]],
    jessie:[56,['K',0],['L',18]],
    lee:[40,['J',0],['J',12],['J',24],['L',49]],
    nikolaos:[44,['K',0],['L',11]],
    scarlett7:[56,['Q',0],['L',24]],
    x:[210,['E',0],['J',2],['E',25],['K',28]],
    yang:[85,['L',0],['K',24]],
    leo:[62,['L',0],['K',49,72]],
    tony:[68,['Q',0],['L',14]],
    seer:[116,['Q',0],['L',23]],
    steve:[100,['L',0],['K',43,52]],
    zenith:[144,['L',0],['K',35,42]],
    fei:[162,['L',0],['K',36,49]],
    leoni:[100,['L',0],['K',39]],
    lily:[86,['L',0],['K',19,36]],
    james:[160,['U',0],['L',36]]
  };
  const replayKeys={Q:'parry',E:'switchWeapon',J:'light',K:'heavy',L:'special',U:'ultimate'};
  // Tutorials send ordinary key edges through the same command queue as a match.
  window.linkInputs=(id,tick)=>{
    const keys={};
    for(const [key,start,end=start] of replays[id].slice(1)){
      if(tick>=start && tick<=end)keys[replayKeys[key]]=true;
    }
    if(id==='lily'&&keys.special)Object.assign(keys,{aim:true,aimAngle:-.06});
    return [keys,id==='pan'&&tick===0?{light:true}:{}];
  };
  window.FightGuide = Object.fromEntries(Object.entries(profiles).map(([id,{system}]) =>
    [id,{system,tip:tips[system],motion:motions[id].guide,
      combos:combos[id].map(([keys,name,desc])=>({keys,name,desc}))}]));
  window.FightGuide.sample.ruler={
    skill:'双线裁切',motion:rulerLauncher.guide,
    combos:Object.entries(ruler.finishers).map(([keys,[name,desc]])=>({keys,name,desc}))
  };
  window.FightGuide.sample.tip='按 E / 6 切换手枪和长钢尺。手枪可换弹，钢尺可弹反。每命中三招，钢尺从对手上方落下。';
  for(const [id,{name,desc,cd}] of Object.entries(powers))window.FightGuide[id].power={name,desc,cd};
  window.FightGuide.pan.tip='地面 K 蓄满必破普通防御并击飞，仍可弹反。U 收招后获得 3 秒霸体。弹反后按 K 突进反击。';
  window.FightGuide.yang.tip='连招命中召一把飞剑，各持续 7 秒，最多五把。三把起改用刺剑，J 左右交替突刺，按住 K 横剑蓄力，松开五连刺。';
  window.FightGuide.nikolaos.tip='地面重击「膝巨」近身膝顶，不耗弹。空中重击三连射，按武器动作键换弹。';
  window.FightGuide.jessie.tip='J 挥特斯拉电棍。K 蓄力直射 1 至 3 箭，眩晕 0.2 至 0.8 秒。按住 L 瞄准，命中随机燃烧、冰冻或眩晕。';
  window.FightGuide.lily.tip='轻击挥刀，重击蓄力斩。按住 L 瞄准，松手射毒箭。未格挡时每箭叠一层毒，持续 406 帧，再次命中刷新。';
  window.FightGuide.leo.tip='L 最多连射 8 发。换弹硬直 0.4 秒。射中后接半蓄 K 头槌埋雷。踩雷后生命值仍高于里奥的对手禁攻 2 秒。';
  window.FightGuide.tony.tip='积蓄星轨可追加电针。「生命回路」回复5点生命，必杀「心室风暴」回复9点。';
  window.FightGuide.seer.tip='持有星轨时能看穿对手的起手招式，提示会出现在血条下方。读心焰会一并放出积蓄的星轨。';
  window.FightGuide.zenith.tip='L 投掷激光飞刀，命中封锁对手的 L 6 秒，冷却 15 秒。直击必召史蒂夫掷瓶，停留 3 秒。酒瓶命中拉近敌人并眩晕 0.5 秒。U 拉回对手，双棍连打后挑飞。收招后 6 秒内，J 和 K 都能转身舞双棍，硬直更长。';
  window.FightGuide.fei.tip='L 钩中拉自己近身，三招命中甩钩一圈。连段打完有 25% 概率召来周姐，命中眩晕 0.5 秒，冷却 8 秒。';
  window.FightGuide.leoni.tip='先抛烧鸡拦截起跳，再掷出娃娃鱼，命中后禁言 1.5 秒。近身用「穿影」绕后，受击前可弹反。';
  for(const guide of Object.values(window.FightGuide)) {
    if(guide.system==='blade')guide.tip+='近身斩击有 25% 概率破盾。';
    if(guide.system==='gun')guide.tip+='子弹与炮弹被防御时不造成伤害。';
    if(guide.system==='orbit')guide.tip+='J 三粒子每颗 2 点，防住仍受 1 点但不后退。K 蓄力远炮。L 贴身踢起再放波，远处击退。必杀优先打断其他系必杀，命中无视霸体。';
  }
  window.FightGuide.jiahui.tip='盘上 K 蓄满打出 20 点并眩晕 1 秒。U 三轮加 3 秒金光五击，全中 30 点。6 秒霸体、减伤 60%，轻重击投轮。Q 离盘，L 套住后 1.5 秒内再按三次 L 拖拽。离盘 U 贝克街还魂。20 秒后可登盘。';
  window.FightGuide.zoe.tip='Q 牵引，L 闪近。连招有 50% 概率召来 X 穿台跳劈，命中眩晕 1 秒、禁言 2 秒。U 有 50% 概率让 X 掷骰。4–6 点在黑洞中心挥剑，最多 25 点。1–3 点抛药瓶，3 秒内吸血 50%。';
  window.FightGuide.scarlett7.tip='近身连招使普攻增伤 25%，持续 3 秒。Q 击退，L 下轰。U 发射 3–7 枚黄金追踪弹，各打 7 点并打断 0.25 秒。另有 5 颗金星绕身，每次轻击发射一颗，各打 5 点。';
  window.FightGuide.seer.tip='Q 高速念珠先追敌，反弹后可再命中一次。接回强化轻重击 3 秒。L 开书防御 3 秒。U 抬升砸落共 25 点，心火 8 秒，近身连招心火 3 秒。心火期间普攻增伤 50%，每秒打断起手并封招。';
  window.FightGuide.tony.tip='K 蓄力炮命中施毒，每秒 1 点，持续 3 秒。近身连招施加双倍毒素。Q 水花盾持续 3 秒，40% 概率反弹飞弹。U 喷射泡泡，留下三瓶汽水，触碰麻痹 1 秒。';
  window.FightGuide.river.tip='Q 前冲有 30% 概率召来飞车，自动跳过车身。车撞 10 点，可跳开或格挡。反向 Q 后闪。L 上勾拳接过肩摔。';
  window.FightGuide.lee.tip='Q 前闪，反向加 Q 后闪。L 接杠铃，持有时增伤 30%。再次按 L 横投，出手后开始冷却。';
  window.FightGuide.jessie.tip+=' 弹射一轮减伤 25%，两轮以上减伤 45%。';
  window.FightGuide.steve.tip='J 快速弹壶，近身连招回复 5 点生命。K 蓄力水炮。L 近踢远掷，壶往返击退。U 酒幕持续 10 秒，打断并封锁区域内的技能和必杀。';
  window.FightGuide.x.tip='巨剑无法弹反，75% 破盾并击晕。空中 K 跳劈，L 闪现。E / 6 换手枪，J、K 合计命中三次召来飞哥与周姐或佐伊，自动换大剑突进四连斩。';
  window.FightGuide.james.tip='Q 前闪，反向加 Q 后闪。铁肩冲撞有霸体并能击晕。超级猩猩释放震波后，近战伤害提高35%，移速提高25%，拳程更远。每秒消耗6点生命，剩1点时解除。再按必杀可提前解除。';

  // A playback contains ordinary player inputs, including ticks during
  // impact freeze. The second player can mirror left/right to practice.
  window.motionDemo = function(id) {
    const {guide:{dirs,key},start}=motions[id];
    const sequence=new Map();
    let t=0;
    for (const n of dirs) {
      const input={};
      if ('123'.includes(n)) input.guard=true;
      if ('14'.includes(n)) input.left=true;
      if ('36'.includes(n)) input.right=true;
      sequence.set(t,input);
      t+=3;
    }
    t-=3;
    sequence.get(t)[buttons[key]]=true;
    t+=start;
    sequence.set(t+5,{jump:true});
    sequence.set(t+10,{light:true});
    sequence.set(t+21,{heavy:true});
    sequence.set(t+32,{ultimate:true});
    return sequence;
  };

  function checkDirection(f,keys) {
    const dx=Number(!!keys.right)-Number(!!keys.left);
    const code=(keys.down||keys.guard?2:5)+dx;
    if (keys.jump) f.dirs.length=0;
    if (!keys.jump && code!==5 && code!==f.lastDir) {
      f.dirs.push({code,time:f.clock,face:f.face});
      if (f.dirs.length>8) f.dirs.shift();
    }
    f.lastDir=code;
    const {dirs,short,key}=motions[f.id].guide;
    if (!keys[buttons[key]] || f.previous[buttons[key]] || !f.dirs.length ||
        keys.jump || f.clock-f.dirs.at(-1).time>14) return;
    for (let i=0;i<f.dirs.length-1;i++) {
      const first=f.dirs[i];
      if (f.clock-first.time>68) continue;
      let seq='';
      for (let j=i;j<f.dirs.length;j++) {
        const c=f.dirs[j].code;
        const d=first.face===1?c:([0,3,2,1,6,5,4][c]);
        if (j>i && f.dirs[j].time-f.dirs[j-1].time>18) {seq=''; break;}
        seq+=d;
      }
      // Rolling from forward/back into down can briefly pass a diagonal
      // before the player's finger releases the horizontal direction.
      if (seq===dirs || seq===short || (dirs.length===5 && seq.replace(/[13]/g,'')===short) ||
          (dirs==='623' && /^63?23[6]?$/.test(seq)) || (dirs==='421' && /^41?21[4]?$/.test(seq))) {
        f.dirs.length=0;
        return {face:first.face,ttl:16};
      }
    }
  }

  // Damage builds 40% of the old meter, with the same +25% / -25% class
  // modifiers. Count tenths so a full bar never gets stuck just below 100.
  // Active defenses and stage rewards grant their listed flat amounts.
  function chargeMeter(f,amount,bonus=false) {
    const units=f.system==='orbit'?5:(f.system==='gun'||f.gunMode)?3:4;
    f.energy=Math.min(100,(Math.round(f.energy*10)+Math.ceil(amount)*units*(bonus?2:1))/10);
  }

  function meter(f) {
    let label, ratio;
    switch (f.rulerMode?'blade':f.gunMode?'gun':f.system) {
      case 'gun':
        label = f.reload ? '装填中' : '弹药 '+f.ammo+'/'+f.mag;
        ratio = f.reload ? 1 - f.reload / (f.s.reloadFrames||72) : f.ammo / f.mag;
        break;
      case 'orbit':
        label = '星轨 '+f.orbits+'/3';
        ratio = (f.orbits + f.orbitClock / orbitPeriod) / 3;
        break;
      case 'blade':
        label = f.riposte ? '反击就绪' : f.parry ? '弹反中' : f.parryCD ? '弹反冷却' : '可弹反';
        ratio = f.riposte ? f.riposte / 60 : f.parry ? 1 : 1 - f.parryCD / 36;
        break;
      case 'fist':
        label = '拳势 '+f.flurry+'/6';
        ratio = f.flurry / 6;
        break;
      case 'bow':
        label = '蓄力 '+Math.round(f.charge*100)+'%';
        ratio = f.charge;
        break;
    }
    f.mechanic.label = label;
    f.mechanic.ratio = clamp(ratio,0,1);
  }

  function fighter(id,side) {
    const s = profiles[id];
    if (!s) throw new Error('Unknown fighter: '+id);
    const f = {
      id,side,s,system:s.system, x:side ? 442 : 198, y:FLOOR, face:side ? -1 : 1,
      vx:0, vy:0, drift:0, hp:s.hp, maxHp:s.hp, energy:0, cd:0, cdMax:210,
      pose:'idle', progress:0, combo:0, comboTimer:0, stun:0, stunMax:0, block:0,
      burn:0, frozen:0, poison:0, poisonStacks:0,
      daze:0, dazeCD:0, dazeHits:0, dazeWindow:0, silence:0, mute:0, lLock:0, disarm:0, bind:0,
      redRush:false, rushWait:0, mountCD:0, onFoot:false, detectiveHold:null, waterShield:0, shieldFlash:0, sodaStun:0,
      wheelTime:0, wheelRemainder:0, goldSlam:null, dartFlash:0, lassoTime:0, lassoTaps:0, lassoPull:0, lassoX:0, lassoY:0,
      xDrop:null, zoeDrain:0, drainCarry:0, bookTime:0, bookFlash:0, goldTime:0, barbell:false, scorch:0, scorchSpan:0, exposed:0, poisonSpan:406, mindLift:null, backToss:null,
      powerCD:0, powerMax:powers[id]?.cd||0,
      variant:'', route:'', chainName:'', chainTimer:0, wakeup:0, knockdown:'', starterLock:0, action:null, mechanic:{},
      ammo:s.mag || 0, mag:s.mag || 0, reload:0, orbits:0, orbitClock:0,
      phiOrbs:0, phiAge:0,
      drawFrames:0, chargeStep:0, chargeWalking:false, charging:false, drawing:false, charge:0, aim:0, aiming:false,
      heavyCancel:false, drawCancel:false, releaseHeavy:false,
      aimUp:false, aimDown:false,
      parry:0, parryCD:0, parryDaze:0, parried:false, riposte:0, flurry:0, flurryTimer:0,
      returnTap:false, returnWindow:0, rallied:false,
      held:{}, previous:{}, queue:[], jumpTap:0, guardTap:0, dropTap:false, parryTap:0, slipCD:0,
      gunMode:false, gunHits:0, supports:[], rulerMode:false, paint:0, switchTap:0, switchCD:0,
      interactTap:null, grabCD:0, grabTime:0, carry:null, grabbed:false,
      throwTime:0, thrown:0, throwPitch:0, thrownKind:'',
      hauled:false,haulFrame:0,
      bar:null, barLocked:false,
      twinStaff:0, hookMarks:0, hookSpin:0, hookWindow:0, zhou:null, zhouCD:0,
      steveAssist:null, steveCD:0, bottlePull:0,
      beast:0, beastHeld:false, endBeast:false, beastPause:0, linkTime:0,
      panArmor:0, rapiers:[], rapierHand:1, rapierAge:0, rapier:0, rapierStrike:0, rapierBlock:0, rapierCD:0,
      clock:0, dirs:[], lastDir:5, pending:null, pursuit:'', juggle:'', juggleLock:0
    };
    meter(f);
    return f;
  }

  // This is a free jump attack, distinct from the scripted AJ → AK chase.
  function plunge(f) {
    const laser=f.id==='pan'||f.id==='leoni', sword=f.id==='x';
    const reach=(f.rulerMode?ruler:f.s).heavy+(laser?50:0);
    const at=sword?9:6;
    return move('plunge',at+34,
      [hit(at,reach,(sword?14:11)*(1+heavyBonus*f.charge),7,-6,19,23)],{laser});
  }

  function normal(f, route) {
    const {id}=f, s=f.rulerMode?ruler:f.s, system=f.rulerMode?'blade':f.system;
    const air = !grounded(f);
    const fist = system === 'fist';
    const power = fist && f.flurry >= 6 ? 2 : 0;
    const fast = fist && f.flurry >= 3;
    const big = id === 'lee' || id === 'nikolaos' || id === 'james';
    if(rapier.active(f) && (route==='K'&&!f.riposte||/^J{1,3}$/.test(route)))return fence(route,f.charge);
    if(id==='jiahui'&&f.wheelTime)return wheelStrike(route);
    if(id==='jiahui'&&f.onFoot){
      const hard=route.endsWith('K'),end=route==='JJJ';
      return move(hard?'dartHeavy':'dartJab',hard?26:end?22:16,[
        hit(hard?9:5,hard?134:98,route==='K'?11:hard||end?9:6,hard||end?6:1,hard||end?3:0,hard||end?21:16)
      ]);
    }
    if(id==='jiahui'){
      if(['J','JJ','JK','JJJ','KJ','JKJ'].includes(route)){
        const end=route==='JJJ',hard=route==='JK';
        return move(hard?'armBash':'armJab',end?24:16,
          [hit(end?7:5,end?80:route==='J'?59:69,end?12:hard?9:8,end?7:1,end?3:0,end?22:16)]);
      }
      if(route==='K')return fire(29,[shot(9,'bullet',14,{speed:17,push:5})],{ammo:1});
    }
    if(id==='jessie') {
      if(route==='K')return railBow(f);
      if(['J','JJ','JK','JJJ'].includes(route)) {
        const end=route==='JJJ',hard=route==='JK';
        return move('tesla',end?23:18,[hit(s.windup+(hard||end?2:0),
          s.light+(hard||end?13:7),end?10:hard?8:6,end?7:1,end?3:0,end?23:18)]);
      }
    }
    if(id==='zoe' && ['J','JJ','JJJ'].includes(route)){
      const last=route==='JJJ',first=route==='J';
      return move('gloveJab',last?20:14,[hit(first?4:5,first?43:49,last?10:7,last?7:1,last?3:0,last?21:17,3)],
        {dash:!air&&dash(1,4,first?1.5:2)});
    }
    if(id==='steve') {
      if(route==='K')return cannon(f);
      if(['J','JJ','JK','JJJ'].includes(route)){
        const end=route==='JJJ';
        return move('snap',end?24:14,[hit(s.windup+Number(end),s.light,end?15:route==='JK'?10:12,end?7:1,0,end?23:20,3)]);
      }
    }
    if(id==='zenith') {
      if(f.twinStaff && (route==='J'||route==='K'))return move('twinSpin',21,
        [hit(4,76,3,.6,0,16),hit(10,82,5,4,0,23)],{dash:!air&&dash(1,10,2)});
      if(route==='K')return move('poleThrust',32,
        [hit(12,s.heavy+Math.round(38*f.charge),11,6,3,21,5)],{dash:!air&&dash(6,12,1.4)});
    }
    if (f.gunMode) {
      const shots=route==='J' ? [shot(6,'bullet',4,{speed:14,effect:'pistol',push:4,stun:10})]
        : [-2,-1,0,1,2].map(i=>shot(9,'bullet',2,{
          speed:12,effect:'scatter',lane:i*4,vy:i*2.2,life:8,push:7,stun:16
        }));
      return fire(route==='J'?20:31,shots,{gunMode:true,ammo:1});
    }
    // The greatsword trades startup and recovery for a long blade. The
    // point travels straight on J; K drops after the shared charge phase.
    if(id==='x') {
      if(route==='J' || route==='JJ' || route==='JJJ') {
        const ender=route==='JJJ',start=s.windup+(ender?2:0);
        return move('thrust',ender?31:27,
          [hit(start,s.light,ender?8:6,ender?8:1,ender?3.6:0,22,5)],
          {dash:!air && dash(3,start,1.6)});
      }
      if(route==='K' && !f.riposte) {
        return move('cleave',air?34:40,
          [hit(air?14:18,s.heavy,15,9,5,24,6)],
          {dash:!air && dash(8,16,1.4)});
      }
    }
    // Preserve the dedicated pursuit and combo attacks. Only the ordinary
    // J string becomes a volley; its three hits share a single meter gain.
    if(system==='orbit' && (route==='J'||route==='JJ'||route==='JJJ')) {
      const ender=route==='JJJ',start=s.windup+(ender?2:0);
      const shots=[0,-6,5].map((lane,index)=>{
        const last=index===2;
        return shot(start+index*3,'particle',2.5,{index,lane,
          push:ender && last?7:.25,lift:ender && last?3.6:0,
          stun:last?(route==='J'?14:18):6});
      });
      // At maximum reach the lead particle needs 19 flight ticks; keep
      // the normal five-frame held-input cancel window after it connects.
      return move('particle',start+25,[],{shots});
    }
    // A heavy starter launches and the player may chase with a step-in
    // strike. The third input in a four-button string extends the juggle.
    if (route==='KJ') {
      return move('rising',21,[hit(4,s.light+16,5,.7,2.5,22,6)],{dash:dash(0,7,12)});
    }
    if (route==='KJJ'||route==='JKJ') {
      const chase=route==='KJJ';
      return move(chase?'cross':'rising',22,[hit(5,s.light+12,4,.8,chase?1.5:4,23)],
        {dash:dash(0,7,4)});
    }
    if (route === 'K') {
      if (system === 'gun') {
        if (id==='leo')return move('headbutt',27,[hit(9,54,13,0,0,0,5)],{dash:!air&&dash(2,9,3)});
        if (id==='nikolaos'&&!air) return move('knee',24,[hit(7,56,11,5,4,22,5)],{dash:dash(2,7,2)});
        if (id === 'sample') return fire(19,[shot(6,'bullet',5,{push:4,stun:10,nearStun:15,speed:15})],{ammo:1});
        const count = Math.min(3,f.ammo);
        return fire(31,salvo(8,'shell',count,4,3,{speed:11}),{ammo:count});
      }
      if (system === 'blade' && f.riposte) {
        return move('drive',24,[hit(4,f.rulerMode?82:s.heavy+12,18,10,4,24,9)],{dash:dash(1,12,14),armorTo:11});
      }
      if(id==='fei')return move('hookHeavy',31,[hit(11,s.heavy,10,6,4,20,5)],{dash:!air&&dash(3,11,2)});
      if (system==='orbit')return cannon(f);
      const start = air ? 8 : big ? 12 : 10;
      const variant = air ? 'air' : fist ? 'rising' : 'sweep';
      return move(variant,start+20,[hit(start,s.heavy,13+power+(big?1:0),8,4.7,22,air?8:5)],
        { dash: !air && dash(2,start,2.25) });
    }

    // A heavy after the first light is a short, cancellable body strike,
    // including for ranged fighters. A third light always ends the string.
    const ender = route === 'JJJ', second = route.length === 2;
    const cross = route === 'JK';
    const boxer=(id==='river'||id==='lee')&&!cross;
    const start = s.windup + (cross || ender ? 2 : 0) - Number(boxer);
    const damage = Number(boxer) + (id==='fei' ? 4 : big ? 6 : 5) + (cross ? 2 : ender ? 3 + power : 0);
    const reach = s.light + (cross ? 6 : ender ? 4 : 0);
    let hits = [hit(start,reach,damage,ender?8:1.3,ender?3.6:0,ender?19:second?22:19,air?7:4)];
    if (fast && !air && !cross) {
      hits[0] = hit(start-1,reach,3,0.4,0,14,3);
      hits.push(hit(start+2,reach+4,damage-1,ender?8:1.3,ender?4:0,ender?19:20));
    }
    const variant = id==='zenith' ? 'twirl' : air ? 'air' : fast && !cross ? 'rapid' : ender ? 'sweep' : second ? 'cross' : 'jab';
    return move(variant,start+(ender?19:cross?17:14)-Number(boxer),hits,{
      dash: !air && dash(1,start,second?2.65:1.8)
    });
  }

  // Baseline projectile physics. Per-shot values specify barrage timing,
  // impact strength and launch speed. A missed shot flies off the stage.
  const missiles = {
    splash:      {r:4,speed:10,h:46},
    bottle:      {r:7,speed:11,h:43,gravity:.6},
    laserKnife:  {r:12,speed:12,h:47},
    shaker:      {r:10,speed:12,h:43,life:60},
    goldWheel:   {r:14,speed:17,h:43,life:96},
    ruler:       {r:9,speed:0,h:0,life:90},
    particle:    {r:4,speed:9,h:42,life:20},
    chicken:     {r:12,speed:8.3,h:50,gravity:.23},
    salamander:  {r:13,speed:10.4,h:50,gravity:.055},
    trap:        {r:24,speed:0,h:0,life:360},
    bullet:      {r:4,speed:13,h:43},
    shell:       {r:7,speed:9.4,h:42},
    arrow:       {r:5,speed:11,h:40,life:158},
    orb:         {r:17,speed:5.7,h:42},
    star:        {r:8,speed:10,h:42},
    wave:        {r:16,speed:7,h:15},
    rift:        {r:29,speed:7,h:42,limit:3,interval:3},
    singularity: {r:49,speed:0,h:46,limit:4,interval:7,life:32},
    gravity:     {r:128,speed:0,h:78,life:114},
    phi:         {r:7,speed:7.65,life:124,ceiling:78},
    sodaBubble: {r:10,speed:10,h:50},
    sodaBottle: {r:12,speed:0,h:0},
    barbell:     {r:20,speed:15,h:42},
    pyre:        {r:37,speed:0,h:0,life:mindfire.pyre},
    beacon:      {r:46,speed:0,h:42,life:41},
    meteor:      {r:43,speed:0,h:258,life:16},
    blast:       {r:20,speed:16,h:42},
    ball:        {r:29,speed:25,h:29},
    truck:       {r:77,speed:22,h:115}
  };

  // Pitch is local to the fighter. Positive angles point down on the canvas.
  const degree=Math.PI/180, aimStep=1.5*degree, arrowGravity=.32;
  const arrowSpeed=charge=>11+7*charge;
  function launchRay(f,speed,lane=0,spread=0) {
    const c=Math.cos(f.aim),s=Math.sin(f.aim);
    return {
      x:f.x+f.face*(30*c-lane*s), y:f.y-42+30*s+lane*c,
      vx:f.face*(speed*c-spread*s), vy:speed*s+spread*c
    };
  }
  function advance(p,gravity,dt=1) {
    const dx=p.vx*dt,dy=(p.vy+gravity*dt*.5)*dt;
    p.x+=dx;
    p.y+=dy;
    if(p.kind==='arrow')p.distance=(p.distance||0)+Math.hypot(dx,dy);
    p.vy+=gravity*dt;
  }

  // Record only the lifetime of an actual moving object. Flight is bounded
  // by its normal lifetime (at most 158 ticks), and hitstop never advances it.
  function beginFlight(p,f) {
    p.history=[];
    p.returns=0;
    p.speedScale=1;
    // The visible muzzle may be outside the fighter's hurtbox. A return
    // reaching that hand can hit its owner, unless they have moved away.
    // Remote spawns above the target have no such hand at the launch point.
    const held=p.kind==='truck'||p.effect==='broadside'||(Math.abs(p.x-f.x)<=48&&Math.abs(p.y-f.y)<=90);
    p.origin=held?{x:f.x,y:f.y}:null;
  }
  function remember(p) {
    const step={x:p.x,y:p.y};
    p.history.push(step);
    return step;
  }

  // Keep exactly one track per rally. Insert the real mirror contacts at
  // their fractional ticks so a fast return follows both legs of each bank.
  function returnPath(p) {
    const path=[];
    for(let time=0;time<=p.history.length;time++) {
      const {x,y,bounce,vx}=p.history[time]||p;
      if(!path.length||path.at(-1).time<time)path.push({x,y,time});
      if(bounce)path.push({...bounce,time:time+clamp((bounce.x-x)/vx,0,1)});
    }
    return path;
  }

  // Clip a segment against the expanded hurtbox. A fast rally may cross
  // several original ticks in a step, so checking only its endpoint misses.
  function crossing(p,target,dx,dy) {
    const r=p.kind==='crate'?14:p.r, h=p.kind==='truck'?37:r;
    let enter=0,leave=1;
    const clip=(distance,delta,radius)=>{
      if(!delta)return Math.abs(distance)<=radius;
      const a=(distance-radius)/delta,b=(distance+radius)/delta;
      enter=Math.max(enter,Math.min(a,b));
      leave=Math.min(leave,Math.max(a,b));
      return enter<=leave;
    };
    return clip(target.x-p.x,dx,r+target.s.width)&&clip(target.y-37-p.y,dy,37+h)?enter:Infinity;
  }

  const incoming=(p,f)=>p.reflected && p.owner===1-f.side;
  const canRally=f=>!f.grabbed&&!f.hauled&&!f.carry&&!f.grabTime&&!f.throwTime&&!f.action&&!f.charging&&
    (!f.stun||!!f.parryDaze);

  // Sweep the arrow's center along its parabola, including the fraction
  // of a frame left after contact. The guide runs this same step on a copy.
  function arrowStep(p,elements=[]) {
    const g=p.effect||p.straight?0:arrowGravity;
    let contact, time=Infinity;
    for(const element of elements) {
      if(element.kind!=='mirror')continue;
      if(element.vertical) {
        if(!p.vx)continue;
        const t=(element.x-p.x)/p.vx;
        if(t<=1e-8||t>1+1e-8||t>=time)continue;
        const y=p.y+p.vy*t+g*t*t*.5;
        if(Math.abs(y-element.y)>element.half)continue;
        time=Math.min(1,t);
        contact={x:element.x,y,element};
        continue;
      }
      const dy=element.y-p.y;
      if(Math.abs(dy)>Math.abs(p.vy)+g*.5)continue;
      // Solve dy = vy*t + g*t²/2. Only accept a crossing after launch,
      // so ending a tick exactly on a strip cannot trigger a second hit.
      const speedSquared=p.vy*p.vy+2*g*dy;
      if(speedSquared<=0)continue;
      const speed=Math.sqrt(speedSquared);
      const t=g ? (-p.vy+(dy>0?speed:-speed))/g : dy/p.vy;
      if(t<=1e-8||t>1+1e-8||t>=time)continue;
      const x=p.x+p.vx*t;
      if(Math.abs(x-element.x)>element.half)continue;
      time=Math.min(1,t);
      contact={x,y:element.y,element};
    }
    if(!contact) {
      advance(p,g);
      return;
    }
    // Count both partial segments, even when the bounce reverses travel.
    advance(p,g,time);
    p.x=contact.x;
    p.y=contact.y;
    if(p.bounces===2) {
      p.spent=true;
      return;
    }
    p.bounces=(p.bounces||0)+1;
    if(contact.element.vertical) {
      p.vx=-p.vx;
      p.face=sign(p.vx);
    } else p.vy=-p.vy;
    advance(p,g,1-time);
    return contact;
  }
  // Release consumes one tick plus the arrow windup. Reuse fighter physics
  // on a copy so an airborne archer can predict a landing on the moving deck.
  function releaseOrigin(f) {
    if(!f.drawing || (f.y===FLOOR&&!f.vx))return f;
    const from={...f},platform=f.platform||f.elements?.find(e=>e.kind==='platform');
    const deck=platform&&{...platform};
    if(from.platform)from.platform=deck;
    for(let i=0;i<=bowWindup;i++){
      if(deck) {
        deck.phase+=deck.rate;
        const x=platformX(deck);
        if(from.platform)from.x+=x-deck.x;
        deck.x=x;
      }
      advanceBody(from,deck,grounded(from));
    }
    return from;
  }
  window.aimGuide=function(f) {
    const guide={points:[],bounces:[],melee:false};
    if(f.system!=='bow')return guide;
    // A confirmed bow smash upgrades the follow-up on the release frame.
    const full=f.drawing && f.id==='jessie' && f.linkTime>1 && f.bind<=1;
    const p=launchRay(releaseOrigin(f),arrowSpeed(full?1:f.charge));
    // A high arc can re-enter from above and still hit a side reflector.
    for(let i=0;i<missiles.arrow.life;i++){
      guide.points.push({x:p.x,y:Math.min(p.y,FLOOR)});
      if(p.spent || (p.y>=FLOOR&&p.vy>=0) || p.x<0 || p.x>640)break;
      const contact=arrowStep(p,f.elements);
      if(contact)guide.bounces.push({...contact,index:i+1});
    }
    return guide;
  };

  // The opponent can see attack animations and projectiles. It sends the
  // same button presses as a human player, with a level-dependent delay.
  class Opponent {
    constructor(level) {
      this.level = level;
      this.skill = (level-1)/5;
      this.command = {};
      this.wait = 17-level*2;
      this.reaction = 0;
      this.chargeTime = 0;
      this.route = '';
      this.rollInput = [];
    }

    // Aim from the observed arc, not the other player's buttons. The same
    // angle limits and release timing as the touch controls apply.
    pitch(me,foe,charge) {
      const speed=arrowSpeed(charge);
      const dx=foe.x-me.x;
      const ticks=Math.min(26,7+Math.max(0,Math.abs(dx)-30)/speed);
      const lead=ticks*(.55+.4*this.skill);
      const targetX=clamp(foe.x+foe.drift*lead,LEFT,RIGHT);
      const targetY=grounded(foe)?foe.y:Math.min(FLOOR,foe.y+foe.vy*lead+.24*lead*lead);
      const distance=Math.max(1,Math.abs(targetX-me.x));
      const pitch=Math.atan2(targetY-me.y,distance);
      const flight=Math.max(0,distance/Math.cos(pitch)-30);
      return pitch-.5*Math.asin(clamp(arrowGravity*flight/(speed*speed),0,1));
    }

    // Ignore hits that have already missed. Respect the active window,
    // lunge distance, and the time it takes a projectile to arrive.
    threat(duel,foe,me,d) {
      const a=foe.action;
      if(a && (Math.abs(foe.y-me.y)<78 || a.def.blinkAt || a.def.rapiers)) {
        const dash=a.def.dash;
        const step=dash && !foe.bind?dash.speed*Math.max(0,dash.end-Math.max(a.time,dash.start)):0;
        for(const hit of a.def.hits) {
          const eta=hit.start-a.time;
          if(eta<=-hit.frames || eta>11)continue;
          if(d<=hit.reach+me.s.width+step || a.def.blinkAt || a.def.blinks)
            return {eta,blade:a.def.greatsword};
        }
      }
      if(foe.rapierStrike>rapier.impact)return {eta:foe.rapierStrike-rapier.impact};
      const approaching=p=>{
        if(p.owner!==foe.side||p.dead||p.launched===false)return false;
        if(p.kind==='phi'&&!p.reflected)
          return p.age>=p.delay && crossing(p,me,10*p.vx,10*p.vy)<=1;
        const dx=me.x-p.x,r=(p.r||14)+me.s.width;
        if(Math.abs(dx)>r && dx*p.vx<=0)return false;
        const eta=Math.max(0,(Math.abs(dx)-r)/(Math.abs(p.vx)||1));
        return eta<=10 && Math.abs(me.y-40-(p.y+eta*p.vy))<40+(p.r||14);
      };
      const p=duel.projectiles.find(approaching)||duel.crates.find(approaching);
      if(p?.kind==='phi'&&!p.reflected)return {projectile:true,eta:10*crossing(p,me,10*p.vx,10*p.vy)};
      if(p)return {projectile:true,eta:(Math.abs(me.x-p.x)-(p.r||14)-me.s.width)/(Math.abs(p.vx)||1)};
    }

    read(duel) {
      const [foe,me] = duel.fighters;
      const k=this.skill, d=Math.abs(foe.x-me.x);
      const dir=foe.x>me.x ? 'right':'left', back=dir==='left' ? 'right':'left';
      const reach=(rapier.active(me)?84:(me.rulerMode?ruler:me.s).light)+foe.s.width;
      const bow=me.system==='bow',orbit=me.system==='orbit';
      const gun=me.gunMode||me.system==='gun'&&!me.rulerMode;
      const ranged=orbit||gun||bow;
      const shooting=me.gunMode||gun&&(me.id==='sample'||me.id==='jiahui');
      const sameLane=Math.abs(foe.y-me.y)<52;
      const skillReady=!me.lLock&&!me.barLocked&&!me.cd&&!me.mute&&!(gun&&me.reload);
      const antiAir=foe.platform && !me.platform;
      const seekingGuardBreak=foe.pose==='guard'&&!orbit&&!me.bind;
      const chain=foe.action?.connected && !foe.gunMode && branches[foe.id].has(foe.route);
      const recovery=foe.action && !chain && foe.action.time>=foe.action.def.length-13;
      const pressure=foe.stun>7||foe.reload>14||recovery;
      const enemySuper=foe.route==='U'||duel.projectiles.some(p=>p.owner===foe.side&&p.move==='ultimate');
      const canSuper=superReady(me)&&!me.mute&&(me.id!=='james'||me.hp>24)&&
        !(enemySuper && foe.system==='orbit' && !orbit);
      const choose=(command,duration)=>{
        this.command=command;
        this.wait=Math.round(duration);
        return command;
      };
      const heavy=frames=>{
        this.chargeTime=Math.min(frames,chargeFrames);
        return choose({heavy:true},1);
      };
      if(me.lassoTime) {
        const interval=Math.round(17-8*k);
        return choose({special:(lassoFrames-me.lassoTime+1)%interval===0},1);
      }
      // A return has its own defensive input even during the parry daze.
      // Decide once per approach, rather than rolling again every frame.
      if(duel.canReturn(me) && !me.previous.parry && !me.returnWindow) {
        const close=p=>incoming(p,me)&&!p.considered&&
          Math.abs(p.x-me.x)<(p.r||14)+me.s.width+Math.max(42,Math.abs(p.vx)*(3+3*k));
        const shot=duel.projectiles.find(close)||duel.crates.find(close);
        if(shot) {
          shot.considered=true;
          if(roll((.41+.48*k)/(1+.15*(shot.returns-1))))return choose({parry:true},1);
        }
      }
      // Stop paying health when hurt or unable to close the distance.
      if(me.beast && (me.hp<=24 || me.beast>180 && d>270))
        return choose({ultimate:!me.beastHeld},1);
      if(me.carry || me.grabbed || me.throwTime || me.grabTime) {
        this.rollInput.length=0;
        this.route='';
        if(!me.carry)return choose({},1);
        const crate=me.carry.kind==='crate';
        const high=crate && (foe.platform||d>300);
        const toward=crate?dir:me.x<320?'left':'right';
        return choose({[toward]:true,interact:me.carry.time>=8,jump:!!high},1);
      }
      if(reloadLocked(me))return choose({},1);
      if(me.disarm && !me.stun && !me.action && !me.charging && !me.pursuit && !canSuper) {
        if(skillReady && grounded(me) && (ranged || d<108))return choose({special:true},1);
        return choose(d<105?{guard:true}:{[dir]:true},3);
      }
      if (me.stun || me.block || me.silence) {
        this.rollInput.length=0;
        this.route='';
        if(me.wallHit && !me.bind && !me.daze && !me.previous.guard &&
            this.wallAttempt!==me.wallHit && Math.abs(me.wallHit.wall.x-me.x)<=Math.abs(me.vx)*4) {
          this.wallAttempt=me.wallHit;
          if(roll(.32+.53*k))return choose({guard:true},1);
        }
        if(me.stun>1||me.block>1)return choose({},1);
        // Don't drop guard between a blocked opener and its likely follow-up.
        if(me.block && d<118 && foe.action && !recovery && roll(.46+.48*k))
          return choose({guard:true},5);
      }
      // A super counter is committed once per cut-in. A failed roll can't
      // be retried each frame, and the other fighter's priority still wins.
      if(foe.route==='U' && foe.action && this.counter!==foe.action && canSuper &&
          duel.canCounter(me,foe)) {
        this.counter=foe.action;
        if(roll(.37+.5*k))return choose({ultimate:true},1);
      }
      if (me.silence) return choose(d<105 ? {guard:true} : {[back]:true},3);
      if (this.rollInput.length) return choose(this.rollInput.shift(),1);
      if (me.route==='M') {
        if (me.action.connected && foe.juggle==='M' && this.lastLink!==me.action) {
          this.lastLink=me.action;
          return choose({jump:roll(.72+.26*k)},1);
        }
        return choose({},1);
      }
      if (me.pursuit==='AJ' && !me.action) return choose({light:true},1);
      if (me.pursuit==='AK' && me.route==='AJ') return choose({heavy:true},1);
      if (me.pursuit==='U' && canSuper) return choose({ultimate:true},1);
      if (--this.reaction<=0) {
        // The Riverfolk spot airborne approaches for the keeper. Check the
        // visible threat sooner, without changing guard or parry rules.
        const lookout=me.riverbound&&!grounded(foe)?2:0;
        this.reaction=Math.round(8-5*k+Math.random()*3)-lookout;
        const danger=!me.stun&&!me.action&&!me.block&&grounded(me)&&this.threat(duel,foe,me,d);
        if(danger && roll(.46+.46*k)) {
          const {blade,projectile,eta}=danger;
          if(me.drawing)return choose({parry:true},1);
          if(blade && !me.charging && !me.bind && roll(.56+.35*k)) {
            const room=back==='left'?me.x-LEFT:RIGHT-me.x;
            if(room>28||eta>=7)return choose({jump:d<95||room<28,[back]:true},14);
          }
          if(!blade && eta<=7 && isParryWeapon(me) && !me.parryCD && !me.previous.parry &&
              roll(.24+.49*k))return choose({parry:true},1);
          if(me.system==='fist' && me.id!=='jiahui' && !me.slipCD && projectile && d>86 && !me.bind &&
              roll(.41+.49*k))return choose({parry:true},1);
          return projectile && d>145 && eta>=4 && !me.bind && !me.charging && roll(.45) ?
            choose({jump:true,[dir]:true},8) : choose({guard:true},clamp(eta+4,4,14));
        }
      }
      if (me.charging) {
        if(!grounded(me)||me.drawFrames>=this.chargeTime)return choose({},1);
        if(me.drawing) {
          if(d<104 && me.drawFrames>=6)return choose({},1);
          return choose({special:true,aim:true,aimAngle:this.pitch(me,foe,me.charge),
            [back]:d<170&&!me.bind},1);
        }
        // Release early rather than charging into a jab.
        if(d<105&&me.drawFrames>=8&&!(me.id==='leo'&&me.linkTime))return choose({},1);
        return choose({heavy:true,[dir]:!shooting && d>reach},1);
      }
      const a=me.action;
      if (a?.follow && me.linkTime && this.follow!==a && a.time>=a.followAt-1) {
        this.follow=a;
        if(roll(.56+.39*k)) {
          if(a.follow==='E' && !me.switchCD && d<128)return choose({switchWeapon:true},1);
          if(a.follow==='L' && skillReady&&(me.id!=='scarlett7'||d<=155))return choose({special:true},1);
          if(a.follow==='K' && (d<103 || (me.id!=='leo'&&me.id!=='lily')))return heavy(me.id==='leo'?23:0);
        }
      }
      // Commit to the next valid branch only after a confirmed hit.
      if (a) {
        if (!me.gunMode && a.connected && branches[me.id].has(me.route) && this.lastLink!==a) {
          this.lastLink=a;
          if (roll(.74+.24*k)) {
            if(!this.route.startsWith(me.route)) {
              const choices=combos[me.id].filter(([keys])=>keys.startsWith(me.route) &&
                (!keys.includes('L')||skillReady));
              this.route=choices.length?choices[Math.floor(Math.random()*choices.length)][0]:'';
            }
            const next=this.route[me.route.length];
            if(next)return choose({[buttons[next]]:true},1);
          }
        }
        return choose({},1+Math.random()*(4-3*k));
      }
      if (--this.wait>0 && !(pressure && d<=reach+6)) return this.command;
      if (!grounded(me)) {
        // Time the descending attack to meet the opponent's head.
        const descending=me.vy>1;
        const landing=me.y+me.vy*9+20;
        return choose({[dir]:d>32,heavy:d<reach+22&&descending&&landing>=foe.y-55},3);
      }
      if(me.id==='leo' && me.linkTime>24 && d<92 && sameLane)return heavy(23);
      const grab=duel.grabTarget(me);
      if(chain && !me.riposte && d<reach+22 && roll(.38+.51*k))
        return choose({guard:true},5);
      const throwChance=(foe.pose==='guard'||foe.charging ? .55:.11)+.32*k;
      if (grab==='fighter' && roll(throwChance) ||
          grab==='crate' && d>115 && d<400 && !pressure && roll(.24+.33*k) ||
          grab==='wall' && d>190 && !me.bind && roll(.21+.32*k))return choose({interact:true},1);
      if (seekingGuardBreak && !me.grabCD && d>48 && d<105 && roll(.4+.44*k))return choose({[dir]:true},4);
      if (me.pad && !me.pad.cd && me.energy<=80 && (d>90||!pressure) && roll(.19+.28*k)) {
        this.rollInput.push({},{},{},{},{},{light:true});
        return choose({light:true},1);
      }
      if(antiAir && !me.bind && d<165 && !(bow&&skillReady&&d>110))
        return choose({jump:true,[dir]:d>28},6);
      if(me.platform && foe.y===FLOOR && !me.bind && !(bow&&skillReady&&d>170))
        return choose({jump:true,guard:true},1);
      if (me.riposte && d<190)return me.id==='pan'&&skillReady&&d>104 ?
        choose({special:true},1):heavy(0);
      if (!pressure && roll(.13-.11*k)) return choose({},4+Math.random()*7);
      if (me.id==='x' && !me.switchCD && !me.parry &&
          (me.gunMode ? d<85||me.reload||me.linkTime : d>230&&!me.reload&&!me.linkTime&&roll(.3)))
        return choose({switchWeapon:true},1);
      if (me.id==='sample' && !me.switchCD && !me.parry &&
          (me.rulerMode ? d>160&&!me.reload : me.reload || d<115&&roll(.85)))
        return choose({switchWeapon:true},1);
      if(me.id==='jiahui'&&!me.wheelTime&&!me.bind&&!me.mountCD&&!me.mute&&
          (me.onFoot?d>180:d<100&&(me.reload||roll(.22))))return choose({parry:true},1);
      if (gun && me.id!=='jiahui' && !me.reload && me.ammo<me.mag && (!me.ammo||me.ammo<=2&&d>240&&roll(.54)))
        return choose({parry:true},1);
      if (gun && me.reload && d>reach+14 && !me.bind && sameLane && !pressure)
        return choose({[back]:d<190,guard:d>=190},5);
      if (me.linkTime) {
        if((orbit||me.id==='nikolaos')&&skillReady&&(me.id!=='scarlett7'||d<=155))return choose({special:true},1);
        if(me.id==='leo' && d<=96)return heavy(23);
        if((me.id==='x'&&!me.gunMode)||me.id==='leoni')return heavy(0);
      }
      if (me.gunMode && !me.reload && sameLane && !canSuper && roll(.78))
        return d<113?heavy(5):choose({light:true},1);
      // Launchers give ranged fighters a way to punish without relying on
      // projectiles to stun. Enter the direction sequence like a player.
      const launcher=me.rulerMode?rulerLauncher:motions[me.id];
      const windup=launcher.start+launcher.guide.short.length*2;
      const advance=foe.pose==='walk'?foe.s.speed*windup*(.7+.24*k):0;
      const launchRange=launcher.def.hits[0].reach+foe.s.width+advance;
      if (d<=launchRange && sameLane && !foe.juggleLock && !foe.wakeup && !foe.parry && !me.bind &&
          roll((ranged && (pressure || advance) ? .56 : canSuper ? .25 : pressure ? .18 : .09)+.28*k)) {
        const {short,key}=launcher.guide;
        for (const digit of short) {
          this.rollInput.push({},digit==='2'?{guard:true}:{[digit==='6'?dir:back]:true});
        }
        this.rollInput.at(-1)[buttons[key]]=true;
        return choose(this.rollInput.shift(),1);
      }
      if(me.id==='scarlett7'&&skillReady&&d<82&&sameLane&&roll(.28+.25*k))
        return choose({special:true},1);
      if (orbit && !me.powerCD && !me.mute &&
          (me.id!=='tony'||d>=90||duel.projectiles.some(p=>p.owner===foe.side)) &&
          roll(.4+.36*k))return choose({parry:true},1);
      const ultInReach=me.id==='zenith' ? d<=240+foe.s.width : me.id==='fei' ? d<260 : me.id==='james' ? d<=supers.james.hits[0].reach+foe.s.width :
        d<165 || !supers[me.id].dash;
      if (canSuper && !enemySuper && ultInReach && (sameLane||orbit||bow||me.id==='yang') && roll(.63+.32*k)) {
        return choose(bow ? {ultimate:true,aim:true,aimAngle:this.pitch(me,foe,.8)} : {ultimate:true},1);
      }
      if(orbit && me.id!=='zoe' && me.id!=='steve' && (foe.pose!=='walk'||d>142) && d<=195 && Math.abs(foe.y-me.y)<36 &&
          (d>reach+4 || foe.pose==='guard') && roll((foe.pose==='guard' ? .52 : .16)+.19*k)) {
        this.route='JJJ';
        return choose({light:true},3);
      }
      if(bow && skillReady && d>reach+32 && (d>190 || !sameLane || pressure || roll(.54+.35*k))) {
        this.chargeTime=d>200 ? Math.round(22+20*k) : 9;
        return choose({special:true,aim:true,aimAngle:this.pitch(me,foe,this.chargeTime/chargeFrames)},1);
      }
      if(orbit&&d>180&&sameLane&&(!skillReady||me.id==='scarlett7'||roll(.35))&&roll(.22+.3*k))
        return heavy(d>300?chargeFrames:14);
      if(me.id==='jessie' && sameLane && d>reach+36 && (!skillReady||roll(.6)))
        return heavy(d>240?chargeFrames:d>160?28:14);
      if(rapier.active(me)&&sameLane&&d<113&&roll(pressure?.65:.3))return heavy(pressure?9:2);
      const rush=me.system==='fist'||me.id==='pan'||me.id==='yang';
      const skillRange=me.onFoot?235:me.id==='lee'&&me.barbell?420:me.id==='scarlett7'?155:me.id==='steve'?217:me.rulerMode?125:me.id==='fei'?214:rush?201:me.id==='leoni'?265:560;
      if (!bow && skillReady && !(gun&&seekingGuardBreak) && d<skillRange &&
          (sameLane||me.id==='x'||me.id==='zoe') && roll((pressure ? .45 : .2)+.33*k))
        return choose({special:true},1);
      if(shooting && !me.reload && !seekingGuardBreak && d>reach+12 && sameLane && roll(.48+.38*k))
        return heavy(d>300?chargeFrames:d>195?Math.round(14+15*k):4);
      if (d<=reach+5 && sameLane) {
        if(!pressure && roll(.09-.06*k))return choose({guard:true},7+Math.random()*6);
        const routes=combos[me.id].filter(([keys])=>(!keys.includes('L')||skillReady) &&
          (keys[0]!=='K'||!shooting||!me.reload));
        this.route=routes.length?routes[Math.floor(Math.random()*routes.length)][0]:'';
        if (this.route[0]==='K')return heavy(0);
        return choose({light:true},1);
      }
      if (d<reach+22 && sameLane && roll(.37+.32*k)) return heavy(3);
      if (d>reach+38 && !me.bind && roll(.11)) return choose({jump:true,[dir]:true},12);
      const closing=me.s.speed+(foe.pose==='walk'?foe.s.speed:0);
      const range=advance && ranged ? launchRange:reach;
      return choose({[dir]:true},clamp((d-range)/closing,2,11));
    }
  }

  const knockbackDecay=.86;
  function advanceBody(f,platform,onGround) {
    f.x+=f.vx+f.drift;
    f.vx=Math.abs(f.vx)<.06?0:f.vx*knockbackDecay;
    const previousY=f.y;
    if(f.platform && (f.vy||!over(f,platform)))f.platform=null;
    f.y+=f.vy;
    let landed=false;
    if (f.y>=FLOOR) {
      landed=!onGround;
      if(landed)f.pursuit='';
      f.y=FLOOR;
      f.thrown=0;
      f.vy=f.drift=0;
    } else if(platform && !onGround && previousY<platform.y && f.y>=platform.y && over(f,platform) &&
        !f.stun && !f.juggleLock && !f.pursuit && !f.action?.airSuper) {
      // One-way deck. Ascending attacks and airborne combos pass through.
      f.platform=platform;
      f.y=platform.y;
      f.vy=f.drift=0;
      landed=true;
    } else if(!f.platform)f.vy+=.48;
    f.x=clamp(f.x,LEFT,RIGHT);
    return landed;
  }

  class Duel {
    // Each stage is symmetric about x=320. Only the luminous strips are
    // interactive. Fighters can move through the floating reflectors.
    static stageElements(stage,moving=false) {
      if(moving && stage>=0 && stage<=6) {
        const elements=Duel.stageElements(stage);
        // [deck height, half-width, travel from centre, peak speed]
        const [height,half,travel,speed]=[
          [84,56,165,1.18],[80,59,182,-1.22],[86,52,144,1.14],
          [82,56,197,-1.15],[85,54,155,1.12],[86,57,179,-1.28],[83,60,201,1.24]
        ][stage];
        elements.push({kind:'platform',x:320,y:FLOOR-height,half,home:320,travel,
          rate:speed/travel,phase:0,dx:0});
        for(const e of elements)if(e.kind!=='mirror'){e.cd=0;e.cdMax=240}
        return elements;
      }
      if(!Number.isInteger(stage)||stage<0||stage>6)return [];
      const [y,half]=[[166,96],[142,95],[158,94],[167,105],[144,86],[122,99],[150,102]][stage];
      const side=x=>({kind:'mirror',vertical:true,x,y:180,half:93});
      const spring=(x,half)=>({kind:'spring',x,y:FLOOR,half});
      const [x,r]=[[144,36],[320,45],[242,37],[89,35],[112,32],[228,39],[172,37]][stage];
      const elements=[{kind:'mirror',x:320,y,half},side(18),side(622),spring(x,r)];
      if(x!==320)elements.push(spring(640-x,r));
      if(stage===4)elements.push(spring(320,40));
      return elements;
    }

    constructor(id1,id2,aiLevel=0,stage=-1) {
      this.stage=stage;
      this.elements=Duel.stageElements(stage);
      this.fighters=[fighter(id1,0),fighter(id2,1)];
      for(const f of this.fighters)f.elements=this.elements;
      this.cpu=aiLevel>0 ? new Opponent(clamp(aiLevel,1,6)):null;
      this.projectiles=[];
      this.crates=[];
      this.events=[];
      this.freeze=0;
      this.winner=null;
    }

    // Apply to fresh fighters before the relay restores a survivor's HP.
    prepareVersus() {
      for (const f of this.fighters) {
        const percent = 120 + (versusBonus[f.id] || 0);
        f.maxHp = Math.round(f.s.hp * percent / 100);
        f.hp = f.maxHp;
      }
    }

    // The campaign and versus screens explicitly opt in. Replays, the
    // practice station and bow drills retain their fixed geometry.
    enablePlatforms() {
      if(this.platform||this.stage<0||this.stage>6)return this;
      this.elements=Duel.stageElements(this.stage,true);
      this.platform=this.elements.find(e=>e.kind==='platform');
      // Two independent breakaway bumpers. Mirror geometry above them stays intact.
      this.walls=[LEFT,RIGHT].map((x,i)=>({x,dir:i?1:-1,cd:0,life:360}));
      this.spawnCrates();
      for(const f of this.fighters) {
        f.elements=this.elements;
        f.platform=null;
        f.pad=this.padUnder(f);
        f.padTimer=f.padTaps=0;
      }
      return this;
    }

    padUnder(f) {
      return f.platform || (f.y===FLOOR && this.elements.find(e=>e.kind==='spring'&&over(f,e))) || null;
    }

    movePlatform() {
      for(const wall of this.walls)if(wall.cd)wall.cd--;
      const p=this.platform;
      p.phase+=p.rate;
      const x=platformX(p);
      p.dx=x-p.x;
      p.x=x;
      for(const e of this.elements)if(e.cd>0)e.cd--;
      for(const f of this.fighters)if(f.platform)f.x+=p.dx;
      for(const shot of this.projectiles)if(shot.platform)shot.x+=p.dx;
    }

    padInput(f,other) {
      // Body separation, hit recoil or an attack dash can carry a rider
      // past the lip, even with no directional input.
      if(f.platform && !over(f,f.platform))f.platform=null;
      const pad=this.padUnder(f),taps=f.padTaps;
      f.padTaps=0;
      if(f.pad!==pad)f.padTimer=0;
      f.pad=pad;
      if(!pad||pad.cd||reloadLocked(f)||f.stun||f.block||f.silence||f.charging||f.pose==='guard'||
          f.carry||f.grabbed||f.throwTime||f.grabTime||
          (f.action&&f.action.name!=='light')) {
        f.padTimer=0;
        return;
      }
      if(!taps) {
        if(f.padTimer)f.padTimer--;
        return;
      }
      if(!f.padTimer&&taps===1) {
        f.padTimer=24;
        return;
      }
      const energy=Math.min(20,100-f.energy),radius=116;
      pad.cd=pad.cdMax;
      f.padTimer=0;
      f.energy+=energy;
      const distance=Math.hypot(f.x-other.x,f.y-other.y);
      // No damage or hitstun. Preserve ongoing combos and armoured moves.
      if(distance<=radius && !other.stun && !other.pursuit && !other.juggleLock &&
          !armored(other)) {
        const push=other.pose==='guard'?1.5:6;
        other.vx+=sign(other.x-f.x)*push*(1-.5*distance/radius);
      }
      this.emit('pulse',f,f.x,f.y,{element:pad,energy,radius});
    }

    emit(type,f,x=f.x,y=f.y-42,extra={}) {
      this.events.push({type,owner:f.side,x,y,face:f.face,move:f.action?.name||'',
        route:f.route,variant:f.variant,...extra});
    }

    spawnCrates() {
      const edge=this.platform?[78,82,82,150,55,82,82][this.stage]:82;
      this.crates=[edge,640-edge].map(home=>({home,x:home,y:FLOOR-14,size:28,state:'ready',
        face:1,owner:-1,age:0,cd:0,cdMax:480,vx:0,vy:0,kind:'crate'}));
    }

    canGrab(f) {
      return this.winner===null && f.hp && !reloadLocked(f) && grounded(f) && !f.action && !f.stun &&
        !f.block && !f.parry && !f.bind && !f.silence && !f.charging && !f.pursuit &&
        !f.carry && !f.grabbed && !f.throwTime && !f.grabTime && !f.grabCD;
    }

    nearCrate(f) {
      if(f.y===FLOOR)return this.crates.find(c=>c.state==='ready' && Math.abs(f.x-c.x)<=44);
    }

    grabTarget(f) {
      if(!this.canGrab(f))return '';
      const t=this.fighters[1-f.side];
      // Guard loses to a grab. An active attack, parry or regular
      // hitstun cannot be cancelled into a guaranteed throw.
      if(t.hp && !t.bookTime && grounded(t) && f.y===t.y && Math.abs(f.x-t.x)<=48 && !t.action &&
          !t.parry && !t.block && !t.grabbed && !t.wakeup && !t.juggleLock &&
          (!t.stun || t.daze))return 'fighter';
      if(this.nearCrate(f))return 'crate';
      if(f.y===FLOOR && this.walls?.some(w=>Math.abs(w.x-f.x)<=29))return 'wall';
      return '';
    }

    // Only a confirmed, unblocked impact can arm a wall. Normal movement
    // and pushes from pads don't count. One trip per hit, never per tick.
    armWall(t,f,move,route,p) {
      t.wallHit=null;
      if(!this.walls || t.juggleLock || t.hauled || t.parryDaze || !t.stun ||
          !(move==='heavy'||route==='G'||p?.reflected) || Math.abs(t.vx)<5)return;
      const wall=this.walls[t.vx>0?1:0];
      if(wall.cd || Math.abs(t.x-wall.x)>Math.abs(t.vx)/(1-knockbackDecay))return;
      t.wallHit={wall,owner:f.side,tech:0};
    }

    resolveWall(t) {
      const hit=t.wallHit;
      if(!hit)return;
      const {wall,owner}=hit,dir=wall.dir,f=this.fighters[owner];
      if(!t.stun||wall.cd||t.grabbed||t.hauled||t.juggleLock||t.vx*dir<=0){
        t.wallHit=null;return;
      }
      if(Math.abs(t.x-wall.x)>1){
        if(hit.tech)hit.tech--;
        return;
      }
      t.wallHit=null;
      const tech=!!hit.tech&&!t.daze&&!t.bind;
      t.platform=null;t.thrown=0;t.wakeup=t.starterLock=0;
      t.drift=0;
      if(tech) {
        t.guardTap=t.stun=t.stunMax=0;
        t.vx=-dir*8;t.vy=-4;t.pose='jump';
        this.emit('wallTech',t,t.x,t.y-32,{face:dir});
        this.freeze=Math.max(this.freeze,3);
        return;
      }
      const damage=wheelDamage(t,this.stage===2?9:5);
      wall.cd=wall.life;
      this.lifeTap(f,Math.min(t.hp,damage));
      t.hp=Math.max(0,t.hp-damage);
      t.vx=-dir*(this.stage===3?18:9);
      t.vy=t.y<225?1:this.stage===1?-7.6:-4.2;
      t.stun=t.stunMax=Math.max(t.stun,this.stage===5?29:19);
      if(this.stage===0)f.energy=Math.min(100,f.energy+12);
      if(this.stage===4)f.cd=Math.max(0,f.cd-120);
      if(this.stage===6){
        f.parryCD=f.slipCD=f.powerCD=f.reload=0;
        f.ammo=f.mag;
      }
      f.combo++;f.comboTimer=50;
      this.emit('wallCrash',f,t.x,t.y-34,{stage:this.stage,face:dir,target:t.side,damage});
      this.freeze=Math.max(this.freeze,7);
    }

    clearHands(f) {
      this.cancelCharge(f);
      f.queue.length=f.dirs.length=0;
      f.jumpTap=f.guardTap=f.switchTap=f.parryTap=f.padTaps=f.padTimer=0;
      f.aim=f.charge=f.grabTime=f.throwTime=f.progress=0;
      f.drawing=f.aiming=f.aimUp=f.aimDown=false;
      f.pending=null;
      f.route=f.variant='';
      f.vx=f.vy=f.drift=0;
    }

    interactions() {
      // Resolve both edges against the same snapshot, including hitstop
      // buffers. Simultaneous grabs bounce apart regardless of player order.
      const wants=this.fighters.map(f=>f.interactTap && this.grabTarget(f));
      const [a,b]=this.fighters;
      let clash=wants[0]==='fighter' && wants[1]==='fighter';
      if(wants[0]==='crate' && wants[1]==='crate' && this.nearCrate(a)===this.nearCrate(b)) {
        const x=this.nearCrate(a).x,diff=Math.abs(x-a.x)-Math.abs(x-b.x);
        if(!diff)clash=true;
        else wants[diff>0?0:1]='';
      }
      for(const f of this.fighters) {
        const tap=f.interactTap;
        f.interactTap=null;
        if(!tap)continue;
        if(f.carry) {
          f.carry.release=tap;
          continue;
        }
        if(!this.canGrab(f))continue;
        const t=this.fighters[1-f.side],kind=wants[f.side];
        this.clearHands(f);
        f.face=sign(t.x-f.x);
        if(kind==='wall'){
          const dir=f.x<320?1:-1;
          f.y=FLOOR-1;f.vx=dir*15;f.drift=dir*4;f.vy=-8.5;
          f.pose='jump';f.grabCD=32;
          this.emit('vault',f,f.x,FLOOR-4,{face:dir});
          continue;
        }
        const box=kind==='crate'?this.nearCrate(f):null;
        if(clash||!kind||(kind==='crate'&&!box)) {
          f.grabTime=12;
          f.grabCD=18;
          if(clash)f.vx=-2.4*f.face;
          continue;
        }
        if(box) {
          if(box.x!==f.x)f.face=sign(box.x-f.x);
          box.state='held';
          box.owner=f.side;
          box.age=0;
        } else {
          if(t.carry)this.drop(t);
          this.cancelReload(t);
          this.clearHands(t);
          t.stun=t.daze=t.parryDaze=0;
          t.grabbed=true;
          t.platform=null;
          t.pose='grabbed';
        }
        f.carry={kind,time:-1,limit:box?96:40,box,offset:(box||t).x-f.x};
        f.pose='carry';
        this.emit('grab',f,(box||t).x,box?box.y:t.y-46,{kind});
      }
    }

    drop(f) {
      const {kind,box}=f.carry,t=this.fighters[1-f.side];
      f.carry=null;
      f.pose='idle';
      f.progress=0;
      f.grabCD=28;
      this.emit('drop',f,(box||t).x,box?box.y:t.y-42,{kind});
      if(box)this.shatter(box);
      else {
        t.grabbed=false;
        t.pose='jump';
        t.vy=1;
        t.wakeup=16;
      }
    }

    hold(f,t,contacts) {
      const c=f.carry,{kind,box}=c;
      if(f.stun || f.bind || f.silence || !grounded(f))return this.drop(f);
      const age=++c.time;
      const dir=c.release?.dir ?? (Number(!!f.held.right)-Number(!!f.held.left));
      f.progress=Math.min(1,age/6);
      const lift=(1-Math.cos(Math.PI*f.progress))*.5;
      c.walk=age>6 && !!dir;
      if(age===6 && box)f.face=sign(t.x-f.x);
      if(age>=6 && dir)f.face=dir;
      if(c.walk)f.x+=dir*f.s.speed*(box ? .52 : .32);
      // Allow a side switch against the wall and keep the carrier on
      // the moving deck. The captive is free to hang beyond its edge.
      if(f.platform)f.x=clamp(f.x,f.platform.x-f.platform.half+1,f.platform.x+f.platform.half-1);
      const span=box?14:36;
      f.x=clamp(f.x,LEFT+(f.face<0?span:0),RIGHT-(f.face>0?span:0));
      const held=box||t;
      held.x=f.x+c.offset*(1-lift)+f.face*(box?27:36)*lift;
      held.y=f.y-(box?14+50*lift:16*lift);
      held.face=box?f.face:-f.face;
      if(!box)t.progress=f.progress;
      if(age<6 || (!c.release && age<c.limit))return;
      const pitch=c.release?.pitch ?? (f.held.jump?-1:f.held.guard||f.held.down?1:0);
      f.carry=null;
      f.throwPitch=pitch;
      f.thrownKind=kind;
      f.throwTime=14;
      f.grabCD=box?40:66;
      f.pose='throw';
      f.progress=0;
      const x=held.x,y=box?held.y:held.y-43,face=f.face;
      this.emit('throw',f,x,y,{kind,pitch});
      if(box) {
        box.state='flying';
        box.age=0;
        box.vx=face*[8,11,12][pitch+1];
        box.vy=[-8,-1.2,3.8][pitch+1];
        beginFlight(box,f);
      } else {
        t.grabbed=false;
        const power={damage:11,push:[6,14,8][pitch+1],lift:[8,4.6,-3][pitch+1],stun:22};
        contacts.push({f,target:t,power,face,move:'throw',route:'G',x,y,p:{kind,x,y}});
      }
    }

    shatter(box) {
      this.emit('shatter',this.fighters[box.owner],box.x,box.y,{kind:'crate',face:box.face});
      box.state='cooldown';
      box.cd=box.cdMax;
      box.age=0;
      box.x=box.home;
      box.y=FLOOR-14;
      box.vx=box.vy=0;
      box.owner=-1;
      box.history=box.path=box.origin=box.item=null;
      box.returns=box.cursor=box.direction=0;
      box.speedScale=1;
      box.baseDamage=undefined;
      box.reflected=false;
      box.originalOwner=-1;
    }

    moveCrates(contacts) {
      for(const box of this.crates) {
        box.age++;
        if(box.state==='cooldown' && !--box.cd) {
          box.state='ready';
          box.age=0;
        }
        if(box.state!=='flying')continue;
        if(box.reflected) {
          if(!this.retrace(box,contacts))this.shatter(box);
          continue;
        }
        const {x,y,face,owner}=box,t=this.fighters[1-owner];
        if(!this.protected(t,'G') && Math.abs(x-t.x)<=t.s.width+14 &&
            y+14>=t.y-74 && y-14<=t.y) {
          const power={damage:12,push:7,lift:3,stun:18};
          contacts.push({f:this.fighters[owner],target:t,power,face,move:'throw',route:'G',
            x,y,p:box});
          continue;
        }
        remember(box);
        box.x+=box.vx;
        box.y+=box.vy;
        box.vy+=.24;
        if(box.x<=14 || box.x>=626 || box.y>=FLOOR-14)this.shatter(box);
      }
    }

    canReturn(f) {
      return this.winner===null && canRally(f) &&
        (this.projectiles.some(p=>incoming(p,f))||this.crates.some(p=>incoming(p,f)));
    }

    // Record rising edges even during hitstop. An ordered queue lets the
    // player enter JJK quickly instead of pressing on individual hit frames.
    input(f,keys={}) {
      f.clock++;
      // Swap at the input boundary, before combo, charge and motion capture.
      // Both players and the CPU use the same input path; never edit a network pad.
      // Keep the raw edge separate from the attack queue. An active
      // transformation can be switched off even in hitstop or a grab.
      if(f.id==='james') {
        const down=!!keys.ultimate;
        if(f.beast && down && !f.beastHeld)f.endBeast=true;
        if(down && (f.beast||f.beastHeld))keys={...keys,ultimate:false};
        f.beastHeld=down;
      }
      if(keys.interact && !f.previous.interact && (f.carry||this.canGrab(f))) {
        f.interactTap={dir:Number(!!keys.right)-Number(!!keys.left),
          pitch:keys.jump?-1:keys.guard||keys.down?1:0};
      }
      f.previous.interact=!!keys.interact;
      // Keep a tap through hitstop, but never fall automatically on landing.
      if(f.platform && keys.drop && !f.previous.drop)f.dropTap=true;
      f.previous.drop=!!keys.drop;
      if(f.carry||f.grabbed||f.hauled||(f.action?.haul&&!f.action.haul.done)||
          f.throwTime||f.grabTime||f.interactTap) {
        // During a lift, directional inputs steer the throw only. Don't
        // replay jump, attack or command inputs when control returns.
        for(const key of ['jump','guard','parry','switchWeapon','light','heavy','special','ultimate'])
          f.previous[key]=!!keys[key];
        f.held={left:keys.left,right:keys.right,jump:keys.jump,guard:keys.guard,down:keys.down,
          interact:keys.interact};
        return;
      }
      if(!keys.heavy)f.heavyCancel=false;
      if(!keys.special)f.drawCancel=false;
      if(f.drawing&&(f.silence||f.mute||f.lLock))this.cancelCharge(f);
      if(f.drawCancel||f.lLock)keys={...keys,special:false};
      if(f.disarm)keys={...keys,light:false,heavy:false};
      if(f.silence)keys={...keys,light:false,heavy:false,special:false,ultimate:false};
      if(f.mute||f.barLocked)keys={...keys,special:false,ultimate:false};
      if(f.lassoTime||f.lassoPull){
        // Read fresh L edges from the common local, touch and network pad.
        // Hitstop can buffer taps but a held skill never reels automatically.
        if(f.lassoTime && keys.special && !f.previous.special && f.lassoTaps<3)f.lassoTaps++;
        f.previous.special=!!keys.special;
        f.held={};
        return;
      }
      if((f.mute||f.silence)&&f.system==='orbit'&&!this.canReturn(f))keys={...keys,parry:false};
      if(f.heavyCancel)keys={...keys,heavy:false};
      // Keep a release through hitstop, including a very quick re-press.
      if(f.charging && !(f.drawing?keys.special:keys.heavy))f.releaseHeavy=true;
      const pulling=f.system==='bow' && keys.special && !f.cd && !f.action && !f.pursuit;
      // Finish a real 236L before the draw takes ownership of up/down.
      const launcher=pulling && !f.charging && !keys.aim && checkDirection(f,keys);
      const aiming=f.system==='bow'&&!(f.id==='jessie' && !f.drawing && (keys.heavy||f.route==='K'))&&!launcher&&!!(keys.aim||f.drawing||pulling);
      // If the aim key comes up first, wait for the thumb to leave the
      // direction before interpreting it as a fresh jump or guard.
      f.aimUp=!!keys.jump && (aiming||f.aimUp);
      f.aimDown=!!(keys.guard||keys.down) && (aiming||f.aimDown);
      if (aiming) {
        // Aim controls never enter the motion history or buffer a jump.
        f.jumpTap=f.guardTap=0;
        f.dirs.length=0;
        f.lastDir=5;
        const pitch=Number(f.aimDown)-Number(f.aimUp);
        keys={...keys,aim:true,pitch,jump:false,guard:false,down:false};
      } else if(f.aimUp||f.aimDown) {
        keys={...keys,jump:!f.aimUp&&keys.jump,guard:!f.aimDown&&keys.guard,down:!f.aimDown&&keys.down};
      }
      const command=launcher||(!aiming && checkDirection(f,keys));
      if(this.platform && !command && keys.light && !f.previous.light && !f.stun && !f.block && this.padUnder(f))
        f.padTaps++;
      if (command) {
        f.pending=command;
        f.guardTap=f.jumpTap=0;
      }
      for (const letter of order) {
        const key=buttons[letter];
        if (!command && keys[key] && !f.previous[key] && f.queue.length<4) {
          f.queue.push({letter,ttl:f.queue.length || f.action ? 25:14});
        }
        f.previous[key]=!!keys[key];
      }
      // control() discards this tap if still bound after ticking the timers.
      if (keys.jump&&!f.previous.jump) f.jumpTap=f.route==='M'?16:9;
      if (!command && keys.guard&&!f.previous.guard) f.guardTap=7;
      if(f.wallHit && keys.guard&&!f.previous.guard)f.wallHit.tech=8;
      if (keys.parry&&!f.previous.parry) {
        if(this.canReturn(f)) {
          // Only arm the specific objects already coming back. A return
          // during daze must never enable a general parry or a weapon skill.
          for(const p of this.projectiles)if(incoming(p,f))p.countering=true;
          for(const box of this.crates)if(incoming(box,f))box.countering=true;
          f.returnTap=true;
          f.parryTap=0;
        } else f.parryTap=7;
      }
      f.previous.parry=!!keys.parry;
      if (keys.switchWeapon && !f.previous.switchWeapon) f.switchTap=8;
      f.previous.switchWeapon=!!keys.switchWeapon;
      f.previous.jump=!!keys.jump;
      f.previous.guard=!!keys.guard;
      f.held=keys;
    }

    closeArm(f) {
      const t=this.fighters[1-f.side];
      return f.id==='jiahui'&&!f.onFoot&&Math.abs(f.x-t.x)<=72&&Math.abs(f.y-t.y)<56;
    }

    available(f,letter,prefix) {
      if ((letter==='U'||letter==='L') && (f.mute||f.barLocked||f.silence))return false;
      if (reloadLocked(f) || f.disarm&&(letter==='J'||letter==='K'))return false;
      if (letter==='U' && (!superReady(f) || !grounded(f))) return false;
      if (letter==='L' && (f.lLock || f.barLocked || f.cd ||
          !grounded(f)&&f.system!=='bow'&&f.id!=='zenith')) return false;
      const meleeHeavy=f.wheelTime||this.closeArm(f)||f.id==='leo'||f.id==='nikolaos'&&grounded(f);
      if (f.reload && !f.rulerMode && !prefix && (!meleeHeavy && letter==='K' && f.system==='gun' ||
          f.gunMode && (letter==='J'||letter==='K'))) return false;
      if (!prefix || letter==='U'||letter==='L'&&f.barbell) return true;
      const route=prefix+letter;
      if (branches[f.id].has(route)||route==='JJJ') return true;
      if (f.rulerMode) return !!ruler.finishers[route];
      const end=combos[f.id].find(c=>c[0]===route);
      return end && (!end[3].ammo || f.ammo>=end[3].ammo);
    }

    pick(f,prefix='',held=true) {
      // Consume valid taps in order. A button for a later step stays in
      // the queue through the cancel window even if a key has been released.
      for (let i=0;i<f.queue.length;i++) {
        const {letter}=f.queue[i];
        if (!this.available(f,letter,prefix)) continue;
        f.queue.splice(i,1);
        return letter;
      }
      if (held && !f.held.guard) {
        return order.find(k=>f.held[buttons[k]] && !(k==='L'&&f.barbell) && this.available(f,k,prefix));
      }
    }

    linkEvent(f,x=f.x+f.face*25,y=f.y-42,face=f.face) {
      this.emit('link',f,x,y,{id:f.id,face,target:1-f.side,name:links[f.id].name[0]});
    }

    // Only a clean hit arms a cancel. A late projectile may open the
    // follow-up window, but can never cancel an unrelated action.
    linkHit(f,t,a,route,p,power,x,y,face) {
      const id=f.id;
      if(id==='jiahui'&&route==='JJK'&&a.confirmed&&!a.paid){
        a.paid=true;
        this.linkEvent(f,x,y,face);
        return;
      }
      if(a.linked) {
        if(a.paid)return;
        if(id==='tony') {
          const amount=Math.min(f.maxHp-f.hp,a.def.spend*2);
          f.hp+=amount;
          this.emit('heal',f,f.x,f.y-8,{amount});
        } else if(id==='leo' && !p && a.def.mine) {
          // This is the confirmed headbutt, not the initial rifle volley.
          this.fire(f,t,shot(12,'trap',10,{push:6,lift:6,stun:26}),a);
        } else if(id==='yang' && t.bind) {
          if(a.hitIndex!==a.def.hits.length-1)return;
          t.bind=0;
        } else if(id!=='sample')return;
        a.paid=true;
        this.linkEvent(f,x,y,face);
        return;
      }
      if(id==='james' && f.beast && route==='L') {
        f.beastPause=60;
        this.linkEvent(f,x,y,face);
        return;
      }
      if(a.follow)return;
      if(route==='P') {
        if(id==='steve'||(id==='zoe'&&!t.bind))return;
        a.follow='L';
      } else if(route==='K') {
        if(id==='sample' && p?.kind==='bullet' && !f.rulerMode)a.follow='E';
        if(id==='jessie'||(id==='nikolaos'&&a.def.variant==='knee'))a.follow='L';
      } else if(route==='J' && id==='x' && a.def.gunMode && f.gunMode) {
        a.follow='E';
      } else if(route==='L') {
        if(id==='steve' && p?.kind==='shaker' && p.returning)a.follow='K';
        if(id==='zenith' && !f.twinStaff && p?.kind==='laserKnife')a.follow='K';
        if(id==='fei' && a.tether && a.hitIndex===1)a.follow='K';
        if(id==='leoni') {
          if(p?.kind==='chicken')a.chicken=true;
          if(p?.kind==='salamander')a.fish=true;
          if(a.chicken && a.fish)a.follow='K';
        }
        if(id==='river'||id==='lily'||id==='leo'&&p?.kind==='bullet'||(id==='yang'&&power.bind&&t.bind))a.follow='K';
      }
      if(!a.follow)return;
      const duration=id==='yang'?60:id==='seer'?120:90;
      // A second clean starter cannot promise a follow-up that is on
      // cooldown for the entire window.
      if(a.follow==='L' && f.cd>=duration) {
        a.follow='';
        return;
      }
      f.linkTime=duration;
      a.followAt=Math.max(a.time+3,(a.def.shots.at(-1)?.start||0)+1);
    }

    // Only standalone J/K/L definitions built for this input are changed.
    // Never append attacks to shared finisher, power or ultimate templates.
    linkAttack(f) {
      const {id,route,action:a}=f,def=a.def,t=this.fighters[1-f.side];
      if(route==='L' && id==='pan' && f.riposte) {
        f.riposte=0;
        def.shots.push(shot(12,'rift',6,{limit:1,speed:13,push:7,lift:4,stun:18}));
      } else if(route==='L' && id==='lee' && f.flurry>=3 && def.variant==='catchBar') {
        f.flurry-=3;
        def.armorTo=16;
      } else if(!f.linkTime)return;
      else if(route==='L' && id==='zoe' && t.bind) {
        def.distance=42;
        def.shots.push(shot(15,'star',5,{r:10,speed:11,stun:12,push:2,lift:0}));
      } else if(route==='K' && id==='river' && grounded(f)) {
        def.shots.push(shot(12,'ball',6,{speed:14,r:18,push:6,lift:3,stun:15}));
      } else if(route==='J' && id==='sample' && f.rulerMode) {
        def.dash=dash(1,5,6);
      } else if(route==='L' && id==='jessie' && !f.bind) {
        // A tap preserves the classic cross-up. Aimed shots always start
        // at the previewed position, never behind the opponent.
        if(a.charge===0&&!f.aim)Object.assign(def,{blinkAt:3,distance:83,behind:true});
        def.shots[0].charge=1;
        def.shots[0].damage=19;
      } else if(route==='L' && id==='nikolaos') {
        f.ammo=Math.min(f.mag,f.ammo+3);
        f.reload=0;
        def.shots.unshift(shot(5,'shell',4,{speed:9,push:.6,lift:0,stun:14}));
      } else if(route==='L' && id==='scarlett7') {
        def.shots.push(shot(15,'star',6,{effect:'orbit',offset:68*f.face,push:1,lift:0,stun:14}));
      } else if(route==='K' && id==='x' && !f.bind && grounded(f) && def.variant==='cleave') {
        def.blinkAt=9;
        def.distance=58;
      } else if(route==='K' && id==='yang' && grounded(f) && t.bind) {
        def.dash=dash(1,def.hits[0].start,9);
      } else if(route==='K' && id==='steve') {
        def.shots=cannon(f,9).shots;
        for(const drop of def.shots){
          drop.damage*=1+heavyBonus*a.charge;
          drop.charge=a.charge;
        }
      } else if(route==='K' && id==='zenith' && grounded(f) && def.variant==='poleThrust') {
        def.hits[0].reach=f.s.heavy+38;
        def.dash=dash(2,12,4);
      } else if(route==='K' && id==='fei' && grounded(f) && !f.bind && def.variant==='hookHeavy') {
        def.dash=dash(2,11,4);
        def.hits[0].reach+=14;
      } else if(route==='K' && id==='leoni' && grounded(f) && !f.bind && def.variant==='sweep') {
        def.blinkAt=5;
        def.behind=true;
        def.distance=42;
      } else if(route==='K' && id==='lily' && grounded(f)) {
        def.dash=dash(1,def.hits[0].start,8);
        def.hits[0].reach+=12;
        def.hits[0].damage+=4;
      } else if(route==='K' && id==='leo' && f.charge>=.5 && grounded(f)) {
        def.mine=true;
      } else if(route!=='L'||!(id==='tony'||id==='seer'))return;
      a.linked=true;
      f.linkTime=0;
      if(!['sample','yang','tony','seer','leo'].includes(id))this.linkEvent(f);
    }

    launch(f,route,def,airSuper=false) {
      const key=route.at(-1);
      if(def.variant==='buddhaSpin') {
        const foe=this.fighters[1-f.side];
        f.goldSlam={age:0,x:foe.x,y:foe.y};
        f.wheelTime=360;
        f.wheelRemainder=2;
      }
      // Preserve the launcher and dedicated scissor skill. Adapt the named
      // finishers as well, so their range still follows the opening thrust.
      if(rapier.active(f)&&/^[JK]/.test(route)&&!def.fencing)
        def={...def,fencing:true,hits:def.hits.map(h=>({...h,reach:h.reach+24}))};
      // Only grow contact arcs. Projectiles keep their authored spawn and range.
      if(f.system==='orbit' && /^[JK]/.test(route) && def.hits.length)
        def={...def,arcReach:true,hits:def.hits.map(h=>({...h,reach:h.reach+12}))};
      // Step with a committed orbit finisher to follow the opening volleys.
      if(f.system==='orbit'&&f.id!=='steve'&&route==='JJK'&&def.hits.length&&!def.dash)
        def={...def,dash:dash(1,5,3)};
      // Skills draw X's blade even with the pistol selected. Detached rifts
      // use projectile collision and never inherit this flag from their cast.
      if(f.id==='x' && def.hits.length)def={...def,greatsword:true,unparryable:true};
      if(route!=='K' && def.variant!=='plunge' && !(route==='L'&&f.system==='bow')) {
        this.cancelCharge(f);
        f.charge=0;
      }
      if (key==='L' && def.variant!=='catchBar' && def.variant!=='throwBar') {
        // Only the standalone knife has a long cooldown. Staff finishers
        // ending in L still use the standard skill timer.
        f.cd=f.cdMax=def.cooldown??210;
      }
      if (key==='U') f.energy=0;
      if (route==='K' && f.riposte) f.riposte=0;
      f.charging=f.drawing=f.aiming=f.releaseHeavy=false;
      f.drawFrames=0;
      if (['M','AJ','AK','Q','P'].includes(route) || (route==='U'&&f.system!=='bow') ||
          (f.system==='bow'&&!def.shots.length))f.aim=0;
      const name=buttons[key]||'special';
      // Carry hit confirmation along the actual button string, never
      // from an unrelated attack, a blocked opener or an assist.
      const confirmed=route.length>1 && route.slice(0,-1)===f.route && f.action?.landed && f.action.confirmed;
      f.action={def,name,time:0,confirmed:route.length===1||!!confirmed,connected:false,hitIndex:-1,hitTime:-1,airSuper,charge:f.charge};
      if(f.goldTime&&/^(J|JJ|JJJ|K)$/.test(route))f.action.gold=true;
      if(def.fencing)f.action.hand=f.rapierHand*=-1;
      // Stretch the key poses locally. Other fighters, cooldowns, guests
      // and the six-second dual wield all keep the regular 60 Hz clock.
      if((f.id==='fei'||f.id==='zenith') && !['M','AJ','AK'].includes(route)){
        f.action.cadence=route==='L'||route==='U'?4:6;
        f.action.elapsed=0;
      }
      // Sample the footing at startup. Landing during a jump attack cannot
      // turn it into a grounded opener. X's L draws steel even in pistol mode.
      if(f.system==='blade' && grounded(f) && def.hits.length && bladeOpeners[route])
        f.action.bladeBonus=bladeOpeners[def.variant==='twinSpin'?'J':route];
      f.variant=def.variant;
      f.route=route;
      if(route==='J'||route==='K'||route==='L')this.linkAttack(f);
      if(key==='L' && (powers[f.id]||f.id==='jessie'||f.id==='nikolaos'))f.linkTime=0;
      if (branches[f.id].has(route)) {
        for(const key of f.queue) key.ttl=Math.max(16,key.ttl);
      }
      f.pose=name;
      f.progress=0;
      f.parry=0;
      f.wakeup=0;
      this.emit('attack',f,f.x,f.y-42,{airSuper,charge:f.charge,greatsword:def.greatsword});
    }

    canLink(f) {
      const a=f.action;
      // Wait for the last rapid jab or shot before starting the next move.
      return a.def.variant!=='twinSpin' && !a.def.gunMode && a.connected && branches[f.id].has(f.route) && a.time-a.hitTime>=3 &&
        (!['rapid','flurry'].includes(a.def.variant)||a.hitIndex===a.def.hits.length-1) &&
        (!a.def.shots.length||a.time>a.def.shots.at(-1).start);
    }

    // The cut-in prompt is for an immediate response, not for a tap that
    // might remain in the queue until a jump, throw or attack ends.
    canCounter(f,other) {
      if(other.system==='orbit' && f.system!=='orbit')return false;
      if(!this.available(f,'U') || f.silence || f.mute || f.stun || f.block || f.grabbed || f.carry ||
         f.grabTime || f.throwTime || f.charging || f.pending || f.queue.length>=4)return false;
      return f.action?this.canLink(f):!(f.held.guard || f.guardTap || f.parry || f.jumpTap);
    }

    // Resolve both committed inputs together, before either gets a hitbox.
    // An orbit super outranks other systems. Within a tier the counter wins.
    resolveSupers(a,b) {
      const first=a.route==='U' && a.action?.time===0;
      const second=b.route==='U' && b.action?.time===0;
      if(!first&&!second)return;
      const active=f=>f.action?.name==='ultimate' && !(f.bar?.age>=0) || this.projectiles.some(p=>p.owner===f.side && p.move==='ultimate');
      if(!active(a)||!active(b))return;
      const tier=Number(a.system==='orbit')-Number(b.system==='orbit');
      const result=tier || Number(first)-Number(second);
      if(result<=0)this.interrupt(a,b,!result);
      if(result>=0)this.interrupt(b,a,!result);
      this.freeze=Math.max(this.freeze,5);
    }

    interrupt(f,other,tie) {
      const casting=f.route==='U' && !!f.action;
      const duration=casting?12:0;
      // A shot still in flight can be cancelled after recovery. Never
      // cancel the owner's next action, a reflected shot or a prior trap.
      this.projectiles=this.projectiles.filter(p=>p.owner!==f.side || p.move!=='ultimate');
      this.events=this.events.filter(e=>e.owner!==f.side || e.type!=='attack' || e.route!=='U');
      if(other.juggle==='U') {
        other.juggle='';
        other.juggleLock=0;
        other.stun=Math.min(other.stun,12);
      }
      if(f.wheelTime)this.endWheels(f);
      if(casting)this.stagger(f,duration,0);
      this.emit('interrupt',f,f.x,f.y-42,
        {attacker:other.side,tie,duration,route:'U',move:'ultimate'});
    }

    cancelCharge(f) {
      if(!f.charging)return;
      if(f.drawing)f.drawCancel=!!f.held.special;
      else f.heavyCancel=!!f.held.heavy;
      f.charging=f.drawing=f.aiming=f.releaseHeavy=false;
      f.aim=f.drawFrames=f.charge=f.progress=0;
      f.pose=grounded(f)?'idle':'jump';
      f.route=f.variant='';
    }

    release(f) {
      // Resolve equipment, airborne moves and ammo at release, not on
      // button-down. normal() creates a fresh move for this attack only.
      if(f.drawing) {
        if(!this.available(f,'L','')||f.silence||f.mute)return this.cancelCharge(f);
        return this.launch(f,'L',arrowSkill(f));
      }
      if(!this.available(f,'K',''))return this.cancelCharge(f);
      if(!grounded(f) && isParryWeapon(f))return this.launch(f,'AK',plunge(f));
      if(f.id==='jessie')f.aim=0;
      const foe=this.fighters[1-f.side];
      const cannon=f.id==='jiahui'&&!f.onFoot&&!f.wheelTime&&f.charge===1;
      const bash=!f.wheelTime&&!cannon&&this.closeArm(f);
      if(f.id==='jiahui'&&!f.onFoot&&!f.wheelTime&&!f.ammo&&!bash){
        this.cancelCharge(f);
        return this.reload(f);
      }
      if(cannon)return this.launch(f,'K',move('discCannon',34,[],{ammo:1,shots:[
        shot(9,'blast',20,{effect:'discCannon',charge:1,speed:20,r:19,push:4,lift:0,stun:60})
      ]}));
      const upper=f.id==='zoe'&&Math.abs(foe.x-f.x)<=68;
      const def=bash?move('armBash',26,[hit(8,72,12,7,4,22)]):upper?move('gravityUpper',28,[hit(7,64,13,5,8.8,27,4)]):normal(f,'K');
      const scale=1+heavyBonus*f.charge;
      for(const hit of def.hits)hit.damage*=scale;
      // The last frame upgrades the arm swing to a 20-point cannon.
      if(bash)def.hits[0].damage=Math.min(19,def.hits[0].damage);
      for(const shot of def.shots) {
        shot.damage*=scale;
        shot.charge=f.charge;
      }
      this.launch(f,'K',def);
    }

    start(f,key,prefix='') {
      const route=key==='U'?'U':f.barbell&&key==='L'?'L':prefix+key;
      // A last-round automatic reload may have been interrupted. Pulling
      // the trigger again starts a fresh one, without consuming a skill.
      if(!prefix && !f.ammo && !f.rulerMode &&
          (f.gunMode && (key==='J'||key==='K') || f.id==='leo' && key==='L' ||
           key==='K' && (f.id==='sample'||f.id==='nikolaos'&&!grounded(f)))) {
        this.reload(f);
        return;
      }
      // A standalone heavy or bow skill waits for release. Buffered
      // combo finishers keep their original timing.
      if(f.twinStaff && (key==='J'||key==='K'&&grounded(f))) {
        // Both buttons use the same immediate double swing. A fresh
        // input cannot cancel the recovery into another stun loop.
        return this.launch(f,route,normal(f,key));
      }
      if (route==='K'||route==='L'&&f.system==='bow') {
        f.drawFrames=0;
        f.charge=0;
        f.drawing=f.aiming=route==='L';
        if(!f.held[buttons[route]])return this.release(f);
        f.charging=true;
        f.pose=buttons[route];
        f.route=route;
        f.variant=f.drawing?'draw':'charge';
        f.progress=.05;
        return;
      }
      let def;
      const finisher=combos[f.id].find(c=>c[0]===route);
      if(finisher&&f.wheelTime&&key!=='L')def=wheelStrike(route);
      else if(finisher&&f.onFoot&&key==='L')def=lasso();
      else if (f.rulerMode && (finisher||route==='L')) def=finisher?ruler.finishers[route][2]:ruler.special;
      else if (finisher) def=typeof finisher[3]==='function'?finisher[3](f):finisher[3];
      else if (key==='L') {
        def=specials[f.id](f);
        // A linked power retains its authored timing and effects.
        if (route==='L'&&['tony','steve'].includes(f.id)&&(!f.linkTime||f.id==='steve')&&grounded(f)){
          const foe=this.fighters[1-f.side],gap=(foe.x-f.x)*f.face;
          if(gap>=0&&gap<=68&&Math.abs(f.y-foe.y)<36)def=kickWave(def);
        }
      }
      else if (key==='U') def=ultimateFor(f);
      else def=normal(f,route);
      this.launch(f,route,def);
    }

    orbit(f,amount=1) {
      if (f.orbits>=3) return;
      f.orbits=Math.min(3,f.orbits+amount);
      f.orbitClock=0;
      this.emit('orbit',f);
    }

    setBeast(f,active,reason) {
      // Swap only this fighter's profile, including in mirror matches.
      f.s=active?beastProfile:profiles.james;
      f.beast=active?1:0;
      f.beastPause=0;
      f.endBeast=false;
      f.queue=f.queue.filter(t=>t.letter!=='U');
      this.emit('beast',f,f.x,f.y-42,{active,reason});
    }

    summonRapier(f) {
      rapier.add(f,rapierDelay());
      this.rapierStatus(f);
      this.emit('rapierReady',f,f.x,f.y-72,{duration:rapier.duration,count:f.rapiers.length});
    }

    rapierStatus(f) {
      // The HUD reports the next expiration. AI reacts to the nearest impact.
      f.rapier=f.rapiers[0]?.life||0;
      f.rapierStrike=0;
      for(const {strike} of f.rapiers)if(strike &&
          (!f.rapierStrike || strike>rapier.impact && (f.rapierStrike<=rapier.impact||strike<f.rapierStrike)))
        f.rapierStrike=strike;
      if(!f.rapier)f.rapierAge=f.rapierBlock=f.rapierCD=0;
    }

    tickRapier(f) {
      f.rapierAge++;
      rapier.age(f);
      if(f.rapierCD)f.rapierCD--;
      if(f.rapierBlock)f.rapierBlock--;
      for(const blade of f.rapiers){
        if(blade.strike)blade.strike--;
        if(blade.next && !--blade.next && blade.life>=rapier.strike) {
          blade.strike=rapier.strike;
          blade.next=rapierDelay();
          this.emit('rapierLaunch',f,f.x,f.y-72,{route:'rapier',move:'rapier',target:1-f.side});
        }
      }
      this.rapierStatus(f);
    }

    reload(f) {
      if(f.reload || f.ammo>=f.mag)return;
      f.reload=f.s.reloadFrames||72;
      if(reloadLocked(f)) {
        // The last round has already left the barrel. Recovery replaces
        // the rest of the firing pose, but the bullet still owns its link.
        f.action=null;
        f.pose='idle';
        f.route=f.variant='';
        f.progress=0;
      }
      this.emit('reload',f);
    }

    cancelReload(f) {
      if(!f.reload)return;
      f.reload=0;
      this.emit('reloadCancel',f);
    }

    // A close combo cannot replace a longer active ultimate burn.
    ignite(f,t,frames){
      if(t.scorch>=frames)return;
      t.scorch=t.scorchSpan=frames;
      this.mindPulse(f,t);
    }

    // The flame pulses on contact and once per second. Each beat
    // interrupts only startup. Recovery, hitstun and live attacks keep running.
    mindPulse(f,t) {
      t.mute=Math.max(t.mute,60);
      if(t.pending && motions[t.id].guide.key==='L')t.pending=null;
      t.queue=t.queue.filter(q=>q.letter!=='L'&&q.letter!=='U');
      if(t.system==='orbit')t.parryTap=0;
      const a=t.action;
      const startup=a && a.time<Math.min(a.def.hits[0]?.start??Infinity,a.def.shots[0]?.start??Infinity)
        && (a.def.hits.length||a.def.shots.length);
      if((startup||t.charging) && !armored(t) && !t.stun && !t.mindLift && !t.grabbed && !t.hauled && !t.backToss)
        this.stagger(t,6,0);
      this.emit('mute',t,t.x,t.y-88,{duration:t.mute,attacker:f.side});
    }

    // A multi-shot finisher owns one proc. An old projectile cannot grant
    // confirmation to a new input string, and a chip hit never qualifies.
    orbitCombo(f,t,source) {
      source.orbitProc=true;
      this.emit('orbitCombo',f,t.x,t.y-38,{target:t.side});
      switch(f.id){
        case 'zoe': this.zoePhantom(f,t);break;
        case 'scarlett7': t.exposed=180;break;
        case 'tony': this.toxin(f,t,2);break;
        case 'seer':
          this.ignite(f,t,mindfire.combo);
          break;
        case 'steve': {
          const amount=Math.min(5,f.maxHp-f.hp);
          if(amount && f.hp){
            f.hp+=amount;
            this.emit('heal',f,f.x,f.y-8,{amount});
          }
          break;
        }
      }
    }

    toxin(f,t,dose) {
      t.poison=t.poisonSpan=180;
      t.poisonStacks=Math.max(t.poisonStacks,dose);
      this.emit('poison',t,t.x,t.y-36,{duration:t.poison,stacks:t.poisonStacks,attacker:f.side});
    }

    // Status damage doesn't count as a fresh contact, interrupt an attack,
    // feed the meter, apply another stack or extend hitstun.
    tickArrows(t) {
      if(t.frozen)t.frozen--;
      for(const status of ['burn','poison']) {
        if(!t[status])continue;
        const venom=status==='poison',left=--t[status];
        if((venom?t.poisonSpan-left:240-left)%(venom?60:30)===0) {
          const damage=Math.min(t.hp,wheelDamage(t,venom?t.poisonStacks:1));
          t.hp-=damage;
          this.emit('tickDamage',this.fighters[1-t.side],t.x,t.y-40,{status,damage,target:t.side});
        }
        if(venom&&!left)t.poisonStacks=0;
      }
    }

    timers(f) {
      if(f.rushWait)--f.rushWait;
      if(f.redRush&&!f.rushWait&&f.variant!=='redRush')f.redRush=false;
      if(f.frozen||f.burn||f.poison)this.tickArrows(f);
      if(f.exposed)f.exposed--;
      f.parried=f.rallied=false;
      if(f.rapier)this.tickRapier(f);
      if(f.panArmor)f.panArmor--;
      if(f.wheelTime&&!--f.wheelTime)this.endWheels(f);
      if(f.dartFlash)f.dartFlash--;
      if(f.phiOrbs)f.phiAge=(f.phiAge+1)%100;
      if(f.twinStaff)f.twinStaff--;
      if(f.hookSpin)f.hookSpin--;
      if(f.hookWindow && !--f.hookWindow)f.hookMarks=0;
      if(f.zhouCD)f.zhouCD--;
      if(f.steveCD)f.steveCD--;
      if(f.returnTap) {
        f.returnTap=false;
        f.returnWindow=8;
        this.emit('parryStart',f,f.x,f.y-42,{rally:true});
      } else if(f.returnWindow)f.returnWindow--;
      if(f.parryDaze)f.parryDaze--;
      if(f.beast) {
        if(f.endBeast || f.hp<=1)this.setBeast(f,false,f.endBeast?'cancel':'empty');
        else if(f.beast++%60===0 && !f.beastPause) {
          const amount=Math.min(beastCost,f.hp-1);
          f.hp-=amount;
          this.emit('drain',f,f.x,f.y-82,{amount});
          if(f.hp===1)this.setBeast(f,false,'empty');
        }
      }
      if(f.linkTime)f.linkTime--;
      if(f.beastPause)f.beastPause--;
      if(f.grabCD)f.grabCD--;
      if(f.thrown)f.thrown--;
      for(const key of ['mountCD','waterShield','shieldFlash','sodaStun','zoeDrain','bookTime','bookFlash','goldTime','cd','powerCD','mute','lLock','disarm','bind','parry','parryCD','slipCD','switchCD','riposte','block','stun','daze','dazeCD','wakeup','starterLock','silence']) if(f[key]>0) f[key]--;
      if(f.scorch && !(--f.scorch%30)){
        const caster=this.fighters[1-f.side];
        this.periodic(caster,f,1,'scorch');
        if(f.hp && f.scorch && f.scorch%60===0)this.mindPulse(caster,f);
      }
      if (f.dazeWindow && !--f.dazeWindow) f.dazeHits=0;
      if (f.juggleLock && !--f.juggleLock) f.juggle='';
      if (f.comboTimer>0 && --f.comboTimer===0) f.combo=0;
      if (f.chainTimer>0 && --f.chainTimer===0) f.chainName='';
      if (f.flurryTimer>0 && --f.flurryTimer===0) f.flurry=0;
      if (f.reload>0 && --f.reload===0) f.ammo=f.mag;
      if (f.system==='orbit' && f.orbits<3 && ++f.orbitClock>=orbitPeriod) this.orbit(f);
      const action=f.action;
      if(action?.cadence)action.repeatFrame=++action.elapsed%action.cadence===0;
      if (action && !action.repeatFrame && ++action.time>=action.def.length) {
        // An interrupted cast never reaches recovery.
        if(f.action.def.rapiers)this.summonRapier(f);
        if(f.variant==='redRush')f.redRush=false;
        if(f.id==='pan'&&f.route==='U')f.panArmor=180;
        if(f.action.staffCatch && f.action.haul.done) {
          f.twinStaff=360;
          f.linkTime=0;
          this.emit('twinStaff',f,f.x,f.y-50,{duration:f.twinStaff});
        }
        f.action=null;
        f.variant=f.route='';
        f.charge=0;
      }
    }

    guard(f) {
      this.cancelCharge(f);
      if (isParryWeapon(f) && f.parryTap && !f.parryCD) {
        f.parry=8;
        f.parryCD=36;
        f.parryTap=0;
        this.emit('parryStart',f);
      }
      f.guardTap=0;
      f.drawing=f.aiming=false;
      f.aim=0;
      f.charge=0;
      f.pose='guard';
      f.progress=0;
      f.route='';
      f.variant=f.parry?'parry':'';
    }

    // Only a clean launcher permits the jump cancel. These links consume
    // actual button edges so a held light cannot play an entire air string.
    chase(f,other) {
      if (f.bind || !other.juggleLock || !other.stun) return false;
      const route=other.juggle;
      const a=f.action;
      if (route==='M') {
        if (a && f.route==='M' && f.jumpTap && a.time-a.hitTime<=17) {
          f.action=null;
          f.route=f.variant='';
          f.jumpTap=0;
          f.pose='jump';
          f.pursuit='AJ';
          f.vy=-11.5;
          f.face=sign(other.x-f.x);
          f.drift=0;
          this.emit('jump',f,f.x,f.y,{chase:true});
          return true;
        }
        if (!f.pursuit) return false;
      }
      const next=route==='M'?'AJ':route==='AJ'?'AK':'U';
      if (!f.pursuit || f.pursuit!==next || (a && (!a.connected || a.time-a.hitTime<2))) return false;
      const tap=f.queue.findIndex(q=>q.letter===next.at(-1));
      if (tap<0 || (next==='U'&&(!superReady(f)||f.mute||f.barLocked||f.silence))) return false;
      f.queue.splice(tap,1);
      f.face=sign(other.x-f.x);
      if (next==='U') {
        // The heavy spikes the opponent. Follow to the arena floor during
        // super startup, keeping the whole cinematic a single combo.
        f.pursuit='';
        f.comboTimer=90;
        f.vy=(FLOOR-f.y)/5;
        other.vy=(FLOOR-other.y)/5;
        other.stun=other.stunMax=other.juggleLock=65;
        other.juggle='U';
        this.launch(f,'U',ultimateFor(f),true);
      } else {
        const light=next==='AJ';
        this.launch(f,next,move('air',light?17:22,
          [hit(light?5:6,f.rulerMode?(light?72:80):light?f.s.light+13:f.s.heavy+13,light?5:8,light?.3:4,light?4.5:-9,light?28:24,7)]));
      }
      return true;
    }

    command(f,other) {
      let a=f.action;
      if(f.rushWait && grounded(f)&&!f.bind&&!f.disarm&&!f.silence&&(!a||a.def.gunMode)){
        this.cancelCharge(f);
        f.rushWait=f.switchTap=f.riposte=f.linkTime=0;
        f.queue.length=0;f.pending=null;f.gunMode=false;
        f.face=sign(other.x-f.x);
        f.switchCD=62;
        this.launch(f,'R',redRush);
        return true;
      }
      // A confirmed hit can cancel the recovery after the last scheduled
      // projectile. A queued combo tap or a motion always takes priority.
      if(a?.follow && !other.backToss && f.linkTime && grounded(f) && !f.pending) {
        const key=a.follow;
        if(key==='E' && f.switchTap) {
          f.switchTap=Math.max(f.switchTap,f.switchCD+2);
          if(!f.switchCD && a.time>=a.followAt) {
            f.action=a=null;
            f.route=f.variant='';
          }
        } else if(key!=='E' && a.time>=a.followAt && f.queue[0]?.letter===key &&
            this.available(f,key,'') && !f.silence && !(key==='L'&&f.mute)) {
          f.queue.shift();
          f.action=null;
          f.face=sign(other.x-f.x);
          this.start(f,key);
          return true;
        }
      }
      const cancel=!a || a.connected && branches[f.id].has(f.route) && a.time-a.hitTime>=3;
      if(!grounded(f) && f.charging && (f.drawing?f.parryTap:f.held.guard)) {
        this.cancelCharge(f);
        f.parryTap=f.guardTap=0;
        return true;
      }
      if (!cancel || !grounded(f)) return false;
      if (f.pending) {
        f.face=f.pending.face;
        f.pending=null;
        f.guardTap=0;
        this.launch(f,'M',f.rulerMode?rulerLauncher.def:motions[f.id].def);
        return true;
      }
      if (!a && (f.id==='x'||f.id==='sample') && f.switchTap && !f.switchCD && !f.parry) {
        const wasCharging=f.charging;
        this.cancelCharge(f);
        f.switchTap=0;
        if(f.id==='sample') f.rulerMode=!f.rulerMode;
        else f.gunMode=!f.gunMode;
        f.switchCD=20;
        f.riposte=0;
        this.emit('switch',f,f.x,f.y-42,{gunMode:f.gunMode,rulerMode:f.rulerMode});
        if(wasCharging)return true;
      }
      if (!a && f.parryTap) {
        f.face=sign(other.x-f.x);
        if(f.id==='jiahui'){
          f.parryTap=0;
          if(f.mountCD||f.bind||f.mute||f.silence||!grounded(f))return false;
          this.launch(f,'P',move(f.onFoot?'mount':'dismount',20));
          return true;
        }
        if (f.system==='bow') {
          f.parryTap=0;
          if (f.drawing) {
            this.cancelCharge(f);
            return true;
          }
        }
        if (f.system==='orbit') {
          f.parryTap=0;
          if (!f.powerCD && !f.mute && !f.silence) {
            f.powerCD=f.powerMax;
            this.launch(f,'P',powers[f.id].def);
            return true;
          }
        }
        if ((f.system==='gun'||f.gunMode) && !isParryWeapon(f)) {
          f.parryTap=0;
          if (!f.reload && f.ammo<f.mag) {
            if(f.id!=='nikolaos')this.cancelCharge(f);
            this.reload(f);
            if(reloadLocked(f))return true;
          }
        } else if (isParryWeapon(f) && !f.parryCD) {
          this.guard(f);
          return true;
        }
        if (f.system==='fist' && !f.bind && !f.slipCD) {
          f.slipCD=105;
          f.parryTap=0;
          const retreat=(Number(!!f.held.right)-Number(!!f.held.left))*f.face<0;
          const car=!retreat&&f.id==='river'&&roll(.30);
          this.launch(f,'Q',retreat?stepBack:car?trafficVault(f,other):stepIn);
          this.emit('slip',f,f.x,f.y-42,{retreat});
          if(car){
            const x=f.face>0?-carHalf:640+carHalf;
            this.projectiles.push({kind:'riverCar',owner:f.side,x,y:FLOOR-20,r:carHalf,
              face:f.face,vx:f.face*carSpeed,vy:0,age:0,delay:carLead,launched:false,
              autonomous:true,move:'special',route:'Q',hits:0,
              item:{damage:10,push:11,lift:5,stun:23}});
            this.emit('riverWarning',f,x+f.face*(carHalf+28),FLOOR-22,{duration:carLead});
          }
          return true;
        }
      }
      return false;
    }

    jump(f,dir) {
      if(f.bind)return;
      const pad=f.y===FLOOR && this.elements.find(e=>e.kind==='spring'&&over(f,e));
      f.jumpTap=0;
      f.vy=-f.s.jump-(pad?1.6:0);
      f.drift=dir*f.s.speed;
      f.pose='jump';
      f.variant='';
      this.emit('jump',f,f.x,f.y);
      if(pad)this.emit('spring',f,f.x,pad.y,{element:pad});
    }

    control(f,other) {
      const drop=f.dropTap;
      f.dropTap=false;
      this.timers(f);
      if(f.detectiveHold){
        if(f.detectiveHold===other.action){
          f.x=other.action.mark.x;f.y=other.action.mark.y;
          f.vx=f.vy=0;f.stun=Math.max(2,f.stun);
          return;
        }
        f.detectiveHold=null;
      }
      if(f.mindLift || f.backToss)return;
      if(f.hauled&&!other.action?.haul)this.releaseHaul(f);
      if(f.hauled) {
        // Hold the combo through the airborne windup, including hitstop.
        f.stun=Math.max(2,f.stun);
        return;
      }
      // The impact sends the flattened victim into a short rolling rebound.
      f.haulFrame=f.stun && f.haulFrame>=123 && f.haulFrame<131 ? f.haulFrame+1:0;
      if(f.action?.haul && !f.action.haul.done) {
        f.progress=f.action.time/(f.action.def.length-1);
        return;
      }
      if(f.grabbed||f.carry)return;
      const held=f.held;
      // Freeze the chosen pitch from release through the last shot.
      if(!f.action) {
        f.aiming=f.system==='bow' && !!held.aim && !f.stun && !f.block && !f.pursuit;
        if(!f.aiming)f.aim=0;
        else if(!f.drawing||held.special) {
          const manual=Number.isFinite(held.aimAngle)?held.aimAngle:f.aim+held.pitch*aimStep;
          f.aim=clamp(manual,-55*degree,25*degree);
        }
      }
      if (f.bind)f.jumpTap=f.drift=0;
      const dir=f.bind?0:Number(!!held.right)-Number(!!held.left);
      const onGround=grounded(f);
      if (f.grabTime || f.throwTime) {
        f.pose=f.grabTime?'grab':'throw';
        f.progress=f.grabTime ? 1-(--f.grabTime/12) : 1-(--f.throwTime/14);
      } else if (f.stun) {
        f.pose=f.daze?'daze':'hurt';
        f.progress=1-f.stun/f.stunMax;
        // Pull over twelve simulation ticks, stopping outside body contact.
        // A new blow takes control of the victim's momentum immediately.
        if(f.bottlePull){
          const dx=other.x-f.x;
          f.x+=sign(dx)*Math.max(0,Math.abs(dx)-48)/f.bottlePull--;
        }
      } else if (f.block) {
        f.pose='guard';
      } else if (reloadLocked(f)) {
        // He cannot block, move, cancel or buffer a motion while reloading.
        f.pose='idle';
        f.queue.length=f.guardTap=f.jumpTap=f.parryTap=0;
        f.pending=null;
      } else if (this.chase(f,other) || this.command(f,other)) {
        // A buffered motion or jump cancel owns this frame.
      } else if (f.action) {
        const a=f.action, since=a.time-a.hitTime;
        const prefix=f.route;
        if (onGround && prefix==='J' && !a.def.gunMode && !a.connected &&
            a.time>=(a.def.hits.at(-1)||a.def.shots.at(-1)).start+4) {
          // A missed jab can still flow into movement, guard or a jump.
          if (held.guard || f.guardTap || f.jumpTap) {
            f.action=null;
            f.variant=f.route='';
            if (held.guard || f.guardTap) this.guard(f);
            else this.jump(f,dir);
          } else f.x+=dir*f.s.speed*.85;
        } else if (onGround && this.canLink(f)) {
          // A quick press outranks held auto-combo.
          const key=this.pick(f,prefix,since>=5);
          if(key) this.start(f,key,prefix);
        }
      } else {
        f.face=sign(other.x-f.x);
        f.progress=0;
        if(f.platform && !f.bind && (drop || held.guard && f.jumpTap)) {
          this.cancelCharge(f);
          f.guardTap=f.jumpTap=0;
          f.platform=null;
          f.pose='jump';
          f.vy=1;
        } else if (onGround && (held.guard||f.guardTap||f.parry) &&
            !(f.riposte && (f.charging||f.queue.some(q=>q.letter==='K')))) {
          this.guard(f);
        } else if (f.charging) {
          if (f.releaseHeavy || !(f.drawing?held.special:held.heavy)) {
            this.release(f);
          } else {
            if(f.drawFrames<chargeFrames) {
              f.charge=++f.drawFrames/chargeFrames;
              if(f.drawFrames===10)this.emit('chargeStart',f);
              if(f.drawFrames===chargeFrames)this.emit('charge',f);
            }
            f.progress=.05+(f.drawing ? .26 : .20)*f.charge;
            if(onGround)f.x+=dir*f.s.speed*(f.drawing ? .46 : .35);
            else f.drift+=(f.s.speed*dir-f.drift)*.18;
          }
        } else if (onGround && f.jumpTap) {
          this.jump(f,dir);
        } else if (f.pursuit && !onGround) {
          f.pose='jump';
          f.variant='';
        } else {
          const key=this.pick(f);
          if (key) this.start(f,key);
          else if (!onGround) {
            f.pose='jump';
            f.drift+=(f.s.speed*dir-f.drift)*.18;
          } else {
            f.pose=dir?'walk':'idle';
            f.variant='';
            f.x+=dir*f.s.speed;
          }
        }
      }
      if (f.action) this.motion(f,other);
      if (f.jumpTap) f.jumpTap--;
      if (f.guardTap) f.guardTap--;
      if (f.parryTap) f.parryTap--;
      if (f.switchTap) f.switchTap--;
      if (f.pending && --f.pending.ttl<=0) f.pending=null;
      if (f.queue.length) f.queue=f.queue.filter(q=>--q.ttl>0);
      if (!f.bind && f.pursuit && other.juggleLock && f.pursuit!=='U') {
        f.x+=f.face*clamp((other.x-f.x)*f.face-40,0,9);
        if (!grounded(other) && !grounded(f)) {
          f.vy=clamp(other.vy+(other.y-f.y)*.28,-13,8);
        }
      }
      if(advanceBody(f,this.platform,onGround)) {
        this.emit('land',f,f.x,f.y,f.platform?{element:f.platform}:{});
        if(f.variant==='carVault'&&f.action.time>f.action.def.jumpAt){
          const def=f.action.def;
          def.landingAt=f.action.time;
          def.length=def.landingAt+8;
        }
        if(f.variant==='plunge' && !f.action.landedAt) {
          const a=f.action,h=a.def.hits[0];
          // Only the landing and the next two ticks can still hit.
          a.landedAt=Math.max(h.start,a.time);
          a.def.length=a.landedAt+10;
          h.frames=a.landedAt-h.start+3;
          this.emit('plungeLand',f,f.x,f.y,{laser:a.def.laser});
        }
      }
      if(f.wallHit)this.resolveWall(f);
    }

    motion(f,other) {
      const {time,def}=f.action;
      if(f.action.repeatFrame)return;
      f.progress=time/(def.length-1);
      if (def.phases?.[time]) f.variant=def.phases[time];
      if (f.system==='bow' && f.variant==='draw') f.charge=clamp((time-32)/14,0,1);
      if(def.variant==='plunge' && !f.action.landedAt) {
        // Brief overhead anticipation, then a real descent onto the
        // nearest support. Keep a little of the original jump momentum.
        const start=def.hits[0].start;
        f.drift*=.89;
        f.vy=time<start?clamp(f.vy,-1.4,0):Math.min(18,11+(time-start)*1.5);
      }
      if (time===def.orbitAt)this.orbit(f,3);
      if (!f.bind && time===def.jumpAt) {
        f.vy=-(def.jumpSpeed||(f.route==='U'?6.2:4));
        if(def.jumpSpeed)this.emit('jump',f,f.x,f.y);
      }
      if(!f.bind&&def.retreat&&time>=1&&time<14){
        f.x=clamp(f.x-f.face*(15-time*.8),LEFT,RIGHT);
      }
      if (!f.bind && ((def.blinkAt && time===def.blinkAt) || def.blinks?.includes(time) || time===f.action.smokeAt)) {
        if (time===f.action.smokeAt) f.variant='guard';
        this.emit('blink',f);
        let distance=def.distance||46;
        if(f.id==='zoe'&&f.route==='L')distance=Math.min(distance,Math.abs(f.x-other.x));
        // Cross behind the opponent on the second cut, and back on the
        // third. Stay on the open side if the opponent is in a corner.
        const cross=def.behind || (def.blinks && time!==def.blinks[0]);
        f.face=sign(other.x-f.x)*(cross?-1:1);
        if(f.platform && f.platform===other.platform) {
          // A cross-up can land near the edge while there is still room
          // for both fighters. Otherwise blink to the open side.
          const room=()=>f.platform.half-1+(other.x-f.platform.x)*f.face;
          if(room()<f.s.width+other.s.width+4)f.face*=-1;
          distance=Math.min(distance,room());
        } else {
          const destination=other.x-f.face*distance;
          if (destination<LEFT || destination>RIGHT) f.face*=-1;
        }
        f.x=other.x-f.face*distance;
        this.emit('blink',f);
      }
      const tether=f.action.tether;
      if(tether && time<=tether.start+10 && !f.bind) {
        const gap=(other.x-f.x)*tether.face-42;
        f.x+=tether.face*clamp(gap/(tether.start+11-time),0,19);
      }
      if (!f.bind && def.dash && time>=def.dash.start && time<def.dash.end) {
        let gap=(other.x-f.x)*f.face-f.s.width-other.s.width-4;
        // A stationary tap at the lip must not automatically lunge off
        // the panel before the player can enter the second tap.
        if(f.route==='J' && f.pad && !f.held.left && !f.held.right)
          gap=Math.min(gap,f.pad.half-1+(f.pad.x-f.x)*f.face);
        f.x+=f.face*clamp(gap,0,def.dash.speed);
      }
    }

    separate(a,b) {
      if(a.grabbed||b.grabbed||a.backToss||b.backToss||a.detectiveHold||b.detectiveHold||Math.abs(a.y-b.y)>=64) return;
      const [l,r]=a.x<b.x?[a,b]:[b,a];
      const space=l.s.width+r.s.width+4;
      if(r.x-l.x>=space) return;
      // A bound fighter still takes knockback, but cannot be walked along
      // the stage by the other fighter's collision box.
      const center=l.bind ? l.x+space/2 : r.bind ? r.x-space/2 : (r.x+l.x)/2;
      const mid=clamp(center,LEFT+space/2,RIGHT-space/2);
      l.x=mid-space/2;
      r.x=mid+space/2;
    }

    protected(f,route,follow=false) {
      // Let the current finisher resolve all of its hits. After a launch,
      // leave a short defensive opening so a corner cannot loop forever.
      return f.grabbed || f.hauled || f.backToss || f.mindLift || f.detectiveHold || (f.starterLock && route==='J' && !follow) || (f.wakeup && route!==f.knockdown) ||
        // Scarlett's reserve star can accompany an aerial light without
        // altering launch velocity, hitstun or the next pursuit input.
        (f.juggleLock && route!=='O' && {M:'AJ',AJ:'AK',AK:'U',U:'U'}[f.juggle]!==route) ||
        (f.route==='Q' && f.action.time>=2 && f.action.time<=10) ||
        (!f.bind && f.action?.def.blinks?.some(frame=>Math.abs(f.action.time-frame)<=2)) ||
        (!f.bind && f.action?.def.blinkAt && Math.abs(f.action.time-f.action.def.blinkAt)<=2);
    }

    seize(f,t) {
      // Leave room for both bodies and the sweep of the fish at a wall.
      // Move the pair into that lane during the initial throw to the floor.
      const face=f.face,base=clamp(t.x,face>0?138:178,face>0?462:502);
      f.action.haul={base,face,dir:base===320?face:sign(320-base),
        fx:f.x,fy:f.y,tx:t.x,ty:t.y};
      if(f.id==='zenith') {
        f.action.staffCatch=true;
        f.action.haul.base=clamp(f.x,face===1?LEFT:LEFT+56,face===1?RIGHT-56:RIGHT);
      }
      f.platform=t.platform=null;
      f.vx=f.vy=f.drift=t.vx=t.vy=t.drift=0;
      for(const fighter of [f,t]) {
        fighter.queue.length=fighter.dirs.length=0;
        fighter.jumpTap=fighter.guardTap=fighter.switchTap=fighter.parryTap=0;
        fighter.pending=null;
      }
      t.hauled=true;
      t.haulFrame=f.action.time;
      t.face=-face;
      this.emit(f.action.staffCatch?'staffCatch':'haul',f,t.x,t.y,{phase:'seize',dir:face});
    }

    releaseHaul(t) {
      t.hauled=false;
      t.haulFrame=t.juggleLock=0;t.juggle='';
      t.stun=t.stunMax=8;
      t.vy=t.y<FLOOR?1:0;
    }

    // Hold the pair in a common, bounded lane. Every blow goes through
    // normal impact resolution so armor, death and hitstop stay in sync.
    staffStorm(f,t,contacts) {
      const a=f.action,k=a.time,h=a.haul;
      if(h.done)return;
      const u=clamp((k-12)/12,0,1),pull=u*(2-u);
      f.x=h.fx+(h.base-h.fx)*pull;
      f.y=h.fy+(FLOOR-h.fy)*pull;
      t.x=h.tx+(h.base+56*h.face-h.tx)*pull;
      t.y=h.ty+(FLOOR-h.ty)*pull;
      t.haulFrame=k<83?k:90+k-83;
      if(k>=83)t.y-=62*Math.sin(Math.PI*(k-83)/22);
      const smash=k>=33 && k<=73 && (k-33)%8===0;
      const end=k===95;
      if(!smash && k!==83 && !end)return;
      if(end) {
        h.done=true;
        t.hauled=false;
        t.haulFrame=0;
      }
      const power=end?lastHit(95,86,7,15,6,30):hit(k,78,smash?2:3,0,0,18);
      contacts.push({f,target:t,action:a,def:a.def,power,route:'U',move:'ultimate',
        face:h.face,x:t.x,y:t.y-(end?42:16)});
    }

    haul(f,t,contacts) {
      const a=f.action,k=a.time,h=a.haul;
      if(h.done)return;
      const {base,face}=h;
      const mix=(x,y,u)=>x+(y-x)*u;
      const ease=u=>(1-Math.cos(u*Math.PI))*.5;
      const cue=(phase,leg=0)=>this.emit('haul',f,t.x,t.y,{phase,leg,dir:h.travel||face});
      const beat=(damage,finisher=false)=>contacts.push({f,target:t,action:a,def:a.def,
        power:{damage,finisher,push:finisher?5:0,lift:finisher?4:0,stun:finisher?26:18},
        route:'U',move:'ultimate',face,x:t.x,y:t.y-12});
      t.haulFrame=k;
      if(k<=18) {
        const u=ease((k-10)/8);
        f.x=mix(h.fx,base-face*45,u);f.y=mix(h.fy,FLOOR,u);
        t.x=mix(h.tx,base,u);t.y=mix(h.ty,FLOOR,u);
      } else if(k<=90) {
        // Six complete, alternating twelve-tick strokes. The grip never
        // changes sides; the attacker runs forward then backpedals.
        const leg=Math.ceil((k-18)/12),u=(k-18)/12-leg+1;
        h.travel=leg%2?h.dir:-h.dir;
        t.x=base+188*h.dir*(leg%2?ease(u):1-ease(u));
        f.x=t.x-face*45;
        f.y=t.y=FLOOR;
        if(u===1){cue('scrape',leg);beat(2)}
      } else {
        const rise=clamp((k-90)/20,0,1),slam=clamp((k-114)/9,0,1);
        f.x=base-face*45;f.y=FLOOR;
        t.x=f.x+face*(45+20*rise+30*ease(slam));
        t.y=FLOOR-143*rise*(2-rise)*(1-slam*slam);
        h.travel=face;
        if(k===94){cue('toss');beat(2)}
        if(k===100)cue('fish');
        if(k===123) {
          cue('quake');beat(14,true);
          h.done=true;
          t.hauled=false;
        }
      }
    }

    rapierHit(f,target,contacts,power,action) {
      const route=action?'U':'rapier';
      if(this.protected(target,route))return;
      if(action) {
        action.hitIndex=power.index;
        action.hitTime=action.time;
        action.connected=true;
      }
      // A summoned blade appears at the target like a field pulse. It
      // has no flight path to reflect and no close-range shield shatter.
      const face=sign(target.x-f.x),x=target.x,y=target.y-42;
      const p={kind:'rapier',item:power,source:action,autonomous:!action,x,y};
      contacts.push({f,target,power,face,x,y,p,route,move:action?'ultimate':'rapier'});
    }

    hookContact(f,t,a,route,x,y,face) {
      if(a.def.grapple && a.hitIndex===0 && f.action===a && !f.bind) {
        a.tether={x:t.x,y,face,start:a.time};
        this.emit('hookLatch',f,x,y,{face});
      }
      // Count moves, not hitboxes. Double hooks, blocked blows and the
      // support punch cannot roll a second assist or extra chain spin.
      if(!a.marked) {
        a.marked=true;
        f.hookWindow=150;
        if(++f.hookMarks===3) {
          f.hookMarks=f.hookWindow=0;
          f.hookSpin=24;
          this.emit('hookSpin',f);
        }
      }
      if(!a.confirmed || route.length<3 || branches.fei.has(route) ||
          a.hitIndex!==a.def.hits.length-1 || a.called || f.zhouCD || zhouPresent(f) || zhouPresent(t) || !t.hp)return;
      a.called=true;
      if(!roll(.25))return;
      const mode=roll(.5)?'drop':'run';
      const dir=(face>0?t.x<500:t.x>140)?-face:face;
      const dest=t.x-dir*42,ground=t.platform?.y??FLOOR;
      f.zhouCD=480;
      const impact=20,depart=impact+180;
      f.zhou={mode,startX:dest,age:0,impact,laugh:depart-52,depart,length:depart+16,face:dir,route,ground,
        x:mode==='drop'?dest-dir*38:dir>0?-34:674,y:ground-(mode==='drop'?181:0)};
      this.emit('zhouCall',f,x,y,{mode,face:dir});
    }

    assist(f,t,contacts) {
      const z=f.zhou,k=++z.age;
      if(k>=z.length) { f.zhou=null;return; }
      const drop=z.mode==='drop';
      if(k<=z.impact) {
        // Follow the knockback, then commit. The final six frames are
        // dodgeable. The punch itself has exactly one contact window.
        if(k<=z.impact-6) {
          z.dest=clamp(t.x-z.face*42,12,628);
          z.ground=t.platform?.y??FLOOR;
        }
        z.x+=(z.dest-z.x)/(z.impact+1-k);
        z.y=z.ground-(drop?181*(1-(k/z.impact)**2):0);
        if(k!==z.impact || this.protected(t,z.route))return;
        const x=z.x+42*z.face,y=z.y-44;
        if(Math.abs(t.x-x)>22+t.s.width || y<t.y-90 || y>t.y+10)return;
        const p={kind:'zhou',x,y,autonomous:true};
        contacts.push({f,target:t,power:{damage:3,push:1,lift:0,stun:30},
          route:'Z',move:'assist',face:z.face,p,x,y});
      } else if(k>=z.impact+8) {
        // Clear the fighting lane after the single hit. A platform entry
        // lands on the floor here, so the guest never hangs in mid-air.
        if(k<z.depart){
          const hop=clamp((k-z.impact-8)/14,0,1);
          const perch=clamp(z.dest-z.face*68,31,609);
          z.x=z.dest+(perch-z.dest)*hop;
          z.y=z.ground+(FLOOR-z.ground)*hop*hop-19*Math.sin(Math.PI*hop);
          if(k===z.laugh)this.emit('zhouLaugh',f,z.x,z.y-61,{face:z.face});
        } else {
          z.x-=z.face*6;
          z.y=FLOOR-42*Math.sin(Math.PI*(k-z.depart)/(z.length-z.depart));
        }
        // She has no hurtbox or collision. Fade if either fighter crosses her.
        z.crowded=this.fighters.some(p=>Math.abs(p.x-z.x)<48&&Math.abs(p.y-z.y)<72);
      }
    }

    callSteve(f,face) {
      if(f.steveCD)return;
      const mark=clamp(f.x-72*face,22,618);
      f.steveAssist={name:'assist',age:0,length:180,face,mark,x:mark-56*face,y:f.y};
      f.steveCD=f.steveAssist.length;
      this.emit('steveCall',f,mark,f.y,{face});
    }

    bartender(f,target) {
      const guest=f.steveAssist,k=++guest.age;
      if(k>=guest.length) {f.steveAssist=null;return}
      guest.x=guest.mark-56*guest.face*Math.max(0,(12-k)/12,(k-guest.length+12)/12);
      guest.crowded=k>23&&this.fighters.some(h=>Math.abs(h.x-guest.x)<42&&Math.abs(h.y-guest.y)<65);
      if(k===4||k===8)this.emit('steveBeat',f,guest.x,guest.y,{index:k/4});
      if(k===15) {
        // Pick the arc once at release. At long knife ranges a flat throw
        // would break on the floor even against a stationary opponent.
        const range=Math.max(1,(target.x-guest.x)*guest.face-35);
        const speed=Math.max(missiles.bottle.speed,range/31);
        const ticks=range/speed;
        const vy=Math.min(-3.6,30/ticks-missiles.bottle.gravity*ticks/2);
        this.fire(f,target,shot(k,'bottle',4,{speed,vy,stun:30,push:0,lift:0}),guest);
      }
    }

    pistolHit(f,t,source) {
      // All five pellets share a source. Count that trigger pull once,
      // even if it lands after X has switched back to the greatsword.
      if(source.counted || !source.def.gunMode || f.escort)return;
      source.counted=true;
      if(++f.gunHits<3)return;
      f.gunHits=0;
      const fei=!zhouPresent(f) && !zhouPresent(t) && roll(.5);
      const face=sign(t.x-f.x),kind=fei?'fei':'zoe';
      // Recast the existing orb if the third hit arrives before it fades.
      if(!fei)f.supports=f.supports.filter(g=>g.kind!=='zoe');
      f.supports.push({kind,face,age:0,x:f.x-face*70,y:f.platform?.y??FLOOR,
        mark:t.x,ground:t.y,length:fei?232:154});
      this.emit('xAssist',f,f.x,f.y-42,{hero:kind,face});
    }

    support(f,t,contacts) {
      for(const g of f.supports) {
        const k=++g.age;
        if(k===18) {
          f.redRush=true;f.rushWait=54;
          if(t.grabbed||t.hauled||t.action?.haul||t.bookTime) {g.missed=true;continue}
          if(g.kind==='zoe') {
            // The well stops movement, without locking attacks or guard.
            t.bind=Math.max(t.bind,120);
            t.jumpTap=t.vx=t.drift=0;
            this.emit('bind',t,t.x,t.y-88,{duration:120,attacker:f.side});
          } else {
            this.stagger(t,20,0);
            t.platform=null;
            t.juggleLock=t.wakeup=0;
            t.juggle=t.knockdown='';
            g.startX=t.x;g.startY=t.y;
          }
        }
        if(g.kind!=='fei')continue;
        if(k===66)this.emit('xGrunt',f,g.x,g.y-58);
        if(g.missed || k<18 || k>36)continue;
        if(t.grabbed||t.hauled){g.missed=true;continue}
        if(k<=34) {
          g.mark=clamp(f.x+g.face*48,LEFT,RIGHT);
          g.ground=f.platform?.y??FLOOR;
        }
        const u=Math.min(1,(k-18)/16),pull=u*u*(3-2*u);
        t.x=g.startX+(g.mark-g.startX)*pull;
        t.y=g.startY+(g.ground-g.startY)*pull;
        t.vx=t.vy=t.drift=0;
        if(k===36) {
          if(f.platform&&over(t,f.platform))t.platform=f.platform;
          const x=t.x,y=t.y-44;
          contacts.push({f,target:t,p:{kind:'zhou',autonomous:true,x,y,support:g},
            power:{damage:3,stun:30,push:0,lift:0},move:'assist',route:'Z',face:-g.face,x,y});
        }
      }
      f.supports=f.supports.filter(g=>g.age<g.length);
    }

    // The caster owns the tether. A missed QTE never leaves a bind on
    // the opponent. Reel after movement, independently of player side.
    endLasso(f,success=false) {
      this.emit('lassoEnd',f,f.lassoX,f.lassoY,{success});
      f.lassoTime=f.lassoTaps=f.lassoPull=f.lassoX=f.lassoY=0;
      if(f.variant==='lasso'&&f.action)f.action.def.length=f.action.time+10;
    }

    reel(f,t) {
      if(f.variant!=='lasso'||!f.action||!f.hp||f.silence||f.mute||f.lLock||f.barLocked||
          !t.hp||t.grabbed||t.hauled||t.bookTime||t.mindLift||t.backToss||armored(t)||
          Math.hypot(t.x-f.x,t.y-f.y)>300)return this.endLasso(f);
      if(f.lassoTime){
        if(f.lassoTaps===3) {
          f.lassoTime=0;
          f.lassoPull=pullFrames;
          f.face=sign(t.x-f.x);
          this.stagger(t,pullFrames+26,0);
          t.platform=null;
          this.emit('lassoPull',f,t.x,t.y-42,{target:t.side,duration:pullFrames});
        }else if(!--f.lassoTime)return this.endLasso(f);
      }
      if(f.lassoPull){
        const gap=Math.min(46,Math.abs(t.x-f.x));
        t.x=clamp(t.x+(f.x+f.face*gap-t.x)/f.lassoPull,LEFT,RIGHT);
        t.y+=(f.y-t.y)/f.lassoPull;
        t.vx=t.vy=t.drift=0;
        if(!--f.lassoPull){
          if(f.platform&&over(t,f.platform))t.platform=f.platform;
          return this.endLasso(f,true);
        }
      }
      f.lassoX=t.x;
      f.lassoY=t.y-42;
    }

    projectTeam(f,t,a,contacts) {
      const k=a.time;
      if(k===12)a.mark={x:t.x,y:t.platform?.y??FLOOR};
      if(k===25){
        if(!a.mark||Math.abs(a.mark.x-t.x)>52||Math.abs(a.mark.y-t.y)>60||this.protected(t,'U'))return;
      }else if(!a.captured||t.detectiveHold!==a||k<34||k>76||(k-34)%6)return;
      const end=k===76;
      // The projections are figures, not gun mounts. Watson punches along
      // the marked line. The last uppercut hands motion back to gravity.
      if(end)t.detectiveHold=null;
      const power=end?lastHit(k,0,8,3,11,47):hit(k,0,k===25?2:2.4,0,0,12);
      contacts.push({f,target:t,power,face:f.face,move:'ultimate',route:'U',def:a.def,action:a,
        x:t.x-f.face*10,y:t.y-(end?54:35+k%16)});
    }

    zoePhantom(f,t) {
      if(!t.hp||!roll(.5))return;
      const face=t.x<85?-1:t.x>555?1:sign(t.x-f.x);
      f.xDrop={age:0,land:16,leave:76,x:t.x-face*44,y:t.platform?.y??FLOOR,
        mark:t.x,face,hit:false,onDeck:!!t.platform};
      this.emit('xDrop',f,f.xDrop.x,f.xDrop.y-48);
    }

    phantomDive(f,t) {
      const p=f.xDrop,k=++p.age;
      // A summoned diver passes through decks on the way down. Only a
      // surface actually supporting the opponent can catch the phantom.
      if(k<=p.land-4)p.mark=t.x;
      if(k<=p.land){
        p.x=clamp(p.mark-44*p.face,LEFT,RIGHT);
        p.y=t.platform?.y??FLOOR;
        p.onDeck=!!t.platform;
        if(t.platform){
          const {x,half}=t.platform;
          if(Math.abs(p.x-x)>half-8){
            p.face=-p.face;
            p.x=clamp(p.mark-44*p.face,x-half+8,x+half-8);
          }
        }
      }else if(p.onDeck && this.platform)p.x+=this.platform.dx;
      if(k>=p.leave){f.xDrop=null;return}
      if(k!==p.land)return;
      p.hit=!!(t.hp && Math.abs(t.x-p.mark)<=38 && !t.bookTime && !t.grabbed && !t.hauled &&
        !t.mindLift && !t.backToss && !t.detectiveHold && !armored(t));
      this.emit('xKneel',f,p.x,p.y,{face:p.face,hit:p.hit});
      if(!p.hit)return;
      this.stagger(t,60,0,0,true);
      t.mute=Math.max(120,t.mute);
      t.parryTap=0;
      this.emit('daze',t,t.x,t.y-88,{duration:60,attacker:f.side});
      this.emit('mute',t,t.x,t.y-88,{duration:t.mute,attacker:f.side});
    }

    // Carry odd damage across hits so a string of 1-point ticks heals
    // exactly half its total, without floating-point health in the HUD.
    lifeTap(f,damage) {
      if(!f.zoeDrain||!f.hp||!damage)return;
      const pool=damage+f.drainCarry;
      f.drainCarry=pool%2;
      const amount=Math.min(f.maxHp-f.hp,Math.floor(pool/2));
      if(!amount)return;
      f.hp+=amount;
      this.emit('heal',f,f.x,f.y-8,{amount});
    }

    endWheels(f){
      f.goldSlam=null;
      f.wheelTime=f.wheelRemainder=0;
    }

    // Five 36-frame telegraphs. Lock the column six ticks before impact.
    // It belongs to the stance, not to the much shorter casting animation.
    goldenLight(f,target){
      const light=f.goldSlam;
      light.age=360-f.wheelTime;
      if(light.age>=180){f.goldSlam=null;return}
      const phase=light.age%36;
      if(phase<=18)light.x=target.x;
      if(phase<=24)light.y=target.y;
      if(phase!==24 || !target.hp || target.bookTime || target.pose==='guard' ||
         target.parry || target.parried || this.protected(target,'U') ||
         Math.abs(target.x-light.x)>42)return;
      this.periodic(f,target,1,'goldSlam');
    }

    attack(f,target,contacts) {
      if(f.goldSlam)this.goldenLight(f,target);
      if(f.xDrop)this.phantomDive(f,target);
      if(f.supports.length)this.support(f,target,contacts);
      if(f.steveAssist)this.bartender(f,target);
      if(f.zhou)this.assist(f,target,contacts);
      for(const blade of f.rapiers)if(blade.strike===rapier.impact)
        this.rapierHit(f,target,contacts,{damage:3,push:0,lift:0,stun:7});
      const a=f.action;
      // Held poses cannot replay a shot, a sweep, or a capture strike.
      if(!a || a.repeatFrame) return;
      const {def,time}=a;
      // Wait for the first active frame, even on a whiff. A cancelled
      // windup spends nothing, and a three-particle jab pays only once.
      if(f.phiOrbs && a.name==='light' &&
          time===Math.min(def.shots[0]?.start??Infinity,def.hits[0]?.start??Infinity)){
        this.fire(f,target,shot(time,'star',5,{
          effect:'phiOrb',index:--f.phiOrbs,speed:13,r:7,push:0,lift:0,stun:0
        }));
      }
      if((def.variant==='mount'||def.variant==='dismount')&&time===10){
        f.onFoot=def.variant==='dismount';
        f.dartFlash=f.onFoot?75:0;
        this.endWheels(f);
        f.s=f.onFoot?footProfile:profiles.jiahui;
        f.system=f.s.system;
        f.mountCD=f.onFoot?1200:0;
        f.flurry=0;
        this.emit('switch',f,f.x,f.y-24,{onFoot:f.onFoot});
      }
      if(def.variant==='detectives')return this.projectTeam(f,target,a,contacts);
      if(def.rapiers) {
        const blade=def.hits.find(h=>h.start===time);
        if(blade)this.rapierHit(f,target,contacts,blade,a);
        return;
      }
      if(a.staffCatch)return this.staffStorm(f,target,contacts);
      if(a.haul)return this.haul(f,target,contacts);
      if(def.seize) {
        if(time===def.hits[0].start+2) {
          // A miss, armor or a raised guard leaves a short punish window.
          a.def={...def,length:29};
          f.variant='miss';
        }
        if(f.bind)return;
      }
      if(time===def.beastAt && f.hp>1)this.setBeast(f,true,'start');
      if(def.greatsword && def.variant==='cleave' && !a.struckFloor && grounded(f) &&
          time>=def.hits[0].start+3 && time<=def.hits[0].start+7){
        a.struckFloor=true;
        const deck=f.platform;
        const x=clamp(f.x+f.face*101,deck?deck.x-deck.half:6,deck?deck.x+deck.half:634);
        this.emit('groundSmash',f,x,f.y,{charge:a.charge||0,platform:deck||null});
      }
      if(def.variant==='waterShield'&&time===6){
        f.waterShield=180;
        this.orbit(f);
        f.linkTime=90;
      }
      if(def.variant==='sodaBurst'&&time===74){
        for(const x of [134,320,506]){
          this.projectiles.push({kind:'sodaBottle',x,y:FLOOR,vx:0,vy:0,r:12,owner:f.side,face:f.face,
            item:{life:300},age:0,move:'hazard',route:'U'});
        }
      }
      if(def.variant==='openBook'&&time===8){
        f.bookTime=180;
        if(a.linked){
          f.powerCD=Math.max(0,f.powerCD-60);
          this.orbit(f,3);
          this.linkEvent(f);
        }
      }
      if(def.variant==='catchBar'&&time===16){
        f.barbell=true;
        this.emit('catchBar',f);
      }
      if(time===def.barAt) {
        f.bar={face:f.face,x:320,y:160,half:80,age:-74,life:600,top:132,bottom:302};
        this.emit('glassToss',f);
      }
      if(def.barAt && time===24)this.emit('shakerToss',f);
      if (time===def.healAt) {
        const amount=Math.min(f.maxHp-f.hp,def.heal);
        f.hp+=amount;
        this.emit('heal',f,f.x,f.y-8,{amount});
      }
      for (const item of def.shots) {
        if (time!==item.start) continue;
        if (def.ammo && (!def.gunMode || item===def.shots[0])) {
          // A shotgun uses a single cartridge. An empty chamber must
          // skip the whole spread, including the four trailing pellets.
          if (!f.ammo) {
            if(def.gunMode)break;
            continue;
          }
          --f.ammo;
        }
        if (def.spend && item===def.shots[0]) f.orbits=Math.max(0,f.orbits-def.spend);
        if(item.kind==='barbell'){
          f.barbell=false;
          f.cd=f.cdMax=210;
        }
        this.fire(f,target,item);
        if(def.ammo && !f.ammo && (!def.gunMode || item===def.shots[0]))this.reload(f);
      }
      for(let i=0;i<def.hits.length;i++) {
        if(def.grapple && i===1 && !a.tether)break;
        const h=def.hits[i];
        if (time<h.start||time>=h.start+h.frames||a.hitIndex>=i) continue;
        const x=(target.x-f.x)*f.face;
        const origin=f.y-(!grounded(f)&&!f.aim?30:42);
        const length=h.reach+(f.beast && f.route!=='U'?10:0);
        const reach=length*Math.cos(f.aim);
        const y=origin+clamp(x,0,reach)*Math.tan(f.aim);
        if (time===h.start) this.emit('swing',f,f.x,origin,
          {reach:length,aim:f.aim,fencing:def.fencing,hand:a.hand,index:i,last:i===def.hits.length-1,finisher:!!h.finisher,greatsword:def.greatsword,rulerMode:f.rulerMode});
        // Both twin-staff buttons obey the jab reset window. Its
        // second hit belongs to the same spin and may still connect.
        const twin=def.variant==='twinSpin';
        if (this.protected(target,twin?'J':f.route,a.linked||twin&&a.hitIndex===0)||x< -2||x>reach+target.s.width||
            y<target.y-90||y>target.y+12) continue;
        a.connected=true;
        a.hitTime=time;
        a.hitIndex=i;
        contacts.push({f,target,power:h,face:f.face,move:a.name,route:f.route,def,action:a,
          x:target.x-f.face*target.s.width,y:clamp(y,target.y-69,target.y-7)});
      }
    }

    // One count roll per cast. The golden section distributes the launch
    // points without random clusters or a different pattern on either side.
    phiVolley(f,item,source) {
      // The opening barrage is the commitment point. A counter-super
      // during startup cannot refill the reserve. A recast replaces it.
      f.phiOrbs=phiCount;
      f.phiAge=0;
      const count=3+Math.floor(Math.random()*5);
      // Launch order differs from hit order. Only the last live missile
      // can end the volley with a finisher, including in an air combo.
      source.phiLeft=count;
      for(let index=0;index<count;index++){
        const u=(.5+index*(Math.sqrt(5)-1)/2)%1;
        const x=40+560*(f.face>0?u:1-u),y=missiles.phi.ceiling+10;
        this.projectiles.push({owner:f.side,kind:'phi',x,y,face:f.face,vx:0,vy:0,r:missiles.phi.r,
          age:0,delay:10+index*11,bounces:0,source,route:'U',move:'ultimate',item:{...item,index}});
      }
    }

    phiFlight(p,f,t,contacts) {
      const spec=missiles.phi;
      if(++p.age<p.delay)return true;
      const dx=t.x-p.x,dy=t.y-37-p.y,angle=Math.atan2(dy,dx);
      let heading=Math.atan2(p.vy,p.vx);
      if(p.age===p.delay){
        heading=angle;
        beginFlight(p,f);
        this.emit('fire',f,p.x,p.y,{kind:p.kind,move:p.move,route:p.route,face:sign(dx),index:p.item.index});
      }else if(Math.hypot(dx,dy)>185 && dx*p.vx+dy*p.vy>0){
        // Aim is committed for the last ~24 ticks. A sidestep makes the
        // missile overshoot and rebound before its next approach.
        const turn=angle-heading;
        heading+=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-.041,.041);
      }
      p.vx=spec.speed*Math.cos(heading);p.vy=spec.speed*Math.sin(heading);
      p.face=sign(p.vx);
      remember(p);
      const hit=this.protected(t,p.route)?Infinity:crossing(p,t,p.vx,p.vy);
      if(hit<=1){
        advance(p,0,hit);
        p.item.finisher=--p.source.phiLeft===0;
        this.projectileContact(contacts,f,t,p,p.item);
        return false;
      }
      advance(p,0);
      if(p.x<p.r||p.x>640-p.r||p.y<spec.ceiling||p.y>FLOOR-p.r){
        if(p.x<p.r||p.x>640-p.r)p.vx*=-1;
        if(p.y<spec.ceiling||p.y>FLOOR-p.r)p.vy*=-1;
        p.x=clamp(p.x,p.r,640-p.r);p.y=clamp(p.y,spec.ceiling,FLOOR-p.r);
        p.bounces++;
        this.emit('phiBank',f,p.x,p.y);
      }
      if(p.age-p.delay<spec.life)return true;
      p.source.phiLeft--;
      return false;
    }

    fire(f,target,item,source=f.action) {
      if(item.kind==='phi')return this.phiVolley(f,item,source);
      const {kind,charge=0,lane=0,effect,finisher=false}=item;
      const spec=missiles[kind];
      const speed=item.speed??(kind==='arrow'?arrowSpeed(charge):spec.speed);
      let x=speed ? f.x+f.face*34:target.x, y=f.y-spec.h+lane;
      let vx=speed*f.face, vy=item.vy||0;
      const aimed=kind==='arrow';
      if(effect==='mindBall'){
        // Keep the spawn between the two fighters even at point blank.
        x=f.x+clamp(target.x-f.x,-30,30);
      }else if(effect==='phiOrb'){
        ({x,y}=phiPoint(f,item.index));
        const dx=target.x-x,dy=target.y-42-y;
        const factor=speed/Math.max(1,Math.hypot(dx,dy));
        vx=dx*factor;vy=dy*factor;
      } else if(item.straight) {
        x=f.x+30*f.face;
        y=f.y-42+lane;
      } else if(kind==='bottle') {
        x=source.x+35*source.face;
        y=source.y-spec.h;
        vx=speed*source.face;
      } else if(kind==='laserKnife') {
        x=f.x+44*f.face;
      } else if(kind==='shaker'||kind==='splash') {
        x=f.x+f.face*22;
      } else if(effect==='broadside') {
        const dir=f.face*item.dir,gap=(target.x-f.x)*dir;
        // Include enemies inside the barrel without aiming the spread.
        x=f.x+dir*(gap>0?clamp(gap,26,54):54);
        y=f.y-48;
        vx=speed*dir;
      } else if (kind==='chicken'||kind==='salamander') {
        x=f.x+f.face*28;
      } else if (kind==='trap') {
        // Fix the mine to the surface under the victim, never to a moving
        // character or to midair. The deck itself can still carry it.
        y=target.platform?.y??FLOOR;
      } else if (aimed) {
        // Portal volleys use parallel lanes around the selected line.
        // No arrow reads the opponent's position to correct its flight.
        ({x,y,vx,vy}=launchRay(f,speed,lane,item.vy||0));
      } else if (effect==='orbit') {
        x=clamp(target.x+item.offset,LEFT,RIGHT);
        y=target.y-112;
        vx=(target.x-x)/6;
        vy=11;
      } else if (kind==='meteor') {
        vy=16;
      }
      if(effect==='gravityWell'){
        x=clamp(target.x+36*sign(target.x-f.x),LEFT,RIGHT);
        y=target.y-42;
      }else if(kind==='gravity'){
        x=clamp(target.x-52*sign(target.x-f.x),LEFT,RIGHT);
        y=Math.max(48,target.y-132);
      }else if(effect==='airPull'){
        y=clamp(target.y-24,f.y-115,f.y-42);
      }else if(effect==='mindLift'){
        y=target.y-42;
      }else if(effect==='diveCannon'){
        x=f.x+f.face*14;y=f.y-36;
        const dx=clamp((target.x-x)*f.face,6,115),dy=Math.max(48,target.y-34-y);
        const factor=speed/Math.hypot(dx,dy);
        vx=f.face*dx*factor;vy=dy*factor;
      }else if(kind==='barbell'){
        x=f.x+f.face*33;
      }
      if(item.pull) {
        x=clamp(target.x-40*sign(target.x-f.x),LEFT,RIGHT);
        y=target.y-spec.h;
      }
      const p={owner:f.side,kind,x,y,startX:x,startY:y,charge,effect,finisher,
        vx,vy,aim:aimed?f.aim:undefined,r:item.r||spec.r,face:vx?sign(vx):f.face,age:0,move:source.name,route:kind==='trap'?'K':f.route,
        item,source,hits:0,nextHit:kind==='meteor'?13:0,weapon:kind==='arrow'?'bow':undefined};
      if(source.gold)p.golden=true;
      if(kind==='goldWheel'){
        p.turnAt=33;
        p.returning=false;
      }
      if(kind==='sodaBubble'){
        const d=clamp((target.x-f.x)*f.face,24,45);
        p.x=p.startX=f.x+f.face*d;
      }
      if(kind==='gravity'){
        p.centerY=Math.max(64,target.y-78);
        p.die=roll(.5)?1+Math.floor(Math.random()*6):0;
        if(p.die){
          // Leave throwing room on either side, including corner starts.
          const anchor=p.die>3?p.x:f.x;
          const left=anchor-129,right=anchor+129;
          p.guestX=left<58?right:right>582?left:
            Math.min(Math.abs(f.x-left),Math.abs(target.x-left))>
            Math.min(Math.abs(f.x-right),Math.abs(target.x-right))?left:right;
          p.guestFace=sign(anchor-p.guestX);
          p.guestY=p.die>3?p.centerY+78:f.y;
        }
      }
      if(kind==='arrow') {
        p.distance=0;
        if(item.straight)Object.assign(p,{straight:true,tier:item.tier});
      }
      if(kind==='bottle') {
        p.autonomous=true;
        p.route='S';
      }
      if(effect==='phiOrb'){
        // The extra hit has its own damage budget. It cannot confirm
        // a failed combo, spend ordinary star stacks or unlock a cancel.
        source.comboJab=f.route.length>1 && source.confirmed;
        p.autonomous=true;
        p.route='O';
      }
      if(!item.release && (vx||vy))beginFlight(p,f);
      if(kind==='bullet'||kind==='shell'||(kind==='blast'&&f.system==='gun'))p.firearm=true;
      if(kind==='trap' && target.platform)p.platform=target.platform;
      this.projectiles.push(p);
      if (item.release) p.launched=false;
      else if(effect!=='broadside'||!vy)
        this.emit('fire',f,x,y,{kind,charge,effect,finisher,face:p.face,index:item.index,move:p.move,route:p.route,
          straight:!!p.straight,tier:p.tier,coating:item.coating});
    }

    // The ball and the truck are stage objects before release. Neither
    // has an active hitbox while the character is positioning it.
    payload(p,f,target,contacts) {
      const truck=p.kind==='truck';
      const {item,source}=p;
      const time=source.time;
      if (!p.launched) {
        if (f.action!==source) return false;
        p.x=truck?f.x:f.x+40*p.face;
        p.y=truck?-45+(f.y-70)*Math.min(1,(time-1)/20)**2:f.y-29;
        if (truck && time===21) this.emit('catch',f,p.x,p.y,{kind:p.kind});
        if (time<item.release) { p.age++; return true; }
        p.launched=true;
        if (truck) {
          p.flightTime=clamp(Math.ceil(Math.abs(target.x-p.x)/22),13,26);
          p.vx=(target.x-p.x)/p.flightTime;
          p.startY=p.y;
          p.endY=(target.platform?.y??FLOOR)-37;
        }
        beginFlight(p,f);
        this.emit('fire',f,p.x,p.y,{kind:p.kind,finisher:true});
      }
      const dt=p.age+item.start-item.release;
      // The truck updates its vertical coordinate before testing contact.
      // Save the last rendered sample, including its apex, before doing so.
      if(truck)remember(p);
      if (truck) {
        const u=clamp(dt/p.flightTime,0,1);
        p.y=p.startY+(p.endY-p.startY)*u-150*u*(1-u);
      }
      const hitX=Math.abs(target.x-p.x)<=target.s.width+p.r;
      const hitY=p.y+(truck?37:p.r)>=target.y-74 && p.y-(truck?37:p.r)<=target.y;
      const active=!truck || dt>=p.flightTime*.58;
      const hit=active && hitX && hitY && !this.protected(target,p.route);
      const missed=truck?dt>=p.flightTime:p.x<0 || p.x>640;
      if (hit || missed) {
        if (hit) {
          contacts.push({f,target,power:item,face:p.face,move:p.move,route:p.route,p,
            x:target.x-p.face*target.s.width,y:target.y-34});
        } else this.emit('explode',f,p.x,p.y,{kind:p.kind});
        return false;
      }
      if(!truck)remember(p);
      p.x+=p.vx;
      p.age++;
      return true;
    }

    // Fields strike on scheduled beats, rather than restarting their
    // timeline whenever the opponent jumps out or walks back into range.
    periodic(f,t,amount,status) {
      const damage=Math.min(t.hp,wheelDamage(t,amount));
      if(!damage)return;
      t.hp-=damage;
      this.lifeTap(f,damage);
      this.emit('tickDamage',f,t.x,t.y-40,{status,damage,target:t.side});
    }

    // The event horizon is fixed in world space. It has its own damage clock,
    // independent of parry, block, hitstop on other hits, or the caster's pose.
    singularity(p,f,t) {
      const age=p.age++;
      if(p.die && p.die<=3 && age<=30){
        p.catchX=f.x;p.catchY=f.y-43;
      }
      if(p.die && age===30){
        if(p.die<=3){f.zoeDrain=180;f.drainCarry=0}
        this.emit('xDie',f,p.x,p.y,{die:p.die});
      }
      if(age<12){
        p.y=p.startY+(p.centerY-p.startY)*Math.pow((age+1)/12,2);
      }else if(age<102){
        const dx=p.x-t.x,dy=p.y-(t.y-38);
        if(Math.hypot(dx,dy)<=p.r){
          if(!t.grabbed&&!t.hauled&&!t.mindLift&&!t.backToss){
            t.x=clamp(t.x+clamp(dx*.11,-2.45,2.45),LEFT,RIGHT);
            if(!grounded(t))t.vy+=clamp(dy*.009,-.34,.34);
          }
          // Five passes of the blade inside the smaller, visible core.
          if(p.die>3 && age>=36 && age<=68 && (age-36)%8===0 && Math.hypot(dx,dy)<=88)
            this.periodic(f,t,5,'bladeStorm');
          if(age%6===0&&t.hp){
            const guarded=t.pose==='guard',guardBreak=guarded&&!p.broken&&roll(.10);
            if(guardBreak){
              p.broken=true;t.block=t.guardTap=0;
              this.stagger(t,24,0);
              this.emit('guardBreak',t,t.x,t.y-42,{attacker:f.side});
            }
            const damage=Math.min(t.hp,wheelDamage(t,p.item.damage));
            t.hp-=damage;chargeMeter(t,damage*1.05,true);
            this.lifeTap(f,damage);
            f.combo=f.comboTimer?f.combo+1:1;f.comboTimer=48;
            this.emit('hit',f,t.x,t.y-40,{kind:p.kind,move:'ultimate',route:'U',damage,combo:f.combo,
              effect:'gravityTick',stun:guardBreak?24:0,guardBreak,finisher:age===96||!t.hp,airSuper:!!p.source.airSuper});
          }
        }
      }
      return p.age<p.item.life;
    }

    mindBall(p,f,t,contacts) {
      const touch=h=>Math.abs(h.x-p.x)<=h.s.width+p.r&&p.y>=h.y-74-p.r&&p.y<=h.y+p.r;
      if(p.banks&&touch(f)){
        f.goldTime=180;
        this.emit('mindGold',f,f.x,f.y-42);
        return false;
      }
      // Aim only on the outbound leg. After a touch or bank the pearl
      // obeys its velocity, including when the opponent jumps over it.
      if(!p.hits&&!p.banks){
        const dx=t.x-p.x,dy=t.y-42-p.y;
        const dist=Math.hypot(dx,dy);
        if(dist>0){
          p.vx=dx*p.item.speed/dist;p.vy=dy*p.item.speed/dist;
          if(p.vx)p.face=sign(p.vx);
        }
      }
      if(!touch(t))p.inContact=false;
      else if(!p.inContact && p.hits<2 && !this.protected(t,p.route)){
        this.projectileContact(contacts,f,t,p,{damage:p.item.damage,stun:18,
          push:Math.abs(p.vx)*.8,lift:-p.vy*.85});
        p.hits++;
        p.inContact=true;
        if(t.parry||t.parried||t.bookTime)return false;
      }
      remember(p);
      advance(p,0);
      for(const [pos,vel,end] of [['x','vx',640],['y','vy',FLOOR]]){
        const edge=clamp(p[pos],p.r,end-p.r);
        if(p[pos]!==edge){
          p[pos]=2*edge-p[pos];p[vel]*=-1;
          p.face=sign(p.vx);p.banks=(p.banks||0)+1;
          p.inContact=false;
        }
      }
      return ++p.age<p.item.life;
    }

    // A captured fighter advances on the match clock, after both normal
    // movement passes. This keeps the throw identical from either player seat.
    lift(t,f){
      const lift=t.mindLift,a=++lift.age;
      const top=Math.max(87,lift.from-119);
      t.x=lift.x;
      t.y=a<=20?lift.from+(top-lift.from)*Math.sin(a*Math.PI/40):
        a<=28?top:top+(lift.floor-top)*((a-28)/14)**2;
      t.stun=Math.max(2,t.stun);
      if(a===8||a===16||a===24){
        const anchor=clamp(lift.x,126,514);
        const x=a===8?lift.x:anchor+(a===16?-102:102);
        this.projectiles.push({kind:'pyre',owner:f.side,x,y:lift.floor,age:0,r:37,life:mindfire.pyre,
          startX:x,startY:lift.floor,face:f.face,move:'hazard',route:'U',vx:0,vy:0,item:{}});
      }
      if(a>=42){
        t.mindLift=null;t.y=lift.floor;t.vy=0;
        this.stagger(t,12,0);
        // The lift deals 10 and the slam 15, before the eight-second burn.
        this.periodic(f,t,15,'mindSlam');
        if(t.hp)this.ignite(f,t,mindfire.super);
        this.emit('land',t,t.x,t.y);
      }
    }
    pyre(p,f,t){
      if(++p.age%30===0&&!t.bookTime&&Math.abs(t.x-p.x)<=p.r&&p.y-t.y<=32){
        this.periodic(f,t,1,'pyre');
        if(!t.scorch && t.hp && p.age%60===30)this.mindPulse(f,t);
      }
      return p.age<p.life;
    }

    toss(t,f){
      const grab=t.backToss,age=++grab.age;
      if(f.action!==grab.action){
        t.backToss=null;return;
      }
      const dir=grab.face;
      const frames=[[0,(grab.x-f.x)*dir,grab.y-f.y],[5,30,-52],[7,17,-60],[9,0,-66],[11,-23,-52],[12,-32,-39]];
      const end=frames.at(-1)[0];
      const i=frames.findIndex(r=>r[0]>=age),[s,x0,y0]=frames[i-1],[e,x1,y1]=frames[i];
      const mix=(age-s)/(e-s);
      t.x=clamp(f.x+dir*(x0+(x1-x0)*mix),LEFT,RIGHT);
      t.y=f.y+y0+(y1-y0)*mix;t.vy=0;t.vx=0;
      if(age>=end){
        t.backToss=null;
        this.stagger(t,32,-dir*13,-5);
        const damage=Math.min(t.hp,wheelDamage(t,11));
        t.hp-=damage;f.combo++;f.comboTimer=48;
        this.emit('hit',f,t.x,t.y-35,{damage,combo:f.combo,face:-dir,move:'special',
          route:'L',effect:'toss',stun:t.stun});
        this.freeze=Math.max(this.freeze,5);
      }
    }
    field(p,f,target,contacts) {
      if (p.kind==='beacon' && p.age<=15) p.x=target.x;
      const dx=p.x-target.x;
      const beat=p.item.pulses.find(b=>b.at===p.age);
      if (beat && !this.protected(target,p.route) &&
          Math.abs(dx)<=target.s.width+p.r && target.y>=p.y-p.r) {
        p.hits++;
        const power={damage:p.item.damage,push:0,lift:0,stun:15,...beat};
        contacts.push({f,target,power,face:p.face,move:p.move,route:p.route,p,
          x:target.x,y:target.y-40});
      }
      return ++p.age<missiles[p.kind].life;
    }

    // Traverse the same track in alternating directions, consuming a fixed
    // number of recorded ticks per step. Neither gravity nor aim is reapplied.
    retrace(p,contacts) {
      const f=this.fighters[p.owner],target=this.fighters[1-p.owner];
      const {path,direction,speedScale}=p;
      const end=direction>0?path.length-1:0;
      const vulnerable=!this.protected(target,p.route);
      let budget=speedScale,touch=false;
      while(budget>1e-8 && p.cursor!==end) {
        const i=direction>0?Math.floor(p.cursor)+1:Math.ceil(p.cursor)-1;
        const next=path[i],delta=i-p.cursor;
        const duration=Math.abs(delta*(next.time-path[i-direction].time));
        const amount=duration<=budget?1:budget/duration;
        const dx=(next.x-p.x)*amount,dy=(next.y-p.y)*amount;
        const hit=vulnerable?crossing(p,target,dx,dy):Infinity;
        const fraction=Math.min(1,hit);
        p.x+=dx*fraction;
        p.y+=dy*fraction;
        p.cursor+=delta*amount*fraction;
        if(duration>0){
          p.vx=dx*speedScale/(duration*amount);
          p.vy=dy*speedScale/(duration*amount);
          if(p.vx)p.face=sign(p.vx);
        }
        if(amount===1&&fraction===1) {
          p.x=next.x;p.y=next.y;p.cursor=i;
          if(next.element) {
            if(next.element.vertical){p.vx=-p.vx;p.face=-p.face}
            else p.vy=-p.vy;
            this.emit('bounce',f,p.x,p.y,{element:next.element,count:++p.bounces,face:p.face,
              kind:p.kind,reflected:true,returns:p.returns});
          }
        }
        if(hit<=1){touch=true;break}
        budget-=duration;
      }
      const crate=p.kind==='crate',done=p.cursor===end;
      const hand=done&&direction<0&&p.origin&&Math.abs(p.origin.x-target.x)<=target.s.width&&
        Math.abs(p.origin.y-target.y)<=30;
      if(vulnerable&&(touch||hand||done&&crossing(p,target,0,0)===0)) {
        this.projectileContact(contacts,f,target,p,p.item);
        return crate; // A successful crate parry keeps the same arena object.
      }
      if(!crate)p.age++;
      return !done;
    }

    // A burst or a multi-hit sweep leaves a stroke on every impact,
    // but its original action earns a single mark even after recovery.
    paint(f,target,source,x,y,face,move,route,rulerMode) {
      const first=!source.paint;
      if(first) {
        const marks=f.paint+(source.linked?2:1);
        source.paint=Math.min(3,marks);
        f.paint=marks%3;
      }
      this.emit('paint',f,x,y,{move,route,face,rulerMode,paint:source.paint,first});
      if(!first || source.paint!==3)return;
      // Account for this hit's decaying knockback exactly once. The mark
      // stays fixed, so sidestepping after the warning avoids the drop.
      const kind='ruler',delay=20;
      const column=clamp(target.x+target.vx/(1-knockbackDecay),LEFT,RIGHT);
      this.projectiles.push({
        kind,owner:f.side,move:'heavy',route:'R',face,
        x:column,y:-12,startX:column,startY:-12,vx:0,vy:13,
        r:missiles.ruler.r,age:0,delay,hits:0,nextHit:0,
        item:{damage:9,push:4,lift:2,stun:16}
      });
      this.emit('ruler',f,column,target.y,{kind,face,delay,route:'R',move:'heavy'});
    }

    // The outbound and returning shaker share one flight history. Both
    // legs can be parried, and either can connect once even at a wall.
    magneticRecall(p,f) {
      if(!p.returning && (p.age>=16 || p.x+p.vx<p.r || p.x+p.vx>640-p.r)){
        p.returning=true;
        p.nextHit=0;
        this.emit('shakerRecall',f,p.x,p.y);
      }
      if(!p.returning)return true;
      const dx=f.x-p.x,dy=f.y-43-p.y,dist=Math.hypot(dx,dy);
      if(dist<18)return false;
      p.vx=dx*15/dist;
      p.vy=dy*15/dist;
      p.face=sign(dx);
      return true;
    }

    // The outward and return legs share one damage allowance. Aim the
    // return at the moving hand instead of the original release point.
    wheelFlight(p,f) {
      if(!p.returning && (p.age>=p.turnAt||p.x+p.vx<p.r||p.x+p.vx>640-p.r))
        p.returning=true;
      if(!p.returning)return true;
      const dx=f.x+f.face*24-p.x,dy=f.y-43-p.y,dist=Math.hypot(dx,dy);
      if(dist<19&&p.age>0)return false;
      if(dist>0){
        p.vx=dx*19/dist;
        p.vy=dy*19/dist;
        p.face=sign(dx);
      }
      return true;
    }

    projectileContact(contacts,f,target,p,power) {
      // One recoil, hitstop and damage readout per simultaneous spread.
      // Parries still need every individual pellet and its return path.
      if(p.effect==='broadside' && !target.parry && !(p.reflected&&target.returnWindow)) {
        const same=contacts.find(c=>c.f===f && c.p?.effect==='broadside' &&
          c.p.item.index===p.item.index && c.p.returns===p.returns);
        if(same) {
          same.power={...same.power,damage:same.power.damage+power.damage};
          return;
        }
      }
      contacts.push({f,target,power,face:p.face,move:p.move,route:p.route,p,
        x:clamp(p.x,target.x-13,target.x+13),y:clamp(p.y,target.y-70,target.y-5)});
    }

    // The road stays at floor height even when the dash began on a deck.
    // A blocked hit spends the car's one contact but it still exits the arena.
    passCar(p,f,t,contacts) {
      if(p.age++<p.delay)return true;
      if(!p.launched){
        p.launched=true;
        this.emit('riverPass',f,p.x+p.face*p.r,p.y,{face:p.face});
      }
      p.x+=p.vx;
      const front=(t.x-p.x)*p.face;
      if(!p.hits && t.y>=FLOOR-38 && front<=p.r+t.s.width && front>=-p.r-t.s.width &&
          !this.protected(t,p.route)){
        p.hits=1;
        this.projectileContact(contacts,f,t,p,p.item);
      }
      return p.x>-p.r-84&&p.x<640+p.r+84;
    }

    flight(p,contacts) {
      if(p.reflected)return this.retrace(p,contacts);
      const spec=missiles[p.kind], item=p.item;
      const f=this.fighters[p.owner],target=this.fighters[1-p.owner];
      if(p.kind==='shaker' && !this.magneticRecall(p,f))return false;
      if(p.kind==='goldWheel' && !this.wheelFlight(p,f))return false;
      if(p.kind==='riverCar')return this.passCar(p,f,target,contacts);
      if(p.kind==='ruler' && p.age<p.delay) {
        if(++p.age===p.delay)this.emit('fire',f,p.x,p.y,
          {kind:p.kind,face:p.face,route:p.route,move:p.move});
        return true;
      }
      if (p.kind==='trap') {
        // A clean headbutt gives the defender twelve ticks to guard or jump.
        if(++p.age<item.start)return true;
        // A trap checks feet on the same surface, not airborne hurtboxes.
        if (grounded(target) && target.y===p.y && Math.abs(target.x-p.x)<=p.r+target.s.width &&
            !this.protected(target,p.route)) {
          contacts.push({f,target,power:item,face:p.face,move:p.move,route:p.route,p,x:p.x,y:p.y});
          this.emit('explode',f,p.x,p.y,{kind:p.kind});
          return false;
        }
        return p.age<spec.life;
      }
      if (item.release) return this.payload(p,f,target,contacts);
      if (p.kind==='sodaBottle'){
        // A floor pickup is neither an airborne projectile nor a global stun.
        if(++p.age>=item.life)return false;
        // Show the bottle before collision, and let the caster's last bubbles clear.
        if(p.age<=10||this.projectiles.some(q=>q.owner===p.owner&&q.kind==='sodaBubble'&&!q.dead))return true;
        if(Math.abs(p.x-target.x)>p.r+target.s.width||Math.abs(target.y-p.y)>24||
            target.sodaStun||this.protected(target,'U'))return true;
        if(target.bookTime){target.bookFlash=10;return false}
        this.stagger(target,60,0,0,true);
        target.sodaStun=60;
        this.emit('daze',target,target.x,target.y-84,{duration:60,attacker:f.side});
        return false;
      }
      if (p.kind==='gravity')return this.singularity(p,f,target);
      if (p.kind==='phi')return this.phiFlight(p,f,target,contacts);
      if (p.kind==='pyre')return this.pyre(p,f,target);
      if (p.effect==='mindBall')return this.mindBall(p,f,target,contacts);
      if (p.effect==='gravityWell') {
        if(!p.age&&!this.protected(target,p.route))
          this.projectileContact(contacts,f,target,p,item);
        if(p.pulling&&Math.hypot(p.x-target.x,p.y-target.y+42)<=p.r)
          target.x=clamp(target.x+clamp((p.x-target.x)*.16,-2.2,2.2),LEFT,RIGHT);
        return ++p.age<item.life;
      }
      if (item.pulses) return this.field(p,f,target,contacts);
      if (p.kind==='singularity' && !p.effect && Math.abs(target.x-p.x)<105 && !target.block && target.pose!=='guard') {
        target.x+=clamp((p.x-target.x)*.12,-3,3);
      }
      if(!p.history && (p.vx||p.vy))beginFlight(p,f);
      const limit=item.limit||spec.limit||1;
      const follow=p.kind==='particle' && !p.reflected && p.source.particleHit;
      if (!this.protected(target,p.route,follow) && p.age>=p.nextHit && Math.abs(target.x-p.x)<=p.r+target.s.width &&
          p.y-p.r<=target.y && p.y+p.r>=target.y-74) {
        const last=++p.hits>=limit;
        // A bank shot earns distance on every leg. A parried arrow already
        // carries its original range bonus in the reflected damage.
        // For a straight volley, measure up to the front of the hurtbox.
        // The overshoot within the last tick depends on charge speed.
        if(p.straight) {
          const depth=p.r+target.s.width-(target.x-p.x)*p.face;
          p.distance=Math.max(0,p.distance-Math.min(depth,Math.abs(p.vx)));
        }
        // Banked Jessica arrows lose power instead of farming range on mirrors.
        // No effect on Lily, direct shots or a parry returning its recorded hit.
        const bank=f.id==='jessie'&&p.kind==='arrow'&&!p.reflected&&p.bounces;
        const bonus=bank?(bank===1?-.25:-.45):p.kind==='arrow'&&!p.reflected?Math.min(.6,(p.distance||0)/1000):0;
        const power={
          damage:item.damage*(1+bonus),rangeBonus:Math.round(bonus*100),
          push:item.push??(last?7:0),
          lift:item.lift??(last?3:0),
          stun:p.age<4 && item.nearStun ? item.nearStun : item.stun??(last?19:12),
          bind:item.bind,mute:item.mute,finisher:p.finisher && last
        };
        if(p.kind==='shaker' && p.returning)
          Object.assign(power,{damage:8,push:7,stun:21});
        // A ranged heavy can only be cancelled after its own projectile
        // touches the opponent, never from a previous shot still in flight.
        if ((p.route==='K'||p.kind==='goldWheel') && f.action===p.source) {
          f.action.connected=true;
          f.action.hitTime=f.action.time;
        }
        this.projectileContact(contacts,f,target,p,power);
        if((last&&p.kind!=='shaker'&&p.kind!=='goldWheel')||target.parry||target.parried)return false;
        if(p.kind==='goldWheel'){
          p.turnAt=Math.min(p.turnAt,p.age+5);
          p.nextHit=spec.life;
        }else p.nextHit=p.kind==='shaker'?Infinity:p.age+(item.interval||spec.interval);
      }
      const step=p.history&&remember(p);
      if(p.kind==='arrow') {
        const {vx,vy}=p;
        const contact=arrowStep(p,this.elements);
        if(p.spent)return false;
        if(contact) {
          Object.assign(step,{bounce:contact,vx,vy});
          this.emit('bounce',f,contact.x,contact.y,
            {element:contact.element,count:p.bounces,face:p.face,kind:p.kind});
        }
      } else advance(p,spec.gravity||0);
      if(p.kind==='ruler' && p.y>=FLOOR) {
        this.emit('explode',f,p.x,FLOOR,{kind:p.kind,face:p.face,route:p.route,move:p.move});
        return false;
      }
      if(p.kind==='bottle' && (p.y>=FLOOR || p.x<0 || p.x>640)) {
        this.emit('bottleBreak',f,p.x,Math.min(p.y,FLOOR),{kind:p.kind,face:p.face});
        return false;
      }
      return ++p.age<(item.life||spec.life||158) && p.x> -p.r && p.x<640+p.r && p.y<FLOOR+p.r;
    }

    stagger(f,stun,vx,vy=0,dazed=false) {
      if(f.lassoTime||f.lassoPull)this.endLasso(f);
      if(f.variant==='buddhaSpin')this.endWheels(f);
      this.cancelReload(f);
      f.bottlePull=0;
      f.frozen=0;
      if(f.bar?.age<0)f.bar=null;
      if(f.action?.haul && !f.action.haul.done)this.releaseHaul(this.fighters[1-f.side]);
      this.cancelCharge(f);
      if(f.carry)this.drop(f);
      if(f.grabbed)this.drop(this.fighters[1-f.side]);
      f.grabTime=f.throwTime=f.thrown=0;
      f.action=null;
      f.aiming=false;
      f.aim=0;
      f.stun=f.stunMax=Math.max(f.parryDaze,f.sodaStun||0,stun);
      f.daze=f.parryDaze||(dazed?stun:0);
      f.pose=f.daze?'daze':'hurt';
      f.progress=0;
      f.vx=vx;
      f.drift=0;
      f.route=f.variant='';
      f.drawing=false;
      f.charge=0;
      f.queue.length=0;
      f.pursuit='';
      f.pending=null;
      f.dirs.length=0;
      // Light follow-ups use JJ, JK, etc. A fresh jab must not reset the
      // string while the opponent is still in hitstun from a previous one.
      f.starterLock=stun+4;
      if(vy)f.platform=null;
      if (vy||!grounded(f)) f.vy=vy;
    }

    parry(f,t,p,x,y,damage,water=false) {
      const flying=!!(p?.history||p?.path);
      const returns=flying?(p.returns||0)+1:0;
      const baseDamage=p?.baseDamage??damage;
      const speedScale=1+.25*returns;
      // Linear gains avoid exponential damage. Very small bullets still
      // gain at least one damage point every time they change hands.
      const returnDamage=flying?Math.max(baseDamage+returns,Math.round(baseDamage*(1+.20*returns))):0;
      // A shotgun can touch the shield several times on one tick. Reverse
      // every pellet, but award the parry, meter and daze only once.
      if(water){
        t.shieldFlash=10;
        this.emit('parry',t,x,y,{kind:p.kind,damage:0,attacker:f.side,duration:0,
          reflected:true,water:true,returns,speedScale,returnDamage});
      }else if(!t.parried&&!t.rallied) {
        t.rallied=!!p?.reflected;
        t.parried=!t.rallied;
        t.returnWindow=0;
        t.energy=Math.min(100,t.energy+20);
        t.parry=t.block=0;
        if(isParryWeapon(t))t.riposte=60;
        this.freeze=Math.max(this.freeze,6);
        const reflectedDamage=p?0:wheelDamage(f,7);
        this.emit('parry',t,x,y,{kind:p?.kind,damage:reflectedDamage,attacker:f.side,
          duration:30,reflected:flying,returns,speedScale,returnDamage});
        if(!p)f.hp=Math.max(0,f.hp-reflectedDamage);
        f.parry=f.parryTap=f.returnWindow=f.block=f.dazeWindow=f.dazeHits=0;
        f.returnTap=false;
        f.parryDaze=30;
        f.dazeCD=Math.max(f.dazeCD,150);
        this.stagger(f,30,p?0:t.face*2,0,true);
        f.starterLock=0;
        this.emit('daze',f,f.x,f.y-88,{duration:30,attacker:t.side,parry:true});
      }
      if(!p)return;
      p.dead=true;
      if(!flying)return; // A trap or a stationary field simply dissipates.
      const crate=p.kind==='crate';
      const path=p.path||returnPath(p);
      const cursor=p.path?p.cursor:path.length-1;
      const ratio=speedScale/p.speedScale;
      const item={damage:returnDamage,push:7,lift:3,stun:19,limit:1};
      if(p.effect==='broadside')item.index=p.item.index;
      if(p.item?.coating)item.coating=p.item.coating;
      if(p.straight)Object.assign(item,{stun:p.item.stun,lift:0});
      if(p.kind==='particle')Object.assign(item,{index:p.item.index,push:.5,lift:0,stun:6});
      const reflected={...p,dead:false,owner:t.side,originalOwner:p.reflected?p.originalOwner:f.side,face:-p.face,
        path,cursor,direction:p.path?-p.direction:-1,history:null,returns,speedScale,baseDamage,
        countering:false,considered:false,vx:-p.vx*ratio,vy:-p.vy*ratio,
        age:0,delay:0,hits:0,bounces:0,nextHit:0,finisher:false,reflected:true,
        move:crate?'throw':'heavy',route:crate?'G':'',source:null,item};
      if(crate)Object.assign(p,reflected);
      else this.projectiles.push(reflected);
    }

    impact({f,target:t,power,move,face,route,x,y,p,def,action}) {
      if(t.bookTime && t.hp && f.side!==t.side){
        t.bookFlash=10;t.bookSide=p?.vx?-sign(p.vx):sign(f.x-t.x);
        this.emit('block',f,x,y,{move,route,damage:0,combo:0,book:true,face,kind:p?.kind});
        if(p?.kind==='crate')this.shatter(p);
        if(p?.effect==='gravityWell')p.dead=true;
        return;
      }
      if(f.id==='yang' && action?.linked && t.bind && action.hitIndex===action.def.hits.length-1)
        power={...power,damage:power.damage+4,lift:8,push:5};
      const piercing=move==='ultimate' && f.system==='orbit';
      const armor=!piercing && armored(t);
      // Only authored overhead attacks qualify. A positive vy alone
      // also matches falling fighters, lobbed arrows and deflections.
      const drop=p && !p.reflected;
      const physicalDrop=drop && (p.kind==='ruler'||p.kind==='truck'||
        p.kind==='rapier' && route==='U');
      if(drop && (p.kind==='meteor'||p.kind==='star' && p.effect==='orbit'))
        power={...power,mute:180};
      if(drop && p.kind==='beacon')power={...power,disarm:180};
      const panLaunch=f.id==='pan' && route==='K' && !p && action?.charge===1;
      const {push,lift}=panLaunch?{push:11,lift:9}:power;
      let stun=power.stun, dazed=false, bladeStagger=0;
      const detached=route==='G'||p?.reflected||p?.kind==='ruler'||p?.autonomous;
      const source=detached?null:p?.source||action||f.action;
      const rulerMode=!p && f.rulerMode;
      // A volley keeps its launch properties through weapon swaps and
      // returns. Reflected damage was already scaled on the first parry.
      const round=p?.kind==='bullet'||p?.kind==='shell';
      const ordinaryShot=round && p.effect!=='scatter' && move!=='ultimate';
      const basic=route==='K'||route==='JJJ'||branches[f.id].has(route);
      const bottle=p?.kind==='bottle'&&!p.reflected;
      const noStagger=p?.effect==='phiOrb' || p?.effect==='cannon' || p?.kind==='splash' || (p?.kind==='bottle'&&!bottle) || ordinaryShot || p?.kind==='particle' ||
        (!p && basic && !rulerMode && !['snap','gloveJab','gravityUpper','armJab','armBash'].includes(def?.variant) && (f.system==='gun'||f.system==='orbit'));
      // Scale the accumulated damage, so rounding cannot favor rapid fire.
      const baseScale=detached || p?.kind==='phi' || p?.kind==='goldWheel' || p?.effect==='discCannon' ||
        rulerMode || source?.def.gunMode || (f.system==='gun' && (route==='K'||route==='L')) ? 1 :
        f.beast && !p && route!=='U' ? 1.2*1.35 :
        (f.system==='blade'||f.system==='fist')?1.2:.8;
      const normal=/^(J|JJ|JJJ|K|AJ|AK)$/.test(route);
      const weight=f.barbell&&!detached&&route!=='U'&&p?.kind!=='barbell'?1.3:1;
      const scale=baseScale*(ordinaryShot&&!p.reflected?.75:1)*weight;
      // Gold is captured on release. Do not strengthen an old projectile in flight.
      const gold=source?.gold&&!detached?(p?.kind==='particle'?1:route==='K'?4:0):0;
      const prev=source?.baseDamage||0;
      const raw=Math.round((prev+power.damage)*scale)-Math.round(prev*scale)+gold;
      const impact=normal&&!detached ? Math.round(raw*(t.scorch?1.5:t.exposed?1.25:1)) : raw;
      if (source) source.baseDamage=prev+power.damage;
      const rally=p?.reflected&&p.countering&&(t.returnWindow||t.rallied)&&canRally(t);
      if(t.waterShield&&t.hp&&(p?.history||p?.path)&&p.kind!=='crate'&&roll(.4)){
        this.parry(f,t,p,x,y,impact,true);
        return;
      }
      if ((t.parry||t.parried||rally) && !def?.unparryable) {
        this.parry(f,t,p,x,y,impact);
        return;
      }
      // Parry always resolves first. Only actual blade contact can crack
      // guard, never a flying slash, a thrown object or pistol fire.
      const greatsword=!!def?.greatsword && !p;
      const guardBreak=t.pose==='guard' && !p && !def?.seize && !def?.grapple && f.system==='blade' &&
        (greatsword || !f.gunMode) && (def?.variant!=='redRush'||action.hitIndex===3) && (panLaunch || roll(greatsword ? .75 : .25));
      const particle=p?.kind==='particle';
      const volley=particle && !p.reflected;
      const repeat=volley && source.particleHit;
      // Particles pass through a raised shield without knocking it down.
      // A defender who keeps holding guard still blocks the follow-up.
      const throughGuard=particle && t.pose==='guard';
      const blocked=t.pose==='guard' && !guardBreak && !throughGuard;
      const bulletGuard=blocked && !!p?.firearm;
      // The projectile owns the coating, so a parry transfers it as well.
      const coating=p?.item?.coating;
      const venomBonus=coating==='venom'?2*t.poisonStacks:0;
      // Keep original particle chip while letting a parry return the full hit.
      const damage=throughGuard && volley ? 1 : impact;
      const dealt=wheelDamage(t,blocked ? (bulletGuard?0:Math.max(0,Math.min(t.hp-1,Math.floor(damage*.2))))
        : (armor&&!t.wheelTime?Math.ceil(damage*.65):damage)+venomBonus);
      // Resolve active defense first. A zero-damage block never uses the
      // sword. Interception consumes the incoming contact, including a crate.
      if(t.rapier && !t.rapierCD && dealt>0 && t.hp && f.side!==t.side && roll(rapier.blockChance)) {
        t.rapierCD=rapier.blockCD;
        t.rapierBlock=rapier.flash;
        // A shared guard cooldown keeps five blades from granting immunity.
        // Recall the newest blade only. The others finish their attacks.
        const guard=t.rapiers.at(-1);
        guard.strike=0;
        guard.next=Math.max(guard.next,rapier.flash+1);
        this.rapierStatus(t);
        this.emit('rapierBlock',t,x,y,{attacker:f.side,kind:p?.kind,prevented:dealt});
        if(p?.kind==='crate')this.shatter(p);
        return;
      }
      // Even a blocked round or a non-staggering particle can spoil a
      // reload. A parry or the roaming rapier intercepted the hit above.
      this.cancelReload(t);
      if(volley && !repeat) {
        source.particleHit=true;
        // Late particles can't cancel a subsequent attack.
        if(source===f.action) {
          source.connected=true;
          source.hitTime=source.time;
        }
      }
      if(guardBreak) {
        t.block=t.guardTap=0;
        if(greatsword)t.parry=t.parryTap=0;
        this.emit('guardBreak',t,x,y,{attacker:f.side,greatsword,panLaunch});
      }
      const air=(route==='AJ'||route==='AK') && def?.variant!=='plunge';
      const motion=route==='M'?(rulerMode?rulerLauncher:motions[f.id]).guide.name:'';
      // An incidental thrust must not shorten a combo's hitstun, remove
      // a daze or overwrite the momentum of a knockback in progress.
      const zhou=p?.kind==='zhou';
      const assist=p?.autonomous && !zhou && !bottle && t.stun;
      const react=!noStagger && !armor && !throughGuard && !assist;
      let status;
      if(coating&&!blocked&&dealt>0&&t.hp>dealt) {
        if(coating==='venom') {
          status='poison';
          t.poison=t.poisonSpan=406;
          t.poisonStacks++;
        } else if(react && !t.parryDaze) {
          status=['burn','frozen','daze'][Math.floor(Math.random()*3)];
          if(status==='daze'&&t.dazeCD)status='burn';
          if(status==='burn')t.burn=240;
        }
      }
      if (blocked) {
        if(!noStagger) {
          t.block=Math.round(stun*.46);
          if(f.system!=='orbit'||detached)t.vx=face*Math.max(1.45,Math.abs(push)*.52);
        }
      } else {
        // Keep counting a connected input string or volley even when
        // the defender remains free to interrupt it.
        // A bonus star may arrive before or after its parent jab. Count
        // both contacts together without treating the star as a jab confirm.
        const bonusJab=p?.effect==='phiOrb'&&!p.reflected?p.source:null;
        const follow=source && (repeat || source.phiHit || source.landed || (route.length>1 && /^[JK]/.test(route))) ||
          bonusJab && (bonusJab.landed||bonusJab.comboJab);
        if(bonusJab)bonusJab.phiHit=true;
        f.combo=t.stun || follow ? f.combo+1 : 1;
        if(source && !throughGuard && dealt>0)source.landed=true;
        f.comboTimer=48;
        if (react) {
          // Gun users recover more slowly. Blade and fist hits stagger
          // harder, but their projectiles have no melee bonuses.
          const close=!p && !f.gunMode && (f.system==='blade'||f.system==='fist');
          if ((t.system==='gun'||t.gunMode) && p?.kind!=='phi') stun+=4;
          if (close) stun+=3;
          if(p?.effect==='discCannon'&&!p.reflected&&!t.parryDaze&&t.hp>dealt){
            dazed=true;
            stun=60;
            t.dazeWindow=t.dazeHits=0;
            t.dazeCD=150;
          } else if(bottle && !t.parryDaze && t.hp>dealt){
            dazed=true;
            stun=Math.max(30,t.daze);
            t.dazeWindow=t.dazeHits=0;
            t.dazeCD=150;
          } else if(physicalDrop && !t.parryDaze && t.hp>dealt) {
            dazed=true;
            stun=90;
            t.dazeWindow=t.dazeHits=0;
            t.dazeCD=150;
          } else if(zhou && t.hp>dealt) {
            // This is a timed assist, independent of the class daze roll.
            dazed=true;
            stun=30;
            t.dazeWindow=t.dazeHits=0;
            t.dazeCD=150;
            (p.support||f.zhou).hit=true;
            this.emit('zhouHit',f,x,y,{face,duration:30});
          } else if(greatsword && guardBreak && t.hp>dealt) {
            // A shattered guard guarantees half a second of daze even
            // during the cooldown for the ordinary three-hit daze.
            t.dazeWindow=t.dazeHits=0;
            t.dazeCD=150;
            dazed=true;
            stun=30;
          } else if (p?.straight && !t.parryDaze && t.hp>dealt) {
            // Every arrow can be blocked or parried separately. Do not
            // stack the daze or shorten it with the trailing lanes.
            dazed=true;
            stun=Math.max(power.stun,t.daze);
            t.dazeWindow=t.dazeHits=0;
          } else if (!motion && !air && !t.dazeCD && t.hp>dealt) {
            if (close && move!=='ultimate') {
              if (!t.dazeHits) t.dazeWindow=100;
              dazed=++t.dazeHits===3;
            }
            if (power.daze||status==='daze')dazed=true;
            // Roll once per fist attack. The ball and truck carry their
            // original action, even if their owner has already recovered.
            if (!dazed && f.system==='fist' && source && !source.dazeRolled) {
              const heavy=close && move==='heavy';
              const final=move==='ultimate' && power.finisher && !p?.reflected;
              if (heavy || final) {
                source.dazeRolled=true;
                dazed=roll(final ? .5 : .25);
              }
            }
            if (dazed) {
              t.dazeWindow=t.dazeHits=0;
              t.dazeCD=150;
              stun=status==='daze'?54:stun+12;
            }
          }
          // Only the first cut against a recovered target earns extra
          // hitstun. Multi-hit strings and existing dazes keep their timing.
          if(!p && action?.bladeBonus && action.hitIndex===0 && !t.stun && !dazed && t.hp>dealt) {
            bladeStagger=action.bladeBonus;
            stun+=bladeStagger;
          }
          // Do not let the returning object shorten or restart the
          // original 30-tick parry timer. A late return is a normal hit.
          if(p?.reflected&&t.parryDaze)stun=t.parryDaze;
          if(status==='frozen') {
            stun=60;
            this.stagger(t,stun,0);
            t.frozen=stun;
          } else this.stagger(t,stun,face*push,-lift,dazed);
          if(bottle&&dazed)t.bottlePull=12;
          if(p?.reflected&&t.parryDaze)t.starterLock=0;
          if(p?.kind==='fighter') {
            t.thrown=stun;
            t.wakeup=stun+9;
            t.knockdown='';
          }
          if(t.hp>dealt)for(const status of ['mute','bind','disarm']){
            if(!power[status])continue;
            t[status]=Math.max(t[status],power[status]);
            if(status==='disarm') {
              t.queue=t.queue.filter(q=>q.letter!=='J'&&q.letter!=='K');
              if(t.charging&&!t.drawing)this.cancelCharge(t);
            }
            if(status==='bind')t.jumpTap=0;
            if(status==='mute'){
              if(t.system==='orbit')t.parryTap=0;
            }
            this.emit(status,t,t.x,t.y-88,{duration:t[status],attacker:f.side});
          }
          if (dazed && !(p?.straight && source?.dazeApplied)) {
            if(p?.straight && source)source.dazeApplied=true;
            this.emit('daze',t,t.x,t.y-88,{duration:stun,attacker:f.side});
          }
          if (motion || air) {
            t.juggle=route;
            t.juggleLock=stun+7;
            if (motion) {
              f.chainName=motion;
              f.chainTimer=78;
              this.emit('chain',f,x,y,{name:motion,route,move});
            } else {
              f.pursuit=route==='AJ'?'AK':'U';
              f.vy=route==='AJ'?-4.5:6;
            }
          } else if (route==='U' && t.juggle==='U') {
            t.juggleLock=stun+7;
          }
        }
        const completed=route?.length>=3 && !branches[f.id].has(route);
        if(f.system==='orbit' && !throughGuard && dealt>0 && t.hp>dealt && !detached){
          if(f.id==='tony' && route==='K' && p?.effect==='cannon')this.toxin(f,t,1);
          if(completed && /^[JK]/.test(route) && source?.confirmed && !source.orbitProc &&
              (f.id==='zoe'||!p||Math.abs(f.x-t.x)<=96 && Math.abs(f.y-t.y)<=76))
            this.orbitCombo(f,t,source);
        }
        if(f.id==='yang' && !p && action && action.hitIndex===action.def.hits.length-1 &&
            (completed&&action.confirmed || action.linked&&route==='K' || air&&route==='AK'))
          this.summonRapier(f);
        if (react && completed && lift>0) {
          t.knockdown=route;
          t.wakeup=Math.max(stun,Math.ceil(2*lift/.48)+1)+6;
        }
        // A ranged K replaces a melee opener, so keep the opener's orbit
        // reward. Steve's seven-stream pour never earned orbits per stream.
        const opener=!p && def?.variant!=='kickWave' || p?.effect==='cannon' && p.kind==='orb' && !detached;
        if (f.system==='orbit' && (opener || volley && !repeat)) this.orbit(f,1+(def?.bonusOrbit||0));
        if (f.system==='fist') {
          f.flurry=Math.min(6,f.flurry+1);
          f.flurryTimer=108;
        }
        if (t.system==='fist' && !repeat && !throughGuard)t.flurry=Math.max(0,t.flurry-2);
        if (def?.refill) {
          f.ammo=Math.min(f.mag,f.ammo+def.refill);
          f.reload=0;
        }
        if (completed) {
          const name=rulerMode?ruler.finishers[route]?.[0]:combos[f.id].find(c=>c[0]===route)?.[1];
          if (name) {
            if (f.chainName!==name) this.emit('chain',f,x,y,{name,route,move});
            f.chainName=name;
            f.chainTimer=66;
          }
        }
      }
      if(status&&status!=='daze')this.emit(status,t,x,y,{
        duration:t[status],stacks:t.poisonStacks,attacker:f.side
      });
      // Repulsion never cancels a normal's target action. Give a particle
      // volley its strongest push at the end so the last orb can still land.
      // Keep authored pulls inside strings and supers until their finishers.
      if(f.system==='orbit'&&!detached&&!blocked&&!throughGuard&&!armor&&dealt>0 &&
          !['gravityWell','mindLift'].includes(p?.effect)&&
          !(f.id==='zoe'&&['J','JJ','L'].includes(route))) {
        const cast=route==='P'||route==='L'||move==='special';
        const normal=basic||route==='AJ'||route==='AK'||particle;
        const impulse=def?.variant==='kickWave'?5:cast?10.5:normal?particle?(p.item.index===2?2.6:.75):route==='K'?5+2*(p?.charge||0):2.3:0;
        if(impulse){
          const out=t.x===f.x?f.face:sign(t.x-f.x);
          t.vx=out*Math.max(impulse,t.vx*out);
        }
      }
      // Transfer knockback to the attacker when the defender is cornered.
      const wall=face>0?RIGHT-t.x:t.x-LEFT;
      if (!p&&!armor&&!noStagger&&wall<30&&push>4) f.vx-=face*push*.65;
      this.lifeTap(f,Math.min(t.hp,dealt));
      t.hp=Math.max(0,t.hp-dealt);
      if(!blocked&&dealt>0&&t.hp){
        if(p?.effect==='gravityWell')p.pulling=true;
        if(p?.effect==='mindLift'&&react){
          t.mindLift={age:0,x:t.x,floor:FLOOR,from:t.y};
          t.platform=null;t.vx=t.vy=0;
        }
        if(def?.variant==='detectives'&&action.time===25&&react&&f.action===action){
          action.captured=true;t.detectiveHold=action;
          t.vx=t.vy=0;
        }
        if(def?.variant==='lasso'&&react&&f.action===action){
          f.lassoTime=lassoFrames;
          f.lassoTaps=f.lassoPull=0;
          f.lassoX=t.x;f.lassoY=t.y-42;
          action.def.length=action.time+lassoFrames+pullFrames+12;
          this.emit('lassoStart',f,f.lassoX,f.lassoY,{target:t.side,duration:lassoFrames});
        }
        if(def?.variant==='spiralUpper'&&react&&f.action===action){
          t.backToss={age:0,x:t.x,y:t.y,face:f.face,action};
          t.platform=null;
        }
      }
      if(def?.seize && source && !source.haul && f.action===source && !armor && !blocked && t.hp)
        this.seize(f,t);
      if(source && !blocked && dealt>0)this.linkHit(f,t,source,route,p,power,x,y,face);
      if(f.id==='fei' && source && !p && !blocked && dealt>0)
        this.hookContact(f,t,source,route,x,y,face);
      // A parry sends the lock back with the knife. Only the original
      // throw can call Steve. Never mute the victim's super or Q here.
      if(p?.kind==='laserKnife' && !blocked && dealt>0 && t.hp) {
        t.lLock=360;
        if(t.drawing)this.cancelCharge(t);
        t.queue=t.queue.filter(input=>input.letter!=='L');
        if(motions[t.id].guide.key==='L')t.pending=null;
        this.emit('lLock',t,t.x,t.y-88,{duration:t.lLock,attacker:f.side});
        if(!p.reflected)this.callSteve(f,face);
      }
      if(f.id==='x' && source && p?.kind==='bullet' && !blocked && dealt>0 && t.hp)
        this.pistolHit(f,t,source);
      if(f.id==='sample' && source && !blocked && dealt>0)
        this.paint(f,t,source,x,y,face,move,route,rulerMode);
      // 长谈 compares actual health after resolving the trap's damage.
      if (p?.kind==='trap' && dealt>0 && t.hp>f.hp) {
        this.cancelCharge(t);
        t.silence=120;
        t.action=t.pending=null;
        t.queue.length=t.dirs.length=0;
        t.drawing=false;
        t.route=t.variant=t.pursuit='';
        this.emit('silence',t,t.x,t.y-88,{duration:t.silence,attacker:f.side});
      }
      if(!repeat) {
        if (move!=='ultimate' && !p?.autonomous)chargeMeter(f,damage*(blocked?.55:1.45));
        const spell=p?.kind==='particle' || (route!=='G' && !p?.reflected && f.system==='orbit') ||
          (p?.reflected && ['star','orb','gravity','singularity','meteor','blast'].includes(p.kind));
        chargeMeter(t,damage*(blocked?.6:1.05),!blocked && (p?.firearm||round||spell));
      }
      const finisher=move==='ultimate' && !blocked && (!!power.finisher || !t.hp);
      if(!blocked && react)this.armWall(t,f,move,route,p);
      if (route==='U' && p?.kind==='ball' && !p.reflected && f.action===source)source.smokeAt=source.time+5;
      const impactFrames=noStagger ? 0 : def?.variant==='snap' && basic ? 2 : move==='ultimate' ? (finisher?8:damage<=4?1:2)
        : blocked?2:damage<=5?2:damage>=13?6:4;
      this.freeze=Math.max(this.freeze,impactFrames);
      this.emit(blocked?'block':'hit',f,x,y,{
        damage:dealt,combo:blocked?0:f.combo,face,move,route,kind:p?.kind,effect:p?.effect,finisher,
        stun:!blocked&&react?stun:0,dazed,bladeStagger,bounces:p?.bounces||0,distance:p?.distance||0,
        throughGuard,index:def?.fencing?action?.hitIndex:p?.item?.index,fencing:def?.fencing,rulerMode,straight:!!p?.straight,tier:p?.tier,coating,
        rangeBonus:power.rangeBonus||0,guardBreak,bulletGuard,greatsword,charge:route==='K'||def?.variant==='plunge'?source?.charge||0:0,
        projectileX:p?.x,projectileY:p?.y,reflected:!!p?.reflected,returns:p?.returns||0,motion,air,airSuper:!!source?.airSuper
      });
      if(p?.kind==='crate')this.shatter(p);
    }

    finish(winner) {
      if (this.winner!==null) return;
      this.winner=winner;
      this.projectiles=[];
      this.crates=[];
      this.freeze=0;
      for (const f of this.fighters) {
        f.hauled=false;
        f.twinStaff=f.hookSpin=f.hookMarks=f.hookWindow=f.zhouCD=0;
        f.steveCD=f.bottlePull=0;
        this.endWheels(f);f.dartFlash=0;
        f.phiOrbs=f.phiAge=0;
        f.lassoTime=f.lassoTaps=f.lassoPull=f.lassoX=f.lassoY=0;
        f.gunHits=0;
        f.supports.length=0;
        f.steveAssist=f.zhou=f.bar=null;
        f.disarm=0;
        f.barLocked=false;
        f.haulFrame=0;
        f.panArmor=0;
        if(f.rapier){f.rapiers.length=0;this.rapierStatus(f)}
        if(f.beast)this.setBeast(f,false,'finish');
        this.cancelCharge(f);
        f.beastHeld=false;
        f.carry=f.interactTap=null;
        f.wallHit=null;
        f.grabbed=false;
        f.throwTime=f.grabTime=f.thrown=0;
        f.pose=winner===f.side?'win':'ko';
        f.progress=0;
        f.action=null;
        f.variant='';
        f.drawing=f.aiming=false;
        f.aim=f.charge=0;
        f.burn=f.frozen=f.poison=f.poisonStacks=0;
        f.daze=f.parryDaze=f.returnWindow=f.silence=f.mute=f.lLock=f.bind=0;
        f.xDrop=null;f.zoeDrain=f.drainCarry=0;
        f.bookTime=f.bookFlash=f.goldTime=f.scorch=f.scorchSpan=f.exposed=0;
        f.redRush=false;f.rushWait=0;f.waterShield=f.shieldFlash=f.sodaStun=f.mountCD=0;
        f.detectiveHold=f.mindLift=f.backToss=null;f.barbell=false;
        f.returnTap=false;
        if (f.pose==='ko') this.emit('ko',f);
      }
    }

    // The drinks occupy one moving strip. Its geometry is also read by
    // BattleFX. Only L and U are sealed, so Q, attacks and movement work.
    lounge(f,t,advance) {
      const bar=f.bar;
      if(bar && advance) {
        if(++bar.age>=bar.life)f.bar=null;
        else if(bar.age>=0) {
          bar.x=320+bar.face*212*Math.sin(Math.PI*bar.age/70);
          if(!bar.age)this.emit('barReady',f,bar.x,bar.y,{duration:bar.life});
        }
      }
      if(!f.bar || bar.age<0 || Math.abs(t.x-bar.x)>bar.half ||
          t.y<bar.top || t.y-74>bar.bottom) {
        t.barLocked=false;
        return;
      }
      if(t.barLocked)return;
      t.barLocked=true;
      t.queue=t.queue.filter(q=>q.letter!=='U' && q.letter!=='L');
      if(t.pending && motions[t.id].guide.key==='L')t.pending=null;
      const interrupt=t.drawing || t.action?.name==='special' || t.action?.name==='ultimate';
      if(interrupt) {
        const a=t.action;
        // A launched projectile survives the interruption. Remove only
        // uncommitted casting and the matching cut-in on this same frame.
        this.events=this.events.filter(e=>e.owner!==t.side || e.type!=='attack' || e.route!==t.route);
        if(a && !a.time){
          if(t.route==='U')t.energy=100;
          if(t.route.endsWith('L'))t.cd=0;
        }
        this.stagger(t,6,0);
      }
      this.emit('barLock',f,t.x,t.y-42,{target:t.side,interrupt:!!interrupt});
    }

    step(p1={},p2={}) {
      this.events=[];
      const [a,b]=this.fighters;
      if (this.winner!==null) {
        for(const f of this.fighters) {
          f.progress=Math.min(1,f.progress+1/36);
          if(!f.platform)f.y=Math.min(FLOOR,f.y+5);
        }
        return this.events;
      }
      // Stop the field clock during hitstop. Sample again after movement
      // so crossing a boundary and starting an attack cannot race.
      if(!this.freeze){
        if(a.bar||b.barLocked)this.lounge(a,b,true);
        if(b.bar||a.barLocked)this.lounge(b,a,true);
      }
      this.input(a,p1);
      if(!this.cpu) this.input(b,p2);
      if (this.freeze) {
        this.freeze--;
        return this.events;
      }
      if(this.cpu) this.input(b,this.cpu.read(this));
      if(this.platform)this.movePlatform();
      if(a.interactTap||b.interactTap)this.interactions();
      // Sample after any platform displacement. Measure again after
      // collision resolution so walking into a wall won't march in place.
      const ax=a.x,bx=b.x;
      this.control(a,b);
      this.control(b,a);
      if(a.bar||b.barLocked)this.lounge(a,b,false);
      if(b.bar||a.barLocked)this.lounge(b,a,false);
      this.resolveSupers(a,b);
      if(a.lassoTime||a.lassoPull)this.reel(a,b);
      if(b.lassoTime||b.lassoPull)this.reel(b,a);
      for(const t of this.fighters){
        if(t.mindLift)this.lift(t,this.fighters[1-t.side]);
        if(t.backToss)this.toss(t,this.fighters[1-t.side]);
      }
      // Collect before resolving damage to allow true trades and double KOs.
      const contacts=[];
      if(a.carry)this.hold(a,b,contacts);
      if(b.carry)this.hold(b,a,contacts);
      this.separate(a,b);
      this.attack(a,b,contacts);
      this.attack(b,a,contacts);
      this.moveCrates(contacts);
      this.projectiles=this.projectiles.filter(p=>this.flight(p,contacts));
      for(const contact of contacts) this.impact(contact);
      if(this.projectiles.some(p=>p.dead)) this.projectiles=this.projectiles.filter(p=>!p.dead);
      this.separate(a,b);
      if(this.platform) {
        this.padInput(a,b);
        this.padInput(b,a);
      }
      for(const f of this.fighters)if(f.beast && f.hp===1)this.setBeast(f,false,'empty');
      for(const f of this.fighters) {
        const dir=Number(!!f.held.right)-Number(!!f.held.left);
        const dx=f.x-(f===a?ax:bx);
        f.chargeWalking=!!(f.charging && grounded(f) && !f.bind && dir*dx>.01);
        f.chargeStep=f.chargeWalking?f.chargeStep+dx*f.face*Math.PI/19:0;
        meter(f);
      }
      if (!a.hp||!b.hp) this.finish(a.hp===b.hp?-1:a.hp?0:1);
      return this.events;
    }
  }

  Duel.refreshMeter=meter;
  window.Duel=Duel;

  // Practice uses the same input queue, weapons and collision rules as a match.
  class TrainingDuel extends Duel {
    constructor(heroId,ranged=false) {
      super(heroId,'pan',0,3);
      this.spawnCrates();
      const [player,dummy]=this.fighters;
      // Keep the jump pads between the practice marks.
      for(const strip of this.elements) {
        if(strip.kind==='spring')strip.x=strip.x<320?204:436;
      }
      this.home=ranged?408:342;
      this.blocking=false;
      this.returning=false;
      this.stats={hits:0,damage:0,bestHits:0,bestDamage:0,total:0};
      player.x=ranged?68:this.home-44;
      player.energy=100;
      dummy.x=this.home;
      // Keep enough health after a trap to demonstrate Leo's passive.
      dummy.hp=dummy.maxHp=200;
    }

    finish() {} // Neither a KO nor a timeout ends practice.

    step(keys={}) {
      const practice=this.linkPractice;
      const jab=practice && this.fighters[0].id==='pan' && !this.blocking && !this.freeze;
      if(jab)this.jabClock=((this.jabClock||0)+1)%120;
      const events=super.step(keys,{guard:this.blocking,light:jab&&this.jabClock===80});
      const [player,dummy]=this.fighters;
      player.energy=100;
      if(!player.beast&&!(practice&&player.id==='tony'))player.hp=player.maxHp;
      dummy.hp=dummy.maxHp;
      for(const e of events) {
        if(e.owner===0 && e.type==='tickDamage')this.stats.total+=e.damage;
        if(e.owner!==0 || (e.type!=='hit' && e.type!=='block')) continue;
        this.returning=true;
        const s=this.stats;
        s.total+=e.damage;
        if(e.type==='block') continue;
        s.hits=e.combo;
        s.damage=(e.combo===1?0:s.damage)+e.damage;
        s.bestHits=Math.max(s.bestHits,s.hits);
        s.bestDamage=Math.max(s.bestDamage,s.damage);
      }

      // Return to a fixed mark after recovery, leaving space on the same
      // side of the player. Backing away must still allow long-range shots.
      if(this.returning && !this.freeze && !dummy.grabbed && !dummy.bind && !player.comboTimer && !dummy.stun &&
          !dummy.block && !dummy.wakeup && !dummy.juggleLock && dummy.y===FLOOR) {
        const gap=player.s.width+dummy.s.width+4;
        const x=dummy.x>player.x ? Math.max(this.home,player.x+gap)
          : Math.min(this.home,player.x-gap);
        const goal=clamp(x,LEFT,RIGHT);
        dummy.vx=0;
        dummy.x+=clamp(goal-dummy.x,-6,6);
        this.returning=dummy.x!==this.home;
      }
      return events;
    }
  }
  window.TrainingDuel=TrainingDuel;
})();

