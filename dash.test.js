const game=require('./engine'),assert=require('assert/strict')
for(let i=0;i<6;i++){
let {s,input,add,tick}=game()
add('a','test',i);input('a',{k:'ready'})
let p=s.p[0],dash=a=>input('a',{k:'dash',a})
p.x=600;p.y=480;dash(0)
assert.equal(p.x,600);assert.equal(p.dashCD,100)
for(let j=1;j<=99;j++){tick();assert.equal(p.x,600+15*Math.min(j,8))}
dash(Math.PI);assert.equal(p.x,720);tick()
dash(Math.PI);for(let j=0;j<9;j++)tick();assert.equal(p.x,576);assert.equal(p.dashSeq,2)
p.dashCD=0;p.x=14;dash(Math.PI);assert.equal(p.dashCD,0)
p.hp=0;dash(0);assert.equal(p.x,14)
}
console.log('dash tests passed')
