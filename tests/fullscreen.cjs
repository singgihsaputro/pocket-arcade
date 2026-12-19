// All game pages use the same controller, including the embedded PS1 console.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const read = file => fs.readFileSync(require('node:path').resolve(__dirname,'..',file), 'utf8');
for (const name of ['index','classic','ant-volley','wildbyte']) {
 const html = read(name+'.html');
 assert.equal(html.split('id="expand"').length, 2, name);
 assert.equal(html.split('src="arcade/fullscreen.js"').length, 2, name);
 assert.equal(html.includes('id="padView"'), ['index','classic'].includes(name));
}
function setup(mode, touch = false) {
 const element = () => ({setAttribute(k,v){this[k]=v}});
 const expand=element(), padView=element(), classes={}, events={}, root={};
 const document = {
  documentElement:root, body:{classList:{toggle(k,v){classes[k]=v}}},
  getElementById:id=>({expand,padView})[id]
 };
 if (mode==='native' || mode==='reject') {
  root.requestFullscreen=async()=>{if(mode==='reject') throw Error('blocked'); document.fullscreenElement=root};
  document.exitFullscreen=async()=>{document.fullscreenElement=null};
 } else if (mode==='webkit') {
  root.webkitRequestFullscreen=()=>{document.webkitFullscreenElement=root};
  document.webkitExitFullscreen=()=>{document.webkitFullscreenElement=null};
 }
 vm.runInNewContext(read('arcade/fullscreen.js'),{document,matchMedia:()=>({matches:touch}),
  addEventListener:(k,f)=>events[k]=f, T:(_,id)=>id});
 function key(code,fields={}) {
  let stopped=false;
  events.keydown({code,...fields,preventDefault(){},stopImmediatePropagation(){stopped=true}});
  return stopped;
 }
 return {classes,document,expand,padView,key,events};
}
(async()=>{
 for(const mode of ['native','webkit','reject','missing']){
  const {classes,document,expand,padView,key,events}=setup(mode,true);
  assert.equal(classes['play-wide'],false);
  assert(padView.hidden);
  assert(!key('KeyF',{target:{closest:()=>true}}));
  assert(!key('KeyF',{ctrlKey:true}));
  await expand.onclick();
  assert(classes['play-wide'] && classes['with-pads']);
  assert.equal(expand['aria-label'],'Keluar layar penuh');
  assert.equal(expand['aria-pressed'],'true');
  assert(!padView.hidden);
  padView.onclick(); assert(!classes['with-pads']);
  await expand.onclick(); assert(!classes['play-wide']);
  assert(key('KeyF'));
  await new Promise(resolve=>setImmediate(resolve));
  assert(classes['play-wide'] && !classes['with-pads']);
  if(mode==='native'||mode==='webkit'){
   assert(document.fullscreenElement||document.webkitFullscreenElement);
   document.fullscreenElement=document.webkitFullscreenElement=null;
   events[mode==='native'?'fullscreenchange':'webkitfullscreenchange']();
  } else assert(key('Escape'));
  assert(!classes['play-wide']);
 }
 const desktop=setup('native');
 await desktop.expand.onclick();
 assert(!desktop.classes['with-pads']);
 console.log('PASS • native, WebKit, rejected and missing fullscreen, touch controls and keyboard');
})();
