const game=require('./engine'),assert=require('node:assert/strict')
for(let i=0;i<6;i++){
let {s,add,input,tick}=game()
add('a','YP',i);add('b','YP2',1)
let p=s.p[0],q=s.p[1],cast=()=>input('a',{k:'skill'})
input('a',{k:'ready'});cast();assert(!p.usedWave)
input('a',{k:'ready'});input('b',{k:'ready'});tick()
s.left=0;p.x=200;p.y=200;p.hp=20;q.hp=60
let z={x:350,y:200,h:50000,kind:0};s.z=[z]
cast();let prev=JSON.stringify(s);cast();assert.equal(JSON.stringify(s),prev)
assert.equal(p.usedWave,1)
if(i===0)assert.equal(Math.hypot(p.x-768,p.y-480),88)
if(i===2)assert.deepEqual(s.p.map(o=>o.hp),[80,100])
for(let j=1;j<=200;j++){
tick()
if(i===1&&j===100){assert.equal(s.frost,0);assert(Math.abs(Math.hypot(z.x-350,z.y-200)-81.5)<.01)}
if(i===3&&j===200)assert(z.h<50000)
if(i===4&&j===60)assert.equal(z.h,50000-145*2)
if(i===5&&j===100)assert.equal(z.h,50000-32*25)
if(i>=3&&j===[0,0,0,200,60,160][i])assert(!s.magic.some(m=>!m.fx))
}
s.z=[];tick();assert.equal(s.phase,'prep');assert.equal(s.w,2)
input('a',{k:'ready'});input('b',{k:'ready'});tick();p.hp=0;cast();assert.equal(p.usedWave,1);p.hp=100;cast();assert.equal(p.usedWave,2)
console.log(i,'OK')
}
