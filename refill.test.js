const assert=require('node:assert/strict'),game=require('./engine')
for(let i=2;i<=6;i++){
let {s,add,input,tick}=game()
add('p','Ranger')
let send=(k,m={})=>input('p',{k,i,...m}),p=s.p[0]
send('ready');send('equip');send('ready')
let b=p.bag[i],cap=b.mag
b.mag=b.res=0;p.g=0;send('ammo',{emptyOnly:true});assert.equal(b.res,0)
let before=p.spendSeq;p.g=500;send('ammo',{i:0});assert.equal(b.res,0)
send('ammo',{emptyOnly:true});send('ammo',{emptyOnly:true})
assert.equal(p.spendSeq,before+1);assert.equal(b.res,cap);assert.equal(p.g,500-[0,0,17.5,27.5,45,37.5,30][i]);assert(p.load>0)
for(let j=0;j<40;j++)tick()
assert.equal(b.mag,cap);assert.equal(b.res,0)
}
console.log('5 refill cases passed')
