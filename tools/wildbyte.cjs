// Portable edition with all assets and licenses embedded. No service worker.
const fs=require('node:fs'),path=require('node:path');
function build(){
 const read=(name,format='utf8')=>fs.readFileSync(path.join(__dirname,'..',name),format);
 const css=read('wildbyte/style.css').replace(/url\(\.\.\/(arcade\/fonts\/[^)]+)\)/g,
  (_,file)=>'url(data:font/woff2;base64,'+read(file,'base64')+')');
 const scripts=[];
 const page=read('wildbyte.html').replace(/<a id="back".*?<\/a>/,'')
  .replace('<link rel="stylesheet" href="arcade/sponsors.css">','')
  .replace('<link rel="stylesheet" href="wildbyte/style.css">',()=>'<style>'+css+'</style>')
  .replace(/<script defer src="([^"]+)"><\/script>/g,(_,src)=>{
   if(!['arcade/install.js','arcade/sponsors.js','arcade/access.js','arcade/campaign.js'].includes(src))scripts.push('<script>'+read(src).replace(/<\/script/gi,'<\\/script')+'\n</script>');
   return ''
  });
 return page.replace('</body>',()=>scripts.join('\n')+'\n<!--\n'+read('ants/THREE-LICENSE.txt')+'\n'+read('arcade/fonts/LICENSE')+'\n-->\n</body>')
}
module.exports=build;
if(require.main===module)fs.writeFileSync(process.argv[2],build());
