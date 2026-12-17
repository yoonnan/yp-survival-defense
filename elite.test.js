const assert=require('assert/strict'),game=require('./engine')
for(let lv of [6,7,10])for(let skill of [1,3,4,5]){
let {s,input,tick,add}=game();add('p','P',skill);input('p',{k:'ready'});input('p',{k:'ready'});tick()
let p=s.p[0];p.level=lv;s.guardian=500;s.left=0
let z={x:p.x+25,y:p.y,h:10000,kind:0},other={...z,x:z.x+(skill===4?90:675)}
s.z=[z,other];input('p',{k:'skill'})
let m=s.magic.find(m=>!m.fx)
if(skill===1){for(let i=0;i<10;i++)tick();assert.equal(z.h,other.h);assert.equal(z.h,10000-(lv>=7?(lv-3)*1.5:0));continue}
assert.equal(m.elite,lv>=7)
if(skill===3){
s.z=[other];m.t=61;let x=m.x;tick();assert.equal(m.x-x,11);tick();assert.equal(m.x-x,27.5)
s.z=[z];m.cd=80;m.t=60;tick();assert.equal(m.cd,69.5);continue
}
tick()
if(skill===4)assert.equal(z.h<10000&&other.h<10000,lv>=7)
if(skill===5)assert.equal(10000-z.h,lv===6?52:lv===7?57:63)
}
console.log('elite passed')
