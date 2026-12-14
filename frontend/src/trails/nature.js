import * as T from 'three'
import {group,glow,clamp,random,TAU,cos,sin,terrain} from '../worlds/craft.js'
import {texture,light,standard,block,join} from '../worlds/models/tools.js'

export const heading=(x,z,yaw)=>Math.atan2(Math.sin(Math.atan2(x,-z)-yaw),Math.cos(Math.atan2(x,-z)-yaw))
export function look(cam,s,eye){
  cam.position.set(s.x,s.y+eye,s.z)
  cam.rotation.set(s.pitch,-s.yaw,0,'YXZ')
}
export function aim(s,i,dt,limit=1.19,turn=true){
 s.yaw+=i.dx*.0051+(turn?dt*1.9*(i.has('KeyE')-i.has('KeyQ')):0)
 s.pitch=clamp(s.pitch-i.dy*.0041,-limit,limit)
}
export function walk(s,i,dt,speed,valid){
 const a=Math.min(1,Math.hypot(i.x,i.z))
 const t=dt*speed/Math.max(1,Math.hypot(i.x,i.z))
 const x=s.x+t*(sin(s.yaw)*i.z+cos(s.yaw)*i.x)
 const z=s.z+t*(-cos(s.yaw)*i.z+sin(s.yaw)*i.x)
 if(valid(x,s.z))s.x=x
 if(valid(s.x,z))s.z=z
 return a*speed
}
export function sky(ctx,{far=420,shadow=42,color=0x9acedf,light=2.72}={}){
 const {scene,models}=ctx
 const sun=new T.DirectionalLight(0xffedce,light)
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-shadow,right:shadow,top:shadow,bottom:-shadow,near:.5,far:shadow*9})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=shadow*.00067;sun.shadow.bias=-.00016
 scene.add(sun,sun.target,new T.HemisphereLight(0xe1f1ff,0xffcca1,1.27))
 scene.fog=new T.FogExp2(color,1.55/far)
 if(models.clouds){
   scene.background=scene.environment=models.clouds
   scene.backgroundIntensity=.65;scene.environmentIntensity=.32
   scene.backgroundRotation.y=.84
 }
 return {
   track(x,y,z){
     sun.position.set(x+shadow*1.6,y+shadow*2.2,z+shadow*.69)
     sun.target.position.set(x,y,z)
   },
   dispose(){sun.shadow.dispose()}
 }
}
export function place(parent,source,x,y,z,size,axis='y',yaw=0){
 const base=group(parent,x,y,z),o=source.clone()
 const bounds=new T.Box3().setFromObject(o,true),p=bounds.getCenter(new T.Vector3())
 o.position.set(-p.x,-bounds.min.y,-p.z)
 base.add(o);base.scale.setScalar(size/bounds.getSize(new T.Vector3())[axis])
 base.rotation.y=yaw
 o.traverse(m=>{
   if(!m.isMesh)return
   m.castShadow=true;m.receiveShadow=true
   if(m.material.map)m.material.map.anisotropy=4
 })
 return base
}
export function sign(parent,w,h,x,y,z,text,tint='#b3fbff',base='#091733',angle=0){
 const tex=texture(512,128,c=>{
   c.fillStyle=base;c.fillRect(0,0,512,128);c.fillStyle=c.strokeStyle=tint;c.lineWidth=3;c.strokeRect(7,7,498,114)
   c.font='bold 62px Arial';c.textAlign='center';c.textBaseline='middle';c.shadowColor=tint;c.shadowBlur=10
   c.fillText(text,256,68,454)
 })
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false}))
 m.position.set(x,y,z);m.rotation.y=angle;parent.add(m)
 return m
}
export function beacon(parent,map,x,y,z,color='#ffd983',size=1){
 const g=group(parent,x,y,z)
 const mat=new T.MeshBasicMaterial({color,toneMapped:false})
 const b=new T.Mesh(new T.OctahedronGeometry(.34),mat);g.add(b)
 const hoop=new T.Mesh(new T.TorusGeometry(.61,.024,6,44),mat)
 g.add(hoop);hoop.rotation.x=Math.PI/2
 glow(g,map,color,0,0,0,3,3,.66)
 g.scale.setScalar(size)
 return g
}
export function ocean(scene,size,center=0){
 const clock={value:0}
 const sea=new T.Mesh(new T.PlaneGeometry(size,size),new T.ShaderMaterial({
   uniforms:{time:clock,stretch:{value:size>3000?.094:.74}},
   vertexShader:`varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
   fragmentShader:`varying vec3 v;uniform float time,stretch;
   float hash(vec2 p){return fract(sin(dot(p,vec2(126.1,293.7)))*35163.435);}
   float n(vec2 p){vec2 u=fract(p),q=floor(p);u=u*u*(3.-2.*u);return mix(mix(hash(q),hash(q+vec2(1,0)),u.x),mix(hash(q+vec2(0,1)),hash(q+1.),u.x),u.y);}
   float f(vec2 p){return n(p)*.54+n(p*2.4-time*.23)*.32+n(p*5.7)*.14;}
   void main(){
    vec3 view=normalize(cameraPosition-v);
    vec2 p=v.xz*stretch,t=vec2(time*.32,time*.21);
    float w=f(p+t),u=f(p*vec2(.8,2.9)-t+1.68*w);
    vec3 norm=normalize(vec3(.41*(u-.5),1.,.47*(w-.5)));
    float facing=clamp(dot(view,norm),0.,1.);
    vec3 water=mix(vec3(.003,.043,.11),vec3(.02,.31,.33),f(.082*p+.04*t));
    vec3 col=mix(water*(.54+u*.64),vec3(.165,.412,.54),pow(1.-facing,4.));
    float shine=pow(max(0.,dot(reflect(-view,norm),normalize(vec3(-.34,.53,-.81)))),123.);
    col+=shine*vec3(3.,2.64,1.72)+.21*smoothstep(.769,.851,u);
    gl_FragColor=vec4(mix(col,vec3(.38,.54,.64),smoothstep(450.,960.,length(cameraPosition-v)*stretch)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 sea.rotation.x=-Math.PI/2;sea.position.z=center;scene.add(sea)
 return t=>{clock.value=t}
}

export function earth(ctx,size,N,elevation,center=0){
 const air=size>3000
 const {models,scene}=ctx
 const tex=models.aerial_grass_rock
 const rock=models.rocky_terrain_02
 const mat=new T.MeshStandardMaterial({roughness:.98,vertexColors:true})
 mat.onBeforeCompile=shader=>{
   shader.uniforms.leaf={value:models.brown_mud_leaves_01||tex};shader.uniforms.grass={value:tex};shader.uniforms.cliffs={value:rock}
   shader.vertexShader='varying vec3 soil; varying vec3 tilt;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsoil=position;tilt=normal;')
   shader.fragmentShader='varying vec3 soil; varying vec3 tilt; uniform sampler2D leaf; uniform sampler2D grass;uniform sampler2D cliffs;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 p=soil.xz*${air?'.0027':'.088'};
    vec3 turf=mix(texture2D(grass,p).rgb,texture2D(leaf,p*2.).rgb,.26+.18*sin(soil.x*.91))*1.33;
    vec3 stone=texture2D(cliffs,p*1.56+soil.y*${air?'.0021':'.061'}).rgb;
    float slope=1.-smoothstep(.54,.91,tilt.y);
    vec3 land=mix(turf*vec3(.51,.87,.64),stone*1.26,slope);
    vec3 sand=vec3(.97,.82,.59)*(.42+stone);
    diffuseColor.rgb*=mix(sand,land,smoothstep(${air?'3.,21.':'.95,2.9'},soil.y+stone.r));
   `)
 }
 const g=terrain(scene,size,N,(x,z)=>elevation(x,z+center),(x,z,y)=>new T.Color().setScalar(.91+.12*sin(x*.13-z*.061+y)),mat)
 g.position.z=center;return g
}

export function birds(scene,seed,amount,range){
 const r=random(seed),birds=new T.InstancedMesh(new T.ConeGeometry(1,1,3),standard(0x232b31),amount*2)
 scene.add(birds);birds.frustumCulled=false
 const specs=Array.from({length:amount},()=>[r()*range,r()*TAU,1+r()*1.1,6+r()*13])
 const o=new T.Object3D()
 return time=>{
   specs.forEach(([rad,offset,s,h],k)=>{
     const a=offset+time*.13
     for(const d of [-1,1]){
       o.position.set(rad*sin(a),h+sin(time*.7+offset),rad*cos(a));o.rotation.set(0,a,d*(1.29+.46*sin(6*time+offset)),'YXZ')
       o.translateY(.24*s);o.scale.set(.085*s,.61*s,.103*s);o.updateMatrix()
       birds.setMatrixAt(k*2+(d+1)/2,o.matrix)
     }
   })
   birds.instanceMatrix.needsUpdate=true
 }
}
export function post(g,x,y,z,c){
 const stand=group(g,x,y,z)
 const m=standard('#38485a',.6,.38),lit=light(c)
 block(stand,m,0,1,0,.14,2,.14)
 block(stand,m,0,.27,0,.36,.54,.36)
 block(stand,lit,0,2,0,.18,.54,.18)
 join(stand)
 return stand
}
