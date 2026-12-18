// The battle is deterministic. The next enemy action is always visible.
(function(root){
 const beasts=[
  ['Mosslo',0,'#72fda1','Briar rush','Terjang duri',120],
  ['Cindri',1,'#ff9965','Solar flare','Sembur surya',104],
  ['Nimbi',2,'#68eaff','Tidal whirl','Pusaran ombak',112],
  ['Vexel',2,'#6cfaff','Ion lance','Tombak ion',112],
  ['Kraggo',1,'#ff715b','Core quake','Gempa inti',124],
  ['Orbis',0,'#c0ff73','Prism ray','Sinar prisma',100]
 ].map(([name,element,color,en,id,hp],i)=>({name,element,color,en,id,hp,digital:i>=3}));
 const regions=[['Prism Falls','Air Terjun Prisma'],['Ember Ridge','Bukit Bara'],['Moon Garden','Taman Bulan'],['Neon Inlet','Teluk Neon'],['Solar Spire','Menara Surya'],['Star Summit','Puncak Bintang']];
 const initial=()=>({stage:0,pick:0,owned:[0,1,2],wins:0,cleared:0});
 function read(data){
  const p=initial();
  if(!data||!Array.isArray(data.owned))return p;
  for(const i of [3,4,5])if(data.owned.includes(i))p.owned.push(i);
  if(p.owned.includes(data.pick))p.pick=data.pick;
  if(Number.isInteger(data.cleared))p.cleared=Math.max(0,Math.min(6,data.cleared));
  if(Number.isInteger(data.stage)&&data.stage>=0&&data.stage<=Math.min(5,p.cleared))p.stage=data.stage;
  if(Number.isSafeInteger(data.wins)&&data.wins>0)p.wins=data.wins;
  return p
 }
 function fighter(i,hp,evolved=false){return {i,hp,max:hp,energy:1,evolved}}
 function create(p){
  const enemy=(p.pick<3?3:0)+[0,1,2,1,2,0][p.stage];
  return {stage:p.stage,round:1,outcome:'',you:fighter(p.pick,beasts[p.pick].hp),rival: fighter(enemy,beasts[enemy].hp-20+11*p.stage,p.stage>=3)}
 }
 function intent(s){
  const k=(s.round-1)%4;
  return {kind:['strike','burst','shield','strike'][k],power:[17,39,9,21][k]+s.stage*3}
 }
 function effect(s){
  const diff=(beasts[s.you.i].element-beasts[s.rival.i].element+3)%3;
  return [1,1.32,.85][diff]
 }
 function attacks(s){
  const a=s.you,def=intent(s).kind==='shield'?.42:1;
  const damage=n=>Math.round(n*def*(a.evolved?1.32:1));
  return [
   {damage:damage(23),gain:1},
   {damage:damage(43*effect(s)),gain:-2},
   {damage:0,gain:1,heal:8,guard:true},
   {damage:Math.round(a.evolved?65:47),gain:-3,evolve:true}
  ]
 }
 function act(s,id){
  const a=s.you,b=s.rival,m=attacks(s)[id],threat=intent(s);
  if(s.outcome||!Number.isInteger(id)||!m||a.energy+m.gain<0)return null;
  const event={id,threat,damage:Math.min(b.hp,m.damage),heal:Math.min(m.heal||0,a.max-a.hp),evolve:!!m.evolve&&!a.evolved,hit:0};
  a.energy=Math.min(3,a.energy+m.gain);a.hp+=event.heal;
  if(m.evolve)a.evolved=true;
  b.hp-=event.damage;
  if(!b.hp)s.outcome='win';
  else{
   event.hit=Math.min(a.hp,m.guard?Math.floor(threat.power*.15):threat.power);
   a.hp-=event.hit;
   if(!a.hp)s.outcome='loss';
   else s.round++
  }
  return event
 }
 function finish(p,s){
  if(s.outcome!=='win'||s.awarded)return false;
  s.awarded=true;p.wins++;p.cleared=Math.max(p.cleared,s.stage+1);
  const recruit=!p.owned.includes(s.rival.i);
  if(recruit)p.owned.push(s.rival.i);
  p.stage=(s.stage+1)%regions.length;return recruit
 }
 const api={beasts,regions,initial,create,read,intent,effect,attacks,act,finish};
 if(typeof module==='object')module.exports=api;else root.Wild=api
})(globalThis);
