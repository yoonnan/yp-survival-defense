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
 assert.equal(s.lives,11)
 for(let i=0;i<3500;i++)tick()
 assert.equal(s.phase,'lost')
}
let make=create
for(let n=1;n<=4;n++){
let results=[]
for(let trial=0;trial<12;trial++){
let seed=trial+1;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
let {s,input,add,tick}=make()
for(let i=1;i<=n;i++)add(i,'n')
input(1,{k:'ready'})
let limit=40000
while(!['lost','won'].includes(s.phase)&&--limit){
 if(s.phase==='prep')for(let p of s.p){
 let a=p.towers,order=[48,49,50,51,...Array.from({length:48},(_,i)=>i)]
 for(let j=0;j<100;j++){
 let i=order.find(i=>{let t=a[i];return t&&t.lv<5&&a.some((b,k)=>b&&k!==i&&b.e===t.e&&t.lv===b.lv)})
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
assert.ok(results.some(x=>x.startsWith("30-")&&x!=="30-0"))
console.log(n,results.join(' '))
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
 if(bosses.length){
  assert.equal(bosses[0].kind,[10,10,11,11,15,12][w/5-1])
  s.z=bosses
  for(let j=0;j<600&&s.phase==='fight';j++)tick()
  assert.equal(s.lives,15)
 }
}
{
 const {s,add,input}=create('123456')
 add(1);add(2);input(1,{k:'ready'})
 const p=s.p[0]
 for(let i=0;i<4;i++)p.towers[i]={id:100+i,lv:i+2,e:i}
 input(1,{k:'build',slot:4})
 assert.equal(p.g,1100);assert.equal(s.p[1].g,400)
 input(1,{k:'sell',slot:4,uid:p.towers[4].id})
 input(1,{k:'build',slot:4})
 assert.equal(p.g,1050)
 const q=s.p[1]
 for(let [i,lv] of [1,2,3,4,4,4].entries())q.towers[i]={id:200+i,lv,e:1}
 input(2,{k:'merge',slot:4,from:5,source:205,uid:204})
 assert.equal(q.g,1200)
}
