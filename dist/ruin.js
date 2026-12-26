import * as T from './three.module.js'
import {kinds} from './yardkit.js'
import {lampSites,masts,streetLamps,flagpoles} from './site.js'
import {lampField} from './snowfield.js'

// What a crash does to the things that stay where they are. Sheet metal folds,
// stone is chipped, bark is torn off and the paint of the car is left behind.
// Posts lean, lamps go out, rails bend, fences break and small trees fall. All
// of it is put right again by reset().
const {abs,atan2,cos,exp,floor,hypot,max,min,PI,round,sin,sqrt}=Math
const clamp=(v,a,b)=>max(a,min(b,v))
// from: how hard it has to be hit to stay bent. per: how far for every unit of
// force above that. most: the farthest. kick, stiff and calm: how it swings.
export const give={
 lamp:{from:2.2,per:.026,most:.46,kick:.20,stiff:9,calm:2},mast:{from:5,per:.0034,most:.05,kick:.022,stiff:7,calm:1.2},
 flag:{from:2.4,per:.017,most:.30,kick:.16,stiff:8,calm:1.6},bollard:{from:1.6,per:.055,most:.8,kick:.5,stiff:24,calm:9},
 power:{from:4,per:.005,most:.07,kick:.03,stiff:6,calm:1},totem:{from:3,per:.012,most:.2,kick:.05,stiff:8,calm:1.6}
}
// How fast a post has to be hit to snap, the push that it costs the car, and how
// tall it is. Every blow that it stands makes the next one easier.
export const snaps={lamp:{give:9.2,take:4200,h:8.2},mast:{give:15.5,take:9500,h:15.9},flag:{give:7.2,take:1800,h:10.8},bollard:{give:11,take:2600,h:1.1},power:{give:12.5,take:7600,h:10.4}}
export const weaker=(now,full,force)=>max(full*.5,now-force*.3)
// How far a post is left leaning after a blow, given how far it leant before.
export function leanAfter(kind,force,before=0){const g=give[kind];return force<=g.from?before:min(g.most,before+(force-g.from)*g.per)}
// A tree gives way when it is thin. The tall ones only shake and lean a little.
export const treeGives=h=>h<7.6?{give:4.2+h*.42,take:500+h*330}:null
// What it is made of decides what is left on it.
const metal=new Set([kinds.paint,kinds.zinc,kinds.plastic,kinds.cladding,kinds.steel,kinds.light,kinds.reflex,kinds.cloth,kinds.print]),wooden=new Set([kinds.wood,kinds.bark])
export const matter=kind=>kind===kinds.pane?'glass':metal.has(kind)?'metal':wooden.has(kind)?'wood':'stone'
// The shape of a dent: a bowl with folds across it. u and v go from -1 to 1 and
// it is nothing along the rim, so that a patch goes over into its wall.
export function folds(seed){
 const r=k=>{const s=sin(seed*12.9898+k*78.233)*43758.5453;return s-floor(s)},rows=Array.from({length:5},(_,i)=>{const a=r(i)*PI,f=1.6+2.6*r(i+9);return [cos(a)*f,sin(a)*f,r(i+20)*6.3,.35+.65*r(i+30)]})
 return (u,v)=>{
  const w=max(0,1-u**4)**1.4*max(0,1-v**4)**1.4;if(!w)return 0
  let h=-1;for(const [a,b,c,k] of rows)h+=1.05*k*(1-abs(sin(u*a+v*b+c)))**4
  return h*w
 }
}
// Pictures of the marks, printed on the sheet of the kit before it is sent off.
export function scarArt(kit){
 let k=991;const rand=()=>((k=(k*9301+49297)%233280)/233280)
 const pen=draw=>(c,W,H)=>{c.lineCap='round';draw(c,W,H)}
 return {
  scrape:kit.ink(384,192,pen((c,W,H)=>{for(let i=0;i<170;i++){
   const v=(rand()+rand()+rand())/3,y=H*(.06+.88*v),l=W*(.06+.42*rand()**1.6)*(1-abs(v-.5)),x=W*(.04+.92*rand());c.lineWidth=.8+5.2*rand()**3;c.strokeStyle=rand()<.24?'#20201f':`rgb(${[0,0,0].map((_,j,a)=>a[0]||=190+floor(65*rand())).join()})`
   c.beginPath();const e=W*.48*sqrt(max(0,1-(2*v-1)**2))*(.7+.3*rand());c.moveTo(max(W/2-e,x-l/2),y);c.lineTo(max(W/2-e,min(W/2+e,x+l/2)),y+(rand()-.5)*7);c.stroke()}})),
  chips:kit.ink(256,192,pen((c,W,H)=>{for(let i=0;i<34;i++){
   const a=rand()*7,d=.46*rand()**.8,x=W*(.5+d*cos(a)),y=H*(.5+d*sin(a)),r=(3+15*rand()**2)*(1.15-d);const g=170+floor(80*rand());c.fillStyle=`rgb(${g},${g},${g})`;c.beginPath()
   for(let j=0;j<8;j++){const b=j/8*2*PI,q=r*(.6+.7*rand());c.lineTo(x+cos(b)*q,y+sin(b)*q)}c.fill();c.strokeStyle='#4a4845';c.lineWidth=1.4;c.stroke()}
   c.strokeStyle='#3a3835';for(let i=0;i<7;i++){let x=W/2,y=H/2,a=rand()*7;c.lineWidth=1.8;c.beginPath();c.moveTo(x,y);for(let j=0;j<7;j++){a+=(rand()-.5)*1.1;x=clamp(x+cos(a)*15,4,W-4);y=clamp(y+sin(a)*12,4,H-4);c.lineTo(x,y)}c.stroke()}})),
  gash:kit.ink(192,256,pen((c,W,H)=>{for(const [n,dark] of [[16,true],[26,false]])for(let i=0;i<n;i++){
   const x=W*(.5+.40*(rand()+rand()-1)),l=H*(.16+.34*rand()),y=H*(.5+.25*(rand()-.5)),w=dark?9+9*rand():3+7*rand(),g=195+floor(60*rand());c.fillStyle=dark?'#4b3625':`rgb(${g},${floor(g*.93)},${floor(g*.84)})`
   c.beginPath();c.moveTo(x,y-l);c.quadraticCurveTo(x+w,y,x+(rand()-.5)*w,y+l);c.quadraticCurveTo(x-w,y,x,y-l);c.fill()}})),
  crack:kit.ink(256,256,pen((c,W,H)=>{const m=W/2;c.strokeStyle='#fff';const arms=Array.from({length:15},(_,i)=>i/15*2*PI+.3*rand())
   for(const a of arms){let x=m,y=m,b=a;c.lineWidth=2.6;c.beginPath();c.moveTo(x,y);const n=5+floor(5*rand());for(let j=0;j<n;j++){b=a+(rand()-.5)*.5;x+=cos(b)*13;y+=sin(b)*13;c.lineTo(x,y)}c.stroke()}
   for(const r of [15,31,52,78])arms.forEach((a,i)=>{if(rand()<.3)return;const b=arms[(i+1)%15]+(i===14?2*PI:0);c.lineWidth=1.8;c.beginPath();c.moveTo(m+cos(a)*r,m+sin(a)*r);c.lineTo(m+cos(b)*r*(.9+.2*rand()),m+sin(b)*r*(.9+.2*rand()));c.stroke()})}))
 }
}

// world: from scenery.js. obstacles: what the car can hit. trees: from site.js.
// at: the height of the snow. burst, chips and hear: throw snow and splinters
// about, and make a noise.
export function createRuin({world,scene,obstacles,trees,at,coarse,burst=()=>{},chips=()=>{},hear=()=>{},fallen=()=>{}}){
 const {kit,woods}=world,V=T.Vector3,rnd=Math.random,near=(a,b,x,z,r=.3)=>abs(a-x)<r&&abs(b-z)<r
 let changed=false,urgent=false,calm=0
 // ---- Patches that lie on the surface of whatever was hit.
 const GX=coarse?9:12,GY=coarse?6:8,each=GX*GY*4,slots=coarse?22:48,total=slots*each,G=new T.BufferGeometry,index=new Uint32Array(slots*GX*GY*6)
 const data={position:new T.BufferAttribute(new Float32Array(total*3),3),normal:new T.BufferAttribute(new Int8Array(total*4),4,true),tint:new T.BufferAttribute(new Uint8Array(total*4),4,true),trait:new T.BufferAttribute(new Uint8Array(total*4),4,true),lamp:new T.BufferAttribute(new Uint8Array(total*4).fill(255),4,true),inkUV:new T.BufferAttribute(new Uint16Array(total*2),2,true)}
 for(const [k,a] of Object.entries(data))G.setAttribute(k,a);data.normal.itemSize=4
 for(let q=0;q<slots*GX*GY;q++)index.set([q*4,q*4+1,q*4+2,q*4,q*4+2,q*4+3],q*6)
 G.setIndex(new T.BufferAttribute(index,1))
 const mesh=new T.Mesh(G,Object.assign(kit.skin({}),{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.userData.noBatch=true;mesh.visible=false;mesh.layers.set(1);scene.add(mesh)
 const patches=Array.from({length:slots},()=>null);let turn=0
 const dirty=(a,from,n)=>{a.addUpdateRange(from*a.itemSize,n*a.itemSize);a.needsUpdate=true}
 // Triangles near a place, seen along the way that the blow came. They are kept
 // as how far to the side, how high and how far out each corner is.
 const spot=new V,normal=new V,m4=new T.Matrix4,one=new T.Matrix4
 function boundsOf(m){if(m.userData.room)return m.userData.room;const p=m.geometry.attributes.position.array,b=[1e9,-1e9,1e9,-1e9];for(let i=0;i<p.length;i+=3){if(p[i+1]<-20)continue;b[0]=min(b[0],p[i]);b[1]=max(b[1],p[i]);b[2]=min(b[2],p[i+2]);b[3]=max(b[3],p[i+2])}return m.userData.room=b}
 function gather(c,w,h){
  const out=[],P=[new V,new V,new V],q=new Float64Array(9)
  const scan=(m,M,list)=>{
   const g=m.geometry,p=g.attributes.position.array,t=g.attributes.trait?.array,idx=list??g.index.array
   // Most triangles are nowhere near. They are left out before any sums.
   const R=2.4,X0=c.x-R,X1=c.x+R,Z0=c.z-R,Z1=c.z+R
   for(let i=0;i<idx.length;i+=3){
    const a=idx[i];if(!M){const b=idx[i+1]*3,d=idx[i+2]*3,o=a*3,x=p[o],y=p[b],w=p[d];if(x<X0&&y<X0&&w<X0||x>X1&&y>X1&&w>X1)continue;const z=p[o+2],q=p[b+2],r=p[d+2];if(z<Z0&&q<Z0&&r<Z0||z>Z1&&q>Z1&&r>Z1)continue}
    if(t){const k=t[a*4+1];if(k===kinds.snow||k===kinds.ice||k===kinds.leaf||k===kinds.straw)continue}
    for(let j=0;j<3;j++){
     const o=idx[i+j]*3;let x=p[o],y=p[o+1],z=p[o+2];if(M){const e=M.elements,X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13];z=e[2]*x+e[6]*y+e[10]*z+e[14];x=X;y=Y}
     x-=c.x;y-=c.y;z-=c.z;q[j*3]=x*c.tx+z*c.tz;q[j*3+1]=y;q[j*3+2]=x*c.nx+z*c.nz
    }
    if(min(q[0],q[3],q[6])>w||max(q[0],q[3],q[6])<-w||min(q[1],q[4],q[7])>h||max(q[1],q[4],q[7])<-h||min(q[2],q[5],q[8])>.8||max(q[2],q[5],q[8])<-1.1)continue
    const area=(q[3]-q[0])*(q[7]-q[1])-(q[6]-q[0])*(q[4]-q[1]);if(area<=1e-9)continue
    out.push({q:Float64Array.from(q),area,m,M:M?.clone(),v:[idx[i],idx[i+1],idx[i+2]]})
   }
  }
  const all=[...kit.meshes.map(m=>({m})),...woods?.stems??[]]
  for(const {m,list} of all){
   if(!m.visible||m.geometry.drawRange.count===0)continue
   if(!m.isInstancedMesh){const b=boundsOf(m);if(c.x>b[0]-2&&c.x<b[1]+2&&c.z>b[2]-2&&c.z<b[3]+2)scan(m,null,list);continue}
   const e=m.instanceMatrix.array,size=m.geometry.boundingSphere??(m.geometry.computeBoundingSphere(),m.geometry.boundingSphere),far=size.radius+hypot(size.center.x,size.center.z)
   for(let i=0;i<m.count;i++){
    const o=i*16,k=max(hypot(e[o],e[o+1],e[o+2]),hypot(e[o+8],e[o+9],e[o+10]));if(!k||hypot(e[o+12]-c.x,e[o+14]-c.z)>min(9,far*k)+1)continue
    if(list&&hypot(e[o+12]-c.x,e[o+14]-c.z)>1.4)continue
    scan(m,m4.fromArray(e,o),list)
   }
  }
  return out
 }
 // The surface at one spot: how far out it lies, which way it faces and what it
 // looks like there.
 function feel(tris,u,v){
  let best=null,d=-1.1,A,B,C
  for(const t of tris){
   const q=t.q,b=((u-q[0])*(q[7]-q[1])-(q[6]-q[0])*(v-q[1]))/t.area,c=((q[3]-q[0])*(v-q[1])-(u-q[0])*(q[4]-q[1]))/t.area,a=1-b-c;if(a<-1e-6||b<-1e-6||c<-1e-6)continue
   const e=a*q[2]+b*q[5]+c*q[8];if(e>d&&e<.8){d=e;best=t;A=a;B=b;C=c}
  }
  if(!best)return null
  const g=best.m.geometry.attributes,w=[A,B,C],mix=(a,n,k)=>best.v.reduce((s,i,j)=>s+a.array[i*n+k]*w[j],0),n=g.normal,k=n.array instanceof Float32Array?n.array.length/n.count:4
  normal.set(mix(n,k,0),mix(n,k,1),mix(n,k,2));if(best.M)normal.transformDirection(best.M);else normal.normalize()
  const i=best.v[0]
  return {d,nx:normal.x,ny:normal.y,nz:normal.z,tint:g.tint?[0,1,2,3].map(k=>mix(g.tint,4,k)):[70,60,52,235],trait:g.trait?[...g.trait.array.subarray(i*4,i*4+4)]:[0,kinds.bark,0,128],uv:g.inkUV?[mix(g.inkUV,2,0),mix(g.inkUV,2,1)]:[0,0],pane:best.m.material===kit.glass}
 }
 const sum=[0,0,0]
 // Lay one patch: look(point, u, v) says how the surface looks there.
 function lay(grid,c,hw,hh,mount,look){
  const n=turn;turn=(turn+1)%slots;const s=patches[n]={from:n*each,pos:new Float32Array(each*3),nor:new Float32Array(each*3),mount},close=kit.lights.filter(([x,,z,p])=>p>0&&abs(x-c.x)<48&&abs(z-c.z)<48),back=mount&&one.copy(mount.M).invert()
  let k=0;const cells=[]
  for(let j=0;j<=GY;j++)for(let i=0;i<=GX;i++){
   const p=grid[j*(GX+1)+i];if(!p){cells.push(null);continue}
   const u=i/GX*2-1,v=j/GY*2-1,l=look(p,u,v);spot.set(c.x+c.tx*u*hw+c.nx*p.d,c.y+v*hh,c.z+c.tz*u*hw+c.nz*p.d);normal.set(p.nx,p.ny,p.nz);spot.addScaledVector(normal,l.lift)
   normal.x-=c.tx*l.gu;normal.z-=c.tz*l.gu;normal.y-=l.gv;normal.normalize();sum.fill(0);kit.lampAt(spot.x,spot.y,spot.z,normal.x,normal.y,normal.z,close,sum)
   const e={l,lamp:sum.map(x=>min(255,sqrt(x/2.5)*255)),d:p.d};if(back){spot.applyMatrix4(back);normal.transformDirection(back)}e.p=spot.toArray();e.n=normal.toArray();cells.push(e)
  }
  for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){
   const q=[cells[j*(GX+1)+i],cells[j*(GX+1)+i+1],cells[(j+1)*(GX+1)+i+1],cells[(j+1)*(GX+1)+i]],o=s.from+k*4,own=k*4;k++
   // No sheet is stretched from one thing to what stands behind it.
   if(q.some(p=>!p)||max(...q.map(p=>p.d))-min(...q.map(p=>p.d))>.16){s.pos.fill(0,own*3,own*3+12);continue}
   q.forEach((p,r)=>{s.pos.set(p.p,(own+r)*3);s.nor.set(p.n,(own+r)*3);data.tint.array.set(p.l.tint,(o+r)*4);data.trait.array.set(q[0].l.trait,(o+r)*4);data.lamp.array.set(p.lamp,(o+r)*4);data.inkUV.array.set(p.l.uv,(o+r)*2)})
  }
  for(const a of ['tint','trait','lamp','inkUV'])dirty(data[a],s.from,each)
  put(s);mesh.visible=true;return s
 }
 // It goes along with a post that leans.
 function put(s){
  const P=data.position.array,N=data.normal.array,M=s.mount?.M
  for(let i=0;i<each;i++){
   const o=s.from+i;spot.fromArray(s.pos,i*3);normal.fromArray(s.nor,i*3);if(M&&s.pos[i*3]){spot.applyMatrix4(M);normal.transformDirection(M)}
   P[o*3]=spot.x;P[o*3+1]=spot.y;P[o*3+2]=spot.z;N[o*4]=normal.x*127;N[o*4+1]=normal.y*127;N[o*4+2]=normal.z*127
  }
  dirty(data.position,s.from,each);dirty(data.normal,s.from,each)
 }
 const sharp=a=>a.map(x=>sqrt(max(0,min(1,x)))*255)
 // Marks at the place of a crash. deep: how far the metal gives.
 function scar(h,colour,mount,{graze=false}={}){
  const lo=max(.13,h.low),hi=min(h.top,1.02);if(hi-lo<.1)return null
  const y=at(h.x,h.z),slim=h.o&&min(h.o[2],h.o[3])<.6&&max(h.o[2],h.o[3])<.6,hh=slim?.42:(hi-lo)/2,hw=slim?.34:clamp(h.wide/2+.2,.34,1.02),c={x:h.x,y:y+(lo+hi)/2,z:h.z,nx:h.wx,nz:h.wz}
  // Looking at the thing from the car, to the right.
  c.tx=c.nz;c.tz=-c.nx
  const tris=gather(c,hw,hh);if(!tris.length)return null
  const grid=[];for(let j=0;j<=GY;j++)for(let i=0;i<=GX;i++)grid.push(feel(tris,(i/GX*2-1)*hw,(j/GY*2-1)*hh))
  const middle=grid[(GY>>1)*(GX+1)+(GX>>1)]??grid.filter(Boolean).sort((a,b)=>b.d-a.d)[0];if(!middle)return null
  const what=middle.pane?'glass':matter(middle.trait[1]),deep=what==='metal'&&!graze?clamp(.03*h.force**.85,0,.30)*(slim?.3:1):0,f=folds(rnd()*99),near_=p=>p&&abs(p.d-middle.d)<.45
  const field=grid.map(p=>near_(p)?p:null),H=(u,v)=>deep*f(u,v),e=.04
  const lift=(u,v)=>{const w=max(0,1-u*u)*max(0,1-v*v);return .003+.004*w+deep*.42*w+max(-.3*deep,H(u,v))*.4*w}
  const slope=(u,v)=>({gu:(H(u+e,v)-H(u-e,v))/(2*e*hw)*1.15,gv:(H(u,v+e)-H(u,v-e))/(2*e*hh)*1.15})
  if(deep>.012)lay(field,c,hw,hh,mount,(p,u,v)=>{const a=H(u,v)/deep,fold=H(u+.05,v+.05)/deep-a,q=clamp(1.05-.72*clamp(-a,0,1)-4*max(0,-fold)+2.2*max(0,fold)+.5*max(0,a),.07,1.7);return {lift:lift(u,v),...slope(u,v),tint:[0,1,2].map(k=>min(255,p.tint[k]*sqrt(q))).concat(p.tint[3]),trait:p.trait,uv:p.uv}})
  const mark=(name,tone,rough,big=1)=>{
   const [a,b,k,d]=kit.scars[name],fx=rnd()<.5?1:-1,fy=name==='gash'?1:rnd()<.5?1:-1,t=[...sharp(tone),rough*255],trait=[0,kinds.print,0,60]
   lay(field,c,hw,hh,mount,(p,u,v)=>{const i=clamp((u*fx/big+1)/2,0,1),j=clamp((v*fy/big+1)/2,0,1);return {lift:lift(u,v)+.004,...slope(u,v),tint:t,trait,uv:[(a+(k-a)*i)*65535,(d+(b-d)*j)*65535]}})
  }
  if(what==='glass')mark('crack',[.75,.84,.88],.3)
  else if(what==='wood')mark('gash',[.62,.42,.22],.8)
  else{if(what==='stone'&&!graze)mark('chips',[.62,.60,.56],.92);mark('scrape',colour,.42)}
  return what
 }

 // ---- Things that lean. Each has its foot, how far it leans along x and z,
 // where it will come to rest and what draws it.
 const movers=[],live=new Set,axis=new V,q=new T.Quaternion,tilt=(M,m)=>{
  const a=hypot(m.lx,m.lz);if(a<1e-5)return M.identity()
  q.setFromAxisAngle(axis.set(m.lz/a,0,-m.lx/a),a);M.makeRotationFromQuaternion(q);spot.set(m.x,m.y,m.z).applyMatrix4(M);M.setPosition(m.x-spot.x,m.y-spot.y,m.z-spot.z);return M
 }
 function mover(kind,x,y,z,draw){const m={kind,x,y,z,lx:0,lz:0,vx:0,vz:0,tx:0,tz:0,M:new T.Matrix4,draw,...give[kind]};movers.push(m);return m}
 const show=m=>{tilt(m.M,m);m.draw(m);for(const s of patches)if(s?.mount===m)put(s)}
 const instanced=(mesh,i)=>{const held=new T.Matrix4;mesh.getMatrixAt(i,held);return m=>{mesh.setMatrixAt(i,one.multiplyMatrices(m.M,held));dirty(mesh.instanceMatrix,i,1)}}
 // Corners in the large meshes: remember how they were and move them.
 function hold(t){
  if(t.rest)return t.rest
  return t.rest=t.spans.map(({b,from,to})=>{const g=b.mesh.geometry.attributes,pos=g.position.array.slice(from*3,to*3);b.mesh.frustumCulled=false;return {mesh:b.mesh,from,n:to-from,pos,own:pos.slice(),nor:g.normal.array.slice(from*4,to*4)}})
 }
 function write(t,M=null){
  for(const {mesh,from,n,own,nor} of hold(t)){
   const g=mesh.geometry.attributes,P=g.position.array,N=g.normal.array
   if(!M){P.set(own,from*3);N.set(nor,from*4)}
   else for(let i=0;i<n;i++){spot.fromArray(own,i*3).applyMatrix4(M).toArray(P,(from+i)*3);normal.set(nor[i*4],nor[i*4+1],nor[i*4+2]).divideScalar(127).transformDirection(M);N[(from+i)*4]=normal.x*127;N[(from+i)*4+1]=normal.y*127;N[(from+i)*4+2]=normal.z*127}
   dirty(g.position,from,n);dirty(g.normal,from,n)
  }
 }
 const posts=new Map,own=(kind,x,z,m)=>{const o=obstacles.find(o=>near(o[0],o[1],x,z));if(o)posts.set(o,m);m.o=o;return m}
 streetLamps.forEach(([x,z],i)=>{if(!kit.lampPosts)return;const m=own('post',x,z,mover('lamp',x,at(x,z)*.3,z,instanced(kit.lampPosts,i)));m.lamp={n:masts.length+i,i,power:lampSites[masts.length+i][3],off:0,dead:false}})
 const spots=world.cloth?.attributes.lean
 flagpoles.forEach(([x,z],i)=>{
  if(!kit.flagPosts)return
  const pole=instanced(kit.flagPosts,i),y=at(x,z)*.2
  own('post',x,z,mover('flag',x,y,z,m=>{pole(m);if(spots){spots.array[i*2]=m.lx;spots.array[i*2+1]=m.lz;spots.needsUpdate=true}}))
 })
 // The wires follow the poles that they hang between, down to the ground.
 const wires=kit.pliants.filter(t=>t.id==='wire'),off=m=>{spot.set(m.x,m.y+9.95,m.z).applyMatrix4(m.M);return [spot.x-m.x,spot.y-m.y-9.95,spot.z-m.z]}
 function string(m){
  for(const t of wires){
   if(abs(t.x0-m.x)>.1&&abs(t.x1-m.x)>.1)continue
   const [a,b]=[t.x0,t.x1].map(x=>{const p=movers.find(q=>q.kind==='power'&&abs(q.x-x)<.1);return p?off(p):[0,0,0]})
   for(const r of hold(t))for(let i=0;i<r.n;i++){const k=clamp((r.pos[i*3]-t.x0)/(t.x1-t.x0),0,1);for(let j=0;j<3;j++)r.own[i*3+j]=r.pos[i*3+j]+a[j]*(1-k)+b[j]*k;r.own[i*3+1]=max(.06,r.own[i*3+1])}
   write(t)
  }
 }
 const single=new Set(['mast','bollard','totem','power'])
 for(const t of kit.pliants)if(single.has(t.id)){
  const m=own(t.id,t.x,t.z,mover(t.id,t.x,t.y,t.z,m=>{write(t,m.M);if(t.id==='power')string(m)}));m.thing=t
  if(t.id==='mast'){const i=masts.findIndex(([x,z])=>near(x,z,t.x,t.z,.1));m.lamp={n:i,i,power:lampSites[i][3],off:0,dead:false,tall:true,thing:t}}
 }
 for(const [o,m] of posts){const s=snaps[m.kind];if(s){Object.assign(o,{give:s.give,take:s.take});m.h=s.h;m.full=s.give}}
 // Whatever shines on a thing that is built into the large meshes.
 function glow(t,on){
  for(const {b,from,to} of t.spans){const g=b.mesh.geometry.attributes;for(let i=from;i<to;i++)if(g.trait.array[i*4+2]>0)g.lamp.array[i*4+3]=on*255;dirty(g.lamp,from,to-from)}
 }
 function knock(m,h){
  const dx=-h.wx,dz=-h.wz,was=hypot(m.tx,m.tz),to=leanAfter(m.kind,h.force,was)
  if(to>was){m.tx=m.tx+dx*(to-was);m.tz=m.tz+dz*(to-was);const l=hypot(m.tx,m.tz);if(l>m.most){m.tx*=m.most/l;m.tz*=m.most/l}}
  m.vx+=dx*m.kick*h.force*.5;m.vz+=dz*m.kick*h.force*.5;live.add(m);m.still=false
  if(m.full)m.o.give=weaker(m.o.give,m.full,h.force)
  if(m.lamp&&!m.lamp.dead&&!m.lamp.tall&&h.force>3.4){m.lamp.dead=true;m.lamp.off=1e-3;if(h.force>8)for(let i=0;i<(coarse?6:14);i++)chips('lens',m.x+dx,7.9,m.z+dz,(rnd()-.5)*3+dx*2,rnd(),(rnd()-.5)*3+dz*2);if(h.force>8)hear('glass',6,m.x,m.z)}
  else if(m.lamp&&!m.lamp.dead&&h.force>1.4)m.lamp.off=max(m.lamp.off,.7)
 }
 // The lamp of a post that was hit flickers. After a hard blow it dies.
 const shine=(l,on)=>{
  if(l.tall)glow(l.thing,on);else{const a=kit.lampPosts.geometry.attributes.instLamp;a.array[l.i*4+3]=on*255;dirty(a,l.i,1)}
  lampField.value[l.n].w=l.power*on
 }
 function flicker(m,dt){
  const l=m.lamp;if(!l?.off||l.out)return false
  l.off+=dt;const end=l.dead?1.5:1.35
  if(l.off>end){shine(l,l.dead?0:1);l.off=0;if(l.dead){l.out=true;lampSites[l.n][3]=0;for(const s of kit.lights)if(near(s[0],s[2],lampSites[l.n][0],lampSites[l.n][2],.1)&&abs(s[1]-(l.tall?15.5:7.9))<.2){l.kept??=[s,s[3]];s[3]=0}urgent=true}return true}
  shine(l,sin(l.off*47)+sin(l.off*83+1)>(l.dead?l.off*.9:-.4)?1:.06);return true
 }

 // ---- Rails and stakes that bend where they were hit.
 const byPlace=kit.pliants.filter(t=>!single.has(t.id)&&t.id!=='wire'),bent=new Set,shifted=new Map
 const guards=new Map(byPlace.filter(t=>t.id.startsWith('guard')).map(t=>[t,obstacles.find(o=>o[4]==='guard'&&near(o[0],o[1],t.x,t.z,.02))]))
 function crush(h){
  const amount=clamp((h.force-1)*.045,0,.42);if(amount<=0)return
  const dx=-h.wx,dz=-h.wz,wide=.7+h.wide*.45,push=(x,z,y=.62)=>amount*exp(-(((x-h.x)**2+(z-h.z)**2)/(wide*wide)))*clamp(y/.6,.12,1.1)
  for(const t of byPlace){
   if(!t.soft||hypot(t.x-h.x,t.z-h.z)>(t.reach??1.2)+3)continue
   for(const r of hold(t))for(let i=0;i<r.n;i++){
    const o=i*3,k=push(r.own[o],r.own[o+2],r.own[o+1]-t.y);if(k<.002)continue
    // It never goes farther than its posts allow.
    const a=r.own[o]+dx*k-r.pos[o],b=r.own[o+2]+dz*k-r.pos[o+2],l=hypot(a,b),s=l>t.soft?t.soft/l:1;r.own[o]=r.pos[o]+a*s;r.own[o+2]=r.pos[o+2]+b*s
   }
   write(t);bent.add(t)
   const o=guards.get(t);if(!o)continue
   if(!shifted.has(o))shifted.set(o,[o[0],o[1]]);const [X,Z]=shifted.get(o),k=push(o[0],o[1]),a=o[0]+dx*k-X,b=o[1]+dz*k-Z,l=hypot(a,b),s=l>t.soft?t.soft/l:1;o[0]=X+a*s;o[1]=Z+b*s
  }
 }

 // ---- Pieces that fly: logs, stones, clods of snow and the poles of a fence.
 // long: which way the piece is long, so that it can come to rest lying down.
 // rest: how high its middle lies then.
 const aloft=new Map,handles=new Map
 function launch(mesh_,i,{vx,vy,vz,spin,long=null,rest=.1}){
  const id=mesh_.uuid+i;let f=aloft.get(id)
  if(!f){const h=kit.piece(mesh_,i),M=new T.Matrix4;h.get(M);f={h,i,M,p:new V,r:new T.Quaternion,s:new V};M.decompose(f.p,f.r,f.s);aloft.set(id,f);flying.push(f)}
  Object.assign(f,{vx,vy,vz,spin,long,rest,axis:new V(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),age:0,done:false});return f
 }
 // Which copies of some meshes stand near a place.
 function pieces(meshes,x,z,r,each){
  for(const m of meshes??[]){
   if(!handles.has(m)){const M=new T.Matrix4,cells=new Map,n=m.userData.copies??m.count;for(let i=0;i<n;i++){const e=kit.piece(m,i).get(M).elements,k=floor(e[12]/4)*4096+floor(e[14]/4);cells.has(k)?cells.get(k).push(i):cells.set(k,[i])}handles.set(m,cells)}
   const M=new T.Matrix4,cells=handles.get(m),q=Math.ceil(r/4),a=floor(x/4),b=floor(z/4)
   for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++)for(const n of cells.get((a+i)*4096+b+j)??[]){const e=kit.piece(m,n).get(M).elements,d=hypot(e[12]-x,e[14]-z);if(d<r)each(m,n,e[12],e[13],e[14],d)}
  }
 }
 // Clods of snow along the way are thrown aside.
 function scatterClods(x,z,r,vx,vz){pieces(kit.clods,x,z,r,(m,i,a,y,b,d)=>{const f=aloft.get(m.uuid+i);if(f&&!f.done)return;const k=1/max(.3,d);launch(m,i,{vx:vx*(.3+.6*rnd())+(a-x)*k*2*rnd(),vy:1.2+2.4*rnd(),vz:vz*(.3+.6*rnd())+(b-z)*k*2*rnd(),spin:3+7*rnd(),rest:.08})})}
 function breakWall(h,car){
  const o=h.o,mid=hypot(o[2],o[3])+.2
  pieces(kit.stones,o[0],o[1],mid,(m,i,a,y,b)=>launch(m,i,{vx:car.vx*(.2+.5*rnd())+(rnd()-.5)*3,vy:1+3*rnd(),vz:car.vz*(.2+.5*rnd())+(rnd()-.5)*3,spin:2+6*rnd(),rest:.10}))
  for(const t of byPlace)if(t.id==='wallcap'&&hypot(t.x-o[0],t.z-o[1])<mid+.35){sink(t);burst(t.x,.7,t.z,.5,{vx:car.vx*.6,vz:car.vz*.6,speed:hypot(car.vx,car.vz)*.6})}
  for(let i=0;i<(coarse?10:26);i++)chips('stone',h.x+(rnd()-.5)*1.4,.3+.5*rnd(),h.z+(rnd()-.5)*1.4,car.vx*.5*rnd()+(rnd()-.5)*4,1+3*rnd(),car.vz*.5*rnd()+(rnd()-.5)*4)
 }
 function sink(t){for(const r of hold(t))for(let i=0;i<r.n;i++)r.own[i*3+1]=-60;write(t);bent.add(t)}
 // The hedge is flattened where the car went.
 function flatten(h,car){
  const o=h.o,v=hypot(car.vx,car.vz)||1
  for(const t of byPlace)if(t.id==='hedge'&&abs(t.x-o[0])<1){for(const r of hold(t))for(let i=0;i<r.n;i++){const k=clamp(1.25-abs(r.pos[i*3+2]-o[1])/(o[3]+.35),0,1);if(!k)continue;const y=r.pos[i*3+1];r.own[i*3+1]=min(r.own[i*3+1],y*(1-.8*k));r.own[i*3]=r.pos[i*3]+car.vx/v*.5*k*max(0,y);r.own[i*3+2]=r.pos[i*3+2]+car.vz/v*.3*k*max(0,y)}write(t);bent.add(t)}
  burst(o[0],.8,o[1],.5,{vx:car.vx*.5,vz:car.vz*.5,speed:v*.5});for(let i=0;i<(coarse?8:20);i++)chips('wood',o[0]+(rnd()-.5),.3+.7*rnd(),o[1]+(rnd()-.5)*1.6,car.vx*.5*rnd()+(rnd()-.5)*3,1+2.5*rnd(),car.vz*.5*rnd()+(rnd()-.5)*3)
 }
 // A few pieces of rail lie down. angle: how far.
 function layDown(list,car,angle){const l=hypot(car.vx,car.vz)||1;for(const t of list){t.mover??=mover('bollard',t.x,t.y,t.z,m=>write(t,m.M));const m=t.mover,a=min(1.45,angle);m.tx=car.vx/l*a;m.tz=car.vz/l*a;m.stiff=11;m.calm=8;m.still=false;live.add(m)}}
 function breakRail(h,car){const o=h.o;layDown(byPlace.filter(t=>t.id==='rail'&&abs(t.x-o[0])<o[2]+.32&&abs(t.z-o[1])<.6),car,1.2+.2*rnd());for(let i=0;i<(coarse?5:12);i++)chips('zinc',h.x+(rnd()-.5),.5+.5*rnd(),h.z,car.vx*.4*rnd()+(rnd()-.5)*4,1+2*rnd(),car.vz*.4*rnd()+(rnd()-.5)*4)}
 // Logs roll out of the stack where it was hit.
 function spill(h){
  if(!kit.logs||h.force<5)return
  const list=[];pieces([kit.logs],h.x,h.z,3.2,(m,i,x,y,z)=>{const dx=x-h.x,dz=z-h.z,side=abs(dx*h.wz-dz*h.wx),in_=-(dx*h.wx+dz*h.wz);if(side<.35+h.force*.05&&in_<2.4&&!aloft.has(m.uuid+i))list.push({i,y,in_})})
  list.sort((a,b)=>a.in_-b.in_-(a.y-b.y)*.4);for(const {i} of list.slice(0,round(min(coarse?7:12,h.force*.8))))launch(kit.logs,i,{vx:h.wx*(1.5+3*rnd())+(rnd()-.5)*2,vy:.8+2*rnd(),vz:h.wz*(1.5+3*rnd())+(rnd()-.5)*2,spin:1+2.5*rnd(),long:[0,0,1],rest:.15})
 }
 // The goat comes apart into its bundles.
 function breakGoat(h,car){
  const g=kit.goat;if(!g||g.down)return
  g.down=true;for(const m of [g.horns,g.snow]){const p=kit.piece(m,0),M=new T.Matrix4;p.get(M);hidden.push([p,M]);p.put(new T.Matrix4().makeScale(0,0,0))}
  for(let i=0;i<g.body.count;i++)launch(g.body,i,{vx:car.vx*(.25+.6*rnd())+(rnd()-.5)*5,vy:1.5+3.5*rnd(),vz:car.vz*(.25+.6*rnd())+(rnd()-.5)*5,spin:1+4*rnd(),long:[0,1,0],rest:.22})
  layDown(byPlace.filter(t=>t.id==='goatframe'),car,1.25)
  hear('straw',12,h.x,h.z);hear('snow',9,h.x,h.z);burst(h.o[0],2,h.o[1],.9,{vx:car.vx*.4,vz:car.vz*.4,speed:6},.8)
  for(let i=0;i<(coarse?30:80);i++)chips('straw',h.o[0]+(rnd()-.5)*2.4,.5+2.6*rnd(),h.o[1]+(rnd()-.5)*2.4,car.vx*.5*rnd()+(rnd()-.5)*6,1+4*rnd(),car.vz*.5*rnd()+(rnd()-.5)*6)
 }
 const hidden=[]
 // Glass in shop windows. A hard blow against the wall goes through it.
 function windows(h){
  if(h.force<3.4||!world.rooms)return false
  let low=false
  for(const o of world.rooms.smash(h.x,.98,h.z,-h.wx,-h.wz,clamp(.16+h.force*.07,.3,1.35),h.wide*.45)){
   low||=o.low<.6
   hear('pane',min(16,6+h.force*.8),o.x,o.z)
   for(let i=0,n=round((coarse?14:42)*min(1.3,.4+o.r));i<n;i++){const a=rnd()*2*PI,r=o.r*sqrt(rnd());chips(i%3?'pane':'glass',o.x+o.nz*cos(a)*r+o.nx*.08,max(o.low,o.y+sin(a)*r),o.z-o.nx*cos(a)*r+o.nz*.08,o.nx*(.4+2.6*rnd())+(rnd()-.5)*2.4,.4+1.6*rnd(),o.nz*(.4+2.6*rnd())+(rnd()-.5)*2.4)}
  }
  return low
 }
 // A fuel pump that is hit hard enough comes off its bolts and goes dark.
 const pumps=byPlace.filter(t=>t.id==='pump')
 function breakPump(h,car){
  const t=pumps.reduce((a,b)=>hypot(b.x-h.x,b.z-h.z)<hypot(a.x-h.x,a.z-h.z)?b:a,pumps[0]);if(!t||h.force<6||hypot(t.x-h.x,t.z-h.z)>1.9||t.mover?.fall)return
  t.mover??=mover('bollard',t.x,t.y,t.z,m=>write(t,m.M));const m=t.mover;m.h=2;m.thing=t;tip(m,atan2(-h.wx,-h.wz)+(rnd()-.5)*.5,1.2+h.force*.07);m.rest=1.38;m.pump=true;glow(t,0);hear('glass',6,t.x,t.z);hear('pump',11,t.x,t.z)
  for(let i=0;i<(coarse?12:34);i++)chips(i%3?'zinc':'glass',t.x+(rnd()-.5)*.8,.6+1.1*rnd(),t.z+(rnd()-.5)*.6,-h.wx*3*rnd()+(rnd()-.5)*5,1.5+3*rnd(),-h.wz*3*rnd()+(rnd()-.5)*5)
 }

 // ---- Fences come down piece by piece.
 const stakes=byPlace.filter(t=>t.id==='stake'),flying=[],broken=new Set
 function breakFence(h,car){
  const o=h.o,ends=[[o[0]-o[2],o[1]-o[3]],[o[0]+o[2],o[1]+o[3]],[o[0]-o[2],o[1]+o[3]],[o[0]+o[2],o[1]-o[3]]],l=hypot(car.vx,car.vz)||1
  for(const t of stakes)if(ends.some(([x,z])=>near(x,z,t.x,t.z,.25))){
   t.mover??=mover('bollard',t.x,t.y,t.z,m=>write(t,m.M));const m=t.mover,a=min(1.35,.35+.06*l);m.tx=car.vx/l*a;m.tz=car.vz/l*a;m.stiff=11;m.calm=8;m.still=false;live.add(m)
  }
  const e=kit.poles?.instanceMatrix.array;if(!e)return
  for(let i=0;i<kit.poles.count;i++){
   const x=e[i*16+12],z=e[i*16+14];if(broken.has(i)||abs(x-o[0])>max(o[2],.5)+.45||abs(z-o[1])>max(o[3],.5)+.45)continue
   broken.add(i);launch(kit.poles,i,{vx:car.vx*(.35+.5*rnd())+(rnd()-.5)*2,vy:1+2.6*rnd()+l*.09,vz:car.vz*(.35+.5*rnd())+(rnd()-.5)*2,spin:1.5+4*rnd(),long:[1,0,0],rest:.04})
  }
  for(let i=0;i<(coarse?8:18);i++)chips('wood',h.x+(rnd()-.5)*.8,.5+.5*rnd(),h.z+(rnd()-.5)*.8,car.vx*.5*rnd()+(rnd()-.5)*4,1+2.5*rnd(),car.vz*.5*rnd()+(rnd()-.5)*4)
 }
 const flat=new T.Quaternion,d=new T.Quaternion,along=new V
 function fly(dt){
  let any=false
  for(const f of flying){
   if(f.done)continue
   any=true;f.age+=dt;f.vy-=9.81*dt;f.p.x+=f.vx*dt;f.p.y+=f.vy*dt;f.p.z+=f.vz*dt;const floor_=at(f.p.x,f.p.z)+f.rest
   if(f.p.y<floor_){f.p.y=floor_;f.vy=f.vy<-2?-f.vy*.2:0;const k=exp(-dt*7);f.vx*=k;f.vz*=k;f.spin*=k
    // It comes to rest lying down.
    if(f.long){along.set(...f.long).applyQuaternion(f.r);const up=along.clone();up.y=0;if(up.lengthSq()<.01)up.x=1;d.setFromUnitVectors(along,up.normalize());flat.copy(d).multiply(f.r);f.r.slerp(flat,min(1,dt*9))}else flat.copy(f.r);if(hypot(f.vx,f.vz)<.08||f.age>5){f.r.copy(flat);f.done=true;changed=true;calm=0}}
   else f.r.premultiply(d.setFromAxisAngle(f.axis,f.spin*dt))
   f.h.put(m4.compose(f.p,f.r,f.s))
  }
  return any
 }

 // ---- Trees. Those that are thin fall, the others shake.
 const grown=new Map,woodAt=o=>woods?.near(o[0],o[1])
 const treeOf=t=>{
  if(!grown.has(t)){const m={kind:'tree',x:t.x,y:t.y,z:t.z,lx:0,lz:0,vx:0,vz:0,tx:0,tz:0,M:new T.Matrix4,most:.09,stiff:clamp(26/t.h,2,9),calm:1.1,h:t.h,draw:m=>woods.bend(t,m.lx,m.lz)};grown.set(t,m)}
  return grown.get(t)
 }
 function shake(h){
  const t=woodAt(h.o);if(!t)return null
  const m=treeOf(t),dx=-h.wx,dz=-h.wz,k=h.force*.55/t.h;m.vx+=dx*k;m.vz+=dz*k
  if(h.force>4){const a=min(.09,(h.force-4)*.05/t.h*2);m.tx=clamp(m.tx+dx*a,-.1,.1);m.tz=clamp(m.tz+dz*a,-.1,.1)}
  live.add(m);m.still=false;return m
 }
 // It falls to the side that it was hit on, out of the way of the car.
 function fell(h,car){
  const t=woodAt(h.o);if(!t)return
  const m=treeOf(t),a=atan2(car.vx,car.vz)+(h.u<0?1:-1)*1.05,v=hypot(car.vx,car.vz)
  tip(m,a,.5+.05*v);hear('timber',min(14,7+v*.3),h.x,h.z)
  for(let i=0;i<(coarse?8:20);i++)chips('wood',h.x+(rnd()-.5)*.4,.3+.5*rnd(),h.z+(rnd()-.5)*.4,car.vx*.4*rnd()+(rnd()-.5)*4,1+3*rnd(),car.vz*.4*rnd()+(rnd()-.5)*4)
 }
 function tip(m,a,rate){m.fall=[sin(a),cos(a)];m.angle=max(.05,hypot(m.lx,m.lz));m.rate=rate;m.rest=1.47;m.landed=false;live.add(m);m.still=false}
 // A post snaps at its foot. The car is through before the top comes down.
 function snap(m,h,car){
  const v=hypot(car.vx,car.vz),tall=m.kind==='mast'
  tip(m,atan2(car.vx,car.vz)+(h.u<0?1:-1)*(m.kind==='bollard'?.4:.95),(m.kind==='bollard'?3:.42)+.03*v);m.rest=tall?1.495:1.53
  if(m.lamp&&!m.lamp.dead){m.lamp.dead=true;m.lamp.off=1e-3}
  // The wires go with a pole made of wood.
  if(m.kind==='power'){hear('timber',min(15,10+v*.25),h.x,h.z);hear('wire',9,h.x,h.z)}
  else hear(m.kind==='bollard'?'pole':'bend',min(15,9+v*.25),h.x,h.z)
  for(let i=0;i<(coarse?8:20);i++)chips(i%3?'zinc':'stone',h.x+(rnd()-.5)*.5,.2+.4*rnd(),h.z+(rnd()-.5)*.5,car.vx*.4*rnd()+(rnd()-.5)*5,1+3*rnd(),car.vz*.4*rnd()+(rnd()-.5)*5)
  burst(h.x,.4,h.z,.35,{vx:car.vx*.5,vz:car.vz*.5,speed:v*.6},.8)
 }
 // What it does when it hits the ground.
 const lying=[]
 function land(m){
  const [dx,dz]=m.fall,end=m.h*sin(m.rest),x1=m.x+dx*end,z1=m.z+dz*end,big=m.kind==='mast'
  if(m.h>4)lying.push({x0:m.x+dx*.6,z0:m.z+dz*.6,x1,z1,side:0,tree:m.kind==='tree'})
  if(m.kind==='tree')return hear('trunk',5+m.h*.6,m.x+dx*m.h*.5,m.z+dz*m.h*.5)
  if(m.kind==='bollard')return hear('pole',4,m.x,m.z)
  if(m.kind==='power'){
   hear('trunk',14,x1,z1);hear('arc',12,m.x,m.z);for(let i=0;i<(coarse?14:40);i++)chips('amber',x1+(rnd()-.5)*2,.4+.8*rnd(),z1+(rnd()-.5)*2,(rnd()-.5)*8,2+5*rnd(),(rnd()-.5)*8)
   // The street lamps next to it have lost their current.
   for(const o of movers)if(o.lamp&&!o.lamp.tall&&!o.lamp.dead&&hypot(o.x-m.x,o.z-m.z)<46){o.lamp.dead=true;o.lamp.off=1e-3;live.add(o);o.still=false}
   return fallen(m.x,m.z,x1,z1,7)
  }
  hear('topple',big?15:11,x1,z1)
  if(m.lamp){hear('glass',big?11:8,x1,z1);for(let i=0;i<(coarse?12:big?46:24);i++)chips(i%4?'glass':'lens',x1+(rnd()-.5)*1.6,.3+.3*rnd(),z1+(rnd()-.5)*1.6,dx*2*rnd()+(rnd()-.5)*5,1+2.5*rnd(),dz*2*rnd()+(rnd()-.5)*5)}
  fallen(m.x,m.z,x1,z1,big?9:6)
 }
 function topple(m,dt){
  m.rate+=(9.81*1.5/m.h*sin(m.angle)+.3)*dt;m.angle+=m.rate*dt;let done=false
  if(m.angle>m.rest){
   m.angle=m.rest;if(!m.landed){m.landed=true;land(m)}
   if(m.rate>.9){for(let i=1;i<=(coarse?3:6);i++){const r=m.h*i/(coarse?4:7);burst(m.x+m.fall[0]*r,at(m.x,m.z)+.3,m.z+m.fall[1]*r,.4,{vx:m.fall[0]*2,vz:m.fall[1]*2,speed:3})}m.rate*=-.16}else{m.rate=0;done=true}
  }
  m.lx=m.fall[0]*m.angle;m.lz=m.fall[1]*m.angle;return done
 }
 // Bushes and saplings are no obstacles. They bend under the car, hold it back
 // a little, and never stand quite as straight again.
 const soft=new Map,cell=(x,z)=>floor(x/8)*4096+floor(z/8),under=new Set
 for(const t of woods?.all??[])if(t.kind<8&&t.h<=3.2&&t.own&&!t.solid){const k=cell(t.x,t.z);soft.has(k)?soft.get(k).push(t):soft.set(k,[t])}
 // car: where it is, how fast it goes and its size. Gives back how much of its
 // speed is left.
 function brush(car,form){
  const v=hypot(car.vx,car.vz);if(v<.4&&!under.size)return 1
  const s=sin(car.yaw),c=cos(car.yaw),mx=car.x+s*form.mid,mz=car.z+c*form.mid;let left=1;const now=new Set
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of soft.get(cell(mx+i*4,mz+j*4))??[]){
   if(now.has(t))continue
   const dx=t.x-mx,dz=t.z-mz,u=dx*c-dz*s,w=dx*s+dz*c;if(abs(u)>form.w+.18||abs(w)>form.l+.25)continue
   now.add(t);const m=treeOf(t),k=v>.4?1/v:0
   m.stiff=13;m.calm=9;if(k){m.tx=car.vx*k*1.28;m.tz=car.vz*k*1.28}
   live.add(m);m.still=false
   if(!under.has(t)&&v>1){left*=1-min(.05,.018*t.h);hear('twigs',min(9,1.6+v*.35),t.x,t.z);burst(t.x,at(t.x,t.z)+t.h*.45,t.z,.12+.1*t.h,{vx:car.vx*.5,vz:car.vz*.5,speed:v*.6},.35);for(let n=0;n<(coarse?2:5);n++)chips('wood',t.x+(rnd()-.5)*.5,.3+.4*rnd(),t.z+(rnd()-.5)*.5,car.vx*.6*rnd()+(rnd()-.5)*2,1+2*rnd(),car.vz*.6*rnd()+(rnd()-.5)*2)}
   m.last=v
  }
  for(const t of under)if(!now.has(t)){const m=treeOf(t),a=min(1.1,.35+.055*(m.last??0)),l=hypot(m.tx,m.tz)||1;m.tx*=a/l;m.tz*=a/l;m.stiff=7;m.calm=3;live.add(m);m.still=false}
  under.clear();for(const t of now)under.add(t)
  // Something that lies across the way is felt when the wheels go over it.
  for(const l of lying){
   const ex=l.x1-l.x0,ez=l.z1-l.z0,q=((car.x-l.x0)*ex+(car.z-l.z0)*ez)/(ex*ex+ez*ez),side=Math.sign((car.x-l.x0)*ez-(car.z-l.z0)*ex);if(q>0&&q<1&&l.side&&side!==l.side&&v>1){left*=.93;bumped=l;hear(l.tree?'twigs':'pole',min(8,2+v*.3),car.x,car.z)}l.side=side
  }
  return left
 }
 let bumped=null

 // Work that the first crash would otherwise have to wait for.
 for(const m of kit.meshes)if(!m.isInstancedMesh)boundsOf(m)
 pieces(kit.clods,0,0,1,()=>{})

 // ---- One blow. h: a note from crash.js. colour: the paint of the car. car:
 // how it moves.
 const streaks=new Map
 function strike(h,colour,car){
  if(h.broke){
   const post=posts.get(h.o)
   if(post){if(h.speed>3)scar({...h,force:h.speed*.7},colour,post);snap(post,h,car)}
   else ({fence:breakFence,tree:fell,stones:breakWall,hedge:flatten,rail:breakRail,straw:breakGoat})[h.kind]?.(h,car)
   changed=true;calm=0;return h.kind}
  const m=posts.get(h.o)??(h.kind==='tree'?shake(h):null)
  if(h.kind==='guard'||h.kind==='rail')crush(h)
  if(h.kind==='logs')spill(h)
  // Where there was a window down to the ground there is no wall to mark.
  const glazed=h.kind==='wall'&&windows(h)
  let what=null
  if(!glazed&&h.force>1.3&&!/heap|hedge|bale|straw|angler|shelter|car/.test(h.kind)){
   what=scar(h,colour,m)
   if(what){
    const n=round((coarse?.5:1)*min(16,h.force*1.5)),tone=what==='wood'?'wood':what==='stone'?'stone':what==='glass'?'glass':'zinc'
    for(let i=0;i<n;i++)chips(tone,h.x+h.wx*.1+(rnd()-.5)*min(1.2,h.wide+.2),.3+.6*rnd(),h.z+h.wz*.1+(rnd()-.5)*min(1.2,h.wide+.2),h.wx*(1+3*rnd())+(rnd()-.5)*3,.6+.16*h.force+2*rnd(),h.wz*(1+3*rnd())+(rnd()-.5)*3)
    if(h.force>3&&what!=='wood')burst(h.x+h.wx*.2,1.1,h.z+h.wz*.2,.2,{vx:h.wx,vz:h.wz,speed:h.force*.4},.45)
   }
  }
  if(h.kind==='pump')breakPump(h,car)
  // Last, so that the marks have been laid on the post as it stood.
  if(m&&m.kind!=='tree')knock(m,h)
  if(h.force>1.3){changed=true;calm=0}
  return what
 }
 // Along a wall the paint is dragged out into one streak after the other.
 function graze(h,colour){
  if(h.along<2.2||/heap|hedge|bale|straw|angler|shelter|car|tree|fence/.test(h.kind)||posts.has(h.o))return
  const p=streaks.get(h.o);if(p&&hypot(p[0]-h.x,p[1]-h.z)<.95)return
  streaks.set(h.o,[h.x,h.z]);scar({...h,wide:max(h.wide,1.1)},colour,null,{graze:true})
 }
 function update(dt){
  let busy=fly(dt);dt=min(dt,.05)
  for(const m of live){
   let done
   if(m.fall)done=topple(m,dt)
   else{
    const n=max(1,Math.ceil(dt*m.stiff*2)),s=dt/n
    for(let i=0;i<n;i++)for(const [p,v,t] of [['lx','vx','tx'],['lz','vz','tz']]){m[v]+=((m[t]-m[p])*m.stiff*m.stiff-m[v]*m.calm)*s;m[p]+=m[v]*s}
    const l=hypot(m.lx,m.lz),top=m.kind==='tree'?1.5:max(m.most*1.5,hypot(m.tx,m.tz)*1.15);if(l>top){m.lx*=top/l;m.lz*=top/l;m.vx*=.4;m.vz*=.4}
    done=hypot(m.vx,m.vz)<.0015&&hypot(m.lx-m.tx,m.lz-m.tz)<.0008;if(done){m.lx=m.tx;m.lz=m.tz}
   }
   show(m);const lit=flicker(m,dt);if(done&&!lit){live.delete(m);m.still=true}else if(m.fall||hypot(m.vx,m.vz)>.03)busy=true
  }
  calm=busy?0:calm+dt
 }
 // The ground whose light and shadows are no longer true.
 const told=new Set
 function scars(){
  const out=[],add=(x,z,r)=>out.push({x0:x-r,z0:z-r,x1:x+r,z1:z+r})
  for(const m of [...movers,...grown.values()]){
   const out_=!!m.lamp?.out,key=out_?m.lamp:m,big=hypot(m.lx,m.lz);if(told.has(key)||!out_&&(big<.05||m.kind==='tree'&&m.h<3.3))continue
   told.add(key);add(m.x,m.z,out_?m.lamp.tall?48:26:m.fall?min(12,(m.h??1)+2):5)
  }
  for(const f of flying)if(f.done&&!told.has(f)){told.add(f);if(f.i%5===0&&f.long)add(f.M.elements[12],f.M.elements[14],4)}
  return out
 }
 const dark=(x,z)=>movers.some(m=>m.lamp?.out&&near(lampSites[m.lamp.n][0],lampSites[m.lamp.n][2],x,z,m.lamp.tall?1.2:.2))
 function reset(){
  for(const m of movers){
   if(m.lamp){const l=m.lamp;lampSites[l.n][3]=l.power;if(l.off||l.dead)shine(l,1);if(l.kept){l.kept[0][3]=l.kept[1];l.kept=null}l.off=0;l.dead=l.out=false}
   if(m.full)m.o.give=m.full;m.fall=null;if(m.pump){glow(m.thing,1);m.pump=false}
   if(m.lx||m.lz||m.tx||m.tz){m.lx=m.lz=m.vx=m.vz=m.tx=m.tz=0;m.M.identity();m.draw(m)}
  }
  for(const m of grown.values()){m.lx=m.lz=m.vx=m.vz=m.tx=m.tz=0;m.fall=null;m.draw(m)}grown.clear()
  for(const t of bent){for(const r of t.rest)r.own.set(r.pos);write(t)}bent.clear()
  for(const [o,[x,z]] of shifted){o[0]=x;o[1]=z}shifted.clear()
  for(const f of flying)f.h.put(f.M);flying.length=lying.length=0;aloft.clear();for(const [p,M] of hidden)p.put(M);hidden.length=0;if(kit.goat)kit.goat.down=false;world.rooms?.mend();broken.clear()
  for(const o of obstacles)if(o.give)o.off=false
  patches.fill(null);if(mesh.visible){data.position.array.fill(0);dirty(data.position,0,total)}mesh.visible=false
  live.clear();under.clear();streaks.clear();told.clear();turn=0;changed=urgent=false
 }
 return {strike,graze,brush,scatterClods,get bumped(){const b=bumped;bumped=null;return b},update,scars,dark,reset,movers,patches,mesh,live,
  // True once, when what was hit has come to rest or a lamp has gone out.
  news(){if(urgent){urgent=false;return true}if(!changed||calm<.5)return false;changed=false;return true}}
}
