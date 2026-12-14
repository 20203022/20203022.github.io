import * as T from 'three'
import { group } from '../craft.js'
import { sin,cos,PI,tau,abs,min,max,standard,light,texture,block,ell,rod,ring,line,surface,profile,lathe,join,finish } from './tools.js'

export function silk(){
 return texture(512,640,(c,w,h)=>{
   const bg=c.createLinearGradient(0,0,0,h)
   bg.addColorStop(0,'#e32818');bg.addColorStop(.55,'#b9161b');bg.addColorStop(1,'#410f24')
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   c.strokeStyle='#faab672a';c.lineWidth=1
   for(let j=-10;j<12;j++)for(let k=-10;k<18;k++){
     c.beginPath();c.arc(j*62+(k%2)*31,k*41,36,PI,2*PI);c.stroke()
     c.beginPath();c.arc(j*62+(k%2)*31,k*41,27,PI,2*PI);c.stroke()
   }
   c.strokeStyle='#ffca67'
   for(const [pad,size] of [[9,8],[24,3]]){c.lineWidth=size;c.strokeRect(pad,pad,w-2*pad,h-2*pad)}
   c.save();c.translate(w/2,255)
   for(const r of [89,103,115]){
     c.lineWidth=r===103?7:3;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
   }
   c.fillStyle='#ffce76'
   for(let i=0;i<8;i++){
     c.rotate(PI/4);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-41,-36,21,-51,0,-84)
     c.bezierCurveTo(53,-38,2,-29,0,0);c.fill()
   }
   c.restore()
   for(let i=0;i<17;i++){
     const y=h-62-abs(i-8)*5
     c.strokeStyle='#ebb653';c.lineWidth=4;c.beginPath();c.moveTo(i*31,y);c.lineTo(i*31+16,y-24);c.lineTo(i*31+31,y);c.stroke()
   }
 })
}
function outfit(g,m,rows,fold=0){
 const cross=rows.map(([y,w,z,offset=0])=>[y,w,z,offset])
 const obj=surface(g,m,48,rows.length*3,(u,v)=>{
  const [y,w,d,b=0]=profile(cross,v),a=u*tau
  const s=1+fold*(.4+.6*v)*(sin(12*a+.9*v)+.48*sin(19*a-2*v))
  return [sin(a)*w*s,y,cos(a)*d*s+b]
 })
 return obj
}
function scarf(parent,m,d){
 const strips=21,cloth=surface(parent,m,3,strips,()=>[0,0,0])
 cloth.userData.dynamic=true;cloth.frustumCulled=false
 const attr=cloth.geometry.attributes.position
 return (t,force)=>{
   for(let i=0;i<=strips;i++)for(let j=0;j<=3;j++){
    const u=i/strips,k=j/3-.5
    const x=d*(.149+.259*u)+k*(.072+.012*u)+u*.055*sin(t*4-u*4+d)
    const y=1.59-u*(.86-.62*force)+u*.12*sin(t*5-u*7+d)+.029*k+.061*u**7*abs(k*2)
    attr.setXYZ(i*4+j,x,y,.181+u*(.56+force*.6)+k*.07*sin(7*u+t)+u*.034*cos(u*7-t*4))
   }
   attr.needsUpdate=true;cloth.geometry.computeVertexNormals()
 }
}
export function traveler(scene){
 const g=group(scene),body=group(g),legs=[],arms=[],tails=[]
 const ink=standard('#171320',.14,.57),leather=standard('#3b1e22',.13,.53)
 const bronze=standard('#a9611e',.66,.3),gold=standard('#ffb744',.59,.29)
 const silkRed=standard('#bd101c',0,.72,{side:T.DoubleSide}),wine=standard('#630e21',0,.8,{side:T.DoubleSide})
 const steel=standard('#252535',.48,.4),skin=standard('#c57e57',0,.68),hair=standard('#100e16',.04,.43),jade=standard('#1ba497',.52,.23)
 const straw=standard('#cd9246',.17,.61),bone=standard('#ffeabd',.26,.48)
 const coat=standard('#ffffff',0,.72,{map:silk(),side:T.DoubleSide})
 const rim=light('#ffd477')
 outfit(body,silkRed,[[1.6,.103,.09],[1.55,.261,.125],[1.49,.294,.173],[1.37,.254,.158],[1.1,.177,.123],[.94,.215,.151]],.029)
 outfit(body,wine,[[1.11,.188,.129],[.95,.23,.169],[.74,.335,.237,.017],[.47,.425,.325,.04]],.065)
 outfit(body,gold,[[.499,.424,.33,.04],[.47,.432,.338,.04]],.064)
 outfit(body,ink,[[1.169,.217,.145],[1.065,.214,.151],[1.025,.225,.153]])
 for(const y of [1.04,1.151])outfit(body,bronze,[[y,.221,.154],[y+.017,.221,.154]])
 block(body,gold,0,1.086,-.161,.125,.087,.024,.009)
 block(body,jade,0,1.086,-.176,.066,.053,.011,.005).rotation.z=PI/4
 for(const d of [-1,1]){
  line(body,gold,[[d*.19,1.539,-.089],[d*.142,1.461,-.165],[-d*.051,1.276,-.177],[-d*.154,1.155,-.105]],.014)
  for(let j=0;j<4;j++)ell(body,bronze,d*(.089+j*.036),1.085,-.159+j*.012,.009,.009,.012,9)
  const leg=group(g,d*.127,.949,0),calf=group(leg,0,-.442,0)
  legs.push([leg,calf])
  outfit(leg,ink,[[.03,.127,.125],[-.21,.122,.122],[-.39,.084,.081],[-.46,.072,.078]],.044)
  outfit(calf,leather,[[.041,.088,.086],[-.13,.095,.09],[-.32,.063,.065],[-.42,.073,.084]])
  for(let j=0;j<4;j++)ring(calf,j===0?gold:ink,0,-.043-j*.063,0,.091-j*.006,.011,'y',18)
  ell(calf,steel,0,-.044,-.074,.08,.131,.037)
  ell(calf,leather,0,-.414,-.049,.086,.079,.162)
  block(calf,ink,0,-.474,-.056,.175,.035,.308,.017)
  ell(calf,bronze,0,-.431,-.158,.074,.041,.059)
  const upper=group(body,d*.266,1.47,0),fore=group(upper,0,-.326,0)
  arms.push([upper,fore])
  outfit(upper,wine,[[.044,.074,.08],[0,.119,.116],[-.21,.107,.122],[-.35,.112,.131]],.045)
  for(let j=0;j<3;j++){
    ell(upper,j===1?bronze:steel,d*.025,.016-j*.036,0,.158-j*.01,.081,.175).rotation.z=-d*.33
  }
  ell(upper,gold,d*.14,.015,-.045,.031,.032,.031,13)
  outfit(fore,ink,[[.03,.095,.095],[-.12,.099,.095],[-.269,.064,.063]])
  for(let j=0;j<4;j++)ring(fore,j<2?bronze:gold,0,-.05-j*.06,0,.095-j*.008,.009,'y',18)
  ell(fore,leather,0,-.313,-.016,.063,.087,.055)
  for(let k=0;k<4;k++)ell(fore,leather,0,-.359,(k-2)*.022,.046,.054,.015,9)
  ell(fore,leather,-d*.052,-.312,-.044,.024,.057,.023)
  tails.push(scarf(body,d<0?wine:silkRed,d))
  join(upper);join(fore);join(leg);join(calf)
 }
 for(const d of [-1,1]){
  // Split sash and loops at the belt
  for(let j=0;j<3;j++)ell(body,gold,.198*d,1.073-j*.04,.077,.016,.018,.016,9)
  rod(body,leather,[d*.166,1.073,-.09],[d*.249,.735,-.149],.024,.016)
  ell(body,jade,d*.247,.74,-.147,.038,.049,.031)
  for(let j=0;j<7;j++)rod(body,wine,[d*.25,.717,-.144],[d*(.256+j*.013),.551,-.152-j*.009],.009,.004,5)
 }
 const head=group(body,0,1.729,-.014)
 ell(head,skin,0,0,0,.158,.204,.173)
 ell(head,hair,0,.03,.049,.18,.221,.174)
 ell(head,ink,0,-.093,-.093,.168,.092,.113)
 for(let i=-1;i<=1;i+=2){
   line(head,hair,[[i*.017,.018,-.169],[i*.073,.031,-.17],[i*.111,.034,-.138]],.008)
   ell(head,ink,.069*i,0,-.16,.037,.009,.012,12)
   ell(head,gold,i*.16,-.068,-.034,.015,.03,.015,12)
   line(head,hair,[[i*.114,.134,-.058],[i*.145,.01,-.11],[i*.167,-.118,-.085],[i*.194,-.216,.019]],.019)
 }
 for(let j=0;j<6;j++){
   const z=.203+.029*j,x=.019*sin(j*3)
   ell(body,hair,x,1.64-.074*j,z,.071-j*.005,.094,.065,16)
   line(body,leather,[[x-.04,1.65-.074*j,z+.036],[x,1.63-.074*j,z+.069],[x+.04,1.616-.074*j,z+.046]],.006)
 }
 ring(body,gold,.012,1.301,.336,.056,.009,'y',20)
 for(let j=0;j<9;j++){
   const d=j-4
   line(head,hair,[[d*.026,.147,-.075],[d*.028,.074,-.176],[d*.027+.017,.033+.009*sin(j),-.171]],.017)
 }
 for(const d of [-1,1]){
  ell(head,skin,.159*d,-.03,0,.034,.047,.028,14)
  ell(head,bone,.07*d,-.013,-.16,.033,.013,.012,16)
  ell(head,ink,.073*d,-.013,-.172,.014,.014,.011,15)
  line(head,hair,[[d*.036,.007,-.171],[d*.072,.014,-.165],[d*.11,.019,-.135]],.006)
  line(head,gold,[[d*.005,-.073,-.207],[d*.034,-.093,-.205],[d*.084,-.082,-.194],[d*.139,-.067,-.154]],.0028)
  ell(head,rim,.076*d,-.004,-.18,.004,.004,.004,10)
  line(head,bronze,[[d*.011,-.042,-.211],[d*.107,-.063,-.161],[d*.147,-.038,-.103]],.0045)
  line(body,bronze,[[.207*d,1.035,-.094],[.264*d,.81,-.124],[.334*d,.539,-.163]],.011)
  line(body,gold,[[.032*d,1.035,-.167],[.067*d,.83,-.211],[.116*d,.64,-.258],[.192*d,.494,-.278]],.007)
  for(let j=0;j<3;j++){
   const y=.94-.129*j,x=d*(.042+j*.016)
   block(body,bronze,x,y,-.19-.033*j,.042,.042,.012,.005).rotation.z=PI*.25
  }
 }
 const hat=group(head,0,.207,0);hat.rotation.x=-.042
 lathe(hat,leather,'y',[[0,-.136],[.56,-.147],[.593,-.137],[.45,-.06],[.168,.078],[.068,.13],[0,.143]])
 for(let j=0;j<28;j++){
   const r=.58-j*.0189
   ring(hat,j%5===0?bronze:straw,0,.176-r*.495,0,r,.011,'y',44)
 }
 function weave(){
   for(let i=0;i<56;i++){
    const a=i*tau/56
    rod(hat,bronze,[.086*sin(a),.143,.086*cos(a)],[.58*sin(a),-.104,.58*cos(a)],.004,.006,4)
   }
 }
 weave()
 ring(hat,ink,0,-.138,0,.591,.021,'y')
 ring(hat,gold,0,-.15,0,.599,.007,'y')
 ell(hat,bronze,0,.16,0,.069,.048,.069)
 ell(hat,jade,0,.207,0,.034,.037,.034)
 ring(body,wine,0,1.554,0,.191,.068,'y')
 for(const i of [-1,1]){
   line(head,leather,[[i*.29,.057,-.199],[i*.135,-.138,-.15],[0,-.19,-.122]],.007)
   line(hat,gold,[[i*.54,-.139,.22],[i*.45,-.243,.221],[i*.32,-.162,.379]],.004)
   ell(hat,jade,.453*i,-.247,.221,.017,.046,.019)
 }
 const cape=surface(body,coat,32,36,()=>[0,0,0])
 cape.userData.dynamic=true;cape.frustumCulled=false
 function wave(t,motion){
  const p=cape.geometry.attributes.position
  for(let j=0;j<=36;j++)for(let k=0;k<=32;k++){
   const v=j/36,u=k/16-1
   const curl=sin(15*u+v*.85+t*1.4)*(.017+.043*v)
   const x=u*(.296+.19*v)+.075*v*v*sin(2*t+v*2)
   const y=1.52-v*1.073-.047*u*u+.11*v*u*u+.049*v*sin(2*t+4*u)+motion*v*v*.21
   p.setXYZ(j*33+k,x,y,.212+.27*v-.11*u*u+curl+v*v*motion*.59+.078*v*sin(t*4-v*5))
  }
  p.needsUpdate=true;cape.geometry.computeVertexNormals()
 }
 const wing=group(g,0,2,0)
 for(const side of [-1,1]){
   for(let j=0;j<12;j++){
    const d=partWing(wing,j%2?bone:rim,side,j)
    d.rotation.y=side*.47
   }
   line(wing,gold,[[0,0,-.25],[side*1.34,.18,-.14],[side*2.87,.41,.44]],.044)
   rod(wing,leather,[side*.28,1.52-2,.09],[side*1.33,.17,-.11],.025)
 }
 function partWing(parent,m,d,j){
  return ell(parent,m,d*(.16+j*.225),j*.032,.32+j*.042,.191,.039,.692+.038*j,14)
 }
 join(wing);join(hat);join(head);join(body)
 finish(g,scene)
 return (s,f,t,gliding)=>{
   const speed=min(1,s.pace/6),air=abs(s.vy)>.3
   g.position.set(s.x,s.y+.017,s.z);g.rotation.y=-s.face
   body.position.y=.016*sin(t*2.6)+.04*abs(sin(f))*speed
   body.rotation.y=.11*sin(f)*speed
   head.rotation.y=-body.rotation.y*.82
   for(let j=0;j<2;j++){
     const a=f+j*PI
     legs[j][0].rotation.x=air?-.35+.31*j:sin(a)*speed*.69+.035
     legs[j][1].rotation.x=air?-.52:-.11-max(0,cos(a))*speed*.92
     arms[j][0].rotation.x=-sin(a)*speed*.62
     arms[j][1].rotation.x=.24+.61*speed
     arms[j][0].rotation.z=(j===1?1:-1)*(gliding?1.91:.169)
     tails[j](t,speed)
   }
   wave(t,speed);wing.visible=gliding;g.userData.gliding=gliding
 }
}
