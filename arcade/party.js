// Local play. Each half owns its own pointer until release, so touches
// can cross the centre line without taking control from the other player.
const duo=[mint,rose],side=i=>i?1:-1;
const party={
 category:'Berdua',genre:T('2 local players','2 pemain lokal'),two:true,
 start(s){s.points=[0,0];this.setup(s)},
 act(s,k){if(k==='left'||k==='a')this.hit?.(s,Number(k==='a'))},
 player(s,i,x,z,phase){
  if(s.over)return;
  if(phase==='down')this.hit?.(s,i);
  if(phase!=='up')this.slide?.(s,i,x,z)
 },
 stats(s){return T('Teal ','Toska ')+s.points[0]+' · '+s.points[1]+T(' Red',' Merah')},
 award(s,i,n=1,goal=5){
  s.points[i]+=n;s.score=Math.max(...s.points);
  spark(s,side(i)*3.5,0,duo[i]);sfx('good');
  if(s.points[i]>=goal)this.finish(s)
 },
 finish(s){
  s.over=true;
  s.verdict=s.points[0]===s.points[1]?T('Draw','Seri'):s.points[0]>s.points[1]?T('Teal wins!','Toska menang!'):T('Red wins!','Merah menang!')
 }
};
function split(){
 table(14.25,10.23,ink);
 for(let i of [0,1]){
  flat('box',side(i)*3.55,.022,0,6.91,.03,9.92,i?'#57213f':'#114955');
  bar(side(i)*6.92,-4.83,side(i)*6.92,4.83,.16,duo[i])
 }
}
const duoHint=T('Tap your own side. P1 uses ←, P2 uses space. ','Ketuk sisi sendiri. P1 pakai ←, P2 pakai spasi. ');
addCart({
 ...party,name:'Flash Duo',palette:night,
 hint:duoHint+T('Wait for the green light. Going too early gives your rival the point. First to 5 wins.','Tunggu lampu hijau. Terlalu cepat memberi poin ke lawan. Pertama sampai 5 menang.'),
 cover(t){soft(0,0,0,1.56,3.57,.86,ink);for(let j=0;j<3;j++)orb(0,1.09-j*1.09,.42,.94,.94,.56,(t*2|0)%3===j?[rose,gold,mint][j]:'#534668')},
 setup(s){s.wait=rnd(1.57,4.21);s.cool=0;s.winner=-1},
 hit(s,i){
  if(s.cool>0)return;
  s.winner=s.wait>0?1-i:i;this.award(s,s.winner);s.cool=1.1
 },
 tick(s,d){
  if(s.cool>0){if((s.cool-=d)<=0)this.setup(s);return}
  if(s.wait>0&&(s.wait-=d)<=0)sfx('bonus')
 },
 stats(s){return party.stats(s)+' · '+(s.cool>0?T('Point!','Poin!'):s.wait>0?T('Wait','Tunggu'):T('Now!','Sekarang!'))},
 paint(s,t){
  split();soft(0,.46,0,3.06,.81,8.47,'#111630');
  for(let j=0;j<3;j++){
   let on=s.cool>0?duo[s.winner]:j===0&&s.wait>0?rose:j===2&&s.wait<=0?mint:'#352e53';
   drum(0,1,(j-1)*2.61,1.06,.42,on)
  }
  for(let i of [0,1])mascot(side(i)*4.32,0,1.46,()=>bot(duo[i],t),s.winner===i?1.4:1)
 }
});

addCart({
 ...party,name:'Air Court',palette:frost,
 hint:T('Drag your paddle on your own side. P1 uses W and S, P2 uses ↑ ↓. Score 5 goals.','Seret pemukul masing-masing di sisi sendiri. P1 pakai W dan S, P2 pakai ↑ ↓. Masukkan 5 gol.'),
 cover(t){displayModel(1,()=>{for(let i of [0,1]){drum(side(i)*.94,0,side(i)*.62,.82,.4,duo[i]);drum(side(i)*.94,.32,side(i)*.62,.4,.43,duo[i])}drum(0,0,0,.42,.23,gold)},.75)},
 setup(s){
  s.p=range(2,i=>({x:side(i)*5,z:0,tx:null,tz:null}));s.x=0;s.z=0;s.vx=pick([-6,6]);s.vz=rnd(-4,4);s.delay=1.25
 },
 slide(s,i,x,z){s.p[i].tx=side(i)*cl(side(i)*x,.92,6.04);s.p[i].tz=cl(z,-4.08,4.08)},
 tick(s,d,k){
  s.p.forEach((p,i)=>{
   let v=i?vertical(k):Number(!!k.south)-Number(!!k.north);
   if(v)p.tx=null;
   if(p.tx!=null){p.x+=cl(p.tx-p.x,-18*d,18*d);p.z+=cl(p.tz-p.z,-18*d,18*d)}
   else p.z=cl(p.z+v*11*d,-4.12,4.12)
  });
  if((s.delay-=d)>0)return;
  s.x+=s.vx*d;s.z+=s.vz*d;
  if(abs(s.z)>4.58){s.z=cl(s.z,-4.58,4.58);s.vz*=-1;sfx('tick')}
  if(abs(s.x)>6.59){
   if(abs(s.z)<2.16){this.award(s,Number(s.x<0));this.setup(s);return}
   s.x=cl(s.x,-6.59,6.59);s.vx*=-1;sfx('tick')
  }
  s.p.forEach((p,i)=>{
   let dx=s.x-p.x,dz=s.z-p.z,r=dist(dx,dz);
   if(r<1.23&&s.vx*side(i)>0){
    s.vx=-side(i)*Math.min(13,abs(s.vx)+.54);
    s.vz=cl(s.vz*.45+dz*6,-9,9);sfx('pad');spark(s,s.x,s.z,duo[i],4)
   }
  })
 },
 paint(s,t){
  table(14,10.02,'#262761','#5088f4');ring(0,0,1.88,ice);bar(0,-5,0,5,.08,ice);
  s.p.forEach((p,i)=>{
   bar(side(i)*6.85,-2.16,side(i)*6.85,2.16,.29,duo[i]);drum(p.x,.28,p.z,.88,.44,duo[i]);drum(p.x,.62,p.z,.41,.37,cream)
  });
  drum(s.x,.23,s.z,.44,.37,gold)
 }
});

addCart({
 ...party,name:'Jump Jam',palette:reef,hint:duoHint+T('Jump the fences in your lane. Who clears 10 first?','Lompati pagar di jalurmu. Siapa yang lolos 10 kali lebih dulu?'),
 cover(t){for(let i of [0,1])mascot(side(i)*.86,0,.83,()=>bot(duo[i],t),sin(t*4+i*PI)*.54)},
 setup(s){s.runners=range(2,()=>({h:0,v:0}));s.z=-6;s.speed=5.61;s.checked=false},
 hit(s,i){let a=s.runners[i];if(a.h<=0){a.v=10.26;sfx('jump')}},
 tick(s,d){
  for(let p of s.runners){p.v-=27*d;p.h=Math.max(0,p.h+p.v*d)}
  s.z+=d*s.speed;
  if(!s.checked&&s.z>=3.22){
   s.checked=true;
   for(let i of [0,1]){
    if(s.runners[i].h>.86){s.points[i]++;spark(s,side(i)*3.4,3,duo[i]);sfx('eat')}
    else sfx('bad')
   }
   s.score=Math.max(...s.points);if(s.score>=10&&s.points[0]!==s.points[1])this.finish(s)
  }
  if(s.z>=5.7){s.z=rnd(-8,-5.7);s.checked=false;s.speed=Math.min(10,s.speed+.3)}
 },
 paint(s,t){
  split();
  s.runners.forEach((p,i)=>{
   let x=side(i)*3.5;
   for(let j=0;j<8;j++)bar(x-2.64,-5+1.32*j,x-2.64,-4.36+1.32*j,.16,cream);
   box(x,.46,s.z,5.41,.79,.36,orange);box(x,.85,s.z,5.42,.14,.4,cream);
   shadow(x,3.22,1.89);mascot(x,3.22-p.h*.72,1.03,()=>bot(duo[i],t),1+p.h);
  })
 }
});

function dice(x,y,z,n,k=1){
 group(x,y,z,0,0,0,k,()=>{
  soft(0,0,0,1.49,1.48,1.49,cream);
  const dots=n===1?[[0,0]]:n===2?[[-1,-1],[1,1]]:n===3?[[-1,-1],[0,0],[1,1]]:
   [[-1,-1],[1,1],[-1,1],[1,-1],...(n===5?[[0,0]]:n===6?[[1,0],[-1,0]]:[])];
  for(let [a,b] of dots)disk(a*.368,b*.368,.127,n===1?rose:ink,.76)
 })
}
addCart({
 ...party,name:'Lucky Roll',palette:candySky,
 hint:T('Take turns. Left or ← rolls, right or A banks. A 1 loses the points of that turn. Target 30.','Bergiliran. Kiri atau ← untuk melempar, kanan atau A untuk menyimpan. Angka 1 menghanguskan poin giliran. Target 30.'),
 cover(t){displayModel(1.14,()=>{dice(-.76,.32,-.26,5);dice(.76,-.22,.32,2)},.66)},
 setup(s){s.turn=0;s.pot=0;s.value=1;s.wait=0;s.roll=0},
 hit(s,i){
  if(s.wait)return;
  if(!i){s.wait=.49;sfx('flip')}
  else if(s.pot){this.award(s,s.turn,s.pot,30);s.pot=0;s.turn=1-s.turn}
 },
 tick(s,d){
  if(s.wait>0&&(s.wait=Math.max(0,s.wait-d))===0){
   s.value=ri(1,6);
   if(s.value===1){s.turn=1-s.turn;s.pot=0;sfx('bad')}
   else{s.pot+=s.value;sfx('good')}
  }
 },
 stats:s=>(s.turn?T('Red','Merah'):T('Teal','Toska'))+' +'+s.pot+' · '+s.points.join(' / '),
 paint(s,t){
  split();ring(0,0,2.34,duo[s.turn],.16,28,.29);
  group(0,1.25,0,s.wait*10,s.wait*9,0,1,()=>dice(0,0,0,s.value,1.74));
  dice(-4.58,.74,0,4,1.28);
  for(let j=0;j<3;j++)drum(4.55,.26+j*.39,0,1.14,.34,gold);
  for(let i of [0,1])box(side(i)*3.45,.3,3.62,.11+6*cl(s.points[i]/30,0,1),.33,.5,duo[i])
 }
});

addCart({
 ...party,name:'Ring Stop',palette:sunset,hint:duoHint+T('Stop the needle on the gold spot. The closest player scores. Reach 5 points.','Hentikan jarum di titik emas. Pemain terdekat mendapat poin. Raih 5 poin.'),
 cover(t){displayModel(1.17,()=>{ring(0,0,1.45,orange,0,24,.25);gem(0,.1,-1.45,.63,gold,t);bar(0,0,1.32*sin(t*3),1.32*cos(t*3),.16,cream)},.94)},
 setup(s){s.round=0;this.next(s)},
 next(s){s.targets=[rnd(0,TAU),rnd(0,TAU)];s.angle=[0,0];s.lock=[false,false];s.cool=0;s.limit=4.3},
 hit(s,i){if(!s.lock[i]){s.lock[i]=true;sfx('tick')}},
 tick(s,d){
  if(s.cool>0){if((s.cool-=d)<=0)this.next(s);return}
  s.limit-=d;
  for(let i of [0,1])if(!s.lock[i])s.angle[i]+=d*(2.54+s.round*.16);
  if(s.limit<=0||s.lock.every(Boolean)){
   let err=s.angle.map((a,i)=>s.lock[i]?1-cos(a-s.targets[i]):3);
   if(err[0]!==err[1])this.award(s,Number(err[0]>err[1]));
   s.round++;s.cool=1
  }
 },
 paint(s,t){
  split();
  for(let i of [0,1]){
   let x=side(i)*3.47,a=s.angle[i],b=s.targets[i];
   disk(x,0,2.8,ink,.09);ring(x,0,2.64,duo[i],.2,26,.19);
   gem(x+2.38*sin(b),.55,2.38*cos(b),.82,gold,t);
   bar(x,0,x+sin(a)*2.41,cos(a)*2.41,.16,s.lock[i]?gold:cream,.58);disk(x,0,.36,duo[i],.7)
  }
  box(0,.24,3.87,Math.max(.1,s.limit*2.9),.22,.22,cream)
 }
});

addCart({
 ...party,name:'Twin Lift',palette:reef,hint:duoHint+T('Fly through the rings in your own lane. First to 8 points.','Terbang melewati lingkaran di jalur sendiri. Raih 8 poin lebih dulu.'),
 cover(t){for(let i of [0,1])group(side(i)*.91,sin(t*3+i*PI)*.61,0,0,0,0,.73,()=>whale(t+i))},
 setup(s){s.p=range(2,()=>({z:0,v:0}));s.gap=-1;s.offset=4;s.speed=3.52},
 hit(s,i){s.p[i].v=-5.97;sfx('jump')},
 tick(s,d){
  s.offset-=s.speed*d;
  for(let p of s.p){
   p.v+=d*12.3;p.z=cl(p.z+p.v*d,-3.91,3.94);
   if(abs(p.z)>=3.91)p.v=0
  }
  if(s.offset<=-1.15){
   for(let i of [0,1])if(abs(s.p[i].z-s.gap)<1.14){
    s.points[i]++;spark(s,side(i)*3.45-1.15,s.gap,gold);sfx('good')
   }
   s.score=Math.max(...s.points);
   if(s.score>=8&&s.points[0]!==s.points[1])this.finish(s);
   s.offset=3.25;s.gap=rnd(-2.67,2.67);s.speed=Math.min(5.4,s.speed+.04)
  }
 },
 paint(s,t){
  split();for(let i of [0,1]){
   let x=side(i)*3.45;
   ring(x+s.offset,s.gap,1.19,gold,.24,20,.16);
   mascot(x-1.15,s.p[i].z,.73,()=>whale(t),.67,-s.p[i].v*.049)
  }
 }
});
