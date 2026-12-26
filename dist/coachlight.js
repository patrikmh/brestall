// The fallback has a single depth buffer shared with the snow workers.
// Draw the actual seats, pillar backs and far scenery first, then composite
// the panes back to front before airborne snow and lamp halos. Use metre
// coordinates so the heater doesn't change pitch at a curved corner.
import {Matrix3,Matrix4,Vector3,Color} from './three.module.js'

const {min,max,abs,ceil,floor,sqrt}=Math
const sat=x=>min(1,max(0,x))
const pack=(r,g,b)=>0xff000000|min(255,r)|min(255,g)<<8|min(255,b)<<16
// Intersect the actual screen at two heights, away from the rounded
// corners. Extrapolate the taper to the sill and header for the GPU.
function screenBounds(g,lo,hi){
 const p=g.attributes.position,index=g.index?.array
 function width(y){
  let w=0
  for(let i=0;i<(index?.length??p.count);i++){
   const j=i%3===2?i-2:i+1,a=index?index[i]:i,b=index?index[j]:j
   const dy=p.getY(b)-p.getY(a)
   if(!dy)continue
   const t=(y-p.getY(a))/dy
   if(t>=0&&t<=1)w=max(w,abs(p.getX(a)*(1-t)+p.getX(b)*t))
  }
  return w
 }
 const a=width(.8*lo+.2*hi),b=width(.2*lo+.8*hi)
 return [lo,hi,a+(a-b)/3,b+(b-a)/3]
}
export function preparePanes(body,glass,model,software=true){
 const panes=[],bounds=glass.userData.screenBounds={}
 for(const o of body.children){
  if(o.material!==glass)continue
  const g=o.geometry
  g.computeBoundingBox()
  const centre=g.boundingBox.getCenter(new Vector3())
  const {min:lo,max:hi}=g.boundingBox
  const side=abs(centre.x)>.38
  const rear=!side&&centre.z>0
  const lines=rear&&model!==544&&model!==2026?(model===360||model>1000||model===960?12:14):0
  if(!side)bounds[rear?'rear':'front']=screenBounds(g,lo.y,hi.y)
  if(software)o.userData.window=true
  panes.push({o,centre,lo:lo.y,hi:hi.y,span:max(.001,hi.y-lo.y),side,rear,lines,depth:0,
   tint:model===2026&&centre.z>.48?.23:side?.39:.46})
 }
 return panes
}

const farther=(a,b)=>a.depth-b.depth

// Use a single interpolator for reflections in glass and lacquer. Project
// world normals once per vertex, rather than using the first corner of
// the triangle for the entire pressing. The reflected horizon rolls over
// the actual shoulder radius when the camera or the car turns.
export function coachLight(){
 const camera=new Matrix4(),normal=new Matrix3(),point=new Vector3(),colour=new Color()
 const incident=new Vector3()
 let dst,depth,width,height,f,view,eye,day,intensity
 const stride=8
 let v=new Float64Array(2048*stride)
 function begin(cam,buffers,w,h,focal,sun,lamp,car){
  dst=buffers.rgba;depth=buffers.depth;width=w;height=h;f=focal
  view=cam.matrixWorldInverse;eye=cam.matrixWorld.elements;day=sun
  intensity=0
  if(lamp&&car){
   incident.subVectors(lamp.position,point.setFromMatrixPosition(car.matrixWorld))
   intensity=min(1,lamp.intensity/(760+incident.lengthSq()))
   incident.normalize()
  }
 }
 function drawWindows(panes,output){
  dst=output
  for(const item of panes){
   item.depth=point.copy(item.centre).applyMatrix4(item.o.matrixWorld).applyMatrix4(view).z
  }
  panes.sort(farther)
  for(const item of panes)if(item.o.visible)draw(item.o,item)
 }
 function draw(o,pane=null){
  const g=o.geometry,mat=o.material
  const {position,normal:norm}=g.attributes,idx=g.index?.array
  const m=camera.multiplyMatrices(view,o.matrixWorld).elements
  const n=normal.getNormalMatrix(o.matrixWorld).elements
  const a=position.array,b=norm.array
  const coat=colour.copy(mat.color).convertLinearToSRGB()
  const metallic=mat.metalness,white=1-.43*(coat.r+coat.g+coat.b)/3
  const scale=position.count*stride
  if(v.length<scale)v=new Float64Array(scale)
  for(let i=0,t=0;i<position.count*3;i+=3,t+=stride){
   const x=a[i],y=a[i+1],z=a[i+2]
   const u=m[0]*x+m[4]*y+m[8]*z+m[12],w=m[1]*x+m[5]*y+m[9]*z+m[13]
   const d=m[2]*x+m[6]*y+m[10]*z+m[14],q=-1/d
   v[t]=width*.5+u*f*q;v[t+1]=height*.5-w*f*q;v[t+2]=q
   const j=b[i],k=b[i+1],l=b[i+2]
   let nx=n[0]*j+n[3]*k+n[6]*l,ny=n[1]*j+n[4]*k+n[7]*l,nz=n[2]*j+n[5]*k+n[8]*l
   const inv=1/sqrt(nx*nx+ny*ny+nz*nz+1e-12)
   nx*=inv;ny*=inv;nz*=inv
   const unit=-1/sqrt(u*u+w*w+d*d+1e-12)
   const vx=(eye[0]*u+eye[4]*w+eye[8]*d)*unit
   const vy=(eye[1]*u+eye[5]*w+eye[9]*d)*unit
   const vz=(eye[2]*u+eye[6]*w+eye[10]*d)*unit
   const cos=vx*nx+vy*ny+vz*nz
   const ry=2*cos*ny-vy,rx=2*cos*nx-vx,rz=2*cos*nz-vz
   const grazing=1-abs(cos),rim=grazing*grazing*grazing*grazing
   const horizon=sat(1-abs(ry-.048)*5.5)
   const sky=sat(.5+2.2*ry),snow=sat(-ry*3.1)
   const west=sat(.85*rx+.5*rz),sun=west*west*west*west
   const glint=horizon*horizon*(.24+.76*sun)
   const lobe=sat((incident.x*rx+incident.y*ry+incident.z*rz-.938)*16.13)
   const spot=lobe*lobe*lobe*intensity
   if(pane){
    const edge=sat(min(y-pane.lo,pane.hi-y)*24)
    const mirror=(.85+.9*rim)*(.66+.34*edge)
    const grey=(10+17*sky+17*snow+15*horizon+15*day)*mirror
    const gold=(glint*(1-day*.67)+1.2*spot)*mirror
    v[t+3]=grey*.72+45*gold;v[t+4]=grey+26*gold;v[t+5]=grey*1.35+11*gold+3
    v[t+6]=pane.tint*(1-.65*rim)*(.68+.32*edge)
    v[t+7]=(y-pane.lo)/pane.span*pane.lines*q
   }else{
    const sign=cos<0?-1:1,up=ny*sign
    const diffuse=.688+.25*up+(.095*nz-.16*nx)*sign+.054*day
    const under=.62+.38*sat((y-.21)*1.99)
    const base=255*diffuse*under*(1-.17*rim)
    const reflection=(.85+metallic*.44)*white*(1+1.9*rim)*under
    const cool=(2+16*sky+7*snow+15*horizon)*reflection
    const warm=(glint*(1-.56*day)+1.86*spot)*reflection
    v[t+3]=coat.r*base+cool*.74+31*warm
    v[t+4]=coat.g*base+cool+17*warm
    v[t+5]=coat.b*base+cool*1.38+5*warm+3
   }
  }
  const count=idx?idx.length:position.count
  for(let t=0;t<count;t+=3){
   const i=(idx?idx[t]:t)*stride,j=(idx?idx[t+1]:t+1)*stride,k=(idx?idx[t+2]:t+2)*stride
   const x=v[i],y=v[i+1],z=v[i+2]
   if(z<=0||v[j+2]<=0||v[k+2]<=0)continue
   const left=max(0,ceil(min(x,v[j],v[k]))),right=min(width-1,floor(max(x,v[j],v[k])))
   if(right<left)continue
   const top=max(0,ceil(min(y,v[j+1],v[k+1]))),bottom=min(height-1,floor(max(y,v[j+1],v[k+1])))
   if(top>bottom)continue
   let dx=v[j]-x,dy=v[j+1]-y,ex=v[k]-x,ey=v[k+1]-y
   const det=dx*ey-dy*ex
   if(abs(det)<.01)continue
   dx/=det;dy/=det;ex/=det;ey/=det
   const lines=pane?.lines
   let gap=0
   if(lines){
    const h0=v[i+7]/z,du=v[j+7]/v[j+2]-h0,dv=v[k+7]/v[k+2]-h0
    gap=min(1,abs(du*ey-dv*dy)+abs(dv*dx-du*ex))
   }
   for(let r=top;r<=bottom;r++){
    let a=(left-x)*ey-(r-y)*ex,b=(r-y)*dx-(left-x)*dy
    for(let p=r*width+left,end=r*width+right;p<=end;p++,a+=ey,b-=dy){
     const c=1-a-b
     if(a<0||b<0||c<-.00001)continue
     const q=z*c+a*v[j+2]+b*v[k+2]
     if(q<=depth[p]*(pane?1.000002:1))continue
     let red=c*v[i+3]+a*v[j+3]+b*v[k+3],green=c*v[i+4]+a*v[j+4]+b*v[k+4],blue=c*v[i+5]+a*v[j+5]+b*v[k+5]
     if(pane){
      const under=dst[p],light=c*v[i+6]+a*v[j+6]+b*v[k+6]
      red+=(under&255)*light;green+=(under>>>8&255)*light;blue+=(under>>>16&255)*light
      if(lines){
       const h=(c*v[i+7]+a*v[j+7]+b*v[k+7])/q
       if(h>.5&&h<lines-.5){
        const trace=sat(1-abs(h-Math.round(h))/(.044+.45*gap))*.44/(1+gap*6)
        red+=(77-red)*trace;green+=(40-green)*trace;blue+=(23-blue)*trace
       }
      }
     }
     depth[p]=q;dst[p]=pack(red,green,blue)
    }
   }
  }
 }
 return {begin,draw,drawWindows}
}
