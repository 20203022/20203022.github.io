import test from 'node:test'
import assert from 'node:assert/strict'
import {journeys,advance,choose,distance} from './src/worlds/atlas.js'

for (const [id,world] of Object.entries(journeys)){
 test(id+' can be completed in any order and never double-counts a landmark',()=>{
  const found=[]
  for(const idx of [4,2,0,1,3,5]){
   const p=world.stops[idx]
   const state={x:p[0],y:p[4]??0,z:p[1]}
   assert.equal(choose(world,state,found),idx)
   assert.equal(distance(state,p),0)
   assert.ok(Math.max(Math.abs(state.x),Math.abs(state.z))<world.range)
   if(id==='neon')assert.ok(p[0]%64===0||p[1]%64===0)
   let progress={index:-1,amount:0}
   for(let i=0;i<100&&!progress.hit;i++)progress=advance(world,state,found,progress,1/60)
   assert.ok(progress.hit)
   found.push(idx)
   assert.ok(!advance(world,state,found,progress,.05).hit)
  }
  assert.equal(choose(world,{x:0,y:0,z:0},found),-1)
 })
}
test('underwater scans require depth and dwell time, leaving clears progress',()=>{
 const world=journeys.blue
 const p={x:-12,z:-22,y:-10}
 let progress={index:-1,amount:0}
 for(let i=0;i<40;i++)progress=advance(world,p,[],progress,.02)
 assert.ok(!progress.hit&&progress.amount>.5)
 progress=advance(world,{...p,y:1},[],progress,.02)
 assert.equal(progress.amount,0)
})
