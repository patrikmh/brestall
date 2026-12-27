// Reference cars, sources and modelling assumptions: docs/drivlinor.md.
// Curves are full-load crankshaft Nm at rpm, NOT torque at the wheels.
// Only the published peaks (and the T-5 plateau) are exact anchors.
// Interpolate the missing points without overshooting either rating.
const nmPerKW = 30000 / Math.PI
const atPower = (kw,rpm) => [rpm,kw*nmPerKW/rpm]
const B18A={
 code:'B18A',hk:68,kw:50,powerAt:4500,peak:132.4,at:2600,idle:650,limit:5500,shift:5000,
 curve:[[650,86],[1500,117],[2600,132.4],[3500,124],atPower(50,4500),[5000,91],[5500,68]]
}
const B20A={
 code:'B20A',hk:82,kw:60.3,powerAt:4700,peak:157,at:2300,idle:700,limit:5600,shift:4900,
 curve:[[700,108],[1500,141],[2300,157],[3300,149],[4100,136],atPower(60.3,4700),[5200,102],[5600,81]]
}
const B230F={
 code:'B230F',hk:116,kw:85,powerAt:5400,peak:185,at:2750,idle:750,limit:6000,shift:5350,
 curve:[[750,115],[1250,142],[2000,158],[2750,185],[4000,166],[5000,152],atPower(85,5400),[6000,129]]
}
const B230FB={
 code:'B230FB',hk:130,kw:96,powerAt:5500,peak:185,at:2950,idle:750,limit:6100,shift:5520,
 curve:[[750,112],[1600,151],[2300,172],[2950,185],[4200,177],atPower(96,5500),[6100,141]]
}
const B5254F={
 code:'B5254F',hk:170,kw:125,powerAt:6200,peak:220,at:3300,idle:800,limit:6500,shift:6240,
 curve:[[800,132],[1400,169],[2000,198],[3300,220],[4700,211],[6000,198],atPower(125,6200),[6500,173]]
}
const FT87={
 code:'B230FT',boosted:true,hk:162,kw:119.3,powerAt:5300,peak:254,at:2900,idle:750,limit:6000,shift:5350,
 curve:[[750,114],[1500,166],[2200,222],[2900,254],[4100,240],atPower(119.3,5300),[6000,169]]
}
const FT94={
 code:'B230FT',boosted:true,hk:165,kw:121,powerAt:4800,peak:264,at:3450,idle:750,limit:6100,shift:5300,
 curve:[[750,113],[1600,170],[2500,229],[3450,264],atPower(121,4800),[5500,193],[6100,149]]
}
const T5={
 code:'B5234T',boosted:true,hk:225,kw:166,powerAt:5200,peak:300,at:2000,idle:800,limit:6500,shift:5960,firstLimit:259,
 // 300 Nm at 5200 rpm gives 163.4 kW. Preserve Volvo's published flat top.
 curve:[[800,128],[1400,192],[2000,300],[5200,300],[5800,266],[6500,209]]
}

// Nine winter cars. Sources, measured points and estimates in docs/nya-drivlinor.md.
const m50={
 code:'M50B25TU',hk:192,kw:141,powerAt:5900,peak:245,at:4200,idle:700,limit:6500,shift:6300,
 curve:[[700,130],[1500,193],[2500,221],[3400,231],[4200,245],[5100,240],atPower(141,5900),[6500,183]]
}
const sierra={
 code:'N9C',hk:120,kw:88,powerAt:5500,peak:171,at:2500,idle:850,limit:6200,shift:5750,
 curve:[[850,109],[1500,150],[2500,171],[3800,169],[4700,165],atPower(88,5500),[6200,126]]
}
const b200={
 code:'B200E',hk:112,kw:82,powerAt:5700,peak:157,at:4200,idle:850,limit:6200,shift:5820,
 curve:[[850,98],[1500,131],[2050,142],[2500,148],[3400,151],[4200,157],[4900,153],atPower(82,5700),[6200,112]]
}
const m102={
 code:'M102.962',hk:118,kw:87,powerAt:5100,peak:172,at:3500,idle:750,limit:6100,shift:5400,
 curve:[[750,96],[1500,149],[2500,167],[3500,172],[4300,170],atPower(87,5100),[5700,137],[6100,117]]
}
const c30={
 code:'C30SE',hk:204,kw:150,powerAt:6000,peak:270,at:3600,idle:750,limit:6600,shift:6210,
 curve:[[750,142],[1500,205],[2400,237],[3600,270],[4300,251],[5000,261],atPower(150,6000),[6600,182]]
}
const cih={
 code:'20E',hk:110,kw:81,powerAt:5400,peak:159,at:3400,idle:900,limit:6100,shift:5570,
 curve:[[900,103],[1600,139],[2600,154],[3400,159],[4300,156],atPower(81,5400),[5750,127],[6100,106]]
}
const cologne={
 code:'PRC',hk:150,kw:110,powerAt:5700,peak:216,at:4000,idle:800,limit:6200,shift:5800,
 curve:[[800,143],[1400,177],[2300,199],[3200,210],[4000,216],[4900,201],atPower(110,5700),[6200,149]]
}
const b6304={
 code:'B6304FS',hk:204,kw:150,powerAt:6000,peak:267,at:4300,idle:750,limit:6500,shift:6140,
 curve:[[750,135],[1500,199],[2300,222],[3200,248],[4300,267],[5000,258],atPower(150,6000),[6500,189]]
}
// Effective rear motor envelope, not certified Tesla output. The torque cap
// in torqueAt gives constant power above the knee. No idle or clutch.
const pmsm={
 code:'PMSM',electric:true,hk:299,kw:220,powerAt:5100,peak:420,at:0,idle:0,limit:13900,
 curve:[[0,420],[5000,420],atPower(220,5100),atPower(220,9000),atPower(220,13900)]
}

// The straight six diesel of the 240, a Volkswagen engine with a Bosch VE pump.
// The pump stops the revs softly just above rated power.
const D24={
 code:'D24',diesel:true,hk:82,kw:60,powerAt:4800,peak:140,at:2800,idle:750,limit:5300,shift:4720,
 curve:[[750,97],[1500,126],[2100,136],[2800,140],[3700,134],atPower(60,4800),[5000,109],[5300,58]]
}

export function torqueAt(engine,rpm){
 const {curve,kw}=engine
 if(rpm<=curve[0][0])return curve[0][1]
 for(let i=1;i<curve.length;i++){
  const [b,y]=curve[i]
  if(rpm<=b){
   const [a,x]=curve[i-1]
   return Math.min(kw*nmPerKW/rpm,x+(y-x)*(rpm-a)/(b-a))
  }
 }
 return 0
}

// Gear index 0 is reverse. The game operates the clutch and M40 for you.
// up lists full-pedal shift speeds in km/h where workshop data is available.
// Efficiency and input inertia (kg m²) are modelling estimates.
// Multiplication is the converter torque ratio at stall.
// shiftTime (s), rpmResponse (relative to AW70), input inertia and
// slipRPM are estimates. lockup maps a forward gear to a light-load
// coupling speed in km/h. See docs/motorer-v58.md for the chosen variants.
const auto={efficiency:.89,inertia:.09,multiplication:2,slipRPM:410,rpmResponse:1,shiftTime:.11}
const stick={efficiency:.93,inertia:.19,multiplication:1,manual:true,slipRPM:0,rpmResponse:1,shiftTime:.165}
const m40={...stick,inertia:.20,rpmResponse:.98,shiftTime:.20,box:'M40',gears:[3.25,3.13,1.99,1.36,1],final:4.10,stall:1840}
const m46={...stick,inertia:.23,rpmResponse:.88,shiftTime:.19,box:'M46',gears:[3.68,4.03,2.16,1.37,1,.80],final:3.54,stall:1700}
const bw={...auto,efficiency:.84,inertia:.245,rpmResponse:.94,shiftTime:.18,slipRPM:425,box:'BW35',gears:[2.09,2.39,1.45,1],final:4.10,stall:2200,up:[60,95]}
const aw70={...auto,box:'AW70',gears:[2.22,2.45,1.45,1,.69],final:3.73,stall:2000}
const aw70l={...aw70,box:'AW70L',lockup:{4:80},gears:[2.21,2.45,1.45,1,.69],final:3.91}
const zf={...auto,multiplication:2.3,slipRPM:375,rpmResponse:1.04,shiftTime:.10,box:'ZF 4HP22',lockup:{4:86},gears:[2.09,2.48,1.48,1,.73],final:3.91,stall:2100,up:[59,102]}
const aw71={...aw70,gears:aw70l.gears,box:'AW71',lockup:null,slipRPM:410,stall:2700,up:[63,105]}
const aw71l={...aw70l,box:'AW71L',lockup:{4:80},slipRPM:390,shiftTime:.12,final:4.10}
const aw50={...auto,box:'AW50-42',lockup:{3:78,4:108},slipRPM:370,rpmResponse:1.08,shiftTime:.095,gears:[3.95,3.61,2.06,1.37,.98],final:2.74,stall:2410}

// Pump/turbine speed difference in rpm for the tachometer and engine sound.
// Coupling ramps across 6 km/h. Opening the throttle releases the clutch
// progressively before a kickdown. Floor for fluid loss only on unlocked autos.
export function converterSlipRPM(spec,gear,speed,gas){
 if(!spec.slipRPM)return 0
 const at=spec.lockup?.[gear]
 const clutch=at?Math.max(0,Math.min(1,(speed*3.6-at+3)/6,(.72-gas)/.22)):0
 return gas*spec.slipRPM*Math.max(.2,1-speed/25.625)*(1-clutch)
}

// Mass in kg with driver. Wheels use an effective rolling radius (metres)
// independent of the slightly oversized visual snow tyres. Half-width is
// used for the outside front tyre's kerb-to-kerb turning circle.
const pv={...m40,year:1964,engine:B18A,rolling:.315,width:.150,turns:3.25,steeringRatio:15.5,circle:9.8}
const early={...bw,year:1971,engine:B20A,rolling:.313,width:.165,turns:4,steeringRatio:17.5,circle:9.25}
const two={...aw70,year:1987,engine:B230F,rolling:.301,width:.185,turns:3.5,steeringRatio:17.3,circle:9.8}
const seven={...two,steeringRatio:16.9,circle:9.9}
const nine={...seven,...aw71l,year:1994,engine:B230FB,rolling:.311,width:.195}
const eight={...aw50,year:1994,engine:B5254F,rolling:.302,width:.195,turns:3.2,steeringRatio:16.8,circle:10.2}
const stock={
 1036:{...stick,year:1993,engine:m50,inertia:.214,shiftTime:.15,rpmResponse:1.16,box:'Getrag 250',gears:[4.04,4.23,2.52,1.66,1.22,1],final:3.15,stall:2160,
  mass:1405,share:.51,rolling:.305,width:.205,turns:3.4,steeringRatio:16.8,circle:10.4},
 1089:{...stick,year:1989,engine:sierra,inertia:.148,efficiency:.952,shiftTime:.15,rpmResponse:1.05,box:'MT75',gears:[3.51,3.89,2.08,1.34,1,.82],final:3.92,stall:1800,
  mass:1245,share:.534,rolling:.290,width:.185,turns:3.5,steeringRatio:16.77,circle:10},
 360:{...stick,year:1986,engine:b200,efficiency:.946,inertia:.168,shiftTime:.185,rpmResponse:.95,box:'M47R',gears:[3.683,3.705,2.159,1.369,1,.826],final:3.64,stall:1920,
  mass:1135,share:.502,rolling:.284,width:.175,turns:4.4,steeringRatio:20.1,circle:9.35},
 1201:{...stick,year:1990,engine:m102,efficiency:.95,inertia:.16,shiftTime:.18,rpmResponse:.96,box:'4-växlad',gears:[3.78,3.91,2.17,1.37,1],final:3.23,stall:1710,
  mass:1245,share:.538,rolling:.302,width:.185,turns:3.32,steeringRatio:16.66,circle:10.56},
 1300:{...stick,year:1991,engine:c30,efficiency:.945,inertia:.19,shiftTime:.15,rpmResponse:1.08,box:'R28',gears:[3.403,3.808,2.106,1.337,1,.814],final:3.70,stall:1970,
  mass:1540,share:.551,rolling:.315,width:.205,turns:3.3,steeringRatio:15,circle:11},
 1079:{...stick,year:1979,engine:cih,efficiency:.95,inertia:.145,shiftTime:.18,rpmResponse:1.04,box:'4-växlad',gears:[3.317,3.428,2.156,1.366,1],final:3.44,stall:2010,
  mass:1055,share:.54,rolling:.286,width:.185,turns:3.9,steeringRatio:20,circle:10.1},
 2026:{year:2026,engine:pmsm,box:'Reduktionsväxel',gears:[1,1],final:9,efficiency:.96,inertia:.035,
  mass:1981,share:.47,rolling:.349,width:.235,frontTrack:1.655,rearTrack:1.655,turns:2.4,steeringRatio:11.8,circle:12.13},
 1083:{...stick,year:1983,engine:cologne,inertia:.22,shiftTime:.195,rpmResponse:.91,box:'Typ 9',gears:[3.665,3.36,1.81,1.26,1,.825],final:3.64,stall:1700,
  mass:1417,share:.55,rolling:.306,width:.195,turns:3.55,steeringRatio:17.54,circle:11.2},
 960:{...auto,year:1996,engine:b6304,efficiency:.905,lockup:{3:58,4:80},slipRPM:345,shiftTime:.13,rpmResponse:.95,box:'AW30-40',gears:[2.393,2.804,1.532,1,.754],final:3.73,stall:2230,
  mass:1675,share:.55,rolling:.310,width:.195,turns:3.5,steeringRatio:16.9,circle:9.7},
 544:{...pv,mass:1085,share:.54},
 144:{...early,mass:1295,share:.51},
 145:{...early,mass:1350,share:.48},
 244:{...two,mass:1422,share:.53},
 245:{...two,mass:1466,share:.51,rolling:.319},
 744:{...seven,...zf,mass:1414,share:.56},
 745:{...seven,...aw70l,mass:1472,share:.53},
 940:{...nine,mass:1459,share:750/1370},
 945:{...nine,mass:1500,share:730/1395},
 850:{...eight,mass:1440,share:.60},
 855:{...eight,mass:1493,share:.60}
}
const sevenTurbo={...seven,...aw71,engine:FT87,rolling:.302,width:.195}
const nineTurbo={...nine,...aw71,engine:FT94,up:null}
const t5={...eight,engine:T5,rolling:.300,width:.205,circle:10.6,lockup:{4:112},final:2.54}
const turbo={
 744:{...sevenTurbo,mass:1452,share:.57},
 745:{...sevenTurbo,mass:1504,share:.54},
 940:{...nineTurbo,mass:1479,share:750/1370},
 945:{...nineTurbo,mass:1520,share:730/1395},
 850:{...t5,mass:1459,share:.60},
 855:{...t5,mass:1511,share:.60}
}

// 240 GL D6. The six weighs more than the four and sits over the front axle.
const six={...two,...m46,year:1985,engine:D24}
const diesel={
 244:{...six,mass:1462,share:.555},
 245:{...six,mass:1506,share:.535,rolling:.319}
}

// Busbygge and turbo conversions on the older cars are fictional builds.
// Retain the original transmission and avoid stacking boost on a factory turbo.
export const DIESEL=3
// One reduction per axle. The two-motor curves are combined estimates.
// A separate front share controls how much torque reaches each axle.
function dualMotor(kw,peak,limit){
 const powerAt=Math.ceil(kw*nmPerKW/peak)
 return {...pmsm,kw,peak,hk:Math.round(kw/.7355),powerAt,limit,
  curve:[[0,peak],[powerAt-1,peak],atPower(kw,powerAt),atPower(kw,limit)]}
}
const modelY=[
 {...stock[2026],variant:'Standard'},
 {...stock[2026],variant:'Dual Motor',awd:true,engine:dualMotor(385,493,13900),
  mass:2072,share:.49,rolling:.348,width:.255,frontTrack:1.636,rearTrack:1.636,inertia:.057,frontBias:.42,launch:1.074},
 {...stock[2026],variant:'Performance',awd:true,engine:dualMotor(461,741,15800),
  mass:2108,share:.485,rolling:.347,width:.255,rearWidth:.275,frontTrack:1.636,rearTrack:1.622,inertia:.068,frontBias:.32,launch:.98,circle:12.1}
]
// In the order that the button goes through them.
export const trimsOf=model=>diesel[model]?[0,DIESEL,1,2]:[0,1,2]
export const charged=(trim,model)=>model!==2026&&(trim===1||trim===2)
export function specification(model,trim=0){
 if(model===2026)return modelY[trim]??modelY[0]
 return trim===DIESEL&&diesel[model]||trim===1&&turbo[model]||stock[model]
}
export function engineLabel(model,trim){
 const {engine}=specification(model,trim)
 if(engine.electric)return (specification(model,trim).awd?'PMSM bak + induktionsmotor fram':'PMSM bak')+' · En växel'
 if(trim===2)return engine.code+' · Busbygge'
 if(trim===1&&!engine.boosted)return engine.code+' · Turbobygge'
 return engine.code+' · '+engine.hk+' hk · '+Math.round(engine.peak)+' Nm'
}
// The Turbo conversions favour the middle of the rev range. Busbygge
// uses a larger turbine, hotter cams and a stronger bottom end. The
// extra Nm rise across a wider range, especially on the sixes. These
// are workshop choices, not ratings for factory engines.
// [rpm for full breathing, Turbo off/boost gain, Busbygge off/boost gain]
const workshop={
 B18A:     [3200,1.14,.28,1.38,.80],
 B20A:     [2900,1.16,.33,1.47,.67],
 B230F:    [3750,1.20,.32,1.45,.99],
 B230FB:   [4050,1.15,.39,1.45,.91],
 B5254F:   [4400,1.12,.34,1.34,.88],
 M50B25TU: [4650,1.11,.48,1.31,1.09],
 N9C:      [3350,1.14,.40,1.44,.78],
 B200E:    [4000,1.13,.53,1.38,1.05],
 'M102.962':[3800,1.15,.29,1.40,.63],
 C30SE:    [4400,1.13,.39,1.37,.90],
 '20E':    [3700,1.13,.41,1.34,1.00],
 PRC:      [3450,1.16,.31,1.49,.62],
 B6304FS:  [4150,1.15,.29,1.44,.66]
}
export function crankTorque(spec,rpm,gear,trim,spool){
 const {engine}=spec
 const full=torqueAt(engine,rpm)
 if(engine.electric||engine.diesel||!charged(trim))return full
 if(!engine.boosted){
  const [rpmAt,low,gain,built,bigGain]=workshop[engine.code]
  // Smooth roll-in above idle. Spool is the pressure actually reached
  // by the turbine. Breathing also limits the effect of this pressure
  // when the driver reopens at lower rpm with the turbine still hot.
  const blend=Math.max(0,Math.min(1,(rpm-1850)/(rpmAt-1850)))
  const flow=blend*blend*(3-2*blend)
  return full*(trim===2?built+bigGain*(.56+.44*flow)*spool:low+gain*(.83+.17*flow)*spool)
 }
 const torque=full*(.68+.32*spool)
 return gear===1&&engine.firstLimit?Math.min(torque,engine.firstLimit):torque
}
