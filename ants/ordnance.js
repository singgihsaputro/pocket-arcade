// Models are built once. The rack, muzzle and airborne rounds use the same meshes.
function Ordnance({G,V,renderer,scene,group,piece,rod,ball,dot,mat,batch,tip,rock,cyl,torus,cube,fruit,reduce}){
 const {sin,cos,PI}=Math,tau=PI*2,ink=0x241e40,gold=0xffb51c;
 const ice=new G.OctahedronGeometry(1),band=new G.TorusGeometry(1,.09,6,24);
 function spokes(parent,n,draw){
  for(let i=0;i<n;i++){
   const g=group(parent);g.rotation.z=i*tau/n;draw(g,i)
  }
 }
 function model(id){
  if(id===V.DURIAN)return fruit;
  const g=new G.Group();
  const fire=(x,y,size,color)=>piece(g,tip,color,x,y,0,.19,size,.19,-1).rotation.z=PI/2;
  switch(id){
   case 0: // A sunflower kernel, pointed end first.
    ball(g,0xffb428,0,0,0,.41,.27,.25,35);
    piece(g,tip,0xffdb67,.33,0,0,.24,.49,.22).rotation.z=-PI/2;
    ball(g,0x99451c,-.05,0,.224,.31,.046,.034);
    dot(g,0xfff8c4,-.12,.14,.19,.15,.044,.04);break;
   case 1:
    ball(g,0xeb1d52,0,0,0,.42,.43,.42,68);
    rod(g,0x764224,[0,.33,0],[.13,.65,0],.04);
    dot(g,0x87cf22,-.15,.42,0,.29,.105,.11).rotation.z=-.37;
    dot(g,0xffd0d4,-.16,.14,.36,.083);break;
   case 2:
    spokes(g,6,b=>{
     piece(b,ice,0x64dfff,0,.31,0,.143,.39,.13,56);
     for(const d of [-1,1])rod(b,0xe5ffff,[0,.29,.06],[d*.15,.45,.06],.047)
    });
    piece(g,ice,0xffffff,0,0,.14,.24,.24,.23,-1);break;
   case 3:
    ball(g,0x5acd29,0,-.12,0,.43,.41,.42,58);
    piece(g,tip,0x81ed29,0,.31,0,.4,.96,.4,58);
    for(const a of [0,PI/2])piece(g,cube,0xf3ffc6,0,-.1,.41,.12,.48,.06,-1).rotation.z=a;break;
   case 4:
    for(const side of [-1,1]){
     const h=group(g);h.rotation.z=side===1?0:PI;
     rod(h,0xffea39,[-.15,-.13,0],[.22,.72,0],.24,tip);
     rod(h,0xad54ea,[-.15,-.13,-.07],[.22,.72,-.07],.32,tip)
    }break;
   case 5:case 13:{
    const comet=id===13;
    for(const d of [-1,1])fire(-.61,d*.23,1.06,comet?0x72eaff:0xff4d19);
    fire(-.83,0,1.65,comet?0xffefae:0xffba32);
    piece(g,rock,comet?0xffb134:0x653334,0,0,0,.52,.51,.48,13);
    for(let i=0;i<5;i++)dot(g,comet?0xfff6d9:0xff5c14,.3*cos(i*2.5),.28*sin(i*2.5),.33,.115,.097,.105);
    if(comet)piece(g,band,0xfff4ba,0,0,0,.68,.68,.68,-1).rotation.x=.95;
    break
   }
   case 6:
    ball(g,0xff9916,0,0,0,.38,.38,.38,28);
    spokes(g,9,b=>piece(b,tip,0xffcf2d,0,.47,0,.12,.42,.12,-1));
    ball(g,0xfff596,0,0,.28,.23,.23,.12,-1);break;
   case 7:case 12:{
    const nova=id===12,c=nova?0x7339ee:0xff3527;
    piece(g,cyl,nova?0x4b327c:0xe3f6ff,0,0,0,.22,.84,.22,64).rotation.z=-PI/2;
    piece(g,tip,c,.62,0,0,.23,.47,.23,56).rotation.z=-PI/2;
    for(const d of [-1,1]){
     piece(g,tip,c,-.36,d*.22,0,.16,.52,.13,40).rotation.z=-PI/2+d*.41;
     if(nova)rod(g,0x65efff,[-.58,d*.37,0],[.2,d*.22,0],.11,tip)
    }
    dot(g,nova?0xffea72:0x1673a3,.13,0,.207,.112);
    fire(-.86,0,.98,nova?0x60fcff:0xff8e20);break
   }
   case 8:
    ball(g,0x27213b,0,0,0,.51,.51,.51,70);
    ball(g,0xff5431,0,0,0,.52,.125,.52,32);
    piece(g,cyl,gold,0,.49,0,.14,.18,.14,28);
    rod(g,0x664627,[0,.54,0],[.18,.8,0],.052);
    ball(g,0xffef65,.18,.8,0,.11,.11,.11,-1);break;
   case 9:
    for(let i=0;i<5;i++)piece(g,tip,i%2?0x46ffe8:0x405087,.53-i*.22,0,0,.12+i*.075,.55,.12+i*.075,32).rotation.z=-PI/2;
    piece(g,cyl,0xff9239,-.54,0,0,.37,.23,.37,31).rotation.z=PI/2;break;
   case 10:
    spokes(g,5,b=>{
     dot(b,0xe13c81,0,.37,0,.245);
     dot(b,0xffccd6,0,.43,.2,.065)
    });
    piece(g,rock,ink,0,0,.17,.32,.32,.26);
    dot(g,gold,0,0,.4,.14);break;
   case 11:
    piece(g,cyl,0x5e412c,-.36,0,0,.1,1.09,.1).rotation.z=PI/2;
    piece(g,cube,0x4e5262,.19,0,0,.64,.98,.55);
    for(const d of [-1,1])piece(g,cube,0xa5ec34,.19,d*.47,0,.8,.14,.68);
    piece(g,cube,0xd6fc61,.19,0,.28,.31,.31,.045,-1).rotation.z=PI/4;break;
   case 14:
    ball(g,0xffe2ac,0,-.19,0,.34,.52,.33);
    ball(g,0xec2436,0,.26,0,.71,.46,.61,43);
    for(const j of [-1,0,1])ball(g,0xffeca8,.4*j,.46-.19*j*j,.47,.133);
    for(const j of [-1,1])dot(g,ink,.135*j,-.26,.31,.049,.097,.05);break;
   case 15:
    piece(g,ice,0x89faff,0,0,0,.25,.81,.25,67);
    for(let j=0;j<4;j++){
     const r=.28+.13*j;
     piece(g,torus,j%2?0xf1ffff:0x51c9ff,0,j*.28-.4,0,r,r,r,-1).rotation.set(1.22,.12,.26)
    }break;
   case 16:
    for(const j of [-1,0,1]){
     const p=group(g,j*.32,0,0);p.rotation.z=-j*.43;
     piece(p,rock,0x453241,0,-.19,0,.32,.46,.39);
     piece(p,tip,0x99ee28,0,.33,0,.26,.97-.34*j*j,.28,21)
    }break;
   case 17:
    ball(g,0x241432,0,0,0,.55,.55,.55,65);
    piece(g,band,0xe081ff,0,0,0,.58,.58,.58,-1);
    piece(g,band,0xffc5f9,0,0,0,.88,.83,.71,-1).rotation.set(1.2,.3,.4);break;
   case 18:
    spokes(g,5,b=>piece(b,tip,0xffc42c,0,.33,0,.29,.82,.21,42));
    piece(g,ice,0xffffaf,0,0,.11,.38,.38,.27,-1);
    for(let j=-1;j<=1;j++)fire(-.64,j*.22,1.09-j*j*.38,0xff7431);
    break;
   case 20: // A hornet, sting first.
    ball(g,0xffc02b,0,0,0,.46,.29,.29,45);
    for(const x of [-.2,.02,.24])piece(g,cyl,0x2a1d33,x,0,0,.293-.07*Math.abs(x-.02),.1,.293-.07*Math.abs(x-.02),40).rotation.z=PI/2;
    piece(g,tip,0x2a1d33,.58,0,0,.1,.44,.1,60).rotation.z=-PI/2;
    ball(g,0x3b2745,-.5,.04,0,.24,.24,.23,50);
    for(const d of [-1,1]){
     dot(g,0xfff6cf,-.58,.09,d*.17,.08);
     ball(g,0xaef3ff,-.02,.36,d*.18,.17,.34,.03,-1).rotation.set(d*.5,0,.35);
     rod(g,0x2a1d33,[-.6,.2,d*.08],[-.76,.42,d*.14],.025)
    }break;
   case 21: // A dripping honey pot.
    ball(g,0xb8641f,0,-.06,0,.55,.52,.5,30);
    piece(g,cyl,0xe39a3f,0,.42,0,.42,.16,.4,30);
    ball(g,0xffc22e,0,.5,0,.36,.13,.34,90);
    for(const [x,l] of [[-.3,.3],[-.05,.5],[.22,.26]])ball(g,0xffc22e,x,.36-l*.55,.43-.2*Math.abs(x),.09,l,.08,90);
    for(let i=0;i<6;i++)rod(g,0xffe79a,[.15*cos(i*PI/3)+.02,-.2+.15*sin(i*PI/3),.52],[.15*cos((i+1)*PI/3)+.02,-.2+.15*sin((i+1)*PI/3),.52],.026);break;
   case 22: // A small volcano that flies head first.
    piece(g,rock,0x3a2536,0,0,0,.6,.58,.56,20);
    for(let i=0;i<7;i++)rod(g,mat(i%2?0xffc23d:0xff4b1c,-1),[.18*cos(i*2.4),.18*sin(i*2.4),.53],[.5*cos(i*2.4+.4),.5*sin(i*2.4+.4),.32],.05);
    ball(g,0xffe28a,0,0,.42,.2,.2,.16,-1);
    for(let j=-1;j<=1;j++)fire(-.72,j*.27,1.5-j*j*.45,j?0xff5420:0xffc13a);
    piece(g,band,0xff8a30,0,0,0,.76,.76,.76,-1).rotation.set(1.1,.35,0);break;
   case 23: // A lava bomb.
    piece(g,rock,0x46303f,0,0,0,.5,.48,.47,16);
    for(let i=0;i<6;i++)dot(g,mat(i%2?0xff5a1f:0xffb53a,-1),.32*cos(i*2.5),.3*sin(i*2.5),.31,.12,.09,.11);
    fire(-.55,.12,.86,0xff4a1c);fire(-.55,-.12,.8,0xffa42e);break;
   case 24: // The golden sting.
    rod(g,0xffc83a,[-.66,0,0],[.36,0,0],.055);
    piece(g,ice,0xfff2a0,.56,0,0,.36,.17,.12,95);
    piece(g,ice,0xffb81f,.5,0,0,.2,.25,.09,70);
    for(const d of [-1,1])for(const x of [-.62,-.44])piece(g,cube,x<-.5?0x5fe8ff:0xf5ffff,x,d*.12,0,.24,.05,.03,40).rotation.z=-d*.6;break
  }
  return g
 }
 const models=V.specs.map((_,id)=>model(id));
 // A single small transparent render supplies every inventory thumbnail.
 function thumbnails(){
  const SW=560,SH=560,studio=new G.Scene(),cam=new G.OrthographicCamera(0,10,10,0,.1,15);
  cam.position.z=5;
  studio.add(new G.HemisphereLight(0xffffff,0xe8c6f1,1.8));
  const key=new G.DirectionalLight(0xfff8eb,2.25);key.position.set(-3,6,4);studio.add(key);
  models.forEach((m,i)=>{
   studio.add(m);m.position.set(1+i%5*2,9-2*Math.floor(i/5),0);
   if([0,5,7,9,11,12,13,18,22,23,24].includes(i))m.rotation.z=.74;
   m.scale.setScalar([0,1].includes(i)?1.45:[5,7,12,13,18,22].includes(i)?.83:[23,24].includes(i)?1.02:1.1)
  });
  const target=new G.WebGLRenderTarget(SW,SH,{samples:2,colorSpace:G.SRGBColorSpace});
  const data=new Uint8Array(SW*SH*4);
  renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.render(studio,cam);
  renderer.readRenderTargetPixels(target,0,0,SW,SH,data);
  renderer.setRenderTarget(null);target.dispose();
  const sheet=document.createElement('canvas');sheet.width=SW;sheet.height=SH;
  const ctx=sheet.getContext('2d'),pixels=ctx.createImageData(SW,SH);
  for(let y=0;y<SH;y++)pixels.data.set(data.subarray(y*SW*4,(y+1)*SW*4),(SH-1-y)*SW*4);
  ctx.putImageData(pixels,0,0);
  document.documentElement.style.setProperty('--rounds','url('+sheet.toDataURL()+')');
  models.forEach(m=>{studio.remove(m);m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.setScalar(1)});
  scene.add(fruit)
 }
 thumbnails();
 const pool=Array.from({length:6},()=>({holder:group(scene),copies:new Map()}));
 function display(slot,id,x,y,z,size,heading,t,fragment=false){
  const {holder,copies}=pool[slot];
  holder.visible=id!=null&&id!==V.DURIAN;
  if(!holder.visible)return;
  if(!copies.has(id)){
   const mesh=slot?models[id].clone():models[id];
   copies.set(id,mesh)
  }
  const mesh=copies.get(id);
  if(holder.children[0]!==mesh){holder.clear();holder.add(mesh)}
  const spin=reduce?0:t;
  holder.position.set(x,y,z);holder.scale.setScalar(size*(fragment?.48:1));
  holder.rotation.set(0,0,0);
  if([0,5,7,9,12,13,18,20,22,23,24].includes(id))holder.rotation.z=heading;
  if(id===20)holder.rotation.z+=.16*sin(spin*46);
  if(id===9)holder.rotation.x=spin*18;
  if([2,6,10,17].includes(id))holder.rotation.z=spin*4;
  if([1,8,11,16,21].includes(id))holder.rotation.z=-spin*3;
  if(id===15)holder.rotation.y=spin*6
 }
 // Cache the patterns separately so a volley can animate several hits at once.
 function effect(id){
  const g=new G.Group(),color=V.specs[id].color;
  const rays=(n,c,h,w)=>spokes(g,n,(b,i)=>piece(b,tip,i%2?c:0xfff5bc,0,h*.52,0,w,h*(i%2?1:.73),w,-1));
  const wave=(r,c)=>piece(g,band,c,0,0,0,r,r,r,-1);
  switch(id){
   case 0:
    for(let i=-1;i<=1;i++)dot(g,0x84d52d,i*.23,.35,0,.16,.47,.1).rotation.z=-i*.82;
    break;
   case 1:
    spokes(g,7,(b,i)=>dot(b,0xe62a64,0,.4+i%2*.2,0,.16,.35,.12));break;
   case 2:
    for(let i=-3;i<=3;i++){
     const h=group(g);h.rotation.z=i*.41;
     piece(h,ice,i%2?0xc2faff:color,0,.39,0,.15,1-Math.abs(i)*.1,.22,48)
    }break;
   case 3:
    spokes(g,6,b=>{
     const plus=group(b,0,.64,0);plus.rotation.z=-b.rotation.z;
     for(const k of [0,1])piece(plus,cube,0x94ff76,0,0,0,.11,.39,.08,-1).rotation.z=k*PI/2
    });break;
   case 4:
    spokes(g,7,b=>{
     rod(b,mat(0xe2b7ff,-1),[0,0,0],[.15,.55,0],.04);
     rod(b,mat(0xffffff,-1),[.15,.55,0],[-.1,.5,0],.04);
     rod(b,mat(color,-1),[-.1,.5,0],[0,1,0],.04)
    });break;
   case 5:rays(11,0xff451a,1.16,.15);wave(.52,0xff8a12);break;
   case 6:rays(18,0xffac11,.9,.073);wave(.44,0xffff94);break;
   case 7:
    for(const d of [-1,1])for(let i=0;i<4;i++)rod(g,mat(i%2?gold:0xff5721,-1),[0,0,0],[d*(.24+i*.19),1-i*.22,0],.14,tip);
    break;
   case 8:
    spokes(g,9,(b,i)=>dot(b,i%2?0xf66d20:0xffad21,0,.44,0,.26,.32,.27));
    ball(g,0xfff4ba,0,0,.17,.42,.42,.38,-1);break;
   case 9:case 15:
    for(let j=0;j<6;j++){
     const r=id===9?.14+j*.058:.26+j*.09;
     const m=wave(r,j%2?color:0xeeffff);
     m.position.y=(id===9?-1:1)*j*.23;m.rotation.set(1.34,.07,.25*j)
    }break;
   case 10:
    spokes(g,5,b=>piece(b,band,color,0,.52,0,.21,.21,.21,-1));break;
   case 11:case 16:
    for(const d of [-1,1])for(let i=0;i<6;i++){
     const h=id===11?.19+i*.044:1.2-i*.15;
     piece(g,rock,0x804629,d*i*.167,h*.24,0,.12,h*.55,.19).rotation.z=-d*.27;
     piece(g,tip,color,d*(i+.22)*.167,h*.58,.1,.085,h*.74,.12,-1)
    }break;
   case 12:rays(5,0x5ef4ff,1,.18);wave(.67,0x9874ff);break;
   case 13:rays(8,gold,1,.13);wave(.81,0x71fbff).rotation.x=1.25;break;
   case 14:
    for(let i=0;i<7;i++)dot(g,i%2?0xfa2821:0xff7240,.21*(i-3),1.12-.04*(i-3)**2,0,.27,.36,.24);
    piece(g,cyl,0xffe595,0,.46,0,.23,.96,.23);break;
   case 17:
    ball(g,0x270e3d,0,0,0,.56,.56,.52,-1);wave(.61,color);wave(.85,0xffb0fa).rotation.x=1.1;break;
   case 18:
    spokes(g,5,b=>piece(b,tip,gold,0,.45,0,.21,1.15,.15,-1));wave(.75,0xfff6ca);break;
   case 20:
    spokes(g,6,(b,i)=>{rod(b,mat(i%2?0xffd23a:0x7fdcff,-1),[0,.1,0],[0,.92,0],.09,tip);dot(b,0x2a1d33,0,.95,0,.09)});wave(.5,0xfff3b0);break;
   case 21:
    spokes(g,9,(b,i)=>{ball(b,i%2?0xffb52e:0xffd65a,0,.52+i%3*.12,0,.15,.34,.15,60);dot(b,0xffe9a0,.04,.9+i%2*.16,0,.1)});
    ball(g,0xfff1b0,0,0,.14,.4,.4,.34,-1);wave(.72,0xffc94a);break;
   case 22:
    for(let i=-4;i<=4;i++){const h=group(g);h.rotation.z=i*.24;piece(h,tip,i%2?0xff4b1c:0xffb52e,0,.72-.05*i*i*.4,0,.17,1.5-.12*Math.abs(i),.17,-1);piece(h,rock,0x3a2536,0,1.36-.11*Math.abs(i),0,.13,.13,.13)}
    ball(g,0xfff0a0,0,.05,.12,.44,.36,.36,-1);wave(.86,0xff6a2b).rotation.x=1.2;break;
   case 23:
    spokes(g,9,(b,i)=>{ball(b,i%2?mat(0xff5a1f,-1):mat(0xffb53a,-1),0,.5,0,.16,.3,.16);piece(b,rock,0x46303f,0,.88,0,.12,.12,.12)});ball(g,0xffeeb0,0,0,.14,.33,.33,.3,-1);break;
   case 24:
    rays(8,0xffe066,1.1,.09);piece(g,ice,0xffffff,0,0,.12,.2,.72,.2,-1);piece(g,ice,0xffffff,0,0,.12,.72,.2,.2,-1);break;
   case V.DURIAN:
    spokes(g,6,b=>{
     dot(b,0xffdf55,0,.59,0,.13,.28,.11);
     piece(b,tip,0x83ae15,0,.89,0,.2,.38,.17)
    });break
  }
  batch(g);return g
 }
 const hits=Array.from({length:5},()=>({root:group(scene),cache:new Map(),life:0}));
 let cursor=0;
 function burst(e){
  const h=hits[cursor++%hits.length],id=e.type;
  if(!h.cache.has(id))h.cache.set(id,effect(id));
  h.root.clear();h.root.add(h.cache.get(id));
  // Fire stays inside its smoke; everything else is drawn in front.
  h.root.position.set(e.x,e.y,[5,8,21,22,23].includes(id)?1:2.1);
  h.id=id;h.life=h.duration=id===0?.43:V.isUlt(id)?.95:.71;
  h.size=Math.min(3.5,e.radius*(id===0?.53:.5))
 }
 function animate(dt){
  for(const h of hits){
   const {root,id}=h;
   root.visible=h.life>0;
   if(!root.visible)continue;
   const k=1-h.life/h.duration;
   let size=Math.min(1,.07+k*4.3,(1-k)*2.4);
   if(id===17)size=(1-k)**.6;
   if(reduce)size*=.63;
   root.scale.setScalar(size*h.size);
   root.rotation.set(0,0,0);
   if(!reduce){
    if([1,6,12,18,19,20,24].includes(id))root.rotation.z=k*1.4;
    if(id===9||id===15)root.rotation.y=k*8;
    if(id===3||id===14)root.position.y+=dt*1.8;
    if(id===9)root.position.y-=dt*2
   }
   h.life-=dt
  }
 }
 function clear(){for(const h of hits)h.life=0}
 return {display,burst,animate,clear}
}
