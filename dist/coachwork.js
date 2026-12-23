// Volvo 1987 passenger car dimensions, Volvo press kit p.35. Model in metres.
// Rounding follows workshop units; trim, EU front end and optional equipment
// follow the image references. Bumper to bumper excludes the ball and lamps.
const two={width:1.72,base:2.65,frontTrack:1.43,rearTrack:1.36,nose:2.29}
const seven={width:1.76,base:2.77,frontTrack:1.47,rearTrack:1.46,nose:2.288}
export const variants={
 244:{...two,length:4.82,height:1.438,rolling:.311,stockRoof:1.498,bPost:.282,cPost:1.137,screen:-.698,header:-.205,roofEnd:1.166,sillEnd:1.581},
 245:{...two,length:4.84,height:1.450,rolling:.322,stockRoof:1.501,bLean:.019,cLean:.117,dWidth:.059,bPost:.324,cPost:1.169,screen:-.69,header:-.236,roofEnd:2.155,sillEnd:2.307},
 744:{...seven,length:4.785,height:1.410,rolling:.316,stockRoof:1.481,bPost:.270,cPost:1.193,screen:-.79,header:-.174,roofEnd:1.265,sillEnd:1.608},
 745:{...seven,length:4.785,height:1.435,rolling:.316,stockRoof:1.481,bLean:.073,cLean:.086,dWidth:.118,bPost:.257,cPost:1.188,screen:-.79,header:-.204,roofEnd:2.198,sillEnd:2.305}
}
export const waistDrop=(old,estate)=>old?(estate?-.01:.012):(estate?.039:.041)
const clamp=t=>Math.max(0,Math.min(1,t))
const ramp=u=>{const x=clamp(u);return x*x*(3-2*x)}
const slopeOf=u=>u<=0||u>=1?0:6*u*(1-u)
const rearReturn=z=>(z-1.785)/.484
// The low rubbing strip stays level over the return of the rear wing.
export const stripRise=(z,estate)=>waistDrop(false,estate)*ramp(rearReturn(z))
export const halfTrack=(spec,z)=>(z<0?spec.frontTrack:spec.rearTrack)*.5
// The edge of the pressed arch sits higher at the shoulders than
// a semicircle, especially on the squarer 700. Shared by lip and liner.
export function archLift(old,u){
 const a=clamp(Math.abs(u)),p=a*a
 return (old?.012:.028)*4*p*(1-p)
}
// Keep the wheel centres, wheel openings and lower door stampings fixed.
// Correct the pressed roof, pillars and bonnet together, transforming the
// normal with the inverse transpose of the local deformation.
export function calibrate(body,spec,T,cube){
 const {width,height,stockRoof,base,length,nose}=spec
 const old=base<2.7,ax=base*.5,limit=old?2.486:2.476
 const lead=limit-nose,trail=length-nose-limit
 const rise=old?.003:-.006
 const estate=spec.roofEnd>2
 // The 700 has a lower waist than the 200. A negative drop lifts the
 // 245 shoulder into line with the top of the lamps. A single smooth
 // deformation keeps the tailgate, jambs, lenses and bumper registered.
 // Anchor the arches and leave the tow hitch, tyres and exhaust alone.
 const drop=waistDrop(old,estate)
 const dy=(height-rise-stockRoof)/(stockRoof-.91)
 const hood=estate?(old?.022:.052):old?.043:.066
 const a=ax+.431,b=2.225,span=b-a
 const v=new T.Vector3(),n=new T.Vector3(),rot=new T.Quaternion(),iRot=rot.clone(),local=new T.Matrix4()
 function form(v,n){
  const z=v.z,y=v.y,f=clamp((-z-a)/span),t=clamp((z-a)/span)
  const neck=clamp((-z-.88)/1.382),top=clamp((y-.464)/.42)
  const dz=1-(f>0&&f<1?lead/span:0)+(t>0&&t<1?trail/span:0)
  const slope=neck>0&&neck<1?hood*top/1.382:0
  const factor=1-(top>0&&top<1?hood*neck/.42:0)+(y>.91?dy:0)+(y>.51&&y<.91?rise/.40:0)
  v.y+=rise*clamp((y-.51)/.4)+dy*Math.max(0,y-.91)-hood*neck*top
  v.z+=f*lead+t*trail
  const bonnet=(z+1.42)/.91,rear=rearReturn(z),waist=(y-.583)/.333
  const shoulder=(y-.94)/.522,valance=(y-.193)/.261
  const fore=ramp(bonnet),aft=ramp(rear),belt=ramp(waist),lift=ramp(valance)
  const upper=1-ramp(shoulder),lower=fore*belt*(1-aft)+lift*aft
  const amt=drop*upper
  v.y-=amt*lower
  // Tumblehome continues through the D-post, the gutter and the
  // hinge pads. Use a single transform so all three stay in contact.
  let tx=1,ty=0,tz=0
  if(estate&&z>1.44&&y>.91){
   const u=(z-1.44)/.766,h=(y-.91)/.548
   // The section is fullest at shoulder height and rolls inward near
   // the roof. Both ends of the extra round have a horizontal tangent.
   const pull=old?.027:.034,round=old?.011:.014,k=clamp(h)
   // Tighten the outer shoulder relative to the glass. The compression
   // eases in outside the top of the aperture, never pinching the centre.
   const span=(Math.abs(v.x)-.622)/.153,amount=old?.053:.104
   const inset=amount*ramp(span)
   const extra=amount*slopeOf(span)*Math.abs(v.x)/.155
   const taper=ramp(h)*(old?1:.36+.64*k)
   const dTaper=slopeOf(h)*(old?1:.36+.64*k)+(!old&&h>0&&h<1?.64*ramp(h):0)
   const profile=pull*ramp(h)+inset*taper-round*16*k*k*(1-k)*(1-k)
   const derivative=pull*slopeOf(h)+inset*dTaper-round*32*k*(1-k)*(1-2*k)
   const scale=1-ramp(u)*profile
   tx=scale-ramp(u)*extra*taper
   ty=-v.x*ramp(u)*derivative/.548
   tz=-v.x*slopeOf(u)*profile/.766
   v.x*=scale
  }
  if(n){
   const slopeY=factor+drop*lower*slopeOf(shoulder)/.522-amt*(fore*slopeOf(waist)/.333*(1-aft)+slopeOf(valance)/.261*aft)
   const slopeZ=slope-amt*(slopeOf(bonnet)/.91*belt*(1-aft)+(lift-fore*belt)*slopeOf(rear)/.484)
   const nx=n.x/tx,ny=(n.y-ty*nx)/slopeY
   n.set(nx,ny,(n.z-slopeZ*ny-tz*nx)/dz).normalize()
  }
 }
 form(body.userData.outlet)
 for(const item of body.children){
  if(!item.isMesh){form(item.position);continue}
  item.updateMatrix()
  local.copy(item.matrix).invert();rot.copy(item.quaternion);iRot.copy(rot).invert()
  const g=item.geometry===cube?(item.geometry=cube.clone()):item.geometry
  const {position:p,normal:a}=g.attributes
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(item.matrix)
   if(a)n.fromBufferAttribute(a,j).applyQuaternion(rot)
   form(v,a?n:null)
   v.applyMatrix4(local);p.setXYZ(j,v.x,v.y,v.z)
   if(a){n.applyQuaternion(iRot);a.setXYZ(j,n.x,n.y,n.z)}
  }
  g.boundingSphere=null;g.boundingBox=null
 }
 body.scale.x=width/(2*.9125)
}
