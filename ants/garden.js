/* Perjuangan Semut Reborn. The physics plane is z = 0. The camera can move without changing a shot. */
function Garden(canvas) {
 const G=THREE,V=Volley,look=Scenery({G,V}),{palettes}=look,{sin,cos,PI}=Math, TAU=PI*2, reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const renderer=new G.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new G.Scene(),camera=new G.OrthographicCamera(-10,10,6,-6,.1,115);
 const sphere=new G.SphereGeometry(1,24,16),mini=new G.SphereGeometry(1,10,7),rock=new G.DodecahedronGeometry(1,0);
 const cyl=new G.CylinderGeometry(1,1,1,18),tip=new G.ConeGeometry(1,1,12),torus=new G.TorusGeometry(1,.14,8,24),cone=new G.CylinderGeometry(.26,1,1,14),box=new G.BoxGeometry(1,1,1),round=new G.SphereGeometry(1,14,10),spike=new G.ConeGeometry(1,1,5);
 const mats=new Map(),vec=new G.Vector3(),up=new G.Vector3(0,1,0),ink=0x202340,amber=0xffba23;
 function mat(color,shine=0){
  const key=color+'_'+shine;
  if(!mats.has(key))mats.set(key,shine<0?new G.MeshBasicMaterial({color}):look.lit(new G.MeshPhongMaterial({color,shininess:shine||7,specular:shine?0x5a5868:0x0c0c14}),shine?.62:.42));
  return mats.get(key)
 }
 function add(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
 function group(parent,...pos){return add(parent,new G.Group(),...pos)}
 function piece(p,geo,color,x,y,z,w,h,d,shine){
  const m=add(p,new G.Mesh(geo,typeof color==='object'?color:mat(color,shine)),x,y,z);
  m.scale.set(w,h,d);return m
 }
 function ball(p,color,x,y,z,w,h=w,d=w,shine=0){return piece(p,sphere,color,x,y,z,w,h,d,shine)}
 // Scenery behind the arena: rounder than dot, cheaper than ball.
 function orb(p,color,x,y,z,w,h=w,d=w){return piece(p,round,color,x,y,z,w,h,d)}
 function dot(p,color,x,y,z,w,h=w,d=w){return piece(p,mini,color,x,y,z,w,h,d)}
 function rod(p,col,a,b,r,geo=cyl){
  const dir=new G.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const m=piece(p,geo,col,...a,r,dir.length(),r);m.position.addScaledVector(dir,.5);
  m.quaternion.setFromUnitVectors(up,dir.normalize());return m
 }
 const hemi=add(scene,new G.HemisphereLight(0xfffaff,0xa6afed,1.6));
 const sun=add(scene,new G.DirectionalLight(0xffe7be,2.14),-6,9,5);
 const rim=add(scene,new G.DirectionalLight(0xfff3a6,2.6),5,6,-5);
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
  const bar=group(root,0,2.85,0);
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
  const cube=box,gold=0xffb622,cream=0xfff4c9,red=0xe42445,navy=0x22214c,cyan=0x45faff;
  const sides=[-1,1],id=boss?.id;
  function star(p,x,y,z,r,color){
   for(let j=0;j<3;j++)piece(p,rock,color,x,y,z,r*.38,r,r*.31,32).rotation.z=j*PI/3
  }
  function butterfly(outer,inner,spot,size){
   for(const k of sides){
    const wing=group(coat,k*.32,.26,-.42);wing.scale.setScalar(size);a.wings.push(wing);
    for(const j of [0,1]){
     const lobe=group(wing);lobe.rotation.z=-k*(j?1.6:.74);
     const r=j?1.12:1.72;
     ball(lobe,outer,0,r/2,0,.44,r*.6,.09,60);ball(lobe,inner,0,r/2,.045,.32,r*.48,.075,80);
     dot(lobe,mat(spot,-1),0,r*.8,.11,.13,.13,.05);dot(lobe,mat(spot,-1),.1*k,r*.48,.12,.075,.1,.04)
    }
   }
  }
  const style=id==='giant'?'shroom':look.hat;
  a.helmet.visible=!style&&!['burrow','ghost','shell','queen','magma'].includes(id);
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
  }else if(style==='viking'){
   ball(hat,0x9fb4c8,0,.42,-.02,.83,.5,.77,75);
   ball(hat,0xc9853a,0,.36,.02,.87,.12,.81,40);
   piece(hat,cube,0xc9853a,0,.62,.02,.16,.62,1.44,40);
   for(let j=-2;j<=2;j++)dot(hat,0xffe08a,j*.3,.37,.8-.07*j*j,.052);
   for(const k of sides){
    piece(hat,cyl,0x6e4527,k*.82,.5,0,.2,.2,.2).rotation.z=PI/2;
    rod(hat,cream,[k*.86,.5,0],[k*1.24,.78,.03],.17);
    ball(hat,cream,k*1.24,.78,.03,.17);
    rod(hat,cream,[k*1.24,.76,.03],[k*1.27,1.45,.08],.165,tip)
   }
  }
  if(look.eyes==='star'&&id!=='dash'){
   rod(face,0xff4fae,[-.2,.05,.83],[.2,.05,.83],.04);
   for(const k of sides){
    const lens=group(face,k*.33,.05,.8);lens.rotation.y=k*.34;
    for(let j=0;j<5;j++){
     const a=j*TAU/5;
     piece(lens,tip,0xff4fae,-sin(a)*.2,cos(a)*.2,0,.17,.3,.07,60).rotation.z=a;
     piece(lens,tip,0x5a2bd0,-sin(a)*.15,cos(a)*.15,.045,.115,.22,.05,90).rotation.z=a
    }
    ball(lens,0x5a2bd0,0,0,.03,.17,.17,.06,90);dot(lens,mat(0xffffff,-1),-.06,.08,.1,.05,.03,.02);
    rod(face,0xff4fae,[k*.6,.05,.67],[k*.75,.09,-.09],.038)
   }
  }else if(look.eyes==='visor'||id==='dash'){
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
   const color={ninja:navy,fang:red,mech:0x748bba,oni:0xd8232f}[look.mask];
   ball(face,color,0,-.309,.28,.743,.293,.475,42);
   if(look.mask==='mech'){
    piece(face,rock,ink,0,-.31,.724,.24,.187,.082);
    for(let j=-1;j<=1;j++)ball(face,cyan,0,-.312+.067*j,.807,.13,.015,.015,-1)
   }
   if(look.mask==='oni'){
    ball(face,0xa3121f,0,-.17,.76,.17,.13,.1,40);
    piece(face,cube,0x2b1020,0,-.42,.7,.62,.15,.1);
    for(let j=-2;j<=2;j++)piece(face,cube,cream,j*.115,-.4,.755,.09,.085,.04)
   }
   for(const k of sides){
    if(look.mask==='oni'){
     piece(face,tip,cream,k*.3,-.3,.76,.075,.36,.07,50);
     rod(face,gold,[k*.34,.42,.58],[k*.46,.86,.72],.11,tip);
     rod(face,0x2b1020,[k*.12,.3,.71],[k*.5,.4,.6],.055)
    }else if(look.mask==='fang'){
     piece(face,tip,cream,k*.211,-.34,.723,.095,.343,.079).rotation.z=PI+k*.23
    }else if(look.mask==='mech'){
     piece(face,cyl,ink,k*.456,-.296,.624,.142,.176,.142).rotation.x=PI/2;
     dot(face,gold,k*.456,-.296,.72,.094)
    }else rod(face,0xb684ff,[k*.39,-.25,.683],[k*.545,-.2,.59],.025)
   }
  }
  if(look.shirt){
   const [color,trim]={sailor:[0x1665c4,cream],jacket:[0xfa5031,ink],royal:[0x811ab2,gold],wings:[0x137f96,0xffe07a]}[look.shirt];
   ball(coat,color,0,.039,.045,.538,.443,.593,26);
   for(const k of sides){
    ball(coat,color,k*.482,.15,.02,.316,.246,.383,22);
    ball(coat,trim,k*.588,.18,.077,.25,.07,.374);
    rod(coat,trim,[k*.35,.304,.436],[0,.064,.653],.049)
   }
   if(look.shirt==='royal'){
    ball(coat,color,0,-.064,-.61,.755,.562,.164).rotation.x=.45;
    star(coat,0,.023,.68,.133,gold)
   }else if(look.shirt==='wings'){
    butterfly(0x1d9fd8,0x9ff6ff,0xffd34f,.82);star(coat,0,.03,.67,.11,0xffe07a)
   }else if(look.shirt==='sailor')piece(coat,rock,red,0,-.018,.647,.107,.158,.071);
   else rod(coat,cream,[0,.1,.645],[0,-.22,.59],.027)
  }
  if(look.pants){
   const [cloth,cuff]={denim:[0x1c4cb7,0x70d7ff],sunset:[0xfc5b14,0xffc529],cosmic:[0x641b9d,cyan],lava:[0x3b2030,mat(0xff7a1f,-1)]}[look.pants];
   ball(coat,cloth,0,-.274,0,.538,.184,.486);
   for(const leg of a.legs){
    const q=attach(leg),k=Math.sign(leg.position.x),z=leg.position.z>0?.15:-.15;
    ball(q,cloth,.225*k,-.138,z,.206,.214,.212,17);
    ball(q,cuff,.225*k,-.247,z,.21,.056,.224);
    dot(q,cuff,.296*k,-.11,z+.188,.038);
    if(look.pants==='lava')for(let j=0;j<3;j++)dot(q,mat(j%2?0xffc83d:0xff4b1c,-1),k*(.25+.07*j),-.16+.07*(j%2),z+.17-.05*j,.05,.1,.03).rotation.z=j-1
   }
  }
  if(!id)return;
  if(id==='shell'){
   // Tanko, the pill bug: overlapping plates down the back and a domed visor.
   for(let j=0;j<5;j++){
    const k=j/4;
    ball(coat,j%2?0x3f6f86:0x5f9ab0,0,.34-.17*j,-.34-.2*j,.98-.13*j,.44-.03*j,.34,60);
    ball(coat,0xffc94a,0,.62-.2*j,-.33-.21*j,.86-.14*j,.05,.12,50)
   }
   ball(hat,0x4d8299,0,.36,-.06,.9,.6,.83,70);ball(hat,0x7cc0d6,0,.52,-.04,.72,.5,.7,80);
   ball(hat,0xffc94a,0,.24,.06,.94,.1,.86,55);
   for(const k of sides){
    ball(coat,0x4d8299,k*.62,.24,.04,.36,.34,.42,65);piece(coat,tip,cream,k*.78,.5,.04,.13,.42,.13,40).rotation.z=-k*.5;
    piece(hat,tip,cream,k*.44,.86,.18,.12,.4,.12,40).rotation.z=-k*.34
   }
   piece(coat,rock,mat(0x7ff6ff,-1),0,.1,.62,.15,.17,.08)
  }else if(id==='queen'){
   // Vespa, queen of the wasps: crown, collar and four glass wings.
   butterfly(0xffb52e,0xfff1c0,0xff5a7a,.92);
   ball(hat,0x3a1f3d,0,.36,-.06,.84,.5,.77,55);
   for(let j=0;j<7;j++){
    const k=(j-3)*.42;
    piece(hat,tip,gold,.62*sin(k),.86,.58*cos(k),.13,.62-.05*Math.abs(j-3),.13,70);
    dot(hat,mat(j%2?0xff5a9a:0x7ff6ff,-1),.62*sin(k),1.16-.03*Math.abs(j-3),.58*cos(k),.07)
   }
   piece(hat,cyl,gold,0,.6,0,.7,.16,.66,70);
   ball(coat,0xfff3d8,0,.36,.06,.74,.13,.68);
   for(let j=0;j<4;j++)ball(coat,j%2?0x2a1d33:0xffc02b,0,.0-.03*j,-.5-.24*j,.56-.08*j,.5-.07*j,.17,50);
   piece(coat,tip,0x2a1d33,0,-.12,-1.52,.1,.5,.1,60).rotation.x=-PI/2;
   for(const k of sides)rod(face,0x2a1d33,[k*.14,.36,.66],[k*.5,.3,.6],.05)
  }else if(id==='magma'){
   // Ragna: basalt plates over a molten core, horns and a burning crest.
   const hot=mat(0xffb23a,-1),red=mat(0xff4b1c,-1);
   ball(hat,0x33212f,0,.36,-.05,.9,.55,.82,30);
   for(let j=0;j<6;j++)piece(hat,rock,j%2?0x4a3040:0x2b1b29,.7*sin(j*TAU/6),.5,.62*cos(j*TAU/6),.27,.3,.26,25);
   for(let j=-2;j<=2;j++){
    piece(hat,tip,red,0,1.02-.1*Math.abs(j),j*.26-.08,.19,.86-.13*Math.abs(j),.19).rotation.x=-.24*j;
    piece(hat,tip,hot,0,.94-.1*Math.abs(j),j*.26-.06,.11,.6-.1*Math.abs(j),.15).rotation.x=-.24*j
   }
   for(const k of sides){
    rod(hat,0x2b1b29,[k*.66,.5,.05],[k*1.16,.72,.12],.19);rod(hat,0x6d4a55,[k*1.14,.7,.12],[k*1.2,1.38,.3],.18,tip);
    piece(coat,rock,0x33212f,k*.6,.24,.02,.4,.36,.42,25);piece(coat,tip,red,k*.66,.62,-.02,.12,.44,.12).rotation.z=-k*.4;
    rod(face,red,[k*.12,.33,.7],[k*.52,.44,.58],.055)
   }
   ball(coat,0x33212f,0,.02,.1,.54,.5,.5,25);
   for(const [x,y,l,r] of [[0,.06,.34,0],[-.2,-.06,.24,.7],[.2,-.02,.26,-.6]])dot(coat,hot,x,y,.6-.2*Math.abs(x),.045,l*.7,.04).rotation.z=r;
   for(let j=0;j<7;j++)a.sparkles.push(piece(attach(a.root),rock,mat(j%2?0xff6a1f:0xffc23d,-1),0,0,0,.07,.1,.07))
  }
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
 let env,theme=-1,ground,soil,water,arenaSky,portraitSky,gardenBed;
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
 // A row of rounded hills with trees on top closes the gap between the painted ridges and the arena.
 function hills(n,tree){
  const [,haze,leaf,grass]=palettes[n],near=new G.Color(grass).lerp(new G.Color(haze),.18).getHex(),far=new G.Color(leaf).lerp(new G.Color(haze),.3).getHex();
  for(let j=0;j<19;j++){
   const x=(j-9)*6,h=5.6+1.5*cos(3*j+n);
   orb(env,j%2?near:far,x,-4.2,-16,5.2,h,4);
   if(tree)for(let k=0;k<3;k++){
    const dx=(k-1)*1.9+.7*sin(j*5+k),y=-4.3+h*Math.sqrt(Math.max(0,1-(dx/5.2)**2));
    tree(x+dx,y,.55+.3*Math.abs(sin(j*3+k*2)),k)
   }
  }
 }
 function lantern(x,y,z,k,color,from){
  rod(env,ink,[x,y+k*.7,z],[x,from,z],.035);
  orb(env,mat(color,-1),x,y,z,.44*k,.52*k,.44*k);
  piece(env,cyl,0x4a2b2a,x,y+.5*k,z,.26*k,.14*k,.26*k);piece(env,cyl,0x4a2b2a,x,y-.5*k,z,.26*k,.14*k,.26*k)
 }
 function puff(x,y,z,k,colors){
  for(let i=-2;i<=2;i++)orb(env,colors[i&1],x+i*k*.62,y+k*.24*cos(i*1.1),z-Math.abs(i)*.12,k*(.72-.11*Math.abs(i)),k*(.56-.09*Math.abs(i)),k*.5)
 }
 // Cloud kingdom: floating gardens, waterfalls of light and a sea of clouds instead of tall grass.
 function cloudScenery(n,half){
  const [sky,haze,leaf,grass,cap,petals,clay]=palettes[n],white=new G.Color(0xffffff).lerp(new G.Color(haze),look.dark(n)?.5:.1).getHex(),soft=new G.Color(white).lerp(new G.Color(sky),.3).getHex();
  for(let j=0;j<21;j++){
   const x=(j-10)*5.4;
   puff(x,-1.1+.5*sin(j*2),-9,3.5+sin(j*3),[soft,white]);
   if(j%2===0){
    // A floating garden on a cone of soil.
    const y=3.4+1.5*sin(j*2.7+n),g=group(env,x,y,-11);g.scale.setScalar(1+.24*sin(j*5));
    piece(g,tip,clay,0,-1.5,0,1.5,2.7,1.3).rotation.z=PI;
    piece(g,rock,clay,.5,-.55,.2,.8,.7,.7);
    orb(g,grass,0,0,0,1.95,.42,1.5);
    if(j%4){
     rod(g,0x8a5a3c,[-.3,.2,0],[-.2,1.5,0],.13);
     for(const [dx,dy,r] of [[-.2,2,.85],[.5,1.7,.6],[-.85,1.65,.55]])orb(g,cap,dx,dy,0,r,r*.8,r*.8)
    }else{
     piece(g,cyl,petals,-.2,.95,0,.42,1.5,.42);piece(g,tip,cap,-.2,2.1,0,.72,1,.72);
     piece(g,cyl,petals,.75,.65,.1,.28,.9,.28);piece(g,tip,cap,.75,1.4,.1,.48,.7,.48);
     orb(g,mat(0xfff3b0,-1),-.2,1.1,.42,.1,.17,.05)
    }
    for(let k=0;k<4;k++)rod(g,leaf,[-1+k*.7,-.15,.9],[-1.05+k*.7,-1-.5*sin(k*3+j),.8],.045)
   }else{
    rod(env,0x7d5a7a,[x,-2,-10],[x,2.6,-10],.2);
    for(let k=0;k<4;k++)orb(env,k%2?cap:petals,x+[-.9,.9,0,.1][k],[2.8,3,3.8,2.5][k]+.4*sin(j),-10+k*.2,1.25,.95,1)
   }
  }
  for(let j=0;j<46;j++)puff((j-23)*1.9,-1.75+.22*sin(j*4),-3.4,1.25+.3*sin(j*7),[white,soft]);
  for(const side of [-1,1])for(let j=0;j<5;j++){
   puff(side*(half+.8+j*1.5),-1.5-j*.35,1.9+j*.2,1.5+.3*sin(j*3),[white,soft]);
   if(j<3)daisy(env,side*(half+.5*j),-1,-1.9,1.2+.4*j,petals)
  }
 }
 // Honey nights: wax towers with lit windows, lanterns on strings, big flowers.
 function honeyScenery(n,half){
  const [,haze,leaf,grass,cap,petals,clay]=palettes[n],wax=new G.Color(cap).lerp(new G.Color(clay),.45).getHex(),pale=new G.Color(cap).lerp(new G.Color(0xffffff),.35).getHex();
  hills(n,(x,y,k)=>{rod(env,clay,[x,y,-14.5],[x,y+k*1.6,-14.5],.1);orb(env,leaf,x,y+k*1.9,-14.5,k*1.1,k*1.2,k)});
  for(let j=0;j<21;j++){
   const x=(j-10)*5.4,h=3.6+1.5*sin(j*2.2+n);
   if(j%2){
    for(let i=0;i<8;i++){const k=i/7;orb(env,i%2?wax:cap,x,-1.6+(h+1.6)*k,-10.5,2.05*(1-.72*k*k),(h+3)*.1,1.7*(1-.72*k*k))}
    for(const [dx,k] of [[0,.34],[-.75,.52],[.7,.56],[0,.74]])piece(env,cell,mat(k===.34?0xffe9a0:0xffc54a,-1),x+dx,-1.6+(h+1.6)*k,-8.85-.2*Math.abs(dx),.3,.12,.3).rotation.set(PI/2,PI/2,0)
   }else daisy(env,x,-2,-9.6,2.9+.7*sin(j),petals);
   if(j<20)for(let k=0;k<4;k++){
    const u=q=>5.8-1.3*sin(PI*q);
    rod(env,0x3a2440,[x+k*1.35,u(k/4),-7.5],[x+(k+1)*1.35,u((k+1)/4),-7.5],.03);
    if(k)lantern(x+k*1.35,u(k/4)-.85,-7.5,.72,[pale,cap,petals][(j+k)%3],u(k/4))
   }
  }
  for(let j=0;j<120;j++){
   const x=j*.76-45;
   dot(env,j%3?leaf:grass,x,-1.38,-3.5,.27,1.3+.6*cos(j),.16).rotation.z=sin(j)*.72;
   if(j%6===0)daisy(env,x,-1.5,-4.7,1+.5*cos(j),petals)
  }
  for(const side of [-1,1])for(let j=0;j<4;j++){
   daisy(env,side*(half+.7*j),-1,-1.85,1.4+.6*j,petals);
   const x=side*(half+1.1+j*1.1);for(let i=0;i<5;i++)orb(env,i%2?wax:cap,x,-2+i*.55,2.4-j*.4,.85-.13*i,.36,.7-.1*i)
  }
 }
 // The volcano: basalt columns, glowing cracks, charred trees and hot springs of light.
 function volcanoScenery(n,half){
  const [,haze,leaf,grass,cap,petals,clay]=palettes[n],hot=mat(0xffb03a,-1),red=mat(0xff4f1f,-1),basalt=new G.Color(clay).multiplyScalar(.72).getHex(),edge=new G.Color(clay).lerp(new G.Color(haze),.22).getHex();
  hills(n,(x,y,k,i)=>piece(env,tip,i%2?basalt:edge,x,y+k,-14.5,k*1.1,k*3.4,k));
  for(let j=0;j<21;j++){
   const x=(j-10)*5.4,h=2.7+1.5*sin(j*2.2+n);
   if(j%3===0){
    // A small vent with lava running down its face.
    piece(env,cone,basalt,x,-2+(h+2)/2,-10.5,3.3,h+2,2.6);
    orb(env,hot,x,h,-10.5,.86,.17,.7);
    for(const [dx,len] of [[-.2,.62],[.45,.42]]){
     rod(env,red,[x+dx,h-.05,-9.75],[x+dx*3.4,h-(h+2)*len,-8.5],.17);
     rod(env,hot,[x+dx,h-.05,-9.66],[x+dx*2.8,h-(h+2)*len*.8,-8.55],.085)
    }
   }else if(j%3===1){
    for(let k=-2;k<=2;k++){
     const tall=h*(.95-.17*Math.abs(k))+2+.5*sin(k*5+j);
     piece(env,cell,k%2?basalt:edge,x+k*.98,-2+tall/2,-9.4-.2*Math.abs(k),.6,tall,.6)
    }
    rod(env,red,[x-.5,-1.4,-8.7],[x-.42,h*.55,-8.7],.055)
   }else{
    rod(env,0x241826,[x,-2,-9],[x+.2,h,-9],.24);
    for(const [a,b,c] of [[.45,1.3,.9],[.6,-1.15,.95],[.8,.8,1.18]]){rod(env,0x241826,[x+.2*a,-2+(h+2)*a,-9],[x+b,-2+(h+2)*c,-9],.11);orb(env,cap,x+b,-2+(h+2)*c,-9,.17)}
   }
  }
  for(let j=0;j<96;j++){
   const x=j*.95-45,k=.5+.4*Math.abs(sin(j*3));
   piece(env,rock,j%2?basalt:edge,x,-1.35,-3.5,.62,k*1.5,.5).rotation.z=sin(j)*.5;
   if(j%4===0)piece(env,tip,j%8?red:hot,x+.4,-.62+.2*sin(j),-3.9,.13,1.1,.13).rotation.z=.4*sin(j*2)
  }
  for(const side of [-1,1])for(let j=0;j<5;j++){
   const x=side*(half+.5+j*1.15);
   piece(env,rock,j%2?basalt:edge,x,-1.6-j*.2,1.6-j*.3,1.05,1.5+.5*sin(j*2),.9).rotation.z=side*.3*j;
   piece(env,tip,j%2?hot:red,x+side*.4,-.35-.3*j,1.9-j*.3,.17,1.2,.17).rotation.z=-side*.5
  }
 }
 function gardenScenery(n,half){
  const [,haze,leaf,grass,cap,petals,clay]=palettes[n],bark=new G.Color(clay).lerp(new G.Color(haze),.2).getHex(),crown=new G.Color(leaf).lerp(new G.Color(haze),.22).getHex();
  const pointed=[3,7,9,12,17,21].includes(n);
  hills(n,(x,y,k)=>{
   if(pointed){piece(env,tip,crown,x,y+k*1.5,-14.5,k,k*2.4,k);piece(env,tip,leaf,x,y+k*2.4,-14.5,k*.7,k*1.8,k*.7)}
   else{rod(env,bark,[x,y,-14.5],[x,y+k*1.6,-14.5],.1);orb(env,crown,x,y+k*2,-14.5,k*1.2,k*1.1,k);orb(env,leaf,x+k*.6,y+k*1.6,-14.2,k*.7,k*.6,k*.6)}
  });
  for(let j=0;j<21;j++){
   const x=(j-10)*5.4;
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
     orb(env,leaf,x,h,-9,.65);
     for(const k of [-1,1]){
      rod(env,leaf,[x,h*.3,-9],[x+k*1.4,h*.5,-9],.39);
      rod(env,leaf,[x+k*1.4,h*.5,-9],[x+k*1.4,h*.8,-9],.39);
      orb(env,cap,x+k*1.4,h*.8,-9,.45)
     }
    }
   }else if(n===3||n===7){
    for(let k=-1;k<=1;k++){
     const h=3.1+sin(j*7+k)*1.4;
     piece(env,rock,k?petals:cap,x+k*1.1,.2,-10,1.18,h,1,38).rotation.z=-k*.37
    }
   }else if(n===4||n===6){
    rod(env,clay,[x,-2,-11],[x,4,-11],.32);
    for(let k=-1;k<=1;k++)orb(env,k?grass:petals,x+k*1.6,3.8-Math.abs(k)+sin(j*7),-11,2.26,1.86,1.8);
   }else if(n===5||n===8){
    const h=3+cos(j*4)*1.7;
    piece(env,cyl,leaf,x,h/2-1,-12,1.6,h,1.6);
    piece(env,cyl,grass,x,h-1,-12,1.88,.35,1.88);
    piece(env,tip,cap,x,h+.25,-12,1.75,2.25,1.75);
    for(const k of [-1,1])orb(env,mat(petals,-1),x+k*.55,h-1.7,-10.47,.19,.43,.16)
   }else if(j%2)daisy(env,x,-2,-13,3.25+1.2*sin(x),petals);
   else mushroom(env,x,-2,-9,2.04+.75*cos(j),cap)
  }
  for(const side of [-1,1]){
   for(let j=0;j<4;j++){
    const x=side*(half+.64*j);
    mushroom(env,x,-.97,-2.36-j,1.03+j*.57,cap);
    daisy(env,x,-1,-1.85,1.1+.6*j,petals)
   }
   for(let i=0;i<11;i++){
    orb(env,i%3?leaf:grass,side*(half+i*.56),-2.65,3.4+i%3*.46,.43,1.46+i*.12,.32).rotation.z=side*(.4+cos(i*4)*.74)
   }
  }
  for(let j=0;j<141;j++){
   const x=j*.65-45;
   dot(env,j%3?leaf:grass,x,-1.38,-3.5,.29,1.43+.65*cos(j),.16).rotation.z=sin(j)*.72;
   if(j%5===0)daisy(env,x,-1.5,-4.7,1+.58*cos(j),petals)
  }
 }
 // The lobby stage: a small bed of the region's own plants around the player's ant.
 function bed(n){
  if(gardenBed){scene.remove(gardenBed);gardenBed.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}
  gardenBed=group(scene);
  const [,haze,leaf,grass,cap,petals,clay]=palettes[n],where=look.region(n),bright=new G.Color(grass).lerp(new G.Color(0xffffff),.12).getHex();
  for(let j=0;j<26;j++){
   const x=(j-13)*.34;
   if(Math.abs(x)<1.25)continue;
   if(where==='volcano'){
    piece(gardenBed,rock,j%2?0x3d2a3c:clay,x,1.02,1.2-.5*(j%3),.3,.3+.2*sin(j*3)**2,.26).rotation.z=j;
    if(j%3===0)piece(gardenBed,tip,mat(j%2?0xffb03a:0xff5a24,-1),x,1.25,1.3,.08,.62,.08).rotation.z=.4*sin(j*5)
   }else for(let k=0;k<3;k++){
    const l=.22+.12*sin(j*3+k);
    ball(gardenBed,k===1?bright:leaf,x+.05*k,1+l*.5,1.46,.08,l,.072).rotation.z=(1-k)*.67
   }
   if(where==='sky'&&j%4===1)for(let i=-1;i<=1;i++)ball(gardenBed,0xffffff,x+i*.24,1.08,1.05,.26-.06*Math.abs(i),.2,.2);
   if(where!=='volcano'&&j%3===0)daisy(gardenBed,x,1,1.29,.4+.13*sin(j),petals);
   if(j%4===0)mushroom(gardenBed,x,1,-.65,.7+.17*cos(j),cap)
  }
  for(let j=0;j<30;j++){
   const x=sin(j*3.58)*4;
   dot(gardenBed,j%2?bright:leaf,x,1.003,1.36*cos(j*1.74),.13,.019,.085)
  }
  batch(gardenBed)
 }
 function landscape(n){
  if(env){scene.remove(env);env.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}
  env=group(scene);theme=n;
  const [,haze,,,,petals]=palettes[n],where=look.region(n),night=look.dark(n),half=V.stages[n].width/2;
  arenaSky?.dispose();portraitSky?.dispose();portraitSky=null;
  scene.background=arenaSky=look.wide(n);scene.fog=new G.Fog(haze,12.9,36);
  look.theme(n);
  hemi.intensity=night?1.2:1.52;hemi.groundColor.set(where==='volcano'?0xd0583a:where==='honey'?0xd89a6a:0xa6afed);
  sun.color.set(where==='volcano'?0xffc9a0:night?0xc4d8ff:0xffedce);
  rim.color.set(where==='volcano'?0xff7a30:n===2||n===7?0xff94ff:night?petals:0xffed95);
  ({sky:cloudScenery,honey:honeyScenery,volcano:volcanoScenery}[where]||gardenScenery)(n,half);
  batch(env);bed(n);dressAir(n);
  look.dye(true,n);look.dye(false,n)
 }
 // The painted sky slides more slowly than the arena, and its horizon stays behind the ground.
 function slideSky(lobby,width){
  const tex=scene.background;
  if(!tex?.isTexture)return;
  const shape=tex.image.width/tex.image.height;
  if(lobby){
   const tall=Math.min(1,shape/aspect);
   tex.repeat.set(tall*aspect/shape,tall);tex.offset.set((1-tex.repeat.x)/2,1-tall);return
  }
  const tall=Math.min(aspect<1?.94:.74,shape/aspect*.98),wide=tall*aspect/shape,room=1-wide;
  tex.repeat.set(wide,tall);
  tex.offset.x=V.cap(room/2+V.cap(cx/width,-.5,.5)*Math.min(room,.34),0,room);
  tex.offset.y=Math.min(1-tall,.2-tall*(.5+(2.3-cy)/span))
 }
 function layer(n,material){
  const geo=new G.BufferGeometry(),pos=new Float32Array(n*(V.samples+1)*3),idx=[];
  geo.setAttribute('position',new G.BufferAttribute(pos,3));
  geo.setAttribute('color',new G.BufferAttribute(new Float32Array(pos.length).fill(1),3));
  geo.setAttribute('uv',new G.BufferAttribute(new Float32Array(n*(V.samples+1)*2),2));
  geo.setAttribute('lift',new G.BufferAttribute(new Float32Array(n*(V.samples+1)).map((_,i)=>i%n<n-1?1:0),1));
  for(let i=0;i<V.samples;i++)for(let j=0;j<n-1;j++){
   let k=i*n+j;idx.push(k,k+1,k+n,k+n,k+1,k+n+1)
  }
  geo.setIndex(idx);const mesh=add(scene,new G.Mesh(geo,material));mesh.frustumCulled=false;return mesh
 }
 ground=layer(6,look.turf);soil=layer(5,look.soil);
 // Water or lava fills every column dug below the line (version 5): a surface and a front face.
 water=layer(3,look.liquid);water.renderOrder=2;
 // The arena is an island: the same liquid surrounds it, behind the cut soil.
 const oceanShape=new G.PlaneGeometry(260,50,260,1);oceanShape.translate(0,-25,0);
 oceanShape.setAttribute('lift',new G.BufferAttribute(Float32Array.from({length:522},(_,i)=>i<261?1:0),1));
 const ocean=add(scene,new G.Mesh(oceanShape,look.liquid),0,0,-2.4);ocean.renderOrder=1;ocean.frustumCulled=false;
 let untouched=[];
 // How much of the original ground a crater removed at x, in metres.
 const bare=(s,x)=>{
  const f=(x/s.width+.5)*V.samples,i=V.cap(Math.floor(f),0,V.samples-1);
  return Math.max(untouched[i]-s.land[i],untouched[i+1]-s.land[i+1])
 };
 function reshape(s){
  for(let m of [ground,soil]){
   let g=m.geometry,p=g.attributes.position,uv=g.attributes.uv;
   s.land.forEach((y,i)=>{
    let x=V.terrainX(s,i);
    const rows=m===ground?[[-2.2,-.25],[-1.8,0],[1.54,0],[1.86,-.096],[1.97,-.23],[1.89,-.43-.09*sin(i*.78)-.05*sin(i*2.3)]]:[[1.87,-.28],[1.87,-1.1],[1.87,-3],[1.87,-7],[1.87,-80]];
    rows.forEach(([z,h],j)=>{
     const k=i*rows.length+j;p.setXYZ(k,x,y+h,z);
     if(m===ground)uv.setXY(k,x/5.2,z/2.6);else uv.setXY(k,x/13,(y+h)/13)
    })
   });
   p.needsUpdate=uv.needsUpdate=true;g.computeVertexNormals()
  }
  look.dye(true,s.arena);look.colour(ground,true,s.land,untouched);
  look.dye(false,s.arena);look.colour(soil,false,s.land,untouched);
  water.visible=ocean.visible=s.sea!=null;look.sea.value=s.sea??-99;ocean.position.y=look.sea.value;
  if(!water.visible)return;
  const w=water.geometry.attributes.position;
  s.land.forEach((y,i)=>{
   // The column beside a pool closes it to a point; every other dry column stays inside the soil.
   const x=V.terrainX(s,i),wet=y<s.sea,shore=!wet&&(s.land[i-1]<s.sea||s.land[i+1]<s.sea),top=s.sea,bottom=wet?y:s.sea-(shore?0:.4),front=wet||shore?2.02:1.4;
   [[-2.2,top],[front,top],[front,bottom]].forEach(([z,h],j)=>w.setXYZ(i*3+j,x,h,z))
  });
  w.needsUpdate=true;water.geometry.computeVertexNormals()
 }

 // All foreground silhouettes share dimensions with the simulation. Batch once
 // per structural change, keeping foliage out of the projectile collision plane.
 const cube=box;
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
  for(let i=0;i<150;i++){
   const x=(random()-.5)*(s.width-.5),surface=V.ground(s,x);
   const r=.045+random()**2*.32,y=surface-.75-r-random()*8.7;
   if(i%2&&y<V.ground(s,x-r)&&y<V.ground(s,x+r)){
    const pebble=piece(structures,rock,i%3?dark:light,x,y,1.878,r,r*(.44+.31*random()),.09);
    pebble.rotation.z=random()-.5
   }
   if(Math.abs(V.ground(s,x+.25)-surface)>.26||bare(s,x)>.1)continue;
   dot(structures,grass,x,surface-.28,1.92,.16+random()*.22,.24,.105);
   if(i%5===0){
    const len=.5+random()*.6;
    rod(structures,dark,[x,surface-.39,1.94],[x+.2,surface-.4-len,1.94],.045);
    rod(structures,dark,[x+.135,surface-.4-len*.7,1.94],[x-.18,surface-.48-len,1.94],.029)
   }
  }
  // Blades and small flowers on the ground that no crater has touched.
  const blade=new G.Color(grass).multiplyScalar(.84).getHex(),tuft=new G.Color(grass).lerp(new G.Color(0xffffff),.16).getHex();
  for(let x=-s.width/2+.6,i=0;x<s.width/2-.6;x+=.26+random()*.3,i++){
   if(bare(s,x)>.1)continue;
   const z=(random()-.42)*3.2,y=V.ground(s,x),tall=.15+random()*.25;
   piece(structures,spike,i%2?blade:tuft,x,y+tall*.42,z,.052,tall,.052).rotation.z=(random()-.5)*.7;
   if(i%13===6&&Math.abs(z)>.75)daisy(structures,x,y-.04,z,.26+random()*.1,petals);
   if(i%19===9&&z<-.6)mushroom(structures,x,y-.04,z,.23+random()*.1,cap)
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
   }else if(kind==='cloud'){
    // Flat underneath, piled up on top, with a small rainbow stripe of light.
    const night=look.dark(s.arena),white=night?0xe3e6ff:0xffffff,shade=night?0x9aa0dd:0xb9dcff;
    ball(p,shade,0,-b*.42,0,r*.96,b*.58,1.35);
    for(let i=-2;i<=2;i++){
     const k=1-Math.abs(i)*.2;
     ball(p,white,i*r*.38,b*(.1-.1*Math.abs(i)),.12,r*.36*k+.2,b*.86*k,1.32*k,12)
    }
    for(let i=-1;i<=1;i++)ball(p,white,i*r*.42,b*.02,.85,r*.3,b*.52,.62,12);
    for(const k of [-1,1])ball(p,0xffb3cf,k*r*.24,-b*.02,1.42,.26,.15,.07);
    for(const k of [-1,1])ball(p,0x35305c,k*r*.14,b*.17,1.45,.09,.15,.06);
    for(let i=-1;i<=1;i++)ball(p,0x35305c,i*.07,b*.02+Math.abs(i)*.03,1.47,.055,.035,.03)
   }else if(kind==='obsidian'){
    for(let i=0,n=Math.max(2,Math.round(h/1.6));i<n;i++){
     const mid=-b+(i+.5)*h/n,q=group(p,.12*sin(i*5),mid,0);q.rotation.z=.07*sin(i*7);
     piece(q,rock,i%2?0x3a2c52:0x2b2140,0,0,0,r*1.12,h/n*.66,1.25,85);
     piece(q,rock,0x6a5696,-r*.36,h/n*.2,.9,r*.42,h/n*.26,.36,95);
     rod(q,mat(0xff5a22,-1),[-r*.7,-h/n*.36,1.16],[r*.62,-h/n*.3+.2*sin(i*3),1.2],.065);
     if(i%2)rod(q,mat(0xffb84a,-1),[r*.1,-h/n*.3,1.2],[r*.36,h/n*.24,1.1],.045)
    }
    piece(p,tip,0x4a3a6b,-r*.4,b+.1,.1,.42,1,.42,90);piece(p,tip,0x34284e,r*.3,b,.1,.5,.8,.5,90)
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
 // Explosions come from three instanced pools, one draw call each: rolling puffs that cool from white
 // to smoke, sparks that stretch along their path, and clods of the region's own soil.
 const dummy=new G.Object3D(),tone=new G.Color(),part=new G.Color();
 function pool(geo,material,count){
  const mesh=new G.InstancedMesh(geo,material,count);mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(G.DynamicDrawUsage);
  dummy.scale.setScalar(0);dummy.updateMatrix();
  for(let i=0;i<count;i++){mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,part.set(0xffffff))}
  mesh.visible=false;scene.add(mesh);return {mesh,next:0,parts:Array.from({length:count},()=>({life:0}))}
 }
 // Half of a puff's colour glows by itself, so the fire stays bright on its shaded side.
 const fume=new G.MeshPhongMaterial({shininess:4,specular:0x080808});
 fume.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.5;')};
 const puffs=pool(new G.SphereGeometry(1,14,10),fume,96);
 const sparks=pool(new G.SphereGeometry(1,6,5),new G.MeshBasicMaterial({blending:G.AdditiveBlending,transparent:true,depthWrite:false}),110);
 const clods=pool(rock,look.lit(new G.MeshPhongMaterial({shininess:6,specular:0x0a0a0a}),.35),48);
 const spread=k=>(Math.random()*2-1)*k;
 function emit(pool,props){
  const o=pool.parts[pool.next++%pool.parts.length];
  Object.assign(o,{dx:0,dy:0,grow:0,spin:spread(9),turn:Math.random()*6,z:.9,...props});o.duration=o.life;return o
 }
 const smokeOf=type=>[2,15].includes(type)?0xcdeeff:[3].includes(type)?0xa8f0b4:type===21?0xe9a33a:type===17?0x5a2f8c:[5,13,22,23].includes(type)?0x55333f:0x7a6272;
 function blast(e){
  const r=e.radius,color=V.specs[e.type].color,smoke=smokeOf(e.type),many=(reduce?.4:1)*(e.type?1:.5);
  const bulk=.24+.14*r**.8;
  for(let i=0,n=Math.round(many*Math.min(30,7+r*2.3));i<n;i++){
   const a=i*2.4+spread(.3),k=Math.sqrt((i+.5)/n);
   emit(puffs,{x:e.x+cos(a)*k*r*.34,y:e.y+sin(a)*k*r*.3+r*.05,z:1.5-k+Math.random()*.4,dx:cos(a)*r*(.4+1.3*k),dy:sin(a)*r*(.3+.9*k)+r*.36,size:bulk*(.5+Math.random()*.55)*(1.15-.4*k),life:.38+Math.random()*.4+r*.026,color:i%3===0?0xffd65a:color,smoke})
  }
  for(let i=0,n=Math.round(many*Math.min(38,10+r*3));i<n;i++){
   const a=Math.random()*TAU,v=5+Math.random()*(6+r*1.5);
   emit(sparks,{x:e.x,y:e.y,z:1.6,dx:cos(a)*v,dy:sin(a)*v+3,size:.05+Math.random()*.055,life:.3+Math.random()*.5,fall:15,color:i%3?color:0xfff3b0})
  }
  const [,,,grass,,,clay]=palettes[theme];
  if(!e.obstacle&&!e.pod)for(let i=0,n=Math.round(many*Math.min(20,4+r*1.8));i<n;i++)
   emit(clods,{x:e.x+spread(r*.35),y:e.y+.2,z:spread(1.4),dx:spread(3+r*.7),dy:5+Math.random()*(4+r*.9),size:.08+Math.random()**2*(.12+r*.022),life:.8+Math.random()*.6,fall:24,color:i%4?clay:grass});
  shine(e.x,e.y,color,r*2.4,.26)
 }
 // Sinking: a crown of droplets, or lava with steam.
 function splash(x,y){
  const lava=V.stages[theme].lava,color=look.glow.value.getHex();
  for(let i=0;i<(reduce?10:30);i++)emit(sparks,{x:x+spread(.9),y,z:1.9,dx:spread(4.6),dy:5+Math.random()*8,size:.07+Math.random()*.08,life:.5+Math.random()*.5,fall:21,color:lava?i%2?0xff7a1f:0xffd65a:i%2?color:0xffffff});
  for(let i=0;i<(reduce?3:9);i++)emit(puffs,{x:x+spread(1.2),y:y+.1,z:1.6,dx:spread(1.6),dy:1.6+Math.random()*2.4,size:.26+Math.random()*.3,life:.6+Math.random()*.5,color:lava?0xffb040:0xffffff,smoke:lava?0x6b5560:0xdff4ff})
 }
 function dust(x,y,n=1,color=0xfff3da){
  for(let i=0;i<n;i++)emit(puffs,{x:x+spread(.3),y:y+.1,z:.8+spread(.4),dx:spread(1.1),dy:.5+Math.random()*.8,size:.09+Math.random()*.1,life:.3+Math.random()*.25,color,smoke:palettes[theme][1]})
 }
 function move(pool,d,draw){
  let any=false;
  pool.parts.forEach((o,i)=>{
   if(o.life<=0&&!o.shown)return;
   if(o.life>0){any=true;o.shown=true;o.life-=d;o.dy-=(o.fall||0)*d;o.x+=o.dx*d;o.y+=o.dy*d;draw(o,V.cap(1-o.life/o.duration,0,1),d)}
   else{o.shown=false;dummy.scale.setScalar(0)}
   dummy.updateMatrix();pool.mesh.setMatrixAt(i,dummy.matrix);
   if(o.shown)pool.mesh.setColorAt(i,part)
  });
  if(any||pool.mesh.visible){pool.mesh.instanceMatrix.needsUpdate=pool.mesh.instanceColor.needsUpdate=true}
  pool.mesh.visible=any
 }
 function animateBlast(d){
  move(puffs,d,(o,k)=>{
   o.dx*=Math.exp(-3.2*d);o.dy*=Math.exp(-2.4*d);
   const pop=Math.min(1,k*7),end=1-Math.max(0,k-.45)/.55;
   dummy.position.set(o.x,o.y,o.z);dummy.rotation.set(0,0,o.turn);dummy.scale.setScalar(o.size*(.4+pop*.9+k*.35)*Math.sqrt(end));
   if(k<.2)part.set(0xffffff).lerp(tone.set(o.color),k/.2*.7);
   else if(k<.5)part.set(0xffffff).lerp(tone.set(o.color),.7+.3*(k-.2)/.3);
   else part.set(o.color).lerp(tone.set(o.smoke),Math.min(1,(k-.5)/.22))
  });
  move(sparks,d,(o,k)=>{
   const v=Math.hypot(o.dx,o.dy);
   dummy.position.set(o.x,o.y,o.z);dummy.rotation.set(0,0,Math.atan2(o.dy,o.dx));
   dummy.scale.set(o.size*(1+v*.17),o.size,o.size).multiplyScalar(1-k*k);part.set(o.color)
  });
  move(clods,d,(o,k)=>{
   o.turn+=o.spin*d;
   dummy.position.set(o.x,o.y,o.z);dummy.rotation.set(o.turn,o.turn*.7,o.turn);
   dummy.scale.set(o.size,o.size*.8,o.size).multiplyScalar(Math.min(1,(1-k)*4));part.set(o.color)
  });
  for(const o of stars){
   o.visible=o.life>0;if(!o.visible)continue;
   const k=1-o.life/o.duration;o.life-=d;
   o.material.opacity=(1-k)*(reduce?.4:.95);o.scale.setScalar(o.size*(.45+.75*Math.sqrt(k)));o.material.rotation+=d*.7
  }
 }
 function hushBlast(){for(const p of [puffs,sparks,clods])for(const o of p.parts)o.life=0;for(const o of stars)o.life=0}
 // A pointed flash behind each hit.
 const starMap=(()=>{
  const cn=document.createElement('canvas');cn.width=cn.height=256;const c=cn.getContext('2d');c.translate(128,128);
  for(let i=0;i<16;i++){
   const a=i*PI/8,l=i%2?72+17*sin(i*5):118;
   const g=c.createLinearGradient(0,0,cos(a)*l,sin(a)*l);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#ffffff00');
   c.fillStyle=g;c.beginPath();c.moveTo(cos(a+.13)*22,sin(a+.13)*22);c.lineTo(cos(a)*l,sin(a)*l);c.lineTo(cos(a-.13)*22,sin(a-.13)*22);c.fill()
  }
  const g=c.createRadialGradient(0,0,0,0,0,66);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffffffb0');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(-66,-66,132,132);
  return new G.CanvasTexture(cn)
 })();
 const stars=Array.from({length:5},()=>{const o=add(scene,new G.Sprite(new G.SpriteMaterial({map:starMap,transparent:true,depthWrite:false,blending:G.AdditiveBlending})));o.visible=false;o.life=0;return o});
 let starPtr=0;
 function shine(x,y,color,size,life){
  const o=stars[starPtr++%stars.length];o.position.set(x,y,1.9);o.material.color.set(color).lerp(part.set(0xffffff),.35);o.size=size;o.life=o.duration=life;o.material.rotation=Math.random()*TAU
 }
 const flashes=Array.from({length:6},glow);
 const smoke=Array.from({length:30},()=>add(scene,new G.Sprite(new G.SpriteMaterial({map,transparent:true,depthWrite:false}))));
 let lightPtr=0,dustPtr=0;
 function flare(x,y,type,shot){
  const c=V.specs[type].color;
  const light=flashes[lightPtr++%flashes.length];light.position.set(x,y,1.14);
  light.material.color.set(c);light.size=shot?1.9:V.specs[type].radius*1.55;
  light.life=light.duration=shot?.16:.35;
  for(let j=0;j<(shot?3:5);j++){
   const o=smoke[dustPtr++%smoke.length];
   o.position.set(x,y,.96);o.material.color.set(type===2?0xadfaff:type===3?0x9dffae:shot?0xfff4dd:0x75415b);
   o.life=o.duration=.55+Math.random()*.48;
   o.dx=(Math.random()-.5)*(shot?1.3:5);o.dy=.56+Math.random()*2.2;o.size=shot?.64:1.6
  }
 }
 function effects(d){
  animateBlast(d);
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
 // What floats in the air belongs to the region: petals, snow, embers, fireflies or pollen.
 const motes=Array.from({length:44},(_,i)=>piece(scene,mini,0xffffa1,0,0,0,.03,.03,.03,-1));
 let air='pollen';
 function dressAir(n){
  const [,,,,cap,petals]=palettes[n];air=look.air(n);
  motes.forEach((o,i)=>{
   o.geometry=air==='petal'?sphere:mini;
   o.material=mat(air==='petal'?(i%3?petals:cap):air==='snow'?0xffffff:air==='ember'?(i%3?0xff8a2e:0xffd65a):air==='firefly'?(i%2?0xe8ff8a:0xfff3b0):0xffffa1,-1)
  })
 }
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
  flare(e.x,e.y,e.type,false);blast(e);
  if(e.type===4){thunder.life=.28;thunder.position.set(e.x,e.y,.86)}
  rounds.burst(e);
  const ring=rings[pulse++%3];ring.material.color.set(V.specs[e.type].color);ring.flat=e.type===11||e.type===16;ring.size=e.radius;ring.position.set(e.x,e.y,.68);ring.life=.34;
  const loose=e.type===V.DURIAN?16:e.type?9:4;
  for(let i=0;i<loose;i++){
   const b=bits[cursor++%bits.length],a=TAU*i/loose,speed=2+Math.random()*(e.type===8||e.type===11||e.type===V.DURIAN?15:e.type===5?9:5);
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
  shake=reduce?0:Math.max(shake,Math.min(.46,.05+e.radius*.034))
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
  if(e.kind==='shield'||e.kind==='revive'){
   const a=s.ants[e.i],y=V.bodyY(s,a),c=e.kind==='shield'?0x7ff6ff:0xffd65a;
   shine(a.x,y,c,6*a.scale,.6);
   for(let j=0;j<22;j++)emit(sparks,{x:a.x+spread(1.2),y:y-1+Math.random(),z:1.6,dx:spread(1.4),dy:3+Math.random()*5,size:.06,life:.6+Math.random()*.4,fall:3,color:j%2?c:0xffffff});
   const r=rings[pulse++%3];r.life=.34;r.flat=false;r.size=2.6*a.scale;r.material.color.set(c);r.position.set(a.x,y,1.75)
  }
  if(e.kind==='drown'){
   actors[e.i].hurt=1;terrainDirty=true;
   const r=rings[pulse++%3];r.life=.5;r.flat=true;r.size=3.6;
   r.material.color.set(0xa8eeff);r.position.set(e.x,e.y+.05,1.75);
   splash(e.x,e.y);if(!reduce)shake=.2
  }
  if(e.kind==='fire'){
   celebrating=false;struck=-1;impactX=(s.turn?-1:1)*(s.width/2-2);
   actors[s.turn].kick=1;
   const q=s.shots[Math.floor(s.shots.length/2)];
   flare(q.x,q.y,q.type,true);dust(q.x,q.y,5,0xffffff);shine(q.x,q.y,V.specs[q.type].color,V.isUlt(q.type)?3.4:1.9,.14);if(!reduce)shake=V.isUlt(q.type)?.12:.05
  }
 }
 function reset(s,menu){
  if(s.arena!==theme)landscape(s.arena);
  s.intro=!menu&&s.ants.at(-1).boss&&!reduce?1.65:0;
  if(menu||!hero||s.intro)span=0;
  rounds.clear();light.intensity=0;struck=-1;celebrating=false;
  hero=menu;terrainDirty=false;shake=0;
  untouched=hero?s.land.map(()=>1):[...s.land];
  rebuild(menu?null:s);gardenBed.visible=hero;
  reshape(hero?{width:s.width,arena:s.arena,land:untouched}:s);
  hushBlast();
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
  scene.background=mobileLobby?(portraitSky??=look.tall(s.arena)):arenaSky;
  if(!reduce)look.clock.value=t;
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
    // The first-battle coach shows only the two ants and what is between them.
    const foe=s.coached&&s.ants[1].hp?s.ants[1]:null,across=foe?Math.abs(foe.x-actor.x)+7:s.width+1;
    height=Math.max(across/aspect,(top-bottom)/(1-marginTop-marginBottom),foe?17:29);
    x=foe?(foe.x+s.ants[0].x)/2:0;center=(top+bottom+height*(marginTop-marginBottom))*.5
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
  camera.rotation.x=-pitch;camera.updateProjectionMatrix();slideSky(mobileLobby,s.width);camera.updateMatrixWorld();shake*=Math.exp(-10*d);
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
   a.badge.position.y=(p.boss?p.boss.id==='magma'||p.boss.id==='queen'?3.95:3.55:3.24)+.075*sin(t*4);
   a.bar.visible=!hero&&!s.intro&&i>0&&!ghost&&(!!p.boss||s.ants.length>2);
   a.bar.position.y=dug?1.55:p.boss?p.boss.id==='magma'||p.boss.id==='queen'?3.52:3.13:2.85;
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
    if(a.base===targetY){a.land=Math.min(1,a.fall/10);dust(a.last,a.base,Math.round(3+a.land*5))}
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
    a.tube.rotation.z+=.06*sin(t*14);
    if(Math.random()<d*13)dust(a.last,a.base)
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
  const across=hero?0:windOffset,wideAir=Math.max(25,span*aspect+4);
  motes.forEach((o,i)=>{
   const seed=i*7.61,down=air==='snow'?-.62:air==='petal'?-.5:air==='ember'?1.15:.32,high=Math.max(14,span+2);
   const x=(((i*13.74+across+(air==='petal'||air==='snow'?t*.5:0))%wideAir)+wideAir)%wideAir,y=(((t*down+seed)%high)+high)%high;
   o.position.set(cx-wideAir/2+x+sin(i+t*(air==='firefly'?1.1:.58))*(hero||air!=='pollen'?.7:.2),cy-high/2+y,1+i%4*.43);
   const twinkle=(1+sin(i*2+t*2.5))*.5;
   if(air==='petal'){o.scale.set(.1+.03*(i%3),.055,.02);o.rotation.set(t*1.3+i,t*.9+i*2,t*.7+i)}
   else{o.rotation.set(0,0,0);o.scale.setScalar(air==='snow'?.035+.012*(i%4):air==='ember'?.02+.045*twinkle:air==='firefly'?.015+.06*twinkle*twinkle:.015+.034*twinkle)}
   if(!hero&&!reduce&&air==='pollen')o.scale.x*=1+Math.abs(s.wind)*.8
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
