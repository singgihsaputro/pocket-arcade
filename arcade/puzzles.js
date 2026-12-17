// Shared square-board controls and geometry. All boards use row-major indices.
function grid(n,step=9.52/n){
 const mid=(n-1)/2;
 const x=i=>(i%n-mid)*step,z=i=>(Math.floor(i/n)-mid)*step;
 const pos=(a,b)=>{let u=Math.round(a/step+mid),v=Math.round(b/step+mid);return u<0||u>=n||v<0||v>=n?-1:u+v*n};
 return {
  n,x,z,pos,step,
  move(i,k){let d=DIR[k];return d?pos(x(i)+d[0]*step,z(i)+d[1]*step):-1},
  tapAt(s,a,b){let i=pos(a,b);if(i>=0){s.i=i;this.choose(s,i)}},
  act(s,k){
   if(k==='a')this.choose(s,s.i);
   else if(DIR[k]){let j=this.move(s.i,k);if(j>=0)s.i=j}
  },
  base(s,c='#292058'){
   table(n*step+.45,n*step+.45,c);
   cursor(x(s.i),z(s.i),step*.96,cream,.44)
  }
 }
}
const pieces=[rose,gold,mint,aqua,'#af80ff','#ff8843'];
function jewel(x,y,z,j,k,t=0){
 let c=pieces[j];
 if(j===0)orb(x,y,z,k,k,k,c);
 if(j===1)shape('gem',x,y,z,k*1.16,k,k*1.16,c,t,.33);
 if(j===2)soft(x,y,z,k,k*.74,k,c,t);
 if(j===3)shape('drum',x,y,z,k,.71*k,k,c);
 if(j===4)shape('cone',x,y,z,k*1.14,1.03*k,k*1.14,c,t,.49);
 if(j===5)soft(x,y,z,k*.79,k*.8,k*.79,c,PI/4)
}
addCart({
 name:'Gem Twist',genre:T('Gem swap','Tukar permata'),category:'Teka-teki',palette:candySky,...grid(6),
 hint:T('Pick two neighboring gems by tapping or with arrows + A. Make lines of 3 or more within 20 moves.','Pilih dua permata bersebelahan dengan ketuk atau panah + A. Buat baris 3 atau lebih dalam 20 langkah.'),
 cover(t){displayModel(1.06,()=>{for(let j=0;j<3;j++)jewel(j-1,.4*sin(t*4+j),j===1?.57:0,j,1.18,t)},.75)},
 start(s){s.i=14;s.first=-1;s.moves=20;s.wait=0;this.shuffle(s)},
 shuffle(s){
  do{
   s.cells=[];
   for(let j=0;j<36;j++){
    let types=[0,1,2,3,4].filter(p=>!(j%6>=2&&s.cells[j-1]===p&&s.cells[j-2]===p)&&!(j>=12&&s.cells[j-6]===p&&s.cells[j-12]===p));
    s.cells.push(pick(types))
   }
  }while(!this.legal(s))
 },
 match(a){
  let set=new Set();
  for(let j=0;j<36;j++)for(let d of [1,6]){
   if(d===1&&j%6>3||j+2*d>=36)continue;
   if(a[j]===a[j+d]&&a[j]===a[j+2*d]){set.add(j);set.add(j+d);set.add(j+2*d)}
  }
  return set
 },
 legal(s){
  for(let j=0;j<36;j++)for(let k of ['right','down']){
   let b=this.move(j,k);if(b<0)continue;
   let a=s.cells.slice();[a[j],a[b]]=[a[b],a[j]];
   if(this.match(a).size)return [j,b]
  }
 },
 choose(s,i){
  if(s.wait)return;
  let j=s.first;
  if(j===i){s.first=-1;return}
  if(j<0||!Object.keys(DIR).some(k=>this.move(j,k)===i)){s.first=i;sfx('flip');return}
  let a=s.cells;s.first=-1;
  [a[i],a[j]]=[a[j],a[i]];s.mark=this.match(a);
  if(!s.mark.size){[a[i],a[j]]=[a[j],a[i]];sfx('bad');return}
  s.moves--;s.chain=1;s.wait=.23;sfx('good')
 },
 tick(s,d){
  if(!s.wait)return;
  s.wait=Math.max(0,s.wait-d);if(s.wait)return;
  for(let i of s.mark)spark(s,this.x(i),this.z(i),pieces[s.cells[i]],4);
  s.score+=s.mark.size*s.chain*15;
  for(let j=0;j<6;j++){
   let pile=range(6,k=>j+k*6).filter(i=>!s.mark.has(i)).map(i=>s.cells[i]);
   for(let i=30+j;i>=0;i-=6)s.cells[i]=pile.pop()??ri(0,4)
  }
  s.mark=this.match(s.cells);
  if(s.mark.size){s.chain++;s.wait=.25;sfx('bonus')}
  else if(!s.moves){s.over=true;s.win=s.score>=1200}
  else if(!this.legal(s))this.shuffle(s)
 },
 stats:s=>s.moves+T(' moves · Target 1200',' langkah · Target 1200'),
 paint(s,t){
  this.base(s);
  s.cells.forEach((p,i)=>{
   let x=this.x(i),z=this.z(i);box(x,.08,z,1.48,.16,1.48,'#4e377d');
   jewel(x,.64,z,p,s.mark?.has(i)?.43:1.03,i===s.first?t*3:0)
  });
  if(s.first>=0)cursor(this.x(s.first),this.z(s.first),1.31,gold,.66)
 }
});

addCart({
 name:'Glow Grid',genre:T('Logic','Logika'),category:'Teka-teki',palette:night,...grid(5),
 hint:T('Light every tile. Tap or A flips a tile and its four neighbors. B undoes a move.','Nyalakan semua ubin. Ketuk atau A membalik ubin dan empat tetangganya. B membatalkan langkah.'),secondary:true,
 cover(t){displayModel(1,()=>{for(let i=0;i<9;i++)soft(i%3-1,.2*sin(t*3+i),(i/3|0)-1,.94,.61,.94,i%2?mint:violet)},.79)},
 start(s){
  s.i=12;s.history=[];s.cells=Array(25).fill(true);s.proof=[];
  while(s.proof.length<8){let i=ri(0,24);if(!s.proof.includes(i)){s.proof.push(i);this.flip(s,i)}}
  if(s.cells.every(Boolean)){s.proof.push(12);this.flip(s,12)}
 },
 flip(s,i){for(let j of [i,...Object.keys(DIR).map(k=>this.move(i,k))])if(j>=0)s.cells[j]=!s.cells[j]},
 choose(s,i){
  this.flip(s,i);s.history.push(i);sfx('flip');spark(s,this.x(i),this.z(i),mint,4);
  if(s.cells.every(Boolean)){s.score=Math.max(80,1600-30*s.history.length);won(s)}
 },
 undo(s){let i=s.history.pop();if(i!=null){this.flip(s,i);s.i=i;sfx('tick')}},
 stats:s=>s.cells.filter(Boolean).length+'/25 · '+s.history.length+T(' moves',' langkah'),
 paint(s,t){
  this.base(s);s.cells.forEach((v,i)=>{
   let x=this.x(i),z=this.z(i);
   soft(x,.25,z,1.7,v?.68:.44,1.7,v?'#20e8c2':'#443684');
   if(v)disk(x,z,.28,cream,.61);else ring(x,z,.33,'#a891ff',.49,10)
  })
 }
});

// Build a spanning tree, then rotate individual connectors. Reversing the
// rotations always recovers a connected board.
const compass=['up','right','down','left'];
const spinBits=m=>((m<<1)&15)|(m>>3);
function wires(mask,c){
 for(let j=0;j<4;j++)if(mask&(1<<j)){
  let [a,b]=DIR[compass[j]];bar(0,0,a*.96,b*.96,.24,c,.47)
 }
 disk(0,0,.249,c,.51)
}
addCart({
 name:'Link Lab',genre:T('Circuits','Rangkaian listrik'),category:'Teka-teki',palette:reef,...grid(5),
 hint:T('Turn the pieces by tapping or with A. Connect the whole board to the yellow source in the middle.','Putar jalur dengan ketuk atau A. Sambungkan seluruh papan ke sumber kuning di tengah.'),
 cover(t){displayModel(1.35,()=>{box(0,0,0,2,.63,2,ink,t*.36);group(0,.05,0,t*.36,0,0,1,()=>wires(11,mint));gem(0,.86,0,.65,gold,t)},.85)},
 start(s){
  let a=s.cells=Array(25).fill(0),tree=[12];s.i=12;s.moves=0;
  while(tree.length<25){
   let choices=[];
   for(let i of tree)compass.forEach((k,j)=>{let to=this.move(i,k);if(to>=0&&!tree.includes(to))choices.push([i,j,to])});
   let [i,j,b]=pick(choices);a[i]|=1<<j;a[b]|=1<<((j+2)%4);tree.push(b)
  }
  s.goal=a.slice();
  s.cells=a.map(p=>{for(let k=ri(0,3);k>0;k--)p=spinBits(p);return p});
  this.check(s);if(s.live.size===25){let i=a.findIndex(p=>spinBits(p)!==p);s.cells[i]=spinBits(a[i]);this.check(s)}
 },
 check(s){
  let live=s.live=new Set([12]);
  for(let i of live)compass.forEach((k,j)=>{
   let n=this.move(i,k);if(n>=0&&s.cells[i]&(1<<j)&&s.cells[n]&(1<<((j+2)%4)))live.add(n)
  })
 },
 choose(s,i){s.cells[i]=spinBits(s.cells[i]);s.moves++;this.check(s);sfx('pad');
  if(s.live.size===25){s.score=Math.max(100,2500-s.moves*24);won(s)}
 },
 stats:s=>s.live.size+'/25 · '+s.moves+T(' turns',' putaran'),
 paint(s,t){
  this.base(s,ink);s.cells.forEach((m,i)=>group(this.x(i),0,this.z(i),0,0,0,1,()=>{
   box(0,.16,0,1.76,.4,1.76,s.live.has(i)?'#14676f':'#31375c');wires(m,s.live.has(i)?mint:'#8589af');
   if(i===12)gem(0,.75,0,.75,gold,t)
  }))
 }
});

function crate(x,y,z,k){
 group(x,y,z,0,0,0,k,()=>{
  box(0,0,0,1.14,1.06,1.14,'#cc6628');
  for(let i of [-1,1]){
   box(0,.57,0,.136,.12,1.33,'#ffb251',i*.78);
   box(.51*i,0,0,.14,1.19,1.21,'#ffc25e')
  }
 })
}
addCart({
 name:'Box Bot',category:'Teka-teki',genre:T('Box pushing','Dorong kotak'),palette:sunset,...grid(7,1.392),swipe:true,secondary:true,
 hint:T('Push the boxes onto the green circles with the arrows or a swipe. B steps back, A restarts the room.','Dorong kotak ke lingkaran hijau dengan panah atau usap. B untuk mundur, A untuk mengulang ruangan.'),
 cover(t){group(-.53,.013,0,0,0,0,1.12,()=>bot(mint,t));group(.93,-.31,.52,.47,.29,0,1,()=>crate(0,0,0,1.19))},
 levels:[
 ['#######','#  .  #','#     #','#  $  #','#     #','#  @  #','#######'],
 ['#######','# . . #','#     #','# $ $ #','#  #  #','#  @  #','#######'],
 ['#######','#   . #','#  #  #','#  $  #','#. $  #','#  @  #','#######'],
 ['#######','#  .  #','#     #','# $ $ #','# .$. #','#  @  #','#######'],
 ['#######','# . . #','#   $ #','# $ $ #','# #   #','#  @. #','#######']
 ],
 start(s){s.level=0;s.moves=0;this.room(s)},
 room(s){
  let m=this.levels[s.level].join('');s.wall=[];s.boxes=[];s.targets=[];s.hist=[];
  [...m].forEach((v,i)=>{if(v==='#')s.wall.push(i);if(v==='$')s.boxes.push(i);if(v==='.')s.targets.push(i);if(v==='@')s.i=i})
 },
 undo(s){let prev=s.hist.pop();if(prev){s.i=prev.i;s.boxes=prev.boxes;sfx('flip')}},
 act(s,k){
  if(k==='a'){this.room(s);return}
  if(!DIR[k])return;
  let i=this.move(s.i,k),b=s.boxes.indexOf(i),next=this.move(i,k);
  if(i<0||s.wall.includes(i)||b>=0&&(next<0||s.wall.includes(next)||s.boxes.includes(next)))return;
  s.hist.push({i:s.i,boxes:s.boxes.slice()});s.moves++;s.i=i;
  if(b>=0){s.boxes[b]=next;sfx('pad')}else sfx('tick');
  if(s.boxes.every(j=>s.targets.includes(j))){
   reward(s,300,this.x(i),this.z(i),mint,'level');
   if(++s.level===this.levels.length){s.score+=Math.max(0,900-s.moves*4);won(s)}else this.room(s)
  }
 },
 tapAt(){},
 stats:s=>T('Room ','Ruang ')+Math.min(5,s.level+1)+'/5 · '+s.moves+T(' moves',' langkah'),
 paint(s,t){
  table(9.85,9.85,'#524251',orange);
  for(let i of s.wall)box(this.x(i),.31,this.z(i),1.36,.75,1.36,'#85637c');
  for(let i of s.targets)disk(this.x(i),this.z(i),.61,mint,.06);
  for(let i of s.boxes){crate(this.x(i),.58,this.z(i),.95);if(s.targets.includes(i))disk(this.x(i),this.z(i),.23,mint,1.17)}
  mascot(this.x(s.i),this.z(s.i),.65,()=>bot(mint,t),.79)
 }
});

const pads4=[rose,aqua,gold,mint];
pads4.forEach((c,i)=>SFX['tone'+i]=[[392,494,587,784][i],.27,'sine',.12,0]);
addCart({
 name:'Echo Pop',category:'Teka-teki',genre:T('Tone memory','Ingat nada'),palette:night,...grid(2,4.14),
 hint:T('Watch the light sequence, then repeat it by tapping the panels or with arrows + A. Clear 10 rounds.','Lihat urutan cahaya, lalu tirukan dengan mengetuk panel atau panah + A. Selesaikan 10 putaran.'),
 cover(t){displayModel(.91,()=>{pads4.forEach((c,i)=>soft(i%2*1.69-.84,i===(t*3|0)%4?.62:0,(i>>1)*1.69-.84,1.58,.79,1.58,c))},.86)},
 start(s){s.i=0;s.seq=[ri(0,3)];this.replay(s)},
 replay(s){s.playback=true;s.step=-1;s.wait=.61;s.lit=-1;s.at=0},
 light(s,i){s.lit=i;s.fade=.34;sfx('tone'+i)},
 tick(s,d){
  if((s.fade-=d)<=0)s.lit=-1;
  if(s.playback&&(s.wait-=d)<=0){
   if(++s.step===s.seq.length){s.playback=false;return}
   this.light(s,s.seq[s.step]);s.wait=.68-s.seq.length*.019
  }
 },
 choose(s,i){
  if(s.playback)return;
  if(s.seq[s.at]!==i){s.hp--;sfx('bad');this.replay(s);return}
  this.light(s,i);s.at++;
  if(s.at===s.seq.length){
   s.score+=s.at*25;if(s.seq.length===10){won(s);return}
   s.seq.push(ri(0,3));this.replay(s);s.wait=.85
  }
 },
 stats:s=>hearts(s)+' · '+s.seq.length+'/10 · '+(s.playback?T('Watch','Lihat'):T('Repeat','Tirukan')),
 paint(s,t){
  this.base(s);
  pads4.forEach((c,i)=>{
   let x=this.x(i),z=this.z(i),on=s.lit===i;
   soft(x,.39,z,3.78,on?1.45:.74,3.78,c);
   if(on)ring(x,z,1.56,cream,1.14,20,.2);
   for(let j=0;j<=i;j++)disk(x+(j-i/2)*.59,z,.22,on?cream:ink,on?1.14:.79)
  })
 }
});

addCart({
 name:'Prism Rain',category:'Teka-teki',genre:T('Color stacking','Susun warna'),palette:night,swipe:true,tapAction:true,
 hint:T('← → to shift, A or tap to swap colors, ↓ to drop. Connect 4 of the same color.','← → untuk menggeser, A atau ketuk menukar warna, ↓ untuk menjatuhkan. Hubungkan 4 warna yang sama.'),
 cover(t){displayModel(1,()=>{for(let i=0;i<7;i++)orb(i%3-1,0,(i/3|0)-1,1,1,1,pieces[(i+1)%4])},.92)},
 start(s){s.cols=range(6,()=>[]);s.total=0;this.next(s)},
 next(s){s.col=2;s.pair=[ri(0,3),ri(0,3)];s.y=8.65;if(s.cols[s.col].length>=9)s.over=true},
 act(s,k){
  if(k==='left'||k==='right'){let j=cl(s.col+(k==='left'?-1:1),0,5);if(s.cols[j].length<=s.y)s.col=j}
  if(k==='a'||k==='up'){s.pair.reverse();sfx('flip')}
  if(k==='down')this.drop(s)
 },
 drop(s){
  s.cols[s.col].push(...s.pair);sfx('pad');let combo=0;
  while(true){
   let clear=new Set(),seen=new Set();
   s.cols.forEach((col,x)=>col.forEach((p,y)=>{
    let a=x*100+y;if(seen.has(a))return;
    let connected=new Set([a]);
    for(let q of connected){
     seen.add(q);for(let n of [q-1,q+1,q-100,q+100])if(s.cols[Math.floor(n/100)]?.[n%100]===p)connected.add(n)
    }
    if(connected.size>=4)for(let q of connected)clear.add(q)
   }));
   if(!clear.size)break;
   combo++;s.total+=clear.size;s.score+=combo*clear.size*20;sfx('bonus');
   for(let q of clear)spark(s,Math.floor(q/100)-2.5,4.44-q%100,gold,4);
   s.cols=s.cols.map((col,x)=>col.filter((p,y)=>!clear.has(100*x+y)))
  }
  if(s.cols.some(col=>col.length>10))s.over=true;
  else if(s.total>=60)won(s);else this.next(s)
 },
 tick(s,d){s.y-=d*(1.73+.031*s.total);if(s.y<=s.cols[s.col].length)this.drop(s)},
 stats:s=>s.total+'/60',
 paint(s,t){
  table(6.24,10.46,ink,'#7066cd');
  for(let i=0;i<6;i++){
   let x=i-2.5;bar(x,-4.94,x,4.94,.91,i===s.col?'#493f92':'#332f63',.07);
   s.cols[i].forEach((p,y)=>orb(x,.53,4.5-y,.96,.96,.96,pieces[p]))
  }
  s.pair.forEach((p,i)=>orb(s.col-2.5,.59,4.5-s.y-i,.96,.96,.96,pieces[p]))
 }
});
