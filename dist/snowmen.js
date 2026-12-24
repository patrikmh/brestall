import * as T from './three.module.js'
import {paint,paints as P} from './yardkit.js'
import {skyLightGLSL,keyGLSL} from './daylight.js'
import {siteGLSL} from './site.js'

// Five snowmen stand about the place, as x, z and the way they face. They fall
// to pieces when the car hits them and stand there again after a new start.
const {PI,sin,cos,abs,min,max,hypot,sqrt}=Math
export const snowmen=[[23,-5,2.5],[-41,130.6,2.85],[134,46.6,.25],[-48,-124,-2.2],[57.5,-280.4,-.75]]
const coal=paint(0x101216,.75,0,'plastic'),carrot=paint(0xe8661a,.6,0,'cloth'),felt=paint(0x17181d,.85,0,'cloth')
// Rolled by hand: not quite round, with flats and lumps.
function ball(r,seed,n=26){
 const g=new T.SphereGeometry(1,n,Math.round(n*.7)),p=g.attributes.position,v=new T.Vector3
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i)
  const k=1+.028*sin(v.x*3.1+seed)+.026*sin(v.y*4.3+seed*2.1+v.z*2.)+.026*sin(v.z*6.7-seed*1.7+v.x*3.)+.020*sin(v.x*11+v.y*9+seed*5)*sin(v.z*10-v.y*7+seed)+.010*sin(v.x*23-v.z*19+seed*3)*sin(v.y*21+v.z*9)
  p.setXYZ(i,v.x*k*r,v.y*k*r*.94,v.z*k*r)
 }
 g.computeVertexNormals()
 // The seam at the back has the same normals on both sides.
 const m=g.attributes.normal,w=n+1
 for(let j=0;j*w<p.count;j++){const a=j*w,b=a+n;v.fromBufferAttribute(m,a).add(new T.Vector3().fromBufferAttribute(m,b)).normalize();m.setXYZ(a,v.x,v.y,v.z);m.setXYZ(b,v.x,v.y,v.z)}
 return g
}
const sizes=[[.38,.46],[.95,.345],[1.415,.235]] // Height of the middle and radius.
// What they have on their heads, standing on a head that ends at zero.
const hats=[
 p=>{p.cyl(0,.012,0,.235,.024,felt,{n:22}).cyl(0,.155,0,.145,.27,felt,{r2:.158,n:22}).cyl(0,.065,0,.1505,.07,P.red,{r2:.1535,n:22,caps:0}).cap(0,.285,0,.25,.25,.05,{nx:5,nz:5,over:0})},
 p=>{const z=paint(0x9aa4ab,.4,.75,'zinc');p.cyl(0,.12,0,.172,.27,z,{r2:.122,n:20}).cyl(0,-.012,0,.18,.022,z,{n:20}).tube([[-.17,0,0],[-.13,-.1,.1],[0,-.15,.15],[.13,-.1,.1],[.17,0,0]],.006,P.zinc,{n:5}).cap(0,.25,0,.19,.19,.045,{nx:4,nz:4,over:0})},
 p=>{const red=paint(0xb3161d,.85,0,'cloth'),fur=paint(0xf4f4f0,.95,0,'cloth'),rows=[]
  for(let i=0;i<=12;i++){
   const t=i/12,x=.05*t+.20*t**3,y=-.03+.30*t-.10*t**4,lean=.15*t+1.5*t**3,R=.188*(1-t**1.25)+.02+.008*sin(t*19)
   rows.push(Array.from({length:19},(_,k)=>{const a=k/18*2*PI,u=R*cos(a);return [x+u*cos(lean),y-u*sin(lean),R*sin(a)-.02*t]}))
  }
  p.sheet(rows,red,{flip:true}).tube(Array.from({length:12},(_,k)=>[.182*sin(k/6*PI),-.035,.182*cos(k/6*PI)]),.036,fur,{n:8,closed:true}).mesh(ball(.052,4,12),fur,{x:.265,y:.155,z:-.02})},
 p=>{const o=paint(0xe85a14,.5,0,'plastic'),w=paint(0xf1efe8,.45,0,'plastic');p.box(0,.03,0,.37,.028,.37,o,{r:.012}).cyl(0,.09,0,.15,.16,o,{r2:.115,n:18,caps:0}).cyl(0,.215,0,.115,.09,w,{r2:.089,n:18,caps:0}).cyl(0,.31,0,.089,.1,o,{r2:.06,n:18,caps:0}).cyl(0,.385,0,.06,.05,w,{r2:.045,n:18,caps:0}).cyl(0,.44,0,.045,.06,o,{r2:.03,n:18})},
 p=>{const b=paint(0x1d4f9e,.9,0,'cloth'),y=paint(0xf2c230,.9,0,'cloth');for(let i=0;i<7;i++){const t=i/7,u=(i+1)/7,r=q=>.2*sqrt(max(.02,1-q*q*.96));p.cyl(0,-.03+.225*(t+u)/2,0,r(t),.225/7+.002,i===2||i===4?y:b,{r2:r(u),n:20,caps:i===6?2:0})}
  p.cyl(0,-.035,0,.208,.06,b,{n:20}).mesh(ball(.062,7,12),y,{y:.225})}
]
const scarves=[0xb01c24,0x1f6b46,0xd9a21b,0x2456a6,0x7a2a6e]
// Rolled snow is darker where the balls meet and near the ground, and has
// picked up a little grass and gravel on the way.
function settle(g,i){
 const p=g.attributes.position,n=g.attributes.normal,l=g.attributes.lamp,c=g.attributes.tint,k=g.attributes.trait,S=(a,b,v)=>{v=max(0,min(1,(v-a)/(b-a)));return v*v*(3-2*v)}
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j),up_=n.getY(j),snow=Math.round(k.getY(j)*255)===10
  let open=(.62+.38*S(-.9,.35,up_))*(1-.5*Math.exp(-(((y-.665)/.075)**2)))*(1-.34*Math.exp(-(((y-1.2)/.07)**2)))
  if(y<.5)open*=.42+.58*S(.04,.42,y+max(0,hypot(x,z)-.5)*.9)
  l.setW(j,open)
  if(!snow)continue
  const dirt=S(.25,.95,sin(x*21+i*3)*sin(y*17+z*9)*sin(z*25-x*7+i))*(y<.68?.26:.10),t=1-.05*(1+sin(x*9+y*13+i)*sin(z*11-y*5))
  c.setXYZ(j,c.getX(j)*t*(1-dirt*.34),c.getY(j)*t*(1-dirt*.40),c.getZ(j)*t*(1-dirt*.56))
 }
 return g
}
function figure(p,i){
 // Trampled snow round the foot, which runs out into the ground.
 p.sheet(Array.from({length:8},(_,j)=>Array.from({length:25},(_,k)=>{
  const a=k/24*2*PI,t=j/7,R=.30+(.58+.10*sin(a*3+i*2)+.06*sin(a*5-i))*t;return [R*sin(a),.21*(1-t)**1.7-.045*t+.014*sin(a*7+i+t*5)*(1-t)*t*4,R*cos(a)]
 })),P.snow,{flip:true})
 sizes.forEach(([y,r],k)=>p.mesh(ball(r,i*1.7+k*2.3),P.snow,{y,ry:i+k}))
 // The face looks along negative z, like the cars.
 const [hy,hr]=sizes[2],face=(a,b,r,d=.006)=>p.mesh(ball(r,a*9,8),coal,{x:-sin(a)*cos(b)*(hr+d),y:hy+sin(b)*(hr+d)*.94,z:-cos(a)*cos(b)*(hr+d)})
 for(const s of [-1,1])face(s*.36,.24,.027)
 for(const q of [-2,-1,0,1,2])face(q*.2,-.42+.055*q*q,.0155,.004)
 for(const y of [.82,.96,1.08])p.mesh(ball(.026,y,8),coal,{y,z:-sqrt(max(0,.345**2-(y-.95)**2))-.002})
 p.cyl(0,hy-.01,-hr-.10,.033,.23,carrot,{r2:.004,n:10,rx:-PI/2-.08})
 // Arms of twigs, one of them waving.
 for(const s of [-1,1]){
  const up=(s>0)===(i%2>0)?.42:.02,a=[s*.29,1.02,0],b=[s*.56,1.10+up*.5,-.04],c=[s*.80,1.12+up,-.02]
  p.tube([a,b,c],.014,paint(0x4a3524,.85,0,'bark'),{n:5,step:2})
  for(const [u,v] of [[.10,.10],[.13,-.01],[.02,.14]])p.bar([c[0]-s*.03,c[1]-.02,c[2]],[c[0]+s*u,c[1]+v,c[2]+.03*u],.007,paint(0x4a3524,.85,0,'bark'),4)
 }
 const wool=paint(scarves[i],.95,0,'cloth')
 p.tube(Array.from({length:14},(_,k)=>{const a=k/14*2*PI;return [.205*sin(a),1.215+.018*sin(a*2+i),.205*cos(a)]}),.048,wool,{n:8,closed:true,step:2})
 p.box(.10,1.02,-.315,.10,.36,.028,wool,{rx:.16,rz:-.10,r:.012}).box(.19,1.05,-.27,.09,.28,.028,wool,{rx:.2,ry:-.4,rz:-.2,r:.012})
}

// Their shadows. Three balls are simple enough to be worked out exactly for
// every spot on the snow, both what they take of the sun and of the sky, and
// a shadow of its own can go away when the snowman does.
const cast=uniforms=>new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-12,
 vertexShader:'attribute vec4 foot;varying vec3 w;varying vec4 f;void main(){w=position;f=foot;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 w;varying vec4 f;uniform float skyGain;uniform vec3 lampTint;uniform sampler2D yardMap;${siteGLSL}${skyLightGLSL}${keyGLSL}
 void main(){
  float sun=1.,open=1.;const vec2 b[3]=vec2[3](${sizes.map(q=>`vec2(${q.map(v=>v.toFixed(3))})`)});
  for(int i=0;i<3;i++){
   vec3 c=f.xyz+vec3(0.,b[i].x,0.)-w;float r=b[i].y,along=dot(c,keyDir),off=length(c-keyDir*along),l=length(c);
   if(along>0.)sun*=smoothstep(r-.03-.035*along,r+.03+.035*along,off);
   open*=1.-min(.85,1.35*max(0.,c.y/l+.2)*r*r/(l*l));
  }
  vec4 y=texture2D(yardMap,siteUV(w.xz));
  vec3 key=keyTint*(keyDir.y+.09)/1.09*yardShade(w,vec3(0.,1.,0.)),sky=skyLight(vec3(0.,1.,0.))*skyGain*y.a,lamps=lampTint*y.r*y.r*2.;
  vec3 left=(key*sun+sky*open+lamps*(.5+.5*open)+.0004)/(key+sky+lamps+.0004);
  gl_FragColor=vec4(mix(vec3(1.),left,f.w),1.);
 }`})
// at: height of the snow at a place. burst is called with the place, its size
// and the speed of the car when a ball of snow is smashed.
export function createSnowmen({kit,at,burst=()=>{},simple=null,scene,uniforms}){
 const each=14,M=new T.Matrix4,q=new T.Quaternion,d=new T.Quaternion,v=new T.Vector3,s=new T.Vector3,up=new T.Vector3(0,1,0),gone=new T.Matrix4().makeScale(0,0,0)
 let seed=9137,busy=false
 const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
 const men=snowmen.map(([x,z,turn],i)=>({x,z,turn,i,y:at(x,z)-.08,down:false,bits:[]}))
 if(kit){
  const rows=k=>men.flatMap(m=>Array.from({length:k},()=>[m.x,m.y,m.z,0]))
  const lump=kit.prototype(p=>p.mesh(ball(1,3.3,11),P.snow)),nose=kit.prototype(p=>p.cyl(0,0,0,.033,.23,carrot,{r2:.004,n:10})),stick=kit.prototype(p=>p.tube([[0,-.27,0],[.02,0,.02],[0,.27,0]],.013,paint(0x4a3524,.85,0,'bark'),{n:5}))
  const lumps=kit.repeat(lump,rows(each),{cast:false}),noses=kit.repeat(nose,rows(1),{cast:false}),sticks=kit.repeat(stick,rows(2),{cast:false})
  for(const m of [lumps,noses,sticks]){m.frustumCulled=false;for(let k=0;k<m.count;k++)m.setMatrixAt(k,gone)}
  const shadow=cast(uniforms)
  for(const m of men){
   m.shade=new T.Mesh(new T.BufferGeometry,shadow);m.shade.layers.set(1);m.shade.userData.noBatch=true;m.shade.matrixAutoUpdate=false;m.shade.renderOrder=1;scene.add(m.shade)
   m.whole=kit.repeat(settle(kit.prototype(p=>{figure(p,m.i);hats[m.i](p.at(0,sizes[2][0]+sizes[2][1]*.62,0,.4,.07*(m.i%3-1),.09))}),m.i),[[m.x,m.y,m.z,m.turn]],{cast:false})
   m.hat=kit.repeat(kit.prototype(hats[m.i]),[[m.x,m.y,m.z,m.turn]],{cast:false});m.hat.frustumCulled=false;m.hat.visible=false
   for(let k=0;k<each;k++)m.bits.push({mesh:lumps,n:m.i*each+k,ball:k<5?0:k<10?1:2,snow:true})
   m.bits.push({mesh:noses,n:m.i,ball:2,r:.03},{mesh:sticks,n:m.i*2,ball:1,r:.03},{mesh:sticks,n:m.i*2+1,ball:1,r:.03},{mesh:m.hat,n:0,ball:2,r:.12,hat:true})
  }
  stand()
 }else if(simple)for(const m of men)m.whole=simple(m,sizes)
 function show(m,on){for(const o of [m.whole,m.shade])if(o)o.visible=on}
 // Lay the shadows out again when the sun has moved. They end where they have
 // grown long and faint, and follow the ground.
 function aim(dir){
  const flat=hypot(dir.x,dir.z)||1,u=-dir.x/flat,v=-dir.z/flat,far=min(13,1.75*flat/max(.03,dir.y)+1),n=22,k=8
  if(kit)for(const m of men){
   const pos=[],foot=[],f=[]
   for(let j=0;j<=n;j++)for(let i=0;i<=k;i++){
    const t=j/n,a=-1.5+(far+1.5)*t**1.35,b=(i/k*2-1)*1.5,x=m.x+u*a-v*b,z=m.z+v*a+u*b,rim=min(1,(1-abs(i/k*2-1))*2.6)*min(1,j/2)*min(1,(1-t)*2.2)
    pos.push(x,at(x,z)+.012,z);foot.push(m.x,m.y,m.z,rim)
    if(i&&j){const o=j*(k+1)+i;f.push(o-k-2,o-k-1,o,o-k-2,o,o-1)}
   }
   const g=m.shade.geometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('foot',new T.Float32BufferAttribute(foot,4));g.setIndex(f);g.computeBoundingSphere()
  }
 }
 function stand(){
  for(const m of men){m.down=false;show(m,true);for(const b of m.bits){b.live=false;b.mesh.setMatrixAt(b.n,gone);b.mesh.instanceMatrix.needsUpdate=true}if(m.hat)m.hat.visible=false}
  for(const m of men[0].bits)m.mesh.visible=false
  busy=false
 }
 function smash(m,car){
  m.down=true;show(m,false);busy=true
  for(const [y,r] of sizes)burst(m.x,m.y+y,m.z,r,car)
  for(const b of m.bits){
   const [y,r]=sizes[b.ball],a=rand()*2*PI,h=(rand()-.5)*1.5,l=sqrt(max(0,1-h*h*.4)),ox=sin(a)*l,oz=cos(a)*l
   if(b.snow)b.r=r*(.24+.30*rand()*rand())
   // Higher parts go over the roof, lower ones are pushed along in front.
   const push=(b.ball===2?.45:b.ball===1?.75:1.02)+.25*rand(),out=.7+1.9*rand()+car.speed*.10
   b.x=m.x+ox*r*.7;b.y=m.y+y+h*r*.6+(b.hat?.3:0);b.z=m.z+oz*r*.7
   b.vx=car.vx*push+ox*out;b.vz=car.vz*push+oz*out;b.vy=(b.hat?3.4:.6)+rand()*2.3+car.speed*(b.ball===2?.30:.13)*rand()
   b.spin=(3+9*rand())*(b.hat?.7:1);b.axis??=new T.Vector3;b.axis.set(rand()-.5,rand()-.5,rand()-.5).normalize();b.turn??=new T.Quaternion;b.turn.setFromAxisAngle(up,rand()*6)
   b.live=true;b.age=0;b.mesh.visible=true
  }
 }
 // Moves the pieces and tells which snowman the car has hit, if any.
 function update(dt,car){
  let hit=null;const c=cos(car.yaw),k=sin(car.yaw)
  for(const m of men){
   const dx=m.x-car.x,dz=m.z-car.z
   if(m.down||abs(dx)+abs(dz)>6||car.speed<.15)continue
   if(abs(dx*c-dz*k)<1.22&&abs(dx*k+dz*c)<2.68){hit=m.i;smash(m,car)}
  }
  if(!busy)return hit
  busy=false
  for(const m of men)if(m.down)for(const b of m.bits){
   if(!b.live)continue
   busy=true;b.age+=dt;b.vy-=9.81*dt;const drag=1-min(.5,dt*(b.hat?1.1:.12));b.vx*=drag;b.vz*=drag;if(b.hat&&b.vy<0)b.vy*=1-min(.5,dt*1.6)
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt
   const floor=at(b.x,b.z)+b.r*(b.snow?.45:.5)
   if(b.y<floor){
    b.y=floor;const fast=hypot(b.vx,b.vz)
    if(b.vy<-1.6&&b.snow&&b.r>.075&&rand()<.5)b.r*=.86 // Bits break off.
    b.vy=b.vy<-1.4?-b.vy*(b.snow?.18:.3):0;const slow=Math.exp(-dt*(b.snow?3.2:4.6));b.vx*=slow;b.vz*=slow
    // It rolls the way it moves.
    if(fast>.05){b.axis.set(b.vz,0,-b.vx).normalize();b.spin=fast/max(.05,b.r)}else b.spin=0
    if(fast<.12&&b.vy===0||b.age>9){b.live=false;b.spin=0}
   }
   b.turn.premultiply(d.setFromAxisAngle(b.axis,b.spin*dt))
   const size=b.snow?b.r:1
   b.mesh.setMatrixAt(b.n,M.compose(v.set(b.x,b.y,b.z),q.copy(b.turn),s.set(size,size*(b.snow?.86:1),size)));b.mesh.instanceMatrix.needsUpdate=true
  }
  return hit
 }
 return {update,stand,aim,men}
}
