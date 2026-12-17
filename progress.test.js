const assert=require('assert/strict'),game=require('./engine')
for(let n of [1,2,3,4,5]){
let {s,add,input,tick,addBots}=game('',false,undefined,n===5?'ai':false)
if(n===5){add('0','p');addBots()}else for(let j=0;j<n;j++)add(String(j),'p',j)
if(s.phase==='wait')input('0',{k:'ready'})
for(let w=1;w<=30;w++){
assert.equal(s.w,w)
for(let p of s.p)if(!p.bot){if(p.offer)input(p.id,{k:'card',wave:w,i:p.offer[0]});input(p.id,{k:'ready'})}
tick()
let ticks=0
while(s.phase==='fight'&&s.w===w){
for(let z of s.z)z.h=0
s.t=0;tick();assert(++ticks<150)
}
for(let p of s.p){
assert.equal(p.xp,Math.min(2800,w*100))
assert.equal(p.level,1+[2,4,7,10,13,16,20,24,28].filter(x=>x<=w).length)
}}
assert.equal(s.phase,'won');console.log(n,'30 waves passed')
}
for(let i=0;i<6;i++)for(let l=1;l<=10;l++){
let {s,add,input,tick}=game()
add('a','YP',i);input('a',{k:'ready'});input('a',{k:'ready'});tick()
let p=s.p[0];p.hp=1;p.level=l
let z={x:768,y:480,h:10000,kind:0};s.z=[z];s.left=0
input('a',{k:'skill'});let n=l-1
if(i===0){assert.equal(z.h,10000);assert.equal(p.shield,30);assert.equal(p.shieldTicks,200+20*n)}
if(i===1)assert.equal(s.frost,100+10*n)
if(i===2)assert.equal(p.hp,61+4*n)
if(i>2){
let m=s.magic.find(m=>!m.fx)
assert.equal(m.damage,[0,0,0,75+8*n,52+6.5*n,n>=6?48+3*n:32+4*n][i])
assert.equal(m.total,[0,0,0,200+10*n,60,160+10*n][i])
}}
console.log('60 levels passed')
