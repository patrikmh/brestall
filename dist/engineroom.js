import * as T from './three.module.js'
import {mergeGeometries} from './geometry.js'

// What is under the bonnet, and what sits behind the spokes. All of it is put
// together from simple solids and fused into one mesh for each kind of
// surface, so an open bonnet costs two draws.
const {PI,cos,sin,min,max}=Math
function workshop(){
 const bins={metal:[],plain:[]}
 function put(g,colour,bin,m){
  g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');if(m)g.applyMatrix4(m)
  const n=g.attributes.position.count,c=new T.Color(colour),a=new Float32Array(n*3);for(let i=0;i<n;i++)c.toArray(a,i*3)
  g.setAttribute('color',new T.BufferAttribute(a,3));bins[bin].push(g)
 }
 const M=(x,y,z,rx=0,ry=0,rz=0)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z)
 return {
  box(x,y,z,w,h,d,colour,bin='plain',rx=0,ry=0,rz=0){put(new T.BoxGeometry(w,h,d),colour,bin,M(x,y,z,rx,ry,rz))},
  // way: the axis it lies along.
  drum(x,y,z,r,l,colour,bin='plain',way='y',r2=r,n=14){put(new T.CylinderGeometry(r2,r,l,n),colour,bin,M(x,y,z,way==='z'?PI/2:0,0,way==='x'?PI/2:0))},
  dome(x,y,z,r,colour,bin='plain'){put(new T.SphereGeometry(r,14,6,0,2*PI,0,PI/2),colour,bin,M(x,y,z))},
  hose(points,r,colour,bin='plain',n=7){put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),points.length*5,r,n),colour,bin)},
  finish(){
   const out=[]
   for(const [bin,rough,metal] of [['metal',.42,.62],['plain',.72,.04]])if(bins[bin].length){
    const o=new T.Mesh(mergeGeometries(bins[bin]),new T.MeshStandardMaterial({vertexColors:true,roughness:rough,metalness:metal}));o.userData.noBatch=true;out.push(o)
   }
   return out
  }
 }
}

// kind: 'red' the red block of the Volvos, 'push' the older pushrod four,
// 'five' five cylinders across the car, 'six' a silver six, 'four' any other
// four and 'electric' a luggage bin. w, l: how wide and long the opening is.
// The hinges are at z=0 and the nose at z=-l. top: the highest place in there.
export function engineRoom({w,l,top,kind,paint}){
 const k=workshop(),black=0x0b0c0e,iron=0x3b3e42,alloy=0x9a9d9e,rubber=0x121315,floor=top-.27,half=w/2
 const body=kind==='electric'?0x1b1d20:new T.Color(paint).multiplyScalar(.42).getHex()
 k.box(0,floor,-l/2,w,.02,l,black)
 // Inner wings and bulkhead in a duller coat of the same paint.
 for(const s of [-1,1]){
  k.box(s*half,floor+.12,-l/2,.022,.26,l,body)
  k.box(s*(half-.035),top-.02,-l/2,.07,.018,l,body)
 }
 k.box(0,floor+.12,-.018,w,.27,.022,body);k.box(0,top-.055,-.045,w*.86,.07,.05,black)
 if(kind==='electric'){
  // Felt, a lid with a handle and the bottle for the washers.
  k.box(0,floor+.03,-l*.52,w*.74,.03,l*.62,0x17181a)
  for(const s of [-1,1])k.box(s*w*.37,floor+.1,-l*.52,.02,.16,l*.62,0x1d1f22)
  for(const z of [-l*.21,-l*.83])k.box(0,floor+.1,z,w*.74,.16,.02,0x1d1f22)
  k.box(0,top-.06,-l*.1,w*.8,.05,l*.13,0x15171a);k.drum(w*.33,top-.02,-l*.1,.028,.03,0x2b5fae)
  k.box(0,top-.05,-l*.94,w*.5,.03,.05,iron,'metal')
  return k.finish()
 }
 // Spring towers.
 for(const s of [-1,1]){
  const x=s*(half-.115),z=-l*.36
  k.drum(x,floor+.11,z,.115,.24,body,'plain','y',.098);k.dome(x,floor+.225,z,.066,black)
  for(let i=0;i<3;i++)k.drum(x+.078*cos(i*2.09+.4),floor+.235,z+.078*sin(i*2.09+.4),.009,.016,alloy,'metal','y',.009,6)
 }
 // Radiator with its tank, cowl, fan and cap.
 const zr=-l*.93
 k.box(0,floor+.115,zr,w*.60,.22,.035,0x17191b,'metal');k.drum(0,top-.035,zr,.026,w*.60,0x202326,'plain','x')
 for(let i=0;i<13;i++)k.box((i/12-.5)*w*.56,floor+.115,zr+.019,.005,.19,.004,0x34383b,'metal')
 k.drum(w*.20,top-.005,zr,.021,.022,alloy,'metal');k.drum(0,floor+.12,zr+.045,.115,.035,black,'plain','z')
 for(let i=0;i<6;i++){const a=i*PI/3;k.box(.055*cos(a),floor+.12+.055*sin(a),zr+.068,.095,.034,.006,0x24272a,'plain',.35,0,a)}
 // Battery, with a red and a blue lead.
 const bx=half*.62,bz=-l*.76
 k.box(bx,floor+.10,bz,.20,.17,.15,0x101214);k.box(bx,floor+.192,bz,.202,.016,.152,0x2a2d31)
 for(const [dx,c] of [[-.07,0xa81d18],[.07,0x1c3f86]]){k.drum(bx+dx,floor+.208,bz-.045,.012,.02,0xb5b8b8,'metal');k.hose([[bx+dx,floor+.215,bz-.045],[bx+dx-.02,floor+.235,bz+.02],[bx+dx-.05,floor+.17,bz+.13],[bx-.12,floor+.08,bz+.2]],.0075,c)}
 // Washer bottle, coolant tank and brake servo with its cylinder.
 k.box(-half*.72,floor+.09,-l*.74,.13,.15,.17,0xcdd2cb);k.drum(-half*.72,floor+.175,-l*.74,.026,.022,0x1f5bb5)
 k.dome(half*.70,floor+.10,-l*.17,.075,0xd8dcd2);k.drum(half*.70,floor+.06,-l*.17,.075,.09,0xd8dcd2);k.drum(half*.70,floor+.18,-l*.17,.024,.024,black)
 k.drum(-half*.55,floor+.14,-.085,.098,.07,black,'metal','z',.105,20);k.drum(-half*.55,floor+.14,-.17,.024,.11,alloy,'metal','z');k.box(-half*.55,floor+.185,-.17,.055,.045,.085,0xe0e2d8);k.drum(-half*.55,floor+.215,-.17,.02,.018,black)
 const cover={red:0xb9bcbc,push:0x8f1f17,five:0x2a2d30,six:0xb4b8ba,four:0x26292c}[kind],block={red:0x8d1d14,push:0x7c1a13,five:0x6c7073,six:0x53575a,four:0x3c4043}[kind]
 const across=kind==='five',n=kind==='five'?5:kind==='six'?6:4,long=across?.56:n===6?.66:.50,mid=across?-l*.50:-l*.49,head=top-.075
 // Local place along the engine u and beside it v.
 const at=(u,v)=>across?[u,mid+v]:[v,mid+u],size=(u,v)=>across?[u,v]:[v,u]
 const slab=(u,v,y,lu,lv,h,c,bin='plain')=>{const [x,z]=at(u,v),[a,b]=size(lu,lv);k.box(x,y,z,a,h,b,c,bin)}
 slab(0,0,floor+.07,long,.21,.16,block);slab(0,0,head-.035,long*.98,.19,.06,alloy,'metal')
 slab(0,0,head+.012,long*.95,.135,.045,cover,kind==='red'||kind==='six'?'metal':'plain');slab(0,0,head+.038,long*.90,.085,.018,cover,kind==='red'||kind==='six'?'metal':'plain')
 for(let i=0;i<7;i++)slab((i/6-.5)*long*.82,0,head+.049,.012,.075,.007,cover,'metal')
 {const [x,z]=at(long*.30,.03);k.drum(x,head+.062,z,.026,.028,black)}
 // Intake pipes to a plenum on one side, a rusty manifold on the other.
 for(let i=0;i<n;i++){
  const u=(i/(n-1)-.5)*long*.80,p=(v,y)=>{const [x,z]=at(u,v);return [x,y,z]}
  k.hose([p(.08,head-.02),p(.145,head+.005),p(.205,head-.03)],.019,alloy,'metal')
  k.hose([p(-.085,head-.03),p(-.135,head-.035),p(-.155,head-.09)],.017,0x5b3a28)
  // A spark plug lead to the distributor.
  if(kind!=='five'){const q=(a,b,y)=>{const [x,z]=at(a,b);return [x,y,z]};k.hose([q(u,-.075,head+.0),q(u*.7+.05,-.10,head+.045),q(long*.44,-.07,head+.05)],.0045,kind==='red'?0x1c3f86:rubber,'plain',5)}
 }
 slab(0,.225,head-.032,long*.84,.055,.06,alloy,'metal');if(kind!=='five'){const [x,z]=at(long*.46,-.07);k.drum(x,head+.03,z,.034,.05,0x2a2422);}
 // Belt, pulleys and generator at the front end.
 if(!across){
  const z=mid-long/2-.025
  for(const [x,y,r] of [[0,floor+.055,.062],[-.105,head-.035,.034],[.03,head-.055,.045]])k.drum(x,y,z,r,.024,iron,'metal','z')
  k.hose([[-.139,head-.035,z],[-.06,floor+.02,z],[.02,floor-.004,z],[.068,floor+.06,z],[.074,head-.05,z],[.0,head-.006,z],[-.10,head,z]],.006,rubber,'plain',5);k.drum(-.115,head-.04,z+.075,.05,.10,alloy,'metal','z')
 }
 // Air filter box and the ribbed hose from it.
 const fx=half*.55,fz=-l*.52
 k.box(fx,floor+.10,fz,.17,.15,.20,0x15171a);k.box(fx,floor+.185,fz,.175,.022,.205,0x1f2225)
 const [ix,iz]=at(across?long*.42:long*.30,.225),bend=[[fx-.07,floor+.16,fz+.08],[(fx+ix)/2,floor+.21,(fz+iz)/2+.05],[ix,head-.02,iz]]
 k.hose(bend,.031,rubber);{const c=new T.CatmullRomCurve3(bend.map(p=>new T.Vector3(...p)));for(let i=1;i<8;i++){const p=c.getPoint(i/8);k.dome(p.x,p.y-.004,p.z,.0355,0x1a1c1f)}}
 // Coolant hoses.
 k.hose([[w*.17,top-.05,zr+.02],[w*.12,top-.04,zr+.12],[.05,head,mid-long/2+(across?.2:.02)]],.021,rubber)
 k.hose([[-w*.22,floor+.04,zr+.02],[-w*.2,floor+.03,zr+.14],[-.09,floor+.05,mid-(across?.05:long/2)]],.021,rubber)
 return k.finish()
}

// The pressed frame on the inside of a bonnet. w, l as above, flat at y=0 with
// the hinges at z=0.
export function innerLid({w,l,paint}){
 const k=workshop(),c=new T.Color(paint).multiplyScalar(.5).getHex(),t=.016
 for(const s of [-1,1])k.box(s*w*.44,0,-l*.5,.09,t,l*.92,c)
 for(const z of [.06,.92])k.box(0,0,-l*z,w*.92,t,.09,c)
 const a=Math.atan2(l*.8,w*.8),d=Math.hypot(l*.8,w*.8);for(const s of [-1,1])k.box(0,.002,-l*.49,d*.94,t,.065,c,'plain',0,s*a)
 k.box(0,.007,-l*.49,w*.8,.004,l*.8,0x121315);k.drum(0,-.02,-l*.95,.012,.05,0x9a9d9e,'metal');k.drum(0,-.004,-l*.49,.075,t,c)
 return k.finish()
}

// The brake caliper, a short arc round the edge of the disc.
export function caliper({T:_,pivot,s,front,radius,mesh,iron,shade}){
 const g=new T.TorusGeometry(radius,.026,5,8,PI*.36);g.scale(1,1,1.15)
 const o=mesh(pivot,g,iron,s*.052,0,0);o.rotation.y=PI/2;o.rotation.order='YXZ'
 // The ring lies in the plane of the wheel after the turn.
 o.rotation.z=front?PI*.82:-PI*.18+PI*.36*.5;o.userData.noBatch=true;shade?.attach?.(iron);return o
}
