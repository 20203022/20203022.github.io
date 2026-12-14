import * as T from 'three'
import {atlas,inside,clamp} from './atlas.js'

const {abs,min,max,floor,sin,cos,hypot}=Math
const size=24,depth=48
const tile=x=>floor(x/size)
const index=(x,z)=>x*1000+z
// Preserve the old village save keys. A disjoint range of negative keys
// represents remote cells, without wrapping when crossing a 256-block seam.
export function code(x,y,z){
 return abs(x)<=50&&abs(z)<=50?(y+12)*65536+(z+128)*256+x+128:
   -1-((y+12)*8192+z+4096)*8192-(x+4096)
}
export function decode(k){
 if(k>=0)return [(k&255)-128,floor(k/65536)-12,(k>>8&255)-128]
 const n=-1-k
 return [n%8192-4096,floor(n/67108864)-12,floor(n/8192)%8192-4096]
}
function hash(x,z){
 let n=Math.imul(x,3527513)^Math.imul(z,171863)
 n=Math.imul(n^(n>>>16),0x45d9f3b)
 return ((n^(n>>>16))>>>0)/4294967296
}
const sites=atlas.loam.sites.slice(1)
export function voxelHeight(x,z){
 const r=hypot(x,z)
 if(r<48)return 0
 const u=x+19*cos(z*.025)+52*sin(z*.0061+x*.003)
 const v=z+26*sin(x*.031)+37*cos(x*.0058-z*.0021)
 const a=sin(u*.033+cos(v*.063))*3+cos(v*.046+u*.014)*3.7
 const b=sin(u*.008+v*.0025)*cos(v*.012)+.42*sin(x*.0033+z*.0049)
 const stream=abs(sin(u*.0095+.64*sin(v*.016)))
 let h=clamp(min(7+a+10*b+sin((z+x)*.141),stream*52-1),0,22)
 if(r<67)h*=clamp((r-48)/19,0,1)
 for(const [cx,cz]of sites){
   if(abs(cx-x)>27||abs(cz-z)>27)continue
   const weight=clamp((27-hypot(cx-x,cz-z))/14,0,1)
   h=h*(1-weight)+7*weight
 }
 return floor(h)
}
function tileData(a,b){
 const voxels=new Uint8Array(size*size*depth)
 const x0=a*size,z0=b*size
 const set=(x,y,z,n)=>{
   if(x<x0||x>=x0+size||z<z0||z>=z0+size||y<0||y>=depth)return
   voxels[((z-z0)*size+x-x0)*depth+y]=n+1
 }
 const near=sites.filter(([x,z])=>abs(x-x0-12)<76&&abs(z-z0-12)<76)
 const zone=near[0]?.[4]??(1+floor(hash(floor(a/5),floor(b/5))*6))
 for(let x=x0;x<x0+size;x++)for(let z=z0;z<z0+size;z++){
   if(!inside('loam',x+.5,z+.5)||(abs(x)<=50&&abs(z)<=50))continue
   const h=voxelHeight(x,z)
   const top=h<3?12:[0,0,12,14,0,7,0][zone]
   for(let y=0;y<h;y++)set(x,y,z,y===h-1?top:y<h-3?(hash(x+4*y,z)<.012?5:1):zone===5?7:6)
 }
 for(let x=x0-2;x<x0+size+2;x++)for(let z=z0-2;z<z0+size+2;z++){
   if(hash(x,z)>.017||near.some(([u,v])=>hypot(u-x,v-z)<14))continue
   const h=voxelHeight(x,z)
   if(h<3)continue
   const length=zone===2?4:5+floor(4*hash(z,x))
   for(let k=0;k<length;k++)set(x,h+k,z,zone===2?4:zone===4?3:2)
   if(zone===2){set(x+1,h+2,z,4);set(x+1,h+3,z,4);continue}
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(let k=-2;k<=1;k++){
     if(hypot(i,j)+(zone===4?abs(k)*1.5:.48*k)<2.25)set(x+i,h+length+k,z+j,zone===4?7:zone===3&&k>0?14:zone===6?8:4)
   }
 }
 for(const [cx,cz,name,,type]of near){
   if(abs(cx-x0-12)>43||abs(cz-z0-12)>43)continue
   const put=(x,y,z,n)=>set(cx+x,7+y,cz+z,n)
   if(name==='极光灯塔'){
     for(let h=0;h<=23;h++){
       const radius=h<2?7:h>20?23-h:h===15||h===19?5:h>15?3:h>9?3:4
       for(let x=-radius;x<=radius;x++)for(let z=-radius;z<=radius;z++){
         const d=hypot(x,z)
         if(d>radius+.45)continue
         const wall=d>=radius-.73
         if(wall||h<2||h===15||h===19||h>=20){
           let tile=h<2||h===15||h===19?10:h>19?7:h>15?5:h%6<3?14:11
           if((h===4||h===10)&&x===0&&z>0)tile=9
           if(!(h>=2&&h<=4&&abs(x)<2&&z>0))put(x,h,z,tile)
         }
       }
     }
     for(const d of [-1,1])for(const k of [-1,1])for(let h=15;h<20;h++)put(d*3,h,k*3,2)
     continue
   }
   if(name==='云海天桥'){
     for(let x=-23;x<=23;x++){
       const h=7+floor(3*cos(x*.13))
       for(let z=-2;z<=2;z++)put(x,h,z,2)
       for(const d of [-1,1]){
         put(x,h+1,d*2,10)
         if(!(x%6)){
           for(let k=-7;k<h+3;k++)put(x,k,d*2,1)
           put(x,h+3,d*2,9)
         }
       }
     }
     continue
   }
   if(name==='星落矿场'){
     for(let j=0;j<19;j++){
       const angle=j*2.4,rad=5+4*cos(j*1.43)
       const x=floor(rad*cos(angle)),z=floor(rad*sin(angle))
       for(let y=0;y<3+(j*7%11);y++){
         put(x,y,z,5);put(x+1,y-1,z,11);put(x,y-2,z+1,11)
       }
     }
     for(let z=0;z<12;z++){
       put(-2,0,z,2);put(2,0,z,2)
       if(z%2===0)for(let x=-1;x<2;x++)put(x,0,z,10)
     }
     continue
   }
   for(let u=-9;u<=9;u++)for(let v=-9;v<=9;v++){
     const r=max(abs(u),abs(v))
     if(r<8)put(u,0,v,1)
     if(name==='落日绿洲'){
       if(r<6)put(u,0,v,hypot(u,v)<4?11:12)
       if(abs(u)===6&&abs(v)===6){
         for(let k=0;k<=8;k++)put(u,k,v,2)
         for(let a=-3;a<=3;a++){put(u+a,9-floor(abs(a)*.45),v,4);put(u,9-floor(abs(a)*.45),v+a,4)}
       }
     }else if(type===2||type===6){
       const height=type===2?8-r:6-floor(r*.69)
       for(let k=1;k<=height;k++)put(u,k,v,type===2?3:k===height?0:6)
       if(!r)for(let k=height+1;k<height+5;k++)put(0,k,0,5)
     }else if(type===4){
       if(r<2)for(let k=1;k<=9;k++)put(u,k,v,3)
       if(hypot(u,v)<6)put(u,11-floor(hypot(u,v)/2),v,hash(u,v)<.2?3:7)
     }else if(type===5){
       if(r===7&&(abs(u)>1||v<0))for(let k=1;k<=6+(u+v&1);k++)put(u,k,v,k<3?1:7)
       if(r===7&&abs(u)>1)for(const k of [1,5])put(u,k,v,10)
       if(abs(u)<=2&&v===7)for(const k of [6,7])put(u,k,v,10)
       if(abs(u)===2&&v===7)for(let k=1;k<7;k++)put(u,k,v,k===5?9:2)
       if(abs(u)<4&&abs(v+2)<4){
         for(let k=1;k<10;k++)put(u,k,v,k%4===2&&u%2===0&&v===1?9:3)
         for(let k=9;k<=13;k++)if(max(abs(u),abs(v+2))<=13-k)put(u,k,v,10)
       }
       if(abs(u)===6&&abs(v)===6)for(let k=1;k<=12;k++){
          for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)put(u+a,k,v+b,k===12||k===8?10:k===10?9:7)
       }
     }else if(type===3){
       if(abs(u)===5&&abs(v)<2)for(let k=0;k<15;k++)put(u,k,v,k%4?11:5)
       if(abs(u)<=6&&abs(v)<2)put(u,13+floor(2*cos(u*.32)),v,5)
     }else{
       if(abs(u)===4&&abs(v)===4)for(let k=1;k<=10;k++)put(u,k,v,k===8?9:2)
       if(r<=6)put(u,13-floor(r*.62),v,r%3?10:7)
       if(r===1)for(let k=1;k<4;k++)put(u,k,v,5)
     }
     if(r===9&&abs(u)===9&&abs(v)===9)for(let k=0;k<6;k++)put(u,k,v,k===5?9:2)
   }
 }
 return voxels
}

export function wilderness(edits){
 const cache=new Map()
 function chunk(a,b){
   const id=index(a,b)
   if(!cache.has(id))cache.set(id,tileData(a,b))
   return cache.get(id)
 }
 return {get(x,y,z){
   if(y<0||y>=depth||!inside('loam',x+.5,z+.5))return
   const changed=edits.get(code(x,y,z))
   if(changed!==undefined)return changed<0?undefined:changed
   const a=tile(x),b=tile(z)
   const n=chunk(a,b)[((z-b*size)*size+x-a*size)*depth+y]
   return n?n-1:undefined
 },prune(a,b){
   for(const key of cache.keys()){
     const x=Math.round(key/1000),z=key-1000*x
     if(abs(x-a)>5||abs(z-b)>5)cache.delete(key)
   }
 },count:()=>cache.size}
}

export function landscape(scene,mat,geometry){
 const live=new Map()
 let world
 function remove(id){
   const o=live.get(id)
   if(o){scene.remove(o);o.geometry.dispose()}
   live.delete(id)
 }
 function draw(a,b){
   const cells=[]
   for(let x=a*size;x<(a+1)*size;x++)for(let z=b*size;z<(b+1)*size;z++){
     if(abs(x)<=50&&abs(z)<=50)continue
     const h=voxelHeight(x,z)
     for(let y=0;y<depth;y++){
       const id=world.get(x,y,z)
       if(id==null)continue
       if(y<h-3&&world.get(x,y+1,z)!=null&&world.get(x,y-1,z)!=null&&world.get(x-1,y,z)!=null&&world.get(x+1,y,z)!=null&&world.get(x,y,z-1)!=null&&world.get(x,y,z+1)!=null)continue
       cells.push([code(x,y,z),id])
     }
   }
   if(!cells.length){live.set(index(a,b),null);return}
   const mesh=new T.Mesh(geometry({cells,get:world.get}),mat)
   mesh.castShadow=mesh.receiveShadow=true
   scene.add(mesh);live.set(index(a,b),mesh)
 }
 function update(s,force=false){
   const a=tile(s.x),b=tile(s.z),pending=[]
   for(const key of live.keys()){
     const x=Math.round(key/1000),z=key-x*1000
     if(abs(x-a)>3||abs(z-b)>3)remove(key)
   }
   for(let x=a-3;x<=a+3;x++)for(let z=b-3;z<=b+3;z++){
     if(!live.has(index(x,z)))pending.push([x,z,(x-a)**2+(z-b)**2])
   }
   if(pending.length){
     pending.sort((u,v)=>u[2]-v[2])
     for(const [x,z]of pending.slice(0,force?49:2))draw(x,z)
     world.outer.prune(a,b)
   }
 }
 return {update,reset(w){world=w;for(const id of live.keys())remove(id)},
   edit(x,z){
     for(const X of [x-1,x,x+1])for(const Z of [z-1,z,z+1])remove(index(tile(X),tile(Z)))
   }}
}
