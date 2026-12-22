// Google Identity Services popup. Saves and sessions are scoped to this game only.
import '../ants/match.js';
import {track,funnel} from './reborn-activity.js';
import * as rival from './rival.js';
import {readJson,validEmail} from './store.js';
const V=globalThis.Volley;
const cookieName='__Host-reborn',challenge='__Host-reborn-nonce';
const seconds=()=>Math.floor(Date.now()/1000);
const token=()=>crypto.randomUUID()+crypto.randomUUID();
const cookie=(name,value,ttl)=>name+'='+value+'; HttpOnly; Secure; Path=/; SameSite=Lax; Max-Age='+ttl;
function readCookie(req,name){
 return (req.headers.get('cookie')||'').split(';').map(c=>c.trim()).find(c=>c.startsWith(name+'='))?.slice(name.length+1)||''
}
function reply(data,status=200,cookies=[]){
 const headers=new Headers({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});
 for(const c of cookies)headers.append('Set-Cookie',c);
 return Response.json(data,{status,headers})
}
const error=(code,message)=>reply({error:message},code);
const bytes=v=>Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const decode=v=>JSON.parse(new TextDecoder().decode(bytes(v)));
let certs;
async function googleKey(kid){
 if(!certs||seconds()>=certs.until){
  const response=await fetch('https://www.googleapis.com/oauth2/v3/certs');
  if(!response.ok)throw Error('Google signing keys unavailable');
  const age=Number(/max-age=(\d+)/.exec(response.headers.get('cache-control'))?.[1]||300);
  certs={keys:(await response.json()).keys,until:seconds()+Math.min(age,21600)}
 }
 return certs.keys.find(k=>k.kid===kid&&k.kty==='RSA'&&k.alg==='RS256'&&k.use==='sig')
}
async function identity(jwt,audience,nonce){
 if(typeof jwt!=='string'||!nonce)return;
 const parts=jwt.split('.');
 if(parts.length!==3)return;
 let head,payload,signature;
 try{head=decode(parts[0]);payload=decode(parts[1]);signature=bytes(parts[2])}catch{return}
 if(head?.alg!=='RS256'||typeof head.kid!=='string'||!payload)return;
 const key=await googleKey(head.kid);
 if(!key)return;
 const alg='RSASSA-PKCS1-v1_5';
 const publicKey=await crypto.subtle.importKey('jwk',key,{name:alg,hash:'SHA-256'},false,['verify']);
 const data=new TextEncoder().encode(parts[0]+'.'+parts[1]);
 if(!await crypto.subtle.verify(alg,publicKey,signature,data))return;
 const {iss,aud,exp,iat,email,email_verified,sub,azp}=payload;
 if(!['accounts.google.com','https://accounts.google.com'].includes(iss)||aud!==audience||
  (azp&&azp!==audience)||payload.nonce!==nonce||!Number.isInteger(exp)||exp<=seconds()||
  !Number.isInteger(iat)||iat>seconds()+60||iat<seconds()-660||!validEmail(email)||email_verified!==true||
  typeof sub!=='string'||!sub||sub.length>255)return;
 return {sub,email}
}
const schema=[
 'CREATE TABLE IF NOT EXISTS reborn_rooms (code TEXT PRIMARY KEY, host TEXT NOT NULL, guest TEXT, game TEXT NOT NULL, revision INTEGER NOT NULL, expires INTEGER NOT NULL)',
 'CREATE INDEX IF NOT EXISTS reborn_room_expiry ON reborn_rooms(expires)',
 'CREATE TABLE IF NOT EXISTS reborn_emotes (code TEXT NOT NULL, seat INTEGER NOT NULL, n INTEGER NOT NULL, emote INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (code, seat))',
 'CREATE TABLE IF NOT EXISTS reborn_sessions (id TEXT PRIMARY KEY, subject TEXT NOT NULL, email TEXT NOT NULL, expires INTEGER NOT NULL)',
 'CREATE INDEX IF NOT EXISTS reborn_expiry ON reborn_sessions(expires)',
 'CREATE TABLE IF NOT EXISTS reborn_saves (subject TEXT PRIMARY KEY, revision INTEGER NOT NULL, data TEXT NOT NULL)'
];
const ready=new WeakMap();
async function setup(db){
 if(!ready.has(db))ready.set(db,db.batch(schema.map(sql=>db.prepare(sql))).catch(e=>{ready.delete(db);throw e}));
 await ready.get(db)
}
const starter=['leaf','berry'];
const initial=()=>({cleared:0,gear:[...starter],best:{},stage:0,seed:0});
const source=body=>body.source==='meta'?'meta':'other';
async function read(db,user){
 const row=await db.prepare('SELECT revision,data FROM reborn_saves WHERE subject=?').bind(user).first();
 const data=row?JSON.parse(row.data):initial();
 // Existing players receive their past first-clear rewards once, on the next save.
 if(data.coins===undefined){
  data.coins=0;
  for(let i=0;i<data.cleared;i++)data.coins+=V.prize(i,true);
  data.owned=[];data.look={}
 }
 return {revision:row?.revision||0,ult:0,...data}
}
async function hash(raw){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),v=>v.toString(16).padStart(2,'0')).join('')
}
export async function reborn(request,env){
 const url=new URL(request.url),op=url.pathname.slice('/api/reborn/'.length);
 if(request.method!=='POST')return error(405,'method');
 if(request.headers.get('origin')!==url.origin||!request.headers.get('content-type')?.startsWith('application/json'))return error(403,'origin');
 const body=await readJson(request,10000);
 if(!body||typeof body!=='object')return error(400,'body');
 const client=env.GOOGLE_CLIENT_ID?.trim();
 if(!client||!client.endsWith('.apps.googleusercontent.com'))return error(503,'configuration');
 const db=env.DB;
 await setup(db);
 // Anonymous counts of the steps before sign-in: a visit, a guest battle, a guest win.
 // Only the day, the step and whether the visit came from a Meta ad are kept.
 if(op==='funnel'){
  if(!['visit','play','win'].includes(body.event))return error(400,'event');
  await funnel(db,source(body),body.event);
  return reply({})
 }
 const id=await hash(readCookie(request,cookieName));
 const session=await db.prepare('SELECT subject,email FROM reborn_sessions WHERE id=? AND expires>?').bind(id,seconds()).first();
 // A tab left open when another user signs in must never apply its kit to the new account.
 if(session&&op!=='session'&&op!=='login'&&body.sessionTag!==id.slice(0,24))return error(401,'session');
 if(op==='logout'){
  const removed=await db.prepare('DELETE FROM reborn_sessions WHERE id=?').bind(id).run();
  if(session&&removed.meta.changes)await track(db,session,'logout');
  return reply({},200,[cookie(cookieName,'',0),cookie(challenge,'',0)])
 }
 if(op==='session'){
  if(session){
   const save=await read(db,session.subject);
   await track(db,session,'resume');
   return reply({sessionTag:id.slice(0,24),email:session.email,save})
  }
  const nonce=token();
  return reply({client,nonce},200,[cookie(challenge,nonce,600)])
 }
 if(op==='login'){
  const user=await identity(body.credential,client,readCookie(request,challenge));
  if(!user)return error(401,'google');
  const raw=token(),ttl=604800,sessionId=await hash(raw);
  await db.batch([
   db.prepare('DELETE FROM reborn_sessions WHERE expires<=? OR id=?').bind(seconds(),id),
   db.prepare('INSERT INTO reborn_sessions VALUES (?,?,?,?)').bind(sessionId,user.sub,user.email,seconds()+ttl)
  ]);
  await track(db,{subject:user.sub,email:user.email},'login');
  await funnel(db,source(body),'signin');
  return reply({sessionTag:sessionId.slice(0,24),email:user.email,save:await read(db,user.sub)},200,[cookie(cookieName,raw,ttl),cookie(challenge,'',0)])
 }
 if(!session)return error(401,'session');
 if(op.startsWith('room-'))return room(db,session,op,body);
 const {revision,...save}=await read(db,session.subject);
 if(body.revision!==revision)return error(409,'conflict');
 let reward;
 if(op==='dress'){
  const {slot,item,buy}=body;
  if(typeof slot!=='string'||!Object.hasOwn(V.wardrobe,slot))return error(400,'slot');
  if(item===null)delete save.look[slot];
  else{
   const options=V.wardrobe[slot];
   if(typeof item!=='string'||!Object.hasOwn(options,item))return error(400,'item');
   if(!save.owned.includes(item)){
    if(buy!==true)return error(400,'locked');
    if(save.coins<options[item])return error(400,'coins');
    save.coins-=options[item];save.owned.push(item)
   }
   save.look[slot]=item
  }
 }else if(op==='equip'||op==='start'||op==='duel'){
  if(!V.loadout(body.gear,save.cleared))return error(400,'gear');
  if(op==='equip'&&body.ult!==undefined){
   if(!Number.isInteger(body.ult)||!V.ultimates[body.ult]||V.ultimates[body.ult].unlock>save.cleared)return error(400,'ult');
   save.ult=body.ult
  }
  save.gear=body.gear;
  save.seed=0;
  if(op==='start'||op==='duel'){
   if(!Number.isInteger(body.stage)||!V.stages[body.stage]||body.stage>save.cleared)return error(400,'stage');
   if(op==='start'){
    // A page loaded before a rules update keeps playing, and is replayed, by the rules it runs.
    save.stage=body.stage;save.campaignRules=body.rules===V.campaignRules?V.campaignRules:4;
    save.seed=crypto.getRandomValues(new Uint32Array(1))[0]||1
   }
  }
 }else if(op==='clear'){
  if(!save.seed||body.seed!==save.seed||!V.replay(save.stage,save.gear,save.seed,body.moves,save.ult,save.campaignRules??3))return error(400,'result');
  const first=save.stage>=save.cleared;
  reward={first,coins:V.prize(save.stage,first)};
  save.coins+=reward.coins;
  save.best[save.stage]=Math.min(save.best[save.stage]||Infinity,body.moves.length);
  save.cleared=Math.max(save.cleared,save.stage+1);save.seed=0
 }else if(op==='claim'){
  // A stage 1 win played as a guest, before signing in. It counts once, on an account with no
  // cleared stage, and only if the moves win stage 1 with the starting kit and the given seed.
  const seed=body.seed;
  if(save.cleared!==0||!Number.isInteger(seed)||seed<1||seed>0xffffffff||
   !V.replay(0,starter,seed,body.moves,0,body.rules===V.campaignRules?V.campaignRules:4))return error(400,'result');
  reward={first:true,coins:V.prize(0,true)};
  save.coins+=reward.coins;save.best[0]=body.moves.length;save.cleared=1;save.stage=0;save.seed=0
 }else return error(404,'route');
 const result=await db.prepare(
  'INSERT INTO reborn_saves (subject,revision,data) VALUES (?1,?2,?3) ON CONFLICT(subject) DO UPDATE SET revision=?2,data=?3 WHERE revision=?4'
 ).bind(session.subject,revision+1,JSON.stringify(save),revision).run();
 if(!result.meta.changes)return error(409,'conflict');
 await track(db,session,op,['equip','dress'].includes(op)?null:op==='duel'?body.stage:save.stage,['clear','claim'].includes(op)?body.moves.length:null);
 if(op==='claim')await funnel(db,source(body),'claim');
 return reply({reward,save:{revision:revision+1,...save}})
}
// A room stores only a seed, two loadouts and the accepted inputs. Neither peer
// supplies the score, the wind, or the outcome. A revision admits one move at a time.
// Quick match: a player who finds no one waiting opens a match room and polls it. Each poll keeps it
// open for another WAIT seconds, so a closed tab drops out of the queue. The next player to search
// takes the oldest open match room; the arena is drawn from the stages both players have unlocked.
// After PATIENCE seconds without another player, the computer opponent in rival.js takes the seat.
const WAIT=30,PATIENCE=60;
// Players only ever see each other's nickname, drawn from a one-way hash. An email or name never leaves the account.
const nickA=['Turbo','Kilat','Bara','Badai','Rimba','Nova','Guntur','Pixel','Madu','Raja','Ninja','Kabut','Comet','Jingga','Topan','Bintang'];
const nickB=['Semut','Pip','Antena','Helm','Durian','Jamur','Roket','Meriam','Capit','Beri','Rayap','Koloni','Sarang','Daun','Kawah','Biji'];
async function nickname(key){
 const h=await hash('nickname:'+key),n=i=>parseInt(h.slice(i,i+2),16);
 return nickA[n(0)%16]+nickB[n(2)%16]+(10+n(4)%90)
}
function seatGuest(game,guest,name){
 game.kits.push(guest.gear);game.looks??=[{}];game.looks.push(guest.look);
 game.ults??=[0];game.ults.push(guest.ult);
 if(game.names)game.names.push(name)
}
// What a player receives of a room. The opponent's timing stays on the server.
function table(code,seat,{bot,since,...game},emotes=[]){return reply({code,seat,game,emotes})}
// One reaction per seat, replaced by the next. The count tells the other side a new one arrived.
// A reaction dated in the future shows up once its time comes.
const react=(db,code,seat,emote,at=Date.now())=>db.prepare(`INSERT INTO reborn_emotes VALUES(?1,?2,1,?3,?4)
 ON CONFLICT(code,seat) DO UPDATE SET n=n+1,emote=?3,at=?4 WHERE at<=?5`).bind(code,seat,emote,at,Date.now()-1500).run();
const botReact=(db,code,emote,delay)=>emote<0?null:react(db,code,1,emote,Date.now()+delay+Math.floor(Math.random()*2200));
const tidy=db=>db.prepare('DELETE FROM reborn_emotes WHERE code NOT IN (SELECT code FROM reborn_rooms)');
const dice=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const roomCode=()=>crypto.randomUUID().slice(0,8).toUpperCase();
async function match(db,session,expires,rules,waited=0){
 const user=session.subject,now=seconds(),save=await read(db,user),name=await nickname(user);
 await db.batch([db.prepare('DELETE FROM reborn_rooms WHERE expires<=? OR (host=? AND guest IS NULL)').bind(now,user),tidy(db)]);
 const {results}=await db.prepare(`SELECT code,host,game FROM reborn_rooms WHERE guest IS NULL AND host<>? AND expires>?
  AND json_extract(game,'$.match')=1 ORDER BY rowid LIMIT 5`).bind(user,now).all();
 for(const row of results){
  const game=JSON.parse(row.game);
  if(game.rules!==rules)continue;
  const host=await read(db,row.host);
  game.stage=dice()%(Math.min(V.stages.length-1,host.cleared,save.cleared)+1);
  seatGuest(game,save,name);
  const joined=await db.prepare('UPDATE reborn_rooms SET guest=?,game=?,revision=revision+1,expires=? WHERE code=? AND guest IS NULL AND expires>?')
   .bind(user,JSON.stringify(game),expires,row.code,now).run();
  if(!joined.meta.changes)continue;
  await track(db,session,'room-match',game.stage);
  return table(row.code,1,game)
 }
 const code=roomCode();
 const game={rules,match:true,since:now-waited,stage:0,seed:dice(),kits:[save.gear],looks:[save.look],ults:[save.ult],names:[name],moves:[]};
 if(waited>=PATIENCE){
  game.stage=dice()%(Math.min(V.stages.length-1,save.cleared)+1);
  seatGuest(game,rival.player(save),await nickname(token()));game.bot=rival.profile();
  await db.prepare("INSERT INTO reborn_rooms VALUES(?,?,'bot',?,0,?)").bind(code,user,JSON.stringify(game),expires).run();
  await botReact(db,code,rival.greet(),2800);
  await track(db,session,'room-bot',game.stage);
  return table(code,0,game)
 }
 await db.prepare('INSERT INTO reborn_rooms VALUES(?,?,NULL,?,0,?)').bind(code,user,JSON.stringify(game),now+WAIT).run();
 await track(db,session,'room-match');
 return table(code,0,game)
}
// The computer opponent answers on a poll, once its thinking time is over.
async function botTurn(db,row,game,expires){
 const state=V.duel(game);
 if(state.phase!=='aim'||state.turn!==1)return game;
 const shot=[rival.shoot(state,game.bot,(game.moves.length-1)/2),[48,55,0,0]].find(input=>V.move(state,input));
 if(!shot)return game;
 const next={...game,moves:[...game.moves,shot]};
 const changed=await db.prepare('UPDATE reborn_rooms SET game=?,revision=revision+1,expires=? WHERE code=? AND revision=?')
  .bind(JSON.stringify(next),expires,row.code,row.revision).run();
 if(!changed.meta.changes)return game;
 const {damage,over}=rival.outcome(state);
 if(damage&&!over)await botReact(db,row.code,rival.gloat(),4500);
 return next
}
async function room(db,session,op,body){
 const user=session.subject;
 const expires=seconds()+3600;
 // A page loaded before a rules update only knows the earlier ones, so its duels run by those.
 const rules=body.rules===V.rules?V.rules:5;
 // A search that lapsed while its tab was hidden goes on counting from where it was.
 if(op==='room-match')return match(db,session,expires,rules,Number.isInteger(body.waited)?Math.min(PATIENCE,Math.max(0,body.waited)):0);
 if(op==='room-create'){
  const save=await read(db,user);
  if(!Number.isInteger(body.stage)||!V.stages[body.stage]||body.stage>save.cleared)return error(400,'stage');
  const code=roomCode();
  const game={rules,stage:body.stage,seed:dice(),kits:[save.gear],looks:[save.look],ults:[save.ult],names:[await nickname(user)],moves:[]};
  await db.batch([
   db.prepare('DELETE FROM reborn_rooms WHERE expires<=? OR (host=? AND guest IS NULL)').bind(seconds(),user),
   db.prepare('INSERT INTO reborn_rooms VALUES(?,?,NULL,?,0,?)').bind(code,user,JSON.stringify(game),expires),tidy(db)
  ]);
  await track(db,session,op,game.stage);
  return table(code,0,game)
 }
 const code=body.code;
 if(typeof code!=='string'||!(/^[A-F0-9]{8}$/.test(code)))return error(400,'code');
 const row=await db.prepare('SELECT * FROM reborn_rooms WHERE code=? AND expires>?').bind(code,seconds()).first();
 if(!row)return error(404,'closed');
 let game=JSON.parse(row.game);
 // Existing rooms keep their original cover and shot rules until they expire.
 if(![2,3,5,V.rules].includes(game.rules))return error(404,'closed');
 let seat=row.host===user?0:row.guest===user?1:-1;
 if(op==='room-join'&&seat<0){
  if(row.guest)return error(409,'full');
  if(game.match)return error(403,'private');
  if(game.rules>rules)return error(404,'closed');
  seatGuest(game,await read(db,user),await nickname(user));seat=1;
  const joined=await db.prepare('UPDATE reborn_rooms SET guest=?,game=?,revision=revision+1,expires=? WHERE code=? AND guest IS NULL')
   .bind(user,JSON.stringify(game),expires,code).run();
  if(!joined.meta.changes)return error(409,'full');
  await track(db,session,op,game.stage)
 }else if(seat<0)return error(403,'private');
 else if(op==='room-leave'){
  const removed=await db.prepare('DELETE FROM reborn_rooms WHERE code=?').bind(code).run();
  await tidy(db).run();
  if(removed.meta.changes)await track(db,session,op,game.stage);
  return reply({})
 }else if(op==='room-fire'){
  if(game.kits.length!==2||game.moves.length!==body.ply||seat!==body.ply%2||game.moves.length>=120)return error(409,'turn');
  const state=V.duel(game);
  if(!V.move(state,body.shot))return error(400,'shot');
  game.moves.push(body.shot);
  let hurt=0;
  if(game.bot){
   // Time to watch the shot land, then to think.
   game.bot.at=Date.now()+6000+Math.floor(Math.random()*5500);
   const {damage,over}=rival.outcome(state);hurt=over?0:damage
  }
  const changed=await db.prepare('UPDATE reborn_rooms SET game=?,revision=revision+1,expires=? WHERE code=? AND revision=?')
   .bind(JSON.stringify(game),expires,code,row.revision).run();
  if(!changed.meta.changes)return error(409,'turn');
  if(hurt)await botReact(db,code,rival.wince(),3800);
  await track(db,session,op,game.stage)
 }else if(op==='room-emote'){
  if(game.kits.length!==2)return error(409,'turn');
  if(!Number.isInteger(body.emote)||!V.emotes[body.emote])return error(400,'emote');
  const sent=await react(db,code,seat,body.emote);
  if(sent.meta.changes&&game.bot)await botReact(db,code,rival.answer(body.emote),1500);
  return reply({sent:!!sent.meta.changes})
 }else if(op==='room-get'&&game.match&&!row.guest&&seat===0){
  if(seconds()-game.since>=PATIENCE){
   // Give up the open seat first. If a player took it just now, that duel goes ahead.
   const open=await db.prepare('DELETE FROM reborn_rooms WHERE code=? AND guest IS NULL').bind(code).run();
   return open.meta.changes?match(db,session,expires,game.rules,PATIENCE):room(db,session,op,body)
  }
  await db.prepare('UPDATE reborn_rooms SET expires=? WHERE code=? AND guest IS NULL').bind(seconds()+WAIT,code).run()
 }else if(op==='room-get'&&game.bot&&game.moves.length%2&&game.moves.length<120&&Date.now()>=game.bot.at){
  game=await botTurn(db,row,game,expires)
 }else if(op!=='room-get'&&op!=='room-join')return error(404,'route');
 const {results}=await db.prepare('SELECT seat,n,emote FROM reborn_emotes WHERE code=? AND at<=?').bind(code,Date.now()).all();
 return table(code,seat,game,results)
}
