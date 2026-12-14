import {sunShafts} from './sunlight.js'
import * as T from 'three'

// A single linear-light pass avoids independent full-screen blur and occlusion
// targets. Keep a direct-render path for devices without float framebuffer support.
export function finishing(renderer,scene,camera,id){
 const supported=renderer.extensions.has('EXT_color_buffer_float')
 let target,enabled=supported
 const canvas=renderer.domElement
 const view=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const shafts=scene.userData.sun&&sunShafts(scene.userData.sun,eye,id)
 const uniforms={
   rays:{value:shafts?.map??null},sunlight:{value:0},
   absorption:{value:id==='blue'?1:0},
   imageMap:{value:null},zMap:{value:null},pixel:{value:new T.Vector2()},
   nearPlane:{value:camera.near},farPlane:{value:camera.far},
   bloom:{value:id==='veil'||id==='neon'?.194:id==='blue'?.18:.093},
   strength:{value:id==='veil'||id==='neon'?.43:.65}
 }
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms,depthTest:false,depthWrite:false,
   vertexShader:`varying vec2 tex; void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`
    varying vec2 tex;
    uniform sampler2D imageMap,zMap,rays;
    uniform float sunlight,absorption;
    uniform float nearPlane,farPlane,bloom,strength;
    uniform vec2 pixel;
    float eyeDistance(vec2 coord){
      float z=texture2D(zMap,coord).x;
      return (nearPlane*farPlane)/(farPlane-z*(farPlane-nearPlane));
    }
    float lum(vec3 c){return dot(c,vec3(.25,.65,.1));}
    vec3 halo(float level){
      vec3 c=textureLod(imageMap,tex,level).rgb;
      return max(vec3(0.),min(c,vec3(4.))-.36);
    }
    void main(){
      vec3 c=texture2D(imageMap,tex).rgb;
      vec3 a=texture2D(imageMap,tex+vec2(pixel.x,0.)).rgb;
      vec3 b=texture2D(imageMap,tex-vec2(pixel.x,0.)).rgb;
      vec3 u=texture2D(imageMap,tex+vec2(0.,pixel.y)).rgb;
      vec3 v=texture2D(imageMap,tex-vec2(0.,pixel.y)).rgb;
      vec3 avg=(a+b+u+v)*.25;
      float al=lum(a),bl=lum(b),ul=lum(u),vl=lum(v);
      float contrast=max(max(al,bl),max(ul,vl))-min(min(al,bl),min(ul,vl));
      vec2 tangent=vec2(ul-vl,bl-al);
      tangent/=length(tangent)+.001;
      vec3 along=.5*(texture2D(imageMap,tex+.75*pixel*tangent).rgb+texture2D(imageMap,tex-.75*pixel*tangent).rgb);
      c=mix(max(vec3(0.),c+.14*(c-avg)),mix(c,along,.41),smoothstep(.08,.33,contrast));
      float depth=eyeDistance(tex);
      if(depth<250.){
        float radius=clamp(85./depth,2.8,17.);
        float occ=0.;
        vec2 d=vec2(.9239,.3827);
        for(int j=0;j<5;j++){
          vec2 offset=d*pixel*radius*(.41+.16*float(j));
          float p=depth-eyeDistance(tex+offset),q=depth-eyeDistance(tex-offset);
          float scale=max(.006,depth*.0019);
          float wi=smoothstep(scale,scale*7.,max(p,q))*(1.-smoothstep(scale*27.,scale*81.,max(p,q)));
          occ+=wi*smoothstep(-scale*2.,scale*3.,p+q);
          d=mat2(.809,.588,-.588,.809)*d;
        }
        c*=1.-strength*occ*.2*(1.-smoothstep(33.,122.,depth));
      }
      c+=bloom*(halo(2.)*.49+halo(3.75)*.58+halo(5.3)*.74);
      if(sunlight>.5)c+=texture2D(rays,tex).r*vec3(.39,.263,.136);
      if(absorption>.5)c*=mix(vec3(1.),vec3(.27,.81,.985),smoothstep(4.,52.,depth));
      c=mix(vec3(lum(c)),c,1.015);
      vec2 center=tex-.5;
      c*=1.05-.44*dot(center,center);
      gl_FragColor=vec4(max(c,vec3(0.)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 }))
 quad.frustumCulled=false;view.add(quad)
 function draw(){
   scene.userData.lite=!enabled
   if(!enabled){renderer.render(scene,camera);return}
   if(!target){
     const gl=renderer.getContext()
     const msaa=canvas.width*canvas.height<=2000000&&gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES).includes(4)
     target=new T.WebGLRenderTarget(canvas.width,canvas.height,{
       samples:msaa?4:0,
       minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,
       type:T.HalfFloatType,depthTexture:new T.DepthTexture(canvas.width,canvas.height,T.UnsignedIntType)
     })
     uniforms.imageMap.value=target.texture;uniforms.zMap.value=target.depthTexture
   }
   target.setSize(canvas.width,canvas.height)
   uniforms.pixel.value.set(1/canvas.width,1/canvas.height)
   renderer.setRenderTarget(target)
   renderer.render(scene,camera)
   uniforms.sunlight.value=shafts?.draw(renderer,camera,target)??0
   renderer.setRenderTarget(null)
   renderer.render(view,eye)
 }
 return {draw,supported,get enabled(){return enabled},toggle(v){
   enabled=!!v&&supported
   if(!enabled){target?.dispose();target=null}
 },dispose(){shafts?.dispose();target?.dispose();quad.geometry.dispose();quad.material.dispose()}}
}
