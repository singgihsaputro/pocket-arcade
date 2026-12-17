// Sports collection. Aim with a drag or adjust the dotted guides on the D-pad.
function guide(x,z,angle,len,c=cream){
 for(let i=1;i<=9;i++)disk(x+cos(angle)*len*i/9,z+sin(angle)*len*i/9,.062,c,.33)
}
function flag(x,z){
 box(x,1.29,z,.09,2.58,.09,cream);soft(x+.54,2.13,z,1.16,.78,.13,pink)
}
addCart({
 name:'Tiny Putt',category:'Olahraga',genre:T('Mini golf','Golf mini'),palette:garden,scale:.75,
 hint:T('Arrows set the angle and power. A to putt, or drag toward the target and let go. Finish 5 holes.','Panah mengatur sudut dan tenaga. A untuk memukul, atau seret ke tujuan dan lepas. Selesaikan 5 lubang.'),
 cover(){displayModel(1.16,()=>{drum(0,-.77,0,1.51,.48,'#55c838');disk(.35,0,.46,dark,-.51);flag(.35,0);orb(-.64,-.07,.55,.94,.94,.94,cream)},.11)},
 holes:[
  [-4,3,4,-2,[]],[-5,3,5,-3,[[0,1,.65,7]]],
  [-5,0,5,0,[[-2,-2,.78,5.47],[2,2,.78,5.47]]],
  [0,3,0,-3.5,[[0,0,7,.74],[5,-2,.58,3]]],
  [-5,-3,5,3,[[-3,1,.65,7],[0,-1,.65,7],[3,1,.65,7]]]
 ],
 start(s){s.hole=0;s.shots=0;this.setup(s)},
 setup(s){
  [s.x,s.z,s.gx,s.gz,s.walls]=this.holes[s.hole];s.vx=s.vz=0;s.moving=false;s.power=7.6;
  s.dir=Math.atan2(s.gz-s.z,s.gx-s.x)
 },
 act(s,k){
  if(k!=='a'||s.moving)return;
  s.vx=s.power*cos(s.dir);s.vz=s.power*sin(s.dir);s.shots++;s.moving=true;sfx('pad')
 },
 dragAt(s,x,z){if(!s.moving){s.dir=Math.atan2(z-s.z,x-s.x);s.power=cl(sqrt(dist(x-s.x,z-s.z)*7.3),2,12)}},
 release(s){this.act(s,'a')},
 tick(s,d,k){
  if(!s.moving){s.dir+=axis(k)*1.8*d;s.power=cl(s.power-vertical(k)*5*d,2,12);return}
  s.x+=s.vx*d;s.z+=s.vz*d;
  for(let [x,z,w,h] of s.walls){
   let u=.275+w/2-abs(s.x-x),v=.275+h/2-abs(s.z-z);
   if(u<=0||v<=0)continue;
   if(u<v){s.x+=Math.sign(s.x-x)*u;s.vx*=-.82}else{s.z+=Math.sign(s.z-z)*v;s.vz*=-.82}sfx('tick')
  }
  if(abs(s.x)>6.56){s.x=cl(s.x,-6.56,6.56);s.vx*=-.86;sfx('tick')}
  if(abs(s.z)>4.66){s.z=cl(s.z,-4.66,4.66);s.vz*=-.86;sfx('tick')}
  let speed=dist(s.vx,s.vz),f=Math.max(0,1-3.55*d/(speed||1));s.vx*=f;s.vz*=f;
  if(dist(s.x-s.gx,s.z-s.gz)<.54&&speed<7){
   reward(s,Math.max(50,380-14*s.shots),s.gx,s.gz,gold,'level');
   if(++s.hole===5)won(s);else this.setup(s)
  }else if(speed<.12){s.moving=false;s.dir=Math.atan2(s.gz-s.z,s.gx-s.x)}
  if(!s.moving&&s.shots>=30)s.over=true
 },
 stats:s=>T('Hole ','Lubang ')+Math.min(5,s.hole+1)+'/5 · '+(30-s.shots)+T(' shots',' pukulan'),
 paint(s,t){
  table(14,10.15,'#3ca967','#ffd78e');
  for(let i=-3;i<=3;i++)flat('box',i*2,.016,0,.99,.02,9.81,'#4cbd71');
  for(let [x,z,w,h] of s.walls)box(x,.3,z,w,.64,h,'#ffb54c');
  disk(s.gx,s.gz,.56,ink,.07);flag(s.gx,s.gz);
  if(!s.moving)guide(s.x,s.z,s.dir,s.power*.33);
  shadow(s.x,s.z,.72);orb(s.x,.32,s.z,.56,.56,.56,cream)
 }
});
function basketBall(x,y,z,k=1){
 group(x,y,z,.29,.3,0,k,()=>{
  orb(0,0,0,1,1,1,orange);
  for(let f of [0,PI/2])group(0,0,0,0,f,0,1,()=>ring(0,0,.503,ink,0,16,.036))
 })
}
addCart({
 name:'Hoop Arc',category:'Olahraga',genre:T('Basketball','Basket'),palette:sunset,pitch:PI/2,
 hint:T('Aim the dotted arc with the arrows or drag up. Press A or let go to shoot. Score 5 of 10.','Arahkan lintasan bertitik dengan panah atau seret ke atas. Tekan A atau lepas untuk melempar. Cetak 5 dari 10.'),
 cover(t){basketBall(-.4,.19+.21*sin(t*4),0,2.19);ring(.39,0,1.31,rose,-.82,24,.18)},
 start(s){s.made=0;s.tries=0;s.dx=6.95;s.dy=11.9;this.reset(s)},
 reset(s){s.x=-5;s.z=3.71;s.air=false;s.scored=false;s.gx=ri(19,49)/10;s.gz=rnd(-1.39,.36)},
 act(s,k){if(k==='a'&&!s.air){s.air=true;s.tries++;s.vx=s.dx;s.vz=-s.dy;sfx('jump')}},
 dragAt(s,x,z){if(s.air)return;s.dx=cl((x+5)*.86,4,10.8);s.dy=cl(8.15+(3.71-z)*.79,9.3,13.61)},
 release(s){this.act(s,'a')},
 tick(s,d,k){
  if(!s.air){s.dx=cl(s.dx+axis(k)*d*4,4,10.8);s.dy=cl(s.dy-vertical(k)*d*3,9.3,13.61);return}
  let prev=s.z;s.x+=s.vx*d;s.vz+=12*d;s.z+=s.vz*d;
  if(s.x>s.gx+1&&s.x<s.gx+1.36&&s.z>s.gz-2.3&&s.z<s.gz&&s.vx>0){s.vx*=-.66;sfx('pad')}
  if(prev<s.gz&&s.z>=s.gz&&abs(s.x-s.gx)<.76&&!s.scored){
   s.made++;s.scored=true;reward(s,100,s.x,s.z,mint,'bonus')
  }
  if(s.z>5.34||s.x>8){
   if(s.tries===10){s.over=true;s.win=s.made>=5}else this.reset(s)
  }
 },
 stats:s=>s.made+T(' in · ',' masuk · ')+(10-s.tries)+T(' balls',' bola'),
 paint(s,t){
  for(let i=-8;i<=8;i++){let h=2+sin(i*3.56);box(i,-.84,5-h/2,.98,1,h,'#643660')}
  box(0,0,4.52,15,.41,.48,'#ffb85f');
  box(s.gx+1.49,.1,(s.gz+4.5)/2,.21,.44,4.5-s.gz,ink);
  box(s.gx+1.32,.55,s.gz-1,.22,.71,2.43,cream);
  for(let j=-2;j<=2;j++)bar(s.gx+.46*j,s.gz,s.gx+.29*j,s.gz+1,.057,cream,.43);
  box(s.gx,.66,s.gz,2.31,.19,.18,pink);
  if(!s.air)for(let j=1;j<=16;j++){let u=j*.106;disk(s.x+s.dx*u,s.z-s.dy*u+6*u*u,.066,cream,.73)}
  basketBall(s.x,.93,s.z,.86)
 }
});

function pin(x,z,k=1,fall=0){
 group(x,.08,z,0,fall,0,k,()=>{
  orb(0,.42,0,.51,.85,.51,cream);orb(0,.89,0,.31,.54,.31,cream);drum(0,.77,0,.145,.14,rose)
 })
}
addCart({
 name:'Roll Club',genre:T('Bowling','Boling'),scale:.75,category:'Olahraga',palette:candySky,pitch:.99,
 hint:T('← → picks the spot, ↑ ↓ sets the angle. Press A or tap the lane. Two rolls per frame.','← → memilih posisi, ↑ ↓ mengatur arah. Tekan A atau ketuk lintasan. Dua lemparan per ronde.'),
 cover(){group(0,-.63,0,0,.45,0,1.42,()=>{for(let j of [-1,0,1])pin(j*.61,-.4,1.38);orb(-.23,.46,.59,1.28,1.28,1.28,violet)})},
 start(s){s.frame=1;s.tries=0;s.x=0;s.aim=0;this.reset(s)},
 reset(s){
  s.z=4.33;s.air=false;s.rest=0;
  if(!s.tries){
   s.pins=[];for(let j=0;j<4;j++)for(let i=0;i<=j;i++)s.pins.push({x:(i-j/2)*1.06,z:-1.56-j*.99,vx:0,vz:0,fall:0})
  }else s.pins=s.pins.filter(p=>!p.down)
 },
 tapAt(s,x,z){if(!s.air){s.aim=cl((x-s.x)/Math.max(1,4.33-z),-.47,.47);this.act(s,'a')}},
 act(s,k){if(k==='a'&&!s.air){s.air=true;s.ball=s.x;s.tries++;sfx('pad')}},
 tick(s,d,k){
  if(!s.air){s.x=cl(s.x+axis(k)*4*d,-2.51,2.51);s.aim=cl(s.aim-vertical(k)*.49*d,-.47,.47);return}
  s.z-=d*9.6;s.ball+=d*9.6*s.aim;
  for(let p of s.pins){
   if(!p.down){
    let hit=dist(p.x-s.ball,p.z-s.z)<.877?{x:s.ball}:s.pins.find(q=>q.down&&dist(p.x-q.x,p.z-q.z)<.76);
    if(hit){p.down=true;p.vx=(p.x-hit.x)*6;p.vz=-rnd(4,7);s.score+=10;sfx('tick')}
   }
   if(p.down){p.x+=p.vx*d;p.z+=p.vz*d;p.fall=Math.max(-1.5,p.fall-d*5)}
  }
  if(s.z< -10){
   if(s.pins.every(p=>p.down)||s.tries===2){
    if(s.pins.every(p=>p.down))reward(s,s.tries===1?70:25,0,-3,gold,'bonus');
    s.frame++;s.tries=0
   }
   if(s.frame>5){s.over=true;s.win=s.score>=400}else this.reset(s)
  }
 },
 stats:s=>T('Frame ','Ronde ')+Math.min(s.frame,5)+'/5 · '+s.tries+'/2',
 paint(s,t){
  table(6.34,11.47,'#e59a58',ink);
  for(let i=-3;i<=3;i++)bar(i,-5.61,i,5.61,.04,'#cc7a48',.05);
  for(let i of [-1,1])box(3.45*i,.3,0,.46,.77,11.6,violet);
  for(let p of s.pins)if(p.z> -6)pin(p.x,p.z,1.22,p.fall);
  let x=s.air?s.ball:s.x;
  if(!s.air)guide(x,s.z,Math.atan2(-1,s.aim),6.2,ink);
  if(s.z> -6)orb(x,.59,s.z,1.13,1.13,1.13,violet)
 }
});

function football(x,y,z,k){
 orb(x,y,z,k,k,k,cream);low(x,y+k*.47,z,k*.35,k*.11,k*.35,ink);
 for(let i=0;i<5;i++)low(x+.39*k*sin(i*TAU/5),y+.25*k,z+.39*k*cos(i*TAU/5),k*.25,k*.24,k*.25,ink)
}
addCart({
 name:'Goal Rush',category:'Olahraga',genre:T('Goalkeeper','Kiper'),palette:garden,
 hint:T('Guard the bottom goal. Move the gloves with ← → or drag. Press A to reach wider.','Jaga gawang bawah. Gerakkan sarung tangan dengan ← → atau seret. Tekan A untuk menjangkau lebih lebar.'),
 cover(t){displayModel(1,()=>football(0,0,0,2.77),1)},
 start(s){s.x=0;s.dive=0;s.cool=0;s.saved=0;this.restart(s)},
 restart(s){s.z=-4.2;s.bx=rnd(-4,4);s.target=rnd(-5,5);s.wait=.56;s.spin=rnd(-2,2)},
 act(s,k){if(k==='a'&&s.cool<=0){s.dive=.39;s.cool=1.76;sfx('jump')}},
 dragAt(s,x){s.tx=x},
 tick(s,d,k){
  if(axis(k))s.tx=null;
  s.x=cl(s.x+d*(s.tx==null?axis(k)*10:cl((s.tx-s.x)*20,-12,12)),-5,5);
  s.cool-=d;s.dive-=d;
  if((s.wait-=d)>0)return;
  s.z+=d*(6.8+s.saved*.26);
  if(s.z>=3.38){
   if(abs(s.x-s.target)<(s.dive>0?2.67:1.49)){
    reward(s,50,s.target,3.33,cream,'pad');if(++s.saved===20)won(s)
   }else{s.hp--;sfx('bad')}
   this.restart(s)
  }
 },
 stats:s=>hearts(s)+' · '+s.saved+'/20'+(s.cool<=0?T(' · A ready',' · A siap'):''),
 paint(s,t){
  table(12.69,10.02,'#2aaa6a','#1b8452');
  for(let i=-4;i<=4;i+=2)bar(-6.26,i,6.26,i,.94,'#2eb574',.054);
  ring(0,-.3,1.49,cream);bar(-6.23,-.3,6.23,-.3,.07,cream);
  for(let i of [-1,1]){bar(i*5.47,4.62,i*5.47,3.68,.21,cream);bar(0,4.62,i*5.47,4.62,.21,cream)}
  let u=(s.z+4.2)/7.58,x=s.bx+(s.target-s.bx)*u+sin(u*PI)*s.spin;
  shadow(x,s.z,.82);football(x,.57+sin(u*PI),s.z,.81);
  soft(s.x,.53,3.96,s.dive>0?4.61:2.1,.64,.67,'#284bd7');
  for(let i of [-1,1])soft(s.x+i*(s.dive>0?2.04:.87),.65,3.78,.69,.81,.87,gold)
 }
});

function fish(c,t){
 orb(0,0,0,1.73,1.36,1,c);soft(-.92,0,0,.66,1.08,.27,c,.6*sin(t*7),0,.12);
 orb(.41,.12,.41,.39,.41,.27,cream);orb(.46,.12,.52,.24,.25,.15,ink);
 orb(0,-.27,.51,.59,.45,.19,gold,0,0,-.39)
}
addCart({
 name:'Pond Cast',category:'Olahraga',genre:T('Fishing','Memancing'),palette:reef,
 hint:T('Move the hook with ← →. Press A or tap to drop it. Catch golden fish, avoid the cans.','Geser kail dengan ← →. Tekan A atau ketuk untuk menurunkan kail. Pancing ikan emas, hindari kaleng.'),
 cover(t){group(0,0,0,0,0,.22,1.53,()=>fish('#ff7832',t))},
 start(s){s.x=0;s.z=-3.2;s.direction=0;s.left=45;s.fish=range(9,i=>({x:rnd(-7,7),z:.12+(i%3)*1.93,v:(i%2?1:-1)*rnd(1,3.2),type:i%4}))},
 tapAt(s,x){if(!s.direction){s.x=cl(x,-6.2,6.2);this.act(s,'a')}},
 act(s,k){if(k==='a'){s.direction=s.direction?-1:1;sfx('flip')}},
 tick(s,d,k){
  timer(s,d);
  if(!s.direction)s.x=cl(s.x+axis(k)*d*8,-6.2,6.2);
  s.z+=s.direction*d*7.72;
  if(s.z>4.77)s.direction=-1;
  if(s.z<=-3.2){s.z=-3.2;s.direction=0}
  for(let p of s.fish){
   p.x=wrap(p.x+p.v*d+8,16)-8;
   if(s.direction===1&&dist(s.x-p.x,s.z-p.z)<.79){
    if(p.type===3){s.left=Math.max(0,s.left-3);sfx('bad');spark(s,p.x,p.z,rose)}
    else reward(s,p.type===0?70:25,p.x,p.z,p.type===0?gold:aqua);
    p.x=-Math.sign(p.v)*7.7;s.direction=-1
   }
  }
 },
 stats:secs,
 paint(s,t){
  table(14.12,10.16,'#1466ab','#1faad3');
  for(let i=0;i<32;i++)disk(7*sin(i*23),wrap(i*3.4-t*.8,9)-4.5,.07,'#62c8e1',.08);
  for(let p of s.fish){
   if(p.type===3){drum(p.x,.44,p.z,.44,.87,'#63657c');disk(p.x,p.z,.31,rose,.91)}
   else group(p.x,.42,p.z,0,-1.14,p.v<0?PI:0,.74,()=>fish([gold,pink,aqua][p.type],t))
  }
  soft(s.x,.54,-4.14,2.56,.68,.92,orange);soft(s.x,.97,-4.14,1.42,.48,.67,cream);
  bar(s.x,-4,s.x,s.z,.058,cream,.71);ring(s.x,s.z,.26,gold,.74,10,.11)
 }
});

function boarder(t){
 soft(0,-.61,0,1.23,.31,3.23,orange);box(0,-.44,0,.26,.11,2.54,cream);
 group(0,.2,0,sin(t*3)*.22,0,0,.91,()=>bot('#ffed65',t))
}
addCart({
 name:'Wave Ride',category:'Olahraga',genre:'Slalom',palette:frost,pitch:1.05,
 hint:T('Pass 20 buoy gates. Hold ← → or drag to turn. A brakes.','Lewati 20 gerbang pelampung. Tahan ← → atau seret untuk berbelok. A mengerem.'),
 cover(t){group(0,0,0,.68,.25,-.14,1.21,()=>boarder(t))},
 start(s){Object.assign(s,{x:0,v:0,gates:range(4,i=>({x:rnd(-3,3),z:1-5.67*i})),passed:0})},
 dragAt(s,x){s.tx=x},
 act(){},
 tick(s,d,k){
  let a=axis(k);if(a)s.tx=null;
  s.v+=d*((s.tx==null?a*10:cl((s.tx-s.x)*7,-10,10))-s.v)*7.4;s.x=cl(s.x+d*s.v,-6,6);
  for(let g of s.gates){
   g.z+=d*(k.a?2.85:5.47+s.passed*.22);
   if(!g.used&&g.z>=3.21){
    g.used=true;if(abs(g.x-s.x)<1.66){
     reward(s,k.a?25:60,s.x,3.21,aqua);if(++s.passed===20)won(s)
    }else{s.hp--;sfx('hit')}
   }
  }
  if(s.gates[0].z>6){s.gates.shift();let last=s.gates.at(-1);s.gates.push({x:cl(last.x+rnd(-4,4),-4.25,4.25),z:last.z-5.67})}
 },
 stats:s=>hearts(s)+' · '+s.passed+'/20',
 paint(s,t){
  table(14.2,11,'#1898cf',sea);
  for(let j=0;j<33;j++)flat('orb',sin(j*29)*6.88,.051,wrap(j*2.4+t*4,11)-5.5,.08,.06,.74,'#97ebf7');
  for(let g of s.gates)if(g.z> -6){
   bar(g.x-1.82,g.z,g.x+1.82,g.z,.082,g.used?sea:mint);
   for(let i of [-1,1]){orb(g.x+i*1.82,.39,g.z,.83,.79,.83,rose);disk(g.x+i*1.82,g.z,.17,cream,.81)}
  }
  for(let i of [-1,1])bar(s.x,3.27,s.x+i*1.23-s.v*.12,5.4,.27,cream);
  group(s.x,.79,3.24,PI-s.v*.052,-.3,0,.72,()=>boarder(t))
 }
});
