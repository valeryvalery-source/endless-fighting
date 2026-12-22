(() => {
'use strict';
const {pick}=I18n;
const number=n=>String(n).padStart(2,'0');
const button=(key,label,cls='',attrs='')=>'<button class="'+cls+'" data-fly="'+key+'" '+attrs+'>'+label+'</button>';
function crew(v){
 const r=v.route;
 const cards=r.members.map(id=>{
  const h=v.hero(id),order=v.temp.indexOf(id),locked=!v.owned.includes(id);
  const state=locked?pick('尚未招募','Locked'):order<0?pick('候补','Reserve'):number(order+1);
  return button('add'+h.i,
   v.portrait(h.i)+'<span>'+h.name+'</span><small>'+(locked?icon('lock'):'')+state+'</small>',
   'd-fighter'+(locked?' unclaimed':''),'style="--accent:'+h.color+'" aria-pressed="'+(order>=0)+'" '+
    (locked||order<0&&v.temp.length===3?'disabled':''));
 }).join('');
 return '<p>'+r.ship+'　·　'+pick('选派本阵营至多三人接力出战，舰长负责联络。','Deploy up to three allies in relay. Your captain stays on comms.')+'</p>'+
 '<div class="d-crew" style="--count:'+r.members.length+'">'+cards+'</div>'+
 '<div class="v-order">'+(v.temp.map(id=>v.hero(id).name).join('  ›  ')||pick('请选择首发成员','Choose a starter'))+'</div>'+
 '<div class="d-actions">'+button('packs',pick('招募卡包 ','Packs ')+(!v.all?'× '+v.packs:''),'d-secondary')+
 button('confirm',pick('确认编队','Confirm'),'v-go',v.temp.length?'':'disabled')+'</div>';
}
function packs(v){
 const complete=v.collectionSize===v.rosterSize;
 const rule=v.all?pick('全解锁体验中。通关进度、卡包与信用点暂停结算。','All access. Progress, packs and credits paused.')+(!v.started?pick('请在主菜单恢复正常进度。',' Return to the main menu to resume progress.'):''):
  complete?pick('全员到齐。剩余奖励包可开新皮肤，皮肤已齐则返还 6,000 CR。','Crew complete. Reward packs now grant a skin or 6,000 CR if complete.'):
  pick('每条航线第 4、7 站的 BOSS 首胜各送一包。每包等概率抽取一名未招募的阵营成员，首次招募会点亮对应航线。X 不在卡池内。','Beat the bosses at stops 4 and 7 for one pack each, once per route. Each unowned recruit has equal odds and opens their route. X is excluded.');
 const canDraw=v.all||v.packs>0;
 const buttonText=v.all?pick('免费试抽','Try free'):v.packs?pick('开一包','Open pack'):pick('前往任务','To mission');
 const roster=v.routes.map((r,i)=>{
  const owned=v.records[i].owned;
  return '<div class="d-album-row"><span>'+r.ship+'</span>'+r.members.map(id=>{
   const h=v.hero(id);
   return '<div title="'+h.name+'" class="d-tile '+(owned.includes(id)?'':v.all?'borrowed':'unclaimed')+'">'+v.portrait(h.i)+(!v.all&&!owned.includes(id)?icon('lock'):'')+'</div>';
  }).join('')+'<small>'+owned.length+'/'+r.members.length+'</small></div>';
 }).join('');
 const details=v.all||complete?'':'<div class="d-note">'+pick('单卡概率','Odds each')+'<br>1 / '+v.pool.length+'</div>';
 return '<div class="d-store"><div class="d-pouch"'+(canDraw?' data-fly="draw" style="cursor:pointer"':'')+'><canvas width="96" height="120"></canvas><b>× '+number(v.packs)+'</b>'+details+'</div>'+
 '<section><h3>'+pick('已招募 ','Recruited ')+v.collectionSize+' / '+v.rosterSize+'</h3>'+roster+'</section></div>'+
 '<p>'+rule+'</p><div class="d-actions">'+
 (v.started?button('toggle',v.all?pick('恢复正常进度','Restore progress'):pick('全解锁','Unlock all'),'d-secondary'):'')+
 button(canDraw?'draw':'cancel',buttonText,'v-go')+'</div>';
}
function reward(v,card){
 const {hero:h,index,joined}=card,ship=v.routes[index].ship;
 return '<div class="d-reveal" style="--accent:'+h.color+'"><div class="d-ticket">'+
 '<small>'+v.routes[index].name+'</small>'+v.portrait(h.i)+'<strong>'+h.name+'</strong><span>'+h.weapon+'</span></div></div>'+
 '<p class="d-caption">'+ship+'　·　'+(card.bonus?(card.bonus==='credits'?'+6,000 CR':Skins.name(card.bonus)):v.records[index].owned.length===1?pick('新航线已点亮','New route unlocked'):joined?pick('已加入出战队伍','Added to the squad'):pick('已加入候补，可在编队中替换','In reserve. Edit your squad to deploy.'))+'</p>'+
 '<div class="d-actions">'+button('packs',pick('返回卡包','Packs'),'d-secondary')+
 button('join'+index,(v.routeIndex===index?pick('调整编队','Manage crew'):pick('切换至','Go to ')+ship),'v-go')+'</div>';
}
function toggle(v){
 const missions=v.routes.reduce((n,r)=>n+r.chapters.length,0);
 return '<section class="d-free"><h3>'+pick('开启全解锁？','Enable all access?')+'</h3><p>'+
 pick('可体验全部 '+v.cast.length+' 位英雄和 '+missions+' 次远征任务。X 自动解锁，不参与远征编队。','Try all '+v.cast.length+' fighters and '+missions+' missions. X unlocks automatically but cannot join an expedition.')+
 '</p><p>'+pick('体验期间暂停记录通关、招募和信用点。关闭后即可恢复原有队伍、进度和未开卡包。','Clears, recruitment and credits pause. Turn this off to restore your crews, progress and packs.')+
 '</p></section><div class="d-actions">'+button('packs',pick('暂不开启','Cancel'),'d-secondary')+button('unlock',pick('确认开启','Enable'),'v-go')+'</div>';
}
function open(v,kind,focusKey,card){
 const heading=kind==='crew'?pick('出战编队','Squad'):kind==='reveal'?(card.bonus?pick('卡包奖励','Pack reward'):pick('招募成功','New recruit')):kind==='toggle'?pick('全解锁','All access'):pick('招募卡包','Recruitment');
 const el=v.$('.v-chooser');
 el.setAttribute('aria-label',heading);
 el.innerHTML='<div class="v-window d-desk"><header><strong>'+heading+'</strong>'+button('cancel','×','','aria-label="'+pick('关闭','Close')+'"')+'</header>'+
 (kind==='crew'?crew(v):kind==='reveal'?reward(v,card):kind==='toggle'?toggle(v):packs(v))+'</div>';
 if(kind==='packs')RelicArt.pack(el.querySelector('canvas'),v.routeIndex);
 const primary=el.querySelector('.d-actions .v-go:enabled');
 (focusKey&&el.querySelector('[data-fly="'+focusKey+'"]:enabled')||primary||el.querySelector('button:enabled')).focus({preventScroll:true});
}
function action(v,key){
 if((key==='toggle'||key==='unlock')&&!v.started)return true;
 if(key==='toggle'&&!v.all){open(v,'toggle');return true}
 if(key==='toggle'||key==='unlock'){
  const index=v.routeIndex;
  v.toggleFree();
  if(v.routeIndex!==index)v.setCourse(v.routeIndex);
  v.updateUI();open(v,'packs');sound.play('beacon');return true;
 }
 if(key==='draw'){
  if(v.all){Summon.show(v.previewPack().hero,()=>open(v,'packs'));return true}
  const card=v.openPack();
  if(card){v.pilot=0;v.updateUI();Summon.show(card.hero,()=>open(v,'reveal',null,card))}
  return true;
 }
 if(key.startsWith('join')){
  const i=Number(key.slice(4));
  if(i!==v.routeIndex){
   if(!v.setCourse(i))return true;
   v.persist();v.updateUI()
  }
  v.choose('crew');return true;
 }
 return false;
}
window.FleetDesk={open,action};

// Track the two people actually talking. A stage direction keeps the shot,
// and a rewind or replay always lands on the same pair of portraits.
function shots(lines,captain,guest){
 let left=captain,right=guest,previous=null;
 return lines.map(([id])=>{
  if(id!=='scene'){
   if(id===captain){
    if(previous===left&&previous!==captain)right=previous;
    left=captain;
   }else if(id!==left&&id!==right){
    if(previous===right)left=id;
    else right=id;
   }
   previous=id;
  }
  return {left,right};
 });
}

// The same viewer handles the approach, the debrief and a spoiler-safe replay.
window.Transmission=class Transmission{
 constructor(v,mode,show,done){
  this.v=v;this.mode=mode;this.show=show;this.done=done;
  const {before,after}=v.chapter;
  const recap=mode==='review'&&(v.target<v.save.wins||v.all);
  this.lines=mode==='after'?after:recap?[...before,...after]:before;
  const lead=v.route.captain;
  const intro=shots(before,lead,v.boss?'escort':v.chapter.foe);
  const ending=shots(after,lead,v.boss?'he':v.chapter.foe);
  this.shots=mode==='after'?ending:recap?[...intro,...ending]:intro;
  this.at=0;this.display();
 }
 step(delta){
  if(this.at+delta>=this.lines.length){this.done();return}
  if(this.at+delta<0)return;
  this.at+=delta;
  this.display();
 }
 // The line owns its cues. Paging ahead cancels any bells still to come.
 paint(now){
  if(!this.ctx||document.hidden)return;
  const t=Math.max(0,now-this.start)/1000;
  if(this.cue==='bell'&&this.bells<3&&t>=this.bells*.62){
   if(t-this.bells*.62<.25)sound.play('chapelBell');
   this.bells=Math.floor(t/.62)+1;
  }
  const frame=this.v.reduce?0:Math.floor(t*24);
  if(frame<=this.frame)return;
  this.frame=frame;
  TideArt.draw(this.ctx,this.v.at,this.cue,t,this.v.reduce);
 }
 display(){
  const v=this.v,at=this.at,mode=this.mode;
  const [id,words,cue]=this.lines[at];
  const {left,right}=this.shots[at];
  const voices={
    he:pick('禾婶','Aunt He'),escort:pick('押运机','Escort Unit'),
    scene:pick('旁白','Scene'),wang:pick('王汝 · 猩红教廷','Wang Ru · Scarlet Church'),
    radio:pick('公共频道','Open channel')
  };
  const h=v.hero(id),who=h?.name||voices[id];
  const after=mode==='after'||at>=v.chapter.before.length;
  const art=key=>key==='he'?'<canvas class="d-keeper" width="64" height="64"></canvas>':key==='escort'?'<canvas class="d-machine" width="64" height="64"></canvas>':
    v.hero(key)?v.portrait(v.hero(key).i):
    '<div class="d-wave" aria-hidden="true">'+[2,4,3,7,5,11,8,4,6,3,8,4,2].map(n=>'<i style="height:'+n*6+'%"></i>').join('')+'</div>';
  const tint=h?.color||(id==='he'?'#88eed3':id==='scene'?'#b2c9fe':id==='wang'?'#ff8e9b':id==='escort'?'#ff826e':'#ffe196');
  const btn=(code,txt,cls='',off=false)=>'<button data-action="talk'+code+'" class="'+cls+'" '+(off?'disabled':'')+'>'+txt+'</button>';
  const final=mode==='review'?pick('返回星图','Back'):after?pick('任务结算','Results'):v.isBoss(v.target)?pick('挑战 BOSS','Fight boss'):pick('开始战斗','Fight');
  const last=at===this.lines.length-1;
  const station=v.port;
  const label=after?pick('战后','After'):pick('战前','Before');
  const phase=pick('停火第七天','Truce · Day 7');
  const next=v.ports[v.route.stops[v.target+1]];
  const challenge=!after&&at===v.chapter.before.length-1;
  const goal=after?(last&&next?pick('下一站　','Next stop  ')+next.area+' · '+next.name:
    (v.route.shortName||v.route.name)+'　/　'+v.route.title):v.foe.name+'　/　'+v.chapter.goal;
  const portrait=key=>'<div class="d-actor '+(key===id?'speaks':'')+(key==='x'?' d-silver':'')+'">'+art(key)+'</div>';
  this.show('talk','<article class="d-scene'+(id==='scene'?' d-cut':'')+(challenge?' d-clash':'')+'" role="dialog" aria-label="'+station.name+'" style="--com:'+tint+'">'+
   '<canvas class="d-place" width="320" height="180"></canvas><canvas class="d-place d-tides" width="320" height="180" aria-hidden="true"></canvas><div class="d-shade"></div>'+
   '<header><div><small>'+number(v.target+1)+' / 07　'+v.route.title+(v.isBoss(v.target)?'　BOSS':'')+'</small><h2>'+v.chapter.title+'</h2><span class="d-period">'+station.area+' · '+station.name+'　'+phase+'</span></div>'+
   btn('Skip',mode==='review'?pick('关闭','Close'):pick('跳过  »','Skip  »'),'d-skip')+'</header>'+
   '<div class="d-actors">'+portrait(left)+portrait(right)+'</div>'+
   '<section class="d-box" aria-live="polite"><div class="d-meta"><b>'+who+'</b><small>'+label+'　'+number(at+1)+' / '+number(this.lines.length)+'</small></div>'+
   btn('Next',words,'d-speech')+'<footer><div class="d-objective">'+icon(after?'book':'target')+'<span>'+goal+'</span></div>'+
   btn('Prev','◀','d-prev',!at)+btn('Next',last?final:pick('继续 ▶','Next ▶'),'d-advance')+'</footer></section></article>');
  const root=document.querySelector('#overlay .d-scene');
  v.scene(root.querySelector('.d-place'));
  const port=v.at;
  this.cue=cue||(challenge?'battle':port===5?'ark':port===7||port===11?'ferry':
    (port===4||port===0||port===10)&&at<3?'fleet':'');
  this.ctx=root.querySelector('.d-tides').getContext('2d');
  this.start=performance.now();
  this.frame=-1;this.bells=0;
  this.paint(this.start);
  const machine=root.querySelector('.d-machine');
  if(machine)RelicArt.machine(machine);
  const keeper=root.querySelector('.d-keeper');
  if(keeper)RelicArt.keeper(keeper);
  root.querySelector('.d-prev').setAttribute('aria-label',pick('上一句','Previous line'));
  root.querySelector('.d-advance').focus({preventScroll:true});
 }
};
})();
