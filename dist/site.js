// The site plan of Depot Mantorp, measured from the air. Metres, with the shop
// front along x and z growing towards the big road in the south. Physics,
// snow, light and both renderers read the same plan.
const {min,max,hypot,abs,floor,ceil,sqrt,PI}=Math
export const site={x0:-144,z0:-312,w:464,h:560}

// The track ends here. Everything inside can be driven on.
export const limit=[[-116,-41],[-111.7,-100],[-111,-130],[-108,-158],[-106,-172],[-98,-190],[-90,-206],[-84,-219],[-68,-230],
 [-50,-243],[-20,-258],[0,-266],[22,-276],[36,-285],[46,-291],[63,-291],[80,-283],[115,-259],[200,-216],[250,-191],[264,-176],
 [274,-151],[287,-111],[298,-81],[290,-50],[272,-20],[268,20],[267,48],[262,70],[248,93],[228,109],[210,120],[197,140],[185,162],
 [166,198],[148,213],[132,229],[109,233],[45,231],[0,223],[-39,216],[-73,207],[-100,193],[-120,183],[-121.5,175],[-118,161],
 [-113,148],[-112,125],[-121,75],[-120,25]]

// Centre lines as x, z and width. Kinds: main has two lanes each way and a
// kerbed island, street is an ordinary two-lane road, lane has no markings
// and a trail is only packed snow.
export const roads=[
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
 {kind:'trail',pts:[[113,-88,3.4],[150,-96,3.4],[196,-118,3.4],[245,-128,3.6]]}
]
// Asphalt that is ploughed as a whole.
export const yards=[
 [[-17,-75.4],[84.4,-75.4],[84.4,-66],[-17,-66]],
 [[-75,-70.6],[-14,-70.6],[75.6,-70.6],[84.4,-70.6],[83.4,-62],[76.7,-56],[76.7,32],[70,40],[70,58],[70.8,68],[70.8,126],[66,128],[-70,128],[-75,123],[-75,66],[-82,65],[-82,58],[-75,57]],
 [[-64,-186],[-38,-198],[-22,-203],[-22,-161],[-64,-159]],
 [[-27,-201],[0,-213.5],[42,-237],[54,-242],[62,-234],[75,-216],[83.6,-199],[83.6,-191],[-17,-191],[-27,-191]],
 [[-67,-101],[-30,-101],[-30,-92],[-67,-92]],[[-67,-87],[-29,-87],[-16,-66],[-75,-66],[-75,-77]],
 [[147.4,35],[213.4,35],[213.6,80],[208,88.6],[163,88.6],[158.6,94],[158,104],[146.4,104],[146.4,88]],
 [[-52,174],[-37,174],[-37,206],[-41,226],[-52,232],[-70,234],[-70,230],[-52,230]],
 [[112,165],[129,165],[129,211],[190,211],[190,236],[112,236]]
]
// Solid buildings: centre, half width, half depth, height.
export const halls={
 depot:[29,-135,46,60,8],annex:[-22.6,-138.5,5.6,26.5,5.2],annexFront:[-21,-89,4,11,4.4],kiosk:[38.7,37,3.6,6.8,3.4],
 furniture:[-137,-88,33,11,7],furnitureSouth:[-137,-51,33,14,7],shed:[50.4,-247.6,5,3.6,3],
 stable:[-83.2,194.8,4.8,10.2,4.4],travel:[-59.5,202,7.5,27,5.6],cars:[165,187.6,35,21.4,7.4],service:[205.5,59.3,4.8,8.2,3.8]
}
export const doorways=[-1,60]
export const masts=[-52,0,52].flatMap(x=>[-34,34,96].map(z=>[x,z]))
export const shelters=[[-35,-55],[4,-55],[45,-55],[-13,-13],[-61,-30],[66,9]]
export const station={x:168,z:63.6,truck:[187.4,60],totem:[151.5,46.5]}
export const flagpoles=Array.from({length:8},(_,i)=>[74.6-.2*i,-50+9.8*i])
// Each street lamp stands beside the road and reaches out over it.
export const streetLamps=[[-101,135.8,0,1],[-59,135.8,0,1],[-17,135.8,0,1],[24,131.4,0,1],[64,128.6,0,1],[140,126.8,0,1],[178,126.8,0,1],
 [109.6,74,-1,0],[107.6,112,-1,0],[84,31.4,0,1],[122,31.6,0,1],[220,32,0,1],[249.3,-8,1,0],[245,-72,1,0],[241,-150,1,0],
 [-91,104,1,0],[-91,62,1,0],[-91,20,1,0],[-91.6,-22,1,0],[-92,-64,1,0],[-74,-138,1,0],[-66,-203.6,.5,.87],[-6,-238.2,.5,.87],[52,-270,.5,.87],[-38.4,170.4,1,0]]
// Every lamp that reaches the ground: x, height, z, strength.
export const lampSites=[...masts.map(([x,z])=>[x,15.5,z,1]),...streetLamps.map(([x,z,u,v])=>[x+u*1.4,7.9,z+v*1.4,.62])]
// Artics on the south side: middle, half length, turned across, what it pulls.
export const trucks=[[-68,87.4,8.3,0,'box'],[-62.6,84.4,8.1,0,'curtain'],[-29.5,88.8,12.4,0,'double'],[-1.4,80.6,8.4,0,'reefer'],
 [13,81,12.2,0,'double'],[19.6,80.5,8.4,0,'curtain'],[58.4,89.6,8.6,0,'tank'],[31,-204.4,4.4,0,'rigid'],[41.6,-203.8,7.9,0,'box']]
export const planters=[[-61,6,1.7,4.6],[-45,15,1.7,4.8],[-61,26,1.7,4.6],[-45,35,1.7,4.6],[-61,45,1.7,4.6],[62.5,-49,1.8,3.2],[62.5,-21,1.8,3]]
export const hedges=[[-78.4,-69,-34],[-78.4,-29,6],[-78.4,12,53],[-78.4,72,86]]
// Mountains of ploughed snow: middle, radii, height.
export const heaps=[[69,121,6.4,5.4,2.9],[-71.5,121,4.6,6,2.3],[73.5,-31,3.4,9,2],[-19,-178,3.4,7,2.2],[85.6,-211,4.6,5.4,2.5],[209.6,83.6,4,5.2,2.2],[-76.4,-166,3,4,1.4],
 [133,232,5,3.8,2],[25,59.6,5.6,2.6,1.6]]
// Poles of the power line along the big road.
export const poles=[-150,-118,-84,-52,-18,14,46,78,132,164,196,228,262,300].map(x=>[x,152.6])
export const zones=[{name:'Parkeringen',at:[43,24,.16]},{name:'Lastbilarna',at:[38,112,1.36]},{name:'Macken',at:[152,38,-2.51]},{name:'Baksidan',at:[-58,-202.4,-1.05]}]

// Everything that can be hit, as centre, half size and what it is.
export function obstacles(){
 const list=[],add=(kind,...rows)=>{for(const r of rows)list.push([...r,kind])}
 for(const [x,z,w,h] of Object.values(halls))add('wall',[x,z,w,h])
 for(const [x,z] of poles)add('pole',[x,z,.22,.22])
 // Along the shop front: rails, the machines and the posts by the doors.
 for(const [a,b] of [[7.5,20.5],[22.5,31],[36,46],[48,53]])add('rail',[(a+b)/2,-70.9,(b-a)/2,.08])
 add('machine',[-12.2,-74.4,3.7,.6],[70.5,-74.4,2.5,.6])
 for(const x of doorways)for(const s of [-1,1]){add('wall',[x+s*4.3,-74.2,1.1,.8]);for(const k of [2.7,3.7])add('post',[x+s*k,-70.6,.1,.1])}
 // The stair tower and the waste press at the back.
 add('wall',[-15.2,-197.2,6.3,4.1]);add('machine',[-4.6,-198.7,1.35,2.8])
 for(const [x,z] of masts)add('mast',[x,z,.48,.48])
 for(const [x,z] of shelters)add('shelter',[x,z,2.68,1.44])
 for(const [x,z] of streetLamps)add('post',[x,z,.2,.2])
 for(const [x,z] of flagpoles)add('post',[x,z,.2,.2])
 for(const [x,z,l,turn] of trucks)add('truck',turn?[x,z,l,1.3]:[x,z,1.3,l])
 for(const [x,z,w,h] of planters)add('kerb',[x,z,w,h])
 for(const [x,a,b] of hedges)add('hedge',[x,(a+b)/2,.7,(b-a)/2])
 for(const [x,z,w,h] of heaps)add('heap',[x,z,w*.7,h*.7])
 const s=station
 for(const k of [-6.6,6.6])add('pump',[s.x,s.z+k,.62,2.1])
 for(const k of [-3.4,3.4])add('pump',[s.truck[0],s.truck[1]+k,.55,1.3])
 add('mast',[...s.totem,1.1,1.1])
 return list
}
// Trees and bushes: x, z, height, kind (0 spruce, 1 birch, 2 bush), solid.
export function woods(plan){
 let seed=52711;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const out=[],solid=obstacles(),cells=new Map(),key=(x,z)=>floor(x/6)+' '+floor(z/6)
 function free(x,z,gap,clear){
  if(plan.paved(x,z)<clear)return false
  if(plan.kind[(max(0,min(plan.H-1,floor((z-site.z0)*2)))*plan.W+max(0,min(plan.W-1,floor((x-site.x0)*2))))*4+2]>20)return false
  for(const [a,b,w,h] of solid)if(abs(x-a)<w+clear&&abs(z-b)<h+clear)return false
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of cells.get(key(x+i*6,z+j*6))??[])if(hypot(t[0]-x,t[1]-z)<gap)return false
  return true
 }
 function plant(n,x0,x1,z0,z1,spruce,low,high,gap,clear=3,where=()=>true){
  for(let i=0;i<n*6&&n>0;i++){
   const x=x0+(x1-x0)*rand(),z=z0+(z1-z0)*rand(),k=rand(),h=low+(high-low)*rand()
   if(!where(x,z)||!free(x,z,gap,clear))continue
   const t=[x,z,h,k<spruce?0:1,plan.inside(x,z)>-2];out.push(t);n--
   const c=key(x,z);cells.has(c)?cells.get(c).push(t):cells.set(c,[t])
  }
 }
 // The wood west of Runvägen, thicker outside the track.
 plant(46,-121,-93,24,136,.34,8,15,4.6)
 plant(64,-143,-119,-34,180,.42,9,17,3.6)
 plant(26,-122,-72,150,206,.3,7,13,4.4)
 plant(40,-143,-60,206,246,.4,9,16,3.8)
 plant(10,-120,-93,-34,24,.3,6,12,5)
 // Groves along Bygdevägen and behind the far bend.
 plant(17,-106,-20,-250,-150,.35,6,13,5,3.4,(x,z)=>z<-150+x*.0||x<-74)
 plant(46,-90,70,-311,-262,.55,9,17,4)
 plant(16,-143,-104,-230,-126,.4,7,14,4.6)
 plant(5,58,100,-296,-262,.7,8,13,6)
 // Field edges to the east and the last trees by the filling station.
 plant(40,120,318,-311,-222,.5,8,16,5,4,(x,z)=>plan.inside(x,z)<-4)
 plant(34,296,319,-300,120,.4,8,15,5,3)
 plant(12,222,262,96,132,.4,6,12,5)
 plant(44,120,319,156,246,.35,7,14,5,4,(x,z)=>plan.inside(x,z)<-5)
 plant(26,-30,120,236,247,.4,8,14,4.4)
 // Bushes stand spread over the open land.
 for(let i=0;i<420;i++){
  const x=-120+400*rand(),z=-285+515*rand(),h=.6+1.5*rand()**2
  if(plan.inside(x,z)>-14&&free(x,z,2.4,1.6)&&(x>84||z<-200||z>146||x<-92||rand()<.2))out.push([x,z,h,2,false])
 }
 return out
}

// ── Geometry of the plan ──
// Catmull-Rom through the measured points, so the bends come out round.
export function follow(pts,step=2){
 const out=[],at=i=>pts[max(0,min(pts.length-1,i))]
 for(let i=0;i<pts.length-1;i++){
  const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],n=max(1,ceil(hypot(c[0]-b[0],c[1]-b[1])/step))
  for(let j=0;j<n;j++){
   const t=j/n
   out.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3)).concat(b[2]+(c[2]-b[2])*t))
  }
 }
 out.push([...pts.at(-1)])
 return out
}
// Signed distance to a polygon, negative inside.
export function polygon(p,x,z){
 let d=1e9,inside=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [ax,az]=p[i],[bx,bz]=p[j],ex=bx-ax,ez=bz-az,wx=x-ax,wz=z-az
  const t=max(0,min(1,(wx*ex+wz*ez)/(ex*ex+ez*ez))),dx=wx-ex*t,dz=wz-ez*t
  d=min(d,dx*dx+dz*dz)
  if(az>z!==bz>z&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside
 }
 return inside?-sqrt(d):sqrt(d)
}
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
export const lines=roads.map(r=>({...r,line:thin(follow(r.pts,r.kind==='trail'?4:3))}))

// Sample the plan on a half-metre grid. ground: distance to ploughed ground,
// edge: distance to the end of the track, across and along: position on the
// nearest road, kind: weights of street, main road and trail.
export function survey(){
 const W=site.w*2,H=site.h*2,far=24,n=W*H
 const ground=new Float32Array(n).fill(far),edge=new Float32Array(n).fill(far),across=new Float32Array(n),along=new Float32Array(n),near=new Float32Array(n).fill(far),kind=new Uint8Array(n*4)
 const box=(xs,zs,pad,visit)=>{
  const i0=max(0,floor((min(...xs)-pad-site.x0)*2)),i1=min(W-1,ceil((max(...xs)+pad-site.x0)*2))
  const j0=max(0,floor((min(...zs)-pad-site.z0)*2)),j1=min(H-1,ceil((max(...zs)+pad-site.z0)*2))
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)visit(j*W+i,site.x0+i*.5,site.z0+j*.5)
 }
 // Only edges close to a cell matter, so go through them one at a time.
 function rim(poly,out,pad){
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const [ax,az]=poly[i],[bx,bz]=poly[j],ex=bx-ax,ez=bz-az,ll=ex*ex+ez*ez
   box([ax,bx],[az,bz],pad,(k,x,z)=>{
    const wx=x-ax,wz=z-az,t=max(0,min(1,(wx*ex+wz*ez)/ll)),d=hypot(wx-ex*t,wz-ez*t)
    if(d<out[k])out[k]=d
   })
  }
 }
 // Fill the inside with scan lines.
 function fill(poly,visit){
  const zs=poly.map(p=>p[1])
  for(let j=max(0,ceil((min(...zs)-site.z0)*2));j<=min(H-1,floor((max(...zs)-site.z0)*2));j++){
   const z=site.z0+j*.5,cut=[]
   for(let i=0,q=poly.length-1;i<poly.length;q=i++){
    const [ax,az]=poly[i],[bx,bz]=poly[q]
    if(az>z!==bz>z)cut.push(ax+(bx-ax)*(z-az)/(bz-az))
   }
   cut.sort((a,b)=>a-b)
   for(let c=0;c+1<cut.length;c+=2)for(let i=max(0,ceil((cut[c]-site.x0)*2));i<=min(W-1,floor((cut[c+1]-site.x0)*2));i++)visit(j*W+i)
  }
 }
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
 rim(limit,edge,far);let inside=new Uint8Array(n);fill(limit,k=>{inside[k]=1})
 for(let k=0;k<n;k++)if(!inside[k])edge[k]=-edge[k]
 function read(map,x,z){
  const u=(x-site.x0)*2,v=(z-site.z0)*2,i=max(0,min(W-2,floor(u))),j=max(0,min(H-2,floor(v))),k=j*W+i
  const f=max(0,min(1,u-i)),g=max(0,min(1,v-j))
  return (map[k]*(1-f)+map[k+1]*f)*(1-g)+(map[k+W]*(1-f)+map[k+W+1]*f)*g
 }
 return {W,H,ground,edge,across,along,kind,read,paved:(x,z)=>read(ground,x,z),inside:(x,z)=>read(edge,x,z)}
}
function reach(a,b,p){
 const ex=b[0]-a[0],ez=b[1]-a[1],t=max(0,min(1,((p[0]-a[0])*ex+(p[1]-a[1])*ez)/max(.001,ex*ex+ez*ez)))
 return hypot(p[0]-a[0]-ex*t,p[1]-a[1]-ez*t)
}

// GLSL that turns a position into the coordinates of each map.
export const siteGLSL=`
const vec4 SITE=vec4(${site.x0}.,${site.z0}.,${site.w}.,${site.h}.);
vec2 siteUV(vec2 p){return (p-SITE.xy)/SITE.zw;}
vec2 fieldUV(vec2 p){return (p-SITE.xy+.125)/SITE.zw;}
vec2 planUV(vec2 p){return (p-SITE.xy+.25)/SITE.zw;}`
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
