const assert=require('node:assert/strict')
const create=require('./random-defense')
const original=Math.random
{
 const {s,add,input,tick}=create('123456')
 add(1);input(1,{k:'ready'});assert.equal(s.phase,'wait')
 for(let i=2;i<=5;i++)add(i)
 assert.deepEqual(s.p.map(p=>p.i),[0,1,2,3])
 input(1,{k:'ready'})
 Math.random=()=>.25
 const p=s.p[0],a=p.towers
 p.g=1600
 for(let slot=0;slot<16;slot++)input(1,{k:'build',slot})
 assert.equal(p.g,0);assert.equal(a.length,52)
 assert.equal(s.p[1].towers[0],null)
 for(let d=1;d<16;d*=2)for(let slot=0;slot<16;slot+=2*d)
   input(1,{k:'merge',slot,uid:a[slot].id,from:slot+d,source:a[slot+d].id})
 assert.equal(a[0].lv,5)
 assert.equal(a.filter(Boolean).length,1)
}
{
 const {s,add,input,tick}=create()
 add(1);input(1,{k:'ready'});input(1,{k:'ready'})
 for(let i=0;i<750;i++)tick()
 assert.equal(s.lives,2)
 for(let i=0;i<3500;i++)tick()
 assert.equal(s.phase,'lost')
}
let make=create
for(const collect of [false,true])for(let n=1;n<=4;n++){
let results=[]
for(let trial=0;trial<12;trial++){
let seed=trial+1;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
let {s,input,add,tick}=make()
for(let i=1;i<=n;i++)add(i,'n')
input(1,{k:'ready'})
let limit=40000
while(!['lost','won'].includes(s.phase)&&--limit){
 if(s.phase==='prep')for(let p of s.p){
 if(collect&&s.w>=16)for(let t of p.towers.filter(t=>t?.lv>=3).sort((a,b)=>b.lv-a.lv)){
  if(p.g>=350)input(p.id,{k:'upgrade',e:t.e,rank:p.boost[t.e]})
 }
 let a=p.towers,order=[48,49,50,51,...Array.from({length:48},(_,i)=>i)]
 for(let j=0;j<100;j++){
 let i=order.find(i=>{let t=a[i];return t&&(!collect||p.quests[t.lv-1]!=null||a.filter(b=>b&&b.lv===t.lv&&b.e===t.e).length>=3)&&t.lv<5&&a.some((b,k)=>b&&k!==i&&b.e===t.e&&t.lv===b.lv)})
 if(i>=0){
 let k=a.findIndex((t,k)=>k!==i&&t?.e===a[i].e&&t.lv===a[i].lv)
 input(p.id,{k:'merge',from:k,source:a[k].id,slot:i,uid:a[i].id});continue
 }
 if(p.g<100||!a.includes(null))break
 input(p.id,{k:'build',slot:order.find(i=>!a[i])})
 }
 input(p.id,{k:'ready'})
 }
 tick()
}
assert.ok(limit>0);if(s.phase==="won")assert.equal(s.w,30)
results.push(s.w+'-'+s.lives)
}
if(collect)assert.ok(results.some(x=>x.startsWith("30-")&&x!=="30-0"))
console.log(collect,n,results.join(' '))
}
Math.random=original
{
 const {s,add,input,tick}=create()
 add(1);input(1,{k:'ready'})
 input(1,{k:'build',slot:51});input(1,{k:'build',slot:52})
 assert.equal(s.p[0].g,300)
 input(1,{k:'sell',slot:51,uid:s.p[0].towers[51].id})
 input(1,{k:'ready'})
 const path=[]
 for(let t=0;t<600&&s.lives===20;t++){
  tick()
  let z=s.z[0]
  if(s.lives===20){
   for(let [x,y] of [[633,288],[487,288],[560,361],[560,215]])assert.ok(Math.hypot(z.x-x,z.y-y)>33)
   if(Math.abs(z.x-560)>200&&Math.abs(z.y-288)>100){
    let sector=(z.x>560?0:2)+(z.y>288?1:2)
    if(sector!==path.at(-1))path.push(sector)
   }
  }
 }
 assert.deepEqual(path,[1,2,3,4])
 assert.equal(s.lives,19)
}
for(let w=1;w<=30;w++){
 const {s,add,input,tick}=create()
 add(1);input(1,{k:'ready'});s.w=w;input(1,{k:'ready'})
 do tick();while(s.left)
 const bosses=s.z.filter(z=>z.boss)
 assert.equal(bosses.length,w%5===0?1:0)
 if(w%5===0)assert.equal(s.z.length,1)
 else {
  assert.equal(s.z.length,2*(9+Math.floor(w/3)))
  const old=Math.round(1.3*(.88+.021*w)*Math.round(49+18*w+3.9*w*w))
  assert.ok(s.z.every(z=>z.h===Math.round(old*.6)))
 }
 if(bosses.length){
  assert.equal(bosses[0].kind,[10,10,11,11,15,12][w/5-1])
  s.z=bosses
  for(let j=0;j<600&&s.phase==='fight';j++)tick()
  assert.equal(s.lives,w===30?0:15)
 }
}
{
 const {s,add,input}=create('123456')
 add(1);add(2);input(1,{k:'ready'})
 const p=s.p[0],q=s.p[1]
 let gold=400
 for(let lv of [2,1,3,4,5]){
  p.towers.fill(null)
  for(let i=0;i<5;i++)p.towers[i]={id:100+i,lv,e:i}
  p.towers[5]={id:105,lv,e:0}
  p.towers[6]={id:106,lv:lv===1?2:1,e:5}
  Math.random=()=>0
  input(1,{k:'build',slot:7});gold-=100
  assert.equal(p.g,gold)
  for(let run=0;run<2;run++){
   if(lv===1){
    Math.random=()=>.99;p.towers[8]=null
    input(1,{k:'build',slot:8});gold-=100
   }else{
    for(let i of [8,9])p.towers[i]={id:100+i,e:5,lv:lv-1}
    input(1,{k:'merge',slot:8,from:9,source:109,uid:108})
   }
   if(!run)gold+=[500,900,1800,3000,4000][lv-1]
   assert.equal(p.g,gold);assert.equal(q.g,400)
  }
 }
 assert.deepEqual(p.quests,[0,0,0,0,0])
 Math.random=original
}
for(const lv of [1,2,3,4,5])for(let e=0;e<6;e++){
 const {s,input,add,tick}=create()
 add(1);input(1,{k:'ready'})
 const p=s.p[0]
 p.g=2000
 for(let rank=0;rank<6;rank++){
  input(1,{k:'upgrade',e,rank})
  input(1,{k:'upgrade',e,rank})
 }
 assert.equal(p.g,1000);assert.equal(p.boost[e],5)
 p.towers[48]={lv,e,cd:0}
 s.phase='fight'
 const z={i:0,x:600,y:300,h:50000,d:0}
 s.z=[z,{...z}]
 Math.random=()=>0
 tick()
 assert.equal(!!z.wet,lv>=3&&e===0)
 assert.equal(!!z.chill,lv>=3&&e===5)
 assert.equal(!!z.poison,lv>=3&&e===4)
 assert.equal(s.shots.length,lv>=3&&[1,2,3].includes(e)?2:1)
 Math.random=original
}
for(let n=1;n<=4;n++)for(let hp of [1,6,20])for(let leak of [true,false]){
 const {s,input,add,tick}=create()
 for(let i=1;i<=n;i++)add(i)
 input(1,{k:'ready'});s.w=30;s.lives=hp
 for(let i=1;i<=n;i++)input(i,{k:'ready'})
 tick()
 for(const z of s.z)if(leak&&z.i===n-1)z.d=1e6;else z.h=0
 tick()
 assert.equal(s.phase,leak?'lost':'won')
 assert.equal(s.lives,leak?0:hp)
}
for(const speed of [1.5,2,3]){
 const run=create()
 run.add(1);run.input(1,{k:'ready'})
 for(let f=0;f<20;f++)run.advance(speed)
 assert.equal(run.s.time,20*speed)
 assert.equal(run.s.t,600-20*speed)
}
{
 const r=create()
 r.add(1);r.input(1,{k:'ready'})
 for(let i=0;i<399;i++)r.advance()
 assert.equal(r.s.phase,'prep')
 r.advance();assert.equal(r.s.phase,'fight')
 r.s.z=[];r.s.left=0;r.tick()
 assert.equal(r.s.t,450)
 for(let i=0;i<300;i++)r.advance()
 assert.equal(r.s.phase,'fight')
}
