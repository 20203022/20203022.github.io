import{C as e,En as t,F as n,Jt as r,Lt as i,Mt as a,Nt as o,Pt as s,Tt as c,U as l,Wt as u,Z as d,at as f,cn as p,ct as m,in as h,m as g,nn as _,o as v,p as y,q as b,wt as x,y as S,yn as C}from"./craft-BIYlvmq2.js";import{T as w}from"./tools-B9iBijTg.js";import{t as T}from"./Reflector-BWb1I7e6.js";function E(){let e=new Float32Array(256*256*2),t=S(457);for(let n=0;n<54;n++){let r=(t()-.5)*1.8+.29,i=3+Math.floor(50*(n/54)**2),a=Math.round(i*Math.cos(r)),o=Math.round(i*Math.sin(r)),s=6.283*t(),c=.11/i**1.29;for(let t=0;t<256;t++)for(let n=0;n<256;n++){let r=c*Math.cos(s+Math.PI*2*(a*n+o*t)/256),i=(t*256+n)*2;e[i]+=a*r,e[i+1]+=o*r}}let n=new b(Uint8Array.from(e,e=>Math.max(0,Math.min(255,128+e*207))),256,256,_);return n.wrapS=n.wrapT=h,n.generateMipmaps=!0,n.magFilter=x,n.minFilter=c,n.needsUpdate=!0,n}var D=`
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
 }`;function O(e,t){let n=t>1e4,i=t===6400,s=new r(t,t),c={uniforms:T.ReflectorShader.uniforms,vertexShader:`uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 world;
     void main(){
       vUv=textureMatrix*vec4(position,1.);
       world=(modelMatrix*vec4(position,1.)).xyz;
       gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
     }`,fragmentShader:n?`#define FLIGHT
uniform sampler2D cloudscape;
`+D:D},u=n?new o(s,new p({...c,uniforms:{textureMatrix:{value:new a}}})):new T(s,{shader:c,textureWidth:512,textureHeight:288,multisample:0}),d=u.material.uniforms;if(Object.assign(d,{time:{value:0},scale:{value:n?.35:1.71},slopes:{value:E()},haze:{value:new l(i?9811658:n?10993615:9872567)},visibility:{value:i?450:n?5700:456},sun:{value:e.userData.sun},reflectScene:{value:0}}),n)d.cloudscape={value:e.background};else{let e=u.onBeforeRender;u.onBeforeRender=function(t,n,r){let i=!n.userData.lite&&t.extensions.has(`EXT_color_buffer_float`)&&r.position.y>0;d.reflectScene.value=+i,i&&e.call(this,t,n,r)}}return u.material.addEventListener(`dispose`,()=>{d.slopes.value.dispose(),u.getRenderTarget?.().dispose()}),u.material.side=2,u.rotation.x=-Math.PI/2,e.add(u),e=>{d.time.value=e}}function k({models:t,scene:n},r,a,o,s=0){let c=r>3e3,u=n.userData.waveTime??{value:0},d=new i({roughness:.94,vertexColors:!0});d.customProgramCacheKey=()=>c?`air-relief`:`shore-relief`,d.onBeforeCompile=e=>{e.uniforms.waterTime=u;let n={grass:t.aerial_grass_rock,leaf:c?t.alpine:t.woodland,cliffs:t.basalt,sediment:t.beach,sandNR:t.beach_relief,rockNR:t.basalt_relief,soilNR:c?t.basalt_relief:t.woodland_relief};for(let[t,r]of Object.entries(n))e.uniforms[t]={value:r};e.vertexShader=`varying vec3 soil; varying vec3 tilt;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
soil=position;tilt=normal;`),e.fragmentShader=`
     varying vec3 soil,tilt;
     uniform float waterTime;
     uniform sampler2D grass,leaf,cliffs,sediment,soilNR,sandNR,rockNR;
     const mat2 turn=mat2(.799,.601,-.601,.799);
     vec3 projectCliff(sampler2D tex,vec3 p,vec3 w){
       return texture2D(tex,p.zy).rgb*w.x+texture2D(tex,p.xz).rgb*w.y+texture2D(tex,p.xy).rgb*w.z;
     }
   `+e.fragmentShader.replace(`#include <color_fragment>`,`
     #include <color_fragment>
     vec3 surfaceN=normalize(tilt);
     vec3 face=pow(abs(surfaceN),vec3(5.));
     face/=dot(face,vec3(1.));
     vec2 field=soil.xz*${c?`.0029`:`.063`};
     vec2 grain=turn*field*${c?`2.47`:`4.75`};
     vec3 broad=texture2D(grass,field*.277).rgb;
     vec3 base=texture2D(grass,field+.052*broad.rg).rgb;
     vec3 floorCover=texture2D(leaf,grain).rgb;
     float patchiness=smoothstep(.063,.26,broad.g*.77+base.g*.43);
     vec3 turf=mix(floorCover*vec3(.85,.98,.7),base*vec3(.43,.79,.57),.24+.69*patchiness);
     turf*=.65+1.43*broad.g;
     vec3 rp=soil*${c?`.014`:`.143`};
     vec3 rock=projectCliff(cliffs,rp,face);
     vec3 stone=rock*vec3(.59,.81,1.17)*(.54+projectCliff(cliffs,rp*.245,face).g*2.7);
     float slope=1.-smoothstep(.59,.96,surfaceN.y+.12*(patchiness-.5));
     float exposure=smoothstep(${c?`97.,373.`:`6.,16.`},soil.y+${c?`93.`:`3.`}*(patchiness-.5));
     float cliff=max(slope,exposure);
     vec3 land=mix(turf,stone,cliff);
     vec2 shoreUV=field*${c?`8.3`:`5.72`};
     vec3 sand=texture2D(sediment,shoreUV).rgb*vec3(1.65,1.57,1.47);
     float dry=smoothstep(${c?`.2,3.`:`.08,.86`},soil.y+.19*base.r);
     sand*=mix(.4,1.,dry)*(.86+.65*broad.r);
     float shore=smoothstep(${c?`1.6,7.`:`.76,2.1`},soil.y+${c?`2.6`:`1.1`}*(patchiness-.5)+stone.r);
     diffuseColor.rgb*=mix(sand,land,shore);
     if(soil.y<.0){
       vec2 lens=soil.xz*1.73;
       lens+=.81*sin(lens.yx+waterTime*.78)+.27*sin(2.68*lens.yx-waterTime*1.44);
       float rays=pow(.5+.5*cos(lens.x+1.32*lens.y),13.)+.68*pow(.5+.5*sin(lens.y-lens.x*1.5),21.);
       diffuseColor.rgb*=mix(vec3(1.),vec3(.32,1.13,1.22)*(1.21+.85*rays),smoothstep(.0,1.44,-soil.y));
     }
     vec3 detail=mix(texture2D(sandNR,shoreUV).rgb,mix(texture2D(soilNR,grain).rgb,projectCliff(rockNR,rp,face),cliff),shore);
   `).replace(`#include <roughnessmap_fragment>`,`
     #include <roughnessmap_fragment>
     roughnessFactor=clamp(.3+detail.b*.66-(1.-dry)*.38,.22,1.);
   `).replace(`#include <normal_fragment_maps>`,`
     #include <normal_fragment_maps>
     vec2 slopeDelta=(detail.xy-.502)*1.64;
     vec3 offsetN=vec3(slopeDelta.x*(face.y+face.z),slopeDelta.y*(face.x+face.z),slopeDelta.y*face.y+slopeDelta.x*face.x);
     normal=normalize(normal+mat3(viewMatrix)*offsetN);
   `)};let f=e(n,r,a,(e,t)=>o(e,t+s),()=>new l(16777215),d);return f.position.z=s,f.castShadow=!c,f}var A=(e,t,n)=>Math.atan2(Math.sin(Math.atan2(e,-t)-n),Math.cos(Math.atan2(e,-t)-n));function j(e,t,n){e.position.set(t.x,t.y+n,t.z),e.rotation.set(t.pitch,-t.yaw,0,`YXZ`)}function M(e,t,n,r=1.19,i=!0){e.yaw+=t.dx*.0051+(i?n*1.9*(t.has(`KeyE`)-t.has(`KeyQ`)):0),e.pitch=v(e.pitch-t.dy*.0041,-r,r)}function N(e,{far:n=420,shadow:r=42,color:i=10145503,light:a=2.72}={}){let{scene:o,models:s}=e,c=new t(...s.clouds?[.97,1.11,-.24]:[-.58,.18,-.814]).normalize();o.userData.sun=c;let l=new d(s.clouds?16773082:16768951,a);return l.castShadow=!0,l.shadow.mapSize.set(2048,2048),l.shadow.radius=2.1,Object.assign(l.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.5,far:r*9}),l.shadow.camera.updateProjectionMatrix(),l.shadow.normalBias=r*58e-5,l.shadow.bias=-65e-6,o.add(l,l.target,new m(12705023,15252623,s.clouds?.84:1.31)),o.fog=new f(i,1.55/n),s.clouds&&(o.background=o.environment=s.clouds,o.backgroundIntensity=.68,o.environmentIntensity=.26,o.backgroundRotation.y=o.environmentRotation.y=.84),{track(e,t,n){l.target.position.set(e,t,n),l.position.copy(l.target.position).addScaledVector(c,r*2.7)},dispose(){l.shadow.dispose()}}}function P(e,r,i,a,o,s,c=`y`,l=0){let u=g(e,i,a,o),d=r.clone(),f=new n().setFromObject(d,!0),p=f.getCenter(new t);return d.position.set(-p.x,-f.min.y,-p.z),u.add(d),u.scale.setScalar(s/f.getSize(new t)[c]),u.rotation.y=l,d.traverse(e=>{e.isMesh&&(e.castShadow=!0,e.receiveShadow=!0,e.material.map&&(e.material.map.anisotropy=4))}),u}function F(e,t,n,i,a,c,l,u=`#b3fbff`,d=`#091733`,f=0){let p=w(512,128,e=>{e.fillStyle=d,e.fillRect(0,0,512,128),e.fillStyle=e.strokeStyle=u,e.lineWidth=3,e.strokeRect(7,7,498,114),e.font=`bold 62px Arial`,e.textAlign=`center`,e.textBaseline=`middle`,e.shadowColor=u,e.shadowBlur=10,e.fillText(l,256,68,454)}),m=new o(new r(t,n),new s({map:p,side:2,toneMapped:!1}));return m.position.set(i,a,c),m.rotation.y=f,e.add(m),m}function I(e,t,n,r,i,a=`#ffd983`,c=1){let l=g(e,n,r,i),d=new s({color:a,toneMapped:!1}),f=new o(new u(.34),d);l.add(f);let p=new o(new C(.61,.024,6,44),d);return l.add(p),p.rotation.x=Math.PI/2,y(l,t,a,0,0,0,3,3,.66),l.scale.setScalar(c),l}export{P as a,k as c,j as i,O as l,I as n,F as o,A as r,N as s,M as t};