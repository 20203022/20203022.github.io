import * as T from 'three'
import {random,TAU,cos,sin} from '../worlds/craft.js'

// One reusable, two-sided twig and leaf mesh for each growth pattern.
export function thicket(seed){
 const r=random(158+seed),p=[],col=[],indices=[]
 const vertex=(x,y,z,c,k)=>{
   p.push(x,y,z);col.push(c.r*k,c.g*k,c.b*k)
 }
 for(let j=0;j<34;j++){
   const angle=r()*TAU,dx=cos(angle),dz=sin(angle)
   const length=.32+r()*.59,h=1.66-.77*length+.26*r()
   const branch=new T.Color('#574228')
   for(let k=0;k<=6;k++){
     const t=k/6
     const x=dx*length*t,y=h*(1-(1-t)**1.57),z=dz*length*t
     const radius=.015-.012*t,i=p.length/3
     vertex(x+dz*radius,y,z-dx*radius,branch,.68)
     vertex(x-dz*radius,y,z+dx*radius,branch,1.)
     if(k<6)indices.push(i,i+1,i+2,i+2,i+1,i+3)
   }
   for(let m=0;m<36;m++){
     const t=.34+.66*r()
     const x=dx*length*t,y=h*(1-(1-t)**1.57),z=dz*length*t
     const theta=angle+3.1*(r()-.5),sx=cos(theta),sz=sin(theta)
     const l=.103+r()*.19,w=l*.26,v=l*(r()-.27),i=p.length/3
     const c=new T.Color().setHSL(.19+.12*r(),.36+.29*r(),.16+.19*r())
     vertex(x,y,z,c,.36)
     vertex(x+sx*l*.41+sz*w,y+v*.5,z+sz*l*.41-sx*w,c,.82)
     vertex(x+sx*l*.41-sz*w,y+v*.5,z+sz*l*.41+sx*w,c,.72)
     vertex(x+sx*l*.52,y+v*.5+.035,z+sz*l*.52,c,1.1)
     vertex(x+sx*l,y+v,z+sz*l,c,1.43)
     indices.push(i,i+1,i+3,i,i+3,i+2,i+1,i+4,i+3,i+3,i+4,i+2)
   }
   if(j%2===0){
     for(let m=0;m<6;m++){
       const a=TAU*m/6,x=dx*length+.052*cos(a),z=dz*length+.052*sin(a),y=h+.026+.069*r()
       const berry=new T.Color(m%2?'#6977cd':'#505b97')
       const i=p.length/3
       vertex(x,y+.038,z,berry,1.41);vertex(x,y-.038,z,berry,.48)
       for(let n=0;n<6;n++){
         const b=n*TAU/6
         vertex(x+.04*cos(b),y,z+.04*sin(b),berry,1.)
         const next=i+2+(n+1)%6
         indices.push(i,i+2+n,next,i+1,next,i+2+n)
       }
     }
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 const plant=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 const root=new T.Group()
 root.add(plant)
 return root
}

export function weathering(model,map){
 model.traverse(o=>{
   if(!o.isMesh)return
   o.material.onBeforeCompile=s=>{
     s.uniforms.grit={value:map}
     s.vertexShader='varying vec3 localP,face;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;face=normal;')
     s.fragmentShader='varying vec3 localP,face;uniform sampler2D grit;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 w=face*face;
       w/=max(.001,dot(w,vec3(1.)));
       vec3 detail=texture2D(grit,localP.zy).rgb*w.x+texture2D(grit,localP.xz).rgb*w.y+texture2D(grit,localP.xy).rgb*w.z;
       diffuseColor.rgb*=clamp(.23+detail*vec3(2.8,4.6,6.4),vec3(.26),vec3(1.44));
     `)
   }
 })
}
