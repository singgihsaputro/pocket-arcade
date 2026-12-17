const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {join}=require('node:path');
const read=name=>fs.readFileSync(join(__dirname,'..','arcade',name+'.js'),'utf8');
let seed=1687;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const context=vm.createContext({assert,console,sfx(){},Math:math});
for(let name of ['lang','engine','rules','world','cartridges','action','puzzles','sport','quest','tactics','party','nusantara','legends'])vm.runInContext(read(name),context);
vm.runInContext(`{
 for(let id=0;id<games.length;id++){
  let game=games[id],s=game.init(),keys={a:true};
  for(let ar of [1.2,1.53,1.88]){
   feature(id,1,ar);assert(count>0);assert(triangles.subarray(0,count).every(Number.isFinite));
   scene(id,s,1,ar);assert(count>0);assert(triangles.subarray(0,count).every(Number.isFinite));
   if(id===4||id===5){
    for(let i=0;i<(id===4?16:9);i++){
     let p=id===4?project((i%4-1.5)*2.22,.19,((i>>2)-1.5)*2.43):project(wx(HOLES[i].x),.81,((i/3|0)-1)*3.37);
     assert.equal(pickCell(id,...p),i)
    }
   }
  }
  if(id===0){
   while(!s.over)game.update(s,1/60,keys);
   assert.equal(s.coins,3);assert(s.dist<15);s=game.init();
   for(let i=0;i<120;i++){if(i===60)game.press(s,'a');game.update(s,1/60,keys)}assert(!s.over)
  }
  if(id===1){game.press(s,'b');assert.equal(s.bombs,2);assert.equal(s.rocks.length,0);assert(s.score>0)}
  if(id===2){for(let j=0;j<60;j++)game.update(s,1/60,keys);assert.equal(s.score,10);game.press(s,'down');game.update(s,.21,keys);assert.equal(s.dir[1],1)}
  if(id===3){game.launch(s);for(let j=0;j<60;j++)game.update(s,1/60,keys);assert(s.score>0)}
  if(id===4){
   for(let k=0;k<8;k++)s.cards.forEach((c,i)=>{if(c.id===k)game.flip(s,i)});
   assert(s.win&&s.over);assert.equal(s.pairs,8)
  }
  if(id===5){game.whack(s,4);assert.equal(s.score,50);game.whack(s,8);assert.equal(s.time,42)}
  for(let i=0;i<4000&&!s.over;i++)game.update(s,1/60,keys);
  console.log('PASS',game.name)
 }
}`,context,{timeout:12000});
