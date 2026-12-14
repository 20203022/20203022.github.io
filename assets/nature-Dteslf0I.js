import{A as e,D as t,Dt as n,Rt as r,Ut as i,at as a,f as o,ft as s,gt as c,i as l,nt as u,tt as d,y as f}from"./three.module-DACxBMiF.js";import{S as p,c as m,h,m as g,s as _,w as v}from"./sound-BZF7mc_e.js";import{T as y}from"./tools-CuPkYhm_.js";var b=(e,t,n)=>Math.atan2(Math.sin(Math.atan2(e,-t)-n),Math.cos(Math.atan2(e,-t)-n));function x(e,t,n){e.position.set(t.x,t.y+n,t.z),e.rotation.set(t.pitch,-t.yaw,0,`YXZ`)}function S(e,t,n,r=1.19,i=!0){e.yaw+=t.dx*.0051+(i?n*1.9*(t.has(`KeyE`)-t.has(`KeyQ`)):0),e.pitch=_(e.pitch-t.dy*.0041,-r,r)}function C(e,t,n,r,i){let a=Math.min(1,Math.hypot(t.x,t.z)),o=n*r/Math.max(1,Math.hypot(t.x,t.z)),s=e.x+o*(p(e.yaw)*t.z+m(e.yaw)*t.x),c=e.z+o*(-m(e.yaw)*t.z+p(e.yaw)*t.x);return i(s,e.z)&&(e.x=s),i(e.x,c)&&(e.z=c),a*r}function w(n,{far:r=420,shadow:i=42,color:a=10145503,light:o=2.72}={}){let{scene:s,models:c}=n,l=new f(16772558,o);return l.castShadow=!0,l.shadow.mapSize.set(1536,1536),Object.assign(l.shadow.camera,{left:-i,right:i,top:i,bottom:-i,near:.5,far:i*9}),l.shadow.camera.updateProjectionMatrix(),l.shadow.normalBias=i*67e-5,l.shadow.bias=-16e-5,s.add(l,l.target,new e(14807551,16764065,1.27)),s.fog=new t(a,1.55/r),c.clouds&&(s.background=s.environment=c.clouds,s.backgroundIntensity=.65,s.environmentIntensity=.32,s.backgroundRotation.y=.84),{track(e,t,n){l.position.set(e+i*1.6,t+i*2.2,n+i*.69),l.target.position.set(e,t,n)},dispose(){l.shadow.dispose()}}}function T(e,t,n,r,a,o,s=`y`,c=0){let u=h(e,n,r,a),d=t.clone(),f=new l().setFromObject(d,!0),p=f.getCenter(new i);return d.position.set(-p.x,-f.min.y,-p.z),u.add(d),u.scale.setScalar(o/f.getSize(new i)[s]),u.rotation.y=c,d.traverse(e=>{e.isMesh&&(e.castShadow=!0,e.receiveShadow=!0,e.material.map&&(e.material.map.anisotropy=4))}),u}function E(e,t,n,r,i,a,o,s=`#b3fbff`,l=`#091733`,f=0){let p=y(512,128,e=>{e.fillStyle=l,e.fillRect(0,0,512,128),e.fillStyle=e.strokeStyle=s,e.lineWidth=3,e.strokeRect(7,7,498,114),e.font=`bold 62px Arial`,e.textAlign=`center`,e.textBaseline=`middle`,e.shadowColor=s,e.shadowBlur=10,e.fillText(o,256,68,454)}),m=new d(new c(t,n),new u({map:p,side:2,toneMapped:!1}));return m.position.set(r,i,a),m.rotation.y=f,e.add(m),m}function D(e,t,n,i,a,o=`#ffd983`,c=1){let l=h(e,n,i,a),f=new u({color:o,toneMapped:!1}),p=new d(new s(.34),f);l.add(p);let m=new d(new r(.61,.024,6,44),f);return l.add(m),m.rotation.x=Math.PI/2,g(l,t,o,0,0,0,3,3,.66),l.scale.setScalar(c),l}function O(e,t,r=0){let i={value:0},a=new d(new c(t,t),new n({uniforms:{time:i,stretch:{value:t>3e3?.094:.74}},vertexShader:`varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,fragmentShader:`varying vec3 v;uniform float time,stretch;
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
   }`}));return a.rotation.x=-Math.PI/2,a.position.z=r,e.add(a),e=>{i.value=e}}function k(e,t,n,r,i=0){let s=t>3e3,{models:c,scene:l}=e,u=c.aerial_grass_rock,d=c.rocky_terrain_02,f=new a({roughness:.98,vertexColors:!0});f.onBeforeCompile=e=>{e.uniforms.leaf={value:c.brown_mud_leaves_01||u},e.uniforms.grass={value:u},e.uniforms.cliffs={value:d},e.vertexShader=`varying vec3 soil; varying vec3 tilt;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
soil=position;tilt=normal;`),e.fragmentShader=`varying vec3 soil; varying vec3 tilt; uniform sampler2D leaf; uniform sampler2D grass;uniform sampler2D cliffs;
`+e.fragmentShader.replace(`#include <color_fragment>`,`
    #include <color_fragment>
    vec2 p=soil.xz*${s?`.0027`:`.088`};
    vec3 turf=mix(texture2D(grass,p).rgb,texture2D(leaf,p*2.).rgb,.26+.18*sin(soil.x*.91))*1.33;
    vec3 stone=texture2D(cliffs,p*1.56+soil.y*${s?`.0021`:`.061`}).rgb;
    float slope=1.-smoothstep(.54,.91,tilt.y);
    vec3 land=mix(turf*vec3(.51,.87,.64),stone*1.26,slope);
    vec3 sand=vec3(.97,.82,.59)*(.42+stone);
    diffuseColor.rgb*=mix(sand,land,smoothstep(${s?`3.,21.`:`.95,2.9`},soil.y+stone.r));
   `)};let m=v(l,t,n,(e,t)=>r(e,t+i),(e,t,n)=>new o().setScalar(.91+.12*p(e*.13-t*.061+n)),f);return m.position.z=i,m}export{x as a,E as c,b as i,w as l,D as n,O as o,k as r,T as s,S as t,C as u};