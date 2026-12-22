// Every stage, boss, item and outfit has its colours, models and words. Drawing needs a browser; this only checks the lists.
const assert=require('node:assert/strict'),fs=require('node:fs');
const V=require('../ants/match.js');
console.warn=()=>{};globalThis.THREE=require('../ants/three.min.js');
const brush=new Proxy({},{get:(_,k)=>/Gradient/.test(k)?()=>({addColorStop(at,color){assert(at>=0&&at<=1);assert(/^(#[0-9a-f]{3,8}|rgba?\()/i.test(color),color)}}):()=>{},set:()=>true});
globalThis.document={createElement:()=>({getContext:()=>brush,width:0,height:0})};
const Scenery=Function(fs.readFileSync('ants/scenery.js','utf8')+';return Scenery')(),look=Scenery({G:THREE,V});
assert.equal(look.palettes.length,V.stages.length,'one palette per stage');
look.palettes.forEach((p,n)=>{
 assert(p.length===7&&p.every(c=>Number.isInteger(c)&&c>=0&&c<=0xffffff),'palette '+n);
 look.theme(n);assert.equal(look.heat.value,V.stages[n].lava?1:0);look.wide(n);look.tall(n)
});
assert.deepEqual([0,24,25,29,30,34,35,39].map(look.region),[null,null,'sky','sky','honey','honey','volcano','volcano']);

const play=fs.readFileSync('ants/play.js','utf8'),garden=fs.readFileSync('ants/garden.js','utf8'),ordnance=fs.readFileSync('ants/ordnance.js','utf8'),page=fs.readFileSync('ant-volley.html','utf8');
const list=(name,open='[')=>{const at=play.indexOf(name+(name.endsWith('=')?'':'='));assert(at>0,name);let i=play.indexOf(open,at),depth=0,j=i;do{if('[{('.includes(play[j]))depth++;if(']})'.includes(play[j]))depth--;j++}while(depth);return play.slice(i,j)};
for(const id of [0,1]){
 const read=(name,open)=>Function('T','V','total','return ('+list(name,open)+')')((en,idn)=>id?idn:en,V,V.stages.length);
 assert.equal(read('arenas').filter(Boolean).length,V.stages.length,'stage names');
 assert.equal(read('ultNames').length,V.ultimates.length);assert.equal(read('ultEffects').length,V.ultimates.length);
 const labels=read('labels','{'),tips=read('bossTips','{');
 for(const item of V.items)assert(labels[item.id]?.length===2,item.id);
 for(const {boss} of V.stages)if(boss){assert(tips[boss.id],boss.id);assert(garden.includes("'"+boss.id+"'"),boss.id+' model')}
}
for(const kind of ['cloud','obsidian'])assert(garden.includes("kind==='"+kind+"'"));
V.specs.forEach((_,id)=>{if(id!==V.DURIAN)assert(new RegExp('case '+id+':').test(ordnance),'model for round '+id)});
for(const id of [V.MAGMA,V.ARROW])assert(page.includes('data-shot="'+id+'"'));
console.log('PASS • palettes, skies, names, bosses and models for all '+V.stages.length+' stages');
