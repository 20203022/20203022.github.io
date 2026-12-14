import{C as e,F as t,Jt as n,Lt as r,Nt as i,Pt as a,U as o,Wt as s,Z as c,an as l,at as u,bn as d,ct as f,m as p,mn as m,o as h,p as g,s as _,x as v}from"./craft-DUe410xx.js";import{T as y}from"./tools-gwZqLKnj.js";var b=(e,t,n)=>Math.atan2(Math.sin(Math.atan2(e,-t)-n),Math.cos(Math.atan2(e,-t)-n));function x(e,t,n){e.position.set(t.x,t.y+n,t.z),e.rotation.set(t.pitch,-t.yaw,0,`YXZ`)}function S(e,t,n,r=1.19,i=!0){e.yaw+=t.dx*.0051+(i?n*1.9*(t.has(`KeyE`)-t.has(`KeyQ`)):0),e.pitch=h(e.pitch-t.dy*.0041,-r,r)}function C(e,t,n,r,i){let a=Math.min(1,Math.hypot(t.x,t.z)),o=n*r/Math.max(1,Math.hypot(t.x,t.z)),s=e.x+o*(v(e.yaw)*t.z+_(e.yaw)*t.x),c=e.z+o*(-_(e.yaw)*t.z+v(e.yaw)*t.x);return i(s,e.z)&&(e.x=s),i(e.x,c)&&(e.z=c),a*r}function w(e,{far:t=420,shadow:n=42,color:r=10145503,light:i=2.72}={}){let{scene:a,models:o}=e,s=new c(16772558,i);return s.castShadow=!0,s.shadow.mapSize.set(1536,1536),Object.assign(s.shadow.camera,{left:-n,right:n,top:n,bottom:-n,near:.5,far:n*9}),s.shadow.camera.updateProjectionMatrix(),s.shadow.normalBias=n*67e-5,s.shadow.bias=-16e-5,a.add(s,s.target,new f(14807551,16764065,1.27)),a.fog=new u(r,1.55/t),o.clouds&&(a.background=a.environment=o.clouds,a.backgroundIntensity=.65,a.environmentIntensity=.32,a.backgroundRotation.y=.84),{track(e,t,r){s.position.set(e+n*1.6,t+n*2.2,r+n*.69),s.target.position.set(e,t,r)},dispose(){s.shadow.dispose()}}}function T(e,n,r,i,a,o,s=`y`,c=0){let l=p(e,r,i,a),u=n.clone(),f=new t().setFromObject(u,!0),m=f.getCenter(new d);return u.position.set(-m.x,-f.min.y,-m.z),l.add(u),l.scale.setScalar(o/f.getSize(new d)[s]),l.rotation.y=c,u.traverse(e=>{e.isMesh&&(e.castShadow=!0,e.receiveShadow=!0,e.material.map&&(e.material.map.anisotropy=4))}),l}function E(e,t,r,o,s,c,l,u=`#b3fbff`,d=`#091733`,f=0){let p=y(512,128,e=>{e.fillStyle=d,e.fillRect(0,0,512,128),e.fillStyle=e.strokeStyle=u,e.lineWidth=3,e.strokeRect(7,7,498,114),e.font=`bold 62px Arial`,e.textAlign=`center`,e.textBaseline=`middle`,e.shadowColor=u,e.shadowBlur=10,e.fillText(l,256,68,454)}),m=new i(new n(t,r),new a({map:p,side:2,toneMapped:!1}));return m.position.set(o,s,c),m.rotation.y=f,e.add(m),m}function D(e,t,n,r,o,c=`#ffd983`,l=1){let u=p(e,n,r,o),d=new a({color:c,toneMapped:!1}),f=new i(new s(.34),d);u.add(f);let h=new i(new m(.61,.024,6,44),d);return u.add(h),h.rotation.x=Math.PI/2,g(u,t,c,0,0,0,3,3,.66),u.scale.setScalar(l),u}function O(e,t,r=0){let a={value:0},o=new i(new n(t,t),new l({uniforms:{time:a,stretch:{value:t>3e3?.094:.74}},vertexShader:`varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,fragmentShader:`varying vec3 v;uniform float time,stretch;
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
   }`}));return o.rotation.x=-Math.PI/2,o.position.z=r,e.add(o),e=>{a.value=e}}function k(t,n,i,a,s=0){let c=n>3e3,{models:l,scene:u}=t,d=l.aerial_grass_rock,f=l.rocky_terrain_02,p=new r({roughness:.98,vertexColors:!0});p.onBeforeCompile=e=>{e.uniforms.leaf={value:l.brown_mud_leaves_01||d},e.uniforms.grass={value:d},e.uniforms.cliffs={value:f},e.vertexShader=`varying vec3 soil; varying vec3 tilt;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
soil=position;tilt=normal;`),e.fragmentShader=`varying vec3 soil; varying vec3 tilt; uniform sampler2D leaf; uniform sampler2D grass;uniform sampler2D cliffs;
`+e.fragmentShader.replace(`#include <color_fragment>`,`
    #include <color_fragment>
    vec2 p=soil.xz*${c?`.0027`:`.088`};
    vec3 turf=mix(texture2D(grass,p).rgb,texture2D(leaf,p*2.).rgb,.26+.18*sin(soil.x*.91))*1.33;
    vec3 stone=texture2D(cliffs,p*1.56+soil.y*${c?`.0021`:`.061`}).rgb;
    float slope=1.-smoothstep(.54,.91,tilt.y);
    vec3 land=mix(turf*vec3(.51,.87,.64),stone*1.26,slope);
    vec3 sand=vec3(.97,.82,.59)*(.42+stone);
    diffuseColor.rgb*=mix(sand,land,smoothstep(${c?`3.,21.`:`.95,2.9`},soil.y+stone.r));
   `)};let m=e(u,n,i,(e,t)=>a(e,t+s),(e,t,n)=>new o().setScalar(.91+.12*v(e*.13-t*.061+n)),p);return m.position.z=s,m}export{x as a,E as c,b as i,w as l,D as n,O as o,k as r,T as s,S as t,C as u};