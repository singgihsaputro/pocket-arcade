// English is the default. Players can switch to Indonesian with the EN/ID button; the choice is
// kept in this browser and the page reloads in that language. A link can choose with ?lang=id or
// ?lang=en (an Indonesian ad, for example), which is kept the same way.
// Scripts pick text with T('English','Indonesia'). Page text is English in the HTML, and an
// element's Indonesian version sits in data-id-text (data-id-label, data-id-title, data-id-alt and
// data-id-placeholder hold the aria-label, title, alt and placeholder; data-id-l the table label).
(() => {
 const KEY='pocket-lang';
 let code='en',asked='';
 try{asked=new URLSearchParams(location.search).get('lang')||''}catch{}
 if(asked==='id'||asked==='en'){
  code=asked;try{localStorage.setItem(KEY,asked)}catch{}
 }else try{if(localStorage.getItem(KEY)==='id')code='id'}catch{}
 globalThis.T=(en,id)=>code==='id'&&id!==undefined?id:en;
 globalThis.PAlang={
  get code(){return code},
  set(next){
   next=next==='id'?'id':'en';
   try{localStorage.setItem(KEY,next)}catch{}
   if(next===code)return;
   // A ?lang= link would bring the old language back on reload, so it follows the switch.
   try{const url=new URL(location.href);if(url.searchParams.has('lang')){url.searchParams.set('lang',next);location.replace(url.href);return}}catch{}
   location.reload()
  }
 };
 // The tests and the game logic can run without a page.
 if(typeof document!=='object'||!document||!document.documentElement||typeof document.getElementById!=='function')return;
 document.documentElement.lang=code;
 function apply(){
  if(code==='id'&&typeof document.querySelectorAll==='function'){
   for(const el of document.querySelectorAll('[data-id-text]'))el.textContent=el.dataset.idText;
   for(const [attr,key] of [['aria-label','label'],['title','title'],['alt','alt'],['placeholder','placeholder'],['data-l','l']]){
    for(const el of document.querySelectorAll('[data-id-'+key+']'))el.setAttribute(attr,el.getAttribute('data-id-'+key))
   }
  }
  // A page can have two switches: #lang, and #lang2 where a second menu needs one.
  for(const button of [document.getElementById('lang'),document.getElementById('lang2')]){
   if(!button)continue;
   button.innerHTML='<span'+(code==='en'?' class="on"':'')+'>EN</span><span'+(code==='id'?' class="on"':'')+'>ID</span>';
   button.setAttribute('aria-label',code==='id'?'Bahasa: Indonesia. Ganti ke English':'Language: English. Switch to Bahasa Indonesia');
   button.title=code==='id'?'Ganti ke English':'Ganti ke Bahasa Indonesia';
   button.onclick=()=>globalThis.PAlang.set(code==='id'?'en':'id')
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply()
})();
