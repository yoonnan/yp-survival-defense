// Fixed 20 Hz simulation shared by the browser and Node.
const tdColors=['#6acbff','#ff794c','#7effbf','#ffe15d','#b2ee56','#cfa9ff']
const tdBosses={5:10,10:10,15:11,20:11,25:15,30:12}
const tdRoutes=Array.from({length:4}).map(()=>{
 const points=[[607,576],[607,325],[560,288]],pads=[]
 for(const [sx,sy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
  const xy=(x,y)=>[560+sx*x,288+sy*y]
  points.push(xy(47,37),xy(337,37),xy(337,253),xy(47,253),xy(47,37),[560,288])
  for(let y of [84,145,206])for(let x of [93,159,225,291]){
   let [u,v]=xy(x,y);pads.push({x:u,y:v})
  }
 }
 points.push([513,251],[409,251],[367,288],[193,288])
 for(let [x,y] of [[633,288],[487,288],[560,361],[560,215]])pads.push({x,y,core:true})
 let length=0,segments=points.slice(1).map(([u,v],j)=>{
  let [x,y]=points[j],d=Math.hypot(u-x,v-y);length+=d
  return {x,y,dx:(u-x)/d,dy:(v-y)/d,d,end:length}
 })
 return {length,points,segments,pads}
})
function tdPosition(i,d){
 const route=tdRoutes[i],q=route.segments.find(o=>o.end>=d)
 if(!q)return {x:193,y:288}
 const k=d+q.d-q.end
 return {x:q.x+q.dx*k,y:q.y+q.dy*k}
}
function tdRange(t){return 158+t.lv*13}
const tdBaseSpeed=1.5
const tdCosts=[80,120,180,260,360]
function tdPower(t,p){return Math.round([19,21,10,17,18,14][t.e]*2.36**(t.lv-1)*(1+.25*(p?.boost[t.e]||0)))}
function tdHealth(w){const base=Math.round(1.3*(.88+.021*w)*Math.round(49+18*w+3.9*w*w));return tdBosses[w]?base:Math.round(base*.6)}
const tdRewards=[500,900,1800,3000,4000]
function tdSets(p){
 const sets=tdRewards.map(()=>new Set())
 for(const t of p.towers)if(t)sets[t.lv-1].add(t.e)
 return sets
}
function randomDefense(code='',open=false){
 let uid=0
 const s={td:true,code,open,phase:'wait',w:1,t:0,hp:500,lives:20,p:[],z:[],shots:[],signals:[],left:0,time:0}
 function add(id,name){
  if(s.phase!=='wait'||s.p.length>=4)return
  let i=[0,1,2,3].find(j=>!s.p.some(p=>p.i===j))
  s.p.push({id,name:Array.from(String(name||'YP').trim()).slice(0,10).join('')||'YP',i,g:400,boost:tdColors.map(()=>0),quests:tdRewards.map(()=>null),ready:false,towers:Array(tdRoutes[i].pads.length).fill(null),u:{},kills:0})
 }
 function prep(){
  s.phase='prep';s.t=s.w===1?600:450
  for(let p of s.p)p.ready=false
 }
 function checkCollection(p){
  tdSets(p).forEach((set,j)=>{
   if(p.quests[j]===null&&set.size===6){
    p.quests[j]=s.time
    p.g+=tdRewards[j]
   }
  })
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
  if(m.k==='upgrade'){
   const e=m.e
   if(!Number.isInteger(e)||e<0||e>=6||p.boost[e]!==m.rank)return
   const cost=tdCosts[m.rank]
   if(cost&&p.g>=cost){p.g-=cost;p.boost[e]++}
   return
  }
  if(!Number.isInteger(m.slot)||m.slot<0||m.slot>=p.towers.length)return
  let t=p.towers[m.slot]
  if(m.k==='build'&&!t&&p.g>=100){
   p.g-=100;p.towers[m.slot]={id:++uid,e:Math.floor(Math.random()*6),lv:1,a:0,cd:0}
   checkCollection(p);return
  }
  if(!t||m.uid!==t.id)return
  if(m.k==='sell'){
   p.g+=50*2**(t.lv-1);p.towers[m.slot]=null
  }
  if(m.k==='merge'&&Number.isInteger(m.from)&&m.from!==m.slot){
   let a=p.towers[m.from]
   if(!a||a.id!==m.source||a.e!==t.e||a.lv!==t.lv||t.lv>=5)return
   p.towers[m.from]=null;t.lv++;t.id=++uid;t.cd=0;checkCollection(p)
  }
 }
 function spawn(){
  const boss=!!tdBosses[s.w],h=tdHealth(s.w)*(boss?4+s.w*.26-(s.p.length-1)*.55:1)
  const kind=boss?tdBosses[s.w]:(s.w-1)%10
  for(let p of s.p)s.z.push({id:++uid,i:p.i,d:0,kind,boss,runner:kind===1,h,max:h,...tdPosition(p.i,0)})
  s.left--;s.t=6
 }
 function shoot(p,t,slot,enemies){
  if(t.cd>0&&--t.cd>0)return
  let {x,y}=tdRoutes[p.i].pads[slot]
  let z=enemies.find(o=>o.h>0&&Math.hypot(o.x-x,o.y-y)<=tdRange(t))
  if(!z)return
  const power=tdPower(t,p)
  t.a=Math.atan2(z.y-y,z.x-x);t.cd=[10,14,5,12,11,12][t.e]
  function strike(o,m,from){
   o.h-=Math.round(power*m*(o.wet?1.25:1))
   s.shots.push({x:from.x,y:from.y,u:o.x,v:o.y,e:t.e,t:4,i:p.i,basic:t.lv<3})
  }
  strike(z,1,{x,y})
  if(t.lv<3)return
  if(t.e===0)z.wet=40
  if(t.e===1)for(let o of enemies)if(o!==z&&o.h>0&&Math.hypot(z.x-o.x,z.y-o.y)<66)strike(o,.55,z)
  if(t.e===2){
   const other=enemies.find(o=>o!==z&&o.h>0&&Math.hypot(o.x-x,o.y-y)<=tdRange(t))
   if(other)strike(other,.8,{x,y})
   else if(z.h>0)strike(z,.35,{x:x+12,y:y-9})
  }
  if(t.e===3&&Math.random()<.25){
   const live=enemies.filter(o=>o.h>0)
   const victim=live[Math.floor(Math.random()*live.length)]
   if(victim)strike(victim,3,{x:victim.x,y:0})
  }
  if(t.e===4){z.poison=30;z.venom=Math.max(z.venom||0,Math.ceil(power*.16))}
  if(t.e===5)z.chill=32
 }
 function tick(){
  if(!['prep','fight'].includes(s.phase))return
  s.time++;s.shots=s.shots.filter(o=>--o.t>0)
  if(s.phase==='prep'){
   if(--s.t>0&&!s.p.every(p=>p.ready))return
   s.phase='fight';s.left=tdBosses[s.w]?1:2*(9+Math.floor(s.w/3));s.t=0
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
   if(z.h<=0){p.kills++;p.g+=z.boss?60+5*(8+Math.floor(s.w/3)):2;return false}
   z.d+=tdRoutes[z.i].length/(575-s.w*3)*(z.chill?(z.boss?.86:.6):1)
   if(z.chill)z.chill--
   if(z.wet)z.wet--
   if(z.d>=tdRoutes[z.i].length){if(s.w===30&&z.boss){s.finalBreach=true;s.lives=0}
    else s.lives=Math.max(0,s.lives-(z.boss?5:1))
    s.leak=s.time;return false}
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
 // The browser and server each call this once per 50 ms frame.
 let carry=0
 function advance(speed=tdBaseSpeed){
  carry+=speed
  while(carry>=1){tick();carry--}
 }
 return {s,add,input,tick,advance}
}
if(typeof module!=='undefined')module.exports=randomDefense
