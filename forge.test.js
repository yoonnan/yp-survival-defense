const game=require('./engine'),assert=require('assert/strict')
for(let i=0;i<7;i++){
let {s,add,input,tick}=game()
add('a','YP');let p=s.p[0];input('a',{k:'ready'});input('a',{k:'equip',i})
p.g=6600
function up(from){input('a',{k:'upgrade',i,from})}
up(0);assert.equal(p.g,6600)
p.x=528;p.y=792
for(let j=0;j<10;j++){up(j);up(j);assert.equal(p.bag[i].plus,j+1)}
p.g=1500;up(10);assert.equal(p.g,1500)
input('a',{k:'ready'});tick();s.left=0
let z={x:588,y:792,boss:true,h:50000,kind:10,clock:300}
s.z=[z]
let send=f=>input('a',{k:'move',dx:0,dy:0,a:0,tx:588,ty:792,f})
send(true);tick();send(false)
for(let j=0;j<20;j++)tick()
assert.equal(p.bossDamage,50000-z.h)
assert.equal(p.bossDamage,[146,291,78,584,65,392,347][i])
}
for(let w=15;w<=29;w++){
let {s,add,input,tick}=game();add('a','a');s.w=w
input('a',{k:'ready'});input('a',{k:'ready'})
let count=0
do{for(let z of s.z)z.h=0;s.t=0;tick();count+=s.z.filter(z=>z.kind===14).length}while(s.left)
assert.equal(count,w===22?0:1+Math.floor((w-15)/3))
}
console.log('7 weapons, cap and siege passed')
