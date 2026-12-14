import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {random} from '../worlds/craft.js'

// Sum periodic wave slopes once, then use hardware mip levels for the horizon.
function swell(){
 const n=256,field=new Float32Array(n*n*2),rng=random(457)
 for(let i=0;i<54;i++){
   const a=(rng()-.5)*1.8+.29,k=3+Math.floor(50*(i/54)**2)
   const dx=Math.round(k*Math.cos(a)),dz=Math.round(k*Math.sin(a))
   const phase=6.283*rng(),scale=.11/(k**1.29)
   for(let z=0;z<n;z++)for(let x=0;x<n;x++){
     const w=scale*Math.cos(phase+Math.PI*2*(dx*x+dz*z)/n)
     const j=(z*n+x)*2
     field[j]+=dx*w;field[j+1]+=dz*w
   }
 }
 const pixels=Uint8Array.from(field,v=>Math.max(0,Math.min(255,128+v*207)))
 const tex=new T.DataTexture(pixels,n,n,T.RGFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true
 return tex
}

const surface=`
 uniform sampler2D tDiffuse,slopes;
 uniform float time,scale,visibility,reflectScene;
 uniform vec3 haze,sun;
 varying vec4 vUv;
 varying vec3 world;
 vec2 wind(vec2 uv){return texture2D(slopes,uv).rg-.502;}
 void main(){
   vec3 eye=cameraPosition-world;
   float dist=length(eye);
   eye/=max(.001,dist);
   vec2 p=world.xz*scale;
   vec2 w=wind(p*.032+vec2(time*.022,0.));
   vec2 q=wind(p.yx*.093+vec2(.014,-.034)*time+.024*w).yx;
   vec2 r=wind(p*.31+vec2(.081,.052)*time+.036*q);
   vec2 tilt=(.44*w+.28*q+.235*r)*mix(.63,.92,smoothstep(.16,.86,eye.y));
   vec3 N=normalize(vec3(tilt.x,1.,tilt.y));
   if(cameraPosition.y<0.){
     float windowLight=smoothstep(.58,.86,-eye.y+.58*tilt.x);
     float gleam=pow(max(0.,dot(-eye,normalize(vec3(.33,.94,-.24)))+tilt.y*.38),12.);
     vec3 light=mix(vec3(.008,.095,.13),vec3(.19,.61,.66),windowLight);
     light+=vec3(.27,.52,.51)*(tilt.x+tilt.y)+vec3(.48,.74,.66)*gleam;
     gl_FragColor=vec4(mix(light,vec3(.006,.113,.164),smoothstep(6.,28.,dist)),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     return;
   }
   float fresnel=.043+.79*pow(1.-clamp(dot(eye,N),.0,1.),5.);
   vec3 ray=reflect(-eye,N);
   float h=max(0.,ray.y);
   vec3 sky=mix(haze,vec3(.072,.182,.34),smoothstep(.03,.64,h));
   #ifdef FLIGHT
     vec2 uv=vec2(atan(ray.z,ray.x)*.15915494+.5+.13369,asin(clamp(h,.0,1.))*.31830989+.5);
     sky=mix(sky,min(vec3(2.),texture2D(cloudscape,uv).rgb*.65),smoothstep(.05,.32,h));
   #else
     if(reflectScene>.5){
       vec2 uv=vUv.xy/vUv.w;
       vec2 bend=tilt*vec2(.17,.34)*(.25+1./(1.+dist*.07));
       sky=mix(sky,texture2D(tDiffuse,clamp(uv+bend,vec2(.001),vec2(.999))).rgb,.92);
     }
   #endif
   float swell=.5+wind(p*.006+time*.002).x;
   vec3 sea=mix(vec3(.005,.04,.061),vec3(.012,.126,.143),swell)*(.77+tilt.x*.75);
   float glint=max(0.,dot(ray,sun));
   vec3 col=mix(sea,min(sky,vec3(1.52)),min(.72,fresnel))+vec3(1.,.79,.56)*(6.*pow(glint,670.)+.48*pow(glint,47.));
   float d=dist/visibility;
   gl_FragColor=vec4(mix(col,haze,1.-exp(-.84*d*d)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`

export function ocean(scene,size){
 const high=size>10000,blocks=size===6400
 const geo=new T.PlaneGeometry(size,size)
 const shader={
   uniforms:Reflector.ReflectorShader.uniforms,
   vertexShader:`uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 world;
     void main(){
       vUv=textureMatrix*vec4(position,1.);
       world=(modelMatrix*vec4(position,1.)).xyz;
       gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
     }`,
   fragmentShader:high?'#define FLIGHT\nuniform sampler2D cloudscape;\n'+surface:surface
 }
 const sea=high?new T.Mesh(geo,new T.ShaderMaterial({...shader,uniforms:{textureMatrix:{value:new T.Matrix4()}}})):
   new Reflector(geo,{shader,textureWidth:512,textureHeight:288,multisample:0})
 const u=sea.material.uniforms
 Object.assign(u,{time:{value:0},scale:{value:high?.35:1.71},slopes:{value:swell()},
   haze:{value:new T.Color(blocks?0x95b6ca:high?0xa7bfcf:0x96a4b7)},visibility:{value:blocks?450:high?5700:456},
   sun:{value:scene.userData.sun},reflectScene:{value:0}})
 if(high)u.cloudscape={value:scene.background}
 else {
   const mirror=sea.onBeforeRender
   sea.onBeforeRender=function(renderer,scene,camera){
     const enabled=!scene.userData.lite&&renderer.extensions.has('EXT_color_buffer_float')&&camera.position.y>0
     u.reflectScene.value=+enabled
     if(enabled)mirror.call(this,renderer,scene,camera)
   }
 }
 sea.material.addEventListener('dispose',()=>{
   u.slopes.value.dispose()
   sea.getRenderTarget?.().dispose()
 })
 sea.material.side=T.DoubleSide
 sea.rotation.x=-Math.PI/2;scene.add(sea)
 return t=>{u.time.value=t}
}
