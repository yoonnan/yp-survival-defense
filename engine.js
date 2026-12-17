const W=1536,H=960
const dashTicks=100,dashDistance=144,rollTicks=8
const blastRadius=114
function halfMelee(i,boss=false){return (i?34:23)+(boss?10:0)}
function landing(p,tx,ty){
let range=arms[6][7]
tx=Math.max(0,Math.min(W,tx));ty=Math.max(0,Math.min(H,ty))
let span=Math.hypot(tx-p.x,ty-p.y)
if(span>range){tx=p.x+(tx-p.x)*range/span;ty=p.y+(ty-p.y)*range/span}
return [tx,ty]
}
const forge={x:528,y:792,r:67}
function inForge(p){return Math.hypot(p.x-forge.x,p.y-forge.y)<=forge.r}
function attackSpeed(n){return (20+n)/20}
function weaponTier(p){return rank(p)>=10?2:rank(p)>=5?1:0}
function rank(p){return p.bag?.[p.gun]?.plus||0}
function upgradeCost(n){return 120*(n+1)}
function power(value,n){return Math.round(value*(10+n)/10)}
function traceShot(p,a,enemies,shots,hit=(z,d)=>{z.h-=d}){
let i=p.gun,[,,,,,,dmg,range]=arms[i],dist=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y)
dmg=power(dmg,rank(p))
let firstPellet,matched=0
for(let off of i===3?[-.24,-.12,0,.12,.24]:[0]){
let angle=a+off,cs=Math.cos(angle),sn=Math.sin(angle),d=range,target
for(let z of enemies){
let x=z.x-p.x,y=z.y-p.y,r=x*cs+y*sn
if(z.h<=0)continue

if(x*x+y*y<=range*range&&r>=-8&&r<=d&&Math.abs(x*sn-y*cs)<(z.boss?33:21)){
if(i===5)hit(z,dmg,p.id)
else{target=z;d=Math.max(0,r)}
}}
if(target){
hit(target,dmg,p.id)
if(i===3){
firstPellet??=target
if(target===firstPellet&&++matched===5){
let bonus=Math.round(100*Math.min(1,Math.max(0,(140-dist(p,target))/50)))
hit(target,power(bonus,rank(p)),p.id)
}
}
}
shots.push({x:p.x,y:p.y,a:angle,d,t:3,i,glow:weaponTier(p)})
}
}
const arms=[
['Sword',150,0,0,0,8,65,88],
['Mace',300,0,0,0,16,130,100],
['Pistol',200,12,17.5,18,5,35,320],
['Shotgun',550,6,27.5,27,13,32,160],
['Assault Rifle',750,30,45,32,2,29,416],
['Sniper Rifle',900,5,37.5,34,17,175,960],
['Bazooka',1200,1,30,38,12,155,960]]
// Name, debut wave, health multiplier, speed multiplier, impact, attack period
const types=[
['Walker',1,1,1,10,20],['Runner',4,.78,1.85,8,14],
['Guard',5,1.8,.78,13,21],['Brute',6,2.15,.7,24,30],
['Leech',8,1.1,1.1,14,20],['Frost',9,1.12,.92,12,22],
['Spitter',11,.95,.94,12,34],['Shade',13,.87,1.44,9,12],
['Crusher',15,1.75,.86,20,24],['Berserker',17,1.4,1.08,16,16],
['Ravager',10,1,1,28,22],['Goliath',20,1,1,35,20],['UFO',30,1,1,0,0],['Burrower',5,1.05,1.08,12,21],['Demolisher',15,1.65,1.16,18,18]]
// Common, uncommon, special, elite, boss. Round to nearest whole gold.
const bounty=[1,1.2,1.2,1.5,1.5,1.5,1.5,1.5,2,2,10,10,10,1.5,2]
const KICK_RANGE=150,KICK_HALF=Math.PI/4
function inKick(z,o){
let dx=o.x-z.x,dy=o.y-z.y,r=Math.hypot(dx,dy)
return r<=KICK_RANGE&&dx*Math.cos(z.kick.a)+dy*Math.sin(z.kick.a)>=r*Math.cos(KICK_HALF)-1e-7
}
const maps={camp:{name:'YP SURVIVAL DEFENSE',base:[768,480],gates:[[0,480],[1536,480],[768,0],[768,960]],blocked:[]}}
const xpSteps=[0,200,400,700,1000,1300,1600,2000,2400,2800]
function skillStats(i,level=1){
let n=Math.min(10,Math.max(1,level))-1
return [
{ticks:200+20*n,shield:0.30},
{ticks:100+10*n,damage:n>=6?(n-2)*1.5:0},
{heal:60+4*n},
{ticks:200+10*n,damage:75+8*n},
{ticks:60,radius:n>=6?100:72,damage:145+8*n,strikes:2+Math.floor(n/2)},
{ticks:160+10*n,damage:n>=6?45+2*n:32+4*n}
][i]
}
const buildPrices={wood:100,spike:200,tower:2000,tower2:3600,wall3:600,tower3:6000}
function canPlace(state,x,y){
let [bx,by]=state.map.base
return Math.hypot(x-forge.x,y-forge.y)>forge.r+32&&Number.isInteger(x)&&Number.isInteger(y)&&x%48===24&&y%48===24&&x>=48&&x<=W-48&&y>=48&&y<=H-48&&Math.hypot(x-bx,y-by)>=65&&![...state.walls,...state.map.blocked].some(b=>Math.abs(b.x-x)<48&&Math.abs(b.y-y)<48)
}
function wallBonus(k){return ({wood:5,spike:10,wall3:15})[k]||0}
function bestLink(x,y,walls){
 let best=0
 for(let b of walls)if(b.h>0&&Math.hypot(x-b.x,y-b.y)<=144)best=Math.max(best,wallBonus(b.k))
 return best
}
// [English, Korean, multiplier, glyph]. IDs start at one.
const perks=[null,
 ['Melee damage','근접 피해',1.20,'⚔'],
 ['Firearm damage','총기 피해',1.15,'◎'],
 ['Damage taken','받는 피해',.70,'⬟'],
 ['Max HP','최대 체력',2,'♥'],
 ['Build cost','건설 비용',.90,'▥'],
 ['Roll cooldown','구르기 쿨타임',.60,'↻'],
 ['Astral aura','별빛 오라',1,'✧'],
 ['Damage to bosses','보스에게 주는 피해',1.25,'♛'],
 ['Boss damage taken','보스에게 받는 피해',.60,'◈'],
 ['Reload speed','재장전 속도',1.25,'⟳'],
 ['Turret damage','포탑 피해',1.20,'⌖'],
 ['Building HP','건물 체력',1.30,'▤'],
 ['Spike damage','가시 반격 피해',1.50,'✷'],
 ['Skill damage','스킬·소환 피해',1.30,'ϟ'],
 ['Non-boss damage','일반 적에게 주는 피해',1.20,'☠'],
 ['Ammo price','탄약 가격',.75,'▦'],
 ['Forge cost','강화 비용',.85,'⚒'],
 ['Base repair','기지 수리량',1.30,'✚'],
 ['Turret range','포탑 사거리',1.15,'◉'],
 ['Move speed','이동 속도',1.12,'»']]
function stacks(p,i){return p?.perks?.[i]||0}
function mod(p,i){return perks[i][2]**stacks(p,i)}
function cents(x){return Math.round(x*100)/100}
function buildCost(p,k){return cents(buildPrices[k]*mod(p,5))}
function ammoCost(p){return cents(arms[p.gun][3]*mod(p,16))}
function rollTime(p){return Math.round(dashTicks*mod(p,6))}
function protection(p){return cents(100*(1-mod(p,3)))}
function spend(p,cost){
 p.g=cents(p.g-cost)
 if(cost>0)p.spendSeq=(p.spendSeq||0)+1
}
function game(code='',open=false,map=maps.camp,testMode=false,hard=false){
const aiMode=testMode==='ai'
const [X,Y]=map.base,s={hard,guardianUsed:false,guardian:0,aiMode,code,open,map,p:[],z:[],pits:[],walls:[],events:[],shots:[],signals:[],rockets:[],boom:0,magic:[],frost:0,baseHits:0,hp:500,w:1,t:0,phase:'wait',left:0}
function grant(p,i){
 if(!p.offer?.includes(i))return
 p.perks[i]=stacks(p,i)+1
 if(i===4){p.maxHp*=2;p.hp*=2}
 if(i===6)p.dashCD=Math.min(p.dashCD,rollTime(p))
 if(i===12)for(let b of s.walls)if(b.owner===p.id){
  b.h=cents(b.h*1.3);b.maxHP=cents(b.maxHP*1.3)
 }
 delete p.offer
}
function randomPick(p){
 if(p.offer)grant(p,p.offer[Math.floor(Math.random()*3)])
}
function deal(){
 for(let p of s.p){
  let pool=perks.slice(1).map((_,i)=>i+1).filter(i=>i!==14||![0,2].includes(p.skin))
  p.offer=[]
  while(p.offer.length<3)p.offer.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
  p.u={};delete p.roll;p.ready=false
  if(p.bot)randomPick(p)
 }
}
function weaponHit(z,d,owner,plus,gun){
 if(!aiMode&&plus===10&&(hard||s.party===1)){
 // Cross-player support rewards split investment without stacking multiple turrets.
 let team=hard&&s.walls.some(b=>b.linked&&b.h>0&&b.owner&&b.owner!==owner)
 d=Math.round(d*(team?1.32:1.12))
}
 hit(z,d,owner,(gun??s.p.find(o=>o.id===owner)?.gun)<2?1:2)
}
function hit(z,d,owner,source=14){
 if(!owner&&testMode===true)owner=s.p[0]?.id
 let p=owner&&s.p.find(o=>o.id===owner)
 if(p)d=cents(d*mod(p,source)*mod(p,z.boss?8:15))
 if(z.boss&&p&&z.h>0)p.bossDamage=(p.bossDamage||0)+Math.min(z.h,d)
 z.h=cents(z.h-d)
}
let buildingId=0,signalId=0
function place(x,y,k,owner=null){
const elite=k==='tower3',modern=k==='tower2'||elite
let p=s.p.find(o=>o.id===owner)
let maxHP=cents((k==="wall3"?650:elite?550:modern?350:200)*mod(p,12))
s.walls.push({x,y,owner,uid:++buildingId,refund:owner?cents(buildCost(p,k)/2):0,k:modern?'tower':k,lv:elite||k==="wall3"?3:modern?2:1,seq:0,h:maxHP,maxHP,cd:0,a:0})
}
if(testMode===true)place(X+120,Y-24,'tower2')
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const partyRules=[null,
 {hp:80,count:100,boss:80,gold:15},
 {hp:105,count:120,boss:125,gold:12},
 {hp:125,count:140,boss:175,gold:11},
 {hp:140,count:160,boss:225,gold:9},{hp:155,count:180,boss:275,gold:8}]
function setDifficulty(){
 s.party=s.p.length
 s.rules=partyRules[s.party]
 if(!code&&!open&&!aiMode&&s.party===1){
  s.rules={...s.rules,soloBonus:true,gold:s.rules.gold*1.2,bonus:360}
 }
 if(aiMode)s.rules={...s.rules,gold:[0,15,23,20,21,22][s.party],bonus:[0,300,320,300,300,315][s.party]}
 if(hard)s.rules={...s.rules,hp:s.rules.hp*1.35,boss:s.rules.boss*1.35}
 s.waveSize=s.w===30||s.w===22?1:Math.round((6+s.w*2)*s.rules.count/100)
}
function prep(){s.magic=[];s.frost=0;setDifficulty();s.phase='prep';s.t=900;for(let p of s.p){p.ready=false;p.hp=p.maxHp;p.shield=p.shieldTicks=0;p.chill=0;p.thrust=null}}
function add(id,name,skin=0){
if(!Number.isInteger(skin)||skin<0||skin>=6)skin=0
name=Array.from(String(name||'').trim()).slice(0,10).join('')||'Ranger'
if(s.p.length>=4)return
let i=[0,1,2,3].find(i=>!s.p.some(p=>p.i===i))
s.p.push({perks:{},id,name,skin,i,level:1,xp:0,x:X+(i%2?72:-72),y:Y+(i<2?60:-60),hp:100,maxHp:100,shield:0,shieldTicks:0,dashCD:0,dashSeq:0,g:1500,gun:0,bag:[{mag:0,res:0}],load:0,seq:0,cd:0,a:0,u:{}})
if(!aiMode&&s.p.length===4)prep()
}
function hurtPlayer(p,amount,boss=true){
amount=cents(amount*mod(p,3)*(boss?mod(p,9):1))
let absorbed=Math.min(p.shield||0,amount)
p.shield=(p.shield||0)-absorbed
if(!p.shield)p.shieldTicks=0
p.hp=Math.max(0,Math.round((p.hp-amount+absorbed)*100)/100)
}
function cast(p){
if(s.phase!=='fight'||!p.hp||p.usedWave===s.w)return
let skill=p.skin,stats=skillStats(skill,p.level)
p.usedWave=s.w
function pulse(o){s.magic.push({x:o.x,y:o.y,skill,t:16,fx:true})}
pulse(p)
if(skill===0){
let a=p.i*Math.PI/2
delete p.roll;p.x=X+Math.cos(a)*88;p.y=Y+Math.sin(a)*88;p.thrust=null
p.recall=s.w;pulse(p)
p.shield=Math.round(p.maxHp*stats.shield);p.shieldTicks=stats.ticks
}else if(skill===1){
 s.frost+=stats.ticks
 if(stats.damage)s.magic.push({skill,owner:p.id,t:stats.ticks,total:stats.ticks,damage:stats.damage})
}
else if(skill===2){
for(let ally of s.p)if(ally.hp>0){ally.hp=Math.min(ally.maxHp,ally.hp+stats.heal);if(ally!==p)pulse(ally)}
}else s.magic.push({skill,elite:p.level>=7,radius:stats.radius,owner:p.id,x:p.x,y:p.y,t:stats.ticks,total:stats.ticks,strikes:stats.strikes,damage:stats.damage,cd:0,a:0})
}
function magicTick(){
for(let p of s.p)if(p.bot&&p.hp&&p.usedWave!==s.w){
let boss=s.z.some(z=>z.boss),danger=s.z.some(z=>Math.hypot(z.x-X,z.y-Y)<185)
if([danger&&p.hp<40,!s.frost&&(boss||s.z.length>=6),s.p.some(o=>o.hp>0&&o.hp<=40),danger||boss,boss||s.z.length>=5,s.z.some(z=>dist(p,z)<260)&&(boss||s.z.length>=4)][p.skin])cast(p)
}
for(let m of s.magic){
if(m.fx)continue
let live=s.z.filter(z=>z.h>0)
if(m.skill===1){
 if((m.total-m.t+1)%10===0)for(let z of live)hit(z,m.damage,m.owner)
 continue
}
if(m.skill===4){
if(m.t%(m.total/m.strikes)===0){
let aim=live[Math.floor(Math.random()*live.length)]
let x=aim?aim.x:Math.random()*W,y=aim?aim.y:Math.random()*H
for(let z of live)if(Math.hypot(z.x-x,z.y-y)<=m.radius)hit(z,m.damage*(z.boss?1.5:1),m.owner)
s.magic.push({skill:4,x,y,t:8,fx:true,bolt:true,radius:m.radius,elite:m.elite})
}
continue
}
let rabbit=m.skill===3,target,range=rabbit?Infinity:440
for(let z of live){let d=dist(m,z);if(d<range){target=z;range=d}}
// Keep fractional cooldown credit when the final three seconds start.
let burning=rabbit&&m.t<=60
if(m.cd>0)m.cd-=rabbit?(burning?10.5:7):1
else m.cd=0
if(!target)continue
m.a=Math.atan2(target.y-m.y,target.x-m.x)
if(rabbit&&range>38){
let step=Math.min(burning?16.5:11,range-32)
m.x+=step*Math.cos(m.a);m.y+=step*Math.sin(m.a)
}else if(m.cd<=0){
hit(target,m.damage,m.owner);m.cd+=rabbit?90:4
if(rabbit)m.stabAngle=m.a
m.tx=target.x;m.ty=target.y;m.flash=3
}
}
s.magic=s.magic.filter(m=>{if(m.flash)m.flash--;return --m.t>0})
}
function walkable(x,y){
return s.ice||Math.hypot(x-X,y-Y)>47&&!map.blocked.some(b=>dist(b,{x,y})<32)
}
function dash(p,a){
if(p.dashCD||!Number.isFinite(a))return
let x=p.x,y=p.y,dx=Math.cos(a),dy=Math.sin(a),distance=0
for(let d=1;d<=dashDistance;d++){
 let nx=x+dx*d,ny=y+dy*d
 if(nx<14||nx>W-14||ny<18||ny>H-16||!walkable(nx,ny))break
 distance=d
}
if(!distance)return
p.dashCD=rollTime(p)
p.dashSeq++
p.thrust=null
p.roll={x,y,dx:dx*distance,dy:dy*distance,age:0}
}
function input(id,m){
let p=s.p.find(p=>p.id===id);if(!p)return
if(p.offer){
 if(s.phase==='prep'&&m.k==='card'&&m.wave===s.w&&Number.isInteger(m.i))grant(p,m.i)
 return
}
if(m.k==='move'){p.u=m;return}
if(s.phase==='wait'&&p===s.p[0]&&m.k==='ready')return prep()
if(!['prep','fight'].includes(s.phase)||!p.hp)return
if(m.k==='dash')return dash(p,m.a)
if(m.k==='signal'){
let {kind,x,y}=m
if(!['danger','ready','voice'].includes(kind)||!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>W||y<0||y>H)return
let cooldown=kind==='voice'?'voiceWait':'pingWait'
if(p[cooldown]>0)return
p[cooldown]=kind==='voice'?100:20
s.signals.push({num:++signalId,kind,x,y,name:p.name,from:p.id,t:55})
return
}
if(m.k==='skill'){cast(p);return}
let i=m.i
if(m.k==='equip'&&Number.isInteger(i)&&arms[i]&&i>=0){
if(p.thrust||(aiMode&&s.w===1))return
let [,price,cap]=arms[i]
if(!p.bag[i]){
if(s.phase!=='prep'||p.g<price)return
spend(p,price);p.bag[i]={mag:cap,res:cap*2}
}
if(i!==p.gun){p.gun=i;p.load=0}
return}
let b=p.bag[p.gun],w=arms[p.gun]
if(m.k==='upgrade'){
let n=rank(p),cost=cents(upgradeCost(n)*mod(p,17))
if(s.ice||m.i!==p.gun||m.from!==n||n>=10||!b||!inForge(p)||p.g<cost||p.thrust)return
spend(p,cost);b.plus=n+1
return
}
if(m.k==='ammo'&&w[2]&&p.g>=ammoCost(p)){
if((m.i!==undefined&&m.i!==p.gun)||(m.emptyOnly&&(b.mag||b.res)))return
b.res+=w[2];spend(p,ammoCost(p))
if(!b.mag&&!p.load)p.load=w[4]
return}
if(m.k==='reload'&&!p.load&&b.res&&b.mag<w[2])p.load=w[4]
if(s.phase!=='prep')return
if(m.k==='ready'){p.ready=!p.ready;return}
if(m.k==='sell'){
let index=s.walls.findIndex(b=>b.uid===m.uid&&b.owner===id&&b.refund>0)
if(index>=0)p.g=cents(p.g+s.walls.splice(index,1)[0].refund)
return
}
let {x,y,k}=m,cost=k==='fix'?100:buildCost(p,k)
if(!hard&&(k==='wall3'||k==='tower3'))return
if(!Number.isFinite(cost)||p.g<cost)return
if(k==='fix'){if(s.hp>=500)return;s.hp=Math.min(500,cents(s.hp+100*mod(p,18)))}
else{
if(!canPlace(s,x,y))return
place(x,y,k,id)
}
spend(p,cost)
}
function addBots(){
const count=3
if(!aiMode||s.phase!=='wait'||s.p.length!==1)return
for(let j=1;j<=count;j++){
add('bot'+j,['','AI Echo','AI Luna','AI Jet','AI Max'][j],(s.p[0].skin+j)%6)
let p=s.p.at(-1)
p.bot=true;p.home=[null,[148,-48],[-140,-76],[40,145],[-65,-154]][j]
p.x=X+p.home[0];p.y=Y+p.home[1];p.order=0
}
prep()
}
function think(p){
let buy=(k,extra={})=>{
let before=p.g
input(p.id,{k,...extra})
if(p.g===before)return false
p.purchase=k==='equip'?extra.i:k
return true}
let a=p.i,preferred=[0,4,5,3,4][a]
if(s.phase==='prep'&&p.order!==s.w){
p.order=s.w;p.u={dx:0,dy:0,a:p.a,f:false}
if(s.w===1){p.ready=true;return}
if(!p.bag[preferred])buy('equip',{i:preferred})
if(preferred===3&&s.w>=7&&!p.bag[4])buy('equip',{i:4})
if(p.bag[4])input(p.id,{k:'equip',i:4})
let ammo=p.bag[p.gun]
if(p.gun>=2&&ammo.res<arms[p.gun][2])buy('ammo')
input(p.id,{k:'reload'})
if((p.i===1||s.w>10)&&s.hp<=400&&p.g>350)buy('fix')
let choice=hard&&p.g>=6250?'tower3':p.g>=3850?'tower2':p.g>=2250&&(a%2||s.w>=29)?'tower':s.w===1||s.w%4===0?hard&&p.g>=850?'wall3':(a%2?'spike':'wood'):null
if(choice){
let tower=choice.startsWith('tower')
for(let j=0;j<32;j++){
let dir=(a-1+j)%4,offset=[-24,24,-72,72][Math.floor(j/4)%4],r=(tower?120:216)+48*Math.floor(j/16)
let x=X+[r,offset,-r,offset][dir],y=Y+[offset,-r,offset,r][dir]
if(buy(choice,{x,y}))break
}}
p.ready=true
}
if(s.phase!=='fight')return
let b=p.bag[p.gun]
if(p.gun>=2&&b.res===0&&b.mag<=2)buy('ammo')
if(p.gun>=2&&!b.mag&&!b.res)input(p.id,{k:'equip',i:0})
let home={x:X+p.home[0],y:Y+p.home[1]},phase=(p.patrol=(p.patrol||0)+1)*.045+p.i*2
let dx=home.x+48*Math.cos(phase)-p.x,dy=home.y+36*Math.sin(phase*1.3)-p.y
let target,best=Infinity,range=arms[p.gun][7],radius=p.gun<2?120:74
for(let z of s.z){
if(z.h<=0)continue
if(p.i>0&&!z.boss&&dist(p,z)>165+Math.max(0,s.w-10)*70)continue
let score=(z.kind===14?-120:0)+dist(p,z)+.5*dist(home,z)+(dist(p,z)>range?200:0)
if(score<best){target=z;best=score}}
let angle=p.a,fire=false,dodge=false
if(target){
let d=dist(p,target)
angle=Math.atan2(target.y-p.y,target.x-p.x)
fire=d<=range
if(s.ice&&d>range*.8){dx=target.x-p.x;dy=target.y-p.y}
else if(d>range*.84&&dist(home,target)<range+radius){
let f=Math.min(1,radius/Math.max(1,dist(home,target)))
dx=home.x+(target.x-home.x)*f-p.x;dy=home.y+(target.y-home.y)*f-p.y
}else if(p.gun<2&&fire)dx=dy=0
for(let z of s.z){
let q=z.beam||z.path
if(q&&Math.abs((p.x-q.x)*q.dy-(p.y-q.y)*q.dx)<(q.radius||44)+15){
let sign=(p.x-q.x)*q.dy-(p.y-q.y)*q.dx>0?1:-1
dodge=true;dx=sign*q.dy*90;dy=-sign*q.dx*90
}
if(z.kick&&inKick(z,p)){dodge=true;dx=p.x-z.x;dy=p.y-z.y}
}}
if(!dodge){
for(let ally of s.p)if(ally!==p&&ally.hp&&dist(p,ally)<74){
dx+=2*(p.x-ally.x);dy+=2*(p.y-ally.y)
}
let r=dist(p,home)
if(r>=radius-4&&((p.x-home.x)*dx+(p.y-home.y)*dy>=0||r>radius)){
dx=home.x-p.x;dy=home.y-p.y
}
let scale=Math.max(1,Math.hypot(dx,dy),28)
dx/=scale;dy/=scale
}
if(!s.ice&&Math.hypot(p.x-X,p.y-Y)<62&&(p.x-X)*dx+(p.y-Y)*dy<0){dx=Y-p.y;dy=p.x-X}
if(dodge&&!s.guardian&&(dx||dy))dash(p,Math.atan2(dy,dx))
p.u={dx,dy,a:angle,f:fire,tx:target?.x,ty:target?.y}
}
let camp
function iceStart(){
 camp={walls:s.walls,guardian:s.guardian,spots:s.p.map(p=>({id:p.id,x:p.x,y:p.y}))}
 s.ice=true;s.walls=[];s.guardian=0;s.left=0;s.t=1800
 s.rockets=[];s.shots=[];s.signals=[];s.events=[]
 for(let p of s.p){
  p.x=X+(p.i%2?112:-112);p.y=Y+(p.i<2?145:230)
  delete p.roll;p.thrust=null;p.dashCD=0
 }
 let hp=(3600+4200)*3*s.rules.boss/100
 s.z=[{kind:15,boss:true,x:X+12,y:Y+45,h:hp,max:hp,clock:64,age:0,cd:0,turn:0}]
}
function iceEnd(win){
 s.walls=camp.walls;s.guardian=camp.guardian
 if(!win){s.hp/=2;for(let b of s.walls)b.h/=2}
 for(let p of s.p){
  let o=camp.spots.find(v=>v.id===p.id)
  p.x=o?.x??X+90;p.y=o?.y??Y+90;delete p.roll
  if(win)p.g+=500
 }
 s.ice=false;s.iceResult={win,t:120};s.z=[];s.shots=[];s.rockets=[];s.signals=[]
 s.w=23;camp=null;prep();refreshLinks();if(win)deal()
}
function iceAttack(z){
 const alive=s.p.filter(p=>p.hp>0).sort((a,b)=>dist(z,a)-dist(z,b))
 if(!alive.length)return
 let p=alive[0],d=dist(z,p),a=Math.atan2(p.y-z.y,p.x-z.x)
 z.age++
 if(z.light){
  let q=z.light
  if(++q.age===28)for(let o of alive){
   let x=o.x-z.x,y=o.y-z.y
   if(Math.abs(x*q.dy-y*q.dx)<=48&&x*q.dx+y*q.dy>=-15)hurtPlayer(o,32)
  }
  if(q.age>=36){delete z.light;z.clock=62}
  return
 }
 if(z.slap){
  let q=z.slap
  if(++q.age===10)for(let o of alive)if(dist(z,o)<93&&Math.cos(Math.atan2(o.y-z.y,o.x-z.x)-q.a)>.15)hurtPlayer(o,16)
  if(q.age>=16){delete z.slap;z.cd=18}
  return
 }
 if(--z.clock<=0){
  let o=alive[z.turn++%alive.length],v=Math.atan2(o.y-z.y,o.x-z.x)
  z.light={age:0,dx:Math.cos(v),dy:Math.sin(v)};return
 }
 if(d<72&&!z.cd){z.slap={age:0,a};return}
 let v=a+Math.sin(z.age*.28)*.96,step=z.age%36<7?9.2:2.6
 if(d<55)v+=Math.PI/2
 z.x=Math.max(42,Math.min(W-42,z.x+Math.cos(v)*step))
 z.y=Math.max(72,Math.min(H-40,z.y+Math.sin(v)*step))
}
function fly(z){
if(!z.beam){
let t=z.orbit=(z.orbit||0)+.016
z.x+=Math.max(-9,Math.min(9,X+Math.cos(t)*270-z.x));z.y+=Math.max(-9,Math.min(9,Y+Math.sin(t)*196-z.y))
if(--z.clock>0)return
let alive=s.p.filter(p=>p.hp>0),target=alive[z.turn%alive.length]||{x:X,y:Y}
let a=Math.atan2(target.y-z.y,target.x-z.x),dx=Math.cos(a),dy=Math.sin(a)
let ram=!!(z.turn++%2)
let len=ram?Math.min(510,dx>0?(W-65-z.x)/dx:dx<0?(65-z.x)/dx:Infinity,dy>0?(H-55-z.y)/dy:dy<0?(55-z.y)/dy:Infinity):1850
z.beam={ram,x:z.x,y:z.y,dx,dy,len,radius:ram?58:29,warn:ram?30:36,age:0,hit:[]}
return}
let q=z.beam
q.age++
if(q.age<q.warn)return
let step=q.age-q.warn+1
if(q.ram){z.x=q.x+q.dx*Math.min(step*22,q.len);z.y=q.y+q.dy*Math.min(step*22,q.len)}
function impact(o,key){
let x=o.x-q.x,y=o.y-q.y
if(q.hit.includes(key))return
if(q.ram?dist(z,o)>q.radius:(x*q.dx+y*q.dy<0||Math.abs(x*q.dy-y*q.dx)>q.radius))return
q.hit.push(key)
if(key==='base')damageBase(q.ram?78:45.5)
else if(o.h!==undefined)o.h-=q.ram?162.5:91
else hurtPlayer(o,q.ram?58.5:39)
s.shots.push({hit:true,t:4,x:o.x,y:o.y})
}
s.p.forEach(p=>impact(p,p.id));s.walls.forEach(b=>impact(b,b.x+','+b.y));impact({x:X,y:Y},'base')
if(q.ram?step*22>=q.len:step>=10){
z.beam=null;z.clock=45;z.orbit=Math.atan2((z.y-Y)/196,(z.x-X)/270)
}}

let serial=0,shareCursor=0
function emit(x,y,gold=0){s.events.push({x,y,gold,num:++serial,life:15})}
function checkGuardian(){
 if(!s.ice&&hard&&!s.guardianUsed&&s.hp<=150){
  s.guardianUsed=true
  s.guardian=160
 }
}
function damageBase(amount){
 if(s.guardian)return
 s.hp-=amount
 checkGuardian()
}
function refreshLinks(){
 if(!hard||aiMode)return
 let barriers=s.walls.filter(b=>b.k!=='tower'&&b.h>0)
 for(let b of s.walls)if(b.k==='tower')b.linked=b.lv>=2?bestLink(b.x,b.y,barriers):0
}
function tick(){
if(s.iceResult&&--s.iceResult.t<=0)delete s.iceResult

s.signals=s.signals.filter(o=>--o.t>0)
for(let p of s.p){if(p.voiceWait)p.voiceWait--;if(p.pingWait)p.pingWait--}
const previousBaseHP=s.hp
for(let p of s.p)if(p.levelFlash)p.levelFlash--
s.events=s.events.filter(f=>--f.life>0)
if(s.phase==='prep'){setDifficulty();refreshLinks()}
if(!s.p.length||!['prep','fight'].includes(s.phase))return
for(let p of s.p){
 if(p.dashCD>0)p.dashCD--
 if(p.roll&&(!p.hp||p.roll.age>=rollTicks))delete p.roll
 if(p.bot&&p.hp)think(p)
}
s.shots=s.shots.filter(b=>--b.t>0)
s.rockets=s.rockets.filter(r=>{
if(++r.age<r.ticks)return true
for(let z of s.z)if(Math.hypot(z.x-r.tx,z.y-r.ty)<=blastRadius)weaponHit(z,r.damage||arms[6][6],r.owner,r.plus,6)
s.shots.push({blast:true,glow:r.glow,x:r.tx,y:r.ty,t:12})
s.boom++
return false
})
if(s.phase==='prep'&&(--s.t<=0||s.p.every(p=>p.ready&&!p.offer))){
for(let p of s.p)randomPick(p)
setDifficulty();s.clearedBosses=0;s.phase='fight';s.p.forEach(p=>p.bossDamage=0);s.defeated=0;s.left=s.waveSize;s.t=0;if(s.w===22)iceStart()}
for(let p of s.p){
if(p.hp<=0||p.offer)continue
let i=p.gun,b=p.bag[i],[,,cap,,delay,cd,dmg,range]=arms[i]
// Carry fractional ticks across continuous attacks, including automatic reloads.
let speed=attackSpeed(rank(p)),carry=0
if(p.cd>0){
 let remaining=Math.round(p.cd*20)-Math.round(speed*20)
 p.cd=Math.max(0,remaining/20)
 carry=Math.min(0,remaining/20)
}
if(p.load>0){
 p.load=Math.round((p.load-speed*mod(p,10))*1e6)/1e6
 if(p.load<=0){
 carry=p.load;p.load=0
 let count=Math.min(cap-b.mag,b.res);b.res-=count;b.mag+=count}}
if(p.roll){
 let r=p.roll,t=++r.age/rollTicks
 p.x=r.x+r.dx*t;p.y=r.y+r.dy*t
 continue
}
let {dx,dy,a,f}=p.u
if(![dx,dy,a].every(Number.isFinite))continue
let n=Math.max(1,Math.hypot(dx,dy))/mod(p,20);if(p.chill>0){p.chill--;n*=1.6}
let x=Math.max(14,Math.min(W-14,p.x+dx/n*8)),y=Math.max(18,Math.min(H-16,p.y+dy/n*8))
if(walkable(x,y)){p.x=x;p.y=y}
p.a=a
if(p.thrust){
let v=p.thrust
p.a=v.angle
v.age++
if(v.age===v.impact){
let cs=Math.cos(p.a),sn=Math.sin(p.a)
for(let z of s.z){
let x=z.x-p.x,y=z.y-p.y,along=x*cs+y*sn,side=Math.abs(y*cs-x*sn)
if(z.h>0&&along>=0&&along<=range&&side<=halfMelee(i,z.boss)){
weaponHit(z,power(dmg,rank(p)),p.id,rank(p))
s.shots.push({x:z.x,y:z.y,i,t:4,hit:true})
}}
if(weaponTier(p)){
let x=p.x+range*cs,y=p.y+range*sn
s.shots.push({fireWave:true,glow:weaponTier(p),x,y,a:p.a,t:6})
let center={x:x+48*cs,y:y+48*sn}
for(let z of s.z)if(z.h>0&&dist(z,center)<=48)weaponHit(z,Math.round(power(dmg,rank(p))*.6),p.id,rank(p))
}}
if(v.age>=v.duration)p.thrust=null
}
if(p.cd>0||!f||p.load||s.phase!=='fight')continue
if(cap&&!b.mag){if(b.res)p.load=delay;continue}
if(cap)b.mag--
p.cd=cd+carry;p.seq++
if(!cap){p.thrust={angle:a,age:0,impact:Math.ceil((i?5:3)/speed),duration:Math.min(Math.floor(p.cd),Math.ceil((i?13:7)/speed))};continue}
if(i===6){
let {tx,ty}=p.u
if(!Number.isFinite(tx)||!Number.isFinite(ty)){tx=p.x+500*Math.cos(a);ty=p.y+500*Math.sin(a)}
;[tx,ty]=landing(p,tx,ty)
let ticks=10+Math.min(20,Math.round(Math.hypot(tx-p.x,ty-p.y)/25))
s.rockets.push({owner:p.id,plus:rank(p),damage:power(dmg,rank(p)),glow:weaponTier(p),x:p.x,y:p.y,tx,ty,age:0,ticks})
if(!b.mag&&b.res)p.load=delay+carry
continue}
traceShot(p,a,s.z,s.shots,(z,d)=>weaponHit(z,d,p.id,rank(p)))
if(cap&&!b.mag&&b.res)p.load=delay+carry
}
if(s.phase!=='fight')return
s.pits=s.pits.filter(z=>{
if(--z.dig>0)return true
s.z.push(z);return false
})
if(s.w===30&&s.left){
let hp=40000*s.rules.boss/100
let orbit=Math.random()*Math.PI*2
s.z.push({x:X+270*Math.cos(orbit),y:Y+196*Math.sin(orbit),orbit,max:hp,h:hp,boss:true,kind:12,clock:32,turn:0})
s.left=0
}else if(s.left&&--s.t<=0){
let pair=s.w===20&&s.left===2
let gates=(pair||s.w===10&&s.left===1)?map.gates.slice():null
for(let slot=0;slot<(pair?2:1);slot++){
let [x,y]=gates?gates.splice(Math.floor(Math.random()*gates.length),1)[0]:map.gates[s.left%map.gates.length],boss=pair||(s.w===10&&s.left===1)
let pool=types.slice(0,10).filter(t=>t[1]<=s.w)
let kind=boss?10+slot:(s.left-1)%pool.length
let count=s.w<15?0:1+Math.floor((s.w-15)/3)
let siege=count&&((s.waveSize-s.left)%Math.floor(s.waveSize/count)===0)&&(s.waveSize-s.left)<count*Math.floor(s.waveSize/count)
if(!boss&&siege)kind=14
else if(!boss&&s.w>=5&&kind!==1&&Math.random()<.095)kind=13
let baseHP=boss?(kind===11?4200:3600):Math.round((35+s.w*10)*types[kind][2])
if(aiMode&&!boss)baseHP*=1+.45*Math.min(1,s.w/4)*Math.max(0,Math.min(1,(16-s.w)/6))
if(!aiMode&&!boss){
 let ramp=Math.min(1,Math.max(0,(s.w-10)/12))
 baseHP*=1-ramp*[0,.27,.11,.03,0][s.party]
 baseHP*=1+ramp*(hard?[0,.045,.04,.09,.105]:[0,0,.04,.10,.15])[s.party]
 if(hard&&s.w>=25)baseHP*=1.08
}
let hp=baseHP*(boss?s.rules.boss:s.rules.hp)/100
let j=()=>Math.random()*140-70
let enemy={x:x===X?x+j():x,y:y===Y?y+j():y,h:hp,max:hp,kind,boss,runner:kind===1,clock:82}
if(kind===13){
for(let twin=0;twin<2;twin++){
let burrower={...enemy,dig:32}
for(let attempt=0;attempt<32;attempt++){
let theta=Math.random()*2*Math.PI,r=175+Math.random()*225
let spot={x:X+Math.cos(theta)*r,y:Y+Math.sin(theta)*r}
if(!inForge(spot)&&![...s.p,...s.walls,...s.pits,...map.blocked].some(b=>dist(spot,b)<68)){
Object.assign(burrower,spot);break
}}
s.pits.push(burrower)
}
}else{
s.z.push(enemy)
if(kind===14)s.signals.push({num:++signalId,kind:'danger',siege:true,x:enemy.x,y:enemy.y,t:70})
}
s.left--}
let gap=aiMode?7:[0,12,8,7,6][s.party]
s.t=Math.ceil(Math.max(gap,24-1.28*s.w))}
magicTick()
for(let b of s.walls){
if(b.k!=='tower')continue
if(--b.cd>0)continue
let support=aiMode||s.w<10?0:[0,60,60,0,0][s.party]
let target,d=((b.lv===3?400:b.lv===2?335:260)+support)*mod(s.p.find(o=>o.id===b.owner),19)
for(let z of s.z){let r=dist(b,z);if(z.h>0&&r<d){target=z;d=r}}
if(target){
b.cd=b.lv===3?5:b.lv===2?6:10;b.seq++;b.a=Math.atan2(target.y-b.y,target.x-b.x)
let damage=b.lv===3?65:b.lv===2?39:24
if(hard&&support)damage=Math.round(damage*(s.party===1?1.15:1.25))
if(b.linked)damage=Math.round(damage*(100+b.linked)/100)
hit(target,damage,b.owner,11);s.shots.push({x:b.x,y:b.y,a:b.a,d,i:5,t:2})
}}
function rewards(){
s.z=s.z.filter(z=>{
if(z.h>0)return true
if(z.boss)s.clearedBosses++
// A burrower pair shares one spawn slot, preserving 100 XP per wave.
let weight=z.kind===13?.5:1
s.defeated=Math.min(s.waveSize,(s.defeated||0)+weight)
let gain=Math.floor(100*s.defeated/s.waveSize)-Math.floor(100*(s.defeated-weight)/s.waveSize)
for(let p of s.p){
p.xp=Math.min(xpSteps.at(-1),p.xp+gain)
if(p.level<10&&p.xp>=xpSteps[p.level]){p.level++;p.levelFlash=42}
}
if(z.kind===15)return false
let pay=Math.round(s.rules.gold*(z.boss?10:bounty[z.kind]||1))
if(!aiMode){
emit(z.x,z.y,pay);s.p.forEach(p=>p.g+=pay)
}else{
let share=Math.floor(pay/s.party),extra=pay%s.party
for(let j=0;j<s.party;j++){
let part=share+Number((j-shareCursor+s.party)%s.party<extra)
s.p[j].g+=part
if(j===0)emit(z.x,z.y,part)
}
shareCursor=(shareCursor+extra)%s.party
}
s.events.at(-1).boss=!!z.boss
return false})
}
rewards()
if(s.ice&&!s.z.length)return iceEnd(true)
if(s.guardian>0)s.guardian--
checkGuardian()
let frozen=s.frost>0&&s.frost--%2===0
for(let z of s.z){
if(frozen||s.guardian)continue
let k=z.kind||0,stats=types[k],speed=z.boss?3.1:(1.4+Math.min(12,s.w)*.23)*stats[3],wall
if(k===9&&z.h<z.max/2)speed*=1.65
if(z.cd>0)z.cd--
if(z.atk&&++z.atk.age>13)delete z.atk
if(k===15){iceAttack(z);continue}
if(k===12){fly(z);continue}
if(k===11){
if(z.kick){
let q=z.kick
if(++q.age===40){
for(let p of s.p)if(p.hp&&inKick(z,p)){
hurtPlayer(p,45);s.shots.push({x:p.x,y:p.y,hit:true,t:5})}
for(let b of s.walls)if(inKick(z,b))b.h-=100
if(inKick(z,{x:X,y:Y}))damageBase(65)
s.shots.push({x:z.x+Math.cos(q.a)*134,y:z.y+Math.sin(q.a)*134,hit:true,t:5})
}
if(q.age>=53){delete z.kick;z.cd=24}
continue}
let nearest=items=>items.filter(o=>dist(z,o)<=KICK_RANGE).sort((a,b)=>dist(z,a)-dist(z,b))[0]
let target=nearest(s.p.filter(p=>p.hp>0))||nearest(s.walls)||nearest([{x:X,y:Y}])
if(target){
if(!z.cd){z.taunt=(z.taunt||0)+1;z.kick={age:0,a:Math.atan2(target.y-z.y,target.x-z.x)}}
else if(dist(z,target)>75){let d=dist(z,target);z.x+=(target.x-z.x)*2/d;z.y+=(target.y-z.y)*2/d}
continue}
speed=2.7
}
if(k===10){
if(z.path){
let q=z.path
if(q.warn>0){q.warn--;continue}
q.travel=Math.min(q.len,q.travel+24)
z.x=q.x+q.dx*q.travel;z.y=q.y+q.dy*q.travel
function strike(o,key,r,dmg){
if(dist(z,o)>r||q.hit.includes(key))return
q.hit.push(key)
if(o.h!==undefined)o.h-=dmg
else if(key==='base')damageBase(Math.min(dmg,s.hp))
else hurtPlayer(o,dmg)
}
for(let p of s.p)strike(p,p.id,44,40)
for(let b of s.walls)strike(b,b.x+','+b.y,49,100)
strike({x:X,y:Y},'base',65,65)
if(q.travel>=q.len){z.path=null;z.clock=78}
continue
}
if(--z.clock<=0){
let t=s.p.filter(p=>p.hp>0).sort((a,b)=>dist(z,a)-dist(z,b))[0]||{x:X,y:Y}
let angle=Math.atan2(t.y-z.y,t.x-z.x),dx=Math.cos(angle),dy=Math.sin(angle)
let len=Math.min(560,dx>0?(W-z.x)/dx:dx<0?-z.x/dx:Infinity,dy>0?(H-z.y)/dy:dy<0?-z.y/dy:Infinity)
z.taunt=(z.taunt||0)+1;delete z.atk;z.path={x:z.x,y:z.y,dx,dy,len,warn:30,travel:0,hit:[]}
continue
}}

if(k===14&&s.walls.length&&!z.atk){
let nearest=s.walls.filter(b=>b.h>0).sort((a,b)=>dist(z,a)-dist(z,b))[0]
if(nearest&&dist(z,nearest)>=34){
let factor=speed/dist(z,nearest)
z.x+=(nearest.x-z.x)*factor;z.y+=(nearest.y-z.y)*factor;continue
}}
for(let b of s.walls)if(dist(b,z)<34){
if(b.k==='spike'||b.k==='wall3'){
hit(z,b.k==='wall3'?8:2,b.owner,13)
if(z.h<=0)emit((b.x+z.x)/2,(b.y+z.y)/2)
}
wall=b}
if(z.h<=0)continue
let base={x:X,y:Y},d=dist(z,base),reach=k===6?165:z.boss?54:39
let player=s.p.find(p=>p.hp>0&&dist(p,z)<=reach)
let target=wall||player||(d<(k===6?165:52)?base:null)
if(target&&!z.atk&&!z.cd){
z.atk={age:0,x:target.x,y:target.y,id:target.id,base:target===base}
z.cd=stats[5]
}
let a=z.atk
if(a&&a.age===7){
let victim=a.base?base:a.id?s.p.find(p=>p.id===a.id):s.walls.find(b=>b.x===a.x&&b.y===a.y)
let damage=stats[4]
if(victim&&dist(z,victim)<=reach+20){
if(a.base)damageBase(damage)
else if(a.id){hurtPlayer(victim,damage,!!z.boss);if(k===5)victim.chill=42}
else {
victim.h-=damage*(k===14?10:k===8?5:2)
if((victim.k==='spike'||victim.k==='wall3')&&dist(z,victim)<34)emit((victim.x+z.x)/2,(victim.y+z.y)/2)
}
if(k===4)z.h=Math.min(z.max,z.h+22)
s.shots.push({x:victim.x,y:victim.y,hit:true,t:4})
}}
if(!target&&!a&&d>0){z.x+=(X-z.x)*speed/d;z.y+=(Y-z.y)*speed/d}
}
rewards()
if(s.walls.some(b=>b.h<=0)){s.walls=s.walls.filter(b=>b.h>0);refreshLinks()}
for(let p of s.p)if(p.shieldTicks>0&&--p.shieldTicks===0)p.shield=0
if(s.ice){if(--s.t<=0||s.p.every(p=>!p.hp))iceEnd(false);return}
if(s.hp<previousBaseHP)s.baseHits++
if(s.hp<=0||s.p.every(p=>!p.hp))s.phase='lost'
else if(!s.left&&!s.z.length&&!s.pits.length&&!s.rockets.length){
if(s.w===30)s.phase='won'
else{s.w++;s.p.forEach(p=>p.g+=(s.rules.bonus||300));prep();if((s.w===11&&s.clearedBosses===1)||(s.w===21&&s.clearedBosses===2))deal()}}
}
return {s,tick,add,input,addBots}
}
if(typeof module!=='undefined')module.exports=game
