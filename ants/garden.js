/* Perjuangan Semut Reborn. The physics plane is z = 0. The camera can move without changing a shot. */
function Garden(canvas) {
 const G=THREE,V=Volley,{sin,cos,PI}=Math, TAU=PI*2, reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const renderer=new G.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new G.Scene(),camera=new G.OrthographicCamera(-10,10,6,-6,.1,115);
 const sphere=new G.SphereGeometry(1,24,16),mini=new G.SphereGeometry(1,10,7),rock=new G.DodecahedronGeometry(1,0);
 const cyl=new G.CylinderGeometry(1,1,1,18),tip=new G.ConeGeometry(1,1,12),torus=new G.TorusGeometry(1,.14,8,24);
 const mats=new Map(),vec=new G.Vector3(),up=new G.Vector3(0,1,0),ink=0x202340,amber=0xffba23;
 function mat(color,shine=0){
  const key=color+'_'+shine;
  if(!mats.has(key))mats.set(key,shine<0?new G.MeshBasicMaterial({color}):new G.MeshPhongMaterial({color,shininess:shine||7,specular:shine?0x454452:0x090910}));
  return mats.get(key)
 }
 function add(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
 function group(parent,...pos){return add(parent,new G.Group(),...pos)}
 function piece(p,geo,color,x,y,z,w,h,d,shine){
  const m=add(p,new G.Mesh(geo,typeof color==='object'?color:mat(color,shine)),x,y,z);
  m.scale.set(w,h,d);return m
 }
 function ball(p,color,x,y,z,w,h=w,d=w,shine=0){return piece(p,sphere,color,x,y,z,w,h,d,shine)}
 function dot(p,color,x,y,z,w,h=w,d=w){return piece(p,mini,color,x,y,z,w,h,d)}
 function rod(p,col,a,b,r,geo=cyl){
  const dir=new G.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const m=piece(p,geo,col,...a,r,dir.length(),r);m.position.addScaledVector(dir,.5);
  m.quaternion.setFromUnitVectors(up,dir.normalize());return m
 }
 const hemi=add(scene,new G.HemisphereLight(0xfffaff,0xa6afed,1.6));
 const sun=add(scene,new G.DirectionalLight(0xffe7be,2.14),-6,9,5);
 const rim=add(scene,new G.DirectionalLight(0xfff3a6,2.6),5,6,-5);
 const palettes=[
  [0x54cbe8,0xfff4b1,0x269479,0x88cf32,0xff6c40,0xffefb5,0x95502c],
  [0x7148ae,0xffab72,0x824579,0xf3a140,0xe73968,0xffcd48,0x743948],
  [0x182154,0x5378bb,0x29547e,0x2dc99b,0xb38bff,0x94fff2,0x403359],
  [0x668be6,0xcdfbff,0x377da4,0xabfaff,0x4df0ff,0xffffff,0x364b7a],
  [0xf68c97,0xffefc6,0x935779,0xff9fbd,0xff3974,0xfff4f8,0x793e59],
  [0x392e60,0xff7850,0x5c425b,0xfa7036,0xfd4a31,0xffcd66,0x432434],
  [0x126777,0xfdf08e,0x17685b,0x92d441,0xfcde55,0xccff9c,0x514233],
  [0x14204e,0x9761ba,0x443274,0x8464e2,0xcd94fd,0xffea8a,0x322450],
  [0x5c2443,0xffcd52,0x93453e,0xffbd28,0xff7450,0xfff0a6,0x64323a]
 ];
 function backdrop(top,bottom){
  const cn=document.createElement('canvas');cn.width=cn.height=1024;const c=cn.getContext('2d');
  const col=n=>'#'+n.toString(16).padStart(6,'0');
  const grad=c.createLinearGradient(0,0,0,750);grad.addColorStop(0,col(top));grad.addColorStop(1,col(bottom));
  c.fillStyle=grad;c.fillRect(0,0,1024,1024);
  for(let i=0;i<85;i++){
   let x=(i*137.6)%1024,y=i*271%1024,r=4+i%8*4;
   if(!i){x=710;y=287;r=304}
   let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i?'#fffee133':'#fffceebb');g.addColorStop(.84,i?'#fffed918':'#fffecd10');g.addColorStop(1,'#ffffff00');
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  const tex=new G.CanvasTexture(cn);tex.colorSpace=G.SRGBColorSpace;return tex
 }
 const skies=[];
 function ant(index){
  const suit=[0x039c88,0xe33c36,0x954bb7,0xe17d16][index],trim=[0x45e2bb,0xff8952,0xf296ff,0xffdc56][index],face=0x303054;
  const root=group(scene),body=group(root,0,.77,0),head=group(body,0,.82,0),legs=[],feelers=[],lids=[];
  ball(body,ink,0,.02,-.64,.48,.42,.68,42);
  for(let j=0;j<2;j++)ball(body,0x594369,0,.035,-.81-j*.2,.473-.062*j,.41-.05*j,.08,30);
  ball(body,suit,0,.04,0,.45,.52,.39,32);
  ball(body,amber,0,.36,0,.54,.145,.47);
  ball(body,0xff8030,0,.33,-.55,.2,.09,.49).rotation.x=.2;
  ball(head,face,0,0,0,.77,.66,.68,42);
  for(const side of [-1,1]){
   const eye=group(head,side*.284,.02,.586);
   eye.rotation.y=side*.26;lids.push(eye);
   ball(eye,0xfff9e9,0,0,0,.237,.29,.14);
   ball(eye,0x151632,-side*.018,-.018,.09,.164,.222,.104,70);
   ball(eye,0xffffff,-.062,.061,.182,.055,.059,.028,-1);
   ball(eye,0xffd694,.046,-.098,.18,.021,.021,.015,-1);
   ball(head,0xff7d75,.506*side,-.181,.485,.102,.045,.04).rotation.y=side*.48;
   const feeler=group(head,side*.37,.52,0);feelers.push(feeler);
   rod(feeler,ink,[0,0,0],[side*.09,.38,.04],.046);
   rod(feeler,ink,[side*.09,.38,.04],[side*.36,.52,.17],.04);
   ball(feeler,ink,side*.36,.52,.17,.112,.112,.112,34);
   ball(feeler,amber,side*.36,.54,.223,.086,.078,.084,36);
   for(let j=0;j<2;j++){
    const foot=group(body,.24*side,-.1,.22-j*.48);legs.push(foot);
    const knee=[side*.26,-.14,.14-j*.29],ankle=[side*.23,-.48,.22-j*.49];
    rod(foot,ink,[0,0,0],knee,.09);ball(foot,face,...knee,.112);
    rod(foot,ink,knee,ankle,.084);ball(foot,ink,...ankle,.2,.15,.259,24);
    ball(foot,trim,ankle[0],-.575,ankle[2],.203,.06,.26)
   }
   const arm=group(body,side*.35,.21,0);
   rod(arm,ink,[0,0,0],[side*.27,-.24,.12],.107);
   rod(arm,ink,[side*.27,-.24,.12],[side*.19,-.06,.53],.096);
   ball(arm,trim,side*.245,-.139,.35,.15);
   ball(arm,suit,side*.18,-.05,.54,.186,.192,.202,32)
  }
  ball(head,suit,0,.39,-.03,.795,.45,.73,44);
  ball(head,trim,0,.39,.145,.841,.105,.791,24);
  ball(head,amber,0,.602,.003,.117,.256,.67,38);
  ball(head,0xffcb33,0,.54,.696,.138,.14,.053,24);
  ball(head,0xfffcdb,0,.54,.745,.069,.068,.025);
  const mouth=group(head);
  for(let i=-3;i<=3;i++)ball(mouth,0x100f27,i*.041,-.303+i*i*.005,.598,.033,.026,.028);
  const tube=group(root,0,.93,.48);
  piece(tube,cyl,0x90522f,.41,0,0,.23,1.08,.23,18).rotation.z=PI/2;
  for(const [x,r,c] of [[.12,.244,amber],[.69,.248,amber],[.99,.294,suit]]){
   piece(tube,cyl,c,x,0,0,r,.15,r,28).rotation.z=PI/2
  }
  ball(tube,0x281d37,1.067,0,0,.03,.215,.215);
  const pellet=ball(tube,amber,1.139,0,0,.182,.182,.182,30);
  const shade=ball(root,new G.MeshBasicMaterial({color:0x172336,transparent:true,opacity:.32,depthWrite:false}),0,.035,0,.93,.036,.61);
  const armor=group(body),plates=[];
  for(const side of [-1,1]){
   plates.push(ball(armor,amber,.47*side,.21,.03,.27,.21,.35,65));
   ball(armor,0xfff0a2,.52*side,.23,.32,.07)
  }
  plates.push(ball(armor,amber,0,.05,.14,.49,.4,.43,65));
  piece(armor,rock,0xfffcdb,0,.09,.58,.12,.15,.08,50);
  const badge=group(root,0,3.13,0);
  piece(badge,tip,0xffe45a,0,0,0,.18,.29,.18,-1).rotation.z=PI;
  const bar=group(root,0,2.85,0),box=new G.BoxGeometry(1,1,1);
  piece(bar,box,ink,0,0,0,1.75,.21,.1);
  const fill=piece(bar,box,0xff806e,0,0,.08,1.6,.115,.07,-1);
  const scars=group(head),critical=group(head),starSpin=group(root,0,3.06,0);
  for(const side of [-1,1]){
   ball(scars,0x764459,.53*side,-.17,.5,.159,.094,.065);
   const tape=ball(scars,0xffdeb0,.53*side,-.17,.555,.151,.05,.034);
   tape.rotation.set(0,side*.5,side*.56);
   ball(scars,0xdca275,.53*side,-.17,.589,.052,.048,.024);
   for(let j=0;j<3;j++){
    const scratch=ball(critical,0x603448,side*(.27+.068*j),.63-j*.021,.55,.022,.097,.043);
    scratch.rotation.z=side*-.48
   }
   ball(critical,0x613d62,side*.30,-.18,.679,.196,.083,.056);
   ball(critical,0x212036,side*.30,.19,.705,.223,.056,.065).rotation.z=side*-.32
  }
  for(let j=0;j<3;j++){
   const star=group(starSpin,.76*cos(j*TAU/3),0,.76*sin(j*TAU/3));
   for(let k=0;k<3;k++)piece(star,rock,0xffdc29,0,0,0,.07,.21,.065,-1).rotation.z=k*PI/3
  }
  const crown=group(head,0,.76,0);
  for(let j=0;j<9;j++){
   const a=j*TAU/9;
   piece(crown,tip,0xffca32,.48*sin(a),0,.48*cos(a),.174,.46,.174,57);
   dot(crown,j%2?0xff4862:0x58ffdf,.48*sin(a),.24,.48*cos(a),.06)
  }
  const ice=group(root);
  const shell=piece(ice,rock,new G.MeshPhongMaterial({color:0x48dfff,flatShading:true,transparent:true,opacity:.42,depthWrite:false,shininess:120}),0,1.16,0,1.16,1.55,1.05);
  for(let j=0;j<7;j++){
   const k=j*TAU/7;
   piece(ice,tip,j%2?0xbfffff:0x50dcfc,.84*cos(k),.53,.72*sin(k),.24,1.2+.42*sin(k*3),.24,55).rotation.z=-.36*cos(k)
  }
  return {root,head,body,crown,mouth,scars,critical,starSpin,ice,shell,legs,feelers,lids,tube,pellet,shade,armor,plates,badge,bar,fill}
 }
 const actors=[0,1,2,3].map(ant);
 function pose(a,i,t,menu,angle,ammo){
  const dir=i?-1:1,b=sin(t*3.9+i),kick=a.kick||0,hurt=a.hurt||0;
  a.body.position.y=.77+.032*b+.34*hurt;
  a.body.rotation.set(.035*b,menu?-.49+.15*sin(t*1.16):dir*1.02,dir*(.16*kick+.28*hurt));
  a.head.rotation.set(-.05+.042*b,-.09*dir+.12*sin(t*2.4),.05*sin(t*1.7+i));
  a.feelers.forEach((f,j)=>{f.rotation.x=.14*sin(t*5+j)+kick*.55;f.rotation.z=.15*cos(t*4+j)});
  const blink=Math.pow(Math.max(0,cos(t*2.4+i)),130);
  for(const l of a.lids)l.scale.y=1-.95*blink;
  a.legs.forEach((l,j)=>l.rotation.x=.09*sin(t*4+j*PI)+hurt*(j%2?.8:-.8));
  a.tube.position.set(menu?-.16:dir*.34,menu?.88:.89,menu?.87:.53);
  a.tube.rotation.set(0,menu?3.39:(i?PI:0),angle*PI/180+.1*kick,'YXZ');
  a.tube.scale.setScalar(1-.18*kick);
  a.pellet.material=mat(V.specs[ammo].color,44)
 }
 let env,theme=-1,ground,soil;
 function mushroom(p,x,y,z,k,color){
  const g=group(p,x,y,z);g.scale.setScalar(k);
  g.rotation.z=.19*sin(x);
  ball(g,0xfde8ba,0,.6,0,.24,.78,.24);
  ball(g,0xffc38e,0,1.15,0,.86,.19,.86);
  ball(g,color,0,1.36,0,.92,.45,.92,24);
  for(let i=0;i<8;i++){
   const u=i*2.4,r=.31+i%2*.35;
   dot(g,0xfff7dc,r*cos(u),1.36+.45*Math.sqrt(1-r*r/.86),r*sin(u),.117,.052,.117)
  }
 }
 function daisy(p,x,y,z,k,color){
  const stem=group(p,x,y,z);stem.scale.setScalar(k);stem.rotation.z=sin(x)*.3;
  rod(stem,0x388642,[0,0,0],[0,1.5,0],.048);
  dot(stem,0x6ac943,.18,.61,0,.35,.11,.09).rotation.z=.6;
  const flower=group(stem,0,1.5,0);flower.rotation.x=-.34;flower.rotation.y=.49*sin(x);
  for(let j=0;j<8;j++){let a=j*TAU/8;dot(flower,color,.38*sin(a),.38*cos(a),0,.145,.34,.115).rotation.z=-a}
  dot(flower,0xffad19,0,0,.07,.25,.25,.18)
 }
 // Batch repeated scenery so the garden costs a few dozen draw calls on mobile.
 function batch(g){
  g.updateMatrixWorld(true);let batches=new Map();
  g.traverse(o=>{if(o.isMesh){
   let key=o.material.id+'-'+o.geometry.id;
   if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o)
  }});
  g.clear();
  for(let arr of batches.values()){
   let inst=new G.InstancedMesh(arr[0].geometry,arr[0].material,arr.length);
   arr.forEach((o,i)=>inst.setMatrixAt(i,o.matrixWorld));g.add(inst)
  }
 }
 function landscape(n){
  if(env){scene.remove(env);env.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}
  env=group(scene);theme=n;
  const [sky,haze,leaf,grass,cap,petals,clay]=palettes[n];
  scene.background=skies[n]??=backdrop(sky,haze);scene.fog=new G.Fog(haze,12.9,34);
  hemi.intensity=n===2?1.05:1.5;sun.color.set(n===2?0xb4ddff:0xffedce);
  rim.color.set(n===2?0xff94ff:0xffed95);
  for(let j=0;j<14;j++){
   const x=(j-7)*5.4;
   dot(env,leaf,x,-4,-24,7,8+sin(j*5)*4,5);
   dot(env,grass,x,-4,-16,4.7,6+cos(3*j)*2,4);
   for(let h=-1;h<2;h++){
    const tall=2.9+1.42*sin(j*3+h);
    dot(env,leaf,x+h*1.42,-.8,-11,1.26,tall,.62).rotation.z=h*.46
   }
   if(n===3||n===7){
    for(let k=-1;k<=1;k++){
     const h=3.1+sin(j*7+k)*1.4;
     piece(env,rock,k?petals:cap,x+k*1.1,.2,-10,1.18,h,1,38).rotation.z=-k*.37
    }
   }else if(n===4||n===6){
    rod(env,clay,[x,-2,-11],[x,4,-11],.32);
    for(let k=-1;k<=1;k++)dot(env,k?grass:petals,x+k*1.6,3.8-Math.abs(k)+sin(j*7),-11,2.26,1.86,1.8);
   }else if(n===5||n===8){
    const h=3+cos(j*4)*1.7;
    piece(env,cyl,leaf,x,h/2-1,-12,1.6,h,1.6);
    piece(env,cyl,grass,x,h-1,-12,1.88,.35,1.88);
    piece(env,tip,cap,x,h+.25,-12,1.75,2.25,1.75);
    for(const k of [-1,1])dot(env,petals,x+k*.55,h-1.7,-10.47,.19,.43,.16)
   }else if(j%2)daisy(env,x,-2,-13,3.25+1.2*sin(x),petals);
   else mushroom(env,x,-2,-9,2.04+.75*cos(j),cap)
  }
  for(const side of [-1,1]){
   for(let j=0;j<4;j++){
    const x=side*(9.18+.64*j);
    mushroom(env,x,-.97,-2.36-j,1.03+j*.57,cap);
    daisy(env,x,-1,-1.85,1.1+.6*j,petals)
   }
   for(let i=0;i<11;i++){
    dot(env,leaf,side*(8+i*.56),-2.65,3.4+i%3*.46,.43,1.46+i*.12,.32).rotation.z=side*(.4+cos(i*4)*.74)
   }
  }
  for(let j=0;j<59;j++){
   let x=j*.46-13;
   dot(env,leaf,x,-1.38,-3.5,.29,1.43+.65*cos(j),.16).rotation.z=sin(j)*.72;
   if(j%5===0)daisy(env,x,-1.5,-4.7,1+.58*cos(j),petals)
  }
  for(let i=0;i<78;i++){
   let x=12*sin(i*47.13),y=-3*cos(i*2.97)-5.2;
   piece(env,rock,i%2?0x77403a:clay,x,y,1.83,.13+i%5*.072,.11+i%3*.07,.19)
  }
  batch(env);
  ground.material=mat(grass);soil.material=mat(clay)
 }
 function layer(n){
  const geo=new G.BufferGeometry(),pos=new Float32Array(n*241*3),idx=[];
  geo.setAttribute('position',new G.BufferAttribute(pos,3));
  for(let i=0;i<240;i++)for(let j=0;j<n-1;j++){
   let k=i*n+j;idx.push(k,k+1,k+n,k+n,k+1,k+n+1)
  }
  geo.setIndex(idx);const mesh=add(scene,new G.Mesh(geo,mat(0x66ad4e)));mesh.frustumCulled=false;return mesh
 }
 ground=layer(6);soil=layer(2);
 function reshape(s){
  for(let m of [ground,soil]){
   let g=m.geometry,p=g.attributes.position;
   s.land.forEach((y,i)=>{
    let x=i/10-12;
    const rows=m===ground?[[-2.2,-.25],[-1.8,0],[1.54,0],[1.86,-.096],[1.97,-.23],[1.89,-.43-.07*sin(i*.78)]]:[[1.87,-.28],[1.87,-26]];
    rows.forEach(([z,h],j)=>p.setXYZ(i*rows.length+j,x,y+h,z))
   });
   p.needsUpdate=true;g.computeVertexNormals()
  }
 }

 const gardenBed=group(scene);
 for(let j=0;j<26;j++){
  const x=(j-13)*.34;
  if(Math.abs(x)<1.25)continue;
  for(let k=0;k<3;k++){
   const l=.22+.12*sin(j*3+k);
   dot(gardenBed,k===1?0x96d333:0x309a4a,x+.05*k,1+l*.5,1.46,.08,l,.072).rotation.z=(1-k)*.67
  }
  if(j%3===0)daisy(gardenBed,x,1,1.29,.4+.13*sin(j),0xfff8cb);
  if(j%4===0)mushroom(gardenBed,x,1,-.65,.7+.17*cos(j),0xff483c)
 }
 for(let j=0;j<30;j++) {
  let x=sin(j*3.58)*4;
  dot(gardenBed,j%2?0xaada58:0x61a53e,x,1.003,1.36*cos(j*1.74),.13,.019,.085)
 }
 batch(gardenBed);
 const arc=Array.from({length:21},()=>ball(scene,0xfffccb,0,0,0,.07,.07,.07,-1));
 const outline=arc.map(()=>ball(scene,0x124663,0,0,0,.09,.09,.09,-1));
 // Soft additive cores, ejecta and short-lived smoke are pooled across shots.
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128;
 const gc=glowCanvas.getContext('2d'),fade=gc.createRadialGradient(64,64,0,64,64,64);
 fade.addColorStop(0,'#fff');fade.addColorStop(.2,'#fffc');fade.addColorStop(.6,'#fff3');fade.addColorStop(1,'#fff0');
 gc.fillStyle=fade;gc.fillRect(0,0,128,128);
 const map=new G.CanvasTexture(glowCanvas);
 function glow(){
  const o=add(scene,new G.Sprite(new G.SpriteMaterial({map,transparent:true,depthWrite:false,blending:G.AdditiveBlending})));
  o.visible=false;return o
 }
 const flashes=Array.from({length:6},glow);
 const smoke=Array.from({length:30},()=>add(scene,new G.Sprite(new G.SpriteMaterial({map,transparent:true,depthWrite:false}))));
 let lightPtr=0,dustPtr=0;
 function flare(x,y,type,shot){
  const c=V.specs[type].color;
  const light=flashes[lightPtr++%flashes.length];light.position.set(x,y,1.14);
  light.material.color.set(c);light.size=shot?1.9:V.specs[type].radius*1.55;
  light.life=light.duration=shot?.16:.35;
  for(let j=0;j<(shot?3:10);j++){
   const o=smoke[dustPtr++%smoke.length];
   o.position.set(x,y,.96);o.material.color.set(type===2?0xadfaff:type===3?0x9dffae:shot?0xfff4dd:0x75415b);
   o.life=o.duration=.55+Math.random()*.48;
   o.dx=(Math.random()-.5)*(shot?1.3:5);o.dy=.56+Math.random()*2.2;o.size=shot?.64:1.6
  }
 }
 function effects(d){
  for(const o of flashes){
   o.visible=o.life>0;if(!o.visible)continue;
   const progress=1-o.life/o.duration;
   o.material.opacity=(1-progress)**2*(reduce?.35:1);o.scale.setScalar(o.size*(.7+progress));o.life-=d
  }
  for(const o of smoke){
   o.visible=o.life>0;if(!o.visible)continue;
   const k=o.life/o.duration;o.material.opacity=.46*k;o.scale.setScalar(o.size*(1.6-k));
   o.position.x+=d*o.dx;o.position.y+=d*o.dy;o.life-=d
  }
 }
 const thunder=group(scene),healing=group(scene);
 for(let i=0;i<9;i++){
  const a=i*.66,b=(i+1)*.66;
  const start=[sin(i*4.5)*.34,a,0],end=[sin((i+1)*4.5)*.34,b,0];
  rod(thunder,mat(0xc27bff,-1),start,end,.095);
  rod(thunder,mat(0xffffff,-1),[start[0],a,.08],[end[0],b,.08],.044)
 }
 for(let i=0;i<6;i++){
  const g=group(healing,1.1*cos(i*2.4),i*.32,.96);
  for(let k=0;k<2;k++)piece(g,cyl,0x9aff83,0,0,0,.054,.35,.054,-1).rotation.z=k*PI/2
 }
 const seeds=Array.from({length:3},()=>({
  aura:glow(),model:ball(scene,amber,0,0,0,.224,.224,.224,55),
  trail:Array.from({length:12},()=>dot(scene,amber,0,0,0,.1))
 }));
 const motes=Array.from({length:44},(_,i)=>piece(scene,mini,0xffffa1,0,0,0,.03,.03,.03,-1));
 const bits=Array.from({length:72},()=>piece(scene,rock,amber,0,0,0,0,0,0));
 const rings=Array.from({length:3},()=>piece(scene,torus,0xfff5a1,0,0,0,0,0,0,-1));
 let cursor=0,pulse=0,cx=0,cy=0,span=0,shake=0,hero=false,aspect=1;
 function burst(e){
  flare(e.x,e.y,e.type,false);
  if(e.type===4){thunder.life=.28;thunder.position.set(e.x,e.y,.86)}
  const ring=rings[pulse++%3];ring.material=mat(V.specs[e.type].color,-1);ring.size=V.specs[e.type].radius;ring.position.set(e.x,e.y,.68);ring.life=.34;
  for(let i=0;i<24;i++){
   const b=bits[cursor++%bits.length],a=TAU*i/24,speed=2+Math.random()*(e.type===5?9:5);
   b.ice=e.type===2;b.geometry=b.ice?tip:e.type===1?mini:rock;
   b.material=mat([0xffffe6,V.specs[e.type].color,b.ice?0xbbfaff:V.specs[e.type].color,b.ice?0x37adff:0xffef56][i%4],-1);
   b.position.set(e.x,e.y,.8);b.vx=cos(a)*speed;b.vy=sin(a)*speed+2;
   b.life=.4+Math.random()*.42
  }
  shake=reduce?0:e.type===5?.23:.125
 }
 function event(s,e){
  if(e.kind==='burst'){
   burst(e);reshape(s);for(const i of e.hits)actors[i].hurt=1;
   if(e.healed){
    const x=s.ants[s.turn].x;
    healing.life=1;healing.position.set(x,V.floor(s,x)+.4,0)
   }
  }
  if(e.kind==='fire'){
   actors[s.turn].kick=1;
   const q=s.shots[Math.floor(s.shots.length/2)];
   flare(q.x,q.y,q.type,true);if(!reduce)shake=.042
  }
 }
 function reset(s,menu){
  if(s.arena!==theme)landscape(s.arena);
  if(menu||!hero)span=0;
  hero=menu;shake=0;gardenBed.visible=hero;
  reshape(hero?{land:s.land.map(()=>1)}:s);
  for(const b of [...bits,...rings,...smoke,...flashes,healing,thunder])b.life=0;
  for(const a of actors)a.hurt=a.kick=0
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  aspect=w/h;renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,Math.sqrt(2500000/(w*h))));
  renderer.setSize(w,h,false);span=0
 }
 function render(s,t,d){
  let fly=s.shots.find(p=>!p.done),portrait=aspect<=.8,small=canvas.clientHeight<=610;
  let height=Math.max(11.7,20.5/aspect),center=2.43,x=0;
  if(hero){
   height=portrait?Math.max(9.25,4.85/aspect):Math.max(4.31,5.32/aspect);
   center=portrait?1.65:2.29;x=portrait?0:-.228*height*aspect
  }else{
   if(portrait){height=18.9/aspect;center=4.65}
   if(small&&!portrait)height=Math.max(height,13.9);
   if(fly){
    center+=Math.max(0,fly.y-height*.235)*.87;
    if(!reduce){x=fly.x*.14;height*=.92}
   }
  }
  const smoothing=span&&!reduce?1-Math.exp(-7.9*d):1;
  span+=(height-span)*smoothing;cx+=(x-cx)*smoothing;cy+=(center-cy)*smoothing;
  camera.left=-span*aspect/2;camera.right=-camera.left;
  camera.top=span/2;camera.bottom=-camera.top;
  const pitch=hero?.092:.134;
  camera.position.set(cx+shake*sin(t*121),cy+12*sin(pitch)+shake*cos(t*97),12*cos(pitch));
  camera.rotation.x=-pitch;camera.updateProjectionMatrix();camera.updateMatrixWorld();shake*=Math.exp(-10*d);
  for(let i=0;i<actors.length;i++){
   let a=actors[i],p=s.ants[i];
   a.root.visible=!!p&&(hero?i===0:p.hp>0||a.hurt>.015);
   if(!a.root.visible)continue;
   a.armor.visible=p.armor>0;a.crown.visible=p.armor>0&&p.armorType===90;
   const metal=p.armorType>60?0xffc432:p.armorType>26?0xb1d8ff:0x99d937;
   for(const plate of a.plates)plate.material=mat(metal,65);
   a.badge.visible=!hero&&i===s.turn;
   a.badge.position.y=3.24+.075*sin(t*4);
   a.bar.visible=!hero&&i>0&&s.ants.length>2;
   a.fill.scale.x=1.6*p.hp/p.max;a.fill.position.x=(a.fill.scale.x-1.6)/2;
   const pos=hero?0:p.x;
   const targetY=hero?1:V.floor(s,pos);
   // Ease from the previous contact point after a crater opens under a player.
   if(a.last===undefined||hero||s.phase==='aim'){a.last=pos;a.base=targetY}
   const follow=1-Math.exp(-d*15);
   a.last+=(pos-a.last)*follow;a.base+=(targetY-a.base)*follow;
   const victory=!hero&&s.phase==='settle'&&V.defeated(s)&&i===s.turn;
   a.root.position.set(a.last,a.base+(victory?.52*Math.abs(Math.sin(s.time*6)):0),0);
   a.root.rotation.z=!hero&&!p.hp?(i?-1:1)*Math.min(1,s.time*3):0;
   a.root.scale.setScalar(hero&&portrait?.78:1);
   pose(a,i,t,hero,hero?8+3*sin(t*2):p.angle,p.type);
   const health=p.hp/p.max,rough=health<=.66,low=health<=.33;
   a.scars.visible=rough;a.critical.visible=low;a.ice.visible=!!p.chilled;
   a.shell.rotation.y=t*.37;
   a.starSpin.visible=low&&!reduce;a.starSpin.rotation.y=t*3.4;
   a.mouth.position.y=rough?-.6:0;a.mouth.scale.y=rough?-1:1;
   if(rough){
    a.head.rotation.z+=(low?.23:.1)*(i?-1:1);a.body.position.y-=low?.135:.05;
    a.lids[i?1:0].scale.y*=low?.26:.68;
    if(low){a.head.rotation.x+=.17+.09*sin(t*4);a.feelers[0].rotation.z+=.83}
   }
   if(p.chilled&&!reduce)a.body.position.x=.024*sin(51*t);
   else a.body.position.x=0;
   a.kick*=Math.exp(-9*d);a.hurt*=Math.exp(-6*d)
  }
  const aim=V.launch(s,s.ants[s.turn]);
  let show=!hero&&s.phase==='aim';
  for(let j=0;j<arc.length;j++){
   const dot=arc[j],q=V.at(s,aim,(j+.8+(reduce?0:t*2%1))*.069);
   if(V.hit(s,q.x,q.y)||Math.abs(q.x)>10.6)show=false;
   dot.visible=outline[j].visible=show;
   if(show){dot.position.set(q.x,q.y,.39);const r=(.084-j*.0017)*(portrait?1.55:1);
    dot.scale.setScalar(r);outline[j].position.set(q.x,q.y+.035,.13);outline[j].scale.setScalar(r*1.35);dot.material=mat(j%4?0xffffff:0xffcc14,-1)}
  }
  effects(d);
  thunder.visible=thunder.life>0;
  if(thunder.visible){thunder.scale.x=thunder.life/.28;thunder.life-=d}
  healing.visible=healing.life>0;
  if(healing.visible){healing.position.y+=1.45*d;healing.life-=d}
  seeds.forEach(({model,trail,aura},i)=>{
   const p=s.shots[i];model.visible=!!p&&!p.done;
   aura.visible=model.visible;
   if(model.visible){
    model.geometry=[2,4,5].includes(p.type)?rock:sphere;
    model.rotation.set(t*8,t*12,t*4);
    model.scale.setScalar(p.type===5?.36:p.type===2?.29:.22);
    aura.position.set(p.x,p.y,.54);aura.material.color.set(V.specs[p.type].color);
    aura.scale.setScalar((p.type===5?1.95:1.12)+.2*sin(28*t));
    model.position.set(p.x,p.y,.48);model.material=mat(V.specs[p.type].color,34)
   }
   trail.forEach((o,j)=>{
    o.visible=model.visible&&p.t>j*.019;
    if(o.visible){const q=V.at(s,p,p.t-j*.019);o.position.set(q.x,q.y+(p.type===4?.12*sin(j*13+t*52):0),.4);
     o.scale.setScalar((.14-j*.01)*(p.type===5?1.8:1));
     o.material=mat(p.type===5&&j<5?0xffce32:V.specs[p.type].color,-1)}
   })
  });
  motes.forEach((o,i)=>{
   o.position.set((i*13.74)%25-13+sin(i+t*.58),((t*.32+i*7.61)%14)-3,1+i%4*.43);
   o.scale.setScalar(.015+.034*(1+sin(i+t*2.5))*.5)
  });
  for(const b of bits){
   b.visible=b.life>0;if(!b.visible)continue;
   b.life-=d;b.vy-=12*d;b.position.x+=b.vx*d;b.position.y+=b.vy*d;
   b.rotation.z+=d*7;b.scale.set(.14,b.ice?.78:.26,.13).multiplyScalar(Math.max(0,b.life))
  }
  for(const r of rings){
   r.visible=r.life>0;if(!r.visible)continue;
   r.life-=d;r.scale.setScalar(r.size*(1-r.life/.34))
  }
  renderer.render(scene,camera)
 }
 function point(x,y){
  vec.set(x/canvas.clientWidth*2-1,1-y/canvas.clientHeight*2,0).unproject(camera);
  return {x:vec.x,y:vec.y+vec.z*Math.tan(camera.rotation.x)}
 }
 resize();window.addEventListener('resize',resize);
 function screen(x,y){
  vec.set(x,y,0).project(camera);
  return {x:(1+vec.x)*50,y:(1-vec.y)*50}
 }
 return {render,reset,event,point,screen}
}
