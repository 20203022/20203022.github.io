import * as T from 'three'

// Dynamic quads in world space. Wind and falling speed run on the GPU;
// wrapping keeps the population bounded without following the camera.
export function airParticles(scene,{kind,count,range,height,span,tint,rate}){
 const plane=new T.PlaneGeometry(1,1),g=new T.InstancedBufferGeometry()
 g.index=plane.index
 for(const a of ['position','uv'])g.setAttribute(a,plane.attributes[a])
 let seed=357
 const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 g.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:count*4},rand),4))
 g.instanceCount=count
 const clock={value:0},center={value:new T.Vector3()}
 const petal=kind==='petal',rain=kind==='rain',bubble=kind==='bubble'
 const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:rain||kind==='ember'?T.AdditiveBlending:T.NormalBlending,
   uniforms:{clock,center,tint:{value:new T.Color(tint)},volume:{value:new T.Vector3(range,height,range)},span:{value:span},fall:{value:rate}},
   vertexShader:`
    attribute vec4 seed;
    uniform vec3 volume,center;
    uniform float clock,span,fall;
    varying vec2 st;varying float fade;varying float id;
    void main(){
      st=uv*2.-1.;id=seed.w;
      float t=clock*(.63+.7*id);
      vec3 p=(seed.xyz-.5)*volume;
      p.y-=t*fall;
      p.x+=${rain?'clock*1.27':'t*.44+sin(t*1.14+seed.x*30.)*.41'};
      p.z+=${rain?'0.':'cos(t*1.7+id*44.)*.24'};
      p=mod(p-center+.5*volume,volume)-.5*volume;
      fade=(1.-smoothstep(.31,.5,length(p.xz)/volume.x))*(1.-smoothstep(.36,.5,abs(p.y)/volume.y));
      vec4 q=viewMatrix*vec4(p+center,1.);
      fade*=smoothstep(.95,3.8,-q.z);
      float scale=span*(.41+id);
      vec2 offset=position.xy;
      ${rain?`
        offset.x*=.029;offset.y*=.93;
        offset.x-=offset.y*.078;
      `:petal?`
        float a=t*2.+id*6.;
        offset.x*=.32+.68*abs(cos(a*.55));
        offset=mat2(cos(a),-sin(a),sin(a),cos(a))*offset;
      `:''}
      q.xy+=offset*scale;
      gl_Position=projectionMatrix*q;
    }`,
   fragmentShader:`
    varying vec2 st;varying float fade;varying float id;uniform vec3 tint;
    void main(){
      float d=length(st);
      float opacity=${rain?'(.24+.32*id)*(1.-abs(st.x))*(1.-abs(st.y))':bubble?'(.16+.55*smoothstep(.38,.85,d)+.85*exp(-18.*length(st-vec2(-.23,.5))))*(1.-smoothstep(.84,1.,d))':petal?'(1.-smoothstep(.65,.93,length(st*vec2(1.,1.24))+.18*abs(st.y)))':'.9*exp(-4.*d*d)'};
      gl_FragColor=vec4(tint*(.76+id*.6),opacity*fade);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 })
 const m=new T.Mesh(g,material);m.frustumCulled=false;scene.add(m)
 return (dt,x,y,z)=>{clock.value+=dt;center.value.set(x,y+height*.42,z)}
}

export function tideLine(scene,size,height,center=0){
 // A low-cost depth lookup makes the foam follow each island contour.
 const n=512,levels=new Uint8Array(n*n)
 for(let j=0;j<n;j++)for(let k=0;k<n;k++){
   const y=height(size*(k/n-.5),center+size*(j/n-.5))
   levels[k+j*n]=Math.round(Math.max(0,Math.min(255,128+y*37)))
 }
 const map=new T.DataTexture(levels,n,n,T.RedFormat)
 map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
 const time={value:0}
 const material=new T.ShaderMaterial({uniforms:{clock:time,depths:{value:map}},
   transparent:true,depthWrite:false,
   vertexShader:`varying vec2 q;void main(){q=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`
     uniform sampler2D depths;uniform float clock;varying vec2 q;
       float ripple(vec2 p){
         vec3 z=fract(p.xyx*vec3(.103,.109,.159));
         z+=dot(z,z.zyx+31.7);
         return fract((z.x+z.y)*z.z);
       }
       float eddy(vec2 p){
         vec2 u=fract(p),v=floor(p);
         u=u*u*(3.-2.*u);
         return mix(mix(ripple(v),ripple(v+vec2(1.,0.)),u.x),
                    mix(ripple(v+vec2(0.,1.)),ripple(v+1.),u.x),u.y);
       }
     void main(){
       float h=texture2D(depths,q).r;
       if(h<.06||h>.61)discard;
                vec2 uv=q*1460.;
         float swirl=eddy(uv*1.3+clock*.19);
         float lace=eddy(uv*5.2-.36*clock+swirl)+.68*eddy(uv*17.+swirl-.82*clock);
         float crest=cos(h*38.-clock*2.9+swirl*3.+lace);
         float shallows=smoothstep(.08,.49,h);
         float surf=shallows*smoothstep(.98,1.51,lace+.26*crest+.19*shallows);
         gl_FragColor=vec4(mix(vec3(.055,.28,.231),vec3(.77,.87,.88),surf),.21*shallows+.64*surf);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
 const water=new T.Mesh(new T.PlaneGeometry(size,size),material)
 water.rotation.x=-Math.PI/2;water.position.set(0,.04,center)
 scene.add(water)
 material.addEventListener('dispose',()=>map.dispose())
 return t=>time.value=t
}


// Two turbulent, tapered wakes. History is sampled in world space so a
// turn leaves a curve instead of rotating the entire wake with the vehicle.
export function trailPair(scene,{length=26,width=.24,color='#effaff',water=false}={}){
 const mat=new T.MeshBasicMaterial({color,transparent:true,opacity:.64,vertexColors:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})
 const tracks=[-1,1].map(side=>{
   const g=new T.PlaneGeometry(1,1,1,length-1)
   const c=[]
   for(let j=0;j<length;j++)for(let k=0;k<2;k++)c.push(1,1,1,(1-j/length)**2*.66)
   g.setAttribute('color',new T.Float32BufferAttribute(c,4))
   const mesh=new T.Mesh(g,mat)
   mesh.frustumCulled=false;scene.add(mesh)
   return {side,mesh,points:Array.from({length},()=>new T.Vector3())}
 })
 const prev=new T.Vector3(1e6,1e6,1e6)
 let last=-2
 return (x,y,z,yaw,radius,offset,t,strength,bank=0)=>{
   const moved=Math.hypot(x-prev.x,y-prev.y,z-prev.z)
   const reset=moved>9||t<last
   for(const {mesh,points,side} of tracks){
     mesh.visible=strength>.015
     if(!mesh.visible)continue
     if(t-last>.023||reset)points.unshift(points.pop())
     points[0].set(x+radius*side*Math.cos(yaw)-offset*Math.sin(yaw),y+side*bank,z+radius*side*Math.sin(yaw)+offset*Math.cos(yaw))
     if(reset)for(const p of points)p.copy(points[0])
     const pos=mesh.geometry.attributes.position
     for(let j=0;j<length;j++){
       const u=j/length,p=points[j],w=width*(.23+1.75*u)
       const bend=water?.088*Math.sin(28*u+12*t)*u:0
       const h=water?.34*u:.096*Math.sin(t*5+j*.71)*u
       pos.setXYZ(j*2,p.x-w*Math.cos(yaw)+bend,p.y+h,p.z-w*Math.sin(yaw))
       pos.setXYZ(j*2+1,p.x+w*Math.cos(yaw)+bend,p.y+h+w*.35,p.z+w*Math.sin(yaw))
     }
     pos.needsUpdate=true
   }
   if(strength<=.015){prev.set(1e6,1e6,1e6);return}
   if(reset||t-last>.023)last=t
   prev.set(x,y,z)
   mat.opacity=Math.min(.86,strength)
 }
}

export function oceanBubbles(scene){
 const count=88,g=new T.InstancedMesh(new T.SphereGeometry(1,8,5),
   new T.MeshPhongMaterial({color:'#91f5ff',specular:0xffffff,shininess:80,transparent:true,opacity:.32,depthWrite:false}),count)
 const obj=new T.Object3D()
 g.frustumCulled=false;scene.add(g)
 return (s,t)=>{
   const flow=Math.min(1,Math.abs(s.pace)/8+.06)
   for(let j=0;j<count;j++){
     const f=(j*.736+t*.82)%1,d=j%2?1:-1
     const x=1.79*d+.42*f*Math.cos(j*2+t*3),z=1.5+f*4.3*flow
     obj.position.set(s.x+x*Math.cos(s.face)-z*Math.sin(s.face),s.y+f*f*1.17+.31*Math.sin(j*5.23),s.z+x*Math.sin(s.face)+z*Math.cos(s.face))
     obj.scale.setScalar((.034+.068*Math.abs(Math.cos(j*1.61)))*(1-f)*flow)
     obj.updateMatrix();g.setMatrixAt(j,obj.matrix)
   }
   g.instanceMatrix.needsUpdate=true
 }
}

export function lowMist(scene,map,centres,color,scale){
 const rows=centres.map(([x,y,z],j)=>{
   const sprite=new T.Sprite(new T.SpriteMaterial({color,map,opacity:.17,transparent:true,depthWrite:false}))
   sprite.scale.set(scale*(.9+.17*Math.sin(j)),scale*.49,1)
   scene.add(sprite);return {sprite,x,y,z}
 })
 return (t)=>{
   rows.forEach(({sprite,x,y,z},j)=>{
     const f=(t*.18+j*.132)%1
     sprite.position.set(x+scale*.17*Math.sin(t+j)*f,y+scale*f*.62,z+.23*Math.sin(t*1.72+j))
     sprite.material.opacity=.32*Math.sin(f*Math.PI)
   })
 }
}
