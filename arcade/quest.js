function cat(t){
 soft(0,0,0,1.82,1.4,1.41,cream);
 for(let i of [-1,1]){
  shape('cone',i*.6,.74,0,.74,.86,.69,i===1?orange:cream,0,0,-i*.19);
  shape('cone',i*.6,.74,.17,.49,.56,.48,'#ff9999',0,0,-i*.19);
  soft(.49*i,-.67,.16,.47,.49,.64,i===1?cream:orange);
  for(let j of [-1,1])box(.79*i,-.18+j*.118,.68,.53,.048,.049,'#8b544a',0,0,i*j*.13)
 }
 eyes(.38,.044,.72,.18,sin(t*2.7)>.98);soft(0,-.134,.745,.21,.15,.116,pink)
}
addCart({
 name:'Cloud Cat',genre:T('High jump','Lompat tinggi'),category:'Petualangan',palette:frost,pitch:1.48,scale:1.39,
 hint:T('The cat jumps by itself. Move with ← → or drag to the next cloud. Reach 30 clouds.','Kucing melompat otomatis. Gerakkan dengan ← → atau seret ke awan berikutnya. Raih 30 awan.'),
 cover:cat,
 start(s){
  Object.assign(s,{x:0,z:3.28,v:-10.4,scroll:0,top:0,clouds:[{x:0,z:4,num:0}]});
  for(let j=0;j<6;j++)this.spawn(s)
 },
 spawn(s){
  let last=s.clouds.at(-1),num=last.num+1;
  s.clouds.push({x:cl(last.x+pick([-1,1])*rnd(1.6,4.38),-5.3,5.3),z:last.z-rnd(1.74,2.38),num})
 },
 dragAt(s,x){s.tx=x},act(){},
 tick(s,d,k){
  if(axis(k))s.tx=null;
  s.x=cl(s.x+d*(s.tx!=null?cl((s.tx-s.x)*16,-9,9):axis(k)*9),-6.42,6.42);
  let last=s.z;s.v+=16.33*d;s.z+=d*s.v;
  for(let p of s.clouds)if(s.v>0&&abs(p.x-s.x)<1.52&&last+.59<=p.z&&s.z+.59>=p.z){
   s.z=p.z-.59;s.v=-10.4;sfx('jump');
   if(p.num>s.top){s.top=p.num;reward(s,30,s.x,s.z,gold);if(s.top>=30)won(s)}
   break
  }
  s.scroll=Math.max(s.scroll,-1.66-s.z);if(s.z+s.scroll>5.67)s.over=true;
  if(s.clouds[0].z+s.scroll>6.1){s.clouds.shift();this.spawn(s)}
 },
 stats:s=>s.top+'/30',
 paint(s,t){
  for(let p of s.clouds){
   let z=p.z+s.scroll;
   for(let j of [-1,0,1])orb(p.x+j*.78,.13,z+.11*abs(j),1.48,.59,j===0?.71:.53,p.num<=s.top?'#9bd5ff':cream);
   if(p.num>s.top)gem(p.x,.44,z-.58,.35,gold,t*4)
  }
  mascot(s.x,s.z+s.scroll,.72,()=>cat(t),.5,.03*s.v)
 }
});

addCart({
 name:'Orbit Dash',genre:T('Orbit hopping','Lompatan orbit'),category:'Petualangan',palette:night,pitch:1.48,
 hint:T('Tap or press A when the line points at a gold-ringed planet. Link 12 orbits.','Ketuk atau tekan A saat garis mengarah ke planet bercincin emas. Sambungkan 12 orbit.'),
 cover(t){orb(0,0,0,2.42,2.42,2.42,'#8775ff');ring(0,0,1.81,gold,0,32,.11);orb(1.81*cos(t*2),0,1.81*sin(t*2),.63,.63,.63,cream)},
 start(s){Object.assign(s,{cx:-3,cz:0,n:0,angle:1.21,x:-3+1.52*cos(1.21),z:1.52*sin(1.21),flight:false});this.next(s)},
 next(s){s.gx=s.cx>0?-3.46:3.46;s.gz=rnd(-2.76,2.76)},
 act(s,k){if(k==='a'&&!s.flight){s.flight=true;sfx('jump')}},
 tapAt(s){this.act(s,'a')},
 tick(s,d){
  if(!s.flight){
   s.angle+=d*(1.89+s.n*.12)*(s.n%2?-1:1);s.x=s.cx+1.52*cos(s.angle);s.z=s.cz+1.52*sin(s.angle)
  }else{
   s.x+=d*11*cos(s.angle);s.z+=d*11*sin(s.angle);
   if(dist(s.x-s.gx,s.z-s.gz)<1.54){
    s.cx=s.gx;s.cz=s.gz;s.flight=false;s.angle=Math.atan2(s.z-s.cz,s.x-s.cx);
    reward(s,85,s.x,s.z,gold,'bonus');if(++s.n===12)won(s);else this.next(s)
   }else if(abs(s.x)>7.28||abs(s.z)>5.27){s.hp--;s.flight=false;sfx('bad')}
  }
 },
 stats:s=>hearts(s)+' · '+s.n+'/12',
 paint(s,t){
  for(let j of [0,1]){
   let x=j?s.gx:s.cx,z=j?s.gz:s.cz;
   ring(x,z,1.52,j?gold:aqua,.1,28,.074);orb(x,.15,z,2.03,2.03,2.03,j?pink:violet);
   for(let i=0;i<3;i++)low(x+.49*cos(i*2),.93,z+.46*sin(2*i),.39,.44,.39,j?'#be2f72':'#5142ba')
  }
  let x=s.x??s.cx,z=s.z??s.cz;
  if(!s.flight)guide(x,z,s.angle,3.59);
  orb(x,.53,z,.64,.64,.64,cream)
 }
});

function bloom(x,y,z,k,color,t){
 group(x,y,z,.13*sin(t*2),-.65,.13*sin(t),k,()=>{
  for(let i=0;i<6;i++)orb(.41*sin(i*PI/3),.41*cos(i*PI/3),0,.55,.56,.38,color);
  orb(0,0,.15,.69,.69,.43,gold)
 })
}
addCart({
 name:'Bloom Box',genre:T('Speed garden','Kebun kilat'),category:'Petualangan',palette:garden,...grid(3,3.08),
 hint:T('Tap a plot or press A to plant, water the sprouts, then pick the flowers. Harvest 18 before they wilt.','Ketuk petak atau tekan A untuk menanam, menyiram tunas, lalu memetik bunga. Panen 18 sebelum layu.'),
 cover(t){drum(0,-.85,0,.96,1.02,'#cf6745');drum(0,-.35,0,1.12,.31,'#f48a4a');box(0,.34,0,.15,1.46,.14,mint);bloom(0,.86,0,1.53,rose,t)},
 start(s){s.i=4;s.left=55;s.plants=range(9,()=>({phase:0,age:0}));s.harvest=0},
 choose(s,i){
  let p=s.plants[i];
  if(p.phase===0){p.phase=1;p.age=0;sfx('flip')}
  else if(p.phase===2){p.phase=3;p.age=0;sfx('pad');spark(s,this.x(i),this.z(i),aqua,6)}
  else if(p.phase===4){
   reward(s,65-Math.floor(p.age*6),this.x(i),this.z(i),mint);
   p.phase=0;p.age=0;if(++s.harvest>=18)won(s)
  }
 },
 tick(s,d){
  timer(s,d);
  for(let p of s.plants){
   p.age+=d;
   if(p.phase===1&&p.age>.8||p.phase===3&&p.age>1.57){p.phase++;p.age=0}
   if(p.phase===4&&p.age>5){p.phase=0;sfx('bad')}
  }
 },
 stats:s=>s.harvest+'/18 · '+secs(s),
 paint(s,t){
  this.base(s,'#66ad40');s.plants.forEach((p,i)=>{
   let x=this.x(i),z=this.z(i);
   soft(x,.16,z,2.62,.43,2.59,'#874a2d');
   if(!p.phase){disk(x,z,.46,'#542938',.41);return}
   if(p.phase===1){orb(x,.56,z,.54,.39,.54,cream);return}
   for(let j of [-1,1])orb(x+j*.36,.61,z+.25,1.09,.44,.66,'#8cdd2f',j*.56);
   if(p.phase===2)gem(x,1+.11*sin(6*t),z-.3,.74,aqua,t);
   if(p.phase===3)orb(x,.86,z-.35,.51+p.age*.16,.79,.63,'#bbf46a');
   if(p.phase===4)bloom(x,1,z-.09,1.27,p.age>4?cream:[pink,violet,'#ff8534'][i%3],t)
  })
 }
});

addCart({
 name:'Beat Bots',genre:T('Rhythm','Ritme'),category:'Petualangan',palette:night,
 hint:T('Tap the lanes or press ← ↑ ↓ → as notes cross the white line. Hit 28 of 40 notes.','Ketuk lajur atau tekan ← ↑ ↓ → saat nada melewati garis putih. Raih 28 hit dari 40 nada.'),
 cover(t){
  group(0,0,0,0,0,0,1.31,()=>bot(rose,t));
  for(let i of [-1,1])soft(i*1.29,0,.34,.43,1.11,.77,ink)
 },
 start(s){
  s.notes=range(40,i=>({lane:ri(0,3),at:1.89+i*.46}));s.hit=0;s.combo=0;s.held=0;s.lane=-1
 },
 tapAt(s,x){this.strike(s,cl(Math.floor((x+5)/2.5),0,3))},
 act(s,k){let n=['left','up','down','right'].indexOf(k);if(n>=0)this.strike(s,n)},
 strike(s,lane){
  s.held=.17;s.lane=lane;
  let n=s.notes.find(o=>!o.used&&o.lane===lane&&abs(o.at-s.age)<.182);
  if(!n){s.combo=0;sfx('bad');return}
  n.used=true;s.hit++;s.combo++;
  reward(s,(abs(n.at-s.age)<.083?65:30)+s.combo*2,(lane-1.5)*2.5,3.42,pads4[lane],'tone'+lane)
 },
 tick(s,d){
  s.held-=d;
  for(let n of s.notes)if(!n.used&&s.age>n.at+.182){n.used=true;s.combo=0}
  if(s.age>s.notes.at(-1).at+.43){s.over=true;s.win=s.hit>=28}
 },
 stats:s=>s.hit+'/40 · '+s.combo+'×',
 paint(s,t){
  table(10.16,10.36,ink);
  for(let i=0;i<4;i++){
   let x=(i-1.5)*2.5;
   box(x,.06,0,2.29,.12,10.1,i===s.lane&&s.held>0?pads4[i]:'#3d306c');
   let [a,b]=DIR[['left','up','down','right'][i]];
   for(let j of [-1,1])bar(x+a*.42,4.43+b*.42,x-a*.23+j*b*.45,4.43-b*.23+j*a*.45,.16,cream,.27)
  }
  bar(-5,3.42,5,3.42,.18,cream,.24);
  for(let n of s.notes){
   let z=3.42-(n.at-s.age)*5.74;
   if(!n.used&&z> -5.35)soft((n.lane-1.5)*2.5,.34,z,1.89,.45,.63,pads4[n.lane])
  }
 }
});

function penguin(t){
 orb(0,0,0,1.74,2.12,1.56,'#25294e');orb(0,-.28,.37,1.39,1.58,1.16,cream);
 eyes(.32,.33,.76,.19);soft(0,.091,.91,.51,.21,.36,gold);
 for(let i of [-1,1]){
  soft(i*.4,-.91,.24,.68,.31,.96,orange);
  orb(i*.86,-.25,0,.39,.94,.66,ink,0,0,i*(.41+.23*sin(4*t)))
 }
}
addCart({
 name:'Ice Slide',genre:T('Ice maze','Labirin es'),category:'Petualangan',palette:frost,...grid(7,1.411),swipe:true,scale:1.27,
 hint:T('Swipe or use the arrows. The penguin slides until something stops it. Reach the gold star on 6 islands.','Usap atau gunakan panah. Penguin terus meluncur sampai terhalang. Raih bintang emas di 6 pulau.'),
 cover:penguin,
 start(s){s.level=0;s.steps=0;this.island(s)},
 glide(s,i,k){
  let j=this.move(i,k);
  while(j>=0&&!s.rocks.has(j)){i=j;j=this.move(j,k)}
  return i
 },
 island(s){
  // Select only a goal discovered by BFS from the actual starting tile.
  s.i=42;s.slide=0;
  for(let attempt=0;attempt<50;attempt++){
   s.rocks=new Set(range(11,()=>ri(0,48)));s.rocks.delete(42);
   let path=new Map([[42,[]]]);
   for(let [i,trail] of path)for(let k of compass){
    let j=this.glide(s,i,k);if(!path.has(j))path.set(j,[...trail,k])
   }
   let [dest,steps]=Array.from(path).at(-1);
   if(steps.length>=Math.min(4+s.level,8)||attempt===49&&steps.length>0){s.dest=dest;s.solution=steps;return}
  }
  s.rocks.clear();s.dest=6;s.solution=['up','right']
 },
 tapAt(){},
 act(s,k){
  if(s.slide||!DIR[k])return;
  let i=this.glide(s,s.i,k);if(i===s.i)return;
  s.from=s.i;s.i=i;s.steps++;s.slide=.28;sfx('flip')
 },
 tick(s,d){
  if(!s.slide)return;
  s.slide=Math.max(0,s.slide-d);
  if(!s.slide&&s.i===s.dest){
   reward(s,150,this.x(s.i),this.z(s.i),gold,'level');
   if(++s.level===6){s.score+=Math.max(0,900-s.steps*9);won(s)}else this.island(s)
  }
 },
 stats:s=>T('Island ','Pulau ')+Math.min(s.level+1,6)+'/6 · '+s.steps+T(' moves',' langkah'),
 paint(s,t){
  table(10.09,10.09,ice,sea);
  for(let i=0;i<49;i++){
   let x=this.x(i),z=this.z(i);
   if(s.rocks.has(i))soft(x,.48,z,1.34,1.14,1.33,'#3374bd');
   else flat('box',x,.07,z,1.34,.16,1.34,(i%2)?'#99dcff':'#71cfff')
  }
  gem(this.x(s.dest),.67,this.z(s.dest),1.08,gold,t*3);
  let f=s.slide/.28;
  mascot(this.x(s.i)*(1-f)+this.x(s.from??s.i)*f,this.z(s.i)*(1-f)+this.z(s.from??s.i)*f,.55,()=>penguin(t))
 }
});

addCart({
 name:'Maze Moon',genre:T('Expedition','Ekspedisi'),category:'Petualangan',palette:night,...grid(9,1.1),swipe:true,
 hint:T('Arrows or swipe to collect three crystals. Enter the green portal before time runs out.','Panah atau usap untuk mengambil tiga kristal. Masuk ke portal hijau sebelum waktu habis.'),
 cover(t){group(0,0,0,0,0,0,1.21,()=>bot(gold,t));gem(1.16,.32,.72,.91,aqua,t*3)},
 start(s){s.level=0;s.left=105;this.maze(s)},
 maze(s){
  let open=new Set([0]),stack=[0];
  while(stack.length){
   let a=stack.at(-1),choices=[];
   for(let k of compass){
    let b=this.move(a,k);if(b<0)continue;
    let c=this.move(b,k);if(c>=0&&!open.has(c))choices.push([b,c])
   }
   if(!choices.length){stack.pop();continue}
   let [b,c]=pick(choices);stack.push(c);open.add(b);open.add(c)
  }
  let rooms=[...open].filter(i=>i!==0&&i!==80);s.gems=[rooms[10],rooms[23],rooms[37]];
  s.open=open;s.i=0;s.cool=.1
 },
 act(s,k){
  if(!DIR[k])return;
  let next=this.move(s.i,k);s.cool=.157;if(!s.open.has(next))return;
  s.i=next;sfx('tick');
  if(s.gems.includes(next)){s.gems=s.gems.filter(j=>j!==next);reward(s,75,this.x(next),this.z(next),aqua)}
  if(next===80&&!s.gems.length){
   reward(s,150,4,4,mint,'good');
   if(++s.level===3){s.score+=Math.ceil(s.left)*8;won(s)}else this.maze(s)
  }
 },
 tapAt(){},
 tick(s,d,k){
  timer(s,d);s.cool-=d;
  if(s.cool<=0){let dir=compass.find(v=>k[v]);if(dir)this.act(s,dir)}
 },
 stats:s=>secs(s)+' · '+(3-s.gems.length)+'/3 · Lv '+Math.min(3,s.level+1),
 paint(s,t){
  table(10,10,'#231734',violet);
  for(let i=0;i<81;i++){
   let x=this.x(i),z=this.z(i);
   if(!s.open.has(i))box(x,.36,z,1.09,.84,1.09,'#7a55ca');
   else if(s.gems.includes(i))gem(x,.56,z,.82,aqua,t*3)
  }
  ring(4.4,4.4,.44,s.gems.length?rose:mint,.14,14,.14);
  mascot(this.x(s.i),this.z(s.i),.47,()=>bot(gold,t),.65)
 }
});
