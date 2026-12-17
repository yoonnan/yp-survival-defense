const game=require('./engine'),assert=require('assert/strict')
function start(i=0,l=1){
let {s,add,tick,input}=game();add('a','a',i);input('a',{k:'ready'});input('a',{k:'ready'});tick()
let p=s.p[0];p.level=l;s.left=0;s.z=[{kind:0,x:100,y:100,h:9999}]
input('a',{k:'skill'});return {p,s,tick}
}
for(let l=1;l<=10;l++){
let {p,s,tick}=start(4,l)
for(let j=0;j<60;j++)tick()
assert.equal(9999-s.z[0].h,(52+6.5*(l-1))*(2+Math.floor((l-1)/2)))
let a=start(0,l)
for(let j=1;j<200+20*(l-1);j++)a.tick()
assert.equal(a.p.shield,30);a.tick();assert.equal(a.p.shield,0)
}
for(let k of [0,10,12]){
let {p,s,tick}=start(),x=p.x,y=p.y
s.z=[{x,y,h:5000,kind:k,boss:!!k,atk:{age:6,id:'a'},cd:12,path:{x,y,dx:1,dy:0,len:300,travel:0,hit:[]},beam:{x,y,dx:1,dy:0,len:300,ram:true,warn:30,age:29,radius:58,hit:[]}}]
tick();assert.deepEqual([p.hp,p.shield],k===0?[100,20]:k===10?[90,0]:[71.5,0])
}
console.log('10 levels, shield expiry, bite, charge and UFO passed')
