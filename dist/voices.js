// What makes one engine sound unlike another. Cylinders, firing order, bore,
// stroke, compression and valves are published figures. Lengths of pipe and
// everything about silencers and iron are estimates, held against recordings.
// Sources and measurements: docs/motorljud.md.
import {specification,charged,crankTorque} from './specifications.js?v=67'

const {PI,abs,cos,max,min}=Math
const four=[1,3,4,2],five=[1,2,4,5,3],six=[1,5,3,6,2,4]
// head: width of the exhaust valves of one cylinder, in millimetres round the
// edge that opens. branch: metres from each valve to where the pipes meet.
// rattle: how much the valve gear is heard next to others of its kind.
export const engines={
 M50B25TU:{order:six,bore:84,stroke:75,ratio:10.5,head:61,branch:[.50,.38,.32,.31,.39,.49],kind:'inline',air:'injection'},
 N9C:{order:four,bore:86,stroke:86,ratio:10.3,head:38,branch:[.45,.28,.23,.38],kind:'red',air:'injection',rattle:.82},
 B200E:{order:four,bore:88.9,stroke:80,ratio:9.2,head:35,branch:[.40,.24,.25,.38],kind:'red',air:'injection'},
 'M102.962':{order:four,bore:89,stroke:80.25,ratio:9.1,head:39,branch:[.37,.28,.25,.37],kind:'red',air:'injection',rattle:.49},
 C30SE:{order:six,bore:95,stroke:69.8,ratio:10,head:60,branch:[.57,.38,.26,.29,.41,.56],kind:'inline',air:'injection',rattle:1.25},
 '20E':{order:four,bore:95,stroke:69.8,ratio:9.4,head:37,branch:[.41,.25,.24,.37],kind:'red',air:'injection',rattle:1.48},
 PRC:{order:[1,4,2,5,3,6],bore:93,stroke:68.5,ratio:9.2,head:36.1,branch:[.35,.26,.43,.56,.41,.64],kind:'vee',air:'injection'},
 B6304FS:{order:six,bore:83,stroke:90,ratio:10.7,head:54,branch:[.49,.31,.23,.24,.30,.46],kind:'inline',air:'injection',rattle:.53},
 PMSM:{kind:'electric',order:[]},
 B18A:{order:four,bore:84.14,stroke:80,ratio:8.5,head:35,branch:[.44,.25,.25,.44],kind:'rods',air:'carburettor',rattle:1.5},
 B20A:{order:four,bore:88.92,stroke:80,ratio:8.7,head:35,branch:[.41,.24,.24,.41],kind:'rods',air:'carburettor',rattle:1.1},
 B230F:{order:four,bore:96,stroke:80,ratio:9.8,head:35,branch:[.37,.27,.27,.37],kind:'red',air:'injection'},
 B230FB:{order:four,bore:96,stroke:80,ratio:9.8,head:35,branch:[.37,.27,.27,.37],kind:'red',air:'injection',rattle:.7},
 B230FT:{order:four,bore:96,stroke:80,ratio:8.7,head:35,branch:[.30,.20,.16,.24],kind:'red',air:'injection'},
 B5254F:{order:five,bore:83,stroke:90,ratio:10.5,head:54,branch:[.46,.33,.24,.33,.46],kind:'white',air:'injection'},
 B5234T:{order:five,bore:81,stroke:90,ratio:8.5,head:54,branch:[.34,.24,.17,.24,.34],kind:'white',air:'injection'},
 D24:{order:six,bore:76.5,stroke:86.4,ratio:23,head:31,branch:[.36,.27,.20,.24,.31,.40],kind:'oil',air:'pump'}
}
export const litres=e=>e.kind==='electric'?0:PI/4*(e.bore/100)**2*e.stroke/100*e.order.length

// Metres of pipe before the first silencer, between the two and after the
// last, and its width in millimetres. hush: how high the silencers let sound
// through, in Hz. The limits for noise came down year by year, and the pipes
// got quieter and darker. ring: where the whole system sings.
// air: how high the way in for the air sounds. wall: what the engine bay lets
// out. fan: a fixed fan roars with the revs. The 940 is taken to
// have an electric one.
const systems={
 1036:{pipe:[1.16,1.62,1.35],bore:62,hush:[860,620],ring:[[183,2.1,2.7],[384,3.6,2.7],[1050,2.9,2.4]],gain:1.38,air:1.20,wall:.93,fan:.64},
 1089:{pipe:[1.22,1.49,1.44],bore:48,hush:[720,640],ring:[[167,1.7,2.4],[472,2.2,2.4],[865,1.7,1.3]],gain:1.05,air:1.16,wall:.9,fan:.16},
 360:{pipe:[1.11,1.32,1.27],bore:51,hush:[770,655],ring:[[158,1.6,2.3],[330,1.6,2.8],[1070,1.6,1.6]],gain:1.1,air:.94,wall:1.08,fan:1.2},
 1201:{pipe:[1.19,1.78,1.38],bore:51,hush:[536,445],ring:[[129,1.35,2.7],[305,2.1,1.5],[730,1.7,2.6]],gain:1.25,air:.86,wall:.70,fan:.64},
 1300:{pipe:[1.30,1.82,1.33],bore:63,hush:[710,510],ring:[[141,1.6,3.0],[298,2.2,2.8],[720,1.7,2.7]],gain:1.48,air:.86,wall:.96,fan:.24},
 1079:{pipe:[1.10,1.48,1.21],bore:45,hush:[910,760],ring:[[201,1.7,2.7],[510,2.8,2.5],[1200,1.3,2.1]],gain:.98,air:1.28,wall:1.14,fan:1.1},
 1083:{pipe:[1.18,1.71,1.49],bore:61,hush:[755,528],ring:[[112,1.7,3.1],[241,2.6,2.7],[675,1.8,1.6]],gain:1.41,air:.80,wall:.91,fan:1},
 960:{pipe:[1.41,1.96,1.51],bore:60,hush:[548,405],ring:[[116,1.7,3],[455,3.4,2.2],[930,1.5,1.7]],gain:1.49,air:.93,wall:.66,fan:.03},
 544:{pipe:[1.10,1.05,.98],bore:42,hush:[1240,1090],ring:[[214,1.6,1.7],[850,2.0,2.7],[1720,1.3,2.8]],gain:.86,air:1.16,wall:1.1,fan:1},
 144:{pipe:[1.22,1.30,1.16],bore:45,hush:[880,760],ring:[[174,1.6,2.5],[620,2.2,2.3],[1230,1.1,2.2]],gain:.92,air:.78,wall:1.05,fan:1},
 145:{pipe:[1.22,1.30,1.36],bore:45,hush:[830,715],ring:[[151,1.8,2.7],[555,2.2,2.3],[1100,1.1,2.1]],gain:.92,air:.78,wall:1.03,fan:1},
 244:{pipe:[1.26,1.52,1.28],bore:51,hush:[640,570],ring:[[143,1.4,2.8],[392,2.7,2.0],[860,.9,1.7]],gain:1,air:1.05,wall:1,fan:1.6},
 245:{pipe:[1.26,1.52,1.47],bore:51,hush:[615,550],ring:[[123,1.6,3.1],[346,2.7,2.0],[755,.9,1.6]],gain:1,air:1.05,wall:1,fan:1.6},
 744:{pipe:[1.34,1.70,1.38],bore:51,hush:[540,480],ring:[[122,1.5,3.0],[318,2.2,1.2],[690,1.4,2.3]],gain:1.22,air:.88,wall:.86,fan:.8},
 745:{pipe:[1.34,1.70,1.57],bore:51,hush:[520,465],ring:[[105,1.7,3.3],[280,2.2,1.2],[610,1.4,2.2]],gain:1.22,air:.88,wall:.86,fan:.8},
 940:{pipe:[1.40,1.80,1.50],bore:54,hush:[450,410],ring:[[104,1.3,3.3],[520,3.6,2.4],[1010,1.6,1.5]],gain:1.5,air:.70,wall:.76,fan:.2},
 945:{pipe:[1.40,1.80,1.68],bore:54,hush:[435,398],ring:[[90,1.5,3.6],[462,3.6,2.4],[900,1.6,1.4]],gain:1.5,air:.70,wall:.76,fan:.2},
 850:{pipe:[1.25,2.20,1.70],bore:57,hush:[510,478],ring:[[131,1.3,2.3],[561,2.6,2.1],[946,.8,3]],gain:1.06,air:1,wall:1,fan:1},
 855:{pipe:[1.25,2.20,1.86],bore:57,hush:[495,465],ring:[[115,1.5,2.6],[500,2.6,2.1],[845,.8,2.8]],gain:1.06,air:1,wall:1,fan:1}
}
// The iron, the valve gear, the way in for the air and the fan. Modes are
// where something rings, as frequency, sharpness and strength. Three of the
// four are matched to a recording. There is none to measure of the push rod
// engine, so it is built from the red one with what is known to differ.
const kinds={
 // Push rods, rockers with a gap to take up, and gears instead of a belt.
 rods:{loud:.55,level:.62,calm:2.6,near:1.5,modes:[[236,.9,4],[860,1.8,.42],[1690,3.4,.50]],decay:150,strike:.034,uneven:.5,tone:1.85,noise:.7,bed:.060,whisper:.026,
  tick:.105,rattle:[[1840,1.6,1.25],[3500,1,1.05]],set:[1,.62,.86,.48],tickDecay:760,
  horn:[[205,3.2,2.2],[470,1.3,3.4],[900,2,1]],draw:6,hiss:1.05,scatter:.095,rough:27,gurgle:.62,share:[1.06,.87,1,.79],
  fan:{hz:330,gain:.16},whine:{teeth:21,gain:.007}},
 // Overhead camshaft and a large, slow piston.
 red:{loud:.62,level:.62,calm:2,near:1.25,modes:[[191,.84,4],[778,1.95,.247],[1549,4.7,.344]],decay:120,strike:.0255,uneven:.35,tone:1.85,noise:.68,bed:.0486,whisper:.0165,
  tick:.0197,rattle:[[2061,1.41,.928],[4329,.738,.956]],set:[1,.86,.93,.80],tickDecay:1005,
  horn:[[188,5,2.06],[477,1.06,3]],draw:4,hiss:.60,scatter:.070,rough:16,gurgle:.18,share:[1.02,.94,.99,.90],
  fan:{hz:298,gain:.20},whine:{teeth:36,gain:.002}},
 // Aluminium, twenty valves and tappets that adjust themselves.
 white:{loud:.86,level:1.05,calm:2.5,near:3.3,modes:[[241,5.6,2.18],[484,8,.374],[1078,8,.02]],decay:401,strike:.0787,uneven:.3,tone:2,noise:.0886,bed:.0306,whisper:.0006,
  tick:.010,rattle:[[3155,3.25,.111],[6314,2.38,.073]],set:[1,.95,.97,.93,.98],tickDecay:1218,
  horn:[[174,4.78,1.7],[358,4.14,.721],[584,4.36,1.3]],draw:2.63,hiss:.0345,scatter:.055,rough:11,gurgle:.08,share:[1.06,.91,1.03,.85,.97],
  fan:{hz:315,gain:.0005},whine:{teeth:23,gain:.0008}},
 // Swirl chambers. The fuel lights all at once and hits the block.
 oil:{loud:.42,level:.36,calm:1.3,near:.72,modes:[[287,8,4],[665,3.99,4],[1120,8,6.4],[3643,5.36,.169]],decay:965,strike:2.23,uneven:.75,tone:1.14,noise:.047,bed:.314,whisper:.0196,
  tick:.103,rattle:[[4767,5,1.54],[7625,1.93,.14]],set:[1,.84,.95,.78,.90,.87],tickDecay:585,
  horn:[[110,3.75,.913],[327,2.15,3]],draw:4,hiss:.0546,scatter:.045,rough:19,gurgle:0,share:[1,.95,.98,.93,.97,.94],
  fan:{hz:407,gain:.0145},whine:{teeth:28,gain:.002}}
}
// The petrol sixes are synthesised. An even inline-six induction note and
// the two unequal branches of a Cologne V6 keep the same firing frequency
// but have different harmonics, tappets and intake resonances.
kinds.inline={...kinds.white,loud:.72,level:.87,rough:8,scatter:.034,
 modes:[[264,3.9,2.1],[695,3.1,.29],[1320,2.5,.14]],
 horn:[[208,4.4,2.1],[415,4.1,1.4],[728,3.7,1.42]],
 set:[1,.95,.92,.98,.93,.99],share:[1,.96,1.03,.97,1.01,.95]}
kinds.vee={...kinds.rods,loud:.59,level:.64,rough:18,tick:.061,scatter:.076,
 modes:[[174,1.22,3.8],[510,1.8,.52],[1640,2.2,.4]],
 horn:[[164,3,2.3],[415,2,2.1],[755,1.6,1.2]],
 set:[1,.66,.88,.62,.85,.78],share:[1.10,.98,1.06,.78,.92,.85]}
// Each turbo whistles in its own register, from idle and up. A small wheel
// spins faster. The last one has a valve that opens straight into the air.
const turbos={kit:{hz:705,rise:1140,gain:.86},T3:{hz:787,rise:1280,gain:.76},TD04:{hz:935,rise:1660,gain:.62},compact:{hz:1030,rise:1890,gain:.72},wild:{hz:634,rise:1510,gain:1.16,open:true}}
// Fourier series of the gas that the pistons push out. Each valve is open a
// little more than half a turn in two. Four such strokes follow one another
// and boom, five overlap and six almost add up to a steady stream.
export function breath(n,open=190){
 const part=k=>{const x=k*open/720;return n*4*open/720/PI*abs(cos(PI*x)/(1-4*x*x))}
 return [part(n),part(2*n)]
}
// Audible estimates for the winter garage, see docs/motorljud-v58.md.
// A second inlet resonance opens under load. A separate path for the two
// banks of the Cologne V6 alternates with the firing order. Booth gain and
// cutoff are for the microphone inside the cabin, not the exhaust outdoors.
// Effective inlet lengths, cabin attenuation and resonance strengths are
// acoustic estimates. See docs/motorljud-v62.md for the technical sources.
// The pair of saloon and estate bodies keeps its inlet and changes the
// rear cavity and glass. More room behind the seat in an estate lets a
// deeper longitudinal mode through to the driver.
const saloon={
 544:{low:278,high:1090,knee:2650,draw:.97,edge:1.22,overrun:.34,cutoff:2050,cabin:1.11},
 144:{low:201,high:798,knee:2960,draw:1.08,edge:1.14,overrun:.30,cutoff:1720,cabin:1.06},
 244:{low:171,high:608,knee:2970,draw:.86,edge:1.15,overrun:.23,cutoff:1430,cabin:1.02},
 744:{low:154,high:494,knee:3170,draw:.70,edge:.86,overrun:.16,cutoff:1210,cabin:.96},
 940:{low:182,high:720,knee:3590,draw:.85,edge:.75,overrun:.12,cutoff:1030,cabin:.91},
 850:{low:242,high:867,knee:3840,draw:1.16,edge:.83,overrun:.15,cutoff:1110,cabin:.94}
}
const profiles={
 ...saloon,
 ...Object.fromEntries([[144,145],[244,245],[744,745],[940,945],[850,855]].map(([id,wagon])=>{
  const p=saloon[id]
  return [wagon,{...p,cutoff:p.cutoff*.94,cabin:p.cabin+.04}]
 })),
 1036:{low:312,high:824,knee:3520,draw:1.04,edge:.86,overrun:.17,cutoff:1270,cabin:.88},
 1089:{low:223,high:609,knee:2840,draw:.78,edge:1.19,overrun:.24,cutoff:1520,cabin:1.03},
 360: {low:175,high:528,knee:3160,draw:.98,edge:1.03,overrun:.26,cutoff:1660,cabin:1.09},
 1201:{low:212,high:684,knee:3600,draw:.62,edge:.77,overrun:.13,cutoff:980,cabin:.81},
 1300:{low:248,high:731,knee:4000,draw:1.21,edge:.94,overrun:.21,cutoff:1190,cabin:.93},
 1079:{low:265,high:920,knee:2630,draw:1.06,edge:1.42,overrun:.37,cutoff:1930,cabin:1.15},
 1083:{low:143,high:518,knee:2420,draw:1.18,edge:1.07,overrun:.34,cutoff:1420,cabin:1.02},
 960: {low:194,high:644,knee:3700,draw:.72,edge:.63,overrun:.09,cutoff:860,cabin:.75},
 2026:{cutoff:775,cabin:.70}
}
// Effective group lengths (metres), strength of the uneven component
// and mechanical radiation. The signal follows firing events, so the
// beating of subsets of cylinders stays locked to the crank on a lift.
// Group numbers identify cylinders, not positions in the firing order.
const ports={
 B18A:     [.30,.18,1.26,[1,4]],
 B20A:     [.37,.20,1.10,[1,4]],
 B200E:    [.34,.19,1.05,[1,4]],
 B230F:    [.42,.17,.89,[1,4]],
 B230FB:   [.33,.13,.78,[1,4]],
 B230FT:   [.29,.12,.87,[1,4]],
 B5254F:   [.35,.51,.64,[1,2,3]],
 B5234T:   [.28,.38,.68,[1,2,3]],
 D24:      [.44,.22,1.12,[1,2,3]],
 M50B25TU: [.28,.24,.71,[1,2,3]],
 N9C:      [.36,.24,.95,[1,4]],
 'M102.962':[.46,.11,.61,[1,4]],
 C30SE:    [.39,.53,.88,[1,2,3]],
 '20E':    [.25,.29,1.38,[1,4]],
 PRC:      [.56,.67,1.07,[1,2,3]],
 B6304FS:  [.47,.12,.50,[1,2,3]]
}
function compressor(model,E,kit,wild,litre){
 const type=wild?'wild':kit?'kit':E.kind==='white'?'compact':model<900?'T3':'TD04'
 const T=turbos[type]
 // For a similar air velocity larger builds need a larger compressor.
 // Use a lower pitch for those wheels. A stock bypass vents into the inlet.
 const scale=kit||wild?Math.sqrt(2.316/litre):1
 return {...T,hz:T.hz*scale,rise:T.rise*scale,release:wild?1:kit?.71:.36,
  decay:wild?6.6:kit?9.8:13.6,band:(wild?1200:kit?1530:940)*scale}
}
// Apply the same engine map as the chassis, including T-5 first gear.
// This only changes radiation and mixture. Pitch stays with crank speed.
export function filling(V,rpm,gear,boost){
 return crankTorque(V.drive,rpm,gear,V.trim,boost)/V.drive.engine.peak
}
const electric=[
 {rear:1,mesh:.0042,front:0,slip:0,lash:.021},
 {rear:.91,mesh:.0054,front:.055,slip:.023,lash:.017},
 {rear:1.08,mesh:.007,front:.073,slip:.034,lash:.025}
]
export function voice(model,trim=0){
 const drive=specification(model,trim),spec=drive.engine,E=engines[spec.code],K=kinds[E.kind],S=systems[model]
 const profile=profiles[model]
 if(spec.electric)return {code:spec.code,soundProfile:profile,rotors:electric[trim]??electric[0],electric:true,idle:0,limit:spec.limit,cylinders:0,litre:0,order:[],turbo:null}
 const n=E.order.length,litre=litres(E),diesel=E.air==='pump',wild=trim===2,turbo=charged(trim),kit=trim===1&&!spec.boosted
 const [length,split,radiation,group]=ports[spec.code]
 const groupHz=343/(4*length)*(wild?1.13:1)
 const soundProfile={...profile,groupHz,split,radiation,
  // Zero mean over 720 degrees, even with a 3 + 2 split on the 850.
  branch:E.order.map(c=>Number(group.includes(c))-group.length/n),
  low:diesel?132:profile.low*(wild?1.12:turbo?.91:1),
  high:diesel?505:profile.high*(wild?1.24:turbo?.83:1),
  knee:diesel?2260:spec.boosted?spec.at:profile.knee,
  draw:diesel?.30:profile.draw*(wild?1.38:turbo?.78:1),
  overrun:diesel?0:profile.overrun*(wild?1.7:turbo?.66:1),
  // Estimate the first radial mode from bore. Structure and coolant
  // transmit a much lower, broader band than the gas in the chamber.
  ringHz:1.84*510/(PI*E.bore*.001),stroke:E.stroke*.001}
 // Hot petrol exhaust carries sound faster than the cool one of a diesel.
 const sound=diesel?[480,430,395]:[590,500,440]
 // A large cylinder with small valves takes longer to empty.
 const slow=litre/n/E.head/(.579/35)
 const mean=E.branch.reduce((a,b)=>a+b)/n
 // How fast the gas goes through the pipe at full power, in metres a second.
 const speed=litre/1000*spec.powerAt/120*(diesel?1.25:1.36)*(turbo?1.45:1)/(PI/4*((wild?63:S.bore)/1000)**2)
 const damp=turbo?wild?.88:kit?.77:.66:1,size=Math.sqrt(litre/n/.487)*(10.5/E.ratio)**.3
 return {
  code:spec.code,drive,trim,soundProfile,cylinders:n,order:E.order,diesel,idle:spec.idle,limit:spec.limit,litre,
  late:E.order.map(c=>2.2*(E.branch[c-1]-mean)/sound[0]),share:E.order.map(c=>K.share[c-1]),
  breath:breath(n),pedal:diesel?1:.86,idling:diesel?.16:.22,
  scatter:K.scatter*(wild?1.5:1),shake:K.scatter*.28,rough:K.rough+(wild?15:0),gurgle:K.gurgle+(wild?.5:0),
  // The numbers hold for an ordinary Volvo five, see docs/motorljud.md. The
  // others follow from how much gas comes out of each cylinder, and how fast.
  exhaust:{pipe:S.pipe,sound,back:wild?[.50,.36,.52]:[.28,.23,.29],loss:[1400,5700,2700],
   box:S.hush.map(hz=>hz*(wild?2.1:kit?1.08:turbo?.80:1)),leak:wild?.14:0,mouth:80,
   fall:10+15*slow,rise:8+5*slow,burst:.66*damp*size,push:2*size,grow:3,
   roar:.21*(speed/74)**2,colour:S.ring,direct:wild?.5:0,gain:S.gain,heat:0,grit:1.14},
  block:{modes:K.modes,decay:K.decay,strike:K.strike,uneven:K.uneven,tone:K.tone,noise:K.noise,bed:K.bed},
  valves:{tick:K.tick*(E.rattle??1),bed:K.whisper*(E.rattle??1),modes:K.rattle,set:E.order.map(c=>K.set[c-1]),decay:K.tickDecay},
  intake:{modes:K.horn.map(([hz,q,g])=>[hz*S.air,q,g]),draw:K.draw*(wild?1.5:turbo?.7:1),hiss:K.hiss*(wild?1.6:1),fall:46,rise:22},
  fan:{...K.fan,gain:K.fan.gain*S.fan},whine:K.whine,engine:K.level*S.wall,calm:K.calm,near:K.near,gain:K.loud*(wild?.92:turbo?1.12:1),
  turbo:turbo?compressor(model,E,kit,wild,litre):null
 }
}
// Which of the recorded engines each one is woven together with, see weave.js.
// The large sixes of the Omega and the 960 share one. With open pipes the engine
// is heard less than the pipes, so there is one for the fours and one for the
// straight sixes. A V6 keeps its own beat whatever it breathes through.
const taped={M50B25TU:'m50',C30SE:'trea',B6304FS:'trea',PRC:'v6',N9C:'dohc','M102.962':'m102','20E':'cih'}
export function tapeOf(model,trim=0){
 const {code}=specification(model,trim).engine,{kind,order}=engines[code]
 if(kind==='electric')return null
 if(kind==='oil')return 'diesel'
 if(kind==='white')return 'femma'
 if(trim===2&&kind!=='vee')return order.length===6?'sexbygge':'busbygge'
 return taped[code]??(kind==='rods'?'b18':'b230')
}
