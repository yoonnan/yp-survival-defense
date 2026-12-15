const game=require('./engine'),assert=require('node:assert/strict')
function play(w){
 const {s,input,add,tick}=game()
 add('a','A');add('b','B')
 input('a',{k:'ready'});s.w=w
 for(let p of s.p)input(p.id,{k:'ready'})
 tick();s.left=w===20?2:1;s.t=0;s.z=[];s.pits=[];tick()
 return {s,tick}
}
const random=Math.random
try{
 for(let w of [10,20,30]){
  let positions=new Set()
  for(let i=0;i<4;i++){
   Math.random=()=>i/4+.01
   let {s}=play(w)
   assert.equal(s.z.length,w===20?2:1)
   let gates=s.z.map(z=>s.map.gates.findIndex(([x,y])=>Math.hypot(z.x-x,z.y-y)<100))
   if(w!==30)assert(!gates.includes(-1))
   if(w===20)assert.notEqual(...gates)
   positions.add(w===30?Math.round(s.z[0].orbit):gates[0])
  }
  assert.equal(positions.size,4)
 }
}finally{Math.random=random}
for(let w of [10,20,30])for(let prior of [0,1]){
 let {s,tick}=play(w),[a,b]=s.p
 a.helm=prior
 s.z.forEach((z,i)=>{
  let x=100+i*1100
  Object.assign(z,{x,y:100,h:1})
  s.walls.push({x:x+50,y:100,k:'tower',h:350,lv:2,cd:0,seq:0,owner:s.p[i].id})
 })
 tick()
 assert.equal(a.helm,w===30?prior:w===20&&prior?2:1)
 assert(!a.armor&&!b.helm)
 assert.equal(!!b.armor,w===20)
 assert.equal(s.loot.length,w===30?0:w===20?2:1)
}
for(let [helm,armor,hp] of [[0,false,90],[1,false,92],[2,false,93.5],[0,true,93],[1,true,94.4],[2,true,95.45]]){
 let {s,tick}=play(10),p=s.p[0]
 Object.assign(p,{helm,armor})
 s.z=[{x:p.x,y:p.y,h:500,kind:0,atk:{age:6,id:p.id},cd:12}]
 tick();assert.equal(p.hp,hp)
}
