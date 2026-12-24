import * as T from './three.module.js'

// The last Christmas tree in front of the shop. It rides on the roof of the
// car, falls off in a crash and ends up with lights on at the filling station.
const {PI,abs,cos,exp,hypot,max,min,sin}=Math
const LONG=2.05
export function lastTree({woods,scene,std,shade,at,spot}){
 const tied=woods.loose(true),load=new T.Group,straps=[0xd8661c,0x1f5fae].map(c=>std(c,.7,0)),roofs=new Map
 for(const m of straps)shade.attach(m)
 tied.scale.setScalar(LONG);tied.layers.set(1);scene.add(load);load.add(tied);load.visible=false
 const belts=straps.map(m=>{const b=new T.Mesh(new T.BufferGeometry,m);b.layers.set(1);b.userData.noBatch=true;load.add(b);return b})
 // The top of a car: the highest panel over a place, seen from above.
 function roof(body){
  if(roofs.has(body))return roofs.get(body)
  const g=body.userData.caster,p=g.attributes.position,ix=g.index,n=ix?ix.count:p.count,tris=[]
  for(let k=0;k<n;k+=3){
   const [a,b,c]=[0,1,2].map(j=>{const i=ix?ix.getX(k+j):k+j;return [p.getX(i),p.getY(i),p.getZ(i)]})
   const u=[b[0]-a[0],b[2]-a[2]],v=[c[0]-a[0],c[2]-a[2]],d=u[0]*v[1]-u[1]*v[0]
   if(abs(d)<1e-7||max(a[1],b[1],c[1])<1.1)continue
   tris.push([a,u,v,1/d,b[1]-a[1],c[1]-a[1]])
  }
  const top=(x,z)=>{let y=0;for(const [a,u,v,k,q,w] of tris){const dx=x-a[0],dz=z-a[2],s=(dx*v[1]-dz*v[0])*k,t=(u[0]*dz-u[1]*dx)*k;if(s>=-1e-4&&t>=-1e-4&&s+t<=1.0002)y=max(y,a[1]+q*s+w*t)}return y}
  roofs.set(body,top);return top
 }
 let riding=null,fall=null
 // Up on the roof, stem first, with two straps over it.
 function load_(body){
  // It lies on its thick end and on the tip, or on the back of a short roof.
  const top=roof(body),z0=-.30,z1=.86,thick=z=>(.106*(1-(z+.62)/LONG)**.62+.010)*LONG*.90,y0=max(top(0,z0),1.2)+thick(z0),y1=max(top(0,z1),1.2)+thick(z1),tilt=Math.atan2(y1-y0,z1-z0)
  riding=body;fall=null;body.add(load);load.visible=true;load.position.set(.02,y0-(z0+.62)*Math.tan(tilt),-.62);load.rotation.set(-tilt,0,0)
  tied.rotation.set(PI/2,0,0);tied.position.set(0,0,0)
  belts.forEach((b,i)=>{
   // Over the tree and down to the gutters. Points in the frame of the load.
   const z=[.42,1.16][i],zc=load.position.z+z,R=thick(zc)/.9,pts=[]
   const edge=[-1,1].map(s=>{let x=.3;while(x<.75&&top(s*(x+.02),zc)>1.15)x+=.02;return x-.015})
   const y=x=>top(x,zc)-load.position.y-sin(tilt)*z+.006
   pts.push([-edge[0],y(-edge[0])-.03]);for(let k=0;k<=10;k++){const a=PI*(k/10);pts.push([-cos(a)*(R+.012),max(-.02,sin(a))*(R+.012)])}pts.push([edge[1],y(edge[1])-.03])
   const pos=[],f=[];pts.forEach(([x,h],k)=>{const e=pts[min(pts.length-1,k+1)],a=pts[max(0,k-1)],l=hypot(e[0]-a[0],e[1]-a[1])||1,nx=-(e[1]-a[1])/l,ny=(e[0]-a[0])/l
    for(const [q,w] of [[0,-.018],[.004,-.018],[.004,.018],[0,.018]])pos.push(x+nx*q,h+ny*q,z+w)
    if(k)for(let j=0;j<4;j++){const A=(k-1)*4+j,B=(k-1)*4+(j+1)%4;f.push(A,A+4,B,B,A+4,B+4)}})
   b.geometry.dispose();const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(f);g.computeVertexNormals();b.geometry=g;b.visible=true
  })
  freeze()
 }
 const freeze=()=>load.traverse(o=>{o.matrixAutoUpdate=false;o.updateMatrix()})
 // It keeps the speed that the car had a moment before the crash.
 function drop(car,body){
  if(!riding)return
  body.updateMatrixWorld();load.updateMatrixWorld();const p=new T.Vector3,q=new T.Quaternion,s=new T.Vector3;load.matrixWorld.decompose(p,q,s)
  scene.add(load);for(const b of belts)b.visible=false
  fall={p,q,vx:car.vx0,vz:car.vz0,vy:1.4,w:2.4*(car.omega>0?1:-1),live:true,flat:car.yaw};riding=null
 }
 function clear(){riding=fall=null;load.visible=false}
 function update(dt,x,z){
  if(riding)tied.place(x,z)
  if(!fall?.live)return
  const f=fall;f.vy-=9.81*dt;f.p.x+=f.vx*dt;f.p.y+=f.vy*dt;f.p.z+=f.vz*dt;f.flat+=f.w*dt
  const floor=at(f.p.x,f.p.z)+.15
  if(f.p.y<floor){f.p.y=floor;f.vy=f.vy<-1.5?-f.vy*.25:0;const k=exp(-dt*2.6);f.vx*=k;f.vz*=k;f.w*=k;if(hypot(f.vx,f.vz)<.08&&!f.vy)f.live=false}
  // It comes to rest lying down, whichever way it was thrown.
  f.q.slerp(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),f.flat),1-exp(-dt*4))
  load.position.copy(f.p);load.quaternion.copy(f.q);load.updateMatrix();load.updateMatrixWorld(true)
 }
 // At the station: the same tree unpacked, with lights and a star. It is there
 // from the start, but only seen when it has been delivered.
 const dressed=new T.Group
 {
  const [x,z]=spot,h=3.1,y=at(x,z)-.06,tree=woods.loose(false),bulbs=new T.InstancedMesh(new T.IcosahedronGeometry(.024,1),new T.MeshBasicMaterial({color:new T.Color(8.5,5.0,1.9),fog:false}),90),M=new T.Matrix4
  tree.position.set(x,y,z);tree.scale.setScalar(h);tree.place(x,z)
  for(let i=0;i<90;i++){const t=(i+.5)/90,a=t*8.2*2*PI,r=(.205*(1-t)**.82+.016)*.94*h;bulbs.setMatrixAt(i,M.makeTranslation(x+cos(a)*r,y+h*(.10+.86*t)-.03*r,z+sin(a)*r))}
  const star=new T.Mesh(new T.OctahedronGeometry(.1,0),new T.MeshBasicMaterial({color:new T.Color(9,6.4,2.4),fog:false}));star.position.set(x,y+h*1.035,z);star.scale.set(1,1.5,1)
  const foot=new T.Mesh(new T.CylinderGeometry(.2,.25,.17,14),std(0x7e1c1c,.6,.1));foot.position.set(x,y+.08,z)
  for(const o of [tree,bulbs,star,foot]){o.userData.noBatch=true;o.layers.set(1);dressed.add(o)}
  dressed.traverse(o=>{o.matrixAutoUpdate=false;o.updateMatrix()});scene.add(dressed);dressed.updateMatrixWorld(true);dressed.visible=false
 }
 const stand=()=>{dressed.visible=true}
 return {load:load_,drop,clear,update,stand,get riding(){return !!riding}}
}
