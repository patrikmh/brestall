// Orthographic side elevation in car coordinates. Intersect the actual
// triangles of the three panes, not constants used to construct the body.
// Working in YZ avoids foreshortening from glass curving into the roof.
function span(mesh,height){
 const {index,attributes:{position:p}}=mesh.geometry
 let lo=Infinity,hi=-Infinity
 const vertex=i=>index?index.getX(i):i
 for(let j=0;j<(index?.count??p.count);j+=3)for(let k=0;k<3;k++){
  const a=vertex(j+k),b=vertex(j+(k+1)%3)
  const y=p.getY(a),dy=p.getY(b)-y
  if(!dy)continue
  const t=(height-y)/dy
  if(t<0||t>1)continue
  const z=p.getZ(a)+t*(p.getZ(b)-p.getZ(a))
  lo=Math.min(lo,z)
  hi=Math.max(hi,z)
 }
 if(!(hi>lo))throw Error('Missing opening at height '+height)
 return [lo,hi]
}

// A short quarter light can end below the selected section.
export function sidePanes(body,material,side){
 return body.children.filter(o=>{
  if(o.material!==material)return false
  const p=o.geometry.attributes.position
  for(let i=0;i<p.count;i++)if(side*p.getX(i)<.52)return false
  return true
 })
}

export function sectionAt(panes,y){
 return panes.filter(o=>{
  const g=o.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  return g.boundingBox.min.y<y&&g.boundingBox.max.y>y
 }).map(o=>span(o,y)).sort((a,b)=>a[0]-b[0])
}

export function pillarProfile({body,glass,sidePane,gpu},side=1){
 const panes=sidePanes(body,gpu?glass:sidePane,side)
 if(panes.length!==3)throw Error('Expected three side windows, got '+panes.length)
 // A and the trailing line follow the visible glass edge. For B and C
 // take the midpoint between the two adjacent side windows.
 function section(y){
  const [[a,b1],[b2,c1],[c2,back]]=sectionAt(panes,y)
  if(b2<=b1||c2<=c1)throw Error('Overlapping window apertures at '+y)
  return [a,(b1+b2)*.5,(c1+c2)*.5,back]
 }
 const lower=1.025,upper=1.245,base=section(lower),top=section(upper)
 return base.map((z,i)=>({
  lower,upper,base:z,top:top[i],
  angle:Math.atan2(top[i]-z,upper-lower)*180/Math.PI
 }))
}
