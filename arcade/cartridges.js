// Cartridge API: x right, z down-screen, y altitude. Each cart supplies
// a playable simulation, a 3D scene, a cover model and its input bindings.
const mint='#58ffba',violet='#8155ff',ice='#bfeeff',sea='#1275ae',ink='#202348',rose='#ff4682';
const dist=Math.hypot,wrap=(n,w)=>(n%w+w)%w;
const axis=k=>Number(!!k.right)-Number(!!k.left),vertical=k=>Number(!!k.down)-Number(!!k.up);
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const won=s=>{s.win=true;s.over=true};
function spark(s,x,z,c=gold,n=10){
 for(let i=0;i<n;i++)s.fx.push({x,z,c,vx:rnd(-3,3),vz:rnd(-3,3),life:rnd(.28,.6)})
}
function reward(s,n,x,z,c=gold,sound='eat'){
 s.score+=n;sfx(sound);spark(s,x,z,c)
}
function timer(s,d){s.left=Math.max(0,s.left-d);if(!s.left)s.over=true}
function secs(s){return Math.ceil(s.left)+T(' s',' dtk')}
const hearts=s=>'♥ '+s.hp;
const drum=(x,y,z,r,h,c)=>shape('drum',x,y,z,r*2,h,r*2,c);
const gem=(x,y,z,k,c,t=0)=>shape('gem',x,y,z,k,k*1.2,k,c,t,.17);
const disk=(x,z,r,c,y=0)=>flat('drum',x,y,z,r*2,.035,r*2,c);
function bar(x,z,u,v,w,c,y=.15){
 box((x+u)/2,y,(z+v)/2,w,.085,dist(x-u,z-v)+.02,c,Math.atan2(u-x,v-z))
}
function ring(x,z,r,color,y=.12,n=24,width=.08){
 for(let i=0;i<n;i++){
  let a=TAU*i/n,b=a+TAU/n;
  bar(x+r*sin(a),z+r*cos(a),x+r*sin(b),z+r*cos(b),width,color,y)
 }
}
function table(w=14,h=10,c=ink,trim=violet){
 box(0,-.47,0,w+.36,.68,h+.36,trim);box(0,-.2,0,w,.4,h,c)
}
function shadow(x,z,r=1){flat('orb',x,.037,z,r,.04,r*.74,'#18234e')}
function mascot(x,z,k,draw,y=.68,a=0){group(x,y,z,a,-.93,0,k,draw)}
function cursor(x,z,w,c=gold,y=.1){
 for(let i of [-1,1])for(let j of [-1,1]){
  box(x+i*w*.38,y,z+j*w*.5,w*.27,.09,.085,c);
  box(x+i*w*.5,y,z+j*w*.38,.085,.09,w*.27,c)
 }
}
function addCart(game){
 const [top,mid,base]=game.palette;
 schemes.push([top,mid,base,top]);
 const cart={
  pitch:1.18,width:15,span:11.64,scale:1,
  ...game,id:game.name.toLowerCase().replaceAll(' ',''),
  init(){let s={age:0,score:0,hp:3,fx:[],over:false};this.start(s);return s},
  update(s,dt,keys){
   if(s.over)return;
   if(s.hp<=0){s.over=true;return}
   // Integrate fast bodies at 90 Hz or better even on slow displays.
   let steps=Math.ceil(dt*90);
   for(let j=0;j<steps&&!s.over;j++){
    let d=dt/steps;s.age+=d;this.tick?.(s,d,keys)
   }
   for(let p of s.fx){p.x+=p.vx*dt;p.z+=p.vz*dt;p.life-=dt}
   s.fx=s.fx.filter(p=>p.life>0);
   if(s.hp<=0)s.over=true
  },
  press(s,key){if(!s.over)this.act?.(s,key)},
  pointer(s,u,v,phase){
   if(s.over)return;
   let x=(u-offx)*aspect/zoom,z=((v-offy)/zoom+(this.pickY||.35)*cos(this.pitch))/sin(this.pitch);
   if(phase==='down')this.tapAt?.(s,x,z);
   if(phase!=='up')this.dragAt?.(s,x,z);
   else this.release?.(s,x,z)
  },
  render(s,t,ar){
   camera(ar,Math.max(this.span,this.width/ar),this.pitch,0,0,.5,.544);
   this.paint(s,t);
   for(let p of s.fx)low(p.x,.55+sin(p.life*5)*.9,p.z,.13,.18,.13,p.c,t*9,t*7)
  },
  poster(t,ar,x,y,k){
   camera(ar,4.8/k,.29,0,0,x,y,.045);
   let turn=.34*sin(t*1.43);
   for(let i=0;i<9;i++){
    let a=i*TAU/9+t*.34;
    gem(sin(a)*2.2,cos(a)*1.81,-1.4,.11+i%3*.078,[cream,gold,aqua][i%3],t+i)
   }
   group(0,.14*sin(t*2),0,turn,0,.06*cos(t*2),this.scale,()=>this.cover(t))
  }
 };
 games.push(cart);return cart
}
const sunset=['#401372','#ff5263','#ffbc51'],reef=['#103f86','#0dbaca','#7bfbd3'],
 night=['#100c38','#3734a2','#b353ed'],garden=['#0b6756','#32c77f','#d4ef6a'],
 candySky=['#652899','#e95ab4','#ffbd91'],frost=['#1a488b','#54b7ff','#d8fcff'];
// Camera-facing previews of objects that normally lie on a horizontal surface.
function displayModel(size,draw,angle=.58){group(0,0,0,0,angle,0,size,draw)}
function bot(c=mint,t=0){
 soft(0,0,0,1.65,1.35,1.23,c);soft(0,.08,.58,1.45,.87,.36,dark);
 for(let i of [-1,1]){
  soft(i*.33,.08,.77,.16,.37,.09,aqua);
  soft(i*.91,-.11+.1*sin(t*5+i),0,.34,.56,.54,c);
  soft(i*.45,-.7,0,.45,.3,.79,ink)
 }
 box(0,.85,0,.08,.48,.08,ink);orb(0,1.09,0,.31,.31,.31,pink)
}
function miniCar(color,rotation=0){
 group(0,0,0,rotation,0,0,1,()=>{
  soft(0,0,0,1.39,.53,2.56,color);soft(0,.35,.06,1.16,.65,1.39,'#182244');
  soft(0,.62,.1,1.13,.2,.75,color);box(0,.28,-.94,.27,.05,.57,cream);
  box(0,.46,1.07,1.55,.16,.31,ink);
  for(let i of [-1,1]){
   soft(.41*i,.09,-1.24,.39,.21,.16,cream);box(.4*i,.07,1.27,.43,.16,.11,rose);
   for(let j of [-1,1]){
    shape('drum',i*.65,-.17,.77*j,.61,.31,.61,dark,0,0,PI/2);
    shape('drum',i*.82,-.17,.77*j,.34,.034,.34,ice,0,0,PI/2)
   }
  }
 })
}
