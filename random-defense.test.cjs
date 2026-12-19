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
 assert.equal(p.g,0)
 assert.equal(s.p[1].towers[0],null)
 for(let d=1;d<16;d*=2)for(let slot=0;slot<16;slot+=2*d)
   input(1,{k:'merge',slot,uid:a[slot].id,from:slot+d,source:a[slot+d].id})
 assert.equal(a[0].lv,5)
 assert.equal(a.filter(Boolean).length,1)
}
{
 const {s,add,input,tick}=create()
 add(1);input(1,{k:'ready'});input(1,{k:'ready'})
 for(let i=0;i<500;i++)tick()
 assert.equal(s.lives,11)
 for(let i=0;i<2000;i++)tick()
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
let limit=25000
while(!['lost','won'].includes(s.phase)&&--limit){
 if(s.phase==='prep')for(let p of s.p){
 let a=p.towers
 for(let j=0;j<100;j++){
 let i=a.findIndex((t,i)=>t&&t.lv<5&&a.some((b,k)=>b&&k!==i&&b.e===t.e&&t.lv===b.lv))
 if(i>=0){
 let k=a.findIndex((t,k)=>k!==i&&t?.e===a[i].e&&t.lv===a[i].lv)
 input(p.id,{k:'merge',from:k,source:a[k].id,slot:i,uid:a[i].id});continue
 }
 if(p.g<100||!a.includes(null))break
 input(p.id,{k:'build',slot:a.indexOf(null)})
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
