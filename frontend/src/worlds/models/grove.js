import * as T from 'three'
import {random,sin,cos,TAU} from '../craft.js'
import {texture} from './tools.js'

// Irregular clusters share a cutout, but have independent orientations, light
// and size. Backlit leaves stay soft even when the canopy is viewed from below.
export function grove(scene){
  const seed=random(452)
  const leaf=texture(256,256,c=>{
    for(let j=0;j<168;j++){
      const a=seed()*TAU,r=seed()**.64*105
      const x=128+cos(a)*r,y=128+sin(a)*r
      const brightness=125+Math.floor(117*seed())
      c.fillStyle='rgb('+brightness+','+brightness+','+brightness+')'
      c.beginPath();c.ellipse(x,y,8+8*seed(),5+5*seed(),a+.54,0,TAU);c.fill()
      if(j%3===0){
        c.fillStyle='#fff';c.beginPath();c.arc(x+7,y-4,6,0,TAU);c.fill()
      }
    }
  })
  const cards=[],pose=new T.Object3D()
  function spray(x,y,z,r,color,count=26){
    for(let i=0;i<count;i++){
      const a=i*2.4,b=seed()*2-1,s=Math.sqrt(1-b*b),k=r*(.57+.44*seed())
      pose.position.set(x+cos(a)*k*s,y+b*r*.63,z+sin(a)*k*s)
      pose.rotation.set(seed()*PI-.5,a,seed()*2)
      pose.scale.setScalar(r*(.65+.54*seed()))
      pose.updateMatrix()
      cards.push([pose.matrix.clone(),new T.Color(color).multiplyScalar(.95+.35*b+.29*seed())])
    }
  }
  function finish(){
    const m=new T.MeshLambertMaterial({map:leaf,side:T.DoubleSide,alphaTest:.46,emissive:0x210f12})
    const obj=new T.InstancedMesh(new T.PlaneGeometry(),m,cards.length)
    cards.forEach(([mat,c],i)=>{obj.setMatrixAt(i,mat);obj.setColorAt(i,c)})
    obj.receiveShadow=true
    scene.add(obj)
    cards.length=0
  }
  const PI=Math.PI
  return {spray,finish}
}

export function mountain(){
 const geo=new T.CylinderGeometry(.061,1,1,29,22)
 const p=geo.attributes.position
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const angle=Math.atan2(x,z),k=y+.5
   const rock=1+.11*sin(7*angle+k*2)+.078*sin(18*angle+k*8)+.041*cos(k*37-angle*9)
   const cliff=rock*(1+.48*k+.75*k**3)
   p.setXYZ(i,x*cliff+.21*k,y+.021*sin(angle*6)*k,z*cliff+.17*sin(k*2))
 }
 geo.computeVertexNormals()
 return geo
}

export function trail(material){
 material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 field;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n field=position;')
   shader.fragmentShader=`
     varying vec3 field;
     float sampleSoil(vec2 p) {
       vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
       q+=dot(q,q.yzx+33.33);
       return fract((q.x+q.y)*q.z);
     }
     float grain(vec2 p) {
       vec2 i=floor(p),v=fract(p);
       v=v*v*(3.-2.*v);
       return mix(mix(sampleSoil(i),sampleSoil(i+vec2(1,0)),v.x),
          mix(sampleSoil(i+vec2(0,1)),sampleSoil(i+1.),v.x),v.y);
     }
   `+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 p=field.xz;
     float a=grain(p*1.29)*.5+grain(p*5.6)*.24+grain(p*21.)*.21+grain(64.*p)*.13;
     float road=abs(p.x-3.*sin(p.y*.083));
     float tracks=1.-smoothstep(.1,.32,abs(road-.84));
     float dust=1.-smoothstep(1.22,2.43,road+.36*a);
     vec3 warm=mix(vec3(.201,.112,.052),vec3(.66,.479,.258),clamp(a+.12*tracks,0.,1.));
     diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.53,.78,.86),warm,dust);
     diffuseColor.rgb*=.42+.95*a+.19*grain(p*.228);
   `)
 }
}
