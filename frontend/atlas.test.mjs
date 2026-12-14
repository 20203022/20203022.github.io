import {test} from 'node:test'
import assert from 'node:assert/strict'
import {atlas,inside,journal,streetPath,dist} from './src/trails/atlas.js'
import {island} from './src/trails/loam.js'
import {code,decode} from './src/trails/frontier.js'
import {passable} from './src/trails/veil.js'
import {land} from './src/trails/wildtide.js'
import {departure,fly} from './src/trails/airroute.js'
import {polar,setFlight} from './src/trails/range.js'

test('legacy edits and distant chunks are persistent without coordinate aliases',()=>{
 const w=island()
 const legacy=(4+12)*65536+(6+128)*256+128
 w.restore([[legacy,-1]])
 assert.equal(w.get(0,4,6),undefined)
 const keys=new Set()
 for(const x of [-2048,-1824,-128,-51,-50,0,49,50,51,256,1280,2047]){
   for(const z of [-2048,-1824,-256,0,50,51,2047]){
     const p=[x,29,z]
     assert.deepEqual(decode(code(...p)),p)
     keys.add(code(...p))
     assert.ok(w.edit(...p,5))
   }
 }
 assert.equal(keys.size,84)
 assert.ok(!w.edit(2048,24,0,5))
 w.outer.prune(0,0)
 assert.ok(w.outer.count()<=121)
 const again=island()
 again.restore([...w.edits])
 for(const key of keys)assert.equal(again.get(...decode(key)),5)
 assert.ok(again.edit(1280,29,-256,-1))
 assert.equal(again.get(1280,29,-256),undefined)
 assert.equal(again.get(0,29,-256),5)
})
test('remote terrain and landmarks regenerate in the same order after unloading',()=>{
 const w=island()
 for(const [x,z]of atlas.loam.sites.slice(1)){
   const sample=()=>Array.from({length:36},(_,y)=>w.get(x,y,z))
   const column=sample()
   w.outer.prune(-85,-85)
   assert.deepEqual(sample(),column)
   assert.ok(column.some(t=>t!==undefined))
 }
})
test('city routes stay on streets from both sides of the market',()=>{
 for(const [x,z] of [[0,13],[-36,-140],[84,36],[3,72],[-180,149],[36,536]]){
   for(const [u,v] of [...atlas.veil.sites,[-4,7],[5,-74],[-32,-40]]){
     const line=streetPath(x,z,u,v)
     for(let j=1;j<line.length;j++){
       const [a,b]=line[j-1],[c,d]=line[j]
       for(let k=0;k<=120;k++)assert.ok(passable(a+(c-a)*k/120,b+(d-b)*k/120),JSON.stringify(line))
     }
   }
 }
 assert.equal(passable(542,0),false)
})
test('all island names correspond to dry landing points and the sea between them is traversable',()=>{
 const sites=atlas.wildtide.sites
 for(const [x,z]of sites){
    assert.ok(inside('wildtide',x,z))
    assert.ok(land(x,z)>.14)
    assert.ok(land(x,z+26)>.14)
 }
 assert.ok(land(0,144)<0)
 assert.ok(!inside('wildtide',0,702))
})
test('journal only marks arrivals, retains them and survives invalid storage',()=>{
 let saved=''
 const j=journal('loam',()=>'{',s=>{saved=s})
 const p={x:0,z:0,y:9,yaw:0}
 j.select(6)
 assert.equal(j.update(p),undefined)
 assert.equal(j.state(p).selected,6)
 const [x,z]=atlas.loam.sites[6]
 const player={...p,x,z}
 assert.equal(j.update(player),6)
 assert.equal(j.update(player),undefined)
 const read=journal('loam',()=>saved,()=>{})
 assert.deepEqual(read.state(player).visited,[0,6])
 assert.equal(j.state(player).selected,null)
})
function follow(s,hz){
 for(let k=0;k<hz*1250&&s.status==='active';k++){
    fly(s,{z:k===0?1:0,x:0,brake:s.landed,rudder:0,pitch:0},1/hz)
 }
 return s
}
for(const fps of [24,60]){
 test('the 25.6 km northern tour crosses all twelve markers at '+fps+' Hz',()=>{
   const s=follow({...departure(false),plan:polar,destination:2},fps)
   assert.equal(s.status,'arrived')
   assert.equal(s.hits,12)
   assert.ok(s.distance>25600)
 })
 test('all eight airfields support through flights and local approaches at '+fps+' Hz',()=>{
   for(const [x,z,name,,id]of atlas.airroute.sites)for(const approach of [true,false]){
      const s=departure(false)
      setFlight(s,id,approach)
      follow(s,fps)
      assert.equal(s.status,'arrived',name)
      assert.ok(dist(s.x,s.z,[x,z])<=450)
      assert.ok(s.impact<5.65)
   }
 })
}
