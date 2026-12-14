#version 330
in vec3 point;
in vec4 mat;
uniform vec3 eye,fog,light,shadow;
uniform int scene;
uniform float reflection;
out vec4 frag;
float hash(vec2 u){vec3 p=fract(vec3(u.xyx)*vec3(.103,.113,.097));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
void main(){
 vec3 n=normalize(cross(dFdx(point),dFdy(point)));
 if(dot(n,eye-point)<0.)n=-n;
 vec2 q=point.xz+point.y*.38;
 int k=int(mat.w);
 float sun=max(0.,dot(n,normalize(light+vec3(.0,.7,.0))));
 float dist=length(point-eye);
 bool night=scene==5||scene==6;
 vec3 color=mat.rgb;
 vec3 gold=vec3(1.,.71,.33);
 float a=.0;
 if(k==1){
  float d=noise(q*.24)*.5+noise(q*1.41)*.33+noise(q*4.)*.17;
  float rock=clamp(.65-n.y+.2*sin(point.x*.98+noise(q*.2)),0.,.7);
  color=mix(color*(.25+d*1.29),vec3(.71,.66,.54)*(.12+d*.96),rock);
  if(scene==1)color=mix(color,vec3(.64,.3,.094),smoothstep(.53,.91,d)*.84);
  sun*=.68+noise(q*.11)*.36;
 }else if(k==2){
   vec2 tile=abs(n.y)>.65?point.xz:vec2(point.x+point.z,point.y*2.5);
   tile.x+=.5*mod(floor(tile.y),2.);
   color*=.77+hash(floor(tile))*.25;
   color*=.65+.35*smoothstep(0.,.073,min(fract(tile.x),fract(tile.y)));
 }else if(k==4){
   float f=noise(q*.18)*.32+noise(q*.027)*.68;
   color=mix(vec3(.89,.68,.31),vec3(.38,.63,.32),f);
   color=mix(vec3(.18,.21,.11),color,smoothstep(.32,.79,n.y));
   color*=.81+.19*noise(q*3.);
   a+=smoothstep(.74,1.,n.y)*.08;
 }else if(k==5){
   vec2 windows=vec2((point.x+point.z)*.85,point.y*.94);
   vec2 grid=fract(windows);
   vec2 aa=min(vec2(.34),fwidth(windows))*.47;
   vec2 pane=smoothstep(vec2(.1,.32)-aa,vec2(.1,.32)+aa,grid)*(1.-smoothstep(vec2(.94,.86)-aa,vec2(.94,.86)+aa,grid));
   float lit=step(.64,hash(floor(windows)))*pane.x*pane.y;
   lit*=.67+.38*hash(vec2(floor(point.y),floor(point.x*.09)));
   color=vec3(.035,.075,.156)+sun*.18+noise(vec2(floor(windows.x),.3))*.091;
   color+=vec3(.061,.091,.16)*pow(1.-abs(dot(normalize(eye-point),n)),3.);
   if(abs(n.y)<.1)color+=.081*vec3(.81,.92,1.)*(1.-smoothstep(.0,.056,grid.y));
   if(abs(n.y)<.1)color+=lit*mix(vec3(.19,.87,1.),vec3(1.,.55,.18),hash(floor(windows*.31)))*1.04;
 }else if(k==3||k==7)color*=1.69;
 if(k!=7&&k!=5&&k!=3){
  color*=night?.16+.24*sun:.37+.84*sun+max(n.y,0.)*.3;
  color+=shadow*(night?.27:.42)+a;
  if(scene==3)color+=gold*.19*sun;
  if(k==8)color*=.35;
 }
 float mist=1.-exp(-dist*(night?.0017:scene==1?.0039:.00445));
 if(k==4)mist*=.52;
 if(k==1)mist+=.16*exp(-max(0.,point.y)*.14);
 vec3 tint=mix(fog,shadow,clamp(point.y*.003,0.,.5));
 color=mix(color,tint,clamp(mist,0.,.96));
 if(k==4){
   float layer=point.y*.484;
   float level=floor(layer);float x=fract(layer);
   float band=smoothstep(.02,.18,x)*(1.-smoothstep(.88,.97,x));
   float grain=noise(point.xz*2.);
   vec3 edge=mix(vec3(.085,.14,.07),vec3(.63,.57,.12),smoothstep(.09,.16,x))*(.54+.46*grain);
   vec3 field=mix(vec3(.24,.46,.45),vec3(.85,.69,.3),noise(vec2(level*.21,.4)));
   field+=sun*sun*.2+.055*grain;
   color=mix(mix(edge,field,band),fog,clamp(mist-.13,0.,1.));
 }
 frag=vec4(color,1.);
}
