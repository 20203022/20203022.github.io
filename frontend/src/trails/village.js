import * as T from 'three'
import {batch,group,random} from '../worlds/craft.js'

export function village(scene){
 const base=group(scene), {add,finish}=batch(base)
 const beam='#4c3029',amber='#ffd478',gold='#df9137'
 // Lantern gallery around the protected central tower.
 for(const side of [-1,1]){
   for(let k=-3;k<=3;k++){
     for(const h of [8,8.89,14.4]){
       add('box',beam,k+.5,h,-11.5+side*3.43,.12,1.13,.114)
       add('box',beam,.5+side*3.43,h,-11.5+k,.114,1.13,.12)
     }
     for(const h of [8.63,9.27,14.93]){
       add('box',gold,.5,h,-11.5+side*3.45,7.18,.12,.12)
       add('box',gold,.5+side*3.45,h,-11.5,.12,.12,7.18)
     }
   }
   for(let j=-1;j<=1;j++){
     add('box',beam,.5+j,12.02,-11.5+side*1.53,.092,3.97,.088)
     add('box',beam,.5+side*1.53,12.02,-11.5+j,.088,3.97,.092)
   }
   for(const h of [10.35,11.97,13.61]){
     add('box',gold,.5,h,-11.5+side*1.536,3.22,.117,.108)
     add('box',gold,.5+side*1.536,h,-11.5,.108,.117,3.22)
   }
   for(const d of [-1,1]){
     const x=.5+2.71*side,z=-11.5+2.71*d
     add('box',beam,x,13.5,z,.061,1,.061)
     add('box',amber,x,12.77,z,.51,.68,.51,0,0,0,true)
     for(const h of [12.39,13.16])add('box',beam,x,h,z,.63,.106,.63)
     add('box','#b52a1a',x,12.03,z,.086,.6,.086)
   }
 }
 finish()
 const seed=random(651)
 const sites=[]
 for(let k=0;k<4900;k++){
   const x=seed()*68-34,z=seed()*72-36
   if(Math.abs(x)<2.4&&Math.abs(z)<20)continue
   sites.push([x,z,seed(),seed(),seed()])
 }
 const items=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),sites.length*4)
 items.castShadow=items.receiveShadow=true;scene.add(items)
 const dummy=new T.Object3D(),color=new T.Color()
 function scatter(world){
   let count=0
   const put=(x,y,z,w,h,d,c)=>{
     dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix()
     items.setMatrixAt(count,dummy.matrix)
     items.setColorAt(count++,color.set(c))
   }
   for(const [x,z,r,f,u]of sites){
     const a=Math.floor(x),b=Math.floor(z)
     let y=17
     while(y>0&&world.get(a,y,b)==null)y--
     const crown=world.get(a,y,b)
     if((crown===4||crown===8)&&world.get(a,y+1,b)==null){
       const leaf=crown===8?(u<.43?'#ffdad7':'#f98998'):(u<.39?'#53944b':'#7caa4d')
       put(x,y+1.048,z,.16+r*.4,.11+.18*f,.29+.14*u,leaf)
       put(x+.12,y+1.16,z,.18,.11+r*.14,.17,leaf)
       continue
     }
     if(crown!==0||world.get(a,y+1,b)!=null)continue
     const h=.19+.31*u
     put(x,y+1+h*.5,z,.051,h,.049,'#57873a')
     if(f<.29){
       const tint=r<.33?'#ffb333':r<.69?'#f25a40':'#fff6dc'
       put(x,y+1+h,z,.27,.106,.141,tint)
       put(x,y+1+h,z,.135,.12,.26,tint)
       put(x,y+1+h+.071,z,.09,.042,.093,'#ffe065')
     }else{
       put(x+.056,y+1+h*.36,z,.071,h*.68,.062,'#86aa3f')
       put(x-.073,y+1+h*.26,z,.064,h*.5,.055,'#527a33')
     }
   }
   items.count=count;items.instanceMatrix.needsUpdate=true
   if(items.instanceColor)items.instanceColor.needsUpdate=true
   items.computeBoundingSphere()
 }
 return scatter
}
