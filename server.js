const http=require('node:http'),game=require('./engine'),html=require('fs').readFileSync(__dirname+'/Camp.html'),{randomUUID,randomInt}=require('crypto')
const rooms=new Map,users=new Map
http.createServer((req,res)=>{
let u=new URL(req.url,'http://localhost'),q=u.searchParams
if(u.pathname==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html)}
if(u.pathname==='/join'){
let mode=q.get('mode'),r
if(mode==='join')r=rooms.get(q.get('code'))
else{
if(mode==='random')r=[...rooms.values()].find(r=>r.s.open&&r.s.phase==='wait')
if(!r){let code;do code=String(randomInt(100000,1000000));while(rooms.has(code))
r=game(code,mode==='random');rooms.set(code,r)}
}
res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','X-Accel-Buffering':'no'})
if(!r||r.s.phase!=='wait'||r.s.p.length>=4)return res.end('data: {}\n\n')
let token=randomUUID(),id=randomUUID()
r.add(id,q.get('name'),Number(q.get('skin')));users.set(token,{r,id,res})
res.write('data: '+JSON.stringify({token,id})+'\n\n')
res.on('close',()=>{users.delete(token);r.s.p=r.s.p.filter(p=>p.id!==id);if(!r.s.p.length)rooms.delete(r.s.code)})
return
}
if(req.method==='POST'&&users.has(req.headers.authorization)){
let {r,id}=users.get(req.headers.authorization),b=''
req.on('data',c=>{if(b.length<1024)b+=c})
req.on('end',()=>{try{let m=JSON.parse(b);if(m?.k==='move'&&Number.isSafeInteger(m.seq)){
let player=r.s.p.find(p=>p.id===id)
if(player&&m.seq>(player.u?.seq||0))r.input(id,m)
}else if(m)r.input(id,m)}catch{}res.end()});return}
res.writeHead(404);res.end()
}).listen(process.env.PORT||8080)
setInterval(()=>{for(let r of rooms.values())r.tick()
const packets=new Map()
for(let {r,res} of users.values())if(!res.writableNeedDrain){
if(!packets.has(r))packets.set(r,'data: '+JSON.stringify(r.s)+'\n\n')
res.write(packets.get(r))
}},50)
