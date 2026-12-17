// Local festival. These are quick arcade variants, with short rounds.
const festival={category:'Nusantara',genre:T('Village festival','Pesta rakyat')};
function bunting(t){
 for(let i=-8;i<=8;i++){
  let z=-4.92+.19*cos(i*.46+t);
  bar(i-.5,z,i+.5,z,.05,cream,.32);
  shape('cone',i,.37,z+.34,.84,.78,.09,i%2?cream:'#ee3248',0,PI/2)
 }
}
function sack(t,c){
 group(0,.25,0,0,0,0,.75,()=>bot(c,t));
 soft(0,-.65,.22,1.48,1.37,1.11,'#b77440');
 soft(0,-.11,.22,1.64,.29,1.16,'#f9b865');
 for(let j of [-1,1])box(.49*j,-.83,.78,.061,.85,.06,'#f2b961')
}
addCart({
 ...festival,name:'Balap Karung',palette:sunset,pitch:.95,
 hint:T('Tap or press A when the marker is in the green zone to leap far. Beat two racers to the 50 m line.','Ketuk atau tekan A saat penanda berada di zona hijau untuk melompat jauh. Kalahkan dua pelari ke garis 50 m.'),
 cover(t){group(0,.16,0,0,0,0,1.22,()=>sack(t,mint))},
 start(s){s.race=[0,0,0];s.jump=[0,0,0];s.delay=[0,.86,1.03];s.power=0;s.turn=0},
 act(s,k){
  if(k!=='a'||s.jump[0]>0)return;
  let delta=abs(s.power-2.54);s.race[0]+=delta<1.13?4.55:delta<2.68?2.37:1.13;
  s.jump[0]=.44;sfx(delta<1.13?'bonus':'jump');s.score=Math.floor(s.race[0]*10);s.turn++
 },
 tapAt(s){this.act(s,'a')},
 tick(s,d){
  s.power=4.45*sin(s.age*(4.07+Math.min(.8,s.turn*.04)));
  for(let i=0;i<3;i++){
   s.jump[i]=Math.max(0,s.jump[i]-d);
   if(i&&(s.delay[i]-=d)<=0){s.race[i]+=rnd(2.12,3.4);s.jump[i]=.43;s.delay[i]=rnd(.84,1.14)}
   if(s.race[i]>=50){s.over=true;s.win=i===0;if(s.win)s.score+=Math.max(40,900-Math.floor(s.age*37));return}
  }
 },
 stats:s=>Math.min(50,Math.floor(s.race[0]))+' / 50 m',
 paint(s,t){
  table(14,11.78,'#81bf51','#e9aa62');
  for(let j=0;j<3;j++){
   let z=(j-1)*3.13;bar(-6.65,z+1.32,6.65,z+1.32,.077,cream);
   let x=-5.69+.227*s.race[j],h=sin(s.jump[j]/.44*PI);
   shadow(x,z,1.61);mascot(x,z-.38*h,.81,()=>sack(t,duo[j]||gold),1.07+h,0)
  }
  for(let j=0;j<18;j++)box(5.86,.19,-4.66+j*.51,.58,.12,.51,j%2?ink:cream);
  bar(-4.6,5.17,4.6,5.17,.43,ink);bar(1.41,5.17,3.67,5.17,.41,mint,.23);
  orb(s.power,.49,5.17,.56,.62,.51,cream)
 }
});

// Congklak Kilat: one sowing pass per selection. A lap skips the opponent's
// store. The last seed can capture its opposite pit or earn another turn.
function pit(i){
 if(i===7||i===15)return [i===7?5.94:-5.94,0];
 return [(i<7?i-3:11-i)*1.49,i<7?1.88:-1.88]
}
function seeds(x,z,n,c){
 for(let j=0;j<Math.min(n,21);j++){
  let a=j*2.4,r=.114*sqrt(j);orb(x+r*cos(a),.47+j*.008,z+r*sin(a),.246,.25,.24,c)
 }
}
addCart({
 ...duel,...festival,name:'Congklak Kilat',palette:garden,pitch:1.35,
 hint:T('Pick a bottom hole by tapping or with ← → and A. Seeds are sown around the board. Ending in the right-hand store earns another turn.','Pilih lubang bawah dengan ketuk atau ← → dan A. Satu putaran sebar biji. Berakhir di lumbung kanan memberi giliran lagi.'),
 cover(t){displayModel(.88,()=>{soft(0,0,0,4.16,.81,2.82,'#b65a26');for(let i of [-1,0,1])for(let j of [-1,1]){disk(i*1.23,j*.68,.57,'#542e37',.43);seeds(i*1.23,j*.68,6,j<0?rose:mint)}},.7)},
 start(s){s.i=3;s.cells=range(16,i=>i%8===7?0:4);s.wait=0;s.side=1;s.hand=0;s.last=0},
 valid(s,p){return range(7,i=>i+(p===1?0:8)).filter(i=>s.cells[i])},
 act(s,k){
  if(s.hand||s.side!==1)return;
  if(k==='left'||k==='right')s.i=wrap(s.i+DIR[k][0],7);
  if(k==='a')this.place(s,s.i,1)
 },
 tapAt(s,x,z){
  if(s.hand||s.side!==1||z<0||abs(x)>5.23)return;
  s.i=cl(Math.round(x/1.49)+3,0,6);this.act(s,'a')
 },
 place(s,i,p){
  if(!this.valid(s,p).includes(i))return;
  s.hand=s.cells[i];s.cells[i]=0;s.last=i;s.side=p;s.wait=.09
 },
 tick(s,d){
  if((s.wait-=d)>0)return;
  if(!s.hand){
   if(s.side===2){
    let i=topMove(this.valid(s,2),j=>j+s.cells[j]===15?10:Math.min(6,s.cells[j])+Math.random()*2);
    this.place(s,i,2)
   }
   return
  }
  let own=s.side===1?7:15;s.last=(s.last+1)%16;if(s.last===(own===7?15:7))s.last=(s.last+1)%16;
  let i=s.last;s.cells[i]++;s.hand--;sfx('tick');s.wait=.115;
  if(!s.hand){
   if(i<own&&i>=own-7&&s.cells[i]===1&&s.cells[14-i]){
    s.cells[own]+=1+s.cells[14-i];s.cells[i]=s.cells[14-i]=0;sfx('bonus')
   }
   if(i!==own)s.side=3-s.side;
   if(!this.valid(s,1).length||!this.valid(s,2).length){
    for(let j=0;j<7;j++){s.cells[7]+=s.cells[j];s.cells[15]+=s.cells[j+8];s.cells[j]=s.cells[j+8]=0}
    champion(s,s.cells[7]===s.cells[15]?0:s.cells[7]>s.cells[15]?1:2,0)
   }
   s.wait=.47
  }
  s.score=s.cells[7]*10
 },
 stats:s=>(s.side===1?T('You ','Kamu '):'CPU ')+s.cells[7]+' : '+s.cells[15]+(s.hand?T(' · Left ',' · Sisa ')+s.hand:T(' · Pick ',' · Pilih ')+s.cells[s.i]+T(' seeds',' biji')),
 paint(s,t){
  soft(0,-.38,0,14.51,1.28,7.48,'#ad5227');
  s.cells.forEach((n,i)=>{
   let [x,z]=pit(i);disk(x,z,i%8===7?1.01:.68,'#552b28',.37);
   seeds(x,z,n,i<8?mint:rose);
   if(s.hand&&s.last===i||!s.hand&&s.side===1&&s.i===i)ring(x,z,.72,gold,.7,16,.096)
  });
  for(let i=0;i<7;i++){
   let x=(i-3)*1.49;
   for(let j of [-1,1])bar(x-.56,j*.72,x-.56+.12*Math.min(9,s.cells[j===1?i:14-i]),j*.72,.114,j===1?mint:rose,.36)
  }
 }
});

addCart({
 ...festival,name:'Bola Bekel',palette:candySky,
 hint:T('A or tap the ball to bounce it. Pick up jacks by tapping or with the arrows and A. Catch the ball in the green zone as it falls.','A atau ketuk bola untuk melambungkan. Ambil biji dengan ketuk atau panah dan A. Tangkap bola saat turun di zona hijau.'),
 cover(t){orb(0,.51+sin(t*4)*.32,0,1.75,1.75,1.75,rose);for(let i of [-1,0,1])gem(i,-.89,0,.81,pieces[2+i],t)},
 start(s){s.round=1;this.reset(s)},
 reset(s){s.pieces=range(6,()=>true);s.i=0;s.air=false;s.progress=0;s.picked=[]},
 choose(s,i){
  if(!s.air){s.air=true;s.progress=0;sfx('jump');return}
  if(i<0){
   if(s.progress>.724&&s.progress<1&&s.picked.length===Math.min(s.round,s.pieces.filter(Boolean).length)){
    for(let j of s.picked)s.pieces[j]=false;
    reward(s,50*s.picked.length,-4.79,3.32,mint,'good');s.air=false;s.picked=[];s.progress=0;
    if(!s.pieces.some(Boolean)){
     if(++s.round===4)won(s);else this.reset(s)
    }
   }else this.miss(s)
  }else if(s.pieces[i]&&!s.picked.includes(i)&&s.picked.length<s.round){
   s.picked.push(i);sfx('eat')
  }
 },
 miss(s){s.hp--;s.air=false;s.picked=[];s.progress=0;sfx('bad')},
 act(s,k){
  if(k==='a'){
   let need=Math.min(s.round,s.pieces.filter(Boolean).length);
   this.choose(s,s.picked.length>=need?-1:s.i);
   for(let n=0;n<6&&(s.picked.includes(s.i)||!s.pieces[s.i]);n++)s.i=(s.i+1)%6
  }else if(DIR[k])s.i=wrap(s.i+DIR[k][0]+3*DIR[k][1],6)
 },
 tapAt(s,x,z){
  if(x< -2.97||!s.air){this.choose(s,-1);return}
  s.i=cl(Math.round((x+1.29)/3.06),0,2)+(z>=0?3:0);this.choose(s,s.i)
 },
 tick(s,d){if(s.air){s.progress+=d/2.31;if(s.progress>=1)this.miss(s)}},
 stats:s=>hearts(s)+' · '+(s.air&&s.progress>.724?T('Catch!','Tangkap!'):T('Take ','Ambil ')+Math.min(s.round,s.pieces.filter(Boolean).length)),
 paint(s,t){
  table(14.18,10.23,'#46235d');
  bar(-4.91,-3.97,-4.91,3.97,2.37,'#6d4179');bar(-4.91,.23,-4.91,4,2.37,mint,.26);
  orb(-4.91,.87,3.55-7.14*sin(PI*s.progress),1.49,1.49,1.49,rose);
  for(let j=0;j<6;j++){
   let x=-1.29+(j%3)*3.06,z=j<3?-2.03:2.03;
   disk(x,z,1.23,ink,.15);
   if(s.pieces[j]&&!s.picked.includes(j))jewel(x,.88,z,j,1.36,t);
   if(j===s.i)cursor(x,z,2.55,cream,.4)
  }
 }
});

function stilt(t,lean){
 group(0,-1.32,0,0,0,lean,1,()=>{
  for(let i of [-1,1]){
   box(.48*i,1.04+.14*i*sin(t*6),0,.135,2.36,.154,'#eb962c');
   box(.44*i,1.3,.06,.51,.14,.48,'#a75b24')
  }
  group(0,2.03,0,0,0,-lean*.36,.78,()=>bot(gold,t))
 })
}
addCart({
 ...festival,name:'Adu Egrang',palette:frost,pitch:1.5,
 hint:T('Hold the left or right side of the screen, or ← →, to stay balanced on the stilts for 30 seconds.','Tahan sisi kiri atau kanan layar atau ← → untuk menyeimbangkan egrang selama 30 detik.'),
 cover(t){stilt(t,.25*sin(2*t))},
 start(s){s.lean=.08;s.v=0;s.left=30;s.target=0},
 dragAt(s,x){s.target=Math.sign(x)},
 tick(s,d,k){
  let input=axis(k)||(k.ptr?s.target:0);
  s.v+=d*(s.lean*4.5+input*5.48-2.6*s.v+.82*sin(s.age*2.85)+.84*cos(s.age*1.5));
  s.lean+=d*s.v;s.left-=d;s.score=Math.floor(s.age*25);
  if(abs(s.lean)>.89)s.over=true;else if(s.left<=0)won(s)
 },
 stats:secs,
 paint(s,t){
  bunting(t);
  for(let i=-7;i<=7;i++)box(i,-.45,4.11,.97,.71,1.63,'#c58446');
  group(0,.6,.64,0,-PI/2,0,1.87,()=>stilt(t,-s.lean));
  bar(-4.4,-3.61,4.4,-3.61,.48,rose);bar(-2.47,-3.61,2.47,-3.61,.51,mint,.22);
  orb(s.lean*4.87,.57,-3.61,.61,.65,.61,cream)
 }
});

function kite(t,k=1){
 group(0,0,0,0,0,sin(t*3)*.19,k,()=>{
  for(let i of [-1,1])soft(.35*i,.4*i,0,1.28,1.26,.18,i===1?rose:cream,0,0,.08);
  box(0,0,.13,.09,2.64,.11,gold,0,0,-.72);
  for(let j=0;j<5;j++)orb(-.79-j*.19,-.88-.19*j+.14*sin(t*6+j),0,.32,.19,.21,j%2?rose:gold)
 })
}
addCart({
 ...festival,name:'Layang Biru',palette:frost,pitch:1.4,
 hint:T('Steer the kite with the arrows or drag. Grab 16 stars and avoid the dark clouds drifting with the wind.','Gerakkan layangan dengan panah atau seret. Ambil 16 bintang dan hindari awan gelap yang bergerak mengikuti angin.'),
 cover:kite,
 start(s){s.x=-4;s.z=0;s.count=0;s.wind=0;s.safe=0;s.clouds=range(4,i=>({x:i*5,z:rnd(-4,4)}));this.target(s)},
 target(s){s.gx=rnd(-1.45,5.38);s.gz=rnd(-3.47,3.51)},
 dragAt(s,x,z){s.tx=x;s.tz=z},
 act(){},
 tick(s,d,k){
  s.safe-=d;if(axis(k)||vertical(k))s.tx=null;
  let a=s.tx==null?axis(k):cl((s.tx-s.x)*1.81,-1,1),b=s.tx==null?vertical(k):cl((s.tz-s.z)*1.81,-1,1);
  s.x=cl(s.x+d*(a*7.14-1.04),-6,6);s.z=cl(s.z+d*(b*6.57+1.34*sin(2*s.age)),-4.22,4.22);
  for(let p of s.clouds){
   p.x-=d*(3.49+s.count*.19);if(p.x< -9){p.x=9;p.z=rnd(-4,4)}
   if(s.safe<=0&&dist((p.x-s.x)*.68,p.z-s.z)<.97){s.safe=1.66;s.hp--;sfx('hit');spark(s,s.x,s.z,rose)}
  }
  if(dist(s.gx-s.x,s.gz-s.z)<.93){reward(s,70,s.gx,s.gz);if(++s.count>=16)won(s);else this.target(s)}
 },
 stats:s=>hearts(s)+' · '+s.count+'/16',
 paint(s,t){
  for(let i=0;i<10;i++)orb(wrap(i*5.23-t,20)-10,-2,4*sin(i*2),3.22,.8,.86,cream);
  for(let p of s.clouds)for(let i of [-1,0,1])orb(p.x+i*.78,.46,p.z,1.59,1.44,i===0?1.67:1.06,'#4a4372');
  gem(s.gx,.89,s.gz,1.14,gold,t*3);
  if(s.safe<=0||sin(t*23)>0)mascot(s.x,s.z,.72,()=>kite(t))
 }
});

addCart({
 ...festival,name:'Main Engklek',palette:garden,pitch:1.12,
 hint:T('Follow the lit squares from bottom to top. Tap or press ←, A, → to match their place. Skip the square with the stone. Three rounds.','Ikuti petak yang menyala dari bawah ke atas. Ketuk atau tekan ←, A, → sesuai posisi. Lewati petak batu. Tiga putaran.'),
 cover(t){group(0,.15*sin(t*4),0,0,0,0,1.24,()=>frog(t))},
 start(s){s.round=1;this.reset(s)},
 reset(s){
  s.rows=range(8,j=>j%3===2?[0,2]:[ri(0,2)]);
  s.rock=ri(2,6);s.order=[];
  s.rows.forEach((row,j)=>{if(j!==s.rock)for(let k of row)s.order.push([j,k])});
  s.pos=0;s.left=12-s.round*1.53;s.hop=0
 },
 tapAt(s,x){this.act(s,x< -1.43?'left':x>1.43?'right':'a')},
 act(s,k){
  let lane=['left','a','right'].indexOf(k);if(lane<0)return;
  let [j,col]=s.order[s.pos];
  if(lane!==col){s.hp--;sfx('bad');return}
  reward(s,15,(col-1)*2.86,4.05-j*1.16,mint,'jump');s.hop=.23;
  if(++s.pos===s.order.length){if(++s.round===4){s.pos--;won(s)}else this.reset(s)}
 },
 tick(s,d){s.hop=Math.max(0,s.hop-d);s.left-=d;if(s.left<=0){s.hp--;this.reset(s)}},
 stats:s=>hearts(s)+' · '+secs(s)+' · '+Math.min(3,s.round)+'/3',
 paint(s,t){
  table(10,10.41,'#a97550','#8fc743');
  let [a,b]=s.order[s.pos];
  s.rows.forEach((row,j)=>row.forEach(i=>{
   let x=(i-1)*2.86,z=4.05-j*1.16;
   box(x,.17,z,2.72,.26,1.08,j===a&&i===b?gold:j<a?mint:cream);
   if(j===s.rock)low(x,.48,z,.82,.52,.77,ink)
  }));
  mascot((b-1)*2.86,4.05-a*1.16,.57,()=>frog(t),.69+s.hop*2.4)
 }
});
