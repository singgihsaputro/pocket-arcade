// Exercise the ad controller without connecting to an ad server or generating clicks.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
const script=read('arcade/sponsors.js'),frame=read('arcade/sponsor-frame.html');
const production='https://pocket-arcade.singdev.workers.dev';
function node(tag){
 const classes=new Set();
 return {tag,style:{},isConnected:true,offsetWidth:320,children:[],contentWindow:{},clientWidth:800,classList:{
  toggle(k,v){if(v)classes.add(k);else classes.delete(k)},remove(k){classes.delete(k)}
 },replaceChildren(...items){this.children=[];this.append(...items)},
 append(...items){for(const x of items){x.parent=this;this.children.push(x)}},
 after(el){this.parent.append(el)},remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)},
 setAttribute(k,v){this[k]=v},matches:()=>false};
}
function page({origin=production,store=new Map(),game=false,online=true,width=800}={}){
 let time=1000,seq=0,intersect,target;const events={},timers=new Map();
 const slot=node('slot'),offers=node('offers'),body=node('body'),elements=game?{}:{sponsorSlot:slot,sponsorOffers:offers};
 slot.clientWidth=width;
 function on(k,f){(events[k]??=[]).push(f)}
 const window={T:en=>en,addEventListener:on,arcadeBusy:()=>false,
  IntersectionObserver:class{constructor(f){intersect=f}observe(el){target=el;el.clientWidth=width}disconnect(){target=null}},
  ResizeObserver:class{observe(){}disconnect(){}}};
 const ctx={...window,window,top:window,location:{origin},navigator:{onLine:online},
  document:{body,documentElement:{lang:'en'},getElementById:id=>elements[id],createElement:node,addEventListener:on},
  MutationObserver:class{observe(){}},Date:{now:()=>time},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},
  setTimeout(f,ms){timers.set(++seq,{f,at:time+ms});return seq},clearTimeout(id){timers.delete(id)}};
 vm.runInNewContext(script,ctx);
 const fire=(name,e)=>events[name]?.forEach(fn=>fn(e));
 return {ctx,slot,offers,elements,store,fire,api:window.PAsponsors,visible:v=>intersect([{target,isIntersecting:v}]),
  tick(ms=500){time+=ms;for(const [id,t] of timers)if(t.at<=time){timers.delete(id);t.f()}},
  message(source,event,height){fire('message',{origin:'null',source,data:{channel:'pa-sponsor',event,height}})}};
}
assert(!page({origin:'http://localhost:8080'}).api);
const offline=page({online:false});offline.visible(true);offline.tick();
assert(offline.offers.hidden && !offline.slot.children.length);
const p=page();p.tick();assert(!p.slot.children.length);
p.visible(true);p.tick(200);p.visible(false);p.tick();assert(!p.slot.children.length);
p.visible(true);p.tick();
const [bar,ad]=p.slot.children;
assert.equal(ad.width,'728');assert.equal(ad.height,90);assert.match(ad.src,/#banner\/en$/);
assert(!/allow-same-origin|top-navigation/.test(ad.sandbox));
assert.equal(ad.referrerPolicy,'origin');
p.message(ad.contentWindow,'size',600);assert.equal(ad.height,90);
p.ctx.window.arcadeBusy=()=>true;p.api.sync();
assert(p.offers.hidden && !p.slot.children.length);
p.ctx.window.arcadeBusy=()=>false;p.api.sync();p.tick(300000);assert(!p.slot.children.length);
const tab=page({store:p.store});tab.visible(true);tab.tick();assert(!tab.slot.children.length);
const mobile=page({width:375});mobile.visible(true);mobile.tick();
const native=mobile.slot.children[1];assert.match(native.src,/#native/);
mobile.message({},'size',100);assert.equal(native.height,145);
mobile.message(native.contentWindow,'size',178);assert.equal(native.height,178);
mobile.message(native.contentWindow,'size',9999);assert.equal(native.height,420);
mobile.slot.children[0].children[0].onclick();assert(mobile.offers.hidden && !mobile.slot.children.length);
assert(page({store:mobile.store}).offers.hidden);
const blocked=page();blocked.visible(true);blocked.tick();blocked.tick(10001);assert(!blocked.slot.children.length);
const gate=page();gate.elements['pa-gate']={};gate.visible(true);gate.tick();assert(gate.offers.hidden);
delete gate.elements['pa-gate'];gate.ctx.document.body.matches=()=>true;gate.api.sync();assert(gate.offers.hidden);
const more=page(),[link,details]=more.offers.children,options=details.children.at(-1);
assert.equal(link.rel,'sponsored noopener noreferrer');assert.equal(options.children.length,0);
details.open=true;details.ontoggle();assert.match(options.children[1].src,/#pop/);
more.message(options.children[1].contentWindow,'used');more.tick();
assert(details.hidden && !options.children.length);assert(page({store:more.store}).offers.children[1].hidden);
const social=page(),panel=social.offers.children[1];panel.open=true;panel.ontoggle();
panel.children.at(-1).children[0].onclick();assert.match(panel.children.at(-1).children[1].src,/#social/);
social.ctx.navigator.onLine=false;social.fire('offline');assert(!panel.children.at(-1).children.length);
// Game-over re-arms the old menu row only after the cooldown.
p.api.finished();p.tick();assert.match(p.slot.children[1].src,/#banner/);
for(const width of [375,728]){
 const g=page({game:true,width}),dialog=node('dialog'),button=node('button');dialog.append(button);
 g.ctx.window.arcadeBusy=()=>true; // The game treats a finished round as busy until its dialog closes.
 g.api.result(button,false);assert.equal(dialog.children.length,1);
 g.api.result(button,true);assert.equal(dialog.children.length,2);
 const row=dialog.children[1];
 g.tick();assert.equal(row.children.length,0,'no ad before the result is in view');
 g.visible(true);g.tick();
 const unit=row.children[1];
 assert.equal(unit.src,'arcade/sponsor-frame.html#'+(width>=728?'banner':'native')+'/en');
 g.message(unit.contentWindow,'size',194);
 assert.equal(unit.height,width>=728?90:194);
 g.api.clearResult();assert.equal(dialog.children.length,1);
 g.api.result(button,true);assert.equal(dialog.children.length,1,'result cooldown');
 g.tick(180001);g.api.result(button,true);g.visible(true);
 g.ctx.document.fullscreenElement={};g.api.sync();g.tick();assert.equal(dialog.children.length,1);
 g.ctx.document.fullscreenElement=null;g.api.result(button,true);g.visible(true);g.tick();
 dialog.children[1].children[0].children[0].onclick();assert.equal(dialog.children.length,1);
 g.tick(3600000);g.api.result(button,true);assert.equal(dialog.children.length,1,'24h opt out');
}
const quick=page({game:true}),box=node('dialog'),next=node('button');box.append(next);
quick.api.result(next,true);quick.visible(true);quick.api.clearResult();quick.tick();
assert.equal(box.children.length,1);assert(!quick.store.has('pocket-sponsor-result'));
const paused=page({game:true});paused.api.result(next,true);paused.visible(true);paused.tick();
paused.ctx.navigator.onLine=false;paused.fire('offline');assert.equal(box.children.length,1);
// No fill, ordinary network failure and offline do not trigger the blocker message.
const failure=page();failure.visible(true);failure.tick();failure.message(failure.slot.children[1].contentWindow,'failed');
assert.equal(failure.slot.children.length,0);assert(!failure.store.has('pocket-sponsor-hint'));
const filter=page();filter.visible(true);filter.tick();
const original=filter.slot.children[1];original.offsetWidth=0;
filter.message(original.contentWindow,'failed');
const hint=filter.slot.children[0];assert.equal(hint.role,'status');
assert.match(hint.children[0].textContent,/may be blocked/);
hint.children[1].onclick();const retry=filter.slot.children[1];assert.notEqual(original,retry);
filter.message(original.contentWindow,'failed');assert.equal(filter.slot.children[1],retry);
filter.message(retry.contentWindow,'failed');assert.equal(filter.slot.children[0].children.length,2);
filter.slot.children[0].children[1].onclick();assert(!filter.slot.children.length);
const again=page({store:filter.store});again.tick(181000);again.visible(true);again.tick();
again.slot.children[1].offsetWidth=0;again.tick(10001);assert(!again.slot.children.length);
const css=page();css.visible(true);css.tick();
css.ctx.document.createElement=tag=>Object.defineProperty(node(tag),'offsetHeight',{get(){return this.className?.includes('adsbox')?0:2}});
css.tick(10001);assert.equal(css.slot.children[0].role,'status');
css.slot.children[0].children[1].onclick();
css.message(css.slot.children[1].contentWindow,'size',90);css.tick(10001);
assert.equal(css.slot.children[1].tag,'iframe');
const code=frame.split('<script>')[1].split('</script>')[0];
for(const format of ['banner','native','pop','social']){
 const body=node('body'),tags=[];
 const ctx={window:{origin:'null',addEventListener(){}},top:{},location:{hash:'#'+format+'/en'},
  document:{body,createElement:node,write:x=>tags.push(x)},ResizeObserver:class{observe(){}disconnect(){}}};
 vm.runInNewContext(code,ctx);
 const payload=tags[0]||body.children.at(-1).src;
 assert(payload.includes(({banner:'bauval.org/22/',native:'bauval.org/21/',pop:'abscloud.org/1/',social:'bauval.org/14/'})[format]));
 if(format==='banner')assert(payload.includes(ctx.window.atOptions.key));
 if(format==='native')assert(payload.includes('container-'+payload.match(/21\/(\w+)/)[1]));
}
for(const f of ['index.html','classic.html','ant-volley.html','wildbyte.html']){
 const html=read(f);assert(html.includes('arcade/sponsors.js'));assert(!/bauval|abscloud|araplhn/.test(html));
}
assert(!/sponsor-frame|bauval|abscloud|araplhn/.test(read('sw.js')));
assert(!/sponsors\.js|bauval|abscloud|araplhn/.test(require('../tools/wildbyte.cjs')()));
console.log('PASS • responsive slots, isolation, cooldowns, opt-in extras, results, offline and blocked ads');
