import {DIESEL} from './specifications.js'
// What each car stands on: springs, anti-roll bars, dampers, brakes, tyres and
// differential. Everything that chassis.js needs to know about how a car leans,
// turns in, brakes and lets go is worked out from here.
// Sources, and which figures are estimates: docs/chassin.md.
//
// front, rear   rate at the wheel, N/mm
// bars          anti-roll bars front and rear, mm. 0 is none
// damp          share of critical damping
// wall          height of the tyre's sidewall, m. A tall one answers later
// hold          how well the axle is kept from winding up and hopping, 0 to 1
// cg            height of the centre of gravity, m
// brakes        drum, disc, vented, abs
// lock          differential: 0 open, .5 limited slip, 1 welded
// low           how far the car is lowered, m
const pv={front:17,rear:17,bars:[16,0],damp:.42,wall:.135,hold:.28,cg:.55,brakes:'drum',lock:0,low:0}
const early={front:18,rear:17,bars:[18,0],damp:.45,wall:.135,hold:.10,cg:.526,brakes:'disc',lock:0,low:0}
const two={front:17.5,rear:18.7,bars:[20,0],damp:.50,wall:.130,hold:.55,cg:.518,brakes:'disc',lock:0,low:0}
const seven={front:21.7,rear:24.2,bars:[22,16],damp:.58,wall:.120,hold:.95,cg:.506,brakes:'vented',lock:0,low:0}
const nine={...seven,front:22.4,bars:[23,16],damp:.60,wall:.127,hold:.85,brakes:'abs'}
const eight={front:24,rear:22,bars:[20,19.5],damp:.68,wall:.117,hold:.45,cg:.506,brakes:'abs',lock:0,low:0}
// Effective wheel rates rather than spring part numbers. An independent rear
// suspension carries the body through a wider lever than a coil-sprung live
// axle. The GLT has a De Dion tube, the Ascona a live axle.
const independent={...seven,independent:true,hold:.86}
const original={
 1036:{...independent,front:24,rear:25,bars:[24,15],damp:.69,wall:.123,cg:.488,brakes:'abs'},
 1089:{...independent,front:18.5,rear:20,bars:[23,12],damp:.53,wall:.120,cg:.514,hold:.58},
 360:{...two,front:19,rear:21,bars:[21,0],damp:.57,wall:.114,cg:.489,hold:.56},
 1201:{...independent,front:18.5,rear:19.8,bars:[22,13],damp:.59,wall:.120,cg:.506,brakes:'disc'},
 1300:{...independent,front:27,rear:29,bars:[26,18],damp:.66,wall:.133,cg:.50,brakes:'abs',lock:.45},
 1079:{...early,front:16.5,rear:18.5,bars:[19,13],damp:.46,wall:.130,cg:.501,hold:.25},
 2026:{...independent,front:36,rear:39,bars:[27,20],damp:.76,wall:.129,cg:.477,hold:1,brakes:'abs'},
 1083:{...independent,front:18,rear:19,bars:[21,0],damp:.47,wall:.137,cg:.533,brakes:'disc',hold:.57},
 960:{...independent,front:23,rear:24.5,bars:[23,16],damp:.62,wall:.127,cg:.52,brakes:'abs'},
 544:pv,
 144:early,145:{...early,rear:24,hold:.05,cg:.54},
 244:two,245:{...two,rear:27.1,wall:.140,cg:.532},
 744:seven,745:{...seven,front:22.4,rear:30.5,cg:.52},
 940:nine,945:{...nine,rear:30.5,cg:.52},
 850:eight,855:{...eight,rear:26,cg:.52}
}
// The turbo cars from the factory had stiffer bars and lower tyres. A home-made
// turbo on an older car comes with what people fitted at the time: the heavy
// front springs and the two thick bars from a 240 Turbo, or their like.
const factory={bars:[23,19],damp:.66,wall:.117,lock:.5}
const sport={bars:[21,20],damp:.76,wall:.102,lock:.15,low:.01}
const gt={front:20.3,bars:[23,21],damp:.66,wall:.117,brakes:'vented',lock:.5,low:.015}
// Uprated springs and anti-roll bars for the fictional conversions.
const kit=(id,bars)=>({...factory,bars,front:original[id].front*1.16,rear:original[id].rear*1.18,
 damp:.73,low:.017,wall:Math.min(.117,original[id].wall)})
const turbo={
 1036:kit(1036,[26,18]),1089:kit(1089,[24,16]),360:kit(360,[23,15]),1201:kit(1201,[24,16]),
 1300:kit(1300,[28,20]),1079:kit(1079,[21,16]),1083:kit(1083,[24,16]),960:kit(960,[25,19]),
 544:{front:20,rear:19,bars:[19,0],damp:.60,wall:.120,brakes:'disc',lock:.5,low:.015},
 144:{front:20.3,rear:18.7,bars:[21,16],damp:.62,wall:.120,lock:.5,low:.015},
 145:{front:20.3,rear:25.5,bars:[21,16],damp:.62,wall:.120,lock:.5,low:.015},
 244:gt,245:gt,744:factory,745:factory,
 940:{...factory,bars:[23,21]},945:{...factory,bars:[23,21]},
 850:sport,855:sport
}
// Busbygge: cut springs, hard dampers and a welded differential. A cut spring
// is a stiffer one, and the shortest cut is made at the back. The old cars get
// the discs from the turbo kit. On the front-drive cars it is the back that is
// made hard, so that it steps out when the handbrake asks for it.
function build(model){
 const car={...original[model],...turbo[model]}
 const fwd=model===850||model===855
 return {...car,front:car.front*(fwd?1.25:1.6),rear:car.rear*(fwd?1.75:1.4),damp:.86,
  bars:fwd?[20,23]:car.bars,wall:Math.min(car.wall,.117),hold:Math.min(1,car.hold+(fwd?0:.2)),low:.045,lock:fwd?.5:1}
}
// The six of the diesel asks for the heavy front springs.
const heavy={front:20.3,bars:[21,0]}
export function suspension(model,trim=0){
 const car=original[model]
 if(model===2026){
  if(trim===2)return {...car,front:47,rear:54,bars:[30,25],low:.016,damp:.88,wall:.089}
  if(trim===1)return {...car,front:39,rear:41,bars:[28,21],wall:.115}
  return car
 }
 if(trim===DIESEL)return {...car,...heavy}
 return trim===2?build(model):trim===1?{...car,...turbo[model]}:car
}

const clip=(v,l,h)=>Math.max(l,Math.min(h,v))
// Pads and shoes: hold on snow, how much of the front tyres a full pedal takes
// (what is left over still steers), and how fast the pressure comes, per second.
const pads={
 drum:{force:.91,front:.975,rate:9},
 disc:{force:.985,front:.955,rate:17},
 vented:{force:1.09,front:.945,rate:24},
 abs:{force:1.19,front:.885,rate:28}
}
// From steel and rubber to behaviour. mass, share and body come from the car.
export function behaviour(model,trim,{mass,share,base,frontTrack,rearTrack,yaw,fwd}){
 const s=suspension(model,trim),g=9.81
 const cg=s.cg-s.low
 // The springs of a live axle sit well inside the wheels, so the car leans on a
 // narrower stance than its track. The arms of the 850 carry them further out.
 const independent=fwd||s.independent
 const stance=rearTrack*(independent?.92:.72)
 const bar=(d,k)=>k*(d/23)**4
 const front=500*s.front*frontTrack**2+bar(s.bars[0],20000)
 const rear=500*s.rear*stance**2+bar(s.bars[1],fwd?19000:15000)
 // Roll centres: near the ground on struts and wishbones, high on a live axle.
 const pivot=[.06,independent?.13:.30]
 const lever=cg-share*pivot[0]-(1-share)*pivot[1]
 const stiff=front+rear-mass*g*lever
 // The part of the sideways load transfer that the front axle takes.
 const carried=(share*pivot[0]+front/(front+rear)*lever)/cg
 const nose=(1-share)*base,tail=share*base
 const pitching=2000*(s.front*nose**2+s.rear*tail**2)
 const roll=Math.sqrt(stiff/(mass*.30)),pitch=Math.sqrt(pitching/(mass*yaw**2*.95))
 // How much the car's own weight, spread along its length, resists being turned.
 const inertia=yaw**2/(nose*tail)
 const pad=pads[s.brakes]
 const estate=model%10===5
 return {
  ...s,cg,carried,
  // Lean and dive per m/s², in rad, drawn larger than on a real car so that it
  // shows on a phone.
  lean:1.4*mass*lever/stiff,dive:2.4*mass*cg/pitching,
  roll,pitch,
  // The weight moves across as fast as the body does.
  sway:clip(roll*.93,6,17),surge:clip(pitch*1.6,8,22),
  turn:clip(1.03-1.15*(inertia-.90)-3.2*(s.wall-.125)+.034*(roll-11),.80,1.28),
  // How far the front tyres must be turned before they pull their hardest.
  bend:clip(1+5*(s.wall-.125)-.05*(roll-11),.80,1.14),
  relax:clip(.125/s.wall,.85,1.25),
  // A long, heavy tail and soft rear springs keep the rear tyres in step. A
  // stiff rear end or a light one lets go earlier.
  tail:clip(1.05-.85*(inertia-.90)+(fwd?0:1.4*(share-.525))+1.1*(.36-carried)*(fwd?.4:-.35)+(estate?-.045:0)+.09*s.lock**2,.86,1.32),
  bite:clip(.03+.18*s.hold+.19*(22/s.rear-1)+.03*(s.lock>0),0,.32),
  brake:pad.force*(estate?.97:1)*(1+.02*(trim===1)+.035*(trim===2)),
  pads:pad
 }
}

const swedish=n=>n.toFixed(n<10?2:0).replace('.',',')
const name={drum:'trumbromsar',disc:'skivbromsar',vented:'ventilerade skivor',abs:'ABS'}
// Optional equipment fitted to the reference cars. The workshop builds
// replace the factory differential or traction package. See docs/forarstod.md.
const driveAid={2026:'esc',850:'tracs',855:'tracs',940:'locker',945:'locker',960:'locker'}
const aidLabel={esc:'antispinn, antisladd',tracs:'TRACS',locker:'automatisk diffspärr'}
export function driveSystem(model,trim){
 if(model===2026)return 'esc'
 if(trim===2||trim===1&&driveAid[model]==='locker')return null
 return driveAid[model]??null
}
// One line for the garage.
export function chassisLine(model,trim,base){
 const s=suspension(model,trim),aid=driveSystem(model,trim)
 return `Hjulbas ${swedish(base)} m, fjädrar cirka ${swedish(s.front)}/${swedish(s.rear)} N/mm, `+
  (s.bars[1]?`krängningshämmare ${String(s.bars[0]).replace('.',',')}/${String(s.bars[1]).replace('.',',')} mm`:`krängningshämmare fram ${s.bars[0]} mm`)+
  `, ${name[s.brakes]}`+(aid?', '+aidLabel[aid]:'')+(s.lock===1?', svetsad diff':s.lock===.45?', 45 % diffbroms':s.lock>=.5?', diffbroms':'')+(s.low>=.02?`, sänkt ${Math.round(s.low*1000)} mm`:'')
}
