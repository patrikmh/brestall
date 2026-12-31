// The folkrace track in Kisa: a gravel loop with three tight corners and a
// field in the middle, so that the whole race can be seen from everywhere. The
// drivers' paddock lies to the south and the woods stand all round. Laid out
// for the game. The same names as in ulrika.js, since both are made alike.
const {sin,cos,PI,hypot,min,max}=Math
// Metres already, so a place on this map is a place in the game.
export const at=(x,z,...more)=>[x,z,...more]
export const site={x0:-160,z0:-152,w:320,h:320}
const nowhere=-5000
// The way round. It is driven the way the rows go: west along the straight,
// up round the west corner, through the esses and back by the big hairpin.
const round=[[52,64,13],[34,64.6,13],[14,64.4,13],[-8,64,13],[-30,63,13],[-52,61,13],[-72,55.6,13],[-88,45,13],[-97,30,13],[-98.6,12,12.6],[-92,-4,12.4],[-78,-13.6,12],[-61,-17,12],[-46,-23.4,12],[-38.6,-36,12],[-42,-51,12.4],
 [-49.6,-66,12.6],[-46,-82,13],[-32,-91,13],[-13,-93.4,13],[8,-92,13],[27,-87,12.6],[40,-75.4,12.4],[44.6,-59,12],[38,-43,12],[27,-29.4,12],[25.4,-14,12],[35.6,-3.4,12],[51,-4.4,12],[65,-13.8,12],[80,-20.4,12.4],[96,-15.4,13],[105.6,-1,13],[107,17,13],[102,35,13],[91.6,49.6,13],[74,60,13],[52,64,13]]
export const loop='Kisarundan'
export const roads=[
 {name:loop,kind:'street',verge:3.2,pts:round},
 // Out from the paddock and in again, and the road that everybody came by.
 {name:'Infarten',kind:'street',verge:1.6,pts:[[60,92,7.4],[72,84,7.4],[84,72,7.4],[92,56,7.6]]},
 {name:'Utfarten',kind:'street',verge:1.6,pts:[[-46,94,7.4],[-62,86,7.4],[-74,74,7.4],[-80,58,7.6]]},
 {name:'Mot Kisa',kind:'street',verge:1.6,pts:[[-60,112,7.6],[-88,116,7.2],[-116,112,7.2],[-136,104,7.2],[-172,100,7.2]]}
]
export const stops=[[-138,103.4,-.99,-.12,7.4]]
const blob=([x,z],[a,b],seed,n=48,edge=.05)=>Array.from({length:n},(_,i)=>{const t=i/n*2*PI,p=.72,c=cos(t),s=sin(t),r=1+edge*sin(3*t+seed)+edge*.7*sin(5*t+seed*2);return [x+a*r*Math.sign(c)*Math.abs(c)**p,z+b*r*Math.sign(s)*Math.abs(s)**p]})
export const glades=[
 {kind:'gard',name:'Depån',line:blob([0,100],[72,24],.6)},
 // Everything inside the loop is open, with deep snow: a short cut that costs
 // more than it saves, and nothing that hides the others.
 {kind:'aker',name:'Innerplan',line:round.slice(0,-1).map(([x,z])=>[x,z])}
]
export const lakes=[]
export const mouths=[[-55,84,-58,96],[52,84,50,98]]
export const yards=[glades[0].line]
// The club house with the coffee, the secretariat and the workshop.
export const halls={cottage:[-22,119,7,4,3.2],school:[8,120.4,5.2,3.6,3.1],barn:[46,119.4,8.4,4.6,4.6]}
export const coats={cottage:'falu',school:'gul',barn:'falu'}
export const doorways=[nowhere,nowhere-60],masts=[[nowhere,nowhere]],shelters=[[nowhere,nowhere]],flagpoles=[[nowhere,nowhere]],hedges=[[nowhere,nowhere,nowhere+9]]
export const station={x:nowhere,z:nowhere,truck:[nowhere-20,nowhere],totem:[nowhere-40,nowhere]}
export const trucks=[],planters=[],poles=[],guards=[],bollards=[],shopRails=[]
// Lights round the track, as in every winter race. The arm reaches in over it.
export const streetLamps=[[32,74.6,0,-1],[-10,74.4,0,-1],[-52,71.6,0,-1],[-108,26,1,0],[-84,-24.4,.35,.94],[-28,-37,-1,0],[-58.6,-84,.75,.66],[-2,-103.4,0,1],[53.6,-70,-.85,.5],[15.6,-22,1,0],[80,-30.4,0,1],[117,14,-1,0],[96,63,-.6,-.8],[-6,100,0,1],[34,100,0,1]]
export const heaps=[[-66,99,4,3,1.8],[66,107,4,3.2,1.9],[24,122,3.4,2.4,1.5],[-52,121,4.4,2.8,1.8],[62,-68,4,3.4,1.9],[-116,40,3.4,4,1.8]]
export const mooseSpots=[[-118,-30,1.4],[122,-46,-1.4],[60,-96,.4]]
export const goat=[-2,-58,1.2],angler=[nowhere,nowhere,0],gnome=[-34,126,.5],wreck=[-66,-56,2.2]
export const hares=[[-8,16,2.4],[30,26,.5],[-70,-40,2.2],[72,-40,1.2]]
// Bales where the track turns. They stop a car more gently than the trees do.
export const bales=[...[0,1].flatMap(j=>Array.from({length:5-j},(_,i)=>[58+1.42*(i+j*.5),96,j,0]))]
export const timber=[[64,-92,9.5,.2],[-104,64,8.5,1.2]]
export const tower=[0,50],jetty=[nowhere,nowhere,8]
export const rocks=[[-118,4,1.9],[-70,-96,2.2],[-24,-108,1.5],[58,-88,1.8],[118,-16,2.1],[122,44,1.6],[-112,58,1.4],[88,-70,2.4]]
export const portals=[]
// The gate over the start line: place and half the width between its legs.
export const gantry=[14,64.4,8.3],posts=[-1,1].map(s=>[gantry[0],gantry[1]+s*gantry[2]])
// Arrows on the outside of the three tightest corners.
export const chevrons=round.slice(1,-1).flatMap(([x,z],i)=>{const [a,b]=round[i],[c,d]=round[i+2],bend=(x-a)*(d-z)-(z-b)*(c-x),l=hypot(x-a,z-b)*hypot(c-x,d-z);return Math.abs(bend/l)>.62?[[x,z,bend>0?1:-1]]:[]})
// The fence in front of those who watch, between the paddock and the straight.
export const fences=[[-40,80,-12,80],[12,80,46,80],[-10,41,14,41]]
export const walls=[]
const start=[24,64.5,PI/2]
export const zones=[{name:'Startplattan',at:start},{name:'Depån',at:[-2,104,PI/2]},{name:'Hårnålen',at:[2,-92.6,-PI/2]},{name:'Innerplan',at:[-30,22,-1.2]}]
// They have come to watch and stand in rows behind the fences.
export const snowmen=[...Array.from({length:7},(_,i)=>[-37+3.9*i,83.4+.7*(i%2),.1*sin(i*2.3),i%5,.92+.1*(i%3)]),...Array.from({length:8},(_,i)=>[14+4.1*i,83.2+.8*(i%2),.1*sin(i*1.7+1),(i+2)%5,.9+.1*(i%3)]),
 [-6,38,PI,1,1.06],[2,37.4,PI,3,.96],[9,38.2,PI,0,1.02],[-2,-58,2.4,4,1.1],[-70,-44,-1.4,2,1],[66,-42,1.6,1,1.05]]
export const ring={x:0,z:24,r:9.6}
export const signs=[]
export const letterboxes=[nowhere,nowhere,0]
// Vehicles in the paddock that nobody races today.
export const visitors=[
 {at:[-38,110,.1],model:'van',name:'KARGA|320',side:'VINTERHJÄLPEN|SNÖRÖJNING · SANDNING · TAKSKOTTNING',colour:0xdfe2e0,number:'KRT 21L',dirt:.95,frost:.3,snow:.4,cover:'swept',askew:.02},
 {at:[-30,93,1.7],model:'estate',name:'FALKA|2.5 T',colour:0x16304c,metallic:.8,number:'JDN 497',dirt:.65,frost:.35,snow:.4,cover:'swept',askew:-.04},
 {at:[28,112,3.0],model:'rover',name:'SKARV|3.0 D',colour:0x9c8f74,number:'CRT 628',dirt:.9,frost:.5,snow:.6,cover:'swept',askew:-.02},
 {at:[...wreck],model:'saloon',name:'VIKA|1.6 GL',colour:0xa8641e,number:'OJD 013',dirt:1,frost:.5,snow:1,cover:'buried'},
 // The five others in the heat, two abreast on the grid. See rivals.js.
 ...[['saloon','VIKA|16',0xc62a1e,'KNA 016',.0],['hatch','TRANA|7',0xf0b41c,'KNA 007',.1],['estate','FALKA|45',0x1c56a8,'KNA 045',.0],['saloon','VIKA|33',0x2b8a4a,'KNA 033',.1],['hatch','TRANA|71',0xe8e6de,'KNA 071',.0]]
  .map(([model,name,colour,number,frost],i)=>({at:[start[0]+[-6,1,1,8,8][i],start[1]+[3.1,-3.1,3.1,-3.1,3.1][i]-.2,-PI/2],model,name,colour,number,dirt:.9,frost,snow:0,awake:1,rival:i+1}))
]
