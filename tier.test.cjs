const game=require('./engine'),assert=require('node:assert/strict')
for(let i=0;i<=6;i++)for(let plus of [4,5,9,10]){
let {s,add,input,tick}=game();add('p','p');input('p',{k:'ready'});input('p',{k:'equip',i})
let p=s.p[0];p.bag[i].plus=plus
input('p',{k:'ready'});input('p',{k:'move',dx:0,dy:0,a:0,f:true});tick()
input('p',{k:'move',dx:0,dy:0,a:0,f:false})
let tier=plus===10?2:plus>=5?1:0
if(i<2){for(let j=0;j<5;j++)tick();assert.equal(s.shots.some(b=>b.fireWave&&b.glow===tier),!!tier)}
else if(i===6){assert.equal(s.rockets[0].glow,tier);while(s.rockets.length)tick();assert.equal(s.shots.find(b=>b.blast).glow,tier)}
else assert.equal(s.shots[0].glow,tier)
}
console.log('28 tier checks passed')
