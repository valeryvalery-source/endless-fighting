// The little off-duty cast uses its own pixel grid: a face large enough to
// blink at deck scale, a short jacket, and free hands for the cabin props.
(() => {
'use strict';
const {sin,cos,PI,floor,round,abs,max}=Math;
const ink='#180f29', white='#fffae1', gold='#ffd877', mist='#74f9fb';
const colors=s=>s.split(' ').map(c=>'#'+c);
const palette={
 K:ink,W:white,G:gold,T:mist,U:'#4177ed',B:'#2b3f97',V:'#d795ff',R:'#f3465d',P:'#ff99a2',
 S:'#b6cee6',D:'#606892',A:'#ef8639',Y:'#fee64b',L:'#9ed860',F:'#75fdc1',
 1:'#843c55',2:'#d47962',3:'#f7ac81',4:'#ffdab1',5:'#ec8c82'
};
const raven='241932 342c4b 494268 6d678a 9a9cb4';
const navy='2a2444 444467 6b76a4 a1b6da';
const ivory='8a719b c3bfd6 f1e9da fefceb';
const skins={
 dawn:['5d1b37 b3383f ef6847 ffa361','ffb126 fff5bc'],
 dusk:['261745 4b328f 7757dc ac9cff','19dce2 d6ffff']
};
const cast={};
// Letters a–e are the local hair ramp, f–i the cloth, j/k the piping.
// The face sits on the same chin line even for tall hats and horns.
function doll(id,coat,trim,hair,art,extras={}){
 const rows=art.trim().split(/\s+/);
 const head=[];
 for(let y=0;y<rows.length;y++){
  const row=rows[y];
  for(let x=0;x<row.length;){
   let n=x+1;
   while(n<row.length&&row[n]===row[x])n++;
   if(row[x]!=='.')head.push([row[x],x-7,y-rows.length,n-x]);
   x=n;
  }
 }
 const inks={...palette,...extras};
 colors(hair).forEach((c,i)=>inks['abcde'[i]]=c);
 const paints={};
 for(const key of ['','dawn','dusk']){
  const [f,g,h,i,j,k]=colors((skins[key]||[coat,trim]).join(' '));
  paints[key]={...inks,f,g,h,i,j,k};
 }
 cast[id]={head,paints,phase:Object.keys(cast).length*.59};
}

doll('steve','202439 253d56 407494 8fdafa','1addfc a2ffff',raven,`
.....KKKKKKKK...
...KKbddcccccK..
..KbdccbbaaaabK.
.KbdccbbbbbbbbK.
.KbcbbbbaKKKKKKK
KbbbaaaKKbdddeejK
KabaaaKbbbbcccbbK
KaaaaK222222222K
.Kaab2344444444K
.K12a344KKK44KKK
.K322344KW444KWK
..K12344KK444KKK
..KK23554444243K
....K233344144K.
.....KK233333K..
.......KKKKKK...`);
doll('zenith','562437 8b3e36 bd6644 f2ae70','ec2648 ffab81','2a142d 451b38 652641 96405a c35a61',`
....KKKKKKKKK...
..KKdccccbbcbK..
.KcccbbaaaacabK.
KPRRKKPRRKaacbK.
KRRRPRRRRKaaabcK
.KRKKRPRKaaaaaaK
KcabKKKKKKKKKKKK
KcabaKWWWWWWWWWK
KcabaKWSKKKWWKKK
KcabaKWSKWSWWKWK
KcbbaKWsKKWWsKKK
KccbaKWsWWWWWWWK
KccbabKWsWW3WWWK
KcbaabKWWWWRWWK.
KcbaaabKKsWWWK..
.KaaaabKKKKKK...`,{s:'#ffdbc9'});
doll('fei','7d5b58 bc9871 e4c6a1 fff6e0','4080fc 88ceff',raven,`
......KKK..K....
...KKKcdcaKbK...
..KbdbbaccbabKK.
.KcbabcaabdaaabK
.KbaabcaaabaabaK
KbbabHaab3aa3aKK
Kabbab3a3434443K
.Kaaa3334444444K
.Kaa2344KK444KKK
.K32344K44K4K44K
.K1224554444455K
..KK2344KKWWWK4K
....K3332RRRK3K.
.....K2332243K..
......KKKKKKK...`,{H:gold});
doll('leo','241d46 303669 5062a5 7798da','eba438 fff69e',raven,`
.......K.KKK....
....KKKdKdbbKK..
..KKdbbccbcbccK.
..KcbbbaaaababbK
.Kcbaab3333aaaaK
.Kaaa234444433aK
.Kaa23442444424K
.Kba23KKKKK4KKKK
.K3224K4K4KKK4KK
.K1324K4KS4KKSKK
..KK23KKKKK4KKKK
...Ka2344444243K
....Ka233322143K
.....Ka2333333K.
......KKKKKKKK..`);
doll('tony','6c5c8c b4afd1 e8ecff fffff0','f53553 ffac81',raven,`
.KKKKKKKKKKKKKKK
KRRKedccccccdddK
KRKccaabbddcccaaK
.KcbbccbbbaaaaabK
.KbbbcaaaaaaaaabK
.KbaaaaaaaaaaaaK
.Kbaa333333332aK
.Kaa34W44444W43K
.Kba43W44444W43K
KAGK344KKK444KKK
KGYK34WRRKK4KKRK
KAaK24W4KW444KWK
.KGK23444444244K
.KUK234444KKWK4K
..K.K233333233K.
......KKKKKKKK..`,{2:'#bd7181',3:'#edbbb2',4:'#ffe7ce'});
doll('seer','281a3b 323053 424d86 7888b6','ef5d28 ffda51','8f2635 c13c2e f16432 ff983f ffd36b',`
...K..........K.
..KYGK......KYGK
...KcK.K..K.KdK.
...KdcKcKKcKcdK.
...KcddddddddcK.
..KcccddddddddcK
..KaBBBBUURBUUBK
KKKBUUUTBRYRRUTK
KcdKBBUUBURBUUBK
.KccabccdddddddK
..KcbcdKKKdddKKK
...KccddYGdddYGK
...KccddKKdddKKK
....KccdddddcdK.
....KcccKWWWKcK.
.....KccbbbbcK..
......KKKKKKK...`);
doll('leoni','21303f 335452 547c71 a1b991','3bc8fc 93fdd9','241c36 40374c 655772 97838c bba9a4',`
.....KKKKKKK....
...KKdddcecddK..
..KddcccccbdccK.
.KdcbbbbbcbbcbbK
.Kcbbbbba4bbaabK
Kccbbbaa3443abaK
Kcbbaa24444443aK
Kcbab3KKKKK4KKKK
Kba3KKKTUUBKKUUK
KabK3aKUTURKBRUK
.Kba23KBUUK4KUBK
.Kbaa2KKKKKKKKKK
..KaabKccbbbbbaK
...KaaKbbbaaaaK.
....KaKaaaaaaK..
......KKKKKKK...`);
doll('lily','0e4857 107d73 25b591 85f8ac','ff5371 ffb277','114258 0e675e 17a687 5fe6b2 b2fed3',`
..K...K...K..K..
...KR..KR..KRRK.
...KRK..RK..KRK.
....KRR.KRKKKRK.
..KKKbcRKdRccRK.
.KdcdeddddcddccK
KcdcccccccccbccK
KccbbcbccbbadcbK
Kcabaacbbaa44cbK
KcKRRKbaa34444aK
KRKPPa2344aa44aK
.KRRKaU34TKa34TK
.KRKGa2344Ka44KK
.KcbK23U4444U4K.
.KbbaK33U44a44K.
.KcbbaK33344UK..
..KabaKKKKKKK...`,{2:'#78ac69',3:'#c0df71',4:'#fafa93'});
doll('james','633242 99502e c27d43 efaf51','ffca45 fffbba','171324 2a2638 403746 645765 93817f',`
.....KKKKKKK....
...KKdccccccKK..
..KdcbbbbbbbbcK.
.KccbbbbbbbabbbK
.KcbaaaabaaabaaK
.KbaabcabccaccbK
KKbacccccccbbccK
KdcabKKKKKKKKKKKK
KcbbaaBRRRRRRRRBK
.KbbbKBUUUUUUUUBK
.KaabKBRRRRRRRRBK
.KabaKKKdddKddK.K
..KababdeeeeeedK
...KabbdeeeddddK
....KaacddKbKbK.
.....KaaaccdccK.
......KKKKKKKK..`);
doll('yang','482c68 655195 9293ce e2def3','b13868 ffd9c7',raven,`
...KKK.KKK.KK...
..KWSWKWDWKWSK..
.KWSddSdRdddSWK.
.KWKBBSSSSSSBWK.
KKaKKKKKKKKKKKaK
KcbaacccbbbbbbabK
KdcabbabbaaaccbbK
KcbKbaaabbaaabbbK
KbaKaaabaaaba333K
.KKaaaabaaa34KKK
KRRKaaaRaa344aWK
.KRKaa24Ra444aaK
.KRkaa234444443K
.KabaK333344143K
..KbaKaa33333aK.
...KaKaKKKKKKK..`,{2:'#bd82a1',3:'#f7cbd1',4:'#fff0da'});
doll('pan','292545 414161 6270a0 b0c0e2','4dd6fa d5fbff','17132b 282044 404576 725171 c96d58',`
..K........K....
..KcK.....KcK...
..KdcK....KdcK..
..KcacK..KcacK..
..KcabKKKKbbaK..
..KabaccccbabK..
..KbbbaabbaabaK.
.KcbabaabbbaabK.
.KbabaaeeaabbbaK
.KabaacRRRaaaaaK
.KaacabaRaaabbbaKK
.KaaadbbaaabbbaadK
.KabbdeaaaddddeeaK
..KbadbbaaaeebbKK.
..KaabaaaaddddK...
...KaaaabKKKKK....
....KKKKK.........`);
doll('zoe','362045 5c276c 884097 d874cd','ff45c5 ffbcfa','241131 471549 732072 b9449e ed8fd5',`
......KKKKKK....
....KKdcccdcKK..
...KdcbbbcabccK.
..KccbaaabaaabcK
.Kccbaaaba4aaabK
.Kcbbbaaa444baaK
KKbaabaa34444baK
Kaaabaa2444444aK
Kaabbaa4KKK44KKK
.Kabaa34KW444KWK
.Kaaa234KK444KKK
.Kaa2V35cc44255K
..KaaV233344c4K.
..KaaaKK23333K..
...KaaKKKKKKK...`);
doll('x','181835 202345 304278 5578aa','28dbfc c7fbff','121327 1d1d39 313666 525c88 879dc4',`
......KKKKKK....
....KKdccccbKK..
...KdcbbaaaaccK.
..KcbaaaKKKKKcbK
..KbaaKKbbbbaKaK
.KcbaKabKKKKbbaK
.KbaaKaKUTWTKbaK
.KbaaKaKTWWTKbaK
.KaKaKaKUTWTKaaK
.KUTKKaabKKKaaK.
.KTaKKaKKKKKKKK.
..KKbbbKbcKbcKbK
...KabaaaKKKKKK.
...KaabbbbaaaK..
....KaaaabbKK...
.....KKKKKK.....`);
doll('river',navy,'f28f23 ffd34b','9a3a31 d2612c f89a25 ffda51 fff594',`
....KKKK.KKK....
..KKeddcKedcKK..
.KeddddcddccdcK.
.KdccbcddcddccK.
KddccbcbbcbbabcK
Kcccba3bc34bacbK
Kcba3344444443bK
.Kba34444444444K
.Ka222KKKKK4KKKK
.K32KKKAAYKKKYAK
.K1234KYYGKKKGYK
..KK23KKKKK4KKKK
...K233444kkk43K
...K22334babaaK.
.....K2333333K..
......KKKKKKK...`);
doll('lee',ivory,'40f8df ffff9d','0a375b 086786 0996a7 1ce2dd c8fff3',`
.........K.KK...
......KKKeKedK..
....KKedddecdbK.
...KedddddccbdbK
..KddddcccbcccbK
..Kcccbba33abbbK
.Kccba33444434bK
.Kbba3344444444K
.Kba2344KKK44KKK
.K323444KW444KWK
.K132344KK444KKK
..KK23554444455K
....K33344KWWKK.
.....K2333322K..
......KKKKKKK...`);
doll('sample','674671 9982af e5d8f1 fffbee','d06ada ffe1e4','44195e 8047a2 b477d6 ddb2f2 f9eeff',`
......KKKKKK....
....KKeeeeeeKK..
...KededddeeddK.
..KeddccccccdecK
.KeddccdcccdcdcK
.KddccbcdbcccbcK
.Kdccbacc3bccbbK
.Kdccb3ac44bb3aK
KKddc234a444a43K
K43dc3b4bc444bcK
.K32c334KW444KWK
.KGac3b4KK444KKK
.KcbcK35V444555K
.KcbcK233V4R43K.
.KcbcKK233333K..
..KbbK.KKKKKK...`);
doll('scarlett7','995b78 e8abb0 ffdccd fff9db','3adfff fff58e','602344 952e37 cc442f e97033 ffba4c',`
.....KKKKKKK....
...KKeddddecdK..
..KddcccbdcbccK.
.KdccbbbcbabbcbK
.Kcbbaaab3abbabK
Kcbbbba344aa3baK
Kcbaba34444a44aK
Kbabaa333444444K
Kbaba2KKKKK4KKKK
KbabKKK4a4KKK4aK
.Kab32K4a4K4K4aK
.KbaK23KKK444KKK
.KabK333334324K.
.KbaKaK233333K..
..KaK..KKKKKK...`);
doll('jessie','22203e 3d3656 555186 8f95c4','2cc5ff 8efaf7','282044 723344 a63c31 d46139 ff9d45',`
.....KKKK.......
....KdeddK......
....KddccK......
.....KccK.......
...KKeddccKKK...
..KddccccccccK..
.KcccccbbbccccK.
.KcbbbbddddbbbK.
.KbbccbbaaaabaK.
.KaaabddSSSSaaaK
.KaabbdSSSSSSSaK
.KaabGKKKKKKKKKK
.KaaKDKUTWTKUWTK
.KabKSKUTTTKUTTK
.KaabDKBUUKDKUBK
..KccadKKKDSSKK.
..KaaaadDSSSDDK.
....KaaKKKKKKK..`);
doll('nikolaos','1c1d32 2d334b 434e6b 7484a2','39e5af a5fff1','29182e 4d2937 814134 b26842 d89357',`
....KKKKKKKK....
...KbiihhhhKK...
..KhhhhggggggK..
.KhhggggggffffK.
.KggfffKKKKKKKK.
.KffKKKcdddddcK.
KffaadccdeecddK.
KfaadceddeeeccK.
KfaaacccKKKcdKKK
KbaacdceKWeecKWK
.KbacddeKKeeedKK
.KbaacdddeeeeeeK
..KbaacdeddKKeeK
...KaaaaceddedK.
.....KKKKKKKKK..`);

// A face may have lenses, a mask or even a single camera. Only the
// exposed eyes close. Names, outfit and animation clocks are independent.
const eyes={
 steve:[1,6],zenith:[1,6,'W',-7],tony:[1,6],seer:[1,6,'d'],
 lily:[2,6],yang:[6,6],zoe:[1,6],lee:[1,6],sample:[1,6],nikolaos:[1,6,'e']
};
function draw(c,id,pose='idle',t=0,skin=''){
 const d=cast[id];
 if(!d)return;
 const colors=d.paints[skin]||d.paints[''];
 const {a,b,c:hair,d:shine,f,g,h,i,j,k}=colors;
 const time=t+d.phase, walk=pose==='walk',nap=pose==='rest',groove=pose==='music';
 const sway=time*2.7,step=time*10,beat=t*PI*3;
 const bounce=walk?-round(abs(sin(step))):groove?round(sin(beat)):
  pose==='jab'?-round(abs(sin(step))):pose==='lift'?round(cos(beat*2)):sin(sway)>.65?-1:0;
 const down=nap?4:0;
 const wide=id==='james',robe=id==='scarlett7'||id==='yang';
 const centerX=groove?round(sin(beat*.5)*2):0;
 const centerY=down+bounce;
 const rect=(col,x,y,w=1,z=1)=>{
  c.fillStyle=col;c.fillRect(round(x)+centerX,round(y)+centerY,w,z);
 };
 const stripe=(col,x,y,dx,dy,size=1)=>{
  const n=max(1,abs(dx),abs(dy));
  for(let s=0;s<=n;s++)rect(col,x+s*dx/n,y+s*dy/n,size,size);
 };
 const bubble=(x,y,col,w,z)=>{
  rect(ink,x,y+1,w,z-2);rect(ink,x+1,y,w-2,z);rect(col,x+1,y+1,w-2,z-2);
 };
 const hand=id==='lily'?'#d6e777':id==='seer'?'#ffb544':id==='james'||id==='pan'||id==='x'||id==='jessie'?colors.D:id==='nikolaos'?shine:'#ffc692';
 const leg=(dx,far)=>{
  const stride=walk?sin(step)*-dx:0, lift=walk?max(0,dx*cos(step))*3:0;
  const footX=round((wide?4:3)*dx+stride*3)-centerX;
  const footY=-round(lift)-centerY;
  const hip=dx*2,knee=hip+round(stride*2+lift);
  stripe(ink,hip-2,-9,knee-hip,2,4);
  stripe(ink,knee-2,-7,footX-knee,footY+3,4);
  stripe(far?'#2a243d':'#49415d',hip-1,-8,knee-hip,2,2);
  stripe(far?'#302741':'#555174',knee-1,-6,footX-knee,footY+3,2);
  rect(ink,footX-2,footY-4,4,4);
  rect(ink,footX-2,footY-2,6,2);rect(far?f:g,footX-1,footY-4,2,3);
  rect('#777499',footX+1,footY-2,2);rect(far?f:h,footX+1,footY-1,2);rect(j,footX-1,footY-4,2);
 };
 if(!nap){leg(1,true);leg(-1,false)}

 // Hair ribbons, hoods, tails and coat hems sway one beat behind the feet.
 const drift=round(walk?sin(step-1)*1.5:sin(sway-.4));
 if(['zenith','lily','sample','scarlett7','zoe','yang'].includes(id)){
  const x=-8+drift-(walk?2:0),long=id==='scarlett7'||id==='sample';
  stripe(ink,-7,-23,x+6,long?12:9,6);
  stripe(a,-6,-23,x+6,long?12:9,4);
  stripe(b,-6,-22,x+6,long?11:8,2);
  stripe(hair,-6,-23,x+6,long?9:6);
  rect(ink,x-1,long?-7:-10,3,2);rect(b,x,long?-7:-10);
  if(id==='zoe'||id==='lily')rect(j,-6,-17,4,2);
 }
 if(['leo','seer','fei','lee','x','pan','leoni','steve','tony','jessie','scarlett7'].includes(id)){
  const dx=-7+drift-(walk?3:0);
  stripe(ink,-6,-16,dx+5,7,5);stripe(f,-5,-15,dx+5,7,3);
  stripe(g,-5,-15,dx+5,7);rect(j,dx,-6,4);rect(ink,dx-1,-5,6);
 }
 if(id==='nikolaos'||id==='jessie'){
  bubble(-9,-18,f,7,11);rect(h,-8,-16,4,3);rect(j,-8,-15,4);rect(k,-7,-16,1,3);
 }
 const w=wide?7:5;
 bubble(-w,-18,g,2*w+1,12);
 rect(h,-w+1,-17,w+1,8);rect(i,-w+1,-17,4);
 rect(ink,1,-16,1,8);rect(f,2,-16,2,8);
 rect(ink,-w,-9,w*2+1,2);rect(j,0,-9,3);rect(k,1,-9);
 rect(ink,-4,-19,9,3);rect(j,-3,-18,7);rect(f,-2,-16,5);
 if(robe){
  for(let y=0;y<5;y++){
   const width=5+floor(y*.5);
   rect(ink,-width,-10+y,width*2+1);rect(h,1-width,-10+y,width*2-1);
   rect(i,2-width,-10+y,3);rect(f,1,-10+y);
  }
  rect(j,-6,-6,12);rect(ink,-6,-5,12);
 }
 switch(id){
  case 'lee':case 'leo':case 'fei':
   rect(id==='fei'?j:gold,-5,-17,9,2);rect(white,-5,-17,3);
   rect(gold,0,-14);rect(gold,0,-12);rect(k,2,-14);rect(k,2,-12);break;
  case 'steve':case 'leoni':case 'x':
   stripe(j,-3,-17,3,5);stripe(j,4,-17,-2,4);rect(k,1,-13);break;
  case 'james':case 'river':case 'pan':
   rect(k,0,-16,1,5);rect(k,-1,-15,3);rect(gold,2,-15,1,2);break;
  case 'yang':case 'sample':case 'tony':
   rect(white,-3,-16,6,6);rect(j,-2,-16,5,2);rect(j,0,-14,1,2);break;
  default:rect(j,-3,-17,7,2);rect(k,0,-16,3);rect(j,0,-15,2,2);
 }
 if(nap){
  // Crossed legs stay planted when the shoulders rise and fall.
  const y=-centerY;
  bubble(-8,y-6,'#403854',17,6);
  rect('#756781',-7,y-5,4);rect('#756781',4,y-5,4);
  rect(ink,-5,y-4,8);rect(ink,2,y-5,3);
  rect(ink,-1,y-3,6);rect('#675e8d',-4,y-3,3);
  rect(j,2,y-2,3);rect('#aaaabd',-5,y-2,3);
 }
 const lean=walk||nap?1:groove?round(cos(beat*.5)):pose==='jab'?round(abs(sin(step))):0;
 const nod=nap?1:groove?round(cos(beat)):pose==='work'||pose==='read'?1:0;
 for(const [shade,x,y,n] of d.head)rect(colors[shade],x+lean,y-17+nod,n);
 const shut=nap||((time%3.8)+3.8)%3.8<.12;
 if(shut&&eyes[id]){
  const [l,r,shade='4',y=-6]=eyes[id];
  for(const x of [l,r]){
   rect(colors[shade],x+lean,y-17+nod,2,2);
   rect(ink,x+lean,y-16+nod,2);
  }
 }
 if(id==='seer'){
  for(const dx of [-3,7]){
   const y=-36-round(sin(step+dx));rect(gold,dx,y);rect('#ff935e',dx,y+1);
  }
 }
 const beatX=sin(beat),beatY=cos(beat),fidget=round(sin(time*5));
 let near=[-w-1,-8],far=[w+1,-9];
 let prop;
 const steam=(x,y)=>{
  for(let n=0;n<2;n++){
   const progress=(t*1.4+n*.5)%1;
   rect('#ffe6cbbd',x+sin(time*6+n),y-5*progress,1,progress<.6?2:1);
  }
 };
 const cup=(x,y)=>{
  rect(ink,x-1,y+1,8,3);rect(ink,x,y,6,5);
  rect('#e97c40',x+1,y+1,4,3);rect(gold,x+3,y+1,2,3);
  rect(white,x,y,6);rect('#762f27',x+1,y,4);rect(white,x-1,y+2);
 };
 switch(pose){
 case 'walk':
  near=[-w+sin(step)*4,-8-2*abs(cos(step))];far=[w-sin(step)*4,-9];break;
 case 'pour':{
  const tipped=sin(t*3)>.05;
  far=[14,-13+fidget];near=[2,-9];
  prop=()=>{
   const y=-17+fidget-(tipped?1:0);
   bubble(10,y,'#a4c8e3',6,7);
   rect(white,11,y+1,4,1);rect('#774343',11,y+3,4,3);rect('#ce8252',12,y+3,3);
   const spout=tipped?1:-1;
   rect(ink,8,y+spout,3,3);rect(white,8,y+spout,3);
   rect(ink,16,y+2,2,4);rect('#cedceb',16,y+3);
   if(tipped){rect('#793526',8,y+3,1,-10-y-2);rect('#eea350',8,y+4+floor(t*14)%3)}
   cup(4,-10);steam(6,-11);
  };break;
 }
 case 'drink':{
  const sip=round(5*max(0,sin(t*2.8)));
  near=[3,-11-sip];far=[9,-12-sip];
  prop=()=>{cup(4,-13-sip);steam(6,-14-sip)};break;
 }
 case 'water':{
  near=[1,-10];far=[9,-11];
  prop=()=>{
   const y=-12+fidget;
   bubble(4,y-2,'#84bf7e',7,6);bubble(3,y,'#319888',9,7);
   rect('#83e7ac',5,y+1,6);stripe(ink,9,y+3,4,-3,3);stripe('#84d8ba',10,y+4,4,-3);
   rect('#e4fa9e',14,y,2,3);
   for(let n=0;n<4;n++){
    const q=(t*1.5+n*.25)%1;
    rect(n%2?mist:white,16+q*(1+n),y+2+q*q*8);
   }
  };break;
 }
 case 'work':{
  near=[2+2*sin(t*7),-11+sin(t*12)];far=[12,-10];
  prop=()=>{
   bubble(3,-16,'#285b82',11,8);rect('#479dba',4,-15,9,4);
   rect(mist,4,-15,3);rect('#a2fff2',4,-13,4+floor((t*6)%5));rect('#49feb7',8,-11,4);
   rect(mist,11,-10);rect(white,5+sin(t*7)*2,-12+sin(t*12));
  };break;
 }
 case 'read':{
  near=[-1,-10];far=[12,-10];
  prop=()=>{
   const y=-15+fidget;
   for(const x of [0,6]){
    rect(ink,x,y+1,7,7);rect('#be4455',x+1,y+1,5,6);rect(white,x+1,y,5);
    rect(gold,x+2,y+2,3);
   }
   rect('#ffeed1',6,y+1,1,6);
   const page=sin(t*2);
   if(page>.5)rect(white,6+cos(t*2)*5,y-1,2,7);
  };break;
 }
 case 'wave':
  far=[11+2*cos(t*11),-20+sin(t*11)];break;
 case 'rest':{
  near=[-4,-11];far=[5,-11];
  const y=-31-floor((time%2)*3),x=10+fidget;
  rect('#fef5be',x,y,4);rect('#fef5be',x+2,y+1);rect('#fef5be',x+1,y+2);rect('#fef5be',x,y+3,4);
  break;
 }
 case 'fix':{
  const lift=round(4*max(0,sin(t*6)));
  near=[4,-9-lift];far=[12,-9];
  prop=()=>{
   const y=-10-lift,x=lift<2?11:8;
   stripe(ink,5,y,x-5,-lift,3);stripe('#afbbd7',6,y+1,x-5,-lift);
   bubble(x,y-lift-1,'#8baedd',5,5);rect(white,x+2,y-lift,3);
   rect(ink,x+3,y-lift+1,2);
   if(!lift){rect(gold,x+5,y-2);rect(white,x+6,y+1)}
  };break;
 }
 case 'cook':{
  const lift=max(0,sin(t*4)),y=-8-round(lift*4);
  near=[-5,-10];far=[7,y];
  prop=()=>{
   stripe(ink,5,y,5,1,2);stripe('#977993',6,y,4,1);
   bubble(9,y,'#556095',10,4);rect('#cfb3af',10,y,8);
   // A short ballistic arc leaves the pan and returns before the next flip.
   for(let q=0;q<5;q++){
    const u=(t*.64+q*.01)%1,x=11+q*1.5+sin(u*PI);
    const dy=round(sin(PI*u)*(q%2?6:9));
    rect(q%2?gold:'#ff8f42',x,y-1-dy,2,1);
   }
   steam(13,y-4);
  };break;
 }
 case 'chop':{
  const h=round(4*max(0,sin(t*9)));
  near=[2,-12-h];far=[12,-11];
  prop=()=>{
   bubble(2,-10,'#ce7843',15,4);rect(gold,4,-10,11);
   rect('#5ccb6b',6,-12,8,2);rect(white,5,-12,1,2);
   stripe(ink,3,-13-h,6,1,2);rect('#a5ccdb',6,-13-h,5,2);
   rect(white,6,-12-h,5);
   rect('#acffa4',13,-13-h,2);
  };break;
 }
 case 'lift':{
  near=[-8,-11-6*beatY];far=[9,-11+6*beatY];
  prop=()=>{
   for(const [x,y] of [far,near]){
    rect(ink,x-4,y-1,9,3);rect(white,x-2,y,4);
    for(const dx of [-5,2]){
     bubble(x+dx,y-3,'#647baf',4,7);
     rect('#9ac9fd',x+dx+1,y-2,2);
    }
   }
  };break;
 }
 case 'jab':{
  const punch=max(0,sin(step)),second=max(0,-sin(step));
  far=[8+punch*9,-15-punch*3];near=[1+second*12,-14-second*2];
  prop=()=>{
   for(const [x,y] of [far,near]){
    bubble(x-3,y-3,'#bc2846',7,7);
    rect('#ff6c6e',x-1,y-2,3,2);rect(white,x,y-2);
   }
   if(punch>.9){rect(gold,19,-22);rect('#f89058',19,-16,2)}
  };break;
 }
 case 'scope':{
  const y=-16-round(6*max(0,sin(t*1.7)));
  near=[2,y+2];far=[9,y+2];
  prop=()=>{
   bubble(2,y-3,'#344260',12,6);rect('#818aad',4,y-2,6);
   for(const x of [8,12]){
    bubble(x,y-3,'#1d76a0',5,7);rect(mist,x+1,y-2,2,3);
    rect(white,x+2,y-1);
   }
  };break;
 }
 case 'radio':{
  const y=-13+round(fidget*1.5);
  near=[2,y+2];far=[9,y];
  prop=()=>{
   rect(ink,10,y-11,1,6);rect('#d7a386',10,y-11);
   bubble(6,y-6,'#485464',6,10);
   rect(beatY>0?mist:gold,7,y-5,4);rect(ink,7,y-3,4);rect(ink,7,y-1,4);
   for(let n=0;n<3;n++){
    const x=14+n*2,r=round(2+sin(step+n)*1.5);
    rect(mist,x,y-3-r,1,1+r*2);
   }
  };break;
 }
 case 'drone':{
  near=[1,-10];far=[10,-11];
  prop=()=>{
   bubble(4,-13,'#4871b4',7,5);rect(mist,5,-12,5,1);
   const y=round(-25+4*sin(t*3)),x=round(13+sin(t*2)*2);
   rect(ink,x-4,y,9,2);bubble(x-3,y-2,'#abadbd',7,5);
   rect(beatY>0?gold:mist,x,y,2);
   for(const j of [-4,4]){
    const r=round(1+abs(sin(step*2))*1);
    rect(ink,x+j,y-2,1,3);rect('#edfffb',x+j-r,y-3,2*r+1);
    rect('#52a4f3',x+j,y+2,1,1+r);
   }
  };break;
 }
 case 'game':{
  const y=-11+fidget;
  near=[0,y+1];far=[10,y+1];
  prop=()=>{
   bubble(1,y-3,'#ffae86',11,7);rect(ink,4,y-2,5,5);
   rect('#328ba5',5,y-1,3,3);rect(mist,6,y-fidget);
   rect(ink,2,y,2);rect(ink,3,y-1,1,3);rect(beatX<0?gold:ink,10,y-1);
  };break;
 }
 case 'feed':{
  near=[1,-10];far=[12+fidget*2,-13+sin(t*3)*2];
  prop=()=>{
   bubble(0,-14,'#55ae8a',7,8);rect(gold,1,-13,5);
   rect('#ffef97',3,-11,2,3);
   for(let n=0;n<5;n++){
    const u=(t*1.25+n*.2)%1;
    rect(n%2?gold:'#ff8656',14+u*7,-12+u*u*10-6*sin(PI*u));
   }
  };break;
 }
 case 'music':{
  near=[-7+beatX*2,-14+beatY*4];far=[8+beatX,-15-beatY*4];
  const y=-29+round(beatX*2);
  rect(mist,10,y,1,5);rect(mist,10,y,3);rect('#ffd66b',8,y+4,3,2);break;
 }
 }
 function arm(dir,pos){
  const [x,y]=pos,start=dir*w;
  const bendX=round((x+start)*.5+dir*1.5),bendY=round((-15+y)*.5+2);
  for(let pass=0;pass<2;pass++){
   const n=(wide?6:5)-2*pass,o=floor(n/2);
   stripe(pass?h:ink,start-o,-15-o,bendX-start,bendY+15,n);
   stripe(pass?g:ink,bendX-o,bendY-o,round(x)-bendX,round(y)-bendY,n);
  }
  if(id==='leo'||id==='lee'||id==='fei'){
   rect('#d67326',start-1,-16,3,2);rect(gold,start-1,-16,3);rect(white,start,-16);
  }else{
   rect(i,start-1,-16,3);rect(j,bendX-1,bendY-1,3);
  }
  if(id==='fei'&&dir<0){rect(gold,start-1,-14,3);rect(gold,start,-15,1,3);rect(white,start,-14)}
  bubble(round(x)-2,round(y)-2,hand,5,5);rect(white,x,y-1);
 }
 arm(1,far);if(prop)prop();arm(-1,near);
}
window.CabinCrew={draw};
})();
