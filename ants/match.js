// Shared by the browser and Worker. Fixed ticks let the server replay campaign wins.
(function(root){
 const cap=(x,a,b)=>Math.max(a,Math.min(x,b)),rad=Math.PI/180;
 const specs=[
  {damage:38,radius:2.55,color:0xffdb36},
  {damage:19,radius:2.2,color:0xfe5883},
  {damage:50,radius:3.05,color:0x77efff},
  {damage:36,radius:2.8,color:0x91ff5b},
  {damage:54,radius:2.65,color:0xd694ff},
  {damage:62,radius:4.9,color:0xff6739},
  {damage:29,radius:3.4,color:0xffed91}
 ];
 // id, required stage clear, energy, ammo index, charges, armor points
 const items=[
  ['leaf',0,2,0,0,26],['berry',0,2,1,2],['frost',1,2,2,2],
  ['core',2,3],['sap',3,2,3,2],['steel',4,4,0,0,60],
  ['bolt',5,2,4,3],['meteor',6,4,5,2],['regen',7,3],
  ['sun',8,4,6,2],['crown',9,5,0,0,90]
 ].map(([id,unlock,cost,shot=0,count=0,armor=0])=>({id,unlock,cost,shot,count,armor}));
 const stages=[
  [1,66,0],[1,80,0],[1,100,10],[2,60,0],[2,68,0],
  [2,76,12],[3,56,0],[3,65,0],[3,70,25]
 ].map(([enemies,hp,armor],i)=>({enemies,hp,armor,wind:1+i*.095}));
 const capacity=cleared=>4+Math.min(6,cleared);
 function loadout(gear,cleared){
  if(!Array.isArray(gear)||gear.length>items.length||new Set(gear).size!==gear.length)return null;
  const selected=items.filter(i=>gear.includes(i.id));
  const used=selected.reduce((n,i)=>n+i.cost,0);
  if(selected.length!==gear.length||selected.some(i=>i.unlock>cleared)||used>capacity(cleared)||
     selected.filter(i=>i.armor).length>1)return null;
  return {used,armor:selected.find(i=>i.armor)?.armor||0,selected}
 }
 const seeded=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function create(arena=0,duo=false,random=Math.random,gear=null){
  const campaign=gear!==null&&!duo,stage=stages[arena],count=campaign?stage.enemies:1;
  const land=Array.from({length:241},(_,i)=>{
   const x=(i-120)/10;
   return Math.max(-1.65,[.26*Math.sin(x*1.32)+1.6*Math.exp(-x*x*.53),
    1.4*Math.cos(x*.85)+.62*Math.sin(x*.33),
    .38*Math.sin(x*2)+3.1*Math.exp(-((x+1)**2)*.29),
    .51*Math.cos(x*1.4)+1.95*Math.exp(-((x-1)**2)*.63),
    .8*Math.sin(x*.66)+1.7*Math.exp(-((x+3)**2)*.34),
    .48*Math.cos(x*1.35)+2.35*Math.exp(-x*x*.18),
    .9*Math.sin(x*1.18)+1.15*Math.cos(x*.43),
    .43*Math.cos(2*x)+2.75*Math.exp(-((x+2)**2)*.34),
    .68*Math.sin(x*1.25)+2.4*Math.exp(-x*x*.28)+.7*Math.cos(1.9*x)][arena])
  });
  const ants=Array.from({length:count+1},(_,i)=>{
   const hp=i&&campaign?stage.hp:100;
   const x=i?[[],[6.8],[3.45,7.65],[2.1,5,7.95]][count][i-1]:-6.8;
   const armor=campaign&&i===count?stage.armor:0;
   return {x,hp,max:hp,armor,angle:42,power:54,ammo:[Infinity,2,1,0,0,0,0],type:0}
  });
  if(gear!==null){
   for(const a of duo?ants:[ants[0]]){
    const chosen=Array.isArray(gear[0])?gear[ants.indexOf(a)]:gear;
    const kit=loadout(chosen,stages.length);
    a.armor=kit.armor;a.ammo=[Infinity,0,0,0,0,0,0];
    for(const i of kit.selected)if(i.shot)a.ammo[i.shot]=i.count;
    a.boost=chosen.includes('core');a.regen=chosen.includes('regen')
   }
  }
  for(const a of ants)a.armorType=a.armor;
  const s={arena,duo,campaign,land,turn:0,round:1,wind:0,phase:'aim',random,shots:[],time:0,ants,lastBot:0,history:[]};
  s.wind=wind(s);return s
 }
 function wind(s){return Math.round((s.random()-.5)*26*(s.campaign?stages[s.arena].wind:1))/10}
 function floor(s,x){
  const p=cap(120+x*10,0,239.999),j=Math.floor(p);
  return s.land[j]+(p-j)*(s.land[j+1]-s.land[j])
 }
 function launch(s,a,angle=a.angle,power=a.power,type=a.type){
  const theta=angle*rad,dx=Math.cos(theta)*(s.turn?-1:1),dy=Math.sin(theta);
  const x0=a.x+dx*1.16,y0=floor(s,a.x)+1.02+dy*1.16,v=5+.112*power;
  return {x0,y0,x:x0,y:y0,vx:v*dx,vy:v*dy,t:0,type,chilled:a.chilled}
 }
 function at(s,p,t){
  return {x:p.x0+p.vx*t+(p.type===4?0:s.wind*t*t/2),y:p.y0+p.vy*t-5*t*t}
 }
 function hit(s,x,y){
  if(y<=floor(s,x))return true;
  for(let i=s.turn?0:1;i<(s.turn?1:s.ants.length);i++){
   const a=s.ants[i];
   if(a.hp&&Math.abs(x-a.x)<.87&&Math.hypot(x-a.x,y-floor(s,a.x)-1)<.87)return true
  }
  return false
 }
 function predict(s,p){
  let q;
  for(let i=1;i<=270;i++){
   q=at(s,p,i/60);
   if(Math.abs(q.x)>11||hit(s,q.x,q.y))break
  }
  return q
 }
 function bot(s){
  const a=s.ants[s.turn],other=s.ants[0];
  let aim,best=Infinity;
  // Solve a high and a low trajectory for each candidate elevation, then check obstacles.
  for(let angle=30;angle<=74;angle+=4){
   const p=launch(s,a,angle,50,0);
   const dy=p.y0-floor(s,other.x)-1,dx=p.x0-other.x,ratio=Math.tan(rad*angle);
   const t=Math.sqrt((dy+dx*ratio)/(5-s.wind*ratio/2));
   if(!Number.isFinite(t))continue;
   const power=cap(Math.round(((dx+s.wind*t*t/2)/t/Math.cos(rad*angle)-5)/.112),10,100);
   const q=predict(s,launch(s,a,angle,power,0));
   const err=Math.hypot(q.x-other.x,q.y-floor(s,other.x)-.87)+s.random()*.48;
   if(err<best){best=err;aim={angle,power}}
  }
  aim??={angle:48,power:55};
  const spread=s.campaign?Math.max(4,14-.7*s.arena-s.round*.55):Math.max(3.5,11-s.round*1.25);
  aim.power=cap(aim.power+(s.random()*2-1)*spread,10,100);
  aim.type=s.campaign?(s.arena>3&&s.round%4===0&&a.ammo[1]?1:0):s.round===3?2:s.round%2===0&&a.ammo[1]?1:0;
  return aim
 }
 function fire(s){
  if(s.phase!=='aim'&&s.phase!=='bot')return false;
  const a=s.ants[s.turn];
  if(!a.ammo[a.type])return false;
  if(s.campaign&&!s.turn)s.history.push([a.angle,a.power,a.type]);
  if(a.type)a.ammo[a.type]--;
  const spread=a.type===1?[-4,0,4]:a.type===6?[-7,0,7]:[0];
  s.shots=spread.map(offset=>launch(s,a,a.angle,cap(a.power+offset,10,100)));
  a.chilled=false;s.phase='flight';s.time=0;return true
 }
 function impact(s,p,emit){
  const spec=specs[p.type],x=p.x,y=p.y,shooter=s.ants[s.turn],hits=[];
  let damage=0,blocked=0;
  s.ants.forEach((a,i)=>{
   if(Boolean(s.turn)===Boolean(i)||!a.hp)return;
   const dist=Math.hypot(a.x-x,floor(s,a.x)+.87-y);
   if(dist>=spec.radius)return;
   const force=Math.round(spec.damage*(1-Math.max(0,dist-.87)/spec.radius)*(shooter.boost?1.25:1)*(p.chilled?.6:1)*
    (s.campaign&&s.turn?.53+s.arena*.032:1));
   const shield=Math.min(a.armor,force),loss=Math.min(a.hp,force-shield);
   a.armor-=shield;a.hp-=loss;blocked+=shield;damage+=loss;
   a.x=cap(a.x+Math.sign(a.x-x)*loss*.012,i?(s.ants.length>2?1:4.4):-8.5,i?8.5:-4.4);
   if(p.type===2&&a.hp)a.chilled=true;
   hits.push(i)
  });
  const healed=p.type===3&&hits.length?Math.min(24,shooter.max-shooter.hp):0;
  shooter.hp+=healed;
  const r=spec.radius*.61;
  for(let i=0;i<s.land.length;i++){
   const dx=i/10-12-x;
   if(Math.abs(dx)<r)s.land[i]=Math.max(-1.65,Math.min(s.land[i],y-Math.sqrt(r*r-dx*dx)))
  }
  emit({kind:'burst',x,y,damage,blocked,hits,healed,type:p.type})
 }
 function defeated(s){return !s.ants[0].hp||s.ants.slice(1).every(a=>!a.hp)}
 function step(s,dt,emit=()=>{}){
  if(s.phase==='end')return;
  s.time+=dt;
  if(s.phase==='bot'){
   const a=s.ants[s.turn],k=Math.min(1,dt*5);
   for(const prop of ['angle','power'])a[prop]+=(s.plan[prop]-a[prop])*k;
   if(s.time>1.35){Object.assign(a,s.plan);fire(s);emit({kind:'fire'})}
  }else if(s.phase==='flight'){
   for(let p of s.shots){
    if(p.done)continue;
    const steps=Math.ceil(dt*120);
    for(let j=0;j<steps;j++){
     p.t+=dt/steps;Object.assign(p,at(s,p,p.t));
     if(Math.abs(p.x)>11||p.t>4.5){p.done=true;emit({kind:'out'});break}
     if(hit(s,p.x,p.y)){p.done=true;impact(s,p,emit);break}
    }
   }
   if(s.shots.every(p=>p.done)){s.phase='settle';s.time=0}
  }else if(s.phase==='settle'&&s.time>1.05){
   s.shots=[];s.time=0;
   if(defeated(s)){s.phase='end';emit({kind:'win'});return}
   if(s.turn){s.turn=0;s.round++;s.wind=wind(s)}
   else{
    do{s.lastBot=s.lastBot%(s.ants.length-1)+1}while(!s.ants[s.lastBot].hp);
    s.turn=s.lastBot
   }
   const a=s.ants[s.turn];if(!a.ammo[a.type])a.type=0;
   if(a.regen)a.hp=Math.min(a.max,a.hp+9);
   s.phase=s.turn&&!s.duo?'bot':'aim';
   if(s.phase==='bot')s.plan=bot(s);
   emit({kind:'turn'})
  }
 }
 function move(s,input){
  if(!Array.isArray(input)||input.length!==3||!input.every(Number.isInteger))return false;
  const [angle,power,type]=input;
  if(angle<15||angle>78||power<10||power>100||type<0||type>=specs.length||s.phase!=='aim')return false;
  Object.assign(s.ants[s.turn],{angle,power,type});
  return fire(s)
 }
 function duel(game){
  const s=create(game.stage,true,seeded(game.seed),game.kits);
  for(const input of game.moves){
   if(!move(s,input))throw Error('Invalid room input');
   while(!['end','aim'].includes(s.phase))step(s,1/60)
  }
  return s
 }
 function replay(arena,gear,seed,moves){
  if(!Array.isArray(moves)||!moves.length||moves.length>64)return false;
  const s=create(arena,false,seeded(seed),gear);
  for(const input of moves){
   if(!move(s,input))return false;
   while(s.phase!=='aim'&&s.phase!=='end')step(s,1/60)
  }
  return s.phase==='end'&&s.turn===0
 }
 const api={create,duel,move,floor,specs,cap,launch,at,hit,predict,fire,step,bot,stages,loadout,capacity,items,defeated,replay,seeded};
 root.Volley=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api
})(globalThis);
