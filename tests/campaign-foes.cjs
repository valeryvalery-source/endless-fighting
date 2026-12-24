// Arcade only. The six story fights and the campus side story share a route.
const assert=require('node:assert/strict');
global.window=global;
global.document={};
for(const module of ['roster','i18n','story'])require('../'+module+'.js');

const foeNames={
 lee:['托尼·李','Tony Lee'], river:['凯恩斯','Cairns'],
 jessie:['杰西卡','Jessica'], yang:['羊士元','Yang Shiyuan'],
 zoe:['佐伊','Zoe'], pan:['约翰·潘','John Pan'],
 nikolaos:['米多士','Mitos'], sample:['山姆波尔','Samplè'],
 scarlett7:['斯佳丽','Scarlett'], james:['高瑞拉','Gorilla'],
 x:['X','X'], lily:['莉莉','Lily'], seer:['读心大师','Mind Reader']
};
function routes(){
 assert.deepEqual(I18n.cast.filter(h=>h.versusOnly).map(h=>h.id),['jiahui']);
 const heroes=I18n.cast.filter(h=>!h.versusOnly),{stages}=campaignText();
 assert.equal(heroes.length,19);
 assert.equal(stages.length,7);
 return heroes.map(hero=>{
  const seen=new Set();
  // An unlocked side mission does not require playing the main route first.
  const campus=campaignMatch(hero,6,heroes);
  const route=stages.map(([,original,intro],stage)=>{
   const match=campaignMatch(hero,stage,heroes);
   const {index,story}=match,foe=heroes[index],label=hero.id+' at '+stage;
   assert(foe,label);
   assert.notEqual(foe.id,'jiahui',label);
   assert.notEqual(foe.faction,hero.faction,label);
   assert(!seen.has(index),label);
   assert.equal(/\p{Script=Han}/u.test(story),!I18n.en,label);
   assert(story.includes(foeNames[foe.id][Number(I18n.en)]),label);
   if(heroes[original].faction!==hero.faction&&!seen.has(original))
    assert.deepEqual(match,{index:original,story:intro},label);
   assert.deepEqual(campaignMatch(hero.i,stage,heroes),match,label);
   seen.add(index);
   return index;
  });
  assert.equal(route[6],campus.index);
  return route;
 });
}
const zh=routes();
I18n.toggle();
assert.deepEqual(routes(),zh);
console.log('Arcade opponents and stories passed for '+zh.length+' fighters × 7 stages × 2 languages');
