// Web Audio only starts from an explicit press on the sound button.
export function soundscape(id){
 const ctx=new AudioContext()
 const master=ctx.createGain()
 master.gain.value=.0001;master.connect(ctx.destination)
 const engine=ctx.createOscillator(),harmonic=ctx.createOscillator(),filter=ctx.createBiquadFilter()
 const motor=ctx.createGain()
 engine.type=id==='neon'?'sawtooth':'sine'
 harmonic.type='sine'
 filter.type='lowpass';filter.frequency.value=id==='neon'?280:140
 motor.gain.value=.04
 for(const osc of [engine,harmonic]){
   osc.connect(filter);osc.start()
 }
 filter.connect(motor);motor.connect(master)
 const buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
 const samples=buffer.getChannelData(0)
 let noise=0
 for(let i=0;i<samples.length;i++){
    noise=noise*.984+(Math.random()-.5)*.083
    samples[i]=noise
 }
 const wind=ctx.createBufferSource(),band=ctx.createBiquadFilter(),air=ctx.createGain()
 wind.buffer=buffer;wind.loop=true
 band.type='bandpass';band.Q.value=.74
 air.gain.value=.3
 wind.connect(band);band.connect(air);air.connect(master);wind.start()
 function bell(f,when,volume,duration){
  const ping=ctx.createOscillator(),gain=ctx.createGain()
  ping.frequency.value=f
  gain.gain.setValueAtTime(.0001,when)
  gain.gain.exponentialRampToValueAtTime(volume,when+.024)
  gain.gain.exponentialRampToValueAtTime(.0001,when+duration)
  ping.connect(gain);gain.connect(master);ping.start(when);ping.stop(when+duration+.02)
 }
 let last=-1,on=true
 function update(speed,sec){
  if(!on)return
  const now=ctx.currentTime,v=Math.abs(speed)
  const f=id==='valley'?73:id==='neon'?39+v*3.01:50+v*1.4
  engine.frequency.setTargetAtTime(f,now,.12)
  harmonic.frequency.setTargetAtTime(f*2.015,now,.125)
  motor.gain.setTargetAtTime(id==='valley'?.004:id==='neon'?.054+v*.0015:.036,now,.1)
  filter.frequency.setTargetAtTime(f*3,now,.12)
  band.frequency.setTargetAtTime(id==='valley'?450+110*Math.sin(sec*.54)+v*22:id==='blue'?180:800+v*14,now,.3)
  if(id==='blue'&&Math.floor(sec/3)!==last){
    last=Math.floor(sec/3);bell(875,now,.045,1.3);bell(875,now+.31,.018,1.16)
  }
  if(id==='valley'&&Math.floor(sec/8)!==last){
    last=Math.floor(sec/8)
    bell(1318,now,.015,.4);bell(1568,now+.12,.02,.6)
  }
 }
 function enable(value){
  on=value
  const now=ctx.currentTime
  master.gain.cancelScheduledValues(now)
  master.gain.setTargetAtTime(value ? .68 : .0001,now,.04)
  if(value)ctx.resume().catch(()=>{})
 }
 return {enable,update,
  step(distance,weight){
    if(!on||distance>22)return
    const now=ctx.currentTime,source=ctx.createBufferSource(),low=ctx.createBiquadFilter(),gain=ctx.createGain()
    source.buffer=buffer
    source.playbackRate.value=1.33/weight
    low.type='lowpass';low.frequency.value=242/weight
    gain.gain.value=.001
    gain.gain.linearRampToValueAtTime(weight*1.6/(1+.075*distance*distance),now+.014)
    gain.gain.exponentialRampToValueAtTime(.0001,now+.24*weight)
    source.connect(low);low.connect(gain);gain.connect(master)
    source.start(now,Math.random()*2.3);source.stop(now+.39*weight)
    bell(94/weight,now,.072*weight/(1+.09*distance*distance),.145*weight)
  },
  cue(good){
    if(!on)return
    const now=ctx.currentTime
    const notes=good?[660,990,1320]:[310,186]
    notes.forEach((f,k)=>bell(f,now+.058*k,.068,.3))
  },
  chime(){
   if(on)[523.25,659.25,784,1046.5].forEach((f,k)=>bell(f,ctx.currentTime+k*.08,.078,.82))
 },close(){ctx.close().catch(()=>{})}}
}
