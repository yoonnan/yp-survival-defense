const game=require('./engine'),assert=require('node:assert/strict')
for(let hard of [false,true])for(let owner of ['a','b'])for(let gap of [144,192]){
let {s,add,input,tick}=game('555555',false,undefined,false,hard)
add('a','A');add('b','B');input('a',{k:'ready'})
for(let p of s.p)p.g=20000
input(owner,{k:'tower2',x:936,y:456});input('b',{k:'wood',x:936+gap,y:456})
assert.equal(s.walls.length,2)
input('a',{k:'equip',i:4});let p=s.p[0];p.bag[4].plus=10
for(let p of s.p)input(p.id,{k:'ready'})
tick()
let z={x:p.x-100,y:p.y,kind:0,h:1000};s.z=[z];s.left=0
let active=hard&&gap===144
assert.equal(!!s.walls[0].linked,active)
input('a',{k:'move',dx:0,dy:0,a:Math.PI,f:true});tick()
assert.equal(1000-z.h,hard?(active&&owner==='b'?77:65):58)
s.walls[1].h=0;tick();assert(!s.walls[0].linked)
}
console.log('Team support passed')
