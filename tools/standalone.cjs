// Generate a portable cartridge collection. Classic mode and the PS1 drive
// remain available when serving the full project.
const fs=require('node:fs'),path=require('node:path');
const get=(name,encoding='utf8')=>fs.readFileSync(path.resolve(__dirname,'..',name),encoding);
if(!process.argv[2])throw Error('Provide an output HTML path');
const css=get('arcade/device.css').replace(/url\((fonts\/[^)]+)\)/g,(_,file)=>
 'url(data:font/woff2;base64,'+get('arcade/'+file,'base64')+')');
let scripts=[];
let html=get('index.html').replace(/<link rel="(?:manifest|icon|apple-touch-icon)"[^>]*>/g,'')
.replace('<link rel="stylesheet" href="arcade/sponsors.css">','')
.replace('<script defer src="arcade/sponsors.js"></script>','')
.replace('<script defer src="arcade/access.js"></script>','')
.replace('<script defer src="arcade/campaign.js"></script>','')
.replace(/<div id="sponsor(Slot|Offers)"[^>]*><\/div>/g,'')
.replace('<script defer src="arcade/install.js"></script>','')
.replace('<script defer src="arcade/player.js"></script>','').replace(/<script defer src="(.*?)"><\/script>/g,(_,file)=>{
 scripts.push(get(file));return ''
}).replace(/<a class="support"[^]*?<\/a>\n/,'').replace('<link rel="stylesheet" href="arcade/device.css">',()=>'<style>'+css+'</style>')
.replace(/<a href="classic.html".*?<\/a><a href="classic.html#ps1">.*?<\/a><a href="dukung.html".*?<\/a>/,'')
.replace(/<a href="feedback.html".*?<\/a>/,'');
let code=scripts.join('\n').replace(/ *\$\('retro'\).href=.*?;/,'').replace(/ *if\(location.hash==='#ps1'\).*?return\}/,'');
// Bundle Wildbyte so local copies don't depend on any deployed site version.
html=html.replace('href="wildbyte.html"','id="portableWild" href="#" target="_blank" rel="noopener"');
const wild=Buffer.from(require('./wildbyte.cjs')()).toString('base64');
code+='\n;{const bytes=Uint8Array.from(atob("'+wild+'"),ch=>ch.charCodeAt(0));'+
 'document.getElementById("portableWild").href=URL.createObjectURL(new Blob([bytes],{type:"text/html;charset=utf-8"}));}';
html=html.replace('href="ant-volley.html"','href="'+require('./volley.cjs')+'" target="_blank" rel="noopener"');
html=html.replace('</body>',()=>'<script>\n'+code+'\n</script>\n<!--\n'+get('arcade/fonts/LICENSE')+'\n-->\n</body>');
fs.writeFileSync(process.argv[2],html);
