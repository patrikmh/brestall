import * as T from './three.module.js'
import {hazeGLSL,skyLightGLSL,keyGLSL} from './daylight.js'
import {snowGLSL,carLightGLSL} from './snowfield.js'
import {letters,size,page} from './logotype.js'

// The name of the game as cast letters that hang in the air over the yard, lit
// by the same sky and the same lamps as everything else, with snow on every
// ledge and two working lamps over the Ä. They are only there while the title
// shows.
const {sin,cos,PI,hypot,max,min,sqrt,ceil,tan}=Math

// Walk along a closed curve and note place and direction out to the right.
// fine is the longest step on a straight, so that snow has something to lie on.
function walk(cmds,fine=1e9,bend=4){
 const out=[];let at=[0,0]
 const add=(x,y,dx,dy)=>{const l=hypot(dx,dy)||1,last=out.at(-1);if(!last||hypot(last.x-x,last.y-y)>.01)out.push({x,y,nx:dy/l,ny:-dx/l})}
 for(const [op,...a] of cmds){
  if(op==='M')at=a
  else if(op==='L'){const d=[a[0]-at[0],a[1]-at[1]],n=max(1,ceil(hypot(...d)/fine));for(let i=0;i<=n;i++)add(at[0]+d[0]*i/n,at[1]+d[1]*i/n,...d);at=a}
  else if(op==='C'){
   const p=[at,[a[0],a[1]],[a[2],a[3]],[a[4],a[5]]],sum=(w,f)=>[0,1].map(j=>w.reduce((q,v,i)=>q+v*f(i,j),0))
   for(let i=0;i<=bend;i++){const t=i/bend,u=1-t;add(...sum([u*u*u,3*u*u*t,3*u*t*t,t*t*t],(i,j)=>p[i][j]),...sum([u*u,2*u*t,t*t],(i,j)=>p[i+1][j]-p[i][j]))}
   at=p[3]
  }
 }
 if(hypot(out[0].x-out.at(-1).x,out[0].y-out.at(-1).y)<.01)out.pop()
 const area=out.reduce((s,p,i)=>{const q=out[(i+1)%out.length];return s+p.x*q.y-q.x*p.y},0)
 return {pts:out,ccw:area>0}
}
// The first curve is the outline of a letter, the others are holes in it. All
// of them come back with normals that point out of the metal.
function rims(curves,fine,bend){
 return curves.map((c,i)=>{const {pts,ccw}=walk(c,fine,bend),k=(ccw?1:-1)*(i?-1:1),list=pts.map(q=>({x:q.x,y:q.y,nx:q.nx*k,ny:q.ny*k}));return ccw===!i?list:list.reverse()})
}
// Parts of the metal: the front, the rounded edge, the sides and the snow.
const FACE=0,EDGE=1,SIDE=2,SNOW=3
class Cast{
 constructor(){this.p=[];this.n=[];this.k=[];this.f=[]}
 add(x,y,z,a,b,c,kind){this.p.push(x,y,z);this.n.push(a,b,c);this.k.push(kind);return this.k.length-1}
 letter(curves,{depth,bevel,steps,bend}){
  const D=depth/2,loops=rims(curves,1e9,bend),inset=(q,d)=>[q.x-q.nx*d,q.y-q.ny*d]
  const ring=(l,rows,kind)=>{
   const n=l.length,start=this.k.length
   for(const [d,z,nz] of rows)for(const q of l){const w=sqrt(1-nz*nz);this.add(...inset(q,d),z,q.nx*w,q.ny*w,nz,kind)}
   for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){const a=start+(j-1)*n+i,b=start+(j-1)*n+(i+1)%n;this.f.push(a,b,b+n,a,b+n,a+n)}
  }
  for(const l of loops){
   ring(l,[[bevel*.5,-D,-.7],[0,-D+bevel*.5,0],[0,D-bevel,0]],SIDE)
   ring(l,Array.from({length:steps+1},(_,i)=>{const a=i/steps*PI/2;return [bevel*(1-cos(a)),D-bevel+bevel*sin(a),sin(a)]}),EDGE)
  }
  const flat=loops.map(l=>l.map(q=>new T.Vector2(...inset(q,bevel)))),start=this.k.length
  for(const tri of T.ShapeUtils.triangulateShape(flat[0],flat.slice(1)))this.f.push(...tri.map(i=>i+start))
  for(const q of flat.flat())this.add(q.x,q.y,D,0,0,1,FACE)
 }
 // Snow on everything that faces the sky. It is thickest in the middle of a
 // ledge, bulges out over the front and hangs down a little.
 snow(curves,{depth,deep=7,seed=1,cell=2.4}){
  const D=depth/2,across=7,wob=(a,b)=>.5+.24*sin(a*.31+seed*2.1)+.16*sin(a*.83-seed*1.7+b*2)+.1*sin(a*1.9+seed*4.3-b*3)
  for(const l of rims(curves,cell,6)){
   const n=l.length,up=l.map(q=>q.ny>.62),first=up.findIndex((v,j)=>v&&!up[(j+n-1)%n]),runs=[];if(first<0)continue
   for(let j=0,run=[];j<=n;j++){const at=(first+j)%n;if(up[at]&&j<n)run.push(l[at]);else if(run.length){runs.push(run);run=[]}}
   for(const run of runs){
    const r=run[0].x>run.at(-1).x?run.reverse():run,s=[0];for(let j=1;j<r.length;j++)s.push(s[j-1]+hypot(r[j].x-r[j-1].x,r[j].y-r[j-1].y))
    const long=s.at(-1);if(long<7)continue
    const tall=min(deep,1.8+long*.11),rows=r.map((q,j)=>{
     const soft=sqrt(max(0,1-(1-min(1,min(s[j],long-s[j])/(tall*1.25)))**2))
     return Array.from({length:across+1},(_,m)=>{
      const a=m/across*PI,z=-cos(a)*(D+.5+.9*wob(q.x+90,2)*soft),rim=m===0||m===across
      return [q.x,q.y-.15+(rim?-(.5+2.6*wob(q.x*1.7+40,1))*soft:tall*soft*(.62+.62*wob(q.x,z*.05))*sin(a)**.6),z]
     })
    })
    const start=this.k.length,at=(j,m)=>rows[max(0,min(rows.length-1,j))][max(0,min(across,m))],A=new T.Vector3,B=new T.Vector3
    rows.forEach((row,j)=>row.forEach((pt,m)=>{
     A.set(...at(j+1,m)).sub(B.set(...at(j-1,m)));const [x0,y0,z0]=at(j,m-1),[x1,y1,z1]=at(j,m+1);B.set(x1-x0,y1-y0,z1-z0).cross(A).normalize()
     this.add(...pt,B.x,B.y,B.z,SNOW);if(j&&m){const a=start+j*(across+1)+m,w=across+1;this.f.push(a-w-1,a,a-w,a-w-1,a-1,a)}
    }))
   }
  }
 }
 geometry(){
  const g=new T.BufferGeometry
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3))
  g.setAttribute('kind',new T.Float32BufferAttribute(this.k,1));g.setIndex(this.f);return g
 }
}
export const DEPTH=26
export function castLetters({coarse=false,which=letters}={}){
 const cast=new Cast
 which.forEach((l,i)=>{
  cast.letter(l.body,{depth:DEPTH,bevel:2,steps:coarse?2:3,bend:coarse?3:5})
  cast.snow(l.body,{depth:DEPTH,seed:i+1,cell:coarse?3.4:2.4})
  // The housings of the lamps are shallower and sit in the middle.
  for(const q of l.lamps){cast.letter([q],{depth:15,bevel:1.2,steps:2,bend:coarse?3:5});cast.snow([q],{depth:15,deep:3.4,seed:i+7})}
 })
 return cast.geometry()
}
// The two panes in front of the bulbs, with coordinates from edge to edge.
export function lenses(which=letters){
 const g=new T.BufferGeometry,p=[],uv=[],f=[]
 for(const q of which.flatMap(l=>l.lamps)){
  const [rim]=rims([q],1e9,5),pts=rim.map(v=>[v.x-v.nx*1.5,v.y-v.ny*1.5]),start=p.length/3,ys=pts.map(v=>v[1]),lo=min(...ys),hi=max(...ys)
  const lean=tan(15*PI/180),xs=pts.map(([x,y])=>x-y*lean),x0=min(...xs),x1=max(...xs)
  pts.forEach(([x,y],i)=>{p.push(x,y,7.6);uv.push((xs[i]-x0)/(x1-x0),(y-lo)/(hi-lo))})
  for(const tri of T.ShapeUtils.triangulateShape(pts.map(v=>new T.Vector2(...v)),[]))f.push(...tri.map(i=>i+start))
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(f);return g
}
// How far in from the edge a point on the front lies, as a soft picture. A
// shadow is the only blur that every browser can draw.
function depthOfFace(){
 const c=document.createElement('canvas'),k=1.36;c.width=1024;c.height=Math.round(page.height*k)
 const pen=c.getContext('2d');pen.fillStyle='#000';pen.fillRect(0,0,c.width,c.height)
 pen.shadowColor='#fff';pen.shadowBlur=15;pen.shadowOffsetX=4000;pen.translate(-4000,0);pen.scale(k,k);pen.fillStyle='#fff';pen.fill(new Path2D(page.steel),'evenodd')
 const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;return t
}
const vertexShader=`attribute float kind;varying vec3 w,n;varying vec2 spot;varying float made;
void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=mat3(modelMatrix)*normal;spot=position.xy;made=kind;gl_Position=projectionMatrix*viewMatrix*p;}`
const light=`uniform float day,skyGain,fogDensity,eve;uniform vec3 lampTint;
${hazeGLSL}${skyLightGLSL}${keyGLSL}${snowGLSL}${carLightGLSL}
vec3 fallsOn(vec3 m){float k=dot(m,keyDir);return skyLight(m)*skyGain+keyTint*max(0.,k)+lampTint*(.13+.10*max(0.,-m.y))+headlamps(w,m,.3,day);}
// What polished metal shows: the haze along the horizon and the sky above it.
vec3 mirror(vec3 r){vec3 up=skyLight(r)*skyGain;return mix(hazeAt(r)*1.05,up,smoothstep(.10,.55,abs(r.y)));}
vec3 throughAir(vec3 c){vec3 r=w-cameraPosition;float f=length(r)*fogDensity;return mix(c,hazeAt(r),1.-exp(-f*f));}`

export function createMarquee({scene,uniforms,textures,halo,coarse,which=letters}){
 const group=new T.Group;group.visible=false;group.matrixAutoUpdate=false;scene.add(group)
 const lit={value:0},metal=new T.ShaderMaterial({uniforms:{...uniforms,lit,inside:{value:depthOfFace()},driftMap:{value:textures.drift},wearMap:{value:textures.wear},grainMap:{value:textures.grain}},vertexShader,
  fragmentShader:`varying vec3 w,n;varying vec2 spot;varying float made;uniform float lit;uniform sampler2D inside,driftMap,wearMap,grainMap;${light}
  void main(){
   vec3 m=normalize(n),v=normalize(cameraPosition-w),c;vec2 u=spot*.013;
   vec4 worn=texture2D(wearMap,u*2.6),drift=texture2D(driftMap,u*1.7);
   // The lamps over the Ä throw their light on what is next to them.
   vec2 near_=(spot-vec2(${((page.lampX??0)).toFixed(1)},112.))/vec2(60.,34.);float spill=lit*exp(-dot(near_,near_));
   if(made<.5){
    // Opal glass that is lit from within after dark: brightest in the middle
    // of a stroke, with rime that grows in from the edges and from the top.
    float deep=smoothstep(.46,.96,texture2D(inside,vec2(spot.x/${page.width}.,spot.y/${page.height}.)).r),high=spot.y/100.;
    float rime=smoothstep(.50,.78,drift.b*.62+worn.a*.34+(1.-deep)*.40+.16*smoothstep(.5,1.,high));
    vec3 white=mix(vec3(.80,.82,.85),vec3(.020,.030,.052),day);
    c=white*fallsOn(m)+pow(1.-max(0.,dot(m,v)),4.)*mirror(reflect(-v,m))*mix(.5,.3,day);
    c+=vec3(1.,.985,.965)*eve*(.40+.80*deep)*(1.-.45*rime)*(.93+.14*high);
    c=mix(c,vec3(.80,.85,.91)*fallsOn(normalize(m+vec3(0.,.5,0.)))*1.1,rime*mix(.34,.30,day));
   }else if(made<1.5){
    c=mirror(reflect(-v,m))*vec3(1.02,1.,.98)*1.25+vec3(1.,.985,.965)*eve*.34;
    c+=keyTint*pow(max(0.,dot(reflect(-v,m),keyDir)),60.)*6.;
   }else if(made<2.5){
    c=vec3(.050,.060,.085)*fallsOn(m)*(.8+.5*worn.a)+mirror(reflect(-v,m))*(.10+.5*pow(1.-max(0.,dot(m,v)),4.));
   }else{
    vec3 q=w*vec3(2.1,2.1,2.1);vec2 g=texture2D(grainMap,q.xz+q.y).xy*2.-1.,k=drift.xy*2.-1.;
    m=normalize(m+vec3(g.x*.28+k.x*.24,0.,g.y*.28+k.y*.24));
    c=vec3(.83,.865,.905)*1.16*(fallsOn(m)+vec3(1.,.97,.93)*eve*.12*(1.-smoothstep(-.5,.3,m.y)));
   }
   c+=vec3(1.,.72,.34)*spill*(made>2.5?.9:.5);
   gl_FragColor=vec4(throughAir(c),1.);
  }`})
 const body=new T.Mesh(castLetters({coarse,which}),metal);body.frustumCulled=false;group.add(body)
 const glass=new T.Mesh(lenses(which),new T.ShaderMaterial({uniforms:{...uniforms,lit},vertexShader:'varying vec3 w,n;varying vec2 q;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=mat3(modelMatrix)*vec3(0.,0.,1.);q=uv;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`varying vec3 w,n;varying vec2 q;uniform float lit;${light}
  void main(){
   // A square reflector behind fluted glass, and a bulb in the middle of it.
   vec2 p=q-.5;float blur=clamp(fwidth(q.x)*14.,0.,1.),flute=mix(cos(q.x*14.*6.2832),0.,blur),rim=min(min(q.x,1.-q.x)*1.6,min(q.y,1.-q.y)),d=length(p*vec2(1.25,1.));
   vec3 m=normalize(n+vec3(0.,.12+p.y*.7,0.)),v=normalize(cameraPosition-w);
   vec3 cold=vec3(.95,.55,.14)*(fallsOn(m)*(.50+.22*flute)+.10*eve)+mirror(reflect(-v,m))*(.22+.10*flute);
   vec3 hot=mix(vec3(9.5,4.4,1.05),vec3(15.,11.6,7.2),exp(-d*d*13.))*(.86+.20*flute)*smoothstep(-.02,.13,rim);
   gl_FragColor=vec4(throughAir(mix(cold,hot,lit)),1.);
  }`}));glass.frustumCulled=false;group.add(glass)
 // Glare in front of the lamps, and a streak along the lens when they are hit.
 const middle=glass.geometry.attributes.position,both=[0,1].map(i=>{const n=middle.count/2,s=[0,0];for(let j=0;j<n;j++){s[0]+=middle.getX(i*n+j)/n;s[1]+=middle.getY(i*n+j)/n}return s})
 const flare=(x,y,sx,sy,color)=>{const s=new T.Sprite(new T.SpriteMaterial({map:halo,color,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}));s.position.set(x,y,12);s.scale.set(sx,sy,1);s.renderOrder=4;group.add(s);return s}
 const glow=both.map(([x,y])=>flare(x,y,132,112,0xff9a35)),streak=both.map(([x,y])=>flare(x,y,520,7,0xffc27a))
 // Only the feet of the letters would be seen in the ice, cut off by the edge
 // of the picture. The mirror looks at the layers 0 and 2.
 for(const o of group.children)o.layers.set(1)
 return {
  group,
  // lit: how bright the lamps burn. burst: the short glare when they come on.
  light(k,burst=0){lit.value=k;for(const s of glow)s.material.opacity=.34*k+.5*burst;for(const s of streak)s.material.opacity=.10*k+.85*burst},
  // Hang the word so that it covers a given place of the picture: the left
  // edge, the bottom and the width in shares of the picture, from below.
  place(cam,{left,bottom,width},far=30){
   const high=2*far*tan(cam.fov*PI/360),wide=high*cam.aspect,k=wide*width/size[0]
   const at=new T.Vector3((left-.5)*wide,(bottom-.5)*high,-far-DEPTH/2*k)
   group.matrix.copy(cam.matrixWorld).multiply(new T.Matrix4().compose(at,new T.Quaternion,new T.Vector3(k,k,k)));group.updateMatrixWorld(true);return k
  },
  show(on){group.visible=on}
 }
}
