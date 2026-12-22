// Shared by the browser and Worker. Fixed ticks let the server replay campaign wins.
(function(root){
 const cap=(x,a,b)=>Math.max(a,Math.min(x,b)),rad=Math.PI/180;
 // Ultimates occupy distinct replay ammo IDs, never regular ammo slots.
 const ULT=13,ultimates=[
  {unlock:0,damage:72,radius:5,color:0xffad24},
  {unlock:5,damage:88,radius:8,color:0xff455e,crater:8},
  {unlock:10,damage:100,radius:7,color:0x54ebff,calm:true,frost:true},
  {unlock:15,damage:108,radius:9,color:0x9dff49,crater:10},
  {unlock:20,damage:116,radius:8,color:0xc37bff,drain:30},
  {unlock:25,damage:49,radius:7,crater:2,color:0xffdd47,triple:true,calm:true},
  {unlock:30,damage:35,radius:6,crater:1.8,color:0x7fdcff,swarm:true,calm:true},
  {unlock:35,damage:122,radius:11,crater:11,color:0xffb52e,drain:45},
  {unlock:40,damage:152,radius:10,crater:11,color:0xff5a2b,calm:true}
 ];
 // The durian keeps ID 19, so ultimates from the seventh on sit after it.
 const DURIAN=19,tossTime=.45,MAGMA=23,ARROW=24;
 const ultType=n=>n<6?ULT+n:ULT+n+1;
 const isUlt=type=>type>=ULT&&type<=ultType(ultimates.length-1)&&type!==DURIAN;
 const specs=[
  {damage:38,radius:2.55,color:0xffdb36},
  {damage:19,radius:2.2,color:0xfe5883},
  {damage:50,radius:3.05,color:0x77efff},
  {damage:36,radius:2.8,color:0x91ff5b},
  {damage:54,radius:2.65,color:0xd694ff},
  {damage:62,radius:4.9,color:0xff6739},
  {damage:29,radius:3.4,color:0xffed91},
  {damage:54,radius:4.5,color:0xff6743,crater:4.4},
  {damage:78,radius:8,color:0xffac26,crater:8.3},
  {damage:65,radius:5,color:0x64eee4,crater:4.7},
  {damage:24,radius:3.5,color:0xfd82cc,crater:3.1},
  {damage:58,radius:10,color:0x98e740,crater:10},
  {damage:36,radius:4.6,color:0xffe6a8,crater:4.3},...ultimates.slice(0,6),
  {damage:68,radius:6.2,crater:5.7,color:0xb2e548},...ultimates.slice(6),
  {damage:74,radius:6.6,crater:6.8,color:0xff4b1f},
  {damage:96,radius:2.4,crater:2,color:0xfff06a,calm:true}
 ];
 // id, required stage clear, energy, ammo index, charges, armor points
 const items=[
  ['leaf',0,2,0,0,26],['berry',0,2,1,2],['frost',1,2,2,2],
  ['core',2,3],['sap',3,2,3,2],['steel',4,4,0,0,60],
  ['bolt',5,2,4,3],['meteor',6,4,5,2],['regen',7,3],
  ['sun',8,4,6,2],['crown',9,5,0,0,90],
  ['drill',10,3,9,2],['cluster',12,4,10,2],['boots',13,2],['quake',15,4,11,2],
  ['titan',16,6,0,0,125],['rockets',18,3,7,2],['amp',19,4],['bombs',21,4,8,2],
  ['leech',22,4],['nova',24,6,12,2],
  ['aegis',26,7,0,0,160],['spark',28,4],['heart',31,4],
  ['magma',33,5,MAGMA,2],['arrow',36,5,ARROW,2],['phoenix',38,6]
 ].map(([id,unlock,cost,shot=0,count=0,armor=0])=>({id,unlock,cost,shot,count,armor}));
 // Cosmetics have no impact on loadout cost or simulation.
 const wardrobe={
  hat:{cap:80,shroom:180,magic:310,viking:520},
  eyes:{round:60,shade:145,visor:260,star:420},
  mask:{ninja:90,fang:175,mech:275,oni:460},
  shirt:{sailor:100,jacket:210,royal:350,wings:780},
  pants:{denim:85,sunset:150,cosmic:240,lava:440}
 };
 const bosses={
  5:{id:'giant',name:'Bongo',hp:122,scale:1.85},
  10:{id:'wings',name:'Zizi',hp:150,scale:1.3},
  15:{id:'burrow',name:'Mochi',hp:185,scale:1.4},
  20:{id:'ghost',name:'Nyx',hp:220,scale:1.35},
  25:{id:'dash',name:'Turbo',hp:270,scale:1.5},
  30:{id:'shell',name:'Tanko',hp:290,scale:1.6},
  35:{id:'queen',name:'Vespa',hp:310,scale:1.45},
  40:{id:'magma',name:'Ragna',hp:380,scale:1.7}
 };
 function prize(arena,first){
  const coins=100+5*arena+(bosses[arena+1]?100:0);
  return first?coins:coins/5
 }
 const stages=[
  [1,66,0,52],[1,80,0,56],[1,100,10,60],[2,60,0,56],[1,68,0,60],
  [2,76,12,62],[3,56,0,64],[3,65,0,68],[3,70,25,68],
  [2,65,8,62],[3,72,20,68],[3,75,24,70],[4,58,0,70],[3,80,28,68],
  [2,75,15,72],[3,85,32,66],[4,68,20,72],[4,72,24,74],
  [3,92,45,70],[3,70,20,76],[4,80,28,72],[4,85,35,76],[4,88,42,78],[4,95,65,80],[3,85,32,80],
  // Cloud kingdom, honey nights, and a volcano with lava instead of water.
  [4,86,36,74],[4,92,40,76],[4,98,50,78],[4,104,55,80],[3,92,34,78],
  [4,104,55,76],[4,110,62,80],[4,114,66,82],[4,118,72,80],[4,88,30,82],
  [4,120,74,78],[4,124,80,82],[4,128,86,80],[4,132,92,84],[4,100,45,84]
 ].map(([enemies,hp,armor,width],i)=>({enemies,hp,armor,width,boss:bosses[i+1],wind:1+Math.min(i,13)*.072,lava:i>=35}));
 const samples=480,bedrock=-9;
 const capacity=cleared=>4+Math.min(6,cleared)+[11,14,17,20,23,27,29,32,34,37,39].filter(n=>n<=cleared).length;
 const terrainX=(s,i)=>s.width*(i/samples-.5);
 function terrain(n,x,width){
  const {sin,cos,exp}=Math;
  const hill=(c,w,h)=>h*exp(-(((x-c)/w)**2));
  const shelf=(c,w,h)=>h/(1+((x-c)/w)**6);
  const ripple=.25*sin(.7*x+n)+.12*cos(1.25*x);
  const side=x/(width*.5);
  switch(n){
   case 0:return .5*sin(x*.43)+hill(0,3.6,2.8);
   case 1:return 1.5*cos(x*.42)+.8*sin(x*.19)+hill(3,5,2);
   case 2:return ripple+hill(-4,3,4.8)+hill(8,3.8,2.3);
   case 3:return ripple+shelf(-9,4,2.4)+shelf(2,2,4.1)-hill(10,5,1.2);
   case 4:return 1.4*sin(.31*x)+hill(0,6,3)-hill(-13,4,1.6);
   case 5:return ripple+hill(-5,3,5)+hill(5,3,5)-hill(0,3,2);
   case 6:return ripple+1.6*cos(.52*x)+2.6*cos(.12*x);
   case 7:return ripple+hill(-7,4.2,5.1)-hill(0,5,3.4)+shelf(13,4.5,3);
   case 8:return ripple+shelf(0,8,2.3)+shelf(-5,2,2.7)+shelf(5,2,2.7);
   case 9:return ripple+side*3.5+hill(-4,3,5.4)+hill(15,5,2.6);
   case 10:return ripple+2.1*cos(x*.31)-shelf(0,9,2.4);
   case 11:return ripple+4.6*Math.abs(side)-hill(-5,4,2.7)+hill(3,2,3);
   case 12:return ripple+1.4*sin(x*.42)+hill(-11,3,5)+hill(7,2.4,4);
   case 13:return ripple+2.3*sin(.24*x)-side*3+hill(2,5,4);
   case 14:return ripple+shelf(-13,5,3)+shelf(0,4.7,6.3)+shelf(12,5,3);
   case 15:return ripple+2.1*cos(x*.38)+hill(-6,5,6)+hill(8,4,4);
   case 16:return ripple+side*4+shelf(-9,5,5)-hill(6,4,3);
   case 17:return ripple+Math.abs(4.2*sin(x*.25))+hill(0,2,6)-2;
   case 18:return ripple+hill(-12,4,5)-hill(-3,6,4)+shelf(9,6,4.1);
   case 19:return ripple+2.8*Math.sin(x*.29)+hill(0,4,5)+hill(-15,3,3);
   case 20:return ripple+shelf(2,3,6.8)-hill(-14,6,3.2)+shelf(15,6,3);
   case 21:return ripple+1.8*cos(.47*x)+3.2*cos(x*.17)+hill(-9,2.2,3);
   case 22:return ripple+hill(-7,4,6)+hill(6,4,6)-shelf(0,3,3)+1.1*cos(.5*x);
   case 24:return ripple+shelf(-16,5,3)-hill(-6,4,2)+hill(5,5,3.6)+shelf(22,8,2.5);
   case 25:return ripple+shelf(-20,7,3.6)+shelf(0,5,6)+shelf(20,8,3.6)-hill(-10,3,2);
   case 26:return ripple+2.6*sin(.22*x)+hill(6,4,4);
   case 27:return ripple+3*Math.abs(side)+hill(0,6,5.4)-hill(-12,4,2.5);
   case 28:return ripple+shelf(-6,3,5)+shelf(6,3,5)+1.4*cos(.35*x);
   case 29:return ripple+shelf(24,10,3.2)+hill(-2,5,6)-hill(10,4,2);
   case 30:return ripple+3*cos(.18*x)+hill(-3,2.5,3.6);
   case 31:return ripple-3*side+shelf(0,6,4.6)+hill(14,4,3);
   case 32:return ripple+2.2*sin(.36*x)+shelf(-14,5,3.4);
   case 33:return ripple+hill(-9,4,4.6)+hill(0,3,7)+hill(9,4,4.6);
   case 34:return ripple+shelf(0,14,2.8)+hill(0,3,4.2)+shelf(26,8,2.6);
   case 35:return ripple+4*Math.abs(sin(.16*x))+hill(4,3,4);
   // A cone with a crater in the middle.
   case 36:return ripple+hill(-3,9,7.4)-hill(-3,3,5);
   case 37:return ripple+4*side+shelf(-2,4,5)-hill(12,4,2.4);
   case 38:return ripple+2.4*cos(.26*x)+hill(0,3,6)-hill(-13,3,2);
   case 39:return ripple+hill(2,10,8.4)-hill(2,3.4,5.6)+shelf(28,8,2.6);
   default:return ripple+shelf(0,11,3.5)+shelf(-8,3,3.6)+shelf(8,3,3.6)+1.4*cos(x*.3)
  }
 }
 function loadout(gear,cleared){
  if(!Array.isArray(gear)||gear.length>items.length||new Set(gear).size!==gear.length)return null;
  const selected=items.filter(i=>gear.includes(i.id));
  const used=selected.reduce((n,i)=>n+i.cost,0);
  if(selected.length!==gear.length||selected.some(i=>i.unlock>cleared)||used>capacity(cleared)||
     selected.filter(i=>i.armor).length>1)return null;
  return {used,armor:selected.find(i=>i.armor)?.armor||0,selected}
 }
 const seeded=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // Version 5: lower ground with water below it, gentler enemies. Older versions replay unchanged.
 // Version 6: one volley digs at most DIG metres under a duel rival or a boss, so sinking them takes a few.
 // Bosses 1-5 have 30% more HP. Enemies after stage 25 sink in two volleys.
 // Version 7 (duels) has the same rules, with the items and arenas that came after stage 25.
 const rules=7,campaignRules=6,MARGIN=2.4,DIG=.85;
 // Lower, gentler hills, so a few craters reach the water.
 function lower(land){for(let i=0;i<=samples;i++)land[i]*=.6}
 // The last 4 m at each end slope into the water, so the waterline is always in view.
 function shores(s){
  for(let i=0;i<=samples;i++){
   const k=cap((Math.abs(terrainX(s,i))-(s.width/2-4))/4,0,1);
   if(k)s.land[i]+=(Math.min(s.land[i],s.sea-2.5)-s.land[i])*k*k
  }
 }
 // Whoever stands on ground dug below the water line sinks. Flying bosses stay aloft.
 // In the campaign only enemies sink: drowning is the player's weapon, never the CPU's.
 function drown(s,emit){
  if(s.sea==null)return;
  s.ants.forEach((a,i)=>{
   if(!a.hp||a.altitude||s.campaign&&!i||floor(s,a.x)>=s.sea)return;
   a.hp=0;a.armor=0;a.hidden=false;emit({kind:'drown',i,x:a.x,y:s.sea})
  })
 }
 const dry=(s,x)=>s.sea==null||floor(s,x)>=s.sea;
 function create(arena=0,duo=false,random=Math.random,gear=null,ult=0,version=gear!==null&&!duo?campaignRules:rules){
  const campaign=gear!==null&&!duo,stage=stages[arena],count=campaign?stage.enemies:1;
  const width=stage.width;
  const land=Array.from({length:samples+1},(_,i)=>terrain(arena,width*(i/samples-.5),width));
  if(version>=5)lower(land);
  const ants=Array.from({length:count+1},(_,i)=>{
   const boss=campaign&&i===count?stage.boss:null;
   // The first five bosses got tougher in version 6.
   const hp=boss?Math.round(boss.hp*(version>=6&&arena<25?1.3:1)):i&&campaign?stage.hp:100;
   const x=i?width*[[],[.30],[.18,.36],[.105,.25,.39],[.07,.18,.29,.4]][count][i-1]:-width*(.30+.018*(arena%4));
   const armor=campaign&&i===count?stage.armor:0;
   return {x,hp,max:hp,armor,look:{},mana:0,contacts:0,ult:Array.isArray(ult)?ult[i]:ult,boss,scale:boss?.scale||1,altitude:boss?.id==='wings'?4:0,angle:42,power:Math.round(54+.45*(width-52)),ammo:[Infinity,2,1,0,0,0,0,1,1,0,0,0,0],type:0}
  });
  if(gear!==null){
   for(const a of duo?ants:[ants[0]]){
    const chosen=Array.isArray(gear[0])?gear[ants.indexOf(a)]:gear;
    const kit=loadout(chosen,stages.length);
    a.armor=kit.armor;a.ammo=specs.slice(0,ULT).map((_,j)=>!j?Infinity:+(j===7||j===8));
    for(const i of kit.selected)if(i.shot)a.ammo[i.shot]=(a.ammo[i.shot]||0)+i.count;
    a.boots=chosen.includes('boots');a.leech=chosen.includes('leech');a.amp=chosen.includes('amp');
    a.boost=chosen.includes('core');a.regen=chosen.includes('regen');
    a.phoenix=chosen.includes('phoenix');
    if(chosen.includes('heart'))a.hp=a.max=130;
    if(chosen.includes('spark')){a.mana=50;a.contacts=1}
   }
  }
  for(const a of ants){a.armorType=a.armor;a.ammo[DURIAN]=2;if(a.boss?.id==='magma')a.ammo[5]=Infinity}
  const s={version,width,arena,duo,campaign,land,cover:[],turn:0,round:1,wind:0,phase:'aim',random,shots:[],time:0,ants,lastBot:0,history:[]};
  buildCover(s);
  if(version>=3)rigArena(s);
  s.decks=s.cover.filter(o=>o.kind==='deck');
  // Every ant starts the same depth above the water: a few direct craters below one sink it.
  if(version>=5){s.sea=Math.min(...ants.map(a=>floor(s,a.x)))-MARGIN;shores(s)}
  s.wind=wind(s);begin(s);return s
 }
 function wind(s){return Math.round((s.random()-.5)*26*(s.campaign?stages[s.arena].wind:1))/10}
 // A second collision layer leaves air below roofs and between sky islands.
 // Measurements are in the same metres as terrain, movement and shots.
 function buildCover(s){
  const add=(kind,x,y,w,h,hp=1,grounded=false)=>{
   s.cover.push({kind,x,y,w,h,hp,max:hp,grounded})
  };
  const prop=(kind,x,h,w,hp=1)=>add(kind,x,ground(s,x)+h/2,w,h,hp,true);
  const box=x=>prop('crate',x,2.65,2.65);
  const keg=x=>prop('barrel',x,2.55,1.82);
  const gem=(x,h=5)=>prop('crystal',x,h,2.5,2);
  const pencil=(x,h=6)=>prop('pencil',x,h,1.65);
  const island=(x,y,w)=>add('island',x,y,w,2.55,2);
  const cloud=(x,y,w)=>add('cloud',x,y,w,2.8,1);
  const stone=(x,h=6)=>prop('obsidian',x,h,2.7,3);
  const mushroom=(x,h,w=7)=>{
   prop('stem',x,h,1.65);
   add('cap',x,ground(s,x)+h,w,2.1);
  };
  function arch(x,y,w){
   // Individual keystones can be shot out to open a window.
   for(const side of [-1,1]){
    const px=x+side*(w/2-1),h=y-1-ground(s,px);
    if(h>0)add('pillar',px,y-1-h/2,2,h,2)
   }
   for(let j=-2;j<=2;j++)add('moss',x+j*w/5,y+.85-.22*j*j,w/5,2,1);
  }
  function bridge(left,top,n=5){
   const right=left+n*2;
   for(let i=0;i<=samples;i++){
    const x=terrainX(s,i),inside=Math.min(x-left,right-x);
    if(inside<=-2)continue;
    const blend=cap(1+inside/2,0,1);
    s.land[i]+=(top-s.land[i])*blend-5.8*cap(inside/.85,0,1);
   }
   for(let i=0;i<n;i++)add('deck',left+1+i*2,top-.46,2,.92);
  }
  switch(s.arena){
   case 0:arch(0,5.1,11);box(9);break;
   case 1:bridge(-14,1);pencil(0,6.5);keg(10);break;
   case 2:mushroom(-10,5);island(4,7.8,8);box(12);break;
   case 3:gem(-11,4);gem(-2,6);island(6,9,6);break;
   case 4:bridge(-13,1.5,6);mushroom(4,4.3);keg(14);break;
   case 5:arch(-3,8,14);keg(6);keg(9);break;
   case 6:mushroom(-14,6,8);mushroom(-3,4,6);pencil(11);break;
   case 7:arch(-6,9,16);gem(-5);gem(12,6);break;
   case 8:bridge(-17,1.6);box(-5);island(1,9,8);keg(12);break;
   case 9:pencil(-13,7);gem(-4);island(4,7,7);gem(15);break;
   case 10:bridge(-17,1,7);island(-8,8,9);keg(1);box(12);break;
   case 11:arch(-9,6.5,13);arch(5,8,14);break;
   case 12:box(-14);keg(-10);keg(-6);pencil(0,7);island(10,10,8);break;
   case 13:bridge(-16,3,6);mushroom(0,6);pencil(12);break;
   case 14:mushroom(-14,5);arch(-4,10,12);gem(9);break;
   case 15:island(-14,8,6);island(-4,10,9);island(5,7,6);box(-9);keg(11);break;
   case 16:arch(-9,8,14);bridge(0,1,5);box(16);break;
   case 17:bridge(-19,1,6);gem(-4);gem(1,7);island(9,9,11);break;
   case 18:pencil(-16);arch(-5,7,16);box(-9);keg(12);break;
   case 19:mushroom(-18,6,9);bridge(-14,2,5);mushroom(0,6);island(10,9,9);break;
   case 20:arch(-10,6,14);gem(1);keg(8);keg(10.6);break;
   case 21:bridge(-18,2,6);keg(-4);keg(-1);island(-3,10,10);pencil(9,7);break;
   case 22:island(-18,7,8);arch(-8,10,15);gem(-5);island(4,9,9);box(10);break;
   case 24:bridge(-13,2,6);island(-6,9,9);gem(1,5);keg(14);island(17,10,7);break;
   case 25:cloud(-14,8,9);cloud(2,10,10);gem(-5);box(10);break;
   case 26:arch(-8,9,14);cloud(9,11.5,8);keg(1);break;
   case 27:bridge(-19,1.5,6);cloud(-4,10,9);pencil(2,7);keg(10);break;
   case 28:mushroom(-14,6,8);cloud(0,11,12);mushroom(9,5);box(-5);break;
   case 29:cloud(-16,9,9);arch(-1,10,15);cloud(14,11,9);gem(6,6);break;
   case 30:bridge(-18,1.6,6);mushroom(-4,6,8);keg(1.2);keg(9);break;
   case 31:island(-15,8,8);box(-6);island(3,10,10);pencil(11,7);break;
   case 32:arch(-10,8,14);gem(0,7);bridge(4,1.2,5);keg(18);break;
   case 33:mushroom(-16,6,9);pencil(-4,8);island(7,9,9);box(11);break;
   case 34:bridge(-20,2,6);arch(-3,11,15);keg(-6);island(15,11,9);break;
   case 35:stone(-12);stone(0,7);keg(9.4);island(10,9,9);break;
   case 36:stone(-16,5);arch(-4,12,16);stone(8);keg(13);break;
   case 37:bridge(-18,2,6);stone(-4,8);island(5,10,9);gem(13,6);break;
   case 38:stone(-14);keg(-9);stone(-2,7);keg(3);stone(9);break;
   case 39:bridge(-22,2,6);stone(-6,7);keg(-1);arch(4,12,15);stone(10.5);break;
   case 23:bridge(-23,2,6);arch(-5,11,14);box(-8);keg(-4);island(-20,9,6);gem(18,5);break;
  }
  // Stepped combs leave a low tunnel, a high arc and individual breakable cells.
  // The amber centre detonates, so one precise hit can open a wider gap.
  function comb(x,y,dir,n){
   for(let i=0;i<n;i++){
    const col=Math.floor(i/2),row=i%2;
    add(i===1?'nectar':'wax',x+dir*col*2.16,y+(row+col*.5)*2.5,2.88,2.5)
   }
  }
  const side=s.arena%2&&s.arena!==5?1:-1;
  if(s.arena<3)comb(12,11,1,3);
  else{
   const level=Math.min(4,Math.floor(s.arena/5));
   comb(side*(9+s.arena%4),11+s.arena%3,-side,4+level);
   if(level){
    const x=-side*(12+level);
    island(x,10+s.arena%3,6+level);
    comb(x-side*1.5,12.6+s.arena%3,side,2+level);
   }
   if(level>=2){
    // Stagger the upper ledges above the two lower gates.
    island(side*(s.arena%3-1)*3,18+(s.arena%2)*2,4+level);
    if(level>=3)comb(-side*2,22,side,level);
   }
  }
 }
 // A breakable cell supports each pod. Only the fruit itself blocks shots.
 // Store the support index, so copies used by the CPU never reference live props.
 function rigArena(s){
  let count=0;
  for(const [anchor,o] of s.cover.entries()){
   if(o.kind==='cap'&&s.arena>=4)o.spring=true;
   if(o.kind!=='wax'||s.cover[anchor+1]?.kind!=='nectar')continue;
   const x=o.x,y=o.y-o.h/2-2.1;
   if(y-ground(s,x)<4||s.cover.some(c=>Math.abs(c.x-x)<c.w/2+.83&&Math.abs(c.y-y)<c.h/2+.85))continue;
   const kind=(s.arena+count)%2?'icicle':'cherry';
   s.cover.push({kind,x,y,w:1.58,h:1.7,hp:1,max:1,anchor,slot:count++})
  }
 }
 function floor(s,x){
  let y=ground(s,x);
  for(const o of s.decks)if(o.hp&&Math.abs(x-o.x)<=o.w/2)y=Math.max(y,o.y+o.h/2);
  return y
 }
 // Shots, camera, radar and character models must agree on the boss position.
 function baseY(s,a){return floor(s,a.x)+a.altitude}
 function burrowed(a){return a.hidden&&a.boss.id==='burrow'}
 function bodyY(s,a){return baseY(s,a)+a.scale*(burrowed(a)?.46:.87)}
 function bossTurn(s,emit){
  const a=s.ants.at(-1);
  if(!a.boss||!a.hp)return;
  const id=a.boss.id;
  // Tanko grows a new shell, and Vespa brings back one fallen guard. Frost skips both.
  if(id==='shell'&&s.round%3===0&&!a.chilled){a.armor=Math.min(70,a.armor+35);a.armorType=90;emit({kind:'shield',i:s.ants.length-1})}
  if(id==='queen'&&s.round%4===0&&!a.chilled){
   const i=s.ants.findIndex((b,j)=>j&&b!==a&&!b.hp&&dry(s,b.x)&&s.ants.every(c=>!c.hp||Math.abs(c.x-b.x)>=2.8));
   if(i>0){Object.assign(s.ants[i],{hp:Math.round(s.ants[i].max/2),chilled:false});emit({kind:'revive',i})}
  }
  a.hidden=(id==='burrow'||id==='ghost')&&s.round%3===2&&!a.chilled;
  if(id==='wings')a.altitude=s.round%3===1&&!a.chilled||!dry(s,a.x)?4:0;
  if(id==='dash'&&s.round%2===0&&!a.chilled){
   const [lo,hi]=limits(s,s.ants.length-1);
   const dir=s.round%4===2?-1:1;
   const step=d=>cap(a.x+d*6,lo,hi);
   const to=Math.abs(step(dir)-a.x)<2?step(-dir):step(dir);
   a.x=dry(s,to)?to:[step(-dir),step(dir)].find(x=>dry(s,x)&&Math.abs(x-a.x)>=2)??a.x
  }
 }
 function coverAt(s,x,y){
  for(const o of s.cover){
   if(!o.hp)continue;
   const u=Math.abs(x-o.x)*2/o.w,v=(y-o.y)*2/o.h;
   if(u>1||Math.abs(v)>1)continue;
   if((o.anchor!=null||o.kind==='cap'||o.kind==='island'||o.kind==='cloud')&&u*u+v*v>1)continue;
   if((o.kind==='wax'||o.kind==='nectar')&&2*u+Math.abs(v)>2)continue;
   if(o.kind==='crystal'&&u>Math.min(1,(1-v)*1.32))continue;
   if(o.kind==='pencil'&&u>(1-v)*o.h/2.8)continue;
   return o
  }
 }
 function ground(s,x){
  const p=cap((x/s.width+.5)*samples,0,samples-.00001),j=Math.floor(p);
  return s.land[j]+(p-j)*(s.land[j+1]-s.land[j])
 }
 // A step is 25 cm. Total travel consumes energy, but only the final displacement
 // changes combat. Replays store that integer relative to the start of the turn.
 function limits(s,i){
  let lo=-s.width/2+1.5,hi=-lo;
  for(let j=0;j<s.ants.length;j++){
   if(i===j||!s.ants[j].hp)continue;
   if(j<i)lo=Math.max(lo,s.ants[j].x+2.8);
   else hi=Math.min(hi,s.ants[j].x-2.8)
  }
  const x=s.ants[i].x;
  for(const o of s.cover){
   if(!o.hp||o.kind==='deck')continue;
   const edge=o.x+Math.sign(x-o.x)*(o.w/2+.85),base=floor(s,edge);
   if(o.y-o.h/2>=base+2.45||o.y+o.h/2<=base)continue;
   if(o.x<x)lo=Math.max(lo,Math.min(x,edge));
   else hi=Math.min(hi,Math.max(x,edge))
  }
  return [lo,hi]
 }
 function begin(s){
  const a=s.ants[s.turn];
  s.startX=a.x;s.steps=0;s.fuel=a.boots?36:24;s.budget=s.fuel;
 }
 function walk(s,dir){
  if(s.phase!=='aim'||!s.fuel||(dir!==-1&&dir!==1))return false;
  const [lo,hi]=limits(s,s.turn),x=s.startX+(s.steps+dir)/4;
  if(x<lo||x>hi||!dry(s,x))return false;
  s.ants[s.turn].x=x;s.steps+=dir;s.fuel--;return true
 }
 function steerBot(s){
  const a=s.ants[s.turn],[lo,hi]=limits(s,s.turn);
  let best=-Infinity,to=a.x;
  for(let j=-12;j<=12;j++){
   const x=a.x+j*.25;
   if(x<lo||x>hi||!dry(s,x))continue;
   const v=floor(s,x)-.05*Math.abs(j)-.055*(x-s.ants[0].x)+.4*Math.sin(s.round*.77+j*.35);
   if(v>best){best=v;to=x}
  }
  a.x=to
 }
 function launch(s,a,angle=a.angle,power=a.power,type=a.type){
  const theta=angle*rad,dx=Math.cos(theta)*(s.turn?-1:1),dy=Math.sin(theta);
  const base=baseY(s,a)+1.02*a.scale,v=5+.225*power;
  let length=1.16*a.scale;
  for(let r=.2;r<length;r+=.1)if(coverAt(s,a.x+dx*r,base+dy*r)){length=r;break}
  const x0=a.x+dx*length,y0=base+dy*length;
  return {x0,y0,x:x0,y:y0,vx:v*dx,vy:v*dy,t:0,type,chilled:a.chilled}
 }
 function at(s,p,t,wind=s.wind){
  const boost=[7,12].includes(p.type)?Math.min(t,.85):0;
  const drift=p.type===4||specs[p.type].calm?0:wind*(boost?.28:1);
  return {x:p.x0+p.vx*t+drift*t*t/2+Math.sign(p.vx)*5*boost*(t-boost/2),y:p.y0+p.vy*t-5*t*t}
 }
 // Draw between simulation ticks. Keep the model, camera and trail on one clock.
 function visualShot(s,p,remainder){
  if(p.done)return p;
  const t=Math.max(0,p.t-1/60+remainder);
  return {...p,...at(s,p,t),t}
 }
 function hit(s,x,y){
  if(y<=ground(s,x)||coverAt(s,x,y))return true;
  for(let i=s.turn?0:1;i<(s.turn?1:s.ants.length);i++){
   const a=s.ants[i];
   const r=.87*a.scale;
   if(a.hp&&Math.abs(x-a.x)<r&&Math.hypot(x-a.x,y-baseY(s,a)-a.scale*(burrowed(a)?.46:1))<r)return true
  }
  return false
 }
 // Soft rounds can ricochet once from the top of a spring mushroom.
 function rebound(s,p,x,y,t){
  if(p.bounced||p.pod||p.type>3||p.vy-10*t>=0)return;
  const cap=coverAt(s,x,y);
  if(!cap?.spring||y<cap.y)return;
  const lift=cap.y+cap.h/2+.04;
  return {...p,x,x0:x,y:lift,y0:lift,t:0,bounced:true,
   vx:(p.vx+s.wind*t)*.88,vy:Math.min(14,6+(10*t-p.vy)*.44)}
 }
 // Aim assistance stops short of the first estimated contact in still air.
 // Only simulation and AI prediction use the actual wind.
 function guide(s,p){
  for(let j=1;j<=840;j++){
   const t=j/120,q=at(s,p,t,0);
   if(Math.abs(q.x)>s.width/2||hit(s,q.x,q.y)||p.type===10&&t>.1&&p.vy<=10*t)
    return {until:t*.8,obstacle:coverAt(s,q.x,q.y),bounce:!!rebound(s,p,q.x,q.y,t)}
  }
  return {until:7*.8}
 }
 function predict(s,p){
  let q;
  for(let i=1;i<=840;i++){
   q=at(s,p,i/120);
   if(Math.abs(q.x)>s.width/2)break;
   if(hit(s,q.x,q.y)){
    const next=rebound(s,p,q.x,q.y,i/120);
    if(next)return predict(s,next);
    break
   }
  }
  return q
 }
 // One roll per turn, including multi-shot volleys. Guards never inherit boss odds.
 function botAccuracy(s){
  if(s.campaign&&s.version>=5){
   // Never two damaging volleys in a row, and never better than a coin flip.
   if(s.botStreak>=1)return 0;
   if(s.ants[s.turn].boss)return .5;
   return s.arena<8?.3:s.arena<16?.4:.5
  }
  if(s.campaign&&s.version>=4){
   // Share the streak across guards and bosses, including armor damage.
   if(s.botStreak>=2)return 0;
   if(s.ants[s.turn].boss)return s.arena<10?.60:s.arena<20?.65:.70;
   return s.arena<8?.30:s.arena<16?.40:.50
  }
  // Preserve the original aim for matches already started on older clients.
  if(s.ants[s.turn].boss)return s.arena<10?.8:s.arena<20?.85:.9;
  return s.arena<8?.5:s.arena<16?.6:.7
 }
 // Check planned misses against real splash, falling terrain, secondary berries
 // and chain blasts without advancing the match or consuming any random numbers.
 function wouldHurtPlayer(s,aim){
  const cover=s.cover.map(o=>({...o}));
  const test={...s,cover,decks:cover.filter(o=>o.kind==='deck'),land:s.land.slice(),
   ants:s.ants.map(a=>({...a})),manaGain:0};
  Object.assign(test.ants[test.turn],aim);
  release(test);
  while(test.phase==='flight')step(test,1/60);
  const before=s.ants[0],after=test.ants[0];
  return after.hp<before.hp||after.armor<before.armor||after.chilled&&!before.chilled
 }
 function bot(s){
  const a=s.ants[s.turn],other=s.ants[0],accuracy=botAccuracy(s);
  const rage=a.boss?.id==='magma'&&a.hp<=a.max/2&&s.round%2===0&&!a.chilled;
  // Below half health, Ragna throws meteors every other round.
  const type=rage?5:s.campaign?(s.arena>3&&s.round%4===0&&a.ammo[1]?1:0):s.round===3?2:s.round%2===0&&a.ammo[1]?1:0;
  const roll=s.random(),miss=roll>=accuracy;
  // The part of the roll above the threshold picks a short or long miss.
  // Account for the outer berries and prefer a landing inside the arena.
  const fraction=(roll-accuracy)/(1-accuracy);
  const gap=(type===1?6:rage?7:3.7)+3*Math.abs(fraction*2-1);
  const side=fraction<.5||other.x-gap < -s.width/2+1?1:-1;
  const target=miss?other.x+side*gap:other.x;
  const y=floor(s,target)+(miss?0:.87),options=[];
  for(let angle=30;angle<=74;angle+=4){
   const p=launch(s,a,angle,50,type);
   const dy=p.y0-y,dx=p.x0-target,ratio=Math.tan(rad*angle);
   const t=Math.sqrt((dy+dx*ratio)/(5-s.wind*ratio/2));
   if(!Number.isFinite(t)||!t)continue;
   const power=cap(Math.round(((dx+s.wind*t*t/2)/t/Math.cos(rad*angle)-5)/.225),10,100);
   const q=predict(s,launch(s,a,angle,power,type));
   const err=Math.hypot(q.x-target,q.y-y)+s.random()*.65;
   options.push({aim:{angle,power,type},err})
  }
  options.sort((l,r)=>l.err-r.err);
  const best=options[0]?.aim||{angle:48,power:55,type};
  if(!miss)return best;
  // Try alternative arcs when a wall, barrel or close opponent spoils a miss.
  const alternatives=options.slice(0,3).map(o=>o.aim);
  for(const delta of [-12,12,-25,25])alternatives.push({...best,power:cap(best.power+delta,10,100)});
  const fallback={angle:78,power:10,type};
  if(s.campaign&&s.version>=4){
   // A short lob can still hurt a player near the shooter. Check it too,
   // and try going over the player if nearby terrain traps low shots.
   alternatives.push(fallback,{angle:52,power:100,type},{angle:30,power:100,type},{angle:72,power:95,type})
  }
  return alternatives.find(aim=>!wouldHurtPlayer(s,aim))||fallback
 }
 function ready(a){return a.mana>=100&&a.contacts>=2}
 function canShoot(a,type){
  if(isUlt(type))return type===ultType(a.ult)&&ready(a);
  return !!a.ammo[type]
 }
 function shotInput(s){
  const a=s.ants[s.turn];
  return [a.angle,a.power,a.type,s.steps]
 }
 function fire(s){
  if(s.phase!=='aim'&&s.phase!=='bot')return false;
  const a=s.ants[s.turn];
  if(!canShoot(a,a.type))return false;
  if(s.campaign&&!s.turn)s.history.push(shotInput(s));
  s.manaGain=0;
  if(s.campaign&&s.turn)s.botHit=false;
  if(isUlt(a.type)){a.mana=0;a.contacts=0}
  else if(a.type)a.ammo[a.type]--;
  if(isUlt(a.type)||a.type===DURIAN){
   s.phase='awaken';s.time=0
  }else release(s);
  return true
 }
 function release(s){
  const a=s.ants[s.turn];
  if(s.version>=6)for(const b of s.ants)b.footing=ground(s,b.x);
  const spread=a.type===1?[-2,0,2]:a.type===6?[-4,0,4]:specs[a.type].triple?[-1,0,1]:specs[a.type].swarm?[-4,-2,0,2,4]:a.type===12?[-5,0,5]:[0];
  s.shots=spread.map(offset=>launch(s,a,a.angle,cap(a.power+offset,10,100)));
  a.chilled=false;s.phase='flight';s.time=0
 }
 function impact(s,p,emit){
  const spec=specs[p.type],x=p.x,y=p.y,shooter=s.ants[s.turn],hits=[];
  const radius=spec.radius;
  const obstacle=coverAt(s,x,y),broken=[],chain=[];
  // Fragments chip nearby cover. Direct heavy hits smash even stone.
  for(const o of s.cover){
   if(!o.hp)continue;
   const dx=Math.max(0,Math.abs(o.x-x)-o.w/2),dy=Math.max(0,Math.abs(o.y-y)-o.h/2);
   if(o!==obstacle&&dx*dx+dy*dy>(radius*(p.chain?1:.65))**2)continue;
   o.hp=Math.max(0,o.hp-(spec.damage>=50||p.type===11?2:1));
   if(!o.hp){
    broken.push(o);
    if(o.kind==='barrel'||o.kind==='nectar')chain.push(o)
   }
  }
  for(const o of s.cover){
   if(o.anchor==null||!o.hp||s.cover[o.anchor].hp)continue;
   o.hp=0;broken.push(o)
  }
  for(const o of broken){
   if(o.anchor==null)continue;
   const vx=cap((o.x-x)*.65+(p.vx||0)*.065,-2.5,2.5);
   const drop={pod:o.kind,slot:o.slot,type:o.kind==='icicle'?2:5,t:0,x:o.x,x0:o.x,y:o.y,y0:o.y,
    vx,vy:-.85,chain:true};
   s.shots.push(drop);emit({kind:'drop',pod:o.kind,x:o.x,y:o.y})
  }
  let damage=0,blocked=0;
  const enemyPower=s.version>=5?(stages[s.arena].boss?(s.arena<25?.4:.5)+.01*s.arena:.38+Math.min(15,s.arena)*.02+Math.max(0,s.arena-24)*.02):
   stages[s.arena].boss ? .55+.014*s.arena : .53+Math.min(15,s.arena)*.032;
  s.ants.forEach((a,i)=>{
   if(Boolean(s.turn)===Boolean(i)||!a.hp)return;
   const dist=Math.hypot(a.x-x,bodyY(s,a)-y);
   if(dist>=radius+.87*(a.scale-1))return;
   const force=Math.round(spec.damage*(1-Math.max(0,dist-.87*a.scale)/radius)*(shooter.boost?1.25:1)*(shooter.amp&&p.type?1.24:1)*(p.chilled?.6:1)*
    (burrowed(a)?.75:1)*(s.campaign&&s.turn?enemyPower:1));
   const shield=Math.min(a.armor,force),loss=Math.min(a.hp,force-shield);
   if(a.hidden&&force)a.hidden=false;
   a.armor-=shield;a.hp-=loss;blocked+=shield;damage+=loss;
   if(!a.hp&&a.phoenix){a.phoenix=false;a.hp=40;emit({kind:'revive',i})}
   // Bosses are too heavy to be knocked off their ground.
   if(!(a.boss&&s.version>=6))a.x=cap(a.x+Math.sign(a.x-x)*loss*.023,...limits(s,i));
   if((p.type===2||spec.frost)&&a.hp)a.chilled=true;
   hits.push(i)
  });
  if(s.campaign&&s.turn&&(damage||blocked))s.botHit=true;
  for(const stem of broken)if(stem.kind==='stem'){
   const hat=s.cover.find(o=>o.hp&&o.kind==='cap'&&o.x===stem.x);
   if(hat){hat.hp=0;broken.push(hat)}
  }
  // One charge per volley. Fragments and chains can upgrade a terrain hit to an enemy hit.
  if(!isUlt(shooter.type))s.manaGain=Math.max(s.manaGain,hits.length?50:25);
  const healed=Math.min(shooter.max-shooter.hp,(hits.length?(p.type===3?24:spec.drain||0):0)+(shooter.leech?Math.round(damage*.19):0));
  shooter.hp+=healed;
  const r=(spec.crater||spec.radius*.87);
  const base=Math.min(ground(s,x),y),above=obstacle||hits.some(j=>s.ants[j].altitude);
  // A blast never digs below the water right under the shooter's own team, nor under the campaign player.
  const own=s.sea==null?[]:s.ants.filter((a,i)=>a.hp&&(Boolean(i)===Boolean(s.turn)||s.campaign&&!i));
  // From version 6 a mound is left under a duel rival, a boss, and every enemy after stage 25.
  const held=s.version<6||s.campaign&&s.turn?[]:s.ants.filter((a,i)=>Boolean(i)!==Boolean(s.turn)&&(!s.campaign||a.hp&&(a.boss||s.arena>=25)));
  for(let i=0;i<s.land.length;i++){
   const gap=above?Math.max(0,y-s.land[i]):0;
   const dx=gap?Math.hypot(terrainX(s,i)-x,gap)/r:(terrainX(s,i)-x)/r;
   if(Math.abs(dx)>=1)continue;
   // Campaign enemies dig shallow craters, so they rarely sink the player.
   const depth=r*(p.type===11?.45:p.type===9?1.5:.83)*(1-dx*dx)**1.35*(s.version>=5&&s.campaign&&s.turn?.4:1);
   // Excavate from the surface, including hits on helmets. Smooth the rim.
   const surface=s.land[i];
   s.land[i]=Math.max(bedrock,Math.min(surface,surface-depth+Math.min(0,base-surface)*(1-dx*dx)));
   if(s.land[i]<s.sea&&own.some(a=>Math.abs(a.x-terrainX(s,i))<1.2))s.land[i]=Math.min(surface,s.sea+.02);
   for(const a of held){
    // It slopes away beyond a step on either side.
    const keep=a.footing-(s.campaign&&!a.boss?1.3:DIG)-1.6*Math.max(0,Math.abs(terrainX(s,i)-a.x)-1.2);
    if(s.land[i]<keep)s.land[i]=Math.min(surface,keep)
   }
  }
  for(const o of s.cover)if(o.hp&&o.grounded)o.y=ground(s,o.x)+o.h/2;
  emit({kind:'burst',x,y,pod:p.pod,radius,damage,blocked,hits,healed,type:p.type,obstacle,broken,chain:!!p.chain});
  for(const o of chain)impact(s,{x:o.x,y:o.y,type:5,chain:true},emit)
 }
 function defeated(s){return !s.ants[0].hp||s.ants.slice(1).every(a=>!a.hp)}
 function step(s,dt,emit=()=>{}){
  if(s.phase==='end')return;
  s.time+=dt;
  if(s.phase==='awaken'){
   if(s.time>=(s.ants[s.turn].type===DURIAN?tossTime:.85)){release(s);emit({kind:'fire'})}
  }else if(s.phase==='walk'){
   const k=Math.min(1,s.time/s.duration);
   s.ants[s.turn].x=s.startX+s.steps*k/4;
   if(k===1){s.phase='aim';fire(s);emit({kind:s.phase==='awaken'?'awaken':'fire'})}
  }else if(s.phase==='bot'){
   const a=s.ants[s.turn],k=Math.min(1,dt*5);
   for(const prop of ['angle','power'])a[prop]+=(s.plan[prop]-a[prop])*k;
   if(s.time>1.35){Object.assign(a,s.plan);fire(s);emit({kind:'fire'})}
  }else if(s.phase==='flight'){
   for(let p of s.shots){
    if(p.done)continue;
    const steps=Math.ceil(dt*120);
    for(let j=0;j<steps;j++){
     p.t+=dt/steps;Object.assign(p,at(s,p,p.t));
     if(Math.abs(p.x)>s.width/2||p.t>7){p.done=true;emit({kind:'out',pod:p.pod});break}
     if(p.type===10&&!p.fragment&&p.t>.1&&p.vy<=10*p.t&&!hit(s,p.x,p.y)){
      for(let k=-2;k<=2;k++){
       s.shots.push({...p,x0:p.x,y0:p.y,vx:p.vx+k*2.35,vy:-.35*Math.abs(k),fragment:true,t:0})
      }
      p.done=true;emit({kind:'split',x:p.x,y:p.y});break
     }
     if(hit(s,p.x,p.y)){
      const next=rebound(s,p,p.x,p.y,p.t);
      if(next){
       emit({kind:'bounce',x:p.x,y:p.y});
       Object.assign(p,next);continue
      }
      p.done=true;impact(s,p,emit);break
     }
    }
   }
   if(s.shots.every(p=>p.done)){
    const a=s.ants[s.turn];
    // Count the complete volley once, after all fragments and pods land.
    if(s.campaign&&s.turn)s.botStreak=s.botHit?(s.botStreak||0)+1:0;
    drown(s,emit);
    if(s.manaGain){
     a.mana=Math.min(100,a.mana+s.manaGain);a.contacts=Math.min(2,a.contacts+1);
     emit({kind:'mana',gain:s.manaGain})
    }
    s.phase='settle';s.time=0
   }
  }else if(s.phase==='settle'&&s.time>(defeated(s)?1.68:1.05)){
   s.shots=[];s.time=0;
   // The side still standing wins, also when a player sinks on their own turn.
   if(defeated(s)){s.turn=s.ants[0].hp?0:s.turn||1;s.phase='end';emit({kind:'win'});return}
   if(s.turn){s.turn=0;s.round++;s.wind=wind(s);bossTurn(s,emit)}
   else{
    do{s.lastBot=s.lastBot%(s.ants.length-1)+1}while(!s.ants[s.lastBot].hp);
    s.turn=s.lastBot
   }
   const a=s.ants[s.turn];if(!a.ammo[a.type])a.type=0;
   if(a.regen)a.hp=Math.min(a.max,a.hp+9);
   s.phase=s.turn&&!s.duo?'bot':'aim';
   if(s.phase==='bot'){
    if(a.boss)a.hidden=false;
    if(!a.boss||!['giant','dash','shell','magma'].includes(a.boss.id))steerBot(s);
    s.plan=bot(s)
   }
   begin(s);
   emit({kind:'turn'})
  }
 }
 function move(s,input,animate=false){
  if(!Array.isArray(input)||![3,4].includes(input.length)||!input.every(Number.isInteger))return false;
  const [angle,power,type,steps=0]=input,a=s.ants[s.turn];
  if(angle<15||angle>78||power<10||power>100||!canShoot(a,type)||s.phase!=='aim'||Math.abs(steps)>s.budget)return false;
  const x=s.startX+steps/4,[lo,hi]=limits(s,s.turn);
  if(x<lo||x>hi)return false;
  for(let k=1;k<=Math.abs(steps);k++)if(!dry(s,s.startX+Math.sign(steps)*k/4))return false;
  Object.assign(a,{angle,power,type});s.steps=steps;
  if(animate&&steps&&a.x!==x){
   s.phase='walk';s.time=0;s.duration=Math.abs(steps)*.042;return true
  }
  a.x=x;return fire(s)
 }
 function duel(game){
  const s=create(game.stage,true,seeded(game.seed),game.kits,game.ults||0,game.rules??rules);
  s.ants.forEach((a,i)=>a.look=game.looks?.[i]||{});
  for(const input of game.moves){
   if(!move(s,input))throw Error('Invalid room input');
   while(!['end','aim'].includes(s.phase))step(s,1/60)
  }
  return s
 }
 function replay(arena,gear,seed,moves,ult=0,version=campaignRules,watch){
  if(!Array.isArray(moves)||!moves.length||moves.length>64)return false;
  const s=create(arena,false,seeded(seed),gear,ult,version);
  for(const input of moves){
   if(!move(s,input))return false;
   while(s.phase!=='aim'&&s.phase!=='end')step(s,1/60,watch)
  }
  return s.phase==='end'&&s.turn===0
 }
 // Reactions players can send in an online duel, by index.
 const emotes=['👋','😂','😎','👍','🔥','😱','😭','😡'];
 const api={rules,campaignRules,emotes,ULT,ultType,MAGMA,ARROW,ultimates,ready,baseY,bodyY,wardrobe,prize,isUlt,DURIAN,tossTime,visualShot,shotInput,ground,coverAt,samples,bedrock,terrainX,walk,limits,create,duel,move,floor,specs,cap,launch,at,hit,guide,predict,fire,step,bot,botAccuracy,stages,loadout,capacity,items,defeated,replay,seeded};
 root.Volley=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api
})(globalThis);
