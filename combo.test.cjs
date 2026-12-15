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
for(let tower of ['tower','tower2','tower3']){
 let {s,add,input,tick}=game('',false,undefined,false,true)
 add('a','A');input('a',{k:'ready'});s.p[0].g=50000
 for(let [k,x] of [[tower,936],['wood',984],['spike',1032],['wall3',1080],['wall3',1128]])input('a',{k,x,y:456})
 assert.equal(s.walls.length,5)
 input('a',{k:'ready'});tick();s.left=0
 let b=s.walls[0]
 for(let bonus of [15,10,5,0]){
  let expected=tower==='tower'?0:bonus
  assert.equal(b.linked,expected)
  b.cd=0
  let z={x:936,y:320,kind:0,h:500}
  s.z=[z];tick()
  assert.equal(500-z.h,Math.round([0,24,39,65][b.lv]*(100+expected)/100))
  if(bonus){s.walls[bonus/5].h=0;tick()}
 }
}
