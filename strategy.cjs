const game=require(process.argv[2]||'./engine')
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const base={x:768,y:480},rack={x:528,y:792},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const spots=[]
for(let y= -312;y<=312;y+=48)for(let x=-312;x<=312;x+=48)if(Math.hypot(x,y)>65)spots.push({x:768+x,y:480+y})
function run(n,hard,route,seed,group){
Math.random=rng(101+seed)
let rand=rng(904+seed),{add,input,tick,s}=game(n===1?'':'123456',false,undefined,false,hard)
for(let i=0;i<n;i++)add('p'+i,'P',(seed+i*5)%6)
if(n<4)input('p0',{k:'ready'})
let rows=[],gun=4
let skill=p=>[0,p.i<Math.ceil(n/2)?1:0,1,p.i<Math.ceil(n/2)?2:0,2,p.i<Math.ceil(n/2)?2:1][group]
let limit=p=>Math.min([10,0,7,p.i<Math.ceil(n/2)?10:0][route],[5,10,10][skill(p)])
let builds=p=>route===1||route===2&&(p.bag[gun]?.plus||0)>=limit(p)||route===3&&p.i>=Math.ceil(n/2)
let delay=p=>[12,7,4][skill(p)]
let errors=s.p.map(p=>rng(seed*241+1717+p.i))
const act=(p,k,m)=>input(p.id,{k,...m})
let homes=s.p.map((p,i)=>({x:768+96*Math.cos(2*Math.PI*i/n+2.3),y:480+96*Math.sin(2*Math.PI*i/n+2.3)}))
function walk(p,o){
let dx=o.x-p.x,dy=o.y-p.y
if(dist(p,o)<9)return {dx:0,dy:0}
if(dist(p,base)<70&&(p.x-768)*dx+(p.y-480)*dy<0&&Math.abs((p.x-768)*dy-(p.y-480)*dx)/dist(p,o)<50){
let sign=(p.x-768)*dy-(p.y-480)*dx>0?1:-1
dx=(480-p.y)*sign;dy=(p.x-768)*sign
}
return {dx,dy}
}
function build(p,k,r){
let tower=k.startsWith('tower'),best,score=Infinity
for(let o of spots){
let d=dist(base,o),v=Math.abs(d-r)
if(v>score+80||s.walls.some(b=>b.x===o.x&&b.y===o.y))continue
let near=180
for(let b of s.walls)if((b.k==='tower')===tower)near=Math.min(near,dist(o,b))
v+=.65*Math.min(Math.abs(o.x-768),Math.abs(o.y-480))-.4*near
if(!skill(p))v+=rand()*120
if(v<score){best=o;score=v}
}
if(best)act(p,k,best)
}
for(let w=1;w<=30;w++){
for(let p of [...s.p].sort((a,b)=>b.g-a.g)){
while(s.hp<=[225,365,400][skill(p)]&&p.g>=100)act(p,'fix')
act(p,'equip',{i:gun})
if(p.gun){act(p,'reload');let b=p.bag[p.gun];while(b.res<60&&p.g>=100)act(p,'ammo')}
if(builds(p)){
let walls=()=>s.walls.filter(o=>o.k!=='tower').length
if(walls()<4&&p.g>=200&&(s.w<5||s.w%2===0))build(p,'spike',168)
for(let j=0;j<6&&p.g>=(s.w>=28||!skill(p)&&!s.walls.some(b=>b.k==='tower'&&b.owner===p.id)?2000:3600);j++)build(p,hard&&p.g>=6000?'tower3':p.g>=3600?'tower2':'tower',104)
if(walls()<8&&p.g>=850&&s.w%3===0)build(p,hard?'wall3':'spike',168)
}
}
for(let t=0;t<180;t++){
let done=true
for(let p of s.p){
let b=p.bag[gun],lv=b?.plus||0,up=b&&lv<limit(p)&&p.g>=120*(lv+1)+180
if(up&&dist(p,rack)<=67)act(p,'upgrade',{i:gun,from:lv})
let dest=up?rack:homes[p.i]
if(up||dist(p,dest)>10)done=false
act(p,'move',{...walk(p,dest),a:0,f:false})
}
tick();if(done)break
}
let towers=s.walls.filter(b=>b.k==='tower').length
for(let p of s.p)act(p,'ready')
tick()
let t=0
for(;s.phase==='fight'&&t<5000;t++){
for(let p of s.p){
let k=skill(p),random=errors[p.i];if(t%delay(p))continue
if(!p.hp)continue
let home=homes[p.i],z,best=Infinity
for(let o of s.z){
let score=!k?dist(o,p):dist(o,base)*.65+dist(o,p)*.55+dist(o,home)*.35-(o.kind===14?90*k:0)
if(score<best){best=score;z=o}
}
let a=z?Math.atan2(z.y-p.y,z.x-p.x):0,d=z?dist(z,p):Infinity
let move=walk(p,home),range=[88,100,320,160,640,960,960][p.gun]
if(z){
if(p.gun<2&&d<280)move=d>70?walk(p,z):{dx:0,dy:0}
if(p.gun>=2&&d<110)move={dx:-Math.cos(a),dy:-Math.sin(a)}
if(z.boss&&d<180)move={dx:-Math.cos(a),dy:-Math.sin(a)}
let q=z.path||z.beam
if(q&&random()<[.1,.55,.94][k]&&Math.abs((p.x-q.x)*q.dy-(p.y-q.y)*q.dx)<(q.radius||44)+18){
let side=(p.x-q.x)*q.dy-(p.y-q.y)*q.dx>0?1:-1
move={dx:q.dy*side,dy:-q.dx*side}
if(random()<[.1,.5,.85][k])act(p,'dash',{a:Math.atan2(move.dy,move.dx)})
}
if(z.kick&&d<230&&random()<[.04,.3,.8][k])act(p,'dash',{a:a+Math.PI})
if(!k?random()<.06:p.skin===2?s.p.some(o=>o.hp>0&&o.hp<55):p.skin===0?p.hp<60:z.boss||s.z.length>=4||s.left===0)act(p,'skill')
}
let b=p.bag[p.gun]
if(p.gun&&b.res<5&&p.g>=100)act(p,'ammo')
if(p.gun&&!b.res&&!b.mag&&p.g<100)act(p,'equip',{i:0})
act(p,'move',{...move,a:a+(random()-.5)*[.24,.13,.075][k],f:d<range+4,tx:z?.x,ty:z?.y})
}
tick()
}
rows.push([w,s.hp,Math.round(s.p.reduce((a,p)=>a+p.g,0)/n),towers,s.walls.filter(b=>b.k==='tower').length,Math.max(...s.p.map(p=>p.bag[gun]?.plus||0)),t,s.p.filter(p=>!p.hp).length])
if(s.phase!=='prep')break
}
return {n,hard,route,group,seed,phase:s.phase,rows}
}
let seed=Number(process.argv[3])
for(let hard of [false,true])for(let group of [0,1,2,3,4,5])for(let route of [0,1,2,3])for(let n=1;n<=4;n++){
 if(n===1&&[1,3,5].includes(group)||route===3&&n===1)continue
 console.log(JSON.stringify(run(n,hard,route,seed,group)))
}
