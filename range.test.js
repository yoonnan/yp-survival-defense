const assert=require('node:assert/strict'),game=require('./engine')
for(let [i,r] of [[2,320],[3,160],[4,384],[5,960],[6,960]])for(let offset of [0,1]){
let {add,input,s,tick}=game()
add('p','Me');input('p',{k:'ready'});input('p',{k:'equip',i});input('p',{k:'ready'})
let p=s.p[0];p.x=100;p.y=300
let z={x:100+r+offset,y:300,h:500,kind:0,speed:0}
s.z.push(z)
input('p',{k:'move',dx:0,dy:0,a:0,f:true,tx:z.x,ty:z.y});tick()
if(i===6)assert.equal(s.rockets[0].tx,1060)
else assert.equal(z.h<500,offset===0)
}
let {s,add,addBots,input,tick}=game('',false,undefined,'ai')
add('p','Me');addBots();input('p',{k:'ready'});tick()
s.left=1;s.t=999;s.z=[]
let bots=s.p.slice(1),points=bots.map(()=>new Set()),min=999
for(let j=0;j<400;j++){
if(j===200)s.z.push({x:950,y:480,h:99999,kind:0,speed:0})
tick()
bots.forEach((p,i)=>{
points[i].add(Math.round(p.x))
assert(Math.hypot(p.x-768-p.home[0],p.y-480-p.home[1])<=125)
for(let b of bots)if(b!==p)min=Math.min(min,Math.hypot(p.x-b.x,p.y-b.y))
})
}
assert(points.every(set=>set.size>40));assert(min>60);console.log('range and patrol pass',min)
