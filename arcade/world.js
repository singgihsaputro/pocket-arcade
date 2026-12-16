const cream='#fff5dc',dark='#201830',orange='#ff731c',gold='#ffbe12',pink='#ff4774',aqua='#44faff';
const schemes=[
 ['#6846db','#fa86ae','#ffcb7b','#fb8d6b'],['#09092e','#302278','#7845be','#191648'],
 ['#067b89','#21c3ad','#b0f982','#0baa88'],['#180c45','#4f28a5','#dc518e','#342071'],
 ['#47238f','#ac54d7','#ff81ac','#6136bc'],['#188dce','#56deed','#fff2a9','#87d341']
];
function sky(c,w,h,id,t,hero=false){
 let pal=schemes[id],g=c.createLinearGradient(0,0,0,h);
 pal.forEach((col,i)=>g.addColorStop([0,.34,.66,1][i],col));
 c.fillStyle=g;c.fillRect(0,0,w,h);
 let x=w*(hero?.71:.49),y=h*(hero?.43:.235),r=Math.min(w,h);
 function disc(a,b,R,color){c.fillStyle=color;c.beginPath();c.arc(a,b,R,0,TAU);c.fill()}
 let glow=c.createRadialGradient(x,y,1,x,y,r*.72);glow.addColorStop(0,id===0?'#ffed9e':'#fff3eb55');glow.addColorStop(1,'#ffffff00');disc(x,y,r*.72,glow);
 if(id===0||id===5){
  disc(x,y,r*.205,'#fffec324');disc(x,y,r*.16,'#fffec344');disc(x,y,r*.124,'#fff7bb');
  for(let i=0;i<13;i++){
   let a=((i*173.72+t*4*(1+i%3))%(w+300))-150,b=h*(.07+(i*31%31.6)/106),d=r*(.028+i%4*.008);
   c.fillStyle='#ffefda80';c.beginPath();c.roundRect(a,b,d*4,d*.36,d);c.fill();
   disc(a+d*1.2,b,d*.42,'#ffefda66');disc(a+d*2,b,d*.62,'#ffefda88')
  }
  for(let j=0;j<3;j++){
   let base=h*((hero?.68:.38)+.09*j),step=r*(.32+j*.1);
   for(let i=-2;i<w/step+3;i++){
    let mid=i*step-(t*(4+j*6)%step)+j*41,top=base-r*(.13+.15*abs(sin(i*24+j*4)));
    c.fillStyle=['#be6caa','#9357a0','#593c86'][j];c.beginPath();c.moveTo(mid-step,base);c.lineTo(mid,top);c.lineTo(mid+step,base);c.lineTo(mid+step,h);c.lineTo(mid-step,h);c.fill();
    c.fillStyle='#ffbac333';c.beginPath();c.moveTo(mid,top);c.lineTo(mid+step,base);c.lineTo(mid+step*.24,base);c.fill()
   }
  }
 }
 for(let i=0;i<95;i++){
  let a=(i*137.355%101)/101*w,b=((i*47.09+t*(id===1?18:1))%113)/113*h;
  let s=(1+sin(i+t*3)*.5)*r*.0023;
  if(i%6===0){c.fillStyle='#fffccbba';c.fillRect(a-s*3,b-s*.4,s*6,s*.8);c.fillRect(a-s*.4,b-s*3,s*.8,s*6)}
  else disc(a,b,s,'#fffadfa6')
 }
}
function eyes(dx,y,z,size,blink=false){
 for(let i of [-1,1]){
  orb(dx*i,y,z,size,blink?size*.23:size*1.32,size*.64,dark);
  if(!blink)flat('low',dx*i-size*.13,y+size*.28,z+size*.29,size*.34,size*.34,size*.16,'#ffffff')
 }
}
function fox(t,air=false){
 let step=sin(t*13),hop=air?.14:abs(step)*.102;
 const fur='#ff7820',rust='#d34915',boot='#45233a';
 group(0,.85+hop,-.58,sin(t*6)*.23,.72+sin(t*8)*.19,0,1,()=>{
  soft(0,0,-.53,.72,.73,1.5,rust);soft(0,0,-1.22,.68,.67,.68,cream);soft(0,0,-1.51,.39,.4,.34,cream)
 });
 soft(0,.87+hop,0,1.18,1.02,1.55,fur);soft(0,.81+hop,.53,1.05,.88,.64,cream);
 for(let i of [-1,1])for(let k of [-1,1]){
  let f=air?k*.74:i*k*step*.8;
  group(i*.39,.72+hop,k*.46,0,-f,0,1,()=>{
   soft(0,-.19,0,.38,.58,.4,fur);soft(0,-.55,.06,.37,.36,.48,boot)
  })
 }
 group(0,1.65+hop,.55,sin(t*2)*.105,-.04+sin(t*6)*.055,step*.035,1,()=>{
  for(let i of [-1,1]){
   group(i*.63,.64,0,0,0,-i*.29,1,()=>{
    shape('cone',0,.18,0,.806,1.13,.72,boot);shape('cone',0,.047,.07,.83,.94,.68,fur);shape('cone',0,.066,.24,.49,.67,.41,'#ffaf8e')
   })
  }
  soft(0,0,0,1.93,1.48,1.44,fur);
  for(let i of [-1,1]){
   soft(i*.54,-.39,.49,1,.58,.6,cream,0,0,i*.19);
   orb(i*.7,-.21,.774,.23,.09,.035,'#ff9370');
   soft(i*.43,.37,.71,.22,.085,.05,'#8c3b26',0,0,i*.19)
  }
  eyes(.42,.026,.727,.218,cos(t*2.35)<-.988);
  soft(0,-.29,.79,.62,.43,.47,cream);soft(0,-.15,1.009,.322,.205,.177,dark);
  orb(0,-.441,1,.17,.13,.08,'#f0617e')
 });
 soft(0,1.139+hop,.49,1.46,.32,1.28,'#00babb');
 soft(.63,1.15+hop,-.52,.35,.17,1.38,'#19e3cb',-.25,.18,step*.2)
}
function pine(x,y,z,k,c){
 box(x,y+.47*k,z,.29*k,1.18*k,.29*k,'#7c3952');
 shape('cone',x,y+1.31*k,z,1.65*k,2.1*k,1.65*k,c);
 shape('cone',x,y+2*k,z,1.3*k,2.08*k,1.3*k,c)
}
function coin(x,y,z,t,k=1){
 group(x,y,z,t,.04,.1,k,()=>{
  shape('drum',0,0,0,.76,.18,.76,gold,0,PI/2);
  for(let i of [-1,1]){
   shape('drum',0,0,i*.1,.59,.04,.59,'#ff9307',0,PI/2);
   box(0,0,i*.141,.257,.257,.056,'#fff892',0,0,.785)
  }
 })
}
function forest(s,t){
 let travel=s.dist;
 flat('box',0,-.8,-24,8.15,.71,59,'#d67b59');
 for(let j=-1;j<13;j++){
  let z=-(j*4+2)+travel%4,n=j+Math.floor(travel/4);
  if(z>5)continue;
  flat('box',0,-.37,z,8,.7,4.23,n%2?'#df805e':'#ee9268');
  for(let i of [-1,1]){
   flat('box',1.225*i,.012,z,.055,.018,2.52,'#ffd199');
   flat('box',i*4,-.02,z,.33,.18,4.2,n%2?'#ffcc80':'#fff5bf');
   flat('box',i*9,-.2,z,9.8,.47,4.4,'#ad525d');
   let k=1.19+.64*cos(n*81+i);
   pine(i*(5.5+.52*sin(n)),0,z,k,n%2?'#2b666a':'#34476d');
   pine(i*8.4,0,z-1.69,2.77-k*.32,'#553674');
   low(i*4.81,.23,z+1,1.34,.89,1.6,n%2?'#ff9250':'#fa5266')
  }
 }
 flat('orb',s.x,.043,0,1.55,.05,1.85,'#a45250');
 group(s.x,s.y,0,PI+s.roll*.7,0,s.roll,.78,()=>fox(t,s.y>.01));
 for(let o of s.items){
  let z=s.dist-o.z;
  if(z< -50)continue;
  if(o.k==='coin')coin(o.x,.98+.09*sin(t*4+z),z,t*3+z*.07);
  else if(o.k==='rock')low(o.x,.6,z,2.05,1.75,1.55,'#604a75',.3);
  else{
   shape('drum',o.x,.48,z,.97,2.25,.97,'#833c38',0,0,PI/2);
   for(let i of [-1,1])shape('drum',o.x+i*.8,.48,z,1,.174,1,'#ffc45b',0,0,PI/2);
   box(o.x,.56,z+.497,.56,.106,.07,cream,0,0,.44)
  }
 }
 for(let p of s.parts)low(p.x,p.y,p.z,.14,.14,.14,gold,t)
}
function apple(x,y,z,k){
 group(x,y,z,0,0,0,k,()=>{
  for(let i of [-1,1])orb(.17*i,0,0,.76,.96,.9,'#ff2445',0,0,-i*.25);
  box(0,.53,0,.09,.43,.09,'#642036',0,0,.26);orb(.19,.62,0,.46,.19,.23,'#9ced19',0,0,.46)
 })
}
function snakeFace(t){
 soft(0,0,0,1.55,1.38,1.57,'#9bef26');
 soft(0,-.22,.47,1.46,.81,1.03,'#e6ff88');
 for(let i of [-1,1]){
  orb(i*.45,.27,.54,.52,.57,.56,cream);
  orb(i*.236,-.042,.98,.086,.074,.05,'#386537')
 }
 eyes(.44,.27,.78,.236);soft(0,-.413,1.11,.23,.1,.56,pink,0,.18*sin(t*8))
}
function ship(t){
 for(let i of [-1,1]){
  soft(i*.74,0,.33,.78,.23,2.13,'#5578ff',i*.91);
  soft(i*1.24,.065,.78,.29,.32,1.28,cream,0,-.08);
  soft(i*1.24,.07,.31,.3,.33,.33,pink);
  soft(i*.46,.06,.54,.49,.58,1.43,'#464699');
  flat('orb',i*.46,.08,1.54,.25,.28,.75+sin(t*34)*.23,aqua);
  flat('orb',i*.46,.08,1.42,.36,.4,.54,'#4596ff')
 }
 soft(0,0,-.29,.83,.58,2.66,cream);soft(0,.27,-.4,.64,.53,1.3,'#1256bc',0,-.16);
 orb(0,.38,-.49,.53,.39,1.07,'#16d5ff',0,-.16);soft(0,.33,.66,.33,.39,.78,pink)
}
function mole(t,golden=false){
 let fur=golden?gold:'#995439';
 soft(0,0,0,1.64,1.69,1.44,fur);
 for(let i of [-1,1]){
  orb(i*.68,.5,0,.45,.5,.48,fur);orb(i*.69,.5,.16,.3,.33,.22,'#ff967b');
  soft(i*.67,-.51,.69,.42,.39,.5,'#f9b58a');orb(i*.55,.04,.699,.22,.107,.076,'#ff7465')
 }
 orb(0,-.14,.61,1.05,.68,.53,'#ffcc93');eyes(.344,.195,.733,.157,cos(t*3)>.988);
 soft(0,.006,.9,.42,.27,.25,dark);box(0,-.31,.873,.23,.185,.09,cream);
 if(golden)for(let i=-1;i<=1;i++)shape('cone',i*.34,.97,0,.45,.72,.49,'#fff17d',0,0,-i*.38)
}
function token(id,t){
 let c=[pink,'#51d6fc',gold,'#b984ff','#65e880','#ff7e2c','#3756ff','#ec4796'][id];
 if(id===0)apple(0,0,0,1);
 if(id===1)shape('gem',0,0,0,1.36,1.5,1.27,c,t);
 if(id===2)coin(0,0,0,.34,1.46);
 if(id===3)for(let i of [-1,1])soft(i*.2,0,0,.67,1.19,.52,c,0,0,-i*.69);
 if(id===4)for(let i=0;i<3;i++)orb(.34*sin(i*TAU/3),.34*cos(i*TAU/3),0,.69,.69,.69,c);
 if(id===5)soft(0,0,0,1.06,1.06,1.06,c,t,.44);
 if(id===6){orb(0,0,0,1,1,1,c);flat('orb',0,0,0,1.56,.1,1.46,aqua,0,.24,.31)}
 if(id===7){for(let i=0;i<5;i++)orb(.379*sin(i*TAU/5),.379*cos(i*TAU/5),0,.553,.553,.553,c);orb(0,0,.2,.57,.57,.57,gold)}
}
function card(f,id,t,selected,matched){
 group(0,.09+sin(f*PI)*.9,0,0,0,(1-f)*PI,1,()=>{
  box(0,0,0,1.88,.231,2.08,matched?'#66ffcb':selected?gold:cream);
  box(0,-.12,0,1.68,.061,1.88,'#753df3');
  box(0,-.17,0,.8,.06,.8,'#c58aff',.785);
  box(0,-.21,0,.47,.06,.47,'#7540fb',.785);
  if(f>.38)group(0,.38,0,0,-PI/2,0,1,()=>token(id,t))
 })
}

const candy=['#ff355b','#ff7c21','#ffca1c','#60e956','#37dfff','#974eff'];
function feature(id,t,ar,ox=.69,oy=.5,scale=1){
 if(games[id].poster)return games[id].poster(t,ar,ox,oy,scale);
 let spin=sin(t*1.18),hop=.085*sin(t*3);
 camera(ar,4.66/scale,.13,0,1.36,ox,oy,.085);
 if(id===0){
  for(let i=-6;i<=6;i++){
   pine(i*3.22,-2,-5-abs(i%3),1.16+.53*sin(i*3.9),i%2?'#50347d':'#364378');
   low(i*2,-1,-3,3.7,3.1,3,i%2?'#e64d64':'#ff9654')
  }
  low(0,-1.25,0,17,2.4,7,'#fb9155');flat('orb',0,-.022,0,3.01,.086,1.55,'#bb5351');
  group(-.14,.18+hop,0,-.73+.136*spin,.02,-.07,1.04,()=>fox(t*.69,true));
  coin(-1.81,1.28-hop,.7,t*2,1.18);coin(1.67,2.72+hop,-.32,-t*2.3,1.07);
  coin(1.82,.81-hop,1.03,t*2.1,.81)
 }
 if(id===1){
  orb(1.47,2.27,-4,3.4,3.4,3.4,'#fc7195');flat('orb',1.47,2.27,-4,6.46,.123,6.46,'#ffb66e',.02,.16,.33);
  group(0,1.37+hop,0,0,.94,.48+spin*.26,1.04,()=>ship(t));
  low(-1.65,2.53,-1,1.35,1.1,1.16,'#87649e',t);low(1.66,.36,.39,.84,.81,.82,'#795387',t)
 }
 if(id===2){
  for(let j=0;j<11;j++)orb(-1.3+j*.27,1.15+sin(j*.579+t)*.42,-.92,.77,.88,.9,j%2?'#99e427':'#55bb33');
  group(.3,1.52+hop,0,-.49,-.08,.12*spin,1.36,()=>snakeFace(t));
  apple(-1.44,1.21-hop,.59,1.13)
 }
 if(id===3){
  group(0,1.41,0,-.48+spin*.21,.29,-.2,1,()=>{
   for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)if(i!==-1||j!==3)soft(i*1.31,1.38-j*.59,0,1.25,.53,.69,candy[j]);
   soft(0,-1.31,.17,2.99,.36,.83,'#19caff');orb(-.84,-.76+.88*abs(sin(t*3)),1,.75,.75,.75,cream)
  })
 }
 if(id===4)for(let j of [-1,0,1])group(j*1.08,1.4+hop-j*j*.13,1-abs(j)*.84,-j*.28,1.22,-j*.31+spin*.084,1.24,()=>card(j===-1?0:1,j===0?3:1,t,false,false));
 if(id===5){
  low(0,-.87,0,12,2.65,8,'#8ad841');orb(0,.4,0,3.43,.54,2.4,'#884636');
  group(0,1.41+hop,0,-.31+spin*.21,0,.09,1.38,()=>mole(t,true));
  for(let i of [-1,1])group(i*1.62,.93+hop*i,.93,0,0,t*.4,.53,()=>token(7,t))
 }
}
const wx=x=>(x-160)/20,wz=y=>(y-127)/20;
function board(id,s,t,ar){
 let snake=id===2,stars=id===1,pairs=id===4,moles=id===5;
 let width=pairs?10.1:moles?14.78:17.37, pitch=stars?1.29:snake?1.01:moles?.78:pairs?1.14:1.18;
 camera(ar,Math.max(width/ar,pairs?11.37:moles?10.42:13.52),pitch,0,0,.5,moles?.556:.543);
 if(stars){
  orb(3,-4,-5,4.43,4.43,4.43,'#7545ac');flat('orb',3,-4,-5,7,.103,6,'#b065da',0,-.89,.3);
  for(let i=0;i<46;i++)flat('low',(i*57.63)%16-8,-2,(i*12.89+t*7)%16-8,.044,.04,.28,'#9d92fa');
  for(let r of s.rocks){
   let d=r.r*.11;low(wx(r.x),0,wz(r.y),d,d,d,r.f>0?cream:'#cc917c',t+r.x*.004,t*.6);
   low(wx(r.x)+.19*d,.34*d,wz(r.y),d*.44,d*.31,d*.46,'#895576',t)
  }
  for(let o of s.ufos){let x=wx(o.x),z=wz(o.y);soft(x,0,z,1.25,.4,.7,pink);orb(x,.23,z,.65,.6,.65,aqua)}
  for(let p of s.shots)flat('orb',wx(p.x),0,wz(p.y),.158,.16,.69,aqua);
  for(let p of s.pells)flat('orb',wx(p.x),.18,wz(p.y),.34,.34,.34,'#ff591f');
  if(s.inv<=0||sin(t*29)>0)group(wx(s.x),0,wz(s.y),0,0,s.bank||0,.509,()=>ship(t));
  if(s.flash>0)for(let i=0;i<38;i++){let r=(.3-s.flash)*35;flat('orb',wx(s.x)+r*sin(i),0,wz(s.y)+r*cos(i),.4,.3,.4,aqua)}
 }else if(snake){
  box(0,-.58,0,16.61,1.02,11.84,'#285461');
  for(let j=0;j<14;j++)for(let i=0;i<20;i++){
   flat('tile',(i-9.5)*.8,-.121,(j-6.5)*.8,.801,.24,.801,(i+j)%2?'#82c846':'#91d650')
  }
  const X=i=>(i-9.5)*.8,Z=i=>(i-6.5)*.8;
  apple(X(s.food.x),.42+sin(t*6)*.055,Z(s.food.y),.72);
  if(s.gem)shape('gem',X(s.gem.x),.55,Z(s.gem.y),.9,1.04,.89,aqua,t*3);
  for(let i=s.sn.length-1;i>=0;i--){
   let p=s.sn[i],q=s.sn[i+1]||s.tail||p,u=cl(s.acc/s.step,0,1);
   let x=X(q.x+(p.x-q.x)*u),z=Z(q.y+(p.y-q.y)*u);
   if(i)soft(x,.31,z,.84,.65,.84,i%2?'#6641d6':'#8d5fff');
   else group(x,.46,z,Math.atan2(s.dir[0],s.dir[1]),-.4,0,.63,()=>snakeFace(t))
  }
 }else if(id===3){
  box(0,-.42,0,16.58,.6,11.88,'#473587');flat('box',0,-.202,0,16.06,.2,11.44,'#241b51');
  for(let i=-7;i<=7;i++)flat('box',i,-.09,0,.019,.02,11.37,'#3e3373');
  for(let i=-5;i<=5;i++)flat('box',0,-.09,i,15.98,.02,.019,'#3e3373');
  for(let i of [-1,1])flat('box',8.12*i,-.065,0,.094,.086,11.24,'#6bb8ff');
  for(let b of s.bricks)if(b.hp>0)soft(wx(b.x+15),.18,wz(b.y+5),1.51,.48,.509,b.hp===2?cream:candy[b.r]);
  let x=wx(s.px+s.pw/2);
  soft(x,.18,wz(223),s.pw/20,.42,.478,'#31ccff');
  for(let i of [-1,1])soft(x+i*1.05,.18,wz(223),.32,.44,.5,pink);
  for(let i=1;i<=8&&!s.stuck;i++)flat('low',wx(s.bx-i*s.vx*.008),.182,wz(s.by-i*s.vy*.008),.232-i*.023,.2,.232-i*.023,'#ffd683');
  orb(wx(s.bx),.205,wz(s.by),.39,.39,.39,'#ffffef')
 }else if(pairs){
  box(0,-.39,0,9.57,.62,10.34,'#58318b');
  s.cards.forEach((p,i)=>group((i%4-1.5)*2.22,0,((i>>2)-1.5)*2.43,0,0,0,1,()=>card(p.f,p.id,t,i===s.cx+4*s.cy,p.m)))
 }else if(moles){
  box(0,-.64,0,14.09,1.02,11.03,'#975239');box(0,-.26,0,14.17,.49,11.12,'#9ad541');
  for(let j=0;j<25;j++)low((j*57%13)-6,.072,(j*31%10)-4.5,.24,.18,.22,j%2?cream:gold);
  s.m.forEach((p,i)=>{
   let x=wx(HOLES[i].x),z=(Math.floor(i/3)-1)*3.37;
   orb(x,.07,z,3.19,.36,2.64,s.cx+s.cy*3===i?gold:'#b47134');flat('orb',x,.147,z,2.69,.4,2.14,'#432a3b');
   if(p.h>.01)group(x,.23+.96*p.h,z,.16*sin(t+i),-.34,0,p.h*1.16,()=>{
    if(p.k==='b'){orb(0,0,0,1.59,1.59,1.59,dark);for(let j of [-1,1])flat('box',0,.24,.78,.206,.93,.16,pink,0,-.29,j*.77)}
    else mole(t+i,p.k==='g')
   })
  })
 }
 if(s.parts)for(let p of s.parts)low(wx(p.x),.53+p.l,wz(p.y),.15,.18,.15,p.c,t*7,t*3)
}
function scene(id,s,t,ar){
 if(games[id].render)return games[id].render(s,t,ar);
 if(id===0){
  let span=Math.max(6.74,7.14/ar);
  camera(ar,span,ar<1?.46:.35,0,1.73,.5,.529,ar<1?.097:.134,[13,37,248,150,139]);
  forest(s,t)
 }else board(id,s,t,ar)
}
// Screen-space picking uses the same camera as the rendered board.
function pickCell(id,u,v){
 let n=id===4?4:3,d=Infinity,result=-1;
 for(let i=0;i<n*n;i++){
  let [x,y]=id===4?project((i%4-1.5)*2.22,.19,((i>>2)-1.5)*2.43):project(wx(HOLES[i].x),.81,(Math.floor(i/3)-1)*3.37);
  let r=Math.hypot((x-u)*aspect,y-v)/zoom;
  if(r<d&&r<(n===4?1.37:1.93)){result=i;d=r}
 }
 return result
}
