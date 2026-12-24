// Arcade moves reuse the duel poses and anticipation frames. The contact model is
// independent: one swing can sweep a row, and a volley can acquire several targets.
(() => {
  'use strict';
  const profiles = {
    // Reach in world pixels, L recovery, heavy reach, trail color, contact sound
    pan:      [ 60,240, 76,'#69eeff','laserCut'],
    yang:     [ 64,264, 88,'#ff99cf','snip'],
    x:        [ 85,270,105,'#bea3ff','thrust'],
    zoe:      [ 52,300,347,'#f68cff','light'],
    scarlett7:[174,270,158,'#ff957c','star'],
    river:    [ 49,240, 64,'#ffdec2','light'],
    lee:      [ 53,255, 66,'#ffae42','light'],
    sample:   [228,285,320,'#dd90ff','pistol'],
    nikolaos: [206,300, 62,'#76ffbe','pistol'],
    jessie:   [ 54,270,335,'#72efff','tesla'],
    leo:      [248,300, 60,'#ffe781','rifle'],
    tony:     [178,240,165,'#a4f866','needle'],
    seer:     [154,285,130,'#ff744c','mindfire'],
    leoni:    [ 56,255, 69,'#89ffef','laserCut'],
    lily:     [ 52,276, 70,'#88fb88','coralSlash'],
    james:    [ 57,300, 74,'#ffa238','heavy'],
    fei:      [ 57,246, 80,'#ffcc64','hookSwing'],
    zenith:   [ 73,264,110,'#ffb15f','twirl'],
    steve:    [ 66,282,101,'#76eaff','snap']
  };
  const styles=Object.fromEntries(Object.entries(profiles).map(([id,[range,cool,heavy,color,cue]])=>
    [id,{range,cool,heavy,color,cue}]));
  const stats=id=>styles[id];
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));

  // Keep duel move names where the animation is shared. Team roles, support
  // effects and replacement supers are specific to the expedition.
  const kits={
    pan:[
      ['护卫坦克','Tank'],['突斩后给身边队员 8 点护盾。','Dash and shield nearby allies for 8 HP.'],
      ['无敌 5 秒，吸引附近敌人攻击。','Become invincible and taunt nearby foes for 5s.'],['无敌时间','Invincible Time']],
    sample:[
      ['战术辅助','Support'],['点射标记目标，队友对其增伤 20%。','Mark foes with a burst. Allies deal +20% damage.'],
      ['布阵 8 秒，圈内全队攻速 +40%、吸血 15%，敌人减速 40%。','8s field. Allies gain 40% attack speed and 15% lifesteal. Enemies slow by 40%.'],['信号波','Signal Wave']],
    jessie:[
      ['元素射手','Archer'],['轮换火、冰、雷箭，雷箭连锁电击。','Cycle fire, ice and chain lightning.'],
      ['元素齐射，末箭对远处或受控目标增伤。','Fire a volley. The last arrow hits distant or trapped foes harder.']],
    lee:[
      ['挑衅坦克','Tank'],['接住杠铃，本职拳击增伤 30%，嘲讽减伤 3 秒。再按 L 横向投出，开始冷却。','Catch a barbell to empower punches by 30% and taunt for 3s. Tap L again to throw and start cooldown.'],
      ['卡车破盾，全队获得 10 点护盾。','Ram shields with a truck. Grant 10 shield to the squad.']],
    zoe:[
      ['引力手套','Gravity gloves'],['星门闪近后发射星弹，定身并聚拢怪群。','Blink in and shoot a star that roots and groups foes.'],
      ['悬空黑洞持续吸附、消弹、无视格挡。每跳有概率破防，收束时为附近队友加盾。','A hovering well draws in foes and erases shots. Pulses bypass and may break guard. Collapse shields allies.']],
    river:[
      ['破势前锋','Breaker'],['回旋上勾拳击飞近敌，双手接住抛向身后。首领只受伤害和破势。','Spin into an uppercut, catch a foe and throw them behind you. Bosses take damage and poise loss only.'],
      ['折返球连击，终踢为全队恢复 35 耐力。','Bank the ball. The finisher restores 35 stamina to all.']],
    scarlett7:[
      ['群攻法师','AoE'],['起跳向斜下方开炮，推开近敌。受控目标额外受伤 35%。','Leap and fire down to repel nearby foes. Deal 35% more to trapped targets.'],
      ['五颗落星夹击，配合聚怪和冰冻增伤。','Converge five stars on a group. Pair with pulls and freezes.']],
    leo:[
      ['破甲射手','Gunner'],['扫射削弱护盾，标记目标供队友集火。','Shred shields and mark foes for allies.'],
      ['双向光矛消盾并标记，队友增伤 20%。','Strip shields and mark foes for 20% more ally damage.']],
    tony:[
      ['虹吸治疗','Healer'],['电针命中治疗血量比例最低的队员。','Needles heal the weakest squad member on hit.'],
      ['巨桶喷出泡泡，四轮虹吸为自己和队友回血，最后冻爆。','Bubble jets siphon health four times for you and an ally, then freeze foes.']],
    nikolaos:[
      ['战地治疗','Medic'],['点射首次命中治疗最虚弱队员 8 点。','First burst hit heals the weakest member for 8 HP.'],
      ['全队回血 17 点、解毒、解晕并短暂无敌。','Heal all for 17, cleanse poison and stun, and briefly protect all.']],
    lily:[
      ['毒伤辅助','Debuffer'],['毒箭使目标受到的伤害提高 25%。','Poison foes to increase damage taken by 25%.'],
      ['箭雨持续施毒，削弱敌人攻击 25%。','Rain poison arrows, cutting enemy damage by 25%.']],
    zenith:[
      ['连击前锋','Striker'],['飞刀召来史蒂夫，定身拉回并标记目标。','Call Steve to stun, reel in and mark a foe.'],
      ['挑飞后双棍追击 6 秒，队友技能冷却减 2 秒。','Use twin staves for 6s. Cut ally skill cooldowns by 2s.']],
    steve:[
      ['控场治疗','Medic'],['回收摇酒壶拉敌，给身边队员回血 6 点。','Reel foes in. Heal nearby allies for 6.'],
      ['移动酒廊打断敌人，每秒治疗圈内队员。','Interrupt foes and heal allies in the moving lounge each second.']],
    leoni:[
      ['冰火群攻','AoE'],['烧鸡点火，娃娃鱼引爆燃烧并冰冻。','Ignite foes. The salamander detonates burns and freezes them.'],
      ['拖拽砸地，震波对受控目标增伤 35%。','Drag and slam a group. Deal 35% more to trapped targets.']],
    james:[
      ['重装坦克','Tank'],['铁肩嘲讽，自身减伤 40% 持续 3 秒。','Taunt on impact. Take 40% less damage for 3s.'],
      ['耗血变身，嘲讽并为附近队友减伤 35%。','Spend HP to transform, taunt and protect allies for 35% less damage.']],
    fei:[
      ['钩锁控制','Hook'],['勾回一排敌人，标记后队友增伤 20%。','Hook a line of foes. Marks add 20% ally damage.'],
      ['回旋扫射，对半血以下目标增伤 40%。','Sweep both flanks. Deal 40% more below half HP.']],
    yang:[
      ['飞剑连击','Duelist'],['双剪连击召飞剑，三剑切换刺剑。','Chain both cuts to summon a blade. Three unlock the rapier.'],
      ['十剑落下再召飞剑，最多五把，各持续 7 秒。','Rain ten rapiers and gain a blade. Hold up to five for 7s each.']],
    seer:[
      ['护典反制','Ward'],['身后展开书页，拦截敌方攻击 3 秒。首次拦截可触发核心虹吸。','Open a book behind you to block attacks for 3s. The first block can trigger Core Siphon.'],
      ['念力抬起小怪，三堆心火灼烧落点。灼伤 3 秒内普攻伤害提高 50%。','Lift mobs over three pyres. Scorched targets take 50% more basic damage for 3s.']]
  };
  function kit(id){
    const i=window.I18n?.en?1:0,base=(i?window.endlessCastEN:window.endlessCast).find(a=>a.id===id);
    const [role,skillInfo,ultInfo,name]=kits[id];
    return {role:role[i],skill:base.skill,skillInfo:skillInfo[i],ult:name?.[i]||base.ult,ultInfo:ultInfo[i]};
  }
  const templates=new Map();
  function clip(id,route,tier) {
    const name=id+'/'+route+'/'+tier;
    if(!templates.has(name)) {
      const d=new Duel(id,'pan'),f=d.fighters[0];
       f.barbell=id==='lee'&&route==='L'&&tier===2;
      f.twinStaff=Number(route==='twin');
      if(route==='K'){
        f.charge=(tier-1)/2;
        d.release(f);
      }else if(route==='twin')d.start(f,'J');
      else d.start(f,route.at(-1),route.slice(0,-1));
      const def=f.action.def;
      // Guns use the burst pose for ranged J, reserving the knee/headbutt for K.
      if(route[0]==='J' && f.system==='gun')
        templates.set(name,{variant:'shot',length:18,hits:[],shots:[{start:5,kind:'bullet'}]});
      else templates.set(name,def);
    }
    return templates.get(name);
  }
  // The Duel timeline supplies the body animation, but MUGEN has its own
  // contacts. Both cameras sample these same instants, in authored frames.
  const beats={
    pan:[10],leo:[12,16,20,24,28,32,36,48],
    nikolaos:[8,22,28,34,49],tony:[12,18,24,30,44],zoe:[14,26,38,50,62],
    scarlett7:[16,22,28,34,40],seer:[14,22,30,38,56],sample:[12],
    jessie:[12,17,22,27,32,47],lily:[16,22,28,34,40,46,52],x:[11,19,27,43],
    fei:[8,14,20,26,32,38,44,50,56],zenith:[12,33,41,49,57,65,73,83],
    steve:[9,35,49],james:[14],leoni:[10,21,33,45,57,69,81,115],
    lee:[40],river:[22,31,41]
  };
  const superBeats=h=>beats[h.id]||h.action.def.hits.map(s=>s.start);

  function make(id) {
    const f=new Duel(id,'pan').fighters[0];
    const hp=Math.round(f.maxHp*2/3);
    Object.assign(f,{x:0,y:308,hp,maxHp:hp,ground:true,guard:false,inv:0,age:0,
      busy:false,drive:0,cdMax:stats(id).cool,chain:0,chainLeft:0,trail:null,
      primary:false,knife:false,model:'tb7',ammo:0,maxAmmo:0,swapPending:false,
      buffer:'',bufferLife:0,previous:{},charge:0});
    return MugenGear.standard(f);
  }

  // The store and the actual weapons share one set of base values. Shotgun
  // numbers are per pellet, while a signature volley is listed as one attack.
  // Scale only player weapons at the muzzle. Keep fractional damage until
  // the target resolves the hit so even small pellets benefit from upgrades.
  // Skills, supers, stock strikes and proc bullets have separate budgets.
  const firearm=n=>n*.62;
  const guns={
    tb7:    {light:12,heavy:34,range:285,interval:14,pellets:1,speed:15,start:3,muzzle:31,color:'#77ffce',cue:'pistol'},
    nova:   {light:5, heavy:10,range:154,interval:25,pellets:5,speed:11,start:5,muzzle:41,color:'#ffad42',cue:'scatter'},
    rail:   {light:9, heavy:54,range:416,interval:7, pellets:1,speed:26,start:2,muzzle:41,color:'#71eaff',cue:'rifle'},
    command:{light:7, heavy:18,range:275,interval:18,pellets:2,speed:16,start:3,muzzle:29,color:'#fe8ad9',cue:'pistol',burstGap:5},
    court:  {light:9, heavy:25,range:315,interval:9, pellets:1,speed:19,start:2,muzzle:39,color:'#ffda62',cue:'rifle'}
  };
  function arms(h,model=h.model) {
    const {light,heavy,range,interval,pellets}=guns[model]||guns.tb7;
    return {light:firearm(light),heavy:firearm(heavy),range,interval:h.system==='gun'?Math.round(interval*.84):interval,pellets};
  }
  // Timing is measured in 60 Hz simulation ticks, including the contact tick.
  // The same specs drive the pack comparison, action windows and actual hit.
  const blades={
    knife:{zh:'短激光刃',en:'Laser knife',color:'#69f7ff',cue:'laserKnife',weight:1,cost:9,heavyCost:18,
      light:8,heavy:29,range:52,interval:12,heavyInterval:21,start:3,heavyStart:6,poise:9,heavyPoise:24,
      stun:7,heavyStun:16,extension:28,note:['滑步闪身，蓄力突刺时延长光刃。','Quickstep. Charge to extend the thrust.']},
    plasma:{zh:'等离子束剑',en:'Beam saber',color:'#93fc93',cue:'laserCut',weight:4,cost:15,heavyCost:25,
      light:15,heavy:43,range:80,interval:19,heavyInterval:29,start:6,heavyStart:10,poise:19,heavyPoise:40,
      stun:11,heavyStun:21,extension:20,note:['翻滚。交替斜斩，蓄力直刺距离更远。','Roll. Alternating cuts and a long charged thrust.']},
    axe:{zh:'等离子斧',en:'Plasma axe',color:'#ff935e',cue:'heavy',weight:7,cost:21,heavyCost:32,
      light:24,heavy:55,range:69,interval:26,heavyInterval:36,start:10,heavyStart:15,poise:34,heavyPoise:66,
      stun:16,heavyStun:28,extension:8,note:['翻滚。重劈擅破盾，能震退近处的敌人。','Roll. Overhead blows break guards and push foes back.']},
    great:{zh:'电浆大剑',en:'Arc greatsword',color:'#cb93ff',cue:'cleave',weight:10,cost:28,heavyCost:40,
      light:34,heavy:68,range:98,interval:34,heavyInterval:46,start:14,heavyStart:20,poise:44,heavyPoise:86,
      stun:20,heavyStun:34,extension:0,note:['翻滚。起手慢，蓄力横扫可同时攻击身后。','Roll. Slow windup. Charged sweeps hit behind you too.']}
  };
  for(const [id,blade] of Object.entries(blades))Object.freeze(Object.assign(blade,{id,pellets:1}));
  Object.freeze(blades);
  const knife=blades.knife;
  const steelOf=h=>blades[h.action?.meleeId||h.meleeId]||knife;
  const ruler=Object.freeze({light:10,heavy:34,range:84,interval:17,pellets:1});
  const edgeColor=h=>steelOf(h).color;
  const jabPower=(id,beast)=>beast?1.5:id==='x'?1.28:id==='steve'?0.91:id==='lee'||id==='river'?1.11:1;
  const jabCap=(id,finisher)=>id==='x'?23:finisher?21:18;
  const heavyPower=(id,q)=>{
    const power=Math.round(14+q*19);
    return id==='sample'?firearm(power):power;
  };
  function signature(h) {
    if(YangRapier.active(h))return {light:10,heavy:40,lightHits:1,heavyHits:5,range:84,interval:15,pellets:1};
    if(MugenGear.signatureBlade(h))return {...blades[h.meleeId],lightHits:1,heavyHits:1};
    const {id,system}=h;
    const lightHits=system==='orbit'&&id!=='steve'&&id!=='zoe'?3:1;
    const heavyHits=id==='steve'?5:id==='jessie'?3:1;
    const heavy=heavyPower(id,1);
    return {light:system==='gun'?firearm(9):Math.round(9*jabPower(id)),heavy:heavyHits===1?heavy:heavyHits*Math.round(heavy/heavyHits),
      lightHits,heavyHits,range:stats(id).range,interval:Math.min(clip(id,'J',1).length,jabCap(id)),pellets:1};
  }
  function swap(g,h) {
    const empty=!h.ammo&&MugenGear.usesAmmo(h);
    const target=h.swapTarget;
    h.swapPending=false;h.swapTarget=null;
    const changed=target?MugenGear.wield(h,target):MugenGear.next(h,!g.controlled(h));
    if(!changed)return;
    h.chain=h.chainLeft=0;
    if(!g.controlled(h))return;
    const en=window.I18n?.en,text=MugenGear.read(h).name;
    g.label(h.x,h.y-72,(empty?(en?'EMPTY · ':'弹尽 · '):'')+text,
      h.primary?guns[h.model].color:h.knife?edgeColor(h):stats(h.id).color);
    g.sfx(MugenGear.usesAmmo(h)?'drawGun':'drawBlade');
  }

  // Commit the weapon at the start of U. Backpack changes during the
  // animation must neither repaint the swing nor redirect magazine costs.
  const heldWeapon=h=>({id:MugenGear.current(h),tool:h.rulerMode?'ruler':h.knife?h.meleeId:null,
    gun:h.primary?h.model:null});
  function volleyGun(h){
    if(!['leo','nikolaos','fei'].includes(h.id))return null;
    const id=h.action?.held?.id||MugenGear.current(h);
    return MugenGear.usesAmmo(h,id)?id:null;
  }
  const requiresAmmo=(h,key)=>key==='L'?(h.system==='gun'||h.system==='bow'):
    key==='U'&&h.id==='fei'&&!!volleyGun(h);
  const dry=(h,key)=>requiresAmmo(h,key)&&(h.system==='bow'?!h.armory.arrows:!h.armory.mags[key==='U'?volleyGun(h):MugenGear.nativeGun(h)]);
  const ammoCost=(h,charged)=>Math.min(h.ammo,charged?2:1);
  const ally=(g,h)=>!g.controlled(h)&&g.heroes.includes(h);
  function spend(g,h){
    const a=h.action,slot=a.held?.id||a.arm||MugenGear.nativeGun(h),store=h.armory.mags;
    if(!store[slot])return false;
    const heavy=a.key==='K',wear=slot==='rail'?(heavy?14:4):(heavy?2:1);
    store[slot]=Math.max(0,store[slot]-wear);
    MugenGear.sync(h);
    if(ally(g,h))h.lastSupportShot=h.age;
    if(!store[slot]&&MugenGear.canReload(h,slot))h.autoMagazine=slot;
    if(!store[slot]&&g.controlled(h)){
      const en=window.I18n?.en,coil=slot==='rail';
      const message=coil?(en?'COIL BURNT':'线圈烧毁'):en?'EMPTY':'弹匣已空';
      g.label(h.x,h.y-74,h.autoMagazine===slot?(en?'AUTO RELOAD':'自动装填'):message,'#ff9466');
    }
    return true;
  }
  // Reloads transfer ammunition on the final frame. Hits, active dodges
  // and swapping the weapon before then never spend the old or new supply.
  function loadWeapon(g,h){
    const id=MugenGear.current(h),cpu=!g.controlled(h);
    if(h.swapPending||h.stun||h.guard||h.dash){
      if(h.reload){h.reload=0;h.busy=false;g.sfx('reloadCancel')}
      h.reloadPending=false;
      return false;
    }
    if(!h.reload){
      if(h.action||h.charging)return false;
      // Empty magazines wait for recovery. Only R tops off partial loads.
      // Skills can empty a holstered gun, but never refill unrelated guns.
      const requested=h.reloadPending;
      if(!requested&&!h.autoMagazine&&h.armory.mags[id]!==0)return false;
      const slots=requested?[id,MugenGear.nativeGun(h),...h.slots]:[id,h.autoMagazine];
      const gun=slots.find(k=>k&&MugenGear.canReload(h,k)&&(requested||!h.armory.mags[k]));
      h.reloadPending=false;
      if(!gun){
        h.autoMagazine=null;
        if(requested&&!cpu){
          const en=window.I18n?.en;
          const coil=id==='rail',can=slots.some(k=>MugenGear.usesAmmo(h,k));
          const text=!can?(en?'NO FIREARM':'没有枪械'):coil?(h.ammo?(en?'COIL OK':'线圈完好'):(en?'NO COILS':'缺少线圈')):
            h.armory.rounds?(en?'LOADED':'已装填'):(en?'NO RESERVE':'没有备弹');
          g.label(h.x,h.y-74,text,'#ffcf7e');
        }
        return false;
      }
      h.reloadID=gun;
      const frames=gun==='rail'?64:h.system==='gun'?35:45;
      h.reload=h.reloadLength=Math.round(frames*(1-.12*(h.book?.expand||0)));
      h.busy=true;h.chain=0;h.buffer='';h.pose='idle';
      g.sfx('reload');
      return true;
    }
    if(!--h.reload){
      MugenGear.refill(h,h.reloadID);
      if(h.autoMagazine===h.reloadID)h.autoMagazine=null;
      h.busy=false;g.sfx('drawGun');
    }
    return true;
  }

  // The guest and the projectile have separate timelines. A successful
  // knife hit guarantees the summons; the impact still follows Steve's arm.
  function callSteve(g,h,m){
    const face=m.x<h.x?-1:1;
    h.steveAssist={age:0,length:180,x:clamp(h.x-44*face,20,g.room.width-20),y:h.y,face,target:m};
    g.sfx('steveCall');g.label(h.x,h.y-89,'U! C! L!','#78fff4');
    g.ring(h.x-35*face,h.y-27,'#8bfceb',52);
  }
  function guest(g,h){
    const z=h.steveAssist;
    if(!z)return;
    const t=++z.age;
    if(t>=z.length){h.steveAssist=null;return}
    if(t===4||t===8)g.sfx('steveBeat');
    if(t===15)g.sfx('bottle');
    const m=z.target;
    if(!m?.hp)return;
    if(t>=15&&t<=27){
      const u=(t-15)/12;
      z.bx=z.x+(m.x-z.x)*u+(1-u)*28*z.face;
      z.by=z.y-39+(m.y-z.y+12)*u-125*u*(1-u);
    }
    if(t===27){
      g.damage(h,m,8,{pull:true,stun:30,color:'#8ffbff'});
      m.stun=Math.max(30,m.stun||0);m.freeze=Math.max(30,m.freeze||0);
      z.to=clamp(h.x+z.face*43,23,g.room.width-23);
      if(g.arena){z.to=h.x+43*Math.cos(h.heading);z.toZ=h.z+43*Math.sin(h.heading);g.arena.cancel(m)}
      g.sfx('bottleBreak');
      g.burst(m.x,m.y-22,'#67fcf1',18);g.burst(m.x,m.y-24,'#ffe69b',13);
      g.ring(m.x,m.y-25,'#fdffff',52);g.shake=Math.max(g.shake,5);
    }
    if(t>=27&&t<39){
      m.x+=(z.to-m.x)/(39-t);m.vx=0;
      if(g.arena)m.z+=(z.toZ-m.z)/(39-t);
      g.fx('spark',m.x,m.y-24,'#94fcff',9,{vx:-z.face*3,vy:-.8});
    }
    if(t===39)z.target=null;
  }
  function drawGuest(c,h){
    const z=h.steveAssist;
    c.save();
    c.scale(h.face/.73,1/.73);c.translate(-h.x,-h.y);
    c.save();c.translate(z.x,z.y);c.scale(.73,.73);
    if(window.drawSteveGuest)window.drawSteveGuest(c,{...z,x:0,y:0});
    else{
      c.scale(z.face,1);
      drawFighter(c,'steve','idle',z.age,0,{face:z.face,assistBottle:z.age<30,action:{time:z.age}});
    }
    c.restore();
    if(z.age>=15&&z.age<27&&z.bx!=null){
      c.translate(z.bx,z.by);c.rotate(z.age*.56);
      rect(c,ink,-4,-9,8,15);rect(c,ink,-2,-13,4,6);
      rect(c,'#2ec2ac',-3,-8,6,13);rect(c,'#a1fbe8',-1,-11,2,6);
      rect(c,white,-3,-4,6,5);rect(c,'#ed763e',-2,-12,4,2);rect(c,white,-2,-6,1,9);
    }
    c.restore();
  }

  function distance(h,m){return Math.hypot(m.x-h.x,(m.z||0)-(h.z||0))}
  const within=(p,m,r)=>distance(p,m)<=r&&Math.abs(p.y-m.y)<=74;
  const inSignal=(g,b)=>g.heroes.some(h=>h.hp&&h.signal&&within(h.signal,b,h.signal.r));
  const taunt=(g,m)=>g.heroes.find(h=>h.hp&&(h.invincible||h.taunt||h.beast)&&within(h,m,210));
  function hurtScale(g,h,m){
    const protect=g.heroes.some(a=>a.hp&&a.beast&&within(h,a,155));
    return (m?.weakened ? .75 : 1)*(h.taunt ? .6 : protect ? .65 : 1);
  }
  const trapped=(g,m)=>m.freeze||m.broken||m.stun||inSignal(g,m);
  function teamPower(g,h,m,o){
    if(o.dot||o.proc||o.environment)return 1;
    const basic=o.channel==='blade'||o.channel==='gun'||o.channel==='knife';
    const bar=h.id==='lee'&&h.barbell&&o.channel==='blade'&&!o.knife;
    const base=(m.marked&&h!==m.spotter?1.2:1)*(m.scorched&&basic?1.5:1)*(bar?1.3:1);
    if(o.shatter&&trapped(g,m))return base*1.35;
    if(o.execute&&m.hp*2<m.maxHp)return base*1.4;
    if(o.ignite&&m.burn)return base*1.5;
    return base;
  }
  function shield(g,p,r,hp){
    for(const f of g.heroes)if(f.hp&&within(p,f,r)){
      f.ward=Math.max(f.ward||0,hp);f.wardTime=240;
      g.ring(f.x,f.y-26,styles.pan.color,33,f.z);
    }
  }
  function healWeakest(g,h,amount,excludeSelf=false){
    let patient;
    for(const a of g.heroes)if(a.hp&&a.hp<a.maxHp&&(!excludeSelf||a!==h)&&
      (!patient||a.hp/a.maxHp<patient.hp/patient.maxHp))patient=a;
    if(!patient)return;
    g.fx('arc',h.x,h.y-38,'#7bffae',14,{z:h.z,tx:patient.x,ty:patient.y-30,tz:patient.z});
    g.heal(patient,amount);
  }
  function rally(g,amount){
    for(const f of g.heroes)if(f.hp){
      f.stamina=Math.min(100,f.stamina+amount);f.rest=0;
      g.ring(f.x,f.y-23,'#71fdd0',29,f.z);
    }
  }
  function gather(g,b,p,step){
    if(b.boss)return;
    const k=Math.min(1,step/Math.max(1,distance(b,p)));
    b.x+=(p.x-b.x)*k;b.vx=0;
    if(g.arena)b.z+=(p.z-b.z)*k;
  }
  // Impulses travel with L and core strikes, even if the owner switches
  // slots before impact. Use the arena floor, not the viewport's X axis.
  function repel(g,h,m,d){
    if(!m.hp||m.shield)return;
    const dx=m.x-h.x,dz=(m.z||0)-(h.z||0),r=Math.hypot(dx,dz)||1;
    const step=d*(m.boss?.20:m.elite?.65:1);
    // Simultaneous pellets impart a single impulse, applied across six ticks.
    if(!m.repulsion||step>=m.repulsion.left)
      m.repulsion={x:(dx||(!dz?h.face:0))/r,z:dz/r,left:step,time:6};
  }
  // Shot flags travel with the projectile. Single-use triggers are shared
  // across the burst, even if the caster has already tagged out.
  function contact(g,h,m,o,dealt,burning){
    if(!h.hp||o.dot||o.environment||o.proc)return;
    if(h.hp<h.maxHp&&inSignal(g,h)){
      const drain=(h.leech||0)+dealt*15;
      h.leech=drain%100;
      if(drain>=100)g.heal(h,Math.floor(drain/100));
    }
    if(o.mark&&m.hp){
      if(!m.marked)g.label(m.x,m.y-58,window.I18n?.en?'MARK':'集火',gold,m.z);
      m.marked=180;m.spotter=h;
    }
    if(o.toxin)m.venom=Math.max(180,m.venom||0);
    if(o.aid&&!o.aid.used){
      o.aid.used=true;healWeakest(g,h,o.aid.amount);
    }
    if(o.hook)gather(g,m,h,Math.max(0,distance(m,h)-43));
    if(o.spiral&&m.hp&&!m.boss&&!m.shield&&!m.freeze&&!h.action.toss){
      h.action.toss={m,x:m.x,y:m.y,z:m.z,face:h.face,yaw:h.heading};
      h.inv=Math.max(h.inv,13);
      disrupt(m);m.freeze=13;m.stun=Math.max(m.stun,34);m.vx=m.vy=0;
    }
    const force=h.system==='orbit'&&o.channel==='skill'&&h.id!=='zoe';
    if(h.system==='orbit'&&o.channel==='blade'&&!o.knife){
      if(o.uppercut&&!m.shield&&m.hp&&!m.boss){
        m.vy=m.elite?-5.1:-7.4;
        m.stun=Math.max(m.stun,m.elite?17:27);
        repel(g,h,m,54);
      }else if(h.id!=='zoe'||o.projectile)repel(g,h,m,6);
    }
    if(force)repel(g,h,m,41);
    const blast=o.blast;
    if(!blast||blast.used||blast.burn&&!burning)return;
    blast.used=true;
    const color=o.color||stats(h.id).color;
    g.ring(m.x,m.y-24,color,blast.r,m.z);
    for(const b of g.mobs)if(b.hp&&within(m,b,blast.r)){
      if(blast.pull)gather(g,b,m,56);
      if(force&&b!==m)repel(g,h,b,24);
      if(b!==m){
        g.fx('arc',m.x,m.y-24,color,10,{z:m.z,tx:b.x,ty:b.y-24,tz:b.z});
        g.damage(h,b,blast.damage,{color,proc:true,super:true,stun:15,freeze:blast.pull?32:0,push:0});
      }
    }
  }
  function supportAI(g,h,d,k){
    const hurt=g.heroes.some(a=>a.hp&&a.maxHp-a.hp>=12);
    if(h.id==='nikolaos'||h.id==='tony'||h.id==='steve'){
      if(hurt&&d<208&&!h.cd&&!dry(h,'L'))k.l=true;
      if(h.id==='nikolaos'&&h.energy>=100&&hurt)k.u=true;
    }
    if(h.energy>=100){
      if(h.id==='sample')k.u=!h.signal&&d<195&&g.heroes.some(a=>a!==h&&a.hp&&within(h,a,164));
      if(h.id==='pan')k.u=!h.invincible&&d<146;
      if(h.id==='james'&&h.beast)k.u=false;
    }
    if(h.id==='fei'&&!h.cd&&d<182)k.l=true;
    return k;
  }
  // A ground shot can meet a hovering foe on the same floor.
  function target(g,h,dir=h.face,max=360) {
    if(g.arena){
      const m=g.arena.target(h);
      return m&&dir===h.face&&distance(h,m)<=max?m:null;
    }
    let best,dist=Infinity;
    for(const m of g.mobs) {
      const dx=(m.x-h.x)*dir, dy=Math.abs(m.y-h.y);
      if(m.hp<=0||dx< -10||dx>max||dy>92)continue;
      const score=dx+dy*.72;
      if(score<dist){best=m;dist=score}
    }
    return best;
  }
  function fire(g,h,damage,speed,r,kind,options={},spread=0,dir=h.face) {
    const {range,color}=stats(h.id),life=options.life||Math.ceil(range/speed);
    const m=target(g,h,dir,speed*life+36);
    // Check again at every muzzle flash. A teammate can kill the target
    // during the windup, and Fei can be firing into an empty rear lane.
    if(kind==='bullet'&&ally(g,h)&&!m)return false;
    // Keep the authored contact count and projectile paths. A blade or
    // hook releases a wave instead of pretending to fire the stowed gun.
    const held=h.action?.held;
    if(kind==='bullet'&&held){
      if(!volleyGun(h)){
        kind='edgeWave';
        options={...options,art:kind,color:blades[held.tool]?.color||color};
      }else if(held.gun){
        options={...options,model:held.gun,color:guns[held.gun].color};
      }
    }
    // Pellets fired together (Fei) share a shell. Timed volleys (Leo)
    // charge each muzzle flash, so they can run out partway through.
    if(kind==='bullet'&&h.action.lastFire!==h.action.time){
      if(!spend(g,h))return false;
      h.action.lastFire=h.action.time;
    }
    // The first collision check follows a full tick of travel. Start the
    // path half a tick earlier when a monster is already inside the muzzle.
    const y=h.y-30,x=h.x+dir*(m&&distance(h,m)<38?-speed*.5:13);
    let vy=0;
    if(m) {
      const dt=Math.max(3,(g.arena?distance(h,m)-(x-h.x)*dir:Math.abs(m.x-x))/speed);
      const dy=m.y-(m.boss?36:23)-y;
      vy=clamp(dy/dt,-speed*.72,speed*.72)-(options.gravity||0)*dt/2;
    }
    g.shoot(h,x,y,dir*speed,vy+spread,damage,{life,color,kind,r,super:h.route==='U',stun:6,push:1,...options});
    return true;
  }

  function trajectory(g,h,model) {
    const {speed,range}=guns[model];
    const m=target(g,h,h.face,range),dx=m?distance(h,m):range;
    // Shots are advanced before collision testing. At grappling distance
    // begin inside the muzzle, so that a fast rail shot cannot skip a foe.
    const near=m&&dx<13+speed;
    const offset=near?-speed/2:13;
    const x=h.x+h.face*offset,y=h.y-32+(near?(m.y-h.y)*.45:0);
    const vy=m?clamp((m.y-(m.boss?39:25)-y)/Math.max(1,(dx-offset)/speed),-speed*.72,speed*.72):0;
    return {x,y,vy,locked:!!m,pitch:Math.atan2(vy,speed),life:Math.ceil((range-offset)/speed)+1};
  }
  function shootArm(g,h,a,aim) {
    // A two-stage Command burst is a single trigger pull. Pay on the
    // first flash, even if it is the last round and an auto-swap follows.
    if(a.time===a.start){
      if((ally(g,h)&&!aim.locked)||!spend(g,h))return;
    }else if(a.lastFire==null)return;
    const {arm}=a,{speed,color,cue,pellets,burstGap,muzzle,light,heavy}=guns[arm];
    const {x,y,vy,life}=aim;
    const charged=a.key==='K',q=charged?h.charge:0;
    const damage=firearm(charged?Math.round(light+(heavy-light)*(.2+.8*q)):light);
    const count=burstGap?1:pellets,ram=arm==='court'&&charged;
    const sweep=arm==='rail'&&!charged?Math.sin((h.sweepStep=(h.sweepStep||0)+1)*1.25)*.82:0;
    a.lastFire=a.time;
    g.sfx(cue);
    for(let i=0;i<count;i++){
      const spread=(i-(count-1)/2)*(1.55-.65*q);
      g.shoot(h,x,y,h.face*speed,vy+spread+sweep,damage,{
        primary:true,model:arm,color,kind:'bullet',charged,life,
        burn:arm==='command'?60:0,pierce:arm==='rail',r:charged?6:4,
        stun:ram?18:charged?9+Math.round(q*8):arm==='nova'?7:4,
        push:ram?6+q*2:charged?2+q*2:1
      });
    }
    g.burst(h.x+h.face*muzzle,h.y-34+muzzle*vy/speed,color,charged?8:4);
  }

  function sweep(g,h,reach,damage,opt={},shape='cut') {
    const {color}=stats(h.id),c=opt.color||color;
    const back=shape==='spin'?reach:14;
    const physical=h.action?.key==='J'||h.action?.key==='K';
    const poiseDamage=physical?(h.action.key==='K'?22+Math.round(h.charge*17):h.route==='JJJ'?20:13):undefined;
    const hit=g.strike(h,h.x+h.face*(reach-back)/2,h.y-26,reach+back,shape==='slam'?108:86,
      damage,{color:c,meleeSweep:true,super:h.route==='U',push:1.5,stun:10,poiseDamage,...opt});
    h.trail={shape,reach,age:0,color:c};
    if(hit){
      const p=ahead(g,h,reach*.7,28);
      g.burst(p.x,p.y,c,5,p.z);
    }
    return hit;
  }
  function summonRapier(g,h) {
    const unlock=h.rapiers.length===YangRapier.threshold-1;
    YangRapier.add(h,40);
    h.orbitBlade=h.rapiers[0].life;
    const color=styles.yang.color;
    g.ring(h.x,h.y-37,color,unlock?47:24,h.z);
    g.burst(h.x,h.y-32,color,unlock?13:6,h.z);
    const en=window.I18n?.en;
    g.label(h.x,h.y-70,(YangRapier.active(h)?(en?'RAPIER ':'刺剑 '):(en?'BLADE ':'飞剑 '))+h.rapiers.length+'/5',color);
    g.sfx('rapierReady');
  }
  function drop(g,h,x,y,damage,r,color,opts={}) {
    g.shoot(h,x,y-134,0,14,damage,{color,kind:'orb',r,art:'star',super:h.route==='U',life:11,pierce:true,stun:15,push:1,...opts});
    g.burst(x,y-129,color,6);
  }
  function light(g,h,n) {
    const {id,action:a}=h,{range,color,cue}=stats(id);
    const heavy=h.route==='JJJ',at=a.start;
    const damage=heavy?13:9;
    if(id==='yang'){
      if(n!==at)return;
      const thrust=a.def.fencing;
      const hit=sweep(g,h,(thrust?84:range)+(heavy?8:0),damage+Number(!!thrust),
        {push:heavy?4:1,stun:heavy?13:8},thrust?'lunge':heavy?'spin':'cut');
      g.sfx(thrust?'rapierPierce':cue);
      // Each attack must connect, even if the swing hits a whole row.
      h.snips=hit&&(h.route==='J'||h.snips===h.route.length-1)?h.route.length:0;
      if(h.snips===3)summonRapier(g,h);
      return;
    }
    if(n===at)g.sfx(cue);
    if(id==='zoe'){
      if(n===at)sweep(g,h,range,damage,{push:heavy?3:.25,stun:heavy?12:7},'jab');
    }else if(h.system==='orbit'&&id!=='steve') {
      if(n===at||n===at+3||n===at+6)
        fire(g,h,heavy?4:3,8,4,'orb',{stun:3,push:.5},(n-at-3)*.14);
    }else if(h.variant==='twinSpin'){
      if(n===4||n===10)sweep(g,h,range+8,8,{stun:16},'spin');
    }else if(n===at) {
      if(h.system==='gun'){
        fire(g,h,firearm(damage),12,4,'bullet',{pierce:heavy});
        g.burst(h.x+h.face*24,h.y-27,color,4);
      }else{
        const power=jabPower(id,h.beast);
        const shape=id==='x'||id==='steve'?'jab':heavy&&['fei','zenith'].includes(id)?'spin':'cut';
        sweep(g,h,range+(heavy?8:0),Math.round(damage*power),
          {stun:id==='steve'?14:heavy?13:8,push:heavy?4:1},shape);
      }
    }
  }

  function release(g,h,n) {
    if(h.action.def.fencing){
      const beat=h.action.def.hits.find(b=>b.start===n);
      if(!beat)return;
      const final=beat===h.action.def.hits.at(-1),q=h.charge;
      const color=final?'#fff6bc':styles.yang.color;
      sweep(g,h,beat.reach,final?8+8*q:3+3*q,
        {color,push:final?5+2*q:.1,stun:final?19:8,poiseDamage:final?20:5},'lunge');
      if(final)g.ring(h.x+h.face*beat.reach,h.y-29,color,36,h.z);
      g.sfx(final?'rapierLaunch':'rapierPierce');
      return;
    }
    if(n!==h.action.start)return;
    const {id,charge:q}=h,{heavy:r,color,cue}=stats(id);
    const damage=heavyPower(id,q);
    const opt={push:3+3*q,stun:11+Math.round(q*13)};
    if(id==='jessie') {
      const tier=h.action.def.tier;
      for(let i=0;i<tier;i++)fire(g,h,Math.round(damage/tier),15,6,'arrow',
        {...opt,life:25,pierce:q>.7,freeze:Math.round(10+26*q)},i-(tier-1)/2);
      g.sfx('railBow');
    }else if(id==='steve'){
      for(let i=-2;i<=2;i++)fire(g,h,Math.round(damage/5),9,6,'orb',
        {...opt,life:13,color:i%2?'#ffdf7d':color},i*1.1);
      g.sfx('splash');
    }else if(id==='zoe'&&h.variant==='gravityUpper'){
      sweep(g,h,68,damage,{...opt,uppercut:true,push:0},'rise');
      g.sfx('heavy');
    }else if(id==='zoe'){
      const speed=13+3*q;
      fire(g,h,damage,speed,10+Math.round(6*q),'orb',{...opt,life:Math.ceil(r/speed)+1,pierce:q>.62});
      g.sfx('chargedRelease');
    }else if(id==='sample'||h.system==='orbit'){
      const gun=id==='sample';
      fire(g,h,damage,gun?14:8,Math.round(7+q*5),gun?'bullet':'orb',
        {...opt,pierce:q>.62,life:Math.ceil(r/(gun?14:8))});
      g.sfx(gun?'rifle':'chargedRelease');
    }else{
      const kind=id==='x'||h.system==='fist'?'slam':id==='zenith'?'jab':'cut';
      sweep(g,h,Math.round(r*(.8+.2*q)),Math.round(damage*(h.beast?1.55:1)),opt,kind);
      g.sfx(({x:'cleave',leo:'headbutt',nikolaos:'knee',fei:'hookHeavy',zenith:'poleThrust'})[id]||
        (h.system==='blade'?cue:'heavy'));
      if(q>.65)g.ring(h.x+h.face*r*.68,h.y-14,color,40);
    }
  }
  function spiral(g,h,n,color){
    if(n===10){
      h.vy=-6.3;h.ground=false;h.coyote=0;h.jumpCount=Math.max(1,h.jumpCount);
      g.burst(h.x,h.y,gold,8,h.z);
    }
    if(n===11){
      sweep(g,h,73,46,{spiral:true,push:2,stun:19,poiseDamage:47},'rise');
      g.sfx('smash');
    }
    const toss=h.action.toss;
    if(!toss||n>23||!toss.m.hp)return;
    const {m,x,y,z,face,yaw}=toss;
    const catchPhase=Math.min(1,(n-11)/5),turn=Math.max(0,(n-16)/7);
    const dist=29-96*turn*turn,dx=g.arena?Math.cos(yaw):face;
    m.x=clamp(x+(h.x+dx*dist-x)*catchPhase,18,g.room.width-18);
    if(g.arena)m.z=z+(h.z+Math.sin(yaw)*dist-z)*catchPhase;
    m.y=y+(h.y-39-y)*catchPhase-27*Math.sin(turn*Math.PI);
    if(n===16){g.ring(m.x,m.y-24,color,31,m.z);g.sfx('heavy')}
    if(n===23){
      m.freeze=0;m.vy=-2.4;m.vx=-face*3;
      repel(g,h,m,49);
      g.fx('shout',h.x,h.y-79,gold,35,{z:h.z,text:'娘个冬菜',vy:-.45});
      g.burst(m.x,m.y-18,gold,13,m.z);g.sfx('smash');
    }
  }
  function skill(g,h,n) {
    const {id,face}=h,{color}=stats(id);
    const dash=['pan','yang','river','james'].includes(id);
    const t=n-h.action.start;
    if(dash&&t>=-7&&t<2){
      const m=target(g,h);
      if(!m||distance(h,m)>34)h.drive=7;
      h.inv=Math.max(h.inv,4);
      if(!(n%3))g.burst(h.x-face*9,h.y-10,color,3);
    }
    const bolt=(v,opt={})=>fire(g,h,v,11,9,'orb',{life:30,pierce:true,...opt});
    if(id==='river')return spiral(g,h,n,color);
    if(id==='lee'){
      if(h.variant==='catchBar'&&n===16){
        h.barbell=true;h.taunt=180;
        g.ring(h.x,h.y-47,gold,39,h.z);g.sfx('heavy');
      }else if(h.variant==='throwBar'&&n===10){
        h.barbell=false;h.cd=h.cdMax;
        g.shoot(h,h.x,h.y-30,face*15,0,46,{kind:'barbell',r:20,life:46,pierce:true,color,stun:22,push:7});
        g.fx('shout',h.x,h.y-79,gold,30,{z:h.z,text:'SUPER',vy:-.45});
        g.sfx('smash');
      }
      return;
    }
    if(id==='zoe'&&n===7){
      const m=target(g,h,face,360);
      if(m){
        // Drive is projected onto the lock axis by Arena.fighter. Do not
        // push the caster backwards if already standing inside the gate.
        h.drive=Math.max(0,distance(h,m)-56);
        h.inv=Math.max(h.inv,8);
        const end=ahead(g,h,h.drive,30);
        g.ring(h.x,h.y-30,color,41,h.z);g.ring(end.x,end.y,color,41,end.z);
        g.sfx('blink');
      }
    }
    if(id==='scarlett7'){
      if(n===4){
        h.vy=-7.5;h.ground=false;h.coyote=0;
        h.jumpCount=Math.max(1,h.jumpCount);
        g.burst(h.x,h.y,color,6,h.z);g.sfx('jump');
      }
      if(n===13){
        // Lock to a near threat. Continue down that line if it sidesteps.
        const m=target(g,h,face,143),at=m||ahead(g,h,65,0);
        const x=h.x,y=h.y-26,dt=6;
        const bank=g.arena?{z:h.z,vz:(at.z-h.z)/dt}:null;
        const vy=Math.max(3,((m?m.y:308)-21-y)/dt);
        g.shoot(h,x,y,(at.x-x)/dt,vy,46,{color,kind:'orb',r:22,art:'star',life:15,bank,
          shatter:true,stun:16,push:2,blast:{r:95,damage:18}});
        g.burst(x,y,color,7,h.z);g.sfx('star');
      }
      return;
    }
    if(id==='seer'){
      if(n===8){
        h.grimoire={left:180,flash:0,coreCast:h.action.coreCast};
        g.ring(h.x,h.y-32,color,36,h.z);g.sfx('mindfire');
      }
      return;
    }
    if(id==='x'&&t===-5){
      g.sfx('tunnel');g.burst(h.x,h.y-33,color,13);
      const m=target(g,h);
      h.drive=m?clamp((m.x-h.x)*face-44,0,115):98;
      h.inv=Math.max(h.inv,16);
      g.label(h.x,h.y-70,'BLINK',color);
    }
    if(id==='leo'&&t>=0&&t<=14&&!(t%2)){
      if(fire(g,h,6,14,4,'bullet',{life:25,pierce:t===14,mark:true,vsShield:2.8,poiseDamage:6})&&!(t%4))g.sfx('rifle');
    }
    if((id==='sample'||id==='nikolaos')&&t>=0&&t<=10&&!(t%5)){
      const aid=id==='nikolaos'?(h.action.aid??={amount:8}):null;
      if(fire(g,h,15,12,7,'bullet',{life:27,pierce:true,aid,mark:id==='sample'},(t-5)*.11))g.sfx('fire');
    }
    if(id==='fei'&&t===12){sweep(g,h,91,29,{stun:21},'spin');g.sfx('hookSpin')}
    if(id==='yang'&&t===8){
      if(sweep(g,h,84,27,{stun:22,push:6})&&h.action.firstCut)summonRapier(g,h);
      g.sfx('snip');
    }
    if(id==='leoni'&&t===18){bolt(26,{freeze:30,art:'salamander',ignite:true,blast:{r:89,damage:16,burn:true}});g.sfx('salamander')}
    if(id==='steve'&&t===20){
      const m=target(g,h),x=m?.x??h.x+face*190,y=m?.y??h.y;
      g.shoot(h,x,y-23,(h.x-x)/12,(h.y-y)/12,22,{color,life:13,r:18,art:'shaker',kind:'orb',pierce:true,pull:true,stun:12});
      for(const a of g.heroes)if(a.hp&&within(h,a,132))g.heal(a,6);
      g.sfx('shakerRecall');
    }
    if(t!==0)return;
    if(h.system==='bow'){
      if(!h.armory.arrows||(ally(g,h)&&!target(g,h)))return;
      h.armory.arrows--;MugenGear.sync(h);
    }
    switch(id){
      case 'pan':sweep(g,h,102,44,{stun:17,push:6});shield(g,h,145,8);g.sfx('laserCut');break;
      case 'x':sweep(g,h,113,49,{stun:22,push:6},'spin');g.sfx('cleave');break;
      case 'yang':h.action.firstCut=sweep(g,h,96,17,{pull:true});g.sfx('snip');break;
      case 'james':h.taunt=180;sweep(g,h,103,h.beast?58:47,{push:8,stun:27,poiseDamage:36},'slam');g.sfx('sunquake');break;
      case 'fei':sweep(g,h,190,13,{pull:true,hook:true,mark:true,stun:24},'jab');g.sfx('castHook');break;
      case 'zenith':fire(g,h,40,15,7,'arrow',{life:23,pierce:true,art:'knife',mark:true,stun:36});g.sfx('laserKnife');break;
      case 'leoni':bolt(20,{art:'chicken',gravity:.23,burn:90,color:'#ffc06a'});g.sfx('chicken');break;
      case 'steve':bolt(21,{r:12,art:'shaker'});g.sfx('shakerToss');break;
      case 'jessie':{
        const type=h.arrowCycle||0;
        const ammo=[{burn:120,color:'#ff7140'},{freeze:66,color:'#83ecff'},{stun:55,color:'#fcfb61',blast:{r:132,damage:18}}];
        fire(g,h,38,14,9,'arrow',{life:28,pierce:true,...ammo[type]});
        h.arrowCycle=(type+1)%3;
        g.sfx('elementArrow');break;
      }
      case 'lily':fire(g,h,34,12,8,'arrow',{life:32,pierce:true,toxin:true});g.sfx('tide');break;
      case 'zoe':bolt(38,{push:0,freeze:46,r:14,art:'star',blast:{r:127,damage:10,pull:true}});g.sfx('pulse');break;
      case 'tony':
        for(let i=-1;i<=1;i++)fire(g,h,14,12,6,'orb',{life:24,pierce:true,stun:15,aid:h.action.aid??={amount:6}},i*.87);
        g.sfx('needle');break;
    }
  }
  // Anchor a field to one point for the windup and all hits, preferring a nearby boss.
  function centre(g,h) {
    const a=h.action;
    if(!a.mark){
      const m=g.mobs.find(m=>m.hp>0&&m.boss&&distance(h,m)<310)||target(g,h)||g.nearest(h);
      a.mark=m&&distance(h,m)<360?{x:m.x,y:m.y-24,z:m.z}:{x:h.x+h.face*84,y:h.y-24,z:h.z};
    }
    return a.mark;
  }
  // Secondary fields belong to their caster. They survive a tag but reset with
  // the room, and never advance the owner's combo talents or refill U.
  function intercept(g,h,sourceX){
    if(!h.orbitBlade||g.rand()>=.32)return false;
    const x=h.x+(sourceX<h.x?-22:22),y=h.y-31;
    h.inv=15;
    g.ring(x,y,white,26);g.burst(x,y,styles.yang.color,7);g.sfx('parry');
    return true;
  }
  const cocktail=['#71ffd7','#ffe485','#ff7da8','#8caaff','#ff985c'];
  function barX(bar){return bar.x+Math.sin((600-bar.left)*.075)*72}
  function disrupt(m){
    m.tell=m.swing=m.travel=m.gunBurst=0;
    if(m.plan)m.plan=null;
    m.wait=Math.max(m.wait||0,8);
  }
  function aftermath(g,h){
    if(h.beast){
      h.beast--;
      if(h.hp<=1)h.beast=0;
      else if(h.beast&&h.beast%45===0){
        h.hp--;g.burst(h.x,h.y-20,styles.james.color,4);
      }
    }
    if(h.orbitBlade){
      YangRapier.age(h);
      h.orbitBlade=h.rapiers[0]?.life||0;
    }
    for(const blade of h.rapiers)if(!--blade.next){
      const m=g.nearest(h);
      if(m&&Math.hypot(distance(h,m),h.y-m.y)<170){
        const color=styles.yang.color;
        g.fx('arc',h.x,h.y-45,color,8,{tx:m.x,ty:m.y-23});
        g.fx('crosscut',m.x,m.y-24,color,9,{dir:h.face});
        g.damage(h,m,6,{color,proc:true,super:true,stun:9});
        g.sfx('rapierLaunch');
      }
      blade.next=38+Math.floor(g.rand()*47);
    }
    const bar=h.lounge;
    if(bar){
      const x=barX(bar);
      if(bar.left%60===0)for(const f of g.heroes)
        if(f.hp&&within(f,{x,z:bar.z,y:bar.y+24},91))g.heal(f,2);
      for(const m of g.mobs){
        if(!m.hp||distance(m,{x,z:bar.z})>91||Math.abs(m.y-24-bar.y)>90)continue;
        if(m.tell||m.gunBurst||m.travel)g.burst(m.x,m.y-48,white,5);
        disrupt(m);
        if(bar.left%60===0){
          const color=cocktail[bar.left/60%5];
          g.fx('arc',m.x,bar.y-60,color,10,{tx:m.x,ty:m.y-21});
          g.damage(h,m,4,{color,proc:true,super:true,stun:6});
        }
      }
      if(!--bar.left)h.lounge=null;
    }
  }
  function nearby(g,p,r){
    return g.mobs.filter(m=>m.hp>0&&(p.z==null?Math.abs(m.x-p.x):distance(m,p))<=r&&Math.abs(m.y-24-p.y)<103);
  }
  function ahead(g,h,reach,lift){
    return g.arena?{x:h.x+Math.cos(h.heading)*reach,y:h.y-lift,z:h.z+Math.sin(h.heading)*reach}:
      {x:h.x+h.face*reach,y:h.y-lift};
  }
  function clearShots(g,p,r,color){
    for(const s of g.shots)if(s.m&&s.life&&Math.hypot(distance(s,p),s.y-p.y)<=r){
      s.life=0;g.burst(s.x,s.y,color,3);
    }
  }

  // The well keeps its point on the ground even after the cast animation,
  // a weapon change or a handoff. Damage uses the owner's U upgrades only.
  function gravityWell(g,h,p){
    const age=++p.age;
    if(age===114){h.well=null;return}
    if(age===102){
      shield(g,p,p.r,9);g.ring(p.x,p.y-46,p.color,54,p.z);g.sfx('detonate');
    }
    if(age<12||age>=102)return;
    const pulse=age%6===0;
    clearShots(g,p,p.r,p.color);
    for(const m of g.mobs){
      if(!m.hp||!within(p,m,p.r))continue;
      gather(g,m,p,Math.min(5,distance(m,p)*.15));
      if(!pulse)continue;
      if(m.shield&&!p.broken.has(m)&&g.rand()<.10){
        p.broken.add(m);m.shield=0;m.stun=Math.max(m.stun,24);
        disrupt(m);
        g.label(m.x,m.y-71,window.I18n?.en?'GUARD BREAK':'破防',gold,m.z);
        g.ring(m.x,m.y-31,gold,36,m.z);g.sfx('smash');
      }
      g.damage(h,m,6,p.hit);
    }
    if(age%24===12)g.sfx('pulse');
  }

  // One set of pyres and one landing hit per target, even where flames
  // overlap. Bosses keep their own attack state and can move off the mark.
  function mindLift(g,h,a,n,lockHit){
    if(n===14){
      const p=centre(g,h);
      a.targets=nearby(g,p,121);
      a.pyres=[];
      a.fireYaw=h.heading;
      a.lifted=a.targets.filter(m=>!m.boss).map(m=>{
        disrupt(m);m.freeze=Math.max(m.freeze,43);m.vx=m.vy=0;
        return {m,y:m.y};
      });
      g.sfx('mindfire');
    }
    if(n<14||n>56)return;
    for(const {m,y} of a.lifted)if(m.hp){
      const u=clamp(n<=42?(n-14)/20:(56-n)/14,0,1);
      m.y=y-Math.min(87,y-81)*u*u*(3-2*u);
    }
    if(n===22||n===30||n===38){
      const p=a.mark,d=n===22?0:n===30?-64:64;
      const x=clamp(p.x+d*(g.arena?Math.cos(a.fireYaw):h.face),18,g.room.width-18);
      const z=g.arena?p.z+d*Math.sin(a.fireYaw):p.z;
      const fire={x,y:p.y+24,z,frame:n};
      a.pyres.push(fire);
      g.burst(x,fire.y-7,'#ff7a3d',9,z);g.sfx('mindfire');
    }
    if(n!==56)return;
    for(const m of g.mobs)if(m.hp&&(a.lifted.some(v=>v.m===m)||a.pyres.some(p=>within(p,m,62)))){
      m.scorched=180;
      lockHit(m,m.burn?82:64,{burn:180,push:0,stun:16});
      g.ring(m.x,m.y-26,'#ff7a3d',35,m.z);
    }
    g.sfx('detonate');
  }

  // Every contact follows the actual duel clip's clock. Calling this once per
  // authored frame preserves even the fast cuts of the longer finishers.
  function ultimate(g,h,n) {
    const {id,x,y,face,action:a}=h,{color}=stats(id);
    const cue=guns[a.held.gun]?.cue||blades[a.held.tool]?.cue;
    const lockHit=(m,damage,opts)=>{
      const hit=MugenDepot.stamp(h,{color,super:true,...opts});
      g.styles?.prepare(h,hit,x,y-30);
      g.damage(h,m,damage,hit);
    };
    const pulse=(at,damage,r,opts={})=>{
      const {x,y}=at;
      g.strike(h,x,y,r*2,Math.min(186,r*1.7),damage,{color,fieldZ:at.z,super:true,stun:15,push:1,...opts});
      g.ring(x,y,opts.color||color,r,at.z);
      g.burst(x,y,opts.color||color,9,at.z);
    };
    const salvo=(damage,kind='bullet',r=6,opts={})=>
      fire(g,h,damage,13,r,kind,{life:31,pierce:true,...opts});
    const line=(from,to,gap)=>n>=from&&n<=to&&(n-from)%gap===0;
    if(g.controlled(h)&&((id==='fei'&&n===44)||(id==='zenith'&&n===76))){
      const shout=window.SuperArts?.lines[id];
      if(shout)g.label(x,y-106,shout,color);
    }
    switch(id) {
      case 'pan':
        if(n===10){
          clearShots(g,{x,y:y-23,z:h.z},128,color);
          pulse({x,y:y-23,z:h.z},24,124,{stun:22,push:0});
          g.sfx('parry');
        }
        break;
      case 'leo':
        if(n===6)centre(g,h);
        if(line(12,36,4)&&salvo(7,'bullet',6,{vsShield:2.7,stun:8})&&n%8<4)g.sfx(cue||'rifle');
        if(n===48){
          const p=centre(g,h);
          for(const m of nearby(g,p,103))m.shield=0;
          for(const d of [-1,1])g.shoot(h,p.x+96*d,p.y,-15*d,0,26,
            {kind:'orb',art:'lance',life:14,pierce:true,super:true,color,r:14,push:2,stun:25,mark:true});
          g.sfx('finisher');
        }
        break;
      case 'nikolaos':
        if(n===8){
          a.squad=[];
          for(const f of g.heroes)if(f.hp){
            a.squad.push({x:f.x,y:f.y,z:f.z});
            f.poison=f.dizzy=f.stun=0;
            f.inv=Math.max(f.inv,40);g.heal(f,17);
          }
          g.sfx('heal');
        }
        if(line(22,34,6)&&salvo(13))g.sfx(cue||'rifle');
        if(n===49){salvo(45,'orb',25,{push:6,stun:28,art:'medic'});g.sfx('pulse')}
        break;
      case 'tony':
        if(line(12,30,6)){
          // Siphon only if a pulse contacts a living enemy.
          const victims=nearby(g,centre(g,h),119);
          for(const m of victims){
            g.fx('arc',x,y-35,color,9,{tx:m.x,ty:m.y-26});
            lockHit(m,12,{stun:9,push:0});
          }
          if(victims.length){g.heal(h,Math.min(5,2+victims.length));healWeakest(g,h,2,true)}
          g.sfx('needle');
        }
        if(n===44){pulse(centre(g,h),49,116,{freeze:36});g.sfx('detonate')}
        break;
      case 'zoe':
        if(n===14){
          const p=centre(g,h);
          const hit=MugenDepot.stamp(h,{color,super:true,dot:true,well:true});
          h.well={...p,y:p.y+24,r:128,age:0,broken:new Set(),color,hit};
          g.sfx('chargeStart');
        }
        break;
      case 'scarlett7':
        if(n===8)centre(g,h);
        if(line(16,40,6)){
          const p=centre(g,h),offset=[-92,92,-46,46,0][(n-16)/6];
          drop(g,h,p.x+offset,p.y+24,n===40?51:24,38,n===40?gold:color,{stun:22,shatter:true});
          g.sfx('star');
        }
        break;
      case 'seer':
        mindLift(g,h,a,n,lockHit);
        break;
      case 'sample':
        if(n===12){
          h.signal={x,y,z:h.z,r:170,left:480};
          pulse({x,y:y-24,z:h.z},16,170,{stun:9,push:0});g.sfx('beacon');
        }
        break;
      case 'yang':
        if(a.def.hits.some(s=>s.start===n)){
          const p=target(g,h)||g.nearest(h);
          const at=p&&Math.abs(x-p.x)<375?p:{x:x+face*89,y};
          drop(g,h,at.x,at.y,8,19,color,{stun:18,kind:'arrow',art:'rapier'});
          g.sfx('rapierLaunch');
          if(n===a.def.hits.at(-1).start)summonRapier(g,h);
        }
        break;
      case 'jessie':
        if(line(12,32,5)){
          const element=[{burn:144,color:'#ff813b'},{freeze:42},{stun:35,color:gold}][(n-12)/5%3];
          fire(g,h,10,13,8,'arrow',{life:29,pierce:true,...element},(n-22)*.09);
          g.sfx('arrow');
        }
        if(n===47){
          const d=distance(h,target(g,h)||h);
          salvo(45+Math.min(29,Math.floor(d/10)),'arrow',22,{freeze:45,art:'lance',shatter:true});
          g.sfx('railBow');
        }
        break;
      case 'lily':
        if(n===8)centre(g,h);
        if(line(16,52,6)){
          const p=centre(g,h);
          for(const m of nearby(g,p,110))m.weakened=m.venom=240;
          const dx=[-90,90,-60,60,-30,30,0][(n-16)/6];
          drop(g,h,p.x+dx,p.y+24,dx?16:32,27,color,{kind:'arrow',art:'coral',stun:12});
          g.sfx('arrow');
        }
        break;
      case 'x':
        if(line(11,27,8)){
          sweep(g,h,141,17,{stun:18},'spin');g.sfx('tunnel');
        }
        if(n===43){salvo(60,'orb',33,{push:9});g.sfx('steelCrack')}
        break;
      case 'fei':
        if(line(8,56,6)&&!dry(h,'U')){
          const dir=(n-8)%12?-face:face;
          let fired=false;
          for(const lane of [-2.1,0,2.1])
            fired=fire(g,h,8,12,8,'bullet',{life:20,pierce:true,art:'pellet',execute:true},lane,dir)||fired;
          if(fired){a.flash=n;a.dir=dir;g.sfx(a.held.gun==='nova'?'broadside':cue||'hookSpin',{index:(n-8)/6})}
        }
        break;
      case 'zenith':
        if(n===12){
          a.targets=nearby(g,ahead(g,h,91,25),100).filter(m=>!m.boss);
          sweep(g,h,189,14,{pull:true,stun:27},'jab');g.sfx('staffCatch');
        }
        if(n>=12&&n<=32){
          const p=ahead(g,h,39,25);
          for(const m of a.targets)if(m.hp){
            m.x+=(clamp(p.x,20,g.room.width-20)-m.x)/(33-n);m.vx=0;
            if(g.arena)m.z+=(p.z-m.z)/(33-n);
          }
        }
        if(line(33,73,8)){sweep(g,h,113,10,{stun:16,push:0},'slam');g.sfx('staffBeat')}
        if(n===83){
          sweep(g,h,130,25,{push:8,stun:28},'spin');
          for(const m of a.targets)if(m.hp&&distance(m,h)<134)m.vy=-8;
          for(const f of g.heroes)if(f.hp&&f!==h)f.cd=Math.max(0,f.cd-120);
          h.twinStaff=360;g.sfx('staffLift');
        }
        break;
      case 'steve':
        if(n===9){centre(g,h);g.sfx('glassToss')}
        if(n===35){h.lounge={...centre(g,h),left:600};g.sfx('bottle')}
        if(n===49){pulse(centre(g,h),57,145,{stun:18});g.sfx('bottleBreak')}
        break;
      case 'james':
        if(n===14){
          pulse({x,y:y-22,z:h.z},59,134,{stun:35,push:6});h.beast=430;g.sfx('beast');
        }
        break;
      case 'leoni':{
        if(n===10){
          const p=centre(g,h);
          a.targets=nearby(g,p,83).filter(m=>!m.boss);
          for(const m of a.targets)disrupt(m);
        }
        if(n>=10&&n<115){
          const p=centre(g,h);
          // Three full scrapes followed by a toss and a timed landing.
          const u=clamp((n-82)/33,0,1);
          for(const m of a.targets)if(m.hp){
            m.x=clamp(p.x+Math.sin(Math.min(n-10,72)*Math.PI/12)*54,21,g.room.width-21);
            m.y=p.y+24-420*u*(1-u);m.vx=m.vy=0;m.stun=5;
          }
          if(line(21,81,12)){pulse(p,9,100,{push:0});g.sfx('scrape')}
        }
        if(n===115){
          const p=centre(g,h);
          for(const m of a.targets)if(m.hp)m.y=p.y+24;
          pulse(p,52,168,{push:9,shatter:true});g.sfx('fishQuake');
        }
        break;
      }
      case 'lee':
        if(n===40){shield(g,h,Infinity,10);salvo(104,'truck',38,{push:9,stun:40,vsShield:2.8});g.sfx('truck')}
        break;
      case 'river':
        // Bank the ball back through the target before the final kick.
        if(n===22){
          const p=centre(g,h);
          // Both legs of the bank use the same locked point on the arena
          // floor. A camera turn must not steer the return into another lane.
          const yaw=g.arena?Math.atan2(p.z-h.z,p.x-x):0;
          const span=Math.min(185,distance(h,p)+31);
          const dx=g.arena?span*Math.cos(yaw):clamp(p.x+face*31-x,-185,185);
          const dz=g.arena?span*Math.sin(yaw):0,dy=p.y-y+30;
          const bank=g.arena?{z:h.z,vz:dz/8}:null;
          g.shoot(h,x,y-30,dx/8,dy/8,25,{kind:'ball',color,r:23,pierce:true,super:true,life:10,bank});
          a.bank={x:x+dx,y:y-30+dy,z:g.arena?h.z+dz:undefined};
          g.sfx('ball');
        }
        if(n===31){
          const p=a.bank;
          const bank=g.arena?{z:p.z,vz:(h.z-p.z)/8}:null;
          g.shoot(h,p.x,p.y,(x-p.x)/8,(y-30-p.y)/8,25,{kind:'ball',color,r:23,pierce:true,super:true,life:10,bank});
          g.ring(p.x,p.y,gold,37,p.z);g.sfx('ball');
        }
        if(n===41){rally(g,35);salvo(55,'ball',24,{push:9,stun:40});g.sfx('finisher')}
        break;
    }
  }

  const poses={J:'light',K:'heavy',L:'special',U:'ultimate'};
  function meleeCost(h,key,butt){
    if(key!=='J'&&key!=='K')return 0;
    const heavy=key==='K';
    if(butt)return 8;
    if(h.rulerMode)return heavy?23:13;
    if(h.knife)return heavy?steelOf(h).heavyCost:steelOf(h).cost;
    if(h.primary)return 0;
    const ranged=heavy?h.system==='orbit'||h.id==='jessie'||h.id==='sample':
      h.system==='gun'||h.system==='orbit'&&h.id!=='steve'&&h.id!=='zoe';
    return ranged?0:heavy?22:11;
  }
  // A few signature guns have a contact-heavy (knee / headbutt). Rush
  // uses that move, never spends a round or redirects a ranged light.
  function rushKey(h){
    return meleeCost(h,'J')?'J':meleeCost(h,'K')?'K':null;
  }
  function rushProfile(h,key){
    const b=h.rulerMode?ruler:h.knife?steelOf(h):null,base=stats(h.id);
    return {key,reach:b?.range??(key==='J'?base.range:Math.round(base.heavy*.8)),
      color:b?.color||base.color,cost:meleeCost(h,key),weight:b?.weight??4};
  }
  function begin(g,h,key) {
    const dryGun=MugenGear.usesAmmo(h)&&!h.ammo;
    const butt=dryGun&&(key==='J'||key==='K'&&(h.primary||h.id==='sample'));
    // Spend once at commitment (on release for K), even if the strike misses.
    const glove=h.id==='zoe'&&!h.primary&&!h.knife&&key==='K';
    const close=glove&&target(g,h,h.face,68);
    const upper=close&&Math.abs(close.y-h.y)<=52;
    const cost=upper?22:meleeCost(h,key,butt);
    if(cost&&g.spend?.(h,cost)===false){reset(h);h.pose='idle';return}
    if(butt){
      // Neither empty barrels nor a double-gun loadout can soft-lock a room.
      // The emergency stock strike is deliberately short and weak.
      h.action={key,butt:true,arm:h.primary?h.model:null,def:{length:20},length:20,
        start:8,elapsed:0,time:0};
      h.busy=true;h.pose='light';h.variant='jab';h.route='J';
      h.charging=h.chargeWalking=false;
      if(g.controlled(h))g.label(h.x,h.y-70,h.model==='rail'&&h.primary?
        (window.I18n?.en?'R · COIL':'R · 线圈'):(window.I18n?.en?'R · LOAD':'R · 装填'),'#fcad6a');
      return;
    }
    if(h.knife&&(key==='J'||key==='K')){
      const heavy=key==='K',blade=steelOf(h);
      const length=h.rulerMode?(heavy?26:ruler.interval):heavy?blade.heavyInterval:blade.interval;
      const start=h.rulerMode?(heavy?6:3):heavy?blade.heavyStart:blade.start;
      const reverse=!heavy&&!!h.chain;
      h.action={key,knife:true,ruler:h.rulerMode,meleeId:blade.id,reverse,def:{length},length,start,time:0,elapsed:0};
      h.pose=poses[key];h.route=key;
      h.variant=h.rulerMode?(heavy?'sweep':reverse?'cross':'jab'):
        blade.id==='axe'?'slam':blade.id==='great'?(heavy?'spin':'cut'):heavy?'lunge':reverse?'fall':'rise';
      h.busy=true;h.charging=h.chargeWalking=false;
      h.chain=!heavy&&!reverse?1:0;h.chainLeft=32;
      return;
    }
    if(h.primary&&(key==='J'||key==='K')){
      const {interval:length}=arms(h),{start}=guns[h.model];
      h.action={key,arm:h.model,def:{length},length,start,time:0,elapsed:0};
      h.pose=poses[key];
      h.route=key;
      h.variant='shot';
      h.busy=true;
      h.charging=h.chargeWalking=false;
      h.chain=0;
      return;
    }
    const route=key==='J'?'J'.repeat(h.chain+1):upper&&h.chain===2?'JJK':key;
    const tier=key==='K'?1+Math.floor(h.charge*2.999):key==='L'&&h.barbell?2:1;
    const def=upper?clip('zoe','JJK',1):
      YangRapier.active(h)&&(key==='J'||key==='K')?YangRapier.fence(route,h.charge):
      clip(h.id,h.twinStaff&&key==='J'?'twin':route,tier);
    h.pose=poses[key];
    h.route=route;
    h.variant=def.variant;
    h.busy=true;
    h.charging=h.chargeWalking=false;
    h.action={def,time:0,key,elapsed:0,start:def.hits[0]?.start??def.shots[0]?.start??10,
      length:key==='J'?Math.min(def.length,jabCap(h.id,route==='JJJ')):
        key==='U'?Math.min(def.length,h.id==='pan'||h.id==='sample'?19:83):def.length,
      staffCatch:def.variant==='staffStorm',tether:def.variant==='hook'};
    if(def.fencing)h.action.hand=h.rapierHand*=-1;
    h.chain=key==='J'?(h.chain+1)%3:0;
    h.chainLeft=40;
    if(key==='L'&&h.id!=='lee')h.cd=h.cdMax;
    if(key==='U'){
      h.action.held=heldWeapon(h);
      if(h.id==='pan'){
        h.invincible=300;h.inv=Math.max(h.inv,h.invincible);
        h.poison=h.dizzy=0;
      }
      h.energy=0;
      h.inv=Math.max(h.inv,h.action.length+3);
      g.sfx('ultimate');
      g.ring(h.x,h.y-30,stats(h.id).color,66,h.z);
      const text=window.I18n&&kit(h.id).ult;
      if(text)g.label(h.x,h.y-75,text,stats(h.id).color);
    }
  }
  function reset(h) {
    h.action=null;
    h.route=h.variant='';
    h.busy=h.chargeWalking=h.charging=false;
    h.progress=h.charge=0;
  }
  function tick(g,h,keys={}) {
    h.drive=0;guest(g,h);
    if(h.invincible)h.invincible--;
    if(h.taunt)h.taunt--;
    if(h.wardTime&&!--h.wardTime)h.ward=0;
    if(h.signal&&!--h.signal.left)h.signal=null;
    if(h.well)gravityWell(g,h,h.well);
    if(h.grimoire){
      if(h.grimoire.flash)h.grimoire.flash--;
      if(!--h.grimoire.left)h.grimoire=null;
    }
    const haste=inSignal(g,h);
    if(h.cd>0)h.cd=Math.max(0,h.cd-1);
    if(h.twinStaff)h.twinStaff--;
    if(h.beast||h.orbitBlade||h.lounge)aftermath(g,h);
    if(h.chainLeft&&!--h.chainLeft)h.chain=0;
    if(h.trail&&++h.trail.age>8)h.trail=null;
    if(h.bufferLife&&!--h.bufferLife)h.buffer='';
    // Advance ongoing effects during the approach. Do not fire, spend
    // ammo, buffer another attack or silently auto-reload before landing.
    if(h.rush){h.pose='walk';h.progress=0;return}
    if(!h.stun&&!h.guard&&!keys.rushStrike)for(const key of ['u','l','k','j']){
      if(keys[key]&&!h.previous[key]&&(key!=='u'||h.energy>=100)&&(key!=='l'||h.cd<=9)){
        if(dry(h,key.toUpperCase())){
          const gun=key==='u'?volleyGun(h):MugenGear.nativeGun(h);
          if(gun&&MugenGear.canReload(h,gun)){h.autoMagazine=gun;continue}
          if(g.controlled(h))g.label(h.x,h.y-72,h.system==='bow'?(window.I18n?.en?'NO ARROWS':'箭已用尽'):(window.I18n?.en?'NO AMMO':'弹药耗尽'),'#ff786a');
          continue;
        }
        h.buffer=key;h.bufferLife=10;break;
      }
    }
    if(keys.reload&&!h.previous.reload)h.reloadPending=true;
    // A tap names a weapon, not a number of cycle requests. Keep the last
    // selection through a windup; tapping the held slot cancels a queued swap.
    const target=Number.isInteger(keys.weaponSlot)&&h.slots[keys.weaponSlot];
    if(target&&target!=='empty'){
      h.swapPending=target!==MugenGear.current(h);
      h.swapTarget=h.swapPending?target:null;
    }else if(keys.weapon&&!h.previous.weapon){
      h.swapTarget=null;h.swapPending=!h.swapPending;
    }
    h.previous={reload:!!keys.reload,j:!!keys.j,k:!!keys.k,l:!!keys.l,u:!!keys.u,weapon:!!keys.weapon};
    if(h.action&&h.action.elapsed>=h.action.length)reset(h);
    if(!keys.rushStrike&&loadWeapon(g,h))return;
    if(h.guard||h.stun||h.dash){
      reset(h);
      h.buffer='';
      h.pose=h.stun?'hurt':h.guard?'guard':'walk';
      return;
    }
    if(keys.rushStrike){
      h.charge=0;
      begin(g,h,keys.rushStrike);
    }else if(!h.action&&!h.charging){
      if(h.swapPending||!g.controlled(h)&&!MugenGear.usable(h))swap(g,h);
      const key=(h.buffer==='u'||keys.u)&&h.energy>=100&&!dry(h,'U')?'U':
        (h.buffer==='l'||keys.l&&!h.barbell)&&!h.cd&&!dry(h,'L')?'L':
        h.buffer==='k'||keys.k?'K':keys.j||h.buffer==='j'?'J':'';
      h.buffer='';
      if(key==='K'&&!h.primary&&!h.knife&&h.twinStaff)begin(g,h,'J');
      else if(key==='K'){
        h.charging=true;h.charge=0;h.chargeStep=0;
        h.route='K';h.pose='heavy';h.variant='charge';
        if(g.controlled(h))g.sfx('chargeStart');
      }else if(key)begin(g,h,key);
      else h.pose=!h.ground?'jump':Math.abs(h.vx)>.15?'walk':'idle';
    }
    if(h.charging){
      if(keys.k){
        const last=h.charge;
        h.charge=Math.min(1,h.charge+(haste?1.4:1)/35);
        h.chargeStep+=h.vx*h.face*Math.PI/19;
        h.chargeWalking=!!(h.ground&&Math.abs(h.vx)>.15);
        h.progress=.05+.12*h.charge;
        if(h.primary)h.barrelPitch=trajectory(g,h,h.model).pitch;
        if(last<1&&h.charge===1&&g.controlled(h))g.sfx('charge');
        return;
      }
      begin(g,h,'K');
    }
    if(!h.action)return;
    const a=h.action;
    if(!a.elapsed)g.styles?.on(h,'begin',a);
    // Keep every authored contact even when recovery time has been shortened.
    const last=a.elapsed?a.time:-1;
    a.time=Math.floor(a.elapsed*a.def.length/a.length);
    // Accelerate the weapon clock only. Keep contact checks inclusive of
    // crossed frames, especially a Command burst's second muzzle flash.
    a.elapsed=haste&&(a.key==='J'||a.key==='K')?Math.round(a.elapsed*5+7)/5:a.elapsed+1;
    // Expose a turn window between held jabs. Otherwise an ally can walk
    // through a target while still swinging forever in the old direction.
    h.busy=a.elapsed<a.length;
    h.progress=a.time/(a.def.length-1);
    if(a.butt){
      if(last<a.start&&a.time>=a.start){sweep(g,h,46,5,{push:3,stun:11},'jab');g.sfx('light')}
      return;
    }
    if(a.knife){
      if(last<a.start&&a.time>=a.start){
        const heavy=a.key==='K',q=h.charge;
        if(a.ruler){
          const damage=heavy?Math.round(14+(ruler.heavy-14)*q):ruler.light;
          sweep(g,h,ruler.range+(heavy?14:0),damage,{color:'#e8d6ff',stun:heavy?23:11,push:heavy?5:1},'cut');
          g.sfx('blade');return;
        }
        const b=steelOf(h),axe=b.id==='axe',massive=b.id==='great';
        const damage=heavy?Math.round(b.light+4+(b.heavy-b.light-4)*q):b.light;
        const reach=b.range+(heavy?Math.round(q*b.extension):0);
        g.sfx(b.cue);
        if(heavy&&q>.35)g.burst(h.x+h.face*reach,h.y-(axe?6:32),b.color,8);
        sweep(g,h,reach,damage,{
          knife:true,color:b.color,stun:heavy?b.heavyStun:b.stun,
          poiseDamage:heavy?b.poise+Math.round((b.heavyPoise-b.poise)*q):b.poise,
          vsShield:axe?(heavy?1.7+1.1*q:1.7):massive?1.5:1,
          push:heavy?(axe?6:3)+q*2:.55+b.weight*.15
        },h.variant);
        if(heavy&&(axe||massive)){
          g.ring(h.x+h.face*(axe?reach*.85:reach*.55),h.y-7,b.color,axe?33:51);
          if(g.controlled(h))g.shake=Math.max(g.shake,axe?4:5);
        }
      }
      return;
    }
    if(a.arm){
      // A held rifle stays shouldered through the short recovery.
      a.sustained=(a.arm==='court'||a.arm==='rail')&&a.key==='J'&&!!keys.j;
      const gap=guns[a.arm].burstGap;
      const first=last<a.start&&a.time>=a.start;
      const followUp=gap&&last<a.start+gap&&a.time>=a.start+gap;
      if(a.time<=a.start||first||followUp){
        const aim=trajectory(g,h,a.arm);
        a.pitch=aim.pitch;
        if(first||followUp){
          // Gun talents also inspect the flash frame to count shells.
          const shown=a.time;
          a.time=first?a.start:a.start+gap;
          shootArm(g,h,a,aim);
          a.time=shown;
        }
      }
      return;
    }
    for(let n=last+1;n<=a.time;n++){
      if(a.def.phases?.[n])h.variant=a.def.phases[n];
      if(a.key==='U'&&h.id==='tony')h.variant='sodaBurst';
      if(a.key==='J')light(g,h,n);
      if(a.key==='K')release(g,h,n);
      if(a.key==='L')skill(g,h,n);
      if(a.key==='U')ultimate(g,h,n);
    }
  }

  // Retarget only the visible arm motion. The move itself stays U, so
  // its own target list, duration, energy cost and control effects survive.
  function superFighter(ctx,h,t){
    const a=h.action,{gun,tool}=a.held,hook=h.id==='fei'&&a.held.id==='side';
    if(!gun&&!tool&&!hook)return false;
    const marks=superBeats(h),n=a.time;
    let i=0;
    while(i+1<marks.length&&n>(marks[i]+marks[i+1])*.5)i++;
    const hit=marks[i],begin=i?(marks[i-1]+hit)*.5:0;
    const end=i+1<marks.length?(hit+marks[i+1])*.5:a.def.length-1;
    const start=tool==='knife'?3:6,length=tool==='knife'?12:19;
    const age=n<hit?start*(n-begin)/(hit-begin):start+(length-1-start)*(n-hit)/(end-hit);
    const reverse=i%2===1;
    const actor={...h,rulerMode:tool==='ruler',meleeId:tool,fieldGun:gun,
      fieldKnife:blades[tool]?.color,variant:reverse?'cross':'sweep',route:reverse?'JJ':'J',
      action:{key:'J',time:Math.round(age),start,length,reverse,
        def:{length,hits:[{start}]}}};
    if(h.id==='fei'&&reverse)ctx.scale(-1,1);
    drawFighter(ctx,h.id,'light',t,age/(length-1),actor);
    if(h.id==='fei'&&reverse)ctx.scale(-1,1);
    return true;
  }
  function draw(ctx,h,t) {
    // The hero retains their own silhouette during L and U. Steve's
    // independent support sprite can finish its idle even after a tag.
    if(h.steveAssist)drawGuest(ctx,h);
    const arm=h.hp>0&&(h.action?h.action.arm:h.primary&&h.model);
    const steel=h.hp>0&&(h.action?h.action.ruler:h.rulerMode);
    const blade=h.hp>0&&!steel&&(h.action?h.action.knife:h.knife);
    const col=arm?guns[arm].color:blade?edgeColor(h):stats(h.id).color;
    ctx.save();
    if(h.sprinting&&h.hp>0&&h.ground&&h.vx&&!h.dash&&!h.stun){
      // Stagger the heel spray behind the planted foot, never over the face.
      const back=-Math.sign(h.vx*h.face);
      for(let i=0;i<5;i++){
        const age=(t+i*7)%18,x=back*(13+age*2),y=-2-i%3*4;
        ctx.save();ctx.globalAlpha*=.85-age*.042;
        rect(ctx,i%2?col:white,x,y-Math.floor(age*.36),back*(3+i%3*4),2);
        ctx.restore();
      }
    }
    if(h.hp>0&&h.primary&&h.model==='rail'){
      rect(ctx,ink,-22,2,44,6);rect(ctx,'#152d5c',-20,4,40,2);
      rect(ctx,h.ammo>25?'#5cf8ff':'#ff7569',-20,4,40*h.ammo/100,2);
    }
    if(h.hp>0&&h.charging){
      const q=h.charge,w=Math.round(40*q);
      ctx.fillStyle='#090c2c';ctx.fillRect(-22,2,44,7);
      ctx.fillStyle=q===1?'#ffdd5b':col;ctx.fillRect(-20,4,w,3);
      // Cartridge icons quote the actual cost, including the last round.
      if(arm&&arm!=='rail'||!blade&&!steel&&h.id==='sample'&&!arm)for(let j=0;j<ammoCost(h,true);j++){
        const x=24+6*j;
        rect(ctx,ink,x,1,6,9);
        rect(ctx,gold,x+1,4,4,5);
        rect(ctx,white,x+2,2,2,4);
      }
      for(let i=0;i<6;i++){
        const phase=t*.14+i*Math.PI/3,r=31+7*Math.sin(t*.16+i);
        ctx.fillRect(Math.round(r*Math.cos(phase)),Math.round(r*Math.sin(phase))-38,q>.7?3:2,3);
      }
    }
    if(h.hp&&(h.action?.key==='U'||h.lounge||h.orbitBlade||h.beast))field(ctx,h,t);
    if(h.hp>0&&h.action?.key==='U')setPiece(ctx,h,t);
    const actor=arm?{...h,barbell:false,fieldGun:arm}:blade?{...h,barbell:false,fieldKnife:col}:
      h.rulerMode&&!steel?{...h,rulerMode:false}:h;
    if(h.rush){
      ctx.rotate(.24);
      drawFighter(ctx,h.id,'walk',Math.floor(t*2.25),0,{...actor,sprinting:true});
    }else if(!h.hp||!h.action?.held||!superFighter(ctx,h,t)){
      drawFighter(ctx,h.id,h.hp<=0?'ko':h.pose,t,h.hp<=0?1:h.progress,actor);
    }
    const trace=h.trail;
    if(trace&&h.hp>0){
      const fade=1-trace.age/9,r=trace.reach/.73;
      ctx.globalAlpha*=fade;
      ctx.translate(0,-37);
      if(trace.shape==='rise'||trace.shape==='fall'||trace.shape==='lunge'){
        const thrust=trace.shape==='lunge',s=trace.shape==='rise'?-1:1;
        // A tapered, stair-stepped edge follows the alternating wrist arc.
        for(let pass=0;pass<2;pass++)for(let i=0;i<36;i++){
          const q=i/35,k=4*q*(1-q),w=1+Math.round(k*(pass?1:3));
          const x=thrust?34+(r-34)*q:r-21+21*k;
          const y=thrust?-3:s*(q-.5)*55-6;
          rect(ctx,pass?white:trace.color,x-w,y-w,2*w,2*w);
        }
      }else if(h.id==='fei'&&trace.shape==='jab'){
        // Alternate chain links and pull the hook back into the second swing.
        const tip=Math.round(r*(1-trace.age/11));
        for(let x=30;x<tip-7;x+=11){
          rect(ctx,ink,x,-2,13,5);rect(ctx,metal,x+1,-1,11,3);
          rect(ctx,white,x+2,-2,6,2);
        }
        rect(ctx,gold,tip-6,-5,10,12);rect(ctx,white,tip,-10,4,14);
        rect(ctx,white,tip-5,-13,8,4);rect(ctx,gold,tip-7,-12,3,6);
      }else if(trace.shape==='jab'){
        ctx.fillStyle=trace.color;ctx.fillRect(26,-3,r-23,6);
        ctx.fillStyle='#fff';ctx.fillRect(35,-2,r-34,2);
        ctx.fillRect(r-3,-6,3,11);
      }else{
        const spin=trace.shape==='spin',slam=trace.shape==='slam';
        const start=spin?-3.14:slam?-1.5:-.86;
        const end=spin?3.14:slam?0.85:1;
        for(let i=0;i<3;i++){
          ctx.beginPath();
          ctx.ellipse(0,slam?2:-3,r-i*5,spin?15:slam?51:34,spin?-.12:0,start,end);
          ctx.lineWidth=i===0?5:2;
          ctx.strokeStyle=i===1?'#fff':trace.color;
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  const ink='#110e23', white='#fdffff', metal='#7a89c2', gold='#ffe46e';
  function rect(c,col,x,y,w,h){
    c.fillStyle=col;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function truck(c){
    // Warm cargo panels and a blue cab stay distinct from the enemy's fire.
    rect(c,ink,-34,-20,43,31);
    rect(c,ink,6,-15,21,25);
    rect(c,ink,24,-5,10,16);
    rect(c,'#ab432b',-32,-18,39,26);
    rect(c,'#ed7534',-32,-18,39,19);
    rect(c,gold,-32,-18,39,2);
    for(let i=0;i<6;i++){
      rect(c,'#ab432b',-29+i*6,-14,3,18);
      rect(c,'#ffa749',-28+i*6,-14,1,17);
    }
    rect(c,'#426bd2',10,-13,15,18);
    rect(c,'#17468e',10,0,22,8);
    rect(c,'#72e7ff',13,-11,12,9);
    rect(c,white,19,-11,6,3);
    rect(c,gold,29,0,4,4);
    rect(c,metal,28,7,8,3);
    for(const x of [-24,-9,19]){
      rect(c,ink,x-7,6,14,11);rect(c,ink,x-5,4,10,15);
      rect(c,metal,x-4,8,8,7);rect(c,white,x-2,9,4,2);
    }
  }
  function ball(c,t){
    c.rotate(t*.24);
    for(let i=-16;i<17;i+=2){
      const d=Math.round(Math.sqrt(17*17-i*i));
      rect(c,ink,-d,i,2*d,2);
      rect(c,i<-4?white:'#a8c6ed',2-d,i,2*d-4,2);
    }
    rect(c,ink,-4,-5,9,10);
    for(let i=0;i<5;i++){
      c.rotate(Math.PI*.4);
      rect(c,ink,-1,-13,2,11);rect(c,ink,-4,-15,8,6);
    }
  }
  // In-world projectile paint. Unmarked rounds fall back to the shared shot
  // renderer so trails, enemy bullets and parries keep the host palette.
  function drawShot(c,p,t){
    const kind=p.opt?.art||p.opt?.kind||p.kind;
    if(kind==='barbell'){
      c.save();c.translate(p.x,p.y);c.scale(.73,.73);
      window.drawBarbell(c,0,0,(p.vx<0?-1:1)*t*.21);
      c.restore();return true;
    }
    if(p.opt?.primary||p.opt?.super&&p.opt.model&&(p.opt.model!=='nova'||kind!=='pellet')&&p.opt.kind==='bullet'){
      const {model,charged}=p.opt;
      const len=model==='rail'?39:model==='nova'?9:model==='court'?24:17,r=charged?3:2;
      c.save();
      c.translate(Math.round(p.x),Math.round(p.y));
      c.rotate(Math.atan2(p.vy,p.vx));
      c.globalAlpha*=.4;
      rect(c,p.opt.color,-len,-r,len,2*r);
      c.globalAlpha*=2.5;
      rect(c,p.opt.color,3-len*.7,-r,len*.7,2*r);
      rect(c,white,2-len*.48,1-r,len*.48,2*r-2);
      if(model==='rail')rect(c,white,-6,-r-2,2,2*r+4);
      if(model==='command'){
        rect(c,'#ff67ba',-19,(t%3)-3,4,2);
        rect(c,'#ffa146',-13,2,5,2);
      }
      if(model==='court'&&charged)for(const j of [-1,1]){
        rect(c,gold,-10,j*4-1,9,2);
        rect(c,white,-5,j*3-1,5,2);
      }
      c.restore();
      return true;
    }
    if(!['edgeWave','truck','ball','laser','star','chicken','salamander','shaker','knife','rapier','lance','coral','pellet','medic'].includes(kind))return false;
    const color=p.color||'#80eaff';
    c.save();
    c.translate(Math.round(p.x),Math.round(p.y));
    if(p.vx<0)c.scale(-1,1);
    if(kind==='edgeWave'){
      c.rotate(Math.atan2(p.vy,Math.abs(p.vx)));
      for(let j=-8;j<=8;j++){
        const x=4-Math.round(j*j*.26);
        rect(c,color,x-6,j*2,8,2);
        rect(c,white,x-2,j*2,3,2);
      }
      for(const d of [-1,1])rect(c,color,-15,d*6,8,1);
    }else if(kind==='lance'){
      for(const v of [-1,1])for(let i=0;i<10;i++){
        rect(c,color,13-i*3,v*i-1,5,3);
        rect(c,white,5-i*3,v*i-1,3,2);
      }
      rect(c,color,-40,-3,54,6);rect(c,white,-33,-1,51,2);
    }else if(kind==='coral'){
      rect(c,color,-1,-31,3,39);rect(c,white,0,-24,1,33);
      for(const d of [-1,1])for(let i=0;i<6;i++){
        rect(c,color,d*i,-i-20,2,6);rect(c,'#58ffc0',d*i,5-i,2,4);
      }
    }else if(kind==='pellet'){
      c.rotate(Math.atan2(p.vy,Math.abs(p.vx)));
      rect(c,'#ed7f2f',-17,-2,20,5);rect(c,white,-7,-1,13,3);
    }else if(kind==='medic'){
      orbit(c,0,0,22,22,t*.22,color);
      rect(c,color,-6,-16,12,32);rect(c,color,-16,-6,32,12);
      sparkle(c,0,0,white,12);
    }else if(kind==='laser'){
      c.globalAlpha*=.28;rect(c,color,-22,-160,44,160);
      c.globalAlpha*=2.2;rect(c,color,-11,-160,22,162);
      rect(c,white,-4,-160,8,165);
      rect(c,white,-16,-4,32,5);
    }else if(kind==='truck'||kind==='ball'){
      for(let i=0;i<5;i++){
        rect(c,i%2?gold:'#ff772c',-57+(i*11+t)%19,i*6-14,39,3);
      }
      if(kind==='truck')truck(c);else ball(c,t);
    }else if(kind==='rapier'){
      rect(c,color,-1,-64,3,55);rect(c,ink,-4,-34,8,33);
      rect(c,white,-2,-31,4,29);rect(c,color,0,-31,2,33);
      rect(c,ink,-2,-49,5,15);rect(c,metal,-1,-49,2,15);
      rect(c,ink,-10,-39,20,6);rect(c,white,-9,-38,18,3);rect(c,'#ff4074',-2,-39,5,6);
      rect(c,white,-1,-5,2,10);
    }else if(kind==='star'){
      c.rotate(t*.19);
      for(let i=0;i<6;i++){
        c.rotate(Math.PI/3);
        rect(c,color,-3,-18,6,18);rect(c,white,-1,-22,2,22);
      }
      rect(c,white,-7,-7,14,14);
    }else if(kind==='knife'){
      rect(c,'#f93367',-22,-3,39,6);rect(c,gold,-15,-2,32,4);
      rect(c,white,-8,-1,30,2);rect(c,ink,-13,-5,4,10);
    }else if(kind==='salamander'){
      rect(c,ink,-11,-5,24,11);rect(c,'#469da6',-9,-3,21,7);
      rect(c,white,5,-4,3,4);rect(c,'#8afaff',-8,2,19,2);
      for(let j=-1;j<=1;j+=2){
        rect(c,'#469da6',-6,j*6,4,3);
        rect(c,'#f98188',2,j*6,3,3);
        rect(c,'#f98188',-1,j*8,3,3);
      }
      for(let i=0;i<5;i++)rect(c,'#469da6',-11-i*2,Math.sin(i*.8+t*.3)*4,3,4);
    }else if(kind==='shaker'){
      c.rotate(t*.23);
      rect(c,ink,-8,-9,16,19);rect(c,metal,-6,-8,12,17);
      rect(c,ink,-5,-15,10,7);rect(c,white,-4,-13,8,4);
      rect(c,white,-4,-7,4,14);rect(c,color,-7,-7,14,4);
      rect(c,gold,-5,9,10,3);
    }else{
      c.rotate(t*.22);
      rect(c,ink,-10,-6,17,13);rect(c,ink,-7,-9,11,18);
      rect(c,'#ed7b2e',-8,-5,14,10);rect(c,'#ed7b2e',-6,-7,9,14);
      rect(c,gold,-5,-6,7,3);rect(c,white,5,-1,9,3);rect(c,white,11,-3,3,7);
    }
    c.restore();
    return true;
  }
  function sparkle(c,x,y,col,r=5){
    rect(c,col,x-r,y-1,r*2+1,3);rect(c,col,x-1,y-r,3,r*2+1);
    rect(c,white,x-1,y-1,3,3);
  }
  function orbit(c,x,y,rx,ry,t,color,slope=0){
    // A broken conic lets the player see the silhouettes in the field.
    for(let i=0;i<64;i++){
      if(i%16<3)continue;
      const u=t+i*Math.PI/32,dx=Math.cos(u)*rx,dy=Math.sin(u)*ry+slope*dx;
      if(i%16===3)sparkle(c,x+dx,y+dy,color,3);
      else rect(c,i%16<6?white:color,x+dx-1,y+dy-1,3,2);
    }
  }
  function cocktails(c,h,t,n,p){
    const bar=h.lounge,phase=clamp((n-9)/25,0,1);
    const x=bar?barX(bar):h.x+(p.x-h.x)*phase;
    const y=bar?bar.y-62:h.y-32+(p.y-h.y-30)*phase-50*Math.sin(phase*Math.PI);
    const left=bar?.left??600;
    for(let i=0;i<7;i++){
      const color=cocktail[i%5],dx=(i-3)*25*phase,dy=Math.sin(t*.18+i)*5;
      const q=x+dx,v=y+dy,filled=bar||i<phase*7;
      rect(c,ink,q-8,v-1,16,7);rect(c,white,q-7,v,14,2);
      rect(c,filled?color:metal,q-6,v+2,12,3);rect(c,filled?color:metal,q-4,v+5,8,3);
      rect(c,white,q-1,v+8,2,5);rect(c,white,q-5,v+13,10,2);
      if(filled)rect(c,color,q+3,v-3,3,4);
      if(bar){
        rect(c,color,q-1,v+18+(t*2+i*11)%55,2,4);
        if(i===0||i===6)rect(c,color,x+(i===0?-90:90),bar.y+22,i===0?11:-11,2);
      }
    }
    rect(c,ink,x-31,y-15,62,4);rect(c,'#71ffd7',x-30,y-14,60*left/600,2);
    if(!bar){
      const dx=(phase*6-3)*25*phase;
      drawShot(c,{x:x+dx,y:y-24,vx:1,kind:'shaker',color:cocktail[Math.floor(phase*5)%5]},t);
    }
  }
  function drawWell(c,p,t,point){
    const q=point?point(p.x,p.z,69):{x:p.x,y:p.y-69,s:1};
    if(q.depth<70)return;
    const fade=Math.min(1,(114-p.age)/12);
    const open=Math.min(1,(p.age+1)/12)*fade;
    c.save();c.globalAlpha*=fade;
    if(point){
      for(let i=0;i<96;i++){
        const u=i*Math.PI/48,d=point(p.x+p.r*Math.cos(u),p.z+p.r*Math.sin(u));
        if(d.depth>70)rect(c,i%8?p.color:white,d.x,d.y,3,2);
      }
    }else{
      rect(c,'#b28fff38',p.x-p.r,p.y-2,p.r*2,3);
      for(let i=0;i<12;i++)for(const d of [-1,1]){
        const x=p.x+d*(p.r-(t*2+11*i)%p.r);
        rect(c,i%4?p.color:white,x,p.y-4,4*d,2);
      }
    }
    c.translate(q.x,q.y+Math.sin(t*.11)*3);c.scale(q.s*open,q.s*open);
    for(let i=0;i<45;i++){
      const u=i*2.4+t*.09,r=18+(i*31+100-t*2%100)%100;
      rect(c,i%5?'#be94ff':white,Math.cos(u)*r,Math.sin(u)*r*.47,3,2);
    }
    orbit(c,0,0,61,15,t*.12,'#9962ff',-.28);
    orbit(c,0,0,45,13,-t*.14,'#6cdbff',.28);
    const r=19+(t?3-p.age%6*.5:1);
    for(let y=-Math.floor(r);y<=r;y++){
      const x=Math.round(Math.sqrt(r*r-y*y));
      rect(c,p.color,-x-3,y,2*x+7,1);
      rect(c,white,-x-1,y,2*x+3,1);rect(c,'#0b0622',-x,y,2*x+1,1);
    }
    orbit(c,0,0,r+5,r+5,-t*.08,p.color);
    c.restore();
  }
  function drawPyres(c,a,t,point){
    for(const p of a.pyres){
      const q=point?point(p.x,p.z):{x:p.x,y:p.y,s:1};
      if(q.depth<70)continue;
      const scale=Math.min(1,(a.time-p.frame+1)/6,(71-a.time)/10);
      c.save();c.translate(q.x,q.y);c.scale(q.s,q.s*scale);
      orbit(c,0,-4,33,6,t*.07,'#fa6759');
      for(let i=-6;i<=6;i++){
        const v=19-Math.abs(i)*2+Math.sin(t*.32+i*1.7)*7;
        rect(c,'#ca304f',i*4-3,-v*1.5,6,v*1.5);
        rect(c,'#ff8831',i*4-3,-v,6,v);
        rect(c,'#fff388',i*4-2,-v*.58,4,v*.58);
        if(i%2)rect(c,gold,i*4,-16-(t+i*9+64)%32,2,3);
      }
      c.restore();
    }
  }
  // Ground lines belong to the world, independent of the actor's pose,
  // facing and current party slot. Project the same radius on the X/Z floor.
  function drawSignals(c,g,t,point){
    for(const h of g.heroes){
      if(h.hp&&h.well)drawWell(c,h.well,t,point);
      if(h.hp&&h.action?.pyres)drawPyres(c,h.action,t,point);
      if(!h.hp||!h.signal)continue;
      const {x,y,z,r,left}=h.signal;
      const color='#dd90ff',mint='#70ffdc';
      const anchor=point?point(x,z):{x,y};
      c.save();
      c.globalAlpha*=Math.min(1,left/22);
      if(point){
        for(const radius of [r,r*((t%64)/64)]){
          c.beginPath();
          for(let i=0;i<=72;i++){
            const u=i*Math.PI/36,q=point(x+radius*Math.cos(u),z+radius*Math.sin(u));
            if(i)c.lineTo(q.x,q.y);else c.moveTo(q.x,q.y);
          }
          if(radius===r){c.fillStyle='#c65cf92b';c.fill()}
          c.lineWidth=2;c.strokeStyle=radius===r?color:'#7efadc80';c.stroke();
        }
      }else{
        rect(c,'#ad6bff20',x-r,y-74,2*r,76);
        rect(c,color,x-r,y-1,r*2,2);
        for(const d of [-1,1]){
          const edge=x+d*r;
          for(let i=0;i<8;i++)rect(c,color,edge,y-8*i-6,2,4);
          for(let i=1;i<=r;i+=4){
            const phase=(i-t*3)/11;
            rect(c,'#ba95ff92',x+d*i,y-9-4*Math.sin(phase),3,2);
          }
          for(let i=0;i<3;i++){
            const u=(t*2+i*56)%r;
            rect(c,mint,x+d*u,y-4-(i+1)*6,6*d,2);
          }
        }
      }
      if(!point||anchor.depth>90){
        c.translate(anchor.x,anchor.y);
        rect(c,ink,-11,-8,22,8);rect(c,color,-9,-7,18,3);
        rect(c,ink,-3,-24,6,20);rect(c,mint,-1,-24,2,19);
        for(let i=1;i<=3;i++)for(const d of [-1,1]){
          c.beginPath();c.arc(0,-24,i*6,(d<0?Math.PI:0)-.75,(d<0?Math.PI:0)+.75);
          c.strokeStyle=i===1+Math.floor(t/10)%3?white:color;c.lineWidth=2;c.stroke();
        }
        sparkle(c,0,-24,white,3);
        rect(c,ink,-22,-48,44,5);rect(c,mint,-20,-47,40*left/480,3);
      }
      c.restore();
    }
  }
  function badge(c,g,b,t){
    if(!b.hp)return;
    const hero=b.type==null;
    if(hero&&b.grimoire){
      const {left,flash}=b.grimoire,color=flash?white:'#ff935b';
      const scale=Math.min(1,(181-left)/7,left/10);
      if(flash)orbit(c,0,-29,38,35,t*.14,color);
      c.save();c.translate(g.arena?-25:-28*b.face,-44+Math.sin(t*.11)*3);
      c.scale(scale,scale);
      for(const d of [-1,1]){
        rect(c,ink,0,-8,16*d,19);rect(c,'#963c70',0,-7,15*d,17);
        rect(c,gold,0,-8,13*d,16);rect(c,'#ffe8cc',d,-9,11*d,15);
        for(let i=0;i<4;i++)rect(c,'#9c4782',d*3,-6+3*i,(7-i%2*2)*d,1);
        rect(c,color,d*15,-6-(t+d*8+30)%18,2,3);
      }
      rect(c,color,-1,-6,2,15);sparkle(c,0,1,flash?gold:white,flash?12:4);
      rect(c,ink,-16,13,32,4);rect(c,color,-15,14,30*left/180,2);
      c.restore();
    }
    if(b.scorched)for(let i=0;i<6;i++)
      rect(c,i%2?gold:'#ff763e',-13+i*5,-7-(i*21+t)%38,3,5);
    if(hero&&(b.invincible||b.ward||b.taunt)){
      const col=b.invincible?gold:b.taunt?'#ff8743':'#7af8ff';
      c.save();
      if(b.invincible){
        c.beginPath();c.ellipse(0,-31,29,35,0,0,Math.PI*2);
        c.fillStyle='#ffdf662e';c.fill();c.strokeStyle=col;c.lineWidth=2;c.stroke();
        orbit(c,0,-31,33,12,t*.09,col,.46);
        rect(c,ink,-20,-4,40,4);rect(c,col,-19,-3,38*b.invincible/300,2);
      }
      for(const d of [-1,1]){
        rect(c,col,d*24,-41,2,20);
        rect(c,col,d*24,-41,-6*d,2);rect(c,col,d*24,-21,-6*d,2);
      }
      c.restore();
    }
    if(b.marked){
      for(let i=0;i<6;i++)for(const d of [-1,1])rect(c,gold,d*i,-52-i,3,3);
    }
    if(inSignal(g,b)){
      const color=hero?'#70ffdc':'#da83ff',dir=hero?1:-1;
      for(let j=0;j<2;j++)for(let i=0;i<5;i++)
        for(const d of [-1,1])rect(c,color,17+d*i,-14+(i-j*5-(t%16)*.25)*dir,2,2);
    }
  }
  function field(c,h,t){
    // Undo the sprite's .73 scale and mirroring. The ground marks stay put
    // even while the caster turns, changes floors, or hands off control.
    c.save();c.scale(h.face/.73,1/.73);c.translate(-h.x,-h.y);
    const {x,y,id,face}=h,color=stats(id).color;
    const a=h.action?.key==='U'?h.action:null,n=a?.time??95,p=a?.mark;
    if(h.lounge||id==='steve'&&p)cocktails(c,h,t,n,p);
    if(h.orbitBlade){
      orbit(c,x,y-37,44,14,t*.07,color,-.24);
      h.rapiers.forEach((blade,i)=>{
        const u=t*.07+i*Math.PI*2/h.rapiers.length;
        c.save();c.translate(x+45*Math.cos(u),y-38+14*Math.sin(u)-11*Math.cos(u));
        c.globalAlpha*=Math.min(1,blade.life/15);
        c.rotate(u+1.57);c.scale(.8,.8);
        drawShot(c,{x:0,y:23,vx:0,kind:'rapier',color},t);c.restore();
      });
    }
    if(h.beast){
      for(let i=0;i<11;i++){
        const u=(t*2+i*11)%79;
        rect(c,i%3?color:gold,x+Math.sin(i*8)*32,y-u,2,5);
      }
    }
    if(a)switch(id){
      case 'leo':
        if(p&&n<54){
          const w=108-clamp((n-6)*1.35,0,62);
          for(const d of [-1,1])for(const v of [-1,1]){
            rect(c,color,p.x+d*w,p.y+v*32,-d*18,3);
            rect(c,gold,p.x+d*w,p.y+v*32,3,-v*10);
          }
          for(let i=-2;i<3;i++)rect(c,i?color:white,p.x+i*6-2,p.y-43,4,i%2?-5:-11);
          rect(c,color,p.x-14,p.y-41,28,3);
        }
        break;
      case 'nikolaos':
        if(n>7&&n<49)for(const f of a.squad){
          const u=n-8;
          rect(c,'#62ffc832',f.x-20,f.y-55,40,54);
          sparkle(c,f.x+17,f.y-41-u,color,7);
          for(let i=0;i<4;i++)rect(c,color,f.x-18+i*12,f.y-(u*2+i*8)%54,2,5);
        }
        break;
      case 'tony':
        if(p&&n<60){
          if(window.drawSodaBubble)for(let i=0;i<16;i++){
            const u=(i*7+t)%24/24;
            const bx=x+face*32+(p.x-x-face*32)*u+Math.sin(i*4)*u*48;
            const by=y-36+(p.y-y+36)*u-24*u+Math.sin(i*3+t*.14)*19;
            window.drawSodaBubble(c,bx,by,3+i%7,t+i);
          }
          for(let i=-46;i<46;i++){
            const v=(i+n*2+48)%36,d=v<6?-v:v<10?-6+(v-6)*5:v<16?14-(v-10)*3:0;
            rect(c,v===6?white:color,p.x+i,p.y-43-d,2,3);
          }
        }
        break;
      case 'scarlett7':
        if(p&&n<51){
          orbit(c,p.x,p.y-90,105,19,n*.095,color,-.16);
          for(let i=0;i<5;i++)sparkle(c,p.x+(i-2)*46,p.y-99+7*Math.cos(n*.17+i),gold,5);
        }
        break;
      case 'seer':
        if(n>=14&&n<56)for(const m of a.targets)if(m.hp){
          const lid=Math.max(.25,Math.sin((n-10)*.082));
          for(let i=-17;i<=17;i++){
            const dy=(1-i*i/289)*lid*9;
            rect(c,color,m.x+i,m.y-76-dy,2,3);rect(c,gold,m.x+i,m.y-76+dy,2,2);
          }
          rect(c,white,m.x-2,m.y-76-6*lid,4,12*lid);
          for(let i=0;i<3;i++)rect(c,color,m.x-11+i*11,m.y-42-(i*31+t*2)%19,3,6);
        }
        break;
      case 'yang':
        if(n>=8&&n<76)for(let i=0;i<10;i++){
          if(n>=a.def.hits[i].start)continue;
          const u=(i-4.5)*.28;
          c.save();c.translate(x+89*Math.sin(u),y-38-80*Math.cos(u));c.rotate(u);
          c.scale(.62,.62);drawShot(c,{x:0,y:22,vx:0,kind:'rapier',color},t);c.restore();
        }
        break;
      case 'jessie':
        if(n>5&&n<52){
          const dx=face*56;
          orbit(c,x+dx,y-34,10,38,t*.22,color);
          orbit(c,x+dx+face*21,y-34,13,49,-t*.22,gold);
        }
        break;
      case 'lily':
        if(p&&n<62)for(let i=0;i<15;i++){
          const dx=(i-7)*15,r=(i*11+67-n)%31;
          rect(c,i%2?color:'#68ffda',p.x+dx,p.y+23-r,3,5);
          rect(c,color,p.x+dx-3,p.y+22,7,2);
        }
        break;
      case 'fei':
        if(a.flash!=null&&n-a.flash<5){
          if(a.held.gun)for(let i=-2;i<=2;i++)rect(c,i%2?color:white,x+a.dir*25,y-31+6*i,a.dir*(32-Math.abs(i)*8),3);
          orbit(c,x,y-27,67,14,n*.32,gold,-.08);
        }
        break;
      case 'zenith':
        if(n>=12&&n<86)for(let i=0;i<9;i++){
          const r=(i*17+n)%49,dx=i*13;
          sparkle(c,x+dx*face,y-3-r,i%2?'#c0f5ff':white,2+(i%3));
        }
        break;
      case 'leoni':
        if(p&&n<86){
          const cx=p.x+54*Math.sin((n-10)*Math.PI/12);
          for(let i=0;i<8;i++)rect(c,i%2?color:gold,cx+Math.sin(i*4.7)*19,p.y+18-(n+i*11)%14,10,2);
        }
        break;
    }
    c.restore();
  }
  function setPiece(c,h,t){
    const a=h.action,n=a.time;
    if(h.id==='lee'&&n>=18&&n<40){
      c.save();c.translate(4,-100);c.scale(1.37,1.37);truck(c);c.restore();
    }else if(h.id==='river'&&n>6&&n<22){
      c.save();c.translate(30,-13-Math.sin((n-6)*.17)*24);ball(c,t);c.restore();
    }else if(h.id==='leoni'&&n>=88&&n<123){
      c.save();c.translate((a.mark.x-h.x)*h.face/.73,(a.mark.y+24-h.y)/.73-112+Math.max(0,n-104)*7);c.rotate((n-108)*.046);
      rect(c,ink,-50,-20,91,37);rect(c,ink,-37,-27,67,51);
      rect(c,'#296e98',-47,-17,86,31);rect(c,'#296e98',-35,-24,63,45);
      rect(c,'#62dddf',-36,-16,71,12);rect(c,'#a8ffd4',-36,7,72,11);
      rect(c,white,19,-11,9,8);rect(c,ink,23,-10,5,5);
      for(let i=0;i<6;i++){
        rect(c,'#62dddf',-51-5*i,-10-i*3,7,20+6*i);
        rect(c,'#296e98',-51-5*i,-4-i*3,7,10+6*i);
      }
      c.restore();
    }
  }
  function cancelCharge(h){
    if(h.buffer==='k')h.buffer='';
    if(h.charging)reset(h);
  }
  window.MugenSquad={reset,drawSignals,badge,kit,inSignal,taunt,hurtScale,teamPower,contact,supportAI,make,tick,draw,stats,rushKey,rushProfile,drawShot,field,setPiece,drawGuest,arms,signature,blades,knife,ruler,cancelCharge,requiresAmmo,dry,volleyGun,superBeats,callSteve,guest,intercept};
})();
