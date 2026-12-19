// DOM contract and input simulation. Run with node tests/controls.cjs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
const html=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):read('index.html');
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
const context=vm.createContext({console,devicePixelRatio:1,atob,URL,Blob,
 document:{getElementById:k=>els[k],createElement:element,querySelectorAll:q=>q==='.stick'?sticks:btns,body:element(),documentElement:element()},
 history:{replaceState(){}},location:{hash:''},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},
 addEventListener(k,fn){const prev=handler[k];handler[k]=e=>{prev?.(e);fn(e)}},requestAnimationFrame:fn=>handler.tick=fn,
 performance:{now:()=>time},matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}}
});
const run=str=>vm.runInContext(str,context),tick=()=>handler.tick(time+=34);
if(process.argv[2]){assert(!html.includes('classic.html'));assert(!html.includes('dukung.html'));assert(!html.includes('feedback.html'));assert(!html.includes('src="arcade/'));run(html.split('<script>')[1].split('</script>')[0])}
else for(let src of html.matchAll(/script defer src="([^"]+)"/g))run(read(src[1]));
if (process.argv[2]) {
 const blob=require('node:buffer').resolveObjectURL(els.portableWild.href);
 assert.equal(blob.type,'text/html;charset=utf-8');
 assert.equal(blob.size,Buffer.byteLength(require('../tools/wildbyte.cjs')()));
 URL.revokeObjectURL(els.portableWild.href);
}
tick();
assert.equal(els.cards.children.length,54);
assert.equal(run('games[id].id'),'rimbagem');
els.play.onclick();
run("press('b')");tick();assert(run('s.album'));assert.equal(run('mode'),'play');
els.home.onclick();
const touch={pointerId:1,preventDefault(){},clientX:180,clientY:118};
for(let [i,b] of els.cards.children.entries()){
 b.onclick();tick();assert.equal(run('id'),i);
 els.play.onclick();tick();assert.equal(run('mode'),'play');
 els.expand.onclick();assert(context.document.body.classList.contains('play-wide'));
 els.expand.onclick();assert(!context.document.body.classList.contains('play-wide'));
 if(run('games[id].id')==='peakstack')for(let n=0;n<34;n++)tick();
 els.world.onpointerdown(touch);els.world.onpointerup(touch);els.world.onlostpointercapture();tick();
 sticks[0].onpointerdown(touch);sticks[0].onpointermove({...touch,clientX:335});sticks[0].onlostpointercapture();tick();
 assert.equal(run('mode'),'play','still playing '+i);els.pause.onclick();tick();assert.equal(run('mode'),'pause');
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
console.log('PASS • menu, 54 cartridges, pointer, sticks, pause, blur, restart, settings, record');
context.document.hasFocus=()=>true;
let device={mapping:'standard',buttons:Array.from({length:16},()=>({pressed:false})),axes:[1,0]};
context.navigator={getGamepads:()=>[device]};
handler.gamepadconnected();tick();tick();
assert.equal(run('id'),1);
device.axes=[0,0];device.buttons[0].pressed=true;tick();assert.equal(run('mode'),'play');
device.buttons[9].pressed=true;tick();assert.equal(run('mode'),'pause');
context.navigator.getGamepads=()=>[];handler.gamepaddisconnected();console.log('PASS • gamepad edges, selection, start and pause');
els.home.onclick();
for(let b of els.filters.children){
 b.onclick();const n=els.cards.children.filter(c=>!c.hidden).length;
 assert.equal(n,b.dataset.category==='Semua'?54:6);
 run('browse(1)');assert(!els.cards.children[run('id')].hidden)
}
els.filters.children[0].onclick();
const indexOf=name=>run('games.findIndex(g=>g.name==='+JSON.stringify(name)+')');
els.cards.children[indexOf('Air Court')].onclick();els.play.onclick();tick();
let p1={...touch,pointerId:27,clientX:73,clientY:35},p2={...touch,pointerId:28,clientX:270,clientY:186};
els.world.onpointerdown(p1);els.world.onpointerdown(p2);tick();
assert(run('s.p[0].tz<0&&s.p[1].tz>0&&fingers.size===2'));
els.world.onlostpointercapture(p1);els.world.onlostpointercapture(p2);assert.equal(run('fingers.size'),0);
const keyEvt=code=>({code,preventDefault(){},target:{closest(){return null}}});
handler.keydown(keyEvt('KeyW'));handler.keydown(keyEvt('ArrowDown'));
tick();assert(run('keys.north && keys.down'));handler.keyup(keyEvt('KeyW'));handler.keyup(keyEvt('ArrowDown'));
console.log('PASS • all category filters, navigation, simultaneous touch and independent keyboard inputs');
els.home.onclick();
for(let b of els.filters.children){
 b.onclick();let last=run('id');
 for(let j=0;j<8;j++){
  els.random.onclick();let id=run('id');
  assert(id!==last&&!els.cards.children[id].hidden);last=id
 }
}
console.log('PASS • random choice stays in selected group and avoids repeats');
