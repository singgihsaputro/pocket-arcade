// Single-file edition uses the same local-only policy as tools/standalone.cjs.
const fs=require('node:fs'),path=require('node:path');
const get=(p,enc='utf8')=>fs.readFileSync(path.resolve(__dirname,'..',p),enc);
function bundle(embedded=false){
 const css=get('ants/style.css').replace(/url\(\.\.\/(arcade\/fonts\/[^)]+)\)/g,(_,f)=>
  'url(data:font/woff2;base64,'+get(f,'base64')+')');
 const scripts=[];
 let html=get('ant-volley.html').replace('<script defer src="arcade/player.js"></script>','')
 .replace(/<script defer src="(.*?)"><\/script>/g,(_,f)=>{scripts.push(get(f));return ''})
 .replace('<link rel="stylesheet" href="ants/style.css">',()=>'<style>'+css+'</style>');
 if(!embedded)html=html.replace(/<a id="back".*?<\/a>/,'<span id="back">Pocket Arcade</span>');
 else scripts.push("document.getElementById('back').onclick=e=>{e.preventDefault();parent.postMessage('close-volley','*')}");
 return html.replace('</body>',()=>'<script>\n'+scripts.join('\n').replace(/<\/script/ig,'<\\/script')+'\n</script>\n<!--\n'+get('ants/THREE-LICENSE.txt')+'\n'+get('arcade/fonts/LICENSE')+'\n-->\n</body>')
}
module.exports=bundle;
if(require.main===module)fs.writeFileSync(process.argv[2],bundle());
