// Deterministic simulation shared by the renderer, the HUD and the route tests.
const {min,max,abs,hypot,sin,cos,atan2}=Math
const bound=(n,a,b)=>min(b,max(a,n))
const angle=(a,b)=>atan2(sin(b-a),cos(b-a))
const dist=(s,p)=>hypot(p.x-s.x,p.z-s.z,(p.y??s.y)-s.y)
export const games={
 valley:{
  name:['御风穿云','Cloud run'],unit:['风环','Rings'],
  brief:['自动向前滑翔。左右穿过金环，按住空格抬升，松开下降。漏掉三环即结束。','Glide forward automatically. Steer left or right. Hold Space to rise, release to descend. Three misses end the run.'],
  tip:['左右转向 · 按住踏风抬升','Steer · Hold Glide to rise'],
  skill:['踏风','Glide']
 },
 neon:{
  name:['双圈竞速','Night circuit'],unit:['赛段','Gates'],
  brief:['抢在青色对手前跑完两圈。沿箭头右转，跟车、漂移和蓝色路垫能补充增压。','Beat the cyan rival over two laps. Turn right at arrows. Draft, drift or cross blue pads to refill boost.'],
  tip:['右转入弯 · 漂移回充','Right turns · Drift to charge'],
  skill:['漂移','Drift']
 },
 blue:{
  name:['沉船打捞','Salvage dive'],unit:['记录舱','Cores'],
  brief:['回收三枚记录舱后返航。靠近并按住 R 打捞，气泡补氧，避开红色水母。','Recover three cores and return to base. Hold R in range. Collect air bubbles and avoid red jellies.'],
  tip:['切换深度 · 按住 R 打捞','Match depth · Hold R to recover'],
  skill:['打捞','Recover']
 }
}
export const track=[[0,27],[0,-64],[128,-64],[128,64],[0,64],[0,27]]
export const pads=[[3,-19], [66,-61], [125,0],[62,61]]
export const buoys=[[-26,-17,-9],[23,-48,-10],[25,1,-8]]
export const danger=[[-4,-30,-10],[12,-48,-12],[27,-19,-9],[6,-3,-10]]
export function jellyAt(i,t){
 const [x,z,y]=danger[i]
 return {x:x+sin(t*1.32+i)*4,z:z+2*cos(t+i),y:y+1.2*cos(t*1.5+i)}
}
export function rivalAt(metres){
 const a=onTrack(metres+505),b=onTrack(metres+7)
 return {x:(a.x+b.x)/2,z:(a.z+b.z)/2,face:atan2(b.x-a.x,a.z-b.z)}
}
function onTrack(metres){
 let d=metres%512
 for(let i=1;i<track.length;i++){
   const [x,z]=track[i-1],[a,b]=track[i]
   const len=hypot(a-x,b-z)
   if(d<=len){
     const dx=(a-x)/len,dz=(b-z)/len
     return {x:x+dx*d+dz*2.9,z:z+dz*d-dx*2.9,face:atan2(dx,-dz)}
   }
   d-=len
 }
}
export function newRun(id,hard=false){
 const run={id,hard,time:0,countdown:2.6,points:0,status:'play',step:0,combo:0,top:0,flash:null,
   meter:100,oxygen:hard?46:74,remaining:hard?46:74,hits:0,safe:0,picked:[],air:[],pads:[],
   progress:0,target:0,rival:0,lead:0,lock:0,drift:0,lapTime:null,lastHit:null}
 if(id==='valley'){
  run.path=[0,-3,1,6,2,-5,-7,-1,6,8,1,-6,-2,4,-1].map((x,i)=>({
    x:x*(hard?1.2:1),y:[2.8,4.4,6.4,4,2.6,4.9,6.6,4.5,3,5,7.2,5.8,3.6,5,3][i],
    z:-3-13*i
  }))
  run.radius=hard?2.15:2.88
  run.alt=2.8;run.v=0
 }else if(id==='neon'){
  run.path=track.slice(1).map(([x,z])=>({x,z}))
 }else{
  run.path=[{x:0,z:-20,y:-10},{x:-32,z:-54,y:-15},{x:36,z:-38,y:-5},{x:0,z:8,y:-10}]
 }
 return run
}
export function goalOf(run){
 return run.path[run.target]
}
function note(r,zh,en,good=true){
 r.flash={label:[zh,en],good,until:r.time+1.36}
}
function award(r,n,zh,en){
 r.points+=n
 note(r,zh+'  +'+n,en+'  +'+n)
}
function end(r,won){
 r.status=won?'won':'lost'
 r.medal=0
 if(!won)return
 const mark=r.id==='valley'?r.hits:r.id==='neon'?r.rival/1024:1-r.remaining/r.oxygen
 r.medal=r.id==='valley'?(mark===0?3:mark===1?2:1):(mark<.72?3:mark<.88?2:1)
 r.points+=500*r.medal
}
export function recovery(r,s,input){
 if(r.id!=='neon'||r.status!=='play'||r.countdown>0)return
 const [x,z]=track[r.step%5],[a,b]=track[r.step%5+1]
 const dir=atan2(a-x,z-b)
 Object.assign(s,{x,z,face:dir,heading:dir,steer:0,pace:0})
 input.yaw=dir;input.pitch=0
 r.meter=max(0,r.meter-18)
 note(r,'回到上一道门','Back on course',false)
}

// The flight controller keeps a continuous path above the terrain. The gate test
// samples the centre plane of each ring, never the space beside or behind it.
export const skyway=(x,z)=>12.2+1.55*cos(.046*z)
export function flight(r,s,i,dt,ground){
 const pace=(r.hard?11:8.5)+(i.boost?4:0)
 r.v+=(i.x*10.8-r.v)*(1-Math.exp(-8.3*dt))
 const x=bound(s.x+r.v*dt,-13,13),z=s.z-pace*dt
 const alt=bound(r.alt+dt*(i.action?5.4:-3.7),1.3,8.4)
 const p=goalOf(r)
 if(p&&s.z>=p.z&&z<=p.z){
   const u=(s.z-p.z)/(s.z-z||1)
   const d=hypot(s.x+(x-s.x)*u-p.x,r.alt+(alt-r.alt)*u-p.y)
   if(d<=r.radius){
     r.combo++;r.top=max(r.top,r.combo)
     const perfect=d<.94
     award(r,(perfect?160:100)+min(r.combo-1,8)*20+(i.boost?60:0),perfect?'正中环心':'穿环 ×'+r.combo,perfect?'Bullseye':'Chain ×'+r.combo)
     r.lastHit={...p,y:ground(p.x,p.z)+p.y,at:r.time}
   }else{
     r.combo=0;r.hits++
     note(r,'漏环 · 剩余 '+(3-r.hits)+' 次','Miss · '+(3-r.hits)+' left',false)
   }
   r.step++;r.target=r.step
   if(r.hits>=3)end(r,false)
   else if(r.step===r.path.length)end(r,true)
 }
 r.alt=alt
 Object.assign(s,{x,z,y:ground(x,z)+alt-1,pace,face:atan2(r.v,pace)*.52,vy:-1})
}
function circuit(r,s,i,dt){
 r.rival+=dt*(r.hard?20.7:13.4)
 if(r.rival>=1024){end(r,false);return}
 r.lock=max(0,r.lock-dt)
 const ghost=rivalAt(r.rival)
 const dx=ghost.x-s.x,dz=ghost.z-s.z
 const ahead=sin(ghost.face)*dx-cos(ghost.face)*dz
 const lateral=cos(ghost.face)*dx+sin(ghost.face)*dz
 r.draft=s.pace>7&&ahead>4&&ahead<20&&abs(lateral)<3.4&&abs(angle(s.face,ghost.face))<.45
 const drift=i.action&&abs(i.x)>.28&&s.pace>7
 r.meter=bound(r.meter+dt*(drift?40:i.boost&&s.pace>3?-32:r.draft?23:3),0,100)
 if(drift)r.drift+=dt
 else if(r.drift>.24){
   award(r,Math.round(180*r.drift),'漂移回充','Drift charge')
   r.drift=0
 }else r.drift=0
 const lap=Math.floor(r.step/5)
 for(const [index,[x,z]] of pads.entries()){
   const tag=lap*4+index
   if(!r.pads.includes(tag)&&hypot(x-s.x,z-s.z)<3.9){
     r.meter=min(100,r.meter+35);r.pads.push(tag)
     award(r,100,'增压带','Boost strip')
   }
 }
 if(s.collision&&r.lock<=0){
   r.lock=1.1;r.hits++;r.meter=max(0,r.meter-16)
   note(r,'擦碰 · 增压受损','Impact · boost lost',false)
 }
 const goal=goalOf(r)
 const left=dist(s,goal)
 r.lead=lap*512+[91,219,347,475,512][r.target]-left-r.rival
 if(left<=(r.target===4?8.9:12.6)){
    r.lastHit={...goal,y:2,at:r.time}
    r.step++;r.target=r.step%5
    if(r.step===5)r.lapTime=r.time
    award(r,r.step%5?180:560,r.step%5?'通过路口':'单圈完成',r.step%5?'Gate':'Lap complete')
    if(r.step===10){
      r.points+=Math.round((1024-r.rival)*3)
      end(r,true)
    }
 }
}
function salvage(r,s,i,dt){
 r.remaining-=dt*(i.boost&&(abs(s.pace)>1||abs(i.x)>.2)?1.85:1)
 r.safe=max(0,r.safe-dt)
 for(let j=0;j<danger.length;j++){
   if(!r.safe&&dist(s,jellyAt(j,r.time))<3.45){
     r.remaining-=r.hard?9:6;r.hits++;r.safe=2.6
     note(r,'水母干扰 · 氧气流失','Jelly sting · air loss',false)
   }
 }
 buoys.forEach(([x,z,y],j)=>{
   if(!r.air.includes(j)&&dist(s,{x,z,y})<4.8){
     r.air.push(j);r.remaining=min(r.oxygen,r.remaining+14)
     note(r,'已补氧','Air replenished')
   }
 })
 r.meter=bound(100*r.remaining/r.oxygen,0,100)
 if(r.remaining<=0){end(r,false);return}
 if(r.step===3){
   if(dist(s,r.path[3])<6){
     r.points+=Math.round(r.remaining*24);end(r,true)
   }
   return
 }
 let nearest=-1,range=Infinity
 for(let j=0;j<3;j++){
   const d=dist(s,r.path[j])
   if(!r.picked.includes(j)&&d<range){nearest=j;range=d}
 }
 if(r.target!==nearest){r.progress=0;r.target=nearest}
 r.inRange=range<5.6
 r.progress=bound(r.progress+dt*(r.inRange&&i.recover?1/1.2:-.73),0,1)
 if(r.progress>=1){
   r.picked.push(r.target);r.step++
   r.lastHit={...goalOf(r),at:r.time}
   award(r,420,r.step===3?'已集齐 · 返航':'已打捞记录舱',r.step===3?'Return to base':'Core recovered')
   r.target=r.step===3?3:[0,1,2].find(j=>!r.picked.includes(j))
   r.progress=0;r.inRange=false
 }
}

// Preparation and the post-movement step use the same simulation clock.
export function prepare(r,s,i,dt){
 if(r.status!=='play'||dt<=0)return 0
 if(r.countdown>0){
   r.countdown=max(0,r.countdown-dt)
   return 0
 }
 r.time+=dt
 if(r.id==='neon'){
   if(r.meter<1||i.action)i.boost=false
   i.circuit=true
 }else if(r.id==='blue'&&i.recover){
   i.x*=.18;i.z*=.15;i.boost=false
 }
 return dt
}
export function advanceRun(r,s,i,dt){
 if(r.status!=='play'||dt<=0)return
 if(r.id==='neon')circuit(r,s,i,dt)
 if(r.id==='blue')salvage(r,s,i,dt)
}
export function targetAngle(s,p,yaw){
 return angle(yaw,atan2(p.x-s.x,s.z-p.z))
}
export function turnAssist(r,s,i){
 const d=dist(s,goalOf(r))
 const desired=targetAngle(s,goalOf(r),s.face)
 if(d>10&&abs(desired)<(r.hard?.34:.62)&&abs(i.x)<.12&&s.pace>2){
   i.x=bound(desired*(r.hard?.49:1.38),-.82,.82)
 }
}
