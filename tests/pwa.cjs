// Test registration scope, cache migration and offline launches without a server.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f));
const manifest=JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.display,'standalone');
assert.equal(manifest.start_url,'./');
assert.equal(manifest.scope,'./');
for(let icon of manifest.icons){
 const png=read(icon.src);
 assert.equal(png.readUInt32BE(0),0x89504e47);
 assert.equal(icon.sizes,png.readUInt32BE(16)+'x'+png.readUInt32BE(20))
}
async function test(scope){
 const handlers={},files=new Map(),removed=[];
 const old='pocket-arcade@'+scope+'|old';
 let active,skipped=false,live=false,claimed=false;
 const cache={
  async addAll(requests){
   for(const r of requests){
    assert(r.url.startsWith(scope));assert.equal(r.cache,'reload');
    files.set(r.url,read(r.url.slice(scope.length)))
   }
  },
  async match(url){return files.get(url)}
 };
 const caches={
  async open(key){active=key;return cache},
  async keys(){return ['unrelated',old,'pocket-arcade@'+scope+'other/|old',active]},
  async delete(key){removed.push(key)}
 };
 const self={skipWaiting(){assert(files.size);skipped=true},registration:{scope},addEventListener:(k,v)=>handlers[k]=v,clients:{claim(){claimed=true}}};
 vm.runInNewContext(read('sw.js').toString(),{self,URL,Request,caches,fetch(r,opts){if(live){assert.equal(opts.cache,'no-cache');return {ok:true,version:'new'}}throw Error('Network unavailable')},AbortSignal});
 const fire=(name,request)=>{
  let result;
  handlers[name]({request,waitUntil(p){result=p},respondWith(p){result=p}});
  return result
 };
 await fire('install');await fire('activate');
 assert(skipped&&claimed);live=true;assert.equal((await fire('fetch',new Request(scope))).version,'new');live=false;assert.deepEqual(removed,[old]);
 for(const path of ['./','index.html?source=icon',...manifest.shortcuts.map(s=>s.url).filter(u=>u.startsWith('./#'))]){
  const html=await fire('fetch',new Request(new URL(path,scope)));
  assert.deepEqual(html,read('index.html'));
  for(const [,asset] of html.toString().matchAll(/(?:src|href)="([^"#:]+)"/g)){
   assert.deepEqual(await fire('fetch',new Request(scope+asset)),read(asset))
  }
 }
 for(const shortcut of manifest.shortcuts.filter(s=>!s.url.startsWith('./#'))){
  assert.deepEqual(await fire('fetch',new Request(new URL(shortcut.url,scope))),read(shortcut.url.slice(2)))
 }
 for(const page of ['classic','dukung','feedback','ant-volley','wildbyte']){
  assert.deepEqual(await fire('fetch',new Request(scope+page)),read(page+'.html'))
 }
 assert.deepEqual(await fire('fetch',new Request(scope+'img/qris.jpg')),read('img/qris.jpg'));
 for(const path of ['private.rom','ps1.html','emulator/loader.js','sw.js']){
  assert.equal(fire('fetch',new Request(scope+path)),undefined)
 }
 for(const page of ['ant-volley.html','wildbyte.html'])for(const [,file] of read(page).toString().matchAll(/(?:src|href)="([^"]+)"/g)){
  assert.deepEqual(await fire('fetch',new Request(scope+file)),read(file))
 }
 assert.equal(fire('fetch',new Request(scope,{method:'POST'})),undefined);
 assert.equal(fire('fetch',new Request(scope,{headers:{Range:'bytes=1-3'}})),undefined);
 assert.equal(fire('fetch',new Request('https://external.invalid/index.html')),undefined);
 console.log('PASS',scope,files.size,'assets, offline launch and update')
}
Promise.all(['https://test.invalid/','https://test.invalid/play/arcade/'].map(test))
 .catch(err=>{console.error(err);process.exitCode=1});
