// The lake Ämmern in Kinda, between Opphem and road 134, about one to nine.
// The shoreline is traced from a map, so x still grows to the east and z to
// the south. Metres. The ice lies at height nought, like the car park does.
import {follow,chart,railings} from './outline.js?v=56'
import {vidd} from './bana.js?v=72'
import * as roxen from './roxen.js?v=72'
// The other lake is made in the same way. What it has of its own comes first.
const own=vidd?roxen:{}
const {min,max,hypot,abs,floor,sign}=Math
const sat=x=>max(0,min(1,x)),ease=x=>{x=sat(x);return x*x*(3-2*x)}
export const site=own.site??{x0:-512,z0:-400,w:1024,h:800}
// Metres to a cell of the plan, and to the squares that the finer maps are kept
// in. The large lake has fewer cells to the metre, but as many in all.
export const cell=vidd?4:1

export const limit=own.limit??[[-341.1,-330.4],[-341.1,-271.9],[-330.8,-223.1],[-350.8,-188.3],[-344.8,-179.4],[-333,-178],[-335.2,-168.3],[-371.5,-160.9],[-378.1,-153.6],[-376.7,-141.7],[-401.8,-112.1],[-429.9,-136.5],
 [-446.2,-135.1],[-459.5,-123.2],[-459.5,-116.5],[-444.7,-100.3],[-423.3,-97.3],[-421.1,-95.1],[-417.4,-70.7],[-413.7,-62.5],[-406.3,-60.3],[-398.1,-65.5],[-381.1,-44.8],[-374.4,-44.8],[-363.3,-50],
 [-360.4,-58.1],[-364.1,-79.5],[-348.5,-89.9],[-348.5,-101],[-353.7,-106.2],[-331.5,-141.7],[-326.3,-131.3],[-316,-126.2],[-315.2,-106.2],[-310.1,-103.2],[-302.7,-104.7],[-287.9,-73.6],
 [-282.7,-70.7],[-270.1,-72.9],[-264.9,-84],[-267.9,-113.6],[-279,-127.6],[-266.4,-148.4],[-260.5,-146.2],[-252.3,-149.8],[-236.8,-133.6],[-216.1,-129.9],[-207.2,-113.6],[-199.1,-109.9],
 [-173.2,-109.9],[-168.7,-124],[-136.2,-118],[-86.6,-142.4],[-71.8,-139.5],[-55.5,-120.3],[-35.5,-87],[-15.6,-78.8],[-13.3,-52.2],[11.1,-11.5],[26.6,-6.3],[51.1,23.3],[57.7,23.3],[78.4,15.9],
 [94.7,32.9],[114.7,40.3],[114.7,47.7],[108,52.9],[108,60.3],[137.6,89.9],[147.3,121],[150.2,124],[193.1,126.2],[197.6,136.5],[228.7,159.5],[237.5,160.2],[275.3,187.6],[281.2,195.7],[278.2,203.9],
 [281.9,213.5],[275.3,233.5],[276,237.9],[290.1,243.8],[297.5,260.9],[305.6,260.9],[310.1,268.3],[318.2,269],[304.8,289.7],[301.4,326],[293,340],[304.9,355.6],[313,356.3],[361.1,301.6],[367.8,301.6],
 [372.2,293.4],[440,308.4],[446.2,305.3],[461,284.5],[459,266],[453.2,262],[429.4,263.4],[424.8,262],[413.7,237.2],[425.5,220.2],[425.5,213.5],[396.6,178.7],[397.4,157.3],[389.2,154.3],[382.6,160.9],
 [380.4,152.8],[373.7,149.8],[355.2,160.2],[340.4,159.5],[338.9,158],[356.7,135.8],[355.9,131.3],[348.5,124],[341.1,124],[325.6,135.1],[321.2,135.1],[298.2,115.1],[290.8,115.1],[279,120.3],
 [259.7,112.8],[239,83.3],[237.5,74.4],[231.6,69.9],[193.9,12.9],[160.6,-1.1],[148,1.9],[142.8,-7],[119.1,-24.8],[113.2,-26.3],[98.4,-40.3],[77.7,-54.4],[68.1,-55.1],[64.4,-65.5],[40.7,-85.5],
 [23,-87],[14.8,-109.2],[-26.6,-166.9],[-62.2,-186.1],[-82.9,-240.1],[-135.4,-274.2],[-126.5,-286.8],[-126.5,-292.7],[-129.5,-295.6],[-142.1,-300.1],[-153.9,-296.4],[-162.8,-313.4],[-182.8,-319.3],
 [-180.6,-341.5],[-192.4,-353.4],[-202,-355.6],[-227.2,-342.3],[-239,-356.3],[-257.5,-352.6],[-264.9,-345.2],[-264.9,-337.8],[-235.3,-320.1],[-231.6,-302.3],[-243.5,-297.9],[-258.3,-324.5],
 [-273.1,-323.8],[-307.1,-254.9],[-319.7,-262.3],[-327.8,-330.4],[-333,-333.4]]
// The big island off Opphem, the one in the south-east and a skerry.
export const isles=own.isles??[
 [[-299,-220.2],[-289.3,-223.1],[-276.8,-239.4],[-264.2,-230.5],[-248.6,-231.3],[-228.7,-252],[-220.5,-246.8],[-207.9,-252],[-202.8,-248.3],[-198.3,-237.2],[-193.1,-234.2],[-168.7,-249],
  [-167.2,-225.3],[-147.3,-215.7],[-139.9,-201.7],[-131,-202.4],[-118.4,-178],[-122.8,-164.7],[-141.3,-152.1],[-185,-173.5],[-204.2,-162.4],[-236.8,-181.7],[-252.3,-172.1],[-258.3,-183.2],
  [-256,-194.3],[-262.7,-197.9],[-283.4,-199.4]],
 [[393.7,196.5],[401.1,205.3],[401.8,210.5],[398.9,222.4],[388.5,223.8],[384.8,219.4],[384.8,214.2]],
 [[347,199.6],[352,197.5],[353.2,192.7],[349.7,188.9],[344.2,189],[340.7,192.8],[342.1,197.6]]]

// ── A way round ──
// Nothing marks it and nobody has ploughed it. It only says where on the open
// ice there is room, for the place where the car starts and for the tests.
const lap=own.lap??[[-262,-268,13],[-236,-275,13.5],[-206,-279,14],[-174,-275,14],[-146,-259,13],[-120,-236,12.5],[-100,-209,12],[-78,-180,11.5],[-47,-163.5,11],[-18,-133,11],[2,-104,10.5],[13.4,-84,10.2],
 [25,-66,11],[45,-49.5,12],[79,-31,12.5],[115,-9,12.5],[151,17,12.5],[186,38,12.5],[213,72,12.5],[234,106,12.5],[264,133,12.5],[297,141,12],[320,157,11.5],[336,171,11.2],[354,179,11],[367,192,11],
 [373,216,11.5],[383,242,12],[401,263,11.4],[418,272.6,10.8],[437,274.4,10.4],[444.8,277.6,10.4],[448,285.4,10.4],[444.8,293.2,10.4],[437,296.4,10.4],[418,292.4,10.8],[398,285.4,11.4],[375,281,12],
 [354,288,11.6],[340,301,10.8],[334.8,313,10.4],[331.8,320.5,10.4],[324.4,323.6,10.4],[317,320.5,10.4],[314,313,10.4],[315.4,298,10.8],[322.4,283,11.2],[328.6,267,11.6],[324,250,12],[309,229,12.5],
 [298,202,12.5],[278,172,12.5],[243,145,12.5],[205,117,12.5],[171,101,12.5],[148,72,12.5],[131,43,12.5],[106,17.4,12.5],[76.6,-1.6,12.5],[46,-14,12.5],[21.6,-37,12],[6,-60,11],[-4.4,-79.4,10.4],
 [-17,-97,10.8],[-38,-119,11.4],[-61,-145,11.5],[-92,-157,11.5],[-126,-138.5,12],[-160,-138.5,12.5],[-196,-140,12.5],[-228,-150,12.5],[-252,-161,11.6],[-275,-168,12.6],[-299,-177,13],
 [-315,-195,12.5],[-315,-221,12],[-299,-243,12],[-281,-259,12.5]]
// Close the ring with a spline that runs through its own beginning.
function ring(pts){
 const n=pts.length,all=follow([pts[n-2],pts[n-1],...pts,pts[0],pts[1]],vidd?9:2)
 const at=p=>all.findIndex(q=>abs(q[0]-p[0])+abs(q[1]-p[1])<1e-6)
 const from=at(pts[0]),out=all.slice(from);return out.slice(0,out.findIndex((q,i)=>i>9&&abs(q[0]-pts[0][0])+abs(q[1]-pts[0][1])<1e-6))
}
export const track=ring(lap)
// How far it is to each point from the first one, and all the way round.
export const mileage=[0];for(let i=1;i<=track.length;i++){const a=track[i-1],b=track[i%track.length];mileage.push(mileage[i-1]+hypot(b[0]-a[0],b[1]-a[1]))}
export const lapLength=mileage.at(-1)
// The roads on land. Each of them runs down to the ice at both ends.
export const detours=own.detours??{
 opphem:{name:'Opphem',kind:'lane',pts:[[-206,-279,8],[-209,-300,8],[-209,-322,7.4],[-207,-342,6.6],[-207,-359,6],[-198,-374,6],[-176,-378,6],[-153,-368,6],[-140,-350,6],[-138,-326,6],[-145,-304,6.6],[-154,-284,7.4],[-162,-270,8]]},
 island:{name:'Stora ön',kind:'trail',pts:[[-104,-155,8],[-116,-166,6.6],[-136,-180,6],[-165,-192,6],[-196,-204,6],[-226,-212,6],[-254,-214,6],[-280,-215,6.2],[-298,-222,6.6],[-309,-233,8]]},
 church:{name:'Kyrkan',kind:'lane',pts:[[-299,-177,9],[-330,-160,9],[-358,-135,9],[-380,-108,9],[-386,-80,8],[-381,-54,7.4],[-382,-36,6.6],[-393,-20,6],[-414,-14,6],[-434,-28,6],[-442,-54,6],[-441,-82,6.4],[-436,-106,7.4],[-420,-117,8],[-398,-102,9],[-381,-90,9]]},
 woods:{name:'Skogsvägen',kind:'trail',pts:[[309,229,8],[293,209,7],[273,196.5,6.2],[250,196,6],[226,184,6],[200,166,6],[172,150,6],[152,137,6],[140,118,6],[142,97,6.8],[150,76,8]]},
 road134:{name:'Väg 134',kind:'street',pts:[[414,271,8],[432,274,7.8],[449,283,7.4],[456,301,7],[442,316.6,7],[412,315.4,7],[384,310.6,7],[362,320,7],[342,342,7],[327,361,8],[313,366.4,9],[304,354,8.4],[307,337,7.4],[314,320,8]]}
}
for(const d of Object.values(detours))d.line=follow(d.pts,2)
// Road 134 goes on in both directions, behind what the plough has left.
export const closed=own.closed??[{kind:'street',pts:[[442,316.6,7],[462,322,7],[486,337,7],[520,366,7]]},{kind:'street',pts:[[327,361,7],[309,382,7],[288,404,7]]},{kind:'lane',pts:[[-207,-359,6],[-214,-376,5.6],[-226,-404,5.6]]},{kind:'lane',pts:[[-414,-14,6],[-424,4,5.6],[-448,40,5.6]]}]
// Straight stretches need no points in between.
const straight=(line,slack=.05)=>{
 const keep=[line[0]]
 for(let i=1,from=0;i<line.length;i++){
  const [ax,az,aw]=line[from],b=line[i+1]
  const bent=!b||line.slice(from+1,i+1).some(p=>{const ex=b[0]-ax,ez=b[1]-az,l=hypot(ex,ez),t=((p[0]-ax)*ex+(p[1]-az)*ez)/(l*l);return abs((p[0]-ax)*ez-(p[1]-az)*ex)/l>slack||abs(p[2]-aw-(b[2]-aw)*t)>.06})
  if(bent){keep.push(line[i]);from=i}
 }
 return keep
}
export const roads=[...Object.values(detours),...closed]
export const lines=[...Object.values(detours).map(({name,kind,line})=>({name,kind,line:straight(line)})),...closed.map(r=>({...r,ends:true,line:straight(follow(r.pts,2))}))]
// People from Opphem keep a place clear on the ice, to park on.
export const yards=own.yards??[[[-230,-284],[-230,-294],[-214,-303],[-203.6,-318],[-202,-339],[-187.4,-339],[-187,-313],[-167,-308.6],[-166,-284]]]

// ── What stands there ──
// There is no shop and no filling station here. What shades the car and
// changes its sound asks for them, so they lie far out of sight.
const away=9000
export const doorways=[away,away],station={x:away,z:away,truck:[away,away],totem:[away,away]}
export const shelters=[],planters=[],hedges=[]
// Buildings as centre, half width, half depth and height.
export const halls=own.halls??{
 depot:[away,away,1,1,1],kiosk:[away,away,3.6,6.8,3.4],
 farm:[-160,-343,6.4,4.2,5.2],barn:[-168,-390,9.6,4.8,5],cabinA:[-228,-369,4.4,3.4,3],cabinB:[-119,-346,3.4,4.6,3],cabinC:[-112,-316,4.4,3.4,3],
 church:[-407.6,-37,12.6,5.4,8.4],tower:[-423.4,-37,3.2,3.2,15.5],rectory:[-458,-40,4.2,6.4,5.2],cabinD:[-396,2,4.6,3.6,3],
 cabinE:[70,-77,4.4,3.4,3],cabinF:[66,43,4.6,3.4,3],cabinG:[229,36,3.4,4.6,3],cabinH:[170,167,4.4,3.4,3],cabinI:[441,226,3.4,4.6,3],cabinJ:[373,131,4.6,3.6,3],cabinK:[283,313,3.4,4.6,3],
 boatA:[-190.6,-354.4,2.4,3,2.5],boatB:[54.4,26.6,2.4,3,2.5],boatC:[154,-3.2,2.4,3,2.5],boatD:[428.8,217,3,2.4,2.5],boatE:[-345.2,-95.6,3,2.4,2.5]
}
// Which way each of them faces, and what gives light close to the ground.
export const fronts=own.fronts??{farm:[0,1],barn:[0,1],cabinA:[1,0],cabinB:[-1,0],cabinC:[-1,0],rectory:[1,0],cabinD:[0,-1],cabinE:[0,1],cabinF:[0,-1],cabinG:[-1,0],cabinH:[0,-1],cabinI:[-1,0],cabinJ:[0,1],cabinK:[1,0]}
export const camp=own.camp??[-222.4,-200.4]
// Where the car slides round in the title. See stage.js.
export const stage=own.stage??[347,240]
// Position, height above the ground, strength and whether it is a bare lamp.
export const lanterns=()=>[[camp[0],1.1,camp[1],1.25,0],[-395.4,2.7,-40,.55,0],[-395.4,2.7,-34,.55,0],
 ...Object.entries(fronts).map(([name,[u,v]])=>{const [x,z,w,d]=halls[name];return [x+u*(w+.5)+v*1.5,2.3,z+v*(d+.5)+u*1.5,.62,0]}),
 ].map(([x,h,z,power,kind])=>[x,h+ground(x,z),z,power,kind])
// Tents over the holes of those who fish: x, z, turn and colour.
export const tents=own.tents??[[-251.4,-337,.2,0],[181,70.6,.5,1]]
// Jetties that have frozen in, from the shore and out.
export const jetties=own.jetties??[[-190.6,-351,7.6,Math.PI],[54.4,23.4,10.4,0],[154,0,7.4,Math.PI],[425.6,217,11,Math.PI/2],[-348.4,-95.6,9.6,Math.PI/2]]
// Where each of them ends, out on the ice.
export const tip=([x,z,l,a])=>[x-l*Math.sin(a),z-l*Math.cos(a)]
// No flood lights and no flags. What asks for them finds one far away.
export const masts=[[away,away]]
// Street lamps on land. The arm reaches out over the road.
export const streetLamps=own.streetLamps??[[-202.2,-361,-1,0],[-176,-373.2,0,-1],[-133.8,-340,-1,0],[-375.9,-45.6,-1,0],[-412.7,-7.8,0,-1],[-446.6,-66,1,0],
 [428,310.4,0,1],[396,307.4,0,1],[348.2,327.6,.74,.67],[476.4,324.6,-.45,.89]]
export const lampSites=[...masts.map(([x,z])=>[x,15.5,z,1]),...streetLamps.map(([x,z,u,v])=>[x+u*1.4,7.9,z+v*1.4,.62])]
export const trucks=own.trucks??[[-194.6,-389,4.4,0,'rigid']]
// Rails beside road 134, where it climbs from the ice and where it bends.
export const guards=vidd?[]:railings([[[[437,311.4],[412,310.2],[386,305.4],[371,308.2],[357.4,316.6],[345,330.4]],1],[[[452,323],[440,321.9],[412,320.6],[386,316]],-1]])
export const fences=own.fences??[[-187,-371,-170,-372.6],[-170,-372.6,-157,-364],[-157,-364,-147,-352],[-212.6,-350,-213.4,-364],[-213.4,-364,-220,-378],[-448.6,-52,-447.8,-78],[-437,-15.6,-424,-8.2]]
// ── Who is out and about ──
// The same as at the depot: moose at the edge of the wood, hares, a gnome behind
// his spruce, the man at his hole in the ice, the goat of straw, and the car
// that took a short cut.
export const mooseSpots=own.mooseSpots??[[245.7,180.4,.23],[182.4,138.7,.18],[-170.6,-204,.31],[-453.5,-65.6,.84],[375,323,2.9],[-341.3,-172.2,1.33]]
export const hares=own.hares??[[-252,-213,.6],[226,170,1.2],[-400,-125,2],[300,226,-1],[-60,-205,2.4],[150,110,1],[-139,-321,.4],[88,-52,-2]]
export const {goat,angler,gnome}=vidd?roxen:{goat:[-191,-261.4,.5],angler:[72,-14.6,2.4],gnome:[-229.4,-196.6,.5]},wreck=[away,away,0]
export const bales=[],timber=[],walls=[],shopRails=[],tower=[away,away],jetty=[away,away,9]
// The land outside this map is level, see country() in site.js. By Roxen the
// woods of the fault go on up beyond it.
export const country=own.country??(()=>0),wooded=own.wooded??(()=>0),countryGLSL=own.countryGLSL??'\nfloat country(vec2 p){return 0.;}'
// Snow that the plough has pushed together: middle, radii, height.
export const heaps=own.heaps??[[-233,-300.6,4,2.6,1.7],[-182.6,-343.6,2.8,2.6,1.5],[-162,-306,2.4,3,1.4],[-198,-346,2.4,2,1.2],
 // Where the roads that lead away have not been opened yet.
 [463,322.5,4.6,3.4,1.7],[311,379.6,4.4,3.6,1.7],[-215.4,-379.4,4,3,1.6],[-420.6,-2.4,4,3,1.6]]
export const poles=[]
// Where the ice has pushed itself up. It grows in the cold, has nowhere to go
// and breaks into slabs along a line. Bends of each ridge, on the open ice.
export const ways=own.ways??[]
export const ridges=own.ridges??[[[-140,-205],[-128,-186],[-131,-170]],[[60,-12],[74,6],[70,24],[84,38]],[[214,128],[232,148],[252,156]],[[372,236],[352,252],[346,268]],[[-330,-160],[-352,-150],[-366,-132]]]
// A place along the lap: where it is, how wide and which way it goes.
export function spot(s){
 s=((s%lapLength)+lapLength)%lapLength
 let a=0,b=track.length;while(b-a>1){const m=(a+b)>>1;mileage[m]<=s?a=m:b=m}
 const p=track[a],q=track[(a+1)%track.length],l=mileage[a+1]-mileage[a],t=(s-mileage[a])/l
 return {x:p[0]+(q[0]-p[0])*t,z:p[1]+(q[1]-p[1])*t,wide:p[2]+(q[2]-p[2])*t,u:(q[0]-p[0])/l,v:(q[1]-p[1])/l}
}
// The nearest place along the lap. Start from an old one to stay on the same
// side of the narrows, where the course runs both out and back.
export function alongLap(x,z,from=null){
 let best=1e9,at=0;const n=track.length
 for(let k=0;k<n;k++){
  if(from!==null){const d=abs(mileage[k]-from);if(min(d,lapLength-d)>60)continue}
  const [a,b]=track[k],[c,d]=track[(k+1)%n],ex=c-a,ez=d-b,t=max(0,min(1,((x-a)*ex+(z-b)*ez)/(ex*ex+ez*ez))),o=hypot(x-a-ex*t,z-b-ez*t)
  if(o<best){best=o;at=mileage[k]+(mileage[k+1]-mileage[k])*t}
 }
 return {s:at,off:best}
}
// Where the car starts, a bit out from Opphem.
export const startAt=own.startAt??41,flagpoles=[[away,away]]
const heading=(u,v)=>Math.atan2(-u,-v)
export const grid=(()=>{const {x,z,u,v}=spot(startAt-17);return [x,z,heading(u,v)]})()
export const stops=[...tents.map(([x,z])=>[x,z]),[camp[0],camp[1]+2.4]]
export const zones=own.zones?.(grid)??[{name:'Opphem',at:grid},{name:'Stora ön',at:[-108,-158.6,.97]},{name:'Kyrkan',at:[-379,-109,2.92]},{name:'Väg 134',at:[438,274.6,-1.8]}]
// Snowmen, each with the way it faces, what it wears and its size.
export const men=own.men??[[-217.6,-307.4,-2.6,0,1],[-211,-204.7,.2,1,1.05],[-391.8,-69.4,-2.4,2,1],[30.6,-51.6,1.2,3,1.1],[391.4,315.8,.1,4,.95],[-151.4,-300.6,2.4,2,.9],[-152.6,-299.2,2.2,3,.66],[-284.6,-151.6,.5,4,1.04],[94.6,24.6,2.7,0,1.08],[261.5,167.6,-.6,1,.96],[430.6,254.4,-2.2,2,1.02]]

// ── The lie of the land ──
const dice=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296}
export function noise(x,z){
 const i=floor(x),j=floor(z);let f=x-i,g=z-j;f=f*f*(3-2*f);g=g*g*(3-2*g)
 return (dice(i,j)*(1-f)+dice(i+1,j)*f)*(1-g)+(dice(i,j+1)*(1-f)+dice(i+1,j+1)*f)*g
}
// Where on the ice the wind has packed the snow hard, from 0 to 1. Broad fields
// with streaks in them, along the same wind as everything else.
export const crust=(x,z)=>{const u=.963*x+.27*z,v=.963*z-.27*x;return ease((.62*noise(x/41+11,z/41)+.38*noise(u/27,v/4.6)-.43)/.17)}
// Open and low around the villages, steep and wooded along the narrows.
const villages=own.villages??[[-176,-362,74],[-414,-24,78],[404,330,52]]
const tame=(x,z)=>villages.reduce((a,[u,v,r])=>max(a,1-ease((hypot(x-u,z-v)-r*.55)/(r*.75))),vidd?.94*roxen.plain(x,z):0)
function wild(t,x,z,span){
 if(t<=0)return 0
 const k=.62*noise(x/83+4,z/83)+.38*noise(x/31,z/31+7),calm=tame(x,z)
 return .5*ease(t/2.8)+(1.6+(11-8*calm)*k**1.3+2.4*(1-calm))*ease((t-1.2)/span)+.8*(noise(x/9.5,z/9.5)-.45)*ease(t/11)*(1-.6*calm)
}

// How high the ground is once the plan has been drawn, for what stands on it.
let ground=()=>0,wet_=()=>9
// Metres to the ice, negative out on it, the way site.js counts for its own lake.
export const shore=(x,z)=>-wet_(x,z)
// The plan of the lake on a grid of one metre. ground: distance to what has
// been ploughed, edge: distance to where the car is stopped, shore: distance
// to the waterline, positive on the ice, land: height above the ice. across
// and along: the place on the nearest lane, lane: how much of course, public
// road and trail there is and half the width, kind: the same as the depot has
// for the picture of the ground, with asphalt and trails on land and the mark
// of a lake on all the ice.
export function survey(){
 const {W,H,box,rim,fill,read}=chart(site,1/cell),n=W*H,far=24,wide=64
 const paved=new Float32Array(n).fill(far),shore=new Float32Array(n).fill(wide),edge=new Float32Array(n),land=new Float32Array(n)
 const across=new Float32Array(n),along=new Float32Array(n),lane=new Uint8Array(n*4),kind=new Uint8Array(n*4)
 rim(limit,shore,wide);for(const p of isles)rim(p,shore,wide)
 let near=new Float32Array(n).fill(far),wet=new Uint8Array(n);fill(limit,k=>{wet[k]=1});for(const p of isles)fill(p,k=>{wet[k]=2})
 for(let k=0;k<n;k++)if(wet[k]!==1)shore[k]=-shore[k]
 let scratch=new Float32Array(n)
 for(const poly of yards){
  scratch.fill(far);rim(poly,scratch,10);fill(poly,k=>{scratch[k]=-scratch[k]})
  box(poly.map(p=>p[0]),poly.map(p=>p[1]),10,k=>{if(scratch[k]<paved[k])paved[k]=scratch[k]})
 }
 // Go along a line and visit everything within pad metres of its edge.
 function walk(line,pad,visit){
  let s=0
  for(let i=1;i<line.length;i++){
   const [ax,az,aw]=line[i-1],[bx,bz,bw]=line[i],ex=bx-ax,ez=bz-az,l=hypot(ex,ez)
   box([ax,bx],[az,bz],max(aw,bw)/2+pad,(k,x,z)=>{
    const wx=x-ax,wz=z-az,t=max(0,min(1,(wx*ex+wz*ez)/(l*l))),d=hypot(wx-ex*t,wz-ez*t)
    visit(k,d,(aw+(bw-aw)*t)/2,s+l*t,(wx*ez-wz*ex)/l)
   })
   s+=l
  }
 }
 for(const {kind:type,line,ends} of lines)walk(line,10,(k,d,half,s,side)=>{
  if(d-half<paved[k])paved[k]=d-half
  if(d-half>=near[k])return
  near[k]=d-half;across[k]=abs(side)<d-.01?d*sign(side||1):side;along[k]=s
  const on=sat((half+1-d)/1.4)*255,dry=shore[k]<0,open=sat((-shore[k]-3)/6)*(ends?sat((s-8)/5):1)
  lane[k*4]=type==='course'?on:0;lane[k*4+1]=type==='street'?on:0;lane[k*4+2]=type==='lane'||type==='trail'?on:0;lane[k*4+3]=min(255,half*16)
  // The lines on the road have worn off where it runs down to the ice.
  kind[k*4]=type==='street'&&dry?on*open:0;kind[k*4+2]=dry?type==='street'?on*(1-open):type==='course'?0:on:0;kind[k*4+3]=min(200,half*16)
 })
 for(let k=0;k<n;k++)if(shore[k]>0)kind[k*4+3]=255
 // Hills, then a level place for every house, and last the roads, which
 // climb gently and cut into the slope or are banked up beside it.
 for(let k=0,j=0;j<H;j++)for(let i=0;i<W;i++,k++)if(shore[k]<0){
  const x=site.x0+i*cell,z=site.z0+j*cell;land[k]=wild(-shore[k],x,z,wet[k]?30:50)
  // The fault rises behind the north shore of Roxen.
  if(vidd&&wet[k]!==2)land[k]+=roxen.fell(x,z)*ease(-shore[k]/26)
 }
 const level=(x,z,w,h,rim_=5,y=read(land,x,z))=>{box([x-w,x+w],[z-h,z+h],rim_+2,(k,u,v)=>{const out=hypot(max(0,abs(u-x)-w-1.4),max(0,abs(v-z)-h-1.4));land[k]+=(y-land[k])*(1-ease(out/rim_))*(shore[k]<0?1:0)})}
 for(const t of own.terraces??[])level(...t)
 for(const [name,[x,z,w,h]] of Object.entries(halls))if(x<away&&!name.startsWith('boat')&&!['depot','kiosk','tower'].includes(name))level(x,z,name==='church'?w+4.6:w,h)
 for(const [x,z,l] of trucks)level(x,z,1.6,l)
 const slopes=[...Object.values(detours).map(d=>d.line),...closed.map(r=>follow(r.pts,2))]
 for(const line of slopes){
  const lie=line.map(([x,z])=>read(shore,x,z)>-1.2?0:.7*read(land,x,z)),dry=lie.map(y=>y>0)
  for(let turn=0;turn<26;turn++){const old=[...lie];for(let i=1;i<lie.length-1;i++)lie[i]=dry[i]?(old[i-1]+2*old[i]+old[i+1])/4:0}
  // No steeper than one in ten.
  for(let turn=0;turn<3;turn++){for(let i=1;i<lie.length;i++){const d=.1*hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);lie[i]=min(lie[i],lie[i-1]+d)}for(let i=lie.length-2;i>=0;i--){const d=.1*hypot(line[i][0]-line[i+1][0],line[i][1]-line[i+1][1]);lie[i]=min(lie[i],lie[i+1]+d)}}
  // A road that leaves another one keeps its height for as long as they touch.
  const main=slopes.find(l=>l!==line&&l.lie&&l.some(([x,z])=>hypot(x-line[0][0],z-line[0][1])<2))
  if(main){
   let i=0
   for(;i<lie.length;i++){let far=1e9;main.forEach(([x,z,w],m)=>{const d=hypot(x-line[i][0],z-line[i][1])-w/2;if(d<far){far=d;lie[i]=main.lie[m]}});if(far>line[i][2]/2+1)break}
   for(;i<lie.length;i++){const d=.1*hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);lie[i]=max(lie[i-1]-d,min(lie[i-1]+d,lie[i]))}
  }
  line.lie=lie
 }
 scratch=null
 let best=new Float32Array(n).fill(99),bed=new Float32Array(n)
 for(const line of slopes){
  let s=0;const at=[0];for(let i=1;i<line.length;i++)at.push(s+=hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  let i=0
  walk(line,9,(k,d,half,m)=>{
   if(d-half>=best[k])return
   while(i&&at[i]>m)i--;while(i<at.length-2&&at[i+1]<m)i++
   best[k]=d-half;bed[k]=line.lie[i]+(line.lie[i+1]-line.lie[i])*sat((m-at[i])/(at[i+1]-at[i]||1))
  })
 }
 // The foot of a bank reaches out over the ice, but not far.
 for(let k=0;k<n;k++)if(best[k]<9&&shore[k]<1.6)land[k]+=(bed[k]-land[k])*(1-ease((best[k]-.8)/7.4))*(1-ease(shore[k]/1.6))
 const rise=(x,z)=>read(land,x,z);ground=rise
 // What asks about the height later on keeps all of this alive.
 best=bed=near=wet=null
 for(const [i,[x,z]] of streetLamps.entries())lampSites[masts.length+i][1]=7.9+rise(x,z)
 // The car may go anywhere on the ice, a little way up on the shore and as
 // far as there is a road on land.
 for(let k=0;k<n;k++)edge[k]=max(-far,min(far,shore[k]+1.7))
 for(const {line} of Object.values(detours))walk(line,8,(k,d,half)=>{edge[k]=max(edge[k],half+1.5-d)})
 // How much of the ground has snow on it that is packed hard: all of the land,
 // and on the ice the fields where the wind has pressed it together. Between
 // them the ice lies bare.
 const packed=new Float32Array(n)
 for(let k=0,j=0;j<H;j++)for(let i=0;i<W;i++,k++){
  if(shore[k]<0){packed[k]=1;continue}
  const x=site.x0+i*cell,z=site.z0+j*cell
  packed[k]=max(crust(x,z),1-ease((abs(hypot(x-stage[0],z-stage[1])-11.6)-3)/2))
 }
 const ice=wet_=(x,z)=>read(shore,x,z)
 return {W,H,cell,x0:site.x0,z0:site.z0,ground:paved,edge,across,along,kind,lane,packed,shore,land,read,paved:(x,z)=>read(paved,x,z),inside:(x,z)=>read(edge,x,z),ice,rise,driven:(x,z)=>read(packed,x,z)}
}

// Everything that can be hit, as centre, half size and what it is.
export function obstacles(){
 const list=[],add=(kind,...rows)=>{for(const r of rows)list.push([...r,kind])}
 for(const [x,z,w,h] of Object.values(halls))if(x<away)add('wall',[x,z,w,h])
 for(const [x,z] of streetLamps)add('post',[x,z,.2,.2])
 for(const [x,z,l] of trucks)add('truck',[x,z,1.3,l])
 for(const [x,z,w,h] of heaps)add('heap',[x,z,w*.62,h*.62])
 for(const j of jetties){const [a,b]=j,[c,d]=tip(j);add('jetty',[(a+c)/2,(b+d)/2,max(.8,abs(c-a)/2),max(.8,abs(d-b)/2)])}
 for(const [x,z,r] of rocks)add('rock',[x,z,r*.78,r*.72])
 add('straw',[goat[0],goat[1],1.8,1.1]);add('angler',[angler[0],angler[1],.45,.45])
 return list
}
// What stands firm without the trees having to know about it.
export const extras=()=>guards.map(([x,z,l,yaw])=>[x,z,.11,l+.03,'guard',yaw])
// Boulders at the waterline, left by the inland ice: x, z and size.
export const rocks=(()=>{
 let seed=8123;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),stones=[]
 // One flat list, since every boulder is held against all of it.
 const ways=Float64Array.from([track,...Object.values(detours).map(d=>d.line)].flat(2))
 const near=(x,z,r)=>{for(let i=0;i<ways.length;i+=3){const u=ways[i]-x,v=ways[i+1]-z,q=ways[i+2]/2+r+2.6;if(u*u+v*v<=q*q)return true}return false}
 const free=(x,z,r)=>!near(x,z,r)&&Object.values(halls).every(([a,b,w,h])=>abs(x-a)>w+r+1||abs(z-b)>h+r+1)&&jetties.every(j=>{const [c,d]=tip(j);return hypot((j[0]+c)/2-x,(j[1]+d)/2-z)>7})
 for(const poly of [limit,...isles])for(let i=0;i<poly.length;i++){
  const [ax,az]=poly[i],[bx,bz]=poly[(i+1)%poly.length],l=hypot(bx-ax,bz-az)
  // No stones on the clay of the plain.
  for(let left=l*(.05+.09*rand())*(vidd&&poly===limit?.62*(1-.96*roxen.plain(ax,az)):1);left>0;left--){
   if(left<1&&rand()>left)break
   const t=rand(),o=-1.6+4.2*rand(),r=.5+1.05*rand()**2.2,x=ax+(bx-ax)*t+(bz-az)/l*o,z=az+(bz-az)*t-(bx-ax)/l*o
   if(free(x,z,r))stones.push([+x.toFixed(2),+z.toFixed(2),+r.toFixed(2)])
  }
 }
 return stones
})()
// Trees and bushes: x, z, height, kind (0 spruce, 1 birch, 2 bush, 3 pine,
// 4 reeds), solid.
export function woods(plan){
 let seed=90217;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const out=[],cells=new Map(),key=(x,z)=>floor(x/6)*4096+floor(z/6),solid=obstacles(),every=[limit,...isles]
 const glades=[...own.views??[],...mooseSpots.map(([x,z])=>[x,z,4.2]),[gnome[0],gnome[1],2.6],[wreck[0],wreck[1],3.6],[goat[0],goat[1],9],[angler[0],angler[1],6],[camp[0],camp[1],7],...tents.map(([x,z])=>[x,z,5])]
 const outside=(x,z)=>x<site.x0+3||x>site.x0+site.w-3||z<site.z0+3||z>site.z0+site.h-3
 function plant(x,z,h,k,gap,clear){
  if(outside(x,z)||plan.paved(x,z)<clear)return false
  for(const [a,b,w,d] of solid)if(abs(x-a)<w+clear*.7&&abs(z-b)<d+clear*.7)return false
  for(const [a,b,r] of glades)if(hypot(x-a,z-b)<r)return false
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of cells.get(key(x+i*6,z+j*6))??[])if(hypot(t[0]-x,t[1]-z)<gap)return false
  const t=[x,z,h,k,k!==2&&k!==4&&plan.inside(x,z)>-2.4],c=key(x,z);out.push(t);cells.has(c)?cells.get(c).push(t):cells.set(c,[t]);return true
 }
 // Somewhere along the waterline: how far from it, positive on one side.
 function along(poly,much,visit){
  for(let i=0;i<poly.length;i++){
   const [ax,az]=poly[i],[bx,bz]=poly[(i+1)%poly.length],l=hypot(bx-ax,bz-az)
   for(let j=0;j<l*much;j++){const t=rand(),o=visit.far();visit(ax+(bx-ax)*t+(bz-az)/l*o,az+(bz-az)*t-(bx-ax)/l*o)}
  }
 }
 // The spruce that the gnome uses to hide behind.
 out.push([gnome[0],gnome[1],5.2,0,true])
 for(const [x,z,h,k] of own.planted??[])out.push([x,z,h,k,false])
 // Along the shore, thickest in the first rows since those hide the rest.
 for(const poly of every){
  const isle=poly!==limit
  along(poly,isle?2.4:vidd?2.1:4.2,Object.assign((x,z)=>{
   x+=3*(rand()-.5);z+=3*(rand()-.5);const d=-plan.ice(x,z);if(d<1.3)return
   const open=tame(x,z),wood=noise(x/38+3,z/38)
   // On the plain round Roxen the trees stand in groves with fields between.
   if(vidd){const grove=noise(x/64+11,z/64);if(rand()<open*(grove>.56?.12:grove>.48?.72:.975))return}
   else if(rand()<open*.8*(d<7?.55:1))return
   // Birch and alder by the water, spruce behind, and pine where it is dry.
   const k=rand(),spruce=(d<5?.32:.62)-.3*open*(wood<.5?1:0),pine=d<4?.06:wood>.52?.30:.10,kind=k<spruce?0:k<spruce+pine?3:1
   plant(x,z,d<4?4.5+5.5*rand():(kind===1?7:8)+(kind===1?6.5:9.5)*rand(),kind,d<9?2.3:2.9,1.7)
  },{far:()=>(rand()<.5?-1:1)*(isle?1.6+26*rand():1.6+52*rand()**1.35)}))
 }
 for(const poly of every){
  // Bushes at the water's edge.
  along(poly,.11,Object.assign((x,z)=>{if(plan.ice(x,z)<.3)plant(x,z,.7+1.7*rand()**1.6,2,1.9,1.5)},{far:()=>rand()*2.4*(rand()<.5?-1:1)}))
  // Reeds stand frozen in the bays, in dense patches.
  along(poly,vidd?1.7:.95,Object.assign((x,z)=>{
   const d=plan.ice(x,z);if(d<.1||d>(vidd?4.2+15*roxen.plain(x,z):4.2)||noise(x/21+8,z/21)<(vidd?.56-.30*roxen.plain(x,z):.53)||plan.paved(x,z)<1.4||jetties.some(j=>{const [c,e]=tip(j);return hypot(x-(j[0]+c)/2,z-(j[1]+e)/2)<6}))return
   if(glades.every(([a,b,r])=>hypot(x-a,z-b)>r))out.push([x,z,1.1+.8*rand(),4,false])
  },{far:()=>(rand()<.5?-1:1)*(.2+(vidd?14:4)*rand())}))
 }
 // Last summer's grass sticks up beside the roads.
 for(const {line} of Object.values(detours))for(let i=0;i<line.length*2.6;i++){
  const [px,pz,w]=line[floor(rand()*line.length)],a=rand()*6.3,r=w/2+1.2+6*rand(),x=px+Math.cos(a)*r,z=pz+Math.sin(a)*r
  if(plan.ice(x,z)>-2||plan.paved(x,z)<1.2||noise(x/7,z/7)<.42||outside(x,z))continue
  for(let k=0;k<3;k++)out.push([x+.9*k*(rand()-.5),z+.9*k*(rand()-.5),(.38+.42*rand()**2)*(1-.12*k),4,false])
 }
 return out
}
