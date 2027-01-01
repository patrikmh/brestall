// The folkrace track in Kisa: an open stadium of packed gravel with the
// paddock to the west, a stand in front of the grid and woods all round. Its
// shape is made up for the game. The same names as in ulrika.js, since both
// are made alike. Coordinates in metres, north up.
const {PI,hypot,abs}=Math
export const at=(x,z,...more)=>[x,z,...more]
export const site={x0:-168,z0:-100,w:320,h:320}
const nowhere=-5000
// The way round. The grid is 24 m before the line below the gate.
const round=[
 [-90,80,14],[-90,56,14],[-90,30,13],[-90,-4,12],[-87,-32,12],
 [-74,-49,13],[-52,-54,13],[-32,-47,12],[-26,-30,11],[-33,-12,10],
 [-49,6,10],[-52,22,11],[-42,33,12],[-24,32,11],[-7,17,10.5],
 [5,-6,10],[21,-16,11],[47,-18,11],[67,-34,11],[85,-37,12],
 [103,-25,13],[108,-5,12],[101,19,11],[80,40,11],[57,46,10],
 [38,39,11],[20,42,12],[14,58,12],[25,71,11],[57,77,11],
 [78,88,11],[81,104,12],[67,118,12],[39,120,11],[10,111,10],
 [-13,104,11],[-39,109,11],[-63,118,12],[-83,113,13],[-90,98,14],[-90,80,14]]
export const loop='Kisarundan'
export const roads=[
 {name:loop,kind:'street',verge:5,pts:round},
 {name:'Depå',kind:'lane',verge:2,pts:[[-90,100,6],[-104,88,6],[-114,68,7],[-114,20,7],[-106,8,6],[-90,-6,6]]},
 // The road that everybody came by.
 {name:'Mot Kisa',kind:'lane',verge:2,pts:[[-114,76,7],[-124,82,7],[-140,85,7.2],[-158,87,7.2],[-200,91,7.2]]}
]
export const stops=[[-150,86.1,-.995,.1,7.4]]
export const glades=[
 {name:'Motorstadion',kind:'falt',line:[[-139,-68],[121,-68],[126,134],[-137,139]]},
 {kind:'glanta',line:[[-65,162],[52,162],[40,200],[-60,213]]}
]
// Small groves on the infield and outside the corners, as place, size and how
// many trees.
export const groves=[[-28,52,14,13],[22,90,9,8],[83,60,9,8],[17,2,7,5],[-20,3,6,4],[-120,-56,13,11],[-8,-64,11,10],[94,-60,13,12],[112,108,15,16],[-92,132,9,7],[120,64,8,6],[38,-62,9,8]]
export const lakes=[],mouths=[],portals=[],signs=[],walls=[]
export const yards=[[[-131,12],[-110,12],[-106,25],[-106,72],[-103,90],[-102,111],[-134,111],[-134,78],[-131,60]]]
// Red and white blocks along the straight: x, from z and to z.
export const barriers=[[-99,20,68],[-81,16,93]]
// The gate stands with its legs at the barriers. Place and half its width.
export const gantry=[-90,56,9],finish=[-90,56],posts=[-1,1].map(s=>[gantry[0]+s*gantry[2],gantry[1]])
// The club house with the coffee, the secretariat and the workshop.
export const halls={cottage:[-122,98.6,7,4,3.2],school:[-107,117,5.2,3.6,3.1],barn:[-125,118,8.4,4.6,4.6]}
export const coats={cottage:'falu',school:'gul',barn:'falu'}
export const doorways=[nowhere,nowhere-60],masts=[[-70,12],[-70,84],[-62,-24],[-10,-14],[30,20],[88,-8],[40,58],[62,91],[-22,90]],shelters=[[nowhere,nowhere]],flagpoles=[[nowhere,nowhere]],hedges=[[nowhere,nowhere,nowhere+9]]
export const station={x:nowhere,z:nowhere,truck:[nowhere-20,nowhere],totem:[nowhere-40,nowhere]}
export const trucks=[],planters=[],poles=[],guards=[],bollards=[],shopRails=[]
// Lamps in the paddock and where the road comes in. The track is lit from the
// masts on the infield.
export const streetLamps=[[-101,18,-1,0],[-101,54,-1,0],[-101,82,-1,0],[-136,92,.3,-.95]]
export const heaps=[[-127,4,4,3,1.8],[-61,65,4,3,1.6],[102,65,5,4,2.1],[35,-43,5,3,1.8],[-115,130,4,3,1.7]]
export const fences=[[-135,8,-135,74],[-66,134,70,134],[118,-41,118,48]]
export const bales=[[-74,-37],[-72,-35],[-38,-30],[-39,-28],[90,-14],[91,-12],[65,96],[63,97],[32,26],[34,27],[-20,19],[-21,17]].map(([x,z])=>[x,z,0,0])
export const timber=[[96,128,9.5,.2]],rocks=[[131,-52,2.1],[-60,-76,1.9],[24,147,1.6],[-146,-30,1.8],[134,96,1.5]]
export const tower=[-104,49],jetty=[nowhere,nowhere,8],angler=[nowhere,nowhere,0]
export const goat=[45,98,1.2],gnome=[126,56,.2],wreck=[115,98,.3],letterboxes=[-137,89.6,-1]
export const mooseSpots=[[135,15,1.2],[-135,-65,-1]],hares=[[-137,105,1.2],[16,142,0]]
// Arrows on the outside where the track turns the most.
export const chevrons=round.slice(1,-1).flatMap(([x,z],i)=>{const [a,b]=round[i],[c,d]=round[i+2],bend=((x-a)*(d-z)-(z-b)*(c-x))/(hypot(x-a,z-b)*hypot(c-x,d-z));return abs(bend)>.62?[[x,z,bend>0?1:-1]]:[]})
const start=[-90,80,0]
export const zones=[{name:'Startplattan',at:start},{name:'Depån',at:[-114,65,0]},{name:'Hårnålen',at:[-52,-54,-1.47]}]
// They have come to watch: next to the stand, behind the fence and by the hairpin.
export const snowmen=[...Array.from({length:6},(_,i)=>[-78.6-.4*(i%2),26+3.1*i,PI/2+.1*Math.sin(i*2.3),i%5,.92+.1*(i%3)]),...Array.from({length:5},(_,i)=>[-6+4.2*i,129.4+.8*(i%2),.1*Math.sin(i*1.7+1),(i+2)%5,.9+.1*(i%3)]),
 [-56,-33,.2,1,1.06],[-50,-32,-.1,3,.96],[60,101,-2,4,1.1]]
// Where the car goes round and round behind the title.
export const ring={x:46,z:3,r:9}
export const visitors=[
 {at:[-124,22,-1.57],model:'van',name:'KARGA|320',side:'VINTERHJÄLPEN|SNÖRÖJNING · SANDNING · TAKSKOTTNING',colour:0xdfe2e0,number:'KRT 21L',dirt:.95,frost:.3,snow:.2,cover:'thawed',askew:.02},
 {at:[-124,46,-1.57],model:'estate',name:'FALKA|2.5 T',colour:0x16304c,metallic:.8,number:'JDN 497',dirt:.65,frost:.35,snow:.2,cover:'thawed',askew:-.04},
 {at:[-124,70,-1.57],model:'rover',name:'SKARV|3.0 D',colour:0x9c8f74,number:'CRT 628',dirt:.9,frost:.5,snow:.2,cover:'thawed',askew:-.02},
 {at:[...wreck],model:'saloon',name:'VIKA|1.6 GL',colour:0xa8641e,number:'OJD 013',dirt:1,frost:.5,snow:1,cover:'buried'},
 // The five others in the heat, two abreast on the grid. See rivals.js.
 ...[['saloon','VIKA|16',0xc62a1e,'KNA 016',.0,[0xe9e6da,1]],['hatch','TRANA|7',0xf0b41c,'KNA 007',.1,[0x15181d,3]],['estate','FALKA|45',0x1c56a8,'KNA 045',.0,[0xe9e6da,2]],['saloon','VIKA|33',0x2b8a4a,'KNA 033',.1,[0xf0c22c,4]],['hatch','TRANA|71',0xe8e6de,'KNA 071',.0,[0xb32018,5]]]
  .map(([model,name,colour,number,frost,livery],i)=>({at:[start[0]+[-3.1,3.1,-3.1,3.1,-3.1][i],start[1]+[-6,1,1,8,8][i],PI],model,name,colour,number,livery,dirt:.75,frost,snow:0,awake:1,rival:i+1}))
]
