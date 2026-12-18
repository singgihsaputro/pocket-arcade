// The preview, computer opponent and live shots all sample the same flight.
(function(root){
 const cap=(x,a,b)=>Math.max(a,Math.min(x,b)),rad=Math.PI/180;
 const specs=[
  {damage:38,radius:2.55,color:0xffdb36},
  {damage:19,radius:2.2,color:0xfe5883},
  {damage:50,radius:3.05,color:0x77efff}
 ];
 function create(arena=0,duo=false,random=Math.random){
  let land=Array.from({length:241},(_,i)=>{
   const x=(i-120)/10;
   return Math.max(-1.65,[.26*Math.sin(x*1.32)+1.6*Math.exp(-x*x*.53),
    1.4*Math.cos(x*.85)+.62*Math.sin(x*.33),
    .38*Math.sin(x*2)+3.1*Math.exp(-((x+1)**2)*.29)][arena])
  });
  const s={arena,duo,land,turn:0,round:1,wind:0,phase:'aim',random,shots:[],time:0,
   ants:[-1,1].map(side=>({x:side*6.8,hp:100,angle:42,power:54,ammo:[Infinity,2,1],type:0}))};
  s.wind=wind(s);return s
 }
 function wind(s){return Math.round((s.random()-.5)*26)/10}
 function floor(s,x){
  const p=cap(120+x*10,0,239.999),j=Math.floor(p);
  return s.land[j]+(p-j)*(s.land[j+1]-s.land[j])
 }
 function launch(s,a,angle=a.angle,power=a.power,type=a.type){
  const theta=angle*rad,dx=Math.cos(theta)*(s.turn?-1:1),dy=Math.sin(theta);
  const x0=a.x+dx*1.16,y0=floor(s,a.x)+1.02+dy*1.16,v=5+.112*power;
  return {x0,y0,x:x0,y:y0,vx:v*dx,vy:v*dy,t:0,type,path:[]}
 }
 function at(s,p,t){
  return {x:p.x0+p.vx*t+s.wind*t*t/2,y:p.y0+p.vy*t-5*t*t}
 }
 function hit(s,x,y){
  const target=s.ants[1-s.turn];
  return y<=floor(s,x)||Math.hypot(x-target.x,y-floor(s,target.x)-1)<.87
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
  const a=s.ants[1],other=s.ants[0];
  let aim,best=Infinity;
  for(let angle=29;angle<=72;angle+=4)for(let power=19;power<=100;power+=2){
   let q=predict(s,launch(s,a,angle,power));
   let err=Math.hypot(q.x-other.x,q.y-floor(s,other.x)-.87)+s.random()*.48;
   if(err<best){best=err;aim={angle,power}}
  }
  const spread=Math.max(3.5,11-s.round*1.25);
  aim.power=cap(aim.power+(s.random()*2-1)*spread,10,100);
  aim.type=s.round===3?2:s.round%2===0&&a.ammo[1]?1:0;
  return aim
 }
 function fire(s){
  if(s.phase!=='aim'&&s.phase!=='bot')return false;
  let a=s.ants[s.turn];
  if(!a.ammo[a.type])return false;
  if(a.type)a.ammo[a.type]--;
  s.shots=(a.type===1?[-4,0,4]:[0]).map(offset=>launch(s,a,a.angle,cap(a.power+offset,10,100)));
  s.phase='flight';s.time=0;return true
 }
 function impact(s,p,emit){
  const spec=specs[p.type],x=p.x,y=p.y;
  let damage=0;
  const victim=s.ants[1-s.turn],dist=Math.hypot(victim.x-x,floor(s,victim.x)+.87-y);
  if(dist<spec.radius){
   damage=Math.min(victim.hp,Math.round(spec.damage*(1-Math.max(0,dist-.87)/spec.radius)));
   victim.hp-=damage;
   victim.x=cap(victim.x+Math.sign(victim.x-x)*damage*.013,s.turn?-8.5:4.4,s.turn?-4.4:8.5)
  }
  const r=spec.radius*.61;
  for(let i=0;i<s.land.length;i++){
   const dx=i/10-12-x;
   if(Math.abs(dx)<r)s.land[i]=Math.max(-1.65,Math.min(s.land[i],y-Math.sqrt(r*r-dx*dx)))
  }
  emit({kind:'burst',x,y,damage,type:p.type})
 }
 function step(s,dt,emit=()=>{}){
  if(s.phase==='end')return;
  s.time+=dt;
  if(s.phase==='bot'){
   const a=s.ants[1],k=Math.min(1,dt*5);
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
   if(!s.ants[1-s.turn].hp){s.phase='end';emit({kind:'win'});return}
   s.turn=1-s.turn;
   if(!s.turn){s.round++;s.wind=wind(s)}
   const a=s.ants[s.turn];if(!a.ammo[a.type])a.type=0;
   s.phase=s.turn&&!s.duo?'bot':'aim';
   if(s.phase==='bot')s.plan=bot(s);
   emit({kind:'turn'})
  }
 }
 const api={create,floor,specs,cap,launch,at,predict,fire,step,bot};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.Volley=api
})(globalThis);
