// Meta ad visitors: recognised from the link, remembered for 7 days, no Pixel without an ID.
// Run with node tests/campaign.cjs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
const code=read('arcade/campaign.js'),day=86400000;
function visit(search,{store=new Map(),now=1e12,origin='https://pocket-arcade.singdev.workers.dev',pixel}={}){
 const head=[],window={};
 const ctx={window,URLSearchParams,location:{search,origin},Date:{now:()=>now},
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},
  document:{head:{append:el=>head.push(el)},createElement:tag=>({tag})}};
 vm.runInNewContext(pixel?code.replace("const PIXEL='';","const PIXEL='"+pixel+"';"):code,ctx);
 return {store,head,window,campaign:window.PAcampaign}
}
const ad=visit('?utm_source=facebook&utm_medium=paid&fbclid=abc');
assert.equal(ad.campaign.paid,true);assert.equal(ad.campaign.source,'meta');
for(const search of ['?fbclid=x','?utm_source=Instagram','?utm_source=meta&lang=id','?utm_source=an'])assert(visit(search).campaign.paid,search);
for(const search of ['','?utm_source=google','?utm_source=tiktok','?ref=meta'])assert(!visit(search).campaign.paid,search);
// Later visits without the ad link stay clean for 7 days.
assert(visit('',{store:ad.store,now:1e12+6*day}).campaign.paid);
assert(!visit('',{store:ad.store,now:1e12+8*day}).campaign.paid);
assert.equal(visit('',{store:ad.store,now:1e12+8*day}).campaign.source,'other');
// No Pixel without an ID, nor on a local copy; the game's events are then silent.
assert.equal(ad.head.length,0);assert.equal(ad.window.fbq,undefined);ad.campaign.event('ViewContent');
assert.equal(visit('?fbclid=x',{pixel:'123',origin:'http://localhost:8080'}).head.length,0);
// With an ID the base code loads fbevents.js and queues init, PageView and the game's events.
const live=visit('',{pixel:'123'});
assert.equal(live.head[0].src,'https://connect.facebook.net/en_US/fbevents.js');
live.campaign.event('CompleteRegistration',{content_name:'Reborn'});live.campaign.event('WinStage',{stage:1},true);
assert.deepEqual(JSON.parse(JSON.stringify(live.window.fbq.queue.map(args=>[...args]))),[['init','123'],['track','PageView'],
 ['track','CompleteRegistration',{content_name:'Reborn'}],['trackCustom','WinStage',{stage:1}]]);
// It loads before the scripts that stand down for paid visitors.
for(const page of ['index.html','classic.html','wildbyte.html','ant-volley.html']){
 const html=read(page),at=html.indexOf('arcade/campaign.js');
 assert(at>0&&at<html.indexOf('arcade/access.js')&&at<html.indexOf('arcade/sponsors.js'),page);
 if(page==='ant-volley.html')assert(at<html.indexOf('ants/play.js'),page)
}
console.log('PASS • Meta ad visitors recognised for 7 days, Pixel off without an ID, events queued with one');
