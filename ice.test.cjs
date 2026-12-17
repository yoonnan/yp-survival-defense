const game=require('./engine'),assert=require('node:assert/strict')
for(let n=1;n<=4;n++)for(let hard of [false,true])for(let end of ['kill','wipe','timeout']){
 const {s,add,input,tick}=game('',false,undefined,false,hard)
 for(let i=0;i<n;i++)add(String(i),'P')
 if(n<4)input('0',{k:'ready'})
 s.w=22;s.hp=319
 input('0',{k:'equip',i:2});input('0',{k:'wood',x:936,y:456})
 s.walls[0].h=93
 let p=s.p[0],x=p.x
 for(let u of s.p)input(u.id,{k:'ready'})
 tick();assert.equal(s.t,1799);assert(s.ice);assert.equal(s.walls.length,0);assert.equal(s.z.length,1)
 assert.equal(s.z[0].max,23400*s.rules.boss/100)
 assert.notEqual(p.x,x)
 input('0',{k:'ammo'});assert.equal(p.g,1182.5)
 if(end==='kill')s.z[0].h=0
 if(end==='wipe')s.p.forEach(o=>o.hp=0)
 if(end==='timeout'){
  let light=false,melee=false
  for(let i=1;i<1799;i++){
   s.p.forEach(o=>o.hp=100)
   tick();light||=!!s.z[0].light;melee||=!!s.z[0].slap
  }
  assert(light&&melee);assert.equal(s.t,1)
 }
 tick();assert.equal(s.w,23);assert.equal(s.phase,'prep');assert.equal(p.x,x)
 let won=end==='kill'
 assert.equal(s.hp,won?319:159.5);assert.equal(s.walls[0].h,won?93:46.5)
 for(let o of s.p)assert.equal(o.g,(o===p?1182.5:1500)+(won?500:0))
}
