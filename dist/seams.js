import * as T from './three.module.js'

// Gaps between doors, lids and wings. The bodywork is one closed skin, so each
// gap is laid on top of it as a ribbon a couple of centimetres wide. The metal
// on both sides folds away into a dark slot, which is what catches the light
// along a real door. The ribbon is pressed against the skin at every point and
// follows it over creases and shoulders.
const mm=.001,step=.026
// Half of the section, from the open panel to the slot: distance from the middle,
// height above the skin and how far the metal has turned towards the gap.
const fold=[[9,.22,0],[4.7,.3,0],[3.3,.36,.55],[2.35,.4,1.12],[1.95,.42,1.36]]

// Every triangle of the painted skin, sorted into cells along and up the car.
function skin(body,paint){
 const at=[],nor=[],p=new T.Vector3(),n=new T.Vector3(),turn=new T.Matrix3()
 for(const o of body.children){
  if(!o.isMesh||o.material!==paint)continue
  o.updateMatrix();turn.getNormalMatrix(o.matrix)
  const {position,normal}=o.geometry.attributes,index=o.geometry.index,count=index?index.count:position.count
  for(let i=0;i<count;i++){
   const k=index?index.getX(i):i
   p.fromBufferAttribute(position,k).applyMatrix4(o.matrix);n.fromBufferAttribute(normal,k).applyMatrix3(turn).normalize()
   at.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z)
  }
 }
 const cells=new Map(),wide=.12,cell=v=>Math.floor(v/wide),key=(z,y)=>z*64+y
 for(let i=0;i<at.length;i+=9){
  const low=k=>cell(Math.min(at[i+k],at[i+k+3],at[i+k+6])-.03),high=k=>cell(Math.max(at[i+k],at[i+k+3],at[i+k+6])+.03)
  for(let z=low(2);z<=high(2);z++)for(let y=low(1);y<=high(1);y++){const k=key(z,y);cells.has(k)?cells.get(k).push(i):cells.set(k,[i])}
 }
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),tri=new T.Triangle(a,b,c),spot=new T.Vector3(),share=new T.Vector3()
 // The nearest point on the skin within reach, and the way it faces there. Two
 // panels that meet in an edge both count.
 return function nearest(from,reach,towards){
  let best=reach;const near=[]
  for(const i of cells.get(key(cell(from.z),cell(from.y)))??[]){
   if(Math.min(at[i],at[i+3],at[i+6])-best>from.x||Math.max(at[i],at[i+3],at[i+6])+best<from.x||Math.min(at[i+1],at[i+4],at[i+7])-best>from.y||Math.max(at[i+1],at[i+4],at[i+7])+best<from.y)continue
   a.fromArray(at,i);b.fromArray(at,i+3);c.fromArray(at,i+6)
   if(tri.getArea()<1e-9)continue
   tri.closestPointToPoint(from,spot);const d=spot.distanceTo(from)
   if(d>best+.0006)continue
   if(!tri.getBarycoord(spot,share))continue
   const way=new T.Vector3
   for(let k=0;k<3;k++){const w=share.getComponent(k);way.x+=nor[i+3*k]*w;way.y+=nor[i+3*k+1]*w;way.z+=nor[i+3*k+2]*w}
   if(way.dot(towards)<0)way.negate()
   near.push({d,at:spot.clone(),way:way.normalize()});best=Math.min(best,d)
  }
  const kept=near.filter(v=>v.d<=best+.0006);if(!kept.length)return null
  const way=kept.reduce((s,v)=>s.add(v.way),new T.Vector3).normalize()
  return {at:kept.reduce((m,v)=>v.d<m.d?v:m).at,way}
 }
}

export function pressSeams({body,paint,joints,mesh,cord}){
 if(!joints.length)return
 const nearest=skin(body,paint),ahead=new T.Vector3(),out=new T.Vector3(),side=new T.Vector3(),q=new T.Vector3()
 const metal={at:[],nor:[],faces:[]},slot={at:[],nor:[],faces:[]}
 for(const pts of joints){
  const line=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'centripetal')
  const n=Math.max(2,Math.ceil(line.getLength()/step)),rows=[]
  for(let i=0;i<=n;i++){
   const p=line.getPointAt(i/n);line.getTangentAt(i/n,ahead)
   out.set(p.x,p.y-.8,p.z-Math.max(-1.75,Math.min(1.75,p.z)))
   if(Math.abs(p.x)>.6&&p.y<.88)out.y=0
   const found=nearest(p,.026,out.normalize())
   if(!found){rows.length=0;break}
   side.crossVectors(ahead,found.way).normalize()
   const row=[]
   for(const s of [-1,1])for(const [w,,] of fold){
    const near=nearest(q.copy(found.at).addScaledVector(side,s*w*mm),.012,found.way)??found
    row.push({at:near.at.clone(),way:near.way.clone(),side:side.clone().multiplyScalar(-s)})
   }
   rows.push(row)
  }
  // Nothing painted underneath: keep the plain cord.
  if(!rows.length){cord(pts);continue}
  // Even out the way the metal faces along the line, so that no facet shows.
  const smooth=rows.map((row,i)=>row.map((v,k)=>new T.Vector3().addScaledVector(v.way,2).add(rows[Math.max(0,i-1)][k].way).add(rows[Math.min(rows.length-1,i+1)][k].way).normalize()))
  const m=fold.length,base=metal.at.length/3,first=slot.at.length/3
  rows.forEach((row,i)=>row.forEach((v,k)=>{
   const [,lift,turn]=fold[k%m],way=smooth[i][k]
   q.copy(v.at).addScaledVector(way,lift*mm);metal.at.push(q.x,q.y,q.z)
   if(k%m===m-1){slot.at.push(q.x,q.y,q.z);slot.nor.push(way.x,way.y,way.z)}
   out.copy(way).multiplyScalar(Math.cos(turn)).addScaledVector(v.side,Math.sin(turn)).normalize();metal.nor.push(out.x,out.y,out.z)
  }))
  // side = ahead × outward, so the first half runs from -side towards the slot.
  const quad=(to,a,b,c,d,flip)=>flip?to.push(a,c,b,b,c,d):to.push(a,b,c,b,d,c)
  for(let i=0;i<rows.length-1;i++){
   const r=base+i*2*m
   for(let k=0;k<m-1;k++){quad(metal.faces,r+k,r+k+1,r+k+2*m,r+k+1+2*m,false);quad(metal.faces,r+m+k,r+m+k+1,r+3*m+k,r+3*m+k+1,true)}
   const d=first+i*2;quad(slot.faces,d,d+1,d+2,d+3,false)
  }
 }
 const dark=new T.MeshBasicMaterial({color:0x05060a,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1.5,polygonOffsetUnits:-60})
 for(const [part,m] of [[metal,paint],[slot,dark]]){
  if(!part.faces.length)continue
  const g=new T.BufferGeometry(),n=part.at.length/3
  g.setAttribute('position',new T.Float32BufferAttribute(part.at,3));g.setAttribute('normal',new T.Float32BufferAttribute(part.nor,3));g.setIndex(part.faces)
  // The lacquer knows the ribbons by this mark and draws them on top.
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(2*n).fill(2),2))
  mesh(body,g,m).userData.noBatch=m===dark
 }
}
