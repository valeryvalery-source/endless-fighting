// Top views of the five voyage hulls, in route order. Each row is a half
// sprite, from the keel out to the starboard tip. The first pixel is x=0.
(() => {
'use strict';
const {sin,cos,round,PI}=Math;
const metal={
  k:'#0b0b22',n:'#222141',d:'#434974',i:'#7795bc',I:'#bbddf2',W:'#fffef0',
  b:'#214eb7',B:'#2adbf9',C:'#a1ffff',Y:'#ffdf6e',O:'#fc832a',R:'#fe3854',r:'#99123d'
};
const fleet=[
  { // Vostok: red star, swept white fins, twin booster pods
    top:-12, jets:[[0,10,12],[6,8,7]],
    art:[
      'C','W','Wi','WI...B','WWi..i','WII..W',
      'RIWi.i','rrIWni','BbkiWI','CBbkIIW',
      'BBbkIiRi','bbdnidRWi','nnkdIdrIW','kkiWIiIIWi',
      'iIWWIdIIIR','RWWWndIiRR','RRRRiiIidR','RRRWnIinkr',
      'RRWWiBd..R','WRRWiBd..O','IIRnkik','didi','nBbn'
    ]
  },
  { // Imperial Engine: high golden prow and four swept outriggers
    top:-12, jets:[[0,10,12],[4,8,6]],
    art:[
      'W','W','WY','YO','WYO','YOn..C',
      'YYO..W','WRY..YI','RRrY.WY','RrnYIYO..C',
      'RrniIYr..W','dnkbiYO.WY','nnkbbYOYYO','YOnbIYYOOr',
      'WYkbYYrbnr','YYYOOrbi.n','CbYrrbIW','bnbbdnYOY',
      'dddIi.OYY','idiBi..rW','IYi.n...O','dId','nBn'
    ]
  },
  { // Riptide: green salvage plates and orange outrider nacelles
    top:-11, jets:[[0,10,9],[7,8,9]],
    color:{H:'#e3ffa3',M:'#b1cf55',m:'#5b863e',s:'#315340'},
    art:[
      'C','W','WH....C','HHs...i','WMm...O','MHm..iY',
      'smmi.OY','CCbsmOO','BBbkIHmMWW','bbnkMMmMHi',
      'dknsmmsHMM','nisMmsMmMs','iMHsindmmO',
      'HHMsOOdimO','MMsOOrnkrr','ssOrndIssn','OOndiWHmMs',
      'rrsdkHMMms','ndHndiiiid','ini.nBBn','did','nBn'
    ]
  },
  { // Lamplighter: a solar ring suspended between two forward forks
    top:-12, jets:[[0,10,12],[7,6,5]],
    art:[
      'C','W','WY','YO.....C','WYO....Y',
      'YYO...WYI','OOr..YOOr','Yrn..OrnW','rrd.Yrn.Or',
      'nniYOr..YO','OOnOr...OW','YOnrn...YO','WYOn....Wr',
      'YYndn...YO','Ornnn...Or','nrIYY..WO','WYYOOWYOr',
      'YOYrrOrr','Obn..niB','bbd...Y','iYi..YO','dId..O','nBn..r'
    ]
  },
  { // Ember: a cerulean core inside folding violet wings
    top:-11, jets:[[0,9,14],[5,7,6]],
    color:{H:'#efc0ff',M:'#ba75fa',m:'#7840ce',s:'#483282'},
    art:[
      'C','W','WH','HMm..C','MHm..B','mMMs.Wm',
      'msMM.MH','WCbmssHm','BBbsMBMmW','bbnmHBMmH',
      'nnmWMsmmsH','nnmMsnsmsM','CBsMsnBmHm',
      'bbmMsnBmMs','nmHMMnmHms','MMmiCWHMm','ssnBmsmB',
      'iMmndBm','iIm.iB','dnm','nBn'
    ]
  }
];
// Redline sentries. The gun cradles slide on their rails as the central
// emitter winds up. H M m s form the four-step enamel ramp.
const enemy={H:'#ffecd1',M:'#fc9954',m:'#e72c3d',s:'#861030',i:'#91647b',I:'#d7a498',d:'#594064'};
const sentries=[
  {
    top:-9, jets:[[4,-8,6]], spread:1,
    art:[
      '...InI','...dYd','i..nnn','OYdniii','mmIidmn','ssdMmmi','dnnsmmd',
      'nksmssn','nnsknni','nkskdii','nnsiinn','ddssdd','MIIsd','mmmn',
      'ssi','nn','OO','m'
    ],
    wing:{x:5,y:-9,art:[
      '.......m','......Mm','.....smm','.....mM','....mMd','..HMmmd',
      '.HMmmssd','HMmsndnO','mmsnddkm','ssnniYm','dniYOm','diMms',
      'immm','mms','ms','m'
    ]}
  },
  {
    top:-11, jets:[[5,-9,8],[14,-6,4]], spread:1,
    art:[
      '....iIi','....dOd','..Hnndi','..MmIms','i.mmmms','OIniisd','mmdnndi',
      'ssiiisdn','idiMmsdn','nnsmsknI','ndsskddi','nnmkiidn',
      'nnmniidn','nnmnsnId','nnskdnnd','dsknndd','iiddns','mnnsd',
      'sMMmn','nsms','dni','nnn','nO'
    ],
    wing:{x:7,y:-9,art:[
      '..d..s','..i..m','..n.sM.i','dinnHMnY','MMMmmmsnni','mmmsdnIYOm',
      'ssdnniMmmsd','dddiMmmssnn','nsnMmssdiiH','dnnsddIYOm',
      'idnniMmms','idssmmms','dmmsnsd','sssd..m','iMid..s','iYn',
      'iYn','dMd','iYi','iYi','ddd','mHm'
    ]}
  },
  {
    top:-15, jets:[[5,-14,9],[16,-9,7]], spread:2,
    art:[
      '..s.iIi','..m.dOd','..Mnnnn','..mmdid','nniIiIin','iMmmmssm','mmsndiiin',
      'ssddndnIIn','HmidIMmmsd','mmnIMmsnni','snIMmsknnI','ndMmnddIik',
      'nnmsddimdn','ndsniimnss','nnsniisnnn','nnmndnsndd',
      'nnmndnsmnd','nnsnidsmsn','nnsniimndn','ndnnidmmsi','ssddkkdMmI',
      'IMiiiiIHMm','mMsdiimms','mskndmms','snOYdss','nnMmni','inssm','Mnnm',
      'mmns','ssn','dI','nn','O'
    ],
    wing:{x:9,y:-12,art:[
      '.....s','....ms.......s','...mO..i....sM','..mIInnY...smM',
      '..sddikn..smM','..nsiIII.smM','..miHMMmsmM','..HMmmssnnI',
      'iHMmssndnniM','MMmmdnnsiHMm','mmssnkdmMmmsd','ssdnsiHmmsndii',
      'dniHMmmsndiHMMm','dHMmmsndddMmmss','MMmmsnkkdmmsniH',
      'mmsnsiYImsnndIO','snniiMmmsnndiOm','ndHMmmsnndnIms','dMmssdniidMm',
      'msnidniYYmm','sndddimmsn','n..iImms','...dmsn','...msn','...sn',
      '...ii','...nO','...nm'
    ]}
  }
];

function dot(c,col,x,y,w=1,h=1){
  c.fillStyle=col;
  c.fillRect(round(x),round(y),w,h);
}
// Bake the hulls lazily. Banking offsets rows around the cockpit, keeping
// the hit marker fixed. Only the jets, navigation lights and eyes are live.
function hull(c,model,step,hostile){
  const cache=model.cache||(model.cache=new Map());
  if(!cache.has(step)){
    const sheet=document.createElement('canvas');
    sheet.width=61;sheet.height=45;
    const g=sheet.getContext('2d'),palette={...metal,...(hostile?enemy:model.color)};
    g.translate(30,22);
    function panel(art,x,y){
      for(const outline of [true,false])art.forEach((row,j)=>{
        const v=y+j,dx=hostile?0:bank(step,v);
        for(let i=0;i<row.length;i++){
          const ch=row[i];
          if(ch==='.')continue;
          for(const sign of [-1,1]){
            const u=dx+sign*(x+i);
            if(outline)dot(g,metal.k,u-1,v-1,3,3);
            else dot(g,palette[ch],u,v);
          }
        }
      });
    }
    panel(model.art,0,model.top);
    if(model.wing){
      const wing=model.wing;
      panel(wing.art,wing.x+step,wing.y+step);
    }
    cache.set(step,sheet);
  }
  c.drawImage(cache.get(step),-30,-22);
}
function bank(step,y){return round(-step*y/10)}

function wake(c,model,t,step,hostile){
  const a=c.globalAlpha,dir=hostile?-1:1;
  for(const [x,y,len] of model.jets){
    for(let side=-1;side<=1;side+=2){
      if(!x&&side>0)continue;
      const phase=t*.55+x*side,ox=x*side+(hostile?0:bank(step,y));
      const n=round(len*(.96+.18*sin(phase)+.1*sin(phase*1.7)));
      const outer=hostile?'#ff143b':'#247bff',inner=hostile?'#ff872f':'#35e3ff';
      c.globalAlpha=a*.18;
      dot(c,outer,ox-2,y,5,n*dir);
      dot(c,outer,ox-4,y,9,round(n*.48)*dir);
      c.globalAlpha=a*.73;
      dot(c,outer,ox-1,y,3,round(n*.72)*dir);
      dot(c,inner,ox,y,1,n*dir);
      c.globalAlpha=a;
      dot(c,inner,ox-1,y,3,round(n*.35)*dir);
      dot(c,'#fffff7',ox,y,1,round(n*.6)*dir);
      const f=((t+side*x+20)%16)/16;
      c.globalAlpha=a*(1-f);
      dot(c,inner,ox+2*sin(phase*.15),y+(len*.8+f*7)*dir,1,2*dir);
    }
  }
  c.globalAlpha=a;
}
function pilot(c,factionIndex,t=0,lean=0){
  const model=fleet[factionIndex]||fleet[0],step=round(Math.max(-1,Math.min(1,lean))*2);
  c.save();
  c.imageSmoothingEnabled=false;
  wake(c,model,t,step,false);
  hull(c,model,step,false);
  dot(c,sin(t*.15)>.6?metal.W:metal.C,bank(step,-6),-6);
  c.restore();
}
const coilingLights=[metal.Y,metal.O,metal.r];
function drone(c,type,t=0,charging=0){
  const model=sentries[type]||sentries[0];
  const charge=Math.max(0,Math.min(1,charging));
  const step=round(model.spread*charge);
  c.save();
  c.imageSmoothingEnabled=false;
  wake(c,model,t,0,true);
  hull(c,model,step,true);
  const a=c.globalAlpha, power=charge*charge;
  if(type===0){
    const scan=round(2+2*sin(t*.13));
    for(const sign of [-1,1])dot(c,metal.Y,sign*(7+scan+step),5-scan+step);
  }else if(type===1){
    const pulse=round(2+2*sin(t*.11));
    for(const sign of [-1,1])dot(c,metal.W,sign*(8+step),7+pulse+step);
  }else if(type===2){
    for(let i=0;i<8;i++){
      const angle=t*.048+i*PI/4;
      for(let j=0;j<3;j++){
        const theta=angle-j*.17;
        dot(c,coilingLights[j],cos(theta)*7,sin(theta)*7);
      }
    }
  }
  c.globalAlpha=a*(.12+.36*power);
  dot(c,metal.R,-5,-2,11,5);
  dot(c,metal.R,-2,-5,5,11);
  c.globalAlpha=a;
  dot(c,metal.r,-2,-2,5,5);
  dot(c,metal.R,-3,-1,7,3);
  dot(c,metal.O,-2,-1,5,3);
  dot(c,metal.Y,-1,-2,3,5);
  dot(c,metal.W,0,-1,1,3);
  if(charge>0){
    c.globalAlpha=a*charge;
    const reach=round(3+power*(7+sin(t*.63)));
    dot(c,metal.Y,-reach,0,reach*2+1);
    dot(c,metal.W,0,2-reach,1,2*reach-3);
    dot(c,metal.W,-1,-1,3,3);
    for(let i=0;i<4;i++){
      const angle=t*.08+i*PI/2,r=3+11*(1-charge);
      dot(c,metal.W,r*cos(angle),r*sin(angle));
    }
  }
  c.restore();
}
window.MugenSquadron={pilot,drone};
})();
