import * as T from 'three'
import {group,glow,random,batch,PI,sin,cos} from './craft.js'
import {texture} from './models/tools.js'

export const sets={
 valley:['chinese-pagoda','chinese-paifang-archway','chinese-garden-pavilion'],
 neon:['cyberpunk-city-building','futuristic-skyscraper'],
 blue:['chinese-junk-ship','coral-reef-rock']
}

// Place a group by its footprint, including the quantization transform baked into the GLB.
function landmark(scene,source,x,y,z,span,turn=0){
 const obj=source.clone()
 const bounds=new T.Box3().setFromObject(obj,true)
 const size=bounds.getSize(new T.Vector3()),mid=bounds.getCenter(new T.Vector3())
 const parent=group(scene,x,y,z)
 parent.rotation.y=turn
 parent.scale.setScalar(span/Math.max(size.x,size.z))
 obj.position.set(-mid.x,-bounds.min.y,-mid.z)
 parent.add(obj)
 obj.traverse(o=>{
   if(!o.isMesh)return
   o.castShadow=o.receiveShadow=true
   o.material.side=T.DoubleSide
 })
 return parent
}

export function hillside(scene,land,map){
 const [pagoda,gate,pavilion]=scene.userData.places??[]
 const {add,finish}=batch(scene)
 if(pagoda)for(const [x,z,width] of [[16,-76,15],[-90,-104,14],[96,70,15],[-151,68,13]]){
   const y=land(x,z)-.21
   landmark(scene,pagoda,x,y,z,width,-.34)
   for(let i=0;i<4;i++)add('box','#84725c',x,y-1-.45*i,z,width*(.8+i*.054),2.08,width*(.8+i*.054),-.34)
 }
 if(pavilion)for(const [x,z] of [[-56,14],[0,156],[140,-73],[21,-29],[-26,-51],[-23,4]]){
   const y=Math.max(land(x,z),-6.11)
   landmark(scene,pavilion,x,y,z,12,.45)
   for(let j=0;j<3;j++)add('box','#887462',x,y-.41-j*.42,z,10+j,.9,10+j,.45)
 }
 if(gate)for(const z of [-19,-83,76,128]){
   const x=3*sin(z*.083),y=land(x,z)
   landmark(scene,gate,x,y-.62,z,17.4)
 }
 // Pairs of stone guide lanterns mark the footpath at nightfall.
 for(let j=0;j<23;j++)for(const d of [-1,1]){
   const z=6-j*8.3,x=3*sin(z*.083)+d*3.25,y=land(x,z)
   if(y<-5.93||Math.abs(z+19)<2.6)continue
   for(let k=0;k<3;k++)add('box','#675749',x,y+.13*k,z,.72-.11*k,.166,.72-.11*k)
   add('column','#655048',x,y+.74,z,.13,1,.13)
   add('box','#704633',x,y+1.21,z,.64,.085,.64)
   add('box','#ffbd70',x,y+1.487,z,.443,.493,.443,0,0,0,true)
   for(const a of [-1,1])for(const b of [-1,1])add('box','#513933',x+.227*a,y+1.477,z+.227*b,.045,.533,.045)
   add('tile','#393b42',x,y+1.88,z,.608,.302,.608)
   add('ball','#cb803b',x,y+2.12,z,.105,.145,.105)
   if(j<10)glow(scene,map,'#ff9834',x,y+1.51,z,1.8,1.8,.32)
 }
 finish()
}

const blocks=[[32,-32,0],[-32,-32,1],[-32,32,0],[32,32,1],[96,-32,1],[96,32,0],[96,-96,0],[160,32,1],[32,96,0],[160,-32,0],[32,-96,1]]
export const centralBlock=(x,z)=>blocks.some(([a,b])=>x===a&&z===b)
export function district(scene){
 nightArcades(scene)
 const [tower,spire]=scene.userData.places??[]
 for(const source of [tower,spire])source?.traverse(o=>{
   if(!o.isMesh)return
   const m=o.material
   m.emissiveMap=m.map
   m.emissive.setHex(source===tower?0xada8ee:0x6695d8)
   m.emissiveIntensity=.71
   m.color.setHex(0xa2a9ea)
 })
 for(const [x,z,j] of blocks){
   const source=j?spire:tower
   if(source&&spire&&tower){
     const b=landmark(scene,source,x,0,z,40,j?PI*.5:PI)
     b.scale.y*=j?1.15:.61
   }
 }
 // Hand-drawn lightbox fronts with transoms, lettering, shutters and shop numbers.
 const atlas=texture(2048,1024,(c,w,h)=>{
   c.fillStyle='#061125';c.fillRect(0,0,w,h)
   const names=['深夜書店','虹橋駅','RADIO 08','珈琲工房','月光市場','霓虹食堂','STUDIO','便利店']
   const rand=random(875)
   for(let row=0;row<2;row++)for(let col=0;col<4;col++){
     const j=4*row+col
     c.save();c.translate(col*512,row*512)
     const tint=['#48efff','#ffba77','#ff58a6','#8999ff'][j%4]
     for(let k=0;k<4;k++){
       c.fillStyle=tint;c.globalAlpha=.12+rand()*.21
       c.fillRect(13+k*125,126,111,363)
       for(let l=0;l<5;l++){
         c.globalAlpha=.7;c.fillRect(16+k*125,207+52*l,102,4)
         for(let z=0;z<10;z++){
           c.globalAlpha=rand()*.65;c.fillRect(18+k*125+10*z,204+52*l,7,-(4+rand()*28))
         }
       }
     }
     c.globalAlpha=1;c.lineWidth=4;c.strokeStyle=tint;c.strokeRect(9,9,493,98)
     c.fillStyle=tint;c.shadowColor=tint;c.shadowBlur=19
     c.font='bold 52px Arial';c.textAlign='center';c.fillText(names[j],256,77,410)
     c.fillRect(18,128,469,8)
     c.restore()
   }
 })
 const fronts=[]
 for(let i=0;i<8;i++){
   const g=new T.PlaneGeometry(3.84,3.3)
   const uv=g.getAttribute('uv')
   for(let k=0;k<uv.count;k++)uv.setXY(k,(i%4+uv.getX(k))/4,(1-Math.floor(i/4)+uv.getY(k))/2)
   fronts.push(new T.InstancedMesh(g,new T.MeshBasicMaterial({map:atlas}),40))
 }
 const pose=new T.Object3D()
 const totals=Array(8).fill(0)
 for(const sx of [0,128])for(const side of [-1,1])for(let n=-2;n<=1;n++)for(let i=-4;i<=4;i++){
   const id=(i+4+2*n+side+9)%8
   pose.position.set(sx+11.39*side,1.988,32+64*n+i*4)
   pose.rotation.y=-side*PI/2;pose.updateMatrix()
   fronts[id].setMatrixAt(totals[id]++,pose.matrix)
 }
 fronts.forEach((f,i)=>{f.count=totals[i];scene.add(f)})
}

export function reef(scene,bottom,map){
 const [ship,rock]=scene.userData.places??[]
 if(ship){
   const wreck=landmark(scene,ship,-14,bottom(-14,-14)-1,-14,18.7,1.23)
   wreck.rotation.z=.33;wreck.rotation.x=-.26
   const hull=landmark(scene,ship,85,bottom(85,58)-3,58,24,-.45)
   hull.rotation.z=-.65
 }
 if(rock){
   for(const [x,z,w] of [[11,-13,11],[-9,-7,9],[23,-35,16],[-28,-45,12],[-41,-61,15],[49,-38,12],[-2,-67,9],[15,25,13],[-68,-70,11],[-51,82,15],[107,69,14]]){
     landmark(scene,rock,x,bottom(x,z)-.73,z,w,x*.42)
   }
 }
 const rng=random(91),{add,finish}=batch(scene)
 for(let i=0;i<34;i++){
   const a=i*2.39,x=-14+cos(a)*(6+rng()*11),z=-14+sin(a)*(6+rng()*11)
   const h=bottom(x,z)
   add('box','#765346',x,h+.3,z,2+rng()*2,.17,.4,a,.25)
   add('box','#432f2e',x+.57,h+.36,z,2,.31,.49,.45+a,-.19)
   for(let l=0;l<5;l++){
     const y=h+.74+l*.14
     add('ball','#b4ffff',x+.37*sin(a+l),y,z+.41*cos(l+a),.048,.052,.048,0,0,0,true)
   }
 }
 for(const [x,z] of [[-5,-19],[-24,-23],[32,-41],[-39,-48]]){
   const y=bottom(x,z)
   add('column','#164152',x,y+2.51,z,.343,6,.343)
   add('column','#cbb178',x,y+5.48,z,.592,.19,.592)
   add('ball','#7affea',x,y+5.92,z,.391,.414,.391,0,0,0,true)
   glow(scene,map,'#78ffdc',x,y+5.92,z,6.2,6.2,.7)
 }
 for(let k=0;k<30;k++){
   const x=68*(rng()-.5),z=8-rng()*64
   const y=bottom(x,z)
   for(let j=0;j<4;j++){
     const s=.47+.42*rng()
     add('box','#476979',x+cos(j)*1.35,y+s*.136,z+sin(j)*1.57,2*s,s*.74,1.4*s,2*rng(),.22*rng(),-.18)
   }
   for(let j=0;j<23;j++){
     const a=rng()*PI*2,r=1.14+rng()*1.13,h=1.18+rng()*1.92
     add('taper','#bf5366',x+cos(a)*r,y+h/2,z+sin(a)*r,.088,h,.093,0,.24*sin(a))
     add('crown','#ff936f',x+cos(a)*r-.118*h*sin(a),y+h,z+sin(a)*r,.165,.076,.138)
   }
   if(k%4===0)glow(scene,map,'#6be7f1',x,y+.89,z,5.7,5.7,.4)
 }
 finish()
}

function nightArcades(scene){
 const {add,finish}=batch(scene)
 const rng=random(633)
 const metals=['#313852','#313048','#1a263d']
 for(const [x,z,index] of blocks){
   const neon=index?'#62dfee':'#ff507d'
   const hue=index?'#ffbc82':'#aac3ff'
   for(const d of [-1,1]){
     for(const side of [0,1]){
       function facade(type,c,u,y,v,w,h,l,lit=false,roll=0){
         const px=side?d*v:u,pz=side?u:d*v
         add(type,c,x+px,y,z+pz,w,h,l,side?PI/2:0,roll,0,lit)
       }
       // Stone podium, aluminum fins and repeated inset glazing face the street.
       facade('box','#14182e',0,5.38,19.75,39.93,4.27,1.4)
       for(const h of [3.5,7.5]){
         facade('box','#222742',0,h,20.39,40.9,.19,1.14)
         facade('box',neon,0,h-.074,20.97,40.88,.06,.069,true)
       }
       for(let j=-6;j<=6;j++){
         const u=j*3.07
         facade('box',metals[Math.abs(j)%3],u,5.43,20.54,.17,3.8,.261)
         facade('box',rng()>.67?hue:'#293650',u+1.26,5.42,20.49,2.12,1.94,.032,true)
         facade('box','#151933',u+1.28,5.95,20.53,2.13,.073,.072)
         facade('box','#1a2736',u+1.21,5.49,20.53,.054,2,.068)
       }
       for(const k of [-1,1]){
         facade('box','#202835',17*k,11,19.72,1.9,21.7,1.45)
         facade('box',neon,17*k,12.04,20.476,.104,18,.07,true)
         for(let l=0;l<12;l++)facade('box','#46516b',17*k,8.57+l*.775,20.49,2.01,.105,.115)
       }
     }
   }
 }
 for(const [sx,sz,rot] of [[0,-32,0],[128,32,0],[32,-64,PI/2],[96,64,PI/2]]){
   const tint=sz<0?'#f95c99':'#55efff'
   const place=(c,k,y,v,w,h,l,lit=false,roll=0)=>add('box',c,sx+k*cos(rot)+v*sin(rot),y,sz+v*cos(rot)-k*sin(rot),w,h,l,rot,roll,0,lit)
   place('#161734',0,11.8,0,31,1,4.6)
   place('#153862',0,13.32,0,29,2.66,3.8)
   place('#181730',0,14.9,0,31,.64,4.74)
   for(const side of [-1,1]){
     place(tint,0,11.6,side*2.35,31,.17,.124,true)
     place('#343647',side*11.25,6,0,.84,12,3.55)
     place(tint,side*10.79,7,1.58,.05,8,.14,true)
     for(let k=-5;k<6;k++){
       place('#99bbd7',k*2.52,13.37,side*1.96,.105,2.65,.131)
       place('#16304c',k*2.52,13.43,side*2.02,.167,3.65,.128,false,k%2?.73:-.73)
       place('#bfdaf9',k*2.52,11.23,side*1.75,1.1,.067,.36,true)
     }
   }
 }
 finish()
}
