// Arcade moves reuse the duel poses and anticipation frames. The contact model is
// independent: one swing can sweep a row, and a volley can acquire several targets.
(() => {
  'use strict';
  const profiles = {
    // Reach in world pixels, L recovery, heavy reach, trail color, contact sound
    pan:      [ 60,240, 76,'#69eeff','laserCut'],
    yang:     [ 64,264, 88,'#ff99cf','snip'],
    x:        [ 85,270,105,'#bea3ff','thrust'],
    zoe:      [168,300,148,'#a899ff','star'],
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
  const templates=new Map();
  function clip(id,route,tier) {
    const name=id+'/'+route+'/'+tier;
    if(!templates.has(name)) {
      const d=new Duel(id,'pan'),f=d.fighters[0];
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
  function make(id) {
    const f=new Duel(id,'pan').fighters[0];
    const hp=Math.round(f.maxHp*2/3);
    return Object.assign(f,{x:0,y:308,hp,maxHp:hp,ground:true,guard:false,inv:0,age:0,
      busy:false,drive:0,cdMax:stats(id).cool,chain:0,chainLeft:0,trail:null,
      primary:true,knife:false,model:'tb7',ammo:18,maxAmmo:30,swapPending:false,
      buffer:'',bufferLife:0,previous:{},charge:0});
  }

  // The store and the actual weapons share one set of base values. Shotgun
  // numbers are per pellet, while a signature volley is listed as one attack.
  const guns={
    tb7:    {light:12,heavy:34,range:285,interval:14,pellets:1,speed:15,start:3,muzzle:31,color:'#77ffce',cue:'pistol'},
    nova:   {light:5, heavy:10,range:154,interval:25,pellets:5,speed:11,start:5,muzzle:41,color:'#ffad42',cue:'scatter'},
    rail:   {light:21,heavy:54,range:416,interval:27,pellets:1,speed:26,start:5,muzzle:41,color:'#71eaff',cue:'rifle'},
    command:{light:7, heavy:18,range:275,interval:18,pellets:2,speed:16,start:3,muzzle:29,color:'#fe8ad9',cue:'pistol',burstGap:5},
    court:  {light:9, heavy:25,range:315,interval:9, pellets:1,speed:19,start:2,muzzle:39,color:'#ffda62',cue:'rifle'}
  };
  function arms(h,model=h.model) {
    const {light,heavy,range,interval,pellets}=guns[model]||guns.tb7;
    return {light,heavy,range,interval:h.system==='gun'?Math.round(interval*.84):interval,pellets};
  }
  const knife=Object.freeze({light:8,heavy:29,range:52,interval:12,pellets:1});
  const edgeColor=h=>h.elementColor||'#76f2ff';
  const jabPower=(id,beast)=>beast?1.5:id==='x'?1.28:id==='steve'?0.91:1;
  const jabCap=(id,finisher)=>id==='x'?23:finisher?21:18;
  const heavyPower=q=>Math.round(14+q*19);
  function signature({id,system}) {
    const lightHits=system==='orbit'&&id!=='steve'?3:1;
    const heavyHits=id==='steve'?5:id==='jessie'?3:1;
    return {light:Math.round(9*jabPower(id)),heavy:heavyHits*Math.round(heavyPower(1)/heavyHits),
      lightHits,heavyHits,range:stats(id).range,interval:Math.min(clip(id,'J',1).length,jabCap(id)),pellets:1};
  }
  function swap(g,h) {
    const empty=!h.ammo&&MugenGear.usesAmmo(h);
    h.swapPending=false;
    if(!MugenGear.next(h,h!==g.player))return;
    h.chain=h.chainLeft=0;
    if(h!==g.player)return;
    const en=window.I18n?.en;
    const text=h.primary?MugenDepot.models[h.model][en?1:0]:
      h.knife?(en?'KNIFE':'战术短刀'):(en?'SIGNATURE':'专属武器');
    g.label(h.x,h.y-72,(empty?(en?'EMPTY · ':'弹尽 · '):'')+text,
      h.primary?guns[h.model].color:h.knife?edgeColor(h):stats(h.id).color);
    g.sfx(MugenGear.usesAmmo(h)?'drawGun':'drawBlade');
  }

  // Only a purely ballistic skill is locked out. A mixed ultimate can
  // still heal or deliver its non-ballistic finisher on an empty reserve.
  const requiresAmmo=(h,key)=>key==='L'?h.system==='gun':key==='U'&&h.id==='fei';
  const ammoCost=(h,charged)=>Math.min(h.ammo,charged?2:1);
  function spend(g,h){
    if(!h.ammo)return false;
    h.ammo-=ammoCost(h,h.action.key==='K');
    if(!h.ammo&&MugenGear.usesAmmo(h))swap(g,h);
    return true;
  }

  // Slight vertical aim assistance lets a ground shot meet a hovering foe. Do
  // not redirect behind the shooter or lock to an enemy on another floor.
  function target(g,h,dir=h.face,max=360) {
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
    // Pellets fired together (Fei) share a shell. Timed volleys (Leo)
    // charge each muzzle flash, so they can run out partway through.
    if(kind==='bullet'&&h.action.lastFire!==h.action.time){
      if(!spend(g,h))return false;
      h.action.lastFire=h.action.time;
    }
    const {range,color}=stats(h.id),life=options.life||Math.ceil(range/speed);
    const m=target(g,h,dir,speed*life+36);
    // The first collision check follows a full tick of travel. Start the
    // path half a tick earlier when a monster is already inside the muzzle.
    const y=h.y-30,x=h.x+dir*(m&&Math.abs(m.x-h.x)<38?-speed*.5:13);
    let vy=0;
    if(m) {
      const dt=Math.max(3,Math.abs(m.x-x)/speed);
      const dy=m.y-(m.boss?36:23)-y;
      vy=clamp(dy/dt,-speed*.72,speed*.72)-(options.gravity||0)*dt/2;
    }
    g.shoot(h,x,y,dir*speed,vy+spread,damage,{life,color,kind,r,super:h.route==='U',stun:6,push:1,...options});
    return true;
  }

  function trajectory(g,h,model) {
    const {speed,range}=guns[model];
    const m=target(g,h,h.face,range),dx=m?Math.abs(m.x-h.x):range;
    // Shots are advanced before collision testing. At grappling distance
    // begin inside the muzzle, so that a fast rail shot cannot skip a foe.
    const near=m&&dx<13+speed;
    const offset=near?-speed/2:13;
    const x=h.x+h.face*offset,y=h.y-32+(near?(m.y-h.y)*.45:0);
    const vy=m?clamp((m.y-(m.boss?39:25)-y)/Math.max(1,(dx-offset)/speed),-speed*.72,speed*.72):0;
    return {x,y,vy,pitch:Math.atan2(vy,speed),life:Math.ceil((range-offset)/speed)+1};
  }
  function shootArm(g,h,a,aim) {
    // A two-stage Command burst is a single trigger pull. Pay on the
    // first flash, even if it is the last round and an auto-swap follows.
    if(a.time===a.start){
      if(!spend(g,h))return;
    }else if(a.lastFire==null)return;
    const {arm}=a,{speed,color,cue,pellets,burstGap,muzzle,light,heavy}=guns[arm];
    const {x,y,vy,life}=aim;
    const charged=a.key==='K',q=charged?h.charge:0;
    const damage=charged?Math.round(light+(heavy-light)*(.2+.8*q)):light;
    const count=burstGap?1:pellets,ram=arm==='court'&&charged;
    a.lastFire=a.time;
    g.sfx(cue);
    for(let i=0;i<count;i++){
      const spread=(i-(count-1)/2)*(1.55-.65*q);
      g.shoot(h,x,y,h.face*speed,vy+spread,damage,{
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
    const hit=g.strike(h,h.x+h.face*(reach-back)/2,h.y-26,reach+back,shape==='slam'?108:86,
      damage,{color:c,super:h.route==='U',push:1.5,stun:10,...opt});
    h.trail={shape,reach,age:0,color:c};
    if(hit)g.burst(h.x+h.face*reach*.7,h.y-28,c,5);
  }
  function drop(g,h,x,y,damage,r,color,opts={}) {
    g.shoot(h,x,y-134,0,14,damage,{color,kind:'orb',r,art:h.id==='sample'?'laser':'star',super:h.route==='U',life:11,pierce:true,stun:15,push:1,...opts});
    g.burst(x,y-129,color,6);
  }
  function light(g,h,n) {
    const {id,action:a}=h,{range,color,cue}=stats(id);
    const heavy=h.route==='JJJ',at=a.start;
    const damage=heavy?13:9;
    if(n===at)g.sfx(cue);
    if(h.system==='orbit'&&id!=='steve') {
      if(n===at||n===at+3||n===at+6)
        fire(g,h,heavy?4:3,8,4,'orb',{stun:3,push:.5},(n-at-3)*.14);
    }else if(h.variant==='twinSpin'){
      if(n===4||n===10)sweep(g,h,range+8,8,{stun:16},'spin');
    }else if(n===at) {
      if(h.system==='gun'){
        fire(g,h,damage,12,4,'bullet',{pierce:heavy});
        g.burst(h.x+h.face*24,h.y-27,color,4);
      }else{
        const power=jabPower(id,h.beast);
        const shape=id==='x'||id==='steve'?'jab':heavy&&['fei','zenith','yang'].includes(id)?'spin':'cut';
        sweep(g,h,range+(heavy?8:0),Math.round(damage*power),
          {stun:id==='steve'?14:heavy?13:8,push:heavy?4:1},shape);
      }
    }
  }

  function release(g,h,n) {
    if(n!==h.action.start)return;
    const {id,charge:q}=h,{heavy:r,color,cue}=stats(id);
    const damage=heavyPower(q);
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
  function skill(g,h,n) {
    const {id,face}=h,{color}=stats(id);
    const dash=['pan','yang','lee','river','james'].includes(id);
    const t=n-h.action.start;
    if(dash&&t>=-7&&t<2){
      const m=target(g,h);
      if(!m||(m.x-h.x)*face>34)h.drive=7;
      h.inv=Math.max(h.inv,4);
      if(!(n%3))g.burst(h.x-face*9,h.y-10,color,3);
    }
    const bolt=(v,opt={})=>fire(g,h,v,11,9,'orb',{life:30,pierce:true,...opt});
    if(id==='x'&&t===-5){
      g.sfx('tunnel');g.burst(h.x,h.y-33,color,13);
      const m=target(g,h);
      h.drive=m?clamp((m.x-h.x)*face-44,0,115):98;
      h.inv=Math.max(h.inv,16);
      g.label(h.x,h.y-70,'BLINK',color);
    }
    if(id==='leo'&&t>=0&&t<=14&&!(t%2)){
      if(fire(g,h,6,14,4,'bullet',{life:25,pierce:t===14})&&!(t%4))g.sfx('rifle');
    }
    if((id==='sample'||id==='nikolaos')&&t>=0&&t<=10&&!(t%5)){
      if(fire(g,h,15,12,7,'bullet',{life:27,pierce:true},(t-5)*.11))g.sfx('fire');
    }
    if(id==='fei'&&t===12){sweep(g,h,91,29,{stun:21},'spin');g.sfx('hookSpin')}
    if(id==='yang'&&t===8){sweep(g,h,84,27,{stun:22,push:6});g.sfx('snip')}
    if(id==='leoni'&&t===18){bolt(26,{freeze:30,art:'salamander'});g.sfx('salamander')}
    if(id==='steve'&&t===20){
      const m=target(g,h),x=m?.x??h.x+face*190,y=m?.y??h.y;
      g.shoot(h,x,y-23,(h.x-x)/12,(h.y-y)/12,22,{color,life:13,r:18,art:'shaker',kind:'orb',pierce:true,pull:true,stun:12});
      g.sfx('shakerRecall');
    }
    if(t!==0)return;
    switch(id){
      case 'pan':sweep(g,h,102,44,{stun:17,push:6});g.sfx('laserCut');break;
      case 'x':sweep(g,h,113,49,{stun:22,push:6},'spin');g.sfx('cleave');break;
      case 'yang':sweep(g,h,96,17,{pull:true});g.sfx('snip');break;
      case 'james':sweep(g,h,103,h.beast?58:47,{push:8,stun:27},'slam');g.sfx('sunquake');break;
      case 'lee':case 'river':
        sweep(g,h,73,28,{stun:19,push:7},'jab');bolt(18,{life:14,r:17});g.sfx('smash');break;
      case 'fei':sweep(g,h,190,13,{pull:true,stun:24},'jab');g.sfx('castHook');break;
      case 'zenith':fire(g,h,40,15,7,'arrow',{life:23,pierce:true,art:'knife',stun:36});g.sfx('laserKnife');break;
      case 'leoni':bolt(20,{art:'chicken',gravity:.23,burn:90,color:'#ffc06a'});g.sfx('chicken');break;
      case 'steve':bolt(21,{r:12,art:'shaker'});g.sfx('shakerToss');break;
      case 'jessie':{
        const type=h.arrowCycle||0;
        const ammo=[{burn:120,color:'#ff7140'},{freeze:66,color:'#83ecff'},{stun:55,color:'#fcfb61'}];
        fire(g,h,38,14,9,'arrow',{life:28,pierce:true,...ammo[type]});
        h.arrowCycle=(type+1)%3;
        g.sfx('elementArrow');break;
      }
      case 'lily':fire(g,h,34,12,8,'arrow',{life:32,pierce:true,burn:160});g.sfx('tide');break;
      case 'seer':bolt(34,{burn:145,r:17,art:'star'});g.sfx('mindfire');break;
      case 'zoe':bolt(38,{pull:true,freeze:46,r:19});g.sfx('pulse');break;
      case 'tony':
        for(let i=-1;i<=1;i++)fire(g,h,14,12,6,'orb',{life:24,pierce:true,stun:15},i*.87);
        g.sfx('needle');break;
      case 'scarlett7':{
        const m=target(g,h)||g.nearest(h);
        drop(g,h,m?.x??h.x+face*106,m?.y??h.y,46,40,color);g.sfx('star');break;
      }
    }
  }
  // A boss in a crowd is a better anchor for the area supers. Track a living
  // anchor through the windup; once the first pulse lands the field stays put.
  function centre(g,h) {
    const a=h.action;
    if(!a.mark){
      const m=g.mobs.find(m=>m.hp>0&&m.boss&&Math.abs(m.x-h.x)<310)||target(g,h)||g.nearest(h);
      a.mark=m&&Math.abs(m.x-h.x)<360?{x:m.x,y:m.y-24}:{x:h.x+h.face*84,y:h.y-24};
    }
    return a.mark;
  }
  function ultimate(g,h,n) {
    const {id,x,y}=h,{color}=stats(id);
    const pulse=(at,damage,r,opts={})=>{
      const {x,y}=at;
      g.strike(h,x,y,r*2,Math.min(186,r*1.7),damage,{color,super:true,stun:15,push:1,...opts});
      g.ring(x,y,opts.color||color,r);
      g.burst(x,y,opts.color||color,12);
    };
    const salvo=(damage,kind='bullet',r=6,opts={})=>
      fire(g,h,damage,13,r,kind,{life:31,pierce:true,...opts});
    const line=(from,to,gap)=>n>=from&&n<=to&&(n-from)%gap===0;
    switch(id) {
      case 'pan':case 'leo':case 'tony':case 'nikolaos':{
        const pan=id==='pan',doc=id==='tony',medic=id==='nikolaos';
        if(n===8&&(medic||doc)){
          for(const ally of g.heroes)if(ally.hp>0)g.heal(ally,medic?17:6);
          g.sfx('heal');
        }
        if(medic?line(22,34,6):doc?line(12,30,6):pan?line(10,30,4):line(12,36,4)){
          if(salvo(medic?13:doc?12:8,doc?'orb':'bullet',6,{stun:10})&&n%8<4)
            g.sfx(doc?'needle':'rifle');
        }
        if(n===(medic?49:doc||pan?44:48)){
          salvo(medic?45:55,pan?'arrow':'orb',27,{push:6,stun:28});
          g.sfx(pan?'laserCut':'finisher');
        }
        break;
      }
      case 'scarlett7':case 'seer':case 'zoe':{
        const seer=id==='seer',gravity=id==='zoe';
        if(line(14,34,10)){
          const p=centre(g,h);
          pulse(p,14,121,{pull:true,freeze:gravity?36:0});
          if(!gravity)g.burst(p.x,p.y-73,color,9);
          g.sfx('pulse');
        }
        if(n===45){
          pulse(centre(g,h),58,156,{burn:seer?132:0,stun:30,push:7});
          g.sfx('detonate');
        }
        break;
      }
      case 'sample':
        if(line(22,46,8)){
          const p=centre(g,h);
          drop(g,h,p.x+(n===46?0:n===22?-55:n===30?55:0),p.y+24,26,63,color,{stun:21});
          g.sfx('beacon');
        }
        break;
      case 'yang':
        if(h.action.def.hits.some(s=>s.start===n)){
          const p=target(g,h)||g.nearest(h);
          if(p&&Math.abs(x-p.x)<375)drop(g,h,p.x,p.y,10,19,color,{stun:18,kind:'arrow',art:'rapier'});
          g.sfx('rapierLaunch');
        }
        break;
      case 'jessie':case 'lily':
        if(line(12,32,5)){
          fire(g,h,10,13,8,'arrow',{life:29,pierce:true},(n-22)*.09);
          g.sfx('arrow');
        }
        if(n===(id==='lily'?48:47)){
          salvo(55,'arrow',27,id==='lily'?{burn:145}:{freeze:45});
          g.sfx('railBow');
        }
        break;
      case 'x':
        if(line(11,27,8)){
          sweep(g,h,141,17,{stun:18},'spin');g.sfx('tunnel');
        }
        if(n===43){salvo(60,'orb',33,{push:9});g.sfx('steelCrack')}
        break;
      case 'fei':
        if(line(8,56,6)&&h.ammo){
          const dir=(n-8)%12?h.face*-1:h.face;
          for(const lane of [-2.1,0,2.1])
            fire(g,h,8,12,8,'bullet',{life:20,pierce:true},lane,dir);
          g.sfx('broadside');
        }
        break;
      case 'zenith':
        if(n===12){sweep(g,h,189,14,{pull:true,stun:27},'jab');g.sfx('staffCatch')}
        if(line(33,73,8)){sweep(g,h,113,10,{stun:16},'slam');g.sfx('staffBeat')}
        if(n===83){sweep(g,h,130,25,{push:8},'spin');h.twinStaff=360;g.sfx('staffLift')}
        break;
      case 'steve':
        if(n===9)g.sfx('glassToss');
        if(line(28,76,12)){
          const p=centre(g,h);
          pulse(p,20,122,{freeze:32,color:['#71ffd7','#ffe485','#ff7da8'][(n-28)/12%3]});
          g.sfx('bottleBreak');
        }
        break;
      case 'james':
        if(n===14){
          pulse({x,y:y-22},59,134,{stun:35,push:6});h.beast=430;g.sfx('beast');
        }
        break;
      case 'leoni':
        if(line(21,81,12)){
          pulse(centre(g,h),9,100,{pull:true});g.sfx('scrape');
        }
        if(n===115){pulse(centre(g,h),52,168,{push:9});g.sfx('fishQuake')}
        break;
      case 'lee':case 'river':{
        const lee=id==='lee';
        if(n===(lee?40:22)){
          salvo(104,lee?'truck':'ball',lee?38:24,{push:9,stun:40});
          g.sfx(lee?'truck':'ball');
        }
        break;
      }
    }
  }

  const poses={J:'light',K:'heavy',L:'special',U:'ultimate'};
  function begin(g,h,key) {
    if(h.knife&&(key==='J'||key==='K')){
      const heavy=key==='K',length=heavy?21:knife.interval;
      const reverse=!heavy&&!!h.chain;
      h.action={key,knife:true,reverse,def:{length},length,start:heavy?6:3,time:0,elapsed:0};
      h.pose=poses[key];h.route=key;h.variant=heavy?'lunge':reverse?'fall':'rise';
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
    const route=key==='J'?'J'.repeat(h.chain+1):key;
    const tier=key==='K'?1+Math.floor(h.charge*2.999):1;
    const def=clip(h.id,h.twinStaff&&key==='J'?'twin':route,tier);
    h.pose=poses[key];
    h.route=route;
    h.variant=def.variant;
    h.busy=true;
    h.charging=h.chargeWalking=false;
    h.action={def,time:0,key,elapsed:0,start:def.hits[0]?.start??def.shots[0]?.start??10,
      length:key==='J'?Math.min(def.length,jabCap(h.id,route==='JJJ')):
        key==='U'?Math.min(def.length,83):def.length,
      staffCatch:def.variant==='staffStorm',tether:def.variant==='hook'};
    h.chain=key==='J'?(h.chain+1)%3:0;
    h.chainLeft=40;
    if(key==='L')h.cd=h.cdMax;
    if(key==='U'){
      h.energy=0;
      h.inv=Math.max(h.inv,h.action.length+3);
      g.sfx('ultimate');
      g.ring(h.x,h.y-30,stats(h.id).color,66);
      const text=window.I18n?.cast?.find(c=>c.id===h.id)?.ult;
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
    h.drive=0;
    if(h.cd>0)h.cd=Math.max(0,h.cd-1);
    if(h.twinStaff)h.twinStaff--;
    if(h.beast)h.beast--;
    if(h.chainLeft&&!--h.chainLeft)h.chain=0;
    if(h.trail&&++h.trail.age>8)h.trail=null;
    if(h.bufferLife&&!--h.bufferLife)h.buffer='';
    if(!h.stun&&!h.guard)for(const key of ['u','l','k','j']){
      if(keys[key]&&!h.previous[key]&&(key!=='u'||h.energy>=100)&&(key!=='l'||h.cd<=9)){
        if(!h.ammo&&requiresAmmo(h,key.toUpperCase())){
          if(h===g.player)g.label(h.x,h.y-72,window.I18n?.en?'NO AMMO':'弹药耗尽','#ff786a');
          continue;
        }
        h.buffer=key;h.bufferLife=10;break;
      }
    }
    if(keys.weapon&&!h.previous.weapon)h.swapPending=!h.swapPending;
    h.previous={j:!!keys.j,k:!!keys.k,l:!!keys.l,u:!!keys.u,weapon:!!keys.weapon};
    if(h.guard||h.stun||h.dash){
      reset(h);
      h.buffer='';
      h.pose=h.stun?'hurt':h.guard?'guard':'walk';
      return;
    }
    if(h.action&&h.action.elapsed>=h.action.length)reset(h);
    if(!h.action&&!h.charging){
      if(h.swapPending||!h.ammo&&MugenGear.usesAmmo(h))swap(g,h);
      const key=(h.buffer==='u'||keys.u)&&h.energy>=100&&(h.ammo||!requiresAmmo(h,'U'))?'U':
        (h.buffer==='l'||keys.l)&&!h.cd&&(h.ammo||!requiresAmmo(h,'L'))?'L':
        h.buffer==='k'||keys.k?'K':keys.j||h.buffer==='j'?'J':'';
      h.buffer='';
      if(key==='K'&&!h.primary&&!h.knife&&h.twinStaff)begin(g,h,'J');
      else if(key==='K'){
        h.charging=true;h.charge=0;h.chargeStep=0;
        h.route='K';h.pose='heavy';h.variant='charge';
        if(h===g.player)g.sfx('chargeStart');
      }else if(key)begin(g,h,key);
      else h.pose=!h.ground?'jump':Math.abs(h.vx)>.15?'walk':'idle';
    }
    if(h.charging){
      if(keys.k){
        const last=h.charge;
        h.charge=Math.min(1,h.charge+1/35);
        h.chargeStep+=h.vx*h.face*Math.PI/19;
        h.chargeWalking=!!(h.ground&&Math.abs(h.vx)>.15);
        h.progress=.05+.12*h.charge;
        if(h.primary)h.barrelPitch=trajectory(g,h,h.model).pitch;
        if(last<1&&h.charge===1&&h===g.player)g.sfx('charge');
        return;
      }
      begin(g,h,'K');
    }
    if(!h.action)return;
    const a=h.action;
    // Keep every authored contact even when recovery time has been shortened.
    const last=a.elapsed?Math.floor((a.elapsed-1)*a.def.length/a.length):-1;
    a.time=Math.floor(a.elapsed*a.def.length/a.length);
    a.elapsed++;
    // Expose a turn window between held jabs. Otherwise an ally can walk
    // through a target while still swinging forever in the old direction.
    h.busy=a.elapsed<a.length;
    h.progress=a.time/(a.def.length-1);
    if(a.knife){
      if(a.time===a.start){
        const heavy=a.key==='K',q=h.charge;
        const damage=heavy?Math.round(12+(knife.heavy-12)*q):knife.light;
        g.sfx(heavy?'thrust':'blade');
        sweep(g,h,knife.range+(heavy?Math.round(q*12):0),damage,
          {knife:true,color:edgeColor(h),stun:heavy?16:7,push:heavy?3+q*2:.7},h.variant);
      }
      return;
    }
    if(a.arm){
      // A held rifle stays shouldered through the short recovery.
      a.sustained=a.arm==='court'&&a.key==='J'&&!!keys.j;
      const gap=guns[a.arm].burstGap;
      const followUp=gap&&a.time===a.start+gap;
      if(a.time<=a.start||followUp){
        const aim=trajectory(g,h,a.arm);
        a.pitch=aim.pitch;
        if(a.time===a.start||followUp)shootArm(g,h,a,aim);
      }
      return;
    }
    for(let n=last+1;n<=a.time;n++){
      if(a.def.phases?.[n])h.variant=a.def.phases[n];
      if(a.key==='J')light(g,h,n);
      if(a.key==='K')release(g,h,n);
      if(a.key==='L')skill(g,h,n);
      if(a.key==='U')ultimate(g,h,n);
    }
  }

  function draw(ctx,h,t) {
    // Keep the weapon on screen through recoil, even after the last
    // round auto-swaps. L and U render the original fighter's full pose.
    const arm=h.hp>0&&(h.action?h.action.arm:h.primary&&h.model);
    const blade=h.hp>0&&(h.action?h.action.knife:h.knife);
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
    if(h.hp>0&&h.charging){
      const q=h.charge,w=Math.round(40*q);
      ctx.fillStyle='#090c2c';ctx.fillRect(-22,2,44,7);
      ctx.fillStyle=q===1?'#ffdd5b':col;ctx.fillRect(-20,4,w,3);
      // Cartridge icons quote the actual cost, including the last round.
      if(arm||!blade&&h.id==='sample')for(let j=0;j<ammoCost(h,true);j++){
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
    if(h.hp>0&&h.action?.key==='U')setPiece(ctx,h,t);
    // Signature weapon lights use the same personal supply as the HUD.
    const actor=arm?{...h,fieldGun:arm}:blade?{...h,fieldKnife:col}:h.mag?{...h,mag:h.maxAmmo}:h;
    drawFighter(ctx,h.id,h.hp<=0?'ko':h.pose,t,h.hp<=0?1:h.progress,actor);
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
    if(p.opt?.primary){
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
    if(!['truck','ball','laser','star','chicken','salamander','shaker','knife','rapier'].includes(kind))return false;
    const color=p.color||'#80eaff';
    c.save();
    c.translate(Math.round(p.x),Math.round(p.y));
    if(p.vx<0)c.scale(-1,1);
    if(kind==='laser'){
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
  function setPiece(c,h,t){
    const a=h.action,n=a.time;
    if(h.id==='lee'&&n>=18&&n<40){
      c.save();c.translate(4,-100);c.scale(1.37,1.37);truck(c);c.restore();
    }else if(h.id==='river'&&n>6&&n<22){
      c.save();c.translate(30,-13-Math.sin((n-6)*.17)*24);ball(c,t);c.restore();
    }else if(h.id==='steve'&&n>11&&n<85){
      const hues=['#71ffd7','#ffe485','#ff7da8'];
      for(let i=0;i<7;i++){
        const phase=i*.41+n*.12;
        const x=(i-3)*31+18*Math.cos(phase),y=-89+12*Math.sin(phase);
        rect(c,white,x-6,y,12,2);rect(c,hues[i%3],x-5,y+2,10,4);
        rect(c,hues[i%3],x-3,y+6,6,2);rect(c,white,x-1,y+8,2,6);
        rect(c,white,x-4,y+13,8,2);
      }
    }else if(h.id==='leoni'&&n>=88&&n<123){
      c.save();c.translate(47,-112+Math.max(0,n-104)*7);c.rotate((n-108)*.046);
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
  window.MugenSquad={make,tick,draw,stats,drawShot,arms,signature,knife,cancelCharge,requiresAmmo};
})();
