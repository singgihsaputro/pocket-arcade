// Everything behind and below the battle: palettes, painted skies, textured soil, and the water or
// lava that fills the craters. The renderer in garden.js owns the scene and calls these.
function Scenery({G,V}){
 const {sin,cos,PI,floor,max,min}=Math,TAU=PI*2;
 // Shared uniforms: one clock and one light tint drive every material.
 const clock={value:0},rim={value:new G.Color(0xffffff)},sea={value:-99},deep={value:new G.Color()},glow={value:new G.Color()},heat={value:0};

 // sky, haze, leaf, grass, cap, petals, clay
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
 // Stages 10-25 pair their silhouettes with a shifted seasonal palette.
 for(let n=9;n<25;n++){
  const origin=palettes[[3,1,0,5,6,2,8,7,3,1,6,4,5,2,8,5][n-9]];
  palettes.push(origin.map((v,i)=>new G.Color(v).offsetHSL((n%4-1.5)*.055,0,i===3?.03:0).getHex()))
 }
 palettes.push(
  // Cloud kingdom
  [0x3f9ff0,0xfff2d8,0x6ec6e8,0x7fdc9a,0xff9ec2,0xffffff,0x8a7bb5],
  [0x6a7cf0,0xffd9ec,0x8aa7ee,0x9be88b,0xffc13d,0xfff0a8,0x7f69b0],
  [0x2fb4d8,0xe9fff0,0x58bfa4,0xa8ec5a,0xff8a5c,0xfff6d0,0x7a6d9c],
  [0x0f1b4d,0x49c9b1,0x2b5a8e,0x58e0c0,0xb48cff,0xa9fff0,0x3f4280],
  [0x232a52,0x8c83c9,0x40477f,0x7d9be0,0xffd24a,0xdfe6ff,0x4a4880],
  // Honey nights
  [0x2a1747,0xff9c3e,0x6d3a4c,0xe8a41f,0xffd23c,0xffe89a,0x7a4430],
  [0x1c2152,0xf08b6c,0x40406f,0xc9b13c,0xff6a4d,0xffd36b,0x633d50],
  [0x3c7a74,0xfff0a3,0x5f8f3e,0xd6d437,0xffae2b,0xfffbd0,0x7c5426],
  [0x4a2149,0xffb84d,0x74424a,0xf2b52a,0xc8791e,0xffe06a,0x6b382f],
  [0x5a1747,0xffcf6b,0x8e3a5a,0xf5a93d,0xffe14f,0xffd7ef,0x743046],
  // The volcano
  [0x3a1d3c,0xff7a45,0x5a3342,0xb0563a,0xffb03d,0xffd98c,0x4d3240],
  [0x2a1a33,0xff5a36,0x4a2a3c,0x9a5144,0xff8a2e,0xffc76a,0x432c3a],
  [0x1b1430,0xf2452f,0x402538,0xa34a36,0xffa62e,0xffe08a,0x3c2736],
  [0x171531,0xb24aa0,0x352a52,0x75619a,0xff5f7a,0xffc2e8,0x35304c],
  [0x220d1e,0xff6a1f,0x4b1f2c,0x8d3f31,0xffc63a,0xffe9a0,0x3d2430]
 );
 // What drifts through the air: petals, snow, embers, fireflies or pollen.
 const region=n=>n<25?null:n<30?'sky':n<35?'honey':'volcano';
 const air=n=>[4].includes(n)||n===20?'petal':[3,9,17,28].includes(n)?'snow':[5,12,21].includes(n)||n>=35?'ember':[2,7,14,16,22,29,30,31,33].includes(n)?'firefly':n>=25&&n<30?'petal':'pollen';
 const dark=n=>{const c=new G.Color(palettes[n][0]),h={};c.getHSL(h);return h.l<.34};

 const css=(a,b=a,t=0,alpha=1)=>{
  const c=new G.Color(a).lerp(new G.Color(b),t).getHexString();
  return '#'+c+(alpha<1?floor(alpha*255).toString(16).padStart(2,'0'):'')
 };
 function painter(w,h){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return [canvas,canvas.getContext('2d')]
 }
 function finishTexture(canvas,repeat){
  const tex=new G.CanvasTexture(canvas);tex.colorSpace=G.SRGBColorSpace;
  if(repeat){tex.wrapS=tex.wrapT=G.RepeatWrapping;tex.anisotropy=4}
  else{tex.generateMipmaps=false;tex.minFilter=G.LinearFilter}
  return tex
 }
 // A layered sky: light, stars, clouds and three misty ridges. The horizon is a fraction of the height.
 function paint(n,w,h,horizon){
  const [sky,haze,leaf,grass,cap,petals]=palettes[n],[canvas,c]=painter(w,h),rand=V.seeded(977+n*31),night=dark(n),where=region(n);
  const unit=h/768,ground=h*horizon;
  let g=c.createLinearGradient(0,0,0,ground*1.08);
  g.addColorStop(0,css(sky,0x0a1036,night?.42:.2));g.addColorStop(.42,css(sky,haze,.12));g.addColorStop(.78,css(sky,haze,.72));g.addColorStop(1,css(haze,0xffffff,.16));
  c.fillStyle=g;c.fillRect(0,0,w,h);
  function soft(x,y,r,color,alpha){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,css(color,color,0,alpha));g.addColorStop(.4,css(color,color,0,alpha*.42));g.addColorStop(1,css(color,color,0,.001).slice(0,7)+'00');
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  const lx=w*(.3+.42*(n*.37%1)),ly=ground*(night?.27:.4);
  if(night){
   for(let i=0;i<190;i++){
    const x=rand()*w,y=rand()*ground*.86,r=(.5+rand()*1.5)*unit,a=.35+.6*rand();
    c.fillStyle='rgba(255,255,255,'+a+')';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
    if(i%17===0){
     c.fillRect(x-r*4.4,y-r*.24,r*8.8,r*.48);c.fillRect(x-r*.24,y-r*4.4,r*.48,r*8.8);soft(x,y,r*9,0xffffff,.3)
    }
   }
  }
  if(n===28||n===17||n===7){
   // Aurora: curtains of light along two waves.
   c.globalCompositeOperation='lighter';
   for(let band=0;band<2;band++)for(let x=0;x<w;x+=3*unit){
    const y=ground*(.3+.13*band)+sin(x*.0062/unit+band*2+n)*46*unit+sin(x*.017/unit)*17*unit,tall=(120+60*sin(x*.021/unit+band))*unit;
    const a=c.createLinearGradient(0,y-tall,0,y+16*unit),col=band?cap:petals;
    a.addColorStop(0,css(col,col,0,.004).slice(0,7)+'00');a.addColorStop(.8,css(col,col,0,.2));a.addColorStop(1,css(col).slice(0,7)+'00');
    c.fillStyle=a;c.fillRect(x,y-tall,3.4*unit,tall+16*unit)
   }
   c.globalCompositeOperation='source-over'
  }
  // Sun or moon, with slow broad rays.
  c.globalCompositeOperation='lighter';
  if(!night)for(let i=0;i<13;i++){
   const a=i*TAU/13+n,r=ground*1.25,span=.055+.05*rand();
   const ray=c.createRadialGradient(lx,ly,0,lx,ly,r);
   ray.addColorStop(0,'rgba(255,244,205,.2)');ray.addColorStop(1,'rgba(255,244,205,0)');
   c.fillStyle=ray;c.beginPath();c.moveTo(lx,ly);c.lineTo(lx+cos(a-span)*r,ly+sin(a-span)*r);c.lineTo(lx+cos(a+span)*r,ly+sin(a+span)*r);c.fill()
  }
  soft(lx,ly,(night?210:430)*unit,night?0xbcd4ff:0xfff0c0,night?.5:.8);
  c.globalCompositeOperation='source-over';
  const orb=(night?40:52)*unit;
  g=c.createRadialGradient(lx-orb*.3,ly-orb*.35,0,lx,ly,orb);
  g.addColorStop(0,'#ffffff');g.addColorStop(.7,night?'#eef2ff':'#fffbe0');g.addColorStop(1,night?'#c7d2f5':'#ffeaa6');
  c.fillStyle=g;c.beginPath();c.arc(lx,ly,orb,0,TAU);c.fill();
  if(night){
   c.fillStyle='rgba(130,146,196,.42)';
   for(const [x,y,r] of [[-.35,-.1,.2],[.2,.35,.27],[.33,-.34,.14],[-.1,.52,.12]]){c.beginPath();c.arc(lx+x*orb,ly+y*orb,r*orb,0,TAU);c.fill()}
  }
  if(n===26){
   for(let i=0;i<7;i++){
    c.strokeStyle=['#ff6b6bb0','#ffa94db0','#ffe066b0','#69db7cb0','#4dabf7b0','#7c83ffb0','#da77f2b0'][i];
    c.lineWidth=15*unit;c.beginPath();c.arc(w*.5,ground*1.12,ground*(.93-i*.0245),PI,TAU);c.stroke()
   }
  }
  // Rounded clouds with a flat base, lit from above.
  function cloud(x,y,size,alpha){
   const puffs=[];
   for(let i=0;i<7;i++){const k=i/6*2-1;puffs.push([x+k*size,y-(1-k*k)*size*.36*(.7+.6*rand()),size*(.21+.24*(1-k*k)*(.7+.5*rand()))])}
   const shade=night?css(sky,haze,.42):css(haze,sky,.24),body=night?css(sky,haze,.62):css(haze,0xffffff,.72),top=night?css(haze,0xffffff,.32):'#ffffff';
   c.save();c.globalAlpha=alpha;
   c.beginPath();c.rect(x-size*1.6,y-size*1.3,size*3.2,size*1.42);c.clip();
   for(const [color,dx,dy,k] of [[shade,0,.05,1.06],[body,-.02,-.02,1],[top,-.055,-.075,.8]]){
    c.fillStyle=color;c.beginPath();
    for(const [px,py,r] of puffs){c.moveTo(px+dx*size+r*k,py+dy*size);c.arc(px+dx*size,py+dy*size,r*k,0,TAU)}
    c.fill()
   }
   c.restore()
  }
  const many=where==='sky'?15:where==='volcano'?4:8;
  for(let i=0;i<many;i++){
   const k=(i+rand()*.8)/many;
   cloud(((i*.618+rand()*.12)%1)*w,ground*(.1+.62*k),(46+92*k*(.6+rand()*.7))*unit,(night?.42:.72)*(.55+.45*k))
  }
  // Ridges fade into the haze at their feet.
  const jagged=[3,9,12,17,21].includes(n)||where==='volcano';
  for(let k=0;k<3;k++){
   const base=ground*(.8+.115*k),height=ground*(.32-.07*k),phase=n*1.7+k*2.6,color=[css(haze,sky,.34),css(haze,leaf,.36),css(haze,leaf,.62)][k];
   const shape=x=>{
    const u=x/w*TAU;let v=.5+.27*sin(u*(2+k)+phase)+.16*sin(u*(5+k)+phase*2.1)+.07*sin(u*11+phase);
    if(jagged)v+=.17*(1-Math.abs(((x/w*(11+k*3)+phase)%1)*2-1))-.05;
    return base-height*max(.05,v)
   };
   const fill=c.createLinearGradient(0,base-height,0,base+ground*.12);
   fill.addColorStop(0,color);fill.addColorStop(1,css(haze,0xffffff,.1));
   c.fillStyle=fill;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=4)c.lineTo(x,shape(x));c.lineTo(w,h);c.fill();
   // A thin sunlit edge.
   c.strokeStyle=css(haze,0xffffff,.55,night?.22:.5);c.lineWidth=2.2*unit;c.beginPath();for(let x=0;x<=w;x+=4)c.lineTo(x,shape(x)+unit);c.stroke();
   if(k===0&&where==='volcano')volcano(w*(.5+.16*sin(n)),base,ground*.37);
   if(k===1&&where==='honey')for(let i=0;i<6;i++)hive((i+.3+.4*rand())*w/6,base+10*unit,(72+rand()*70)*unit);
   if(k===1&&where==='sky')for(let i=0;i<4;i++)castle((i+.25+.5*rand())*w/4,base-(18+rand()*70)*unit,(38+rand()*26)*unit);
   if(k>0&&!where)for(let i=0;i<34;i++){
    // Little trees along the nearer ridges.
    const x=rand()*w,y=shape(x),r=(6+rand()*9)*unit*(.7+.3*k);
    c.fillStyle=css(haze,leaf,.42+.2*k+.08*rand());c.beginPath();
    if(jagged){c.moveTo(x-r*.7,y+r*.5);c.lineTo(x,y-r*2.3);c.lineTo(x+r*.7,y+r*.5)}else c.arc(x,y-r*.45,r,0,TAU);
    c.fill()
   }
  }
  function volcano(x,y,size){
   const lava=c.createLinearGradient(0,y-size,0,y);
   lava.addColorStop(0,css(leaf,0x000000,.35));lava.addColorStop(1,css(leaf,haze,.5));
   for(let i=0;i<9;i++)soft(x+(sin(i*2.1)*.12+i*.034)*size,y-size*(1.02+i*.11),size*(.15+i*.03),i%2?0x3a2c3c:0x6b4650,.5);
   soft(x,y-size,size*.62,0xff7a2a,.75);
   c.fillStyle=lava;c.beginPath();c.moveTo(x-size*1.15,y+size*.2);c.quadraticCurveTo(x-size*.36,y-size*.3,x-size*.17,y-size);
   c.lineTo(x+size*.17,y-size);c.quadraticCurveTo(x+size*.36,y-size*.3,x+size*1.15,y+size*.2);c.fill();
   c.lineCap='round';
   for(const [path,width] of [[[-.05,-.12,-.09,-.34],.036],[[.06,.13,.1,.36],.03],[[0,.01,-.03,.05],.042]])for(const [color,k] of [['#ff4a1cc0',1.9],['#ffd65c',.8]]){
    c.strokeStyle=color;c.lineWidth=size*width*k;c.beginPath();c.moveTo(x+path[0]*size,y-size*.985);
    c.quadraticCurveTo(x+path[1]*size,y-size*.72,x+path[2]*size,y-size*.5);c.quadraticCurveTo(x+path[2]*1.2*size,y-size*.3,x+path[3]*size,y-size*.05);c.stroke()
   }
   c.fillStyle='#ffe79a';c.beginPath();c.ellipse(x,y-size,size*.17,size*.028,0,0,TAU);c.fill()
  }
  function hive(x,y,size){
   for(let i=0;i<6;i++){
    const k=i/5,r=size*(.5-.36*k*k);
    c.fillStyle=css(leaf,cap,.2+.1*(i%2));c.beginPath();c.ellipse(x,y-size*(.12+k*1.02),r,size*.15,0,0,TAU);c.fill();
    c.fillStyle=css(cap,0xffffff,.1,.28);c.beginPath();c.ellipse(x-r*.18,y-size*(.17+k*1.02),r*.64,size*.05,0,0,TAU);c.fill()
   }
   soft(x,y-size*.32,size*.55,0xffc24a,.5);
   c.fillStyle='#fff0b0';for(const [dx,dy] of [[0,.3],[-.2,.56],[.17,.62],[0,.86]]){
    c.beginPath();for(let j=0;j<6;j++)c.lineTo(x+dx*size+cos(j*PI/3)*size*.062,y-dy*size+sin(j*PI/3)*size*.062);c.fill()
   }
  }
  function castle(x,y,size){
   c.fillStyle=css(haze,leaf,.36);c.beginPath();c.moveTo(x-size*1.35,y);c.quadraticCurveTo(x-size*.3,y+size*1.5,x+size*.1,y+size*1.25);c.quadraticCurveTo(x+size*.6,y+size*.7,x+size*1.35,y);c.fill();
   c.fillStyle=css(grass,haze,.36);c.beginPath();c.ellipse(x,y,size*1.38,size*.17,0,0,TAU);c.fill();
   for(const [dx,tall,wide] of [[-.72,.85,.3],[.62,1.05,.32],[-.08,1.5,.42]]){
    c.fillStyle=css(petals,haze,.32);c.fillRect(x+(dx-wide/2)*size,y-tall*size,wide*size,tall*size);
    c.fillStyle=css(sky,haze,.24,.35);c.fillRect(x+(dx+wide*.12)*size,y-tall*size,wide*.38*size,tall*size);
    c.fillStyle=css(cap,haze,.28);c.beginPath();c.moveTo(x+(dx-wide*.68)*size,y-tall*size);c.lineTo(x+dx*size,y-(tall+.62)*size);c.lineTo(x+(dx+wide*.68)*size,y-tall*size);c.fill();
    c.fillStyle=css(sky,0x182048,.3);c.beginPath();c.arc(x+dx*size,y-tall*.62*size,wide*.17*size,0,TAU);c.fill()
   }
  }
  for(let i=0;i<34;i++)soft(rand()*w,rand()*ground,(5+rand()*22)*unit,0xfffbe0,night?.14:.2);
  return [canvas,c,rand]
 }
 // Battle sky, wide enough to slide a little as the camera follows a shot.
 const wide=n=>finishTexture(paint(n,1536,768,.84)[0]);
 // Lobby on a phone: the same scene upright, framed by trees.
 function tall(n){
  const [canvas,c,rand]=paint(n,768,1440,.52),[sky,haze,leaf,,cap]=palettes[n];
  const ground=c.createLinearGradient(0,770,0,1440);ground.addColorStop(0,css(leaf,haze,.5,.001).slice(0,7)+'00');ground.addColorStop(.35,css(leaf,0x133451,.4));ground.addColorStop(1,css(leaf,0x0b1a33,.72));
  c.fillStyle=ground;c.fillRect(0,770,768,670);
  if(region(n)!=='volcano')for(const side of [-1,1]){
   c.save();c.translate(side===1?0:768,0);c.scale(side,1);
   for(let j=0;j<4;j++){
    const x=rand()*120-70,y=430+rand()*161;
    c.strokeStyle=css(leaf,0x20122c,.35);c.lineWidth=12+rand()*20;c.lineCap='round';
    c.beginPath();c.moveTo(-58,930);c.quadraticCurveTo(x+56,640,x,y);c.stroke();
    for(let k=0;k<34;k++){
     const u=x+rand()*190-95,v=y+rand()*120-60,r=13+rand()*36,crown=[4,20].includes(n)||region(n)==='sky'?cap:leaf;
     c.fillStyle=css(crown,v<y-10?haze:0x14233f,.1+.34*rand());c.globalAlpha=.86;c.beginPath();c.arc(u,v,r,0,TAU);c.fill()
    }
    c.globalAlpha=1
   }
   c.restore()
  }
  return finishTexture(canvas)
 }

 // Soil that tiles every 14 m: wavy layers, stones, cracks and a few buried finds. Grey, so any clay tints it.
 const soilMap=(()=>{
  const size=512,[canvas,c]=painter(size,size),rand=V.seeded(4242);
  c.fillStyle='#b9b9b9';c.fillRect(0,0,size,size);
  // Whatever crosses an edge is drawn again on the other side.
  const tile=draw=>{for(const x of [-size,0,size])for(const y of [-size,0,size]){c.save();c.translate(x,y);draw();c.restore()}};
  for(let i=0;i<9;i++){
   const y=i*size/9+rand()*20,thick=12+rand()*24,a=(rand()-.5)*14,shade=rand()<.5?'rgba(40,30,40,.13)':'rgba(255,250,235,.15)',p=rand()*TAU;
   tile(()=>{c.fillStyle=shade;c.beginPath();for(let x=0;x<=size;x+=8)c.lineTo(x,y+a*sin(x/size*TAU+p)+5*sin(x/size*TAU*3+p));for(let x=size;x>=0;x-=8)c.lineTo(x,y+thick+a*sin(x/size*TAU+p)+4*sin(x/size*TAU*2+p));c.fill()})
  }
  for(let i=0;i<900;i++){c.fillStyle=rand()<.6?'rgba(30,20,30,.17)':'rgba(255,255,245,.22)';c.fillRect(rand()*size,rand()*size,1+rand()*2.6,1+rand()*2)}
  for(let i=0;i<30;i++){
   const x=rand()*size,y=rand()*size,r=4+rand()**2*17,turn=rand()*TAU,sides=6+floor(rand()*3),k=.62+.3*rand();
   tile(()=>{
    c.translate(x,y);c.rotate(turn);
    for(const [color,dy,s] of [['rgba(25,15,28,.34)',2.4,1.1],['#8f8b90',0,1],['rgba(255,255,255,.4)',-r*.19,.62]]){
     c.fillStyle=color;c.beginPath();for(let j=0;j<sides;j++)c.lineTo(cos(j*TAU/sides)*r*s,sin(j*TAU/sides)*r*k*s+dy);c.fill()
    }
   })
  }
  c.lineCap='round';
  for(let i=0;i<8;i++){
   const x=rand()*size,y=rand()*size,turn=rand()*TAU;
   tile(()=>{c.translate(x,y);c.rotate(turn);c.strokeStyle='rgba(30,18,30,.24)';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(15,5);c.lineTo(25,-4);c.lineTo(41,3);c.moveTo(25,-4);c.lineTo(31,-15);c.stroke()})
  }
  // A bone, a shell and a crystal.
  tile(()=>{c.translate(122,330);c.rotate(-.5);c.strokeStyle='#f4f1e8';c.fillStyle='#f4f1e8';c.lineWidth=7;c.beginPath();c.moveTo(-17,0);c.lineTo(17,0);c.stroke();for(const x of [-19,19])for(const y of [-5,5]){c.beginPath();c.arc(x,y,6,0,TAU);c.fill()}});
  tile(()=>{c.translate(382,140);c.strokeStyle='rgba(255,252,240,.75)';c.lineWidth=3;c.beginPath();for(let a=0;a<15;a+=.2)c.lineTo(cos(a)*a*1.1,sin(a)*a*1.1);c.stroke()});
  tile(()=>{c.translate(300,420);for(const [x,h,a] of [[-7,20,-.4],[0,29,0],[8,18,.42]]){c.save();c.translate(x,6);c.rotate(a);c.fillStyle='#ffffff';c.beginPath();c.moveTo(-5,0);c.lineTo(-5,-h+7);c.lineTo(0,-h);c.lineTo(5,-h+7);c.lineTo(5,0);c.fill();c.fillStyle='rgba(120,130,190,.4)';c.fillRect(0,-h+7,5,h-7);c.restore()}});
  return finishTexture(canvas,true)
 })();
 const grassMap=(()=>{
  const [canvas,c]=painter(256,128),rand=V.seeded(77);
  c.fillStyle='#dcdcdc';c.fillRect(0,0,256,128);
  for(let i=0;i<620;i++){
   const x=rand()*256,y=rand()*128,l=6+rand()*16,v=rand();
   for(const dx of [-256,0,256]){c.strokeStyle=v<.5?'rgba(20,50,20,.13)':'rgba(255,255,235,.3)';c.lineWidth=1+rand()*1.5;c.beginPath();c.moveTo(x+dx,y);c.lineTo(x+dx+(v-.5)*7,y-l);c.stroke()}
  }
  return finishTexture(canvas,true)
 })();

 // A cool light along silhouettes separates models from the background.
 function lit(m,strength=.55){
  m.onBeforeCompile=shader=>{
   shader.uniforms.rim=rim;
   shader.fragmentShader='uniform vec3 rim;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
    `{float edge=1.-clamp(dot(normal,geometryViewDir),0.,1.);outgoingLight+=rim*edge*edge*edge*(.3+.7*clamp(normal.y*.5+.6,0.,1.))*${strength.toFixed(2)};}\n#include <opaque_fragment>`)
  };
  m.customProgramCacheKey=()=>'lit'+strength;return m
 }
 const wave='.06*sin(at.x*1.7+clock*1.6)+.04*sin(at.x*3.9-clock*2.3)';
 // The cut soil: under the water line it is wet and catches moving light.
 const soil=new G.MeshPhongMaterial({map:soilMap,vertexColors:true,shininess:4,specular:0x0a0a0c});
 soil.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{clock,sea,deep,glow,heat});
  shader.vertexShader='varying vec2 at;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nat=position.xy;');
  shader.fragmentShader='varying vec2 at;uniform float clock,sea,heat;uniform vec3 deep,glow;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float line=sea+${wave},under=smoothstep(line+.04,line-.04,at.y),down=max(0.,line-at.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.5+deep*.34*dot(diffuseColor.rgb,vec3(1.)),under*.86);`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float band=1.-smoothstep(.0,.075,abs(at.y-line));
    vec2 q=at*.8;q+=.6*sin(q.yx*1.7+vec2(clock*.35,1.));q+=.32*sin(q.yx*3.3-clock*.28);
    float light=pow(1.-abs(sin(q.x*1.9+q.y*.7)*cos(q.y*1.8-q.x*.5)),9.)*exp(-down*.42)*under;
    vec2 r=at*.55;r+=.7*sin(r.yx*1.9+1.3);r+=.3*sin(r.yx*4.7);
    float vein=smoothstep(.16,.0,abs(sin(r.x*1.5+r.y*.8)*cos(r.y*1.3-r.x*.4)))*under*heat*(.62+.38*sin(clock*1.3+r.x*2.))*exp(-down*.12);
    totalEmissiveRadiance+=glow*(band*.8+light*.1*(1.-heat)+vein*.55);`)
 };
 const turf=new G.MeshPhongMaterial({map:grassMap,vertexColors:true,shininess:9,specular:0x121610});
 lit(turf,.25);
 const liquid=new G.MeshPhongMaterial({transparent:true,opacity:.84,shininess:90,specular:0xb5f1ff,side:G.DoubleSide,depthWrite:false});
 liquid.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{clock,sea,deep,glow,heat});
  shader.vertexShader='attribute float lift;varying vec2 at;uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nat=position.xy;transformed.y+=lift*(${wave});at=transformed.xy;`);
  shader.fragmentShader='varying vec2 at;uniform float clock,sea,heat;uniform vec3 deep,glow;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float down=max(0.,sea+.1-at.y);
    diffuseColor.rgb=mix(glow,deep,smoothstep(0.,2.6,down)*(1.-heat*.35));`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float foam=1.-smoothstep(.02,.16,down);
    vec2 q=at*vec2(.62,.95);q+=.55*sin(q.yx*1.5+vec2(clock*.5,1.7-clock*.2));q+=.3*sin(q.yx*2.9-clock*.45);
    float web=abs(sin(q.x*1.7+q.y*.6)*cos(q.y*1.6-q.x*.5)),glint=pow(1.-web,9.),cell=1.-smoothstep(.0,.55,web);
    totalEmissiveRadiance+=mix(vec3(1.)*foam*.5+glow*glint*.34*exp(-down*.12),glow*(.16+.95*cell+foam*.7),heat);`)
 };
 // Colours for the ground strip and the cut soil. dug is how much of the original ground a crater took.
 const clean=new G.Color(),burnt=new G.Color(),mix=new G.Color();
 const soilShade=[1.62,1.42,1.06,.62,.3],turfShade=[.78,.96,1.12,1.24,1.04,.62];
 function colour(mesh,top,land,origin){
  const attr=mesh.geometry.attributes.color,rows=top?6:5;
  land.forEach((y,i)=>{
   const dug=top?V.cap((origin[i]-y-.12)/.7,0,1):0;
   for(let j=0;j<rows;j++){
    mix.copy(clean);if(top)mix.lerp(burnt,dug);
    mix.multiplyScalar((top?turfShade:soilShade)[j]);attr.setXYZ(i*rows+j,mix.r,mix.g,mix.b)
   }
  });
  attr.needsUpdate=true
 }
 function dye(top,n){
  const [,,,grass,,,clay]=palettes[n];
  if(top){clean.set(grass);burnt.set(clay).lerp(mix.set(0x1b1018),.35)}else clean.set(clay)
 }
 function theme(n){
  const [sky,haze,,,,petals]=palettes[n],lava=V.stages[n].lava;
  rim.value.set(dark(n)?petals:haze).lerp(new G.Color(0xffffff),.3).multiplyScalar(dark(n)?.62:.72);
  deep.value.set(lava?0xa81a08:region(n)==='honey'?0x9a5a10:0x1668b4);
  glow.value.set(lava?0xffa52e:region(n)==='honey'?0xffc94a:[2,7,14,16,22,28].includes(n)?0x63f0e0:0x6fd6ff);
  if(!lava&&region(n)!=='honey')deep.value.lerp(new G.Color(sky),.25);
  heat.value=lava?1:0;liquid.opacity=lava?.97:region(n)==='honey'?.92:.84;liquid.specular.set(lava?0x30140a:0xb5f1ff)
 }
 return {palettes,region,air,dark,wide,tall,lit,soil,turf,liquid,colour,dye,theme,clock,sea,glow,heat}
}
