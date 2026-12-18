// The Google session and saves require a web origin. Portable builds link to the live game.
const fs=require('node:fs');
const url='https://pocket-arcade.singdev.workers.dev/ant-volley.html';
module.exports=url;
if(require.main===module)fs.writeFileSync(process.argv[2],
 '<!doctype html><meta charset="utf-8"><title>Perjuangan Semut Reborn</title><a href="'+url+'">Perjuangan Semut Reborn · Sign in with Google to play online</a>');
