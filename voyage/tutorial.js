// Lessons run against real Duel inputs, including the touch pad. Only a tutorial
// duel gets a coaching period. Winning the bout always advances the course.
window.Tutorial=(()=>{
 'use strict';
 const {pick}=I18n;
 const touch=window.matchMedia?.('(pointer: coarse), (max-aspect-ratio: 11/10)');
 const tapping=[
  ['用方向键靠近对手，点轻击。打中后再点一次，试着连击。','Move close with the arrows. Tap Light for a hit and tap again to chain.'],
  ['按住防御键，松开后跳起，在空中点轻击追击。','Hold Guard, release, then tap Jump. Tap Light in the air to attack.'],
  ['按住重击键，半圈亮起后松手。蓄力时可以移动。','Hold Heavy until the gauge is half full and release. Move while charging.'],
  ['点技能键出招。留意血条下方的冷却时间，等待时可以轻击。','Tap Skill. Watch the cooldown below your health and use light hits while you wait.'],
  ['贴近防御中的对手，点抓，再点抛。同样可以抓起箱子。','Tap Grab near a guarding rival, then Throw. This works on crates too.'],
  ['攻防积累能量。这一课从满能量开始，靠近后点必杀。','Build energy in combat. Start with a full gauge here. Get close and tap Super.'],
  ['站在发光踏板或移动平台上连点两次轻击，震开敌人并获得能量。','Double-tap Light on a glowing pad or moving platform to push rivals away and recharge.']
 ];
 const lessons=[
  ['走位与轻击','Footwork','用 A、D 移动到对手身边，点 J 轻击。打中后再点一次 J，试着连击。','Move close with A / D, tap J for a light hit, then tap J again to chain.'],
  ['防御与跳跃','Guard & jump','按住 S 防御。松开后按 W 跳起，在空中按 J 可以追击。','Hold S to guard. Release it and jump with W. Tap J in the air to attack.'],
  ['蓄力重击','Charging','按住 K 蓄力，达到一半再松手。蓄力时可以移动，别让对手打断。','Hold K until at least half charge, then release. You can move while charging.'],
  ['英雄技能','Skills','按 L 施放技能。留意血条下方的冷却时间，等待时可以轻击。','Use L for your skill. Watch the cooldown below your health and use light hits while you wait.'],
  ['抓取与抛投','Throws','贴近防御中的对手按 H 抓住，再按一次 H 抛出。还可以用同样的方法扔箱子。','Get close and tap H to grab a guarding rival, then H again to throw. This works on crates too.'],
  ['必杀实战','Super','攻防积累能量，满格后按 U 释放必杀。本课从满能量开始，先靠近对手。','Build energy in combat, then use U for a super. Start with a full gauge here. Get close first.'],
  ['场地互动','Arena tricks','站在发光踏板或移动平台上连点两次 J，震开身边的敌人并获得能量。','Double-tap J on a glowing pad or moving platform to push rivals away and recharge.']
 ];
 function title(i){return pick(...lessons[i])}
 function brief(i,h){
  if(touch?.matches){
   if(i===3&&['jessie','lily'].includes(h.id))return pick('按住拉弓键，上下拖动瞄准，松手放箭。','Hold Draw, drag vertically to aim, then release to fire.');
   return pick(...tapping[i]);
  }
  if(i===3&&['jessie','lily'].includes(h.id))
   return pick('按住 L 拉弓，用 W、S 或上下拖动调整角度，松开 L 放箭。','Hold L to draw, aim with W / S or drag vertically, then release to fire.');
  return pick(...lessons[i].slice(2));
 }
 function credits(n){
  return n?pick('星际信用点 +','Interstellar credits +')+n:pick('全解锁体验 · 进度暂停','All access · Progress paused');
 }
 function hint(s){
  const [f,foe]=s.fighters;
  const near=Math.abs(f.x-foe.x)<=48;
  if(touch?.matches)switch(s.i){
   case 0:return near||s.moved?pick('轻击命中对手','Land a light hit'):pick('用方向键靠近','Move close with arrows');
   case 1:return s.guarded?pick('松开防御，跳起','Release guard, jump'):pick('按住防御键','Hold Guard');
   case 2:return f.charging&&!f.drawing?(f.charge>=.5?pick('松开重击键','Release Heavy'):pick('保持蓄力 ','Keep holding ')+Math.floor(100*f.charge)+'%'):pick('按住重击蓄力至 50%','Hold Heavy to 50%');
   case 3:return f.system==='bow'?f.drawing?pick('瞄准后松手','Aim and release'):pick('按住拉弓键','Hold Draw'):pick('点技能键出招','Tap Skill');
   case 4:return f.carry?pick('点抛投掷','Tap Throw'):pick('贴近后点抓','Get close and tap Grab');
   case 5:return pick('满能量，点必杀','Full charge · Tap Super');
   case 6:return f.pad?pick('轻击两次释放冲击波','Tap Light twice · Pulse'):pick('站到发光踏板上','Find a glowing pad');
  }
  switch(s.i){
   case 0:return near||s.moved?pick('J 轻击命中对手','J · Land a light hit'):pick('A / D 左右移动','A / D · Move');
   case 1:return s.guarded?pick('松开防御，W 跳跃','Release S, jump with W'):pick('按住 S 防御','Hold S · Guard');
   case 2:return f.charging&&!f.drawing?(f.charge>=.5?pick('松开 K 打出重击','Release K · Heavy hit'):pick('保持蓄力 ','Hold K ')+Math.floor(100*f.charge)+'%'):pick('按住 K 蓄力至 50%','Hold K to 50%');
   case 3:return f.system==='bow'?f.drawing?pick('瞄准后松开 L','Aim and release L'):pick('按住 L 拉弓','Hold L · Draw'):pick('按 L 释放技能','L · Use skill');
   case 4:return f.carry?pick('再按 H 抛出','H again · Throw'):pick('贴近后 H 抓取','Get close · H to grab');
   case 5:return pick('满能量，按 U 必杀','Full charge · U for super');
   case 6:return f.pad?pick('连点两次 J 释放冲击波','Double-tap J · Pulse'):pick('站到发光踏板上','Find a glowing pad');
  }
 }
 function render(s){
  const text=s.done?pick('完成！击败对手','Done! Defeat your rival'):hint(s);
  if(text===s.text)return;
  s.text=text;
  s.label.textContent=(s.i===6?pick('选修','Extra'):'0'+(s.i+1)+' / 06')+'  ·  '+text;
  s.label.classList.toggle('passed',s.done);
 }
 function begin(d,i,label){
  const [hero,rival]=d.fighters;
  const s=d.lesson={i,label,fighters:d.fighters,done:false,frames:0,guarded:false,moved:false};
  label.classList.add('lesson-cue');
  // A safe first attempt at the featured technique. A guarding partner in
  // the fifth lesson lets a first-time player discover what grabs beat.
  if(i!==0&&i!==6){hero.x=285;rival.x=355}
  if(i===5)hero.energy=100;
  const pilot=d.cpu;
  if(pilot){
   pilot.level=Math.min(3,pilot.level);
   pilot.skill=(pilot.level-1)/5;
   d.cpu={read(duel){
    if(s.frames<540&&!s.done){
     if(i===4)return {guard:true};
     if(i===1&&s.frames%105===70)return {light:true};
     return {};
    }
    return pilot.read(duel);
   }};
  }
  render(s);
 }
 function tick(d,pad,events){
  const s=d.lesson;
  if(!s||s.done)return;
  s.frames++;
  const hero=d.fighters[0];
  const own=(type,route)=>events.some(e=>e.owner===0&&e.type===type&&(!route||e.route===route));
  switch(s.i){
   case 0:
    if(pad.left||pad.right)s.moved=true;
    s.done=events.some(e=>e.owner===0&&e.type==='hit'&&e.move==='light');break;
   case 1:
    if(hero.pose==='guard'||hero.block)s.guarded=true;
    s.done=s.guarded&&own('jump');break;
   case 2:s.done=events.some(e=>e.owner===0&&e.type==='attack'&&e.route==='K'&&e.charge>=.5);break;
   case 3:s.done=own('attack','L');break;
   case 4:s.done=own('throw');break;
   case 5:s.done=own('attack','U');break;
   case 6:s.done=own('pulse');break;
  }
  render(s);
 }
 return {title,brief,credits,begin,tick};
})();
