const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const code=fs.readFileSync(require.resolve('../arcade/install.js'),'utf8');
async function run(){
 const events={},timers={};
 const addEventListener=(name,fn)=>events[name]=fn;
 let registrations=0,checks=0,reloads=0,busy=false,dialog=false;
 const serviceWorker={controller:null,addEventListener,ready:Promise.resolve(),
  async register(path,opts){
   registrations++;assert.equal(path,'./sw.js');assert.equal(opts.updateViaCache,'none');
   return {update(){checks++}}
  }};
 const navigator={serviceWorker,onLine:true};
 const document={hidden:false,addEventListener,getElementById:()=>null,querySelector:()=>dialog};
 const window={isSecureContext:true,arcadeBusy:()=>busy};
 const location={protocol:'https:',reload(){reloads++}};
 vm.runInNewContext(code,{navigator,window,location,document,addEventListener,
  matchMedia:()=>({matches:false}),setInterval:(fn,ms)=>timers[ms]=fn});
 await new Promise(setImmediate);assert.equal(registrations,1);
 serviceWorker.controller={};events.controllerchange();
 assert.equal(reloads,0,'first install must not reload');
 await timers[60000]();assert.equal(checks,1);
 navigator.onLine=false;await timers[60000]();assert.equal(checks,1);
 navigator.onLine=true;events.online();await new Promise(setImmediate);assert.equal(checks,2);
 document.hidden=true;await timers[60000]();assert.equal(checks,2);
 document.hidden=false;events.visibilitychange();await new Promise(setImmediate);assert.equal(checks,3);
 busy=true;serviceWorker.controller={};events.controllerchange();
 timers[1000]();assert.equal(reloads,0,'keep the active match');
 dialog=true;busy=false;timers[1000]();assert.equal(reloads,0);
 document.hidden=true;dialog=false;timers[1000]();assert.equal(reloads,0);
 document.hidden=false;events.visibilitychange();timers[1000]();events.controllerchange();
 assert.equal(reloads,1,'reload once at the menu');
 console.log('PASS automatic updates, reconnect, foreground and deferred reload')
}
run().catch(e=>{console.error(e);process.exitCode=1});
