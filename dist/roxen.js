// Roxen north of Linköping, one to four and a half. The shoreline is the real
// one, traced from the open data set GSHHG, so the lake is wide in the west,
// has a deep bay towards Linköping and a long narrow arm out to Norsholm. The
// fault with its woods lies along the north side and the plain to the south.
// x grows to the east and z to the south. Only numbers here. What is made of
// them is in ammern.js, lakeside.js and roxenside.js.
const {sin,cos,PI,hypot,abs,min,max,floor,atan2}=Math
const round=v=>Math.round(v*100)/100,sat=v=>max(0,min(1,v)),ease=v=>{v=sat(v);return v*v*(3-2*v)}
export const site={x0:-3072,z0:-1368,w:6144,h:2736}
const outline=[[-1500,-1276],[-1345,-1262],[-1187,-1248],[-1014,-1213],[-867,-1163],[-716,-1114],[-543,-1079],[-373,-1051],[-200,-1015],[-53,-966],[98,-917],[249,-867],[422,-832],[576,-818],[713,-797],[871,-783],[1015,-783],[1173,-769],[1316,-776],[1460,-783],[1618,-769],
 [1773,-754],[1946,-719],[2093,-670],[2244,-628],[2402,-614],[2546,-621],[2704,-599],[2841,-571],[2907,-473],[2841,-395],[2708,-374],[2579,-346],[2461,-296],[2318,-289],[2163,-303],[1990,-339],[1861,-311],[1703,-324],[1548,-339],[1390,-353],[1232,-367],[1088,-360],
 [959,-331],[790,-367],[639,-416],[495,-409],[367,-381],[275,-296],[186,-205],[98,-120],[-16,-71],[-160,-64],[-303,-57],[-407,14],[-495,98],[-598,169],[-716,218],[-859,225],[-1029,190],[-1180,141],[-1338,127],[-1452,176],[-1555,246],[-1629,352],[-1677,507],[-1710,676],
 [-1725,832],[-1739,987],[-1772,1163],[-1861,1247],[-1990,1275],[-2126,1247],[-2196,1149],[-2284,1057],[-2354,958],[-2420,853],[-2509,768],[-2579,662],[-2649,557],[-2715,458],[-2785,359],[-2851,254],[-2899,134],[-2906,-7],[-2833,-113],[-2744,-205],[-2641,-275],[-2538,-339],
 [-2479,-473],[-2431,-621],[-2384,-776],[-2369,-931],[-2280,-1022],[-2166,-1065],[-2056,-1079],[-1927,-1107],[-1809,-1156],[-1680,-1184]]
// ── The lie of the land, as far as it can be told from the map ──
// The foot of the fault, as x and z, and how high the woods stand behind it.
export const scarp=[[-2700,-420,0],[-2420,-790,9],[-2180,-1085,24],[-1500,-1290,36],[-1000,-1222,38],[-400,-1066,34],[100,-926,31],[600,-828,27],[1300,-786,22],[2000,-706,17],[2550,-628,12],[3100,-560,8]]
function foot(x){
 let i=1;while(i<scarp.length-1&&x>scarp[i][0])i++
 const [a,b,c]=scarp[i-1],[d,e,f]=scarp[i],t=sat((x-a)/(d-a));return [b+(e-b)*t,c+(f-c)*t]
}
export const fell=(x,z)=>{const [low,tall]=foot(x);return tall*ease((low-16-z)/185)*(.86+.14*sin(x*.011+1.7*sin(z*.008)))}
// Outside the map the ground keeps the height it has at the edge. This is how
// much further up the woods go from there.
const rim=[site.x0+3,site.z0+3,site.x0+site.w-3,site.z0+site.h-3]
export const country=(x,z)=>{const a=max(rim[0],min(rim[2],x)),b=max(rim[1],min(rim[3],z));return a===x&&b===z?0:fell(x,z)-fell(a,b)}
// How thickly the trees stand out there: woods on the fault, groves on the plain.
export const wooded=(x,z)=>max(ease(fell(x,z)/5),.12+.5*sat(sin(x*.0071+1.3*sin(z*.0043))+.35*sin(x*.021)))
export const countryGLSL=`
const vec3 scarp[${scarp.length}]=vec3[${scarp.length}](${scarp.map(p=>`vec3(${p.map(v=>v.toFixed(1)).join()})`).join()});
float fell(vec2 p){
 vec3 a=scarp[0],b=scarp[1];
 for(int i=2;i<${scarp.length};i++)if(p.x>scarp[i-1].x){a=scarp[i-1];b=scarp[i];}
 vec2 q=mix(a.yz,b.yz,clamp((p.x-a.x)/(b.x-a.x),0.,1.));
 return q.y*smoothstep(0.,1.,(q.x-16.-p.y)/185.)*(.86+.14*sin(p.x*.011+1.7*sin(p.y*.008)));
}
float country(vec2 p){
 vec2 q=clamp(p,vec2(${rim[0]}.,${rim[1]}.),vec2(${rim[2]}.,${rim[3]}.));if(q==p)return 0.;
 return fell(p)-fell(q);
}`
// How open and level it is, from 0 in the woods of the fault to 1 on the plain.
// Along the arm in the east the south side is rocky as well, with oaks.
export const plain=(x,z)=>{const [low]=foot(x);return ease((z-low-40)/90)*(1-.55*ease((x-300)/500))}
// How rocky the waterline is. The west and the south are all reeds and meadow.
const rough=(x,z)=>1-.86*plain(x,z)

// ── The shoreline ──
// Berg keeps the shore it was built for, moved here in one piece.
export const berg=(x,z,...more)=>[round(x-2477),round(z+180),...more]
const cove=a=>{a*=PI/180;const c=cos(a),s=sin(a),r=1/((abs(c)/446)**3.4+(abs(s)/338)**3.4)**(1/3.4)-7+9*sin(3*a+.7)+6*sin(7*a+2.1)+4.2*sin(13*a+.4)+2.4*sin(29*a+1.3);return berg(14+c*r,s*r)}
export const limit=(()=>{
 const n=outline.length,at=i=>outline[((i%n)+n)%n],fine=[]
 for(let i=0;i<n;i++){
  const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],m=Math.ceil(hypot(c[0]-b[0],c[1]-b[1])/14)
  for(let j=0;j<m;j++){const t=j/m;fine.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3)))}
 }
 // The map only knows the large bays. The small ones have the sizes that such
 // shores have, and are the same every time.
 const wave=(s,f)=>sin(s/f)+.7*sin(s/f*1.73+f)+.5*sin(s/f*2.61+2.3*f)
 let s=0;const out=fine.map(([x,z],i)=>{
  const [a,b]=fine[(i+fine.length-1)%fine.length],[c,d]=fine[(i+1)%fine.length],l=hypot(c-a,d-b),r=rough(x,z);s+=l/2
  const o=(5+9*r)*wave(s,34)+(1.6+4.2*r)*wave(s,12.6)+(.4+2.1*r)*wave(s,5.2)
  return [round(x+(d-b)/l*o),round(z-(c-a)/l*o)]
 })
 // Splice in the shore of Berg, and lead over to it at both ends.
 const own=Array.from({length:25},(_,i)=>cove(166+1.3*i)),[p,q]=[own[0],own.at(-1)],near=([x,z])=>out.reduce((b,[u,v],i)=>{const d=hypot(u-x,v-z);return d<b[0]?[d,i]:b},[1e9,0])[1],from=near(p)-3,to=near(q)+3
 // The shore on either side bends over to meet it.
 for(const [end,i,step] of [[p,from,-1],[q,to,1]]){const dx=end[0]-out[i][0],dz=end[1]-out[i][1];for(let k=0;k<20;k++){const o=out[(i+step*k+out.length)%out.length],w=1-ease((k+1)/21);o[0]=round(o[0]+dx*w*.94);o[1]=round(o[1]+dz*w*.4)}}
 return [...out.slice(0,from),...own,...out.slice(to)]
})()
// A place by the shore, as close as one gets to where it lies on the map, and
// so many metres up on land.
export const by=(x,z,up=0)=>{
 let best=1e9,i=0;limit.forEach(([u,v],k)=>{const d=hypot(u-x,v-z);if(d<best){best=d;i=k}})
 const n=limit.length,[a,b]=limit[(i+n-2)%n],[c,d]=limit[(i+2)%n],l=hypot(c-a,d-b);return [round(limit[i][0]+(d-b)/l*up),round(limit[i][1]-(c-a)/l*up)]
}
// Rocks and skerries by the south side, where the arm begins.
const islet=([x,z],r,seed)=>Array.from({length:15},(_,i)=>{const a=i/15*2*PI,q=r*(1+.22*sin(2*a+seed)+.16*sin(3*a+2*seed)+.08*sin(7*a+seed));return [round(x+q*1.25*cos(a)),round(z+q*.8*sin(a))]})
export const isles=[[by(650,-416,-70),19,1],[by(760,-380,-46),11,2.4],[by(1010,-340,-64),15,3.1],[by(1560,-339,-58),17,4.2],[by(1640,-325,-34),9,5.5],[by(-560,140,-80),21,.6],[by(-330,-30,-60),12,2],[by(2120,-303,-52),14,1.4],[by(-1950,-1100,-74),13,5]].map(([p,r,s])=>islet(p,r,s))
// Nobody has ploughed anything. This only says where there is room, for the
// place where the car starts and for the tests.
export const lap=[[-2742,160],[-2660,-40],[-2470,-190],[-2330,-420],[-2250,-760],[-2060,-930],[-1700,-1030],[-1250,-1090],[-800,-960],[-300,-860],[200,-730],[700,-660],[1300,-640],[1900,-590],[2400,-510],[2700,-480],[2420,-430],[1800,-440],[1200,-480],[600,-530],
 [120,-420],[-150,-190],[-500,-120],[-900,60],[-1300,0],[-1640,60],[-1800,400],[-1860,800],[-1960,1080],[-2120,1000],[-2260,760],[-2480,480],[-2660,300]].map(([x,z])=>[x,z,18])
export const startAt=30
// The road through Berg runs down to the ice at both ends.
export const detours={berg:{name:'Berg',kind:'lane',pts:[[-392,-112,8],[-416,-114,8],[-434,-108,7],[-443,-94,6.4],[-445,-70,6],[-445,-36,6],[-444,0,6],[-440,20,6.4],[-428,34,7.4],[-408,38,8],[-388,36,8]].map(p=>berg(...p))}}
export const closed=[{kind:'lane',pts:[[-443,-94,6],[-456,-116,5.6],[-478,-126,5.6],[-508,-130,5.6]].map(p=>berg(...p))}]
export const yards=[[[-414,-28],[-372,-30],[-366,4],[-378,24],[-414,26]].map(p=>berg(...p))]
const away=9000
// Stjärnorp, burnt out since 1789: the main house on its terrace above the lake
// and the two wings that were built up again.
export const castle=by(-930,-1190,52)
// The seven locks where the canal climbs from the lake at Berg.
export const locks={at:berg(-432,66),steps:7,long:13.4,rise:1.32}
const wide=(p,...size)=>[...p,...size],land=(x,z,up,...size)=>wide(by(x,z,up),...size)
export const halls={
 depot:[away,away,1,1,1],kiosk:[away,away,3.6,6.8,3.4],
 church:[...berg(-468,-56),12.6,5.4,8.4],tower:[...berg(-483.8,-56),3.2,3.2,15.5],rectory:[...berg(-464,-88),4.2,6.4,5.2],
 farm:[...berg(-463,-22),6.4,4.2,5.2],barn:[...berg(-470,22),9.6,4.8,5],
 castle:[...castle,12.6,7,15.6],wingW:[castle[0]-20.5,castle[1]+17,4.8,9.4,6.6],wingE:[castle[0]+20.5,castle[1]+17,4.8,9.4,6.6],
 // Sandvik, the woods in the north-east, Ekängen, the arm and Norsholm.
 cabinA:land(-300,-1050,14,4.4,3.4,3),cabinB:land(-200,-1015,16,4.6,3.4,3),cabinC:land(620,-815,15,4.4,3.4,3),cabinD:land(1700,-765,15,4.6,3.6,3),
 cabinE:land(-650,190,15,4.4,3.4,3),cabinF:land(-880,225,16,4.6,3.4,3),cabinG:land(-1140,150,15,4.4,3.4,3),cabinH:land(1450,-350,15,4.6,3.4,3),
 cabinI:land(2790,-590,17,4.6,3.6,3.2),cabinJ:land(2880,-520,20,3.4,4.6,3),cabinK:land(2800,-380,17,4.4,3.4,3),
 boatA:[away,away,2.4,3,2.5],boatB:[away,away,2.4,3,2.5],boatC:[away,away,2.4,3,2.5],boatD:[away,away,2.4,3,2.5],boatE:[away,away,2.4,3,2.5]
}
// What stands on the same level ground.
export const terraces=[[castle[0],castle[1]+10,27,19,20,11.4],...Array.from({length:locks.steps},(_,i)=>[round(locks.at[0]-(i+.5)*locks.long),locks.at[1],locks.long/2-1.4,9,8,round(-1.5+locks.rise*(i+1))])]
// Where the trees have been felled, for the view: round middles and radii.
export const views=[...[0,1,2].map(i=>[castle[0],castle[1]+20+i*22,30-3*i]),...Array.from({length:6},(_,i)=>[locks.at[0]+8-i*20,locks.at[1]+3,15]),[...by(-2140,1250,2),13],[...by(2907,-473,8),20]]
export const fronts={farm:[1,0],barn:[0,1],rectory:[1,0],cabinA:[0,1],cabinB:[0,1],cabinC:[0,1],cabinD:[0,1],cabinE:[0,-1],cabinF:[0,-1],cabinG:[0,-1],cabinH:[0,-1],cabinI:[0,1],cabinJ:[-1,0],cabinK:[0,-1]}
// Jetties from the shore and out, each with its boathouse behind it: Sandvik,
// Ekängen, Norsholm, Stjärnorp and the bay towards Linköping.
export const jetties=[[-250,-1030,PI,10],[-760,215,0,9.6],[2900,-470,-PI/2+PI,9],[-1000,-1205,PI,9.4],[-1735,930,PI/2,9]].map(([u,v,a,l],i)=>{
 const [x,z]=by(u,v,-.6),h=halls['boat'+'ABCDE'[i]];h[0]=round(x+3.2*sin(a));h[1]=round(z+3.2*cos(a));if(abs(sin(a))>.5){h[2]=3;h[3]=2.4}
 return [x,z,l,a]
})
export const camp=by(-130,-990,17)
export const stage=berg(-250,60)
// One who fishes in peace off Ekängen, and one tent far away from him.
export const tents=[[...by(-1250,130,-60),.7,1]]
export const angler=[...by(-820,220,-46),2.4],goat=berg(-398,-40,.5),gnome=[...by(330,-850,13),.5]
export const streetLamps=[[-440.6,-82,-1,0],[-440.6,-48,-1,0],[-440.4,-12,-1,0]].map(p=>berg(...p))
export const trucks=[]
export const fences=[[-451,-78,-451,-66],[-451,-44,-451,-32],[-452,8,-452,16]].map(([a,b,c,d])=>[...berg(a,b),...berg(c,d)])
export const mooseSpots=[[-1700,-1190,11,.2],[-560,-1080,12,.8],[900,-783,12,2.9],[2300,-620,12,1.4],[1150,-365,12,3]].map(([x,z,up,a])=>[...by(x,z,up),a])
export const hares=[[-2560,650,-22,.6],[-1500,-1270,-30,1.2],[1250,-770,-34,2],[-420,20,-26,-1],[2000,-335,-20,2.4]].map(([x,z,up,a])=>[...by(x,z,up),a])
export const heaps=[[...berg(-418,-32),3.6,2.6,1.6],[...berg(-417,30),3.4,2.4,1.5],[...berg(-370,-33),2.6,2.4,1.3],[...berg(-496,-129.4),4,3,1.6]]
// Where the ice has pushed itself up: off the points and across the mouth of the
// arm, where the wind has the longest way to go.
// Round Stjärnorp: an avenue down towards the lake, and shrubs in what was the
// garden, as place, height and kind.
export const planted=[...Array.from({length:12},(_,i)=>[castle[0]+(i%2?1:-1)*(9.4+.5*(i%3)),castle[1]+36+8.2*(i>>1),8.6+1.7*((i*5)%7)/7,1]),
 ...[[-22,33],[-19.6,35],[-24,38],[21,33.6],[23.4,36],[19,39],[-16,46],[17.6,50],[-19,58],[21,61]].map(([a,b],i)=>[castle[0]+a,castle[1]+b,1.2+.7*((i*3)%5)/5,2])]
// Where people drive. A ridge has an opening there.
export const ways=[[...lap,lap[0]],[[-2690,96],[-1040,-330]],[[-1000,-352],[-268,-1000]]]
export const ridges=[[[-1560,120],[-1530,60],[-1490,20],[-1440,-10],[-1400,-55]],[[180,-560],[205,-600],[196,-645],[222,-690]],[[-2300,-560],[-2262,-590],[-2240,-630]],[[1700,-560],[1740,-548],[1772,-570]],
 [[-862,-376],[-838,-418],[-846,-462]],[[-836,-486],[-812,-524],[-820,-566],[-790,-598]],[[-2606,-14],[-2562,-46],[-2540,-88]],[[-2050,694],[-2008,722],[-1972,714],[-1934,742]],[[-700,-690],[-668,-650],[-672,-612]],[[2520,-560],[2560,-548],[2588,-566]]]
export const villages=[[...berg(-462,-40),90],[2850,-480,120],[...castle,46],[...by(-250,-1030,14),40],[...by(-760,215,14),60]]
export const men=[[...berg(-398,-18),1.4,0,1],[...berg(-399,-14.6),1.7,2,.7],[-1500,-300,.4,1,1.05],[-900,-600,2.2,3,1.1],[300,-600,-.6,4,1],[1500,-560,1.9,0,1.08],[2560,-500,-2.2,2,1],[-1900,900,.2,1,.96],[-2350,520,2.7,3,1.04],[-1000,-1100,.9,4,1.02]]
export const zones=([x,z])=>[{name:'Berg',at:[x,z,-1.32]},{name:'Mitt på sjön',at:[-1000,-450,-1.3]},{name:'Stjärnorp',at:[...by(-940,-1190,-70),.1]},{name:'Norsholm',at:[2740,-480,-1.5]},{name:'Linköpingsviken',at:[-1960,960,3.05]}]
// Parked by the ice at Berg.
export const fleet=[
 {at:[-404,-4,1.5],model:'estate',name:'FALKA|2.5 T',colour:0x16304c,metallic:.8,number:'JDN 497',dirt:.65,frost:.35,snow:.5,cover:'swept',askew:.03},
 {at:[-404.4,1.4,1.62],model:'cross',name:'RIMNER|4×4',colour:0x8298a8,metallic:.8,number:'ATJ 07B',dirt:.8,frost:.05,snow:.1,awake:1},
 {at:[-404,7,1.56],model:'van',name:'KARGA|320',side:'VINTERHJÄLPEN|SNÖRÖJNING · SANDNING · TAKSKOTTNING',colour:0xdfe2e0,number:'KRT 21L',dirt:.95,frost:.3,snow:.5,cover:'swept'},
 {at:[-403.8,14,1.5],model:'saloon',name:'VIKA|1.8 GLi',colour:0x1f3a2c,metallic:.4,number:'BSE 85P',dirt:.75,frost:.5,snow:.6,cover:'swept'}].map(c=>({...c,at:berg(...c.at)}))
// Linköping, seen from the ice: where the city begins on the plain to the south
// and the cathedral with its spire. Nobody can drive there.
export const city={x:-1640,z:1740,church:[-1730,1690]}
