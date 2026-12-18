(function(){
'use strict';
const M=THREE,{sin,cos,PI}=Math,tau=PI*2;
const ink=0x161533,ivory=0xfff5d7,steel=0x383f6b,aqua=0x6dfdff,pink=0xff568a;
const group=(parent,x=0,y=0,z=0)=>{
 const g=new M.Group();parent.add(g);g.position.set(x,y,z);return g
};
const ball=new M.SphereGeometry(1,24,16),rock=new M.DodecahedronGeometry(1),cube=new M.BoxGeometry(),tip=new M.ConeGeometry(1,1,8),gem=new M.OctahedronGeometry(),disc=new M.CylinderGeometry(1,1,1,48),loop=new M.TorusGeometry(1,.032,6,56),flat=new M.CircleGeometry(1,44);
const mats=new Map();
function mat(color,lit=true){
 const key=color+'/'+lit;
 if(!mats.has(key))mats.set(key,lit?new M.MeshStandardMaterial({color,roughness:.56}):new M.MeshBasicMaterial({color}));
 return mats.get(key)
}
function piece(p,shape,c,x,y,z,w,h=w,d=w,lit=true){
 const obj=new M.Mesh(shape,c.isMaterial?c:mat(c,lit));
 obj.position.set(x,y,z);obj.scale.set(w,h,d);p.add(obj);return obj
}
const oval=(p,c,...a)=>piece(p,ball,c,...a);
const block=(p,c,...a)=>piece(p,cube,c,...a);
const glow=(p,c,...a)=>piece(p,ball,c,...a,false);
function band(p,c,x,y,z,r){
 const ring=piece(p,loop,c,x,y,z,r,r,r,false);ring.rotation.x=PI/2;return ring
}
function petal(p,c,x,y,z,w,h,angle){
 const f=oval(p,c,x,y,z,w,h,w*.36);f.rotation.z=angle;return f
}
function beast(id){
 const root=new M.Group(),body=group(root),head=group(body,0,1.97,.08),extra=group(body),limbs=[],eyes=[],wings=[];
 const info=Wild.beasts[id],tint=info.color;
 const paint=[0x42c990,0xff683c,0x49bef2,0xf0f5ff,0xf44949,0x9167ed][id];
 const dark=[0x137f6a,0xb82c4e,0x5263d1,0x4b55bb,0x871d48,0x5c34ac][id];
 const cheek=[0xffb067,0xffe878,0xff92bc][id];
 if(id<3){
  // Round wildlife, with paws anchored independently from the breathing torso.
  oval(body,dark,0,.95,-.22,1.03,.91,.98);
  oval(body,ivory,0,.89,.25,.81,.77,.65);
  oval(head,paint,0,0,0,1.26,1.05,.97);
  oval(head,ivory,0,-.36,.59,.97,.6,.49);
  for(const sign of [-1,1]){
   const paw=group(body,sign*.66,.35,.3);limbs.push(paw);
   oval(paw,dark,0,0,0,.45,.35,.54);
   for(let i=-1;i<=1;i++)oval(paw,ivory,i*.17,-.085,.46,.115,.11,.15);
   const hand=group(body,sign*.97,1.04,.25);wings.push(hand);
   oval(hand,paint,0,0,0,.32,.53,.39).rotation.z=sign*.32;
   oval(hand,ivory,sign*.11,-.26,.12,.24,.21,.28);
   const eye=group(head,sign*.52,.03,.905);eyes.push(eye);
   oval(eye,ink,0,0,0,.214,.316,.098);
   oval(eye,dark,.01,-.099,.042,.153,.172,.07);
   oval(eye,ink,0,.024,.078,.13,.21,.052);
   glow(eye,0xffffff,-.045,.113,.125,.072,.083,.025);
   glow(eye,0xffffff,.061,-.1,.128,.03,.029,.02);
   oval(head,cheek,sign*.81,-.27,.765,.175,.078,.073).rotation.y=sign*.52;
   const smile=new M.TorusGeometry(.145,.027,6,14,PI*.88);
   piece(head,smile,ink,sign*.135,-.424,1.051,1,.86,1).rotation.z=PI*1.06;
   if(id===0){
    oval(head,dark,sign*1.04,.45,-.04,.43,.56,.29).rotation.z=-sign*.61;
    oval(head,0xffc363,sign*1.1,.51,.135,.26,.33,.16).rotation.z=-sign*.61;
    const horn=group(head,sign*.66,.78,-.11);horn.rotation.z=-sign*.42;
    oval(horn,0xffbd46,0,.24,0,.147,.49,.15);
    oval(horn,0xffd66a,sign*.21,.29,0,.099,.285,.108).rotation.z=-sign*.93;
    for(let j=0;j<3;j++)petal(body,j%2?0x6be647:0x2fa554,sign*(.34+j*.29),1.37+j*.08,.81-j*.21,.24,.52,sign*(.47+.34*j));
   }else if(id===1){
    for(let j=0;j<3;j++)petal(head,j%2?0xffbe34:dark,sign*(1.14+j*.14),.43-j*.29,-.1,.23,.72,-sign*(.71+j*.14));
    for(let j=0;j<3;j++)petal(hand,0xffb238,sign*(.32+j*.17),.14+j*.22,0,.17,.72,-sign*1.07)
   }else{
    for(let j=-1;j<=1;j++){
     const ax=group(head,sign*1.07,.08,.02);ax.rotation.z=sign*(j*.72-1.4);
     oval(ax,dark,0,.24,0,.15,.46,.14);
     oval(ax,0xff77b2,0,.68,0,.25,.32,.18);
     glow(ax,0xffccdd,0,.76,.15,.1,.11,.045);
    }
    oval(head,0x8dfeef,sign*.36,.7,.66,.093,.145,.06)
   }
  }
  oval(head,id===1?0xffa51b:ink,0,-.292,1.084,.136,.083,.082);
  if(!id){
   for(let j=0;j<5;j++)petal(head,j%2?0x4ce25d:0x96ea45,(j-2)*.28,.97-.075*Math.abs(j-2),.12,.235,.64,-(j-2)*.62);
   for(let j=0;j<5;j++)petal(head,ivory,.32*cos(j*tau/5),.93+.32*sin(j*tau/5),.63,.16,.25,j*tau/5-PI/2);
   oval(head,0xffb822,0,.93,.72,.26,.24,.16);
   piece(head,gem,0xb7fe64,0,.41,.92,.11,.17,.04)
  }else if(id===1){
   for(let j=-1;j<=1;j++)petal(head,j?0xff9c27:0xffd83d,j*.32,1.1-.15*Math.abs(j),.13,.245,.62,-.42*j)
  }else{
   for(let i=0;i<3;i++)oval(head,0x58ffee,.11,1.04-.09*i,.15-i*.37,.18,.36,.28)
  }
 }else{
  // Floating machines with dark faceplates, articulated turbine fins and lit cores.
  const armor=id===4?0xff643d:paint;
  oval(body,steel,0,1.08,0,.78,.8,.69);
  for(let j=0;j<3;j++)piece(body,disc,j===1?tint:ink,0,.78-j*.16,0,.53-j*.05,.135,.53-j*.05,j!==1);
  glow(body,tint,0,.34,0,.205,.29,.205);
  piece(body,rock,armor,0,1.2,.02,.97,.77,.78);
  piece(body,gem,ink,0,1.2,.735,.33,.41,.12);
  piece(body,gem,tint,0,1.2,.845,.19,.25,.06,false);
  oval(head,armor,0,.23,-.04,1.27,1.02,1.01);
  oval(head,dark,0,.16,.3,1.29,.84,.85);
  oval(head,ink,0,.14,.48,1.222,.725,.797);
  for(const sign of [-1,1]){
   if(id!==5){
    const eye=group(head,sign*.51,.14,1.2);eyes.push(eye);
    eye.rotation.y=sign*.33;eye.rotation.z=sign*.32;
    glow(eye,tint,0,.01,0,.34,.112,.049);
    glow(eye,0xffffff,0,.025,.032,.21,.041,.032)
   }
   for(let j=0;j<3;j++)block(head,tint,sign*(.68+j*.086),-.172,1.073-j*.047,.039,.112,.035,false).rotation.z=-.3;
   const ear=group(head,sign*1.15,.28,0);
   for(let j=0;j<3;j++)piece(ear,disc,[ink,armor,tint][j],sign*j*.145,0,0,.42-.102*j,.18,.42-.102*j,j!==2).rotation.z=PI/2;
   const wing=group(body,sign*.92,1.26,-.26);wings.push(wing);
   if(id===3){
    const blade=group(head,sign*.82,.95,-.09);blade.rotation.z=-sign*.49;
    piece(blade,tip,paint,0,.29,0,.39,1.25,.3);
    piece(blade,tip,dark,0,.33,.12,.25,.86,.22);
    piece(blade,tip,tint,0,.32,.215,.14,.61,.14,false);
    for(let j=0;j<3;j++){
     const fin=group(wing,sign*(.49-j*.12),.04-j*.27,0);fin.rotation.z=-sign*(.83+j*.22);
     piece(fin,gem,j===1?dark:paint,0,.36,0,.29,.93-j*.12,.24);
     piece(fin,gem,tint,0,.38,.19,.115,.57-j*.07,.085,false)
    }
   }else if(id===4){
    piece(wing,rock,ink,sign*.59,-.14,0,.67,.78,.69);
    piece(wing,rock,armor,sign*.59,.1,.07,.74,.72,.75);
    for(let j=0;j<3;j++)block(wing,steel,sign*(.24+j*.3),-.32,.57,.26,.47,.28);
    block(wing,0xffdb64,sign*.55,.15,.79,.66,.12,.06,false);
    piece(head,tip,0xffd869,sign*.71,1.03,0,.3,1.46,.36).rotation.z=-sign*.26
   }else{
    for(let j=0;j<3;j++){
     const pod=group(wing,sign*(.59+.23*sin(j*2)),j*.81-.27,0);
     piece(pod,gem,dark,0,0,0,.38,.62,.34);
     piece(pod,gem,tint,0,0,.19,.23,.43,.26,false)
    }
   }
  }
  if(id===5){
   piece(head,loop,tint,0,.21,1.251,.52,.52,.52,false);
   glow(head,tint,0,.21,1.292,.364,.364,.1);oval(head,ink,0,.21,1.38,.14,.24,.05);
   band(head,tint,0,1.46,0,.76)
  }
  piece(head,gem,tint,0,.93,.784,.14,.236,.088,false)
 }
 for(const sign of [-1,1]){
  for(let j=0;j<3;j++){
   const ray=group(extra,sign*(1+j*.27),1.25+j*.27,-.78);
   ray.rotation.z=-sign*(1.21-.29*j);
   piece(ray,gem,j===1?tint:0xffd854,0,.65,0,.29,1.25,.21);
   piece(ray,gem,ivory,0,.78,.17,.116,.91,.12,false)
  }
 }
 const halo=band(extra,0xffe15b,0,3.85,0,.88);
 for(let j=0;j<6;j++)piece(halo,gem,0xffe36b,cos(j*tau/6),sin(j*tau/6),0,.11,.11,.29,false);
 extra.name='evolution';extra.visible=false;
 return {root,body,head,wings,eyes,limbs,extra,halo,id}
}
// A distant skyline painted at the viewport aspect keeps the sun circular.
function horizon(ar,stage){
 const c=document.createElement('canvas'),h=c.height=1080,w=c.width=Math.round(h*ar),g=c.getContext('2d');
 let seed=587;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const [night,mid,edge,sea]=[
  ['#333592','#9476f2','#ffc4a3','#51d6ee'],['#552070','#ef608e','#ffe087','#fa7369'],
  ['#0d1959','#4351ad','#80f7de','#2968a0'],['#00296e','#497cd7','#ff9fb9','#36dafa'],
  ['#63219a','#c853de','#ffd489','#988fea'],['#100d38','#42268f','#d652c8','#6264f1']
 ][stage];
 const grad=g.createLinearGradient(0,0,0,h);
 for(const [p,v] of [[0,night],[.31,mid],[.58,edge],[.65,edge],[.67,sea],[1,night]])grad.addColorStop(p,v);
 g.fillStyle=grad;g.fillRect(0,0,w,h);
 function circle(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 for(let i=0;i<260;i++){
  const x=rand()*w,y=rand()*h*.48,r=rand()**6;
  circle(x,y,.4+r*2,'#fff9');
  if(r>.74){g.fillStyle='#fffd';g.fillRect(x-6,y,12,1);g.fillRect(x,y-6,1,12)}
 }
 const cx=w*.5,cy=h*(ar<.9?.42:.43),r=Math.min(w*.15,h*.129);
 const light=g.createRadialGradient(cx,cy,0,cx,cy,r*2.3);
 light.addColorStop(0,'#fffab6');light.addColorStop(.46,'#ffdcaa8a');light.addColorStop(1,'#ff8a8700');
 circle(cx,cy,r*2.3,light);
 for(const n of [1.13,1.25,1.81]){g.strokeStyle='#fff8e762';g.lineWidth=n===1.13?3:1;g.beginPath();g.arc(cx,cy,r*n,0,tau);g.stroke()}
 g.save();g.beginPath();g.arc(cx,cy,r,0,tau);g.clip();g.fillStyle='#fffad2';g.fillRect(cx-r,cy-r,2*r,1.15*r);
 for(let j=0;j<7;j++)g.fillRect(cx-r,cy+(.17+j*.14)*r,2*r,(.128-.015*j)*r);g.restore();
 for(let i=0;i<32;i++){
  const x=rand()*w,y=(.25+.33*rand())*h;
  if(Math.abs(x-cx)<r*1.25)continue;
  g.fillStyle='#ffdfe338';g.beginPath();g.ellipse(x,y,65+rand()*160,rand()*9+1,-.05,0,tau);g.fill()
 }
 for(let j=0;j<3;j++){
  const c=[mid+'73',night+'6c',night+'ac'][j],base=h*(.66+.018*j);
  for(let i=0;i<25;i++){
   const x=rand()*w*.51,y=base-(.5-x/w)*(rand()*470+142)-rand()*74;
   g.fillStyle=c;g.beginPath();g.moveTo(x-140,base);g.lineTo(x-24,y+13);g.lineTo(x,y);g.lineTo(x+34,y+27);g.lineTo(x+145,base);g.fill()
  }
  for(let i=0;i<40;i++){
   const x=(.52+rand()*.48)*w,y=base-(x/w-.5)*(rand()*580+140)-rand()*65,b=rand()*39+14;
   g.fillStyle=c;g.fillRect(x,y,b,base-y);g.fillRect(x+b*.18,y-11,b*.68,11);g.fillRect(x+b*.5,y-42,2,40);
   g.fillStyle='#aafaff8c';g.fillRect(x+3,y+5,2,base-y-5);
   for(let k=y+12;k<base;k+=10)if(rand()>.4)g.fillRect(x+11,k,b*.39,3)
  }
 }
 for(let j=0;j<400;j++){
  const y=h*(.67+rand()*.33),x=rand()*w;
  g.fillStyle=Math.abs(x-cx)<rand()*r*1.78?'#fffad56e':'#e0fdff40';g.fillRect(x,y,rand()*72,rand()*4)
 }
 const map=new M.CanvasTexture(c);map.colorSpace=M.SRGBColorSpace;return map
}
window.WildScene=function(canvas){
 const renderer=new M.WebGLRenderer({canvas,antialias:true,alpha:true});
 const scene=new M.Scene(),cam=new M.OrthographicCamera(-10,10,6,-6,.1,100);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const light=new M.HemisphereLight(0xfff4ff,0xd6b8ff,1.85);scene.add(light);
 const sun=new M.DirectionalLight(0xfff5db,2.18);sun.position.set(-5,9,6);scene.add(sun);
 const back=new M.DirectionalLight(0x92fbff,2.4);back.position.set(3,5,-6);scene.add(back);
 const actors=Wild.beasts.map((_,i)=>beast(i)),thumbs=[];
 for(const a of actors)scene.add(a.root);
 let sides=[],ar=0,stage=-1,gap=4.25,height=12,width=20,scale=1,cy=1.8,clock=0;
 let seed=73;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const islands=[],gems=[];
 const shadowMat=new M.MeshBasicMaterial({color:0x170f32,transparent:true,opacity:.31,depthWrite:false});
 const landscape=group(scene);
 for(const dir of [-1,1]){
  const tech=dir>0,platform=group(scene),edge=tech?aqua:0xc7ff65;
  islands.push(platform);
  piece(platform,disc,tech?steel:0x75527f,0,-.56,0,3.34,.85,3.34);
  piece(platform,disc,tech?0x8895e9:0x75cd65,0,-.19,0,3.41,.34,3.41);
  piece(platform,disc,tech?0x525aa3:0xa1ed77,0,-.02,0,3.21,.06,3.21);
  for(let j=0;j<22;j++){
   const a=j*tau/22,x=cos(a)*3.16,z=sin(a)*3.16;
   if(tech){
    const h=.74+random()*1.78;
    const cell=group(platform,x,-h/2-.32,z);cell.rotation.y=PI/2-a;
    block(cell,j%2?0x384588:ink,0,0,0,.85,h,.63);
    block(cell,j%4?edge:pink,0,h/2-.19,.33,.6,.088,.055,false);
    if(j%3===0)block(cell,aqua,0,-.2,.348,.12,h*.58,.04,false)
   }else{
    piece(platform,rock,j%2?0x68416a:0x835870,x,-1.46,z,.56,.76+random()*.44,.52);
    piece(platform,rock,j%2?0x48b574:0x7ed954,x,-.265,z,.48,.33+random()*.16,.43);
    if(j%3===1){
     for(let n=-1;n<=1;n++)petal(platform,n?0x139874:0x147860,x+n*.17,.08,z,.15,.35,-n*.7);
     oval(platform,j%2?0xff6087:0xffcb53,x,.32,z,.153,.152,.15)
    }
   }
  }
  band(platform,edge,0,.028,0,2.54);
  band(platform,tech?0xaaaaee:0xddffa1,0,.026,0,2.78);
  for(let j=0;j<12;j++){
   const a=j*tau/12;
   block(platform,edge,cos(a)*2.67,.04,sin(a)*2.67,.32,.02,.084,false).rotation.y=-a
  }
  piece(platform,flat,shadowMat,0,.055,0,1.54,.94,1).rotation.x=-PI/2;
  piece(platform,flat,shadowMat,0,.06,0,1.05,.61,1).rotation.x=-PI/2;
  for(let i=0;i<5;i++){
   const x=dir*(5.85+random()*4.8),y=-1.65+random()*2.55,z=-4-random()*3;
   piece(landscape,rock,tech?0x394988:0x484876,x,y,z,1.68,1.36,1.7);
   if(tech){
    for(let k=-1;k<=1;k++){
     const h=1.1+random()*2.5,obj=group(landscape,x+k*.59,y+1,z);
     block(obj,0x454988,0,h/2,0,.55,h,.64);
     block(obj,k?0x8accff:0xe68cff,.17,h/2,.33,.052,h,.04,false)
    }
   }else{
    piece(landscape,rock,0x289881,x,y+.85,z,1.68,.55,1.63);
    for(let k=-1;k<=1;k++){
     const tree=group(landscape,x+k*.63,y+1.18,z+random());
     tree.scale.setScalar(.55+random()*.87);
     block(tree,0x614060,0,.67,0,.15,1.45,.16);
     for(let n=0;n<3;n++)piece(tree,tip,[0x17657b,0x21858a,0x54caaa][n],0,1+n*.47,0,.79-n*.14,1.37,.79-n*.14)
    }
   }
  }
  for(let j=0;j<10;j++){
   const x=dir*(2.36+random()*8.1),y=random()*4.65-.7,z=-5-random()*3,k=random()*.165+.07;
   gems.push(piece(landscape,gem,tech?0x60f5fb:0xffcc72,x,y,z,k,k*2,k))
  }
 }
 const dust=[];
 for(let i=0;i<70;i++){
  const k=random()*.031+.012;
  dust.push(piece(scene,gem,i%2?0xffe2a7:0xaafffc,random()*22-11,random()*9-2,random()*7-4,k,k*1.7,k,false))
 }
 const blast=group(scene);
 const particles=Array.from({length:40},()=>piece(blast,gem,ivory,0,0,0,.1));
 const wave=piece(blast,loop,0xffffff,0,0,0,1);
 const orb=group(scene),core=glow(orb,ivory,0,0,0,.41);
 const glowRing=piece(orb,loop,ivory,0,0,0,.55);
 const trail=Array.from({length:10},()=>glow(scene,aqua,0,0,0,.21));
 const barrier=piece(scene,ball,new M.MeshBasicMaterial({color:aqua,transparent:true,opacity:.32,wireframe:true}),0,0,0,1.9,2,1.8);
 let fx=null,phase=0;
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  ar=w/h;width=Math.max(ar<.9?12.6:16,ar*11.15);height=width/ar;
  gap=Math.min(width*.238,5.15);scale=ar<.9?1.05:1.02;
  cy=ar<.9?height*.05+.63:height*.151;
  renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2600000/(w*h))));
  renderer.setSize(w,h,false);cam.left=-width/2;cam.right=width/2;cam.top=height/2;cam.bottom=-height/2;
  islands.forEach((island,i)=>{island.position.x=(i?1:-1)*gap*(sides[0]?.id>=3?-1:1);island.scale.setScalar(Math.min(1.16,gap/3.59))});
  landscape.scale.setScalar(Math.min(1,width/18));
  if(stage>=0)sky()
 }
 function sky(){scene.background?.dispose();scene.background=horizon(ar,stage)}
 function face(i,s){
  const a=actors[i];a.root.visible=true;a.root.position.set(s*gap,.06,0);
  a.root.rotation.y=-s*.62;a.root.scale.setScalar(scale);return a
 }
 function setup(state){
  fx=null;
  if(stage!==state.stage){stage=state.stage;sky()}
  for(const a of actors)a.root.visible=false;
  // The grassy pad follows the wild faction when the player picks a machine.
  const reverse=state.you.i>=3;
  islands.forEach((island,i)=>island.position.x=(i?1:-1)*gap*(reverse?-1:1));
  sides=[face(state.you.i,-1),face(state.rival.i,1)];
  sides[0].extra.visible=false;sides[1].extra.visible=state.rival.evolved
 }
 function thumbnails(){
  if(thumbs.length)return thumbs;
  const preview=new M.Scene(),lens=new M.OrthographicCamera(-2.88,2.88,4.22,-.39,.1,50);
  lens.position.set(0,0,10);
  preview.add(light.clone(),sun.clone(),back.clone());
  const out=document.createElement('canvas');out.width=240;out.height=192;
  const ctx=out.getContext('2d');
  renderer.setSize(240,192,false);
  for(const a of actors){
   const b=a.root.clone();b.visible=true;b.position.set(0,0,0);b.rotation.set(0,.32,0);b.scale.setScalar(1);
   b.getObjectByName('evolution').visible=false;
   preview.add(b);renderer.render(preview,lens);ctx.clearRect(0,0,240,192);ctx.drawImage(canvas,0,0,240,192);
   thumbs.push(out.toDataURL());preview.remove(b)
  }
  resize();return thumbs
 }
 function play(from,kind,guard=false){
  phase=0;fx={from,kind,guard};if(kind==='evolve')sides[from].extra.visible=true
 }
 const smooth=x=>x*x*(3-2*x);
 function draw(t){
  const dt=Math.min(.067,t-clock);clock=t;
  if(fx){phase+=dt/(reduce?.3:fx.kind==='evolve'?1.12:.89);if(phase>=1)fx=null}
  const f=fx?phase:0,k=fx?.kind,from=fx?.from,d=from?-1:1;
  const eased=smooth(Math.max(0,Math.min(1,(f-.2)/.39)));
  const hit=Math.max(0,(f-.59)/.41),shake=sin(hit*PI)*(1-hit);
  const color=fx?(k==='evolve'?0xffed61:Wild.beasts[sides[from].id].color):ivory;
  for(let i=0;i<sides.length;i++){
   const a=sides[i],s=i?1:-1,act=i===from,up=a.extra.visible;
   const breathe=reduce?0:sin(t*2.82+i*3),hover=a.id>=3;
   const dash=!reduce&&act&&k==='strike'?Math.pow(sin(PI*(f<.59?f/.59:1)*.5),3)*(1-smooth(hit)):0;
   const leap=act&&!reduce?sin(f*PI):0,damage=act||reduce?0:shake;
   a.root.position.x=s*(gap+damage*.9-dash*(2*gap-2.58));
   a.root.position.y=.065+(hover?.19+.128*breathe:0)+leap*(k==='evolve'?.89:.29)+damage*.51;
   a.root.scale.setScalar(scale*(up?(ar<.9?1.09:.98):1)*(1+leap*.08));
   a.root.rotation.z=-s*(damage*.44-leap*.14);
   a.body.scale.y=1+breathe*.021-damage*.15;
   a.head.rotation.z=.034*breathe;a.head.rotation.y=.056*breathe;
   a.halo.rotation.z=t*1.33;
   for(const e of a.eyes)e.scale.y=(t+i*1.01)%3.1<.109||damage>.3?.064:1;
   a.wings.forEach((wing,j)=>wing.rotation.z=(j?1:-1)*(.12*breathe+leap*.63));
   a.limbs.forEach((paw,j)=>paw.rotation.x=(j?1:-1)*dash*.7);
  }
  const projectile=fx&&k!=='strike'&&f>=.19&&f<.6;
  orb.visible=!!projectile;
  orb.position.set(d*(2*eased-1)*gap,1.98+.87*sin(eased*PI),.61);
  orb.scale.setScalar(k==='evolve'?1.85:k==='burst'?1.28:.94);core.material=mat(color,false);glowRing.rotation.x=t*12;
  trail.forEach((o,i)=>{
   o.visible=!!projectile;if(!projectile)return;
   o.material=mat(i%2?ivory:color,false);
   o.position.copy(orb.position);o.position.x-=d*i*.24;o.position.y+=sin(t*24+i)*.12;
   o.scale.setScalar(.28-i*.023)
  });
  blast.visible=hit>0;blast.position.set(d*gap,1.84,1.26);
  barrier.visible=!!fx&&fx.guard;barrier.position.set(d*gap,1.95,.25);
  barrier.material.opacity=.06+shake*.38;
  if(hit>0){
   const r=Math.sqrt(hit)*(k==='evolve'?4.88:3.16);
   wave.scale.setScalar(r);wave.material=mat(color,false);wave.visible=hit<.69;
   particles.forEach((o,j)=>{
    const a=j*2.39;
    o.position.set(cos(a)*r*(1+j%4*.22),sin(a)*r-hit*hit,j%4*.38);
    o.rotation.z=a-PI/2;o.material=mat(j%3?color:0xffffff,false);
    o.scale.set(.112,.55,.11).multiplyScalar(1-hit)
   })
  }
  gems.forEach((o,i)=>{o.rotation.y=t+i;o.rotation.z=.31*sin(t*1.32+i)});
  if(!reduce)dust.forEach((o,i)=>{o.position.y+=dt*(.22+i%6*.067);if(o.position.y>7)o.position.y=-2;o.rotation.z=t+i});
  const bump=reduce?0:shake;
  cam.zoom=1+bump*.061;cam.position.set(.16*bump*sin(t*110),cy+4.6+.12*bump*cos(t*120),20);cam.rotation.x=-Math.atan2(4.6,20);
  cam.updateProjectionMatrix();renderer.render(scene,cam)
 }
 resize();addEventListener('resize',resize);
 return {setup,draw,play,thumbnails,reduce}
}
})();
