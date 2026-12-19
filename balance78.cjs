const assert=require('assert'),fs=require('fs')
const [mode,N,ver]=process.argv.slice(2)
let src=fs.readFileSync(__dirname+'/random-defense.js','utf8')
if(['old','fast'].includes(ver))src=src.replace('600:450','600:360')
if(mode.startsWith('off'))src=src.replace('p.g+=tdRewards[j]','void 0')
const create=Function(src+';return randomDefense')()
let make=create
const collect=mode.endsWith('set');for(let n=1;n<=4;n++){
let results=[]
for(let trial=0;trial<N;trial++){
let draws=Array.from({length:n},(_,i)=>1001+trial+100003*i);let seed=trial+30001;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
let {s,input,add,tick}=make()
for(let i=1;i<=n;i++)add(i,'n')
input(1,{k:'ready'})
let limit=40000,blocked=0
while(!['lost','won'].includes(s.phase)&&--limit){
 if(s.phase==='prep')for(let p of s.p){
 let clicks=Math.floor((s.t/(ver==='old'?20:30)-1)/.55)
 if(s.w>=16)for(let t of p.towers.filter(t=>t?.lv>=3).sort((a,b)=>b.lv-a.lv)){
  if(p.g>=350&&clicks>0&&p.boost[t.e]<5){clicks--;input(p.id,{k:'upgrade',e:t.e,rank:p.boost[t.e]})}
 }
 let a=p.towers,order=[48,49,50,51,...Array.from({length:48},(_,i)=>i)]
 for(let j=0;j<100;j++){
 let i=order.find(i=>{let t=a[i];return t&&(!collect||p.quests[t.lv-1]!=null||a.filter(b=>b&&b.lv===t.lv&&b.e===t.e).length>=3)&&t.lv<5&&a.some((b,k)=>b&&k!==i&&b.e===t.e&&t.lv===b.lv)})
 if(i>=0){
 if(clicks<2){blocked++;break}clicks-=2
 let k=a.findIndex((t,k)=>k!==i&&t?.e===a[i].e&&t.lv===a[i].lv)
 input(p.id,{k:'merge',from:k,source:a[k].id,slot:i,uid:a[i].id});continue
 }
 if(p.g<100||!a.includes(null))break
 if(clicks<1){blocked++;break}clicks--
 const rng=Math.random;Math.random=()=>((draws[p.i]=draws[p.i]*16807%2147483647)/2147483647)
 input(p.id,{k:'build',slot:order.find(i=>!a[i])})
 }
 input(p.id,{k:'ready'})
 }
 tick()
}
assert.ok(limit>0);if(s.phase==="won")assert.equal(s.w,30)
results.push({w:s.w,h:s.lives,blocked})
}

console.log(ver,mode,n,results.filter(x=>x.h>0).length,'/',N,'early loss',results.filter(x=>x.w<30).length,'limited prep per player', (results.reduce((v,x)=>v+x.blocked,0)/N/n).toFixed(2))
}
