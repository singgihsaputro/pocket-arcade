// Six original cartridges. The three companion games share a family of meshes.
;(()=>{
const legend=game=>addCart({category:'Legenda',...game});
const sides=[-1,1],coats=['#ff673e','#75e948','#35caff','#bb72ff','#ffc428','#ff6caf'];
const species=['Pijar','Pucuk','Ombu','Kabu','Kinu','Momo'];
const cone=(x,y,z,w,h,c,tilt=0)=>shape('cone',x,y,z,w,h,w,c,0,0,tilt);
function spirit(id,t,level=0){
 const c=coats[id],beat=sin(t*4),trim=level===2?gold:cream;
 group(0,.06*beat,0,0,0,.045*beat,1,()=>{
  if(level)for(let i of sides)for(let j=0;j<3;j++)
   low(i*(.85+j*.15),-.42+j*.27,-.32,1.35,.32,.3,j===1?trim:c,0,0,i*(.3+beat*.14));
  orb(0,-.53,0,1.39,1.38,1.2,c);
  orb(0,-.53,.32,.98,1.07,.78,cream);
  soft(0,.37,.03,1.95,1.54,1.48,c);
  for(let i of sides){
   low(.49*i,-1,.24,.6,.42,.78,trim);
   low(.71*i,-.44+.1*i*beat,.24,.36,.68,.46,c,0,0,i*.48);
   low(.59*i,.21,.774,.26,.135,.07,pink);
   if(id===0||id===4){
    cone(.67*i,1.28,-.08,.66,id===4?.77:1.12,id===4?dark:c,-.26*i);
    cone(.68*i,1.22,.16,.37,.55,trim,-.26*i)
   }else if(id===2||id===3){
    low(.96*i,.74,-.02,.65,id===2?1.35:.72,.42,id===2?ice:rose,0,0,-.85*i);
    if(id===3)cone(.48*i,1.26,0,.48,.8,cream,-.34*i)
   }else low(.4*i,1.3,0,.51,id===1?1.32:1.66,.48,id===1?'#009965':c,0,0,-i*(id===1?.8:.37))
  }
  eyes(.385,.43,.77,.214,sin(t*2)>.985);
  low(0,.18,.798,.21,.13,.12,dark);
  gem(0,.88,.76,.25,level===2?aqua:trim,t);
  if(level===2){
   drum(0,1.63,0,.55,.25,gold);
   for(let i=-1;i<=1;i++)cone(.38*i,1.93,0,.34,.57,gold)
  }
 })
}
function pine(x,z,h){
 box(x,h*.21,z,.24,h*.54,.24,'#8b4542');
 cone(x,h*.55,z,h*.75,h*.83,'#08775c');
 cone(x,h*.82,z,h*.6,h*.72,'#40d571')
}
function meter(x,z,w,v,c){
 box(x,.14,z,w,.12,.34,ink);
 if(v>0)box(x-(1-v)*w/2,.22,z,w*v,.08,.27,c)
}
// Store only the permanent field guide, separate from the score of a run.
const fieldKey='pa-rimba-guide-v1';
function guide(){try{return Number(localStorage.getItem(fieldKey))&63}catch{return 0}}
const popcount=n=>n.toString(2).split('1').length-1;
const nests=[[-5,-3],[0,-3],[5,-3],[-5,2.35],[0,2.35],[5,2.35]];
const marker=s=>4.35*sin(s.clock*(2.5+.32*s.found));
const reach=s=>s.wild.findIndex(([x,z],i)=>!(s.mask>>i&1)&&dist(x-s.x,z-s.z)<1.55);
legend({
 name:'Rimba Gem',genre:T('Monster collecting','Koleksi monster'),palette:garden,scale:1.09,secondary:true,
 hint:T('Approach a monster with the stick or tap it. Press A when the marker is in the green zone. Find 6 friends. B opens the album.','Dekati monster dengan stik atau ketuk monster. Tekan A saat penanda masuk zona hijau. Temukan 6 teman. B membuka album.'),
 cover:t=>spirit(1,t),
 start(s){
  Object.assign(s,{wild:nests.map(p=>p.slice()),x:0,z:0,target:null,mask:0,found:0,focus:-1,clock:0,book:guide(),alert:0,album:false,page:0});
  for(let i=5;i>0;i--){let j=ri(0,i);[s.wild[i],s.wild[j]]=[s.wild[j],s.wild[i]]}
 },
 stats:s=>hearts(s)+' · '+s.found+'/6',
 message(s){
  if(s.album)return '← '+(s.book>>s.page&1?species[s.page]:'???')+T(' → · B Back',' → · B Kembali');
  if(s.alert>s.age)return T('Missed! Try again','Meleset! Coba lagi');
  if(s.focus>=0)return species[s.focus]+T(' · A when the marker is green',' · A saat penanda di hijau');
  return reach(s)>=0?T('A · Befriend ','A · Berteman dengan ')+species[reach(s)]:T('Approach a monster · B Album ','Dekati monster · B Album ')+popcount(s.book)+'/6'
 },
 tick(s,d,k){
  if(s.album)return;
  if(s.focus>=0){s.clock+=d;return}
  let dx=axis(k),dz=vertical(k);
  if(dx||dz)s.target=null;
  else if(s.target){
   dx=s.target[0]-s.x;dz=s.target[1]-s.z;
   if(dist(dx,dz)<.35){s.target=null;this.act(s,'a');return}
  }
  let r=dist(dx,dz)||1;
  s.x=cl(s.x+d*dx*5.9/r,-6,6);s.z=cl(s.z+d*dz*5.9/r,-3.6,3.3)
 },
 tapAt(s,x,z){
  if(s.album){
   const hit=nests.findIndex(([u,v])=>dist(x-u,z-v)<2.2);
   if(hit>=0)s.page=hit;
   return
  }
  if(s.focus>=0||reach(s)>=0&&dist(x-s.x,z-s.z)<1.6)this.act(s,'a');
  else s.target=[cl(x,-6,6),cl(z,-3.6,3.3)]
 },
 act(s,k){
  if(k==='b'&&s.focus<0){
   s.album=!s.album;s.target=null;sfx('flip');return
  }
  if(s.album){
   if(DIR[k]){s.page=wrap(s.page+DIR[k][0]+DIR[k][1],6);sfx('tick')}
   return
  }
  if(k!=='a')return;
  if(s.focus<0){
   s.focus=reach(s);s.clock=0;s.goal=rnd(-2.8,2.8);s.target=null;
   if(s.focus>=0)sfx('flip');return
  }
  const id=s.focus;
  if(abs(marker(s)-s.goal)>.99){
   s.hp--;s.alert=s.age+.6;sfx('bad');if(!s.hp)s.over=true;return
  }
  s.mask|=1<<id;s.book|=s.mask|guide();s.page=id;s.found++;s.focus=-1;s.alert=0;
  try{localStorage.setItem(fieldKey,s.book)}catch{}
  reward(s,120+s.hp*10,s.x,s.z,coats[id]);
  if(s.found===6)won(s)
 },
 paint(s,t){
  if(s.album){
   table(14,10,ink,mint);
   nests.forEach(([x,z],i)=>{
    let unlocked=s.book>>i&1;
    disk(x,z,1.89,unlocked?'#24626a':'#35395e',.08);
    if(unlocked)mascot(x,z,1.08,()=>spirit(i,t+i),1.16);
    else gem(x,.88,z,1.23,'#72769c',t);
    if(s.page===i)cursor(x,z,3.89,gold,.25)
   });
   return
  }
  table(14,10,'#71c651','#135e51');
  for(let i=0;i<11;i++)pine(-6.5+i*1.3,-4.68,1.2+(i%3)*.36);
  for(let i=0;i<12;i++){
   let x=i%2?3:-3,z=i%6*1.44-3.56;
   disk(x,z,.48,'#4dad46');low(x,.23,z,.36,.39,.36,i%3?cream:gold)
  }
  if(s.focus>=0){
   disk(0,0,4.65,'#125053',.06);ring(0,0,4.4,mint,.11);
   mascot(0,-.1,1.78,()=>spirit(s.focus,t),1.55);
   box(0,.21,3.85,9.6,.24,.69,ink);
   box(s.goal,.4,3.85,1.98,.21,.62,mint);
   soft(marker(s),.65,3.85,.26,.35,1.04,cream);return
  }
  s.wild.forEach(([x,z],i)=>{
   disk(x,z,1.19,s.mask>>i&1?'#46af69':'#e8e790',.06);
   if(s.mask>>i&1)gem(x,.47,z,.48,coats[i],t);
   else mascot(x,z,.82,()=>spirit(i,t+i),.94);
   if(i===reach(s))cursor(x,z,2.5,cream,.21)
  });
  const {x,z}=s;
  shadow(x,z,1.5);
  mascot(x,z,.69,()=>{
   soft(0,-.34,0,1.45,1.49,1.2,sea);orb(0,.4,0,1.6,1.4,1.53,'#ffd19c');
   eyes(.3,.39,.74,.18);drum(0,.95,0,1.13,.18,gold);drum(0,1.23,0,.77,.49,orange)
  },1+.08*sin(t*8))
 }
});
const care=[T('Eat','Makan'),T('Train','Latih'),T('Sleep','Tidur')];
const form=s=>s.xp<4?0:s.xp<10?1:2;
const breed=s=>s.xp<4?2:s.power>s.care?3:s.care>s.power?1:5;
legend({
 name:'Flux Hatch',genre:T('Digital evolution','Evolusi digital'),palette:night,scale:1.04,
 hint:T('← → picks a care action, A does it. Eating gives energy, training gives XP, sleep restores. Reach 16 XP in 16 turns.','← → pilih perawatan, A jalankan. Makan memberi energi, latihan memberi XP, tidur memulihkan. Raih 16 XP dalam 16 giliran.'),
 cover:t=>spirit(3,t,2),
 start:s=>Object.assign(s,{i:0,food:2,energy:3,care:0,power:0,xp:0,turn:0,bounce:0,note:''}),
 stats:s=>'XP '+s.xp+T('/16 · Left ','/16 · Sisa ')+(16-s.turn),
 message:s=>s.note&&s.age<s.bounce?s.note:'A '+care[s.i]+T(' · Full ',' · Kenyang ')+s.food+T('/5 · Energy ','/5 · Tenaga ')+s.energy+'/5',
 act(s,k){
  if(DIR[k]){s.i=wrap(s.i+DIR[k][0]+DIR[k][1],3);s.note='';return}
  if(k!=='a')return;
  let stage=form(s);
  s.bounce=s.age+.78;
  if(s.i===0){
   if(s.food===5){s.note=T('Already full','Sudah kenyang');return}
   s.care++;s.food=Math.min(5,s.food+3);s.energy=Math.min(5,s.energy+1);s.xp++
  }else if(s.i===1){
   if(!s.food||s.energy<2){s.note=!s.food?T('Feed it first','Beri makan dulu'):T('Rest first','Pulihkan tenaga dulu');return}
   s.power++;s.food--;s.energy-=2;s.xp+=3
  }else{
   if(s.energy===5){s.note=T('Energy is full','Tenaga penuh');return}
   s.energy=5
  }
  s.turn++;s.note=stage!==form(s)?T('Evolved · ','Evolusi · ')+species[breed(s)]+'!':'';
  reward(s,[15,50,5][s.i],0,0,coats[breed(s)],s.note?'level':'eat');
  if(s.xp>=16){s.verdict=species[breed(s)]+T(' is champion!',' juara!');s.score+=(16-s.turn)*50;won(s)}
  else if(s.turn===16)s.over=true
 },
 tapAt(s,x,z){if(z>1.8)s.i=cl(Math.round(x/3.55)+1,0,2);this.act(s,'a')},
 paint(s,t){
  table(13.8,10,ink,violet);
  for(let i=0;i<3;i++)ring(0,-.62,2.5+i*.38,i===1?violet:aqua,.16);
  for(let i of sides){
   meter(i*3.5,-3.95,5.4,(i<0?s.food:s.energy)/5,i<0?orange:mint);
   for(let j=0;j<4;j++)gem(i*(5+.45*sin(j+t)) ,1,-2+j, .64,coats[(j+2)%6],t+j)
  }
  if(s.age<1.08&&!s.turn){
   mascot(0,-.44,1.64,()=>{
    orb(0,0,0,2.24,2.76,2.2,ice);
    for(let i=-1;i<=1;i++)gem(.72*i,0,1.06-.29*abs(i),.5,violet,t)
   },1.5,.3*sin(t*18))
  }else mascot(0,-.44,1.61,()=>spirit(breed(s),t,form(s)),1.45+Math.max(0,s.bounce-s.age)*abs(sin(s.age*10)));
  for(let i=0;i<3;i++){
   let x=(i-1)*3.55,z=3.35;
   soft(x,.26,z,3,.44,2.04,i===s.i?violet:'#39467d');
   if(s.i===i)cursor(x,z,2.44,gold,.56);
   mascot(x,z,.72,()=>{
    if(!i){orb(0,0,0,1.52,1.54,1.48,rose);low(.3,.8,0,.97,.38,.42,mint,0,0,.43)}
    if(i===1){box(0,0,0,2,.26,.26,cream);for(let j of sides)soft(.9*j,0,0,.52,1.39,.68,aqua)}
    if(i===2){orb(0,0,0,1.72,1.6,.99,gold);orb(.38,.3,.28,1.42,1.41,.88,ink)}
   },.89)
  }
 }
});
const crops=[
 {name:T('Radish','Lobak'),days:1,cost:0,price:4,color:cream},
 {name:T('Tomato','Tomat'),days:2,cost:2,price:12,color:rose},
 {name:T('Pumpkin','Labu'),days:3,cost:5,price:23,color:orange}
];
const fx=i=>i%4*2.24-4.56,fz=i=>Math.floor(i/4)*2.37-1.9;
function produce(id,t){
 const c=crops[id].color;
 if(id===0)cone(0,-.36,0,1.74,1.74,c,PI);
 if(id===2)for(let i=0;i<7;i++)orb(.65*cos(i*TAU/7),-.16,.65*sin(i*TAU/7),1.32,1.84,1.32,c);
 else orb(0,0,0,1.8,1.62,1.8,c);
 for(let i of sides)low(i*.35,1,.1,.53,1.04,.44,'#4be77a',0,0,-i*.89+.15*sin(t*3))
}
function barn(x,z){
 soft(x,1,z,3,2,2.5,'#ef5341');
 for(let i of sides)box(x+i*.9,2.33,z,2.16,.27,3,ink,0,0,-.57*i);
 box(x,.74,z+1.27,1.32,1.5,.11,'#652d36');
 for(let i of sides)box(x,.74,z+1.36,.15,1.76,.08,cream,0,0,i*.72);
 low(x,1.78,z+1.25,.52,.48,.2,gold)
}
const rain=day=>day%3===0;
function farmAction(s){
 let p=s.plots[s.i];
 if(p===null)return T('Plant ','Tanam ')+crops[s.seed].name+' −'+crops[s.seed].cost;
 let c=crops[p.id];
 return p.growth>=c.days?T('Harvest +','Panen +')+c.price:p.wet?T('Already watered','Sudah disiram'):T('Water ','Siram ')+c.name
}
legend({
 name:'Dew Acre',genre:T('Farm sim','Simulasi kebun'),palette:['#036f93','#5ed4e2','#fff3a5'],scale:1.19,pitch:.94,pickY:.22,
 hint:T('Earn 80 coins in 9 days. A plants, waters or harvests. B changes the seed. Six actions a day; ↓ on the last row, then A to sleep.','Kumpulkan 80 koin dalam 9 hari. A tanam, siram atau panen. B ganti benih. Enam aksi per hari, ↓ di baris akhir lalu A untuk tidur.'),
 secondary:true,cover:t=>produce(2,t),
 start:s=>Object.assign(s,{i:5,seed:0,coins:10,day:1,energy:6,plots:Array(12).fill(null),notice:'',until:0}),
 stats:s=>T('Day ','Hari ')+s.day+' · '+s.coins+'/80 · ⚡'+s.energy,
 message(s){
  if(s.until>s.age)return s.notice;
  if(s.i===12)return T('A · Sleep until tomorrow','A · Tidur sampai besok');
  return 'A '+farmAction(s)+T(' · B seed',' · B benih')+(rain(s.day)?T(' · Rain',' · Hujan'):'')
 },
 nextDay(s){
  s.i=Math.min(11,s.i);
  if(s.day===9){s.over=true;return}
  s.day++;s.energy=6;
  for(let p of s.plots)if(p){if(p.wet)p.growth++;p.wet=rain(s.day)}
  sfx('flip')
 },
 act(s,k){
  s.until=0;
  if(DIR[k]){
   if(s.i===12){if(k!=='down')s.i=11;return}
   let [dx,dz]=DIR[k];
   s.i=cl(s.i%4+dx,0,3)+cl(Math.floor(s.i/4)+dz,0,3)*4;
   s.i=Math.min(s.i,12);
   return
  }
  if(k==='b'){s.seed=(s.seed+1)%3;s.notice=crops[s.seed].name+' · '+crops[s.seed].days+T(' d · Sells for ',' hari · Jual ')+crops[s.seed].price;s.until=s.age+1;sfx('tick');return}
  if(k!=='a')return;
  if(s.i===12){this.nextDay(s);return}
  const i=s.i,x=fx(i),z=fz(i),p=s.plots[i];
  if(!p){
   let cost=crops[s.seed].cost;
   if(s.coins<cost){s.notice=T('Pick the free radish with B','Pilih lobak gratis dengan B');s.until=s.age+1.1;return}
   s.coins-=cost;s.plots[i]={id:s.seed,growth:0,wet:rain(s.day)};sfx('pad');spark(s,x,z,mint,4)
  }else if(p.growth>=crops[p.id].days){
   const price=crops[p.id].price;
   s.plots[i]=null;s.coins+=price;reward(s,price*10,x,z);
   if(s.coins>=80){s.score+=100*(9-s.day);won(s);return}
  }else if(!p.wet){p.wet=true;sfx('eat');spark(s,x,z,aqua,5)}
  else return;
  if(--s.energy===0)this.nextDay(s)
 },
 tapAt(s,x,z){
  if(x>3.55){if(z>-.4){this.act(s,'b');return}s.i=12}
  else{
   if(x< -5.68||z< -3.1||z>4.02)return;
   s.i=cl(Math.round((x+4.56)/2.24),0,3)+4*cl(Math.round((z+1.9)/2.37),0,2)
  }
  this.act(s,'a')
 },
 paint(s,t){
  table(14,11,'#90d755','#367354');
  for(let i=0;i<9;i++)pine(-6.4+i*1.12,-4.57,1.4+i%3*.26);
  for(let i=0;i<6;i++)box(-6.25,.43,-3+i*1.39,.37,.91,.38,cream);
  box(-6.25,.62,.45,.17,.19,7.7,'#ffc481');
  barn(5,-2.53);
  if(s.i===12)cursor(5,-2.53,3.56,gold,.3);
  disk(5,1.58,1.45,ink,.11);mascot(5,1.58,.93,()=>produce(s.seed,t),1.14,t*.76);
  s.plots.forEach((p,i)=>{
   let x=fx(i),z=fz(i);
   soft(x,.13,z,2.1,.31,2.23,p?.wet?'#734044':'#ba6941');
   for(let j=-1;j<=1;j++)box(x+.5*j,.3,z,.13,.04,1.64,p?.wet?'#512e32':'#904331');
   if(p){
    let ready=p.growth>=crops[p.id].days;
    mascot(x,z,ready?.69:.24+.4*p.growth/crops[p.id].days,()=>produce(p.id,t),ready?.97:.67);
    if(ready)gem(x+.63,1.35+.09*sin(t*6),z+.5,.34,gold,t);
    else if(p.wet)disk(x+.66,z+.7,.19,aqua,.36)
   }
   if(s.i===i)cursor(x,z,2,gold,.42)
  });
  if(rain(s.day))for(let i=0;i<33;i++)box((i*3.21%14)-7,4-wrap(t*4+i*1.37,4),i*7%11-5,.04,.52,.04,ice,0,0,-.2)
 }
});
// Fighter models face local +Z. Their feet, hands and head follow the stance.
function fighter(robot,enemy,t,walk=0,strike=0,guard=false,hurt=false){
 const color=hurt?cream:enemy?(robot?orange:rose):(robot?aqua:mint);
 const suit=enemy?'#63204e':'#252962',skin=robot?suit:'#ffb387';
 let cycle=walk*sin(t*13),lean=strike*.37;
 for(let i of sides){
  let lift=Math.max(0,i*cycle)*.28,z=i*(.37+.35*cycle);
  soft(.33*i,.61+lift,z*.62,.58,1.02,.63,suit,0,-i*.22,0);
  soft(.36*i,.25+lift,z,.68,.49,.99,robot?color:ink)
 }
 group(0,1.39+.065*cos(t*6),lean,0,guard?-.14:.15*strike,0,1,()=>{
  soft(0,0,0,1.45,1.4,.98,robot?suit:color);
  soft(0,-.38,0,1.48,.25,1,robot?color:dark);
  if(robot){
   soft(0,.33,0,1.7,.72,1.14,color);
   gem(0,.33,.61,.46,cream,t);
   soft(0,1.14,0,1.57,1.14,1.3,ice);
   soft(0,1.16,.51,1.52,.64,.52,ink);
   box(0,1.17,.78,1.17,.14,.08,color);
   for(let i of sides)cone(.78*i,1.68,0,.42,.88,color,-i*.25)
  }else{
   soft(0,1.09,0,1.37,1.29,1.34,skin);
   soft(0,1.62,-.1,1.56,.72,1.59,dark);
   for(let i=-1;i<=1;i++)cone(i*.48,2,-.19,.65,.87,dark,-i*.27);
   soft(0,1.43,0,1.56,.26,1.57,color);
   for(let i of sides)soft(.25*i,1.24,-1.24,.25,.19,1.43,color,0,.18*sin(t*7+i),.34);
   eyes(.32,1.08,.68,.175,hurt);
   soft(0,.73,.56,1.34,.46,.42,suit)
  }
  for(let i of sides){
   let reach=i===1?strike:0;
   let x=i*(guard?.36:.83-.48*reach),y=guard?.94:.14+i*.16+.26*reach,z=guard?.99:.64+.28*i+1.41*reach;
   soft(i*.83,.26,.05,.73,.77,.73,color);
   soft((x+i*.8)/2,y*.67+.1,z*.5,.51,.59,z+.2,skin,0,guard?-.52:0);
   soft(x,y,z,.79,.83,.81,robot?color:suit);
   box(x,y,z+.37,.5,.38,.1,robot?cream:color)
  }
 })
}
const body=(x,z)=>({x,z,life:100,hit:0,punch:0,walk:0,block:false,jump:0});
function actor(p,robot,enemy,t,angle){
 shadow(p.x,p.z,2.2);
 group(p.x,p.jump,p.z,angle,0,p.hit>0?.17:0,robot?.85:1,()=>{
  fighter(robot,enemy,t,p.walk,sin(PI*p.punch/.25),p.block,p.hit>0)
 })
}
function cool(s,d){
 for(let p of [s.me,s.cpu]){
  p.hit=Math.max(0,p.hit-d);p.punch=Math.max(0,p.punch-d);p.walk=0;p.block=false
 }
 s.delay=Math.max(0,s.delay-d);
 s.wait=Math.max(0,s.wait-d)
}
function impact(s,p,damage,direction){
 p.life=Math.max(0,p.life-damage);p.hit=.19;
 p.x=cl(p.x+direction*.53,-6,6);
 spark(s,p.x,p.z,damage>19?gold:cream,12);sfx('hit')
}
function matchBars(s){
 for(let i of sides)meter(i*3.65,-4.4,6.54,(i<0?s.me:s.cpu).life/100,i<0?mint:rose)
}
const toward=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z);
const separate=(p,q)=>dist(p.x-q.x,p.z-q.z);
legend({
 name:'Titan Ring',genre:T('Arena duel','Duel arena'),palette:reef,pitch:.79,span:10.8,width:16.2,secondary:true,scale:.95,
 hint:T('Use the stick to circle the robot. A punches up close, B sends a wave after 3 hits. Dodge the red rings! Beat 3 robots.','Stik untuk mengitari robot. A pukul dari dekat, B gelombang setelah 3 hit. Hindari lingkaran merah! Kalahkan 3 robot.'),
 cover:t=>group(0,-1.63,0,-.43,0,0,1,()=>fighter(true,false,t,.35,.35+.35*sin(t*4))),
 start:s=>Object.assign(s,{me:body(-3,1),cpu:body(3,-1),delay:0,wait:.85,zone:null,charge:0,wave:1,blast:0}),
 stats:s=>'♥ '+s.me.life+' · Bot '+s.wave+'/3 · '+s.cpu.life,
 message:s=>s.zone?T('Get out of the red zone!','Keluar dari zona merah!'):s.charge===3?T('B · Wave ready!','B · Gelombang siap!'):T('A · Close punch · Power ','A · Pukul dekat · Daya ')+s.charge+'/3',
 act(s,k){
  if(s.delay>0||!['a','b'].includes(k))return;
  let p=s.me,q=s.cpu,superMove=k==='b';
  if(superMove&&s.charge<3)return;
  p.punch=.25;s.delay=superMove?.68:.39;
  if(superMove){s.charge=0;s.blast=.42}
  if(separate(p,q)>(superMove?5.8:2.87))return;
  impact(s,q,superMove?45:15,Math.sign(q.x-p.x));
  if(!superMove)s.charge=Math.min(3,s.charge+1);
  reward(s,superMove?100:30,q.x,q.z);
  if(q.life===0){
   if(s.wave===3){won(s);return}
   s.wave++;s.me.life=Math.min(100,s.me.life+18);
   s.cpu=body(p.x<0?5:-5,-1);s.zone=null;s.wait=1.12
  }
 },
 tapAt(s){this.act(s,'a')},
 tick(s,d,k){
  cool(s,d);s.blast=Math.max(0,s.blast-d);
  let p=s.me,q=s.cpu,dx=axis(k),dz=vertical(k),r=dist(dx,dz)||1;
  p.walk=dx||dz?1:0;
  p.x=cl(p.x+dx*d*6.6/r,-6,6);p.z=cl(p.z+dz*d*6.6/r,-3,4);
  let gap=separate(p,q),a=toward(q,p);
  if(gap<1.67){
   p.x=cl(q.x+sin(a)*1.67,-6,6);p.z=cl(q.z+cos(a)*1.67,-3,4)
  }
  if(s.zone){
   if(!s.wait){
    q.punch=.25;
    if(separate(p,s.zone)<2.1){
     impact(s,p,13+3*s.wave,Math.sign(p.x-q.x));if(!p.life)s.over=true
    }
    s.zone=null;s.wait=.76
   }
  }else if(gap>2.14){
   q.walk=1;let step=d*(2.6+.54*s.wave);
   q.x+=step*sin(a);q.z+=step*cos(a)
  }else if(!s.wait){s.zone={x:p.x,z:p.z};s.wait=.89-.09*s.wave;sfx('tick')}
 },
 paint(s,t){
  let p=s.me,q=s.cpu;
  table(15,11,'#253967',aqua);
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)box(i*2,.013,j*2,1.93,.04,1.93,(i+j)%2?'#2b4a7e':'#345997');
  ring(0,0,4.84,aqua);ring(0,0,1.38,mint);
  for(let i of sides)for(let j of sides){
   drum(i*7.15,1.14,j*4.96,.34,2.31,ink);drum(i*7.15,2.36,j*4.96,.38,.26,aqua)
  }
  matchBars(s);
  if(s.zone){
   let {x,z}=s.zone;disk(x,z,2.1,'#ac2955',.14);ring(x,z,2.1,rose,.2);ring(x,z,2.1*s.wait/(.89-.09*s.wave),gold,.24)
  }
  if(s.blast)ring(p.x,p.z,5.8*(1-s.blast/.42),gold,.46,30,.26);
  ring(p.x,p.z,1.18,s.charge===3?gold:mint,.25);
  actor(p,true,false,t,toward(p,q));actor(q,true,true,t,toward(q,p))
 }
});
function round(s){
 Object.assign(s,{me:body(-3,0),cpu:body(3,0),wait:.72,delay:0,combo:0,last:-2,air:0,windup:false,breakTime:0,parry:0})
}
function finishRound(s){
 if(s.cpu.life===0){s.wins++;s.score+=s.me.life*3}else s.losses++;
 if(s.wins===2)won(s);
 else if(s.losses===2)s.over=true;
 else s.breakTime=1.15
}
legend({
 name:'Neon Clash',genre:T('Combo duel','Duel kombo'),palette:sunset,pitch:.19,span:8.6,width:15.9,secondary:true,scale:.94,
 hint:T('← → step in and out, ↑ jumps, A combos, hold B to block. Strike back after a block. Win two rounds.','← → maju mundur, ↑ lompat, A kombo, tahan B untuk menangkis. Serang balik setelah tangkisan. Menangkan dua ronde.'),
 cover:t=>group(0,-1.7,0,.6,0,0,1,()=>fighter(false,false,t,.4,.5+.5*sin(t*4))),
 start(s){s.wins=0;s.losses=0;round(s)},
 stats:s=>s.me.life+' HP · '+s.wins+' vs '+s.losses+' · '+s.cpu.life+' HP',
 message(s){
  if(s.breakTime)return s.cpu.life?T('Round to your rival','Ronde untuk rival'):T('Round to you!','Ronde untukmu!');
  if(s.parry>0)return T('A · Strike back!','A · Serang balik!');
  if(s.windup)return T('B · Block now!','B · Tangkis sekarang!');
  return s.combo&&s.age-s.last<.8?T('Combo ×','Kombo ×')+s.combo:T('↑ Jump · A Attack · B Block','↑ Lompat · A Serang · B Tangkis')
 },
 tapAt(s){this.act(s,'a')},
 act(s,k){
  if(s.breakTime)return;
  const p=s.me,q=s.cpu;
  if(k==='up'&&!s.air){s.air=.76;sfx('jump')}
  if(k!=='a'||s.delay||p.hit>0||p.block)return;
  p.punch=.25;s.delay=.305;
  if(abs(p.x-q.x)>(p.jump?3.35:2.96)){s.combo=0;return}
  if(!s.windup&&!s.parry&&!s.air&&s.wait<.28&&s.wait>0){q.block=true;sfx('pad');return}
  s.combo=s.age-s.last<.76?s.combo%3+1:1;s.last=s.age;
  let damage=s.parry?32:p.jump?19:s.combo===3?22:11;
  s.parry=0;
  impact(s,q,damage,1);reward(s,damage*s.combo,q.x,0,rose);
  if(!q.life)finishRound(s)
 },
 tick(s,d,k){
  if(s.breakTime){
   if((s.breakTime-=d)<=0)round(s);
   return
  }
  cool(s,d);
  const p=s.me,q=s.cpu;
  s.air=Math.max(0,s.air-d);p.jump=1.86*sin(PI*s.air/.76);
  s.parry=Math.max(0,s.parry-d);
  p.block=!!(k.b||k.down)&&!s.air&&!p.punch;
  let dx=p.block?0:axis(k);
  p.walk=abs(dx);p.x=cl(p.x+dx*d*6.75,-6,q.x-1.79);
  let gap=q.x-p.x;
  if(s.windup){
   if(!s.wait){
    q.punch=.25;s.windup=false;s.wait=.76;
    if(gap<3.14&&p.jump<.95){
     if(p.block){s.parry=.6;spark(s,p.x+.8,0,aqua);sfx('pad')}
     else{impact(s,p,18+s.wins*3,-1);s.combo=0;if(!p.life)finishRound(s)}
    }
   }
  }else if(gap>2.37&&!q.hit){q.walk=1;q.x-=d*(3.42+s.wins)}
  else if(!s.wait&&gap<=2.37){s.windup=true;s.wait=.55-.09*s.wins;sfx('tick')}
  else q.block=s.wait>0&&s.wait<.28
 },
 paint(s,t){
  const p=s.me,q=s.cpu;
  group(0,-1.75,0,0,0,0,1,()=>{
   // Rooftop skyline, inset strips and the two combatants.
   for(let i=-6;i<=6;i++){
    let h=2+1.3*cos(i*4);
    box(i*1.45,h/2,-7,1.39,h,1,ink);
    for(let j=0;j<4;j++)box(i*1.45,h-.3-j*.51,-6.46,.93,.14,.09,j%2?rose:violet)
   }
   box(0,-.57,0,17,1.12,6.4,ink);
   box(0,-.23,3.21,17,.16,.07,rose);
   for(let i=-7;i<8;i++)box(i,.01,0,.047,.05,6.1,violet);
   for(let j of sides)box(0,.03,j*2.86,16,.045,.08,aqua);
   if(s.windup)gem(q.x,4+.11*sin(t*17),0,.73,gold,t*4);
   actor(p,false,false,t,1.1);actor(q,false,true,t,-1.1);
   for(let i of sides){
    let v=(i<0?p:q).life/100;
    box(i*3.6,4.91,0,6.43,.32,.14,ink);
    if(v)box(i*(6.8-v*3.2),4.91,.13,6.4*v,.19,.13,i<0?mint:rose)
   }
  })
 }
});
// Element cycle: fire beats leaf, leaf beats tide, tide beats fire.
const elements=[T('Fire','Api'),T('Leaf','Daun'),T('Water','Air')];
const advantage=(a,b)=>wrap(b-a,3)===1;
const waveHP=n=>8+2*n;
legend({
 name:'Rune Relay',genre:T('Element strategy','Strategi elemen'),palette:candySky,scale:1.11,secondary:true,pitch:.81,
 hint:T('← → switch friends. Fire beats Leaf, Leaf beats Water, Water beats Fire. A attacks, B heals 5 HP for 2 runes. Win 5 duels.','← → ganti teman. Api unggul atas Daun, Daun atas Air, Air atas Api. A serang, B pulihkan 5 HP dengan 2 rune. Menang 5 duel.'),
 cover:t=>spirit(0,t,1),
 start:s=>Object.assign(s,{i:0,foe:ri(0,2),round:1,hp:18,enemy:10,runes:0,turn:0,pulse:0,hit:false}),
 stats:s=>hearts(s)+' · Duel '+s.round+T('/5 · Rival ','/5 · Lawan ')+s.enemy,
 message(s){
  const strong=advantage(s.i,s.foe);
  return elements[s.i]+(strong?' ★':'')+' vs '+elements[s.foe]+' · A '+(strong?6:s.i===s.foe?3:1)+' DMG · B '+s.runes+'/2'
 },
 act(s,k){
  if(DIR[k]){s.i=wrap(s.i+DIR[k][0]+DIR[k][1],3);sfx('flip');return}
  if(k==='b'&&s.runes===2&&s.hp<18){
   s.hp=Math.min(18,s.hp+5);s.runes=0;spark(s,-3,0,mint);sfx('eat');return
  }
  if(k!=='a'||s.pulse>.22)return;
  const strong=advantage(s.i,s.foe);
  s.hit=strong;s.pulse=.48;s.turn++;
  s.enemy-=strong?6:s.i===s.foe?3:1;
  if(strong)s.runes=Math.min(2,s.runes+1);
  if(s.enemy<=0){
   reward(s,100*s.round,3,0,gold);
   if(s.round===5){s.enemy=0;won(s);return}
   s.enemy=waveHP(++s.round)
  }else{
   s.hp=Math.max(0,s.hp-(strong?2:s.i===s.foe?4:6));sfx('hit');
   spark(s,-3,0,rose);if(!s.hp){s.over=true;return}
  }
  s.foe=wrap(s.foe+ri(1,2),3)
 },
 tick(s,d){s.pulse=Math.max(0,s.pulse-d)},
 tapAt(s,x,z){
  if(z>2.35){s.i=cl(Math.round(x/3.2)+1,0,2);return}
  this.act(s,x< -1?'b':'a')
 },
 paint(s,t){
  table(14,10.9,ink,'#693baf');
  let lunge=sin(PI*s.pulse/.48);
  for(let j of sides){
   let i=j<0?s.i:s.foe,x=3.55*j,c=coats[i];
   disk(x,-.48,2.76,'#483474',.07);ring(x,-.48,2.7,c,.12,24,.16);
   meter(x,-4.13,5.3,j<0?s.hp/18:s.enemy/waveHP(s.round),c);
   group(x+(j<0?1.4:.25)*lunge,1.48,-.16,-.66*j,-.62,.16*lunge,1.65,()=>spirit(i,t+j,j<0?0:1))
  }
  if(s.pulse)gem(3.45-7*s.pulse/.48,1.54,0,s.hit?1.2:.66,coats[s.i],t*8);
  for(let i=0;i<3;i++){
   let x=(i-1)*3.2;
   drum(x,.22,3.56,1.18,.46,i===s.i?cream:violet);
   gem(x,.88,3.56,1.08,coats[i],t);
   if(i===s.i)cursor(x,3.56,2.41,gold,.42)
  }
 }
});
})();
