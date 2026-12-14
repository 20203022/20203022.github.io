import * as T from 'three'
import {group,glow} from '../craft.js'
import {PI,tau,sin,cos,signed,abs,exp,max,standard,lacquer,light,block,ell,rod,ring,line,surface,profile,lathe,join,finish} from './tools.js'

const wheelbase=1.47
function rim(g,d,m){
 const hub=group(g)
 // The radial section includes the sidewall bulge, shoulder and tread grooves.
 lathe(hub,m.rubber,'x',[[.293,-.178],[.38,-.178],[.415,-.155],[.433,-.122],[.433,-.074],[.418,-.068],[.433,-.062],[.433,-.021],[.418,-.015],[.433,-.009],[.433,.046],[.417,.052],[.433,.058],[.433,.129],[.419,.16],[.381,.178],[.295,.178],[.293,-.178]],64)
 ring(hub,m.dark,d*.176,0,0,.349,.005,'x')
 ring(hub,m.chrome,d*.174,0,0,.301,.017,'x',64)
 ring(hub,m.gold,d*.181,0,0,.319,.004,'x')
 rod(hub,m.steel,[d*.066,0,0],[d*.084,0,0],.259,.259,48)
 for(let i=0;i<32;i++){
  const a=i*tau/32
  rod(hub,m.ink,[d*.086,.21*sin(a),.21*cos(a)],[d*.089,.21*sin(a),.21*cos(a)],.01,.01,5)
 }
 for(let i=0;i<10;i++){
   const a=i*tau/10
   for(const off of [-.09,.09]){
    rod(hub,m.steel,[d*.146,.071*cos(a),.071*sin(a)],[d*.177,.298*cos(a+off),.298*sin(a+off)],.021,.011,5)
   }
   rod(hub,m.chrome,[d*.172,.069*cos(a),.069*sin(a)],[d*.186,.30*cos(a+.09),.30*sin(a+.09)],.006,.004,5)
 }
 rod(hub,m.dark,[.1*d,0,0],[.195*d,0,0],.107,.078,24)
 rod(hub,m.gold,[.195*d,0,0],[.2*d,0,0],.042,.042,16)
 for(let j=0;j<5;j++)ell(hub,m.chrome,d*.196,.062*sin(j*tau/5),.062*cos(j*tau/5),.011,.011,.011,8)
 block(g,m.gold,.113*d,.02,.194,.044,.225,.072,.015)
 join(hub)
 return hub
}
function materials(){
 const rubber=standard('#101014',.05,.76)
 const lacquerRed=lacquer('#d51918',.63)
 const glass=lacquer('#061223',.81);glass.roughness=.155
 const m={paint:lacquerRed,glass,rubber,ink:standard('#06060c',.13,.56),dark:standard('#141622',.48,.31),
  gold:standard('#eca12e',.58,.25),steel:standard('#444b5b',.81,.24),chrome:standard('#9ba8be',.86,.18),
  ruby:standard('#7c0315',.52,.21,{emissive:0x630006}),led:light('#ff1c39'),core:light('#ffb19d'),cool:light('#b9feff')}
 for(const mat of Object.values(m))mat.side=T.DoubleSide
 return m
}

export function coupe(scene,map){
 const g=group(scene),m=materials(),wheels=[]
 const shape=[
  [-2.45,.65,.33,.41],[-2.39,.91,.221,.547],[-2.15,1.063,.17,.715],
  [-1.52,1.093,.16,.84],[-1.02,1.043,.16,.81],[-.4,.995,.159,.784],
  [.25,1.014,.159,.79],[.89,1.097,.156,.87],[1.47,1.148,.179,.968],
  [1.94,1.142,.21,.924],[2.198,1.118,.238,.882],[2.304,1.05,.34,.799],[2.31,.97,.408,.7]
 ]
 // Arch openings are cut into the longitudinal surface, leaving the wheels exposed.
 surface(g,m.paint,100,152,(u,v)=>{
  let [z,w,lo,hi]=profile(shape,v)
  const a=tau*u,s=signed(sin(a),.55),x=w*signed(cos(a),.55)
  let y=lo+(hi-lo)*(1+s)/2
  const dz=abs(z)-wheelbase
  const shoulder=exp(-dz*dz*3.2)
  y+=shoulder*.158*exp(-((abs(x)-.851)**2)/.044)*max(s,0)
  const arch=Math.hypot(max(y-.423,0),dz)
  const amount=T.MathUtils.smoothstep(arch,.442,.59)
  w=T.MathUtils.lerp(.73,w,amount)
  return [w*signed(cos(a),.55),y,z]
 },true)
 const cabin=[[-1.26,.76,.77,.78],[-1.02,.815,.78,.91],[-.38,.707,.795,1.3],[-.19,.69,.81,1.352],[.32,.716,.85,1.38],[.66,.717,.865,1.335],[1.26,.772,.91,1.101],[1.8,.836,.948,.963]]
 surface(g,m.glass,44,42,(u,v)=>{
  const [z,w,y,high]=profile(cabin,v),a=PI*u
  return [w*signed(cos(a),.59),y+(high-y)*sin(a)**.6,z]
 },true)
 surface(g,m.paint,26,12,(u,v)=>{
  const x=(u*2-1)*.642,z=-.279+.959*v
  return [x,1.4-.055*((v-.56)*2)**2-.094*(x/.642)**4,z]
 },true)
 const roof=line.bind(null,g,m.paint)
 for(const d of [-1,1]){
  roof([[.851*d,.756,-1.17],[.716*d,1.041,-.72],[.63*d,1.275,-.28],[.649*d,1.313,.4],[.716*d,1.24,.871],[.849*d,.993,1.728]],.052)
  roof([[d*.88,.78,-1.28],[d*.91,.812,-.24],[d*.9,.893,.69],[d*.823,1.225,.828],[d*.69,1.318,.566]],.034)
  // Flying buttresses on either side of the engine cover.
  surface(g,m.paint,10,18,(u,v)=>{
    const z=.44+v*1.55
    const x=.627+.117*v+(.022+.247*v)*u
    const y=1.309-v*.39-u*(.025+.16*v)+.10*sin(v*PI)
    return [x*d,y,z]
  })
  for(const side of [-1,1]){
   const z=side*wheelbase
   const w=side===1?1.13:1.083
   const arc=Array.from({length:22},(_,j)=>{
    const a=-.18+j*(PI+.36)/21
    return [d*(w-.05*cos(a)**2),.43+.503*sin(a),z+.502*cos(a)]
   })
   surface(g,m.paint,48,10,(u,v)=>{
     const a=PI*u,k=sin(a)
     return [d*(w-.048*cos(a)**2-.227*v**2),.427+(.503+.109*v)*k-.041*v**3,z+(.502+.163*v)*cos(a)]
   })
   surface(g,m.ink,48,5,(u,v)=>{
     const a=PI*u
     return [d*(w-.023-v*.28),.41+.49*sin(a),z+.496*cos(a)]
   })
   line(g,m.paint,arc,.031,false,8,32)
   line(g,m.dark,arc.map(([x,y,z])=>[x,y-.025,z]),.014,false,6,25)
   const pivot=group(g,d*(side>0?.999:.961),.433,z)
   wheels.push({pivot,rim:rim(pivot,d,m),front:side===-1})
  }
  const panel=(a,b,mat)=>surface(g,mat,15,3,(u,v)=>{
    const p=profile(a,u),q=profile(b,u)
    return [d*(p[0]*(1-v)+q[0]*v),p[1]*(1-v)+q[1]*v,p[2]*(1-v)+q[2]*v]
  })
  panel([[1.05,.592,.57],[1.096,.65,.744],[1.12,.735,.907]],[[1.05,.579,.57],[1.112,.383,.797],[1.12,.358,.902]],m.ink)
  for(let j=0;j<3;j++)line(g,m.steel,[[1.112*d,.483+j*.057,.761-j*.018],[1.125*d,.478+j*.066,.887]],.007)
  line(g,m.dark,[[.989*d,.19,-1.06],[1.053*d,.152,.2],[1.119*d,.236,.989]],.059)
  line(g,m.chrome,[[.982*d,.183,-1.026],[1.104*d,.18,.894]],.008)
  line(g,m.ink,[[d*1.01,.765,-.93],[1.017*d,.525,-.797],[1.032*d,.234,-.625],[1.039*d,.243,.387],[1.048*d,.723,.617]],.009)
  block(g,m.dark,d*1.048,.728,.279,.03,.038,.219,.011)
  rod(g,m.ink,[d*.791,.83,-.671],[d*1.109,.96,-.552],.032)
  ell(g,m.paint,d*1.184,.972,-.591,.209,.078,.116)
  ell(g,m.glass,d*1.192,.967,-.529,.162,.057,.076)
  // Narrow headlamps and splitter.
  const head=[[.499*d,.54,-2.347],[.781*d,.604,-2.278],[.943*d,.687,-2.052],[.991*d,.764,-1.829]]
  line(g,m.ink,head,.061);line(g,m.cool,head.map(([x,y,z])=>[x,y+.035,z-.046]),.019)
  line(g,m.cool,head.map(([x,y,z])=>[x,y-.016,z-.06]),.011)
  line(g,m.dark,[[.32*d,.657,-2.243],[.487*d,.77,-1.77],[.596*d,.831,-1.14]],.013)
  block(g,m.ink,d*.778,.383,-2.315,.348,.152,.078,.036).rotation.y=-d*.46
  for(let j=0;j<3;j++)block(g,m.steel,d*.78,.338+.046*j,-2.365,.315,.015,.034,.007).rotation.y=-d*.46
  for(let j=0;j<7;j++)block(g,m.dark,d*(.052+j*.072),.348,-2.435,.019,.142,.054,.007).rotation.z=d*.23
  const lamp=block(g,m.cool,d*.75,.611,-2.336,.125,.023,.022,.011)
  lamp.rotation.y=-d*.59
  glow(g,map,'#8dedff',.84*d,.612,-2.41,.97,.35,.5)
  // Exhaust, diffuser, LED light guide and integrated ducktail.
  block(g,m.dark,d*.866,.51,2.26,.315,.565,.163,.05)
  const exhaust=.77*d
  rod(g,m.ink,[exhaust,.352,2.16],[exhaust,.352,2.426],.146,.134,36)
  ring(g,m.chrome,exhaust,.352,2.428,.136,.016)
  ring(g,m.ruby,exhaust,.352,2.43,.091,.004)
  for(let j=0;j<6;j++)block(g,m.dark,d*(.104+.09*j),.218,2.226,.038,.178,.455,.014).rotation.x=.25
  const tail=[[.167*d,.76,2.34],[.62*d,.751,2.35],[.965*d,.735,2.303],[1.115*d,.803,2.125],[1.123*d,.841,1.886]]
  line(g,m.ruby,tail,.069)
  for(const off of [.022,-.022]){
    const led=tail.map(([x,y,z])=>[x*1.042,y+off,z+.063])
    line(g,m.led,led,.018)
    if(off>0)line(g,m.core,led.map(([x,y,z])=>[x,y+.003,z+.017]),.006)
  }
  for(let j=0;j<13;j++)block(g,m.led,d*(.942-.026*j),.68,2.398,.012,.051,.011).rotation.z=.42*d
  glow(g,map,'#ff112b',.762*d,.749,2.445,1.46,.49,.93)
  block(g,m.dark,.615*d,.92,2.06,.064,.235,.263,.024).rotation.x=.48
  block(g,m.dark,1.152*d,1.062,2.113,.041,.164,.433,.019).rotation.x=-.23
 }
 block(g,m.ink,0,.145,.0,1.838,.121,4.416,.052)
 block(g,m.dark,0,.185,-2.216,2.022,.094,.394,.043)
 block(g,m.chrome,0,.179,-2.41,1.86,.017,.031)
 block(g,m.dark,0,.25,2.313,1.43,.088,.238,.021)
 block(g,m.gold,0,.727,-1.995,.064,.025,.08,.01).rotation.z=PI/4
 block(g,m.ink,0,.38,-2.382,1.51,.171,.097,.041)
 block(g,m.dark,0,.224,2.05,2.062,.112,.552,.046)
 block(g,m.ink,0,.581,2.306,2.116,.313,.105,.046)
 for(let k=0;k<7;k++)block(g,m.steel,0,.474+.031*k,2.36,1.908,.009,.012)
 block(g,m.dark,0,.515,2.377,.496,.19,.048,.022)
 block(g,m.chrome,0,.52,2.406,.451,.138,.012)
 for(let j=-3;j<=3;j++)block(g,m.ink,j*.046,.52,2.417,.024,.079,.01)
 for(let j=0;j<7;j++)block(g,m.dark,0,1.222-j*.046,.973+j*.133,1.305,.043,.096,.02).rotation.x=.23
 block(g,m.dark,0,1.064,2.112,2.323,.054,.287,.023).rotation.x=-.104
 block(g,m.ruby,0,1.079,2.254,2.2,.026,.026)
 block(g,m.gold,0,.757,2.365,.084,.081,.02).rotation.z=PI/4
 const plume=glow(g,map,'#4bccff',0,.112,1.822,3.8,.68,.46)
 join(g);finish(g,scene)
 return (s,i,dt)=>{
  g.position.set(s.x,0,s.z);g.rotation.set(.005*sin(s.pace*.25),-s.face,-s.steer*.022,'YXZ')
  for(const w of wheels){
    w.rim.rotation.x-=s.pace*dt/.433
    if(w.front)w.pivot.rotation.y=-s.steer*.39
  }
  plume.material.opacity=i.boost?.96:.4
  m.ruby.emissive.setHex(i.action||i.z<0?0xff0416:0x740204)
 }
}
