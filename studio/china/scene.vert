#version 330
layout(location=0)in vec3 pos;
layout(location=1)in vec4 material;
uniform mat4 vp;
uniform float move;
uniform int scene;
uniform float sec;
out vec3 point;
out vec4 mat;
void main(){
 vec3 p=pos;
 if(material.w==6.)p.x+=-122.+move*310.;
 if(material.w==7.){
   p.y+=move*19.-10.;p.x+=sin(pos.z*1.24+move*2.)*.88+move*3.;
 }
 if(material.w==8.){
  p.x+=sec*4.;p.y+=sin(p.z*.5+sec)+sin(sec*6.+floor(p.z))*.45;
 }
 if(material.w==9.)p.x+=sec*1.13;
 if(material.w==4.)p.y*=.94;
 point=p;mat=material;
 gl_Position=vp*vec4(p,1.);
}
