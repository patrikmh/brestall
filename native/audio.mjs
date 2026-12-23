// Run from the project root. Node 24, no third-party packages.
// node native/audio.mjs path.wav     3 x 15 s, direct output of the game mixer
// node native/audio.mjs --loops      regenerate the HTMLAudio-only loops
import {readFileSync,writeFileSync} from 'node:fs'
import {Motor} from '../dist/motor.js'
import {readBank,clip} from '../dist/redblock.js'
import {Chassis} from '../dist/chassis.js'
import {Driveline} from '../dist/driveline.js'
import {variants} from '../dist/coachwork.js'
import {surroundings} from '../dist/road-audio.js'

const raw=readFileSync('dist/art/vinter.pcm')
const bank=readBank(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
if(!bank)throw Error('Missing PCM bank')
const names=['motor','turbo','busbygge']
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

function fallback(trim){
 const rate=24000,n=2*rate,fade=2400
 const motor=new Motor(rate,bank),l=new Float32Array(n+fade)
 motor.set({trim,rpm:1620,throttle:.49+.12*trim,boost:trim?.64:0})
 motor.write(new Float32Array(rate));motor.write(l)
 for(let i=0;i<fade;i++){
  const f=.5-.5*Math.cos(Math.PI*i/fade)
  l[i]=l[i]*f+l[n+i]*(1-f)
 }
 wav('dist/art/'+names[trim]+'.wav',rate,[l.subarray(0,n)],true)
}

function demonstrate(path){
 const rate=48000,span=15*rate,size=rate/60,dt=1/120
 const out=[new Float32Array(3*span),new Float32Array(3*span)]
 for(let trim=0;trim<3;trim++){
  const motor=new Motor(rate,bank),unit=new Driveline(),c=new Chassis(745,variants[745])
  const wheels=c.contacts.map(()=>({bank:0,powder:0}))
  let u=0,v=0,pedal=0,pops=0,peak=0,spin=0
  for(let offset=0;offset<span;offset+=size){
   const t=offset/rate
   const gas=t>=1.55&&(t<6.65||t>=6.85&&t<9.3),hand=t>=9.54&&t<9.98
   const braking=t>=11.5&&t<14.4
   const turn=t<7.15?0:t<8.23?.63:t<9.15?-.53:t<9.89?-.71:t<10.5?.6:0
   const surface=()=>t>5.04&&t<7.96?.035:.91
   for(let j=0;j<4;j++){
    const tyre=wheels[j],entry=10.16+(j&1)*.21+(j>1?.26:0)
    tyre.powder=clip(1-Math.abs(t-entry)*2.46)
    tyre.bank=clip(tyre.powder*1.52-.58)
    c.contacts[j].bank=tyre.bank
   }
   const plough=wheels.reduce((sum,w)=>sum+.25*w.powder,0)
   for(let k=0;k<2;k++){
    pedal+=((gas?1:0)-pedal)*(1-Math.exp(-dt*(gas?22:33)))
    c.rack(dt,turn,false,false,u)
    const mult=unit.step(dt,gas,hand||braking,c.rpm,pedal,trim)
    c.step(dt,u,v,0,0,0,1,surface,pedal,mult,trim,braking,hand,false,plough)
    const a=dt*c.omega,dx=u+c.ax*dt,dy=v+c.ay*dt
    u=Math.cos(a)*dx-Math.sin(a)*dy;v=Math.sin(a)*dx+Math.cos(a)*dy
   }
   const pop=unit.takePop()
   if(pop)pops++
   peak=Math.max(peak,c.rpm);spin=Math.max(spin,c.spin)
   motor.set({...surroundings(c,wheels,0,-12-53*clip((t-4)/8),0),
    model:745,trim,session:1,ignition:offset===0,throttle:pedal,rpm:c.rpm,gear:c.gear,
    boost:unit.spool,pop,grip:c.grip,plough,heave:plough*.12,slip:c.slip,
    speed:Math.hypot(u,v),hand,brake:braking,high:t>=1.21,flash:t>1&&t<1.38?-1:0,storm:.12})
   const i=trim*span+offset
   motor.write(out[0].subarray(i,i+size),out[1].subarray(i,i+size))
   for(let j=0;j<size;j++){
    const f=Math.min(1,(offset+j)/600,(span-offset-j)/(rate*.35))
    out[0][i+j]*=f;out[1][i+j]*=f
   }
  }
  console.log(names[trim],Math.round(peak),'rpm,',spin.toFixed(2),'m/s slip,',pops,'afterfire')
 }
 wav(path,rate,out)
}
const arg=process.argv[2]
if(arg==='--loops')names.forEach((_,i)=>fallback(i))
else if(arg?.endsWith('.wav'))demonstrate(arg)
else throw Error('Supply an output .wav filename or --loops')
