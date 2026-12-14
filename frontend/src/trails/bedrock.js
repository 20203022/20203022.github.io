import * as T from 'three'
import {terrain} from '../worlds/craft.js'

// Terrain stays in the same coordinate system as collision and route planning.
// Blend the face projections on steep terrain, where top-down UVs collapse.
export function earth({models,scene},size,N,elevation,center=0){
 const air=size>3000
 const clock=scene.userData.waveTime??{value:0}
 const mat=new T.MeshStandardMaterial({roughness:.94,vertexColors:true})
 mat.customProgramCacheKey=()=>air?'air-relief':'shore-relief'
 mat.onBeforeCompile=shader=>{
   shader.uniforms.waterTime=clock
   const maps={grass:models.aerial_grass_rock,leaf:air?models.alpine:models.woodland,
     cliffs:models.basalt,sediment:models.beach,sandNR:models.beach_relief,
     rockNR:models.basalt_relief,soilNR:air?models.basalt_relief:models.woodland_relief}
   for(const [name,value] of Object.entries(maps))shader.uniforms[name]={value}
   shader.vertexShader='varying vec3 soil; varying vec3 tilt;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsoil=position;tilt=normal;')
   shader.fragmentShader=`
     varying vec3 soil,tilt;
     uniform float waterTime;
     uniform sampler2D grass,leaf,cliffs,sediment,soilNR,sandNR,rockNR;
     const mat2 turn=mat2(.799,.601,-.601,.799);
     vec3 projectCliff(sampler2D tex,vec3 p,vec3 w){
       return texture2D(tex,p.zy).rgb*w.x+texture2D(tex,p.xz).rgb*w.y+texture2D(tex,p.xy).rgb*w.z;
     }
   `+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 surfaceN=normalize(tilt);
     vec3 face=pow(abs(surfaceN),vec3(5.));
     face/=dot(face,vec3(1.));
     vec2 field=soil.xz*${air?'.0029':'.063'};
     vec2 grain=turn*field*${air?'2.47':'4.75'};
     vec3 broad=texture2D(grass,field*.277).rgb;
     vec3 base=texture2D(grass,field+.052*broad.rg).rgb;
     vec3 floorCover=texture2D(leaf,grain).rgb;
     float patchiness=smoothstep(.063,.26,broad.g*.77+base.g*.43);
     vec3 turf=mix(floorCover*vec3(.85,.98,.7),base*vec3(.43,.79,.57),.24+.69*patchiness);
     turf*=.65+1.43*broad.g;
     vec3 rp=soil*${air?'.014':'.143'};
     vec3 rock=projectCliff(cliffs,rp,face);
     vec3 stone=rock*vec3(.59,.81,1.17)*(.54+projectCliff(cliffs,rp*.245,face).g*2.7);
     float slope=1.-smoothstep(.59,.96,surfaceN.y+.12*(patchiness-.5));
     float exposure=smoothstep(${air?'97.,373.':'6.,16.'},soil.y+${air?'93.':'3.'}*(patchiness-.5));
     float cliff=max(slope,exposure);
     vec3 land=mix(turf,stone,cliff);
     vec2 shoreUV=field*${air?'8.3':'5.72'};
     vec3 sand=texture2D(sediment,shoreUV).rgb*vec3(1.65,1.57,1.47);
     float dry=smoothstep(${air?'.2,3.':'.08,.86'},soil.y+.19*base.r);
     sand*=mix(.4,1.,dry)*(.86+.65*broad.r);
     float shore=smoothstep(${air?'1.6,7.':'.76,2.1'},soil.y+${air?'2.6':'1.1'}*(patchiness-.5)+stone.r);
     diffuseColor.rgb*=mix(sand,land,shore);
     if(soil.y<.0){
       vec2 lens=soil.xz*1.73;
       lens+=.81*sin(lens.yx+waterTime*.78)+.27*sin(2.68*lens.yx-waterTime*1.44);
       float rays=pow(.5+.5*cos(lens.x+1.32*lens.y),13.)+.68*pow(.5+.5*sin(lens.y-lens.x*1.5),21.);
       diffuseColor.rgb*=mix(vec3(1.),vec3(.32,1.13,1.22)*(1.21+.85*rays),smoothstep(.0,1.44,-soil.y));
     }
     vec3 detail=mix(texture2D(sandNR,shoreUV).rgb,mix(texture2D(soilNR,grain).rgb,projectCliff(rockNR,rp,face),cliff),shore);
   `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor=clamp(.3+detail.b*.66-(1.-dry)*.38,.22,1.);
   `).replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec2 slopeDelta=(detail.xy-.502)*1.64;
     vec3 offsetN=vec3(slopeDelta.x*(face.y+face.z),slopeDelta.y*(face.x+face.z),slopeDelta.y*face.y+slopeDelta.x*face.x);
     normal=normalize(normal+mat3(viewMatrix)*offsetN);
   `)
 }
 const g=terrain(scene,size,N,(x,z)=>elevation(x,z+center),()=>new T.Color(0xffffff),mat)
 g.position.z=center
 g.castShadow=!air
 return g
}
