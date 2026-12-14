import * as T from 'three'
import {group} from '../craft.js'
import {standard,line,ell,surface,sin,cos,PI,join} from './tools.js'
import {silk} from './traveler.js'

const {smoothstep}=T.MathUtils
const {abs,min,max}=Math

// Coordinates are in metres, in the rest frame of the 1.899 m figure, facing +Z.
function skeleton(){
 const bones=[],offsets=[]
 function joint(name,parent,x,y,z){
   const b=new T.Bone()
   b.name=name
   const p=new T.Vector3(x,y,z)
   b.position.copy(p)
   if(parent!==null){
     bones[parent].add(b)
     b.position.sub(offsets[parent])
   }
   offsets.push(p);bones.push(b)
   return bones.length-1
 }
 const pelvis=joint('pelvis',null,0,.986,-.026)
 const spine=joint('spine',pelvis,0,1.083,-.019)
 const head=joint('head',spine,0,1.552,-.019)
 const sides=[-1,1].map(d=>{
    const hip=joint('hip'+d,pelvis,.119*d,.931,-.023)
    const knee=joint('knee'+d,hip,.142*d,.488,-.023)
    const ankle=joint('ankle'+d,knee,.155*d,.108,-.042)
    const shoulder=joint('shoulder'+d,spine,.185*d,1.466,-.003)
    const elbow=joint('elbow'+d,shoulder,.329*d,1.167,-.048)
    const wrist=joint('wrist'+d,elbow,.39*d,.942,.008)
    return {hip,knee,ankle,shoulder,elbow,wrist}
 })
 return {bones,sides,pelvis,spine,head}
}

export function bindRobe(asset){
 const src=asset.getObjectByProperty('isMesh',true)
 const geo=src.geometry
 const attr=geo.getAttribute('position'),points=new T.Vector3()
 src.updateMatrix()
 const rig=skeleton(),{bones,sides,pelvis,spine,head}=rig
 const verts=[],indices=[],weights=[],colors=[]
 for(let i=0;i<attr.count;i++){
   points.fromBufferAttribute(attr,i).applyMatrix4(src.matrix)
   const {x,z}=points,y=points.y+.94508,r=abs(x)
   verts.push(x,y,z)
   const side=sides[Number(x>0)]
   const {hip,knee,ankle,shoulder,elbow,wrist}=side
   function skin(a,b,t,c=0,u=0,d=0,v=0){
     indices.push(a,b,c,d)
     const free=max(0,1-u-v)
     weights.push((1-t)*free,t*free,u,v)
   }
   const sleeve=smoothstep(r,.167+.22*max(0,1.46-y),.252+.21*max(0,1.46-y))
       *smoothstep(y,.752,.852)*(1-smoothstep(y,1.44,1.564))
   if(y>1.493&&r<.294)skin(spine,head,smoothstep(y,1.499,1.628))
   else if(sleeve>.001){
      const lower=1-smoothstep(y,1.078,1.254)
      const hand=1-smoothstep(y,.899,.978)
      skin(shoulder,elbow,lower,spine,1-sleeve,wrist,hand*sleeve)
   }else if(y<.98){
     const leg=(1-smoothstep(y,.74,.985))*(.42+.58*smoothstep(r,.003,.081))
     const foot=1-smoothstep(y,.075,.187)
     const bend=1-smoothstep(y,.37,.566)
     const opposite=sides[Number(x<=0)]
     const blend=(1-smoothstep(r,0,.045))*.38*smoothstep(y,.304,.52)*leg
     skin(hip,knee,bend,pelvis,1-leg,foot?ankle:opposite.hip,foot*leg+blend)
   }else skin(pelvis,spine,smoothstep(y,1.04,1.24))
   const robe=smoothstep(y,1.072,1.168)*(1-smoothstep(y,1.495,1.57))
   const hat=smoothstep(y,1.645,1.68)
   colors.push(1-.48*robe-.32*hat,1-.915*robe-.51*hat,1-.88*robe-.72*hat)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeBoundingBox();geo.computeBoundingSphere()
 const mesh=new T.SkinnedMesh(geo,src.material)
 mesh.material.vertexColors=true
 mesh.material.roughness=.89
 // Project a subtle woven jacquard pattern in rest space so the motifs follow skinning.
 mesh.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 clothPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n clothPoint=position;')
   shader.fragmentShader='varying vec3 clothPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>', `
     #include <color_fragment>
     float y=clothPoint.y;
     float robe=smoothstep(1.11,1.22,y)*(1.-smoothstep(1.48,1.55,y));
     vec2 uv=vec2(clothPoint.x+clothPoint.z*.38,clothPoint.y)*36.;
     float stripe=abs(fract(uv.x+uv.y)-.5);
     float crossThread=abs(fract(uv.x-uv.y)-.5);
     float seam=1.-smoothstep(.035,.115,min(stripe,crossThread));
     diffuseColor.rgb+=robe*seam*vec3(.048,.019,.006);
     diffuseColor.rgb*=mix(vec3(1.),vec3(.64,.43,.48),robe);
   `)
 }
 mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false
 mesh.add(bones[pelvis]);mesh.bind(new T.Skeleton(bones))
 return {mesh,...rig}
}

function garments(body,studio){
 const wine=standard('#721627',0,.74,{side:T.DoubleSide})
 const braid=standard('#ba762b',.61,.36,{envMap:studio,envMapIntensity:.6})
 const fabric=standard('#d29985',0,.88,{map:silk(),side:T.DoubleSide})
 const collar=group(body)
 const trim=standard('#582223',.05,.7)
 const onyx=standard('#0d3937',.5,.34)
 for(const d of [-1,1]){
   line(collar,trim,[[d*.128,1.514,-.133],[d*.16,1.528,-.025],[d*.14,1.494,.106],[d*.09,1.391,.167],[0,1.357,.168]],.025)
   line(collar,braid,[[d*.128,1.53,-.133],[d*.152,1.551,-.025],[d*.131,1.51,.106],[d*.084,1.401,.188],[0,1.358,.195]],.004)
 }
 ell(collar,braid,0,1.36,.2,.039,.053,.013)
 ell(collar,onyx,0,1.36,.212,.026,.038,.009)
 // A continuous folded scarf drops lower in front, following the robe opening.
 function pleat(u,v){
   const a=2*PI*u
   const f=cos(a),k=sin(a)
   const r=.108+.051*v+.008*sin(24*v+1.62*k+.4*sin(4*a))
   return [r*k,1.583-v*.109-.067*v*max(0,f)**3+.013*sin(2*a+5*v),r*f*.913+.017]
 }
 surface(collar,wine,64,32,pleat)
 for(const v of [.055,.938]){
   line(collar,braid,Array.from({length:48},(_,j)=>pleat(j/48,v)),.0025,true)
 }
 for(const d of [-1,1]){
   line(collar,braid,[[d*.21,1.463,-.032],[d*.145,1.446,-.14],[d*.061,1.412,-.176],[0,1.398,-.185]],.005)
   ell(collar,braid,d*.169,1.465,-.108,.018,.018,.012,12)
 }
 join(collar)
 const cloth=surface(body,fabric,42,44,()=>[0,0,0],true)
 cloth.frustumCulled=false
 const p=cloth.geometry.attributes.position
 const glide=group(body,0,1.882,0)
 const paper=standard('#efd9af',.06,.51,{map:silk(),side:T.DoubleSide})
 for(const d of [-1,1]){
   function point(u,v){
     const length=(.96+.22*sin(u*PI))*(1-u**5)+.092
     return [d*(.01+2.62*u),.18+.26*u+.14*sin(v*PI)-.09*v,.36-u*.64-length*v+.043*sin(u*PI*9)*v]
   }
   surface(glide,paper,50,12,point)
   for(let j=0;j<=8;j++)line(glide,braid,[point(j/8,0),point(j/8,.5),point(j/8,1)],j===0?.019:.009)
   line(glide,braid,[point(0,0),point(.5,0),point(1,0)],.018)
   line(glide,wine,[[d*.68,-.43,.04],point(.45,0)],.012)
 }
 join(glide)
 return (t,speed,flying)=>{
   glide.visible=flying
   for(let j=0;j<=44;j++)for(let k=0;k<=42;k++){
     const v=j/44,u=k/21-1,drape=sin(v*PI)
     const x=u*(.169+.158*v+.054*drape)+v*v*.076*sin(t*2+v)
     const y=1.526-.953*v-.049*u*u+.12*v*u*u+.029*v*sin(6*u+2*t)+v*v*speed*.252
     const z=-.145-.171*v-.043*drape+.032*u*u-(.012+.019*v)*sin(u*16+v*2+t*1.7)
       -.051*v*sin(t*3-v*7)-speed*v*(.38+.25*v)
     p.setXYZ(j*43+k,x,y,z)
   }
   p.needsUpdate=true;cloth.geometry.computeVertexNormals()
 }
}

export function wanderer(scene){
 const g=group(scene),body=group(g)
 body.rotation.y=Math.PI;body.scale.setScalar(1.1)
 const {mesh,bones,sides,spine,head}=bindRobe(scene.userData.asset)
 body.add(mesh)
 const band=standard('#552c1c',.18,.61)
 const gold=standard('#bf853b',.6,.35,{envMap:scene.userData.studio,envMapIntensity:.53})
 const top=bones[head]
 for(const [r,y,m,width] of [[.27,.121,band,.006],[.269,.129,gold,.0025],[.239,.158,band,.0025]]){
   const path=Array.from({length:64},(_,j)=>{
     const a=j*PI/32
     return [r*sin(a),y-.005*cos(a),r*cos(a)+.018]
   })
   line(top,m,path,width,true)
 }
 for(const d of [-1,1]){
   line(top,band,[[d*.146,.136,-.014],[d*.081,.058,.034],[d*.068,.015,.065],[0,-.005,.09]],.004)
   ell(top,gold,d*.202,.12,-.172,.008,.012,.008,10)
 }

 g.userData.hero=true;g.userData.detailed=true;g.userData.ground=0
 const fabric=garments(body,scene.userData.studio)
 return (s,f,t,glide)=>{
   const speed=min(1,s.pace/8),air=abs(s.vy)>.3
   g.userData.gliding=glide;g.position.set(s.x,s.y,s.z);g.rotation.y=-s.face
   body.position.y=.038*speed*abs(sin(f))+.003
   if(s.swimming){
     g.rotation.x=-.42
     body.position.y+=.076*sin(3.6*t)
   }else g.rotation.x=0
   bones[spine].rotation.set(.09*speed+.012*sin(2.3*t),.168*speed*sin(f),.026*sin(f)*speed)
   bones[head].rotation.set(-speed*.05,-bones[spine].rotation.y*.68+.051*sin(t*.93),0)
   sides.forEach(({hip,knee,ankle,shoulder,elbow,wrist},j)=>{
     const d=j?1:-1,phase=f+j*PI,step=sin(phase)*speed
     bones[hip].rotation.x=air?-.45+.44*j:-.48*step-.112*speed
     bones[knee].rotation.x=air?.58:.1*speed+.68*max(0,-cos(phase))*speed
     bones[ankle].rotation.x=-bones[knee].rotation.x*.56+.17*step
     bones[shoulder].rotation.set(glide?-.38:.4*step+.086,0,d*(glide?.92:-.175))
     bones[elbow].rotation.x=glide?-.28:-.16-.52*speed
     bones[wrist].rotation.z=-d*.075
     if(s.swimming){
       const stroke=3.9*t+j*PI
       bones[shoulder].rotation.set(.57+.68*cos(stroke),0,d*(.91+.58*sin(stroke)))
       bones[elbow].rotation.x=-.44-.21*sin(stroke)
       bones[hip].rotation.x=.39*sin(2*stroke+d)
       bones[knee].rotation.x=.29+.17*cos(2*stroke)
     }
   })
   fabric(t,glide?1:speed,glide)
 }
}
