// The gate encounter has living spotters. The projection and the copies do not.
const assert=require('node:assert/strict');
global.window=global;
global.document={};
for(const src of ['roster','i18n','combat','voyage/orders','voyage/witness','voyage/embers','voyage/log','voyage/manifest'])require('../'+src+'.js');
const v=new VoyageManifest({cast:I18n.cast,get:(k,d)=>d});
function response(h,jumping) {
 const duel=new Duel('pan',h.id,6);
 const [player,cpu]=duel.fighters;
 if(jumping)player.y-=40;
 cpu.riverbound=h.riverbound;
 cpu.escort=h.escort;
 duel.cpu.read(duel);
 return duel.cpu.reaction;
}
const random=Math.random;
try{
 Math.random=()=>.8;
 const projection=v.hero('x');
 v.routeIndex=v.routes.findIndex(r=>r.captain==='pan');
 v.target=5;
 const keeper=v.foe;
 assert.equal(keeper.id,'x');
 assert.equal(keeper.riverbound,true);
 assert.equal(projection.riverbound,undefined);
 assert.equal(response(projection,false),response(keeper,false));
 assert.equal(response(projection,true)-response(keeper,true),2);
 v.routeIndex=v.routes.findIndex(r=>r.captain==='zoe');
 v.target=6;
 assert(v.foe.escort&&!v.foe.riverbound);
 assert.equal(response(v.foe,true),response(projection,true));
}finally{
 Math.random=random;
}
console.log('The keeper reacts faster to aerial attacks only. Standard X and escorts unchanged.');
