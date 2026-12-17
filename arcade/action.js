// Turbo Bay: curved coastal road with banked steering and boost pickups.
const curve=z=>1.55*sin(z*.127)+.67*sin(z*.28);
addCart({
 name:'Turbo Bay',category:'Aksi',genre:T('Racing','Balap'),palette:sunset,pitch:1.03,span:10.9,
 hint:T('← → or drag to steer. Grab blue crystals, then hold A for turbo.','← → atau seret untuk menyetir. Ambil kristal biru lalu tahan A untuk turbo.'),
 cover(){group(0,0,0,2.46,-.43,0,1.35,()=>miniCar('#ff314e'))},
 start(s){Object.assign(s,{x:0,v:0,km:0,boost:1,traffic:[],next:9,shield:0})},
 dragAt(s,x){s.to=x},
 tick(s,d,k){
  let turbo=k.a&&s.boost>0;s.shield-=d;
  if(turbo)s.boost-=d;
  let v=5.7+Math.min(6,s.km*.019)+(turbo?5:0),a=axis(k);
  if(a)s.to=null;
  s.v+=((s.to!=null?cl((s.to-s.x)*11,-11,11):a*10)-s.v)*d*15;
  s.km+=d*v;
  let centre=curve(s.km);
  s.x=cl(s.x+s.v*d,centre-3.16,centre+3.16);
  if(s.next<s.km+11){
   let lane=ri(-1,1);
   s.traffic.push({x:curve(s.next)+lane*2.42,m:s.next,boost:false});
   if(Math.random()<.62)s.traffic.push({x:curve(s.next)+(lane===0?1:0)*2.42,m:s.next,boost:true});
   s.next+=rnd(5.3,7.7)
  }
  for(let o of s.traffic){
   if(o.got||abs(o.m-s.km)>1.23||abs(s.x-o.x)>1.02)continue;
   if(o.boost){s.boost=Math.min(4,s.boost+1);reward(s,60,o.x,3,aqua)}
   else if(turbo)reward(s,95,o.x,3,orange,'boom2');
   else if(s.shield<=0){s.hp--;s.shield=1.45;sfx('hit');spark(s,s.x,3,pink)}
   o.got=true
  }
  s.traffic=s.traffic.filter(o=>o.m>s.km-4&&!o.got);
  s.score+=Math.floor(s.km)-Math.floor(s.km-d*v);s.turbo=turbo
 },
 stats:s=>hearts(s)+' · Turbo '+Math.ceil(s.boost)+'s',
 paint(s,t){
  table(16,11.6,'#1d9da4','#16667c');
  for(let j=-4;j<11;j++){
   let a=Math.floor(s.km)+j,z=3+s.km-a,c=curve(a),b=curve(a+1),p=(b+c)/2;
   flat('box',p,.05,z-.49,7.61,.1,1.12,'#343350');
   for(let i of [-1,1]){
    bar(c+i*3.74,z,b+i*3.74,z-1,.23,a%2?cream:rose,.16);
    if(a%2)bar(c+i*1.24,z,b+i*1.24,z-.55,.085,cream,.13);
    if(a%4===0)pine(c+i*4.79,0,z,.57,'#44db87')
   }
  }
  for(let o of s.traffic){
   let z=3+s.km-o.m;
   if(o.boost)gem(o.x,.69,z,.91,aqua,t*4);
   else group(o.x,.48,z,0,0,0,.78,()=>miniCar(gold))
  }
  if(s.shield<=0||sin(t*23)>0)group(s.x,.52,3,-s.v*.018,0,-s.v*.012,.82,()=>miniCar('#ff344f'));
  if(s.turbo)for(let i of [-1,1])orb(s.x+.33*i,.36,4.3,.29,.35,1.22,aqua)
 }
});

function frog(t){
 soft(0,0,0,1.66,1.08,1.29,'#82df22');orb(0,-.22,.28,1.33,.86,1,cream);
 for(let i of [-1,1]){
  orb(.49*i,.48,.14,.73,.76,.72,'#82df22');orb(.49*i,.5,.35,.56,.58,.58,cream);
  soft(.68*i,-.52,.29,.64,.29,.7,'#5ec52b');orb(.59*i,.02,.65,.31,.13,.11,pink)
 }
 eyes(.49,.52,.65,.26,sin(t*4)>.98);orb(0,.014,.78,.44,.15,.05,dark)
}
addCart({
 name:'River Hop',category:'Aksi',genre:T('River crossing','Seberang sungai'),palette:reef,scale:1.44,
 hint:T('Arrows or swipe to hop across the logs. Reach the far bank 5 times.','Panah atau usap untuk melompat di atas kayu. Capai seberang 5 kali.'),swipe:true,
 cover:frog,
 start(s){Object.assign(s,{x:0,row:0,round:0,clock:0,hop:0,logs:[]});this.reset(s)},
 reset(s){s.x=0;s.row=0;s.hop=0;s.clock=27;s.logs=range(5,j=>({x:rnd(0,4),v:(j%2?1:-1)*(1+j*.24+s.round*.21),w:3.68-j*.14}))},
 act(s,k){
  if(k==='a')k='up';
  if(!DIR[k]||s.hop>0)return;
  s.ox=s.x;s.or=s.row;s.x=cl(s.x+DIR[k][0]*1.48,-6,6);s.row=cl(s.row-DIR[k][1],0,6);s.hop=.19;sfx('jump')
 },
 tick(s,d){
  s.clock-=d;
  for(let l of s.logs)l.x=wrap(l.x+d*l.v,6);
  if(s.hop>0){s.hop=Math.max(0,s.hop-d);if(s.hop)return}
  if(s.row===6){
   reward(s,100+Math.ceil(s.clock)*3,s.x,-4,mint,'level');
   if(++s.round===5)won(s);else this.reset(s);return
  }
  let log=s.logs[s.row-1];
  if(log)s.x+=d*log.v;
  if(s.clock<=0||abs(s.x)>6.68||log&&abs(wrap(s.x-log.x+3,6)-3)>log.w/2){
   sfx('bad');spark(s,s.x,4.5-1.5*s.row,aqua);s.hp--;this.reset(s)
  }
 },
 stats:s=>hearts(s)+' · '+s.round+'/5 · '+Math.ceil(s.clock)+'s',
 paint(s,t){
  table(14,10.8,'#148eb5',sea);
  for(let i of [-1,1]){
   box(0,.1,4.55*i,14,.41,1.56,'#86d146');
   for(let j of [-1,1])pine(j*6,.26,i*4.64,.41,'#168555')
  }
  s.logs.forEach((l,j)=>{
   for(let n=-2;n<2;n++){
    let x=l.x+n*6,z=3-1.5*j;
    if(abs(x)>8)continue;
    shape('drum',x,.17,z,1.08,l.w,1.08,'#c57033',0,0,PI/2);
    for(let i of [-1,1])box(x+i*(l.w*.5-.28),.67,z,.14,.12,.63,'#ffd579')
   }
  });
  let f=s.hop/.19;
  mascot(s.x+((s.ox??s.x)-s.x)*f,4.5-(s.row+((s.or??0)-s.row)*f)*1.5,.63,()=>frog(t),1.07+sin(f*PI)*1.55)
 }
});

function whale(t){
 orb(0,0,0,2.18,1.62,1.5,'#36b5ff');orb(.18,-.36,.12,1.87,.97,1.36,cream);
 for(let i of [-1,1])orb(-1.16,.23,.32*i,.79,.28,.65,'#48aeff',.58*i,0,.46*sin(t*8));
 orb(.51,.16,.649,.25,.26,.17,ink);orb(.55,.207,.731,.071,.07,.06,cream);
 orb(-.1,-.22,.7,.79,.34,.32,'#178aec',0,0,sin(t*10)*.45)
}
addCart({
 name:'Sky Fins',category:'Aksi',genre:T('Flying','Terbang'),palette:frost,pitch:1.43,scale:1.49,
 hint:T('Tap or press A to flap. Pass the coral gates without touching them.','Ketuk atau tekan A untuk mengepak. Lewati gerbang karang tanpa menyentuhnya.'),
 cover:whale,
 start(s){Object.assign(s,{z:0,v:0,go:false,gates:[{x:3,z:-.5},{x:9,z:1.37}],passed:0})},
 act(s,k){if(k==='a'||k==='up'){s.go=true;s.v=-6.15;sfx('jump')}},
 tapAt(s){this.act(s,'a')},
 tick(s,d){
  if(!s.go)return;
  s.v+=16*d;s.z+=s.v*d;
  if(abs(s.z)>4.75)s.over=true;
  for(let p of s.gates){
   p.x-=d*(4.05+Math.min(3.6,s.passed*.085));
   if(abs(p.x+3)<.98&&abs(p.z-s.z)>1.46)s.over=true;
   if(!p.got&&p.x< -4){p.got=true;s.passed++;reward(s,25,-3,s.z)}
  }
  if(s.gates[0].x< -9){s.gates.shift();s.gates.push({x:s.gates[0].x+6,z:rnd(-2.18,2.18)})}
 },
 stats:s=>s.go?s.passed+T(' gates',' gerbang'):T('A to fly','A untuk terbang'),
 paint(s,t){
  for(let i=0;i<16;i++)orb(wrap(i*5.4-t*1.4,20)-10,-2,sin(i*9)*5,2.6,.83,.84,'#ffffff');
  for(let p of s.gates)for(let i of [-1,1]){
   let z=p.z+i*1.93;
   soft(p.x,.15,z+i*3.92,1.08,1,7.9,'#e65583');soft(p.x,.22,z+i*.22,1.41,1.13,.51,'#ff9c72');
   for(let j=1;j<5;j++)box(p.x,.7,z+i*j*1.04,.83,.07,.09,cream)
  }
  group(-3,.52,s.go?s.z:sin(t*3)*.22,-cl(s.v*.05,-.5,.5),-1.15,0,.58,()=>whale(t))
 }
});
function lander(flame){
 soft(0,.04,0,1.5,1.25,1.36,cream);soft(0,.15,.56,1.03,.71,.44,'#233c73');
 soft(0,.21,.76,.65,.29,.11,aqua);
 for(let i of [-1,1]){
  box(.69*i,-.61,0,.14,.81,.22,orange,0,0,i*.49);box(.89*i,-.94,0,.47,.17,.5,dark)
 }
 if(flame)shape('cone',0,-1,0,.54,1.12,.55,gold,0,PI)
}
addCart({
 name:'Moon Dock',category:'Aksi',genre:T('Landing','Pendaratan'),palette:night,pitch:1.48,scale:1.27,
 hint:T('Hold A or the screen to fight gravity. Steer to the pad with ← → or drag. Touch down below 2.5.','Tahan A atau layar untuk melawan gravitasi. Arahkan ke landasan dengan ← → atau seret. Turun di bawah 2,5.'),
 cover:()=>lander(true),
 start(s){s.level=0;this.reset(s)},
 reset(s){Object.assign(s,{x:0,z:-3.6,vx:0,vz:0,tx:null,fuel:5,goal:pick([-1,1])*rnd(1.3,4.9)})},
 dragAt(s,x){s.tx=x},
 act(){},
 tick(s,d,k){
  let a=axis(k);if(a)s.tx=null;
  s.fire=(k.a||k.up||k.ptr)&&s.fuel>0;
  if(s.fire)s.fuel-=d;
  s.vx+=((s.tx==null?a*4:cl((s.tx-s.x)*3,-4,4))-s.vx)*d*4;
  s.vz=cl(s.vz+d*(2.35+s.level*.18-(s.fire?6.8:0)),-4,8);
  s.x=cl(s.x+s.vx*d,-6,6);s.z+=s.vz*d;
  if(s.z< -4.1){s.z=-4.1;s.vz=0}
  if(s.z>=3.55){
   if(abs(s.x-s.goal)<1.28&&s.vz<2.5&&abs(s.vx)<2){
    reward(s,150+Math.floor(s.fuel*35),s.x,3.7,mint,'level');if(++s.level===5)won(s)
   }else{s.hp--;sfx('bad');spark(s,s.x,3.5,orange)}
   if(!s.over)this.reset(s)
  }
 },
 stats:s=>hearts(s)+' · '+s.level+'/5 · ↓ '+Math.max(0,s.vz).toFixed(1),
 paint(s,t){
  orb(-4,-3,-2,3.7,3.7,3.7,'#7652cb');
  for(let i=-10;i<=10;i++)low(i,-.6,5.21,2,1.73,1.68,'#857da7',i);
  box(s.goal,.38,4.22,3.18,.71,.35,mint);
  for(let i of [-1,1])orb(s.goal+i*1.42,.73,4,.21,.24,.21,sin(t*8)>0?gold:cream);
  bar(s.x,3.95,s.x,3.64,.13,s.vz<2.5?mint:rose);
  mascot(s.x,s.z,.59,()=>lander(s.fire),.84,-s.vx*.077);
  box(-3+s.fuel*.6,.55,-4.22,Math.max(.02,s.fuel*1.2),.14,.15,s.fuel<1?rose:aqua)
 }
});

addCart({
 name:'Peak Stack',category:'Aksi',genre:T('Precision','Ketepatan'),palette:candySky,pitch:.65,
 hint:T('Tap or press A when the block lines up. Overhanging pieces fall off. Stack 25 levels.','Ketuk atau tekan A saat balok sejajar. Potongan yang meleset akan jatuh. Susun 25 tingkat.'),
 cover(t){for(let i=0;i<5;i++)box(i===4?sin(t*3):0,i*.56-1.12,0,2.53,.54,2.16,candy[i],.51)},
 start(s){Object.assign(s,{pile:[{x:0,z:0,w:4.6,h:4.6}],fall:[],phase:-PI/2})},
 active(s){
  let a={...s.pile.at(-1)},key=s.pile.length%2?'x':'z';a[key]+=sin(s.phase)*5.4;
  return a
 },
 act(s,k){
  if(k!=='a')return;
  let last=s.pile.at(-1),a=this.active(s),key=s.pile.length%2?'x':'z',dim=key==='x'?'w':'h',gap=a[key]-last[key];
  if(abs(gap)>=a[dim]){s.over=true;return}
  if(abs(gap)<.19){a[key]=last[key];reward(s,80,a.x,a.z,mint,'bonus')}
  else{
   let cut={...a,v:0,y:0,angle:0};
   cut[key]+=Math.sign(gap)*(a[dim]-abs(gap))/2;cut[dim]=abs(gap);
   s.fall.push(cut);a[dim]-=abs(gap);a[key]-=gap/2;s.score+=20;sfx('pad')
  }
  s.pile.push(a);s.phase=-PI/2;if(s.pile.length===26)won(s)
 },
 tapAt(s){this.act(s,'a')},
 tick(s,d){s.phase+=d*(1.22+s.pile.length*.049);for(let p of s.fall){p.y-=d*(p.v+=24*d);p.angle+=d*4}s.fall=s.fall.filter(p=>p.y>-11)},
 stats:s=>s.pile.length-1+'/25',
 paint(s,t){
  camera(aspect,Math.max(12,18/aspect),.64,-.53,0,.5,.48);
  let block=(a,y,c,r=0)=>box(a.x,y,a.z,a.w,.54,a.h,c,0,0,r);
  s.pile.forEach((p,j)=>{if(j>s.pile.length-15)block(p,(j-s.pile.length+1)*.55,candy[j%6])});
  for(let p of s.fall)block(p,p.y,rose,p.angle);
  block(this.active(s),.56,cream)
 }
});

addCart({
 name:'Glow Rally',category:'Aksi',genre:T('Neon duel','Duel neon'),palette:night,
 hint:T('Move the bottom paddle with ← → or drag. Score 5 points before the computer.','Gerakkan pemukul bawah dengan ← → atau seret. Raih 5 poin lebih dulu dari komputer.'),
 cover(){for(let i of [-1,1])soft(.41*i,i*1.18,0,2.47,.41,.7,i>0?rose:aqua,0,0,.18);orb(0,0,.35,1,1,1,cream)},
 start(s){Object.assign(s,{x:0,bot:0,us:0,cpu:0});this.serve(s)},
 serve(s){s.px=0;s.z=0;s.vx=pick([-3,3]);s.vz=5;s.delay=.5},
 dragAt(s,x){s.tx=x},
 act(){},
 tick(s,d,k){
  let a=axis(k);if(a)s.tx=null;s.x=cl(s.x+(s.tx!=null?cl((s.tx-s.x)*17,-14,14):a*11)*d,-5.3,5.3);
  if((s.delay-=d)>0)return;
  s.bot=cl(s.bot+cl((s.px-s.bot+.44*sin(s.age*4))*4,-5.52,5.52)*d,-5.3,5.3);
  s.px+=s.vx*d;s.z+=s.vz*d;
  if(abs(s.px)>6.45){s.px=cl(s.px,-6.45,6.45);s.vx*=-1;sfx('tick')}
  let i=Math.sign(s.vz),p=i>0?s.x:s.bot;
  if(i*s.z>=3.94&&i*s.z<4.4&&abs(p-s.px)<1.62){
   s.vx=(s.px-p)*5;s.vz=-i*Math.min(11,abs(s.vz)+.4);sfx('pad');spark(s,p,s.z,i>0?aqua:rose,5)
  }
  if(abs(s.z)>5.27){
   if(s.z<0){s.us++;s.score+=100;sfx('good')}else{s.cpu++;sfx('bad')}
   if(s.us===5)won(s);else if(s.cpu===5)s.over=true;else this.serve(s)
  }
 },
 stats:s=>T('You ','Kamu ')+s.us+' • '+s.cpu+' CPU',
 paint(s,t){
  table(13.6,10.32,ink,violet);ring(0,0,1.47,violet);
  for(let i=-6;i<=6;i++)bar(i-.26,0,i+.26,0,.06,violet);
  for(let i of [-1,1]){
   bar(i*6.76,-5,i*6.76,5,.1,aqua);
   soft(i>0?s.x:s.bot,.37,4.43*i,2.94,.54,.46,i>0?aqua:rose)
  }
  for(let j=1;j<=5;j++)low(s.px-j*s.vx*.012,.27,s.z-j*s.vz*.012,.38-.05*j,.21,.38-.05*j,gold);
  orb(s.px,.4,s.z,.55,.55,.55,cream)
 }
});
