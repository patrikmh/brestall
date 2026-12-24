import * as T from './three.module.js'
import {feats} from './feats.js'
import {sticker} from './stickers.js'

// Every badge that has been won sits as a sticker on the rear window, in the
// order they were won: from the lower corners in towards the middle.
const {abs,cos,floor,hypot,max,min,sin}=Math
const SIDE=Math.ceil(Math.sqrt(feats.length)),R=.046,STEP=.099
export function rearStickers({scene,material,coarse}){
 const cell=coarse?112:176,page=document.createElement('canvas');page.width=page.height=cell*SIDE
 const pen=page.getContext('2d'),map=new T.CanvasTexture(page),inked=new Set,sheets=new Map
 Object.assign(map,{premultiplyAlpha:true,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:4,colorSpace:T.NoColorSpace})
 const vinyl=material(map),number=id=>feats.findIndex(f=>f.id===id)
 vinyl.customProgramCacheKey=()=>'vinyl'
 {const before=vinyl.onBeforeCompile;vinyl.onBeforeCompile=(s,r)=>{
  before?.call(vinyl,s,r)
  // The page holds colours times cover, so that nothing dark creeps in at the
  // cut edge when the picture is made smaller.
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 cut=texture2D(map,vMapUv);vec3 ink=cut.rgb/max(cut.a,.02);diffuseColor=vec4(ink*ink*(ink*.305306+.682171)+ink*.012523,cut.a);')
 }}
 // One that nobody sees, so that the shader is built while the menu shows.
 const first=new T.Mesh(new T.PlaneGeometry(.01,.01),vinyl);first.visible=false;scene.add(first)
 function draw(id){
  if(inked.has(id))return;inked.add(id)
  const i=number(id),img=new Image;img.onload=()=>{pen.drawImage(img,i%SIDE*cell+2,floor(i/SIDE)*cell+2,cell-4,cell-4);map.needsUpdate=true}
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(sticker(id,cell))
 }
 // The panes that face backwards, as a height map seen from behind.
 function backlight(body){
  const tris=[],place=new T.Matrix4,q=new T.Vector3
  for(const pane of body.userData.panes){
   place.identity();for(let o=pane;o!==body;o=o.parent){o.updateMatrix();place.premultiply(o.matrix)}
   const p=pane.geometry.attributes.position,ix=pane.geometry.index,count=ix?ix.count:p.count
   for(let k=0;k<count;k+=3){
    const [a,b,c]=[0,1,2].map(j=>q.fromBufferAttribute(p,ix?ix.getX(k+j):k+j).applyMatrix4(place).toArray())
    const u=[0,1,2].map(j=>b[j]-a[j]),v=[0,1,2].map(j=>c[j]-a[j]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)
    if(l<1e-9||abs(n[2])/l<.28||(a[2]+b[2]+c[2])/3<.7)continue
    const s=n[2]<0?-1/l:1/l;tris.push([a,u,v,n.map(q=>q*s),1/n[2]])
   }
  }
  return (x,y)=>{
   let best=null
   for(const [a,u,v,n,k] of tris){
    const dx=x-a[0],dy=y-a[1],s=(dx*v[1]-dy*v[0])*k,t=(u[0]*dy-u[1]*dx)*k
    if(s<-1e-4||t<-1e-4||s+t>1.0002)continue
    const z=a[2]+u[2]*s+v[2]*t;if(!best||z>best.z)best={z,n}
   }
   return best
  }
 }
 function places(hit){
  let low=null;for(let y=.5;y<1.7&&low===null;y+=.01)if(hit(0,y))low=y
  const out=[];if(low===null)return out
  // Lengths are measured along the pane, which leans a lot on some cars.
  for(let y=low+.045*(hit(0,low+.03)?.n[2]??1),row=0;out.length<feats.length&&row<6;row++){
   const steep=hit(0,y+R*.4)?.n[2];if(!steep)break
   const mid=y+R*steep;let wide=0
   while(wide<1&&hit(wide+.01,mid-R*steep)&&hit(wide+.01,mid+R*steep))wide+=.01
   const room=wide-.045-R,n=floor(2*room/STEP)+1,line=[]
   if(room<.05)break
   for(let i=0;i<n;i++)line.push([(i-(n-1)/2)*min(STEP*1.1,2*room/max(1,n-1)),mid])
   for(let i=0;i<n;i++)out.push(line[i&1?n-1-(i>>1):i>>1])
   y+=STEP*steep
  }
  return out.slice(0,feats.length)
 }
 function make(body){
  const hit=backlight(body),spots=places(hit),pos=[],nor=[],uv=[],f=[],up=new T.Vector3(0,1,0),n=new T.Vector3,u=new T.Vector3,v=new T.Vector3
  spots.forEach(([x,y],k)=>{
   const h=hit(x,y),a=.16*sin(k*12.9+3),c=cos(a),s=sin(a);if(!h)return
   n.fromArray(h.n);u.crossVectors(up,n).normalize();v.crossVectors(n,u)
   const first=pos.length/3
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    const p=(i*c-j*s)*R,q=(i*s+j*c)*R,px=x+u.x*p+v.x*q,py=y+u.y*p+v.y*q,on=hit(px,py),z=on?on.z:h.z+u.z*p+v.z*q,m=on?.n??h.n
    pos.push(px+m[0]*.003,py+m[1]*.003,z+m[2]*.003);nor.push(...m);uv.push(0,0)
   }
   for(let j=0;j<2;j++)for(let i=0;i<2;i++){const a=first+j*3+i;f.push(a,a+1,a+4,a,a+4,a+3)}
  })
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(f)
  const mesh=new T.Mesh(g,vinyl);mesh.matrixAutoUpdate=false;mesh.layers.set(1);mesh.userData.noBatch=true;body.add(mesh)
  return {mesh,room:pos.length/27}
 }
 // Puts the badges on a car. The room for them is measured the first time.
 function apply(body,won){
  if(!body.userData.panes||!won.length&&!sheets.has(body))return
  if(!sheets.has(body))sheets.set(body,make(body))
  const {mesh,room}=sheets.get(body),uv=mesh.geometry.attributes.uv,n=min(room,won.length)
  won.slice(0,n).forEach((id,k)=>{
   draw(id);const i=number(id),x=i%SIDE,y=floor(i/SIDE)
   for(let j=0;j<9;j++)uv.setXY(k*9+j,(x+(j%3)/2)/SIDE,1-(y+1-floor(j/3)/2)/SIDE)
  })
  uv.needsUpdate=true;mesh.geometry.setDrawRange(0,n*24);mesh.visible=n>0
 }
 return {apply}
}
