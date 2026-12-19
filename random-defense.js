// Fixed 20 Hz simulation shared by the browser and Node.
const tdColors=['#6acbff','#ff794c','#7effbf','#ffe15d','#b2ee56','#cfa9ff']
const tdCenters=[[788,288],[172,288],[480,124],[480,452]]
const tdRoutes=tdCenters.map(([x,y],i)=>{
 const a=i===0?0:i===1?4:i===2?6:2
 const ring=[[128,0],[128,94],[0,94],[-128,94],[-128,0],[-128,-94],[0,-94],[128,-94]]
 let points=[[ [960,288],[0,288],[480,0],[480,576] ][i]]
 for(let j=0;j<=8;j++){
  let [u,v]=ring[(a+j)%8];points.push([x+u,y+v])
 }
 points.push([480,288])
 let length=0,segments=points.slice(1).map(([u,v],j)=>{
  let [x,y]=points[j],d=Math.hypot(u-x,v-y);length+=d
  return {x,y,dx:(u-x)/d,dy:(v-y)/d,d,end:length}
 })
 const pads=Array.from({length:16},(_,j)=>({x:x+[-82,-32,32,82][j%4],y:y+[-61,-24,24,61][j>>2]}))
 return {length,points,segments,pads}
})
function tdPosition(i,d){
 const route=tdRoutes[i],q=route.segments.find(o=>o.end>=d)
 if(!q)return {x:480,y:288}
 const k=d+q.d-q.end
 return {x:q.x+q.dx*k,y:q.y+q.dy*k}
}
function tdRange(t){return 112+t.lv*10}
function tdPower(t){return Math.round([19,21,10,17,18,14][t.e]*2.36**(t.lv-1))}
function tdHealth(w){return Math.round(49+18*w+3.9*w*w)}
function randomDefense(code='',open=false){
 let uid=0
 const s={td:true,code,open,phase:'wait',w:1,t:0,hp:500,lives:20,p:[],z:[],shots:[],signals:[],left:0,time:0}
 function add(id,name){
  if(s.phase!=='wait'||s.p.length>=4)return
  let i=[0,1,2,3].find(j=>!s.p.some(p=>p.i===j))
  s.p.push({id,name:Array.from(String(name||'YP').trim()).slice(0,10).join('')||'YP',i,g:400,ready:false,towers:Array(16).fill(null),u:{},kills:0})
 }
 function prep(){
  s.phase='prep';s.t=s.w===1?600:360
  for(let p of s.p)p.ready=false
 }
 function input(id,m){
  let p=s.p.find(o=>o.id===id)
  if(!p||p.away||!m)return
  if(s.phase==='wait'){
   if(m.k==='ready'&&p===s.p[0]&&(!code||s.p.length>=2)&&!s.p.some(v=>v.away))prep()
   return
  }
  if(!['prep','fight'].includes(s.phase))return
  if(m.k==='ready'&&s.phase==='prep'){p.ready=!p.ready;return}
  if(!Number.isInteger(m.slot)||m.slot<0||m.slot>=16)return
  let t=p.towers[m.slot]
  if(m.k==='build'&&!t&&p.g>=100){
   p.g-=100;p.towers[m.slot]={id:++uid,e:Math.floor(Math.random()*6),lv:1,a:0,cd:0}
   return
  }
  if(!t||m.uid!==t.id)return
  if(m.k==='sell'){
   p.g+=50*2**(t.lv-1);p.towers[m.slot]=null
  }
  if(m.k==='merge'&&Number.isInteger(m.from)&&m.from!==m.slot){
   let a=p.towers[m.from]
   if(!a||a.id!==m.source||a.e!==t.e||a.lv!==t.lv||t.lv>=5)return
   p.towers[m.from]=null;t.lv++;t.id=++uid;t.cd=0
  }
 }
 function spawn(){
  const boss=s.w%10===0&&s.left===1,h=tdHealth(s.w)*(boss?6:1)
  const kind=boss?9+s.w/10:(s.w-1)%10
  for(let p of s.p)s.z.push({id:++uid,i:p.i,d:0,kind,boss,runner:kind===1,h,max:h,...tdPosition(p.i,0)})
  s.left--;s.t=12
 }
 function shoot(p,t,slot,enemies){
  if(t.cd>0&&--t.cd>0)return
  let {x,y}=tdRoutes[p.i].pads[slot]
  let z=enemies.find(o=>o.h>0&&Math.hypot(o.x-x,o.y-y)<=tdRange(t))
  if(!z)return
  const power=tdPower(t)
  t.a=Math.atan2(z.y-y,z.x-x);t.cd=[10,14,5,12,11,12][t.e]
  function strike(o,m,from){
   o.h-=Math.round(power*m)
   s.shots.push({x:from.x,y:from.y,u:o.x,v:o.y,e:t.e,t:4,i:p.i})
  }
  strike(z,1,{x,y})
  if(t.e===0)z.wet=25
  if(t.e===1)for(let o of enemies)if(o!==z&&o.h>0&&Math.hypot(z.x-o.x,z.y-o.y)<66)strike(o,.55,z)
  if(t.e===3){
   let last=z,seen=new Set([z])
   for(let j=0;j<2;j++){
    let o=enemies.find(q=>!seen.has(q)&&q.h>0&&Math.hypot(q.x-last.x,q.y-last.y)<105)
    if(!o)break
    strike(o,.7,last);seen.add(o);last=o
   }
  }
  if(t.e===4){z.poison=30;z.venom=Math.max(z.venom||0,Math.ceil(power*.16))}
  if(t.e===5&&!z.immune){z.freeze=z.boss?4:10;z.immune=45}
 }
 function tick(){
  if(!['prep','fight'].includes(s.phase))return
  s.time++;s.shots=s.shots.filter(o=>--o.t>0)
  if(s.phase==='prep'){
   if(--s.t>0&&!s.p.every(p=>p.ready))return
   s.phase='fight';s.left=9+Math.floor(s.w/3);s.t=0
  }
  if(s.left&&--s.t<=0)spawn()
  for(let p of s.p){
   const list=s.z.filter(z=>z.i===p.i).sort((a,b)=>b.d-a.d)
   p.towers.forEach((t,i)=>{if(t)shoot(p,t,i,list)})
  }
  s.z=s.z.filter(z=>{
   const p=s.p.find(o=>o.i===z.i)
   if(!p)return false
   if(z.poison){if(z.poison%5===0)z.h-=z.venom;if(!--z.poison)z.venom=0}
   if(z.h<=0){p.kills++;p.g+=z.boss?60:5;return false}
   if(z.immune)z.immune--
   if(z.freeze)z.freeze--
   else z.d+=tdRoutes[z.i].length/(320-s.w*2)*(z.wet ? .72 : 1)
   if(z.wet)z.wet--
   if(z.d>=tdRoutes[z.i].length){s.lives=Math.max(0,s.lives-1);s.leak=s.time;return false}
   Object.assign(z,tdPosition(z.i,z.d));return true
  })
  s.hp=s.lives*25
  if(!s.lives){s.phase='lost';return}
  if(!s.left&&!s.z.length){
   if(s.w===30){s.phase='won';return}
   for(let p of s.p)p.g+=135
   s.w++;prep()
  }
 }
 return {s,add,input,tick}
}
if(typeof module!=='undefined')module.exports=randomDefense
