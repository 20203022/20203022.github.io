#version 330
// TONE 01. Distances in object space. X/Y form the speaker face.
uniform vec2 res;
uniform float t;
uniform int samples;
in vec2 uv;
out vec4 frag;
const float PI=3.14159265;
const vec3 amber=vec3(1.,.245,.046);
const vec3 silver=vec3(.85,.9,1.);
float gap, light, punch, roll, yaw, pitch, lift, spec, vib;
bool day;
mat2 rotate(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float sat(float a){return clamp(a,0.,1.);}
float gauss(float a) {return exp(-a*a);}
float hash(vec2 p) {vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec3 local(vec3 p) {
  p.y-=lift;p.xy=rotate(roll)*p.xy;p.yz=rotate(pitch)*p.yz;p.xz=rotate(yaw)*p.xz;return p;
}
float cylinder(vec2 p,float center,float radius,float halfHeight,float bevel){
 vec2 q=abs(vec2(p.x,p.y-center))-vec2(radius,halfHeight)+bevel;
 return min(max(q.x,q.y),0.)+length(max(q,0.))-bevel;
}
vec2 closer(vec2 a,float d,float mat){return d<a.x?vec2(d,mat):a;}
vec2 shape(vec3 p){
 vec2 q=vec2(length(p.xy),p.z);
 float g=gap;
 vec2 hit=vec2(cylinder(q,-.22-g,.985,.179,.094),1.);
 hit=closer(hit,cylinder(q,-.025-g,.956,.018,.009),3.);
 hit=closer(hit,cylinder(q,.052-g,.987,.056,.015),2.);
 hit=closer(hit,cylinder(q,.11-g,.922,.012,.008),9.);
 hit=closer(hit,cylinder(q,.156-.32*g,.962,.045,.023),3.);
 hit=closer(hit,cylinder(q,.215-.32*g,.877,.024,.014),8.);
 hit=closer(hit,cylinder(q,.253+.25*g,.935,.026,.017),1.);
 hit=closer(hit,cylinder(q,.284+.25*g,.879,.023,.015),4.);
 hit=closer(hit,length(q-vec2(.903,.287+.25*g))-.011,5.);
 // A machined rim around a subwoofer and suspension.
 hit=closer(hit,length(q-vec2(.792,.296+.25*g))-.049,6.);
 hit=closer(hit,cylinder(q,.31+.25*g+vib,.743,.036,.026),7.);
 hit=closer(hit,cylinder(q,.348+.25*g+vib,.243,.014,.01),3.);
 hit=closer(hit,cylinder(q,.376+.92*g,.219,.027,.022),2.);
 hit=closer(hit,cylinder(q,.403+.92*g,.188,.009,.008),8.);
 hit=closer(hit,length(q-vec2(.204,.396+.92*g))-.004,5.);
 return hit;
}
vec3 normalAt(vec3 p){
 vec2 e=vec2(.00045,0.);
 return normalize(vec3(shape(p+e.xyy).x-shape(p-e.xyy).x,shape(p+e.yxy).x-shape(p-e.yxy).x,shape(p+e.yyx).x-shape(p-e.yyx).x));
}
vec3 studio(vec3 r){
 float a=atan(r.z,r.x)+spec;
 float x=sin(a);
 return (vec3(.04,.045,.053)+vec3(.86,.92,1.)*(gauss((x+.52)*7.)*.85+gauss((x+.22)*30.)*.58)
   +vec3(1.,.77,.55)*(gauss((x-.61)*4.)*.54+gauss((x-.86)*45.)*1.8)
   +silver*gauss((r.y-.64)*9.)*.98+gauss((r.y+.48)*16.)*.25)*(.8+.2*r.y);
}
vec3 metal(vec3 p,vec3 ray,int mat){
 vec3 n=normalAt(p);float r=length(p.xy);
 vec2 dir=p.xy/max(.00001,r);float a=atan(dir.y,dir.x);
 float z=p.z;
 float ang=a+spec;
 float brushing=sin(ang*2.+r*.4)*.5+.5;
 float groove=sin(r*920.)*.035+sin(r*1234.)*.018;
 float grainLine=hash(vec2(floor(r*1016.),floor(a*3.)))-.5;
 if(mat==3||mat==8){
   n=normalize(n+vec3(dir,0.)*(.32*groove+.031*grainLine));
 }
 float grit=hash(floor(vec2(a*230.,z*1040.)))-.5;
 vec3 albedo=vec3(.14,.156,.176);
 float refl=.36,rough=.5;
 if(mat==1){albedo=day?vec3(.64,.64,.61):vec3(.095,.11,.124);refl=day?.44:.265;}
 if(mat==2){
   float f=sin(280.*a);
   n=normalize(n+vec3(-dir.y,dir.x,0)*f*.32*(1.-abs(n.z)));
   albedo=vec3(.3,.315,.33)*(.84+.16*f);refl=.54;
 }
 if(mat==3){albedo=vec3(.65,.34,.115);refl=.67;}
 if(mat==4||mat==6){albedo=vec3(.042,.05,.055);refl=.084;}
 if(mat==5)return amber*(1.1+punch*1.65)+vec3(.4,.19,.045);
 if(mat==7){
   vec2 cell=p.xy*57.;
   cell.x+=.5*mod(floor(cell.y),2.);
   vec2 k=fract(cell)-.5;
   float hole=smoothstep(.218,.36,length(k));
   float grain=1.+.08*sin(a*69.+r*17.);
   float displacement=sin(r*76.-t*12.)*.08*punch;
   n=normalize(n+vec3(-k,0)*hole*(1.-hole)*2.4+vec3(dir,0)*displacement);
   albedo=(day?vec3(.27,.255,.23):vec3(.092,.104,.13))*mix(.04,1.,hole)*grain;
   float lip=smoothstep(.235,.291,length(k))*(1.-smoothstep(.294,.376,length(k)));
   albedo+=lip*vec3(.024,.032,.046)*(.5-.5*k.y);
   refl=.14*hole+lip*.124;rough=hole;
 }
 if(mat==9){
   float coil=smoothstep(.48,.5,r)*(1.-smoothstep(.89,.91,r));
   float slots=smoothstep(.1,.28,cos(24.*a));
   albedo=mix(vec3(.075),vec3(.55,.204,.035)*(.68+.26*sin(254.*r)),coil*slots);
   float bands=pow(.5+.5*cos(342.*r),8.);
   albedo=mix(albedo,vec3(.98,.44,.17),.26*bands*coil*slots);
   refl=.13+coil*.21*slots;
   if(r<.26||abs(r-.36)<.02)albedo=vec3(.54,.30,.15);
 }
 if(mat==8){albedo=vec3(.54,.53,.5)*(.3+.9*pow(brushing,2.)+groove*2.);refl=.32;}
 vec3 view=-ray;
 float F=pow(1.-sat(dot(view,n)),3.);
 float top=sat(dot(n,normalize(vec3(.4,-.8,.56))));
 float left=sat(dot(n,normalize(vec3(-.65,.9,.2))));
 vec3 bounce=studio(reflect(ray,n));
 vec3 base=albedo*(.13+.86*left+.36*top+(day?1.:0.)*.3);
 vec3 color=base+bounce*refl*(.35+F*.75)*(mat==3?vec3(1.,.57,.28):silver);
 color*=1.+.12*grit*(mat==1?1.:.4);
 if(mat==7){
   color*=.32+.68*(1.-smoothstep(.675,.75,r));
   color+=vec3(1.,.18,.024)*pow(sat(sin(r*33.-t*6.)),14.)*rough*punch*.37;
 }
 if(mat==2&&r>.8)color+=amber*.34*gauss((r-.97)*46.)*punch;
 if(mat==6||mat==4)color+=amber*.3*gauss((r-.896)*43.);
 color+=F*vec3(.032,.057,.09);
 return color;
}
vec3 sampleScene(vec2 xy,float time) {
 vec2 q=(xy-.5)*vec2(res.x/res.y,1.);
 float u=time/5.;
 float spin=t*.24;
 float size=2.7;
 vec2 offset=vec2(0.);
 float floorY=-1.06;
 yaw=-.58;pitch=-.27;roll=.28;gap=0.;lift=.0;light=1.;spec=.4+spin;
 day=false;
 float beat=fract(time*1.6);
 punch=exp(-beat*6.)*.85;
 if(time<5.){
   // Eclipse: grazing reflections across the crown
   float f=u;
   size=1.32+.46*f;offset=vec2(-.52+.12*f,.65);
   yaw=-.94+.55*f;pitch=-.54;roll=.14;
   light=smoothstep(.2,4.7,time)*.68+.065;
   spec=1.8+time*.42;
 }else if(time<10.){
   float f=u-1.;
   size=.8+.27*f;offset=vec2(.54-.55*f,.39+.35*f);
   yaw=.83-.9*f;pitch=.35;roll=-.09-time*.15;
   spec=1.+2.*f;
 }else if(time<15.){
   float f=u-2.;day=true;
   yaw=-1.34+.44*f;pitch=-.27+.18*f;roll=.28-.58*f;
   gap=1.23*(smoothstep(.0,.6,f))+.16;
   size=2.78+f*.49;
   spec=.46+f*2.;
 }else if(time<18.75){
   float f=(time-15.)/3.75;
   yaw=.46*(1.-f);pitch=-.12;roll=t*.25;
   size=2.58-.41*f-1.91*pow(f,6.);
   spec=-2.+time*.25;
   punch+=.22;
 }else if(time<23.75){
   // A polar sound field in a black studio
   float k=time-18.75;vec3 col=vec3(.004,.005,.008);
   vec2 st=q;st.y*=1.1;
   float theta=atan(st.y,st.x),r=length(st);
   for(int i=0;i<22;i++){
     float j=float(i)/21.;
     float d=abs(r-(.12+j*.25+.047*sin(theta*4.+3.*j+k*1.55)+.025*cos(7.*theta+k*2.+j*6.)+.03*punch));
     col+=mix(vec3(.5,.06,.014),vec3(1.,.73,.36),j)*.54*exp(-d*630.);
   }
   return col+.12*amber*gauss((r-.28)*5.);
 }else if(time<26.25){
   day=true;
   float f=(time-23.75)/2.5;
   yaw=-1.73+f*1.62;pitch=-.24;roll=.15;
   gap=1.25*(1.-smoothstep(.1,.79,f));
   size=3.4-1.23*f;
 }else{
   float f=(time-26.25)/3.75;
   yaw=-.7+.22*f;pitch=-.16;roll=.06;
   size=2.81+.32*f;offset=vec2(-1.13,.0);
   floorY=-1.012;
   spec=1.6+f*.6;
 }
 vib=.012*punch*sin(t*31.);
 vec3 origin=vec3(offset,6.);
 vec3 rd=normalize(vec3(q*size,-6.));
 vec3 ro=local(origin);
 vec3 ray=normalize(local(rd+origin)-ro);
 vec3 bg=day?mix(vec3(.43,.39,.34),vec3(1.16,1.12,1.03),sat(.72+q.y*.8+q.x*.38)):vec3(.003,.004,.007)+vec3(.074,.077,.093)*gauss(length((q-vec2(.36,.33))*1.58));
 if(time>26.25) {
   float dist=offset.y+q.y*size-floorY;
   bg+=vec3(.095,.094,.09)*gauss(dist*3.)*gauss((q.x-.36)*2.7);
   bg*=1.-.93*gauss(dist*16.)*gauss((q.x-.36)*5.);
   bg+=amber*.075*gauss((dist+.07)*8.)*gauss((q.x-.39)*17.);
 }
 float tr=2.75,glow=0.;vec2 info;vec3 pos;
 for(int i=0;i<80;i++){
   pos=ro+ray*tr;
   info=shape(pos);
   float ring=length(vec2(length(pos.xy)-.903,pos.z-.287-.25*gap));
   glow=max(glow,.018/(.018+ring*ring*75.));
   if(info.x<.00036||tr>9.5)break;
   tr+=info.x*.91;
 }
 vec3 color=bg;
 if(tr<9.5&&info.x<.00036){
   color=metal(pos,ray,int(info.y));
   float ao=0.;
   vec3 n=normalAt(pos);
   for(int i=1;i<4;i++){
    float d=float(i)*.053;
    ao+=max(0.,d-shape(pos+n*d).x);
   }
   color*=1.-sat(ao*2.3)*.76;
 }
 color+=amber*glow*(.12+.13*punch);
 return color*light;
}
void main(){
 vec3 col=vec3(0.);
 for(int i=0;i<samples;i++){
   vec2 jitter=vec2(fract(float(i)*.75488),fract(float(i)*.56984))-.5;
   col+=sampleScene(uv+jitter/res,t);
 }
 col/=float(samples);
 col=pow(clamp((col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),0.,1.),vec3(.4545));
 col*=1.-.44*dot(uv-.5,uv-.5);
 col+=.009*(hash(gl_FragCoord.xy+fract(t)*20.)-.5);
 col*=smoothstep(0.,1.,t)*(1.-smoothstep(29.42,30.,t));
 frag=vec4(col,1.);
}
