import * as T from './three.module.js'

// Dents. A crash moves the corners of everything on the body the same way, so
// that lamps, grille and trim follow the sheet metal in. The shape comes from
// what was hit: a post leaves a deep narrow notch, a wall flattens the whole
// nose and the bonnet buckles behind it. The car drives on as before.
const {abs,cbrt,exp,hypot,max,min,sin}=Math
const smooth=(a,b,v)=>{v=max(0,min(1,(v-a)/(b-a)));return v*v*(3-2*v)}
// Uneven waves in space, between minus one and one. Cheap, since every corner
// of the car needs them a few times.
export const rumple=(x,y,z)=>sin(x+1.9*sin(y*.83+z*.61+1.3))*sin(z*1.07+1.6*sin(x*.77-y*.91)+.6*sin(y*2.1+x*1.3))
// How deep a crash goes, in metres. A narrow thing goes deeper, and the sides
// have less room to give than the nose. force is how fast it was, in m/s.
export const sideOf=({nu,nv})=>nv>.82?'nose':nv<-.82?'rear':abs(nu)>.82?'side':'corner'
const caps={nose:.44,rear:.31,side:.19,corner:.36}
export function depthOf(hit){
 const cap=caps[sideOf(hit)]
 return cap*(1-exp(-max(0,hit.force-1.3)*.037*(1+.6*(1-min(1,hit.wide/1.1)))/cap))
}
// The field of one crash. Everything is seen from the car: x to the right, y up
// and z backwards. u, v is where, nu, nv which way the metal is pushed.
export function dentField(hit,size){
 const {u,v,nu,nv,low,top}=hit,deep=hit.deep??depthOf(hit),half=min(1,hit.wide/2)*.9,soft=.17+deep*.9,tu=-nv,tv=nu,part=sideOf(hit),ends=part==='nose'||part==='rear'
 const long=part==='nose'?min(1.28,.42+deep*2.3):part==='rear'?min(.9,.34+deep*2):part==='side'?.46:.4+deep*1.9
 // The crumple starts where the outside of the car is, or at its corner.
 const face=part==='nose'?-size.nose:part==='rear'?-size.tail:part==='side'?-size.w:(u<0?-size.w:size.w)*nu+(v<0?-size.nose:size.tail)*nv
 const ku=part==='side'?Math.sign(nu):ends?0:nu,kv=ends?Math.sign(nv):part==='side'?0:nv,seed=u*7.3+v*3.1,peak=part==='nose'?.40:.45
 return {deep,long,part,at(x,y,z,out){
  const s=x*ku+z*kv-face,t=(x-u)*tu+(z-v)*tv
  out[0]=out[1]=out[2]=out[3]=0
  if(s>long||s<-.4)return 0
  const side=abs(t)<half?1:exp(-(((abs(t)-half)/soft)**2)),tall=y<low?exp(-(((low-y)/.17)**2)):y>top?exp(-(((y-top)/.17)**2)):1
  let k=side*tall;if(k<.012)return 0
  // Above the waist there is mostly glass, which stays where it is.
  if(part!=='side')k*=1-.88*smooth(part==='rear'?.80:.92,1.08,y)
  const q=max(0,s)/long,push=deep*(1-q)*(1-.25*q)*k
  out[0]=nu*push;out[2]=nv*push
  // What is pushed together has to go somewhere. The lid folds up along a
  // crease, the wings bulge out and all the metal gets waves across the push.
  const a=rumple(x*7.3+seed,y*7.9,z*6.9),b=rumple(z*8.3+4,x*6.7+seed,y*7.1),squeeze=min(1,deep*5)*(1-q)*k
  const phase=s*17+a*1.5+t*1.1,wave=sin(phase)+.35*sin(phase*2.3+b),lid=smooth(.60,.80,y)*(1-smooth(1.,1.2,y)),flank=smooth(.60,.86,abs(x))
  if(ends){
   const fold=q<peak?q/peak:max(0,(1-q)/(1-peak)),ridge=fold*fold*(3-2*fold)*(.82+.30*a)
   out[1]+=(deep*(part==='nose'?.58:.30)*ridge*(1-min(1,abs(x)/.95)**2*.5)+.013*wave*squeeze)*lid*k
   out[0]+=Math.sign(x)*(deep*.15*fold+.011*wave*squeeze)*flank*k
  }else{out[0]+=nu*.010*wave*squeeze*(1-lid);out[1]+=.012*wave*squeeze*lid}
  const loose=min(push*.16,.034)
  out[0]+=loose*b;out[1]+=loose*.8*a;out[2]+=loose*(a-b)*.6
  // The outside took the blow. Further in the paint only cracks a little.
  out[3]=min(1,push/.03)*max(exp(-((max(0,s)/.13)**2)),.30*(1-q))
  return push
 }}
}
// Long triangles cannot bend. Split every edge that is longer than most, the
// same way from both sides, until none is left. Stops for breath now and then,
// so that it can be spread over many pictures.
function* cutting(g,most){
 const names=Object.keys(g.attributes),data=names.map(n=>Array.from(g.attributes[n].array)),size=names.map(n=>g.attributes[n].itemSize),P=data[names.indexOf('position')],start=P.length/3
 let faces=g.index?Array.from(g.index.array):Array.from({length:start},(_,i)=>i)
 const long2=most*most,far=(a,b)=>(P[a*3]-P[b*3])**2+(P[a*3+1]-P[b*3+1])**2+(P[a*3+2]-P[b*3+2])**2
 for(let round=0;round<6;round++){
  const cut=new Map,next=[];let any=false
  const mid=(a,b)=>{
   if(far(a,b)<=long2)return -1
   const k=a<b?a*4194304+b:b*4194304+a;let m=cut.get(k)
   if(m===undefined){m=P.length/3;data.forEach((d,i)=>{const w=size[i];for(let j=0;j<w;j++)d.push((d[a*w+j]+d[b*w+j])/2)});cut.set(k,m)}
   return m
  }
  const some=(from,to)=>{
   for(let i=from;i<to;i+=3){
    const a=faces[i],b=faces[i+1],c=faces[i+2],ab=mid(a,b),bc=mid(b,c),ca=mid(c,a),n=(ab>=0)+(bc>=0)+(ca>=0)
    if(!n){next.push(a,b,c);continue}
    any=true
    if(n===3)next.push(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca)
    else if(n===1)ab>=0?next.push(a,ab,c,ab,b,c):bc>=0?next.push(b,bc,a,bc,c,a):next.push(c,ca,b,ca,a,b)
    else ab<0?next.push(c,ca,bc,ca,a,b,ca,b,bc):bc<0?next.push(a,ab,ca,ab,b,c,ab,c,ca):next.push(b,bc,ab,bc,c,a,bc,a,ab)
   }
  }
  for(let i=0;i<faces.length;i+=6000){yield;some(i,min(faces.length,i+6000))}
  faces=next;if(!any)break
 }
 yield
 const out=new T.BufferGeometry
 names.forEach((n,i)=>{const q=g.attributes[n],A=q.array.constructor;out.setAttribute(n,new T.BufferAttribute(new A(data[i]),size[i],q.normalized))})
 out.setIndex(P.length/3>65535?new T.Uint32BufferAttribute(faces,1):new T.Uint16BufferAttribute(faces,1))
 for(const q of g.groups)out.addGroup(q.start,q.count,q.materialIndex)
 return out
}
export function refine(g,most){const work=cutting(g,most);let step;while(!(step=work.next()).done);return step.value}

// Keep only the vertex spans of the mirror shells through both material
// batching passes. Their feet, door trim and cabin glass stay on the car.
export function keepMirrors(target,objects,parts){
 let offset=0
 for(let i=0;i<objects.length;i++){
  const {mirrorSide,mirrorRanges}=objects[i].userData,count=parts[i].attributes.position.count
  if(mirrorSide||mirrorRanges){
   const spans=target.userData.mirrorRanges??=[]
   if(mirrorSide)spans.push([offset,offset+count,mirrorSide])
   else for(const [a,b,side] of mirrorRanges)spans.push([a+offset,b+offset,side])
  }
  offset+=count
 }
}

// Select only separate, broken outer lenses under the contact patch. A light
// bar crossing the middle, a high stop light and intact glass stay mounted.
export function looseLenses(lamps,hit,field){
 const taken=new Set,out=[]
 if(hit.force<8||hit.made==='snow'||hit.made==='twigs')return taken
 for(const l of lamps){
  if(!l.broken||l.shared||l.y>1.18||l.y<.34||Math.abs(l.z)<1.25)continue
  if(l.y1<hit.low||l.y0>hit.top)continue
  const across=abs((l.x-hit.u)*hit.nv-(l.z-hit.v)*hit.nu)
  const reach=abs(hit.nv)*(l.x1-l.x0)+abs(hit.nu)*(l.z1-l.z0)
  if(across>.5*(hit.wide+reach)+.055)continue
  // A tall lens can tear at its lower fixing even if the centre is
  // above the strongest deformation, notably on hatchbacks.
  const lower=max(hit.low,l.y0)
  if(max(field.at(l.x,l.y,l.z,out),field.at(l.x,lower,l.z,out))>.062)taken.add(l)
 }
 return taken
}

// Whatever small sits on the outside and got a push of its own comes off: trim
// along the sides, the grille, number plates, badges, handles and valances.
// Gives back the ones that were hit hardest, each as a way to point out its
// pieces. parts: what survey() knows about the car.
export function looseTrim(parts,hit,field,size,most=3){
 if(hit.force<4.5||hit.made==='snow'||hit.made==='twigs')return []
 const out=[0,0,0,0],found=[]
 for(const p of parts)if(!p.lens&&p.pieces)for(const q of p.pieces){
  if(q.gone||q.seam||q.mirrorSide)continue
  const d=[q.x1-q.x0,q.y1-q.y0,q.z1-q.z0].sort((a,b)=>a-b),x=(q.x0+q.x1)/2,y=(q.y0+q.y1)/2,z=(q.z0+q.z1)/2
  // Long and thin or small. Glass frames, floors and the shell stay.
  if(d[2]<.09||d[2]>1.65||d[1]>.26||d[0]>.14||y>.97||y<.2||q.y0>hit.top||q.y1<hit.low-.1)continue
  if(p.painted&&d[2]>.34)continue
  if(abs(x)<size.w-.17&&z>-size.nose+.42&&z<size.tail-.38)continue
  // The nearest point of a long strip counts, not only its middle.
  const near=(a,b,v)=>max(a,min(b,v)),push=max(field.at(x,y,z,out),field.at(near(q.x0,q.x1,hit.u),y,near(q.z0,q.z1,hit.v),out))
  if(push>.045)found.push({q,push:push*(1+d[2]*.6),long:d[2]})
 }
 found.sort((a,b)=>b.push-a.push)
 const taken=[]
 for(const {q,long} of found){
  if(taken.length>=most)break
  const inside=r=>r.x0>=q.x0-.06&&r.x1<=q.x1+.06&&r.y0>=q.y0-.06&&r.y1<=q.y1+.06&&r.z0>=q.z0-.06&&r.z1<=q.z1+.06
  if(taken.some(t=>t.inside(q)||inside(t.q)))continue
  taken.push({q,inside,mass:.3+1.6*long})
 }
 return taken
}
// The bonnet, with the folded edges along it. Every car has one of its own.
export function bonnetOf(parts,size){
 let lid=null,of=null
 for(const p of parts)if(!p.lens&&p.pieces)for(const q of p.pieces){
  if(q.seam||q.gone||q.x1-q.x0<1.15||q.z1-q.z0<.9||q.z1>-.45||q.z0>.75-size.nose||(q.y0+q.y1)/2<.6||(q.y0+q.y1)/2>1.05)continue
  if(p.painted!==false&&(!lid||q.y1>lid.y1)){lid=q;of=p}
 }
 if(!lid)return null
 const inside=r=>r.x0>=lid.x0-.03&&r.x1<=lid.x1+.03&&r.z0>=lid.z0-.03&&r.z1<=lid.z1+.02&&r.y0>=lid.y0-.02&&r.y1<=lid.y1+.05&&(r===lid||r.y1>lid.y1-.13)
 inside.seams=true
 // How much lower it is at the front than at the hinges, along the middle
 // and out towards the sides.
 const ridge=(z0,z1,wide)=>{let y=-9;for(let i=0;i<of.root.length;i++)if(of.root[i]===lid.id){const x=abs(of.rest[i*3]),z=of.rest[i*3+2];if(z>=z0&&z<=z1&&x>=wide-.2&&x<=wide+.12)y=max(y,of.rest[i*3+1])}return y>-9?y:null}
 const l=lid.z1-lid.z0,half=(lid.x1-lid.x0)/2,back=ridge(lid.z1-.3*l,lid.z1,half*.7),front=ridge(lid.z0+.06*l,lid.z0+.34*l,half*.7)
 return {lid,inside,fall:back!==null&&front!==null?Math.atan2(max(0,back-front),l*.65):0}
}

// Keeps the damage of every car. fits(mesh): how finely a mesh has to be cut to
// bend well, as cell, and whether it is the glass of a lamp, as lens.
export function createDamage({fits=()=>({cell:.2})}={}){
 const kept=new WeakMap,out=[0,0,0,0],v=new T.Vector3
 let now=null,room=new Float32Array(0)
 // All that sits on the body, with its corners in the coordinates of the body.
 function survey(body){
  if(kept.has(body))return kept.get(body)
  const parts=[]
  body.updateMatrixWorld(true);const inv=new T.Matrix4().copy(body.matrixWorld).invert()
  // The fields want the nose where z is negative.
  if(body.userData.turned)inv.premultiply(new T.Matrix4().makeRotationY(Math.PI))
  body.traverse(mesh=>{
   if(!mesh.isMesh||mesh.isInstancedMesh||!mesh.geometry.attributes.normal||!mesh.geometry.attributes.position)return
   let o=mesh;while(o&&o!==body){if(o===body.userData.driver||o===body.userData.rs)return;o=o.parent}
   const kind=fits(mesh);if(!kind)return
   const {cell,lens=false,split=false,painted=false}=kind
   // Plates and lenses lie on top of something else, and have to stay there.
   parts.push({mesh,cell,lens,split,painted,lamps:[],proud:cell<.13&&mesh.geometry.attributes.position.count<600?.012:0,whole:mesh.geometry,bent:null,place:new T.Matrix4().multiplyMatrices(inv,mesh.matrixWorld)})
  })
  const own={body,parts,ready:0,work:null,hurt:false,hits:0,most:0};kept.set(body,own);return own
 }
 // Cut the parts finely ahead of time, for so many milliseconds. Says whether
 // all of the car is ready.
 function prepare(body,time=Infinity){
  const own=survey(body),end=time<Infinity?performance.now()+time:Infinity
  while(own.ready<own.parts.length){
   own.work??=shaping(own.parts[own.ready])
   if(own.work.next().done){own.work=null;own.ready++}
   if(end<Infinity&&performance.now()>end)break
  }
  return own.ready>=own.parts.length
 }
 function* shaping(p){
  const g=p.whole;let b
  if(p.cell<9)b=yield*cutting(g,p.cell)
  else{b=new T.BufferGeometry;for(const [n,a] of Object.entries(g.attributes))b.setAttribute(n,n==='position'||n==='normal'?a.clone():a);b.setIndex(g.index);for(const q of g.groups)b.addGroup(q.start,q.count,q.materialIndex);b.setDrawRange(g.drawRange.start,g.drawRange.count)}
  yield
  const n=b.attributes.position.count,m=p.place,rest=new Float32Array(n*3),box=[1e9,-1e9,1e9,-1e9,1e9,-1e9]
  p.rows=new T.Matrix3().setFromMatrix4(m);p.back=p.rows.clone().invert()
  for(let i=0;i<n;i++){v.fromBufferAttribute(b.attributes.position,i).applyMatrix4(m);rest[i*3]=v.x;rest[i*3+1]=v.y;rest[i*3+2]=v.z;box[0]=min(box[0],v.x);box[1]=max(box[1],v.x);box[2]=min(box[2],v.y);box[3]=max(box[3],v.y);box[4]=min(box[4],v.z);box[5]=max(box[5],v.z)}
  p.box=box;p.rest=rest;p.moved=new Float32Array(n*3);p.first=b.attributes.normal.array.slice()
  yield
  p.flat=facing(b.index?.array,rest,p.moved,n)
  yield
  // The normals that it was drawn with, as the body sees them.
  p.smooth=new Float32Array(n*3);const B=p.back.elements,N=b.attributes.normal
  for(let i=0;i<n;i++){const x=N.getX(i),y=N.getY(i),z=N.getZ(i),a=B[0]*x+B[1]*y+B[2]*z,c=B[3]*x+B[4]*y+B[5]*z,d=B[6]*x+B[7]*y+B[8]*z,l=1/(hypot(a,c,d)||1);p.smooth[i*3]=a*l;p.smooth[i*3+1]=c*l;p.smooth[i*3+2]=d*l}
  // How far each corner has moved, and how badly the finish has suffered.
  p.shift=new T.BufferAttribute(new Float32Array(n*4),4);for(let i=0;i<n;i++)p.shift.array[i*4+3]=1
  // Every corner of the car has lamps of its own, also when one mesh holds the
  // same kind of glass for all four. The main ones light the road. Coloured
  // glass without a kind of its own only does so at the back.
  if(p.lens){
   const at=p.corner=new Int8Array(n).fill(-1),kind=p.mesh.material.uniforms?.kind?.value,road=p.mesh.material.userData.road??(kind===undefined?null:kind===0||kind===1.25)
   for(const end of [-1,1])for(const side of [-1,1]){
    const sum=[0,0,0];let k=0;for(let i=0;i<n;i++)if(rest[i*3]*side>0&&rest[i*3+2]*end>0){k++;at[i]=p.lamps.length;for(let j=0;j<3;j++)sum[j]+=rest[i*3+j]}
    if(k)p.lamps.push({side,x:sum[0]/k,y:sum[1]/k,z:sum[2]/k,main:road??end>0,broken:false})
   }
  }
  b.setAttribute('shift',p.shift);p.gone=new Uint8Array(n)
  yield
  // The pieces that a mesh was put together from still hang together only
  // through their triangles. That is how a bumper is found among the trim.
  const {mirrorSide,mirrorRanges}=p.mesh.userData
  if(p.cell<9||p.split||mirrorSide||mirrorRanges){
   const root=new Int32Array(n).map((_,i)=>i),find=i=>{while(root[i]!==i)i=root[i]=root[root[i]];return i},index=b.index?.array,count=index?index.length:n
   for(let k=0;k<count;k+=3){const a=find(index?index[k]:k);for(const j of [1,2]){const c=find(index?index[k+j]:k+j);if(c!==a)root[c]=a}}
   // The folded edges along the doors, see seams.js, belong to the skin and
   // never come off by themselves.
   const uv=b.attributes.uv,seen=new Map;for(let i=0;i<n;i++){const a=root[i]=find(i);let q=seen.get(a);if(!q)seen.set(a,q={id:a,seam:uv?.getX(i)===2&&uv.getY(i)===2,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9,gone:false});const x=rest[i*3],y=rest[i*3+1],z=rest[i*3+2];q.x0=min(q.x0,x);q.x1=max(q.x1,x);q.y0=min(q.y0,y);q.y1=max(q.y1,y);q.z0=min(q.z0,z);q.z1=max(q.z1,z)}
   // Edge subdivision appends midpoints after the original vertices.
   if(mirrorSide)for(const q of seen.values())q.mirrorSide=mirrorSide
   if(mirrorRanges)for(const [a,b,side] of mirrorRanges){
    for(let i=a;i<min(b,n);i++)seen.get(root[i]).mirrorSide=side
   }
   if(p.lens){
    for(const l of p.lamps)Object.assign(l,{x0:Infinity,x1:-Infinity,y0:Infinity,y1:-Infinity,z0:Infinity,z1:-Infinity})
    for(let i=0;i<n;i++){
     const l=p.lamps[p.corner[i]]
     if(!l)continue
     const q=seen.get(root[i])
     q.lamp=l
     if(q.x0<.12&&q.x1>-.12||q.z0*q.z1<=0)l.shared=true
     l.x0=min(l.x0,q.x0);l.x1=max(l.x1,q.x1)
     l.y0=min(l.y0,q.y0);l.y1=max(l.y1,q.y1)
     l.z0=min(l.z0,q.z0);l.z1=max(l.z1,q.z1)
    }
   }
   p.root=root
   // Large rigid batches are normally excluded from the bumper search.
   // Preserve that rule even when one of their parts is a mirror.
   p.pieces=p.cell<9||p.split?[...seen.values()]:[...seen.values()].filter(q=>q.mirrorSide)
  }
  p.bent=b
 }
 const pick=(own,inside,lenses=false)=>own.parts.filter(p=>p.pieces&&p.lens===lenses).map(p=>({p,ids:new Set(p.pieces.filter(q=>!q.gone&&(!q.seam||inside.seams)&&inside(q)).map(q=>q.id))})).filter(q=>q.ids.size)
 const wear=p=>{if(p.mesh.geometry!==p.bent){p.mesh.geometry=p.bent;p.bent.boundingSphere=p.whole.boundingSphere;p.mesh.frustumCulled=false}p.hurt=true}
 // Something has come loose at one end and hangs: move(x,y,z) gives how far a
 // place on the pieces that inside points out goes.
 function hang(body,inside,move){
  const own=survey(body);prepare(body);finish(own);own.hurt=true
  for(const {p,ids} of pick(own,inside)){
   const P=p.bent.attributes.position,B=p.back.elements,S=p.shift.array,m=p.moved
   for(let i=0;i<P.count;i++)if(ids.has(p.root[i])){
    const d=move(p.rest[i*3]+m[i*3],p.rest[i*3+1]+m[i*3+1],p.rest[i*3+2]+m[i*3+2]);for(let k=0;k<3;k++)m[i*3+k]+=d[k]
    const l=[0,1,2].map(k=>B[k]*d[0]+B[3+k]*d[1]+B[6+k]*d[2]);P.setXYZ(i,P.getX(i)+l[0],P.getY(i)+l[1],P.getZ(i)+l[2]);for(let k=0;k<3;k++)S[i*4+k]+=l[k]
   }
   P.needsUpdate=p.shift.needsUpdate=true;wear(p)
  }
 }
 // Something falls off. Gives it back as meshes of its own, still in the
 // coordinates of the body, with the box around them.
 // shown: which of the meshes the piece is made from, when the car keeps more
 // than one picture of itself for different distances.
 function tear(body,inside,lenses=false,shown=()=>true){
  const own=survey(body);prepare(body);finish(own);const meshes=[],box=new T.Box3
  for(const {p,ids} of pick(own,inside,lenses)){
   const g=p.bent,index=g.index?.array,n=g.attributes.position.count,count=index?index.length:n,map=new Map,faces=[],use=i=>{let k=map.get(i);if(k===undefined)map.set(i,k=map.size);return k}
   for(let k=0;k<count;k+=3){const a=index?index[k]:k;if(ids.has(p.root[a]))for(let j=0;j<3;j++)faces.push(use(index?index[k+j]:k+j))}
   const own_=[...map.keys()],piece=new T.BufferGeometry
   for(const [name,a] of Object.entries(g.attributes)){const w=a.itemSize,to=new a.array.constructor(own_.length*w);own_.forEach((i,k)=>{for(let j=0;j<w;j++)to[k*w+j]=a.array[i*w+j]});piece.setAttribute(name,new T.BufferAttribute(to,w,a.normalized))}
   piece.setIndex(faces);piece.applyMatrix4(p.place);piece.computeBoundingBox();box.union(piece.boundingBox)
   if(shown(p.mesh)){const mesh=new T.Mesh(piece,p.mesh.material);mesh.layers.mask=p.mesh.layers.mask;mesh.renderOrder=p.mesh.renderOrder;mesh.userData.noBatch=true;meshes.push(mesh)}else piece.dispose()
   // What is left on the car shrinks to a point that nobody sees.
   const P=g.attributes.position,q=own_[0],at=[P.getX(q),P.getY(q),P.getZ(q)];for(const i of own_){P.setXYZ(i,...at);p.gone[i]=1}
   P.needsUpdate=true;for(const q of p.pieces)if(ids.has(q.id))q.gone=true
   wear(p);own.hurt=true
  }
  return meshes.length?{meshes,box}:null
 }
 // Which way the triangles round each corner face, taken together. With only,
 // just for the corners that are marked in it.
 function facing(index,rest,moved,n,only=null){
  // A blow borrows the same room every time, and only its own corners count.
  if(only){if(room.length<n*3)room=new Float32Array(n*3);else room.fill(0,0,n*3)}
  const out=only?room:new Float32Array(n*3),count=index?index.length:n
  for(let k=0;k<count;k+=3){
   const a=index?index[k]:k,b=index?index[k+1]:k+1,c=index?index[k+2]:k+2;if(only&&!only[a]&&!only[b]&&!only[c])continue
   const i=a*3,j=b*3,l=c*3,x=rest[i]+moved[i],y=rest[i+1]+moved[i+1],z=rest[i+2]+moved[i+2]
   const u=rest[j]+moved[j]-x,v=rest[j+1]+moved[j+1]-y,w=rest[j+2]+moved[j+2]-z,p=rest[l]+moved[l]-x,q=rest[l+1]+moved[l+1]-y,r=rest[l+2]+moved[l+2]-z
   const X=v*r-w*q,Y=w*p-u*r,Z=u*q-v*p
   out[i]+=X;out[i+1]+=Y;out[i+2]+=Z;out[j]+=X;out[j+1]+=Y;out[j+2]+=Z;out[l]+=X;out[l+1]+=Y;out[l+2]+=Z
  }
  for(let i=0;i<n*3;i+=3){if(only&&!only[i/3])continue;const l=1/(hypot(out[i],out[i+1],out[i+2])||1);out[i]*=l;out[i+1]*=l;out[i+2]*=l}
  return out
 }
 // Bending all of a car takes longer than one picture. later: only the lamps
 // are seen to at once, and work() does the rest, a few thousandths of a second
 // at a time. Whatever needs the result first calls finish().
 const waiting=[]
 function work(time=3){
  const end=performance.now()+time
  while(waiting.length){if(waiting[0].step.next().done)waiting.shift();if(performance.now()>=end)break}
  return waiting.length
 }
 function finish(own){for(let i=0;i<waiting.length;)if(waiting[i].own===own){while(!waiting[i].step.next().done);waiting.splice(i,1)}else i++}
 // One crash. size: the measures of the car. Gives back how deep it went.
 function dent(body,hit,size,later=false){
  const own=survey(body);prepare(body)
  const field=dentField(hit,size);field.broken=[];if(field.deep<.004)return field
  own.hurt=true;own.hits++;own.most=max(own.most,field.deep);now=own
  for(const p of own.parts){const step=bend(p,{...hit},{...size},field);if(later&&!p.lamps.length)waiting.push({own,step});else while(!step.next().done);}
  return field
 }
 // One part of the car, with a pause now and then.
 function* bend(p,hit,size,field){
   const [x0,x1,y0,y1,z0,z1]=p.box,r=.9+size.w
   if(field.part==='nose'&&z0>-size.nose+field.long+.02||field.part==='rear'&&z1<size.tail-field.long-.02||field.part==='side'&&(z1<hit.v-r||z0>hit.v+r))return
   const {rest,moved,bent,back,rows,flat,smooth:even}=p,P=bent.attributes.position,N=bent.attributes.normal,S=p.shift.array,B=back.elements,W=rows.elements,n=P.count,mark=new Uint8Array(n);let any=false
   for(let i=0;i<n;i++){
    if(i%4000===3999)yield
    if(p.gone[i])continue
    const push=field.at(rest[i*3],rest[i*3+1],rest[i*3+2],out);if(push<.0012)continue
    any=true;mark[i]=1
    // An old dent only gets deeper when the new one is worse.
    const a0=max(0,moved[i*3]*hit.nu+moved[i*3+2]*hit.nv),k=(cbrt(a0**3+push**3)-a0)/push,up=p.proud*(1-S[i*4+3]===0?min(1,push/.03):0),dx=out[0]*k-hit.nu*up,dy=out[1]*k,dz=out[2]*k-hit.nv*up
    const x=moved[i*3]+=dx,y=moved[i*3+1]+=dy,z=moved[i*3+2]+=dz
    P.setXYZ(i,P.getX(i)+B[0]*dx+B[3]*dy+B[6]*dz,P.getY(i)+B[1]*dx+B[4]*dy+B[7]*dz,P.getZ(i)+B[2]*dx+B[5]*dy+B[8]*dz)
    S[i*4]=B[0]*x+B[3]*y+B[6]*z;S[i*4+1]=B[1]*x+B[4]*y+B[7]*z;S[i*4+2]=B[2]*x+B[5]*y+B[8]*z
    S[i*4+3]=max(0,min(S[i*4+3],1-out[3]*min(1,field.deep*8)))
   }
   if(!any)return
   // A lens does not bend. It breaks, all of it, when one corner is pushed in.
   p.lamps.forEach((l,k)=>{
    if(!l.broken){let m=0;for(let i=0;i<n;i++)if(p.corner[i]===k)m=max(m,hypot(moved[i*3],moved[i*3+1],moved[i*3+2]));if(m>.042){l.broken=true;field.broken.push(l)}}
    for(let i=0;i<n;i++)if(p.corner[i]===k)S[i*4+3]=+!l.broken
   })
   // Turn the normals as much as the triangles have turned.
   const now_=facing(bent.index?.array,rest,moved,n,mark)
   for(let i=0;i<n;i++)if(mark[i]){
    const o=i*3,a=flat[o],b=flat[o+1],c=flat[o+2],d=now_[o],e=now_[o+1],f=now_[o+2],x=even[o],y=even[o+1],z=even[o+2]
    const X=b*f-c*e,Y=c*d-a*f,Z=a*e-b*d,g=a*d+b*e+c*f,h=(X*x+Y*y+Z*z)/max(.05,1+g)
    const u=x*g+Y*z-Z*y+X*h,v=y*g+Z*x-X*z+Y*h,w=z*g+X*y-Y*x+Z*h,q=W[0]*u+W[1]*v+W[2]*w,r=W[3]*u+W[4]*v+W[5]*w,s=W[6]*u+W[7]*v+W[8]*w,l=1/(hypot(q,r,s)||1)
    N.setXYZ(i,q*l,r*l,s*l)
   }
   P.needsUpdate=N.needsUpdate=p.shift.needsUpdate=true
   wear(p)
 }
 // How far the corners of a mesh have moved on the side of the car that sign
 // tells, at most.
 function moved(body,mesh,sign=0){
  const p=survey(body).parts.find(q=>q.mesh===mesh);if(!p?.hurt)return 0
  let m=0;for(let i=0;i<p.moved.length;i+=3)if(!sign||p.rest[i]*sign>0)m=max(m,hypot(p.moved[i],p.moved[i+1],p.moved[i+2]))
  return m
 }
 const lamps=body=>survey(body).parts.flatMap(p=>p.lamps)
 // The pods project beyond the door. Cache a separate contact box for
 // each side once the ordinary background preparation has finished.
 function mirrors(body){
  const own=survey(body)
  if(own.ready<own.parts.length)return null
  if(own.mirrors)return own.mirrors
  const groups=new Map
  for(const p of own.parts)if(p.mesh.userData.mirrorSide||p.mesh.userData.mirrorRanges){
   for(const q of p.pieces)if(q.mirrorSide){
    const side=q.mirrorSide
    if(!groups.has(side))groups.set(side,{side,part:q,box:new T.Box3})
    const {box}=groups.get(side)
    box.expandByPoint(v.set(q.x0,q.y0,q.z0));box.expandByPoint(v.set(q.x1,q.y1,q.z1))
   }
  }
  own.mirrors=[]
  for(const {side,part,box:{min:a,max:b}} of groups.values()){
   const scale=body.scale.x
   own.mirrors.push({side,part,u:(a.x+b.x)*scale/2,v:(a.z+b.z)/2,
    w:(b.x-a.x)*scale/2,l:(b.z-a.z)/2,low:a.y,top:b.y})
  }
  return own.mirrors
 }
 // The lamp that a point just in front of the glass belongs to.
 function lampAt(body,{x,y,z}){let best=null,near=.5;for(const l of lamps(body)){const d=hypot(l.x-x,l.y-y,(l.z-z)*.5);if(l.z*z>0&&d<near){near=d;best=l}}return best}
 // As good as new.
 function repair(body){
  const own=kept.get(body);if(!own?.hurt)return false
  // What has not been bent yet doesn't have to be.
  finish(own)
  for(const p of own.parts)if(p.hurt){
   for(const l of p.lamps)l.broken=false
   p.gone.fill(0);for(const q of p.pieces??[])q.gone=false
   p.whole.setDrawRange(p.bent.drawRange.start,p.whole.drawRange.count===Infinity?Infinity:p.bent.drawRange.count);p.mesh.geometry=p.whole;p.hurt=false;p.moved.fill(0);p.bent.attributes.normal.array.set(p.first);const P=p.bent.attributes.position,m=p.place.clone().invert()
   for(let i=0;i<P.count;i++){v.set(p.rest[i*3],p.rest[i*3+1],p.rest[i*3+2]).applyMatrix4(m);P.setXYZ(i,v.x,v.y,v.z);p.shift.array.set([0,0,0,1],i*4)}
   P.needsUpdate=p.bent.attributes.normal.needsUpdate=p.shift.needsUpdate=true
  }
  own.hurt=false;own.hits=own.most=0;return true
 }
 return {dent,work,prepare,repair,moved,hang,tear,survey,mirrors,lamps,lampAt,get now(){return now}}
}
