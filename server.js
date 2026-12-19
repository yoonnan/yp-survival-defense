const http=require('node:http'),game=require('./engine'),html=require('fs').readFileSync(__dirname+'/Camp.html'),{randomUUID,randomInt}=require('crypto')
const randomDefense=require('./random-defense')
const rooms=new Map(),users=new Map(),seats=new Map(),grace=120000
function log(event,r,detail={}){
console.log(JSON.stringify({time:new Date().toISOString(),event,match:r?.trace,wave:r?.s.w,phase:r?.s.phase,...detail}))
}
function remove(u){
const {r,p}=u
clearTimeout(u.timer);users.delete(u.token);seats.delete(u.key)
r.s.p=r.s.p.filter(v=>v!==p)
if(!r.s.p.length)rooms.delete(r.s.code)
log('seat_released',r,{slot:p.i})
}
const packet=obj=>'data: '+JSON.stringify(obj)+'\n\n'
function attach(u,res){
const {r,p}=u,old=u.res
clearTimeout(u.timer);users.delete(u.token)
u.token=randomUUID();users.set(u.token,u);u.res=res
if(old)old.end(packet({replaced:true}))
p.u={};p.away=false
log(u.since?'resumed':'joined',r,{slot:p.i,gapMs:u.since?Date.now()-u.since:0})
u.since=0
res.on('close',()=>{
if(u.res!==res)return
users.delete(u.token);u.res=null;u.since=Date.now()
p.away=true;p.u={};p.ready=false
log('stream_closed',r,{slot:p.i,bytes:res.socket?.bytesWritten})
if(['lost','won'].includes(r.s.phase))return remove(u)
u.timer=setTimeout(()=>remove(u),grace)
})
res.write(packet({token:u.token,id:p.id,key:u.key,code:r.s.code}))
res.write(packet(r.s))
}
http.createServer((req,res)=>{
let url
try{url=new URL(req.url,'http://localhost')}catch{return res.writeHead(400).end()}
let q=url.searchParams
if(url.pathname==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('X-YP-Version','78');res.setHeader('Cache-Control','no-store');return res.end(html)}
if(url.pathname==='/join'){
res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no'})
let td=q.get('td')==='1',pace=!td&&q.get('pace')==='2'?2:1,mode=q.get('mode'),hard=!td&&q.get('hard')==='1',r
if(mode==='resume'){
let u=seats.get(req.headers.authorization)
if(!u||!!u.r.s.td!==td||u.r.s.code!==q.get('code'))return res.end(packet({expired:true}))
return attach(u,res)
}
if(mode==='join')r=rooms.get(q.get('code'))
else if(mode==='random'||mode==='create'){
if(mode==='random')r=[...rooms.values()].find(r=>!!r.s.td===td&&r.s.open&&r.s.pace===pace&&r.s.hard===hard&&r.s.phase==='wait'&&r.s.p.length<4&&!r.s.p.some(p=>p.away))
if(!r){let code;do code=String(randomInt(100000,1000000));while(rooms.has(code))
r=td?randomDefense(code,mode==='random'):game(code,mode==='random',undefined,false,hard);r.s.pace=pace;r.trace=randomUUID().slice(0,8);rooms.set(code,r)}
}
if(!r||!!r.s.td!==td||r.s.phase!=='wait'||r.s.p.length>=4)return res.end(packet({}))
r.add(randomUUID(),q.get('name'),Number(q.get('skin')))
let u={r,p:r.s.p.at(-1),key:randomUUID()}
seats.set(u.key,u);return attach(u,res)
}
if(url.pathname==='/input'&&req.method==='POST'){
let key=req.headers.authorization,u=users.get(key)
if(!u)return res.writeHead(401).end()
let {r,p}=u,b=''
req.on('data',c=>{if(b.length<1024)b+=c})
req.on('end',()=>{
if(users.get(key)!==u)return res.writeHead(401).end()
try{
let m=JSON.parse(b)
if(m?.k==='move'&&Number.isSafeInteger(m.seq)&&m.seq<=(p.u?.seq||0))return res.end()
let prev=r.s.signals.at(-1)
if(m)r.input(p.id,m)
if(m?.k==='signal'&&prev!==r.s.signals.at(-1)){
let event=packet({ping:r.s.signals.at(-1)})
for(let peer of users.values())if(peer.r===r&&peer.res&&!peer.res.destroyed)peer.res.write(event)
}
}catch{log('input_error',r,{slot:p.i});return res.writeHead(400).end()}
res.end()
});return}
res.writeHead(404);res.end()
}).listen(process.env.PORT||8080)
log('server_start')
process.on('uncaughtExceptionMonitor',err=>console.error('unexpected_exit',err.stack))
setInterval(()=>{
let packets=new Map()
for(let r of rooms.values()){
if(!r.s.p.some(p=>!p.away))continue
if(r.s.phase==='wait'&&r.s.p[0]?.away)r.s.p.sort((a,b)=>Number(a.away)-Number(b.away))
try{if(r.s.td)r.advance();else for(let step=0;step<r.s.pace;step++)r.tick();packets.set(r,packet(r.s))}
catch(e){log('match_error',r,{error:e.stack});r.s.phase='lost';packets.set(r,packet(r.s))}
}
for(let {r,res} of users.values())if(res&&!res.destroyed&&!res.writableNeedDrain&&packets.has(r))res.write(packets.get(r))
},50)
