import * as T from 'three'
import {texture,line,block,standard,join} from './tools.js'
import {group,glow,shadowDisc} from '../craft.js'

function place(scene,height,rotation) {
  const g=group(scene),model=scene.userData.asset
  model.rotation.y=rotation
  const bounds=new T.Box3().setFromObject(model,true)
  const scale=height/(bounds.max.y-bounds.min.y)
  model.scale.setScalar(scale)
  const p=bounds.getCenter(new T.Vector3())
  p.y=bounds.min.y
  model.position.copy(p.multiplyScalar(-scale))
  g.add(model)
  g.userData.hero=true
  g.userData.detailed=true
  g.userData.ground=0
  return {g,model}
}

export function grandTourer(scene,map){
  const {g,model}=place(scene,1.312,Math.PI)
  const wheels=[],lamps=[]
  model.traverse(o=>{
    if(!o.isMesh)return
    const m=o.material
    m.envMapIntensity=.46
    if(m.name==='Glass'){
      m.transparent=true;m.opacity=.64;m.depthWrite=false
      m.color.setHex(0x151d30);m.roughness=.1;m.metalness=.34
      m.side=T.FrontSide
      o.castShadow=false
    }
    if(m.name==='Paint 1 Carmine'){
      m.color.setHex(0xb50f1b);m.metalness=.72;m.roughness=.29
      m.clearcoat=1;m.clearcoatRoughness=.082
      m.normalScale.setScalar(.035)
    }
    if(m.name==='Paint 2 Carmine'){m.color.setHex(0x191c23);m.roughness=.27}
    if(m.name==='Brakelight'){m.emissive.setHex(0xfd0520);lamps.push(m)}
    if(m.name==='Headlight'){m.emissive.setHex(0xc4eeff);m.emissiveIntensity=2}
    if(m.name==='Brake')m.color.setHex(0xff9227)
  })
  // Keep steering and suspension fixed relative to the chassis. Only tire, disc
  // and rim turn on the spindle. The source scene's local vertical axis is Z.
  for(const axle of ['Front','Rear'])for(const side of ['L','R']){
    const joint=model.getObjectByName('Wheel'+axle+side)
    const hub=new T.Group()
    for(const c of joint.children.slice())if(!c.name.includes('BrakePad'))hub.add(c)
    joint.add(hub)
    wheels.push({joint,hub,base:joint.quaternion.clone(),front:axle==='Front'})
  }
  rearLighting(model,lamps)
  const contact=shadowDisc(g,map,4.95,8.3)
  contact.position.y=.016
  contact.material.color.setHex(0x020209)
  contact.material.opacity=.97
  const zAxis=new T.Vector3(0,0,1)
  const under=glow(g,map,'#ef0b47',0,.18,1.97,2.55,.38,.34)
  return (s,i,dt)=>{
    g.position.set(s.x,0,s.z);g.rotation.set((s.pitch||0)+.003*Math.sin(s.pace*.25),-s.face,-(s.roll||s.steer*.018),'YXZ')
    for(const w of wheels){
      w.hub.rotation.x+=s.pace*dt/.39
      if(w.front)w.joint.quaternion.setFromAxisAngle(zAxis,-s.steer*.39).multiply(w.base)
    }
    const brake=i.action||i.z<0
    under.material.opacity=brake?.86:.26
    for(const m of lamps)m.emissiveIntensity=brake?6:1.9
  }
}

function rearLighting(model,lights) {
  const mount=group(model)
  mount.rotation.y=Math.PI
  const trim=standard('#151822',.58,.21)
  const running=standard('#870016',.21,.22,{emissive:0xff0419,emissiveIntensity:2})
  const strip=standard('#d40816',.1,.18,{emissive:0xff1739,emissiveIntensity:2})
  lights.push(strip,running)
  const edge=x=>1.926-.056*x*x-.079*x**4
  for(const side of [-1,1]){
    const path=(lift,z)=>Array.from({length:16},(_,j)=>{
      const u=j/15,x=.021+u*.956
      return [x*side,.67+.037*u**4+lift,edge(x)+z-.017*u**4]
    })
    line(mount,trim,path(0,.002),.031,false,8,32)
    line(mount,running,path(0,.027),.012,false,7,32)
    for(let j=0;j<14;j++){
      const x=.564+.029*j
      block(mount,trim,x*side,.579,edge(x)+.007,.031,.093,.035,.006).rotation.z=-.31*side
      block(mount,strip,x*side,.586,edge(x)+.034,.012,.058,.008).rotation.z=-.31*side
    }
    for(let n=0;n<5;n++)block(mount,trim,side*(.29+n*.092),.183,1.861,.023,.119,.202,.009).rotation.x=.18
  }
  const plate=texture(512,128,(c,w,h)=>{
    c.fillStyle='#11151a';c.fillRect(0,0,w,h)
    c.strokeStyle='#b3ac8f';c.lineWidth=3;c.strokeRect(4,4,w-8,h-8)
    c.textAlign='center';c.fillStyle='#fcf5d7';c.font='600 78px monospace';c.fillText('YF · 08',256,90)
  })
  const label=new T.MeshBasicMaterial({map:plate})
  block(mount,trim,0,.315,1.91,.414,.141,.035,.014)
  block(mount,label,0,.315,1.932,.381,.107,.002)
  join(mount)
}
