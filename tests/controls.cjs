// DOM contract and input simulation. Run with node tests/controls.cjs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
const html=read('index.html');
let time=0;
const handler={},data=new Map();
const ctx=new Proxy({createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
 createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},
 {get:(o,k)=>o[k]||(()=>{})});
function element(){
 const classes=new Set();
 return {dataset:{},children:[],style:{},firstElementChild:{style:{}},classList:{
  toggle(k,a=!classes.has(k)){if(a)classes.add(k);else classes.delete(k);return a},
  remove:k=>classes.delete(k),contains:k=>classes.has(k)},
  getContext:k=>k==='2d'?ctx:null,append(...n){this.children.push(...n)},scrollIntoView(){},
  addEventListener(){},setPointerCapture(){},hasPointerCapture(){return true},
  getBoundingClientRect:()=>({width:360,height:235,top:0,left:0}),setAttribute(k,v){this[k]=v}}
}
const els=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],element()]));
const btns=[...html.matchAll(/data-key="([^"]+)"/g)].map(m=>({...element(),dataset:{key:m[1]}}));
const sticks=[element(),element()];
const context=vm.createContext({console,devicePixelRatio:1,
 document:{getElementById:k=>els[k],createElement:element,querySelectorAll:q=>q==='.stick'?sticks:btns,body:element(),documentElement:element()},
 history:{replaceState(){}},location:{hash:''},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},
 addEventListener:(k,fn)=>handler[k]=fn,requestAnimationFrame:fn=>handler.tick=fn,
 performance:{now:()=>time},matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}}
});
const run=str=>vm.runInContext(str,context),tick=()=>handler.tick(time+=34);
for(let src of html.matchAll(/script defer src="([^"]+)"/g))run(read(src[1]));
tick();
assert.equal(els.cards.children.length,6);
const touch={pointerId:1,preventDefault(){},clientX:180,clientY:118};
for(let [i,b] of els.cards.children.entries()){
 b.onclick();tick();assert.equal(run('id'),i);
 els.play.onclick();tick();assert.equal(run('mode'),'play');
 els.world.onpointerdown(touch);els.world.onpointerup(touch);els.world.onlostpointercapture();tick();
 sticks[0].onpointerdown(touch);sticks[0].onpointermove({...touch,clientX:335});sticks[0].onlostpointercapture();tick();
 els.pause.onclick();tick();assert.equal(run('mode'),'pause');
 els.resume.onclick();tick();assert.equal(run('mode'),'play');
 handler.blur();assert.equal(run('mode'),'pause');
 els.exit.onclick();tick();assert.equal(run('mode'),'menu')
}
els.cards.children[0].onclick();els.play.onclick();tick();
btns.find(b=>b.dataset.key==='a').onpointerdown(touch);tick();assert(run('s.y>0'));
els.home.onclick();els.play.onclick();for(let k=0;k<55;k++)tick();
assert.equal(run('mode'),'over');assert(data.get('pocket3d-foxrun')>0);
els.resume.onclick();assert.equal(run('mode'),'play');els.home.onclick();
els.skin.onclick();els.sound.onclick();els.expand.onclick();els.expand.onclick();tick();
assert.equal(data.get('pocket-arcade-snd'),'0');assert.equal(data.get('pa-skin'),1);
console.log('PASS • menu, 6 cartridges, pointer, sticks, pause, blur, restart, settings, record');
context.document.hasFocus=()=>true;
let device={mapping:'standard',buttons:Array.from({length:16},()=>({pressed:false})),axes:[1,0]};
context.navigator={getGamepads:()=>[device]};
handler.gamepadconnected();tick();tick();
assert.equal(run('id'),1);
device.axes=[0,0];device.buttons[0].pressed=true;tick();assert.equal(run('mode'),'play');
device.buttons[9].pressed=true;tick();assert.equal(run('mode'),'pause');
handler.gamepaddisconnected();console.log('PASS • gamepad edges, selection, start and pause');
