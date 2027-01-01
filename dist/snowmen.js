import * as T from './three.module.js'
import {paint,paints as P} from './yardkit.js'
import {skyLightGLSL,keyGLSL} from './daylight.js'
import {skogen,atDepot} from './bana.js'
import {snowmen as woodland} from './forestplan.js'
import {siteGLSL,men as other} from './site.js'

// Snowmen stand all over the place, as x, z, the way they face, which one of the
// five looks they have and how tall they are. They fall to pieces when the car
// hits them and stand there again after a new start.
const {PI,sin,cos,abs,min,max,hypot,sqrt}=Math
export const snowmen=skogen?woodland:other??[[23,-5,2.5,0,1],[-41,130.6,2.85,1,1],[134,46.6,.25,2,1],[-48,-124,-2.2,3,1],[57.5,-280.4,-.75,4,1],
 // Round the car park and beside the roads,
 [12,-36,.6,2,1.06],[58,-4,-1.9,1,.94],[-58,-14,1.4,4,1.1],[-14,63,2.9,3,.92],[40,70,-.5,0,1.04],[78,36,1.2,3,1],[-50,108,-1.1,2,.96],[118,118,.4,0,1.08],[196,40,2.2,1,1.02],
 // behind the shop and out on the fields,
 [-46,-190,-.9,4,1],[-20,-236,2.6,2,1.05],[-98,-96,-1.5,0,.95],[120,-176,.9,1,1.12],[92,-42,2,4,.98],[150,-62,-.7,3,1.1],[214,-36,1.7,2,1],[256,-128,1.3,0,1.05],[88,200,.2,4,1.02],
 // and a whole family to the south.
 [42,186,.3,0,1.14],[43.9,187.2,.7,2,.96],[40.7,187.7,-.2,3,.62]]
// Ten smaller ones are skittles, in four rows. The car comes from the east.
export const alley={x:-4,z:111,deep:1.7,wide:1.84,rows:4,size:.74,start:27,side:4.3}
export const skittles=!atDepot?[]:Array.from({length:alley.rows},(_,k)=>Array.from({length:k+1},(_,j)=>[alley.x-k*alley.deep,alley.z+(j-k/2)*alley.wide])).flat()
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
// A piece of a broken ball: round on the outside, with flat rough breaks.
function chunk(seed){
 const g=new T.SphereGeometry(1,15,11),p=g.attributes.position,m=g.attributes.normal,v=new T.Vector3
 const cuts=[[.3,-.9,.25,.30],[-.88,.1,.45,.44],[.62,.42,-.66,.40],[-.25,.35,-.9,.58],[.75,-.1,.65,.66]].map(([a,b,c,d])=>{const l=hypot(a,b,c);return [a/l,b/l,c/l,d]})
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);const {x,y,z}=v;let r=1,n=[x,y,z]
  for(const [a,b,c,d] of cuts){const k=x*a+y*b+z*c;if(k>.02&&d/k<r){r=d/k;n=[a,b,c]}}
  const rough=.05*sin(x*9+seed)*sin(y*11-z*7+seed)+.03*sin(x*23+y*19)*sin(z*21-x*5),q=[sin(y*17+x*13+seed),sin(z*15-x*19),sin(x*16+y*21)]
  r*=1+rough;p.setXYZ(i,x*r,y*r,z*r);v.set(n[0]+.20*q[0],n[1]+.20*q[1],n[2]+.20*q[2]).normalize();m.setXYZ(i,v.x,v.y,v.z)
 }
 return g
}
export const sizes=[[.38,.46],[.95,.345],[1.415,.235]] // Height of the middle and radius.
// What they have on their heads, standing on a head that ends at zero.
export const hats=[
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
const scarves=[0xb01c24,0x1f6b46,0xd9a21b,0x2456a6,0x7a2a6e,0xb3161d]
// Rolled snow is darker where the balls meet and near the ground, and has
// picked up a little grass and gravel on the way.
export function settle(g,i){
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
// Loose snow has the same dirt on the outside, and is paler where it broke.
function smudge(g){
 const p=g.attributes.position,c=g.attributes.tint,l=g.attributes.lamp,S=v=>{v=max(0,min(1,v));return v*v*(3-2*v)}
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j),out=S((hypot(x,y,z)-.82)*8),dirt=S((sin(x*7)*sin(y*6+z*4)*sin(z*8-x*3)-.1)*1.6)*.30*out,t=1-.05*(1+sin(x*5+y*7)*sin(z*6-y*3))
  c.setXYZ(j,c.getX(j)*t*(1-dirt*.34),c.getY(j)*t*(1-dirt*.40),c.getZ(j)*t*(1-dirt*.56));l.setW(j,.80+.20*out)
 }
 return g
}
// fine: as seen from close by. Far away nobody can tell the eyes and buttons.
export function figure(p,i,fine=true,foot=true){
 // Trampled snow round the foot, which runs out into the ground.
 const rings=fine?8:4,round=fine?25:13,pin=i===5
 if(foot)p.sheet(Array.from({length:rings},(_,j)=>Array.from({length:round},(_,k)=>{
  const a=k/(round-1)*2*PI,t=j/(rings-1),R=.30+(.58+.10*sin(a*3+i*2)+.06*sin(a*5-i))*t;return [R*sin(a),.21*(1-t)**1.7-.045*t+.014*sin(a*7+i+t*5)*(1-t)*t*4,R*cos(a)]
 })),P.snow,{flip:true})
 sizes.forEach(([y,r],k)=>p.mesh(ball(r,i*1.7+k*2.3,fine?26:12),P.snow,{y,ry:i+k}))
 // The face looks along negative z, like the cars.
 const [hy,hr]=sizes[2],face=(a,b,r,d=.006)=>p.mesh(ball(r,a*9,8),coal,{x:-sin(a)*cos(b)*(hr+d),y:hy+sin(b)*(hr+d)*.94,z:-cos(a)*cos(b)*(hr+d)})
 if(fine){
  for(const s of [-1,1])face(s*.36,.24,.027)
  for(const q of [-2,-1,0,1,2])face(q*.2,-.42+.055*q*q,.0155,.004)
  if(!pin)for(const y of [.82,.96,1.08])p.mesh(ball(.026,y,8),coal,{y,z:-sqrt(max(0,.345**2-(y-.95)**2))-.002})
 }
 p.cyl(0,hy-.01,-hr-.10,.033,.23,carrot,{r2:.004,n:fine?10:5,rx:-PI/2-.08})
 const wool=paint(scarves[i],.95,0,'cloth'),knot=(y,r,fat)=>p.tube(Array.from({length:fine?14:8},(_,k,n=fine?14:8)=>{const a=k/n*2*PI;return [r*sin(a),y+.018*sin(a*2+i),r*cos(a)]}),fat,wool,{n:fine?8:5,closed:true,step:fine?2:1})
 knot(1.215,.205,.048)
 // A skittle has two red bands and nothing that sticks out.
 if(pin)return knot(.70,.262,.036)
 // Arms of twigs, one of them waving.
 for(const s of [-1,1]){
  const up=(s>0)===(i%2>0)?.42:.02,a=[s*.29,1.02,0],b=[s*.56,1.10+up*.5,-.04],c=[s*.80,1.12+up,-.02]
  p.tube([a,b,c],.014,paint(0x4a3524,.85,0,'bark'),{n:fine?5:3,step:fine?2:1})
  if(fine)for(const [u,v] of [[.10,.10],[.13,-.01],[.02,.14]])p.bar([c[0]-s*.03,c[1]-.02,c[2]],[c[0]+s*u,c[1]+v,c[2]+.03*u],.007,paint(0x4a3524,.85,0,'bark'),4)
 }
 p.box(.10,1.02,-.315,.10,.36,.028,wool,{rx:.16,rz:-.10,r:fine?.012:0}).box(.19,1.05,-.27,.09,.28,.028,wool,{rx:.2,ry:-.4,rz:-.2,r:fine?.012:0})
}

// Their shadows. Three balls are simple enough to be worked out exactly for
// every spot on the snow, both what they take of the sun and of the sky, and
// a shadow of its own can go away when the snowman does.
const cast=uniforms=>new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-12,
 vertexShader:'attribute vec4 foot;attribute float tall;varying vec3 w;varying vec4 f;varying float s;void main(){w=position;f=foot;s=tall;gl_Position=foot.w<0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 w;varying vec4 f;varying float s;uniform float skyGain;uniform vec3 lampTint;uniform sampler2D yardMap;${siteGLSL}${skyLightGLSL}${keyGLSL}
 void main(){
  float sun=1.,open=1.;const vec2 b[3]=vec2[3](${sizes.map(q=>`vec2(${q.map(v=>v.toFixed(3))})`)});
  for(int i=0;i<3;i++){
   vec3 c=f.xyz+vec3(0.,b[i].x*s,0.)-w;float r=b[i].y*s,along=dot(c,keyDir),off=length(c-keyDir*along),l=length(c);
   if(along>0.)sun*=smoothstep(r-.03-.035*along,r+.03+.035*along,off);
   open*=1.-min(.85,1.35*max(0.,c.y/l+.2)*r*r/(l*l));
  }
  vec4 y=texture2D(yardMap,siteUV(w.xz));
  vec3 key=keyTint*(keyDir.y+.09)/1.09*yardShade(w,vec3(0.,1.,0.)),sky=skyLight(vec3(0.,1.,0.))*skyGain*y.a,lamps=lampTint*y.r*y.r*2.;
  vec3 left=(key*sun+sky*open+lamps*(.5+.5*open)+.0004)/(key+sky+lamps+.0004);
  gl_FragColor=vec4(mix(vec3(1.),left,f.w),1.);
 }`})
// How many lumps there are to share, and how many shadows it all takes.
const pieces=coarse=>coarse?120:210
export const blotsFor=coarse=>pieces(coarse)+skittles.length*4+snowmen.length
// at: height of the snow at a place. burst is called with the place, its size
// and the speed of the car when a ball of snow is smashed.
export function createSnowmen({kit,at,burst=()=>{},simple=null,scene,uniforms,blots=null,coarse=false}){
 const M=new T.Matrix4,q=new T.Quaternion,d=new T.Quaternion,v=new T.Vector3,s=new T.Vector3,up=new T.Vector3(0,1,0),gone=new T.Matrix4().makeScale(0,0,0)
 let seed=9137,busy=false
 const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
 const men=[...snowmen.map(([x,z,turn,look,size],i)=>({x,z,turn,look,size,i,pin:false})),...skittles.map(([x,z],k)=>({x,z,turn:-PI/2+.16*sin(k*7.1),look:5,size:alley.size,i:snowmen.length+k,pin:true}))]
 for(const m of men)Object.assign(m,{y:at(m.x,m.z)-.08*m.size,down:false,close:false,grown:1})
 const pins=men.filter(m=>m.pin)
 // Everybody with the same look shares two meshes, one for those close by and
 // one for the rest, which hold just the ones that stand there.
 const crews=[],bits=[],reach=coarse?28:44,per=22*9+9,least=coarse?.085:.05
 let shade=null,rims=null,loose=null,next=0
 if(kit){
  const hidden=m=>{m.frustumCulled=false;m.visible=false;for(let k=0;k<m.count;k++)m.setMatrixAt(k,gone);return m}
  for(let k=0;k<6;k++){
   const own=men.filter(m=>m.look===k),rows=own.map(m=>[m.x,m.y,m.z,m.turn,m.size]),dress=p=>{if(k<5)hats[k](p.at(0,sizes[2][0]+sizes[2][1]*.62,0,.4,.07*(k%3-1),.09))}
   const [fine,rough]=[true,false].map(f=>{const m=kit.repeat(settle(kit.prototype(p=>{figure(p,k,f);dress(p)}),k),rows,{cast:false});m.frustumCulled=false;return m})
   const hat=k<5?hidden(kit.repeat(kit.prototype(hats[k]),rows,{cast:false})):null
   crews.push({own,fine,rough,hat,spots:fine.instanceMatrix.array.slice(),lamps:fine.geometry.attributes.instLamp.array.slice(),stale:true});own.forEach((m,n)=>{m.crew=crews[k];m.n=n})
  }
  const many=pieces(coarse),spare=n=>Array.from({length:n},(_,i)=>{const m=men[i%men.length];return [m.x,m.y,m.z,0]}),singles=men.length-pins.length
  const lump=smudge(kit.prototype(p=>p.mesh(chunk(3.3),P.lump))),round=smudge(kit.prototype(p=>p.mesh(ball(1,3.3,coarse?16:24),P.lump))),nose=kit.prototype(p=>p.cyl(0,0,0,.033,.23,carrot,{r2:.004,n:10})),stick=kit.prototype(p=>p.tube([[0,-.27,0],[.02,0,.02],[0,.27,0]],.013,paint(0x4a3524,.85,0,'bark'),{n:5}))
  loose={lumps:hidden(kit.repeat(lump,spare(many),{cast:false})),rounds:hidden(kit.repeat(round,spare(pins.length*3),{cast:false})),noses:hidden(kit.repeat(nose,men.map(m=>[m.x,m.y,m.z,0]),{cast:false})),sticks:hidden(kit.repeat(stick,men.slice(0,singles).flatMap(m=>[[m.x,m.y,m.z,0],[m.x,m.y,m.z,0]]),{cast:false}))}
  for(let i=0;i<many;i++)bits.push({mesh:loose.lumps,n:i,blot:i,snow:true,live:false})
  pins.forEach((m,i)=>{m.balls=[0,1,2].map(k=>({mesh:loose.rounds,n:i*3+k,blot:many+i*3+k,snow:true,whole:true,live:false}));bits.push(...m.balls)})
  for(const m of men){
   m.own=[{mesh:loose.noses,n:m.i,ball:2,r:.03}]
   if(!m.pin)m.own.push({mesh:loose.sticks,n:m.i*2,ball:1,r:.03},{mesh:loose.sticks,n:m.i*2+1,ball:1,r:.03},{mesh:m.crew.hat,n:m.n,ball:2,r:.12,hat:true,blot:many+pins.length*3+m.i})
   for(const b of m.own){b.live=false;bits.push(b)}
  }
  shade=new T.Mesh(new T.BufferGeometry,cast(uniforms));shade.layers.set(1);shade.userData.noBatch=true;shade.matrixAutoUpdate=false;shade.renderOrder=1;shade.frustumCulled=false;scene.add(shade)
 }else if(simple)for(const m of men)m.whole=simple(m,sizes)
 // Fill the meshes of a crew with those that stand, as tall as they are now.
 function muster(c){
  c.stale=false;let a=0,b=0;const f=c.fine,o=c.rough
  c.own.forEach((m,n)=>{
   if(m.down)return
   const mesh=m.close?f:o,k=m.close?a++:b++,to=mesh.instanceMatrix.array,g=m.grown
   for(let j=0;j<16;j++)to[k*16+j]=c.spots[n*16+j]*(j<12?g:1)
   for(let j=0;j<4;j++)mesh.geometry.attributes.instLamp.array[k*4+j]=c.lamps[n*4+j]
  })
  for(const [m,k] of [[f,a],[o,b]]){m.count=k;m.visible=k>0;m.instanceMatrix.needsUpdate=true;m.geometry.attributes.instLamp.needsUpdate=true}
 }
 function show(m,on){
  if(m.whole)m.whole.visible=on
  if(!kit)return
  m.crew.stale=true
  if(!rims)return
  const w=shade.geometry.attributes.foot,from=m.i*per;for(let k=from;k<from+per;k++)w.array[k*4+3]=on?rims[k]:-1
  w.addUpdateRange(from*4,per*4);w.needsUpdate=true
 }
 // Lay the shadows out again when the sun has moved. They end where they have
 // grown long and faint, and follow the ground.
 function aim(dir){
  if(!kit)return
  const flat=hypot(dir.x,dir.z)||1,u=-dir.x/flat,v=-dir.z/flat,n=22,k=8,pos=[],foot=[],tall=[],f=[]
  for(const m of men){
   const o0=pos.length/3,z=m.size,far=min(13,1.75*z*flat/max(.03,dir.y)+1)
   for(let j=0;j<=n;j++)for(let i=0;i<=k;i++){
    const t=j/n,a=-1.5*z+(far+1.5*z)*t**1.35,b=(i/k*2-1)*1.5*z,x=m.x+u*a-v*b,y=m.z+v*a+u*b,rim=min(1,(1-abs(i/k*2-1))*2.6)*min(1,j/2)*min(1,(1-t)*2.2)
    pos.push(x,at(x,y)+.012,y);foot.push(m.x,m.y,m.z,rim);tall.push(z)
    if(i&&j){const o=o0+j*(k+1)+i;f.push(o-k-2,o-k-1,o,o-k-2,o,o-1)}
   }
  }
  const g=shade.geometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('foot',new T.Float32BufferAttribute(foot,4));g.setAttribute('tall',new T.Float32BufferAttribute(tall,1));g.setIndex(f)
  rims=Float32Array.from({length:foot.length/4},(_,i)=>foot[i*4+3]);for(const m of men)if(m.down)show(m,false)
 }
 const hide=b=>{b.live=false;if(b.blot!=null)blots?.drop(b.blot);if(b.mesh){b.mesh.setMatrixAt(b.n,gone);b.mesh.instanceMatrix.needsUpdate=true}}
 function stand(){
  for(const m of men){m.down=false;m.grown=1;show(m,true)}
  for(const b of bits)hide(b)
  for(const m of [loose?.lumps,loose?.rounds,loose?.noses,loose?.sticks,...crews.map(c=>c.hat)])if(m)m.visible=false
  busy=false;throwing=null;rest=0
 }
 // One lump or thing starts to fly from a ball of the snowman m.
 function hurl(b,m,car,k,r,push,out,lift){
  const [y,R]=sizes[k],a=rand()*2*PI,h=(rand()-.5)*1.5,l=sqrt(max(0,1-h*h*.4)),ox=sin(a)*l,oz=cos(a)*l,z=m.size
  b.r=r;b.owner=m;b.x=m.x+ox*R*z*.7;b.y=m.y+(y+h*R*.6)*z+(b.hat?.3:0);b.z=m.z+oz*R*z*.7
  b.vx=car.vx*push+ox*out;b.vz=car.vz*push+oz*out;b.vy=lift
  b.spin=(3+9*rand())*(b.hat?.7:1);b.axis??=new T.Vector3;b.axis.set(rand()-.5,rand()-.5,rand()-.5).normalize();b.turn??=new T.Quaternion;b.turn.setFromAxisAngle(up,rand()*6)
  b.size=b.snow?r:z;b.live=true;b.age=0;b.mesh.visible=true
  // Loose snow is lit by the lamps where it lay.
  if(b.snow){const l=b.mesh.geometry.attributes.instLamp;for(let j=0;j<4;j++)l.array[b.n*4+j]=m.crew.lamps[m.n*4+j];l.needsUpdate=true}
 }
 function smash(m,car){
  m.down=true;show(m,false);busy=true;const z=m.size
  // Ten skittles at once would hide each other in the cloud.
  if(m.pin)burst(m.x,m.y+.7*z,m.z,.22,car,.2);else for(const [y,r] of sizes)burst(m.x,m.y+y*z,m.z,r*z,car)
  if(!kit)return
  const lump=()=>{const b=bits[next];next=(next+1)%loose.lumps.count;return b}
  // Higher parts go over the roof, lower ones are pushed along in front.
  const push=k=>(k===2?.45:k===1?.75:1.02)+.25*rand(),lift=(k,hat)=>(hat?3.4:.6)+rand()*2.3+car.speed*(k===2?.30:.13)*rand()
  // The balls of a skittle roll on in one piece and knock over the next.
  if(m.pin)m.balls.forEach((b,k)=>hurl(b,m,car,k,sizes[k][1]*z*.88,.80+.3*rand(),.6+.24*car.speed*rand(),.5+1.1*rand()))
  for(let k=0,n=m.pin?5:14;k<n;k++){const c=m.pin?k%3:k<5?0:k<10?1:2;hurl(lump(),m,car,c,sizes[c][1]*z*(m.pin?.20+.18*rand():.30+.34*rand()*rand()),push(c),.7+1.9*rand()+car.speed*.10,lift(c))}
  for(const b of m.own)hurl(b,m,car,b.ball,b.r,push(b.ball),.7+1.9*rand()+car.speed*.10,lift(b.ball,b.hat))
 }
 // The skittles: how many have fallen in one go. When all is still and the car
 // has driven away, they get up again.
 let throwing=null,rest=0,clock=0
 const told={man:null,felled:0,score:null}
 function bowl(dt,car,felled){
  clock+=dt;told.score=null
  if(felled){throwing??={count:0,at:clock};throwing.count+=felled;throwing.last=clock}
  if(throwing&&(throwing.count===pins.length||clock-throwing.last>2.2||clock-throwing.at>7)){told.score=throwing.count;throwing=null}
  if(!pins.some(m=>m.down||m.grown<1))return
  rest=!throwing&&hypot(car.x-alley.x+2.6,car.z-alley.z)>24?rest+dt:0
  if(rest>2.5)for(const m of pins)if(m.down){m.down=false;m.grown=.02;show(m,true);for(const b of bits)if(b.owner===m&&b.live!==null&&b.mesh){hide(b);b.owner=null}}
  for(const m of pins)if(!m.down&&m.grown<1){m.grown=min(1,m.grown+dt*1.5);if(m.crew)m.crew.stale=true}
 }
 // Moves the pieces and tells which snowman the car has hit, if any, and how it
 // goes with the skittles.
 function update(dt,car){
  told.man=null;let felled=0;const c=cos(car.yaw),k=sin(car.yaw)
  for(const m of men){
   const dx=m.x-car.x,dz=m.z-car.z
   if(m.whole)m.whole.visible=!m.down&&abs(dx)+abs(dz)<90
   if(m.down||m.grown<.9||abs(dx)+abs(dz)>6||car.speed<.15)continue
   if(abs(dx*c-dz*k)<.88+.34*m.size&&abs(dx*k+dz*c)<2.34+.34*m.size){if(m.pin)felled++;else told.man=m.i;smash(m,car)}
  }
  if(busy&&kit){
   busy=false
   for(const b of bits){
    if(!b.live)continue
    busy=true;b.age+=dt;b.vy-=9.81*dt;const drag=1-min(.5,dt*(b.hat?1.1:.12));b.vx*=drag;b.vz*=drag;if(b.hat&&b.vy<0)b.vy*=1-min(.5,dt*1.6)
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt
    const floor=at(b.x,b.z)+b.r*(b.whole?.8:b.snow?.36:.5)
    if(b.y<floor){
     b.y=floor;const fast=hypot(b.vx,b.vz)
     if(b.vy<-1.6&&b.snow&&b.r>.075&&rand()<.5){b.r*=.86;b.size=b.r} // Bits break off.
     b.vy=b.vy<-1.4?-b.vy*(b.snow?.18:.3):0;const slow=Math.exp(-dt*(b.whole?1.7:b.snow?3.2:4.6));b.vx*=slow;b.vz*=slow
     // It rolls the way it moves.
     if(fast>.05){b.axis.set(b.vz,0,-b.vx).normalize();b.spin=fast/max(.05,b.r)}else b.spin=0
     if(fast<.12&&b.vy===0||b.age>9){b.live=false;b.spin=0}
    }
    // A heavy ball that still has speed takes the next skittle with it.
    if(b.snow&&b.r>.11&&b.owner?.pin&&hypot(b.vx,b.vz)>2.2)for(const m of pins)if(!m.down&&m.grown===1&&hypot(m.x-b.x,m.z-b.z)<b.r+.44*m.size){
     felled++;smash(m,{vx:b.vx*.85,vz:b.vz*.85,speed:hypot(b.vx,b.vz)*.85,yaw:car.yaw});b.vx*=.62;b.vz*=.62;break
    }
    b.turn.premultiply(d.setFromAxisAngle(b.axis,b.spin*dt))
    const z=b.size;b.mesh.setMatrixAt(b.n,M.compose(v.set(b.x,b.y,b.z),q.copy(b.turn),s.set(z,z*(b.snow&&!b.whole?.86:1),z)));b.mesh.instanceMatrix.needsUpdate=true
    if(blots&&b.blot!=null&&b.r>least)blots.set(b.blot,b.x,b.y+(b.hat?.05:0),b.z,b.r*(b.whole?1:.82))
   }
  }
  told.felled=felled;bowl(dt,car,felled);return told
 }
 // Choose who is close enough to be drawn with eyes and buttons.
 function view({x,z}){
  for(const m of men){const far=hypot(m.x-x,m.z-z),close=m.close?far<reach+3:far<reach;if(close!==m.close){m.close=close;m.crew.stale=true}}
  for(const c of crews)if(c.stale)muster(c)
 }
 stand()
 return {update,stand,aim,view,men,pins}
}
