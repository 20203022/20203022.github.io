import * as T from 'three'
import {group,random} from '../craft.js'
import {standard,mesh,texture,sin,cos,tau,PI,ring,rod,line,block,ell,join} from './tools.js'

// Brushed alloy, chipped enamel and a set of stencils wrapped onto the hull.
export function enamel(paint,alloy) {
  const seed=random(740)
  const wear=texture(1024,1024,(c,w,h)=>{
    c.fillStyle='#dedede';c.fillRect(0,0,w,h)
    for(let k=0;k<28000;k++){
      c.fillStyle=k%2?'#5a5a5a36':'#ffffff68'
      c.fillRect(seed()*w,seed()*h,seed()*12,.5+seed())
    }
    for(let k=0;k<450;k++){
      c.fillStyle='#47474763'
      c.fillRect(seed()*w,seed()*h,seed()*49,seed()*1.2)
    }
  })
  wear.colorSpace=T.NoColorSpace
  alloy.roughnessMap=wear;alloy.roughness=.49
  alloy.bumpMap=wear;alloy.bumpScale=.00054
  paint.roughness=.42;paint.roughnessMap=wear;paint.clearcoat=.46
  paint.bumpMap=wear;paint.bumpScale=.0012
  paint.color.setHex(0xffffff)
  paint.map=texture(2048,1024,(c,w,h)=>{
    c.fillStyle='#f7a119';c.fillRect(0,0,w,h)
    for(let i=0;i<12;i++){
      const x=i*w/12
      c.fillStyle='#5929188f';c.fillRect(x,0,2,h)
      c.fillStyle='#fedb67';c.fillRect(x+2,0,2,h)
      for(let j=0;j<42;j++){
        c.fillStyle='#663b20';c.fillRect(x+7,j*25,3,3)
      }
    }
    for(const y of [121,532,765,842]){
      c.fillStyle='#272f34';c.fillRect(0,y,w,4)
      c.fillStyle='#ffc478';c.fillRect(0,y-2,w,2)
    }
    c.fillStyle='#1b2428';c.fillRect(0,829,w,65)
    for(let j=0;j<80;j++){
      c.save();c.translate(j*26,829);c.transform(1,0,-.43,1,0,0)
      c.fillStyle='#ffc143';c.fillRect(0,0,11,64);c.restore()
    }
    for(const i of [2,8]){
      c.save()
      c.translate(i*w/12+25,261)
      c.fillStyle='#203340';c.fillRect(0,0,118,60)
      c.fillStyle='#fff0c4';c.font='bold 40px monospace';c.fillText('P-07',11,43)
      c.fillStyle='#221e1c';c.fillRect(0,69,119,4)
      for(let j=0;j<13;j++)c.fillRect(10*j,78,3,j%3?7:14)
      c.restore()
    }
    for(let i=0;i<17000;i++){
      const x=seed()*w,y=seed()*h
      c.fillStyle=i%5?'#562e0a25':'#fff39971'
      c.fillRect(x,y,1+seed()*6,seed()*2)
      if(x%(w/12)<5||Math.abs(y-534)<6||Math.abs(y-765)<6){
        c.fillStyle='#452f23aa';c.fillRect(x,y,3+seed()*5,seed()*3)
      }
    }
  })
}

export function cabin(g,materials,studio){
  const {seal,brass,titanium,trim,ice,white}=materials
  const inner=group(g)
  const pane=standard('#347c96',.15,.102,{transparent:true,opacity:.38,depthWrite:false,envMap:studio})
  const dome=mesh(g,new T.SphereGeometry(1,80,44,PI,PI),pane,0,.14,-1.424)
  dome.scale.set(1.108,1.014,1.211)
  dome.castShadow=false
  const bulk=standard('#152d36',.51,.55)
  rod(inner,bulk,[0,.02,-1.203],[0,.02,-1.25],1.103,1.103,64)
  for(const r of [.81,.88,.975])ring(inner,titanium,0,.05,-1.264,r,.018)
  for(let i=0;i<24;i++){
    const a=i*tau/24
    rod(inner,brass,[.915*sin(a),.05+.915*cos(a),-1.25],[.915*sin(a),.05+.915*cos(a),-1.29],.025,.025,6)
  }
  block(inner,seal,0,.134,-1.51,.666,1.253,.222,.102)
  block(inner,trim,0,.652,-1.61,.54,.256,.169,.07)
  for(let j=0;j<5;j++)block(inner,bulk,0,.421-j*.136,-1.624,.459,.116,.106,.036)
  for(const d of [-1,1]){
    line(inner,titanium,[[d*.44,-.31,-1.38],[d*.44,.65,-1.38],[d*.31,.844,-1.383],[0,.875,-1.382]],.032)
    for(let j=0;j<5;j++){
      const x=d*(.511+j*.051)
      line(inner,j%2?seal:brass,[[x,-.44,-1.345],[x,.26,-1.344],[d*.415,.73-j*.03,-1.382]],.018)
    }
    block(inner,seal,d*.562,-.074,-1.825,.501,.54,.341,.043).rotation.y=d*.31
    for(let j=0;j<5;j++){
      for(let k=0;k<4;k++)block(inner,(k+j)%4?ice:brass,d*(.415+k*.066),.106-j*.066,-2.022,.045,.024,.019)
    }
    rod(inner,trim,[d*.341,-.212,-1.735],[d*.312,.029,-1.878],.029)
    ell(inner,seal,d*.312,.063,-1.9,.074,.094,.074)
  }
  block(inner,trim,0,-.345,-1.966,1.031,.314,.305,.069)
  for(let j=-1;j<=1;j++){
    const x=j*.291
    ring(inner,white,x,-.31,-2.135,.107,.012)
    ring(inner,ice,x,-.31,-2.14,.084,.004)
    rod(inner,brass,[x,-.31,-2.149],[x+.064*sin(j*2),-.31+.064*cos(j*2),-2.149],.008)
  }
  for(const d of [-1,1]){
    line(inner,titanium,[[.84*d,.834,-1.102],[.959*d,.649,-.88],[1.041*d,.672,.322],[.832*d,.726,.849]],.021)
    for(let j=0;j<4;j++){
      const x=d*(1.078+j*.073)
      line(inner,j%2?seal:titanium,[[d*.661,.57,.983],[x,.56,.959],[d*1.55,.49,.733+j*.083],[d*1.588,.22,.497]],.021)
    }
  }
  join(inner)
}
