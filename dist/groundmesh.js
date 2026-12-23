import * as T from './three.module.js'

// Nested square grids around the viewer. Each one has cells twice as large as
// the one inside it. Towards its rim a grid folds into the coarser one, so the
// steps between them never show, and every vertex stays at a fixed place in
// the world while the grids move along.
export const groundVertex=N=>`
uniform vec2 centre;
vec3 latticePoint(){
 float c=position.z;vec2 base=floor(centre/(2.*c)+.5)*2.*c,w=base+position.xy*c;
 vec2 out_=abs(w-centre)/(c*${(N/2).toFixed(1)});
 w-=mod(position.xy,2.)*c*clamp((max(out_.x,out_.y)-${N>100?'.7':'.64'})/.2,0.,1.);
 return vec3(w.x,c,w.y);
}`

export function groundMesh(coarse){
 const N=coarse?80:128,levels=7,half=N/2,first=coarse?.25:.125
 const at=[],faces=[],tiles=[]
 for(let l=0;l<levels;l++){
  const start=at.length/3,cell=first*2**l,hole=l?half/2-1:0
  for(let j=-half;j<=half;j++)for(let i=-half;i<=half;i++)at.push(i,j,cell)
  // Eight wedges per ring, so the ones behind the camera can be skipped.
  const wedge=Array.from({length:l?8:4},()=>({list:[],x0:1e9,x1:-1e9,z0:1e9,z1:-1e9}))
  for(let j=-half;j<half;j++)for(let i=-half;i<half;i++){
   if(l&&i>=-hole&&i<hole&&j>=-hole&&j<hole)continue
   const x=i+.5,z=j+.5,k=l?Math.floor((Math.atan2(z,x)/Math.PI+1)*4)%8:(x>0)+2*(z>0),t=wedge[k]
   const a=start+(j+half)*(N+1)+i+half,b=a+1,c=a+N+1,d=c+1
   t.list.push(a,c,b,b,c,d)
   t.x0=Math.min(t.x0,i);t.x1=Math.max(t.x1,i+1);t.z0=Math.min(t.z0,j);t.z1=Math.max(t.z1,j+1)
  }
  for(const {list,...box} of wedge){tiles.push({start:faces.length,count:list.length,cell,...box});for(const f of list)faces.push(f)}
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(at),3))
 geo.setIndex(new T.BufferAttribute(new Uint32Array(faces),1))
 const mesh=new T.Mesh(geo);mesh.frustumCulled=false
 const centre=new T.Vector2,ahead=new T.Vector3,box=new T.Box3,view=new T.Frustum,vp=new T.Matrix4,runs=[]
 let material=null,list=null
 // Put the fine grid where the camera is looking and list what it can see.
 function prepare(cam){
  cam.getWorldDirection(ahead);const flat=Math.hypot(ahead.x,ahead.z)||1,lead=coarse?6:10
  centre.set(cam.position.x+ahead.x/flat*lead,cam.position.z+ahead.z/flat*lead)
  view.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  if(mesh.material!==list){material=mesh.material;list=[material]}
  mesh.material=list
  let n=0,end=-1,run
  for(const t of tiles){
   const c=t.cell,x=Math.floor(centre.x/(2*c)+.5)*2*c,z=Math.floor(centre.y/(2*c)+.5)*2*c
   box.min.set(x+(t.x0-1)*c,-.1,z+(t.z0-1)*c);box.max.set(x+(t.x1+1)*c,4.6,z+(t.z1+1)*c)
   if(!view.intersectsBox(box))continue
   if(t.start!==end){run=runs[n]??={start:0,count:0,materialIndex:0};run.start=t.start;geo.groups[n++]=run}
   end=t.start+t.count;run.count=end-run.start
  }
  geo.groups.length=n
 }
 // The six views of the environment probe draw the whole surface.
 function finish(){mesh.material=material;geo.groups.length=0}
 return {mesh,centre,prepare,finish,N}
}
