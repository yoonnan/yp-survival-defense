const game=require('./engine'),assert=require('node:assert/strict')
function play(w){
 const {s,input,add,tick}=game()
 add('a','A');add('b','B')
 input('a',{k:'ready'});s.w=w
 for(let p of s.p)input(p.id,{k:'ready'})
 tick();if(w!==22){s.left=w===20?2:1;s.t=0;s.z=[];s.pits=[];tick()}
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
for(let w of [10,20,22,30]){
 const {s,tick}=play(w),[a,b]=s.p
 if(w===20){s.z[0].h=0;tick();assert(!a.offer&&s.phase==='fight')}
 for(let z of s.z)z.h=0
 tick()
 if(w===30){assert(!a.offer);continue}
 for(let p of s.p)assert.equal(new Set(p.offer).size,3)
 s.t=1;tick()
 for(let p of s.p){assert(!p.offer);assert.equal(Object.keys(p.perks).length,1)}
}
function setup(){
 const g=game();g.add('p','P');g.add('b','B')
 const {s,input,tick}=g
 input('p',{k:'ready'});s.w=10
 for(let o of s.p)input(o.id,{k:'ready'})
 tick();s.left=0;s.pits=[];s.z=[{kind:10,h:0,boss:true}];tick()
 return g
}
{
 let {s,input,tick}=setup(),[p,b]=s.p
 let choice=p.offer[0],gold=p.g,x=p.x
 for(let k of ['ready','move','equip','dash','signal','wood','card'])input('p',{k,i:k==='card'?21:2,wave:11,dx:1,dy:0,a:0,x:936,y:456,kind:'danger'})
 input('p',{k:'card',wave:21,i:choice});tick()
 assert(p.offer&&!p.ready&&!p.bag[2]&&!s.walls.length&&!s.signals.length)
 assert.equal(p.g,gold);assert.equal(p.x,x)
 input('p',{k:'card',wave:11,i:choice});input('p',{k:'card',wave:11,i:choice})
 assert.equal(p.perks[choice],1);input('p',{k:'ready'});tick()
 assert(p.ready&&b.offer&&s.phase==='prep')
 s.t=1;tick();assert(!b.offer&&s.phase==='fight')
}
for(let i=1;i<=20;i++){
 let {s,input,tick}=setup(),p=s.p[0]
 for(let n=1;n<=3;n++){
  p.offer=[i];input('p',{k:'card',wave:11,i});assert.equal(p.perks[i],n)
 }
 if(i===4)assert.equal(p.maxHp,800)
 if(i===5){let g=p.g;input('p',{k:'wood',x:936,y:456});assert.equal(p.g,g-72.9);assert.equal(s.walls[0].refund,36.45)}
 if(i===6){input('p',{k:'dash',a:Math.PI});assert.equal(p.dashCD,22)}
 if(i===12){input('p',{k:'wood',x:936,y:456});assert.equal(s.walls[0].h,439.4)}
 if(i===18){s.hp=10;input('p',{k:'fix'});assert.equal(s.hp,229.7)}
}
for(let [boss,hp] of [[false,95.1],[true,97.06]]){
 let {s,tick}=play(10),p=s.p[0]
 p.perks={3:2,9:1}
 s.z=[{x:p.x,y:p.y,h:500,kind:0,atk:{age:6,id:p.id},cd:12,boss}]
 tick();assert.equal(p.hp,hp)
}
for(let [gun,boss,base,bonus] of [[0,true,65,1.44],[1,false,130,1.44],[2,true,35,1.15],[6,false,155,1.15]]){
 let {s,input,add,tick}=game()
 add('p','P');let p=s.p[0]
 input('p',{k:'ready'});input('p',{k:'equip',i:gun});input('p',{k:'ready'});tick()
 p.perks={1:2,2:1,8:1,15:1};s.guardian=99;s.left=0
 let z={x:p.x+60,y:p.y,h:1000,kind:0,boss};s.z=[z]
 input('p',{k:'move',a:0,dx:0,dy:0,f:true,tx:z.x,ty:z.y});tick()
 input('p',{k:'move',a:0,dx:0,dy:0,f:false})
 for(let j=0;j<15;j++)tick()
 assert.equal(z.h,1000-Math.round(base*bonus*(boss?1.25:1.2)*100)/100)
}
{
 let {s,add,input,tick}=game()
 add('p','P');input('p',{k:'ready'})
 const p=s.p[0];p.perks={10:1,16:1,17:1,20:1}
 input('p',{k:'equip',i:4});input('p',{k:'ammo'})
 assert.equal(p.g,716.25)
 p.x=528;p.y=792;input('p',{k:'upgrade',i:4,from:0})
 assert.equal(p.g,614.25)
 p.load=10;input('p',{k:'move',dx:1,dy:0,a:0});tick()
 assert.equal(p.x,536.96);assert.equal(p.load,10-1.05*1.25)
}
{
 const g=game('',false,undefined,'ai')
 g.add('a','Player');g.addBots();g.s.w=10;g.tick()
 g.input('a',{k:'ready'});g.tick()
 g.s.left=0;g.s.z=[{kind:10,h:0,boss:true}];g.s.pits=[];g.tick()
 assert(g.s.p[0].offer);assert(g.s.p.slice(1).every(p=>!p.offer&&Object.keys(p.perks).length===1))
}
