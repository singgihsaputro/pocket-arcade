// Exercise complete games through public controls, with deterministic spawns.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
const data=new Map(),math=Object.create(Math);
let seed=79;
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const ctx=vm.createContext({Math:math,sfx(){},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,String(v))}});
for(const [,file] of read('index.html').matchAll(/script defer src="([^"]+)"/g)){
 if(!file.endsWith('play.js'))vm.runInContext(read(file),ctx)
}
const legends=vm.runInContext("games.filter(g=>g.category==='Legenda')",ctx);
assert.equal(legends.length,6);
let g,s;
function start(id){g=legends.find(c=>c.id===id);s=g.init()}
function key(k){g.press(s,k)}
function tick(held={}){g.update(s,1/60,held)}
function until(test,max=300){
 for(let n=0;n<max&&!s.over&&!test();n++)tick();
 assert(test(),g.name+' timed out')
}
function win(){
 assert(s.over&&s.win&&s.score>0,g.name+' '+g.stats(s));
 console.log('WIN',g.name,s.score);
}
start('rimbagem');
for(let i=0;i<6;i++){
 g.tapAt(s,...s.wild[i]);until(()=>s.focus===i);
 until(()=>Math.abs(4.35*Math.sin(s.clock*(2.5+.32*s.found))-s.goal)<.7);
 key('a')
}
win();start('rimbagem');assert.equal(s.book,63);assert.equal(s.found,0);
key('b');assert(s.album&&g.message(s).includes('Pijar'));key('left');
assert(g.message(s).includes('Momo'));g.render(s,0,1.88);
key('b');assert(!s.album);
start('fluxhatch');
for(const action of [1,0,1,2,1,0,1,2,1]){
 while(s.i!==action&&!s.over)key('right');
 key('a')
}
win();
start('dewacre');
const plot=i=>g.tapAt(s,i%4*2.24-4.56,Math.floor(i/4)*2.37-1.9);
const sleep=()=>g.tapAt(s,5,-2);
key('b');
for(let i=0;i<3;i++){plot(i);plot(i)}
assert.equal(s.day,2);
for(let i=0;i<3;i++)plot(i);
sleep();assert.equal(s.day,3);
key('b');
for(let i=0;i<3;i++){plot(i);plot(i)}
assert.equal(s.day,4);
for(let d=4;d<=5;d++){for(let i=0;i<3;i++)plot(i);sleep()}
for(let i=0;i<3;i++)plot(i);
win();start('dewacre');for(let i=0;i<9;i++)sleep();assert(s.over&&!s.win);
start('titanring');
let blasts=0;
for(let i=0;i<2700&&!s.over;i++){
 let dx=s.cpu.x-s.me.x,dz=s.cpu.z-s.me.z;
 if(!s.delay&&Math.hypot(dx,dz)<2.8){
  if(s.charge===3){key('b');blasts++}else key('a')
 }
 tick({left:dx< -1.6,right:dx>1.6,up:dz< -1,down:dz>1})
}
assert(blasts>0);win();
start('titanring');until(()=>s.over,1500);assert(!s.win);
start('neonclash');key('up');tick();assert(s.me.jump>0);
let counters=0;
for(let i=0;i<3600&&!s.over;i++){
 if(s.parry>0&&!s.me.block){key('a');counters++}
 tick({b:s.windup,right:s.cpu.x-s.me.x>2.18})
}
assert(counters>0);win();
start('neonclash');until(()=>s.over,2400);assert.equal(s.losses,2);
start('runerelay');
for(let i=0;i<30&&!s.over;i++){
 if(s.runes===2&&s.hp<=13)key('b');
 while((s.i+1)%3!==s.foe)key('right');
 key('a');until(()=>s.pulse===0||s.over)
}
win();
start('runerelay');
for(let i=0;i<3;i++){
 while(s.i!==(s.foe+1)%3)key('right');
 key('a');until(()=>s.pulse===0||s.over)
}
assert(s.over&&!s.win);
