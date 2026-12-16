// Pocket Arcade rules adapted from the original index.html at 2e4c5d9.
const W=320,H=240;
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),cl=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[Math.floor(Math.random()*a.length)];
const P={ink:'#14122a',pap:'#fff8e7',dim:'#b9b4d6',red:'#ff4d3d',org:'#ff9d2e',yel:'#ffd23f',grn:'#5bd35b',cyn:'#3fd6ff',blu:'#3d7bff',vio:'#8f5bff',pnk:'#ff6fb5'};
function burst(a,x,y,cols,n=10,sp=80){for(let i=0;i<n;i++){const g=Math.random()*6.283,v=rnd(sp*.3,sp);a.push({x,y,vx:Math.cos(g)*v,vy:Math.sin(g)*v,l:rnd(.3,.7),c:pick(cols)})}}
function stepP(a,dt,g=0){for(const p of a){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=g*dt;p.l-=dt}for(let i=a.length-1;i>=0;i--)if(a[i].l<=0)a.splice(i,1)}
const SFX={eat:[880,.07,'square',.04,300],bonus:[660,.2,'square',.04,700],hit:[200,.35,'sawtooth',.05,-140],pad:[440,.05,'square',.035],tick:[700,.03,'square',.025],brick:[520,.06,'square',.035,240],shot:[1100,.05,'square',.018,-600],boom:[140,.4,'sawtooth',.06,-90],boom2:[220,.15,'sawtooth',.04,-120],jump:[360,.14,'square',.035,320],flip:[760,.04,'triangle',.06],good:[660,.18,'triangle',.07,520],bad:[240,.16,'triangle',.06,-80],whack:[320,.07,'square',.05,-160],start:[523,.12,'square',.04,260],over:[330,.6,'triangle',.07,-220],level:[520,.35,'square',.04,520]};
const DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function sFree(s){let p,n=0;do{p={x:ri(0,19),y:ri(0,13)};n++}while(n<500&&(s.sn.some(q=>q.x===p.x&&q.y===p.y)||(s.food&&s.food.x===p.x&&s.food.y===p.y)||(s.gem&&s.gem.x===p.x&&s.gem.y===p.y)));return p}
const SERPENT={id:'serpent',name:'Serpent',color:'#5bd35b',blurb:'Grow long, never bite your own tail',hint:'ARROWS TO STEER',py:146,
 init:()=>({sn:[[11,3],[10,3],[9,3],[8,3],[8,4],[8,5],[7,5],[6,5]].map(([x,y])=>({x,y})),dir:[1,0],q:[],acc:0,step:.21,grow:0,score:0,eaten:0,food:{x:15,y:3},gem:{x:3,y:2,t:6}}),
 press(s,b){const d=DIR[b];if(!d)return;const l=s.q.length?s.q[s.q.length-1]:s.dir;if((d[0]===-l[0]&&d[1]===-l[1])||(d[0]===l[0]&&d[1]===l[1])||s.q.length>2)return;s.q.push(d)},
 tap(s,x,y){const h=s.sn[0],dx=x-(h.x*16+8),dy=y-(16+h.y*16+8),l=s.q.length?s.q[s.q.length-1]:s.dir;if(l[0]!==0)SERPENT.press(s,dy<0?'up':'down');else SERPENT.press(s,dx<0?'left':'right')},
 update(s,dt){if(s.gem&&(s.gem.t-=dt)<=0)s.gem=null;s.acc+=dt;
  while(s.acc>=s.step){s.acc-=s.step;if(s.q.length)s.dir=s.q.shift();const h=s.sn[0],n={x:h.x+s.dir[0],y:h.y+s.dir[1]},len=s.sn.length-(s.grow>0?0:1);
   if(n.x<0||n.y<0||n.x>19||n.y>13||s.sn.some((p,i)=>i<len&&p.x===n.x&&p.y===n.y)){s.over=true;s.dead=1;sfx('hit');return}
   s.tail=s.sn[s.sn.length-1];s.sn.unshift(n);
   if(n.x===s.food.x&&n.y===s.food.y){s.score+=10;s.grow+=2;s.eaten++;s.step=Math.max(.095,s.step-.006);s.food=sFree(s);sfx('eat');if(s.eaten%5===0)s.gem={...sFree(s),t:6}}
   else if(s.gem&&n.x===s.gem.x&&n.y===s.gem.y){s.score+=50;s.grow+=3;s.gem=null;sfx('bonus')}
   if(s.grow>0)s.grow--;else s.sn.pop()}},
};
const ROWC=['#ff4d3d','#ff9d2e','#ffd23f','#5bd35b','#3fd6ff','#8f5bff'];
function bricks(s){s.bricks=[];for(let r=0;r<6;r++)for(let k=0;k<10;k++){if(s.level>1&&(k*3+r*2+s.level)%7===0)continue;s.bricks.push({x:k*32+1,y:28+r*12,w:30,h:10,r,hp:r===0&&s.level>1?2:1})}}
function bStep(s,h){s.bx+=s.vx*h;s.by+=s.vy*h;
 if(s.bx<3){s.bx=3;s.vx=Math.abs(s.vx);sfx('tick')}else if(s.bx>W-3){s.bx=W-3;s.vx=-Math.abs(s.vx);sfx('tick')}
 if(s.by<17){s.by=17;s.vy=Math.abs(s.vy);sfx('tick')}
 if(s.vy>0&&s.by+3>=220&&s.by-3<=226&&s.bx>=s.px-3&&s.bx<=s.px+s.pw+3){const a=cl((s.bx-s.px-s.pw/2)/(s.pw/2),-1,1)*1.05;s.vx=s.spd*Math.sin(a);s.vy=-s.spd*Math.cos(a);s.by=216;sfx('pad')}
 for(const b of s.bricks){if(b.hp<1)continue;if(s.bx+3>b.x&&s.bx-3<b.x+b.w&&s.by+3>b.y&&s.by-3<b.y+b.h){const ox=Math.min(s.bx+3-b.x,b.x+b.w-s.bx+3),oy=Math.min(s.by+3-b.y,b.y+b.h-s.by+3);
  if(ox<oy)s.vx=s.bx<b.x+b.w/2?-Math.abs(s.vx):Math.abs(s.vx);else s.vy=s.by<b.y+b.h/2?-Math.abs(s.vy):Math.abs(s.vy);
  if(--b.hp<1){s.score+=(6-b.r)*10;burst(s.parts,b.x+b.w/2,b.y+b.h/2,[ROWC[b.r],P.pap],8,90);sfx('brick')}else sfx('tick');break}}
 if(s.bricks.every(b=>b.hp<1)){s.level++;s.spd+=18;s.score+=100;bricks(s);s.stuck=true;sfx('level')}
 if(s.by>H+8){s.lives--;s.stuck=true;sfx('bad');if(s.lives<1)s.over=true}}
const BRICK={id:'brickfall',name:'Brickfall',color:'#ff9d2e',blurb:'A paddle, a ball and six rows of bricks',hint:'ARROWS MOVE, A LAUNCH',py:118,
 init(){const s={px:136,pw:48,bx:160,by:217,vx:0,vy:0,stuck:true,lives:3,level:1,score:0,spd:170,tx:null,parts:[]};bricks(s);return s},
 launch(s){if(!s.stuck)return;s.stuck=false;const a=rnd(-.5,.5);s.vx=s.spd*Math.sin(a);s.vy=-s.spd*Math.cos(a);sfx('pad')},
 press(s,b){if(b==='a'||b==='up')BRICK.launch(s)},
 point(s,x){s.tx=x},
 tap(s){BRICK.launch(s)},
 update(s,dt,k){const mv=(k.right?1:0)-(k.left?1:0);if(mv){s.tx=null;s.px+=mv*250*dt}else if(s.tx!=null)s.px+=(s.tx-s.pw/2-s.px)*Math.min(1,dt*20);s.px=cl(s.px,0,W-s.pw);
  if(s.stuck){s.bx=s.px+s.pw/2;s.by=217}else{const n=Math.ceil(s.spd*dt/3);for(let i=0;i<n&&!s.stuck&&!s.over;i++)bStep(s,dt/n)}
  stepP(s.parts,dt,200)},
};
function rock(x,y,r){return{x,y,r,vx:rnd(-15,15),vy:rnd(28,60),hp:r>10?3:r>7?2:1,f:0}}
const SHOOT={id:'starpatrol',name:'Star Patrol',color:'#3fd6ff',blurb:'Blast rocks and saucers in deep space',hint:'ARROWS MOVE, HOLD A FIRE',py:118,
 init:()=>({x:160,y:206,tx:null,ty:null,shots:[{x:160,y:160},{x:160,y:112}],rocks:[rock(64,58,13),rock(226,96,9),rock(132,36,7)],ufos:[{x:250,y:44,bx:250,age:0,f:1.5,hp:2}],pells:[],parts:[],cd:0,sp:1,clock:0,lives:3,bombs:3,inv:0,flash:0,score:0}),
 press(s,b){if(b==='b'&&s.bombs>0){s.bombs--;s.flash=.3;sfx('boom');for(const r of s.rocks){s.score+=10;burst(s.parts,r.x,r.y,['#a596b5',P.org,P.yel],10,90)}for(const u of s.ufos){s.score+=25;burst(s.parts,u.x,u.y,[P.pnk,P.cyn],10,90)}s.rocks=[];s.ufos=[];s.pells=[]}},
 point(s,x,y){s.tx=x;s.ty=y-26},
 update(s,dt,k){s.clock+=dt;const mx=(k.right?1:0)-(k.left?1:0),my=(k.down?1:0)-(k.up?1:0);
  if(mx||my){s.tx=null;s.x+=mx*170*dt;s.y+=my*130*dt}else if(s.tx!=null){const f=Math.min(1,dt*14);s.x+=(s.tx-s.x)*f;s.y+=(s.ty-s.y)*f}
  s.x=cl(s.x,8,W-8);s.y=cl(s.y,110,228);
  s.cd-=dt;if((k.a||k.ptr)&&s.cd<=0&&s.lives>0){s.cd=.18;s.shots.push({x:s.x,y:s.y-8});sfx('shot')}
  for(const p of s.shots)p.y-=320*dt;
  if((s.sp-=dt)<=0){s.sp=Math.max(.38,1.15-s.clock*.01);if(Math.random()<.22+Math.min(.18,s.clock*.003)){const bx=rnd(50,W-50);s.ufos.push({x:bx,y:-8,bx,age:0,f:rnd(.8,1.8),hp:2})}else s.rocks.push(rock(rnd(16,W-16),-14,pick([7,9,11,13])))}
  for(const r of s.rocks){r.x+=r.vx*dt;r.y+=r.vy*dt;if(r.x<r.r||r.x>W-r.r)r.vx=r.x<r.r?Math.abs(r.vx):-Math.abs(r.vx);r.f-=dt}
  for(const u of s.ufos){u.age+=dt;u.y+=22*dt;u.x=u.bx+Math.sin(u.age*2)*44;if((u.f-=dt)<=0&&u.y>0){u.f=rnd(1.4,2.4);const a=Math.atan2(s.y-u.y,s.x-u.x);s.pells.push({x:u.x,y:u.y+4,vx:Math.cos(a)*95,vy:Math.sin(a)*95})}}
  for(const p of s.pells){p.x+=p.vx*dt;p.y+=p.vy*dt}
  for(const sh of s.shots){
   for(const r of s.rocks)if(r.hp>0&&Math.hypot(sh.x-r.x,sh.y-r.y)<r.r+2){sh.y=-99;r.f=.06;if(--r.hp<1){s.score+=r.r>10?30:20;burst(s.parts,r.x,r.y,['#a596b5','#6f6286',P.org],12,90);sfx('boom2');if(r.r>10){const a=rock(r.x-6,r.y,7),b=rock(r.x+6,r.y,7);a.vx=-30;b.vx=30;s.rocks.push(a,b)}}else sfx('tick');break}
   if(sh.y<0)continue;
   for(const u of s.ufos)if(u.hp>0&&Math.abs(sh.x-u.x)<9&&Math.abs(sh.y-u.y)<6){sh.y=-99;if(--u.hp<1){s.score+=50;burst(s.parts,u.x,u.y,[P.pnk,P.cyn,P.yel],14,100);sfx('boom2')}break}}
  s.shots=s.shots.filter(p=>p.y>8);s.rocks=s.rocks.filter(r=>r.hp>0&&r.y<H+20);s.ufos=s.ufos.filter(u=>u.hp>0&&u.y<H+12);s.pells=s.pells.filter(p=>p.y<H+4&&p.y>-4&&p.x>-4&&p.x<W+4);
  s.inv-=dt;s.flash-=dt;
  if(s.inv<=0){const hit=s.rocks.some(r=>Math.hypot(r.x-s.x,r.y-s.y)<r.r+4)||s.ufos.some(u=>Math.abs(u.x-s.x)<11&&Math.abs(u.y-s.y)<8)||s.pells.some(p=>Math.abs(p.x-s.x)<4&&Math.abs(p.y-s.y)<5);
   if(hit){s.lives--;s.inv=2;burst(s.parts,s.x,s.y,[P.pap,P.org,P.yel],18,110);sfx('boom');s.pells=[];if(s.lives<1)s.over=true}}
  stepP(s.parts,dt)},
};
const PAIR={id:'pairup',name:'Pair Up',color:'#ff6fb5',blurb:'Flip cards and find all eight pairs',hint:'ARROWS + A, OR TAP CARDS',py:84,
 init(){const ids=[0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7];for(let i=15;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
  const s={cards:ids.map(id=>({id,up:false,m:false,f:0})),open:[],lock:0,moves:0,pairs:0,time:0,cx:1,cy:1,score:1000};return s},
 flip(s,i){const k=s.cards[i];if(!k||s.lock>0||k.up||k.m)return;k.up=true;s.open.push(i);sfx('flip');
  if(s.open.length===2){s.moves++;const[a,b]=s.open.map(j=>s.cards[j]);if(a.id===b.id){a.m=b.m=true;s.open=[];s.pairs++;sfx('good');if(s.pairs===8){s.score=Math.max(50,1000-s.moves*12-Math.floor(s.time)*2);s.win=true;s.over=true}}else{s.lock=.75;sfx('bad')}}},
 press(s,b){if(b==='left')s.cx=(s.cx+3)%4;else if(b==='right')s.cx=(s.cx+1)%4;else if(b==='up')s.cy=(s.cy+3)%4;else if(b==='down')s.cy=(s.cy+1)%4;else if(b==='a')PAIR.flip(s,s.cy*4+s.cx)},
 tap(s,x,y){const k=Math.floor((x-63)/50),r=Math.floor((y-15)/54);if(k<0||k>3||r<0||r>3||(x-63)-k*50>44||(y-15)-r*54>48)return;s.cx=k;s.cy=r;PAIR.flip(s,r*4+k)},
 update(s,dt){s.time+=dt;if(s.lock>0&&(s.lock-=dt)<=0){for(const j of s.open)s.cards[j].up=false;s.open=[]}
  for(const k of s.cards){const g=k.up||k.m?1:0;k.f=g>k.f?Math.min(g,k.f+dt*5):Math.max(g,k.f-dt*5)}
  if(!s.win)s.score=Math.max(50,1000-s.moves*12-Math.floor(s.time)*2)},
};
const HOLES=[...Array(9)].map((_,i)=>({x:70+(i%3)*90,y:96+(i/3|0)*60}));
const MOLE={id:'molebonk',name:'Mole Bonk',color:'#ffd23f',blurb:'Bonk moles for 45 seconds, mind the bombs',hint:'TAP MOLES, AVOID BOMBS',py:20,
 init(){const s={m:HOLES.map(()=>({on:false,h:0,k:'m',life:0,hit:false,dn:false})),time:45,sp:.5,score:0,combo:0,cx:1,cy:1,ham:null,shake:0,parts:[],pops:[]};
  [[3,'m',1],[4,'g',.85],[8,'b',1],[7,'m',.55]].forEach(([i,k,h])=>{s.m[i]={on:true,h,k,life:1,hit:false,dn:false}});return s},
 whack(s,i){s.cx=i%3;s.cy=i/3|0;s.ham={t:.14};const m=s.m[i],hx=HOLES[i].x,hy=HOLES[i].y;
  if(m.on&&!m.hit&&m.h>.35){m.hit=true;m.dn=true;
   if(m.k==='b'){s.time=Math.max(0,s.time-3);s.combo=0;s.shake=.3;sfx('boom');burst(s.parts,hx,hy-20,[P.org,P.yel,P.ink],16,110);s.pops.push({x:hx,y:hy-44,t:'-3 SEC',c:P.red,l:.8})}
   else{s.combo++;const pts=(m.k==='g'?50:10)*(1+Math.min(3,Math.floor(s.combo/4)));s.score+=pts;sfx(m.k==='g'?'bonus':'whack');burst(s.parts,hx,hy-24,[P.yel,P.pap],8,80);s.pops.push({x:hx,y:hy-44,t:'+'+pts,c:m.k==='g'?P.yel:P.pap,l:.7})}}
  else sfx('tick')},
 press(s,b){if(b==='left')s.cx=(s.cx+2)%3;else if(b==='right')s.cx=(s.cx+1)%3;else if(b==='up')s.cy=(s.cy+2)%3;else if(b==='down')s.cy=(s.cy+1)%3;else if(b==='a')MOLE.whack(s,s.cy*3+s.cx)},
 tap(s,x,y){let best=-1,bd=1e9;HOLES.forEach((h,i)=>{const d=Math.hypot(x-h.x,(y-(h.y-14))*1.2);if(d<bd){bd=d;best=i}});if(bd<46)MOLE.whack(s,best)},
 num(s,n){MOLE.whack(s,(2-Math.floor((n-1)/3))*3+(n-1)%3)},
 update(s,dt){s.time-=dt;if(s.time<=0){s.time=0;s.over=true;return}
  if((s.sp-=dt)<=0){const lv=1-s.time/45;s.sp=rnd(.35,.75)*(1-lv*.45);const free=s.m.map((m,i)=>m.on?-1:i).filter(i=>i>=0);if(free.length){const i=pick(free),r=Math.random();s.m[i]={on:true,h:0,k:r<.1?'g':r<.26?'b':'m',life:rnd(.75,1.25)*(1-lv*.4),hit:false,dn:false}}}
  for(const m of s.m){if(!m.on)continue;if(m.dn){m.h-=dt*(m.hit?3:5);if(m.h<=0){m.on=false;m.h=0;if(!m.hit&&m.k!=='b')s.combo=0}}else{m.h=Math.min(1,m.h+dt*7);if((m.life-=dt)<=0)m.dn=true}}
  if(s.ham&&(s.ham.t-=dt)<=0)s.ham=null;s.shake=Math.max(0,s.shake-dt);
  for(const p of s.pops){p.y-=30*dt;p.l-=dt}s.pops=s.pops.filter(p=>p.l>0);stepP(s.parts,dt,200)},
};

// Chase-camera runner. Distances, obstacle spacing and jumps use world units.
const FOX={
 id:'foxrun',name:'Fox Run',
 init(){
  let s={lane:0,x:0,y:0,vy:0,speed:10,dist:0,coins:0,score:0,items:[],next:6,parts:[],roll:0};
  for(let i=0;i<5;i++)this.row(s,i);return s
 },
 row(s,first=-1){
  const lane=first===0?0:ri(-1,1),z=s.next;
  for(let i=0;i<3;i++)s.items.push({x:lane*2.45,z:z+1.8*i,k:'coin'});
  let wall=first===0?0:ri(-1,1);
  s.items.push({x:wall*2.45,z:z+8,k:'log'});
  if(s.dist>55&&Math.random()<.6)s.items.push({x:(wall===0?pick([-1,1]):0)*2.45,z:z+8,k:'rock'});
  s.next+=rnd(14,19)+Math.max(0,s.speed-12)*.7
 },
 press(s,b){
  if(b==='left'||b==='right')s.lane=cl(s.lane+(b==='left'?-1:1),-1,1);
  if((b==='up'||b==='a')&&s.y===0){s.vy=9.7;sfx('jump')}
  if(b==='down'&&s.y>0)s.vy=-14
 },
 update(s,dt){
  s.speed=Math.min(21,10+s.dist*.022);s.dist+=s.speed*dt;
  s.x+=(s.lane*2.45-s.x)*(1-Math.exp(-15*dt));s.roll=(s.x-s.lane*2.45)*.15;
  s.vy-=26*dt;s.y=Math.max(0,s.y+s.vy*dt);if(!s.y)s.vy=0;
  if(s.next<s.dist+64)this.row(s);
  for(let o of s.items){
   let gap=o.z-s.dist;
   if(abs(gap)>.79||abs(o.x-s.x)>1.02)continue;
   if(o.k==='coin'){
    if(s.y<1.6){o.got=true;s.coins++;sfx('eat');for(let j=0;j<9;j++)s.parts.push({x:o.x,y:1,z:0,v:rnd(-3,3),a:rnd(2,6),life:.45})}
   }else if(s.y<(o.k==='rock'?1.23:.83)){s.over=true;sfx('hit')}
  }
  for(let p of s.parts){p.x+=p.v*dt;p.y+=p.a*dt;p.a-=14*dt;p.life-=dt}
  s.items=s.items.filter(o=>!o.got&&o.z>s.dist-5);s.parts=s.parts.filter(p=>p.life>0);
  s.score=Math.floor(s.dist)+s.coins*20
 }
};
const games=[FOX,SHOOT,SERPENT,BRICK,PAIR,MOLE];
