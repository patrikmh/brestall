// The troll woods north of Ulrika: narrow gravel roads between old spruces. They
// are drawn off a satellite map of the real roads, at half a metre for every
// point on the map: one by Kävarp in the west, one by Skuggebo in the east, and
// the link between them at Ingvastebo. In real life the way round is some ten times as long. Only
// numbers here, see site.js for what is made of them.
const {sin,cos,PI,hypot,min,max}=Math
// A place on the map becomes metres in the game. North is up on both.
export const at=(px,py,...more)=>[(px-575)/2,(py-1360)/2,...more]
export const site={x0:-184,z0:-410,w:360,h:820}
// Things that this place does without are put where nobody comes.
const nowhere=-5000

// The way round, from the square in Ulrika up past Kävarp, over to Ingvastebo
// and home by Skuggebo. The third number is the width.
const round=[[676,2068,10],[652,2056,9.4],[630,2030,9],[612,1994,8.6],[600,1960,8.6],[566,1936,8.6],[534,1908,8.8],[520,1874,9],[492,1856,9],[452,1846,8.8],[414,1824,8.8],[384,1796,8.8],
 [360,1752,8.8],[342,1708,8.8],[322,1668,8.8],[306,1628,9.2],[312,1588,9.2],[320,1550,9],[334,1508,9],[362,1466,8.8],[370,1410,8.8],[374,1350,8.8],[372,1302,8.8],[384,1250,8.8],[387,1190,8.8],[398,1120,8.8],
 [408,1050,8.8],[428,992,8.8],[428,900,8.8],[422,826,8.8],[414,760,8.8],[404,704,9.2],[398,664,9.8],[420,638,9.6],[464,644,8.6],[512,664,8.6],[552,684,8.6],[600,682,8.8],[642,688,9.2],[664,716,9.2],
 [664,764,8.6],[670,820,8.2],[680,874,8.6],[668,916,8.6],[656,964,8.2],[642,1022,8.2],[622,1064,8.2],[602,1108,8.2],[584,1148,8.2],[588,1200,8.2],[616,1244,8.2],[648,1284,8.4],[660,1332,8.4],[656,1384,8.4],
 [670,1430,8.6],[662,1482,8.8],[658,1524,8.8],[680,1562,8.6],[690,1612,8.2],[699,1666,8.2],[710,1722,8.6],[702,1772,9],[676,1802,8.8],[668,1846,8.4],[672,1900,8.4],[680,1950,8.4],[688,2000,8.8],[682,2042,9.4],[676,2068,10]]
// Wide enough to hang the tail out, with room beside it for when it goes wrong.
const road=(name,kind,pts,verge)=>({name,kind,verge:verge+(kind==='trail'?.3:.7),pts:pts.map(([a,b,w])=>at(a,b,w*(kind==='trail'?.70:.81)))})
// Nobody has ever straightened a road like this. Between the crossings it winds
// round one large tree after the other.
function winding({pts,...rest},still){
 const out=[],n=pts.length,p=i=>pts[max(0,min(n-1,i))];let s=0,last=null
 for(let i=0;i<n-1;i++){
  const [a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)],m=max(1,Math.round(hypot(c[0]-b[0],c[1]-b[1])/7))
  for(let j=0;j<m;j++){const t=j/m,[x,z]=[0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3));out.push([x,z,b[2]+(c[2]-b[2])*t])}
 }
 out.push(pts.at(-1))
 return {...rest,pts:out.map(([x,z,w],i)=>{
  const [a,b]=out[max(0,i-1)],[c,d]=out[min(out.length-1,i+1)],l=hypot(c-a,d-b);if(last)s+=hypot(x-last[0],z-last[1]);last=[x,z]
  const near=min(...still.map(([u,v])=>hypot(u-x,v-z))),k=max(0,min(1,(near-9)/16)),o=k*k*(3-2*k)*(2.5*sin(s*.090)+1.4*sin(s*.047+1))
  return [x-(d-b)/l*o,z+(c-a)/l*o,w]
 })}
}
// verge: how far out beside the road a car can get before the bank stops it.
const lanes=[
 road('Ulrikarundan','street',round,1.9),
 road('Mot Rimforsa','street',[[690,2078,7.6],[736,2080,7.4],[792,2050,7.4],[832,2002,7.4],[842,1952,7.4],[834,1896,7.4],[844,1834,7.4],[872,1782,7.4],[920,1766,7.4],[960,1764,7.4]],1.7),
 road('Mot Österbymo','street',[[668,2076,7.4],[640,2116,7.2],[610,2150,7.2],[600,2200,7.2]],1.7),
 road('Mot Nykil','street',[[392,664,7.6],[366,630,7.4],[352,580,7.2],[352,520,7.2]],1.7),
 road('Mot Linköping','street',[[656,694,7.6],[694,676,7.4],[722,652,7.4],[738,612,7.4],[772,584,7.4],[840,570,7.4],[960,560,7.4]],1.7),
 // Tracks for tractors and timber lorries, right through the woods.
 road('Skuggebostigen','trail',[[390,1206,5],[424,1222,5],[462,1212,5],[500,1190,5],[540,1176,5],[586,1170,5]],1.5),
 road('Trollstigen','trail',[[370,1396,5.6],[408,1406,5.6],[448,1390,5.6],[500,1376,5.6],[546,1372,5.6],[584,1392,5.6],[620,1398,5.6],[658,1384,5.6]],1.5),
 road('Timmervägen','trail',[[524,1884,5],[560,1866,5],[596,1866,5],[634,1850,5],[668,1850,5]],1.5),
 road('Mosstigen','trail',[[706,1744,5],[742,1738,5],[784,1744,5],[824,1766,5],[862,1794,5]],1.5)
]
const crossings=lanes.slice(1).flatMap(r=>[r.pts[0],r.pts.at(-1)]).concat([lanes[0].pts[0]])
export const roads=[winding(lanes[0],crossings),...lanes.slice(1)]
// Where a road is closed: the place and the way that leads out of here.
const stop=(a,b,c,d,w)=>{const [x,z]=at(a,b),[u,v]=at(c,d),l=hypot(u-x,v-z);return [x,z,(u-x)/l,(v-z)/l,w]}
export const stops=[stop(900,1770,960,1764,7.4),stop(603,2166,600,2200,7.2),stop(352,558,352,520,7.2),stop(880,566,960,560,7.4)]

// An uneven round, as woods and water have them.
function blob([px,py],[a,b],turn=0,seed=0,n=44){
 const [x,z]=at(px,py),c=cos(turn),s=sin(turn)
 return Array.from({length:n},(_,i)=>{const t=i/n*2*PI,r=1+.09*sin(2*t+seed)+.07*sin(3*t-seed*1.7)+.035*sin(5*t+seed*2.3),u=a*r*cos(t),v=b*r*sin(t);return [x+u*c-v*s,z+u*s+v*c]})
}
// Open land that can be driven on: glades among the old trees, a bog, fields
// and yards. The snow is deep there, except in the yards.
export const glades=[
 {kind:'glanta',name:'Norra gläntan',line:blob([462,756],[25,22],.2,1)},
 {kind:'glanta',name:'Östra gläntan',line:blob([733,884],[26,27],0,2.4)},
 {kind:'aker',name:'Kävarps åker',line:blob([330,1196],[30,37],.1,.6)},
 {kind:'aker',name:'Skuggebo åker',line:blob([500,1206],[24,17],-.1,3.1)},
 {kind:'glanta',name:'Packarp',line:blob([728,1440],[31,24],.1,4)},
 {kind:'glanta',name:'Västra gläntan',line:blob([376,1590],[28,25],.3,5)},
 {kind:'glanta',name:'Timmergläntan',line:blob([596,1872],[21,15],0,1.6)},
 {kind:'glanta',name:'Mossgläntan',line:blob([782,1736],[22,14],.2,2)},
 {kind:'gard',name:'Ulrika',line:blob([668,2064],[27,20],.05,.4)},
 {kind:'gard',name:'Skuggebo',line:blob([558,1130],[17,17],0,2)},
 {kind:'gard',name:'Ingvastebo',line:blob([706,734],[21,19],.2,1)},
 {kind:'glanta',name:'Trollgläntan',line:blob([510,1376],[22,16],0,.9)},
 {kind:'mosse',name:'Trollmossen',line:blob([752,1838],[41,23],-.55,1.2)}
]
export const lakes=[]
// Where the bank opens towards each of them: from the nearest place on a road
// and well into the open.
const middle=line=>[0,1].map(k=>line.reduce((a,p)=>a+p[k]/line.length,0))
export const mouths=glades.map(({line})=>{
 const [x,z]=middle(line);let best=[1e9];for(const {kind,pts} of roads)if(kind!=='trail')for(const [u,v] of pts)for(const [a,b] of line){const d=hypot(a-u,b-v);if(d<best[0])best=[d,u,v,a,b]}
 const [,u,v,a,b]=best;return [u,v,a+(x-a)*.5,b+(z-b)*.5]
})
const beside=([a,b,c,d],x,z)=>{const t=max(0,min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));return hypot(x-a-(c-a)*t,z-b-(d-b)*t)}
export const yards=glades.filter(g=>g.kind==='gard').map(g=>g.line)

// ── What stands there ──
// Buildings as centre, half width, half depth and height.
export const halls={
 cottage:[...at(520,1094),5.2,3.7,3.1],barn:[...at(497,1152),7.6,4.6,4.4],
 church:[...at(752,2012),10,5.2,6.2],tower:[...at(724,2012),2.9,2.9,12.5],
 school:[...at(596,2098),7,4,3.6],white:[...at(730,2132),5.2,3.7,3.1],yellow:[...at(790,2106),5.2,3.7,3.1],red:[...at(556,2010),5.2,3.7,3.1],
 mill:[...at(752,700),9.4,5.2,5],miller:[...at(764,762),5.2,3.7,3.1],
 hay:[...at(268,1150),7.6,4.6,4.4],west:[...at(262,1240),5.2,3.7,3.1]
}
// Colours of the houses: walls and roof.
export const coats={cottage:'falu',barn:'falu',school:'gul',white:'vit',yellow:'gul',red:'falu',mill:'falu',miller:'vit',hay:'falu',west:'falu'}
export const doorways=[nowhere,nowhere-60],masts=[[nowhere,nowhere]],shelters=[[nowhere,nowhere]],flagpoles=[[nowhere,nowhere]],hedges=[[nowhere,nowhere,nowhere+9]]
export const station={x:nowhere,z:nowhere,truck:[nowhere-20,nowhere],totem:[nowhere-40,nowhere]}
export const trucks=[],planters=[],poles=[],guards=[],bollards=[],shopRails=[]
export const streetLamps=[[...at(609,2060),1,0],[...at(716,2034),-.8,.6],[...at(690,2114),-.2,-.98],[...at(584,1994),.95,-.3],[...at(764,2092),-.3,-.95],[...at(684,668),-.5,.87],[...at(618,1100),-.88,-.47]]
export const heaps=[[...at(634,2094),3.6,3,1.9],[...at(716,2100),3.2,3.6,1.6],[...at(738,758),4.6,3.6,2.2],[...at(533,1121),2.6,3.4,1.5],[...at(392,640),3,2.6,1.4],[...at(654,672),3.4,2.6,1.5]]
export const mooseSpots=[[...at(480,730),1.9],[...at(772,868),-1.2],[...at(306,1238),1.4],[...at(772,1430),-1.6],[...at(398,1620),2.6],[...at(806,1722),.4]]
export const goat=[...at(621,2077),1.4],angler=[nowhere,nowhere,0],gnome=[...at(500,1118),.5],wreck=[...at(436,1236),2.2]
export const hares=[[...at(330,1170),2.4],[...at(500,1210),.5],[...at(728,1450),2.2],[...at(464,770),1.2],[...at(740,900),2.6],[...at(596,1876),-2],[...at(384,1600),1.4]]
export const bales=[...[0,1].flatMap(j=>Array.from({length:6-j},(_,i)=>[at(290,1180)[0]+1.42*(i+j*.5),at(290,1180)[1],j,0])),[...at(330,1220),0,.6],[...at(344,1174),0,1.2],[...at(312,1156),0,.3],[...at(486,1222),0,.9],[...at(520,1212),0,.2]]
export const timber=[[...at(446,716),9.5,.2],[...at(716,926),9.5,.9],[...at(776,734),10.5,1.45],[...at(376,1634),8.5,-.3],[...at(596,1896),8.5,0]]
export const tower=at(276,1206),jetty=[nowhere,nowhere,8]
// Boulders that the ice left, or trolls that the sun caught. Large ones lean out
// over the road from both sides, and a few lie about in the glades.
export const rocks=[[...at(746,1404),2.2],[...at(436,790),1.8],[...at(758,920),2.4],[...at(358,1550),1.4],[...at(420,1590),1.9],[...at(616,1850),1.2],[...at(760,1716),1.6],[...at(706,1478),1.5],[...at(770,1460),2.6],[...at(490,800),1.3],[...at(700,858),1.1],[...at(524,1392),2.7],[...at(492,1362),1.7],[...at(804,1812),2.3],[...at(716,1870),1.5],
 ...roads[0].pts.flatMap(([x,z,w],i,all)=>{
  const [a,b]=all[max(0,i-1)],[c,d]=all[min(all.length-1,i+1)],l=hypot(c-a,d-b),die=k=>((sin(i*12.9898+k*78.233)*43758.5453)%1+1)%1,s=die(1)<.5?-1:1,r=1.1+2.2*die(2)**1.6,o=s*(w/2+1.9+r*.8+1.6*die(3)),u=x-(d-b)/l*o,v=z+(c-a)/l*o
  return i%3||die(4)<.22||mouths.some(m=>beside(m,u,v)<r+6.5)||crossings.some(p=>hypot(p[0]-u,p[1]-v)<13)||glades.some(g=>{const n=g.line.length,m=[0,1].map(k=>g.line.reduce((q,p)=>q+p[k]/n,0)),out=max(...g.line.map(p=>hypot(p[0]-m[0],p[1]-m[1])));return hypot(m[0]-u,m[1]-v)<out+3})?[]:[[u,v,r]]
 })]
// Where a storm has felled a tree that got stuck on its way down, right over
// the road, as a place on the map.
export const portals=[at(336,1694),at(428,900),at(676,860),at(612,1236),at(688,1600),at(512,664)]
export const fences=[[at(300,1132)[0],at(0,1132)[1],at(352,1132)[0],at(0,1132)[1]],[at(466,1168)[0],at(0,1168)[1],at(508,1168)[0],at(0,1168)[1]]]
export const walls=[[at(742,1974)[0],at(0,1986)[1],at(806,1974)[0],at(0,1986)[1]],[at(478,1238)[0],at(0,1236)[1],at(524,1238)[0],at(0,1236)[1]]]
// The way the start places face: 0 is north and a quarter turn is west.
const start=(name,px,py,way)=>{
 const [x,z]=at(px,py),p=roads[0].pts;let k=1,best=1e9;p.forEach(([u,v],i)=>{const d=hypot(u-x,v-z);if(i&&i<p.length-1&&d<best){best=d;k=i}})
 return {name,at:[p[k][0],p[k][1],Math.atan2((p[k-1][0]-p[k+1][0])*way,(p[k-1][1]-p[k+1][1])*way)]}
}
export const zones=[start('Ulrika',612,1994,1),start('Ingvastebo',556,684,1),start('Skuggebo',602,1108,1),{name:'Trollmossen',at:[...at(752,1838),-1]}]
// Snowmen: where, the way they look, which kind and how tall.
export const snowmen=[[...at(701,2094),2.4,0,1.05],[...at(716,2100),.6,2,1],[...at(560,1106),-2,1,1],[...at(690,756),1.1,4,1],[...at(446,776),1.6,3,1.08],[...at(752,900),-1.4,0,1.1],[...at(322,1204),1.7,1,1.12],[...at(494,1200),.3,2,.95],
 [...at(540,1384),1.2,4,1],[...at(744,1450),2.7,3,1],[...at(388,1582),-1.2,0,1],[...at(610,1864),2,1,1],[...at(782,1730),.2,2,1.04],[...at(402,1752),-.8,4,.9]]
// Where the car slides round in the title: out on the bog.
export const ring={x:at(752,1838)[0],z:at(752,1838)[1],r:9.6}
// Signs along the way round: what kind, the place on the map, whom they face (1
// is whoever sets off north past Kävarp) and what they say.
export const signs=[
 ['ort',632,2032,-1,'Ulrika'],['ort',690,1992,1,'Ulrika'],['ort',372,1302,1,'Kävarp'],['ort',400,1104,-1,'Kävarp'],['ort',560,684,1,'Ingvastebo'],['ort',668,812,-1,'Ingvastebo'],['ort',624,1060,1,'Skuggebo'],['ort',620,1250,-1,'Skuggebo'],
 ['troll',528,1894,1,'0–5 km'],['troll',676,1920,-1,'0–5 km'],['troll',400,1060,1,'0–5 km'],['alg',336,1694,1,'0–5 km'],['alg',428,940,1,'0–5 km'],['alg',664,1444,-1,'0–5 km'],['alg',668,790,1,'0–5 km'],
 ['vag',412,742,1,'Nykil',-1,'Ingvastebo',1],['vag',624,684,1,'Linköping',-1,'Skuggebo',1],['vag',676,1932,1,'Österbymo',1,'Rimforsa',-1],['fart',596,1956,-1,'50'],['fart',684,1964,1,'50'],['fart',604,1104,1,'50'],
 ['park',664,1404,1,'Packarps naturreservat'],['park',662,1476,-1,'Packarps naturreservat']]
export const letterboxes=[...at(609,1122),-1.1]
// Parked cars: in Ulrika, at the sawmill, with the people in Skuggebo, and the one
// that somebody left in the woods.
export const visitors=[
 {at:[...at(702,2028),-.7],model:'saloon',name:'VIKA|1.8 GLi',colour:0x1f3a2c,metallic:.4,number:'BSE 85P',dirt:.75,frost:.5,snow:1,cover:'deep',askew:.03},
 {at:[...at(712,2040),-.75],model:'estate',name:'FALKA|2.5 T',colour:0x16304c,metallic:.8,number:'JDN 497',dirt:.65,frost:.35,snow:.4,cover:'swept',askew:-.04},
 {at:[...at(664,2106),1.55],model:'hatch',name:'TRANA|1.4',colour:0x9a1418,number:'MTP 883',dirt:.55,frost:.45,snow:.95,cover:'deep',askew:.05},
 {at:[...at(736,756),2.4],model:'van',name:'KARGA|320',side:'VINTERHJÄLPEN|SNÖRÖJNING · SANDNING · TAKSKOTTNING',colour:0xdfe2e0,number:'KRT 21L',dirt:.95,frost:.3,snow:.7,cover:'deep',askew:.02},
 {at:[...at(724,712),1.2],model:'rover',name:'SKARV|3.0 D',colour:0x9c8f74,number:'CRT 628',dirt:.9,frost:.5,snow:1,cover:'deep',askew:-.02},
 {at:[...at(540,1112),.6],model:'estate',name:'FALKA|1.8',colour:0xb9bfc3,metallic:1,number:'HUG 72E',dirt:.8,frost:.5,snow:.7,cover:'swept',askew:-.05},
 {at:[...wreck],model:'saloon',name:'VIKA|1.6 GL',colour:0xa8641e,number:'OJD 013',dirt:1,frost:.5,snow:1,cover:'buried'}
]
