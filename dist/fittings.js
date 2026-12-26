import * as T from './three.module.js'
import {mergeGeometries} from './geometry.js'
import {RoundedBoxGeometry} from './rounded.js'

// The tools that the driver's seat is built with. A kit collects small parts
// by what they are made of, so that a whole dashboard ends up in a few draws.
// Everything is in metres. What is printed is drawn in millimetres on one sheet.
const PI=Math.PI,{sin,cos,min,max,abs}=Math
const finish={
 soft:[.72,.02],hard:[.46,.05],gloss:[.17,.05],cloth:[.96,0],carpet:[.99,0],metal:[.2,.92],dull:[.38,.75],lacquer:[.16,.12]
}
const grained={soft:.13,cloth:.2,carpet:.34,hard:.05}

export class Kit{
 constructor({coarse=false,dress=null}={}){this.coarse=coarse;this.dress=dress;this.parts=new Map();this.frame=new T.Matrix4();this.stack=[]}
 // Work in a place of its own: move there, tilt, and come back.
 at(x,y,z,rx=0,ry=0,rz=0,work=()=>{}){
  this.stack.push(this.frame.clone());this.frame.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z))
  work(this);this.frame.copy(this.stack.pop());return this
 }
 add(kind,color,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  g=g.index?g.toNonIndexed():g
  g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z)).applyMatrix4(this.frame)
  for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k)
  const n=g.attributes.position.count,paint=new Float32Array(n*3),c=new T.Color(color)
  for(let i=0;i<n;i++)c.toArray(paint,i*3)
  g.setAttribute('color',new T.BufferAttribute(paint,3))
  if(!this.parts.has(kind))this.parts.set(kind,[])
  this.parts.get(kind).push(g);return this
 }
 box(kind,color,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
  r=min(r,w*.49,h*.49,d*.49)
  return this.add(kind,color,r>.0008?new RoundedBoxGeometry(w,h,d,r>.012&&!this.coarse?4:r>.004?2:1,r):new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz)
 }
 // axis: the way that the cylinder points.
 cyl(kind,color,x,y,z,r,h,axis='z',r2=r,seg=this.coarse?20:32){
  return this.add(kind,color,new T.CylinderGeometry(r2,r,h,seg),x,y,z,axis==='z'?PI/2:0,0,axis==='x'?-PI/2:0)
 }
 ring(kind,color,x,y,z,r,t,seg=this.coarse?28:48){return this.add(kind,color,new T.TorusGeometry(r,t,8,seg),x,y,z)}
 ball(kind,color,x,y,z,r,sx=1,sy=1,sz=1){return this.add(kind,color,new T.SphereGeometry(r,20,14).scale(sx,sy,sz),x,y,z)}
 tube(kind,color,pts,r,closed=false,round=10){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed,'catmullrom',.4)
  return this.add(kind,color,new T.TubeGeometry(path,max(8,pts.length*(this.coarse?4:7)),r,round,closed))
 }
 // A skin through rows of points.
 skin(kind,color,rows){
  const p=[],f=[],w=rows[0].length
  rows.forEach((row,j)=>row.forEach((q,i)=>{p.push(...q);if(i&&j){const a=j*w+i;f.push(a-w-1,a-w,a,a-w-1,a,a-1)}}))
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(f);g.computeVertexNormals()
  return this.add(kind,color,g)
 }
 // A plate cut from an outline [x,y] and given a thickness with soft edges.
 slab(kind,color,outline,z,depth,bevel=.002,holes=[]){
  const s=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)));for(const h of holes)s.holes.push(new T.Path(h.map(([x,y])=>new T.Vector2(x,y))))
  return this.add(kind,color,new T.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:10}),0,0,z)
 }
 build(parent){
  const out={}
  for(const [kind,list] of this.parts){
   const [roughness,metalness]=finish[kind],m=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness,side:T.DoubleSide,envMapIntensity:kind==='metal'?1.25:kind==='gloss'||kind==='lacquer'?.95:.8})
   weave(m,grained[kind]??0,kind);this.dress?.(m,kind)
   const o=out[kind]=new T.Mesh(mergeGeometries(list),m);o.userData.noBatch=true;o.layers.set(1);parent.add(o)
  }
  this.parts.clear();return out
 }
}

// Vinyl has a leather grain, cloth is woven and the carpet has a pile. All of
// it fades out before it is finer than the points of the picture.
function weave(m,depth,kind){
 if(!depth)return
 m.customProgramCacheKey=()=>'cockpit-'+kind
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 grainAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngrainAt=position;')
  s.fragmentShader=`varying vec3 grainAt;
  float hashed(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float grain(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hashed(i),hashed(i+vec3(1,0,0)),f.x),mix(hashed(i+vec3(0,1,0)),hashed(i+vec3(1,1,0)),f.x),f.y),mix(mix(hashed(i+vec3(0,0,1)),hashed(i+vec3(1,0,1)),f.x),mix(hashed(i+vec3(0,1,1)),hashed(i+vec3(1,1,1)),f.x),f.y),f.z);}
  `+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  float fine=max(length(dFdx(grainAt)),length(dFdy(grainAt)));
  ${kind==='cloth'?`float yarn=(1.-smoothstep(.0007,.003,fine))*(sin(grainAt.x*2300.)*sin((grainAt.z+grainAt.y)*2300.));
  float broad=(1.-smoothstep(.002,.008,fine))*(grain(grainAt*260.)-.5);
  diffuseColor.rgb*=1.+${depth.toFixed(2)}*(yarn*.8+broad);`:`float leather=(1.-smoothstep(.0008,.004,fine))*(grain(grainAt*${kind==='carpet'?'700.':'820.'})-.5)+(1.-smoothstep(.002,.009,fine))*(grain(grainAt*${kind==='carpet'?'190.':'330.'})-.5);
  diffuseColor.rgb*=1.+${depth.toFixed(2)}*leather*1.6;roughnessFactor=clamp(roughnessFactor+leather*.16,.05,1.);`}`)
 }
}

// One sheet for all that is printed: dials, scales, labels, the radio. day is
// what can be seen in daylight, lit what the bulbs behind it show at night.
export class Sheet{
 constructor(size=2048,height=size/2,fine=1){
  this.w=size;this.h=height;this.fine=fine;this.tops=new Uint16Array(Math.floor(size/8)).fill(2);this.plates=[];this.jobs=[]
  this.day=document.createElement('canvas');this.lit=document.createElement('canvas')
  for(const c of [this.day,this.lit]){c.width=size;c.height=height}
  this.lit.getContext('2d').fillRect(0,0,size,height)
  this.maps=[this.day,this.lit].map(c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})
 }
 // Room for w x h millimetres with so many points on each of them.
 room(w,h,scale,r={}){
  scale*=this.fine;const pw=Math.ceil(w*scale),ph=Math.ceil(h*scale),n=Math.ceil((pw+3)/8),{tops}=this
  // Every piece goes where it ends up highest on the sheet.
  let at=0,y=Infinity
  for(let i=0;i+n<=tops.length;i++){let top=0;for(let j=i;j<i+n;j++)top=max(top,tops[j]);if(top<y){y=top;at=i}}
  if(y+ph>this.h)console.warn('The sheet is full',w,h)
  tops.fill(y+ph+3,at,at+n)
  return Object.assign(r,{x:at*8+1,y,w:pw,h:ph,scale,mm:[w,h]})
 }
 paint(r,draw,clear=true){
  for(const lit of [false,true]){
   const c=(lit?this.lit:this.day).getContext('2d');c.save();c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip()
   if(clear)if(lit){c.fillStyle='#000';c.fillRect(r.x,r.y,r.w,r.h)}else c.clearRect(r.x,r.y,r.w,r.h)
   c.translate(r.x,r.y);c.scale(r.scale,r.scale);draw(pen(c,lit),r.mm[0],r.mm[1]);c.restore()
  }
  this.maps[0].needsUpdate=this.maps[1].needsUpdate=true
 }
 // A drawing as a flat piece in the current place of the kit, in metres.
 plate(kit,w,h,scale,draw,x,y,z,rx=0,ry=0){
  const r={},g=new T.PlaneGeometry(w/1000,h/1000);this.jobs.push({r,g,w,h,scale,draw})
  g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,0)).setPosition(x,y,z)).applyMatrix4(kit.frame)
  this.plates.push(g);return r
 }
 // The widest pieces get their place first. Then the small ones fill the gaps.
 settle(){
  for(const {r,g,w,h,scale,draw} of this.jobs.sort((a,b)=>b.w*b.scale-a.w*a.scale)){
   this.room(w,h,scale,r);this.paint(r,draw);const uv=g.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,(r.x+.5+uv.getX(i)*(r.w-1))/this.w,1-(r.y+.5+(1-uv.getY(i))*(r.h-1))/this.h)
  }
  this.jobs=[]
 }
 build(parent,glow,dress){
  this.settle()
  const m=new T.MeshStandardMaterial({map:this.maps[0],emissiveMap:this.maps[1],emissive:0xffffff,emissiveIntensity:0,roughness:.42,metalness:0,envMapIntensity:.55,alphaTest:.5})
  dress?.(m,'print')
  const o=new T.Mesh(mergeGeometries(this.plates),m);o.userData.noBatch=true;o.layers.set(1);parent.add(o);glow.push(m);this.plates=[];return o
 }
}

const face='"Helvetica Neue",Helvetica,Arial,sans-serif'
// What a drawing is made with. ink is lit from behind, the rest is not.
function pen(c,lit){
 const rad=a=>a*PI/180
 const p={c,lit,
  fill(color,x,y,w,h,r=0){if(lit)return p;c.fillStyle=color;c.beginPath();r?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill();return p},
  disc(color,x,y,r){if(lit)return p;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill();return p},
  // A shade from top to bottom.
  fall(from,to,x,y,w,h,r=0){if(lit)return p;const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,from);g.addColorStop(1,to);c.fillStyle=g;c.beginPath();r?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill();return p},
  rim(color,x,y,r,w=.4){if(lit)return p;c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,2*PI);c.stroke();return p},
  edge(color,x,y,w,h,r=0,t=.3){if(lit)return p;c.strokeStyle=color;c.lineWidth=t;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke();return p},
  ink(color,pts,w=.5,close=false){c.strokeStyle=color;c.lineWidth=w;c.lineJoin='round';c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);if(close)c.closePath();c.stroke();return p},
  // Not lit from behind.
  line(color,pts,w=.4){if(!lit)p.ink(color,pts,w);return p},
  solid(color,pts){c.fillStyle=color;c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill();return p},
  arc(color,x,y,r,a,b,w){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(x,y,r,rad(a-90),rad(b-90));c.stroke();return p},
  spot(x,y,r,a){return [x+r*sin(rad(a)),y-r*cos(rad(a))]},
  text(t,x,y,size,color='#eceee6',{wide=1,weight=600,font=face,align='center',dark=false,space=0}={}){
   if(dark&&lit)return p
   c.save();c.translate(x,y);c.scale(wide,1);c.font=`${weight} ${size}px ${font}`;if('letterSpacing' in c)c.letterSpacing=space+'px'
   c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,0,size*.04);c.restore();return p
  },
  // The small pictures on switches, about eight millimetres wide.
  sign(name,x,y,s=1,color='#e6e8e2'){
   c.save();c.translate(x,y);c.scale(s,s);const l=(q,w=.45,z=false)=>p.ink(color,q,w,z),half=(r,a,b)=>p.arc(color,0,0,r,a,b,.45)
   if(name==='hazard'){l([-3,2.4,0,-3,3,2.4],.55,true);l([-1.5,1.5,0,-1.2,1.5,1.5],.4,true)}
   if(name==='rear'){l([-3.4,-2.2,3.4,-2.2,3.4,2.2,-3.4,2.2],.45,true);for(const u of [-1.7,0,1.7])l([u-.4,1.5,u+.4,.5,u-.4,-.5,u+.4,-1.5],.4)}
   if(name==='screen'){l([-3.6,2,-2.4,-2,2.4,-2,3.6,2],.45,true);for(const u of [-1.4,0,1.4])l([u-.4,1.3,u+.4,.4,u-.4,-.4,u+.4,-1.3],.4)}
   if(name==='beam'||name==='dip'){const d=name==='dip'?1:0;c.strokeStyle=color;c.lineWidth=.5;c.beginPath();c.moveTo(.2,-2);c.bezierCurveTo(4.2,-2.2,4.2,2.2,.2,2);c.closePath();c.stroke();for(const u of [-1.6,-.5,.6,1.7])l([-.6,u,-3.4,u+d],.42)}
   if(name==='fog'){c.strokeStyle=color;c.lineWidth=.5;c.beginPath();c.moveTo(-.2,-2);c.bezierCurveTo(-4.2,-2.2,-4.2,2.2,-.2,2);c.closePath();c.stroke();for(const u of [-1.4,0,1.4])l([.6,u,3.2,u],.42);l([2,-2,1.6,-.7,2.3,.6,1.9,2],.35)}
   if(name==='park'){for(const e of [-1,1]){half(1,e>0?0:180,e>0?180:360);for(const a of [-35,0,35])l([e*1.6*cos(rad(a)),1.6*sin(rad(a)),e*3*cos(rad(a)),3*sin(rad(a))],.4)}}
   if(name==='sun'){half(1.2,0,360);for(let a=0;a<360;a+=45)l([1.9*cos(rad(a)),1.9*sin(rad(a)),2.9*cos(rad(a)),2.9*sin(rad(a))],.45)}
   if(name==='fan'){for(let a=0;a<360;a+=90){c.save();c.rotate(rad(a));c.fillStyle=color;c.beginPath();c.ellipse(0,-1.7,.95,1.4,.5,0,2*PI);c.fill();c.restore()}}
   if(name==='washer'){
    p.sign('wiper',0,.8,.86,color)
    for(const a of [-1,1])l([a*.5,-1,a*.8,-2.5,a*1.6,-2.8,a*2.15,-2.1],.38)
   }
   if(name==='tailWiper'){
    l([-3,-2.4,3,-2.4,3,2.4,-3,2.4],.5,true)
    l([1.7,1.9,-1.5,-1.6],.55)
   }
   if(name==='wiper'){l([-3.4,1.8,-2.6,-1.8,2.6,-1.8,3.4,1.8],.42,true);l([1.4,1.6,-1.4,-1.1],.5);half(3,-25,28)}
   if(name==='horn'){l([-2.6,-.8,-1,-.8,2.4,-2.2,2.4,2,-1,.7,-2.6,.7],.45,true);l([-1.4,.8,-1,2.2,.2,2.2],.45)}
   if(name==='turn'){for(const e of [-1,1])l([e*.5,-.7,e*1.8,-.7,e*1.8,-1.7,e*3.6,0,e*1.8,1.7,e*1.8,.7,e*.5,.7],.4,true)}
   if(name==='pump'){p.fill(color,-1.9,-2.4,2.9,4.6);if(!lit)p.fill('#101213',-1.3,-1.8,1.7,1.3);if(lit){c.fillStyle=color;c.fillRect(-1.9,-2.4,2.9,4.6)}l([1,-.6,2,-.2,2,1.6,2.9,1.6,2.9,-1.1,2.1,-2],.4)}
   if(name==='temp'){l([0,-2.6,0,1],.7);p.arc(color,0,1.2,.7,0,360,.9);l([.2,-2.2,1.3,-2.2],.35);l([.2,-1.2,1.3,-1.2],.35);l([-3.2,1.6,-2.4,1.2,-1.6,1.6],.35);l([1.6,1.6,2.4,1.2,3.2,1.6],.35);l([-3,2.8,-1.5,2.5,0,2.8,1.5,2.5,3,2.8],.35)}
   if(name==='battery'){l([-3,-1.5,3,-1.5,3,2,-3,2],.45,true);l([-2,-1.6,-2,-2.3,-1,-2.3,-1,-1.6],.4);l([1,-1.6,1,-2.3,2,-2.3,2,-1.6],.4);l([-2.1,.2,-.9,.2],.4);l([.9,.2,2.1,.2],.4);l([1.5,-.4,1.5,.8],.4)}
   if(name==='oil'){l([-3.2,-.8,-1.4,-.1,-1.4,-.9,1,-.9,3.3,-1.5,1.2,1.8,-1.6,1.8,-1.6,.4],.42,true);l([-.6,-1,-.6,-1.7,.4,-1.7],.4)}
   if(name==='brake'){half(2,0,360);half(2.9,45,135);half(2.9,225,315);l([0,-1.2,0,.4],.55);l([0,.9,0,1.2],.55)}
   if(name==='hand'){half(2,0,360);half(2.9,45,135);half(2.9,225,315);p.text('P',0,.05,2.7,color)}
   if(name==='belt'){p.arc(color,-.4,-1.8,.7,0,360,.5);l([-1.8,2.4,-1.5,0,.7,0,1.2,2.4],.5);l([-1.6,1.8,1.2,-.4],.4)}
   if(name==='engine'){l([-3,-.6,-2,-.6,-2,-1.5,1.2,-1.5,2,-.6,3,-.6,3,1.4,2,1.4,1.4,2,-2,2,-2,.8,-3,.8],.42,true);l([-1.4,-2.2,.6,-2.2],.4)}
   if(name==='face'){p.arc(color,0,-1.6,.8,0,360,.45);l([0,-.7,.3,1.3,2,1.3,2.2,2.8],.5);l([-3.2,-1.4,-1.4,-1.4],.4);l([-1.9,-1.9,-1.4,-1.4,-1.9,-.9],.35)}
   if(name==='feet'){p.arc(color,0,-1.6,.8,0,360,.45);l([0,-.7,.3,1.3,2,1.3,2.2,2.8],.5);l([-3,2.4,-.4,2.4],.4);l([-.9,1.9,-.4,2.4,-.9,2.9],.35)}
   if(name==='lighter'){l([-1.6,2.4,1,-1.2],.9);p.arc(color,1.6,-1.8,.6,0,360,.4)}
   c.restore();return p
  }
 }
 return p
}

// Numbers and marks round a dial.
export function scale(p,x,y,r,{from,to,low,high,step,every,say=v=>v,ink='#eef0ea',size=6,long=.17,short=.09,thick=.8,thin=.45,number=.78,out=.97,wide=1,mid=0,weight=600,skip}){
 const span=(to-from)/(high-low)
 for(let v=low;v<=high+1e-6;v+=step){
  const a=from+(v-low)*span,major=abs(v/every-Math.round(v/every))<1e-6,half=mid&&abs(v/mid-Math.round(v/mid))<1e-6
  if(!skip?.(v))p.ink(ink,[...p.spot(x,y,r*out,a),...p.spot(x,y,r*(out-(major?long:half?(long+short)/2:short)),a)],major?thick:thin)
  if(major)p.text(String(say(v)),...p.spot(x,y,r*number,a),size,ink,{wide,weight})
 }
}
