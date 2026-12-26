import * as T from './three.module.js'

// Studless winter tyre in hub space, axle along x. The tread has separate
// blocks on a rounded crown, cut in a V so the grooves throw slush outwards.
// Nominal radius .3275 before the wheel is scaled to its rolling radius. The
// last few millimetres are pressed flat against the road by the shader.
const crown=x=>.3275-.36*x*x-420*Math.max(0,Math.abs(x)-.07)**3
const depth=.0088
const wall=[[.0865,.2],[.0945,.2045],[.0985,.213],[.103,.222],[.1055,.2235],[.1078,.232],[.1108,.247],[.1117,.262],[.1106,.277],[.1068,.291],[.1006,.302],[.0935,.3095]]

function widthAt(r){
 const i=Math.max(1,wall.findIndex(p=>p[1]>=r)),[a,ra]=wall[i-1],[b,rb]=wall[i]
 return a+(b-a)*Math.min(1,Math.max(0,(r-ra)/(rb-ra)))
}

// Level 0 is for the driven cars, 1 for phones and 2 for parked cars, where
// the closed tread ribs are far away and half hidden under the arches.
export function winterTyre(level=0){
 const coarse=level>0,n=[60,44,26][level],around=[56,36,26][level]
 const at=[],normal=[]
 // Carcass, from one bead over the groove floor to the other.
 const floor=[-.082,-.055,-.02,.02,.055,.082].map(x=>[x,crown(x)-depth])
 const side=level<2?wall:wall.filter((_,i)=>[0,3,6,8,9,11].includes(i))
 const profile=[...side.map(([x,r])=>[-x,r]),...(level<2?floor:[floor[0],floor[2],floor[3],floor[5]]),...side.slice().reverse()]
 const lathe=new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r,x)),around).rotateZ(-Math.PI/2).toNonIndexed()
 at.push(...lathe.attributes.position.array);normal.push(...lathe.attributes.normal.array)
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 function quad(p,q,r,s){
  c.subVectors(a.fromArray(r),b.fromArray(p)).cross(b.fromArray(s).sub(a.fromArray(q))).normalize()
  for(const v of [p,q,r,p,r,s]){at.push(...v);normal.push(c.x,c.y,c.z)}
 }
 const point=(x,t,r)=>[x,r*Math.cos(t),r*Math.sin(t)]
 const step=2*Math.PI/n
 function block(x0,x1,t,width,lean){
  const angle=(x,side)=>t+lean*Math.abs(x)+side*width*.5,edges=[[x0,-1],[x1,-1],[x1,1],[x0,1]]
  const top=edges.map(([x,s])=>point(x+(x===x0?.0007:-.0007)*Math.sign(x1-x0),angle(x,s*.95),crown(x)))
  const foot=edges.map(([x,s])=>point(x,angle(x,s),crown(x)-depth*1.06))
  const flip=x1<x0
  const face=(p,q,r,s)=>flip?quad(s,r,q,p):quad(p,q,r,s)
  face(top[3],top[2],top[1],top[0])
  for(let i=0;i<4;i++){const j=(i+1)%4;face(top[i],top[j],foot[j],foot[i])}
 }
 for(let i=0;i<n;i++){
  // Pitches vary a little around the tyre, as they do to break up road noise.
  const t=i*step+step*.09*Math.sin(i*2.1)
  for(const s of [-1,1]){
   const o=t+(s>0?step*.5:0)
   block(s*.0555,s*.0925,o,step*.71,2.35)
   if(level<2)block(s*.0185,s*.0505,o+step*.12,step*.7,2.35)
  }
  if(level<2&&(!coarse||i%2))block(-.0135,.0135,t+step*.2,step*(coarse?1.5:.78),0)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 return g
}

// The raised lettering follows the curve of the sidewall.
export function sidewallBand(){
 const g=new T.RingGeometry(.236,.3,64,7),p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setZ(i,widthAt(Math.hypot(p.getX(i),p.getY(i)))+.0007)
 g.computeVertexNormals()
 return g
}

// CPU renderer. Each pitch has two sloping groove faces and one tread
// block per half. Join the four shoulder samples to one sidewall segment
// so the extra detail stays on the contact patch (864 triangles per tyre).
export function softwareTyre(){
 const positions=[],indices=[],n=24,step=2*Math.PI/n,shoulder=.082,phase=[0,.12,.88,1]
 const point=(x,r,t)=>positions.push(x,r*Math.cos(t),r*Math.sin(t))/3-1
 for(const s of [-1,1]){
  const face=(a,b,c)=>s>0?indices.push(a,b,c):indices.push(c,b,a)
  const quad=(a,b,c,d)=>{face(a,b,c);face(a,c,d)}
  const lean=shoulder*2.35
  const side=[11,9,7,3,0].map(j=>{
   const [x,r]=wall[j]
   return Array.from({length:n},(_,i)=>point(s*x,r,i*step+lean))
  })
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   for(let k=1;k<side.length;k++)quad(side[k-1][i],side[k-1][j],side[k][j],side[k][i])
   const sample=(x,k)=>point(s*x,crown(x)-(k===0||k===3?depth:0),
    (i+phase[k])*step+x*2.35)
   const [a,b,c,d]=phase.map((_,k)=>sample(shoulder,k)),u=side[0][i],v=side[0][j]
   face(a,b,u);quad(b,c,v,u);face(c,d,v)
   // Duplicate the crease vertices so lighting distinguishes each cut.
   for(let k=0;k<3;k++)quad(sample(0,k),sample(0,k+1),sample(shoulder,k+1),sample(shoulder,k))
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 // The CPU batches the tyre with other indexed, untextured rubber fittings.
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(positions.length/3*2),2))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
