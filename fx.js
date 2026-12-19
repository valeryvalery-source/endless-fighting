// Native-resolution combat effects. Drawing never advances the simulation.
(() => {
  'use strict';
  const { sin, cos, round, abs, min, max, PI, random } = Math;
  const TAU = PI * 2, white = '#fffde7', gold = '#ffcc48', blue = '#51deff';
  const ice = '#b9faff', shadow = '#26164e', red = '#ff6644';
  const pick = a => a[Math.floor(random() * a.length)];
  const pigments=['#fd627f','#ffb350','#fff9a1','#67ffa7','#69dfff','#cf90ff'];
  function palette(color) {
    const n=parseInt(color.slice(1),16);
    const shade=(a,b)=>'rgb('+[n>>16,n>>8&255,n&255].map((v,i)=>round(v*a+b[i])).join(',')+')';
    return {color,dim:shade(.48,[18,5,34]),light:shade(.44,[139,141,132])};
  }
  // All curves are built from whole pixels to match the character sprites.
  function box(c,x,y,w,h,color) {
    c.fillStyle = color;
    c.fillRect(round(x),round(y),round(w),round(h));
  }
  function line(c,x,y,u,v,color,size=1) {
    const n = max(1, round(max(abs(u-x), abs(v-y)))), off = Math.floor(size/2);
    c.fillStyle=color;
    for(let i=0;i<=n;i++) {
      c.fillRect(round(x+(u-x)*i/n)-off,round(y+(v-y)*i/n)-off,size,size);
    }
  }
  function oval(c,x,y,w,h,color) {
    h=max(1,round(h));
    c.fillStyle=color;
    for(let i=-h;i<=h;i++) {
      const r=round(w*Math.sqrt(1-(i/(h+.25))**2));
      c.fillRect(round(x)-r,round(y)+i,r*2+1,1);
    }
  }
  function arc(c,x,y,w,h,color,start=0,len=TAU,size=1,tilt=0) {
    const n=max(2,Math.ceil(max(w,h)*abs(len)*1.15)), off=Math.floor(size/2);
    c.fillStyle=color;
    for(let i=0;i<=n;i++) {
      const a=start+len*i/n, u=w*cos(a);
      c.fillRect(round(x+u)-off,round(y+h*sin(a)+u*tilt)-off,size,size);
    }
  }
  function glow(c,x,y,w,h,color) {
    const alpha=c.globalAlpha;
    c.globalAlpha=alpha*.045;
    oval(c,x,y,w,h,color);
    oval(c,x,y,w*.87,h*.87,color);
    c.globalAlpha=alpha*.08;
    oval(c,x,y,w*.74,h*.74,color);
    oval(c,x,y,w*.6,h*.6,color);
    c.globalAlpha=alpha;
  }
  function star(c,x,y,w,h,color) {
    box(c,x-w,y,w*2+1,1,color);
    box(c,x,y-h,1,h*2+1,color);
    box(c,x-1,y-1,3,3,color);
  }
  function shard(c,x,y,dx,dy,width,color) {
    const n=round(max(abs(dx),abs(dy)))||1;
    c.fillStyle=color;
    for(let i=0;i<=n;i++) {
      const k=i/n, size=1+Math.floor(width*(1-k)), off=size>>1;
      c.fillRect(round(x+dx*k)-off,round(y+dy*k)-off,size,size);
    }
  }

  function note(c,x,y,color) {
    oval(c,x,y,2,1,color);
    box(c,x+1,y-7,1,8,color);
    box(c,x+1,y-7,4,2,color);
    box(c,x+4,y-6,1,3,color);
  }
  function reticle(c,r,color) {
    for(let i=0;i<4;i++) {
      const a=PI*.5*i;
      arc(c,0,0,r,r,color,a-.41,.82,2);
      line(c,(r-6)*cos(a),(r-6)*sin(a),(r+6)*cos(a),(r+6)*sin(a),white);
    }
  }
  // An electron on each orbital travels behind, then in front of, its owner.
  function atom(c,x,y,r,t,front,color) {
    c.save();
    c.translate(round(x),round(y));
    const start=front?PI:0;
    for(let j=0;j<3;j++) {
      const roll=t*.008+j*PI/3, u=cos(roll), v=sin(roll);
      const phase=(t*.075+j*1.78)%TAU;
      c.fillStyle=color;
      c.globalAlpha=front?.58:.81;
      for(let i=0;i<=150;i++) {
        const a=start+PI*i/150, px=r*cos(a), py=r*.31*sin(a);
        c.fillRect(round(px*u-py*v),round(px*v+py*u),1,1);
      }
      if((phase>=PI)!==front) continue;
      c.globalAlpha=1;
      const px=r*cos(phase), py=r*.31*sin(phase);
      const ex=px*u-py*v,ey=px*v+py*u;
      glow(c,ex,ey,7,7,color);
      oval(c,ex,ey,2,2,color);
      star(c,ex,ey,3,3,white);
    }
    c.restore();
  }
  function arrow(c,p,pal,t) {
    const {color,dim,light}=pal, fire=p.kind==='flame';
    const slope=p.vy/max(1,abs(p.vx));
    const w=fire?10:p.r;
    glow(c,-9,0,23,w+6,fire?red:color);
    for(const side of [-1,1]) {
      if(fire) {
        for(let i=1;i<=3;i++) {
          shard(c,0,side*i*2,-24-6*sin(i+t),side*i+2,5,red);
          shard(c,0,side*i*2,-17-4*cos(i+t),side*i+2,3,gold);
        }
      }
      line(c,-15,-15*slope,-21,-21*slope+side*3,color,2);
      shard(c,-2,side*w,8,-side*w,2,light);
    }
    line(c,-20,-20*slope,4,0,dim,3);
    line(c,-20,-20*slope,5,0,light);
    shard(c,-2,0,9,0,w,fire?gold:color);
    shard(c,0,0,8,0,3,white);
  }
  function projectile(c,p,pal,front,t,fighter) {
    const {color,dim,light}=pal, {id,weapon}=fighter;
    const {kind,r,age}=p;
    const hole=kind==='singularity', pillar=kind==='inferno';
    if(!front && !hole && !pillar) return;
    c.save();
    c.translate(round(p.x),round(p.y));
    c.scale(p.face,1);
    if(weapon==='bow' && kind!=='rift') {
      arrow(c,p,pal,t);
    } else if(kind==='bullet') {
      glow(c,-7,0,20,7,color);
      box(c,-29,0,22,1,color);
      box(c,-17,-1,14,3,dim);
      box(c,-9,-2,12,5,color);
      box(c,-5,-1,10,3,white);
      star(c,1,0,6,r,white);
      if(id==='gemini'||id==='ib777') {
        for(const sign of [-1,1]) {
          const y=sign*(3+2*sin(t*.42));
          box(c,-18,y,9,1,color);
          line(c,-9,y,-5,0,light);
        }
      }
    } else if(kind==='shell') {
      const plasma=weapon==='gun'||weapon==='drone';
      glow(c,-4,0,23,13,plasma?color:red);
      for(let i=-2;i<=2;i++) {
        const len=25-abs(i)*5+4*sin(t+i);
        box(c,-len,i*2,len,2,plasma?(abs(i)>1?dim:color):(abs(i)>1?red:gold));
      }
      oval(c,0,0,9,r,shadow);
      oval(c,1,0,7,r-1,color);
      oval(c,3,-1,4,4,plasma?light:gold);
      box(c,2,-3,5,3,white);
      box(c,-5,-5,2,11,plasma?light:gold);
      if(weapon==='cannon') {
        arc(c,-5,0,3,8,color);
        arc(c,-10-3*sin(t*.41),0,3,6,gold);
      }
    } else if(kind==='orb' || hole) {
      const a=age*.18, size=r*(.95+.05*sin(t*.52));
      if(!hole || !front) {
        glow(c,0,0,r*1.55,r*1.55,color);
        oval(c,0,0,size,size,dim);
        oval(c,0,0,size-3,size-3,'#240e56');
        oval(c,0,0,size*.64,size*.64,'#0d082a');
        for(let i=0;i<4;i++) {
          const k=i*1.57+a;
          arc(c,0,0,size+1,size+1,color,k,1.15,2);
          arc(c,0,0,size*.7,size*.7,color,-k,.87,3);
          arc(c,0,0,size*.81,size*.81,white,k,.48,1);
        }
        if(id==='jujube'||id==='brain') {
          for(let i=0;i<3;i++) {
            const b=a+i*TAU/3, x=cos(b)*7, y=sin(b)*7;
            if(id==='brain') line(c,0,0,x,y,white);
            oval(c,x,y,4,4,dim);
            arc(c,x,y,4,4,color);
            box(c,x,y-2,2,2,white);
          }
        } else if(id==='maggie'||id==='marris') {
          line(c,0,-11,0,11,white,2);
          line(c,-7,-3,7,-3,white,2);
        } else if(!hole) star(c,0,0,10,10,white);
        if(id==='yasmine') for(let i=0;i<4;i++)
          arc(c,-16-i*8,3*sin(t*.4+i),5,2+i%2,light);
        if(id==='sample') reticle(c,r+6*sin(t*.25),color);
        if(hole && (id==='darb'||id==='joseph')) {
          for(let i=0;i<14;i++) {
            const x=i*6-40, h=7+17*abs(sin(i*.8-t*.24));
            box(c,x,-h,2,h*2,color);
          }
        }
        if(id==='current') {
          oval(c,0,0,31,13,light);
          oval(c,0,0,12,12,dim);
          oval(c,0,0,4,10,shadow);
        }
      }
      if(front) {
        const tilt=.28*sin(t*.06);
        arc(c,0,0,r*1.38,r*.28,color,0,PI,2,tilt);
        arc(c,0,0,r*1.28,r*.25,white,0,2.55,1,tilt);
        for(let i=0;i<9;i++) {
          const rad=r*(1.4-((i*7+age)%17)*.052), ang=i*2.4-a;
          const x=cos(ang)*rad, y=sin(ang)*rad;
          if(id==='singer') note(c,x,y,i%2?white:color);
          else if(i%3===0) star(c,x,y,3,4,white);
          else box(c,x,y,2,2,color);
        }
      }
      if(id==='jessie') atom(c,0,0,r+6,t,front,color);
    } else if(kind==='wave') {
      glow(c,0,3,r*1.55,r*1.4,color);
      if(weapon==='harp'||weapon==='drone') {
        for(let i=0;i<12;i++) {
          const x=9-i*3, h=(r*1.6+4*sin(t*.7+i))*(1-i/15);
          box(c,x,r-h,2,h,color);
          box(c,x,r-h,2,3,white);
        }
        if(weapon==='harp') note(c,5,-13,white);
      } else if(id==='painter') {
        for(let i=0;i<6;i++) shard(c,11-i*2,r-4-i*4,-33+5*sin(t+i),-8,6,pigments[i]);
      } else {
        // Crystalline ground wave; the leading crest travels at hitbox speed.
        for(let i=3;i>=0;i--) {
          const x=7-i*8, h=round((2*r-i*6)*(1+.1*sin(t*.73+i)));
          shard(c,x,r-5,-7,h*-1,11,dim);
          shard(c,x+1,r-5,-7,-h,7,color);
          shard(c,x+4,r-5,-9,-h+3,3,light);
        }
      }
      box(c,-32,r-2,44,2,white);
    } else if(kind==='flame') {
      glow(c,-5,0,29,19,red);
      for(let i=-3;i<=3;i++) {
        const len=39-abs(i)*7+6*cos(t*.69-i);
        shard(c,-2,i*2.7,-len,3*sin(i+t*.4),6,'#ff4c24');
        shard(c,0,i*2,-len*.61,-1,4,gold);
      }
      oval(c,1,0,r-1,r-1,'#ff6430');
      oval(c,1,0,r-3,r-3,gold);
      oval(c,2,0,6,6,white);
      if(id==='cathy') {
        arc(c,0,0,r+2,r+2,ice,t*.32,PI,2);
        star(c,14*cos(t*.32),14*sin(t*.32),4,4,ice);
      } else if(weapon==='book') {
        for(let i=0;i<4;i++) {
          const a=t*.17+i*PI/2;
          line(c,14*cos(a),14*sin(a),14*cos(a+PI/2),14*sin(a+PI/2),light);
        }
      } else if(weapon==='fan') {
        for(let i=0;i<5;i++) shard(c,-8,0,-24+abs(i-2)*5,(i-2)*8,4,color);
      }
    } else if(pillar) {
      const magical=id!=='xuan'&&id!=='zshan';
      if(!front) {
        glow(c,0,-7,58,79,color);
        oval(c,0,r-2,47,6,magical?dim:red);
      }
      for(let i=-4;i<=4;i++) {
        if(front && abs(i)<3) continue;
        const x=i*9, h=(front?.45:1)*(99+21*sin(i+t*.52)-abs(i)*9);
        for(let j=0;j<h;j+=3) {
          const k=1-j/h, u=x+(1-k)*sin(i+j*.13-t*.67)*9;
          const y=r-j-4;
          box(c,u-9*k,y,18*k,4,magical?dim:'#ea3826');
          if(k>.21) box(c,u-6*k,y,12*k,4,magical?color:'#ff951c');
          if(k>.49) box(c,u-4*k,y,8*k,4,magical?light:'#ffe856');
        }
      }
      if(front) arc(c,0,r-3,46,6,white,0,PI,2);
      if(front && id==='nikolaos') reticle(c,46,light);
      if(front && id==='alpheus') {
        for(let i=0;i<12;i++) {
          const w=34*cos(i*.6+t*.25), y=i*7-43;
          box(c,w,y,3,3,light);
          box(c,-w,y,3,3,color);
        }
      }
    } else if(kind==='rift') {
      glow(c,0,0,28,r*1.28,color);
      if(id==='martin'||id==='eegg') for(let i=0;i<3;i++) {
        const scale=1-i*.2;
        arc(c,-6-i*12,0,8*scale,r*scale,color,0,TAU,1);
      }
      for(let i=-5;i<=5;i++) {
        const y=i*5, w=12+12*cos(i+t*.44);
        const u=6-abs(i)*2;
        box(c,u-w-7,y,w+5,2,id==='painter'?pigments[(i+5)%6]:dim);
        box(c,u-w*.55,y-1,w*.55+4,2,light);
      }
      for(let i=-r;i<=r;i++) {
        const u=13-i*i*.027, w=1+round(11*(1-abs(i)/r));
        box(c,u-w-5,i,w+6,1,dim);
        box(c,u-w,i,w,1,color);
        box(c,u-w*.55,i,w*.56,1,white);
      }
      star(c,11,0,19,12,white);
      if(id==='erve') {
        for(const s of [-1,1]) {
          let y=0;
          for(let i=0;i<8;i++) {
            const u=10-i*7, v=(i*2+sin(t+i*7)*6)*s;
            line(c,u,y,u-7,v,color,2);
            line(c,u,y,u-7,v,white);
            y=v;
          }
        }
      }
    }
    c.restore();
  }

  function shield(c,f,t,color) {
    c.save();
    c.translate(round(f.x)+18*f.face,round(f.y)-41);
    c.scale(f.face,1);
    const flash=f.block>0;
    c.globalAlpha=flash?.88:.5+.1*sin(t*.16);
    for(let y=-30;y<=30;y++) {
      const u=round(9-abs(y)*.5);
      box(c,u,y,2,1,flash?white:color);
      if(y%3===0) {
        c.globalAlpha*=.46;
        box(c,u-7,y,7,1,blue);
        c.globalAlpha/=.46;
      }
    }
    if(flash) arc(c,-3,0,17,32,ice,-1.3,2.6,2);
    c.restore();
  }

  function slash(c,e,k) {
    const {id,move,reach,color,weapon}=e;
    const quick=move==='light', power=move==='ultimate'||move==='special';
    c.scale(e.face,e.up?-1:1);
    if(power && (id==='leonie'||id==='ivy')) {
      const petals=id==='ivy', r=14+10*k;
      for(let i=0;i<12;i++) {
        const a=TAU*i/12+k*.4;
        const dx=cos(a),dy=sin(a);
        const len=petals?10:i%2?5:15;
        shard(c,reach-18+dx*r,dy*r,dx*len,dy*len,petals?5:2,i%2?gold:color);
      }
      arc(c,reach-18,0,r,r,gold);
    }
    if(weapon==='spear'||weapon==='dagger') {
      const r=power?10:quick?4:7;
      glow(c,reach-11,0,26,r+3,color);
      shard(c,reach-21,0,25,0,r*1.6,color);
      line(c,reach-35,0,reach+4,0,white,2);
      for(let i=-1;i<=1;i+=2) {
        shard(c,reach-8,i*3,-26,i*(r+1),2,color);
        line(c,reach-7,i*3,reach+2,0,white);
        if(id==='gong'&&power) {
          line(c,reach-28,16*i,reach,-16*i,color,2);
          star(c,reach,-16*i,3,4,white);
        } else if(id==='vold'&&power) {
          for(let j=0;j<5;j++) box(c,reach-35+8*sin(j+k*9),i*(j*4+2),26-j*3,2,j%2?color:ice);
        }
      }
      return;
    }
    if(weapon==='claw') {
      if(id==='pigeon'&&power) for(let i=0;i<7;i++) {
        shard(c,8,-10+i*5,-56+i*5,-30+i*4,6,i%2?color:white);
      }
      for(let i=-1;i<=1;i++) {
        const x=reach-5+i*6, y=-i*5-12+17*k;
        shard(c,x,y,-18,-18,power?5:3,color);
        shard(c,x,y,7,24,power?5:3,color);
        line(c,x,y,x+6,y+18,white);
      }
      return;
    }
    if(weapon==='chain') {
      for(let i=0;i<8;i++) {
        const x=15+(reach-15)*i/7, y=-12*sin(PI*i/7+2*k);
        arc(c,x,y,5,2+i%2,color,0,TAU,2);
        box(c,x-2,y-2,4,1,white);
      }
      star(c,reach,9*sin(2*k),7,8,white);
      if(!power) return;
    }
    if(weapon==='fan') {
      for(let i=-3;i<=3;i++) {
        const a=i*.23+.4*k;
        line(c,reach-23,0,reach-23+23*cos(a),23*sin(a),color,2);
      }
      arc(c,reach-23,0,23,23,white,-.72+.4*k,1.44,2);
      return;
    }
    if(['fist','gun','bow','cannon','orb','drone','harp','book','cane'].includes(weapon) ||
       (['evan','river','xuan','zoe','x'].includes(id)&&!(power&&id==='x'))) {
      const radius=(quick?9:power?22:14)*(1+k*.4);
      for(let i=-2;i<=2;i++) {
        const u=reach-abs(i)*4, w=(power?38:24)*(1-k);
        shard(c,u,radius*i*.38,-w,i*3,power?4:2,i?color:white);
      }
      arc(c,reach-12,0,radius*.65,radius,color,-1.37,2.74,power?3:2);
      arc(c,reach-10,0,radius*.65,radius,white,-1.1,2.2);
      if(weapon==='harp') note(c,reach-7,-13,white);
      if(weapon==='fist'&&power) {
        for(let i=0;i<3;i++) {
          const x=reach-i*12, r=radius*(1-i*.16);
          arc(c,x-7,0,r*.24,r,color,-1.61,3.22,2);
        }
        star(c,reach-2,0,13,11,white);
      }
      return;
    }
    const cy=quick?21:power?43:33, thick=power?9:quick?4:7;
    const len=power?2.7:2.13;
    for(let i=0;i<90;i++) {
      const z=i/90, a=-1.7+z*len+k*.95;
      const w=round(thick*sin(PI*z)*(1-k*.75));
      const x=9+(reach-9)*cos(a), y=cy*sin(a);
      box(c,x-w-2,y,w+3,2,id==='painter'?pigments[Math.floor(i/15)]:color);
      if(z>.16 && z<.95) box(c,x-w*.4,y,1+w*.4,2,white);
      if(power && z<.78) box(c,x-w-6,y+3,2,2,ice);
    }
    if(id==='scarlett7') arc(c,9,0,reach-1,cy+6,gold,-1.6+k,1.9,2);
    if((id==='james'||weapon==='axe'||weapon==='hammer'||weapon==='chain')&&power) {
      for(let i=0;i<6;i++) {
        const u=18+i*(reach-18)/5, h=8+25*sin(PI*(k+.1*i));
        if(h>0) {
          if(weapon==='hammer') {
            const v=38-h;
            line(c,u,39,u+6,v,color,5);
            box(c,u+4,v-4,5,4,white);
          } else shard(c,u,38,9,-h,9,i%2?color:ice);
        }
      }
    }
  }

  class BattleFX {
    constructor(colors) {
      this.colors=colors;
      this.palettes=colors.map(palette);
      this.items=[];
      this.time=0;
    }
    add(type,x,y,life,color,extra={}) {
      this.items.push({type,x,y,life,color,age:0,front:true,...extra});
    }
    scatter(x,y,count,palette,speed,gravity=.18) {
      for(let i=0;i<count;i++) {
        const a=random()*TAU, v=(.38+random()*.62)*speed;
        this.add('spark',x,y,9+round(random()*10),pick(palette),{
          dx:v*cos(a),dy:v*sin(a)-speed*.17,gravity,size:random()<.35?2:1
        });
      }
    }
    update(duel,events=[]) {
      this.time++;
      this.items=this.items.filter(e=>++e.age<e.life);
      for(const f of duel.fighters) {
        const dash=f.action?.def.dash, t=f.action?.time;
        if(!duel.freeze && dash && dash.speed>4 && t>=dash.start && t<dash.end && !(t%3)) {
          this.add('echo',f.x,f.y,10,this.colors[f.side],{
            front:false,id:f.id,pose:f.pose,face:f.face,progress:f.progress,owner:f.side
          });
        }
      }
      for(const p of duel.projectiles) {
        if(p.kind==='inferno') {
          const {color,light}=this.palettes[p.owner];
          this.add('spark',p.x+random()*84-42,p.y+29,20,pick([color,white,light]),{
            dx:random()*2-1,dy:-random()*3-3,gravity:-.09,size:2
          });
        } else if(p.vx && !duel.freeze && p.age%2===0) {
          this.add('spark',p.x,p.y+(random()-.5)*p.r*1.7,10,this.colors[p.owner],{
            dx:-p.face,dy:random()*2-1,gravity:-.04,size:1
          });
        }
      }
      const portals=[];
      for(const e of events) {
        const {x,y,face,move,owner,type}=e, f=duel.fighters[owner];
        const color=this.colors[owner], ultra=move==='ultimate';
        if(type==='jump'||type==='land') {
          for(let i=0;i<9;i++) {
            const dx=(i%2?-1:1)*(.6+random()*1.9);
            this.add('dust',x+dx*3,y-2,10+round(random()*8),pick(['#d2cefc','#b995bc','#fff6e4']),{
              dx,dy:-random()*(type==='land'?.6:1.2),front:i%3===0
            });
          }
        } else if(type==='attack' && (ultra||move==='special')) {
          this.add('cast',x,y,ultra?17:10,color,{front:false,ultra,owner});
        } else if(type==='blink') {
          if(portals[owner]!==undefined) {
            this.add('link',x,y,9,color,{width:portals[owner]-x,front:false});
          }
          portals[owner]=x;
          this.add('warp',x,y,12,color);
          this.scatter(x,y,10,[color,ice,white],4,0);
        } else if(type==='swing') {
          const multi=(ultra?f.ultimateCode:f.specialCode)==='lily';
          const up=move==='light'||(multi&&Math.floor(f.action?.time/5)%2===1);
          this.add('arc',x,y,ultra?11:move==='light'?7:10,color,{
            id:f.id,move,weapon:f.weapon,reach:e.reach,up,face,owner,foot:f.y
          });
        } else if(type==='fire') {
          this.scatter(x,y,6,[color,white,gold],3);
          this.add('flash',x,y,6,color,{radius:e.kind==='bullet'?9:15});
          if((f.weapon==='gun'||f.weapon==='cannon'||f.id==='evan'||f.id==='pan') &&
              (e.kind==='bullet'||e.kind==='shell')) {
            this.add('case',f.x+face*17,y,25,gold,{dx:-face*(.9+random()),dy:-2-random()*2});
          }
          if(e.kind==='inferno') this.add('heal',f.x,f.y-12,28,'#74ffa1');
        } else if(type==='hit'||type==='block'||type==='ko') {
          const blocked=type==='block', hard=type==='ko'||e.damage>=12;
          const tint=blocked?blue:hard?gold:color, radius=blocked?13:hard?33:20;
          this.add('flash',x,y,hard?12:8,tint,{radius});
          this.scatter(x,y,hard?23:blocked?8:12,blocked?[blue,ice,white]:[tint,color,white,gold,red],hard?7:4.7);
        }
      }
    }
    draw(c,duel,front) {
      const t=this.time;
      for(const p of duel.projectiles) projectile(c,p,this.palettes[p.owner],front,t,duel.fighters[p.owner]);
      for(const f of duel.fighters) {
        if(f.id==='scarlett7' && f.pose!=='ko') {
          const charging=f.pose==='special'||f.pose==='ultimate';
          atom(c,f.x,f.y-43,charging?53:39,t,front,this.colors[f.side]);
        }
        if(front && f.pose==='guard') shield(c,f,t,this.colors[f.side]);
      }
      for(const e of this.items) {
        if(e.front!==front) continue;
        const {color,age:a,dx,dy}=e, k=a/e.life, fade=1-k;
        c.save();
        c.translate(round(e.x),round(e.y));
        c.globalAlpha*=min(1,fade*2.2);
        switch(e.type) {
          case 'echo':
            c.scale(e.face,1);
            if(e.id===duel.fighters[0].id && e.id===duel.fighters[1].id && e.owner===1)
              c.filter='hue-rotate(140deg)';
            c.globalAlpha*=.32*fade;
            drawFighter(c,e.id,e.pose,t-a,e.progress);
            for(let i=0;i<4;i++) box(c,-25-i*4,-61+i*12,32,2,color);
            break;
          case 'case': {
            const u=dx*a, v=min(303-e.y,a*dy+.22*a*a);
            line(c,u,v,u+3*cos(a),v+3*sin(a),color,2);
            box(c,u,v,2,1,white);
            break;
          }
          case 'spark': {
            const x=a*dx*(1-.25*k), y=a*dy+e.gravity*a*a*.5;
            line(c,x,y,x-dx*fade*1.9,y-(dy+a*e.gravity)*fade*1.9,color,e.size);
            if(e.size>1) box(c,x,y,1,1,white);
            break;
          }
          case 'dust':
            c.globalAlpha*=.62*fade;
            oval(c,dx*a,dy*a,4+3*k,2+3*k,color);
            box(c,dx*a+dx*3,dy*a-5,2,2,white);
            break;
          case 'arc': {
            const f=duel.fighters[e.owner];
            // Follow the weapon during lunges, even after it leaves the starting position.
            c.translate(round(f.x-e.x),round(f.y-e.foot));
            slash(c,e,k);
            break;
          }
          case 'link':
            c.globalAlpha*=.7*fade;
            box(c,0,-1,e.width,2,ice);
            for(let i=0;i<9;i++) {
              const x=e.width*((i*.37+k)%1);
              box(c,x,(i-4)*4,Math.sign(e.width)*min(24,abs(x)),1,color);
            }
            break;
          case 'warp':
            glow(c,0,0,18,50,color);
            for(let i=-3;i<=3;i++) {
              const h=(46-abs(i)*6)*fade;
              box(c,i*(2+3*k),-h+4*sin(i+t),i?2:4,h*2,i?color:white);
            }
            break;
          case 'cast': {
            const f=duel.fighters[e.owner], r=(e.ultra?72:46)*fade+4;
            c.translate(round(f.x-e.x),round(f.y-e.y)-42);
            glow(c,0,0,39,50,color);
            arc(c,0,39,50-22*k,9,color,a*.28,4.9,2);
            for(let j=0;j<(e.ultra?12:6);j++) {
              const b=j*2.4+.06*a;
              shard(c,r*cos(b),r*sin(b),17*cos(b),17*sin(b),j%2?1:2,j%3?color:white);
            }
            if(e.ultra) {
              arc(c,0,0,r,r,color,0,TAU,2);
              arc(c,0,0,r+6,r+6,white,t*.28,2.1);
            }
            if(f.id==='sample'||f.id==='nikolaos') reticle(c,r+8,color);
            if(f.id==='singer') for(let i=0;i<4;i++) note(c,r*cos(i*1.57+a*.1),r*sin(i*1.57+a*.1),white);
            break;
          }
          case 'heal':
            for(let i=-1;i<=1;i++) {
              const x=i*23,y=-a*2-8*sin(i*4);
              box(c,x-4,y-1,9,3,color);
              box(c,x-1,y-4,3,9,color);
              box(c,x-1,y-1,3,3,white);
            }
            break;
          case 'flash': {
            const r=e.radius*(.45+.75*k);
            glow(c,0,0,r*1.36,r*1.36,color);
            arc(c,0,0,r,r,color,.52,1.9,2);
            arc(c,0,0,r,r,color,3.69,1.9,2);
            const w=e.radius*fade;
            for(let i=0;i<8;i++) {
              const b=i*PI/4+.32, len=w*(i%2?.52:1);
              shard(c,0,0,cos(b)*len,sin(b)*len,round(w*.25),i%2?color:white);
            }
            if(k<.45) oval(c,0,0,w*.24,w*.24,white);
            break;
          }
        }
        c.restore();
      }
    }
  }
  window.BattleFX=BattleFX;
})();
