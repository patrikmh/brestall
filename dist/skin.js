import * as T from './three.module.js'

// Finish for the bodywork. The panels are built from rows of points, close
// together where a wheel arch or a fold needs them and far apart on the flat
// parts. The usual way to shade such a surface lets the large facets decide,
// and every change of spacing then shows as a step in whatever is mirrored in
// it. Here the direction of each point is measured along the rows and across
// them, with regard to the distances, and evened out where panels meet. The
// points themselves are not moved.
const {abs,min,max,hypot,acos,cos,PI}=Math
const degrees=PI/180,l=[0,0,0],r=[0,0,0]

// Direction of a line through three points. On a gentle curve the nearer point
// tells more. At a fold the longer side wins, so flat metal stays flat right up
// to the edge.
function through(at,a,k,b,out){
 for(let i=0;i<3;i++){l[i]=at[k+i]-at[a+i];r[i]=at[b+i]-at[k+i]}
 const h=hypot(l[0],l[1],l[2]),g=hypot(r[0],r[1],r[2])
 if(h<1e-6&&g<1e-6)return out.fill(0)
 if(h<1e-6||g<1e-6){const d=h<1e-6?r:l,n=max(h,g);for(let i=0;i<3;i++)out[i]=d[i]/n;return out}
 const turn=acos(max(-1,min(1,(l[0]*r[0]+l[1]*r[1]+l[2]*r[2])/(h*g)))),s=max(0,min(1,(turn-9*degrees)/(13*degrees))),fold=s*s*(3-2*s)
 const w=((1-fold)*g+fold*h)/(h+g)
 for(let i=0;i<3;i++)out[i]=w*l[i]/h+(1-w)*r[i]/g
 return out
}
// The first and last point have a neighbour on one side only. Follow the bend
// of the next three points out to the border.
function atEnd(at,k,a,b,out){
 for(let i=0;i<3;i++){l[i]=at[a+i]-at[k+i];r[i]=at[b+i]-at[a+i]}
 const h=hypot(l[0],l[1],l[2]),g=hypot(r[0],r[1],r[2])
 if(h<1e-6)return through(at,a,a,b,out)
 const bend=g<1e-6?1:(l[0]*r[0]+l[1]*r[1]+l[2]*r[2])/(h*g),w=bend>.985?h/(h+g):0
 for(let i=0;i<3;i++)out[i]=l[i]/h+(w?w*(l[i]/h-r[i]/g):0)
 return out
}

export function rowNormals(at,rows,cols,closed=[0,1,2].every(i=>abs(at[i]-at[3*(cols-1)+i])<1e-6)){
 const nor=new Float32Array(rows*cols*3),u=[0,0,0],v=[0,0,0],sum=[0,0,0],id=(j,i)=>3*(j*cols+i)
 // Add the direction of one face, by its size.
 const face=(j,i)=>{
  if(j<0||i<0||j>=rows-1||i>=cols-1)return
  const a=id(j,i),b=a+3,c=a+3*cols,d=c+3
  const ex=at[d]-at[a],ey=at[d+1]-at[a+1],ez=at[d+2]-at[a+2],fx=at[c]-at[b],fy=at[c+1]-at[b+1],fz=at[c+2]-at[b+2]
  sum[0]+=ey*fz-ez*fy;sum[1]+=ez*fx-ex*fz;sum[2]+=ex*fy-ey*fx
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const k=id(j,i)
  if(cols<3)through(at,id(j,0),id(j,0),id(j,1),u)
  else if(i>0&&i<cols-1)through(at,id(j,i-1),k,id(j,i+1),u)
  else if(closed)through(at,id(j,cols-2),k,id(j,1),u)
  else if(i===0)atEnd(at,k,id(j,1),id(j,2),u)
  else{atEnd(at,k,id(j,i-1),id(j,i-2),u);for(let n=0;n<3;n++)u[n]=-u[n]}
  if(rows<3)through(at,id(0,i),id(0,i),id(1,i),v)
  else if(j>0&&j<rows-1)through(at,id(j-1,i),k,id(j+1,i),v)
  else if(j===0)atEnd(at,k,id(1,i),id(2,i),v)
  else{atEnd(at,k,id(j-1,i),id(j-2,i),v);for(let n=0;n<3;n++)v[n]=-v[n]}
  let x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0],long=hypot(x,y,z)
  // Around this point the panel folds onto itself or ends in a tip. Take the
  // faces that touch it instead.
  sum.fill(0);face(j-1,i-1);face(j-1,i);face(j,i-1);face(j,i)
  const m=hypot(...sum)||1
  if(long<.08||x*sum[0]+y*sum[1]+z*sum[2]<.5*long*m){x=sum[0];y=sum[1];z=sum[2];long=m}
  nor[k]=x/long;nor[k+1]=y/long;nor[k+2]=z/long
 }
 return nor
}

export function finishSkin({body,paint}){
 const parts=[],n=new T.Vector3()
 for(const o of body.children){
  const grid=o.geometry?.userData.grid
  if(o.material!==paint||!grid||o.matrixAutoUpdate&&(o.position.lengthSq()||o.scale.lengthSq()!==3||o.quaternion.w!==1))continue
  const g=o.geometry,at=g.attributes.position.array,made=rowNormals(at,...grid),old=g.attributes.normal.array
  // Keep the side that the panel already had as its front.
  let same=0;for(let i=0;i<made.length;i++)same+=made[i]*old[i]
  if(same<0)for(let i=0;i<made.length;i++)made[i]=-made[i]
  old.set(made);g.attributes.normal.needsUpdate=true;parts.push(g)
 }
 // Points that two panels have in common face the same way, unless the panels
 // meet in an edge.
 const cells=new Map(),size=.0006,edge=cos(33*degrees)
 parts.forEach((g,part)=>{
  const {position:a}=g.attributes
  for(let i=0;i<a.count;i++){const k=[a.getX(i),a.getY(i),a.getZ(i)].map(v=>Math.round(v/size)).join();cells.has(k)?cells.get(k).push([part,i]):cells.set(k,[[part,i]])}
 })
 for(const list of cells.values()){
  if(list.length<2)continue
  const dirs=list.map(([part,i])=>new T.Vector3().fromBufferAttribute(parts[part].attributes.normal,i))
  list.forEach(([part,i],k)=>{
   n.set(0,0,0)
   // A panel may be drawn from the back. Compare without regard to the side.
   for(const d of dirs){const dot=d.dot(dirs[k]);if(abs(dot)>edge)n.addScaledVector(d,Math.sign(dot))}
   n.normalize();parts[part].attributes.normal.setXYZ(i,n.x,n.y,n.z)
  })
 }
 return parts.length
}
