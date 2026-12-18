// Run node tools/cache.cjs after changing a file in the offline shell.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
process.chdir(path.resolve(__dirname,'..'));
const index=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('arcade/device.css','utf8');
const assets=[...new Set(['index.html','classic.html','arcade/disc.css','dukung.html','feedback.html','img/qris.jpg','mods.js',
 ...Array.from(fs.readFileSync('ant-volley.html','utf8').matchAll(/(?:src|href)="(ants\/[^"]+)"/g),m=>m[1]),
 ...Array.from(fs.readFileSync('wildbyte.html','utf8').matchAll(/(?:src|href)="([^"#:]+)"/g),m=>m[1]),
 ...Array.from(index.matchAll(/(?:src|href)="([^"#:]+)"/g),m=>m[1]),
 ...Array.from(css.matchAll(/url\((fonts\/[^)]+)\)/g),m=>'arcade/'+m[1]),
 ...JSON.parse(fs.readFileSync('manifest.webmanifest','utf8')).icons.map(icon=>icon.src)
])].sort();
const original=fs.readFileSync('sw.js','utf8');
const template=original.replace(/^const VERSION=.*;$/m,"const VERSION='pending';")
 .replace(/^const ASSETS=.*;$/m,'const ASSETS='+JSON.stringify(assets)+';');
const hash=crypto.createHash('sha256').update(template);
for(const name of assets)hash.update(name).update(fs.readFileSync(name));
const result=template.replace("VERSION='pending'","VERSION='"+hash.digest('hex').slice(0,20)+"'");
if(process.argv.includes('--check')){
 if(original!==result)throw Error('Stale offline shell. Run node tools/cache.cjs')
}else fs.writeFileSync('sw.js',result);
console.log(assets.length+' game shell assets');
