// Endless. Fixed 60 Hz, x/y at the fighter's feet. Timers are simulation
// frames, so the combat clock stops during impact freeze and pause.
(() => {
  'use strict';
  const FLOOR = 303, LEFT = 22, RIGHT = 618;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
  const sign = n => n < 0 ? -1 : 1;
  const roll = chance => Math.random() < chance;
  const buttons = { J: 'light', K: 'heavy', L: 'special', U: 'ultimate' };
  const order = ['U','L','K','J'];

  // Weapon reach is the tip distance, before adding the opponent's hurtbox.
  const profiles = {
    pan:      { system: 'blade', hp: 155, speed: 3.10, jump: 10.1, width: 14, light: 52, heavy: 63, windup: 5 },
    x:        { system: 'blade', hp: 157, speed: 3.17, jump: 10.4, width: 14, light: 49, heavy: 60, windup: 5 },
    zoe:      { system: 'orbit', hp: 153, speed: 3.00, jump: 10.4, width: 13, light: 44, heavy: 52, windup: 5 },
    scarlett7:{ system: 'orbit', hp: 151, speed: 3.24, jump: 10.3, width: 13, light: 46, heavy: 53, windup: 5 },
    river:    { system: 'fist',  hp: 164, speed: 3.32, jump: 10.4, width: 14, light: 45, heavy: 52, windup: 5 },
    lee:      { system: 'fist',  hp: 173, speed: 3.02, jump:  9.8, width: 15, light: 45, heavy: 51, windup: 6 },
    sample:   { system: 'gun',   hp: 145, speed: 3.18, jump: 10.3, width: 13, light: 43, heavy: 51, windup: 5, mag: 8 },
    nikolaos: { system: 'gun',   hp: 154, speed: 2.76, jump:  9.5, width: 16, light: 46, heavy: 54, windup: 6, mag: 12 },
    jessie:   { system: 'bow',   hp: 150, speed: 3.26, jump: 10.7, width: 13, light: 45, heavy: 53, windup: 5 }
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
  const specials = {
    pan: () => move('drive',31,[hit(10,69,16,9,3.5,22,10)],{dash:dash(3,20,11)}),
    x: () => move('sweep',29,[hit(10,61,15,7,3,20,6)],{blinkAt:6}),
    zoe: h => orbitMove(h,11),
    scarlett7: h => orbitMove(h,11,true),
    river: () => move('drive',36,[hit(13,57,17,10,4,23,9)],{armorTo:17,dash:dash(4,22,10)}),
    lee: () => move('drive',38,[hit(14,58,18,9,4.8,25,9)],{armorTo:20,dash:dash(5,23,10.5)}),
    sample: () => fire(34,salvo(9,'shell',3,5,5,{speed:11})),
    nikolaos: () => fire(40,salvo(11,'shell',3,6,6,{speed:9})),
    jessie: () => fire(32,[shot(12,'arrow',16,{charge:0.8,lift:4})],{blinkAt:7,distance:83})
  };
  const supers = {
    pan: fire(54,salvo(12,'bullet',9,3,3),{armorTo:37}),
    x: cast(44,[shot(14,'rift',11)],{armorTo:21}),
    zoe: cast(46,[shot(14,'singularity',7)],{armorTo:20}),
    scarlett7: move('rising',45,[hit(12,64,12,1,4),hit(21,71,18,11,6.5,30,6)],
      {armorTo:24,dash:dash(3,16,9.5)}),
    river: move('rising',46,[hit(13,64,12,1,4),hit(22,68,18,10,6.5,30,6)],
      {armorTo:25,dash:dash(3,16,9.7)}),
    lee: move('drive',47,[hit(18,90,32,13,7,32,8)],{armorTo:25,dash:dash(4,21,8.7)}),
    sample: cast(46,[shot(14,'singularity',7)],{armorTo:19}),
    nikolaos: cast(48,[shot(16,'inferno',7)],{armorTo:20,heal:14}),
    jessie: cast(45,[shot(14,'singularity',7)],{armorTo:20})
  };

  // The guide and the simulation share these definitions. Each route has a
  // distinct finisher, including its own startup, recovery and hit geometry.
  const combos = {
    pan: [
      ['JJK','月弧挑斩','上挑光剑，击飞对手',move('rising',26,[hit(7,71,14,6,6,26)],{dash:dash(1,7,3)})],
      ['JKL','方阵突围','向前突进，连续斩击两次',move('drive',31,[hit(6,69,8),hit(12,72,10,11,3,24)],{dash:dash(1,13,9)})],
      ['JJL','离刃回波','横扫后放出穿透剑气',move('sweep',30,[hit(6,61,6)],{shots:[shot(10,'rift',4)]})]
    ],
    x: [
      ['JJK','空相逆斩','折跃近身，向上挑飞',move('rising',27,[hit(8,63,13,5,5.7,25)],{blinkAt:4})],
      ['JKL','三重残像','穿过裂隙快速连斩三次',move('rapid',32,[hit(5,57,5),hit(9,62,5),hit(14,69,8,8,4,23)],{blinkAt:2})],
      ['JKK','裂隙放逐','挥出多段光波击退对手',cast(30,[shot(7,'rift',5)])]
    ],
    zoe: [
      ['JJK','反重力场','抬手升空，额外积蓄一枚星轨',move('rising',27,[hit(7,61,12,3,6.8,29)],{bonusOrbit:1})],
      ['JKL','轨道爆破','消耗星轨，牵引弹后追射',h=>orbitMove(h,6)],
      ['JJL','零点拘束','原地展开小型引力场，再放出星轨',h=>orbitMove(h,8,false,true)]
    ],
    scarlett7: [
      ['JJK','双星礼炮','两枚星弹依次击退对手',cast(28,salvo(6,'star',2,5,6))],
      ['JKL','星门加冕','闪至敌前，释放全部星轨',h=>orbitMove(h,8,true)],
      ['JKK','王座坠星','向下重击后引发星爆',move('sweep',30,[hit(8,61,8)],{shots:[shot(13,'star',7,{lift:5})]})]
    ],
    river: [
      ['JJK','流星上勾','机械臂蓄力上勾，击飞对手',move('rising',26,[hit(7,58,14,5,6.4,27)],{dash:dash(1,8,3.2)})],
      ['JKL','引擎过载','霸体冲拳后接腾空重踢',move('drive',32,[hit(6,59,8),hit(13,65,10,10,5,26)],{armorTo:14,dash:dash(1,13,7)})],
      ['JKK','重踏破门','横踢后震出贴地冲击波',move('sweep',31,[hit(7,57,6)],{shots:[shot(12,'wave',8)]})]
    ],
    lee: [
      ['JJK','破阵重肘','短距离突进，以肘击打退对手',move('drive',27,[hit(8,59,15,11,3,20)],{dash:dash(1,8,5)})],
      ['JKL','人马连打','四记快拳，最后一拳击飞',move('rapid',35,[hit(5,55,4),hit(9,56,4),hit(13,57,4),hit(17,62,7,9,4,22)],{dash:dash(1,18,3.5)})],
      ['JJL','拉丁镇震拳','勾拳接贴地气浪，逼退远敌',move('sweep',31,[hit(6,59,7)],{shots:[shot(11,'wave',10,{speed:9})]})]
    ],
    sample: [
      ['JJK','交叉点射','消耗两发弹药贴身连射',fire(25,salvo(5,'bullet',2,4,6),{ammo:2})],
      ['JKL','上城封锁','三枚高速炮弹封住退路',fire(32,salvo(6,'shell',3,5,6,{speed:12}))],
      ['JKK','应急补给','枪托反击，命中补充两发弹药',move('sweep',27,[hit(7,58,12,8,3,20)],{refill:2,dash:dash(1,7,4)})]
    ],
    nikolaos: [
      ['JJK','前线压制','枪托击退后追加近身射击',move('drive',28,[hit(6,60,7)],{shots:[shot(11,'shell',7)],ammo:1})],
      ['JKL','四重火网','四枚炮弹分批轰击',fire(37,salvo(6,'shell',4,5,5))],
      ['JJL','战壕爆破','先射击，再掀起贴地冲击波',fire(34,[shot(7,'shell',7,{push:1}),shot(14,'wave',11)])]
    ],
    jessie: [
      ['JJK','满月穿杨','无需蓄力，直接放出强弓一箭',fire(28,[shot(7,'arrow',16,{charge:1,lift:4})])],
      ['JKL','星门追猎','折跃后连续射出三箭',fire(34,salvo(7,'arrow',3,5,6,{charge:0.55}),{blinkAt:3,distance:66})],
      ['JJL','双羽回响','两支弧线箭连续挑飞对手',fire(31,[shot(6,'arrow',7,{push:1}),shot(13,'arrow',10,{charge:0.8,lift:5})])]
    ]
  };
  const tips = {
    blade: '受击前瞬间按防御可弹反。成功后按重击追击，飞行道具可反射。',
    orbit: '星轨随时间和近战命中积蓄，最多三枚。施放技能时一并发射。',
    fist: '连续命中积累拳势，三层追加快拳，六层强化重击。',
    gun: '按住重击连续射击，射程覆盖全场。弹匣耗尽后自动装填。',
    bow: '轻点重击速射，长按蓄力后松开发箭。蓄力时可移动，防御可取消。'
  };
  window.FightGuide = Object.fromEntries(Object.entries(profiles).map(([id,{system}]) =>
    [id,{system,tip:tips[system],combos:combos[id].map(([keys,name,desc])=>({keys,name,desc}))}]));

  function meter(f) {
    let label, ratio;
    switch (f.system) {
      case 'gun':
        label = f.reload ? '装填中' : '弹药 '+f.ammo+'/'+f.mag;
        ratio = f.reload ? 1 - f.reload / 72 : f.ammo / f.mag;
        break;
      case 'orbit':
        label = '星轨 '+f.orbits+'/3';
        ratio = (f.orbits + f.orbitClock / 100) / 3;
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
      vx:0, vy:0, drift:0, hp:s.hp, maxHp:s.hp, energy:0, cd:0, cdMax:180,
      pose:'idle', progress:0, combo:0, comboTimer:0, stun:0, stunMax:0, block:0,
      variant:'', route:'', chainName:'', chainTimer:0, wakeup:0, knockdown:'', starterLock:0, action:null, mechanic:{},
      ammo:s.mag || 0, mag:s.mag || 0, reload:0, orbits:0, orbitClock:0,
      drawFrames:0, drawing:false, charge:0, parry:0, parryCD:0, riposte:0, flurry:0, flurryTimer:0,
      held:{}, previous:{}, queue:[], jumpTap:0, guardTap:0
    };
    meter(f);
    return f;
  }

  function normal(f, route) {
    const {s, system, id} = f;
    const air = f.y < FLOOR;
    const fist = system === 'fist';
    const power = fist && f.flurry >= 6 ? 2 : 0;
    const fast = fist && f.flurry >= 3;
    const big = id === 'lee' || id === 'nikolaos';
    if (route === 'K') {
      if (system === 'gun') {
        if (id === 'sample') return fire(19,[shot(6,'bullet',7,{push:4,stun:10,speed:15})],{ammo:1});
        const count = Math.min(3,f.ammo);
        return fire(31,salvo(8,'shell',count,4,4,{speed:11}),{ammo:count});
      }
      if (system === 'bow') {
        const n = f.charge;
        return fire(23,[shot(5,'arrow',9+Math.round(n*14),{
          charge:n,push:5+6*n,stun:13+Math.round(n*9),lift:n>=0.9 ? 5 : 0
        })]);
      }
      if (system === 'blade' && f.riposte) {
        return move('drive',24,[hit(4,s.heavy+12,18,10,4,24,9)],{dash:dash(1,12,14),armorTo:11});
      }
      const start = air ? 8 : big ? 12 : 10;
      const variant = air ? 'air' : system === 'orbit' ? 'cast' : fist ? 'rising' : 'sweep';
      return move(variant,start+20,[hit(start,s.heavy,13+power+(big?1:0),8,4.7,22,air?8:5)],
        { dash: !air && dash(2,start,2.25) });
    }

    // A heavy after the first light is a short, cancellable body strike,
    // including for ranged fighters. A third light always ends the string.
    const ender = route === 'JJJ', second = route.length === 2;
    const cross = route === 'JK';
    const start = s.windup + (cross || ender ? 2 : 0);
    const damage = (big ? 6 : 5) + (cross ? 2 : ender ? 3 + power : 0);
    const reach = s.light + (cross ? 6 : ender ? 4 : 0);
    let hits = [hit(start,reach,damage,ender?8:1.3,ender?3.6:0,ender?19:second?22:19,air?7:4)];
    if (fast && !air && !cross) {
      hits[0] = hit(start-1,reach,3,0.4,0,14,3);
      hits.push(hit(start+2,reach+4,damage-1,ender?8:1.3,ender?4:0,ender?19:20));
    }
    const variant = air ? 'air' : fast && !cross ? 'rapid' : ender ? 'sweep' : second ? 'cross' : 'jab';
    return move(variant,start+(ender?19:cross?17:14),hits,{
      dash: !air && dash(1,start,second?2.65:1.8)
    });
  }

  // Baseline projectile physics. Per-shot values specify barrage timing,
  // impact strength and launch speed. A missed shot flies off the stage.
  const missiles = {
    bullet:      {r:4,speed:13,h:43},
    shell:       {r:7,speed:9.4,h:42},
    arrow:       {r:5,speed:11,h:40},
    orb:         {r:17,speed:5.7,h:42},
    star:        {r:8,speed:10,h:42},
    wave:        {r:16,speed:7,h:15},
    rift:        {r:29,speed:7,h:42,limit:3,interval:3},
    singularity: {r:49,speed:0,h:46,limit:4,interval:7,life:32},
    inferno:     {r:43,speed:0,h:42,limit:3,interval:7,life:25}
  };

  // The opponent can see attack animations and projectiles. It sends the
  // same button presses as a human player, with a level-dependent delay.
  class Opponent {
    constructor(level) {
      this.level = level;
      this.skill = (level-1)/5;
      this.command = {};
      this.wait = 28-level*3;
      this.reaction = 0;
      this.bowTime = 0;
    }

    read(duel) {
      const [foe,me] = duel.fighters;
      const k=this.skill, d=Math.abs(foe.x-me.x);
      const dir=foe.x>me.x ? 'right':'left', back=dir==='left' ? 'right':'left';
      const reach=me.s.light+foe.s.width;
      const ranged=me.system==='gun'||me.system==='bow';
      const choose=(command,duration)=>{
        this.command=command;
        this.wait=Math.round(duration);
        return command;
      };
      if (--this.reaction<=0) {
        this.reaction=Math.round(13-8*k+Math.random()*4);
        const incoming=duel.projectiles.some(p=>p.owner===0 && Math.abs(p.x-me.x)<p.r+110 && (me.x-p.x)*p.vx>=0);
        const danger=foe.action && foe.action.time<17 &&
          (d<87 || foe.pose==='special' && d<210 || foe.pose==='ultimate');
        if (!me.stun && !me.action && !me.block && (danger||incoming) && roll(.11+.57*k)) {
          return incoming && d>130 && roll(.48) && !me.drawing ?
            choose({jump:true,[dir]:true},16) : choose({guard:true},foe.pose==='ultimate'?29:12+Math.random()*7);
        }
      }
      if (me.drawing) return choose(me.drawFrames<this.bowTime ? {heavy:true}:{},1);
      if (--this.wait>0) return this.command;
      if (me.stun||me.block) return choose({},3+7*(1-k));
      if (me.action) {
        if (me.action.connected && (me.route==='J'||me.route==='JJ'||me.route==='JK') && roll(.32+.61*k)) {
          if (me.route==='J') return choose(roll(.43) ? {heavy:true}:{light:true},9);
          const finisher=combos[me.id].find(([keys])=>keys.startsWith(me.route) &&
            (keys[2]!=='L'||!me.cd) && (keys[2]!=='K'||!me.reload));
          if (finisher) return choose({[buttons[finisher[0][2]]]:true},9);
        }
        return choose({},4+8*(1-k));
      }
      if (me.y<FLOOR) return choose({[dir]:true,heavy:d<reach+32&&me.vy>-1},6);
      if (me.riposte && d<190) return choose({heavy:true},9);
      if (roll(.28-k*.22)) return choose({},10+Math.random()*15);
      if (me.energy>=100 && (d<165 || !supers[me.id].dash) && roll(.45+.47*k)) {
        return choose({ultimate:true},8);
      }
      if (!me.cd && d<(me.system==='fist'||me.id==='pan'?210:560) && roll(.14+.30*k)) {
        return choose({special:true},8);
      }
      if (ranged && !me.reload && d>reach+12 && roll(.34+.37*k)) {
        this.bowTime=d>175 ? 18+Math.round(26*k):4;
        return choose({heavy:true},10);
      }
      if (d<=reach+5) {
        if (roll(.10)) return choose({[back]:true},9+10*Math.random());
        if (roll(.11)) return choose({guard:true},12+Math.random()*14);
        if (!ranged && roll(.30)) return choose({heavy:true},9);
        return choose({light:true},10+k*10+Math.random()*8);
      }
      if (!ranged && d<reach+22 && roll(.27+.32*k)) return choose({heavy:true},8);
      if (d>reach+37 && roll(.09)) return choose({jump:true,[dir]:true},16);
      return choose({[dir]:true},clamp((d-reach)/me.s.speed+3,4,19));
    }
  }

  class Duel {
    constructor(id1,id2,aiLevel=0) {
      this.fighters=[fighter(id1,0),fighter(id2,1)];
      this.cpu=aiLevel>0 ? new Opponent(clamp(aiLevel,1,6)):null;
      this.projectiles=[];
      this.events=[];
      this.freeze=0;
      this.winner=null;
    }

    emit(type,f,x=f.x,y=f.y-42,extra={}) {
      this.events.push({type,owner:f.side,x,y,face:f.face,move:f.action?.name||'',
        route:f.route,variant:f.variant,...extra});
    }

    // Record rising edges even during hitstop. An ordered queue lets the
    // player enter JJK quickly instead of pressing on individual hit frames.
    input(f,keys={}) {
      for (const letter of order) {
        const key=buttons[letter];
        if (keys[key] && !f.previous[key] && f.queue.length<4) {
          f.queue.push({letter,ttl:f.queue.length || f.action ? 25:14});
        }
        f.previous[key]=!!keys[key];
      }
      if (keys.jump&&!f.previous.jump) f.jumpTap=9;
      if (keys.guard&&!f.previous.guard) f.guardTap=7;
      f.previous.jump=!!keys.jump;
      f.previous.guard=!!keys.guard;
      f.held=keys;
    }

    available(f,letter,prefix) {
      if (letter==='U' && (f.energy<100 || f.y<FLOOR)) return false;
      if (letter==='L' && (f.cd || f.y<FLOOR)) return false;
      if (letter==='K' && !prefix && f.reload) return false;
      if (!prefix || letter==='U') return true;
      const route=prefix+letter;
      if (route==='JJ'||route==='JK'||route==='JJJ') return true;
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
        return order.find(k=>f.held[buttons[k]] && this.available(f,k,prefix));
      }
    }

    launch(f,route,def) {
      const key=route.at(-1);
      if (key==='L') f.cd=f.cdMax;
      if (key==='U') f.energy=0;
      if (route==='K' && f.riposte) f.riposte=0;
      f.drawing=false;
      f.action={def,name:buttons[key],time:0,connected:false,hitIndex:-1,hitTime:-1};
      f.variant=def.variant;
      f.route=route;
      f.pose=buttons[key];
      f.progress=0;
      f.parry=0;
      f.wakeup=0;
      this.emit('attack',f);
    }

    start(f,key,prefix='') {
      const route=key==='U'?'U':prefix+key;
      if (route==='K' && f.system==='bow' && f.y===FLOOR) {
        f.drawing=true;
        f.drawFrames=0;
        f.charge=0;
        f.pose='heavy';
        f.route='K';
        f.variant='draw';
        f.progress=.05;
        return;
      }
      let def;
      const finisher=combos[f.id].find(c=>c[0]===route);
      if (finisher) def=typeof finisher[3]==='function'?finisher[3](f):finisher[3];
      else if (key==='L') def=specials[f.id](f);
      else if (key==='U') def=supers[f.id];
      else def=normal(f,route);
      this.launch(f,route,def);
    }

    orbit(f,amount=1) {
      if (f.orbits>=3) return;
      f.orbits=Math.min(3,f.orbits+amount);
      f.orbitClock=0;
      this.emit('orbit',f);
    }

    timers(f) {
      for(const key of ['cd','parry','parryCD','riposte','block','stun','wakeup','starterLock']) if(f[key]>0) f[key]--;
      if (f.comboTimer>0 && --f.comboTimer===0) f.combo=0;
      if (f.chainTimer>0 && --f.chainTimer===0) f.chainName='';
      if (f.flurryTimer>0 && --f.flurryTimer===0) f.flurry=0;
      if (f.reload>0 && --f.reload===0) f.ammo=f.mag;
      if (f.system==='orbit' && f.orbits<3 && ++f.orbitClock>=100) this.orbit(f);
      if (f.action && ++f.action.time>=f.action.def.length) {
        f.action=null;
        f.variant=f.route='';
        f.charge=0;
      }
    }

    guard(f) {
      if (f.system==='blade' && f.guardTap && !f.parryCD) {
        f.parry=8;
        f.parryCD=36;
      }
      f.guardTap=0;
      f.drawing=false;
      f.charge=0;
      f.pose='guard';
      f.progress=0;
      f.route='';
      f.variant=f.parry?'parry':'';
    }

    control(f,other) {
      this.timers(f);
      const held=f.held;
      const dir=Number(!!held.right)-Number(!!held.left);
      const grounded=f.y===FLOOR;
      if (f.stun) {
        f.pose='hurt';
        f.progress=1-f.stun/f.stunMax;
      } else if (f.block) {
        f.pose='guard';
      } else if (f.action) {
        const a=f.action, since=a.time-a.hitTime;
        const prefix=f.route;
        if (grounded && prefix==='J' && !a.connected && a.time>=a.def.hits.at(-1).start+4) {
          // A missed jab can still flow into movement, guard or a jump.
          if (held.guard || f.guardTap || f.jumpTap) {
            f.action=null;
            f.variant=f.route='';
            if (held.guard || f.guardTap) this.guard(f);
            else {
              f.jumpTap=0;
              f.vy=-f.s.jump;
              f.drift=dir*f.s.speed;
              f.pose='jump';
              this.emit('jump',f,f.x,f.y);
            }
          } else f.x+=dir*f.s.speed*.85;
        } else if (a.connected && grounded && since>=3 && ['J','JJ','JK'].includes(prefix)) {
          // A quick press outranks held auto-combo. Wait for the second
          // rapid jab before advancing a three-stack fist string.
          if (a.def.variant!=='rapid'||a.hitIndex===a.def.hits.length-1) {
            const key=this.pick(f,prefix,since>=5);
            if(key) this.start(f,key,prefix);
          }
        }
      } else {
        f.face=sign(other.x-f.x);
        f.progress=0;
        if (grounded && (held.guard||f.guardTap||f.parry) &&
            !(f.riposte && f.queue.some(q=>q.letter==='K'))) {
          this.guard(f);
        } else if (f.drawing) {
          if (!held.heavy) {
            this.launch(f,'K',normal(f,'K'));
          } else {
            f.drawFrames++;
            f.charge=Math.min(1,f.drawFrames/42);
            f.progress=.05+.26*f.charge;
            f.x+=dir*f.s.speed*.46;
            if(f.drawFrames===42) this.emit('charge',f);
          }
        } else if (grounded && f.jumpTap) {
          f.jumpTap=0;
          f.vy=-f.s.jump;
          f.drift=dir*f.s.speed;
          f.pose='jump';
          f.variant='';
          this.emit('jump',f,f.x,f.y);
        } else {
          const key=this.pick(f);
          if (key) this.start(f,key);
          else if (!grounded) {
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
      if (f.queue.length) f.queue=f.queue.filter(q=>--q.ttl>0);
      f.x+=f.vx+f.drift;
      f.vx=Math.abs(f.vx)<.06?0:f.vx*.86;
      f.y+=f.vy;
      if (f.y>=FLOOR) {
        if (!grounded) this.emit('land',f,f.x,FLOOR);
        f.y=FLOOR;
        f.vy=f.drift=0;
      } else f.vy+=.48;
      f.x=clamp(f.x,LEFT,RIGHT);
    }

    motion(f,other) {
      const {time,def}=f.action;
      f.progress=time/(def.length-1);
      if (f.system==='bow' && f.route==='K') f.progress=.32+.68*f.progress;
      if (def.blinkAt && time===def.blinkAt) {
        this.emit('blink',f);
        f.face=sign(other.x-f.x);
        f.x=other.x-f.face*(def.distance||46);
        this.emit('blink',f);
      }
      if (def.dash && time>=def.dash.start && time<def.dash.end) {
        const gap=(other.x-f.x)*f.face-f.s.width-other.s.width-4;
        f.x+=f.face*clamp(gap,0,def.dash.speed);
      }
    }

    separate(a,b) {
      if(Math.abs(a.y-b.y)>=64) return;
      const [l,r]=a.x<b.x?[a,b]:[b,a];
      const space=l.s.width+r.s.width+4;
      if(r.x-l.x>=space) return;
      const mid=clamp((r.x+l.x)/2,LEFT+space/2,RIGHT-space/2);
      l.x=mid-space/2;
      r.x=mid+space/2;
    }

    protected(f,route) {
      // Let the current finisher resolve all of its hits. After a launch,
      // leave a short defensive opening so a corner cannot loop forever.
      return (f.starterLock && route==='J') || (f.wakeup && route!==f.knockdown) ||
        (f.action?.def.blinkAt && Math.abs(f.action.time-f.action.def.blinkAt)<=2);
    }

    attack(f,target,contacts) {
      const a=f.action;
      if(!a) return;
      const {def,time}=a;
      for (const item of def.shots) {
        if (time!==item.start) continue;
        if (def.ammo) {
          if (!f.ammo) continue;
          if (--f.ammo===0) {
            f.reload=72;
            this.emit('reload',f);
          }
        }
        if (def.spend && item===def.shots[0]) f.orbits=Math.max(0,f.orbits-def.spend);
        if (def.heal) f.hp=Math.min(f.maxHp,f.hp+def.heal);
        this.fire(f,target,item);
      }
      for(let i=0;i<def.hits.length;i++) {
        const h=def.hits[i];
        if (time<h.start||time>=h.start+h.frames||a.hitIndex>=i) continue;
        const x=(target.x-f.x)*f.face;
        const y=f.y-(f.y<FLOOR?30:42);
        if (time===h.start) this.emit('swing',f,f.x,y,{reach:h.reach});
        if (this.protected(target,f.route)||x< -2||x>h.reach+target.s.width||
            y<target.y-90||y>target.y+12) continue;
        a.connected=true;
        a.hitTime=time;
        a.hitIndex=i;
        contacts.push({f,target,power:h,face:f.face,move:a.name,route:f.route,def,
          x:target.x-f.face*target.s.width,y:clamp(y,target.y-69,target.y-7)});
      }
    }

    fire(f,target,item) {
      const {kind,charge=0,lane=0}=item;
      const spec=missiles[kind], speed=kind==='arrow'?11+charge*7:item.speed??spec.speed;
      const x=speed ? f.x+f.face*34:target.x;
      const y=f.y-spec.h+lane;
      const p={owner:f.side,kind,x,y,startY:y,charge,
        vx:speed*f.face,vy:0,r:item.r||spec.r,face:f.face,age:0,move:f.action.name,route:f.route,
        item,hits:0,nextHit:0,weapon:kind==='arrow'?'bow':undefined};
      this.projectiles.push(p);
      this.emit('fire',f,x,y,{kind,charge});
    }

    flight(p,contacts) {
      const spec=missiles[p.kind], item=p.item;
      const f=this.fighters[p.owner],target=this.fighters[1-p.owner];
      if (p.kind==='singularity' && Math.abs(target.x-p.x)<105 && !target.block) {
        target.x+=clamp((p.x-target.x)*.12,-3,3);
      }
      const limit=item.limit||spec.limit||1;
      if (!this.protected(target,p.route) && p.age>=p.nextHit && Math.abs(target.x-p.x)<=p.r+target.s.width &&
          p.y-p.r<=target.y && p.y+p.r>=target.y-74) {
        const last=++p.hits>=limit;
        const power={
          damage:item.damage,
          push:item.push??(last?7:0),
          lift:item.lift??(last?3:0),
          stun:item.stun??(last?19:12)
        };
        contacts.push({f,target,power,face:p.face,move:p.move,route:p.route,
          p,x:clamp(p.x,target.x-13,target.x+13),y:clamp(p.y,target.y-70,target.y-5)});
        if(last) return false;
        p.nextHit=p.age+(item.interval||spec.interval);
      }
      if (p.kind==='arrow') {
        const arc=16-12*p.charge;
        const fraction=clamp((p.age+1)*Math.abs(p.vx)/640,0,1);
        p.vy=p.startY-4*arc*fraction*(1-fraction)-p.y;
      }
      p.x+=p.vx;
      p.y+=p.vy;
      return ++p.age<(spec.life||158) && p.x> -p.r && p.x<640+p.r;
    }

    stagger(f,stun,vx,vy=0) {
      f.action=null;
      f.stun=f.stunMax=stun;
      f.pose='hurt';
      f.progress=0;
      f.vx=vx;
      f.drift=0;
      f.route=f.variant='';
      f.drawing=false;
      f.charge=0;
      f.queue.length=0;
      // Light follow-ups use JJ, JK, etc. A fresh jab must not reset the
      // string while the opponent is still in hitstun from a previous one.
      f.starterLock=stun+4;
      if (vy||f.y<FLOOR) f.vy=vy;
    }

    parry(f,t,p,x,y) {
      t.energy=Math.min(100,t.energy+20);
      t.parry=0;
      t.riposte=60;
      t.block=0;
      this.freeze=Math.max(this.freeze,6);
      this.emit('parry',t,x,y);
      if (!p) {
        this.stagger(f,22,t.face*2);
      } else {
        // Remove a lingering field. Moving projectiles reverse ownership,
        // origin and travel direction; a reflected shot can be parried again.
        p.dead=true;
        if (p.vx) this.projectiles.push({...p,dead:false,owner:t.side,face:-p.face,
          x:t.x-p.face*30,y,startY:y,vx:-p.vx,vy:0,age:0,hits:0,nextHit:0,move:'heavy',route:''});
      }
    }

    impact({f,target:t,power,move,face,route,x,y,p,def}) {
      if(t.parry) {
        this.parry(f,t,p,x,y);
        return;
      }
      const blocked=t.pose==='guard';
      const armor=t.action && t.action.time<=t.action.def.armorTo;
      const {damage,stun,push,lift}=power;
      let dealt;
      if (blocked) {
        dealt=Math.max(0,Math.min(t.hp-1,Math.floor(damage*.2)));
        t.block=Math.round(stun*.46);
        t.vx=face*Math.max(1.45,Math.abs(push)*.52);
      } else {
        dealt=armor?Math.ceil(damage*.65):damage;
        f.combo=t.stun?f.combo+1:1;
        f.comboTimer=48;
        if (!armor) this.stagger(t,stun,face*push,-lift);
        if (!armor && route?.length===3 && lift>0) {
          t.knockdown=route;
          t.wakeup=Math.max(stun,Math.ceil(2*lift/.48)+1)+6;
        }
        if (f.system==='orbit'&&!p) this.orbit(f,1+(def?.bonusOrbit||0));
        if (f.system==='fist') {
          f.flurry=Math.min(6,f.flurry+1);
          f.flurryTimer=108;
        }
        if (t.system==='fist') t.flurry=Math.max(0,t.flurry-2);
        if (def?.refill) {
          f.ammo=Math.min(f.mag,f.ammo+def.refill);
          f.reload=0;
        }
        if (route?.length===3) {
          const match=combos[f.id].find(c=>c[0]===route);
          if (match) {
            if (f.chainName!==match[1]) this.emit('chain',f,x,y,{name:match[1],route,move});
            f.chainName=match[1];
            f.chainTimer=66;
          }
        }
      }
      // Transfer knockback to the attacker when the defender is cornered.
      const wall=face>0?RIGHT-t.x:t.x-LEFT;
      if (!p&&!armor&&wall<30&&push>4) f.vx-=face*push*.65;
      t.hp=Math.max(0,t.hp-dealt);
      if (move!=='ultimate') f.energy=Math.min(100,f.energy+Math.ceil(damage*(blocked?.55:1.45)));
      t.energy=Math.min(100,t.energy+Math.ceil(damage*(blocked?.6:1.05)));
      this.freeze=Math.max(this.freeze,blocked?2:damage<=5?2:damage>=13?6:4);
      this.emit(blocked?'block':'hit',f,x,y,{
        damage:dealt,combo:blocked?0:f.combo,face,move,route,kind:p?.kind
      });
    }

    finish(winner) {
      if (this.winner!==null) return;
      this.winner=winner;
      this.projectiles=[];
      this.freeze=0;
      for (const f of this.fighters) {
        f.pose=winner===f.side?'win':'ko';
        f.progress=0;
        f.action=null;
        f.variant='';
        f.drawing=false;
        if (f.pose==='ko') this.emit('ko',f);
      }
    }

    step(p1={},p2={}) {
      this.events=[];
      const [a,b]=this.fighters;
      if (this.winner!==null) {
        for(const f of this.fighters) {
          f.progress=Math.min(1,f.progress+1/36);
          f.y=Math.min(FLOOR,f.y+5);
        }
        return this.events;
      }
      this.input(a,p1);
      if(!this.cpu) this.input(b,p2);
      if (this.freeze) {
        this.freeze--;
        return this.events;
      }
      if(this.cpu) this.input(b,this.cpu.read(this));
      this.control(a,b);
      this.control(b,a);
      this.separate(a,b);
      // Collect before resolving damage to allow true trades and double KOs.
      const contacts=[];
      this.attack(a,b,contacts);
      this.attack(b,a,contacts);
      this.projectiles=this.projectiles.filter(p=>this.flight(p,contacts));
      for(const contact of contacts) this.impact(contact);
      if(this.projectiles.some(p=>p.dead)) this.projectiles=this.projectiles.filter(p=>!p.dead);
      this.separate(a,b);
      meter(a);
      meter(b);
      if (!a.hp||!b.hp) this.finish(a.hp===b.hp?-1:a.hp?0:1);
      return this.events;
    }
  }

  window.Duel=Duel;
})();

