const game=require('./engine'),assert=require('node:assert/strict'),fs=require('fs')
assert(fs.readFileSync(__dirname+'/Camp.html','utf8').includes(fs.readFileSync(__dirname+'/engine.js','utf8')))
for(let n=1;n<=4;n++){
 const [hp,size,boss,gold]=[[80,100,80,18],[105,120,125,12],[125,140,175,11],[140,160,225,9]][n-1]
 const {s,add,input,tick}=game()
 for(let i=0;i<n;i++)add('p'+i,'Test')
 if(n<4)input('p0',{k:'ready'})
 let total=0,earned=0
 for(let w=1;w<=30;w++){
  assert.equal(s.w,w)
  for(let p of s.p){if(p.offer)input(p.id,{k:'card',i:p.offer[0],wave:s.w});input(p.id,{k:'ready'})}
  let count=0,bosses=0,pits=0
  do{
   tick()
   assert.equal(s.party,n)
   for(let z of s.z){
    if(z.kind===13)pits++;count++;earned+=z.kind===15?500:Math.round(gold*[1,1.2,1.2,1.5,1.5,1.5,1.5,1.5,2,2,10,10,10,1.5,2][z.kind])
    if(z.boss){bosses++;assert.equal(z.max,(z.kind===15?23400:z.kind===12?40000:z.kind===11?4200:3600)*boss/100)}
    else assert.equal(z.max,Math.round((35+w*10)*[1,.78,1.8,2.15,1.1,1.12,.95,.87,1.75,1.4,1,1,1,1.05,1.65][z.kind])*(1-Math.min(1,Math.max(0,(w-10)/12))*[0,.27,.11,.03,0][n])*(1+Math.min(1,Math.max(0,(w-10)/12))*[0,0,.04,.10,.15][n])*hp/100)
    z.h=0
   }
  }while(s.left||s.pits.length)
  assert.equal(bosses,w===20?2:w===22||w%10===0?1:0)
  assert.equal(pits%2,0);assert.equal(count-pits/2,w===22||w===30?1:Math.round((6+2*w)*size/100))
  tick();total+=count
  for(let p of s.p)assert.equal(p.g,1500+earned+(Math.min(w,29)-Number(w>=22))*(n===1?360:300))
 }
 assert.equal(s.phase,'won')
 console.log(n,total,s.p[0].g)
}
const {s,add,input,tick}=game()
for(let i=0;i<4;i++){add('p'+i,'Bot')}
for(let p of s.p){if(p.offer)input(p.id,{k:'card',i:p.offer[0],wave:s.w});input(p.id,{k:'ready'})}
tick();s.p.pop()
do{for(let z of s.z)z.h=0;tick();if(s.phase==='fight')assert.equal(s.party,4)}while(s.phase==='fight')
assert.equal(s.party,3);assert.equal(s.p[0].g,1500+13*9+300)
