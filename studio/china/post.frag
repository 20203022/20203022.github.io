#version 330
in vec2 uv;
uniform sampler2D rawScene;
uniform float sec;
uniform int scene;
uniform vec2 resolution;
out vec4 frag;
void main(){
 vec3 c=texture(rawScene,uv).rgb;
 // Subpixel edge filter. Keep the fine horizontal lines in terraces and roofs.
 vec2 px=1./resolution;
 vec3 w=texture(rawScene,uv-vec2(px.x,0)).rgb;
 vec3 e=texture(rawScene,uv+vec2(px.x,0)).rgb;
 vec3 s=texture(rawScene,uv-vec2(0,px.y)).rgb;
 vec3 n=texture(rawScene,uv+vec2(0,px.y)).rgb;
 vec3 luma=vec3(.24,.65,.11);
 vec2 tangent=vec2(dot(n-s,luma),dot(w-e,luma));
 float edge=length(tangent);
 vec2 along=.88*px*tangent/(edge+.0001);
 vec3 samplePair=(texture(rawScene,uv-along).rgb+texture(rawScene,uv+along).rgb)*.5;
 c=mix(c+.12*(c-(w+e+s+n)*.25),samplePair,.49*smoothstep(.06,.35,edge));
 vec3 bloom=vec3(0.);
 for(int i=0;i<20;i++){
  float a=float(i)*2.4;
  vec2 d=vec2(sin(a),cos(a))*float(i+1)*1.44/resolution;
  bloom+=max(texture(rawScene,uv+d).rgb-.84,vec3(0.));
 }
 c+=bloom*(scene==5||scene==6?.073:.043);
 c=(c-.35)*1.13+.35;
 if(scene!=5&&scene!=6)c*=.925;
 c=max(c,vec3(0.));
 c=pow(c,vec3(.95,1.,.99));
 c*=1.02-.59*dot(uv-.5,uv-.5);
 float grain=fract(52.982*fract(dot(uv*resolution+sec,vec2(.06711,.005837))));
 c=mix(c,vec3(dot(c,luma)),.043);
 c+=vec3(.008,.013,.018)*(1.-smoothstep(.03,.46,dot(c,luma)));
 c+=.012*(grain-.5);
 frag=vec4(c,1.);
}
