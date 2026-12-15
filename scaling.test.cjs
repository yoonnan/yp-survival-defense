const game=require('./engine'),assert=require('node:assert/strict')
for(let n=1;n<=4;n++)for(let hard of [false,true])for(let w of [9,10,22,29]){
 const {s,add,input,tick}=game('',false,undefined,false,hard)
 for(let i=0;i<n;i++)add(String(i),'Test')
 if(n<4)input('0',{k:'ready'})
 s.w=w
 for(let p of s.p)input(p.id,{k:'ready'})
 tick()
 assert.equal(s.t,Math.ceil(Math.max([0,12,8,7,6][n],24-1.28*w)))
 s.walls=[{x:600,y:600,k:'tower',lv:2,cd:0,h:350,seq:0}]
 let target={x:960,y:600,kind:0,h:500}
 s.z=[target];tick()
 let supported=n<=2&&w>=10
 assert.equal(500-target.h,supported?(hard?(n===1?45:49):39):0)
}
console.log('32 scaling checks passed')
