// The site plan of Depot Mantorp, measured from the air. Metres, with the shop
// front along x and z growing towards the big road in the south. Physics,
// snow, light and both renderers read the same plan.
// There are three of them: this one, the woods by Ulrika in ulrika.js and the
// lake in ammern.js. The one that has been chosen in bana.js is what everybody
// else gets to see. The lake has the same names for its things as this file.
import {skogen,atLake,folkrace} from './bana.js?v=72'
import {follow,polygon,chart,railings} from './outline.js?v=56'
import * as ulrika from './forestplan.js?v=72'
import * as ammern from './ammern.js?v=72'
export {follow,polygon}
const other=atLake?ammern:null
const {min,max,hypot,abs,floor,sin,cos,sqrt,PI}=Math
export const site=skogen?ulrika.site:other?.site??{x0:-144,z0:-312,w:464,h:560}
const midX=site.x0+site.w/2,midZ=site.z0+site.h/2

// The track ends here. Everything inside can be driven on. In the woods it is
// the roads and the glades that are open, see survey().
export const limit=skogen?null:other?.limit??[[-116,-41],[-111.7,-100],[-111,-130],[-108,-158],[-106,-172],[-98,-190],[-90,-206],[-84,-219],[-68,-230],
 [-50,-243],[-20,-258],[0,-266],[22,-276],[36,-285],[46,-291],[63,-291],[80,-283],[115,-259],[200,-216],[250,-191],[264,-176],
 [274,-151],[287,-111],[298,-81],[290,-50],[272,-20],[268,20],[267,48],[262,70],[248,93],[228,109],[210,120],[197,140],[185,162],
 [166,198],[148,213],[132,229],[109,233],[45,231],[0,223],[-39,216],[-73,207],[-100,193],[-120,183],[-121.5,175],[-118,161],
 [-113,148],[-112,125],[-121,75],[-120,25]]

// Centre lines as x, z and width. Kinds: main has two lanes each way and a
// kerbed island, street is an ordinary two-lane road, lane has no markings
// and a trail is only packed snow.
export const roads=skogen?ulrika.roads:other?.roads??[
 {kind:'street',pts:[[-230,142,7.4],[-60,142,7.4],[6,142,7.6]]},
 {kind:'main',pts:[[6,142,9],[26,140.6,15],[70,138.4,16.6],[103,137.5,17],[240,137,17],[400,135,17]]},
 {name:'Runvägen',kind:'street',pts:[[-85.6,142,7],[-85.6,20,7],[-86.5,-60,7],[-87,-119,7]]},
 {kind:'street',pts:[[-230,-119,6.4],[-68,-119.5,6.4]]},
 {kind:'lane',pts:[[-68,-119.5,6.4],[-66,-101,6.2],[-66.5,-86,6.2],[-74,-78.5,6.2],[-86.6,-75.5,6.2]]},
 {kind:'lane',pts:[[-68,-119.5,6.4],[-69,-150,6.4],[-69,-174,6.4],[-62,-184.5,6.4],[-36,-197,6.4],[0,-216,6.4],[42,-240,6.4]]},
 {name:'Bygdevägen',kind:'street',pts:[[-190,-128,6.4],[-128,-163,6.4],[-100,-177,6.4],[-75,-193,6.4],[-50,-207,6.4],[-12,-229,6.4],[26,-252,6.4],[76,-276.5,6.4]]},
 {kind:'lane',pts:[[-47,-208,6],[-35,-196,6]]},
 {kind:'lane',pts:[[31,-254,9],[43,-239,9]]},
 {kind:'lane',pts:[[-68,-157,5.8],[-38,-157.5,5.8],[-31,-152,5.8],[-30.6,-120,5.8],[-30.6,-92,5.8],[-30.2,-81.5,5.8],[-26.6,-73.6,5.8],[-14,-67.6,6.4]]},
 {kind:'lane',pts:[[80,-198,7.4],[80.2,-130,7],[80.4,-66,7.6]]},
 {name:'Hedvägen',kind:'street',pts:[[59,36.5,7.4],[160,37,7.4],[257,38.4,7.4]]},
 {kind:'lane',pts:[[59,34,8.4],[59,62,8.4]]},
 {name:'Hedvägen',kind:'street',pts:[[59,60,9],[74,61,9.6],[87,67.5,10.4],[95.5,81,11],[98.4,100,11],[101,120,11.4],[103.4,137,12]]},
 {name:'Hedvägen',kind:'street',pts:[[243,-206,7],[247,-130,7],[251,-50,7],[256,14,7],[257.4,40,7.2],[255,58,7.4],[246,76,7.4],[229,91,7.4],[208,100,7.4],[186,104,7.2],[150,104.4,7.2],[99,104,7.6]]},
 {kind:'main',pts:[[262,-420,17],[272,-180,17],[277,-120,17],[283,-40,17],[290,60,17],[298,190,17],[306,360,17]]},
 {kind:'street',pts:[[-33.4,142,7],[-33.6,190,7],[-35,207,7],[-41,228,7],[-52,270,7]]},
 {kind:'street',pts:[[103.4,137,12],[96,158,8],[95,172,7.4],[99,190,7.4],[105,212,7.4],[111,236,7.4],[121,280,7.4]]},
 {kind:'lane',pts:[[104,221,7.4],[131,221,7]]},
 {kind:'lane',pts:[[124.8,170,7],[125,221,7]]},
 {kind:'trail',pts:[[84,-64,3.6],[96,-52,3.4],[110,-34,3.4],[113,0,3.4],[112,34,3.6]]},
 {kind:'trail',pts:[[110,-34,3.4],[114,-90,3.4],[112,-150,3.4],[106,-205,3.4],[92,-245,3.4],[78,-272,3.8]]},
 {kind:'trail',pts:[[113,-88,3.4],[150,-96,3.4],[196,-118,3.4],[245,-128,3.6]]},
 // Down to the ice from the north and from Hedvägen, and the way to the farm.
 {kind:'trail',pts:[[171,-106,4],[177,-90,4.2],[180,-68,5]]},
 {kind:'lane',pts:[[148,37,6],[152,20,5.4],[161,3,5.6],[168,-17,6.4]]},
 {kind:'trail',pts:[[111.6,-146,3.8],[124,-153,3.8],[139,-157,4],[157,-160.6,4.6]]}
]
// The lake in the field. Wind and skaters keep most of the ice clear.
const pond=Array.from({length:48},(_,i)=>{
 const a=i/48*2*PI,r=1+.10*sin(2*a+.6)+.075*sin(3*a-1.1)+.035*sin(5*a+2)
 return [183+46*r*cos(a),-36+33.5*r*sin(a)]
})
export const lakes=skogen?ulrika.lakes:[other?.limit??pond],lake=lakes.at(-1)
const around=lakes.map(l=>[0,1].flatMap(k=>[min(...l.map(p=>p[k])),max(...l.map(p=>p[k]))]))
// Metres to the shore, negative out on the ice.
export const shore=skogen?(x,z)=>lakes.reduce((d,l,i)=>{const [a,b,c,e]=around[i];return x<a-20||x>b+20||z<c-20||z>e+20?d:min(d,polygon(l,x,z))},20)
 :other?.shore??((x,z)=>abs(x-183)>66||abs(z+36)>54?20:polygon(lake,x,z))
// Asphalt that is ploughed as a whole.
export const yards=skogen?[...ulrika.yards,...lakes]:other?.yards??[
 [[-17,-75.4],[84.4,-75.4],[84.4,-66],[-17,-66]],
 [[-75,-70.6],[-14,-70.6],[75.6,-70.6],[84.4,-70.6],[83.4,-62],[76.7,-56],[76.7,32],[70,40],[70,58],[70.8,68],[70.8,126],[66,128],[-70,128],[-75,123],[-75,66],[-82,65],[-82,58],[-75,57]],
 [[-64,-186],[-38,-198],[-22,-203],[-22,-161],[-64,-159]],
 [[-27,-201],[0,-213.5],[42,-237],[54,-242],[62,-234],[75,-216],[83.6,-199],[83.6,-191],[-17,-191],[-27,-191]],
 [[-67,-101],[-30,-101],[-30,-92],[-67,-92]],[[-67,-87],[-29,-87],[-16,-66],[-75,-66],[-75,-77]],
 [[147.4,35],[213.4,35],[213.6,80],[208,88.6],[163,88.6],[158.6,94],[158,104],[146.4,104],[146.4,88]],
 [[-52,174],[-37,174],[-37,206],[-41,226],[-52,232],[-70,234],[-70,230],[-52,230]],
 [[112,165],[129,165],[129,211],[190,211],[190,236],[112,236]],
 // The ice, and the yard between the cottage and the barn.
 lake,[[141,-163.4],[172,-165],[176,-171],[160,-175],[141,-171]]
]
// Solid buildings: centre, half width, half depth, height.
export const halls=skogen?ulrika.halls:other?.halls??{
 depot:[29,-135,46,60,8],annex:[-22.6,-138.5,5.6,26.5,5.2],annexFront:[-21,-89,4,11,4.4],kiosk:[38.7,37,3.6,6.8,3.4],
 furniture:[-137,-88,33,11,7],furnitureSouth:[-137,-51,33,14,7],shed:[50.4,-247.6,5,3.6,3],
 cottage:[149,-179.6,5.2,3.7,3.1],barn:[171.6,-181.4,10,5.6,4.6],
 stable:[-83.2,194.8,4.8,10.2,4.4],travel:[-59.5,202,7.5,27,5.6],cars:[165,187.6,35,21.4,7.4],service:[205.5,59.3,4.8,8.2,3.8]
}
export const doorways=skogen?ulrika.doorways:other?.doorways??[-1,60]
export const masts=skogen?ulrika.masts:other?.masts??[-52,0,52].flatMap(x=>[-34,34,96].map(z=>[x,z]))
export const shelters=skogen?ulrika.shelters:other?.shelters??[[-35,-55],[4,-55],[45,-55],[-13,-13],[-61,-30],[66,9]]
// Places where people have been standing and walking.
export const stops=other?.stops??shelters
export const station=skogen?ulrika.station:other?.station??{x:168,z:63.6,truck:[187.4,60],totem:[151.5,46.5]}
export const flagpoles=skogen?ulrika.flagpoles:other?.flagpoles??Array.from({length:8},(_,i)=>[74.6-.2*i,-50+9.8*i])
// Each street lamp stands beside the road and reaches out over it.
export const streetLamps=skogen?ulrika.streetLamps:other?.streetLamps??[[-101,135.8,0,1],[-59,135.8,0,1],[-17,135.8,0,1],[24,131.4,0,1],[64,128.6,0,1],[140,126.8,0,1],[178,126.8,0,1],
 [109.6,74,-1,0],[107.6,112,-1,0],[84,31.4,0,1],[122,31.6,0,1],[220,32,0,1],[249.3,-8,1,0],[245,-72,1,0],[241,-150,1,0],
 [-91,104,1,0],[-91,62,1,0],[-91,20,1,0],[-91.6,-22,1,0],[-92,-64,1,0],[-74,-138,1,0],[-66,-203.6,.5,.87],[-6,-238.2,.5,.87],[52,-270,.5,.87],[-38.4,170.4,1,0]]
// ── The country around ──
// Beyond the map the land rises: wooded hills in the west and the south, low
// ridges in the north and open farmland in the east. The big roads lie in
// cuttings. The same sum is worked out here, for the trees, and on the GPU.
const ramp=(a,b,t)=>{t=max(0,min(1,(t-a)/(b-a)));return t*t*(3-2*t)}
const leave=(k,test)=>ulrika.stops.filter(test).map(s=>{const t=((s[2+(1-k)]>0?1:0)*(k?site.w:site.h)+(k?site.x0:site.z0)-s[1-k])/s[3-k];return s[k]+s[2+k]*t})
const outward=skogen?{west:[],east:leave(1,s=>s[2]>.8),north:leave(0,s=>s[3]<-.8),south:leave(0,s=>s[3]>.8)}:{west:[142,-119,-153],east:[136],north:[266],south:[301,-46,114]}
const rim={west:site.x0+4,east:site.x0+site.w-4,north:site.z0+4,south:site.z0+site.h-4}
function gaps(x,z,near,far){
 let g=1
 for(const [side,on] of [['west',x<rim.west],['east',x>rim.east]])if(on)for(const v of outward[side])g=min(g,ramp(near,far,abs(z-v)))
 for(const [side,on] of [['north',z<rim.north],['south',z>rim.south]])if(on)for(const v of outward[side])g=min(g,ramp(near,far,abs(x-v)))
 return g
}
export function country(x,z){
 if(other)return other.country(x,z)
 const d=hypot(max(abs(x-midX)-site.w/2+6,0),max(abs(z-midZ)-site.h/2+6,0));if(d<=0)return 0
 const tall=skogen?13+7*sin(x*.009+z*.004):4.5+15*(1-ramp(-180,60,x))*ramp(-330,-140,z)+11*ramp(180,330,z)
 const roll=.62+.24*sin(x*.0131+1.7*sin(z*.0083)+.6)+.18*sin(z*.0117-1.1*sin(x*.0071)+2.1)
 return gaps(x,z,9,60)*(ramp(0,190,d)*tall*roll+.55*ramp(0,40,d)*sin(x*.052+2*sin(z*.031))*sin(z*.047+1.3))
}
const cut=(v,axis)=>`g=min(g,smoothstep(9.,60.,abs(p.${axis}-(${v.toFixed(1)}))));`
export const countryGLSL=other?.countryGLSL??`
float country(vec2 p){
 vec2 q=max(abs(p-vec2(${midX.toFixed(1)},${midZ.toFixed(1)}))-vec2(${site.w/2-6}.,${site.h/2-6}.),0.);float d=length(q);if(d<=0.)return 0.;
 float g=1.;
 if(p.x<${rim.west}.){${outward.west.map(v=>cut(v,'y')).join('')}}else if(p.x>${rim.east}.){${outward.east.map(v=>cut(v,'y')).join('')}}
 if(p.y<${rim.north}.){${outward.north.map(v=>cut(v,'x')).join('')}}else if(p.y>${rim.south}.){${outward.south.map(v=>cut(v,'x')).join('')}}
 float tall=${skogen?'13.+7.*sin(p.x*.009+p.y*.004)':'4.5+15.*(1.-smoothstep(-180.,60.,p.x))*smoothstep(-330.,-140.,p.y)+11.*smoothstep(180.,330.,p.y)'};
 float roll=.62+.24*sin(p.x*.0131+1.7*sin(p.y*.0083)+.6)+.18*sin(p.y*.0117-1.1*sin(p.x*.0071)+2.1);
 return g*(smoothstep(0.,190.,d)*tall*roll+.55*smoothstep(0.,40.,d)*sin(p.x*.052+2.*sin(p.y*.031))*sin(p.y*.047+1.3));
}`
// How thickly the woods stand out there, from open field to closed forest. The
// view to the church in the north-west is kept free.
export function wooded(x,z){
 if(other)return other.wooded(x,z)
 if(skogen)return gaps(x,z,7,13)
 const way=Math.atan2(x-40,-z),notch=ramp(.07,.17,abs(Math.atan2(sin(way+.652),cos(way+.652)))),d=hypot(max(abs(x-88)-232,0),max(abs(z+32)-280,0))
 const north=ramp(-250,-330,z),east=ramp(300,340,x)*(1-ramp(170,250,z)),wave=.5+.5*sin(x*.019+1.3*sin(z*.013)+z*.011)
 const thick=min(1,mix(mix(1,.30+.8*wave,north),.12+.55*wave+.5*ramp(120,260,d),east))
 return gaps(x,z,10,17)*notch*thick
}
const mix=(a,b,t)=>a+(b-a)*t
// Every lamp that reaches the ground: x, height, z, strength.
export const lampSites=other?.lampSites??[...masts.map(([x,z])=>[x,15.5,z,1]),...streetLamps.map(([x,z,u,v])=>[x+u*1.4,7.9,z+v*1.4,folkrace?.95:.62])]
// Artics on the south side: middle, half length, turned across, what it pulls.
export const trucks=skogen?ulrika.trucks:other?.trucks??[[-68,87.4,8.3,0,'box'],[-62.6,84.4,8.1,0,'curtain'],[-29.5,88.8,12.4,0,'double'],[-1.4,80.6,8.4,0,'reefer'],
 [13,81,12.2,0,'double'],[19.6,80.5,8.4,0,'curtain'],[58.4,89.6,8.6,0,'tank'],[31,-204.4,4.4,0,'rigid'],[41.6,-203.8,7.9,0,'box']]
export const planters=skogen?ulrika.planters:other?.planters??[[-61,6,1.7,4.6],[-45,15,1.7,4.8],[-61,26,1.7,4.6],[-45,35,1.7,4.6],[-61,45,1.7,4.6],[62.5,-49,1.8,3.2],[62.5,-21,1.8,3]]
export const hedges=skogen?ulrika.hedges:other?.hedges??[[-78.4,-69,-34],[-78.4,-29,6],[-78.4,12,53],[-78.4,72,86]]
// Mountains of ploughed snow: middle, radii, height.
export const heaps=skogen?ulrika.heaps:other?.heaps??[[69,121,6.4,5.4,2.9],[-71.5,121,4.6,6,2.3],[73.5,-31,3.4,9,2],[-19,-178,3.4,7,2.2],[85.6,-211,4.6,5.4,2.5],[209.6,83.6,4,5.2,2.2],[-76.4,-166,3,4,1.4],
 [133,232,5,3.8,2],[25,59.6,5.6,2.6,1.6]]
// ── Along the edges ──
// Places in the woods where the moose may stand, as x, z and heading. The sign
// that warns for him is the closest thing to a clue.
export const mooseSpots=skogen?ulrika.mooseSpots:other?.mooseSpots??[[-107.5,66,1.9],[-108.5,14,1.1],[-96.5,170,2.6],[-76,-215.5,.5],[-106,112,1.5],[-38,-237,.2]]
export const {goat,angler,gnome,wreck}=skogen?ulrika:other??{goat:[35,182,1.28],angler:[197,-47,2.5],gnome:[139.9,-176.4,.5],wreck:[-99.6,-22.5,2.45]}
export const hares=skogen?ulrika.hares:other?.hares??[[176,-150,2.4],[214,-150,.5],[20,-262,2.2],[138,-60,1.2],[60,186,2.6],[226,-24,-2.0],[-100,-12,1.4]]
// Bales in white plastic: x, z, layer and heading.
export const bales=skogen?ulrika.bales:other?.bales??[...[0,1].flatMap(j=>Array.from({length:7-j},(_,i)=>[190.2+1.42*(i+j*.5),-176.4,j,0])),...Array.from({length:6},(_,i)=>[190.2+1.42*i,-179.1,0,0]),
 ...Array.from({length:8},(_,i)=>[233.6+.12*sin(i*2.1),-177+1.5*i,0,PI/2]),[229.4,-158.5,0,.6],[118.6,-121.4,0,.3],[119.9,-120.2,0,1.2],[61,205.6,0,.9],[57.8,207.4,0,.2]]
// Logs in stacks beside Bygdevägen: middle, length along the road and heading.
export const timber=skogen?ulrika.timber:other?.timber??[[-66.8,-207.6,10.5,.51],[-52.4,-215.7,7.5,.51]]
export const {tower,jetty}=skogen?ulrika:other??{tower:[-110.6,97.4],jetty:[199.4,-1.2,9]}
// Every jetty as x, z, length and heading, from the shore and out.
export const jetties=other?.jetties??[[...jetty,0]]
// Boulders that the ice left behind, each with its size.
export const rocks=skogen?ulrika.rocks:other?.rocks??[[127.4,-116.6,2.1],[204.6,-79.4,1.1],[-101.6,86.2,1.2],[-114,43,1.5],[-99.8,-6,1],[-104.6,158.8,1.3],[-83.6,-209.4,1.4],[23.8,-262.5,1.2],[-24,209.6,1.1],[85.6,176.4,1.3],[229,-117,1.2],[132,-31,.9],[216.5,12.4,1.2],[-111,128.6,1],[-90.4,154,.9]]
// Pole fences and dry stone walls, as runs along x or z.
export const fences=skogen?ulrika.fences:other?.fences??[[136.4,-191.6,184.6,-191.6],[136.4,-191.4,136.4,-164.6],[184.8,-191.4,184.8,-170],[203,24.6,240,24.6]]
export function stakes([a,b,c,d]){const n=Math.round(hypot(c-a,d-b)/1.55);return Array.from({length:n+1},(_,i)=>[a+(c-a)*i/n,b+(d-b)*i/n])}
export const walls=skogen?ulrika.walls:other?.walls??[[-20,213.4,24,213.4],[52,219.6,92,219.6],[204,-88.6,204,-112]]
// A run cut up into pieces of about that length: the middle and half of each.
export function pieces(a,b,long){const n=max(1,Math.round(abs(b-a)/long));return Array.from({length:n},(_,i)=>[a+(b-a)*(i+.5)/n,abs(b-a)/n/2])}
export const shopRails=skogen?[]:other?.shopRails??[[7.5,20.5],[22.5,31],[36,46],[48,53]]
// Poles of the power line along the big road.
export const poles=skogen?[]:other?.poles??[-150,-118,-84,-52,-18,14,46,78,132,164,196,228,262,300].map(x=>[x,152.6])
export const zones=skogen?ulrika.zones:other?.zones??[{name:'Parkeringen',at:[43,24,.16]},{name:'Lastbilarna',at:[38,112,1.36]},{name:'Macken',at:[152,38,-2.51]},{name:'Baksidan',at:[-58,-202.4,-1.05]}]

// Where the snowmen stand on the lake. The others are in snowmen.js and ulrika.js.
export const men=other?.men

// Along the shop front: rails, the machines and the posts by the doors.
function front(add){
 for(const [a,b] of shopRails){const n=Math.round((b-a)/1.7);for(let i=0;i<n;i++)add('rail',[a+(b-a)*(i+.5)/n,-70.9,(b-a)/n/2,.08])}
 add('machine',[-12.2,-74.4,3.7,.6],[70.5,-74.4,2.5,.6])
 for(const x of doorways)for(const s of [-1,1]){add('wall',[x+s*4.3,-74.2,1.1,.8]);for(const k of [2.7,3.7])add('post',[x+s*k,-70.6,.1,.1])}
 // The stair tower and the waste press at the back.
 add('wall',[-15.2,-197.2,6.3,4.1]);add('machine',[-4.6,-198.7,1.35,2.8])
}
// Everything that can be hit, as centre, half size and what it is.
export function obstacles(){
 if(other)return other.obstacles()
 const list=[],add=(kind,...rows)=>{for(const r of rows)list.push([...r,kind])}
 if(folkrace){
  for(const [x,a,b] of ulrika.barriers)add('guard',[x,(a+b)/2,.18,(b-a)/2])
  add('wall',[-74,57,3.55,11.3])
  for(const z of [22,34,46,58,70])for(const x of [-127,-121])for(const offset of [-3,3])add('post',[x,z+offset,.06,.06])
 }
 for(const [x,z,w,h] of Object.values(halls))add('wall',[x,z,w,h])
 for(const [x,z] of poles)add('pole',[x,z,.22,.22])
 if(!skogen)front(add)
 for(const [x,z] of masts)if(x>-4000)add('mast',[x,z,.48,.48])
 if(!skogen)for(const [x,z] of shelters)add('shelter',[x,z,2.68,1.44])
 for(const [x,z] of streetLamps)add('post',[x,z,.2,.2])
 if(!skogen)for(const [x,z] of flagpoles)add('post',[x,z,.2,.2])
 for(const [x,z,l,turn] of trucks)add('truck',turn?[x,z,l,1.3]:[x,z,1.3,l])
 for(const [x,z,w,h] of planters)add('kerb',[x,z,w,h])
 if(!skogen)for(const [x,a,b] of hedges)for(const [z,l] of pieces(a,b,2))add('hedge',[x,z,.7,l])
 for(const [x,z] of skogen?ulrika.posts:[])add('post',[x,z,.3,.3])
 for(const [x,z,w,h] of heaps)add('heap',[x,z,w*.7,h*.7])
 const s=station
 if(!skogen){for(const k of [-6.6,6.6])add('pump',[s.x,s.z+k,.62,2.1])
 for(const k of [-3.4,3.4])add('pump',[s.truck[0],s.truck[1]+k,.55,1.3])
 add('mast',[...s.totem,1.1,1.1])}
 // Along the edges.
 for(const [x,z,layer] of bales)if(!layer)add('bale',[x,z,.62,.62])
 for(const [x,z,l,a] of timber)for(let i=0;i<5;i++){const t=(i/4-.5)*(l-2.4);add('logs',[x+t*cos(a),z-t*sin(a),1.5,1.5])}
 for(const k of [-1,1])for(const q of [-1,1])add('pole',[tower[0]+k*.95,tower[1]+q*.95,.14,.14])
 for(const [x,z,r] of rocks)add('rock',[x,z,r*.78,r*.72])
 for(const [a,b,c,d] of walls)for(const [m,l] of a===c?pieces(b,d,2):pieces(a,c,2))add('stones',a===c?[a,m,.2,l]:[m,b,l,.2])
 // A pole fence gives way between one pair of stakes and the next.
 for(const run of fences){const s=stakes(run);for(let i=1;i<s.length;i++){const [a,b]=s[i-1],[c,d]=s[i];add('fence',[(a+c)/2,(b+d)/2,max(.2,abs(c-a)/2),max(.2,abs(d-b)/2)])}}
 if(!skogen)add('jetty',[jetty[0],jetty[1]-jetty[2]/2,.8,jetty[2]/2]);add('straw',[goat[0],goat[1],1.8,1.1]);if(!skogen)add('angler',[angler[0],angler[1],.45,.45])
 return list
}
// Trees and bushes: x, z, height, kind (0 spruce, 1 birch, 2 bush, 3 pine,
// 4 reeds), solid.
export function woods(plan){
 if(other)return other.woods(plan)
 let seed=52711;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const out=[],solid=obstacles(),cells=new Map(),key=(x,z)=>floor(x/6)+' '+floor(z/6)
 const glades=[...mooseSpots.map(([x,z])=>[x,z,4.2]),[gnome[0],gnome[1],2.6],[wreck[0],wreck[1],3.6],[goat[0],goat[1],14]]
 // From the nearest road there is an opening between the trees to where the
 // moose stands, wide enough to catch sight of him while driving past.
 const views=mooseSpots.map(([x,z])=>{let best=[0,0,1e9];for(const {kind,line} of lines)if(kind!=='trail')for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],ex=b[0]-a[0],ez=b[1]-a[1],t=max(0,min(1,((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez))),u=a[0]+ex*t,v=a[1]+ez*t,d=hypot(u-x,v-z);if(d<best[2])best=[u,v,d]}return [x,z,(best[0]-x)/best[2],(best[1]-z)/best[2],best[2]]})
 function free(x,z,gap,clear){
  if(plan.paved(x,z)<clear)return false
  if(plan.kind[(max(0,min(plan.H-1,floor((z-site.z0)*2)))*plan.W+max(0,min(plan.W-1,floor((x-site.x0)*2))))*4+2]>20)return false
  for(const [a,b,w,h] of solid)if(abs(x-a)<w+clear&&abs(z-b)<h+clear)return false
  for(const [a,b,r] of glades)if(hypot(x-a,z-b)<r+gap*.2)return false
  for(const [a,b,u,v,l] of views){const s=(x-a)*u+(z-b)*v;if(s>0&&s<l&&abs((x-a)*v-(z-b)*u)<2.1+s*.16)return false}
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of cells.get(key(x+i*6,z+j*6))??[])if(hypot(t[0]-x,t[1]-z)<min(gap,(gap+t[5])*.5))return false
  return true
 }
 // spruce and pine are shares of the whole, the rest are birches.
 function plant(n,x0,x1,z0,z1,spruce,low,high,gap,clear=3,where=()=>true,pine=0,pick=()=>[x0+(x1-x0)*rand(),z0+(z1-z0)*rand()]){
  for(let i=0,all=n*7;i<all&&n>0;i++){
   const [x,z]=pick(),k=rand(),h=low+(high-low)*rand()
   if(!where(x,z)||!free(x,z,gap,clear))continue
   const t=[x,z,h,k<spruce?0:k<spruce+pine?3:1,h>3&&plan.inside(x,z)>-2,gap];out.push(t);n--
   const c=key(x,z);cells.has(c)?cells.get(c).push(t):cells.set(c,[t])
  }
 }
 // The spruce that the gnome uses to hide behind.
 out.push([gnome[0],gnome[1],5.2,0,true])
 if(skogen){thicket();return out.map(t=>t.slice(0,5))}
 // The closed forest by Ulrika. It stands right behind the bank along every
 // road, thickest in front, where it is seen, and is left out further in.
 function thicket(){
  const {x0,z0,w,h}=site,X1=x0+w,Z1=z0+h
  // Most of the map is of no interest, so pick among the places that are.
  // The houses can be seen from the road, so nothing tall grows in front.
  const fronts=Object.values(halls).map(([a,b,c,d])=>{let p=[0,0,1e9];for(const {kind,line} of lines)if(kind!=='trail')for(const [u,v] of line){const q=hypot(u-a,v-b);if(q<p[2])p=[u,v,q]}return {a,b,c,d,u:(p[0]-a)/p[2],v:(p[1]-b)/p[2],l:p[2],w:max(c,d)*.9+1.5}})
  const hides=(x,z)=>fronts.some(f=>{const dx=x-f.a,dz=z-f.b,s=dx*f.u+dz*f.v;return abs(dx)<f.c+3.4&&abs(dz)<f.d+3.4||s>0&&s<f.l&&abs(dx*f.v-dz*f.u)<f.w})
  function rows(n,from,to,...rest){const cells=[];for(let k=0;k<plan.W*plan.H;k++){const e=plan.edge[k];if(e<-from&&e>-to)cells.push(k)}plant(n,0,1,0,1,...rest.slice(0,5),rest[2]>5?(x,z)=>!hides(x,z):undefined,rest[5],()=>{const k=cells[floor(rand()*cells.length)];return [x0+(k%plan.W)/2+.5*rand(),z0+floor(k/plan.W)/2+.5*rand()]})}
  // Old spruces, close together and far taller than any that are planted. In
  // front of them stand the crooked ones that have died and never fallen.
  const crooked=(n,low,high,gap,clear,where,pick)=>{const from=out.length;plant(n,x0,X1,z0,Z1,1,low,high,gap,clear,where,0,pick);for(let i=from;i<out.length;i++)out[i][3]=5}
  const edge_=[];for(let k=0;k<plan.W*plan.H;k++)if(plan.edge[k]<-.9&&plan.edge[k]>-5)edge_.push(k)
  // The place in Kisa is smaller, and what cannot be seen is left out there.
  const share=folkrace?.42:1
  crooked(floor(230*share),6,12,8,2.2,undefined,()=>{const k=edge_[floor(rand()*edge_.length)];return [x0+(k%plan.W)/2+.5*rand(),z0+floor(k/plan.W)/2+.5*rand()]})
  rows(floor(2500*share),1.7,7.6,.84,11,23,2.7,2.2,.08);rows(floor(1500*share),7,22,.86,16,26,4.2,3,.10)
  // Young spruces fill the gaps down to the snow.
  rows(floor(700*share),1.2,8,.95,1.2,4.2,1.7,2.1,0)
  // In the glades old giants stand by themselves, with room for a car between
  // them. On the bog there are only dead and stunted ones. Fields have neither.
  const some=k=>ulrika.glades.filter(g=>g.kind===k).map(g=>g.line),on=lists=>(x,z)=>plan.inside(x,z)>3.4&&lists.some(l=>polygon(l,x,z)<-3)
  const cut=[...some('glanta'),...some('mosse')],open_=on(cut),clear_=(x,z)=>hypot(x-ulrika.ring.x,z-ulrika.ring.z)>17
  const inner=[];for(let k=0;k<plan.W*plan.H;k++)if(plan.edge[k]>3.4){const x=x0+(k%plan.W)/2,z=z0+floor(k/plan.W)/2;if(plan.ground[k]>2&&cut.some(l=>polygon(l,x,z)<-3))inner.push([x,z])}
  const spot=()=>{const [x,z]=inner[floor(rand()*inner.length)];return [x+.5*rand(),z+.5*rand()]},glade=on(some('glanta')),bog=(x,z)=>!glade(x,z)&&clear_(x,z)
  if(inner.length){plant(40,0,1,0,1,.86,17,25,8.6,4.4,glade,.1,spot);crooked(18,6,11,8,4.2,glade,spot);crooked(18,4,8,7,4,bog,spot);plant(150,0,1,0,1,.95,.7,1.7,2.2,2.4,(x,z)=>glade(x,z)||bog(x,z),0,spot)}
  for(let i=0;i<2600;i++){const x=x0+w*rand(),z=z0+h*rand(),e=plan.inside(x,z);if(e>-3&&e<9&&(e<1.2||open_(x,z)&&clear_(x,z))&&free(x,z,2.6,1.7)&&rand()<.55)out.push([x,z,.6+1.3*rand()**2,2,false])}
  // Groves where a race track leaves room for them.
  for(const [x,z,r,n] of ulrika.groves??[]){const at=q=>()=>{const a=2*PI*rand(),l=r*q*sqrt(rand());return [x+l*sin(a),z+l*cos(a)]};plant(n,0,1,0,1,.62,7,15,2.9,3.2,undefined,.22,at(1));plant(Math.ceil(n*.7),0,1,0,1,1,1.4,4.2,1.8,2.4,undefined,0,at(1.25))}
  // Reeds in dense patches round every tarn.
  for(const l of lakes)for(let i=0;i<620;i++){
   const j=floor(rand()*l.length),[a,b]=l[j],[c,d]=l[(j+1)%l.length],t=rand(),o=-2.6+3.6*rand(),k=hypot(c-a,d-b),x=a+(c-a)*t+(d-b)/k*o,z=b+(d-b)*t-(c-a)/k*o
   if(shore(x,z)>1.2||sin(j*.9+l[0][0])+.6*sin(j*.37)<.05+.3*rand()||plan.kind[(floor((z-site.z0)*2)*plan.W+floor((x-site.x0)*2))*4+2]>8||lines.some(r=>r.kind==='trail'&&r.line.some(p=>hypot(p[0]-x,p[1]-z)<5)))continue
   if(abs(x-jetty[0])<2.6&&abs(z-jetty[1]+4)<7)continue
   out.push([x,z,1.1+.8*rand(),4,false])
  }
  // Last summer's grass beside the roads.
  for(let i=0;i<9000;i++){const x=x0+w*rand(),z=z0+h*rand(),d=plan.paved(x,z);if(d<1.5||d>9||plan.inside(x,z)<-1||shore(x,z)<3)continue;if(sin(x*.31+1.9*sin(z*.17))+sin(z*.37+1.3*sin(x*.13))<.55+.10*d+.5*rand()||!free(x,z,.6,1.6))continue;out.push([x,z,.38+.42*rand()**2,4,false])}
 }
 const beyond=d=>(x,z)=>plan.inside(x,z)<-d
 // The wood west of Runvägen: tall and open where a car can still get through,
 // with a wall of spruce behind the bank.
 plant(58,-121,-93,24,136,.38,9,17,4.8,3,undefined,.34)
 plant(16,-120,-93,-34,24,.3,8,15,5,3,undefined,.36)
 plant(210,-143.5,-112,-34,180,.60,8,18,2.5,3,beyond(1.5),.24)
 plant(80,-143,-94,-30,180,.96,1.1,3.2,1.6,2.6,beyond(-13))
 plant(30,-122,-72,150,206,.36,8,15,4.4,3,undefined,.26)
 plant(150,-143.5,-46,183,247,.52,9,18,2.6,3,beyond(1.5),.28)
 // Groves along Bygdevägen and behind the far bend.
 plant(26,-106,-20,-262,-186,.42,8,15,4.6,3.6,(x,z)=>plan.inside(x,z)>-3,.32)
 plant(190,-143.5,96,-311.5,-196,.56,9,18,2.7,3.4,beyond(1.5),.26)
 plant(46,-143,-108,-192,-126,.5,8,16,3.2,3.4,beyond(1),.2)
 plant(9,58,100,-296,-262,.6,8,14,5.5,3,undefined,.2)
 // Around the farm and the lake, and the islands of trees in the fields.
 plant(16,128,142,-203,-170,.2,8,14,3.8,2.6,undefined,.1)
 plant(22,138,206,-206,-193,.45,9,15,3.6,2.6,undefined,.15)
 plant(11,122,246,-84,14,.1,6,11,5,1.4,(x,z)=>shore(x,z)<9,.2)
 plant(9,206,222,-104,-90,.3,7,12,3,2,undefined,.3)
 plant(8,120,131,-124,-111,.25,7,12,2.8,2.4,undefined,.3)
 plant(7,86,104,150,186,.2,7,12,4,3)
 // The far side of the big road and the last trees by the filling station.
 plant(150,112,320,-311.5,-205,.46,8,17,2.9,4,(x,z)=>plan.inside(x,z)<-3,.24)
 plant(60,296,319.5,-300,120,.4,8,16,3.4,3.4,undefined,.2)
 plant(26,216,266,96,132,.42,6,13,3.8,3.4,undefined,.1)
 plant(110,150,319,150,247,.5,8,16,3,4,(x,z)=>plan.inside(x,z)<-3,.22)
 plant(84,-38,150,229,247.5,.5,8,16,2.7,4,beyond(2),.24)
 // Saplings stand along every edge of the wood.
 plant(90,-143,319,-311,247,.9,.9,2.6,1.6,2.4,(x,z)=>{const e=plan.inside(x,z);return e<3&&e>-9&&(x<-88||z<-190||z>140)})
 // Bushes stand spread over the open land.
 for(let i=0;i<620;i++){
  const x=-120+400*rand(),z=-285+515*rand(),h=.6+1.5*rand()**2
  if(plan.inside(x,z)>-14&&free(x,z,2.4,1.6)&&(x>84||z<-200||z>146||x<-92||rand()<.2))out.push([x,z,h,2,false])
 }
 // Reeds round the lake, in dense patches with openings where the trails end.
 for(let i=0;i<1500;i++){
  const a=2*PI*rand(),q=rand(),[x,z]=[183+58*cos(a)*(.7+.42*q),-36+45*sin(a)*(.7+.42*q)],d=shore(x,z)
  if(d<-3.2||d>1.5||sin(a*3+1)+.7*sin(a*7+2)<-.1-.2*rand()||plan.kind[(floor((z-site.z0)*2)*plan.W+floor((x-site.x0)*2))*4+2]>8)continue
  if(abs(x-jetty[0])<2.6&&abs(z-jetty[1]+4)<7)continue
  out.push([x,z,1.1+.8*rand(),4,false])
 }
 // Last summer's grass sticks up beside the roads and in the open fields.
 for(let i=0;i<16000;i++){
  const x=-128+416*rand(),z=-292+528*rand(),d=plan.paved(x,z)
  if(d<1.7||d>11||(x>-78&&x<90&&z>-206&&z<131)||plan.inside(x,z)<-7||shore(x,z)<4)continue
  if(sin(x*.31+1.9*sin(z*.17))+sin(z*.37+1.3*sin(x*.13))<.35+.12*d+.5*rand()||!free(x,z,.6,1.6))continue
  for(let k=0;k<3;k++)out.push([x+.9*k*(rand()-.5),z+.9*k*(rand()-.5),(.38+.42*rand()**2)*(1-.12*k),4,false])
 }
 return out.map(t=>t.slice(0,5))
}

// ── Geometry of the plan ──
// Straight stretches need no points in between.
function thin(line){
 const keep=[line[0]]
 for(let i=1,from=0;i<line.length;i++){
  const a=line[from],b=line[i+1]
  const bent=!b||line.slice(from+1,i+1).some(p=>reach(a,b,p)>.03||abs(p[2]-(a[2]+(b[2]-a[2])*hypot(p[0]-a[0],p[1]-a[1])/hypot(b[0]-a[0],b[1]-a[1])))>.05)
  if(bent){keep.push(line[i]);from=i}
 }
 return keep
}
// Steel rails where the bend is tight and along the big road, see outline.js.
export const guards=skogen?[]:other?.guards??railings([[[[263.4,42],[261,60],[252,79],[234,96.4],[210,106.4]],-1],[[[263.8,-170],[267.6,-120],[273.4,-52],[274.6,-22]],1],[[[113,146.8],[150,146.6],[186,146.4]],-1]])
export const bollards=skogen||other?[]:[8,20,32,44,56].flatMap(x=>[-2.5,2.5].map(k=>[x+k,-196.52]))
// What stands firm without the trees having to know about it. They have been
// planted around the rest. The sixth number is how the box is turned.
export function extras(){
 if(other)return other.extras()
 const list=[],add=(kind,...rows)=>{for(const [x,z,w,l,yaw=0] of rows)list.push([x,z,w,l,kind,yaw])},s=halls.service
 for(const [x,z,l,yaw] of guards)add('guard',[x,z,.11,l+.03,yaw])
 for(const [x,z] of bollards)add('bollard',[x,z,.1,.1])
 if(!skogen)add('machine',[s[0]-s[2]-.5,s[1]+8.6,.42,.67])
 // The counter of the kiosk and the posts with its string of lights, the columns under the canopy of the shop and the
 // stakes that hold the timber.
 if(!skogen){add('wall',[34.75,38.6,.36,3.7]);add('pole',[32.1,50.4,.08,.08],[45.1,50.4,.08,.08]);for(let i=0;i<6;i++)add('post',[5.6+5.44*i,-72.82,.1,.1])}
 for(const [x,z,l,a] of timber)add('logs',[x,z,l/2+.05,2.05,a])
 // The poles of a fence reach out past its last stakes.
 for(const [a,b,c,d] of fences){const l=hypot(c-a,d-b),u=(c-a)/l,v=(d-b)/l;add('fence',[c+u*.85,d+v*.85,max(.15,abs(u)*.7),max(.15,abs(v)*.7)])}
 if(skogen)return list
 // In the farmyard.
 add('logs',[143.4,-181.6,.4,1.4]);add('heap',[173.2,-175.1,.4,.25],[145.8,-170.5,.25,.25]);add('post',[148,-174.6,.1,.1],[150,-174.6,.1,.1])
 return list
}
export const lines=other?.lines??roads.map(r=>({...r,line:thin(follow(r.pts,r.kind==='trail'?4:3))}))

// How high the ground lies. Only the land around the lake is anything but flat.
export let rise=()=>0
// What follows the ground's own height, and the snow on it to some degree.
export const upon=(at,x,z,share)=>{const y=rise(x,z);return y+(at(x,z)-y)*share}

// Sample the plan on a half-metre grid. ground: distance to ploughed ground,
// edge: distance to the end of the track, across and along: position on the
// nearest road, kind: weights of street, main road and trail, and the width.
export function survey(){
 if(other){const plan=other.survey();rise=plan.rise;return plan}
 const {W,H,box,rim,fill,read}=chart(site,2),far=24,n=W*H
 const ground=new Float32Array(n).fill(far),edge=new Float32Array(n).fill(far),across=new Float32Array(n),along=new Float32Array(n),near=new Float32Array(n).fill(far),kind=new Uint8Array(n*4)
 const scratch=new Float32Array(n)
 for(const poly of yards){
  scratch.fill(far);rim(poly,scratch,8)
  fill(poly,k=>{scratch[k]=-scratch[k]})
  box(poly.map(p=>p[0]),poly.map(p=>p[1]),8,k=>{if(scratch[k]<ground[k])ground[k]=scratch[k]})
 }
 for(const {kind:type,line} of lines){
  let s=0
  const total=line.slice(1).reduce((a,p,i)=>a+hypot(p[0]-line[i][0],p[1]-line[i][1]),0)
  for(let i=1;i<line.length;i++){
   const [ax,az,aw]=line[i-1],[bx,bz,bw]=line[i],ex=bx-ax,ez=bz-az,l=hypot(ex,ez)
   box([ax,bx],[az,bz],max(aw,bw)/2+8,(k,x,z)=>{
    const wx=x-ax,wz=z-az,t=max(0,min(1,(wx*ex+wz*ez)/(l*l))),d=hypot(wx-ex*t,wz-ez*t),half=(aw+(bw-aw)*t)/2
    if(type==='trail'){if(d-half>=ground[k]-.01)return}
    else if(d-half<ground[k])ground[k]=d-half
    if(d-half<near[k]){
     near[k]=d-half;across[k]=(wx*ez-wz*ex)/l;along[k]=s+l*t
     if(abs(across[k])<d-.01)across[k]=d*Math.sign(across[k]||1)
     const open=max(0,min(1,(min(s+l*t,total-s-l*t)-9)/5))*max(0,min(1,(half+1.5-d)/1.5))*255
     kind[k*4]=type==='street'?open:0;kind[k*4+1]=type==='main'?open:0;kind[k*4+2]=type==='trail'?max(0,min(1,(half+1-d)/1.4))*255:0;kind[k*4+3]=min(255,half*16)
    }
   })
   s+=l
  }
 }
 // A road that opens into another one, or into a yard, loses its markings.
 for(const [r,{line,kind:type}] of lines.entries()){
  if(type==='trail')continue
  for(const end of [line[0],line.at(-1)])for(const [q,other] of lines.entries()){
   if(q===r||other.kind==='trail')continue
   const hit=other.line.some((p,i)=>i&&reach(other.line[i-1],p,end)<p[2]/2+1)
   if(hit)box([end[0]],[end[1]],11,(k,x,z)=>{const d=hypot(x-end[0],z-end[1]),keep=max(0,min(1,(d-7)/4));kind[k*4]*=keep;kind[k*4+1]*=keep})
  }
 }
 // The ice is marked where the width of a road would be. No road is that wide.
 for(const l of lakes)fill(l,k=>{if(!kind[k*4]&&!kind[k*4+1])kind[k*4+3]=255})
 if(skogen)clearings()
 else{rim(limit,edge,far);let inside=new Uint8Array(n);fill(limit,k=>{inside[k]=1});for(let k=0;k<n;k++)if(!inside[k])edge[k]=-edge[k]}
 // In the woods a car gets as far as the roads with their verges and the open
 // land go. All of them together are one large opening with trees for islands.
 function clearings(){
  edge.fill(-far)
  for(const {line,verge} of lines)for(let i=1;i<line.length;i++){
   const [ax,az,aw]=line[i-1],[bx,bz,bw]=line[i],ex=bx-ax,ez=bz-az,ll=ex*ex+ez*ez
   box([ax,bx],[az,bz],far+6,(k,x,z)=>{
    const wx=x-ax,wz=z-az,t=max(0,min(1,(wx*ex+wz*ez)/ll)),d=(aw+(bw-aw)*t)/2+verge-hypot(wx-ex*t,wz-ez*t)
    if(d>edge[k])edge[k]=d
   })
  }
  for(const {kind,line} of ulrika.glades){
   scratch.fill(far);rim(line,scratch,far);fill(line,k=>{scratch[k]=-scratch[k]})
   const out=kind==='gard'?1.5:0
   box(line.map(p=>p[0]),line.map(p=>p[1]),far,k=>{if(out-scratch[k]>edge[k])edge[k]=out-scratch[k]})
  }
  for(const [a,b,c,d] of ulrika.mouths){const ex=c-a,ez=d-b,ll=ex*ex+ez*ez;box([a,c],[b,d],far,(k,x,z)=>{const t=max(0,min(1,((x-a)*ex+(z-b)*ez)/ll)),q=5.2-hypot(x-a-ex*t,z-b-ez*t);if(q>edge[k])edge[k]=q})}
  // Beyond a barrier there is only the bank.
  for(const [sx,sz,u,v] of ulrika.stops)box([sx-12,sx+12+u*50],[sz-12,sz+12+v*50],12,(k,x,z)=>{const d=(sx-x)*u+(sz-z)*v;if(d<far&&abs((x-sx)*v-(z-sz)*u)<24&&d<edge[k])edge[k]=max(-far,d)})
 }
 return {W,H,ground,edge,across,along,kind,read,paved:(x,z)=>read(ground,x,z),inside:(x,z)=>read(edge,x,z)}
}
function reach(a,b,p){
 const ex=b[0]-a[0],ez=b[1]-a[1],t=max(0,min(1,((p[0]-a[0])*ex+(p[1]-a[1])*ez)/max(.001,ex*ex+ez*ez)))
 return hypot(p[0]-a[0]-ex*t,p[1]-a[1]-ez*t)
}

// GLSL that turns a position into the coordinates of each map.
// Metres to a cell of the plan, and how far the fine map of the snow reaches. On
// the large lake that map only covers what lies round the car, and moves along.
export const cell=other?.cell??.5,field=cell>1?{w:512,h:512,round:true}:{w:site.w,h:site.h,round:false}
export const siteGLSL=`
const vec4 SITE=vec4(${site.x0}.,${site.z0}.,${site.w}.,${site.h}.);
vec2 siteUV(vec2 p){return (p-SITE.xy)/SITE.zw;}
const vec2 FIELD=vec2(${field.w}.,${field.h}.);
vec2 fieldUV(vec2 p){return ${field.round?'(p+.125)/FIELD':'(p-SITE.xy+.125)/SITE.zw'};}
vec2 planUV(vec2 p){return (p-SITE.xy+${(cell/2).toFixed(2)})/SITE.zw;}`
// Which way the light from the lamps comes, weighed by how much each gives.
export const lampSitesGLSL=`
uniform vec4 lampSites[${lampSites.length}];
vec4 lampLean(vec3 w){
 vec3 s=vec3(0.,.0001,0.);float e=0.;
 for(int i=0;i<${lampSites.length};i++){
  vec3 d=lampSites[i].xyz-w;float q=dot(d,d);
  if(q>5200.||d.y<=0.)continue;
  d/=sqrt(q);float k=lampSites[i].w*d.y*d.y*d.y*(1.-smoothstep(3400.,5200.,q));
  s+=d*k;e+=k;
 }
 return vec4(normalize(s),e);
}`
