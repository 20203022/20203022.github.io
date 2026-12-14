import * as T from 'three'

// Depth-gated radial integration at quarter resolution. The sun stays fixed
// in world space and the path to it closes behind trees and terrain.
export function sunShafts(direction,eye,id){
 const position=new T.Vector3()
 const pass=new T.Scene()
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const uniforms={
   source:{value:new T.Vector2()},depth:{value:null},farDepth:{value:0},
   intensity:{value:0},falloff:{value:id==='loam'?.78:.72}
 }
 const screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms,depthWrite:false,depthTest:false,
   vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 p;
    uniform sampler2D depth;
    uniform vec2 source;
    uniform float farDepth,intensity,falloff;
    void main(){
      vec2 delta=source-p;
      float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.0671,.005837))));
      float total=0.;
      for(int i=0;i<32;i++){
        float f=(float(i)+jitter)/32.;
        vec2 coord=p+delta*f;
        if(any(lessThan(coord,vec2(0.)))||any(greaterThan(coord,vec2(1.))))break;
        total+=step(farDepth,texture2D(depth,coord).r)*(1.-f*.91);
      }
      float distanceToSun=length(delta*vec2(1.45,1.));
      float shaft=total/17.9*intensity*falloff*exp(-distanceToSun*2.9);
      gl_FragColor=vec4(shaft,0.,0.,1.);
    }`
 }))
 screen.frustumCulled=false
 pass.add(screen)
 return {
   map:target.texture,
   draw(renderer,camera,image){
     position.copy(direction).transformDirection(camera.matrixWorldInverse)
     if(position.z>=-.2)return 0
     position.applyMatrix4(camera.projectionMatrix)
     const off=Math.max(Math.abs(position.x),Math.abs(position.y))
     if(off>1.84)return 0
     uniforms.source.value.set(.5+.5*position.x,.5+.5*position.y)
     uniforms.depth.value=image.depthTexture
     uniforms.intensity.value=T.MathUtils.smoothstep(1.84-off,0,.9)
     const near=camera.near,far=camera.far,cut=id==='airroute'?2800:97
     uniforms.farDepth.value=far*(cut-near)/(cut*(far-near))
     target.setSize(Math.ceil(image.width/4),Math.ceil(image.height/4))
     renderer.setRenderTarget(target)
     renderer.render(pass,eye)
     return 1
   },
   dispose(){screen.material.dispose();screen.geometry.dispose();target.dispose()}
 }
}
