import { test } from 'node:test'
import assert from 'node:assert/strict'
import { course, newFlight, simulate } from './src/showcase/flight.js'

function fly(control, fps=60){
 const s=newFlight()
 s.phase='flight'
 for(let i=0;i<fps*70 && s.phase==='flight';i++){
  simulate(s,1/fps,control(s,course[s.next]))
  assert.ok(s.x>=-19 && s.x<=19 && s.y>=2 && s.y<=21)
 }
 assert.equal(s.phase,'done')
 assert.equal(s.next,18)
 return s
}

test('each ring is counted once and steering can reach every centre',()=>{
 for(const fps of [30,60,120]){
  const s=fly((state,p)=>({x:(p.x-state.x)*.4,y:(p.y-state.y)*.42,boost:false}),fps)
  assert.equal(s.hits,18)
  assert.equal(s.combo,18)
  assert.equal(s.score,4200)
 }
})
test('a miss resets the streak and cannot award points',()=>{
 const s=fly(()=>({x:-1,y:-1,boost:false}))
 assert.equal(s.score,0)
 assert.equal(s.combo,0)
})
test('speed changes travel time and awards the centre bonus',()=>{
 const flight=newFlight()
 for(let i=0;i<100;i++)simulate(flight,1/60,{x:0,y:0,boost:true})
 assert.equal(flight.next,1)
 assert.equal(flight.score,180)
})
