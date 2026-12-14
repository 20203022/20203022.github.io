import * as T from 'three'
import {batch,random} from '../worlds/craft.js'
import {texture} from '../worlds/models/tools.js'

// Small shop interiors sit behind a wet pane. Reflected bars are broken up
// by vertical streaks rather than being baked into the whole building.
export function storefronts(scene){
 const rng=random(344),{add,finish}=batch(scene)
 const geometry=new T.PlaneGeometry(2.09,3.34)
 const materials=Array.from({length:6},(_,id)=>{
   const warm=id%3!==0
   const map=texture(256,384,c=>{
     c.fillStyle=warm?'#261d25':'#101b2b';c.fillRect(0,0,256,384)
     c.fillStyle=warm?'#ad6641':'#376279';c.fillRect(3,2,249,56)
     c.fillStyle='#100f19';c.fillRect(0,37,256,17)
     c.fillStyle=warm?'#ffd08a':'#b4f3ff'
     c.shadowBlur=21;c.shadowColor=c.fillStyle;c.fillRect(15,39,226,7)
     c.shadowBlur=0
     for(let level=0;level<4;level++){
       const y=108+level*59
       for(let x=7;x<240;x+=7+id*3){
         const h=13+30*rng()
         c.fillStyle='hsl('+Math.floor(345+rng()*80+id*27)+',42%,'+Math.floor(16+43*rng())+'%)'
         c.fillRect(x,y-h,5+id*3,h)
         c.fillStyle='#e6dab578';c.fillRect(x,y-h*.62,5+id*3,6)
       }
       c.fillStyle='#16131e';c.fillRect(0,y,256,11)
       c.fillStyle='#fff4bf';c.fillRect(0,y,256,1)
     }
     c.fillStyle='#1b1927';c.fillRect(0,297,256,87)
     c.fillStyle=warm?'#bf7441':'#3c7e90';c.fillRect(0,304,256,3)
     c.fillStyle='#0b111c';c.fillRect(114,0,12,384)
     for(let k=0;k<274;k++){
       c.fillStyle=k%2?'#73caff0e':'#fbb9d40b'
       c.fillRect(rng()*256,rng()*320,1+rng()*3,18+152*rng())
     }
   })
   return new T.MeshBasicMaterial({map,color:0xd7d5de})
 })
 for(const side of [-1,1])for(const z of [-54,-18,18]){
   for(let j=-4;j<=4;j++){
     const x=side*(18+2.27*j)
     const pane=new T.Mesh(geometry,materials[Math.floor(rng()*6)])
     pane.position.set(x,1.836,z+11.19);scene.add(pane)
     for(const a of [-1,1])add('box','#303547',x+a*1.056,1.89,z+11.26,.075,3.76,.123)
     if(j%3===0)for(let k=0;k<10;k++)add('box','#4f5364',x,3.29-.114*k,z+11.29,2.094,.106,.084)
     add('box','#1b1f31',x,3.688,z+11.64,2.26,.16,.92)
     add('box',side===1?'#ffc88a':'#71e3ff',x,3.602,z+11.86,1.67,.053,.07,0,0,0,true)
     if(j%2===0){
       add('box','#4f5264',x,6.84,z+11.45,1.72,1.07,.76)
       for(let i=0;i<7;i++)add('box','#1c1d2f',x,6.5+i*.109,z+11.86,1.52,.061,.062)
     }
   }
   // Rain downpipes, brackets and protective footings.
   for(let j=0;j<2;j++){
     const x=side*(7.15+j*.19)
     add('column','#5a6172',x,5.83,z+11.46,.066,11.66,.066)
     for(let k=0;k<8;k++)add('column','#252a31',x,.27+k*1.46,z+11.46,.094,.102,.094)
   }
 }
 for(let n=-3;n<=3;n++)for(const side of [-1,1]){
   const x=side*5.54,z=n*24+2
   for(let k=0;k<5;k++){
     const p=z-1.32-1.34*k
     add('column',k%2?'#de8e37':'#bdb6ac',x-side*.12,.876,p,.089,.093,.089)
     add('column','#41404a',x-side*.12,.062,p,.159,.124,.159)
   }
   add('column','#3b3e4a',x,.233,z,.234,.47,.234)
   add('box','#535666',x,1.26,z,.31,.61,.28)
 }
 finish()
 const shafts=texture(128,256,c=>{
   for(let y=0;y<256;y++){
     const w=6+58*y/256
     for(let x=0;x<128;x++){
       const a=Math.max(0,1-((x-64)/w)**2)*(1-y/256)**1.42
       if(a>0){c.fillStyle='rgba(255,255,255,'+a+')';c.fillRect(x,y,1,1)}
     }
   }
 })
 for(let k=-3;k<=3;k++)for(const d of [-1,1]){
   const glow=new T.Sprite(new T.SpriteMaterial({map:shafts,color:d>0?0xff336b:0x36bfff,transparent:true,
     opacity:.134,depthWrite:false,blending:T.AdditiveBlending}))
   glow.scale.set(4.26,6.65,1);glow.position.set(d*4.47,3.33,k*24+2)
   scene.add(glow)
 }
}
