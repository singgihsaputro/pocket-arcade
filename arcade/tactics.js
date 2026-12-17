// Turn-based games. The opponent commits one legal move after a short
// delay, so pausing never leaves a timer running in the background.
const duel={
 category:'Strategi',genre:T('Versus CPU','Lawan CPU'),
 tick(s,d){
  if(s.think>0){s.think=Math.max(0,s.think-d);if(!s.think)this.computer(s)}
 },
 choose(s,i){if(!s.think&&!s.over)this.place(s,i,1)},
 stats:s=>s.think?T('CPU’s turn','Giliran CPU'):T('Your turn · Teal','Giliranmu · Toska')
};
function champion(s,side,bonus=650){
 s.over=true;s.win=side===1;s.verdict=side===1?T('You win!','Kamu menang!'):side===2?T('CPU wins','CPU menang'):T('Draw','Seri');
 if(s.win)s.score+=bonus
}
function topMove(moves,value){
 let high=-Infinity,best;
 for(let i of moves){let v=value(i)+Math.random()*.06;if(v>high){best=i;high=v}}
 return best
}
const team=[ink,mint,rose];
function piece(x,z,p,k=1,y=.37){
 drum(x,y,z,k*.47,.33,team[p]);disk(x,z,k*.27,p===1?'#1bac88':'#b82a5d',y+.17)
}
function mark(x,z,p,k=1){
 if(p===1)ring(x,z,.28*k,ink,.57,10,.081);
 else for(let i of [-1,1])bar(x-.22*k,z-.22*k*i,x+.22*k,z+.22*k*i,.093,cream,.57)
}
function freeCells(s){return s.cells.flatMap((v,i)=>v?[]:[i])}
const vectors=[[1,0],[0,1],[1,1],[-1,1]];
function four(s,i,p){
 let ix=i%7,iz=Math.floor(i/7);
 return vectors.some(([dx,dz])=>{
  let chain=1;
  for(let side of [-1,1])for(let d=1;d<=3;d++){
   let u=ix+side*d*dx,v=iz+side*d*dz;
   if(u<0||u>6||v<0||v>5||s.cells[u+v*7]!==p)break;
   chain++
  }
  return chain>=4
 })
}
addCart({
 ...duel,name:'Flux Four',palette:night,
 hint:T('Pick a column by tapping or with ← → and A. Connect 4 teal discs across, down or diagonally.','Pilih kolom dengan ketuk atau ← → dan A. Hubungkan 4 cakram toska mendatar, tegak, atau diagonal.'),
 cover(){displayModel(1.11,()=>{for(let j=0;j<3;j++)for(let i=0;i<3;i++)piece(i-1,j-1,i===j?1:2)},.88)},
 start(s){s.cells=Array(42).fill(0);s.i=3;s.spin=0},
 landing(s,i){for(let j=35+i;j>=0;j-=7)if(!s.cells[j])return j;return -1},
 tapAt(s,x){s.i=cl(Math.round(x/1.55)+3,0,6);this.choose(s,s.i)},
 act(s,k){if(k==='left'||k==='right')s.i=wrap(s.i+DIR[k][0],7);if(k==='a')this.choose(s,s.i)},
 place(s,i,p){
  let j=this.landing(s,i);if(j<0)return;
  s.cells[j]=p;s.last=j;s.drop=s.age;sfx('pad');
  if(four(s,j,p))champion(s,p,1050-s.cells.filter(Boolean).length*11);
  else if(!s.cells.includes(0))champion(s,0);
  else if(p===1)s.think=.56
 },
 computer(s){
  let choice=topMove(range(7,i=>i).filter(i=>!s.cells[i]),i=>{
   let j=this.landing(s,i);
   if(four(s,j,2))return 100;
   if(four(s,j,1))return 90;
   return 3-abs(3-i)+Math.random()*3
  });this.place(s,choice,2)
 },
 paint(s,t){
  table(11.36,9.52,'#3d459d',violet);
  for(let i=0;i<42;i++){
   let x=(i%7-3)*1.55,z=(Math.floor(i/7)-2.5)*1.49+.34;
   disk(x,z,.67,ink,.07);
   if(s.cells[i])piece(x,z-(i===s.last?Math.max(0,1-(s.age-s.drop)*4)*(z+4.23):0),s.cells[i],1.27)
  }
  if(!s.think)shape('cone',(s.i-3)*1.55,.58,-4.56,.76,.72,.53,mint,0,PI/2)
 }
});

addCart({
 ...duel,...grid(6),name:'Reef Flip',palette:reef,
 hint:T('Pick a bright spot to trap and flip the rival’s pieces. Hold more squares when the board is full.','Pilih titik terang untuk mengapit dan membalik keping lawan. Kuasai lebih banyak petak saat papan penuh.'),
 cover(){displayModel(1.67,()=>{for(let i=0;i<4;i++){let a=i%2-.5,b=(i>>1)-.5,p=i===0||i===3?1:2;piece(a,b,p);mark(a,b,p)}},.76)},
 start(s){s.cells=Array(36).fill(0);s.i=8;for(let i of [14,21])s.cells[i]=2;for(let i of [15,20])s.cells[i]=1},
 flips(s,i,p){
  if(s.cells[i])return [];
  let hits=[];
  for(let [dx,dz] of vectors)for(let d of [-1,1]){
   let line=[],x=i%6,z=i/6|0;
   while(true){
    x+=dx*d;z+=dz*d;if(x<0||x>=6||z<0||z>=6)break;
    let n=z*6+x,v=s.cells[n];if(!v)break;
    if(v===p){hits.push(...line);break}line.push(n)
   }
  }
  return hits
 },
 moves(s,p){return freeCells(s).filter(i=>this.flips(s,i,p).length)},
 place(s,i,p){
  let f=this.flips(s,i,p);if(!f.length)return;
  for(let j of [i,...f]){s.cells[j]=p;spark(s,this.x(j),this.z(j),team[p],3)}
  sfx('flip');s.score=s.cells.filter(v=>v===1).length*10;
  let next=this.moves(s,3-p).length?3-p:this.moves(s,p).length?p:0;
  if(!next){let diff=s.score/10-s.cells.filter(v=>v===2).length;champion(s,diff===0?0:diff>0?1:2)}
  else if(next===2)s.think=.61
 },
 computer(s){this.place(s,topMove(this.moves(s,2),j=>this.flips(s,j,2).length+([0,5,30,35].includes(j)?4:0)),2)},
 paint(s,t){
  this.base(s);s.cells.forEach((p,i)=>{
   let x=this.x(i),z=this.z(i);box(x,.07,z,1.51,.19,1.51,'#227374');
   if(p){piece(x,z,p,1.34);mark(x,z,p)}
   else if(!s.think&&this.flips(s,i,1).length)disk(x,z,.17+.04*sin(t*5),cream,.21)
  })
 }
});

addCart({
 ...duel,name:'Last Gem',palette:candySky,
 hint:T('Take 1 to 3 crystals from one row. Arrows pick, A takes, or tap the crystals. Take the last one!','Ambil 1 sampai 3 kristal dari satu baris. Panah memilih, A mengambil, atau ketuk kristal. Ambil yang terakhir!'),
 cover(t){for(let i of [-1,0,1])gem(i*1.02,.34*cos(i*3+t),0,1.28,pieces[i+2],t)},
 start(s){s.piles=[3,5,7,9];s.row=1;s.n=1;s.round=1},
 act(s,k){
  if(s.think)return;
  if(k==='up'||k==='down'){
   do{s.row=wrap(s.row+DIR[k][1],4)}while(!s.piles[s.row]);s.n=1
  }
  if(k==='left'||k==='right')s.n=cl(s.n+DIR[k][0],1,Math.min(3,s.piles[s.row]));
  if(k==='a')this.choose(s,[s.row,s.n])
 },
 tapAt(s,x,z){
  let i=cl(Math.round(z/2.31+1.5),0,3);
  if(s.piles[i])this.choose(s,[i,cl(Math.round((x+5.14)/1.25)+1,1,Math.min(3,s.piles[i]))])
 },
 place(s,[r,n],p){
  if(n>s.piles[r]||n<1||n>3)return;
  s.piles[r]-=n;sfx('eat');spark(s,-5.14,(r-1.5)*2.31,team[p]);
  if(p===1)s.score+=n*10;
  if(!s.piles.some(Boolean)){champion(s,p);return}
  s.n=1;if(!s.piles[s.row])s.row=s.piles.findIndex(Boolean);
  if(p===1)s.think=.62
 },
 computer(s){
  let opts=s.piles.flatMap((p,i)=>range(Math.min(3,p),j=>[i,j+1]));
  let opt=topMove(opts,([r,n])=>s.piles.reduce((v,u,j)=>v^((u-(j===r?n:0))%4),0)===0?5:0);
  this.place(s,Math.random()<.21?pick(opts):opt,2)
 },
 paint(s,t){
  table(12.55,9.48);
  s.piles.forEach((n,r)=>{
   let z=(r-1.5)*2.31;
   box(0,.09,z,11.91,.26,2.04,r===s.row?'#53448a':'#35315b');
   for(let j=0;j<n;j++){
    let x=j*1.25-5.14;gem(x,.7,z,1,pieces[r],t*.83);
    if(r===s.row&&j<s.n&&!s.think)cursor(x,z,1.14,cream,.64)
   }
  })
 }
});

const squareEdges=i=>{
 let x=i%3,z=Math.floor(i/3);return [z*3+x,z*3+x+3,12+z*4+x,13+z*4+x]
};
const edgePos=i=>i<12?[(i%3-1)*2.76,(Math.floor(i/3)-1.5)*2.76]:[((i-12)%4-1.5)*2.76,(Math.floor((i-12)/4)-1)*2.76];
addCart({
 ...duel,name:'Dot Town',palette:frost,
 hint:T('Tap the gap between two dots or pick it with the arrows and A. Close a box to claim it and move again.','Ketuk celah di antara titik atau pilih dengan panah dan A. Tutup kotak untuk merebutnya dan bermain lagi.'),
 cover(t){displayModel(1.11,()=>{
  box(0,0,0,2.44,.23,2.44,mint);
  for(let i of [-1,1])for(let j of [-1,1])orb(i*1.18,.25,j*1.18,.59,.59,.59,cream);
  box(0,.42,0,1.33,.84,1.33,cream);shape('cone',0,1.1,0,2.24,1,2.24,rose,PI/4)
 },.58)},
 start(s){s.i=4;s.edges=Array(24).fill(0);s.cells=Array(9).fill(0)},
 tapAt(s,x,z){
  let i=topMove(range(24,i=>i),j=>{let [u,v]=edgePos(j);return -dist(u-x,v-z)});
  s.i=i;this.choose(s,i)
 },
 act(s,k){
  if(k==='a'){this.choose(s,s.i);return}if(!DIR[k])return;
  let [x,z]=edgePos(s.i),[a,b]=DIR[k],best=s.i,d=Infinity;
  for(let j=0;j<24;j++){
   let [u,v]=edgePos(j),dx=u-x,dz=v-z,forward=a*dx+b*dz;
   if(forward<=0)continue;
   let cost=forward+abs(dx*b-dz*a)*.62;
   if(cost<d){best=j;d=cost}
  }
  s.i=best
 },
 place(s,i,p){
  if(s.edges[i])return;s.edges[i]=p;
  let again=false;
  for(let j=0;j<9;j++)if(!s.cells[j]&&squareEdges(j).every(e=>s.edges[e])){s.cells[j]=p;again=true}
  sfx(again?'good':'tick');s.score=100*s.cells.filter(v=>v===1).length;
  if(s.cells.every(Boolean))champion(s,s.score>=500?1:2);
  else if(again?p===2:p===1)s.think=.49
 },
 computer(s){
  let choices=range(24,i=>i).filter(i=>!s.edges[i]);
  let i=topMove(choices,e=>s.cells.reduce((sum,p,j)=>{
   let list=squareEdges(j);if(p||!list.includes(e))return sum;
   let n=list.filter(k=>s.edges[k]).length;return sum+(n===3?10:n===2?-2:0)
  },0));this.place(s,i,2)
 },
 paint(s,t){
  table(10.05,10.05,ink);
  s.cells.forEach((p,i)=>{if(p)box((i%3-1)*2.76,.1,((i/3|0)-1)*2.76,2.42,.31,2.42,team[p])});
  s.edges.forEach((p,i)=>{
   let [x,z]=edgePos(i),w=p?.21:.105;box(x,.31,z,i<12?2.45:w,.13,i<12?w:2.45,p?team[p]:'#72609d');
   if(i===s.i&&!s.think)disk(x,z,.29,gold,.49)
  });
  for(let i=0;i<16;i++)orb((i%4-1.5)*2.76,.32,((i>>2)-1.5)*2.76,.54,.54,.54,cream)
 }
});

addCart({
 ...duel,...grid(5),name:'Isle Race',palette:garden,
 hint:T('Start from the teal corner. Pick an empty cell next to your land, or jump two cells. Rival neighbors become yours.','Mulai dari pojok toska. Pilih sel kosong di sebelah wilayahmu, atau lompat dua petak. Ubah tetangga lawan menjadi milikmu.'),
 cover(t){for(let i of [-1,1])group(.83*i,0,0,-i*.24,0,0,.8,()=>bot(i===1?mint:rose,t))},
 start(s){s.i=20;s.cells=Array(25).fill(0);s.cells[20]=1;s.cells[4]=2},
 near(i,j){return Math.max(abs(i%5-j%5),abs((i/5|0)-(j/5|0)))},
 options(s,p){
  return freeCells(s).filter(i=>s.cells.some((v,j)=>v===p&&this.near(i,j)<=2))
 },
 place(s,i,p){
  if(!this.options(s,p).includes(i))return;
  s.cells[i]=p;
  for(let j=0;j<25;j++)if(s.cells[j]===3-p&&this.near(i,j)===1){s.cells[j]=p;spark(s,this.x(j),this.z(j),team[p],3)}
  sfx('flip');s.score=s.cells.filter(v=>v===1).length*30;
  let next=this.options(s,3-p).length?3-p:this.options(s,p).length?p:0;
  if(!next)champion(s,s.cells.filter(v=>v===1).length>s.cells.filter(v=>v===2).length?1:2);
  else if(next===2)s.think=.57
 },
 computer(s){
  let opts=this.options(s,2);
  this.place(s,topMove(opts,i=>s.cells.filter((p,j)=>p===1&&this.near(i,j)===1).length+Math.random()*1.83),2)
 },
 paint(s,t){
  this.base(s,sea);
  let active=this.options(s,1);
  s.cells.forEach((p,i)=>{
   let x=this.x(i),z=this.z(i);
   box(x,.13,z,1.79,.27,1.79,p?team[p]:'#194977');
   if(p)mascot(x,z,.62,()=>bot(team[p],t),.82);
   else if(active.includes(i)&&!s.think)disk(x,z,.133,mint,.31)
  })
 }
});

addCart({
 ...duel,...grid(5),name:'Trail Trap',palette:night,
 hint:T('Move the teal bot to a neighboring tile, diagonals included. Old tiles crumble. Leave the CPU with no moves!','Gerakkan bot toska ke ubin di sebelahnya, termasuk diagonal. Ubin lama runtuh. Buat CPU kehabisan langkah!'),
 cover(t){displayModel(1.25,()=>{soft(0,-.78,0,2.36,.36,2.36,violet);bot(mint,t)},.14)},
 start(s){s.i=17;s.pawns=[null,22,2];s.gone=new Set()},
 options(s,p){
  let j=s.pawns[p];
  return range(25,i=>i).filter(i=>!s.pawns.includes(i)&&!s.gone.has(i)&&abs(i%5-j%5)<=1&&abs((i/5|0)-(j/5|0))<=1)
 },
 place(s,i,p){
  if(!this.options(s,p).includes(i))return;
  s.gone.add(s.pawns[p]);s.pawns[p]=i;sfx('jump');
  if(p===1)s.score+=30;
  if(!this.options(s,3-p).length){champion(s,p);return}
  if(p===1)s.think=.49;else s.i=this.options(s,1)[0]
 },
 computer(s){
  let moves=this.options(s,2);
  let i=topMove(moves,n=>{
   let a={pawns:[null,s.pawns[1],n],gone:new Set([...s.gone,s.pawns[2]])};
   let left=this.options(a,1).length;
   return left?this.options(a,2).length-left*.64+Math.random()*2.1:99
  });this.place(s,i,2)
 },
 paint(s,t){
  let avail=this.options(s,1);
  for(let i=0;i<25;i++){
   if(s.gone.has(i))continue;
   let x=this.x(i),z=this.z(i),p=s.pawns.indexOf(i);
   soft(x,0,z,1.76,.43,1.76,avail.includes(i)&&!s.think?'#3ca296':'#5641a2');
   if(p>0)mascot(x,z,.75,()=>bot(team[p],t),.85)
  }
  if(!s.think)cursor(this.x(s.i),this.z(s.i),1.76,gold,.39)
 }
});
