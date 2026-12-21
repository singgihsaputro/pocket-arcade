// Verify the play gate without third-party requests or a browser extension.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const code=fs.readFileSync(require.resolve('../arcade/access.js'),'utf8');
function page({filtered=false,networkFilter=false,empty=false,outage=false,online=true,missing=false,provider=true,paid=false}={}){
 const state={filtered,networkFilter,empty,outage,provider},events={},nodes={};
 function createElement(tag){
  return {tag,style:{},dataset:{},children:[],setAttribute(){},remove(){},append(x){
    this.children.push(x);
    if(x.tag==='link'){
     // The provider preload: blocked by an extension or DNS filter, or unreachable in an outage.
     assert.equal(x.rel,'preload');assert.equal(x.as,'script');assert.match(x.href,/^https:\/\/bauval\.org\//);
     return state.provider && !state.outage ? x.onload() : x.onerror();
    }
    if(x.tag==='script'){
     assert.equal(x.src,'ads.js');
     if(state.outage || state.networkFilter)return x.onerror();
     if(!state.empty)vm.runInNewContext(fs.readFileSync(require.resolve('../ads.js'),'utf8'),{document:{currentScript:x}});
     x.onload();
    }
   },
   contains(el){return Object.values(nodes).includes(el)},querySelector(name){return nodes[name]??={}},
   showModal(){this.open=true},close(){this.open=false},addEventListener(k,cb){events[k]=cb},
   get offsetHeight(){return state.filtered && this.className?.includes('adsbox')?0:4},offsetWidth:4};
 }
 const window={PAsponsors:missing?null:{sync(){}},PAcampaign:{paid},IntersectionObserver:class{},ResizeObserver:class{}};
 const document={head:createElement('head'),body:createElement('body'),createElement,addEventListener:(k,f)=>events[k]=f};
 const fetch=async (path,options)=>{
  assert.equal(options.method,'HEAD');assert.equal(path,'arcade/access.js');
  if(state.outage)throw Error('unreachable');
  return {ok:true};
 };
 const context={window,document,location:{origin:'https://pocket-arcade.singdev.workers.dev'},navigator:{onLine:online},getComputedStyle:()=>({opacity:'1'}),fetch,AbortSignal,setTimeout,clearTimeout,
  addEventListener:(k,f)=>events[k]=f,setInterval:f=>events.timer=f};
 vm.runInNewContext(code,context);events.DOMContentLoaded?.();
 return {state,events,api:window.PAaccess,nodes,document};
}
const flush=()=>new Promise(resolve=>setTimeout(resolve,1300));
(async()=>{
 const clean=page();assert(clean.api.locked);await flush();assert(clean.api.allow());
 clean.state.filtered=true;clean.events.timer();assert(clean.api.locked);
 for(const params of [{empty:true},{networkFilter:true},{filtered:true},{missing:true},{provider:false}]){
  const p=page(params);await flush();assert(!p.api.allow());assert(p.api.locked);
  for(const k of ['click','pointerdown','keydown','keyup']){
   let stopped=false;p.events[k]({target:p.document.body,preventDefault(){},stopImmediatePropagation(){stopped=true}});assert(stopped);
  }
  let prevented=false;p.events.cancel({preventDefault(){prevented=true}});assert(prevented);
  if(params.missing)continue;
  await p.nodes.button.onclick();assert(p.api.locked);
  p.state.filtered=false;p.state.networkFilter=false;p.state.empty=false;p.state.provider=true;
  await p.nodes.button.onclick();assert(p.api.allow());
 }
 const outage=page({outage:true});await flush();assert(outage.api.allow());
 assert(page({online:false}).api.allow());
 assert(!page({online:false,filtered:true}).api.allow());
 // A visitor from a Meta ad plays without the lock, even with a blocker (arcade/campaign.js).
 const paid=page({paid:true,filtered:true,provider:false});assert(!paid.api);assert(!paid.document.body.children.length);
 console.log('PASS • block before play, blocked ad provider, input lock, Escape, retry, missing controller, outage, offline and Meta ad visitors');
})().catch(e=>{console.error(e);process.exitCode=1});
