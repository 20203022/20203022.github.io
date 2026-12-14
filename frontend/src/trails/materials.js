import * as T from 'three'

export async function materialMap(blob,name){
 const img=await createImageBitmap(blob,{imageOrientation:'flipY'})
 const tex=new T.Texture(img)
 tex.colorSpace=name.endsWith('_relief')?T.NoColorSpace:T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.anisotropy=4;tex.needsUpdate=true
 return tex
}

// Enhance an existing painted surface, preserving path markings and caustics.
export function detail(material,maps,name,repeats,gain){
 if(!maps?.[name])return
 const previous=material.onBeforeCompile
 material.customProgramCacheKey=()=>name+'-detail'
 material.onBeforeCompile=shader=>{
   previous(shader)
   shader.uniforms.surfaceTex={value:maps[name]}
   shader.uniforms.reliefTex={value:maps[name+'_relief']}
   shader.vertexShader='varying vec2 reliefUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     reliefUV=uv*vec2(${repeats.join(',')});
   `)
   shader.fragmentShader='varying vec2 reliefUV;uniform sampler2D surfaceTex,reliefTex;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec3 fine=texture2D(surfaceTex,reliefUV).rgb;
     vec3 grainNR=texture2D(reliefTex,reliefUV).rgb;
     diffuseColor.rgb*=clamp(vec3(.31)+fine*vec3(${gain.join(',')}),vec3(.27),vec3(1.81));
     roughnessFactor=clamp(grainNR.b,.38,1.);
     vec2 delta=grainNR.xy-.502;
     normal=normalize(normal+mat3(viewMatrix)*vec3(delta.x,0.,-delta.y));
    `)
 }
}
