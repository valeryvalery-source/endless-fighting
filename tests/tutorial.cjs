// Play each lesson with real Duel inputs on the live arena layout.
const assert=require('node:assert/strict');
global.window=global;
global.document={};
for(const m of ['roster','i18n','story','combat','voyage/tutorial'])require('../'+m+'.js');
for(let language=0;language<2;language++){
 if(language)I18n.toggle();
 const heroes=I18n.cast;
 for(const h of heroes)for(let i=0;i<7;i++){
  const title=Tutorial.title(i),brief=Tutorial.brief(i,h);
  for(const text of [title,brief])assert.equal(/[\u4e00-\u9fff]/.test(text),!language);
  const foe=heroes[campaignMatch(h,i,heroes).index];
  const d=new Duel(h.id,foe.id,Math.min(6,i+1),i).enablePlatforms();
  if(i===5&&foe.id==='x')d.fighters[1].escort=true;
  const el={classList:{add(){},toggle(){}}};
  Tutorial.begin(d,i,el);
  const a=d.fighters[0],b=d.fighters[1];
  const step=(pad={})=>Tutorial.tick(d,pad,d.step(pad));
  const wait=(n,pad)=>{for(let j=0;j<n;j++)step(pad)};
  const approach=()=>{for(let j=0;j<165&&b.x-a.x>46;j++)step({right:true})};
  switch(i){
   case 0:approach();step({light:true});break;
   case 1:wait(30,{guard:true});step({jump:true});break;
   case 2:wait(32,{heavy:true});step();break;
   case 3:wait(9,{special:true});step();break;
   case 4:approach();step({interact:true});wait(4);step({interact:true});break;
   case 5:assert.equal(a.energy,100);step({ultimate:true});break;
   case 6:step({light:true});step();step({light:true});break;
  }
  wait(85);
  assert(d.lesson.done,[h.id,i,el.textContent]);
  assert.equal(/[\u4e00-\u9fff]/.test(el.textContent),!language);
 }
}
console.log('Tutorial exercises passed with all fighters in both languages.');
