// Generate a portable cartridge collection. Classic mode and the PS1 drive
// remain available when serving the full project.
const fs=require('node:fs'),path=require('node:path');
const get=(name,encoding='utf8')=>fs.readFileSync(path.resolve(__dirname,'..',name),encoding);
if(!process.argv[2])throw Error('Provide an output HTML path');
const css=get('arcade/device.css').replace(/url\((fonts\/[^)]+)\)/g,(_,file)=>
 'url(data:font/woff2;base64,'+get('arcade/'+file,'base64')+')');
let scripts=[];
let html=get('index.html').replace(/<link rel="(?:manifest|icon|apple-touch-icon)"[^>]*>/g,'')
.replace('<script defer src="arcade/install.js"></script>','')
.replace('<script defer src="arcade/player.js"></script>','').replace(/<script defer src="(.*?)"><\/script>/g,(_,file)=>{
 scripts.push(get(file));return ''
}).replace(/<a class="support"[^]*?<\/a>\n/,'').replace('<link rel="stylesheet" href="arcade/device.css">',()=>'<style>'+css+'</style>')
.replace(/<a href="classic.html".*?<\/a><a href="classic.html#ps1">.*?<\/a><a href="dukung.html".*?<\/a>/,'')
.replace(/<a href="feedback.html".*?<\/a>/,'');
let code=scripts.join('\n').replace(/ *\$\('retro'\).href=.*?;/,'').replace(/ *if\(location.hash==='#ps1'\).*?return\}/,'');
const volley=Buffer.from(require('./volley.cjs')(true)).toString('base64');
html=html.replace('href="ant-volley.html"','href="#antvolley"');
code+=`
if(typeof window!=='undefined'){
 const entry=document.querySelector('.volley');
 entry.onclick=e=>{
  e.preventDefault();
  if(mode==='play')setMode('pause');
  const frame=document.createElement('iframe');
  frame.title='Ant Volley';
  frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9999;background:#10283b';
  frame.allowFullscreen=true;
  frame.srcdoc=new TextDecoder().decode(Uint8Array.from(atob('${volley}'),c=>c.charCodeAt(0)));
  document.body.appendChild(frame);
  function close(ev){
   if(ev.source!==frame.contentWindow||ev.data!=='close-volley')return;
   frame.remove();entry.focus();removeEventListener('message',close)
  }
  addEventListener('message',close);frame.focus()
 }
}`;
html=html.replace('</body>',()=>'<script>\n'+code+'\n</script>\n<!--\n'+get('arcade/fonts/LICENSE')+'\n-->\n</body>');
fs.writeFileSync(process.argv[2],html);
