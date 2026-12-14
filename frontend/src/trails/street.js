import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

const market=`
  vec2 lane=abs(mod(p+18.,36.)-18.);
  float edge=min(lane.x,lane.y),along=max(lane.x,lane.y);
  float line=step(abs(edge-3.61),.055)*step(7.,along);
  float stripe=step(abs(along-7.9),1.02)*step(edge,3.7)*step(.45,fract(edge*1.39));
  float curb=4.;
  vec2 lightPos=vec2(abs(p.x)-4.62,mod(p.y+10.,24.)-12.);
  vec3 pool=mix(vec3(.022,.11,.19),vec3(.185,.033,.052),step(.0,p.x))/(1.+.29*dot(lightPos,lightPos));
`
const road=`
  vec2 lane=abs(mod(p+32.,64.)-32.);
  float edge=min(lane.x,lane.y),along=max(lane.x,lane.y);
  float line=step(abs(edge-5.2),.08)*step(13.,along)*step(3.,mod(along,7.));
  line+=step(abs(edge-.18),.066)*step(11.,along);
  float stripe=step(abs(along-12.),1.)*step(edge,9.)*step(.68,mod(edge,1.33));
  float curb=9.6;
  vec2 relative=p-vehicle.xy;
  float forward=dot(relative,vehicle.zw);
  float lateral=dot(relative,vec2(-vehicle.w,vehicle.z));
  float cone=1.-smoothstep(.24,.42,abs(abs(lateral)-.78)/(abs(forward)+.05));
  float headlights=cone*smoothstep(2.,5.,forward)*(1.-smoothstep(5.,21.,forward));
  float tail=exp(-2.*abs(forward+2.1)-2.3*abs(abs(lateral)-.77));
  vec3 pool=vec3(.057,.015,.06)*smoothstep(5.,10.,edge)+vec3(.195,.26,.33)*headlights+vec3(.47,.016,.005)*tail;
`

const wet=`
 uniform sampler2D tDiffuse,asphalt,relief;
 uniform float clock;
 uniform vec4 vehicle;
 varying vec4 vUv;
 varying vec3 world;
 vec2 impact(vec2 p){
    vec2 cell=floor(p);
    vec3 hash=fract(vec3(cell.xyx)*vec3(.1031,.11369,.13787));
    hash+=dot(hash,hash.yzx+19.19);
    vec3 rnd=fract((hash.xxy+hash.yxx)*hash.zyx);
    float age=fract(clock*1.67+rnd.x);
    vec2 q=fract(p)-.5-(rnd.yz-.5)*.53;
    float ring=length(q)-.23*age;
    return q*(1.-age)*sin(ring*99.)*(1.-smoothstep(.001,.052,abs(ring)));
 }
 void main(){
   vec2 p=world.xz;
   /* MARKINGS */
   float walk=step(curb,edge);
   vec2 tile=abs(fract(p*.82)-.5);
   float joints=smoothstep(.484,.498,max(tile.x,tile.y))*walk;
   vec3 stone=texture2D(asphalt,p*.24).rgb;
   vec3 grain=texture2D(relief,p*.24).rgb;
   vec3 broad=texture2D(asphalt,p.yx*.067).rgb;
   float puddle=1.-smoothstep(.085,.146,broad.r+.31*stone.r+.083*grain.b+.22*walk);
   float wear=smoothstep(.019,.084,stone.r)*.82+.14;
   vec3 view=cameraPosition-world;
   float dist=length(view);
   float fresnel=pow(1.-clamp(view.y/dist,.0,1.),4.);
   vec2 ripple=impact(p*1.57)*(1.-smoothstep(3.,14.,dist));
   vec2 uv=vUv.xy/vUv.w;
   float rough=mix(.68+.33*grain.b,.075,puddle);
   vec2 offset=(grain.xy-.502)*rough+(.11+.59*puddle)*ripple;
   uv+=offset*vec2(.037,.21)/(1.+.035*dist);
   vec2 blur=rough*vec2(.0017,.019);
   vec3 image=.32*texture2D(tDiffuse,uv).rgb;
   image+=.23*(texture2D(tDiffuse,uv+blur).rgb+texture2D(tDiffuse,uv-blur).rgb);
   image+=.11*(texture2D(tDiffuse,uv-2.43*blur).rgb+texture2D(tDiffuse,uv+2.43*blur).rgb);
   vec3 paint=(line*vec3(.56,.284,.067)+stripe*vec3(.36,.39,.45))*wear;
   vec3 color=stone*vec3(.21,.34,.69)*(.7+walk)+pool*(.16+stone.r*7.)+paint;
   color*=1.-.62*joints;
   float light=mix(.092,.36,puddle)+fresnel*mix(.36,.54,puddle);
   color+=image*light*(1.-.51*walk);
   gl_FragColor=vec4(color,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`

export function wetStreet(scene,maps,city=false){
 const width=city?1310:820
 const street=new Reflector(new T.PlaneGeometry(width,width),{
   textureWidth:832,textureHeight:468,multisample:0,
   shader:{
    uniforms:Reflector.ReflectorShader.uniforms,
    vertexShader:`
      uniform mat4 textureMatrix;
      varying vec4 vUv;
      varying vec3 world;
      void main(){
        vUv=textureMatrix*vec4(position,1.);
        world=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:wet.replace('/* MARKINGS */',city?market:road)
   }
 })
 const u=street.material.uniforms
 Object.assign(u,{vehicle:{value:new T.Vector4()},asphalt:{value:maps?.asphalt},relief:{value:maps?.asphalt_relief},clock:{value:0}})
 const draw=street.onBeforeRender
 street.onBeforeRender=function(renderer,...params){
   if(!renderer.extensions.has('EXT_color_buffer_float'))this.getRenderTarget().texture.type=T.UnsignedByteType
   draw.call(this,renderer,...params)
 }
 street.rotation.x=-Math.PI/2;scene.add(street)
 return street
}

// Project the concrete grain in metres, then recess lit rooms behind the glass.
// This only runs on instanced wall sections, never on character materials.
export function facades(scene,map){
 if(!map)return
 scene.traverse(o=>{
   if(!o.isInstancedMesh||o.geometry.type!=='BoxGeometry'||!o.material.isMeshStandardMaterial)return
   o.material.onBeforeCompile=s=>{
     s.uniforms.wall={value:map}
     const varying='varying vec3 facadePos;varying float height;\n'
     s.vertexShader=varying+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       facadePos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
       height=length(instanceMatrix[1].xyz);
     `)
     s.fragmentShader=varying+'uniform sampler2D wall;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       if(height>3.){
         vec2 plane=vec2(facadePos.x+facadePos.z,facadePos.y);
         vec3 aggregate=texture2D(wall,plane*.34).rgb;
         outgoingLight=outgoingLight*(.38+aggregate*5.)+vec3(.018,.028,.06)*aggregate;
         if(facadePos.y>6.4&&height>9.){
           vec2 uv=plane/vec2(2.52,3.14);
           vec2 room=floor(uv);
           float code=fract(52.982*fract(dot(room,vec2(.0671,.005837))));
           vec2 windowUV=fract(uv)-.5;
           float glass=step(abs(windowUV.x),.424)*step(abs(windowUV.y),.312)*step(.021,abs(windowUV.x));
           vec3 eye=normalize(cameraPosition-facadePos);
           float blind=smoothstep(-.37,.09,windowUV.y-.22*eye.y);
           vec3 tint=mix(vec3(.095,.35,.58),vec3(.72,.31,.105),step(.81,code));
           outgoingLight+=tint*glass*step(.64,code)*(.26+.61*blind)*(.72+.25*sin(plane.y*22.));
         }
       }
       #include <opaque_fragment>
     `)
   }
 })
}
