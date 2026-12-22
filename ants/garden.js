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
 // Additional regions pair the new silhouettes with a shifted seasonal palette.
 for(let n=9;n<V.stages.length;n++){
  const origin=palettes[[3,1,0,5,6,2,8,7,3,1,6,4,5,2,8,5][n-9]];
  palettes.push(origin.map((v,i)=>new G.Color(v).offsetHSL((n%4-1.5)*.055,0,i===3?.03:0).getHex()))
 }


 function ant(index){
  const suit=[0x039c88,0xe33c36,0x954bb7,0xe17d16,0x336bd3][index],trim=[0x45e2bb,0xff8952,0xf296ff,0xffdc56,0x76efff][index],face=0x303054;
  const root=group(scene),body=group(root,0,.77,0),head=group(body,0,.82,0),legs=[],arms=[],feelers=[],lids=[],pupils=[];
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
   const iris=group(eye);pupils.push(iris);
   ball(iris,0x151632,-side*.018,-.018,.09,.164,.222,.104,70);
   ball(iris,0xffffff,-.062,.061,.182,.055,.059,.028,-1);
   ball(iris,0xffd694,.046,-.098,.18,.021,.021,.015,-1);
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
   const arm=group(body,side*.35,.21,0);arms.push(arm);
   rod(arm,ink,[0,0,0],[side*.27,-.24,.12],.107);
   rod(arm,ink,[side*.27,-.24,.12],[side*.19,-.06,.53],.096);
   ball(arm,trim,side*.245,-.139,.35,.15);
   ball(arm,suit,side*.18,-.05,.54,.186,.192,.202,32)
  }
  const helmet=group(head);
  ball(helmet,suit,0,.39,-.03,.795,.45,.73,44);
  ball(helmet,trim,0,.39,.145,.841,.105,.791,24);
  ball(helmet,amber,0,.602,.003,.117,.256,.67,38);
  ball(helmet,0xffcb33,0,.54,.696,.138,.14,.053,24);
  ball(helmet,0xfffcdb,0,.54,.745,.069,.068,.025);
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
  const blackEye=group(head),stitches=group(head),flank=index?1:-1;
  ball(blackEye,0x742963,.31*flank,-.02,.68,.286,.24,.115);
  ball(blackEye,0xaa5185,.31*flank,-.06,.762,.235,.105,.052);
  ball(blackEye,0x271833,.31*flank,.002,.815,.204,.028,.026).rotation.z=flank*.16;
  // Large crossed plasters sit on the helmet and remain clear in profile.
  for(const side of [-1,1]){
   const patch=group(stitches,side*.53,.58,.47);
   patch.rotation.y=side*.68;patch.rotation.x=-.25;
   for(const k of [-1,1]){
    const tape=piece(patch,box,0xffedb8,0,0,.018*k,.5,.112,.054);
    tape.rotation.z=k*.69
   }
   piece(patch,box,0xdd8a5e,0,0,.065,.14,.14,.036);
   ball(scars,0x874152,.5*side,-.16,.545,.18,.12,.092);
   ball(scars,0xffdd9c,.5*side,-.165,.62,.16,.068,.058).rotation.z=side*.47
  }
  return {root,head,body,helmet,extras:[],arms,blackEye,stitches,crown,mouth,scars,critical,starSpin,ice,shell,legs,feelers,lids,pupils,tube,pellet,shade,armor,plates,badge,bar,fill}
 }
 // Attach accessories to the same moving joints as the base model. All meshes
 // share geometry/materials, including the live fitting-room preview.
 function dress(a,look={},boss){
  for(const part of a.extras)part.removeFromParent();
  a.extras=[];a.wings=[];a.sparkles=[];a.streaks=[];
  function attach(parent,...pos){
   const o=group(parent,...pos);a.extras.push(o);return o
  }
  const hat=attach(a.head),face=attach(a.head),coat=attach(a.body);
  const gold=0xffb622,cream=0xfff4c9,red=0xe42445,navy=0x22214c,cyan=0x45faff;
  const sides=[-1,1],id=boss?.id;
  function star(p,x,y,z,r,color){
   for(let j=0;j<3;j++)piece(p,rock,color,x,y,z,r*.38,r,r*.31,32).rotation.z=j*PI/3
  }
  const style=id==='giant'?'shroom':look.hat;
  a.helmet.visible=!style&&id!=='burrow'&&id!=='ghost';
  if(style==='cap'){
   ball(hat,red,0,.43,-.03,.827,.47,.765,38);
   ball(hat,red,0,.355,.53,.88,.076,.68,32);
   ball(hat,cream,0,.6,.674,.18,.17,.04);
   star(hat,0,.605,.72,.14,red);dot(hat,cream,0,.9,0,.09)
  }else if(style==='shroom'){
   ball(hat,cream,0,.43,0,1.02,.18,.92);
   ball(hat,red,0,.56,0,1.05,.55,.97,28);
   for(let j=0;j<8;j++){
    const k=j*TAU/8;
    ball(hat,cream,.94*sin(k),.746,.872*cos(k),.154,.116,.152)
   }
   ball(hat,cream,0,1.08,0,.3,.06,.32);
   if(id)for(const side of sides)rod(hat,gold,[side*.77,.62,0],[side*1.28,1.42,0],.25,tip)
  }else if(style==='magic'){
   ball(hat,navy,0,.39,0,1.13,.123,1,24);
   piece(hat,tip,0x6425b6,-.11,.92,0,.8,1.35,.75,35).rotation.z=.19;
   piece(hat,cyl,gold,-.024,.565,0,.735,.147,.69,48);
   star(hat,-.248,1.57,0,.225,gold);star(hat,.18,.84,.43,.112,cream)
  }
  if(look.eyes==='visor'||id==='dash'){
   ball(face,ink,0,.054,.5,.806,.278,.39,44);
   ball(face,id?gold:cyan,0,.05,.544,.787,.198,.381,75);
   ball(face,0xf9ffff,0,.135,.711,.645,.034,.219,60)
  }else if(look.eyes){
   const tinted=look.eyes==='shade',rim=tinted?ink:gold;
   rod(face,rim,[-.21,.05,.824],[.21,.05,.824],.036);
   for(const k of sides){
    const lens=group(face,k*.323,.04,.772);lens.rotation.y=k*.36;
    piece(lens,torus,rim,0,0,0,.308,tinted?.214:.315,.306,50);
    if(tinted){
     ball(lens,0x151331,0,0,0,.314,.218,.071,82);
     ball(lens,0x789dfd,-.085,.064,.067,.115,.029,.016).rotation.z=.52
    }
    rod(face,rim,[k*.594,.05,.681],[k*.753,.09,-.09],.038)
   }
  }
  if(look.mask){
   const color={ninja:navy,fang:red,mech:0x748bba}[look.mask];
   ball(face,color,0,-.309,.28,.743,.293,.475,42);
   if(look.mask==='mech'){
    piece(face,rock,ink,0,-.31,.724,.24,.187,.082);
    for(let j=-1;j<=1;j++)ball(face,cyan,0,-.312+.067*j,.807,.13,.015,.015,-1)
   }
   for(const k of sides){
    if(look.mask==='fang'){
     piece(face,tip,cream,k*.211,-.34,.723,.095,.343,.079).rotation.z=PI+k*.23
    }else if(look.mask==='mech'){
     piece(face,cyl,ink,k*.456,-.296,.624,.142,.176,.142).rotation.x=PI/2;
     dot(face,gold,k*.456,-.296,.72,.094)
    }else rod(face,0xb684ff,[k*.39,-.25,.683],[k*.545,-.2,.59],.025)
   }
  }
  if(look.shirt){
   const [color,trim]={sailor:[0x1665c4,cream],jacket:[0xfa5031,ink],royal:[0x811ab2,gold]}[look.shirt];
   ball(coat,color,0,.039,.045,.538,.443,.593,26);
   for(const k of sides){
    ball(coat,color,k*.482,.15,.02,.316,.246,.383,22);
    ball(coat,trim,k*.588,.18,.077,.25,.07,.374);
    rod(coat,trim,[k*.35,.304,.436],[0,.064,.653],.049)
   }
   if(look.shirt==='royal'){
    ball(coat,color,0,-.064,-.61,.755,.562,.164).rotation.x=.45;
    star(coat,0,.023,.68,.133,gold)
   }else if(look.shirt==='sailor')piece(coat,rock,red,0,-.018,.647,.107,.158,.071);
   else rod(coat,cream,[0,.1,.645],[0,-.22,.59],.027)
  }
  if(look.pants){
   const [cloth,cuff]={denim:[0x1c4cb7,0x70d7ff],sunset:[0xfc5b14,0xffc529],cosmic:[0x641b9d,cyan]}[look.pants];
   ball(coat,cloth,0,-.274,0,.538,.184,.486);
   for(const leg of a.legs){
    const q=attach(leg),k=Math.sign(leg.position.x),z=leg.position.z>0?.15:-.15;
    ball(q,cloth,.225*k,-.138,z,.206,.214,.212,17);
    ball(q,cuff,.225*k,-.247,z,.21,.056,.224);
    dot(q,cuff,.296*k,-.11,z+.188,.038)
   }
  }
  if(!id)return;
  if(id==='wings'){
   for(const k of sides){
    const wing=group(coat,k*.32,.26,-.42);a.wings.push(wing);
    for(const j of [0,1]){
     const lobe=group(wing);lobe.rotation.z=-k*(j?1.43:.79);
     const r=j?1.16:1.78;
     ball(lobe,0x2669cd,0,r/2,0,.36,r*.63,.106,55);
     ball(lobe,0x96fcff,0,r/2,.046,.3,r*.59,.089,75);
     star(lobe,0,r*.74,.136,.145,cream)
    }
   }
   for(let j=-2;j<=2;j++)piece(hat,tip,cyan,j*.245,.917,0,.162,.78-.166*Math.abs(j),.14,40).rotation.z=-j*.32
  }else if(id==='ghost'){
   ball(hat,0x7922ba,0,.23,-.22,.934,.837,.82,34);
   piece(hat,torus,0xfd96ff,0,1.204,0,.704,.704,.38,-1).rotation.x=1.31;
   for(const k of sides)star(face,.32*k,.062,.794,.178,cyan);
   for(let j=0;j<7;j++)a.sparkles.push(piece(attach(a.root),rock,0xd392ff,0,0,0,.061,.164,.061,-1))
  }else if(id==='burrow'){
   ball(hat,0xd88026,0,.594,0,.933,.46,.826);
   ball(hat,0x65432d,0,.421,0,1,.091,.886);
   for(const k of sides){
    ball(hat,0x75432d,k*.62,.936,0,.242,.26,.212);
    dot(hat,0xffb394,k*.62,.94,.114,.155);
    ball(coat,cream,k*.588,.06,.456,.245,.218,.259)
   }
   dot(hat,gold,0,.658,.809,.236);dot(hat,cream,0,.658,.916,.153);
   a.mound=attach(a.root);
   for(let j=0;j<10;j++)piece(a.mound,rock,j%2?0xc87648:0x8d473b,cos(j*TAU/10)*.681,.179,sin(j*TAU/10)*.639,.423,.345,.42)
  }else if(id==='dash'){
   for(const k of sides)for(let j=0;j<3;j++)
    rod(hat,j===1?red:gold,[k*.48,.3+j*.14,-.13],[k*(.92-j*.12),.46+j*.36,-1.35+j*.1],.224,tip);
   for(let j=0;j<4;j++)a.streaks.push(piece(attach(a.root),sphere,j%2?gold:0xff5222,0,.446+j*.403,0,1,.039,.04,-1))
  }
 }
 const actors=[0,1,2,3,4].map(ant);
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
  a.pellet.visible=menu;a.pellet.material=mat(V.specs[ammo].color,44)
 }
 // Compose a vertical vista for the lobby instead of cropping a full arena
 // behind the character. Keep this texture separate from the gameplay sky.
 function lobbySky(n){
  const [sky,haze,leaf,grass,cap,petals]=palettes[n];
  const cn=document.createElement('canvas');cn.width=768;cn.height=1440;
  const c=cn.getContext('2d'),rand=V.seeded(123+n);
  const tint=(a,b,t)=>'#'+new G.Color(a).lerp(new G.Color(b),t).getHexString();
  const wash=c.createLinearGradient(0,0,0,1120);
  wash.addColorStop(0,tint(sky,0x15214b,.55));wash.addColorStop(.38,tint(sky,haze,.33));
  wash.addColorStop(.68,tint(haze,0xffeccc,.38));wash.addColorStop(1,tint(leaf,0x133451,.58));
  c.fillStyle=wash;c.fillRect(0,0,768,1440);
  function glowAt(x,y,r,alpha){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,'rgba(255,249,209,'+alpha+')');g.addColorStop(1,'rgba(255,227,181,0)');
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  glowAt(410,620,424,.85);
  // Successive contours recede into warm mist at the centre.
  for(let k=0;k<4;k++){
   c.fillStyle=tint(leaf,haze,.87-.15*k);c.beginPath();c.moveTo(0,1440);
   for(let x=0;x<=768;x+=4){
    c.lineTo(x,610+61*k+50*sin(.011*x+2*k)+22*cos(.017*x+k)-.00082*(x-384)**2)
   }
   c.lineTo(768,1440);c.fill()
  }
  for(const side of [-1,1]){
   c.save();c.translate(side===1?0:768,0);c.scale(side,1);
   for(let j=0;j<4;j++){
    const x=rand()*135-68,y=420+rand()*161;
    c.strokeStyle=tint(leaf,sky,.53);c.lineWidth=10+rand()*22;c.lineCap='round';
    c.beginPath();c.moveTo(-58,918);c.quadraticCurveTo(x+66,604,x,y);c.stroke();
    for(let k=0;k<38;k++){
     const u=x+rand()*204-95,v=y+rand()*114-57;
     c.fillStyle=tint(n===4?cap:leaf,n===4?0xffcddf:haze,.23+.58*rand());
     c.globalAlpha=.58;c.beginPath();c.arc(u,v,12+rand()*47,0,TAU);c.fill()
    }
   }
   c.restore()
  }
  for(let j=0;j<89;j++){
   const x=rand()*768,y=rand()*925;
   glowAt(x,y,7+rand()*29,.09+rand()*.27)
  }
  const tex=new G.CanvasTexture(cn);tex.colorSpace=G.SRGBColorSpace;return tex
 }
 let env,theme=-1,ground,soil,water,arenaSky,portraitSky;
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
  arenaSky?.dispose();portraitSky?.dispose();portraitSky=null;
  scene.background=arenaSky=backdrop(sky,haze);scene.fog=new G.Fog(haze,12.9,34);
  hemi.intensity=n===2?1.05:1.5;sun.color.set(n===2?0xb4ddff:0xffedce);
  rim.color.set(n===2?0xff94ff:0xffed95);
  for(let j=0;j<21;j++){
   const x=(j-10)*5.4;
   dot(env,leaf,x,-4,-24,7,8+sin(j*5)*4,5);
   dot(env,grass,x,-4,-16,4.7,6+cos(3*j)*2,4);
   for(let h=-1;h<2;h++){
    const tall=2.9+1.42*sin(j*3+h);
    dot(env,leaf,x+h*1.42,-.8,-11,1.26,tall,.62).rotation.z=h*.46
   }
   if(n>=9){
    const family=(n-9)%5;
    const h=4.5+1.7*sin(j*2.2+n);
    if(family===0){
     rod(env,clay,[x,-3,-10],[x,h,-10],.32);
     for(let k=0;k<3;k++)piece(env,tip,k===2?petals:leaf,x,h-2.2+k*1.4,-10,2.9-k*.52,4.4,2.9-k*.52)
    }else if(family===1){
     for(let k=-1;k<=1;k++){
      const g=group(env,x+k*1.65,h-3+Math.abs(k)*.94,-9);
      for(let i=0;i<6;i++){
       const a=i*PI/3;
       rod(g,petals,[sin(a),cos(a),0],[sin(a+PI/3),cos(a+PI/3),0],.1);
      }
      dot(g,cap,0,0,-.16,.86,.86,.11)
     }
    }else if(family===2){
     piece(env,cyl,leaf,x,h/2-2,-11,.94,h,.94);
     for(let k=0;k<3;k++)piece(env,cyl,k===1?petals:cap,x,h-2+k*.32,-11,1.2,.29,1.2);
     if(j%3)rod(env,leaf,[x,h-1,-11],[x+5.4,4.5+1.7*sin((j+1)*2.2+n)-1,-11],.55)
    }else if(family===3){
     piece(env,tip,leaf,x,.6,-12,4,h*2.4,4);
     piece(env,tip,cap,x,.6+h*.94,-12,.91,h*.55,.91);
     for(let k=0;k<4;k++)dot(env,petals,x+sin(k+j),h+k*.7,-12,.12)
    }else{
     rod(env,leaf,[x,-2,-9],[x,h,-9],.65);
     dot(env,leaf,x,h,-9,.65);
     for(const k of [-1,1]){
      rod(env,leaf,[x,h*.3,-9],[x+k*1.4,h*.5,-9],.39);
      rod(env,leaf,[x+k*1.4,h*.5,-9],[x+k*1.4,h*.8,-9],.39);
      dot(env,cap,x+k*1.4,h*.8,-9,.45)
     }
    }
   }else if(n===3||n===7){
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
    const x=side*(V.stages[n].width/2+.64*j);
    mushroom(env,x,-.97,-2.36-j,1.03+j*.57,cap);
    daisy(env,x,-1,-1.85,1.1+.6*j,petals)
   }
   for(let i=0;i<11;i++){
    dot(env,leaf,side*(V.stages[n].width/2+i*.56),-2.65,3.4+i%3*.46,.43,1.46+i*.12,.32).rotation.z=side*(.4+cos(i*4)*.74)
   }
  }
  for(let j=0;j<141;j++){
   let x=j*.65-45;
   dot(env,leaf,x,-1.38,-3.5,.29,1.43+.65*cos(j),.16).rotation.z=sin(j)*.72;
   if(j%5===0)daisy(env,x,-1.5,-4.7,1+.58*cos(j),petals)
  }
  for(let i=0;i<78;i++){
   let x=40*sin(i*47.13),y=-3*cos(i*2.97)-13;
   piece(env,rock,i%2?0x77403a:clay,x,y,1.83,.13+i%5*.072,.11+i%3*.07,.19)
  }
  batch(env);
  ground.material=mat(grass);soil.material=mat(clay)
 }
 function layer(n){
  const geo=new G.BufferGeometry(),pos=new Float32Array(n*(V.samples+1)*3),idx=[];
  geo.setAttribute('position',new G.BufferAttribute(pos,3));
  for(let i=0;i<V.samples;i++)for(let j=0;j<n-1;j++){
   let k=i*n+j;idx.push(k,k+1,k+n,k+n,k+1,k+n+1)
  }
  geo.setIndex(idx);const mesh=add(scene,new G.Mesh(geo,mat(0x66ad4e)));mesh.frustumCulled=false;return mesh
 }
 ground=layer(6);soil=layer(2);
 // Water fills every column dug below the waterline (version 5): a surface and a front face.
 water=layer(3);water.renderOrder=2;
 water.material=new G.MeshPhongMaterial({color:0x2fa8ea,transparent:true,opacity:.78,shininess:80,specular:0xb5f1ff,side:G.DoubleSide,depthWrite:false});
 // A thin waterline across the cut-away soil shows how deep a crater must reach to sink an ant.
 const waterline=add(scene,new G.Mesh(new G.PlaneGeometry(1,1),new G.MeshBasicMaterial({color:0x4fc8ff,transparent:true,opacity:.8,depthWrite:false})));
 waterline.renderOrder=3;
 function reshape(s){
  for(let m of [ground,soil]){
   let g=m.geometry,p=g.attributes.position;
   s.land.forEach((y,i)=>{
    let x=V.terrainX(s,i);
    const rows=m===ground?[[-2.2,-.25],[-1.8,0],[1.54,0],[1.86,-.096],[1.97,-.23],[1.89,-.43-.07*sin(i*.78)]]:[[1.87,-.28],[1.87,-80]];
    rows.forEach(([z,h],j)=>p.setXYZ(i*rows.length+j,x,y+h,z))
   });
   p.needsUpdate=true;g.computeVertexNormals()
  }
  water.visible=waterline.visible=s.sea!=null;
  if(!water.visible)return;
  waterline.scale.set(s.width,.2,1);waterline.position.set(0,s.sea-.1,1.885);
  const w=water.geometry.attributes.position;
  s.land.forEach((y,i)=>{
   const x=V.terrainX(s,i),wet=y<s.sea,top=wet?s.sea:y-.3,bottom=wet?y:y-.3;
   [[-2.2,top],[2.02,top],[2.02,bottom]].forEach(([z,h],j)=>w.setXYZ(i*3+j,x,h,z))
  });
  w.needsUpdate=true;water.geometry.computeVertexNormals()
 }

 // All foreground silhouettes share dimensions with the simulation. Batch once
 // per structural change, keeping foliage out of the projectile collision plane.
 const cube=new G.BoxGeometry(1,1,1);
 const block=(parent,c,x,y,z,w,h,d)=>piece(parent,cube,c,x,y,z,w,h,d);
 const structures=group(scene);
 const cell=new G.CylinderGeometry(1,1,1,6);
 function rebuild(s){
  structures.traverse(m=>{if(m.isInstancedMesh)m.dispose()});
  structures.clear();
  if(!s)return;
  const [, ,leaf,grass,cap,petals,clay]=palettes[s.arena];
  // Exposed cross section follows the latest crater, including bridge ravines.
  const random=V.seeded(814+s.arena);
  const dark=new G.Color(clay).multiplyScalar(.56).getHex();
  const light=new G.Color(clay).lerp(new G.Color(0xffbb66),.28).getHex();
  for(let i=0;i<230;i++){
   const x=(random()-.5)*(s.width-.5),surface=V.ground(s,x);
   const r=.045+random()**2*.32,y=surface-.75-r-random()*8.7;
   if(y<V.ground(s,x-r)&&y<V.ground(s,x+r)){
    const pebble=piece(structures,rock,i%3?dark:light,x,y,1.878,r,r*(.44+.31*random()),.09);
    pebble.rotation.z=random()-.5
   }
   if(i%3||Math.abs(V.ground(s,x+.25)-surface)>.26)continue;
   dot(structures,grass,x,surface-.28,1.92,.16+random()*.22,.24,.105);
   if(i%9===0){
    const len=.5+random()*.6;
    rod(structures,dark,[x,surface-.39,1.94],[x+.2,surface-.4-len,1.94],.045);
    rod(structures,dark,[x+.135,surface-.4-len*.7,1.94],[x-.18,surface-.48-len,1.94],.029)
   }
  }
  for(const o of s.cover){
   if(!o.hp)continue;
   const {x,y,w,h,kind}=o,r=w/2,b=h/2,p=group(structures,x,y,0);
   const wood=0xbc612a,honey=0xffbd53,rope=0xffdf81;
   if(o.anchor!=null){
    const anchor=s.cover[o.anchor];
    rod(p,0x62411b,[0,.54,0],[0,anchor.y-y,0],.083);
    rod(p,rope,[.04,.76,.05],[.04,anchor.y-y,.05],.033)
   }else if(kind==='deck'){
    block(p,0x623126,0,-.1,0,w,.62,1.92);
    for(const i of [-1,1]){
     block(p,i<0?wood:0xd4873d,i*.49,.09,0,.95,.73,2.3);
     block(p,honey,i*.49,.39,1.16,.95,.1,.04);
     dot(p,ink,i*.49,.13,1.18,.1);
     rod(p,rope,[i*.78,-.36,1.18],[i*.78,.47,1.18],.068);
     rod(p,rope,[i*.78,.47,1.18],[i*.78,.47,-1.18],.068)
    }
    const left=s.decks[0].x-1,span=s.decks.length*2;
    const sag=dx=>-.37-1.05*sin(PI*(x+dx-left)/span);
    for(const z of [-.86,.86]){
     rod(p,wood,[-1,sag(-1),z],[1,sag(1),z],.082);
     rod(p,rope,[0,-.32,z],[0,sag(0),z],.052)
    }
   }else if(kind==='wax'||kind==='nectar'){
    // Face the hexagon toward the camera, with its two points on the x axis.
    const core=kind==='nectar';
    for(const [z,size,color] of [[0,1,0xb65a20],[.19,.95,0xffdc65],[.28,.76,core?0xe94721:0xe48c26],[.34,.63,core?0xff6b1c:0xffb82a]]){
     piece(p,cell,color,0,0,z,r*size,1.35,r*size,24).rotation.set(PI/2,PI/2,0)
    }
    if(core){
     ball(p,0xffef83,0,-.12,1.08,.39,.4,.19,38);
     piece(p,tip,0xffef83,0,.26,1.08,.35,.7,.17)
    }else dot(p,0xffdf64,-.25,.38,1.02,.29,.08,.08).rotation.z=.21
   }else if(kind==='crate'){
    block(p,0x743325,0,0,0,w,h,1.85);
    for(let i=-2;i<=2;i++)block(p,i%2?wood:0xe78c39,i*w/5,0,.95,w/5-.05,h,.12);
    for(const k of [-1,1]){
     block(p,honey,k*(r-.15),0,1.04,.29,h,.18);
     block(p,honey,0,k*(b-.15),1.04,w,.29,.18);
     block(p,0xffd079,0,0,1.15,.25,w*1.22,.13).rotation.z=k*PI/4;
     for(const j of [-1,1])dot(p,ink,j*(r-.17),k*(b-.17),1.2,.08)
    }
   }else if(kind==='barrel'){
    piece(p,cyl,0xdb2931,0,0,0,r,h-.12,r,40);
    for(const k of [-1,1]){
     piece(p,cyl,ink,0,k*(b-.13),0,r+.04,.24,r+.04,50);
     piece(p,cyl,0xffae25,0,k*.7,0,r+.02,.13,r+.02);
    }
    block(p,0xffda39,0,0,r,.91,.91,.06).rotation.z=PI/4;
    block(p,ink,0,.1,r+.05,.15,.45,.05);dot(p,ink,0,-.26,r+.07,.09);
    piece(p,cyl,0x393153,.42,b,-.2,.18,.17,.18)
   }else if(kind==='pencil'){
    piece(p,cyl,0xffb313,0,0,0,r,h-2.8,r,32);
    piece(p,tip,0xffdf95,0,b-.71,0,r,1.46,r);
    piece(p,tip,ink,0,b-.26,0,.32,.58,.32);
    piece(p,cyl,0xf77385,0,-b+.43,0,r,.86,r);
    for(let j=0;j<4;j++)piece(p,cyl,j%2?0xc1e2f7:0x7289a4,0,-b+.83+j*.16,0,r+.035,.18,r+.035,50);
    block(p,0xffdc4d,0,0,r,.47,h-2.8,.04)
   }else if(kind==='crystal'){
    for(const i of [0,-1,1]){
     const offset=group(p,i*.63,-b,0);
     offset.rotation.z=-i*.115;
     const size=i?.43:.91,high=i?h*.61:h,colour=i?0x36c3fa:0x8450ec;
     piece(offset,cyl,colour,0,high*.325,0,size,high*.65,size,72);
     piece(offset,tip,i?0x99ffff:0xebafff,0,high*.825,0,size,high*.35,size,85);
     rod(offset,0xbffffa,[-size*.5,.2,size*.87],[-size*.5,high*.65,size*.87],.043)
    }
   }else if(kind==='stem'){
    piece(p,cyl,0xffdb99,0,0,0,r,h,r);
    ball(p,0xffefb7,0,-b+.34,0,r*1.25,.57,r);
    ball(p,0xffedbc,0,b-.98,0,r*1.45,.24,r)
   }else if(kind==='cap'){
    ball(p,0xffca78,0,-.18,0,r*.98,b*.77,1.45);
    ball(p,0xf43240,0,.19,0,r,b*.85,1.59,28);
    if(o.spring){
     for(const k of [-1,1])for(const h of [-.34,.06]){
      rod(p,ink,[k*.55,h,1.61],[0,h+.34,1.61],.15);
      rod(p,mat(0x97ffcd,-1),[k*.55,h,1.72],[0,h+.34,1.72],.086)
     }
    }
    for(let i=-2;i<=2;i++){
     if(o.spring&&i===0)continue;
     const u=i*.37;
     dot(p,0xfff2cc,u*r,.25+.24*cos(i*3),1.53*Math.sqrt(1-u*u),.35,.24,.13).rotation.y=u*.56
    }
   }else{
    const island=kind==='island',pillar=kind==='pillar';
    const n=pillar?Math.max(1,Math.ceil(h/1.18)):1;
    for(let i=0;i<n;i++){
     const mid=-b+(i+.5)*h/n;
     ball(p,i%2?0x7c4331:clay,.05*sin(i*8),mid,0,r*1.04,h/n*.57,1.15);
     if(!island)block(p,clay,0,mid,0,w*.9,h/n*.82,1.53);
     ball(p,leaf,0,mid+h/n*.22,.1,r*1.05,h/n*.29,1.18);
     ball(p,grass,0,mid+h/n*.34,.1,r*1.04,h/n*.19,1.21);
     for(let k=-1;k<2;k++)dot(p,grass,k*r*.6,mid+h/n*.29,1.06-.14*k*k,r*.33,.14+.09*cos(k*4+i),.19)
    }
    if(!pillar){
     for(let i=-1;i<=1;i++){
      const px=i*w*.32;
      rod(p,leaf,[px,-.28,.24],[px-.14,-b-.85-.3*cos(i+x),.18],.044);
      dot(p,leaf,px-.26,-b-.52,.22,.23,.09,.1).rotation.z=-.45;
      if(i||island)dot(p,grass,px,b,.22,.095,.29,.1).rotation.z=.52*i
     }
     if(island||x<0)daisy(p,-.23,b-.1,.15,.39,petals);
     if(island)mushroom(p,r*.49,b-.17,.2,.66,cap)
    }
   }
   if(o.hp<o.max){
    for(const j of [-1,1])rod(p,ink,[0,0,1.4],[j*.34,j*.59,1.4],.066)
   }
  }
  batch(structures)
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
 // One fruit passes from the throwing hand to the live projectile.
 const fruit=group(scene);
 ball(fruit,0x668419,0,0,0,.49,.56,.49,12);
 for(let row=-3;row<=3;row++){
  const lat=row*.39,n=Math.round(11*cos(lat));
  for(let j=0;j<n;j++){
   const lon=(j+row*.5)*TAU/n;
   const point=r=>[r*cos(lat)*cos(lon),r*1.14*sin(lat),r*cos(lat)*sin(lon)];
   rod(fruit,(row+j)%3?0x9dbd23:0xe3d637,point(.44),point(.66),.135,tip)
  }
 }
 rod(fruit,0x744021,[0,.5,0],[.12,.89,0],.083);
 dot(fruit,0x459729,.27,.74,0,.24,.098,.085).rotation.z=.43;
 batch(fruit);
 function drawDurian(s,aim,shot,remainder){
  const dir=s.turn?-1:1,actor=actors[s.turn];
  const held=['aim','walk','awaken'].includes(s.phase);
  fruit.visible=!hero&&aim.type===V.DURIAN&&(held||!!shot&&!shot.done);
  if(!fruit.visible)return;
  if(!held){
   fruit.position.set(shot.x,shot.y,.88);
   fruit.rotation.set(0,reduce?0:shot.t*3,-dir*(.38+(reduce?0:shot.t*8)));
   return
  }
  const k=s.phase==='awaken'?V.cap((s.time+remainder)/V.tossTime,0,1):0;
  const pull=reduce?0:sin(k*PI),release=k*k;
  actor.tube.visible=false;
  actor.body.rotation.z+=dir*pull*.26;
  actor.arms.forEach(arm=>arm.rotation.x=-.34-pull*1.68-release*.44);
  const x=actor.root.position.x+dir*.91,y=actor.root.position.y+1.21;
  fruit.position.set(x+(aim.x0-x)*release-dir*pull*1.42,y+(aim.y0-y)*release+pull*1.62,.88);
  fruit.rotation.set(0,0,dir*(pull-.38))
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
 // The hanging prop becomes the falling projectile, retaining its mesh and slot.
 function podModel(ice){
  const m=group(scene);
  if(ice){
   for(const k of [-1,0,1]){
    const h=k?1:1.55;
    piece(m,tip,k?0x298bff:0x6ffbff,k*.4,.6-h/2,k?0:.21,k?.36:.55,h,.47,85).rotation.z=PI+k*.22
   }
   piece(m,rock,0xe8ffff,0,.5,0,.69,.32,.58,50);
   rod(m,mat(0xffffff,-1),[-.23,.42,.67],[-.07,-.4,.42],.052)
  }else{
   ball(m,0xe7103e,0,-.11,0,.79,.74,.72,76);
   ball(m,0xff5a4a,-.29,.23,.56,.26,.18,.07,70);
   ball(m,0xfffadd,-.33,.26,.63,.13,.085,.04,-1);
   for(const k of [-1,1])ball(m,k<0?0x71cb14:0x139055,k*.3,.62,0,.42,.17,.25).rotation.z=k*.38;
   piece(m,torus,amber,0,-.18,0,.77,.72,.43,48).rotation.x=PI/2;
   piece(m,cyl,ink,0,.56,0,.21,.25,.21)
  }
  batch(m);return m
 }
 const pods=[];
 function drawPods(s,shots,t){
  for(const pair of pods)pair.cherry.visible=pair.icicle.visible=false;
  if(hero)return;
  for(const o of s.cover){
   if(o.anchor==null)continue;
   const p=o.hp?o:shots.find(p=>p.pod&&p.slot===o.slot&&!p.done);
   if(!p)continue;
   const pair=pods[o.slot]??={cherry:podModel(false),icicle:podModel(true)};
   const m=pair[o.kind];m.visible=true;
   m.position.set(p.x,p.y,.23);
   m.rotation.z=reduce?0:p.pod?p.t*(p.type===2?.32:5):.065*sin(t*3+o.x)
  }
 }
 const rounds=Ordnance({G,V,renderer,scene,group,piece,rod,ball,dot,mat,batch,tip,rock,cyl,torus,cube,fruit,reduce});
 const seeds=Array.from({length:6},()=>({
  aura:glow(),
  trail:Array.from({length:12},()=>dot(scene,amber,0,0,0,.1))
 }));
 const ribbon=new G.TorusGeometry(1,.026,6,64);
 const orbits=Array.from({length:3},()=>piece(scene,ribbon,0xfff9b8,0,0,0,.73,.73,.73,-1));
 const motes=Array.from({length:44},(_,i)=>piece(scene,mini,0xffffa1,0,0,0,.03,.03,.03,-1));
 const bits=Array.from({length:72},()=>piece(scene,rock,amber,0,0,0,0,0,0));
 const rimGeo=new G.TorusGeometry(1,.027,5,56);
 const rings=Array.from({length:3},()=>piece(scene,rimGeo,new G.MeshBasicMaterial({transparent:true,depthWrite:false}),0,0,0,0,0,0));
 let struck=-1,impactX=0,cursor=0,pulse=0,cx=0,cy=0,span=0,shake=0,hero=false,aspect=1;
 // Reuse the particle pool for pieces of broken cover. The first floor
 // contact rebounds, the second settles, with no gameplay collisions.
 const light=add(scene,new G.PointLight(0xffdf87,0,9,1.7));
 function debris(e){
  if(reduce)return;
  for(const o of e.broken.slice(0,7)){
   if(o.anchor!=null)continue;
   const timber=['deck','crate','pencil','barrel'].includes(o.kind);
   const ice=o.kind==='crystal',wax=['wax','nectar'].includes(o.kind);
   const colors=timber?[0x8b4526,0xffac47]:ice?[0x67efff,0xb477ff]:wax?[0xffae18,0xffe783]:o.kind==='cap'?[0xff3444,0xffedbc]:[0x8aba33,0x804432];
   for(let i=0;i<6;i++){
    const b=bits[cursor++%bits.length],k=i/5-.5;
    b.geometry=timber?cube:ice?tip:rock;b.material=mat(colors[i%2],ice?46:0);
    b.position.set(o.x+k*o.w,o.y+.25*cos(i*4)*o.h,.92);
    b.vx=k*10+V.cap(o.x-e.x,-3,3);b.vy=3+Math.random()*7;
    b.life=1.35;b.size=.15+Math.random()*.13;b.stretch=timber?3.8:ice?2.6:1.35;
    b.bounces=0
   }
  }
 }
 function burst(e){
  flare(e.x,e.y,e.type,false);
  if(e.type===4){thunder.life=.28;thunder.position.set(e.x,e.y,.86)}
  rounds.burst(e);
  const ring=rings[pulse++%3];ring.material.color.set(V.specs[e.type].color);ring.flat=e.type===11||e.type===16;ring.size=e.radius;ring.position.set(e.x,e.y,.68);ring.life=.34;
  for(let i=0;i<(e.type===0?10:24);i++){
   const b=bits[cursor++%bits.length],a=TAU*i/(e.type===0?10:24),speed=2+Math.random()*(e.type===8||e.type===11||e.type===V.DURIAN?15:e.type===5?9:5);
   b.bounces=null;b.ice=e.type===2||e.type===15;b.geometry=b.ice?tip:e.type===1?mini:rock;
   b.material=e.broken.length&&i%3===0?mat(e.obstacle?.kind==='crystal'?0x84f3ff:0xe99846):mat([0xffffe6,V.specs[e.type].color,b.ice?0xbbfaff:V.specs[e.type].color,b.ice?0x37adff:0xffef56][i%4],-1);
   if(e.type===V.DURIAN){
    b.geometry=i%2?tip:rock;b.material=mat(i%2?0x9ec72b:0xffdd4c)
   }
   b.size=e.type===V.DURIAN?.48:e.type===1||e.type===3?.29:.16;
   if(e.type===1||e.type===3){b.geometry=mini;b.material=mat(i%3?V.specs[e.type].color:0xfffba3,47)}
   b.position.set(e.x,e.y,.8);b.vx=cos(a)*speed;b.vy=sin(a)*speed+2;
   b.life=.4+Math.random()*.42
  }
  debris(e);
  light.position.set(e.x,e.y+1.1,2.45);
  light.color.set(V.specs[e.type].color);light.intensity=reduce?0:Math.min(48,9*e.radius);
  shake=reduce?0:e.type===8||e.type===11?.32:e.type===5?.23:.125
 }
 let impactY=null,terrainDirty=false,windOffset=0,celebrating=false;
 function event(s,e){
  if(e.kind==='burst'){
   impactX=e.x;impactY=e.obstacle?e.y:null;terrainDirty=true;
   if(e.hits.length)struck=e.hits.reduce((best,i)=>Math.abs(s.ants[i].x-e.x)<Math.abs(s.ants[best].x-e.x)?i:best);
   burst(e);for(const i of e.hits)actors[i].hurt=1;
   if(e.healed){
    const x=s.ants[s.turn].x;
    healing.life=1;healing.position.set(x,V.floor(s,x)+.4,0)
   }
  }
  if(e.kind==='bounce'||e.kind==='drop'){
   const r=rings[pulse++%3];r.life=.34;r.flat=e.kind==='bounce';r.size=r.flat?3.1:1.5;
   r.material.color.set(r.flat?0x86ffcb:e.pod==='cherry'?0xffcb49:0x9affff);
   r.position.set(e.x,e.y,1.75)
  }
  if(e.kind==='split')flare(e.x,e.y,10,true);
  if(e.kind==='drown'){
   actors[e.i].hurt=1;terrainDirty=true;
   const r=rings[pulse++%3];r.life=.5;r.flat=true;r.size=3.6;
   r.material.color.set(0xa8eeff);r.position.set(e.x,e.y+.05,1.75);
   flare(e.x,e.y+.2,2,true);if(!reduce)shake=.16
  }
  if(e.kind==='fire'){
   celebrating=false;struck=-1;impactX=(s.turn?-1:1)*(s.width/2-2);
   actors[s.turn].kick=1;
   const q=s.shots[Math.floor(s.shots.length/2)];
   flare(q.x,q.y,q.type,true);if(!reduce)shake=.042
  }
 }
 function reset(s,menu){
  if(s.arena!==theme)landscape(s.arena);
  s.intro=!menu&&s.ants.at(-1).boss&&!reduce?1.65:0;
  if(menu||!hero||s.intro)span=0;
  rounds.clear();light.intensity=0;struck=-1;celebrating=false;
  hero=menu;terrainDirty=false;shake=0;rebuild(menu?null:s);gardenBed.visible=hero;
  reshape(hero?{width:s.width,land:s.land.map(()=>1)}:s);
  for(const b of [...bits,...rings,...smoke,...flashes,healing,thunder])b.life=0;
  actors.forEach((a,i)=>{
   a.last=undefined;a.hurt=a.kick=a.land=a.fall=0;
   dress(a,s.ants[i]?.look,s.ants[i]?.boss)
  })
 }
 let lastWidth=0,lastHeight=0,lastRatio=0;
 // Adapt only after sustained pressure, without resetting the camera.
 let quality=1,elapsed=0,frames=0,fast=0;
 function budget(dt){
  if(document.hidden||dt<=0||dt>.16)return;
  elapsed+=dt;frames++;
  if(elapsed<2)return;
  const fps=frames/elapsed;
  fast=fps>54?fast+1:0;elapsed=frames=0;
  const next=fps<36?Math.max(.64,quality-.12):fast>=3?Math.min(1,quality+.06):quality;
  if(next===quality)return;
  quality=next;fast=0;resolution()
 }
 function resolution(){
  const limit=Math.min(devicePixelRatio,1.8,Math.sqrt(2500000/(lastWidth*lastHeight)));
  renderer.setPixelRatio(Math.max(Math.min(.85,limit),limit*quality))
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h||w===lastWidth&&h===lastHeight&&lastRatio===devicePixelRatio)return;
  lastWidth=w;lastHeight=h;lastRatio=devicePixelRatio;
  aspect=w/h;resolution();
  renderer.setSize(w,h,false);span=0
 }
 // Use actual visible UI bounds, including dynamic browser bars, fonts and optional sponsors.
 const title=document.getElementById('title'),setup=document.getElementById('setup'),auth=document.getElementById('auth');
 const shop=document.querySelector('#boutique article');
 function portraitFrame(s){
  const rect=canvas.getBoundingClientRect(),h=rect.height;
  const panel=s.fitting?shop:setup?.hidden?auth:setup;
  const banner=document.querySelector('#stage .pa-lobby');
  const top=s.fitting?12:Math.max(title?.getBoundingClientRect().bottom||0,banner?.getBoundingClientRect().bottom||0)-rect.top+5;
  const bottom=(panel?.getBoundingClientRect().top||rect.bottom)-rect.top-12;
  const gap=Math.max(76,bottom-top);
  const size=s.ants[0].look.hat==='magic'?3.4:2.88;
  const height=Math.max(size*h/gap,3.65/aspect);
  const center=1+size*.5+height*((top+bottom)*.5/h-.5);
  return {height,center}
 }
 function render(s,t,d,remainder=0){
  // On mobile, restoring a tab or hiding browser chrome can resize just the
  // canvas without a window resize event. Never project into a stale aspect.
  resize();
  if(!lastHeight)return;
  if(terrainDirty){rebuild(s);reshape(s);terrainDirty=false}
  const shots=s.shots.map(p=>V.visualShot(s,p,remainder));
  drawPods(s,shots,t);
  light.intensity*=Math.exp(-10*d);
  const missiles=shots.filter(p=>!p.done&&!p.pod);
  const flying=missiles.length?missiles:shots.filter(p=>!p.done);
  const fly=flying[0],portrait=aspect<=.8,small=canvas.clientHeight<=610;
  let height=Math.max(11.7,20.5/aspect),center=2.43,x=0;
  const mobileLobby=hero&&portrait;
  env.visible=!mobileLobby;
  scene.background=mobileLobby?(portraitSky??=lobbySky(s.arena)):arenaSky;
  if(mobileLobby){
   ({height,center}=portraitFrame(s));span=0
  }else if(hero){
   height=s.fitting?Math.max(4.44,6.9/aspect):Math.max(4.31,5.32/aspect);
   center=s.fitting?2.46:2.29;x=(s.fitting?-.232:-.228)*height*aspect;
  }else{
   const actor=s.ants[s.turn],wide=s.overview||(reduce&&s.phase==='flight');
   const viewWidth=portrait?11:small?20:24;
   height=Math.max(viewWidth/aspect,small?12:10);
   const dir=s.turn?-1:1;
   x=actor.x+dir*height*aspect*.2;
   center=V.baseY(s,actor)+height*(portrait?.115:.16);
   if(s.phase==='aim'&&!wide&&!s.intro){
    height/=s.zoom||1;
    x=actor.x+dir*height*aspect*.2+(s.panX||0);
    center=V.baseY(s,actor)+height*(portrait?.115:.16)+(s.panY||0)
   }
   if(s.intro){
    const boss=s.ants.at(-1);
    height=Math.max((portrait?10:7.2)*boss.scale,6/aspect);
    x=boss.x;center=V.baseY(s,boss)+boss.scale*1.4;
   }else if(s.phase==='awaken'&&V.isUlt(actor.type)&&!reduce){
    height=Math.max(6.6,5.6/aspect);x=actor.x;center=V.floor(s,actor.x)+1.33
   }else if(wide){
    // Fit the highest breakable tier and deepest crater between the visible controls.
    const top=Math.max(9,...s.cover.map(o=>o.hp?o.y+o.h/2:0),fly?.y||0)+1.25;
    const bottom=Math.min(-2,...s.land)-1;
    const marginTop=Math.min(.3,(small?90:136)/lastHeight);
    const marginBottom=Math.min(.32,(small?74:156)/lastHeight);
    height=Math.max((s.width+1)/aspect,(top-bottom)/(1-marginTop-marginBottom),29);
    x=0;center=(top+bottom+height*(marginTop-marginBottom))*.5
   }else if(fly){
    const close=reduce?0:s.closeUp||0;
    height=Math.max((portrait?13:24)/aspect,12)*(1-.34*close);
    // Track the volley centre rather than switching between individual fragments.
    x=center=0;
    for(const p of flying){
     const lead=V.at(s,p,p.t+.085);
     x+=lead.x/flying.length;center+=lead.y/flying.length
    }
   }else if(s.phase==='settle'){
    const victim=s.ants[struck];
    height=Math.max((portrait?7.8:14)/aspect,small?10:8);
    x=victim?victim.x:impactX;
    center=victim?V.bodyY(s,victim)+.42:impactY??(V.floor(s,x)+1.25);
    if(!reduce&&victim)height*=1-.25*Math.exp(-3*s.time);
    if(!reduce&&V.defeated(s)&&s.time>.63){
     // Cut directly to the winner instead of swiping across the whole map.
     if(!celebrating){span=0;celebrating=true}
     x=actor.x;center=V.bodyY(s,actor)+.64;
     height=Math.max(5.7,5/aspect)*actor.scale*(1+.19*Math.exp(-3*(s.time-.63)))
    }
   }
   if(!wide)x=V.cap(x,-s.width*.5+2,s.width*.5-2)
  }
  const smoothing=span&&!reduce?1-Math.exp(-(fly?12:7.9)*d):1;
  span+=(height-span)*smoothing;cx+=(x-cx)*smoothing;cy+=(center-cy)*smoothing;
  camera.left=-span*aspect/2;camera.right=-camera.left;
  camera.top=span/2;camera.bottom=-camera.top;
  const pitch=hero?.092:.134+(reduce||!fly?0:.04*sin(s.time*2));
  camera.position.set(cx+shake*sin(t*121),cy+12*sin(pitch)+shake*cos(t*97),12*cos(pitch));
  camera.rotation.x=-pitch;camera.updateProjectionMatrix();camera.updateMatrixWorld();shake*=Math.exp(-10*d);
  for(let i=0;i<actors.length;i++){
   const a=actors[i],p=s.ants[i];
   a.root.visible=!!p&&(hero?i===0:p.hp>0||a.hurt>.015);
   if(!a.root.visible)continue;
   if(!hero&&Math.abs(p.x-cx)>span*aspect/2+6*p.scale){
    a.root.visible=false;a.last=undefined;a.hurt=a.kick=a.land=a.fall=0;continue
   }
   const ghost=p.hidden&&p.boss.id==='ghost',dug=p.hidden&&p.boss.id==='burrow';
   a.body.visible=!ghost;a.tube.visible=!ghost&&!dug&&!s.fitting;
   a.shade.position.y=.035-p.altitude/p.scale;
   a.shade.scale.x=p.altitude?.62:.93;
   if(p.boss?.id==='burrow')a.mound.visible=!!dug;
   a.wings.forEach((w,j)=>w.rotation.y=(j?1:-1)*(.33+(reduce?0:.42*sin(t*(p.altitude?24:6)))));
   a.sparkles.forEach((m,j)=>{
    const k=j*TAU/7+(reduce?0:t*2);
    m.position.set(.886*cos(k),.97+.65*sin(k*2),.8*sin(k))
   });
   a.streaks.forEach(m=>{
    const dx=(a.last??p.x)-p.x;
    m.visible=!reduce&&Math.abs(dx)>.18;
    m.scale.x=Math.abs(dx)*.56;m.position.x=Math.sign(dx)*(-m.scale.x-.32)
   });
   a.armor.visible=p.armor>0&&!p.look.shirt&&!s.fitting;
   a.crown.visible=!p.look.hat&&!s.fitting&&p.armor>0&&p.armorType===90;
   const metal=p.armorType>60?0xffc432:p.armorType>26?0xb1d8ff:0x99d937;
   for(const plate of a.plates)plate.material=mat(metal,65);
   a.badge.visible=!hero&&i===s.turn;
   a.badge.position.y=(p.boss?3.55:3.24)+.075*sin(t*4);
   a.bar.visible=!hero&&!s.intro&&i>0&&!ghost&&(!!p.boss||s.ants.length>2);
   a.bar.position.y=dug?1.55:p.boss?3.13:2.85;
   a.fill.material=mat(p.boss?0xffce3d:0xff806e,-1);
   a.fill.scale.x=1.6*p.hp/p.max;a.fill.position.x=(a.fill.scale.x-1.6)/2;
   const pos=hero?0:p.x;
   const targetY=hero?1:V.baseY(s,p);
   // Ease from the previous contact point after a crater opens under a player.
   if(a.last===undefined||hero||reduce){a.last=pos;a.base=targetY}
   const walking=!hero&&!reduce&&Math.abs(a.last-pos)>.035&&['aim','walk','bot'].includes(s.phase);
   const follow=1-Math.exp(-d*(s.phase==='bot'?5:p.boss?9:18));
   a.last+=(pos-a.last)*follow;
   if(a.base>targetY+.015&&!reduce&&!p.altitude){
    a.fall+=d*33;
    a.base=Math.max(targetY,a.base-a.fall*d);
    if(a.base===targetY)a.land=Math.min(1,a.fall/10)
   }else{a.base+=(targetY-a.base)*follow;a.fall=0}
   a.land*=Math.exp(-10*d);
   const victory=!hero&&!reduce&&s.phase==='settle'&&V.defeated(s)&&i===s.turn;
   a.root.position.set(a.last,a.base+(victory?.52*Math.abs(Math.sin(s.time*6)):0),0);
   a.root.rotation.z=!hero&&!p.hp?(i?-1:1)*Math.min(1,s.time*3):0;
   a.root.scale.setScalar(hero?1:p.scale);
   pose(a,i,t,hero,hero?8+3*sin(t*2):p.angle,p.type);
   // Follow the incoming shot with eyes and antennae. Brace on approach,
   // compress on landing, then spring up for the winning camera cut.
   const dx=fly?fly.x-a.last:0,dy=fly?fly.y-a.base-1.5*p.scale:0;
   const distance=Math.hypot(dx,dy);
   const threat=!reduce&&fly&&i!==s.turn&&dx*fly.vx+dy*(fly.vy-10*fly.t)<0?V.cap(1-distance/7,0,1):0;
   const gaze=fly&&!reduce?1/Math.max(distance,1):0;
   for(const eye of a.pupils)eye.position.set(dx*gaze*.055,dy*gaze*.05,0);
   const squash=a.land*.26+threat*.16;
   a.body.scale.set(1+squash*.48,1-squash,1+squash*.48);
   a.body.position.y-=squash*.5;
   a.head.rotation.x-=dy*gaze*.27;
   a.tube.position.y-=threat*.4;
   for(const l of a.lids)l.scale.y*=1+threat*.26;
   a.arms.forEach((arm,j)=>{
    arm.rotation.x=-threat*1.85-a.kick*.58+(walking?.54*sin(t*14+j*PI):0);
    arm.rotation.z=0;
    if(victory){arm.rotation.x=-2.18;arm.rotation.z=(j?1:-1)*(.42+.24*sin(s.time*15))}
   });
   if(victory){
    a.body.rotation.y*=Math.max(0,1-s.time*1.8);
    a.head.rotation.z+=.21*sin(s.time*9);a.tube.visible=false
   }
   if(s.intro&&p.boss){
    a.body.rotation.y=-.36-.5*Math.cos(s.intro*2.5);
    a.head.rotation.z+=.14*Math.sin(s.intro*5);
    a.tube.rotation.z-=.38
   }
   if(mobileLobby&&!s.fitting)a.body.rotation.y=-.27+(reduce?0:.1*sin(t*1.16));
   if(s.fitting)a.body.rotation.y=reduce?0:.46*sin(t*.94);
   if(dug)a.body.position.y=-.78;
   if(p.altitude&&!reduce)a.body.position.y+=.091*sin(t*4);
   if(walking&&!dug){
    a.body.position.y+=Math.abs(sin(t*14))*.14;
    a.legs.forEach((l,j)=>l.rotation.x=.66*sin(t*14+(j===0||j===3?0:PI)));
    a.feelers.forEach(f=>f.rotation.x-=.3);
    a.tube.rotation.z+=.06*sin(t*14)
   }
   const health=p.hp/p.max,rough=health<1,low=health<=.48;
   const reacting=s.phase==='settle'&&i===struck;
   if(!victory&&(reacting||rough)){
    a.body.rotation.y*=(reacting?.12:.61);
    a.tube.position.y-=reacting?.51:0
   }
   a.blackEye.visible=health<=.75;
   a.stitches.visible=rough;
   a.head.rotation.x+=rough?.045:0;
   a.starSpin.position.y=2.81+.1*sin(t*3);
   a.starSpin.scale.setScalar(1.26);
   if(reacting)a.root.rotation.z+=.18*sin(s.time*14)*Math.exp(-s.time*2);

   a.scars.visible=rough;a.critical.visible=low;a.ice.visible=!!p.chilled;
   a.shell.rotation.y=t*.37;
   a.starSpin.visible=low&&!reduce&&!ghost&&!dug;a.starSpin.rotation.y=t*3.4;
   a.mouth.position.y=rough&&!victory?-.6:0;a.mouth.scale.y=rough&&!victory?-1:1;
   if(rough){
    a.head.rotation.z+=(low?.23:.1)*(i?-1:1);a.body.position.y-=low?.135:.05;
    a.lids[i?1:0].scale.y*=low?.07:.48;
    if(low){a.head.rotation.x+=.17+.09*sin(t*4);a.feelers[0].rotation.z+=.83}
   }
   if(threat)for(const f of a.feelers)f.rotation.x+=threat*(.8+.18*sin(t*36));
   if(p.chilled&&!reduce)a.body.position.x=.024*sin(51*t);
   else a.body.position.x=0;
   a.kick*=Math.exp(-9*d);a.hurt*=Math.exp(-6*d)
  }
  const aim=V.launch(s,s.ants[s.turn]);
  drawDurian(s,aim,shots[0],remainder);
  const show=!hero&&s.phase==='aim'&&!!s.guide;
  const dots=show?V.cap(Math.ceil(s.guide.until*Math.hypot(aim.vx,aim.vy)/(s.overview?1.4:.8)),2,arc.length):0;
  for(let j=0;j<arc.length;j++){
   const dot=arc[j];
   dot.visible=outline[j].visible=j<dots;
   if(dot.visible){
    const dt=s.guide.until*(j+(reduce?.5:t*2%1))/dots,q=V.at(s,aim,dt,0);
    if(Math.hypot(q.x-aim.x,q.y-aim.y)<.79){dot.visible=outline[j].visible=false;continue}
    dot.position.set(q.x,q.y,.39);const r=(.084-j*.0017)*(s.overview?2.1:portrait?1.55:1);
    dot.scale.setScalar(r);outline[j].position.set(q.x,q.y+.035,.13);outline[j].scale.setScalar(r*1.35);dot.material=mat(j%4?0xffffff:0xffcc14,-1)}
  }
  effects(d);
  thunder.visible=thunder.life>0;
  if(thunder.visible){thunder.scale.x=thunder.life/.28;thunder.life-=d}
  healing.visible=healing.life>0;
  if(healing.visible){healing.position.y+=1.45*d;healing.life-=d}
  const caster=s.ants[s.turn],charged=V.isUlt(caster.type);
  orbits.forEach((o,j)=>{
   const p=shots[j]||shots[0],charging=s.phase==='awaken'||s.phase==='aim';
   o.visible=charged&&!hero&&(charging||s.phase==='flight'&&p&&!p.done&&!p.pod);
   if(!o.visible)return;
   const k=reduce?0:t*(charging?3:8);
   const r=charging?1.3+.4*j:.75+.08*j;
   o.scale.setScalar(r);o.rotation.set(k+j*2,k*.6+j,k*.32);
   o.position.set(charging?caster.x:p.x,charging?V.bodyY(s,caster)+.4:p.y,.39);
   o.material=mat(j===1?0xfff6e0:V.specs[caster.type].color,-1)
  });
  rounds.animate(d);
  const loaded=!hero&&['aim','awaken','walk','bot'].includes(s.phase);
  seeds.forEach(({trail,aura},i)=>{
   const p=shots[i],alive=!!p&&!p.done&&!p.pod;
   const missile=alive&&[7,12].includes(p.type);
   aura.visible=alive;
   if(alive){
    const next=V.at(s,p,p.t+.01);
    const heading=Math.atan2(next.y-p.y,next.x-p.x);
    rounds.display(i,p.type,p.x,p.y,.88,V.isUlt(p.type)?1.36:p.type===8?1.48:1.07,heading,p.t,p.fragment);
    aura.position.set(p.x-(missile?Math.sign(p.vx)*.95:0),p.y,.35);aura.material.color.set(V.specs[p.type].color);
    aura.scale.setScalar((V.isUlt(p.type)?3.4:p.type===V.DURIAN?2.2:p.type===5?1.95:1.12)+.2*sin(28*t));
   }else if(!i&&loaded){
    actors[s.turn].pellet.visible=false;
    rounds.display(0,aim.type,aim.x,aim.y,.96,.69,Math.atan2(aim.vy,aim.vx),0)
   }else rounds.display(i,null);
   trail.forEach((o,j)=>{
    const age=j*.019;
    o.visible=alive&&p.t>age;
    if(!o.visible)return;
    const q=V.at(s,p,p.t-age),id=p.type,sway=j*.89-t*17;
    const size=(.14-j*.01)*(V.isUlt(id)?2.3:id===5||missile||id===V.DURIAN?1.8:1);
    o.position.set(q.x,q.y,.4);
    o.geometry=mini;o.rotation.z=0;o.scale.setScalar(size);
    let color=V.specs[id].color;
    if(id===4){o.position.y+=.16*sin(j*13+t*52);o.scale.set(.06,.17,.06);o.rotation.z=sin(j*7+t*31)}
    if(id===1||id===3){o.position.y-=age*age*14;o.scale.y*=1.6}
    if(id===2||id===15||id===V.DURIAN){
     o.geometry=tip;o.rotation.z=sway;o.scale.y*=2.7;
     o.position.y+=.23*sin(sway);if(j%2)color=id===V.DURIAN?0xffdf59:0xf6ffff
    }
    if(id===5||missile||id===13){
     if(j<5)color=id===13?0xfbfedd:0xffce32;
     else{o.position.y+=sin(sway)*age;o.scale.multiplyScalar(1.5)}
    }
    if([6,9,12,17,18].includes(id)){
     o.position.y+=.31*cos(sway);o.position.z+=.35*sin(sway);
     if(j%2)color=0xfff6cc
    }
    if([8,10,11,16].includes(id)){
     o.geometry=rock;o.position.y+=sin(sway)*age;o.scale.multiplyScalar(1.8);
     if(j%2)color=0x72504a
    }
    o.material=mat(color,-1)
   })
  });
  // Airborne pollen follows the round's wind direction, even before launch.
  if(!reduce&&!hero)windOffset=(windOffset+s.wind*d*1.4+25)%25;
  motes.forEach((o,i)=>{
   o.position.set(cx+(i*13.74+(hero?0:windOffset))%25-13+sin(i+t*.58)*(hero?1:.2),((t*.32+i*7.61)%14)-3,1+i%4*.43);
   o.scale.setScalar(.015+.034*(1+sin(i+t*2.5))*.5);
   if(!hero&&!reduce)o.scale.x*=1+Math.abs(s.wind)*.8
  });
  for(const b of bits){
   b.visible=b.life>0;if(!b.visible)continue;
   b.life-=d;
   if(b.bounces!=null){
    const floor=V.floor(s,b.position.x)+.06;
    if(b.bounces<2){
     b.vy-=26*d;b.position.x+=b.vx*d;b.position.y+=b.vy*d;b.rotation.z+=b.vx*2*d;
     if(b.position.y<=floor&&b.vy<0){
      b.position.y=floor;b.bounces++;b.vy*=-.34;b.vx*=.56
     }
    }else b.position.y=floor;
    b.scale.set(b.size,b.size*b.stretch,b.size).multiplyScalar(V.cap(b.life*3,0,1));continue
   }
   b.vy-=12*d;b.position.x+=b.vx*d;b.position.y+=b.vy*d;
   b.rotation.z+=d*7;b.scale.set(b.size,b.ice?.78:b.size*1.35,b.size).multiplyScalar(Math.max(0,b.life))
  }
  for(const r of rings){
   r.visible=r.life>0;if(!r.visible)continue;
   r.life-=d;
   const wave=r.size*(1-r.life/.34);
   r.material.opacity=Math.max(0,r.life/.34)*.84;r.scale.set(wave,r.flat?wave*.23:wave,wave)
  }
  renderer.render(scene,camera)
 }
 function point(x,y){
  vec.set(x/canvas.clientWidth*2-1,1-y/canvas.clientHeight*2,0).unproject(camera);
  return {x:vec.x,y:vec.y+vec.z*Math.tan(camera.rotation.x)}
 }
 resize();window.addEventListener('resize',resize);
 if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas);
 function screen(x,y){
  vec.set(x,y,0).project(camera);
  return {x:(1+vec.x)*50,y:(1-vec.y)*50}
 }
 return {render,reset,event,point,screen,budget,preview:look=>dress(actors[0],look)}
}
