import * as T from 'three'
import {batch,glow,cos,sin,PI,random} from '../worlds/craft.js'
import {texture} from '../worlds/models/tools.js'
import {place} from './nature.js'

export function nightMarket({scene,models,fog}){
 const seed=random(19),{add,finish}=batch(scene)
 const mosaic=texture(512,512,(c,w,h)=>{
   c.fillStyle='#11142e';c.fillRect(0,0,w,h)
   for(let j=0;j<7;j++){
     c.fillStyle=j%3?'#2a607f':'#a57e5b'
     c.fillRect(0,67*j+43,w,6)
     for(let k=0;k<32;k++){
       c.fillStyle=['#fd9358','#d1466d','#1a4061','#90deff','#59295d'][Math.floor(seed()*5)]
       c.fillRect(k*16+3,j*67+13,11,14+seed()*16)
     }
   }
   c.fillStyle='#291f43';c.fillRect(0,0,17,h);c.fillRect(495,0,17,h);c.fillRect(247,0,19,h)
 })
 const windowMat=new T.MeshBasicMaterial({map:mosaic,color:0xb987ba})
 const plane=new T.PlaneGeometry(3.6,2.7)
 for(const side of [-1,1])for(const z of [-36,0,36]){
   for(let j=0;j<5;j++){
     const x=side*(9.53+j*3.95)
     for(const d of [-1,1]){
       const bay=new T.Mesh(plane,windowMat)
       bay.position.set(x,1.77,z+d*6.73);bay.rotation.y=d<0?0:PI;scene.add(bay)
       add('box','#28243b',x,3.54,z+d*6.51,3.86,.23,.86)
       add('box',d===1?'#ffc178':'#e24d9f',x,3.56,z+d*6.068,3.5,.088,.05,0,0,0,true)
     }
   }
   for(let k=0;k<12;k++){
     const x=side*(7.21+k*.88),y=7.1+sin(k*.64)*.41
     add('column','#35264a',x,y+.63,z+7,.023,.95,.023)
     add('ball',k%2?'#ff7146':'#ed3f6c',x,y,z+7,.264,.431,.264,0,0,0,true)
     add('column','#692235',x,y-.431,z+7,.168,.087,.168)
   }
 }
 for(const z of [-55,-21,14]){
   for(let j=0;j<13;j++){
     const x=-5.76+j*.96,h=5.9+x*x*.042
     add('box',j%3?'#9e1f54':'#f36b33',x,h,z,.76,1.08,.09,0,sin(j)*.08)
     add('box','#ff9e50',x,h+.451,z,.682,.058,.12,0,sin(j)*.08,0,true)
     add('box','#ffc87a',x,h-.388,z,.682,.067,.12,0,sin(j)*.08,0,true)
     add('box','#edbbc5',x,h,z,.21,.21,.138,0,.785,0,true)
   }
 }
 finish()
 const ghost=place(scene,models.blue,2.49,5.61,-6,9.4,'z',1.39)
 ghost.rotation.z=.23
 const time={value:0}
 ghost.traverse(o=>{
   if(!o.isMesh)return
   o.material=new T.ShaderMaterial({
    uniforms:{clock:time},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float clock;varying float edge;varying vec3 p;
    void main(){
     p=position;
     vec3 v=position;
     v.y+=.196*smoothstep(.11,1.,-v.z)*sin(clock*1.47+v.z*4.);
     vec4 q=modelViewMatrix*vec4(v,1.);
     edge=1.-abs(dot(normalize(normalMatrix*normal),normalize(q.xyz)));
     gl_Position=projectionMatrix*q;
    }`,
    fragmentShader:`varying float edge;varying vec3 p;uniform float clock;
     void main(){
       float fade=.18+.82*pow(max(edge,0.),1.3);
       float scan=smoothstep(.22,.26,fract(p.y*54.+clock*1.1));
       gl_FragColor=vec4(mix(vec3(.11,.46,1.),vec3(.16,1.,.92),edge),fade*(.22+.75*scan));
     }`
   })
 })
 glow(scene,fog,'#06deff',1.65,7,-6,18,12,.46)
 const visitors=[]
 for(let j=0;j<10;j++){
   const person=place(scene,models[j%2?'cyberpunk-woman-character':'cyberpunk-man-character'],0,.025,0,1.69+.13*seed(),'y',j%2?1.55:-1.55)
   person.traverse(o=>{
     if(!o.isMesh)return
     o.material=o.material.clone()
     o.material.onBeforeCompile=shader=>{
       shader.uniforms.clock=time
       shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         float stepPhase=clock*5.8+step(.0,position.x)*3.14159;
         float foot=1.-smoothstep(-.94,.0,position.y);
         transformed.z+=sin(stepPhase)*foot*.266;
         transformed.y+=max(0.,cos(stepPhase))*.12*foot;
       `)
     }
   })
   visitors.push(person)
 }
 return t=>{
   time.value=t
   ghost.position.y=5.5+.38*sin(.96*t)
   ghost.position.x=2.37+.65*cos(.58*t)
   visitors.forEach((person,j)=>{
     const d=j%2?1:-1
     person.position.x=d*((j*11.31+t*1.37)%70-35)
     person.position.z=(j%3-1)*36+d*4.51
   })
 }
}
