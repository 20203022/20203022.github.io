import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { adventures } from './src/trails/catalog.js'
import { features } from './src/worlds/features.js'
import { premieres } from './src/showcase/works.js'
import { media, photo, groupByType } from './src/showcase/collection.js'

const entries=[...adventures,...features,...premieres,{id:'particles'},{id:'portfolio'}]
test('the gallery covers every project once and filters by medium',()=>{
  assert.deepEqual(Object.keys(media).sort(),entries.map(o=>o.id).sort())
  assert.deepEqual(['all','game','film','motion'].map(k=>groupByType(entries,k).length),[13,8,2,3])
})
async function webp(path){
  const data=await readFile(new URL('public'+path,import.meta.url))
  assert.equal(data.subarray(8,12).toString(),'WEBP',path)
}
test('each game has a cover and all alternate views with captions in both languages',async()=>{
  for(const {id} of groupByType(entries,'game')){
    const captions=media[id].slice(5)
    assert.equal(captions.length,id==='wildtide'?4:3)
    for(const [j,pair] of captions.entries()){
      assert.equal(pair.length,2)
      await webp(photo(id,j))
    }
  }
})
test('both films have a still for every chapter',async()=>{
  for(const [id,n]of [['china',8],['tone',7]]){
    for(let j=0;j<n;j++)await webp('/showcase/stills/'+id+'-'+j+'.webp')
  }
})
