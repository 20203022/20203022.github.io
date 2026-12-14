import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advanceRun,newRun,goalOf,prepare,flight,skyway,turnAssist,buoys,jellyAt,targetAngle,recovery,rivalAt} from './src/worlds/missions.js'
import {drive} from './src/worlds/drive.js'

test('navigation and steering agree on clockwise yaw across the angle seam',()=>{
 const s={x:0,y:0,z:0}
 assert.equal(targetAngle(s,{x:3,z:0},0),Math.PI/2)
 assert.equal(targetAngle(s,{x:-3,z:0},0),-Math.PI/2)
 assert.ok(Math.abs(targetAngle(s,{x:-.02,z:4},Math.PI-.01))<.02)
})
test('countdown freezes vehicle progression and restart restores all resources',()=>{
 const r=newRun('blue')
 const s={pace:3}
 const i={x:0,z:1}
 for(let k=0;k<30;k++)assert.equal(prepare(r,s,i,1/30),0)
 assert.equal(r.time,0)
 r.remaining=5;r.air.push(2)
 const clean=newRun('blue')
 assert.equal(clean.remaining,74)
 assert.deepEqual(clean.air,[])
})
for(const hard of [false,true]){
 test('all 15 rings are reachable using steering and lift, hard='+hard,()=>{
   const r=newRun('valley',hard)
   const s={x:0,z:12}
   for(let frame=0;frame<2000&&r.status==='play';frame++){
     const p=goalOf(r)
     const i={x:Math.sign(p.x-s.x)*Math.min(1,Math.abs(p.x-s.x)*.83),action:p.y>r.alt}
     const dt=prepare(r,s,i,1/60)
     if(dt)flight(r,s,i,dt,skyway)
   }
   assert.equal(r.status,'won')
   assert.equal(r.hits,0)
   assert.equal(r.top,15)
   assert.equal(r.medal,3)
 })
 test('two complete racing laps under engine power, hard='+hard,()=>{
   const r=newRun('neon',hard)
   const s={x:0,y:0,z:27,steer:0,face:0,heading:0,pace:0}
   for(let frame=0;frame<5000&&r.status==='play';frame++){
     const p=goalOf(r),yaw=targetAngle(s,p,s.face)
     const straight=Math.abs(yaw)<.32
     const i={x:straight?0:Math.sign(yaw),z:1,action:!straight,boost:straight&&r.meter>10&&Math.hypot(p.x-s.x,p.z-s.z)>44}
     const dt=prepare(r,s,i,1/60)
     turnAssist(r,s,i)
     drive(s,i,dt)
     advanceRun(r,s,i,dt)
   }
   assert.equal(r.status,'won','gates '+r.step+', clock '+r.time)
   assert.equal(r.step,10)
   assert.ok(r.lapTime>0&&r.lapTime<r.time)
 })
}
test('three missed rings end the run without awarding a hit',()=>{
 const r=newRun('valley'),s={x:12,z:12}
 for(let k=0;k<1000&&r.status==='play';k++)flight(r,s,{x:1},1/60,skyway)
 assert.equal(r.status,'lost')
 assert.equal(r.points,0)
 assert.equal(r.hits,3)
})
test('barriers hold the car and returning to track cannot skip a gate',()=>{
 const r=newRun('neon'),s={x:0,y:0,z:27,steer:0,face:0,heading:0,pace:0}
 for(let k=0;k<490;k++){
   const i={x:0,z:1},dt=prepare(r,s,i,1/60)
   drive(s,i,dt);advanceRun(r,s,i,dt)
 }
 assert.ok(s.z>=-71.3&&r.hits>0)
 recovery(r,s,{})
 assert.equal(r.step,1)
 assert.equal(s.z,-64)
 assert.equal(s.face,Math.PI/2)
 const lead=rivalAt(91)
 assert.ok(Number.isFinite(lead.face)&&lead.x>=-8)
})
test('holding station requires input, allows arbitrary order and still requires extraction',()=>{
 const r=newRun('blue'),i={recover:false}
 function hover(p,n){
   for(let k=0;k<n;k++)advanceRun(r,p,i,1/60)
 }
 hover(r.path[1],130)
 assert.equal(r.step,0)
 i.recover=true
 hover(r.path[1],75);hover(r.path[1],80)
 assert.deepEqual(r.picked,[1])
 hover(r.path[2],80);hover(r.path[0],80)
 assert.equal(r.status,'play')
 assert.equal(r.target,3)
 hover(r.path[3],1)
 assert.equal(r.status,'won')
 assert.ok(r.points>1200)
})
test('jellyfish have a cooldown, air is single-use and depletion ends the dive',()=>{
 const r=newRun('blue'),i={}
 const p=jellyAt(0,0)
 for(let k=0;k<9;k++)advanceRun(r,p,i,.05)
 assert.equal(r.hits,1)
 const [x,z,y]=buoys[0]
 advanceRun(r,{x,y,z},i,.01)
 assert.equal(r.remaining,r.oxygen)
 advanceRun(r,{x,y,z},i,.1)
 assert.ok(r.remaining<r.oxygen)
 r.remaining=.1
 advanceRun(r,{x,y,z},i,.11)
 assert.equal(r.status,'lost')
})

test('slipstream restores boost only in the rival wake and strips are single-use per lap',()=>{
 const r=newRun('neon'),s={x:-2.9,y:0,z:5,pace:16,steer:0,face:0},i={x:0}
 r.rival=33;r.meter=20
 advanceRun(r,s,i,.05)
 assert.equal(r.draft,true)
 assert.ok(r.meter>21)
 s.x=3;s.z=-19
 advanceRun(r,s,i,.01)
 assert.equal(r.draft,false)
 assert.equal(r.pads.length,1)
 const level=r.meter
 advanceRun(r,s,i,.01)
 assert.ok(r.meter-level<.1)
})
test('a stationary racer loses when the rival completes two laps',()=>{
 const r=newRun('neon')
 r.rival=1023.99
 advanceRun(r,{x:0,y:0,z:27,pace:0},{},1/30)
 assert.equal(r.status,'lost')
 assert.equal(r.medal,0)
})
