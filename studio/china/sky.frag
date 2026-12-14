#version 330
in vec2 uv;
out vec4 frag;
uniform vec3 fwd,rightDir,upDir,eye,fog,light,high;
uniform float sec,focal;
uniform int scene;
uniform sampler2D mirror;
uniform int water;
float hash(vec2 u){vec3 p=fract(vec3(u.xyx)*vec3(.103,.113,.097));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float fbm(vec2 q){
 return noise(q)*.5+noise(q*2.22)*.27+noise(q*4.54)*.14+noise(q*9.12)*.07;
}
void main(){
 vec2 pos=(uv-.5)*vec2(2.264,1.);
 vec3 dir=normalize(fwd*focal+pos.x*rightDir+pos.y*upDir);
 float angle=length(dir-light);
 bool night=scene==5||scene==6;
 vec3 c=mix(fog,high,pow(clamp(.045+dir.y*1.78,0.,1.),.73));
 float cloud=fbm(vec2(dir.x*5.+sec*.016,dir.y*14.)/(max(.0,dir.y)+.13));
 c=mix(c,high,cloud*.37);
 c+=smoothstep(.44,.81,cloud)*.16;
 c+=vec3(1.,.6,.18)*exp(-angle*5.)*(night?.25:.56);
 c+=vec3(1.,.63,.24)*(1.-smoothstep(.047,.049,angle))*(scene==6?.22:1.21);
 if(night)c+=step(.998,hash(floor(dir.xy*610.)))*.78;
 if(water==1&&dir.y<0.){
  vec2 p=eye.xz+dir.xz*eye.y/abs(dir.y);
  float n=fbm(p*vec2(.17,1.28)+vec2(sec*.32,sec*.72));
  vec2 delta=vec2(.009,.082)*(n-.5)*smoothstep(.0,.25,abs(dir.y));
  vec2 flutter=vec2(.00071,.0031)*smoothstep(.015,.17,abs(dir.y));
  vec3 r=.58*texture(mirror,uv+delta).rgb;
  r+=.21*(texture(mirror,uv+delta-flutter).rgb+texture(mirror,uv+delta+flutter).rgb);
  float ripple=noise(vec2(p.x*2.8,p.y*8.4+sec*.91));
  r+=vec3(.92,.74,.51)*smoothstep(.57,.87,ripple)*smoothstep(.51,.74,n)*.089;

  c=mix(r,night?vec3(.01,.042,.093):vec3(.092,.32,.32),.16+.48*abs(dir.y));
  float l=length(vec2(dir.x-light.x,.28*(-dir.y-light.y)));
  c+=vec3(1.,.76,.41)*smoothstep(.49,.68,n)*exp(-l*16.)*(night?.31:1.0);
  c+=vec3(.33,.54,.62)*smoothstep(.55,.75,n)*.22;
  c=mix(c,fog,1.-smoothstep(.0,.032,abs(dir.y)));
 }
 frag=vec4(c,1.);
}
