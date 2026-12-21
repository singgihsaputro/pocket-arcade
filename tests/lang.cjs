// English is the default; Indonesian appears once a player picks it. Run with node tests/lang.cjs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
const scripts=[...read('index.html').matchAll(/script defer src="([^"]+)"/g)].map(m=>m[1]);
assert.equal(scripts[0],'arcade/lang.js','lang.js must load before the games');
const indonesian=/\b(dan|atau|untuk|ketuk|tekan|lalu|dengan|sebelum|yang|saat|sampai|ke|di)\b/i;
function texts(code){
 const data=new Map(code?[['pocket-lang',code]]:[]);
 const ctx=vm.createContext({Math,sfx(){},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
 for(const file of scripts)if(!file.endsWith('play.js'))vm.runInContext(read(file),ctx);
 return JSON.parse(vm.runInContext('JSON.stringify(games.slice(6).map(g=>({name:g.name,genre:g.genre,hint:g.hint})))',ctx))
}
const en=texts(),id=texts('id'),other=texts('fr');
assert.equal(en.length,48);
for(const [i,g] of en.entries()){
 assert(!indonesian.test(g.hint),'Indonesian words in the English hint of '+g.name+': '+g.hint);
 assert.notEqual(g.hint,id[i].hint,'No Indonesian hint for '+g.name);
 if(g.genre!=='Slalom')assert.notEqual(g.genre,id[i].genre,'No Indonesian genre for '+g.name);
 assert.equal(g.name,id[i].name,'Game names stay the same in both languages');
 assert.deepEqual(other[i],g,'An unknown language falls back to English')
}
// Every Indonesian alternate in the pages sits next to English text.
for(const page of ['index.html','classic.html','ant-volley.html','wildbyte.html','dukung.html','feedback.html']){
 const html=read(page);
 assert.match(html,/<html lang="en">/,page);
 assert(html.includes('arcade/lang.js'),page+' loads lang.js');
 assert(html.includes('id="lang"'),page+' has a language switch');
 for(const m of html.matchAll(/<(\w+)[^>]*data-id-text="([^"]*)"[^>]*>([^<]*)</g)){
  if(m[1]!=='title')assert(m[3].trim()||m[2]==='','Empty English text next to "'+m[2]+'" in '+page)
 }
}
// A link can choose the language (?lang=id for an Indonesian ad); the choice is kept.
function linked(search,stored){
 const data=new Map(stored?[['pocket-lang',stored]]:[]);
 const ctx=vm.createContext({URLSearchParams,location:{search},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
 vm.runInContext(read('arcade/lang.js'),ctx);
 return [vm.runInContext('PAlang.code',ctx),data.get('pocket-lang')]
}
assert.deepEqual(linked('?utm_source=meta&lang=id'),['id','id']);
assert.deepEqual(linked('?lang=en','id'),['en','en']);
assert.deepEqual(linked('?lang=fr','id'),['id','id']);
assert.deepEqual(linked('',undefined),['en',undefined]);
console.log('PASS •',en.length,'game hints in English by default and in Indonesian on request');
