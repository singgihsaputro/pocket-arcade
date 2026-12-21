// Visitors who arrive from a Meta ad (Facebook, Instagram, Messenger, Audience Network) get a clean
// page for 7 days: no sponsor ads and no ad-blocker lock, so the ad's "tap and play" promise holds
// and the paid click is not spent on a pop-up. A visit counts as paid when the link carries Meta's
// click id (fbclid) or a utm_source such as meta, facebook or instagram.
// With PIXEL set to the Meta Pixel ID, the published site loads the Meta Pixel (PageView) and the
// games report campaign steps through PAcampaign.event().
// Load it before access.js and sponsors.js, which stand down for paid visitors.
(() => {
 if(typeof window==='undefined')return;
 const PIXEL='';
 const KEY='pocket-meta-visit',WEEK=7*86400000;
 const META=['meta','facebook','fb','instagram','ig','messenger','audience_network','an'];
 let arrived=false;
 try{
  const query=new URLSearchParams(location.search);
  arrived=query.has('fbclid')||META.includes((query.get('utm_source')||'').toLowerCase())
 }catch{}
 let paid=arrived;
 try{
  if(arrived)localStorage.setItem(KEY,String(Date.now()));
  else{const at=Number(localStorage.getItem(KEY))||0;paid=at>0&&Date.now()-at<WEEK}
 }catch{}
 const live=!!PIXEL&&location.origin==='https://pocket-arcade.singdev.workers.dev';
 if(live){
  // Meta's standard base code: queue calls until fbevents.js arrives.
  const fbq=window.fbq=function(){fbq.callMethod?fbq.callMethod.apply(fbq,arguments):fbq.queue.push(arguments)};
  if(!window._fbq)window._fbq=fbq;
  fbq.push=fbq;fbq.loaded=true;fbq.version='2.0';fbq.queue=[];
  const script=document.createElement('script');
  script.async=true;script.src='https://connect.facebook.net/en_US/fbevents.js';
  document.head.append(script);
  fbq('init',PIXEL);fbq('track','PageView')
 }
 window.PAcampaign={
  paid,
  source:paid?'meta':'other',
  // Standard events (ViewContent, CompleteRegistration) or, with custom, a custom one (PlayStage).
  event(name,params={},custom=false){
   if(live&&typeof window.fbq==='function')window.fbq(custom?'trackCustom':'track',name,params)
  }
 }
})();
