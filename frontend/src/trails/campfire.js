import * as T from 'three'
import {TAU,cos,sin,random} from '../worlds/craft.js'

// Layered flame sheets with rising turbulence, embers and a matching point light.
export function campfire(camp){
 const clock={value:0},r=random(701)
 const geo=new T.PlaneGeometry(1.32,1.72)
 const mat=new T.ShaderMaterial({
   uniforms:{clock},side:T.DoubleSide,transparent:true,depthWrite:false,
   vertexShader:`varying vec2 coord;varying float offset;
     void main(){
       coord=uv;offset=modelMatrix[0].x*8.;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec2 coord;varying float offset;uniform float clock;
     float hash(vec2 p){
       vec3 a=fract(p.xyx*vec3(.137,.119,.148));
       a+=dot(a,a.yzx+19.3);
       return fract((a.x+a.y)*a.z);
     }
     float heat(vec2 p){
       vec2 a=floor(p),u=fract(p);
       u=u*u*(3.-2.*u);
       return mix(mix(hash(a),hash(a+vec2(1.,0.)),u.x),
         mix(hash(a+vec2(0.,1.)),hash(a+1.),u.x),u.y);
     }
     void main(){
       vec2 p=coord*vec2(2.,1.)-vec2(1.,0.);
       vec2 drift=vec2(3.6*p.x+offset,3.*p.y-clock*2.86);
       float f=.64*heat(drift)+.26*heat(drift*2.26)+.1*heat(drift*4.13);
       float taper=abs(p.x+.52*p.y*(f-.46)+.11*sin(clock*4.56+offset)*p.y);
       float flame=f+.55-p.y*1.1-taper*.94;
       float alpha=smoothstep(.18,.48,flame)*smoothstep(.0,.1,p.y)*(1.-smoothstep(.6,1.,p.y));
       vec3 color=mix(vec3(1.26,.04,.001),vec3(3.6,1.08,.023),smoothstep(.29,.81,flame));
       color+=vec3(1.4,1.1,.82)*smoothstep(.79,1.28,flame);
       gl_FragColor=vec4(color,alpha*.76);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
 for(let j=0;j<5;j++){
   const flame=new T.Mesh(geo,mat),a=j*TAU/5
   flame.position.set(.118*sin(a),1.02,.118*cos(a))
   flame.rotation.y=a;camp.add(flame)
 }
 const sparks=new T.BufferGeometry()
 const seeds=Array.from({length:36},()=>[r()*TAU,r(),.51+r()*.56])
 const coords=new T.Float32BufferAttribute(new Float32Array(seeds.length*3),3)
 sparks.setAttribute('position',coords)
 const embers=new T.Points(sparks,new T.PointsMaterial({size:.028,color:0xffad49,transparent:true,opacity:.88,depthWrite:false}))
 const lamp=new T.PointLight('#ff913d',21,10)
 lamp.position.y=1.14
 camp.add(lamp,embers)
 return t=>{
   if(!camp.visible)return
   clock.value=t
   seeds.forEach(([a,start,speed],j)=>{
     const f=(start+t*speed)%1
     coords.setXYZ(j,(.31+.13*f)*cos(a)+f*.19*sin(t*4+a),.37+f*(1.34+speed),.27*sin(a+f))
   })
   coords.needsUpdate=true
   lamp.intensity=22+3.3*sin(t*9.6)+2.71*cos(t*16.1)+1.8*sin(t*21.24)
 }
}
