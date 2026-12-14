import * as T from 'three'
import {batch,random,cos,sin,TAU} from '../craft.js'
import {profile,surface,block,join,lathe,standard,signed,light,ell} from './tools.js'

// A folded cluster of five petals, with a darker throat and raised amber stamens.
export function blossom(){
 const vertices=[],colors=[]
 const tip=new T.Color('#fffafa'),mid=new T.Color('#ffbbce'),pollen=new T.Color('#ffd153')
 const point=(a,r,h)=>[Math.cos(a)*r,h,Math.sin(a)*r]
 for(let i=0;i<5;i++){
   const a=TAU*i/5
   const l=point(a-.59,.68,.24),r=point(a+.59,.68,.24),top=point(a,.99,.45)
   vertices.push(0,0,0,...r,...l,...l,...r,...top,0,.42,0,...point(a+.68,.247,.19),...point(a-.68,.247,.19))
   for(const c of [mid,tip,tip,tip,tip,tip,pollen,pollen,pollen])colors.push(c.r,c.g,c.b)
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 shape.computeVertexNormals()
 return shape
}

export function seaGarden(scene,roots){
 // Each blade inherits the current at its base, with drift increasing toward the tip.
 const clock={value:0}
 const blade=new T.PlaneGeometry(1,1,2,10),p=blade.attributes.position
 for(let i=0;i<p.count;i++){
   const h=p.getY(i)+.5,x=p.getX(i)
   p.setXYZ(i,x*(.05+.76*Math.sin(h**.7*Math.PI)**.63)+.19*Math.sin(6*h),h,h*h*.55+.11*Math.abs(x)*Math.sin(h*21))
 }
 blade.computeVertexNormals()
 const frond=new T.MeshStandardMaterial({color:0xffffff,roughness:.81,side:T.DoubleSide})
 frond.onBeforeCompile=shader=>{
   shader.uniforms.currentTime=clock
   shader.vertexShader='uniform float currentTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float swing=sin(currentTime*1.3+instanceMatrix[3].x*.47-position.y*3.);
     transformed.x+=position.y*position.y*(.71*swing+.21);
   `)
 }
 const bed=new T.InstancedMesh(blade,frond,roots.length)
 const k=new T.Object3D(),seed=random(9281)
 roots.forEach(([x,y,z,h],i)=>{
   k.position.set(x,y-.28,z);k.rotation.y=seed()*TAU
   k.scale.set(.53+seed()*.41,h,.89)
   k.updateMatrix();bed.setMatrixAt(i,k.matrix)
   bed.setColorAt(i,new T.Color().setHSL(.396+seed()*.116,.62,.226+seed()*.13))
 })
 scene.add(bed)
 return t=>{clock.value=t}
}

export function boulevard(scene){
 const {add,finish}=batch(scene)
 // Vary the window bays, lintels and corner lamps along the main avenue.
 for(let block=-3;block<=2;block++)for(const side of [-1,1]){
   const bz=block*64+32
   for(const d of [-1,1]){
     const z=bz+19*d,x=side*10.7
     add('column','#374056',x,1.9,z,.084,3.79,.084)
     add('box','#15162f',x,3.43,z,.54,1.46,.465)
     for(let j=0;j<3;j++)add('box',j===(block%2?2:0)?(j?'#21ffd3':'#ff3158'):'#312440',x,3.91-j*.47,z+.245,.34,.33,.038,0,0,0,true)
     for(let i=0;i<4;i++){
       add('column','#272741',x,.69,z-d*(1.28+i*1.9),.113,1.1,.113)
       add('column','#ecce83',x,1.07,z-d*(1.28+i*1.9),.119,.124,.119,0,0,0,true)
     }
   }
   for(let i=-4;i<=4;i++){
     const z=bz+i*3.99
     const tint=i%3?'#7b82ff':'#e14c81'
     add('box','#141327',side*11.46,2.85,z,1.56,.31,3.89)
     add('box',tint,side*10.68,2.81,z,.062,.095,3.87,0,0,0,true)
     add('box','#101828',side*11.8,1.45,z,.176,2.5,3.97)
     for(const j of [-1,1]){
       add('box',i%2?'#432343':'#193957',side*11.69,1.51,z+j*.96,.09,1.86,1.72,0,0,0,true)
       add('box',tint,side*11.62,1.384,z+j*1.39,.081,.034,.74,0,0,0,true)
     }
   }
 }
 finish()
}

export function commuter(){
 const g=new T.Group()
 const paint=standard('#525683',.56,.27,{side:T.DoubleSide})
 const glass=standard('#0e152e',.25,.21,{side:T.DoubleSide})
 const metal=standard('#afb1cf',.48,.31),rubber=standard('#14101c')
 const lamp=light('#ffead5'),red=light('#ff145e')
 const sections=(palette,rows)=>surface(g,palette,16,24,(u,v)=>{
   const [x,w,y,h]=profile(rows,v),a=u*TAU
   return [x,y+h*signed(sin(a),.52),w*signed(cos(a),.55)]
 })
 sections(paint,[[-2.04,.78,.62,.169],[-1.72,.91,.6,.38],[-.48,.927,.56,.33],[1.18,.918,.54,.31],[1.84,.885,.51,.24],[2.04,.72,.47,.14]])
 sections(glass,[[-1.62,.735,.874,.013],[-.93,.777,.932,.362],[.05,.753,.991,.372],[1.06,.783,.86,.029]])
 block(g,paint,-.38,1.334,0,1.14,.088,1.27,.043)
 for(const d of [-1,1]){
   block(g,paint,-.418,1.092,d*.766,.086,.428,.064)
   ell(g,lamp,1.914,.638,d*.647,.11,.058,.202,9)
   block(g,red,-2.041,.688,d*.544,.054,.102,.461)
   for(const x of [-1.27,1.313]){
     const hub=lathe(g,rubber,'z',[[0,-.125],[.309,-.126],[.358,-.082],[.358,.08],[.309,.13],[0,.13]],18)
     hub.position.set(x,.351,d*.869)
     const trim=lathe(g,metal,'z',[[0,-.155],[.222,-.154],[.232,-.141],[.232,.141],[.222,.154],[0,.155]],14)
     trim.position.copy(hub.position)
   }
 }
 join(g)
 return g
}
