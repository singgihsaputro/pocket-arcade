// Deterministic win paths, legal boards, AI matches, local multiplayer.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let seed=9021;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const context=vm.createContext({console,Math:math,sfx(){},assert});
for(const [,file] of read('index.html').matchAll(/script defer src="([^"]+)"/g)){
 if(!file.endsWith('play.js'))vm.runInContext(read(file),context)
}
vm.runInContext(`{
assert.equal(new Set(games.map(g=>g.id)).size,games.length);
let g,s;
function play(name){g=games.find(a=>a.name===name);s=g.init()}
function go(frames=1,keys={}){for(let i=0;i<frames&&!s.over;i++)g.update(s,1/60,keys)}
function key(k){g.press(s,k)}
function press(i){s.i=i;g.choose(s,i)}
function pass(){assert(s.win&&s.over,g.name);console.log('WIN',g.name,s.score)}
play('Turbo Bay');go(90);assert(s.score>4);go(10,{a:true});assert(s.boost<1);
play('River Hop');for(let i=0;i<5;i++){
 for(let log of s.logs){log.v=0;log.x=0}
 for(let j=0;j<6;j++){key('up');go(15)}
}pass();
play('Sky Fins');assert(!s.go);key('a');go(12);assert(s.z<0);go(150);assert(s.over);
play('Moon Dock');for(let i=0;i<5;i++){s.z=3.54;s.x=s.goal;s.vz=1;go(2)}pass();
play('Peak Stack');for(let i=0;i<25;i++){s.phase=0;key('a')}pass();
play('Glow Rally');for(let i=0;i<5;i++){s.delay=0;s.z=-5.26;s.vz=-6;go()}pass();
for(let r=0;r<25;r++){
 play('Gem Twist');assert.equal(g.match(s.cells).size,0);let pair=g.legal(s);assert(pair);pair.forEach(press);go(180);assert(s.score>=45&&s.moves===19);
 play('Glow Grid');s.proof.forEach(press);assert(s.win);
 play('Link Lab');for(let i=0;i<25&&!s.win;i++)for(let j=0;j<3&&!s.win&&s.goal[i]!==s.cells[i];j++)press(i);
 assert(s.win)
}
console.log('PASS • 25 seeds each for swaps, switches and circuit generation');
play('Box Bot');
for(let seq of ['uuu','ruuudddlluuu','rullurdruu','uuurdulld','urruuldduulullddrudrdruu']){
 let level=s.level;for(let a of seq)key(compass.find(b=>b[0]===a));assert.equal(s.level,level+1)
}pass();
play('Echo Pop');for(let i=0;i<10;i++){go(470);assert(!s.playback);for(let j of [...s.seq])press(j)}pass();
play('Prism Rain');s.cols[2]=[1,1];s.pair=[1,1];key('down');assert.equal(s.total,4);
play('Tiny Putt');s.power=8.3;key('a');go(150);assert.equal(s.hole,1);
play('Hoop Arc');
for(let i=0;i<10;i++){
 let time=(s.dy+sqrt(s.dy*s.dy-24*(s.z-s.gz)))/12;
 s.dx=(s.gx-s.x)/time;key('a');go(170)
}pass();
play('Roll Club');for(let i=0;i<10&&!s.over;i++){key('a');go(105)}assert(s.over&&s.score>0);
play('Goal Rush');for(let i=0;i<20;i++){s.x=s.target;go(1);let end=s.saved;for(let j=0;j<140&&!s.over&&s.saved===end;j++)go()}pass();
play('Pond Cast');s.fish[0].x=0;s.fish[0].v=0;key('a');go(40);assert(s.score>0);
play('Wave Ride');s.gates[0].x=s.x;go(34);assert(s.passed>0);
play('Cloud Cat');for(let i=0;i<2400&&!s.over;i++){s.tx=s.clouds.find(c=>c.num===s.top+1)?.x;go()}pass();
play('Orbit Dash');for(let i=0;i<12;i++){
 s.angle=Math.atan2(s.gz-s.cz,s.gx-s.cx);go(1);key('a');go(55)
}pass();
play('Bloom Box');for(let r=0;r<2;r++){for(let i=0;i<9;i++)press(i);go(53);for(let i=0;i<9;i++)press(i);go(106);for(let i=0;i<9;i++)press(i)}pass();
play('Beat Bots');for(let n of s.notes){while(s.age<n.at&&!s.over)go();key(['left','up','down','right'][n.lane])}go(38);pass();
for(let run=0;run<12;run++){
 play('Ice Slide');for(let r=0;r<6;r++)for(let k of s.solution){key(k);go(18)}assert(s.win);
 play('Maze Moon');for(let j=0;j<3;j++){
  for(let goal of [...s.gems,80]){
   if(s.level!==j)break;
   const paths=new Map([[s.i,[]]]);
   for(let [at,trail] of paths)for(let k of compass){
    let next=g.move(at,k);if(s.open.has(next)&&!paths.has(next))paths.set(next,[...trail,k])
   }
   assert(paths.has(goal));for(let k of paths.get(goal)){key(k);go(11);if(s.level!==j)break}
  }
 }assert(s.win)
}
console.log('PASS • 72 slide islands and 36 maze levels solved');
for(let cart of games.filter(a=>a.category==='Strategi')){
 for(let i=0;i<12;i++){
  play(cart.name);
  for(let n=0;n<105&&!s.over;n++){
   if(s.think){go(45);continue}
   if(g.id==='fluxfour')press(pick(range(7,k=>k).filter(k=>!s.cells[k])));
   else if(g.id==='reefflip')press(pick(g.moves(s,1)));
   else if(g.id==='lastgem')key('a');
   else if(g.id==='dottown')press(pick(range(24,k=>k).filter(k=>!s.edges[k])));
   else press(pick(g.options(s,1)))
  }
  assert(s.over&&s.verdict&&Number.isFinite(s.score),g.name)
 }
 console.log('PASS • 12 complete CPU matches',cart.name)
}
play('Flash Duo');for(let i=0;i<5;i++){go(72);s.wait=-.1;key('left')}assert(s.over&&s.points[0]===5);
play('Air Court');for(let i=0;i<5;i++){s.delay=0;s.x=6.58;s.vx=6;s.z=0;go(2)}assert(s.over&&s.points[0]===5);
play('Jump Jam');for(let i=0;i<10;i++){s.z=3.21;s.checked=false;s.runners[1].h=1.4;s.runners[1].v=1;go()}assert(s.over&&s.points[1]===10);
play('Lucky Roll');for(let i=0;i<130&&!s.over;i++){key('left');go(32);if(s.pot)key('a')}assert(s.over&&s.score>=30);
play('Ring Stop');for(let i=0;i<5;i++){s.targets=[0,2];key('left');key('a');go(65)}assert(s.over&&s.points[0]===5);
play('Twin Lift');for(let i=0;i<8;i++){s.offset=-1.14;s.gap=0;s.p[1].z=0;s.p[0].z=3;go()}assert(s.over&&s.points[1]===8);
console.log('PASS • all two-player win conditions');
play('Balap Karung');for(let f=0;f<2600&&!s.over;f++){if(abs(s.power-2.54)<1.1)key('a');go()}pass();
play('Congklak Kilat');
for(let n=0;n<160&&!s.over;n++){
 if(s.side===1&&!s.hand){s.i=pick(g.valid(s,1));key('a')}
 go(75);assert.equal(s.hand+s.cells.reduce((a,b)=>a+b,0),56)
}
assert(s.over&&s.verdict);console.log('PASS • Congklak seed conservation and game end');
play('Bola Bekel');
for(let n=0;n<12&&!s.over;n++){
 key('a');for(let j=0;j<s.round;j++)key('a');go(112);key('a')
}pass();
play('Adu Egrang');for(let f=0;f<1820&&!s.over;f++){
 let error=s.lean+s.v*.49;go(1,{left:error>.025,right:error<-.025})
}pass();
play('Layang Biru');for(let j=0;j<16&&!s.over;j++){s.x=s.gx;s.z=s.gz;s.safe=1;go()}pass();
play('Main Engklek');while(!s.over){key(['left','a','right'][s.order[s.pos][1]]);go(8)}pass();
}`,context,{timeout:40000});
