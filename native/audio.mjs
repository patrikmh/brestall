// Run from the project root. Node 24 and ffmpeg, no third-party packages.
// node native/audio.mjs path.wav           every kind of engine, 12 s each
// node native/audio.mjs path.wav 244:3 850  only these, as model or model:trim
// node native/audio.mjs path.wav --solo 745 745:1 745:2 2026:2  five seconds each, no road
// node native/audio.mjs --loops            regenerate the HTMLAudio-only loops
import {writeFileSync} from 'node:fs'
import {Motor,loopFor,loopSpeed} from '../dist/motor.js'
import {Chassis} from '../dist/chassis.js'
import {Driveline,opening} from '../dist/driveline.js'
import {pedalRate} from '../dist/chassis.js'
import {variants as later} from '../dist/coachwork.js'
import {classicSpecs,modelName} from '../dist/classics.js'
import {nineties} from '../dist/nineties.js'
import {specification,charged} from '../dist/specifications.js'
import {surroundings} from '../dist/road-audio.js'
import {winterModels} from '../dist/winterModels.js'
import {trimLabel} from '../dist/menu.js'
import {recordings} from './sound/unpack.mjs'

const bodies={...later,...classicSpecs,...nineties,...winterModels},banks=recordings()
function wav(path,rate,channels,replace=false){
 const n=channels.length,bytes=channels[0].length*n*2
 const b=Buffer.alloc(44+bytes)
 b.write('RIFF',0);b.writeUInt32LE(36+bytes,4);b.write('WAVEfmt ',8)
 b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(n,22)
 b.writeUInt32LE(rate,24);b.writeUInt32LE(2*n*rate,28)
 b.writeUInt16LE(2*n,32);b.writeUInt16LE(16,34)
 b.write('data',36);b.writeUInt32LE(bytes,40)
 for(let i=0;i<channels[0].length;i++)for(let j=0;j<n;j++){
  const value=channels[j][i]
  if(!Number.isFinite(value)||Math.abs(value)>=1)throw Error('Invalid PCM')
  b.writeInt16LE(Math.round(32767*value),44+2*(n*i+j))
 }
 writeFileSync(path,b,{flag:replace?'w':'wx'})
}

// Two seconds are a whole number of turns at this speed, so the ends meet.
function fallback(model,trim){
 const rate=24000,n=2*rate,fade=2400
 const motor=new Motor(rate,banks),l=new Float32Array(n+fade)
 motor.set({model,trim,rpm:loopSpeed,throttle:charged(trim)?.49+.12*trim:.49,boost:charged(trim)?.64:0})
 motor.write(new Float32Array(rate));motor.write(l)
 for(let i=0;i<fade;i++){
  const f=.5-.5*Math.cos(Math.PI*i/fade)
  l[i]=l[i]*f+l[n+i]*(1-f)
 }
 wav('dist/art/'+loopFor(model,trim)+'.wav',rate,[l.subarray(0,n)],true)
}

// Start, a blip, a run through the gears, a lift, a slide on the handbrake and
// a stop. The same pedal for all of them, and the real chassis under it.
function demonstrate(path,list){
 const rate=48000,span=12*rate,size=rate/60,dt=1/120
 const out=[new Float32Array(list.length*span),new Float32Array(list.length*span)]
 for(const [index,[model,trim]] of list.entries()){
  const motor=new Motor(rate,banks),unit=new Driveline(model),c=new Chassis(model,bodies[model])
  const wheels=c.contacts.map(()=>({bank:0,powder:0}))
  c.reset(trim)
  let u=0,v=0,pedal=0,peak=0
  for(let offset=0;offset<span;offset+=size){
   const t=offset/rate
   const foot=t>=2.1&&t<2.36?.55:t>=3&&t<7.6||t>=8.7&&t<9.9?1:0,hand=t>=1&&t<2.9||t>=9.95&&t<10.3
   const braking=t>=10.7,gas=foot>0
   const turn=t<8.7?0:t<9.9?.4:t<10.6?-.5:0
   const surface=()=>t>4.6&&t<5.1?.1:.91
   for(let k=0;k<2;k++){
    pedal+=(opening(foot,c.cruise,model,trim)-pedal)*(1-Math.exp(-dt*pedalRate(gas)))
    c.rack(dt,turn,false,false,u)
    const mult=unit.step(dt,gas,hand&&!c.fwd||braking,c.rpm,pedal,trim)
    c.step(dt,u,v,0,0,0,1,surface,pedal,mult,trim,braking,hand,false,0)
    const a=dt*c.omega,dx=u+c.ax*dt,dy=v+c.ay*dt
    u=Math.cos(a)*dx-Math.sin(a)*dy;v=Math.sin(a)*dx+Math.cos(a)*dy
   }
   peak=Math.max(peak,c.rpm)
   motor.set({...surroundings(c,wheels,0,20,0),
    model,trim,session:1,ignition:offset===0,throttle:pedal*(1-c.tc),
    frontRPM:c.frontRPM,frontDrive:c.frontDrive,regen:c.regen,spin:c.spin,rpm:c.rpm,rpmLimit:c.engine.limit,gear:c.gear,
    boost:charged(trim,model)?unit.spool:0,pop:unit.takePop(),grip:c.grip,slip:c.slip,speed:Math.hypot(u,v),hand,brake:braking})
   const i=index*span+offset
   motor.write(out[0].subarray(i,i+size),out[1].subarray(i,i+size))
   for(let j=0;j<size;j++){
    const f=Math.min(1,(offset+j)/600,(span-offset-j)/(rate*.35))
    out[0][i+j]*=f;out[1][i+j]*=f
   }
  }
  console.log(`${String(index*12).padStart(3)} s  ${modelName(model)} ${trimLabel(model,trim)}, ${specification(model,trim).engine.code}, up to ${Math.round(peak)} rpm`)
 }
 wav(path,rate,out,true)
}
// Same dynamometer sweep for all cars. Keep the samples, virtual pipes
// and actual spool model, but mute wind, tyres and reflections so that
// the differences are audible. Absolute levels here are for comparison.
function solo(path,list){
 const rate=48000,stride=rate/120,span=rate*5
 const out=new Float32Array(span*list.length)
 for(const [index,[model,trim]] of list.entries()){
  const m=new Motor(rate,banks),unit=new Driveline(model)
  const spec=specification(model,trim),E=spec.engine
  const limit=E.electric?6800:Math.min(E.limit-300,5350)
  const floor=E.electric?0:E.idle
  let peak=0
  for(let offset=0;offset<span;offset+=stride){
   const t=offset/rate,rise=Math.min(1,Math.max(0,(t-.48)/2.86)),lift=Math.max(0,t-3.34)
   const throttle=t<.44||lift?0:Math.min(.94,(t-.44)*4)
   const rpm=floor+(limit-floor)*rise*Math.exp(-lift*(E.electric?.25:.63))
   const speed=E.electric?rpm*2*Math.PI*spec.rolling/(60*spec.final):0
   const boost=unit.step(1/120,throttle>0,false,rpm,throttle,trim)
   m.set({model,trim,rpm,gear:2,throttle,boost,speed,rpmLimit:E.limit,
    frontDrive:spec.frontBias??0,frontRPM:spec.awd?rpm:0,regen:E.electric&&lift?.72:0})
   for(let k=0;k<stride;k++){
    const i=offset+k,fade=Math.min(1,i/3200,(span-i)/(rate*.35))
    const y=m.engine.step(m.controls,m.rand(),m.rand())*fade
    out[span*index+i]=y
    peak=Math.max(peak,Math.abs(y))
   }
  }
  if(!(peak>.005))throw Error('Missing engine '+model)
  const scale=Math.min(E.electric?3:1.55,.88/peak)
  for(let k=index*span;k<(index+1)*span;k++)out[k]*=scale
  console.log(index*5,'s',modelName(model),trimLabel(model,trim),E.code)
 }
 wav(path,rate,[out],true)
}
const [arg,...options]=process.argv.slice(2)
const dry=options[0]==='--solo',rest=dry?options.slice(1):options
if(arg==='--loops')for(const [model,trim] of [[745,0],[745,1],[745,2],[144,0],[850,0],[244,3]])fallback(model,trim)
else if(arg?.endsWith('.wav'))(dry?solo:demonstrate)(arg,rest.length?rest.map(s=>s.split(':').map(Number)).map(([m,t=0])=>[m,t]):[[544,0],[144,0],[244,0],[244,3],[744,0],[940,0],[850,0],[745,1],[850,1],[245,2]])
else throw Error('Supply an output .wav filename or --loops')
