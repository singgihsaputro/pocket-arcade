// The computer opponent for quick match. When nobody else has joined within a minute, the Worker seats
// it as the guest of an ordinary room. It has a loadout about as strong as the player's, takes a few
// seconds per turn, and its aim starts loose and tightens with each shot. The Worker fires for it,
// so its shots pass the same checks and are replayed like any other player's.
import '../ants/match.js';
const V=globalThis.Volley;
const pick=list=>list[Math.floor(Math.random()*list.length)];
const shuffled=list=>list.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(([,v])=>v);
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());

export function player(host){
 const target=Math.max(4,V.loadout(host.gear,host.cleared)?.used||0);
 let gear=[];
 for(const {id} of shuffled(V.items)){
  const next=V.loadout([...gear,id],host.cleared);
  if(next&&next.used<=target)gear.push(id)
 }
 const look={};
 for(const [slot,options] of Object.entries(V.wardrobe))if(Math.random()<.4)look[slot]=pick(Object.keys(options));
 return {gear,look,ult:pick(V.ultimates.flatMap((u,i)=>u.unlock<=host.cleared?[i]:[]))}
}
export const profile=()=>({skill:.95+Math.random()*.6,at:0});

function choose(a,shots){
 if(V.ready(a)&&Math.random()<.85)return V.ULT+a.ult;
 const special=a.ammo.flatMap((n,type)=>type&&n?[type]:[]);
 // The first shots mostly find the range with plain seeds.
 return special.length&&Math.random()<(shots?.6:.25)?pick(special):0
}
function aim(s,type,x){
 const a=s.ants[s.turn],foe=s.ants[0],direct=Math.abs(x-foe.x)<.9;
 const y=direct?V.bodyY(s,foe):V.floor(s,x);
 let best={err:Infinity,angle:48,power:55};
 for(let angle=30;angle<=74;angle+=4){
  const tan=Math.tan(angle*Math.PI/180),wind=V.ultimates[type-V.ULT]?.calm||type===4?0:s.wind*([7,12].includes(type)?.28:1);
  const p=V.launch(s,a,angle,50,type),dx=p.x0-x,t=Math.sqrt((p.y0-y+dx*tan)/(5-wind*tan/2));
  if(!(t>0))continue;
  const power=Math.round(V.cap(((dx+wind*t*t/2)/t/Math.cos(angle*Math.PI/180)-5)/.225,10,100));
  const q=V.predict(s,V.launch(s,a,angle,power,type));
  // A little noise so equal arcs are not always resolved the same way.
  const err=Math.hypot(q.x-x,q.y-y)+Math.random()*.8;
  if(err<best.err)best={err,angle,power}
 }
 return best
}
// An input for the room's own move check: [angle, power, ammo, quarter-metre steps].
export function shoot(s,{skill},shots){
 const a=s.ants[s.turn],type=choose(a,shots),home=a.x;
 const spread=Math.max(1.3,5.2*.72**shots)*skill;
 const x=V.cap(s.ants[0].x+gauss()*spread,-s.width/2+1,s.width/2-1);
 let steps=Math.random()<.35?Math.round((Math.random()*2-1)*s.budget):0;
 const [lo,hi]=V.limits(s,s.turn);
 for(let k=1;k<=Math.abs(steps);k++){
  const at=home+Math.sign(steps)*k/4;
  if(at<lo||at>hi||s.sea!=null&&V.floor(s,at)<s.sea){steps=Math.sign(steps)*(k-1);break}
 }
 a.x=home+steps/4;
 const {angle,power}=aim(s,type,x);
 a.x=home;
 return [angle,power,type,steps||0]
}
// How a volley ended, to react to it: the damage dealt, and whether the duel is over.
export function outcome(s){
 let damage=0;
 while(!['aim','end'].includes(s.phase))V.step(s,1/60,e=>{if(e.kind==='burst')damage+=e.damage+e.blocked;if(e.kind==='drown')damage+=99});
 return {damage,over:s.phase==='end'}
}
const id=face=>V.emotes.indexOf(face);
const answers={'👋':'👋👍','😂':'😡😂','😎':'😱😡','👍':'👍😎','🔥':'🔥😎','😱':'😎😂','😭':'😂👍','😡':'😂😎'};
export const greet=()=>Math.random()<.6?id('👋'):-1;
export const answer=n=>Math.random()<.7?id(pick([...answers[V.emotes[n]]])):-1;
export const gloat=()=>Math.random()<.4?id(pick([...'😎🔥😂'])):-1;
export const wince=()=>Math.random()<.4?id(pick([...'😱😭😡👍'])):-1;
