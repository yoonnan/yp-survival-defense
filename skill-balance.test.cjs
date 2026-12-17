const game=require('./engine'),assert=require('node:assert/strict')
function total(skill,level,count,boss){
 const {s,add,tick,input}=game()
 add('p','P',skill);input('p',{k:'ready'});input('p',{k:'ready'});tick()
 let p=s.p[0];p.level=level;s.guardian=500;s.left=0
 s.z=Array.from({length:count},(_,j)=>({kind:boss?10:0,boss,x:p.x+25+j%5,y:p.y+Math.floor(j/5),h:100000}))
 input('p',{k:'skill'})
 for(let j=0;j<300;j++)tick()
 return s.z.reduce((sum,z)=>sum+(100000-z.h),0)
}
for(const [level,expected] of [[1,[0,1350,290,1280]],[7,[96,2829,965,3135]],[10,[199.5,3675,1302,3969]]]){
 for(const [j,skill] of [1,3,4,5].entries()){
  assert.equal(total(skill,level,1,true),expected[j]*(skill===4?1.5:1))
  for(const count of [1,3,10])assert.equal(total(skill,level,count,false),expected[j]*([1,4].includes(skill)?count:1))
 }
}
